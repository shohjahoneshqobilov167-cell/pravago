"""Prava.Go kanal postlari: kuniga 3 ta qoralama -> admin tasdiqlaydi -> @PravaPro_Uz kanaliga.

Vaqtlar (Toshkent): 09:00 va 14:00 hayotiy foydali maslahat, 19:00 yangilik yoki bot haqida.
Admin «👎 Yoqmadi» desa — 2 soatdan keyin yaxshiroq yangi variant yuboriladi.
cron_hourly har soatda tick() ni chaqiradi; admin /post buyrug'i bilan darhol qoralama oladi.
"""
import html
import io
import json
import logging
import os
import random
import re
import time
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import db
import tg
from config import ADMIN_IDS, BASE, TZ

log = logging.getLogger("news")
CHANNEL = os.environ.get("NEWS_CHANNEL", "@PravaPro_Uz")
BOT_USER = "@PravaPro_UzBot"
SLOTS = {9: "life", 14: "life", 19: "evening"}
RETRY_SEC = 2 * 3600
FONTS = BASE / "fonts"
OUT = BASE / "news_img"
e = html.escape

PROMOS = [
    ("📚 1235 ta rasmiy imtihon savoli", ["Barcha savollar YHQ asosida", "Har javobda qoida bandi", "Xatolar ustida aqlli takrorlash"]),
    ("🎫 62 ta bilet — haqiqiy imtihon kabi", ["20 savol, 25 daqiqa", "2 tadan ortiq xato — imtihon tugaydi", "Natija va xatolar tahlili"]),
    ("🚦 Chorrahalar — eng qiyin mavzu", ["131 ta chorraha holati", "Kim birinchi o'tishini ovozli tushuntirish", "Rasm bilan aniq misollar"]),
    ("🪧 293 ta yo'l belgisi bir joyda", ["Har bir belgi tavsifi bilan", "Belgilar testi", "Kuniga 20 ta yangi belgi"]),
    ("🎯 Kuniga 20 savol — 15 daqiqa", ["Bot har kuni eslatadi", "Yechilgan savol qayta tushmaydi", "Seriya bilan motivatsiya 🔥"]),
    ("⚔️ Do'stingiz bilan bellashing", ["Jang 1×1 — real vaqtda", "Kim tezroq va to'g'riroq", "Reytingda birinchi bo'ling"]),
    ("🎬 22 ta video dars — bepul", ["Ketma-ket, tushunarli", "Har darsdan keyin savollar", "Telefon va kompyuterda"]),
    ("📊 Imtihonga tayyormisiz?", ["Tayyorlik foizi va zaif mavzular", "Imtihon sanasi bo'yicha kunlik reja", "O'tish ehtimoli (VIP)"]),
]

