# p39: botda rus tili (botru.py)
import os, shutil, ast
os.chdir(os.path.expanduser('~/prava-bot'))
fn = 'bot.py'; s = open(fn, encoding='utf-8').read(); o = s
P = [
 ('    data, uid = cb.get("data") or "", cb["from"]["id"]\n',
  '    data, uid = cb.get("data") or "", cb["from"]["id"]\n    _botru._local.uid = uid  # p39\n', '_botru._local.uid'),
 ('    parts = data.split(":")\n    if parts[0] == "nw":',
  '    parts = data.split(":")\n    if parts[0] == "lang" and len(parts) == 2 and parts[1] in ("uz", "ru"):  # p39\n        _botru.set_lang(uid, parts[1])\n        tg.safe("answerCallbackQuery", callback_query_id=cb["id"], text="✅")\n        tg.safe("deleteMessage", chat_id=chat_id, message_id=msg.get("message_id"))\n        return welcome(chat_id, get_user(cb["from"]))\n    if parts[0] == "nw":', 'parts[0] == "lang"'),
 ('        return welcome(chat_id, u)\n    if text == B_LATER:',
  '        if not (u["lang"] if "lang" in u.keys() else None):  # p39 til tanlash\n            return _botru.ask(chat_id)\n        return welcome(chat_id, u)\n    text = _botru.REV.get(text, text)\n    if text in ("/lang", "/til", "/язык", "/language"):\n        return _botru.ask(chat_id)\n    if text == B_LATER:', '# p39 til tanlash'),
]
for a, b, mark in P:
    if mark in s:
        continue
    assert s.count(a) == 1, ('anchor', a[:50])
    s = s.replace(a, b, 1)
if '# p39 install' not in s:
    s = s.rstrip() + '\n\nimport botru as _botru  # p39 install\n_botru.install()\n'
ast.parse(s)
if s != o:
    shutil.copy(fn, fn + '.bak39'); open(fn, 'w', encoding='utf-8').write(s)
print('PATCHED39')
