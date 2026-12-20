"""Bot uchun rus tili: foydalanuvchi tilini saqlash va chiquvchi xabarlarni tarjima qilish.

tg.call o'raladi: chat_id foydalanuvchisi «ru» tanlagan bo'lsa — matn, izoh va tugmalar ruschaga o'giriladi.
Savollar/javoblar tarjimasi ru.json dan (tr_ru.py yaratadi), bot matnlari quyidagi lug'atdan.
"""
import html
import json
import threading
import time
from pathlib import Path

import db
import tg

BASE = Path(__file__).resolve().parent
_e = html.escape
_local = threading.local()

try:
    db.run("ALTER TABLE users ADD COLUMN lang TEXT")
except Exception:
    pass

# --- bot matnlari: o'zbekcha bo'lak -> ruscha (uzunroqlari avval almashtiriladi) ---
PH = {
    "Assalomu alaykum, ": "Здравствуйте, ",
    "🎄 <b>Yangi yil muborak!</b> ❄️": "🎄 <b>С Новым годом!</b> ❄️",
    "🚗 <b>PRAVA.GO</b> — haydovchilik imtihoniga tayyorlov": "🚗 <b>PRAVA.GO</b> — подготовка к экзамену на права",
    "📚 1235 ta imtihon savoli": "📚 1235 экзаменационных вопросов",
    "👑 AI o'qituvchi (VIP): savol, ovoz va rasm orqali": "👑 AI-учитель (VIP): вопросы текстом, голосом и по фото",
    "🎫 62 ta bilet va real imtihon rejimi": "🎫 62 билета и режим настоящего экзамена",
    "🚦 293 ta yo'l belgisi": "🚦 293 дорожных знака",
    "🎬 Video darslar · ⚔️ Bellashuv 1×1": "🎬 Видеоуроки · ⚔️ Дуэль 1×1",
    "Boshlash uchun pastdagi tugmani bosing 👇": "Чтобы начать, нажмите кнопку ниже 👇",
    "🆓 Tarifingiz: <b>Bepul</b> — kuniga 20 ta savol": "🆓 Ваш тариф: <b>Бесплатный</b> — 20 вопросов в день",
    "Tarifingiz: ": "Ваш тариф: ",
    "do'stim": "друг",
    "🚀 Ilovani ochish": "🚀 Открыть приложение",
    "💎 PRO / 👑 VIP tariflar": "💎 PRO / 👑 VIP тарифы",
    "📱 Ilovada yechish": "📱 Решать в приложении",
    "🤔 Kechirasiz, sizni tushunmadim.": "🤔 Извините, я вас не понял.",
    "Barcha testlar, biletlar va belgilar ilovada — pastdagi tugmani bosing 👇": "Все тесты, билеты и знаки — в приложении, нажмите кнопку ниже 👇",
    "⛔ <b>Bugungi bepul limit tugadi</b>": "⛔ <b>Бесплатный лимит на сегодня исчерпан</b>",
    "Bepul: kuniga ": "Бесплатно: в день ",
    " ta savol va ": " вопросов и ",
    " ta belgi\n": " знаков\n",
    " ta belgi. Ertaga yana davom etasiz.": " знаков. Завтра продолжите снова.",
    "💎 <b>PRO</b> bilan — cheklovsiz.": "💎 С <b>PRO</b> — без ограничений.",
    "</b> — belgilar.": "</b> — знаки.", "</b> — savollar.": "</b> — вопросы.",
    "Hozircha xato qilgan savolingiz yo'q. Zo'r! 👏": "Пока у вас нет ошибок. Отлично! 👏",
    "🏁 Siz barcha ": "🏁 Вы решили все ",
    " ta savolni yechib bo'ldingiz!": " вопросов!",
    "Xatolaringizni «🔁 Xatolarim» orqali qayta ishlang yoki ilovada biletlarni yeching.": "Повторите ошибки через «🔁 Мои ошибки» или решайте билеты в приложении.",
    "Bu bo'limdagi barcha savollarni yechib bo'ldingiz ✅": "Вы решили все вопросы этого раздела ✅",
    "Boshqa bo'limni tanlang.": "Выберите другой раздел.",
    "ℹ️ Bugungi bepul limitdan qolgani: ": "ℹ️ Осталось из бесплатного лимита на сегодня: ",
    " ta savol.": " вопросов.",
    "Bu savol yopilgan": "Этот вопрос закрыт",
    "✅ To'g'ri!": "✅ Верно!", "❌ Noto'g'ri": "❌ Неверно",
    "✅ <b>To'g'ri!</b>": "✅ <b>Верно!</b>",
    "❌ <b>Noto'g'ri.</b> To'g'ri javob: ": "❌ <b>Неверно.</b> Правильный ответ: ",
    "📖 YHQ, ": "📖 ПДД, пункт ", "-band": "",
    "🏁 <b>Natija: ": "🏁 <b>Результат: ",
    "🔥 Seriya: ": "🔥 Серия: ", "</b> kun": "</b> дн.",
    "Imtihon mezoni (kamida 18 ta to'g'ri): ": "Критерий экзамена (минимум 18 верных): ",
    "<b>topshirildi</b> ✅": "<b>сдан</b> ✅", "<b>hali yetarli emas</b>": "<b>пока недостаточно</b>",
    "Bugungi bepul limitdan qoldi: ": "Осталось из бесплатного лимита: ",
    " savol, ": " вопросов, ", " belgi.": " знаков.",
    "📝 Yana 10 ta yangi savol": "📝 Ещё 10 новых вопросов",
    "🔁 Xatolar ustida ishlash": "🔁 Работа над ошибками",
    "Bugungi ": "Сегодняшние ", " ta savol yechilgan ✅ Ertaga yangilari keladi.": " вопросов решены ✅ Завтра будут новые.",
    " ta belgi yechilgan ✅ Ertaga yangilari keladi.": " знаков решены ✅ Завтра будут новые.",
    "📝 10 ta yangi savol": "📝 10 новых вопросов",
    "Bugungi savollarni davom ettiramiz 👇": "Продолжаем сегодняшние вопросы 👇",
    "Tarif: <b>Bepul</b>": "Тариф: <b>Бесплатный</b>", "Tarif: ": "Тариф: ", " gacha": "",
    "Hali savol yechmadingiz. «🎯 Bugungi 20 savol» dan boshlang!": "Вы ещё не решали вопросы. Начните с «🎯 Сегодняшние 20 вопросов»!",
    "📊 <b>Natijangiz</b>": "📊 <b>Ваш результат</b>",
    "Yechilgan: ": "Решено: ", "To'g'ri: ": "Верно: ", "Xatolar: ": "Ошибки: ",
    "<b>E'tibor berish kerak:</b>": "<b>Стоит подтянуть:</b>",
    "⚙️ <b>Kunlik savollar</b>": "⚙️ <b>Ежедневные вопросы</b>",
    "Har kuni ": "Каждый день в ", " da yangi savollar haqida eslatma yuboriladi.": " придёт напоминание о новых вопросах.",
    "Kunlik eslatma o'chirilgan.": "Ежедневное напоминание выключено.",
    "Vaqtni tanlang:": "Выберите время:",
    "🔕 Eslatmani o'chirish": "🔕 Выключить напоминание", "🔔 Eslatmani yoqish": "🔔 Включить напоминание",
    "<b>Tariflar</b>": "<b>Тарифы</b>", " kun)": " дней)",
    "🆓 <b>Bepul</b> — kuniga ": "🆓 <b>Бесплатно</b> — в день ",
    "• Cheksiz testlar: 1235 ta imtihon savoli": "• Безлимитные тесты: 1235 вопросов",
    "• Barcha 62 bilet va «Haqiqiy imtihon» simulyatori": "• Все 62 билета и симулятор «Настоящий экзамен»",
    "• Xatolar tarixi va aqlli takrorlash": "• История ошибок и умное повторение",
    "• Barcha 22 video dars, cheksiz saqlangan savollar": "• Все 22 видеоурока, безлимитное избранное",
    "• Imtihon taqvimi va tayyorlik tahlili": "• Календарь экзамена и анализ готовности",
    "• PRO'dagi hamma narsa": "• Всё, что есть в PRO",
    "• 🤖 AI ustoz: chat, ovozli savol, rasm tahlili": "• 🤖 AI-учитель: чат, голосовые вопросы, анализ фото",
    "• 🚦 Chorraha savollarida ovozli AI izoh": "• 🚦 Голосовое AI-пояснение к перекрёсткам",
    "• 📊 Har dushanba haftalik AI hisobot": "• 📊 Еженедельный AI-отчёт по понедельникам",
    "• 🎯 Imtihondan o'tish ehtimoli": "• 🎯 Вероятность сдачи экзамена",
    "• 👑 VIP belgisi va ustuvor yordam": "• 👑 Значок VIP и приоритетная поддержка",
    "To'lov Telegram ichida: Payme yoki Click.": "Оплата внутри Telegram: Payme или Click.",
    "💳 Kartaga o'tkazma — admin ": "💳 Перевод на карту — подтверждает админ ",
    " tasdiqlaydi.": ".",
    "Hozirgi tarifingiz: ": "Ваш текущий тариф: ",
    "Yangi to'lov muddatni uzaytiradi.": "Новая оплата продлит срок.",
    "<b>Qanday olinadi?</b>": "<b>Как оформить?</b>",
    " ni kartaga o'tkazing": " переведите на карту",
    "To'lov chekini (skrinshot) ": "Отправьте чек (скриншот) ",
    " ga yuboring": "",
    "Chek bilan birga ID raqamingizni yozing: ": "Вместе с чеком укажите ваш ID: ",
    "Admin tekshirib, tarifni ochib beradi ✅": "Админ проверит и откроет тариф ✅",
    "💳 Karta: ": "💳 Карта: ", "👤 Egasi: ": "👤 Владелец: ",
    "👆 Karta va ID ustiga bossangiz, nusxa olinadi.": "👆 Нажмите на карту или ID, чтобы скопировать.",
    "✍️ Chekni @": "✍️ Отправить чек @", " ga yuborish": "",
    "To'lov usulini tanlang:": "Выберите способ оплаты:",
    "🎉 Tabriklaymiz! ": "🎉 Поздравляем! ", " tarifi ochildi — ": " тариф открыт — до ",
    "Omad, imtihonda muvaffaqiyat! 🚗💨": "Удачи на экзамене! 🚗💨",
    "🎬 <b>Video darslar</b> ilovada — 22 ta dars, har biridan keyin 3 ta savol.": "🎬 <b>Видеоуроки</b> в приложении — 22 урока, после каждого 3 вопроса.",
    "Pastdagi tugmani bosing 👇": "Нажмите кнопку ниже 👇",
    "🎬 Video darslarni ochish": "🎬 Открыть видеоуроки",
    "🎬 <b>Video darslar</b>": "🎬 <b>Видеоуроки</b>", "Darsni tanlang:": "Выберите урок:",
    "🎉 To'lov qabul qilindi! ": "🎉 Оплата получена! ", " faollashtirildi — ": " активирован — до ",
    "To'lov qabul qilindi, tekshirilmoqda. Muammo bo'lsa /paysupport ga yozing.": "Оплата получена и проверяется. Если что-то не так — напишите /paysupport.",
    "Iltimos, «📱 Raqamni yuborish» tugmasi orqali o'zingizning raqamingizni yuboring.": "Пожалуйста, отправьте свой номер кнопкой «📱 Отправить номер».",
    "Rahmat, raqamingiz saqlandi ✅": "Спасибо, номер сохранён ✅",
    "Endi istalgan qurilmada saytga kira olasiz:": "Теперь вы можете входить на сайт с любого устройства:",
    "👤 Ism: ": "👤 Имя: ", "📱 Raqam: ": "📱 Номер: ", "🌐 Saytda kirish": "🌐 Войти на сайт",
    "⚔️ Do'stingiz sizni <b>Jang 1×1</b> ga chaqirdi!": "⚔️ Друг вызвал вас на <b>Дуэль 1×1</b>!",
    "Pastdagi tugmani bosing — jang darhol boshlanadi.": "Нажмите кнопку ниже — дуэль начнётся сразу.",
    "⚔️ Jangga kirish": "⚔️ Войти в дуэль",
    "📱 Saytda kirish uchun telefon raqamingizni ulang — pastdagi tugmani bosing 👇": "📱 Чтобы войти на сайт, привяжите номер телефона — нажмите кнопку ниже 👇",
    "Mayli, raqamni keyinroq ham yuborishingiz mumkin.": "Хорошо, номер можно отправить позже.",
    "Biletlar, imtihon simulyatori va darsliklar ilovada:": "Билеты, симулятор экзамена и учебники — в приложении:",
    "Test to'xtatildi.": "Тест остановлен.",
    "To'lov bo'yicha savollar: ": "Вопросы по оплате: ",
    "shu chatga yozing, javob beramiz.": "напишите в этот чат, мы ответим.",
    "<b>Buyruqlar</b>": "<b>Команды</b>",
    "/start — bosh menyu": "/start — главное меню", "/bugun — bugungi 20 savol": "/bugun — 20 вопросов на сегодня",
    "/belgi — bugungi 20 belgi": "/belgi — 20 знаков на сегодня", "/test — 10 ta savol": "/test — 10 вопросов",
    "/xatolar — xatolarni qayta yechish": "/xatolar — повторить ошибки", "/natija — natijalarim": "/natija — мои результаты",
    "/tarif — PRO va VIP tariflar": "/tarif — тарифы PRO и VIP", "/video — video darslar": "/video — видеоуроки",
    "/sozlamalar — eslatma vaqti": "/sozlamalar — время напоминания", "/ilova — ilovani ochish": "/ilova — открыть приложение",
    "/paysupport — to'lov bo'yicha yordam": "/paysupport — помощь с оплатой",
    "<b>Foydalanish shartlari</b>": "<b>Условия использования</b>",
    "📱 Raqamni yuborish": "📱 Отправить номер", "Keyinroq": "Позже",
    "🎯 Bugungi 20 savol": "🎯 Сегодняшние 20 вопросов", "🪧 Bugungi 20 belgi": "🪧 Сегодняшние 20 знаков",
    "📝 Test (10 savol)": "📝 Тест (10 вопросов)", "🚦 Chorrahalar": "🚦 Перекрёстки", "📊 Natijam": "📊 Мой результат",
    "🔁 Xatolarim": "🔁 Мои ошибки", "🎬 Video darslar": "🎬 Видеоуроки", "⚙️ Sozlamalar": "⚙️ Настройки",
    "💎 PRO —": "💎 PRO —", "👑 VIP —": "👑 VIP —", " so'm": " сум",
    "🤖 <b>AI ustoz — VIP tarifida</b>": "🤖 <b>AI-учитель — в тарифе VIP</b>",
    "Savolingizni yozing, ovozli xabar yuboring yoki belgi/chorraha rasmini yuboring — AI darhol tushuntirib beradi.": "Напишите вопрос, отправьте голосовое или фото знака/перекрёстка — AI сразу объяснит.",
    "👑 VIP bilan: AI ustoz, chorrahalarda ovozli izoh, haftalik hisobot va imtihondan o'tish ehtimoli.": "👑 С VIP: AI-учитель, голосовые пояснения к перекрёсткам, еженедельный отчёт и вероятность сдачи.",
    "👑 VIP tarifini ko'rish": "👑 Посмотреть тариф VIP",
    "🤖 <b>AI ustoz</b>": "🤖 <b>AI-учитель</b>",
    "Bugun qoldi: ": "Осталось сегодня: ",
    "🤖 AI hozir band, birozdan so'ng qayta yozing.": "🤖 AI сейчас занят, напишите чуть позже.",
    "🤖 AI bilan bog'lanib bo'lmadi, birozdan so'ng urinib ko'ring.": "🤖 Не удалось связаться с AI, попробуйте позже.",
    "🔒 Imtihondan o'tish ehtimoli — 👑 VIP tarifida": "🔒 Вероятность сдачи экзамена — в тарифе 👑 VIP",
    "📈 Imtihondan o'tish ehtimoli: ": "📈 Вероятность сдачи экзамена: ",
    "/ai — 🤖 AI ustoz (VIP)": "/ai — 🤖 AI-учитель (VIP)",
    "/til — tilni o'zgartirish": "/til — сменить язык",
    "🎧 AI izoh: ": "🎧 AI-пояснение: ",
    # kunlik eslatma (send_daily)
    "☀️ Assalomu alaykum": "☀️ Здравствуйте",
    "!\nBugungi <b>": "!\nСегодня готовы <b>",
    "</b> ta yangi savol va ": "</b> новых вопросов и ",
    " ta belgi tayyor.": " знаков.",
    "📅 Imtihongacha <b>": "📅 До экзамена <b>",
    "</b> kun qoldi — rejadan qolmang!": "</b> дн. — не отставайте от плана!",
    "🎯 Savollarni boshlash": "🎯 Начать вопросы",
    "• PRO va VIP 30 kunga beriladi, avtomatik yechib olinmaydi.": "• PRO и VIP выдаются на 30 дней, автосписания нет.",
    "• To'lov Telegram orqali Payme yoki Click'da amalga oshiriladi; karta ma'lumotlari botga berilmaydi.": "• Оплата через Telegram в Payme или Click; данные карты боту не передаются.",
    "• Tarif to'lov tasdiqlangan zahoti ochiladi.": "• Тариф открывается сразу после подтверждения оплаты.",
    "• Muammo bo'lsa /paysupport orqali murojaat qiling.": "• Если возникла проблема — пишите /paysupport.",
    "• Savollar Yo'l harakati qoidalari asosida o'quv maqsadida tuzilgan.": "• Вопросы составлены на основе ПДД в учебных целях.",
    "Endi istalgan qurilmada saytga kira olasiz:": "Теперь можно входить на сайт с любого устройства:",
    "Tilni tanlang": "Выберите язык",
    "Bugungi savollar tayyor": "Сегодняшние вопросы готовы", "Imtihongacha ": "До экзамена ",
}
_PH = sorted(PH.items(), key=lambda kv: -len(kv[0]))
REV = {v: k for k, v in PH.items() if len(k) > 3}
_RU = None
_RU_T = 0


