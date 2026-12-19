# p35: AI ovoz — gen2.py tayyorlagan manifest.json dan foydalanish (bazaga konsoldan yozilmaydi)
import os, shutil
os.chdir(os.path.expanduser('~/prava-bot'))
fn = 'app.py'; s = open(fn, encoding='utf-8').read(); o = s
a = '''    text = row["text"] if row and row["text"] else ""
    if not text:
        plan = billing.plan_of(uid)[0]'''
b = '''    _mf = _voice_manifest().get(k)  # p35
    if _mf and _mf.get("audio") and _os.path.exists(_os.path.join(_AV_DIR, _os.path.basename(_mf["audio"]))):
        db.run("INSERT OR REPLACE INTO ai_voice(k,text,audio,ts,hits) VALUES(?,?,?,datetime('now'),1)", k, _mf["text"], _mf["audio"])
        return _cors(jsonify(text=_mf["text"], audio=_mf["audio"], cached=True))
    text = row["text"] if row and row["text"] else ""
    if not text:
        plan = billing.plan_of(uid)[0]'''
if b not in s:
    assert a in s, 'anchor'
    s = s.replace(a, b, 1)
if '# ===== p35 block' not in s:
    s += '''

# ===== p35 block =====
_VM = {"t": 0, "d": {}}


def _voice_manifest():
    p = _os.path.join(_AV_DIR, "manifest.json")
    try:
        mt = _os.path.getmtime(p)
        if mt != _VM["t"]:
            import json as _j35
            _VM["d"] = _j35.load(open(p, encoding="utf-8")); _VM["t"] = mt
    except Exception:
        pass
    return _VM["d"]
'''
if s != o:
    shutil.copy(fn, fn + '.bak35'); open(fn, 'w', encoding='utf-8').write(s)
print('PATCHED35')
