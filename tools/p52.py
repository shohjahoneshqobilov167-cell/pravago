# p52: Konus usta — asosiy AI yordamchi: jonli ovozli suhbat uchun bir martalik kalit + erkin mavzu
import os, sys, ast
os.chdir(sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/prava-bot'))
s = open('app.py', encoding='utf-8').read()
if 'p52 konus' in s:
    print('ALREADY52'); sys.exit()
o = s
i = s.index('_AI_SYS = ("Sen PRAVA.GO'); j = s.index('_AI_LIM = {', i)
s = s[:i] + '''import konus_ai as _kn  # p52 konus
_AI_SYS = _kn.SYS_TEXT
''' + s[j:]
s = s.replace('_VOICE_SYS = ("Sen PRAVA.GO', '_VOICE_SYS = ("Sen PRAVA.GO', 1)
i = s.index('            jj = _gem([{"text": say}], sys_text=None'); j2 = s.index('        except RuntimeError as ex:', i)
s = s[:i] + '            return _cors(jsonify(audio=_kn.speak(say)))\n' + s[j2:]
s = s.rstrip('\n') + '''


# ==== p52 konus ====
db.run("CREATE TABLE IF NOT EXISTS live_usage (uid INTEGER, day TEXT, n INTEGER DEFAULT 0, PRIMARY KEY(uid,day))")


@app.route("/api/ai/live", methods=["POST", "OPTIONS"])
def api_ai_live():
    if request.method == "OPTIONS":
        return _cors(app.response_class(status=204))
    uid = _auth_uid()
    if not uid:
        return _cors(jsonify(error="Avval tizimga kiring")), 401
    if billing.plan_of(uid)[0] != "max":
        return _cors(jsonify(error="Konus usta bilan jonli suhbat VIP tarifida", need="max", locked=True)), 403
    day = _dt.utcnow().strftime("%Y-%m-%d")
    row = db.one("SELECT n FROM live_usage WHERE uid=? AND day=?", uid, day)
    if row and row["n"] >= _kn.DAY_USER:
        return _cors(jsonify(error="Bugungi ovozli suhbatlar tugadi. Yozma savol bering yoki ertaga davom etamiz.", limit=True)), 429
    tot = db.one("SELECT IFNULL(SUM(n),0) c FROM live_usage WHERE day=?", day)["c"]
    if tot >= _kn.DAY_ALL:
        return _cors(jsonify(error="Bugun suhbatdoshlar juda ko'p. Yozma savol bering yoki ertaga davom etamiz.", limit=True)), 429
    j = request.get_json(silent=True) or {}
    u = db.one("SELECT first_name FROM users WHERE id=?", uid)
    try:
        t = _kn.token(int(j.get("try") or 0), (u["first_name"] if u else "") or "", "ru" if j.get("lang") == "ru" else "uz")
    except Exception as ex:
        log.warning("live token %s", type(ex).__name__)
        return _cors(jsonify(error="Konus usta hozir band. Birozdan keyin urinib ko'ring.")), 503
    db.run("INSERT INTO live_usage(uid,day,n) VALUES(?,?,1) ON CONFLICT(uid,day) DO UPDATE SET n=n+1", uid, day)
    return _cors(jsonify(t))
'''
ast.parse(s)
open('app.py.bak52', 'w', encoding='utf-8').write(o); open('app.py', 'w', encoding='utf-8').write(s)
print('PATCHED52')
