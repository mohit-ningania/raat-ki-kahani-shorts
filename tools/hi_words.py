import sys, re, json, subprocess, os
from indic_transliteration import sanscript
from indic_transliteration.sanscript import transliterate

vdir, scratch = sys.argv[1], sys.argv[2]
src = f'{vdir}/audio/vo.mp3'
CLI = os.path.expanduser('~/.cache/hyperframes/whisper/whisper.cpp/build/bin/whisper-cli')
MODEL = os.path.expanduser('~/.cache/hyperframes/whisper/models/ggml-small.bin')

dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
sd = subprocess.run(['ffmpeg', '-i', src, '-af', 'silencedetect=noise=-38dB:d=0.2', '-f', 'null', '-'], capture_output=True, text=True).stderr
mids, st = [], None
for line in sd.splitlines():
    m = re.search(r'silence_start: ([\d.]+)', line)
    if m: st = float(m.group(1))
    m = re.search(r'silence_end: ([\d.]+)', line)
    if m and st is not None: mids.append((st + float(m.group(1))) / 2); st = None
cuts = [0.0]
for m in mids:
    if m - cuts[-1] >= 7.0 and dur - m > 2.0: cuts.append(m)
cuts.append(dur)

ts = lambda s: sum(float(x) * k for x, k in zip(s.split(':'), [3600, 60, 1]))
ws = []
for i in range(len(cuts) - 1):
    a, b = cuts[i], cuts[i + 1]
    wav = f'{scratch}/{os.path.basename(vdir)}_{i}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-to', str(b), '-i', src, '-ar', '16000', '-ac', '1', wav], check=True)
    out = subprocess.run([CLI, '-m', MODEL, '-l', 'hi', '-ml', '1', '-sow', '-t', '4', '-f', wav], capture_output=True, text=True).stdout
    for line in out.splitlines():
        m = re.match(r'\[(\S+) --> (\S+)\]\s+(.*)', line)
        if not m or not m.group(3).strip(): continue
        txt = m.group(3).strip()
        lat = transliterate(txt, sanscript.DEVANAGARI, sanscript.ITRANS) if re.search(r'[ऀ-ॿ]', txt) else txt
        s0, s1 = ts(m.group(1)) + a, ts(m.group(2)) + a
        if s0 >= b: continue
        ws.append({'text': lat, 'orig': txt, 'start': round(s0, 3), 'end': round(min(s1, b), 3)})
json.dump(ws, open(f'{vdir}/words.whisper.json', 'w'), ensure_ascii=False, indent=1)
print(vdir, len(ws), 'hi words in', len(cuts) - 1, 'chunks')
