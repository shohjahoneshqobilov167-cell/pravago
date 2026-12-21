# p46: kanalga joylangan yangiliklarni saytga ochiq API orqali berish
import os
os.chdir(os.path.expanduser('~/prava-bot'))
fn = 'app.py'; s = open(fn, encoding='utf-8').read()
MARK = '# ==== p46 yangiliklar ===='
assert MARK not in s, 'already'
code = r'''

# ==== p46 yangiliklar ====
from flask import send_file as _p46_send
from pathlib import Path as _P46


def _p46_pub(resp):
    resp.headers["Access-Control-Allow-Origin"] = "*"
    resp.headers["Cache-Control"] = "public, max-age=300"
    return resp


@app.route("/api/news")
def api_news():
    try:
        n = max(1, min(50, int(request.args.get("limit", 12))))
    except Exception:
        n = 12
    try:
        rows = db.q("SELECT id, kind, caption, decided, post_id FROM news WHERE status='posted' ORDER BY decided DESC LIMIT ?", n)
    except Exception:
        rows = []
    ch = os.environ.get("NEWS_CHANNEL", "@PravaPro_Uz").lstrip("@")
    out = [{"id": r["id"], "kind": r["kind"], "html": r["caption"] or "", "ts": r["decided"] or 0,
            "img": f"/api/news/img/{r['id']}.jpg",
            "link": f"https://t.me/{ch}/{r['post_id']}" if r["post_id"] else f"https://t.me/{ch}"} for r in rows]
    return _p46_pub(jsonify(items=out))


@app.route("/api/news/img/<int:nid>.jpg")
def api_news_img(nid):
    r = db.one("SELECT img, status FROM news WHERE id=?", nid)
    if not r or r["status"] != "posted" or not r["img"]:
        abort(404)
    p = _P46(r["img"]).resolve()
    base = (_P46(__file__).resolve().parent / "news_img").resolve()
    if base not in p.parents or not p.is_file():
        abort(404)
    resp = _p46_send(str(p), mimetype="image/jpeg")
    resp.headers["Access-Control-Allow-Origin"] = "*"
    resp.headers["Cache-Control"] = "public, max-age=86400"
    return resp
'''
open(fn + '.bak46', 'w', encoding='utf-8').write(s)
open(fn, 'w', encoding='utf-8').write(s.rstrip('\n') + '\n' + code)
import ast; ast.parse(open(fn, encoding='utf-8').read())
print('PATCHED46')
