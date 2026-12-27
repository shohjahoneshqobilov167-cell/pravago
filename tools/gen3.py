# gen3: chorraha izohlarini guruhlab ovozlash (bitta TTS so'rovida 5 ta matn), so'ng jimlik bo'yicha bo'laklarga ajratish.
# Kunlik bepul limit so'rovlar soniga qo'yilgan — bu usul shu limit doirasida 5 barobar ko'p audio beradi.
# Ishga tushirish: cd ~/prava-bot && nohup python3.10 gen3.py > gen3.log 2>&1 &     (sinov: python3.10 gen3.py test)
import os, sys, re, json, time, base64, hashlib, requests, array, math
BASE = os.path.dirname(os.path.abspath(__file__))
ENV = dict(re.findall(r"^(\w+)=(.*)$", open(os.path.join(BASE, ".env")).read(), re.M))
KEYS = [k for k in (ENV.get("GEMINI_API_KEY", ""), ENV.get("GEMINI_API_KEY2", "")) if k.strip().strip('"')]
KEYS = [k.strip().strip('"') for k in KEYS]
TTS = ENV.get("GEMINI_TTS_MODEL", "gemini-2.5-flash-preview-tts").strip().strip('"')
OUT = os.path.join(BASE, "site", "img", "ai"); MAN = os.path.join(OUT, "manifest.json")
JOBS = json.load(open(os.path.join(BASE, "gen_jobs.json")))
MANIFEST = json.load(open(MAN)) if os.path.exists(MAN) else {}
N = int(os.environ.get("GEN3_N", "5")); RATE = 24000
TEST = len(sys.argv) > 1 and sys.argv[1] in ("test", "retest")
RETEST = len(sys.argv) > 1 and sys.argv[1] == "retest"
CACHE = os.path.join(BASE, "gen3_last.pcm")

def key(j):
    rid = "".join(ch for ch in str(j.get("id") or "") if ch.isalnum() or ch in "._-")[:40]
    return f"sign_{rid}" if j["kind"] == "sign" else f"q_{rid}_x2"

def has_audio(m):
    return bool(m and m.get("audio") and os.path.exists(os.path.join(BASE, "site", m["audio"])))

def save():
    tmp = MAN + ".tmp"; json.dump(MANIFEST, open(tmp, "w"), ensure_ascii=False); os.replace(tmp, MAN)

def mp3(pcm):
    import lameenc
    e = lameenc.Encoder(); e.set_bit_rate(40); e.set_in_sample_rate(RATE); e.set_channels(1); e.set_quality(5)
    return bytes(e.encode(pcm) + e.flush())

