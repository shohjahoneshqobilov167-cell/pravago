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
    return hashlib.sha1((k + "|mayin1").encode()).hexdigest()[:16] + ".mp3"


def save(k, text):
    p = os.path.join(OUT, name_of(k))
    if not (os.path.exists(p) and os.path.getsize(p) > 5000):
        try:
            b = mp3(tts(SYS + text[:1600], voice="Sulafat", timeout=80))
        except Exception:   # TTS limiti tugasa — jonli model (sekinroq, lekin limiti keng)
            import livelib
            pcm, tr = livelib.say(text, livelib.MODELS[int(time.time()) % 4], keys()[int(time.time()) % len(keys())], timeout=110)
            if livelib.ratio(text, tr) < 0.8:
                raise RuntimeError("matn mos emas")
            b = mp3(pcm)
        with open(p + ".tmp", "wb") as f:
            f.write(b)
        os.replace(p + ".tmp", p)
    return "img/ai/" + name_of(k)


def left():
    s = _st()
    return sum(1 for m in MODELS for i, _ in enumerate(keys()) if s.get(f"{m}#{i}", 0) <= time.time())
