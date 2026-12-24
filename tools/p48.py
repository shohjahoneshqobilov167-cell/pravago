# p48: saytda yangi raqam bilan ro'yxatdan o'tish (Telegramsiz) — mavjud raqam faqat o'z ismi bilan
import os, sys, ast
BASE = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/prava-bot')
os.chdir(BASE)
fn = 'app.py'; s = open(fn, encoding='utf-8').read()
a = '''    if not u:
        _fail(ip)
        return _cors(jsonify(error="no_user", message="Bu raqam ro'yxatdan o'tmagan. Avval Telegram botda raqamingizni ulang.")), 404
'''
if 'p48' not in s:
    assert s.count(a) == 1, 'anchor'
    s = s.replace(a, '''    if not u:  # p48: yangi sayt foydalanuvchisi
        if _fails("reg:" + _ip()) >= 5:
            return _cors(jsonify(error="rate", message="Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring.")), 429
        _fail("reg:" + _ip())
        import secrets as _p48s
        nid = -(10**9 + _p48s.randbelow(10**12))
        db.run("INSERT INTO users(id, first_name, phone, via, daily_on) VALUES(?,?,?,?,0)", nid, j.get("name", "")[:40].strip() or name, phone, "web")
        return _cors(jsonify(token=_make_token(nid), **_plan_payload(nid)))
''')
    open(fn + '.bak48', 'w', encoding='utf-8').write(open(fn, encoding='utf-8').read())
    open(fn, 'w', encoding='utf-8').write(s)
ast.parse(open(fn, encoding='utf-8').read())
print('PATCHED48')
