# p36: AI ovoz so'rovi serverni band qilmaydi — faqat tayyor ovoz/matn qaytariladi, Gemini chaqirilmaydi
import os, shutil
os.chdir(os.path.expanduser('~/prava-bot'))
fn = 'app.py'; s = open(fn, encoding='utf-8').read(); o = s
a = '''        return _cors(jsonify(text=_mf["text"], audio=_mf["audio"], cached=True))
    text = row["text"] if row and row["text"] else ""'''
b = '''        return _cors(jsonify(text=_mf["text"], audio=_mf["audio"], cached=True))
    if _mf and _mf.get("text"):  # p36: ovoz hali yo'q, matn bor
        return _cors(jsonify(text=_mf["text"], audio="", cached=True))
    if row and row["text"]:
        return _cors(jsonify(text=row["text"], audio="", cached=True))
    if os.environ.get("VOICE_LIVE") != "1":
        return _cors(jsonify(error="Bu savol uchun AI izoh hali tayyorlanmoqda. Birozdan so'ng qayta urinib ko'ring.", pending=True))
    text = row["text"] if row and row["text"] else ""'''
if b not in s:
    assert a in s, 'anchor'
    s = s.replace(a, b, 1)
if s != o:
    shutil.copy(fn, fn + '.bak36'); open(fn, 'w', encoding='utf-8').write(s)
print('PATCHED36')
