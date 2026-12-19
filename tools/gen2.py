# PRAVA.GO: chorraha savollari va yo'l belgilari uchun AI ovozli izohni oldindan tayyorlash.
# Bazaga (bot.db) TEGMAYDI: natija site/img/ai/*.mp3 va site/img/ai/manifest.json ga yoziladi.
# Ishga tushirish:  cd ~/prava-bot && nohup python3.10 gen2.py > gen2.log 2>&1 &
import os, re, json, time, base64, hashlib, threading, requests

BASE = os.path.dirname(os.path.abspath(__file__))
ENV = dict(re.findall(r"^(\w+)=(.*)$", open(os.path.join(BASE, ".env")).read(), re.M))
KEY = ENV.get("GEMINI_API_KEY", "").strip().strip('"')
KEYS = [k for k in (KEY, ENV.get("GEMINI_API_KEY2", "").strip().strip('"')) if k]
MODEL = ENV.get("GEMINI_MODEL", "gemini-flash-latest").strip().strip('"') or "gemini-flash-latest"
TTS = ENV.get("GEMINI_TTS_MODEL", "gemini-2.5-flash-preview-tts").strip().strip('"')
OUT = os.path.join(BASE, "site", "img", "ai"); os.makedirs(OUT, exist_ok=True)
MAN = os.path.join(OUT, "manifest.json")
JOBS = json.load(open(os.path.join(BASE, "gen_jobs.json")))
LOCK = threading.Lock(); IDX = [0]
SYS = ("Sen PRAVA.GO ilovasining ovozli o'qituvchisisan. O'zbek tilida (lotin), og'zaki nutq uslubida, "
       "markdown, yulduzcha, ro'yxat belgilari va qavslarsiz, oddiy gaplar bilan gapir. "
       "O'zbekiston Yo'l harakati qoidalariga tayan. Band raqamini aniq bilmasang aytma.")
try:
    MANIFEST = json.load(open(MAN))
except Exception:
    MANIFEST = {}


def key(j):
    rid = "".join(ch for ch in str(j.get("id") or "") if ch.isalnum() or ch in "._-")[:40]
    return f"sign_{rid}" if j["kind"] == "sign" else f"q_{rid}_x2"


def gem(model, parts, sys_text=None, cfg=None, max_tokens=2500):
    body = {"contents": [{"role": "user", "parts": parts}]}
    if sys_text:
        body["systemInstruction"] = {"parts": [{"text": sys_text}]}
    body["generationConfig"] = cfg or {"maxOutputTokens": max_tokens, "temperature": 0.4}
    for k in KEYS:  # kvota tugasa — ikkinchi kalit
        r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                          json=body, headers={"x-goog-api-key": k}, timeout=180)
        if r.status_code != 429:
            break
    if r.status_code != 200:
        raise RuntimeError(f"{model} {r.status_code} {r.text[:120]}")
    return r.json()


def prompt(j):
    if j["kind"] == "sign":
        return [{"text": f"Yo'l belgisi: {j.get('name')} ({j.get('code')}), turkumi: {j.get('cat')}. Ma'lumot: {j.get('m') or ''}\n"
                         "Shu belgini o'quvchiga 3-4 gapda tushuntir: nomi, nimani bildiradi, haydovchi nima qilishi kerak "
                         "va imtihonda qanday chalg'itish bo'lishi mumkin. 70 so'zdan oshmasin."}]
    p = [{"text": f"Imtihon savoli: {j['q']}\nVariantlar: " + "; ".join(j["o"]) + f"\nTo'g'ri javob: {j['ok']}\n"
                  "Avval savolni ovoz chiqarib o'qib ber, variantlarni qisqa ayt. Keyin rasmdagi vaziyatni tasvirla: qaysi transport "
                  "qayerda turibdi, qayerga ketyapti, svetofor yoki belgi bormi. So'ng aniq ayt: transport vositalari qaysi tartibda o'tadi, "
                  "har biri nega aynan shu navbatda o'tadi (svetofor, belgi, asosiy yo'l, o'ng qo'l qoidasi, tramvay ustunligi va h.k.) "
                  "va qaysi qoidaga asoslanadi. Javob to'g'ri javobga mos bo'lsin. Oxirida to'g'ri javob qaysi variant ekanini ayt. 170 so'zdan oshmasin."}]
    im = j.get("img") or ""
    path = os.path.join(BASE, "site", im)
    if re.match(r"^img/(q|cq)/[\w.-]+$", im) and os.path.exists(path):
        mime = "image/png" if im.endswith(".png") else "image/jpeg"
        p.insert(0, {"inlineData": {"mimeType": mime, "data": base64.b64encode(open(path, "rb").read()).decode()}})
    return p


def text_of(d):
    return "".join(x.get("text", "") for x in d["candidates"][0]["content"]["parts"]).strip()


