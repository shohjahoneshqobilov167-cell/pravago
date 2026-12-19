# p40: progress hech qachon yo'qolmaydi (birlashtirish) + bot.db kunlik zaxira nusxasi
import os, shutil, ast
os.chdir(os.path.expanduser('~/prava-bot'))
fn = 'app.py'; s = open(fn, encoding='utf-8').read(); o = s

A = '''    db.run("INSERT OR REPLACE INTO progress(user_id, data, ts) VALUES(?,?,?)", uid,
           _json.dumps(data, ensure_ascii=False, separators=(",", ":")), int(ts))
    return _cors(jsonify(ok=True))'''
B = '''    if not j.get("reset"):  # p40: eski natijalar o'chib ketmasin — birlashtiramiz
        _old = db.one("SELECT data FROM progress WHERE user_id=?", uid)
        if _old:
            try:
                data = _p40_merge(_json.loads(_old["data"]), data)
            except Exception:
                log.exception("progress merge")
    db.run("INSERT OR REPLACE INTO progress(user_id, data, ts) VALUES(?,?,?)", uid,
           _json.dumps(data, ensure_ascii=False, separators=(",", ":")), int(ts))
    return _cors(jsonify(ok=True))


def _p40_merge(old, new):
    """Hech narsani yo'qotmaydi: javoblar, belgilar, kunlar birlashadi; yangisi ustun."""
    if not isinstance(old, dict):
        return new
    out = dict(old)
    out.update({k: v for k, v in new.items() if v is not None})
    for k in ("ans", "bil", "srs"):
        a, b = old.get(k), new.get(k)
        if isinstance(a, dict) and isinstance(b, dict):
            m = dict(a); m.update(b); out[k] = m
    fresh = len(new.get("ans") or {}) < len(old.get("ans") or {})  # yangi qurilma / tozalangan xotira
    for k in ("marks", "days"):
        a, b = old.get(k), new.get(k)
        if isinstance(a, list) and isinstance(b, list) and (fresh or k == "days"):
            seen, m = set(), []
            for x in a + b:
                key = _json.dumps(x, sort_keys=True)
                if key not in seen:
                    seen.add(key); m.append(x)
            out[k] = sorted(m) if all(isinstance(x, str) for x in m) else m
    so, sn = old.get("streak"), new.get("streak")
    if isinstance(so, dict) and isinstance(sn, dict):
        out["streak"] = sn if (sn.get("last") or "") >= (so.get("last") or "") else so
    if old.get("passed") or new.get("passed"):
        out["passed"] = 1
    return out'''
if '# p40:' not in s:
    assert s.count(A) == 1, 'progress anchor'
    s = s.replace(A, B, 1)

C = '    return {"sent": send_daily.main(False)}'
D = '''    try:  # p40 kunlik zaxira
        import threading as _thr3
        _thr3.Thread(target=_p40_backup, daemon=True).start()
    except Exception:
        log.exception("backup")
    return {"sent": send_daily.main(False)}'''
E = '''

def _p40_backup():
    """bot.db ning kunlik nusxasi (~/dbbak/daily), oxirgi 7 kun saqlanadi."""
    import os, sqlite3, glob, datetime as _d
    d = os.path.expanduser("~/dbbak/daily")
    os.makedirs(d, exist_ok=True)
    f = os.path.join(d, "bot-" + _d.date.today().isoformat() + ".db")
    if os.path.exists(f):
        return
    src = sqlite3.connect(os.path.join(os.path.dirname(os.path.abspath(__file__)), "bot.db"), timeout=30)
    dst = sqlite3.connect(f)
    try:
        src.backup(dst)
    finally:
        dst.close(); src.close()
    for old in sorted(glob.glob(os.path.join(d, "bot-*.db")))[:-7]:
        os.remove(old)
'''
if '# p40 kunlik zaxira' not in s:
    assert s.count(C) == 1, 'cron anchor'
    s = s.replace(C, D, 1)
    s = s.rstrip() + '\n' + E
ast.parse(s)
if s != o:
    shutil.copy(fn, fn + '.bak40'); open(fn, 'w', encoding='utf-8').write(s)
print('PATCHED40')
