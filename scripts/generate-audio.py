#!/usr/bin/env python3
"""Records every guide, step by step, in the site's own two voices, and checks each recording against its words.

  "$HOME/Library/Application Support/VoiceStudio/runtime/project/.venv/bin/python" scripts/generate-audio.py [filter]

Needs the VoiceStudio app open (free, runs on this Mac; nothing is sent anywhere). Words come from lib/content.ts and
lib/rights.ts. Finished clips are kept, so it can be stopped and run again; a clip is redone when its words change.

The voices were designed for this site (scripts/voices/*.wav): they are not copies of any person.

A recording is only accepted if a separate program hears the same words back, with every "no" and "never"
in place, and nothing added: the voice sometimes repeats a phrase or slips in a stray word. If eight takes fail, the clip is left out and the script ends with an error.
"""
import hashlib, json, os, re, subprocess, sys, tempfile, time, unicodedata, urllib.request, uuid
from collections import Counter
from difflib import SequenceMatcher
import mlx_whisper

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public/audio")
API = "http://127.0.0.1:3900/generate"
REF = {
    "es": "Respira. No estás solo. Vamos paso a paso, con calma, los dos. La luz, la voz y la paz de un juez. Hace tres meses, después, otra vez.",
    "en": "Take a breath. You are not alone. We will go step by step, slowly, together. You have time, and you have rights.",
}
NUMBERS = {"es": "cero uno dos tres cuatro cinco seis siete ocho nueve".split(), "en": "zero one two three four five six seven eight nine".split()}
NEGATIONS = {"es": {"no", "nunca", "ni", "ningún", "ninguna", "sin", "tampoco"}, "en": {"not", "no", "never", "without", "cannot", "dont", "nor", "neither"}}
ROMAN = {"i": 1, "ii": 2, "iii": 3, "iv": 4, "v": 5, "vi": 6, "vii": 7, "viii": 8}
# How things are said, where that differs from how they are written.
SPOKEN = {
    "es": [(r"\bICE\b", "Ais"), (r"\b911\b", "nueve once"), (r"I-200/I-205", "i doscientos, o i doscientos cinco"), (r" \(FQHC\)", ""), (r" [—–] ", ", "), (r"[«»“”]", ""), (r" — ", ", ")],
    "en": [(r"\bICE\b", "Ice"), (r"\b911\b", "nine one one"), (r"I-200/I-205", "I two hundred, or I two oh five"), (r" \(FQHCs\)", ""), (r"\bERs\b", "emergency rooms"), (r"\bID\b", "I.D."),
           (r" / ", " or "), (r" [—–] ", ", "), (r"'([^']*?[?.,])'", r"\1"), (r"'(know your rights)'", r"\1"), (r"[“”]", "")],
}


def script():
    js = 'import {guides} from "./lib/content.ts"; import {rightsTopics} from "./lib/rights.ts"; console.log(JSON.stringify({guides, rightsTopics}))'
    node = "/opt/homebrew/opt/node@22/bin/node"
    d = json.loads(subprocess.check_output([node if os.path.exists(node) else "node", "--experimental-strip-types", "--no-warnings", "--input-type=module", "-e", js], cwd=ROOT))
    end = lambda t: t if t[-1] in ".?!" else t + "."
    out = []
    for lang in ("es", "en"):
        es = lang == "es"
        for g in d["guides"]:
            out.append((lang, f"guide:{g['slug']}", 0, end(g["title"][lang]) + " " + g["intro"][lang]))
            for i, s in enumerate(g["steps"]):
                t = f"{'Paso' if es else 'Step'} {NUMBERS[lang][i + 1]}. {end(s['command'][lang])} {s['detail'][lang]}"
                if s.get("say"):
                    t += f" {'Puedes decir' if es else 'You may say'}: {end(s['say'][lang])}"
                    out.append((lang, f"say:{g['slug']}", i, end(s["say"][lang])))
                if s.get("doNot"):
                    t += " " + end(s["doNot"][lang])
                out.append((lang, f"guide:{g['slug']}", i + 1, t))
        for r in d["rightsTopics"]:
            for i, t in enumerate([end(r["title"][lang]) + " " + r["intro"][lang], *r["bullets"][lang]]):
                out.append((lang, f"rights:{r['slug']}", i, t))
        out.append((lang, "end", 0, "Esto es información general. No es asesoría legal." if es else "This is general information. It is not legal advice."))
    return out


def spoken(t, lang):
    for a, b in SPOKEN[lang]:
        t = re.sub(a, b, t)
    return t


