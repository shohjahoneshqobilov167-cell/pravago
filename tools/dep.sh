# bash dep.sh <sha> <versiya>
R=https://raw.githubusercontent.com/shohjahoneshqobilov167-cell/pravago/$1
for f in ${3:-}; do curl -sf -o $f $R/tools/$f || echo FAIL $f; done
mkdir -p site/img/drive; rm -f site/drive*.js; for f in app.js app.html drive-$2.js img/drive/{asph,asphn,grass,conc,leaf,bark,mac,sky}.webp; do curl -sf -o site/$f $R/$f || echo FAIL $f; done
sed -i "s#\(WEBAPP_URL=.*app.html?v=\)[0-9]*#\1$2#" .env
python3.10 p52.py
touch /var/www/00001111_pythonanywhere_com_wsgi.py
python3.10 - <<'P'
import tg,re,time
w=re.search(r'^WEBAPP_URL=(.*)$',open('.env').read(),re.M).group(1).strip().strip('"')
for i in range(20):
    try: print('MENU',tg.call('setChatMenuButton',menu_button={'type':'web_app','text':'Ochish','web_app':{'url':w}}),w[-6:]);break
    except Exception: time.sleep(3)
P
