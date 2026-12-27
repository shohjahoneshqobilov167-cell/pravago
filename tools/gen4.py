# gen4: hamma chorraha savoli va hamma yo'l belgisi izohini mayin, do'stona ovozda (Gemini Live, bepul) yaratish. 3 ta parallel oqim.
import os, sys, json, time, threading, re
import voicelib, livelib
BASE = voicelib.BASE; OUT = voicelib.OUT; MAN = os.path.join(OUT, "manifest.json")
JOBS = json.load(open(os.path.join(BASE, "gen_jobs.json")))
M = json.load(open(MAN)); L = threading.Lock(); KS = voicelib.keys()


def key(j):
    rid = "".join(ch for ch in str(j.get("id") or "") if ch.isalnum() or ch in "._-")[:40]
    return f"sign_{rid}" if j["kind"] == "sign" else f"q_{rid}_x2"


def done(k):
    a = (M.get(k) or {}).get("audio") or ""
    return a.endswith(voicelib.name_of(k)) and os.path.exists(os.path.join(BASE, "site", a))


Q = sorted((k for k in M if M[k].get("text") and k[:2] in ("q_", "si")), key=lambda k: k[0] == "s")
nx = os.path.join(BASE, "need_cross.json")
if os.path.exists(nx):
    print("CHORRAHA ROYXATDA YOQ", [i for i in json.load(open(nx)) if f"q_{i}_x2" not in M][:40], flush=True)
ONLY = os.environ.get("ONLY", "")   # "sign_" yoki "q_"
Q = [k for k in Q if k.startswith(ONLY) and not done(k)]
print("NAVBAT", len(Q), flush=True)
OKN = [0]


def take():
    with L:
        p = os.path.join(BASE, "gen3_prio.txt")
        if os.path.exists(p):
            try:
                want = open(p).read().split(); os.remove(p)
                Q.sort(key=lambda k: k not in want)
            except OSError:
                pass
        return Q.pop(0) if Q else None


def work(n):
    c = n; bad = 0
    while True:
        k = take()
        if not k:
            return
        if os.path.exists(os.path.join(OUT, voicelib.name_of(k))):   # foydalanuvchi bosganda yaratilgan
            with L:
                M[k]["audio"] = "img/ai/" + voicelib.name_of(k)
            continue
        t = M[k]["text"]; ok = False; best = None; r = 0
        for a in range(5):
            m = livelib.MODELS[1 + (c // len(KS)) % 2]; kk = KS[c % len(KS)]; c += 1; t0 = time.time()
            try:
                pcm, tr = livelib.say(voicelib.lat2(t), m, kk, voice=voicelib.VOICE, system=voicelib.YIGIT, timeout=60)
                sec0 = len(pcm) / 48000; r = livelib.ratio(t, tr)
                if sec0 < len(t) / 26 or not pcm:
                    print(f"{n} {k} RAD {r:.2f} {sec0:.0f}s {m}", flush=True); continue
                pcm = voicelib.trim(pcm); b = voicelib.mp3(pcm); h = voicelib.hear(b, kk); q = voicelib.same(t, h) if h else -1
                if q < 0 and r < 0.9:
                    continue
                if best is None or q > best[0]:
                    best = (q, b, len(pcm) / 48000, m)
                bad = 0
                if q >= 0.985 or q < 0 or a >= 3:
                    break
                print(f"{n} {k} QAYTA {q:.3f} {m}", flush=True)
            except Exception as ex:
                e = str(ex).replace(kk, "***")[:90]; print(f"{n} {k} XATO {m} {type(ex).__name__} {e}", flush=True)
                bad += 1; time.sleep(min(60, 2 * 2 ** min(bad, 5)))
        if best and (best[0] < 0 or best[0] >= 0.93 or TRY.get(k, 0) >= 3):
            p = os.path.join(OUT, voicelib.name_of(k)); open(p + ".tmp", "wb").write(best[1]); os.replace(p + ".tmp", p)
            with L:
                M[k]["audio"] = "img/ai/" + voicelib.name_of(k); M[k]["q"] = round(best[0], 3)
                json.dump(M, open(MAN + ".tmp", "w"), ensure_ascii=False); os.replace(MAN + ".tmp", MAN); OKN[0] += 1
            print(f"{n} {k} OK {best[0]:.3f} {best[2]:.0f}s {best[3]} jami {OKN[0]} qoldi {len(Q)}", flush=True); ok = True
        if not ok:
            with L:
                TRY[k] = TRY.get(k, 0) + 1
                if TRY[k] < 6:
                    Q.append(k)


TRY = {}
T = [threading.Thread(target=work, args=(i,)) for i in range(int(os.environ.get("W", "3")))]
for t in T:
    t.start(); time.sleep(2)
for t in T:
    t.join()
json.dump(M, open(MAN + ".tmp", "w"), ensure_ascii=False); os.replace(MAN + ".tmp", MAN)
print("TUGADI", sum(1 for k in M if done(k)), "/", len(M), flush=True)
