# p51: ▶ bosilganda ovoz shu zahoti yaratiladi (fonda); chatdagi «Tinglash» ham yangi modellardan foydalanadi
import os, sys, ast
os.chdir(sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser('~/prava-bot'))
s = open('app.py', encoding='utf-8').read()
if 'p51 live' in s:
    print('ALREADY51'); sys.exit()
o = s
a = '    if _mf and _mf.get("text"):  # p36: ovoz hali yo\'q, matn bor\n'
assert s.count(a) == 1, 'p36'
s = s.replace(a, '''    if j.get("live") and request.headers.get("X-Job"):  # p51 live
        _t = (_mf or {}).get("text") or (row["text"] if row else "")
        if _t:
            import voicelib as _vl
            try:
                _a = _vl.save(k, _t)
            except Exception as ex:
                log.warning("live tts k=%s %s", k, str(ex)[:80])
                return _cors(jsonify(text=_t, audio="", limit=isinstance(ex, _vl.Quota)))
            db.run("INSERT OR REPLACE INTO ai_voice(k,text,audio,ts,hits) VALUES(?,?,?,datetime('now'),1)", k, _t, _a)
            return _cors(jsonify(text=_t, audio=_a))
''' + a)
a = '    if os.environ.get("VOICE_LIVE") != "1":\n'
assert s.count(a) == 1, 'gate'
s = s.replace(a, '    if os.environ.get("VOICE_LIVE") != "1" and not (j.get("live") and request.headers.get("X-Job")):\n')
s = s.rstrip('\n') + '''


# ==== p51 tts ====
_gem_p51 = _gem


def _gem(parts, sys_text=_AI_SYS, model=None, max_tokens=1400, cfg=None):
    if model and "tts" in model:
        import voicelib as _vl
        try:
            return _vl.generate({"contents": [{"role": "user", "parts": parts}], "generationConfig": cfg}, 90)
        except _vl.Quota:
            raise RuntimeError("busy")
        except Exception:
            raise RuntimeError("net")
    return _gem_p51(parts, sys_text, model, max_tokens, cfg)
'''
ast.parse(s)
open('app.py.bak51', 'w', encoding='utf-8').write(o); open('app.py', 'w', encoding='utf-8').write(s)
print('PATCHED51')
