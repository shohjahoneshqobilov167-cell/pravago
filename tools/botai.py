"""VIP imkoniyatlari botning o'zida: AI ustoz (matn, ovoz, rasm), chorraha ovozli izohi, o'tish ehtimoli."""
import base64
import html
import json
import logging
import math
import os
import threading
from datetime import datetime
from pathlib import Path

import requests

import billing
import db
import tg
from config import ADMIN_IDS, BASE

log = logging.getLogger("botai")
e = html.escape
LIMIT = 150
SYS = ("Sen PRAVA.GO ilovasining AI o'qituvchisisan. Faqat O'zbekiston Respublikasi Yo'l harakati qoidalari (YHQ), "
       "yo'l belgilari, haydovchilik imtihoni va xavfsiz haydash mavzularida javob ber. Foydalanuvchi qaysi tilda yozsa "
       "(o'zbek yoki rus), o'sha tilda javob ber. Qisqa, aniq va tushunarli yoz: avval javob, keyin sababi. Qoida bandi "
       "raqamini aniq bilmasang o'ylab topma. Chorraha rasmida: kim birinchi, keyin kim o'tishini tartib bilan ayt va sababini "
       "tushuntir. Mavzudan tashqari savollarga muloyimlik bilan rad javobini ber. Markdown, yulduzcha va jadval ishlatma.")
try:
    db.run("CREATE TABLE IF NOT EXISTS ai_usage(uid INTEGER, day TEXT, n INTEGER, PRIMARY KEY(uid, day))")
except Exception:
    pass


def _env(k):
    v = os.environ.get(k, "")
    if v:
        return v.strip().strip('"')
    try:
        for ln in (BASE / ".env").read_text(encoding="utf-8").splitlines():
            if ln.startswith(k + "="):
                return ln.split("=", 1)[1].strip().strip('"')
    except OSError:
        pass
    return ""


def is_vip(uid) -> bool:
    if uid in ADMIN_IDS:
        return True
    try:
        return billing.plan_of(uid)[0] == "max"
    except Exception:
        return False


def _gem(parts):
    keys = [k for k in (_env("GEMINI_API_KEY"), _env("GEMINI_API_KEY2")) if k]
    model = _env("GEMINI_MODEL") or "gemini-flash-latest"
    body = {"contents": [{"role": "user", "parts": parts}], "systemInstruction": {"parts": [{"text": SYS}]},
            "generationConfig": {"temperature": 0.35, "maxOutputTokens": 1200}}
    for k in keys:
        for m in (model, "gemini-flash-lite-latest"):
            try:
                r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",
                                  headers={"x-goog-api-key": k}, json=body, timeout=90)
                if r.status_code == 200:
                    c = r.json()["candidates"][0]["content"]["parts"]
                    t = "".join(p.get("text", "") for p in c).strip()
                    if t:
                        return t
            except Exception:
                log.exception("gem")
    return ""


def _tg_file(file_id):
    token = _env("BOT_TOKEN")
    info = tg.call("getFile", file_id=file_id)
    if (info.get("file_size") or 0) > 15_000_000:
        return None
    r = requests.get(f"https://api.telegram.org/file/bot{token}/{info['file_path']}", timeout=60)
    return r.content if r.status_code == 200 else None


def _used(uid):
    r = db.one("SELECT n FROM ai_usage WHERE uid=? AND day=?", uid, datetime.utcnow().strftime("%Y-%m-%d"))
    return r["n"] if r else 0


def _work(chat_id, uid, m):
    try:
        tg.safe("sendChatAction", chat_id=chat_id, action="typing")
        parts, cap = [], (m.get("caption") or "").strip()
        if m.get("photo"):
            b = _tg_file(m["photo"][-1]["file_id"])
            if not b:
                return tg.safe("sendMessage", chat_id=chat_id, text="Rasmni yuklab bo'lmadi, qayta yuboring.")
            parts = [{"inlineData": {"mimeType": "image/jpeg", "data": base64.b64encode(b).decode()}},
                     {"text": (cap + "\n\n" if cap else "") + "Rasmda yo'l belgisi bo'lsa: nomi, turkumi va haydovchi uchun ma'nosi. "
                              "Chorraha yoki vaziyat bo'lsa: kim birinchi o'tadi, keyin kim va nima uchun."}]
        elif m.get("voice") or m.get("audio"):
            v = m.get("voice") or m.get("audio")
            b = _tg_file(v["file_id"])
            if not b:
                return tg.safe("sendMessage", chat_id=chat_id, text="Ovozni yuklab bo'lmadi, qayta yuboring.")
            parts = [{"inlineData": {"mimeType": v.get("mime_type") or "audio/ogg", "data": base64.b64encode(b).decode()}},
                     {"text": "Bu ovozli savol. Birinchi qatorda «Savol: ...» deb uni matnga o'gir, keyin javob ber."}]
        else:
            parts = [{"text": "Savol: " + (m.get("text") or "")[:2000]}]
        out = _gem(parts)
        if not out:
            return tg.safe("sendMessage", chat_id=chat_id, text="🤖 AI hozir band, birozdan so'ng qayta yozing.")
        db.run("INSERT INTO ai_usage(uid,day,n) VALUES(?,?,1) ON CONFLICT(uid,day) DO UPDATE SET n=n+1",
               uid, datetime.utcnow().strftime("%Y-%m-%d"))
        out = out.replace("**", "").replace("##", "")
        tg.safe("sendMessage", chat_id=chat_id, text=("🤖 " + e(out))[:4000], parse_mode="HTML",
                reply_to_message_id=m.get("message_id"))
    except Exception:
        log.exception("botai")
        tg.safe("sendMessage", chat_id=chat_id, text="🤖 AI bilan bog'lanib bo'lmadi, birozdan so'ng urinib ko'ring.")