def _ru_map():
    """ru.json — savol/javob tarjimalari (HTML-escape qilingan ko'rinishda ham)."""
    global _RU, _RU_T
    p = BASE / "ru.json"
    try:
        mt = p.stat().st_mtime
    except OSError:
        return []
    if _RU is None or mt != _RU_T:
        d = json.loads(p.read_text(encoding="utf-8"))
        pairs = {}
        for a, b in d.items():
            if len(a) >= 10 and b:
                pairs[_e(a)] = _e(b)
                pairs[_e(a, quote=False)] = _e(b, quote=False)
        _RU, _RU_T = sorted(pairs.items(), key=lambda kv: -len(kv[0])), mt
    return _RU


def translate(t: str) -> str:
    if not t or not isinstance(t, str):
        return t
    for a, b in _ru_map():
        if a in t:
            t = t.replace(a, b)
    for a, b in _PH:
        if a in t:
            t = t.replace(a, b)
    return t


_cache = {}


def lang_of(uid) -> str:
    try:
        uid = int(uid)
    except (TypeError, ValueError):
        return "uz"
    c = _cache.get(uid)
    if c and time.time() - c[1] < 60:
        return c[0]
    try:
        r = db.one("SELECT lang FROM users WHERE id=?", uid)
        v = (r["lang"] if r else None) or "uz"
    except Exception:
        v = "uz"
    _cache[uid] = (v, time.time())
    return v


