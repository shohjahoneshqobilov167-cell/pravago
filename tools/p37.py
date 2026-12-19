# p37: ro'yxatdan o'tish profili (ism, telefon, viloyat, taxminiy joylashuv) + admin lokatsiya
import os, shutil
os.chdir(os.path.expanduser('~/prava-bot'))
fn = 'app.py'; s = open(fn, encoding='utf-8').read(); o = s
MARK = '# ==== p37 profil/lokatsiya ===='
code = r'''

# ==== p37 profil/lokatsiya ====
_REGIONS = {
    "toshkent_sh": ("Toshkent shahri", 41.31, 69.28), "toshkent_v": ("Toshkent viloyati", 41.10, 69.75),
    "andijon": ("Andijon", 40.78, 72.34), "fargona": ("Farg'ona", 40.39, 71.78),
    "namangan": ("Namangan", 41.00, 71.67), "samarqand": ("Samarqand", 39.65, 66.96),
    "buxoro": ("Buxoro", 39.77, 64.42), "navoiy": ("Navoiy", 40.10, 65.38),
    "qashqadaryo": ("Qashqadaryo", 38.86, 65.79), "surxondaryo": ("Surxondaryo", 37.94, 67.57),
    "jizzax": ("Jizzax", 40.12, 67.84), "sirdaryo": ("Sirdaryo", 40.49, 68.78),
    "xorazm": ("Xorazm", 41.55, 60.63), "qoraqalpogiston": ("Qoraqalpog'iston", 42.46, 59.60),
}
for _c in ("region TEXT", "reg_name TEXT", "reg_phone TEXT", "lat REAL", "lng REAL", "reg_at TEXT"):
    try:
        db.run("ALTER TABLE users ADD COLUMN " + _c)
    except Exception:
        pass


def _p37_row(uid):
    try:
        return db.one("SELECT first_name, phone, region, reg_name, reg_phone, lat, lng, reg_at FROM users WHERE id=?", uid)
    except Exception:
        return None


@app.route("/api/profile", methods=["GET", "POST", "OPTIONS"])
def api_profile():
    if request.method == "OPTIONS":
        return _cors(app.response_class(status=204))
    uid = _auth_uid()
    if not uid:
        return _cors(jsonify(error="unauthorized")), 401
    if request.method == "GET":
        r = _p37_row(uid)
        if not r:
            return _cors(jsonify(registered=False))
        return _cors(jsonify(registered=bool(r["reg_at"] and r["region"]), region=r["region"] or "",
                             name=r["reg_name"] or r["first_name"] or "", phone=r["reg_phone"] or r["phone"] or "",
                             bot_phone=bool(r["phone"])))
    j = request.get_json(silent=True) or {}
    name = " ".join(str(j.get("name") or "").split())[:40]
    digits = "".join(ch for ch in str(j.get("phone") or "") if ch.isdigit())
    if digits.startswith("998"):
        digits = digits[3:]
    region = str(j.get("region") or "")
    if len(name) < 2 or any(ch in name for ch in "<>{}"):
        return _cors(jsonify(error="name", message="Ismni to'liq kiriting")), 400
    if len(digits) != 9:
        return _cors(jsonify(error="phone", message="Telefon raqami 9 ta raqam bo'lishi kerak")), 400
    if region not in _REGIONS:
        return _cors(jsonify(error="region", message="Viloyatni tanlang")), 400
    lat = lng = None
    try:
        if j.get("lat") is not None and j.get("lng") is not None:
            la, lo = float(j["lat"]), float(j["lng"])
            if 37.0 <= la <= 45.7 and 55.9 <= lo <= 73.2:  # O'zbekiston chegarasi (taxminan)
                lat, lng = round(la, 1), round(lo, 1)       # ~10 km aniqlik — maxfiylik uchun
    except (TypeError, ValueError):
        pass
    db.run("UPDATE users SET reg_name=?, reg_phone=?, region=?, lat=COALESCE(?, lat), lng=COALESCE(?, lng), "
           "reg_at=COALESCE(reg_at, ?) WHERE id=?", name, "+998" + digits, region, lat, lng,
           billing.now_utc().isoformat(), uid)
    return _cors(jsonify(ok=True, registered=True, region=region))


@app.route("/api/admin/regions", methods=["GET", "OPTIONS"])
def api_admin_regions():
    if request.method == "OPTIONS":
        return _cors(app.response_class(status=204))
    if not _admin_uid():
        return _adm_deny()
    rows = db.q("SELECT id, first_name, username, plan, region, reg_name, reg_phone, lat, lng, reg_at, created FROM users")
    reg = {k: {"key": k, "name": v[0], "lat": v[1], "lng": v[2], "n": 0, "pro": 0, "new7": 0} for k, v in _REGIONS.items()}
    pts, users, none = {}, [], 0
    import datetime as _dt
    wk = (billing.now_utc() - _dt.timedelta(days=7)).isoformat()
    for r in rows:
        k = r["region"] or ""
        if k in reg:
            reg[k]["n"] += 1
            if (r["plan"] or "free") != "free":
                reg[k]["pro"] += 1
            if (r["reg_at"] or "") >= wk:
                reg[k]["new7"] += 1
            users.append({"id": r["id"], "name": r["reg_name"] or r["first_name"] or "", "username": r["username"] or "",
                          "phone": r["reg_phone"] or "", "region": k, "plan": r["plan"] or "free", "at": r["reg_at"] or ""})
        else:
            none += 1
        if r["lat"] is not None and r["lng"] is not None:
            p = (r["lat"], r["lng"])
            pts[p] = pts.get(p, 0) + 1
    users.sort(key=lambda u: u["at"], reverse=True)
    return _cors(jsonify(regions=sorted(reg.values(), key=lambda x: -x["n"]), points=[[a, b, c] for (a, b), c in pts.items()],
                         users=users[:500], unknown=none, total=len(rows)))
'''
if MARK not in s:
    s = s.rstrip() + '\n' + code
if s != o:
    shutil.copy(fn, fn + '.bak37'); open(fn, 'w', encoding='utf-8').write(s)
print('PATCHED37')