def handle(m, chat_id, uid) -> bool:
    """Oddiy matn, rasm yoki ovoz — VIP uchun AI ustoz. True qaytsa xabar hal qilindi."""
    text = (m.get("text") or "").strip()
    if text.startswith("/") and text not in ("/ai", "/ustoz"):
        return False
    has_media = bool(m.get("photo") or m.get("voice") or m.get("audio"))
    if not has_media and len(text) < 3:
        return False
    if not is_vip(uid):
        tg.safe("sendMessage", chat_id=chat_id, parse_mode="HTML",
                text="🤖 <b>AI ustoz — VIP tarifida</b>\n\nSavolingizni yozing, ovozli xabar yuboring yoki belgi/chorraha rasmini "
                     "yuboring — AI darhol tushuntirib beradi.\n\n👑 VIP bilan: AI ustoz, chorrahalarda ovozli izoh, haftalik hisobot va "
                     "imtihondan o'tish ehtimoli.",
                reply_markup={"inline_keyboard": [[{"text": "👑 VIP tarifini ko'rish", "callback_data": "p:max"}]]})
        return True
    if text in ("/ai", "/ustoz"):
        tg.safe("sendMessage", chat_id=chat_id, parse_mode="HTML",
                text="🤖 <b>AI ustoz</b>\n\nYo'l qoidalari bo'yicha istalgan savolni yozing, ovozli xabar yuboring yoki belgi, "
                     f"chorraha rasmini yuboring.\nBugun qoldi: <b>{max(0, LIMIT - _used(uid))}</b> ta savol.")
        return True
    if _used(uid) >= LIMIT:
        tg.safe("sendMessage", chat_id=chat_id, text=f"Bugungi AI limiti tugadi ({LIMIT} ta). Ertaga davom etamiz.")
        return True
    threading.Thread(target=_work, args=(chat_id, uid, m), daemon=True).start()
    return True


# ---------- chorraha: ovozli izoh (oldindan tayyorlangan) ----------
_MAN = {"t": 0, "d": {}}


def _manifest():
    p = BASE / "site" / "img" / "ai" / "manifest.json"
    try:
        mt = p.stat().st_mtime
        if mt != _MAN["t"]:
            _MAN["d"], _MAN["t"] = json.loads(p.read_text(encoding="utf-8")), mt
    except Exception:
        pass
    return _MAN["d"]


def after_answer(chat_id, uid, q):
    try:
        if q.get("t") != 12 or not is_vip(uid):
            return
        rid = "".join(ch for ch in str(q.get("id") or "") if ch.isalnum() or ch in "._-")[:40]
        it = _manifest().get(f"q_{rid}_x2") or {}
        audio = it.get("audio") or ""
        f = BASE / "site" / "img" / "ai" / os.path.basename(audio) if audio else None
        if f and f.exists():
            with f.open("rb") as fh:
                tg.call("sendAudio", files={"audio": ("izoh.mp3", fh, "audio/mpeg")}, chat_id=chat_id,
                        title="AI izoh — kim birinchi o'tadi", performer="PRAVA.GO")
        elif it.get("text"):
            tg.safe("sendMessage", chat_id=chat_id, text=("🎧 AI izoh: " + e(it["text"]))[:3500], parse_mode="HTML")
    except Exception:
        log.exception("after_answer")


# ---------- o'tish ehtimoli ----------
def prob_line(uid, last: dict) -> str:
    if not is_vip(uid):
        return "\n\n🔒 Imtihondan o'tish ehtimoli — 👑 VIP tarifida"
    n = len(last)
    if n < 40:
        return f"\n\n📈 O'tish ehtimoli: kamida 40 ta savol yeching (hozir {n})"
    acc = sum(last.values()) / n
    # 20 savoldan kamida 18 tasi to'g'ri bo'lish ehtimoli (binomial), qamrov bilan tuzatilgan
    p = sum(math.comb(20, k) * acc ** k * (1 - acc) ** (20 - k) for k in range(18, 21))
    cover = min(1.0, n / 1235)
    p = p * (0.55 + 0.45 * cover)
    return f"\n\n📈 Imtihondan o'tish ehtimoli: <b>{round(p * 100)}%</b> (aniqlik {round(acc * 100)}%)"