LIFE = [
    ("❄️ Qishda mashinani qanday qizdirish kerak?", ["Dvigatelni 1–2 daqiqa ishlatib, keyin sekin yo'lga chiqing", "Uzoq joyida qizdirish yoqilg'ini behuda yoqadi", "Birinchi kilometrlarda keskin gaz bermang"]),
    ("🛞 Shina bosimini oyiga bir marta tekshiring", ["Past bosim yoqilg'i sarfini oshiradi", "Shina tez yeyiladi, boshqaruv yomonlashadi", "Me'yor odatda haydovchi eshigi ochilgan joyda yozilgan"]),
    ("⛽ Yoqilg'ini tejashning oddiy usullari", ["Keskin tezlanish va tormozdan qoching", "Bagajdagi keraksiz yukni olib tashlang", "Shina bosimini me'yorda saqlang"]),
    ("📵 Rulda telefon — eng xavfli odat", ["Bir necha soniya ekranga qarash — ko'r-ko'rona o'nlab metr yurish", "Muhim qo'ng'iroq bo'lsa — to'xtab gaplashing", "Navigatorni yo'lga chiqishdan oldin sozlang"]),
    ("😴 Uzoq yo'lda charchoqni yengish", ["Har 2 soatda to'xtab, 10–15 daqiqa dam oling", "Esnash va ko'z og'irlashishi — to'xtash vaqti", "Kofe qisqa yordam beradi, uyquni almashtirmaydi"]),
    ("👶 Bola xavfsizligi: avtokreslo shart", ["Bolani hech qachon qo'lda ushlab o'tirmang", "Kreslo yoshiga va vazniga mos bo'lsin", "Old o'rindiqda xavfsizlik yostig'i bolaga xavfli bo'lishi mumkin"]),
    ("🔒 Orqa o'rindiqda ham kamar taqing", ["Avariyada kamarsiz yo'lovchi oldingilarga zarba beradi", "Kamar hayotni saqlab qolishning eng oddiy usuli", "Qisqa masofada ham taqish odatini qiling"]),
    ("🌫 Tumanda qanday haydash kerak?", ["Tezlikni sezilarli pasaytiring", "Yaqin chiroq va tuman chiroqlarini yoqing", "Uzoq chiroq tumanda ko'rinishni yomonlashtiradi"]),
    ("🧯 Mashinangizda shular bormi?", ["Aptechka — dorilar muddatini tekshiring", "O't o'chirgich va avariya to'xtash belgisi", "Qishda — qo'lqop, cho'tka va muz qirg'ich"]),
    ("🚶 Piyodalar o'tish joyiga yaqinlashganda", ["Tezlikni oldindan pasaytiring", "Qo'shni qatordagi mashina to'xtasa — sabab bo'lishi mumkin", "Kechqurun qorong'i kiyimdagi piyodani kech ko'rasiz"]),
    ("🌧 Yomg'irdan keyingi birinchi soat eng sirpanchiq", ["Yo'ldagi chang va moy suv bilan aralashadi", "Masofani odatdagidan kattaroq tuting", "Keskin burilish va tormozdan saqlaning"]),
    ("🧊 Muzli yo'lda tormoz qanday bosiladi?", ["Pedalni silliq va oldindan bosing", "Burilishdan oldin tezlikni kamaytiring", "Masofani bir necha baravar uzaytiring"]),
    ("🔋 Akkumulyator qishda tez o'tiradi", ["Qisqa yurishlarda u to'liq zaryadlanmaydi", "Mashinani uzoq qoldirsangiz — vaqti-vaqti bilan yurgizing", "Klemmalar toza va mahkam bo'lsin"]),
    ("🪟 Oyna yuvish suyuqligini qishga almashtiring", ["Oddiy suv muzlab, idishni yorib yuborishi mumkin", "Qishki suyuqlik oynani tez tozalaydi", "Cho'tkalar (dvorniklar) holatini ham tekshiring"]),
    ("🚗 Oldingi mashinagacha masofa — sizning vaqtingiz", ["Masofa kichik bo'lsa, to'xtashga ulgurmaysiz", "Tezlik oshgani sari masofa ham oshishi kerak", "Yomon ob-havoda masofani ikki baravar oshiring"]),
    ("🍷 Ichib rulga o'tirmang — hatto «ozgina» ham", ["Reaksiya sekinlashadi, xavf noto'g'ri baholanadi", "Taksi yoki hushyor haydovchi — eng to'g'ri tanlov", "Ertalab ham organizmda alkogol qolishi mumkin"]),
    ("🅿️ To'g'ri to'xtab turish — qo'shnilarga hurmat", ["Darvoza va chiqish yo'lini to'smang", "Piyodalar yo'lagida to'xtamang", "Avariya chiroqlari to'xtab turishga ruxsat bermaydi"]),
    ("🛣 Uzoq safarga chiqishdan oldin tekshiring", ["Shinalar, moy va sovutish suyuqligi", "Chiroqlar va tormoz", "Hujjatlar va zaxira g'ildirak"]),
    ("👀 Ko'zgularni to'g'ri sozlang", ["Yon ko'zguda o'z mashinangiz kam ko'rinsin", "«O'lik zona»ni yelka orqali tekshiring", "Qator almashishdan oldin har doim qarang"]),
    ("🚦 Sariq chiroq — tezlash emas, to'xtashga tayyorlanish", ["Xavfsiz to'xtay olsangiz — to'xtang", "Chorrahada sariqqa «ulgurish» avariyalarning ko'p sababi", "Svetofor oldidan tezlikni oldindan pasaytiring"]),
]


# ---------- yordamchilar ----------
def _env(k: str) -> str:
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


def _now():
    return datetime.now(ZoneInfo(TZ))


def _init():
    db.run("""CREATE TABLE IF NOT EXISTS news(id INTEGER PRIMARY KEY, day TEXT, slot INTEGER, kind TEXT, caption TEXT,
              img TEXT, file_id TEXT, status TEXT DEFAULT 'pending', msgs TEXT, created INTEGER, decided INTEGER,
              parent INTEGER, tries INTEGER DEFAULT 1, ref TEXT, post_id INTEGER)""")