def set_lang(uid: int, v: str) -> None:
    db.run("UPDATE users SET lang=? WHERE id=?", v, uid)
    _cache[uid] = (v, time.time())


def _markup(mk):
    if not isinstance(mk, dict):
        return mk
    mk = json.loads(json.dumps(mk))
    for key in ("inline_keyboard", "keyboard"):
        for row in mk.get(key, []) or []:
            for i, b in enumerate(row):
                if isinstance(b, str):
                    row[i] = translate(b)
                elif isinstance(b, dict):
                    if "text" in b:
                        b["text"] = translate(b["text"])
                    if "web_app" in b and "url" in b["web_app"]:
                        u = b["web_app"]["url"]
                        b["web_app"]["url"] = u + ("&" if "?" in u else "?") + "lang=ru"
    return mk


_orig = tg.call


def call(method, files=None, **kw):
    uid = kw.get("chat_id")
    if method == "answerCallbackQuery":
        uid = getattr(_local, "uid", None)
    mk = json.dumps(kw.get("reply_markup") or "")
    if '"nw:' in mk:  # kanal qoralamalari — o'zbekcha qoladi
        uid = None
    if uid is not None and not (isinstance(uid, str) and uid.startswith("@")) and lang_of(uid) == "ru":
        for k in ("text", "caption"):
            if k in kw:
                kw[k] = translate(kw[k])
        if "reply_markup" in kw:
            kw["reply_markup"] = _markup(kw["reply_markup"])
    return _orig(method, files=files, **kw)


def install():
    if getattr(tg.call, "_ru", False):
        return
    call._ru = True
    tg.call = call


def ask(chat_id):
    _orig("sendMessage", chat_id=chat_id, text="🌐 Tilni tanlang · Выберите язык",
          reply_markup={"inline_keyboard": [[{"text": "🇺🇿 O'zbekcha", "callback_data": "lang:uz"},
                                             {"text": "🇷🇺 Русский", "callback_data": "lang:ru"}]]})
