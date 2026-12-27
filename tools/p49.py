# p49: PRO narxi 25 000, admin PRO 365 kun, ruscha tavsif, WEBAPP v82 + menyu tugmasi
import os, re, sys, json
os.chdir(os.path.expanduser('~/prava-bot'))
V = sys.argv[1] if len(sys.argv) > 1 else '82'
e = open('.env', encoding='utf-8').read()
open('.env.bak49', 'w', encoding='utf-8').write(e)
if re.search(r'^PRICE_VIP=.*$', e, re.M):
    e = re.sub(r'^PRICE_VIP=.*$', 'PRICE_VIP=25000', e, flags=re.M)
else:
    e = e.rstrip('\n') + '\nPRICE_VIP=25000\n'
e = re.sub(r'(WEBAPP_URL=.*app\.html\?v=)\d+', r'\g<1>' + V, e)
open('.env', 'w', encoding='utf-8').write(e)
for line in e.splitlines():
    if '=' in line and not line.startswith('#'):
        k, v = line.split('=', 1); os.environ.setdefault(k.strip(), v.strip().strip('"'))
import tg, billing
until = billing.grant(8093945737, 'vip', 365)
print('ADMIN_PRO', until)
URL = "https://shohjahoneshqobilov167-cell.github.io/pravago/"
ru = ("🚗 Prava.Go — помогаем получить водительские права!\n\n✅ Вопросы экзамена ЙХК с пояснениями\n🚦 Перекрёстки и дорожные знаки\n"
      "🎓 Видеоуроки\n⚔️ Дуэли 1×1 и рейтинг\n🔔 Каждый день новые вопросы\n\nНачать бесплатно! 👇\n🌐 Сайт: " + URL + "\n✍️ @Shox_jaxon1")
print('RU_DESC', tg.call('setMyDescription', description=ru[:512], language_code='ru'))
print('RU_SHORT', tg.call('setMyShortDescription', short_description=("Подготовка к экзамену на права: 1235 вопросов ЙХК. " + URL)[:120], language_code='ru'))
w = os.environ.get('WEBAPP_URL', '')
for i in range(20):
    try:
        print('MENU', tg.call('setChatMenuButton', menu_button=json.dumps({'type': 'web_app', 'text': 'Ochish', 'web_app': {'url': w}})), w[-6:]); break
    except Exception as ex:
        import time; time.sleep(3)
print('DONE49')
