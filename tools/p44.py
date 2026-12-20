# p44: sayt havolasi bilan kanal posti qoralamasi (adminga) + bot tavsifiga havola
import news, tg, json
from html import escape as e
URL = "https://shohjahoneshqobilov167-cell.github.io/pravago/"
cap = ("<b>🌐 Prava.Go endi saytda ham!</b>\n\n<blockquote>"
       "✔️ YHQ imtihonidagi 1235 ta savol va 62 bilet\n"
       "✔️ 131 ta chorraha holati, imtihon simulyatori\n"
       "✔️ Har kuni 20 savol bepul, o'zbek va rus tillarida</blockquote>\n\n"
       f"Kompyuterda ham, telefonda ham oching 👉 {URL}\n"
       f"Telegramda: {news.BOT_USER}")
def _b(kind, better=False):
    img = news.card("PRAVA.GO SAYTI", "Prava testini saytda yeching", "1235 savol · 62 bilet · bepul")
    return "site", cap, img, "site-link"
news.build = _b
nid = news.draft(0, "site")
print("DRAFT", nid)
def desc(lang, add):
    kw = {"language_code": lang} if lang else {}
    cur = tg.call("getMyDescription", **kw).get("description", "")
    if URL not in cur:
        new = (cur.strip() + "\n\n" if cur.strip() else "") + add + URL
        tg.call("setMyDescription", description=new[:512], **kw)
    s = tg.call("getMyShortDescription", **kw).get("short_description", "")
    if URL not in s:
        ns = (s.strip() + " " if s.strip() else "") + URL
        if len(ns) <= 120: tg.call("setMyShortDescription", short_description=ns, **kw)
    print("DESC", lang or "default", URL in tg.call("getMyDescription", **kw).get("description", ""))
desc(None, "🌐 Sayt: ")
desc("ru", "🌐 Сайт: ")