def words(t, lang):
    t = t.lower().replace("’", "").replace("'", "").replace("i.d.", "id").replace("don't", "dont")
    t = re.sub(r"\bnine[ -]one[ -]one\b|\bnueve once\b|\b9-?1-?1\b", "911", t)
    t = re.sub(r"\b(\d)\b", lambda m: NUMBERS[lang][int(m[1])], t)
    t = re.sub(r"\bi[- ]?200\b|\bi two hundred\b|\bi doscientos\b(?! cinco)", "i200", re.sub(r"\bi[- ]?205\b|\bi two oh five\b|\bi doscientos cinco\b", "i205", t))
    t = re.sub(r"\bais\b|\bice\b|\bays\b|\bice\b", "ice", t)
    t = "".join(c for c in unicodedata.normalize("NFD", t) if not unicodedata.combining(c))
    # what sounds the same but is spelled differently
    t = re.sub(r"\bhaisen\b|\bicen\b", "ice en", re.sub(r"\bvea la\b", "ve a la", t))
    w = re.sub(r"[^\w ]", "", t.replace("-", " ")).split()
    w = [NUMBERS[lang][ROMAN[x]] if x in ROMAN and i and w[i - 1] in ("paso", "step") else x for i, x in enumerate(w)]
    return [x for i, x in enumerate(w) if not (i == 0 and x in ("paso", "step"))]


def post(fields, ref):
    b = uuid.uuid4().hex
    body = b"".join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items())
    body += f'--{b}\r\nContent-Disposition: form-data; name="ref_audio"; filename="ref.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode() + open(ref, "rb").read() + f"\r\n--{b}--\r\n".encode()
    return urllib.request.urlopen(urllib.request.Request(API, data=body, headers={"Content-Type": f"multipart/form-data; boundary={b}"}), timeout=300).read()


def problems(wav, text, lang):
    heard = mlx_whisper.transcribe(wav, path_or_hf_repo="mlx-community/whisper-large-v3-turbo", language=lang)["text"]
    a, b = words(text, lang), words(heard, lang)
    out = []
    neg = lambda ws: Counter(w for w in ws if w in NEGATIONS[lang])
    if neg(a) != neg(b): out.append("a negation changed")
    out += [f"'{' '.join(a[i:j])}' heard as '{' '.join(b[k:l])}'" for op, i, j, k, l in SequenceMatcher(None, a, b, autojunk=False).get_opcodes() if op != "equal"]
    pace = len(a) / (seconds(wav) / 60)
    if not 70 < pace < 205 and len(a) > 6: out.append(f"pace {pace:.0f}")
    return out, heard.strip()


def seconds(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))


def main():
    only = sys.argv[1] if len(sys.argv) > 1 else ""
    path = os.path.join(OUT, "manifest.json")
    old = {c["url"]: c for l in json.load(open(path)).get("clips", {}).values() for k in l.values() for c in k if c} if os.path.exists(path) else {}
    clips, failed, t0, items = {}, [], time.time(), script()
    for n, (lang, key, i, text) in enumerate(items):
        say = spoken(text, lang)
        mark = hashlib.sha1((say + REF[lang]).encode()).hexdigest()[:8]
        url = f"/audio/{lang}/{key.replace(':', '-')}-{i}-{mark}.mp3"  # new words, new address: no one hears an old copy
        dest = os.path.join(ROOT, "public" + url)
        clip = old.get(url) if os.path.exists(dest) else None
        if not clip and (not only or only in f"{lang}:{key}"):
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            tmp = tempfile.mktemp(suffix=".wav")
            for k in range(8):
                open(tmp, "wb").write(post(dict(text=say, ref_text=REF[lang], language=lang, seed=42 + 101 * k, num_step=32, guidance_scale=2.0, speed=0.95, effect_preset="raw"), f"{ROOT}/scripts/voices/{lang}.wav"))
                bad, heard = problems(tmp, say, lang)
                if not bad: break
                print(f"    again ({', '.join(bad)}): {heard}", flush=True)
            if bad:
                failed.append(f"{lang} {key} {i}: {text}")
            else:
                trim = "silenceremove=start_periods=1:start_threshold=-50dB"
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"{trim},areverse,{trim},areverse,loudnorm=I=-17:TP=-2:LRA=9,adelay=60,apad=pad_dur=0.45", "-ar", "24000", "-ac", "1", "-b:a", "48k", "-map_metadata", "-1", dest], check=True)
                clip = dict(url=url, durationMs=round(seconds(dest) * 1000), bytes=os.path.getsize(dest), transcript=text)
            print(f"{n + 1}/{len(items)} {time.time() - t0:.0f}s {lang} {key} {i} {'FAILED' if bad else ''}", flush=True)
        row = clips.setdefault(key, {}).setdefault(lang, [])
        row.extend([None] * (i + 1 - len(row)))
        row[i] = clip
        old.update({url: clip} if clip else {})
        json.dump({"source": "voicestudio", "clips": clips}, open(path, "w"), ensure_ascii=False, indent=1)
    missing = [k for k, l in clips.items() for r in l.values() if not k.startswith("say:") and None in r]
    print(f"{sum(c is not None for l in clips.values() for r in l.values() for c in r)} clips. Failed: {failed or 'none'}. Incomplete: {missing or 'none'}")
    sys.exit(bool(failed))


main()