def _gem(prompt: str, search: bool = False, temp: float = 0.8) -> tuple[str, list]:
    key = _env("GEMINI_API_KEY")
    if not key:
        return "", []
    import requests
    body = {"contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": temp, "maxOutputTokens": 700}}
    if search:
        body["tools"] = [{"google_search": {}}]
    for m in ("gemini-flash-lite-latest", "gemini-flash-latest"):
        try:
            r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",
                              params={"key": key}, json=body, timeout=40)
            if r.status_code != 200:
                log.warning("gem %s %s", m, r.status_code)
                continue
            j = r.json()
            c = (j.get("candidates") or [{}])[0]
            txt = "".join(p.get("text", "") for p in (c.get("content") or {}).get("parts", []))
            src = [ch.get("web", {}) for ch in (c.get("groundingMetadata") or {}).get("groundingChunks", [])]
            if txt.strip():
                return txt.strip(), src
        except Exception:
            log.exception("gem")
    return "", []


def _json(txt: str):
    m = re.search(r"\{.*\}", txt, re.S)
    if not m:
        return None
    try:
        return json.loads(m.group(0))
    except ValueError:
        return None


def _clean(s: str, n: int) -> str:
    s = re.sub(r"\s+", " ", str(s or "")).strip()
    return s if len(s) <= n else s[:n - 1].rsplit(" ", 1)[0] + "…"


# ---------- rasm ----------
def _font(w: str, size: int):
    from PIL import ImageFont
    name = {"x": "Montserrat_800ExtraBold.ttf", "s": "Montserrat_600SemiBold.ttf", "m": "Montserrat_500Medium.ttf"}[w]
    try:
        return ImageFont.truetype(str(FONTS / name), size)
    except OSError:
        return ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", size)


