# p45: bot avatarini yangi logoga almashtirish
import tg, json
with open('logo640.jpg','rb') as fh:
    try:
        r = tg.call('setMyProfilePhoto', files={'logo': ('logo.jpg', fh, 'image/jpeg')},
                    photo=json.dumps({'type': 'static', 'photo': 'attach://logo'}))
        print('AVATAR_OK', r)
    except Exception as ex:
        print('AVATAR_ERR', str(ex)[:200])
