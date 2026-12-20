# p41: VIP imkoniyatlari botda (botai.py) + AI uchun ikkinchi Gemini kalit
import os, shutil, ast
os.chdir(os.path.expanduser('~/prava-bot'))


def patch(fn, pairs, tail=None, tag='41'):
    s = open(fn, encoding='utf-8').read(); o = s
    for a, b, mark in pairs:
        if mark in s:
            continue
        assert s.count(a) == 1, (fn, a[:60], s.count(a))
        s = s.replace(a, b, 1)
    if tail and tail[1] not in s:
        s = s.rstrip() + '\n' + tail[0]
    ast.parse(s)
    if s != o:
        shutil.copy(fn, fn + '.bak' + tag); open(fn, 'w', encoding='utf-8').write(s)


patch('bot.py', [
    ('        return\n    not_understood(chat_id)\n',
     '        return\n    if _botai.handle(m, chat_id, uid):  # p41 AI ustoz\n        return\n    not_understood(chat_id)\n', '# p41 AI ustoz'),
    ('    if s["idx"] >= len(s["queue"]):\n        finish(chat_id, uid, s)',
     '    _botai.after_answer(chat_id, uid, q)  # p41 chorraha izohi\n    if s["idx"] >= len(s["queue"]):\n        finish(chat_id, uid, s)', '# p41 chorraha izohi'),
    ('    send(chat_id, txt, {"inline_keyboard": [[{"text": "🔁 Xatolar ustida ishlash", "callback_data": "m:wrong"}], [APP_BTN]]})',
     '    txt += _botai.prob_line(uid, last)  # p41 ehtimol\n    send(chat_id, txt, {"inline_keyboard": [[{"text": "🔁 Xatolar ustida ishlash", "callback_data": "m:wrong"}], [APP_BTN]]})', '# p41 ehtimol'),
    ("\\n/paysupport — to'lov bo'yicha yordam\")",
     "\\n/ai — 🤖 AI ustoz (VIP)\\n/til — tilni o'zgartirish\\n/paysupport — to'lov bo'yicha yordam\")", "/ai — 🤖 AI ustoz"),
], tail=('\nimport botai as _botai  # p41 vip\n', '# p41 vip'))

patch('app.py', [], tail=('''
# p41 ikkinchi kalit
_gem_p41 = _gem


def _gem(parts, sys_text=_AI_SYS, model=None, max_tokens=1400, cfg=None):
    try:
        return _gem_p41(parts, sys_text, model, max_tokens, cfg)
    except RuntimeError as ex:
        k2 = os.environ.get("GEMINI_API_KEY2", "")
        if not k2:
            try:
                for _ln in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"), encoding="utf-8"):
                    if _ln.startswith("GEMINI_API_KEY2="):
                        k2 = _ln.split("=", 1)[1].strip().strip('"')
            except OSError:
                pass
        if not k2 or str(ex) == "nokey":
            raise
        _k1 = os.environ.get("GEMINI_API_KEY", "")
        os.environ["GEMINI_API_KEY"] = k2
        try:
            return _gem_p41(parts, sys_text, model, max_tokens, cfg)
        finally:
            os.environ["GEMINI_API_KEY"] = _k1
''', '# p41 ikkinchi kalit'))
print('PATCHED41')
