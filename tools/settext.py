# sign_texts.txt / cross_fix.txt dagi tekshirilgan matnlarni manifest.json ga yozadi (gen4 to'xtagan bo'lishi kerak)
import json, os
import voicelib
P = os.path.join(voicelib.OUT, "manifest.json"); M = json.load(open(P)); n = 0; d = 0
for f, pre, suf in (("sign_texts.txt", "sign_", ""), ("cross_fix.txt", "q_", "_x2"), ("hint_texts.txt", "q_", "_x2")):
    if not os.path.exists(f):
        continue
    for l in open(f):
        i, t = l.strip().split("|", 1); k = pre + i + suf
        if pre == "sign_" and t.startswith("Bu belgi"):   # samimiyroq boshlanish
            t = ("Qarang, bu belgi", "Bu belgi", "Eslab oling, bu belgi", "Mana, bu belgi")[sum(map(ord, i)) % 4] + t[8:]
        a = M.setdefault(k, {})
        if a.get("text") != t:
            a["text"] = t; a["audio"] = ""; n += 1
            p = os.path.join(voicelib.OUT, voicelib.name_of(k))
            if os.path.exists(p):
                os.remove(p); d += 1
json.dump(M, open(P + ".tmp", "w"), ensure_ascii=False); os.replace(P + ".tmp", P)
import db
db.run("DELETE FROM ai_voice")
print("MATN", n, "ESKI OVOZ", d)

# eski (endi ishlatilmaydigan) mp3 fayllarni tozalash
use = {voicelib.name_of(k) for k in M}; dl = 0
for f in os.listdir(voicelib.OUT):
    if f.endswith(".mp3") and f not in use:
        os.remove(os.path.join(voicelib.OUT, f)); dl += 1
print("TOZALANDI", dl)

# ilovaga belgi: matnlar tayyor, maslahat tugmasi hamma savolda ochiladi
import base64
if sum(1 for k in M if k.startswith("q_") and M[k].get("text")) > 1200:
    open(os.path.join(voicelib.OUT, "ready.png"), "wb").write(base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="))
    print("READY")
