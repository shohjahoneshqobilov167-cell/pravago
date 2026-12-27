# Konus usta gaplarini ovozlash: site/img/konus/<til>_<tur><n>.mp3 . Guruhlab TTS, bo'lish, keyin har bo'lakni eshitib tekshirish.
import os, sys, re, json, time, base64, difflib
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "gen3.py")).read()
exec(src[:src.index("todo = [")])
KO = os.path.join(BASE, "site", "img", "konus"); os.makedirs(KO, exist_ok=True)
L = json.load(open(os.path.join(BASE, "konus.json")))
VOICE = os.environ.get("KONUS_VOICE", "Algenib")

def say(lines, lang):
    mood = ("Sen qattiqqo'l, lekin hazilkash haydovchilik instruktorisan. Erkak ovozi, baland, jonli va ifodali. "
            "Quyidagi qisqa gaplarni o'zbek tilida birma-bir ayt.") if lang == "uz" else (
            "Ты строгий, но весёлый инструктор по вождению. Мужской голос, громко, живо и выразительно. Произнеси короткие фразы по-русски одну за другой.")
    gap = " Har bir gapdan keyin 2 soniya to'liq jim tur. Raqamlarni aytma.\n\n" if lang == "uz" else " После каждой фразы полная тишина 2 секунды. Номера не произноси.\n\n"
    body = {"contents": [{"role": "user", "parts": [{"text": mood + gap + "\n\n".join(lines)}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}}}
    last = None
    for k in KEYS:
        r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{TTS}:generateContent", json=body, headers={"x-goog-api-key": k}, timeout=180)
        if r.status_code == 200:
            return base64.b64decode(r.json()["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
        last = f"{r.status_code} {r.text[:100]}"
    raise RuntimeError(last)

def trim(p):
    en, w = frames(p, 0.02); m = max(en) if en else 0
    on = [i for i, e in enumerate(en) if e > m * 0.04]
    if not on:
        return p
    a = max(0, on[0] - 3); b = min(len(en), on[-1] + 8)
    return p[a * w * 2:b * w * 2]

def cut(pcm, n):
    en, w = frames(pcm, 0.05); m = max(en); sil, st = [], None
    for i, e in enumerate(en + [m]):
        if e < m * 0.04:
            st = i if st is None else st
        else:
            if st is not None and st > 3:
                sil.append((i - st, st, i))
            st = None
    if len(sil) < n - 1:
        return None
    c = sorted(sorted(sil, reverse=True)[:n - 1], key=lambda s: s[1])
    pts = [0] + [((s[1] + s[2]) // 2) * w * 2 for s in c] + [len(pcm)]
    return [trim(pcm[pts[i]:pts[i + 1]]) for i in range(n)]

def norm(t):
    return re.sub(r"[^a-zа-яё ]", "", re.sub(r"[ʻʼ‘’`´']", "", t.lower())).strip()

def hear(parts, lang):
    ps = []
    for i, p in enumerate(parts):
        ps += [{"text": f"Audio {i + 1}:"}, {"inlineData": {"mimeType": "audio/mp3", "data": base64.b64encode(mp3(p)).decode()}}]
    ps.append({"text": ("Har bir audioda aytilgan gapni o'zbekcha lotin yozuvida aynan yoz." if lang == "uz" else "Запиши дословно по-русски, что сказано в каждом аудио.") +
               ' JSON: {"t": ["...", ...]}'})
    for md, k in [(m, k) for m in ("gemini-flash-lite-latest", TXT) for k in KEYS]:
        r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{md}:generateContent",
                          json={"contents": [{"role": "user", "parts": ps}], "generationConfig": {"temperature": 0, "responseMimeType": "application/json"}},
                          headers={"x-goog-api-key": k}, timeout=120)
        if r.status_code == 200:
            return json.loads("".join(x.get("text", "") for x in r.json()["candidates"][0]["content"]["parts"]))["t"]
    raise RuntimeError(f"hear {r.status_code}")

for rnd in range(4):
    for lang in ("uz", "ru"):
        need = [(f"{lang}_{k}{i}", ln[0 if lang == "uz" else 1]) for k, v in L.items() for i, ln in enumerate(v)]
        need = [x for x in need if not os.path.exists(os.path.join(KO, x[0] + ".mp3"))]
        for g in range(0, len(need), 7):
            grp = need[g:g + 7]
            try:
                parts = cut(say([x[1] for x in grp], lang), len(grp))
                if not parts:
                    print(lang, g, "bo'linmadi", flush=True); continue
                heard = hear(parts, lang)
                for (nm, tx), p, h in zip(grp, parts, heard):
                    q = difflib.SequenceMatcher(None, norm(tx), norm(h)).ratio()
                    ok = q >= 0.6
                    print(nm, "OK" if ok else "RAD", round(q, 2), round(len(p) / 48000, 1), "s |", h[:60], flush=True)
                    if ok:
                        open(os.path.join(KO, nm + ".mp3"), "wb").write(mp3(p))
            except Exception as ex:
                print(lang, g, "XATO", str(ex)[:120], flush=True); time.sleep(20)
print("KONUS TAYYOR", len(os.listdir(KO)), flush=True)
