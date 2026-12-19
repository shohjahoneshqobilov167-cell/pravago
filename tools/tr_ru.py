"""Savollar, belgilar va darslarni rus tiliga tarjima qiladi (Gemini, bosqichma-bosqich, davom ettiriladi).

Natija: site/ru.js  (window.RU = {"o'zbekcha matn": "русский текст", ...}) va ru.json (bot uchun).
Kvota tugasa (429) — 30 daqiqa kutib davom etadi. bot.db ga tegmaydi.
Ishga tushirish: nohup python3.10 tr_ru.py >> tr_ru.log 2>&1 &
"""
import json
import os
import re
import sys
import time
from pathlib import Path

import requests

BASE = Path(__file__).resolve().parent
SRC = BASE / "ru_src.json"
OUT = BASE / "ru.json"
JS = BASE / "site" / "ru.js"


def env(k):
    for ln in (BASE / ".env").read_text(encoding="utf-8").splitlines():
        if ln.startswith(k + "="):
            return ln.split("=", 1)[1].strip().strip('"')
    return ""


KEYS = [k for k in (env("GEMINI_API_KEY"), env("GEMINI_API_KEY2")) if k]
MODELS = ["gemini-flash-lite-latest", "gemini-flash-latest"]
PROMPT = ("Ты профессиональный переводчик. Переведи с узбекского (латиница) на русский язык тексты экзамена на "
          "водительские права Узбекистана (ПДД). Используй официальную терминологию ПДД на русском "
          "(«уступить дорогу», «главная дорога», «перекрёсток», «транспортное средство», «пункт ПДД» и т.д.). "
          "Сохраняй числа, коды знаков (например 2.4), буквы вариантов, кавычки «», эмодзи и HTML-теги без изменений. "
          "Не добавляй пояснений. Верни ТОЛЬКО JSON-массив строк той же длины и в том же порядке.\n\nТексты:\n")


def save(done):
    OUT.write_text(json.dumps(done, ensure_ascii=False), encoding="utf-8")
    JS.write_text("window.RU=" + json.dumps(done, ensure_ascii=False, separators=(",", ":")) + ";", encoding="utf-8")


def call(batch):
    body = {"contents": [{"role": "user", "parts": [{"text": PROMPT + json.dumps(batch, ensure_ascii=False)}]}],
            "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json", "maxOutputTokens": 8192}}
    last = None
    for k, m in [(k, m) for k in KEYS for m in MODELS]:
        r = requests.post(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",
                          params={"key": k}, json=body, timeout=120)
        if r.status_code == 200:
            j = r.json()
            txt = "".join(p.get("text", "") for p in j["candidates"][0]["content"]["parts"])
            arr = json.loads(re.search(r"\[.*\]", txt, re.S).group(0))
            if len(arr) == len(batch) and all(isinstance(x, str) for x in arr):
                return arr
            raise ValueError(f"len {len(arr)} != {len(batch)}")
        last = r.status_code
    raise RuntimeError(f"http {last}")


def main():
    src = json.loads(SRC.read_text(encoding="utf-8"))
    done = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    todo = [s for s in src if s not in done]
    print(time.strftime("%H:%M"), "jami", len(src), "qoldi", len(todo), flush=True)
    i, size, fails = 0, 5500, 0
    while i < len(todo):
        batch, n = [], 0
        while i + len(batch) < len(todo) and (n < size or not batch) and len(batch) < 60:
            batch.append(todo[i + len(batch)])
            n += len(batch[-1])
        try:
            arr = call(batch)
            for a, b in zip(batch, arr):
                done[a] = b.strip()
            save(done)
            i += len(batch)
            fails = 0
            size = min(5500, size * 2)
            print(time.strftime("%H:%M"), f"{len(done)}/{len(src)}", flush=True)
            time.sleep(6)
        except RuntimeError as ex:
            print(time.strftime("%H:%M"), "kvota/HTTP", ex, "— 30 daqiqa kutamiz", flush=True)
            time.sleep(1800)
        except Exception as ex:
            print(time.strftime("%H:%M"), "xato", repr(ex)[:120], flush=True)
            size = max(1, size // 3)   # kichikroq bo'lak bilan qayta urinamiz
            fails += 1
            if fails >= 4 and len(batch) == 1:
                i += 1; fails = 0      # tarjima qilinmaydigan matn — o'tkazib yuboramiz
            time.sleep(10)
    print(time.strftime("%H:%M"), "TAYYOR", len(done), flush=True)


if __name__ == "__main__":
    main()
