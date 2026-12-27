# Umumiy ovoz moduli: bepul Gemini TTS modellarini navbat bilan ishlatadi. Har modelning kunlik limiti alohida; tugagani ertagacha o'tkazib yuboriladi.
import os, re, json, time, base64, hashlib, requests
from datetime import datetime, timedelta, timezone
BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "site", "img", "ai")
STATE = os.path.join(BASE, "tts_state.json")
MODELS = ["gemini-3.8-flash-tts", "gemini-3.1-flash-tts-preview", "gemini-3.8-flash-lite-tts", "gemini-2.5-flash-preview-tts"]
U = "https://generativelanguage.googleapis.com/v1beta/models/"
SYS = "Quyidagi matnni o'zbek tilida mayin, iliq va do'stona ohangda, yaqin do'sting yonida shoshmasdan tushuntirayotgandek o'qi. Qattiq gapirma: "


class Quota(RuntimeError):
    pass


def keys():
    e = dict(re.findall(r"^(\w+)=(.*)$", open(os.path.join(BASE, ".env"), encoding="utf-8").read(), re.M))
    return [k for k in ((e.get(n) or "").strip().strip('"') for n in ("GEMINI_API_KEY", "GEMINI_API_KEY2")) if k]


def _st():
    try:
        return json.load(open(STATE))
    except Exception:
        return {}


def _block(tag, until):
    s = {k: v for k, v in _st().items() if v > time.time()}
    s[tag] = until
    tmp = STATE + f".{os.getpid()}.{time.time_ns()}"
    json.dump(s, open(tmp, "w"))
    os.replace(tmp, STATE)


def _reset():
    n = datetime.now(timezone.utc)
    r = n.replace(hour=8, minute=5, second=0, microsecond=0)
    return (r if r > n else r + timedelta(days=1)).timestamp()


