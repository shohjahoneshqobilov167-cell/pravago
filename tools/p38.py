# p38: kanal postlari (news.py) — bot callback, /post buyrug'i, soatlik cron
import os, shutil
os.chdir(os.path.expanduser('~/prava-bot'))


def patch(fn, pairs, tag):
    s = open(fn, encoding='utf-8').read(); o = s
    for a, b, mark in pairs:
        if mark in s:
            continue
        assert s.count(a) == 1, (fn, 'anchor', a[:60])
        s = s.replace(a, b, 1)
    if s != o:
        shutil.copy(fn, fn + '.bak' + tag); open(fn, 'w', encoding='utf-8').write(s)


patch('bot.py', [
    ('    parts = data.split(":")\n    if parts[0] == "a" and len(parts) == 4',
     '    parts = data.split(":")\n    if parts[0] == "nw":  # p38 kanal qoralamalari\n        import news\n        return news.on_cb(cb, parts)\n    if parts[0] == "a" and len(parts) == 4',
     '# p38 kanal'),
    ('    if cmd == "/grant":\n',
     '    if cmd == "/post":  # p38\n        import news\n        news.manual(chat_id, parts[1:])\n        return True\n    if cmd == "/grant":\n',
     '    if cmd == "/post":  # p38'),
], '38')
patch('app.py', [
    ('    return {"sent": send_daily.main(False)}',
     '    try:  # p38 kanal postlari\n        import threading as _thr2, news as _news\n        _thr2.Thread(target=_news.tick, daemon=True).start()\n    except Exception:\n        log.exception("news")\n    return {"sent": send_daily.main(False)}',
     '# p38 kanal postlari'),
], '38')
import ast
ast.parse(open('bot.py').read()); ast.parse(open('app.py').read()); ast.parse(open('news.py').read())
print('PATCHED38')
