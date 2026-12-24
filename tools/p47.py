# p47: saytda Telegram orqali kirish / ro'yxatdan o'tish (bir martalik kod, bot tasdiqlaydi)
import os, sys
BASE = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/prava-bot')
os.chdir(BASE)

# ---------- app.py ----------
fn = 'app.py'; s = open(fn, encoding='utf-8').read()
M = '# ==== p47 weblogin ===='
if M not in s:
    s = s.rstrip('\n') + '\n\n' + M + r'''
import secrets as _p47s
_P47_AB = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"


def _p47_tbl():
    db.run("CREATE TABLE IF NOT EXISTS weblogin(n TEXT PRIMARY KEY, uid INTEGER, ts INTEGER, used INTEGER DEFAULT 0)")
    db.run("DELETE FROM weblogin WHERE ts<?", int(_time.time()) - 1800)


@app.route("/api/weblogin/new", methods=["POST", "OPTIONS"])
def api_weblogin_new():
    if request.method == "OPTIONS":
        return _cors(app.response_class(status=204))
    k = "wl:" + _ip()
    if _fails(k) >= 30:
        return _cors(jsonify(error="rate", message="Juda ko'p urinish. 15 daqiqadan keyin qayta urinib ko'ring.")), 429
    _fail(k)
    _p47_tbl()
    n = "".join(_p47s.choice(_P47_AB) for _ in range(16))
    db.run("INSERT INTO weblogin(n, uid, ts, used) VALUES(?, NULL, ?, 0)", n, int(_time.time()))
    return _cors(jsonify(nonce=n, ttl=600))


@app.route("/api/weblogin/poll", methods=["GET", "OPTIONS"])
def api_weblogin_poll():
    if request.method == "OPTIONS":
        return _cors(app.response_class(status=204))
    n = (request.args.get("n") or "")[:16]
    if len(n) != 16 or not n.isalnum():
        return _cors(jsonify(error="input")), 400
    _p47_tbl()
    r = db.one("SELECT uid, ts, used FROM weblogin WHERE n=?", n)
    if not r or r["ts"] < _time.time() - 600:
        return _cors(jsonify(error="expired", message="Kod eskirdi. Qaytadan bosing.")), 410
    if not r["uid"]:
        return _cors(jsonify(pending=True))
    if r["used"]:
        return _cors(jsonify(error="used", message="Bu kod allaqachon ishlatilgan.")), 410
    db.run("UPDATE weblogin SET used=1 WHERE n=? AND used=0", n)
    u = db.one("SELECT first_name, phone FROM users WHERE id=?", r["uid"]) or {}
    d = dict(_plan_payload(r["uid"]))
    d.setdefault("name", u["first_name"] if u else "")
    d.setdefault("phone", u["phone"] if u else None)
    d["token"] = _make_token(r["uid"])
    return _cors(jsonify(**d))
'''
    open(fn + '.bak47', 'w', encoding='utf-8').write(open(fn, encoding='utf-8').read())
    open(fn, 'w', encoding='utf-8').write(s + '\n')

# ---------- bot.py ----------
fn = 'bot.py'; s = open(fn, encoding='utf-8').read()
if 'p47' not in s:
    a = '        if src == "video":\n            return videos(chat_id, uid)\n'
    assert s.count(a) == 1, 'anchor start'
    s = s.replace(a, '        if src and src.startswith("web_") and len(src) == 20 and src[4:].isalnum():  # p47\n'
                     '            return _p47_ask(chat_id, uid, src[4:])\n' + a)
    a = '    tg.safe("answerCallbackQuery", callback_query_id=cb["id"])\n'
    assert s.count(a) == 1, 'anchor cb'
    s = s.replace(a, a + '    if parts[0] == "wl" and len(parts) == 2:  # p47\n        return _p47_cb(chat_id, uid, msg, parts[1])\n')
    s = s.rstrip('\n') + r'''


# ---------- p47: saytga Telegram orqali kirish ----------
import time as _p47time
def _p47_ru(uid):
    try:
        r = db.one("SELECT lang FROM users WHERE id=?", uid)
        return bool(r and r["lang"] == "ru")
    except Exception:
        return False


def _p47_ask(chat_id, uid, n):
    db.run("CREATE TABLE IF NOT EXISTS weblogin(n TEXT PRIMARY KEY, uid INTEGER, ts INTEGER, used INTEGER DEFAULT 0)")
    r = db.one("SELECT uid, ts FROM weblogin WHERE n=?", n)
    ru = _p47_ru(uid)
    if not r or r["ts"] < _p47time.time() - 600 or r["uid"]:
        send(chat_id, "⌛ Код устарел. Нажмите «Войти через Telegram» на сайте ещё раз." if ru else
             "⌛ Kod eskirgan. Saytda «Telegram orqali kirish» tugmasini qaytadan bosing.")
        return
    t = ("🌐 <b>Вход на сайт Prava.Go</b>\n\nВы входите на сайт под своим аккаунтом. Подтверждайте, только если "
         "<b>сами</b> нажали кнопку на сайте только что.") if ru else (
        "🌐 <b>Prava.Go saytiga kirish</b>\n\nSaytga shu Telegram akkauntingiz bilan kiryapsiz. Faqat hozirgina "
        "saytda tugmani <b>o'zingiz</b> bosgan bo'lsangiz tasdiqlang.")
    send(chat_id, t, {"inline_keyboard": [[{"text": "✅ Да, это я" if ru else "✅ Ha, men kiryapman", "callback_data": "wl:" + n}],
                                          [{"text": "❌ Нет" if ru else "❌ Yo'q", "callback_data": "wl:x"}]]})


def _p47_cb(chat_id, uid, msg, n):
    ru = _p47_ru(uid)
    mid = msg.get("message_id")
    if n == "x" or len(n) != 16 or not n.isalnum():
        if mid:
            tg.safe("editMessageText", chat_id=chat_id, message_id=mid, text="Отменено." if ru else "Bekor qilindi.")
        return
    db.run("UPDATE weblogin SET uid=? WHERE n=? AND uid IS NULL AND used=0 AND ts>?", uid, n, int(_p47time.time()) - 600)
    ok = db.one("SELECT 1 FROM weblogin WHERE n=? AND uid=?", n, uid)
    t = ("✅ Вход подтверждён. Вернитесь на сайт — всё откроется автоматически." if ru else
         "✅ Kirish tasdiqlandi. Saytga qayting — hammasi o'zi ochiladi.") if ok else (
        "⌛ Код устарел. Нажмите кнопку на сайте ещё раз." if ru else "⌛ Kod eskirgan. Saytda tugmani qaytadan bosing.")
    if mid:
        tg.safe("editMessageText", chat_id=chat_id, message_id=mid, text=t)
    else:
        send(chat_id, t)
'''
    open(fn + '.bak47', 'w', encoding='utf-8').write(open(fn, encoding='utf-8').read())
    open(fn, 'w', encoding='utf-8').write(s + '\n')
import ast
ast.parse(open('app.py', encoding='utf-8').read()); ast.parse(open('bot.py', encoding='utf-8').read())
print('PATCHED47')