def _wrap(d, text, font, width):
    words, lines, cur = str(text).split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=font) <= width:
            cur = t
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def card(tag: str, title: str, sub: str = "", pic: Path | None = None) -> bytes:
    from PIL import Image, ImageDraw, ImageFilter
    W = H = 1080
    im = Image.new("RGB", (W, H), "#0B132B")
    glow = Image.new("RGB", (W, H), "#0B132B")
    g = ImageDraw.Draw(glow)
    g.ellipse((-260, -300, 560, 420), fill="#1d4a63")
    g.ellipse((620, 700, 1400, 1400), fill="#6b3a10")
    g.ellipse((700, -200, 1300, 300), fill="#24324f")
    im = Image.blend(im, glow.filter(ImageFilter.GaussianBlur(140)), 1.0)
    d = ImageDraw.Draw(im)
    # brend
    d.rounded_rectangle((60, 60, 124, 124), 18, fill="#F4D6B0")
    d.text((92, 92), "P", font=_font("x", 40), fill="#0B132B", anchor="mm")
    d.text((142, 92), "PRAVA.GO", font=_font("x", 34), fill="#F7F1E8", anchor="lm")
    f_tag = _font("s", 26)
    tw = d.textlength(tag, font=f_tag)
    d.rounded_rectangle((W - 60 - tw - 44, 66, W - 60, 118), 26, fill="#5BC0DE")
    d.text((W - 60 - (tw + 44) / 2, 92), tag, font=f_tag, fill="#0B132B", anchor="mm")
    y = 170
    if pic and pic.exists():
        try:
            p = Image.open(pic).convert("RGB")
            box_w, box_h = W - 120, 470
            p.thumbnail((box_w - 40, box_h - 40))
            d.rounded_rectangle((60, y, W - 60, y + box_h), 28, fill="#FFFFFF")
            im.paste(p, (60 + (box_w - p.width) // 2, y + (box_h - p.height) // 2))
            y += box_h + 40
        except Exception:
            log.exception("pic")
    if y < 400:  # rasmsiz: yo'l motivi + markazdagi sarlavha
        d.polygon([(W * .5 - 70, 620), (W * .5 + 70, 620), (W + 140, H - 130), (-140, H - 130)], fill="#16213D")
        d.line([(W * .5 - 70, 620), (-140, H - 130)], fill="#3A506B", width=6)
        d.line([(W * .5 + 70, 620), (W + 140, H - 130)], fill="#3A506B", width=6)
        yy, seg = 640, 26
        while yy < H - 150:
            t = (yy - 620) / (H - 130 - 620)
            w2 = 6 + 14 * t
            d.rectangle((W / 2 - w2 / 2, yy, W / 2 + w2 / 2, yy + seg * (0.6 + t)), fill="#F4D6B0")
            yy += seg * (1.6 + 2.2 * t)
        f_t = _font("x", 64)
        lines = _wrap(d, title, f_t, W - 120)[:5]
        lh = f_t.size + 14
        f_s = _font("m", 34)
        sl = _wrap(d, sub, f_s, W - 120)[:2] if sub else []
        block = len(lines) * lh + (len(sl) * 46 + 18 if sl else 0)
        y = 160 + max(0, (440 - block) // 2)
        for i, ln in enumerate(lines):
            d.text((60, y + i * lh), ln, font=f_t, fill="#F7F1E8")
        y += len(lines) * lh + 18
        for i, ln in enumerate(sl):
            d.text((60, y + i * 46), ln, font=f_s, fill="#C9D6E6")
    else:
        f_t = _font("x", 46)
        lines = _wrap(d, title, f_t, W - 120)
        if len(lines) > 3:
            lines = lines[:3]
            lines[-1] = lines[-1].rstrip(".,") + "…"
        lh = f_t.size + 14
        for i, ln in enumerate(lines):
            d.text((60, y + i * lh), ln, font=f_t, fill="#F7F1E8")
        y += len(lines) * lh + 14
        if sub and y < H - 200:
            f_s = _font("m", 32)
            for i, ln in enumerate(_wrap(d, sub, f_s, W - 120)[:2]):
                d.text((60, y + i * 44), ln, font=f_s, fill="#C9D6E6")
    # pastki chiziq
    for x in range(60, W - 60):
        t = (x - 60) / (W - 120)
        c = tuple(int(a + (b - a) * t) for a, b in zip((91, 192, 222), (217, 119, 6)))
        d.line((x, H - 120, x, H - 114), fill=c)
    d.text((60, H - 72), BOT_USER, font=_font("s", 30), fill="#F4D6B0", anchor="lm")
    d.text((W - 60, H - 72), "t.me/PravaPro_Uz", font=_font("m", 28), fill="#9DB0C9", anchor="rm")
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=88)
    return buf.getvalue()


# ---------- kontent ----------
def _questions():
    import bot
    return [q for q in bot.QS if q.get("o") and len(q["o"]) >= 2]


def _used(kind: str) -> set:
    return {r["ref"] for r in db.q("SELECT ref FROM news WHERE kind=? AND ref IS NOT NULL", kind)}


def _pic(name):
    for p in (BASE / "img" / name, BASE / "site" / "img" / name):
        if p.exists():
            return p
    return None


def make_quiz(better=False):
    import bot
    used = _used("quiz")
    qs = [q for q in _questions() if q["id"] not in used and q.get("img") and len(q["q"]) < 170 and all(len(o) < 90 for o in q["o"])]
    if not qs:
        qs = [q for q in _questions() if q.get("img")]
    q = random.choice(qs)
    opts = list(q["o"])
    random.shuffle(opts)
    L = "ABCDEF"
    ci = opts.index(q["o"][0])
    expl = _clean(q.get("e") or "", 220)
    cap = (f"🚦 <b>Kun savoli — siz bilasizmi?</b>\n\n<b>{e(q['q'])}</b>\n\n"
           + "\n".join(f"{L[i]}) {e(o)}" for i, o in enumerate(opts))
           + f"\n\n✅ Javob: <tg-spoiler>{L[ci]}) {e(q['o'][0])}</tg-spoiler>"
           + (f"\n<blockquote>💡 <tg-spoiler>{e(expl)}</tg-spoiler></blockquote>" if expl else "")
           + f"\n\nJavobingizni izohda yozing 👇\n🚗 Ko'proq savollar: {BOT_USER}")
    img = card("KUN SAVOLI", _clean(q["q"], 120), "", _pic(q["img"]))
    return "quiz", cap, img, q["id"]


def make_tip(better=False):
    used = _used("tip")
    qs = [q for q in _questions() if q.get("e") and len(q["e"]) > 60 and q["id"] not in used]
    q = random.choice(qs or [q for q in _questions() if q.get("e")])
    fact = f"Savol: {q['q']}\nTo'g'ri javob: {q['o'][0]}\nIzoh: {q['e']}" + (f"\nYHQ bandi: {q['rule']}" if q.get("rule") else "")
    prompt = ("Sen o'zbek tilidagi haydovchilik imtihoni Telegram kanali muharririsan. Quyidagi FAKTGA tayanib, "
              "kanal uchun juda qisqa foydali maslahat yoz. Faqat faktdagi ma'lumotdan foydalan, yangi qoida yoki raqam to'qima. "
              "Lotin yozuvida, sodda va do'stona. JSON qaytar: "
              '{"title":"emoji bilan boshlanuvchi qisqa sarlavha (6-9 so\'z)","points":["2-3 ta qisqa band, har biri 12 so\'zgacha"],'
              '"image_text":"rasmdagi qisqa sarlavha (4-7 so\'z, emojisiz)"}'
              + ("\nOldingi variant yoqmadi: yanada qiziqarli, aniqroq va jonliroq yoz." if better else "")
              + "\n\nFAKT:\n" + fact)
    j = _json(_gem(prompt, temp=0.9 if better else 0.7)[0]) or {}
    title = _clean(j.get("title") or ("📌 Bilib qo'ying: " + _clean(q["q"], 60)), 90)
    pts = [p for p in (j.get("points") or []) if isinstance(p, str)][:3] or [_clean(q["e"], 160)]
    itxt = _clean(j.get("image_text") or q["o"][0], 70)
    cap = (f"<b>{e(title)}</b>\n\n<blockquote>" + "\n".join(f"✔️ {e(_clean(p, 140))}" for p in pts) + "</blockquote>"
           + (f"\n📖 YHQ, {e(str(q['rule']))}-band" if q.get("rule") else "")
           + f"\n\n🧠 O'zingizni sinab ko'ring: {BOT_USER}")
    img = card("MASLAHAT", itxt, "" if q.get("img") else _clean(pts[0], 110), _pic(q["img"]) if q.get("img") else None)
    return "tip", cap, img, q["id"]


def make_life(better=False):
    used = [r["ref"] for r in db.q("SELECT ref FROM news WHERE kind='life' ORDER BY id DESC LIMIT 15")]
    pool = [x for x in LIFE if x[0] not in used] or LIFE
    t, pts = random.choice(pool)
    prompt = ("Sen o'zbek tilidagi avto Telegram kanali muharririsan. O'quvchilar — oddiy kattalar, ko'pi haydovchilik bilan "
              "qiziqmaydi. Quyidagi mavzuda ularni qiziqtiradigan, hayotda foydali, juda qisqa post yoz. Qo'rqitma, ma'ruza o'qima, "
              "do'stona va jonli yoz. Aniq jarima summalari, qonun moddalari yoki statistik raqamlarni to'qima. Lotin yozuvida. JSON: "
              '{"title":"emoji bilan boshlanuvchi qiziq sarlavha (5-9 so\'z)","points":["2-3 ta qisqa band, har biri 14 so\'zgacha"],'
              '"hook":"bitta qisqa jonli gap yoki savol, o\'quvchini o\'ylatadigan"}'
              + ("\nOldingi variant yoqmadi — boshqacha, qiziqroq yondashuv bilan yoz." if better else "")
              + f"\n\nMavzu: {t}\nAsosiy fikrlar: " + "; ".join(pts))
    j = _json(_gem(prompt, temp=0.95 if better else 0.8)[0]) or {}
    title = _clean(j.get("title") or t, 90)
    p2 = [p for p in (j.get("points") or []) if isinstance(p, str)][:3] or pts
    hook = _clean(j.get("hook") or "", 160)
    cap = (f"<b>{e(title)}</b>\n\n" + (f"{e(hook)}\n\n" if hook else "") + "<blockquote>"
           + "\n".join(f"✔️ {e(_clean(p, 150))}" for p in p2) + "</blockquote>"
           + f"\n\n🚗 Foydali bo'lsa — yaqinlaringizga ulashing\n📲 {BOT_USER}")
    img = card("FOYDALI", re.sub(r"^\W+\s*", "", title), _clean(p2[0], 110))
    return "life", cap, img, t


def make_news(better=False):
    prompt = ("O'zbekistonda so'nggi 10 kun ichida chiqqan bitta HAQIQIY yangilikni top: yo'l harakati qoidalari, "
              "haydovchilik guvohnomasi, imtihon, jarimalar, YHXBB yoki avtomobil yo'llari haqida. Faqat ishonchli manbadan "
              "(gazeta.uz, kun.uz, daryo.uz, uza.uz, lex.uz, gov.uz va h.k.). Topa olmasang {\"none\":true} qaytar. "
              "Aks holda o'zbek lotin yozuvida JSON qaytar: "
              '{"title":"emoji bilan qisqa sarlavha","summary":"2 ta qisqa gap","url":"manba havolasi","image_text":"4-7 so\'zli sarlavha"}'
              + ("\nOldingi yangilik yoqmadi — boshqa, muhimroq yangilikni tanla." if better else ""))
    txt, src = _gem(prompt, search=True, temp=0.4)
    j = _json(txt) or {}
    if j.get("none") or not j.get("title") or not src:
        return None
    url = str(j.get("url") or "")
    if not url.startswith("http"):
        url = (src[0].get("uri") or "") if src else ""
    if not url:
        return None
    title = _clean(j["title"], 90)
    if _used("news") & {title}:
        return None
    cap = (f"<b>{e(title)}</b>\n\n{e(_clean(j.get('summary'), 320))}\n\n🔗 <a href=\"{e(url)}\">Manba</a>"
           f"\n\n🚗 Imtihonga tayyorlaning: {BOT_USER}")
    img = card("YANGILIK", _clean(j.get("image_text") or title, 70))
    return "news", cap, img, title


def make_promo(better=False):
    used = [r["ref"] for r in db.q("SELECT ref FROM news WHERE kind='promo' ORDER BY id DESC LIMIT 6")]
    pool = [p for p in PROMOS if p[0] not in used] or PROMOS
    t, pts = random.choice(pool)
    cap = (f"<b>{e(t)}</b>\n\n<blockquote>" + "\n".join(f"✔️ {e(p)}" for p in pts) + "</blockquote>"
           f"\n\nBepul boshlang 👉 {BOT_USER}")
    img = card("PRAVA.GO BOT", re.sub(r"^\W+\s*", "", t), " · ".join(pts[:2]))
    return "promo", cap, img, t


def build(kind: str, better=False):
    if kind == "evening":
        return make_news(better) or (make_promo(better) if random.random() < 0.4 else make_life(better))
    if kind == "news":
        return make_news(better) or make_promo(better)
    return {"quiz": make_quiz, "tip": make_tip, "promo": make_promo, "life": make_life}.get(kind, make_life)(better)


# ---------- yuborish ----------
def _kb(nid: int):
    return {"inline_keyboard": [[{"text": "✅ Kanalga joylash", "callback_data": f"nw:ok:{nid}"},
                                 {"text": "👎 Yoqmadi", "callback_data": f"nw:no:{nid}"}]]}


def draft(slot: int, kind: str, parent: int | None = None, tries: int = 1, to=None) -> int | None:
    _init()
    kind2, cap, img, ref = build(kind, better=bool(parent))
    OUT.mkdir(exist_ok=True)
    day = _now().date().isoformat()
    nid = db.run("INSERT INTO news(day,slot,kind,caption,status,created,parent,tries,ref) VALUES(?,?,?,?,?,?,?,?,?)",
                 day, slot, kind2, cap, "pending", int(time.time()), parent, tries, ref)
    if not isinstance(nid, int):
        nid = db.one("SELECT MAX(id) i FROM news")["i"]
    path = OUT / f"n{nid}.jpg"
    path.write_bytes(img)
    head = ""
    msgs, fid = [], None
    for a in (to or ADMIN_IDS):
        try:
            if fid:
                r = tg.call("sendPhoto", chat_id=a, photo=fid, caption=head + cap, parse_mode="HTML", reply_markup=_kb(nid))
            else:
                with path.open("rb") as fh:
                    r = tg.call("sendPhoto", files={"photo": (path.name, fh, "image/jpeg")}, chat_id=a,
                                caption=head + cap, parse_mode="HTML", reply_markup=_kb(nid))
                fid = r["photo"][-1]["file_id"]
            msgs.append([a, r["message_id"]])
        except Exception:
            log.exception("news draft send")
    db.run("UPDATE news SET img=?, file_id=?, msgs=? WHERE id=?", str(path), fid, json.dumps(msgs), nid)
    return nid


def _mark(row, markup):
    for a, mid in json.loads(row["msgs"] or "[]"):
        tg.safe("editMessageReplyMarkup", chat_id=a, message_id=mid, reply_markup=markup)


def on_cb(cb: dict, parts: list) -> None:
    uid = cb["from"]["id"]
    if uid not in ADMIN_IDS or len(parts) != 3 or not parts[2].isdigit():
        tg.safe("answerCallbackQuery", callback_query_id=cb["id"])
        return
    _init()
    row = db.one("SELECT * FROM news WHERE id=?", int(parts[2]))
    if not row or row["status"] != "pending":
        tg.safe("answerCallbackQuery", callback_query_id=cb["id"], text="Bu qoralama allaqachon hal qilingan")
        return
    if parts[1] == "ok":
        try:
            if row["file_id"]:
                r = tg.call("sendPhoto", chat_id=CHANNEL, photo=row["file_id"], caption=row["caption"], parse_mode="HTML")
            else:
                with open(row["img"], "rb") as fh:
                    r = tg.call("sendPhoto", files={"photo": ("p.jpg", fh, "image/jpeg")}, chat_id=CHANNEL,
                                caption=row["caption"], parse_mode="HTML")
        except Exception as ex:
            log.exception("channel post")
            tg.safe("answerCallbackQuery", callback_query_id=cb["id"], show_alert=True,
                    text=f"Kanalga joylab bo'lmadi. Botni {CHANNEL} kanaliga admin qiling (xabar yuborish huquqi bilan) va qayta bosing.\n\n{str(ex)[:80]}")
            return
        db.run("UPDATE news SET status='posted', decided=?, post_id=? WHERE id=?", int(time.time()), r.get("message_id"), row["id"])
        link = f"https://t.me/{CHANNEL.lstrip('@')}/{r.get('message_id')}"
        _mark(row, {"inline_keyboard": [[{"text": "✅ Kanalga joylandi — ochish", "url": link}]]})
        tg.safe("answerCallbackQuery", callback_query_id=cb["id"], text="✅ Kanalga joylandi")
    elif parts[1] == "no":
        db.run("UPDATE news SET status='rejected', decided=? WHERE id=?", int(time.time()), row["id"])
        _mark(row, {"inline_keyboard": [[{"text": "👎 Rad etildi — 2 soatdan keyin yangi variant", "callback_data": "nw:x:0"}]]})
        tg.safe("answerCallbackQuery", callback_query_id=cb["id"], text="Tushunarli. 2 soatdan keyin yaxshiroq variant yuboraman")


def tick() -> None:
    """Har soatda: vaqti kelgan slot uchun qoralama, rad etilganlar uchun 2 soatdan keyin yangi variant."""
    _init()
    db.run("CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT)")
    now = _now()
    day, h = now.date().isoformat(), now.hour
    lk = db.one("SELECT v FROM meta WHERE k='news_lock'")
    if lk and time.time() - float(lk["v"] or 0) < 600:
        return
    db.run("INSERT OR REPLACE INTO meta(k,v) VALUES('news_lock',?)", str(time.time()))
    try:
        for slot, kind in SLOTS.items():
            if slot <= h < slot + 3 and not db.one("SELECT 1 FROM news WHERE day=? AND slot=? AND parent IS NULL", day, slot):
                draft(slot, kind)
        for r in db.q("SELECT * FROM news WHERE status='rejected' AND decided<=? AND tries<6", int(time.time()) - RETRY_SEC + 300):
            if db.one("SELECT 1 FROM news WHERE parent=?", r["id"]):
                continue
            if 0 <= now.hour < 7:
                continue  # tunda bezovta qilmaymiz
            draft(r["slot"], "evening" if r["kind"] in ("news", "promo") else r["kind"],
                  parent=r["id"], tries=(r["tries"] or 1) + 1)
    finally:
        db.run("DELETE FROM meta WHERE k='news_lock'")


def manual(chat_id: int, args: list) -> None:
    kind = (args[0] if args else "").lower()
    kind = {"savol": "quiz", "quiz": "quiz", "maslahat": "tip", "tip": "tip", "yangilik": "news", "news": "news",
            "bot": "promo", "promo": "promo", "foydali": "life", "life": "life"}.get(kind) or "life"
    tg.safe("sendMessage", chat_id=chat_id, text="⏳ Qoralama tayyorlanmoqda… (/post foydali | savol | maslahat | yangilik | bot)")
    import threading
    threading.Thread(target=lambda: draft(_now().hour, kind, parent=0, to=[chat_id]), daemon=True).start()
