# Raat ki Kahani: faceless 3D Shorts

Vertical (1080x1920, 30 fps) faceless 3D cartoon Shorts for the ShifuCut storytime series, made from the scripts in the "Raat ki Kahani · 50 storytime scripts" sheet with the ElevenLabs voice **Rudra – Intense Documentary Narrator**.

Each video is a folder under `videos/<slug>/`:

| File | What it is |
| --- | --- |
| `script.txt` | Voiceover text from the sheet |
| `audio/vo.mp3` | Rudra voiceover from the ElevenLabs flow "Raat ki Kahani · pilot voiceovers" |
| `words.json` | Word timings used for captions (Whisper + script alignment, see `tools/`) |
| `story.json` | Shot plan |
| `video.js` | The scene: sets, characters, camera, effects, sound cues |
| `CREDITS.md` | Every asset with source and licence |
| `out/final.mp4` | Finished render (when present) |

## Videos

| # | Title | Folder | Keyword |
| --- | --- | --- | --- |
| 1 | Sunday raat ka 9 baje wala rule | `videos/sunday-9-baje` | SUNDAY |
| 2 | Mahine ki pehli taareekh | `videos/pehli-taareekh` | PEHLI |
| 3 | 31 December ki raat | `videos/ikattis-december` | 2027 |
| 4 | 3 baje wale thoughts | `videos/teen-baje` | 3AM |
| 5 | Birthday raat | `videos/birthday-raat` | BDAY |
| 6 | Salary day | `videos/salary-day` | SALARY |
| 7 | Monday subah 7 baje | `videos/monday-saat-baje` | MONDAY |
| 8 | Exam khatam hone wali raat | `videos/exam-wali-raat` | EXAM |
| 9 | Raat 10:10 ka 10-second rule | `videos/das-baj-ke-das` | 10SEC |
| 10 | Shaadi season ki raat | `videos/shaadi-season` | SHAADI |
| 11 | Pehla take delete mat karna | `videos/pehla-take` | TAKE1 |
| 12 | 10 retakes ka jaal | `videos/das-retake` | RETAKE |
| 13 | Bina captions ke post | `videos/bina-captions` | CAPTION |
| 14 | Pehle 3 second barbaad | `videos/pehle-teen-second` | HOOK |
| 15 | Phone ka default editor | `videos/gallery-editor` | 2GHANTE |
| 16 | GTA VI: game sabka, reaction tumhara | `videos/gta6` | GTA6 |
| 17 | Haveli ki raat ki recording | `videos/haveli-darr` | DARR |
| 18 | Raat 11 baje ki deadline | `videos/deadline` | DEADLINE |
| 19 | Woh ek line | `videos/woh-ek-line` | LINE |
| 20 | Trip vlog jo post nahi hua | `videos/trip-vlog` | TRIP |
| 21 | Breaking news: editing chor | `videos/breaking-news` | NEWS |
| 22 | Kitni baar matlab? | `videos/matlab-count` | MATLAB |
| 23 | Bina script ki reel | `videos/bina-script` | NOSCRIPT |
| 24 | Match ke baad ka gussa | `videos/match-rant` | MATCH |
| 25 | Idea ki race | `videos/idea-race` | FAST |
| 26 | Chhoti dukaan, sachchi line | `videos/dukaan-brand` | BRAND |
| 27 | Mummy ki cooking video | `videos/mummy-cooking` | MUMMY |
| 28 | Khabar pe pehli raay | `videos/khabar-react` | REACT |

Videos 16 to 28 share the helper module `videos/_pro/pro.js` (easing, neon signs, particles, camera moves); copy `videos/_pro` along with any of them when rebuilding.

## Music credit (required in every video description)

```
Music: "Sneaky Adventure" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
https://creativecommons.org/licenses/by/4.0/
```

Sound effects are from Mixkit (free licence, no credit needed).

## Rebuilding a video

The renderer is the `faceless-youtube-shorts-3d` skill engine, used at commit `3d9c0b53e22340e683e938ed9f7da767125bbdc5`. It is not copied here. Needs Node 22+, ffmpeg, Python 3 with Pillow.

```bash
git clone https://github.com/MadhavendraSinghShaktawat/faceless-youtube-shorts-3d
```

```bash
(cd faceless-youtube-shorts-3d && git checkout 3d9c0b53e22340e683e938ed9f7da767125bbdc5 && cd engine && npm ci)
```

```bash
cp -r raat-ki-kahani-shorts/videos/sunday-9-baje faceless-youtube-shorts-3d/videos/
```

```bash
cd faceless-youtube-shorts-3d && ../raat-ki-kahani-shorts/tools/fetch_audio.sh videos/sunday-9-baje
```

```bash
node engine/render.mjs videos/sunday-9-baje
```

On a machine without a GPU a 50 s video takes about 25 minutes. If the render fails with `window.__hf not ready after 45000ms`, the machine is busy; set `PRODUCER_PLAYER_READY_TIMEOUT_MS=600000` and render one video at a time.

## Caption timing for a new voiceover (Hinglish)

Whisper's English model mishears Hinglish. `tools/hi_words.py` transcribes with the multilingual model in Hindi, in short chunks split at pauses, and transliterates to Latin script; `tools/align2.py` then maps the script's own words onto those timings and fills unmatched stretches from the speech pauses.

```bash
python3 tools/hi_words.py videos/<slug> /tmp && python3 tools/align2.py videos/<slug>
```