def mp3(pcm):
    import lameenc
    e = lameenc.Encoder(); e.set_bit_rate(40); e.set_in_sample_rate(24000); e.set_channels(1); e.set_quality(5)
    return bytes(e.encode(pcm) + e.flush())


def make_text(j):
    parts = prompt(j); last = None
    for m in (MODEL, "gemini-flash-lite-latest"):
        try:
            t = text_of(gem(m, parts, SYS))
            if t:
                return re.sub(r"[*#_`]", "", t).strip()
        except Exception as ex:
            last = ex
    raise RuntimeError(f"text: {last}")


AZ_KEY = ENV.get("AZURE_SPEECH_KEY", "").strip().strip('"')
AZ_REG = ENV.get("AZURE_SPEECH_REGION", "").strip().strip('"')
AZ_VOICE = ENV.get("AZURE_SPEECH_VOICE", "uz-UZ-MadinaNeural").strip().strip('"')
AZ_LOCK = threading.Lock(); AZ_LAST = [0.0]


def azure_mp3(t):
    """Microsoft Azure o'zbekcha neyron ovoz (tekin F0: 20 so'rov/daqiqa)."""
    from xml.sax.saxutils import escape
    with AZ_LOCK:
        w = 3.2 - (time.time() - AZ_LAST[0])
        if w > 0:
            time.sleep(w)
        AZ_LAST[0] = time.time()
    ssml = (f"<speak version='1.0' xml:lang='uz-UZ'><voice name='{AZ_VOICE}'>"
            f"<prosody rate='-4%'>{escape(t[:2500])}</prosody></voice></speak>")
    r = requests.post(f"https://{AZ_REG}.tts.speech.microsoft.com/cognitiveservices/v1", data=ssml.encode("utf-8"),
                      headers={"Ocp-Apim-Subscription-Key": AZ_KEY, "Content-Type": "application/ssml+xml",
                               "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "pravago"}, timeout=120)
    if r.status_code != 200 or len(r.content) < 1000:
        raise RuntimeError(f"azure {r.status_code} {r.text[:120]}")
    return r.content


def make_audio(k, t):
    if AZ_KEY and AZ_REG:
        name = hashlib.sha1(k.encode()).hexdigest()[:16] + ".mp3"
        with open(os.path.join(OUT, name), "wb") as f:
            f.write(azure_mp3(t))
        return "img/ai/" + name
    d = gem(TTS, [{"text": "Quyidagi matnni o'zbek tilida, tushunarli va xotirjam o'qituvchi ovozida o'qi: " + t[:1200]}],
            cfg={"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Kore"}}}})
    pcm = base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
    name = hashlib.sha1(k.encode()).hexdigest()[:16] + ".mp3"
    with open(os.path.join(OUT, name), "wb") as f:
        f.write(mp3(pcm))
    return "img/ai/" + name


def save():
    tmp = MAN + ".tmp"
    json.dump(MANIFEST, open(tmp, "w"), ensure_ascii=False)
    os.replace(tmp, MAN)


def has_audio(m):
    return bool(m and m.get("audio") and os.path.exists(os.path.join(BASE, "site", m["audio"])))


def run(phase, n):
    """phase 1: hamma savollar uchun matn; phase 2: ovoz."""
    while True:
        with LOCK:
            if IDX[0] >= len(JOBS):
                return
            i = IDX[0]; IDX[0] += 1
        j = JOBS[i]; k = key(j); m = MANIFEST.get(k) or {}
        if (phase == 1 and m.get("text")) or (phase == 2 and has_audio(m)):
            continue
        wait = 60
        for attempt in range(400):  # kunlik limit tugasa, ertasiga davom etadi
            t0 = time.time()
            try:
                if phase == 1:
                    v = {"text": make_text(j), "audio": ""}
                else:
                    v = {"text": m.get("text") or make_text(j)}
                    v["audio"] = make_audio(k, v["text"])
                with LOCK:
                    MANIFEST[k] = v; save()
                print(f"[{phase}.{n}] {i + 1}/{len(JOBS)} {k} OK {round(time.time() - t0)}s", flush=True)
                break
            except Exception as ex:
                e = str(ex)
                print(f"[{phase}.{n}] {i + 1}/{len(JOBS)} {k} XATO {round(time.time() - t0)}s {e[:140]}", flush=True)
                time.sleep(60 if "azure 429" in e else ((3600 if phase == 2 else 900) if "429" in e else wait)); wait = min(wait * 2, 3600)


for phase in (1, 2):
    IDX[0] = 0
    ths = [threading.Thread(target=run, args=(phase, x)) for x in range(int(os.environ.get("GEN_WORKERS", "2")))]
    for t in ths:
        t.start(); time.sleep(3)
    for t in ths:
        t.join()
    print(f"BOSQICH {phase} TUGADI: matn {sum(1 for v in MANIFEST.values() if v.get('text'))}, ovoz {sum(1 for v in MANIFEST.values() if has_audio(v))} / {len(JOBS)}", flush=True)
