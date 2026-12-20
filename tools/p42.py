# p42: admin uchun avtomatik VIP o'chirildi — tarif bazadagidek (admin panel ochiq qoladi)
import os, shutil, ast, sqlite3
os.chdir(os.path.expanduser('~/prava-bot'))
fn = 'billing.py'; s = open(fn, encoding='utf-8').read(); o = s
a = '        if uid in _A:\n            return "max", now_utc() + timedelta(days=3650)'
b = '        if False and uid in _A:  # p42: admin ham oddiy foydalanuvchidek\n            return "max", now_utc() + timedelta(days=3650)'
if '# p42' not in s:
    assert s.count(a) == 1
    s = s.replace(a, b, 1)
ast.parse(s)
if s != o:
    shutil.copy(fn, fn + '.bak42'); open(fn, 'w', encoding='utf-8').write(s)
c = sqlite3.connect('bot.db', timeout=30)
c.execute("UPDATE users SET plan='free', plan_until=NULL WHERE id=8093945737")
c.commit()
print('PATCHED42', c.execute("SELECT plan, plan_until FROM users WHERE id=8093945737").fetchone())
c.close()
