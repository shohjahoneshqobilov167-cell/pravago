# Erkak ovozlarini va yozuv turini sinash: ovozni mustaqil model qayta yozadi, asl matn bilan harfma-harf solishtiriladi
import os, re, sys, json, time, base64, difflib, requests, threading, itertools
import voicelib as v, livelib as L
KS = v.keys(); OUT = os.path.join(v.BASE, "site", "img", "vox"); os.makedirs(OUT, exist_ok=True)
MAN = ("Sen professional o'zbek diktorisan, yigit kishi. Foydalanuvchi yuborgan matnni o'zbek adabiy tilida so'zma-so'z o'qi, hech narsa qo'shma va qisqartirma. "
       "Toshkentlik suxandon kabi aniq, ravon talaffuz qil: o', g', q, h tovushlarini to'g'ri ayt, ruscha yoki inglizcha urg'u bo'lmasin. "
       "Ohang: xotirjam, samimiy, ishonchli yigit ovozi, do'stiga tushuntirayotgandek. Bolalarcha yoki artistona o'qima.")


def cyr(t):
    t = re.sub(r"[ʻʼ‘’`´]", "'", t)
    for a, b in (("O'", "Ў"), ("o'", "ў"), ("G'", "Ғ"), ("g'", "ғ"), ("Sh", "Ш"), ("sh", "ш"), ("Ch", "Ч"), ("ch", "ч"), ("Yo", "Ё"), ("yo", "ё"),
                 ("Yu", "Ю"), ("yu", "ю"), ("Ya", "Я"), ("ya", "я"), ("Ye", "Е"), ("ye", "е"), ("'", "ъ")):
        t = t.replace(a, b)
    t = re.sub(r"\bE", "Э", t); t = re.sub(r"\be", "э", t); t = re.sub(r"(?<=[аоиуўэёюяaiou])e", "э", t)
    return t.translate(str.maketrans("ABDEFGHIJKLMNOPQRSTUVXYZabdefghijklmnopqrstuvxyz", "АБДЕФГҲИЖКЛМНОПҚРСТУВХЙЗабдефгҳижклмнопқрстувхйз"))


SC = {"lat": lambda t: t, "lat2": lambda t: re.sub(r"([OoGg])'", "\\1ʻ", t).replace("'", "ʼ"), "cyr": cyr}


def asr(mp3, k):
    for a in range(4):
        r = requests.post(v.U + "gemini-flash-lite-latest:generateContent", headers={"x-goog-api-key": KS[(k + a) % len(KS)]}, timeout=(6, 60), json={"contents": [{"parts": [
            {"inlineData": {"mimeType": "audio/mpeg", "data": base64.b64encode(mp3).decode()}},
            {"text": "Audio o'zbek tilida. Eshitganingni o'zbek lotin yozuvida aynan qanday aytilgan bo'lsa shunday yoz, xato aytilgan so'zni tuzatma. Birinchi qatorda faqat matn. Ikkinchi qatorda: BAHO: talaffuz tabiiyligi 1-10 | jinsi | xato aytilgan so'zlar."}]}],
            "generationConfig": {"temperature": 0}})
        if r.status_code == 200:
            return r.json()["candidates"][0]["content"]["parts"][0]["text"]
        time.sleep(6)
    return "ASR " + str(r.status_code)


def cer(a, b):
    n = lambda t: re.sub(r"[^a-z]", "", t.lower())
    return difflib.SequenceMatcher(None, n(a), n(b), autojunk=False).ratio()


def one(tag, make, t, i):
    for a in range(3):
        try:
            pcm = make(KS[(i + a) % len(KS)]); b = v.mp3(pcm); open(os.path.join(OUT, tag + ".mp3"), "wb").write(b)
            s = asr(b, i); m = s.strip().split("BAHO")
            print(f"{tag} {cer(t, m[0]):.3f} {len(pcm) / 48000:.0f}s | {' '.join((m[1] if len(m) > 1 else '').split())[:130]}", flush=True); return
        except Exception as ex:
            e = str(ex)
            for q in KS: e = e.replace(q, "***")
            if a == 2: print(tag, "XATO", type(ex).__name__, e[:90], flush=True)
            time.sleep(4)


if __name__ == "__main__":
    M = json.load(open(os.path.join(v.OUT, "manifest.json")))
    T = [M["q_y1114_x2"]["text"], M["sign_1.15"]["text"]]
    ms = L.MODELS[:3]; J = []
    if sys.argv[1] == "a":
        for m, s, (n, t) in itertools.product(ms, SC, enumerate(T)):
            J.append((f"{m[7:15]}_{s}_Charon_{n}", (lambda k, m=m, s=s, t=t: L.say(SC[s](t), m, k, voice="Charon", system=MAN, timeout=90)[0]), t))
    else:   # b <model> <yozuv>
        for vo, (n, t) in itertools.product("Charon Orus Iapetus Achird Puck Algieba Umbriel Schedar".split(), enumerate(T)):
            J.append((f"{vo}_{n}", (lambda k, vo=vo, t=t: L.say(SC[sys.argv[3]](t), sys.argv[2], k, voice=vo, system=MAN, timeout=90)[0]), t))
    it = iter(list(enumerate(J))); lk = threading.Lock()
    def w():
        while True:
            with lk: x = next(it, None)
            if not x: return
            one(x[1][0], x[1][1], x[1][2], x[0])
    W = [threading.Thread(target=w) for _ in range(5)]
    [x.start() for x in W]; [x.join() for x in W]; print("BITDI", flush=True)
