# p50: AI so'rovlari fonda ishlaydi (yagona web-ishchi qotib qolmasin) + ovoz navbati ustuvorligi
import os, sys, ast
BASE = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/prava-bot')
os.chdir(BASE)
s = open('app.py', encoding='utf-8').read()
if 'p50 async' in s:
    print('ALREADY50'); sys.exit()
orig = s
a = 'json=body, timeout=90)'
assert s.count(a) == 1, 'timeout'
s = s.replace(a, 'json=body, timeout=(6, 75 if "tts" in model else 25))')
a = '''    if _mf and _mf.get("text"):  # p36: ovoz hali yo'q, matn bor
'''
if s.count(a) == 1:
    s = s.replace(a, a + '        _p50_prio(k)\n')
s = s.rstrip('\n') + r'''


# ==== p50 async ====
import threading as _p50t
import secrets as _p50s
_P50 = {}
_P50_L = _p50t.Lock()


def _p50_prio(k):
    """Foydalanuvchi so'ragan, lekin ovozi yo'q izoh — generatorda navbat boshiga."""
    try:
        p = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "gen3_prio.txt")
        if not _os.path.exists(p) or _os.path.getsize(p) < 20000:
            with open(p, "a") as f:
                f.write(k + "\n")
    except OSError:
        pass


def _p50_run(jid, path, body, headers):
    try:
        with app.test_request_context(path, method="POST", json=body, headers=headers):
            r = app.full_dispatch_request()
            out = (r.status_code, r.get_json(silent=True) or {})
    except Exception:
        log.exception("p50 job")
        out = (502, {"error": "AI bilan bog'lanib bo'lmadi"})
    with _P50_L:
        if jid in _P50:
            _P50[jid]["out"] = out


@app.before_request
def _p50_async():
    if request.method != "POST" or request.path not in ("/api/ai", "/api/ai/voice") or request.headers.get("X-Job"):
        return None
    j = request.get_json(silent=True) or {}
    if not isinstance(j, dict) or not j.pop("async", None):
        return None
    uid = _auth_uid()
    if not uid:
        return _cors(jsonify(error="Avval tizimga kiring")), 401
    now = _time.time()
    with _P50_L:
        for x in [x for x, v in _P50.items() if v["t"] < now - 300]:
            _P50.pop(x, None)
        busy = [v for v in _P50.values() if v["out"] is None]
        if len(busy) >= 6 or sum(1 for v in busy if v["uid"] == uid) >= 2:
            return _cors(jsonify(error="AI hozir band. Bir necha soniyadan keyin qayta urinib ko'ring.")), 429
        jid = _p50s.token_hex(16)
        _P50[jid] = {"t": now, "uid": uid, "out": None}
    hd = {k: v for k, v in request.headers.items() if k.lower() not in ("content-length", "content-type", "host", "connection")}
    hd["X-Job"] = "run"
    _p50t.Thread(target=_p50_run, args=(jid, request.path, j, hd), daemon=True).start()
    return _cors(jsonify(job=jid))


@app.route("/api/ai/job", methods=["GET", "OPTIONS"])
def api_ai_job():
    if request.method == "OPTIONS":
        return _cors(app.response_class(status=204))
    jid = (request.args.get("id") or "")[:32]
    with _P50_L:
        v = _P50.get(jid)
        if not v:
            return _cors(jsonify(error="So'rov topilmadi, qaytadan yuboring")), 404
        if v["out"] is None:
            return _cors(jsonify(pending=True))
        _P50.pop(jid, None)
    return _cors(jsonify(**v["out"][1])), v["out"][0]
'''
ast.parse(s)
open('app.py.bak50', 'w', encoding='utf-8').write(orig)
open('app.py', 'w', encoding='utf-8').write(s + '\n')
print('PATCHED50')
