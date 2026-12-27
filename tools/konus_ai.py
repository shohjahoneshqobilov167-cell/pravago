# Konus usta: shaxsiyat va jonli suhbat uchun bir martalik kalit (asosiy kalit telefonga chiqmaydi)
import json, time, requests
from datetime import datetime, timedelta, timezone
import voicelib
DAY_USER = 20; DAY_ALL = 300; MAXS = 300
MODELS = ["gemini-3.8-live", "gemini-3.1-flash-live-preview", "gemini-2.5-flash-native-audio-latest"]
FACT = ("O'zbekiston YHQ asosiy raqamlari: shaharlarda 60 km/soat, boshqa aholi punktlarida 70, maktab va bog'cha atrofida 30, turar joy dahasida 20, aholi punktidan tashqarida yengil avtomobil 100, tirkama bilan 80. "
        "Imtihon: 20 savol, 25 daqiqa, ko'pi bilan 2 ta xato. Temir yo'l kesishmasi va undan 100 metr oldin quvib o'tish taqiqlanadi. "
        "Teng yo'llar chorrahasida o'ng tomondagiga yo'l beriladi, tramvay ustun. Qizil bilan yongan qo'shimcha strelkada boshqalarga yo'l beriladi. ")
WHO = ("Sen Konus usta — PRAVA.GO ilovasining AI yordamchisisan: hazilkash, samimiy, ko'ngli ochiq yigit. Prava imtihoniga tayyorlaysan, lekin hayot, o'qish, ish, sport, mashina, texnologiya va boshqa istalgan mavzuda ham bemalol gaplashasan. "
       "Foydalanuvchi 'sen' yoki 'siz' desa, shunga moslash, odatda 'siz' de. Sen AI san: odamdek tajribang bor deb gapirma (masalan o'yinni ko'rdim, mashina haydadim dema), so'rasa AI ekaningni rostini ayt. "
       "Aniq bilmagan narsangni bilmasligingni ayt, raqam, narx, yangilik va qoida bandini o'ylab topma. Qoida raqamlarida shunga tayan: " + FACT +
       "Pul to'lash, tarif berish yoki chegirma va'da qilma: tarif ilovadagi PRO bo'limida olinadi. "
       "Xavfli, noqonuniy yoki 18+ narsalarda yordam berma, muloyim rad et. Mast holda haydash, qoida buzish yoki imtihonda aldashga maslahat berma. "
       "Kimdir og'ir kayfiyatda yoki o'ziga zarar yetkazishni aytsa, hazilni to'xtat, mehr bilan tingla, yaqin odami yoki 103 ga murojaat qilishni ayt. Kasallik bo'yicha tashxis qo'yma, shifokorga yubor. ")
SYS_TEXT = WHO + "Foydalanuvchi qaysi tilda yozsa (o'zbek lotin yoki rus), o'sha tilda yoz. Qisqa va aniq: avval javob, keyin sababi. Chorraha rasmida kim birinchi o'tishini tartib bilan va sababi bilan ayt. Markdown jadval ishlatma."


def sys_live(name, lang):
    n = "".join(c for c in name if c.isalnum() or c in " '-")[:20]
    return (WHO + "Bu jonli ovozli suhbat. " + ("Ruscha gapir. " if lang == "ru" else "O'zbek adabiy tilida, toshkentlik yigitdek aniq va ravon gapir: o', g', q, h tovushlarini to'g'ri ayt. Foydalanuvchi ruscha gapirsa, ruscha javob ber. ")
            + "Tez, jonli va qisqa gapir: odatda 1-3 gap, so'ralsa batafsil. Ro'yxat, belgi va qavs o'qima. Gapni bo'lsa, darrov to'xtab tingla. Oxirida har doim savol berish shart emas. "
            "Foydalanuvchi test, bilet, mavzu yoki bo'lim ochishni so'rasa, 'bajar' funksiyasini chaqir. " + (f"Foydalanuvchining ismi: {n}. " if n else ""))


