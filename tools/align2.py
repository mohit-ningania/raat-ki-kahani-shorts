import json, re, sys, difflib, subprocess
vdir = sys.argv[1]
script = open(f'{vdir}/script.txt').read().split()
w = json.load(open(f'{vdir}/words.whisper.json'))
dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{vdir}/audio/vo.mp3'],capture_output=True,text=True).stdout)
sd = subprocess.run(['ffmpeg','-i',f'{vdir}/audio/vo.mp3','-af','silencedetect=noise=-38dB:d=0.16','-f','null','-'],capture_output=True,text=True).stderr
sil = []; st=None
for line in sd.splitlines():
    m = re.search(r'silence_start: ([\d.]+)', line)
    if m: st = float(m.group(1))
    m = re.search(r'silence_end: ([\d.]+)', line)
    if m and st is not None: sil.append((st, float(m.group(1)))); st=None
if st is not None: sil.append((st, dur))
speech_start = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
speech_end = sil[-1][0] if sil and sil[-1][1] >= dur - 0.05 else dur
def active(a, b):  # speech-active sub-intervals of [a,b]
    out=[]; cur=a
    for s,e in sil:
        if e<=cur or s>=b: continue
        if s>cur: out.append((cur,min(s,b)))
        cur=max(cur,e)
    if cur<b: out.append((cur,b))
    return out or [(a,b)]
def norm(s):
    s = re.sub(r'[^a-z0-9]', '', s.lower().replace('~n','n').replace('.n','n').replace('.h',''))
    s = s.replace('sh','s').replace('ch','c').replace('w','v').replace('z','j').replace('q','k').replace('ph','f')
    s = re.sub(r'[aeiouyh]', '', s[1:]) if s else s
    s = re.sub(r'(.)\1+', r'\1', s)
    return s[:4] or '_'
# whisper words beyond the real speech are hallucinations
wv = [x for x in w if x['start'] < speech_end - 0.05]
a = [norm(x['text']) for x in wv]; b = [norm(x) for x in script]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
anch = {}
for tag,i1,i2,j1,j2 in sm.get_opcodes():
    if tag=='equal':
        for k in range(i2-i1): anch[j1+k] = (wv[i1+k]['start'], min(wv[i1+k]['end'], speech_end))
# drop implausible anchors: too long, or out of order
for q in sorted(anch):
    s_,e_=anch[q]
    if e_-s_>0.95: del anch[q]
prev=-1
for q in sorted(anch):
    if anch[q][0] < prev-0.01: del anch[q]
    else: prev=anch[q][0]
def solve():
  out=[None]*len(script); j=0; squeezed=[]
  while j < len(script):
      if j in anch: out[j]=anch[j]; j+=1; continue
      k=j
      while k < len(script) and k not in anch: k+=1
      s0 = out[j-1][1] if j>0 else speech_start
      e0 = anch[k][0] if k < len(script) else speech_end
      if (e0 - s0) < 0.14*(k-j) and k < len(script): squeezed.append(k)
      if e0 - s0 < 0.08*(k-j): e0 = s0 + 0.08*(k-j)
      iv = active(s0, e0); tot = sum(e-s for s,e in iv)
      wts = [max(2,len(re.sub(r'[^A-Za-z0-9]','',script[q]))) for q in range(j,k)]; W=sum(wts)
      def at(x):  # x in [0,tot] -> time
          for s,e in iv:
              if x <= e-s: return s+x
              x -= e-s
          return iv[-1][1]
      acc=0
      for q in range(j,k):
          t0=at(acc*tot/W); acc+=wts[q-j]; t1=at(acc*tot/W)
          out[q]=(round(t0,3),round(t1,3))
      j=k
  return out, squeezed
for _ in range(12):
    out, sq = solve()
    if not sq: break
    for q in sq: anch.pop(q, None)
res=[{'text':script[q],'start':out[q][0],'end':out[q][1]} for q in range(len(script))]
json.dump(res, open(f'{vdir}/words.json','w'), indent=1)
print(f"{vdir}: {len(anch)}/{len(script)} anchored, speech {speech_start:.2f}-{speech_end:.2f}, audio {dur:.2f}, last end {res[-1]['end']:.2f}")