KI = [0]
def tts(text):
    body = {"contents": [{"role": "user", "parts": [{"text": text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Kore"}}}}}
    last = None
    for _ in range(len(KEYS)):
        k = KEYS[KI[0] % len(KEYS)]
        r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{TTS}:generateContent", json=body,
                          headers={"x-goog-api-key": k}, timeout=900)
        if r.status_code == 200:
            return base64.b64decode(r.json()["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
        last = f"{r.status_code} {r.text[:150]}"
        if r.status_code == 429:
            KI[0] += 1; continue
        break
    raise RuntimeError(last)

def frames(pcm, win=0.05):
    a = array.array("h"); a.frombytes(pcm[:len(pcm) // 2 * 2]); w = int(RATE * win); out = []
    for i in range(0, len(a) - w, w):
        s = 0
        for x in a[i:i + w:4]:
            s += x * x
        out.append(math.sqrt(s / (w / 4)))
    return out, w

def split(pcm, n):
    """n bo'lakka ajratish: eng uzun n-1 ta jimlik (>= 1.0 s) chegaralar bo'ladi."""
    en, w = frames(pcm)
    thr = max(250, sorted(en)[int(len(en) * .2)] * 2.2) if en else 250
    sil, st = [], None
    for i, e in enumerate(en + [0]):
        if e < thr:
            st = i if st is None else st
        else:
            if st is not None and i - st >= int(1.0 / 0.05):
                sil.append((i - st, st, i))
            st = None
    sil = [s for s in sil if s[1] > 10 and s[2] < len(en) - 10]
    if len(sil) < n - 1:
        return None, len(sil)
    cut = sorted(sorted(sil, reverse=True)[:n - 1], key=lambda s: s[1])
    pts = [0] + [((s[1] + s[2]) // 2) * w * 2 for s in cut] + [len(pcm)]
    return [pcm[pts[i]:pts[i + 1]] for i in range(n)], len(sil)

def split2(pcm, texts):
    """Matn uzunligiga mutanosib kutilgan chegaralar, har biri ±5 s oralig'idagi eng uzun jimlikka (>= 0.6 s) suriladi."""
    en, w = frames(pcm); fs = 0.05
    thr = max(250, sorted(en)[int(len(en) * .2)] * 2.2) if en else 250
    sil, st = [], None
    for i, e in enumerate(en + [0]):
        if e < thr:
            st = i if st is None else st
        else:
            if st is not None and i - st >= int(0.6 / fs):
                sil.append((st, i))
            st = None
    tot = len(en); c = [len(t) for t in texts]; C = sum(c); acc = 0; cuts = []
    for k in range(len(texts) - 1):
        acc += c[k]; exp = tot * acc / C; win = int(5 / fs)
        cand = [s for s in sil if abs((s[0] + s[1]) / 2 - exp) <= win]
        if not cand:
            return None, f"chegara {k + 1} yonida jimlik yo'q"
        b = max(cand, key=lambda s: (s[1] - s[0]) - abs((s[0] + s[1]) / 2 - exp) * 0.02)
        cuts.append((b[0] + b[1]) // 2)
    if any(cuts[i] >= cuts[i + 1] for i in range(len(cuts) - 1)):
        return None, "chegaralar tartibsiz"
    pts = [0] + [x * w * 2 for x in cuts] + [len(pcm)]
    return [pcm[pts[i]:pts[i + 1]] for i in range(len(texts))], "ok"

TXT = ENV.get("GEMINI_MODEL", "gemini-flash-latest").strip().strip('"') or "gemini-flash-latest"
def stamps(pcm, texts):
    """Gemini (matn modeli) audioni eshitib, har qism qayerdan boshlanishini aytadi; chegaralar eng yaqin jimlikka suriladi."""
    heads = [" ".join(re.sub(r"\s+", " ", t).split()[:9]) for t in texts]
    ask = ("Bu audioda " + str(len(texts)) + " ta qism ketma-ket o'qilgan. Har bir qism quyidagi so'zlar bilan boshlanadi:\n" +
           "\n".join(f"{i + 1}) {h}" for i, h in enumerate(heads)) +
           "\nHar bir qism audioning nechanchi soniyasida boshlanishini aniqla. Faqat JSON qaytar: {\"starts\": [soniyalar, ...]} (o'nlik kasr bilan).")
    b64 = base64.b64encode(mp3(pcm)).decode()
    body = {"contents": [{"role": "user", "parts": [{"inlineData": {"mimeType": "audio/mp3", "data": b64}}, {"text": ask}]}],
            "generationConfig": {"temperature": 0, "responseMimeType": "application/json"}}
    last = None
    for md, k in [(m, k) for m in ("gemini-flash-lite-latest", TXT) for k in KEYS]:
        try:
            r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{md}:generateContent", json=body,
                              headers={"x-goog-api-key": k}, timeout=100)
        except requests.RequestException as ex:
            last = type(ex).__name__; continue
        if r.status_code == 200:
            t = "".join(x.get("text", "") for x in r.json()["candidates"][0]["content"]["parts"])
            st = [float(x) for x in json.loads(t)["starts"]]
            return st
        last = f"{r.status_code} {r.text[:120]}"
    raise RuntimeError("stamps " + str(last))

def split3(pcm, texts):
    st = stamps(pcm, texts)
    if len(st) != len(texts):
        return None, f"vaqtlar soni {len(st)}"
    en, w = frames(pcm); fs = 0.05
    thr = max(250, sorted(en)[int(len(en) * .2)] * 2.2) if en else 250
    sil, s0 = [], None
    for i, e in enumerate(en + [0]):
        if e < thr:
            s0 = i if s0 is None else s0
        else:
            if s0 is not None and i - s0 >= int(0.3 / fs):
                sil.append((s0, i))
            s0 = None
    cuts = []
    for t in st[1:]:
        f = t / fs; cand = [x for x in sil if abs(x[1] - f) <= 3 / fs]
        if not cand:
            return None, f"{t}s yonida jimlik yo'q"
        b = max(cand, key=lambda x: (x[1] - x[0]) - abs(x[1] - f) * 0.15)
        cuts.append(max(b[0], b[1] - int(0.15 / fs)))
    if any(cuts[i] >= cuts[i + 1] for i in range(len(cuts) - 1)):
        return None, "tartibsiz"
    pts = [0] + [x * w * 2 for x in cuts] + [len(pcm)]
    return [pcm[pts[i]:pts[i + 1]] for i in range(len(texts))], f"vaqtlar {st}"

def plausible(parts, texts):
    d = [len(p) / 2 / RATE for p in parts]; c = [max(1, len(t)) for t in texts]
    r = [d[i] / c[i] for i in range(len(d))]; m = sorted(r)[len(r) // 2]
    return all(0.55 * m <= x <= 1.8 * m for x in r) and min(d) > 4, [round(x, 1) for x in d]

def batch(items):
    texts = [MANIFEST[k]["text"] for k, _ in items]
    prompt = ("Quyidagi " + str(len(texts)) + " ta qismni o'zbek tilida, tushunarli va xotirjam o'qituvchi ovozida birin-ketin o'qi. "
              "Har bir qism tugagach, keyingisini boshlashdan oldin to'liq 3 soniya jim tur. Qism raqamlari va «QISM» so'zini o'qima.\n\n")
    prompt += "\n\n".join(f"QISM {i + 1}:\n{t[:1400]}" for i, t in enumerate(texts))
    # tayyor audio diskda saqlanadi: bo'lish bosqichi yiqilsa, TTS limiti qayta sarflanmaydi
    tag = hashlib.sha1("|".join(k for k, _ in items).encode()).hexdigest(); meta = CACHE + ".tag"
    if os.path.exists(CACHE) and os.path.exists(meta) and open(meta).read() == tag:
        pcm = open(CACHE, "rb").read()
    else:
        pcm = tts(prompt)
        open(CACHE, "wb").write(pcm); open(meta, "w").write(tag)
    tot = len(pcm) / 2 / RATE; exp = sum(len(t) for t in texts) / 14.5
    if tot < exp * 0.6:
        return False, f"audio qisqa: {round(tot)}s, kutilgan ~{round(exp)}s (matn o'tkazib yuborilgan)"
    parts, ns = split(pcm, len(items))
    if parts and not plausible(parts, texts)[0]:
        parts = None
    why = ""
    if not parts:
        parts, why = split3(pcm, texts)
        if parts and not plausible(parts, texts)[0]:
            why = "mos emas " + str(plausible(parts, texts)[1]) + " " + why; parts = None
        if not parts:
            return False, why
    ok, d = plausible(parts, texts)
    if TEST:
        for i, p in enumerate(parts):
            open(os.path.join(OUT, f"_sinov{i + 1}.mp3"), "wb").write(mp3(p))
        return True, f"SINOV OK {d} {why}"
    for (k, j), p in zip(items, parts):
        name = hashlib.sha1(k.encode()).hexdigest()[:16] + ".mp3"
        open(os.path.join(OUT, name), "wb").write(mp3(p))
        MANIFEST[k]["audio"] = "img/ai/" + name
    save()
    return True, f"OK {d}"

def single(k):
    pcm = tts("Quyidagi matnni o'zbek tilida, tushunarli va xotirjam o'qituvchi ovozida o'qi: " + MANIFEST[k]["text"][:1200])
    name = hashlib.sha1(k.encode()).hexdigest()[:16] + ".mp3"
    open(os.path.join(OUT, name), "wb").write(mp3(pcm)); MANIFEST[k]["audio"] = "img/ai/" + name; save()

todo = [(key(j), j) for j in JOBS if (MANIFEST.get(key(j)) or {}).get("text") and not has_audio(MANIFEST.get(key(j)))]
todo.sort(key=lambda x: 0 if x[1]["kind"] != "sign" else 1)   # avval chorraha savollari
print("NAVBAT", len(todo), "ta; guruh", N, flush=True)
i = 0; wait = 60
while i < len(todo):
    try:   # foydalanuvchilar so'ragan izohlar — navbat boshiga
        P = os.path.join(BASE, "gen3_prio.txt")
        if wait == 60 and os.path.exists(P):
            want = list(dict.fromkeys(open(P).read().split())); os.remove(P)
            rest = todo[i:]; hot = [x for x in rest if x[0] in want]
            todo[i:] = hot + [x for x in rest if x[0] not in want]
    except OSError:
        pass
    g = todo[i:i + N]; t0 = time.time()
    try:
        ok, msg = batch(g)
        print(f"{i + 1}-{i + len(g)}/{len(todo)} {msg} {round(time.time() - t0)}s", flush=True)
        if TEST:
            break
        if not ok:   # bo'lish o'xshamadi — bu guruhni bittadan
            for k, _ in g:
                single(k); print("  bittadan OK", k, flush=True)
        i += len(g); wait = 60
    except Exception as ex:
        e = str(ex); print(f"{i + 1}/{len(todo)} XATO {e[:160]}", flush=True)
        if TEST:
            break
        time.sleep(3600 if "429" in e else wait); wait = min(wait * 2, 3600)
print("TUGADI", sum(1 for v in MANIFEST.values() if has_audio(v)), flush=True)