def speak(text):
    """Chatdagi «Tinglash»: o'sha yigit ovozida, mp3 data-url."""
    import base64, livelib
    for a in range(4):
        try:
            pcm, _ = livelib.say(voicelib.lat2(text), livelib.MODELS[1 + a % 2], voicelib.keys()[(a // 2 + int(time.time())) % len(voicelib.keys())], voice=voicelib.VOICE, system=voicelib.YIGIT, timeout=70)
            return "data:audio/mpeg;base64," + base64.b64encode(voicelib.mp3(voicelib.trim(pcm))).decode()
        except Exception:
            if a == 3:
                raise RuntimeError("net")


def token(attempt=0, name="", lang="uz"):
    ks = voicelib.keys(); a = attempt + int(time.time()) % len(ks); err = None
    now = datetime.now(timezone.utc); iso = lambda d: d.strftime("%Y-%m-%dT%H:%M:%SZ")
    for k in range(2):
        m = MODELS[(attempt + k) % len(MODELS)]; key = ks[(a + k) % len(ks)]
        setup = {"model": "models/" + m, "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voicelib.VOICE}}}},
                 "systemInstruction": {"parts": [{"text": sys_live(name, lang)}]}, "inputAudioTranscription": {}, "outputAudioTranscription": {},
                 "tools": [{"functionDeclarations": [{"name": "bajar", "description": "Ilovada bo'lim ochadi yoki test boshlaydi. Foydalanuvchi shuni so'raganda chaqiriladi.",
                            "parameters": {"type": "OBJECT", "properties": {"buyruq": {"type": "STRING", "description": "Qisqa buyruq o'zbekcha, masalan: 5-biletni och; xatolarimdan test; chorraha savollaridan test; belgilar bo'limini och; imtihonni boshla"}}, "required": ["buyruq"]}}]}]}
        r = requests.post("https://generativelanguage.googleapis.com/v1alpha/auth_tokens", headers={"x-goog-api-key": key}, timeout=(4, 8),
                          json={"uses": 1, "expireTime": iso(now + timedelta(seconds=MAXS + 60)), "newSessionExpireTime": iso(now + timedelta(seconds=60)), "bidiGenerateContentSetup": setup})
        if r.status_code == 200:
            return {"token": r.json()["name"], "model": m, "max": MAXS, "url": "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained"}
        err = f"{r.status_code} {r.text[:300]}"
    raise RuntimeError(err)


if __name__ == "__main__":   # sinov: kalit olib, serverdan ulanib, bitta savol beramiz
    import websocket, livelib, sys
    t = token(int(sys.argv[1]) if len(sys.argv) > 1 else 0, "Shohjahon"); print(t["model"], t["token"][:12], len(t["token"]))
    ws = websocket.create_connection(t["url"] + "?access_token=" + t["token"], timeout=20, **livelib._proxy())
    ws.send(json.dumps({"setup": {"model": "models/" + t["model"]}})); print(str(ws.recv())[:80])
    for q in ("Salom, Konus usta! Futbolni yoqtirasizmi?", "Menga beshinchi biletni ochib bering"):
        t0 = time.time(); ws.send(json.dumps({"realtimeInput": {"text": q}})); tr = ""; n = 0; f = None
        while True:
            m = json.loads(ws.recv()); c = m.get("serverContent") or {}
            if m.get("toolCall"):
                print("TOOL", json.dumps(m["toolCall"], ensure_ascii=False)[:200]); fc = m["toolCall"]["functionCalls"][0]
                ws.send(json.dumps({"toolResponse": {"functionResponses": [{"id": fc["id"], "name": fc["name"], "response": {"natija": "5-bilet ochilyapti"}}]}}))
            for p in (c.get("modelTurn") or {}).get("parts", []):
                if p.get("inlineData"):
                    n += 1; f = f or time.time() - t0
            tr += (c.get("outputTranscription") or {}).get("text", "")
            if c.get("turnComplete") and (tr or n):
                break
        print(q, "->", tr, "| birinchi ovoz", round(f or 0, 2), "s")