def generate(body, timeout=120):
    """TTS javobi (json). Hamma limit tugagan bo'lsa Quota."""
    last = "limit"
    for m in MODELS:
        for i, k in enumerate(keys()):
            tag = f"{m}#{i}"
            if _st().get(tag, 0) > time.time():
                continue
            try:
                r = requests.post(U + m + ":generateContent", json=body, headers={"x-goog-api-key": k}, timeout=(6, timeout))
            except requests.RequestException as ex:
                last = type(ex).__name__
                continue
            if r.status_code == 200:
                j = r.json()
                try:
                    j["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]
                    j["_model"] = m
                    return j
                except (KeyError, IndexError):
                    last = "bo'sh"
                    continue
            last = f"{m} {r.status_code}"
            if r.status_code == 429:
                _block(tag, _reset() if "PerDay" in r.text else time.time() + 45)
            elif r.status_code in (400, 403, 404):
                _block(tag, time.time() + 6 * 3600)
    if any(True for m in MODELS for i, _ in enumerate(keys()) if _st().get(f"{m}#{i}", 0) <= time.time()):
        raise RuntimeError(last)
    raise Quota("429 " + last)


def body_of(text, voice="Kore"):
    return {"contents": [{"role": "user", "parts": [{"text": text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}


def pcm_of(j):
    d = j["candidates"][0]["content"]["parts"][0]["inlineData"]
    raw = base64.b64decode(d["data"])
    if raw[:4] == b"RIFF":
        i = raw.find(b"data")
        raw = raw[i + 8:]
    return raw


def tts(text, voice="Kore", timeout=300):
    return pcm_of(generate(body_of(text, voice), timeout))


def mp3(pcm):
    import lameenc
    e = lameenc.Encoder(); e.set_bit_rate(40); e.set_in_sample_rate(24000); e.set_channels(1); e.set_quality(5)
    return bytes(e.encode(pcm) + e.flush())


def name_of(k):
    return hashlib.sha1((k + "|yigit1").encode()).hexdigest()[:16] + ".mp3"


VOICE = "Iapetus"
YIGIT = ("Sen o'zbek yigitisan, ona tiling o'zbekcha, mashina haydashni o'rgatadigan samimiy do'stsan. Foydalanuvchi yuborgan matnni so'zma-so'z o'qi, hech narsa qo'shma, qisqartirma, savolga javob berma. "
         "Talaffuz toshkentlik diktordek aniq: o' va u ni, g' va g ni, q va k ni, h va x ni bir-biridan ajrat, har bir so'zni to'liq ayt. Ruscha yoki inglizcha urg'u bo'lmasin. "
         "Ohang jonli, samimiy, jilmayib gaplashayotgandek. Tez va ravon gapir, gaplar orasida uzoq to'xtama, cho'zma. Bolalarcha yoki artistona o'qima.")


def lat2(t):
    t = re.sub(r"[ʻʼ‘’`´]", "'", t)
    return re.sub(r"([OoGg])'", "\\1ʻ", t).replace("'", "ʼ")


def trim(pcm, keep=0.26):
    """Boshidagi/oxiridagi jimlikni olib tashlaydi, gap orasidagi uzoq pauzani qisqartiradi."""
    import audioop
    n = 960; F = [pcm[i:i + n] for i in range(0, len(pcm) - n + 1, n)]   # 20 ms
    if not F:
        return pcm
    R = [audioop.rms(f, 2) for f in F]; th = max(60, sorted(R)[int(len(R) * .9)] * .035); mx = int(keep / .02)
    a = next((i for i, r in enumerate(R) if r > th), 0); b = len(R) - next((i for i, r in enumerate(reversed(R)) if r > th), 0)
    out = []; q = []
    for f, r in list(zip(F, R))[max(0, a - 3):b + 6]:
        if r > th:
            out += q if len(q) <= mx else q[:mx // 2] + q[-(mx - mx // 2):]
            q = []; out.append(f)
        else:
            q.append(f)
    return b"".join(out + q[:6])


ASRM = ["gemini-3.1-flash-lite", "gemini-3.1-flash-lite-preview", "gemini-2.5-flash-lite", "gemini-3-flash-preview", "gemini-3.5-flash", "gemini-2.0-flash"]


def hear(b, key):
    """Ovozni mustaqil model eshitib yozadi (chat modeliga tegilmaydi). Ishlamasa None."""
    for m in list(ASRM):
        try:
            r = requests.post(U + m + ":generateContent", headers={"x-goog-api-key": key}, timeout=(6, 45), json={"contents": [{"parts": [
                {"inlineData": {"mimeType": "audio/mpeg", "data": base64.b64encode(b).decode()}},
                {"text": "Audioni o'zbek lotin yozuvida aynan qanday aytilgan bo'lsa shunday yoz. Xato aytilgan so'zni tuzatma. Faqat matnni qaytar."}]}], "generationConfig": {"temperature": 0}})
        except requests.RequestException:
            continue
        if r.status_code == 200:
            try:
                return r.json()["candidates"][0]["content"]["parts"][0]["text"]
            except (KeyError, IndexError):
                return None
        if r.status_code == 404 and m in ASRM:
            ASRM.remove(m)
    return None


def same(a, b):
    import difflib
    n = lambda t: re.sub(r"[^a-z]", "", t.lower())
    return difflib.SequenceMatcher(None, n(a), n(b), autojunk=False).ratio()


def save(k, text):
    p = os.path.join(OUT, name_of(k))
    if not (os.path.exists(p) and os.path.getsize(p) > 5000):
        import livelib
        for a in range(4):
            try:
                pcm, tr = livelib.say(lat2(text[:1600]), livelib.MODELS[1 + a % 2], keys()[(int(time.time()) + a // 2) % len(keys())], voice=VOICE, system=YIGIT, timeout=60)
                if livelib.ratio(text, tr) >= 0.8:
                    break
            except Exception:
                if a == 3:
                    raise
        else:
            raise RuntimeError("matn mos emas")
        with open(p + ".tmp", "wb") as f:
            f.write(mp3(trim(pcm)))
        os.replace(p + ".tmp", p)
    return "img/ai/" + name_of(k)


def left():
    s = _st()
    return sum(1 for m in MODELS for i, _ in enumerate(keys()) if s.get(f"{m}#{i}", 0) <= time.time())
