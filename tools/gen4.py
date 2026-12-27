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


Q = [key(j) for j in sorted(JOBS, key=lambda j: j["kind"] == "sign") if (M.get(key(j)) or {}).get("text")]
nx = os.path.join(BASE, "need_cross.json")
if os.path.exists(nx):
    print("CHORRAHA ROYXATDA YOQ", [i for i in json.load(open(nx)) if f"q_{i}_x2" not in M][:40], flush=True)
print("MATNSIZ", len(JOBS) - len(Q), flush=True)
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
        t = M[k]["text"]; ok = False
        for a in range(5):
            m = livelib.MODELS[(c // len(KS)) % 4]; kk = KS[c % len(KS)]; c += 1; t0 = time.time()
            try:
                pcm, tr = livelib.say(t, m, kk, timeout=200)
                r = livelib.ratio(t, tr); sec = len(pcm) / 48000
                if r < 0.85 or sec < len(t) / 26:
                    print(f"{n} {k} RAD {round(r, 2)} {round(sec)}s {m} {tr[:40]!r}", flush=True); continue
                p = os.path.join(OUT, voicelib.name_of(k))
                open(p + ".tmp", "wb").write(voicelib.mp3(pcm)); os.replace(p + ".tmp", p)
                with L:
                    M[k]["audio"] = "img/ai/" + voicelib.name_of(k)
                    json.dump(M, open(MAN + ".tmp", "w"), ensure_ascii=False); os.replace(MAN + ".tmp", MAN)
                    OKN[0] += 1
                    try:
                        import db; db.run("DELETE FROM ai_voice WHERE k=?", k)
                    except Exception as ex:
                        print("db", str(ex)[:60], flush=True)
                print(f"{n} {k} OK {round(r, 2)} {round(sec)}s {round(time.time() - t0)}s {m} jami {OKN[0]} qoldi {len(Q)}", flush=True)
                ok = True; bad = 0; break
            except Exception as ex:
                e = str(ex).replace(kk, "***")[:110]; print(f"{n} {k} XATO {m} {type(ex).__name__} {e}", flush=True)
                bad += 1; time.sleep(min(600, 8 * 2 ** min(bad, 6)))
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
print("TUGADI", sum(1 for k in M if done(k)), "/", len(JOBS), flush=True)
