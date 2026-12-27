# Konus usta: mayin, do'stona erkak ovozi (Gemini Live)
import os, json, time
import voicelib, livelib
KO = os.path.join(voicelib.BASE, "site", "img", "konus2"); os.makedirs(KO, exist_ok=True)
L = json.load(open(os.path.join(voicelib.BASE, "konus.json"))); KS = voicelib.keys()
S = {"uz": "Sen suxandonsan. Foydalanuvchi yuborgan bitta gapni o'zbek tilida so'zma-so'z ayt, boshqa hech narsa qo'shma. Ohang: mayin, iliq, hazilkash do'st kabi, jilmayib. Baqirma, qattiq gapirma.",
     "ru": "Ты диктор. Произнеси по-русски дословно одну фразу пользователя и ничего не добавляй. Тон: мягкий, тёплый, как у друга с улыбкой. Не кричи."}
c = 0
for rnd in range(4):
    for lang in ("uz", "ru"):
        for k, v in L.items():
            for i, ln in enumerate(v):
                p = os.path.join(KO, f"{lang}_{k}{i}.mp3"); t = ln[0 if lang == "uz" else 1]
                if os.path.exists(p):
                    continue
                m = livelib.MODELS[c % 4]; kk = KS[c % len(KS)]; c += 1
                try:
                    pcm, tr = livelib.say(t, m, kk, voice="Achird", system=S[lang], timeout=40)
                    r = livelib.ratio(t, tr); print(f"{lang}_{k}{i}", round(r, 2), round(len(pcm) / 48000, 1), tr[:60], flush=True)
                    if r >= 0.8 and len(pcm) / 48000 < 9:
                        open(p, "wb").write(voicelib.mp3(pcm))
                except Exception as ex:
                    print(lang, k, i, type(ex).__name__, str(ex).replace(kk, "***")[:80], flush=True); time.sleep(5)
print("KONUS2", len(os.listdir(KO)), flush=True)
