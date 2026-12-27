# Gemini Live (rasmiy, bepul tarif) orqali matnni mayin ovozda o'qitish. Model aytgan gap matni ham qaytadi — asl matn bilan solishtiriladi.
import os, re, json, base64, difflib, time
import websocket
import voicelib
URL = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key="
MODELS = ["gemini-2.5-flash-native-audio-latest", "gemini-3.8-live", "gemini-3.1-flash-live-preview", "gemini-live-1", "gemini-4-live"]
SOFT = ("Sen matnni ovoz chiqarib o'qiydigan suxandonsan. Foydalanuvchi yuborgan matnni o'zbek tilida so'zma-so'z, boshidan oxirigacha o'qi. "
        "Hech narsa qo'shma, qisqartirma, izoh berma, savolga javob berma, salomlashma. "
        "Ohang: mayin, iliq, do'stona, xuddi yaqin do'sting yoningda o'tirib shoshmasdan tushuntirayotgandek. Qattiq, buyruq ohangida yoki baland gapirma.")


def norm(t):
    t = re.sub(r"[ʻʼ‘’`´']", "", t.lower())
    return re.sub(r"\s+", " ", re.sub(r"[^a-zа-яё0-9 ]", " ", t)).strip()


def _proxy():
    p = os.environ.get("https_proxy") or os.environ.get("http_proxy") or os.environ.get("HTTPS_PROXY") or ""
    m = re.match(r"(?:https?://)?([^:/]+):(\d+)", p)
    return dict(http_proxy_host=m.group(1), http_proxy_port=int(m.group(2)), proxy_type="http") if m else {}


def say(text, model, key, voice="Sulafat", system=SOFT, timeout=150):
    ws = websocket.create_connection(URL + key, timeout=40, **_proxy())
    try:
        ws.send(json.dumps({"setup": {"model": "models/" + model, "generationConfig": {"responseModalities": ["AUDIO"],
                "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}},
                "systemInstruction": {"parts": [{"text": system}]}, "outputAudioTranscription": {}}}))
        t0 = time.time(); pcm = b""; tr = ""; sent = False; gen = False; ws.settimeout(25)
        while time.time() - t0 < timeout:
            try:
                raw = ws.recv()
            except websocket.WebSocketTimeoutException:
                if gen or (pcm and ratio(text, tr) >= 0.97):   # ovoz to'liq keldi, faqat turnComplete kechikyapti
                    break
                raise RuntimeError(f"jim qoldi: {round(len(pcm) / 48000)}s, matn {len(tr)}/{len(text)}")
            if not raw:
                raise RuntimeError("yopildi")
            m = json.loads(raw)
            if "setupComplete" in m and not sent:
                sent = True
                ws.send(json.dumps({"clientContent": {"turns": [{"role": "user", "parts": [{"text": "O'qib ber:\n" + text}]}], "turnComplete": True}}))
            c = m.get("serverContent") or {}
            for p in (c.get("modelTurn") or {}).get("parts", []):
                d = p.get("inlineData")
                if d and "audio" in d.get("mimeType", ""):
                    pcm += base64.b64decode(d["data"])
            tr += (c.get("outputTranscription") or {}).get("text", "")
            if c.get("generationComplete"):
                gen = True; ws.settimeout(2.5)
            if c.get("turnComplete"):
                break
        else:
            raise RuntimeError("vaqt")
    finally:
        try:
            ws.close()
        except Exception:
            pass
    return pcm, tr


def ratio(a, b):
    return difflib.SequenceMatcher(None, norm(a).split(), norm(b).split(), autojunk=False).ratio()


if __name__ == "__main__":
    T = ("Do'stim, keling bu chorrahani birga ko'rib chiqamiz. Yashil avtomobil asosiy yo'lda ketyapti, shuning uchun u birinchi bo'lib o'tadi. "
         "Ko'k avtomobil ikkinchi darajali yo'lda turibdi, u yo'l beradi va ikkinchi bo'lib harakatlanadi. To'g'ri javob: birinchi yashil, keyin ko'k.")
    for m in MODELS:
        for i, k in enumerate(voicelib.keys()[:1]):
            t = time.time()
            try:
                p, tr = say(T, m, k)
                print(m, "OK", round(time.time() - t, 1), "s audio", round(len(p) / 48000, 1), "s", round(ratio(T, tr), 2), "|", tr[:110], flush=True)
                if len(p) > 48000:
                    open(os.path.join(voicelib.OUT, "_l_" + m[:22].replace(".", "") + ".mp3"), "wb").write(voicelib.mp3(p))
            except Exception as ex:
                print(m, "XATO", type(ex).__name__, str(ex).replace(k, "***")[:150], flush=True)
