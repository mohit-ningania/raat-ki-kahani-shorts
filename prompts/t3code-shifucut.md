# Prompt for t3code: ShifuCut Reel Studio

Copy everything below the line into t3code.

---

You are building **ShifuCut Reel Studio**, a web app that produces short-form marketing videos (Instagram Reels and YouTube Shorts) promoting **ShifuCut**. Read the whole brief before you write code. Where this brief is silent, choose the simplest option that works and say what you chose.

## 1. The product we are promoting: ShifuCut

- **What it is:** an AI video editor for people who talk to camera (creators, small shops, job seekers, podcasters, parents filming recipes).
- **Website:** https://www.shifucut.ai
- **One-line pitch:** "Drop your raw clip. ShifuCut cuts the ums, the long pauses and the retakes, puts your best line first, and adds captions, in minutes."

### What ShifuCut does (the only claims the videos may make)

1. **Removes fillers.** Covers "um", "uh", "like", "you know", "basically", "so", "actually", "I mean", and Hindi/Hinglish fillers ("matlab", "toh", "accha", "wo kya hai na").
2. **Removes long pauses and dead air.**
3. **Removes retakes and restarts.** Example: "wait, wait, start again".
4. **Finds the best line and moves it to the front as the hook.** Example: a line said in minute four of a five-minute ramble becomes the first second of the reel.
5. **Adds captions automatically.**
   - Styles: Note, Editorial and Signature.
   - Option: "Big words go behind you".
   - Caption layouts: place every word.
6. **Shows time saved.** Example: "ShifuCut has saved you 2 h 26 m of editing across 8 videos".
7. **Exports a file that is ready to post.**

### Real app screens (draw these when the app appears in a video)

| Screen | What it shows |
|---|---|
| Home | "Good evening, <name>", a time-saved chip, a lavender "Start a new video" card, a pulsing "Drop a clip" button, and Record / Auto-cut / Captions tiles |
| Editor (the magic moment) | Preview window on top and a purple Export button. Below it, a timeline of purple clips. Red filler chunks labelled um/pause/uh/retake snip out. A gold HOOK clip flies to the front, with a gold banner showing the hook line in UPPERCASE (26 characters or fewer). An "N cuts" counter runs, then caption words appear on the preview. |
| Captions | "Edit captions" panel, Editorial style, a list of words, and a big italic serif caption on the preview |
| Styles | "Caption styles" carousel (Note / Editorial / Signature), the "Big words go behind you" toggle, and a "Restyle captions" button |
| Stats | Time saved, number of videos, number of cuts, caption words |
| Export | A progress ring, then "Ready to post" (or "Posted") with a green check |

### Rules for the app in videos

- Never show a real person's name, a real logo or a real brand other than ShifuCut.
- On-screen names are the story character's first name (Sam, Maya, Lena, ...).
- Never invent features, prices or numbers about ShifuCut beyond the list above.

## 2. The content we make

### Two series, two audiences (never mix them)

| | Hinglish series "Raat ki Kahani" | English series "Stories with Solutions" |
|---|---|---|
| Instagram | @socialshifuu | @storybyshifu |
| YouTube | Hinglish channel | "Stories with Solutions" channel |
| Audience | Indian creators, students, small shop owners, homemakers | International creators, job seekers, small businesses |
| Language | Hinglish written in Roman script, casual, like talking to a friend at night | Simple English that a 9-year-old understands |
| Voice | Deep, intense documentary narrator (ElevenLabs "Rudra – Intense Documentary Narrator") | Warm storyteller (ElevenLabs "Ben Chamsou – Narrator & Storyteller") |
| Story types | Relatable everyday moments: 3 AM ideas, Monday 7 AM, salary day, shaadi season, cricket match rant, mummy's cooking video, small shop, exam night, deadline at 11 PM, GTA6 reactions, haveli horror recording | Mini-movies in many genres: comedy (cat with 2M followers, worst first date), career (40 rejections), sci-fi (Day 214 on Mars), noir detective, time loop, survival, fantasy series ("Episode 1: The Silent Library"), finance explainer, fitness, podcast |

### Video format

- 1080x1920 vertical, 30 fps, 30 to 40 seconds.
- 104 to 150 words, spoken at about 220 words per minute.
- Faceless 3D cartoon:
  - Ink-outlined stick characters with round white heads.
  - Stylised Three.js world with warm light shafts, soft bloom (0.35 to 0.5, never blown out) and haze.
- Motion and pacing:
  - The camera never stops; each shot starts with its motion already running.
  - A cut or strong camera move every 1.5 to 3 s, with 10 to 14 shots.
  - Character poses snap between frames; they never tween.
- Captions:
  - One line, 1 to 3 words at a time, timed to each word.
  - Placed at 65 to 75 % of the frame height.
  - Nothing important behind them.
  - Never flickering text, and no hair over faces.
- Audio:
  - Voiceover, plus the music track "Sneaky Adventure" by Kevin MacLeod (CC BY 4.0).
  - 10 to 25 sound effects (whoosh, snip, pop, ding, thud, swoosh, sparkle...), each within 3 frames of its picture.
  - Loudness -14 LUFS, true peak at or below -1 dBTP.
  - The video ends 0.1 to 0.4 s after the last word.
- Every video has one **ShifuCut magic moment**:
  - A close shot of the phone, filling at least 55 % of frame height and nearly face-on, so the UI text is readable.
  - It shows 2 to 4 app screens (home → editor → captions or styles → export or stats).
  - The fillers snip out in red and the gold hook line flies to the front.

### Script structure (every script follows this)

1. **HOOK (0 to 3 s):**
   - A concrete, surprising first line of 7 to 11 words, finished by 3 seconds.
   - It starts with a problem, a number or a strange image. No "Hi guys" and no question.
   - Examples:
     - "Forty job applications. Forty rejections."
     - "Raat teen baje jo idea aata hai, woh subah tak zinda nahi rehta."
     - "Her cat does nothing and has 2 million followers."
2. **PAIN (3 to 10 s):**
   - The relatable struggle, in short punchy sentences.
   - Show the real filler mess in the character's own words ("Um, so, basically, I, uh, built this app").
3. **TURN (10 to 20 s):** the character tries something different and drops the raw clip into ShifuCut.
4. **MAGIC (20 to 28 s):**
   - Name what vanished: "The ums vanished. The restarts vanished."
   - Name what went first: the best line, quoted exactly.
   - Captions on. Posted.
5. **PAYOFF (28 to 35 s):**
   - A flat, satisfying reversal, often with a number ("3 million views overnight", "Interview on Monday").
   - Then one short moral line: "Your story is your resume." / "Fastest beats perfect." / "Teen baje ka idea, subah ki reel."
6. **CTA (last 2 to 3 s), one of these:**
   - "Comment <KEYWORD>."
   - "Save this video and comment <KEYWORD>."
   - Cliffhanger stories end "Comment A or B. The top answer decides part two."

### Writing rules

- One exact number, said early and again at the end.
- One image per clause, so every clause can be drawn as one shot.
- About half the sentences start with But, So, And, Then or Until.
- After one or two long sentences, add a punch of 2 to 6 words.
- Hold back the best line until the magic moment.
- Physical verbs, everyday similes, no jargon.
- No real names, companies, team crests, news networks, stock tickers, famous characters or copyrighted shows. All characters and game shows are original.

### Hook formulas that work for us

| Formula | Example |
|---|---|
| Number shock | "40 applications. 40 rejections." |
| Absurd status gap | "Her cat has 2 million followers. She has 200." |
| Time pressure | "10:50 PM. Editor's phone off. Deadline 11." |
| Lost treasure | "A line he said in minute four, and didn't even remember." |
| Myth-buster | "Script, edit, thumbnail... by then the news is old." |
| Ritual or rule | "Sunday raat 9 baje ka rule." |
| Cinematic cold open | "Day 214 on Mars." / "Loop 312." / "Episode one. The Silent Library." |
| Comedy disaster | "Worst first date ever: he brought his mom." |

## 3. Post copy for each video

### Caption template (both platforms)

```
<Hook line restated> <emoji>
<One-line story of how ShifuCut fixed it>
<Payoff / moral> <emoji>

Follow/Subscribe and comment "<KEYWORD>" to get the link in DM 📩
Or tap the link in bio 🔗

#ShifuCut #ContentCreator #ReelsTips <+3 to 5 topic hashtags>   (Hinglish adds #RaatKiKahani #HinglishReels)

Music: "Sneaky Adventure" Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0
https://creativecommons.org/licenses/by/4.0/
```

### Titles and tracking links

- **YouTube title:** 60 characters or fewer, one emoji, ends with "#Shorts". Example: "40 rejections. Then one video. 💼 #Shorts"
- **YouTube description:**
  - First line: `Try ShifuCut: https://www.shifucut.ai/?utm_source=youtube&utm_medium=social&utm_campaign=faceless&utm_content=<slug>`
  - Then a blank line, then the caption.
- **Instagram:** after posting, comment the link `https://www.shifucut.ai/?utm_source=instagram&utm_medium=social&utm_campaign=faceless&utm_content=<slug>`. The user pins it by hand.
- **Keyword:** one UPPERCASE word per video (HIRED, CAT, 3AM, LIBRARY...), used both in the script CTA and in the caption.

## 4. What to build

A Next.js (App Router) + TypeScript + Tailwind web app with a SQLite (Drizzle) database. Pages:

1. **Ideas**
   - Enter a topic or pick a category and a series (Hinglish or English).
   - Claude generates 5 one-line hooks using the formulas above, each tagged with its formula.
   - The user picks one.
2. **Script**
   - Generate the script with the structure and rules above.
   - Show a live word count (red when over 150) and estimated duration (words ÷ 3.65 s).
   - Show beat labels (HOOK / PAIN / TURN / MAGIC / PAYOFF / CTA) alongside the text.
   - The text stays editable.
   - A "Check" button lints the script. It flags:
     - a hook longer than 11 words, or one starting with "Hi"
     - no number, or a missing keyword in the CTA
     - real brand names, or claims outside the ShifuCut feature list
3. **Voice**
   - Upload the voiceover file (mp3/wav), or call ElevenLabs text-to-speech with the series' voice when an API key is set.
   - Get word timings with Whisper and align them to the script text, fixing mis-heard words against the script.
   - Save the result as `words.json`.
4. **Shot plan**
   - Generate `story.json`: one row per clause, with start and end time, image, set, characters and poses, camera move, join and sound cue.
   - 10 to 14 setups, and exactly one ShifuCut magic moment with the app screens.
   - Editable table.
5. **Preview**
   - A Three.js player that renders the shot plan in the style above: outlined stick characters, moving camera, word-by-word captions in the caption band, and the ShifuCut phone UI as an animated canvas texture with the six screens described above.
   - Headless render to MP4 via Puppeteer + ffmpeg (1080x1920, 30 fps).
   - Mix the voiceover, music and sound effects to -14 LUFS.
6. **Post kit**
   - Generate the Instagram caption, YouTube title, description with the UTM line, tags and keyword.
   - Each field has a copy button.
7. **Calendar**
   - Two posts a day per series at randomised times (IST), kept as a list with a status for each entry: draft / ready / posted.
   - Each entry stores the Instagram media id, the YouTube id and the link-comment id.
   - Note: our YouTube posting tool allows one upload per day in total, so the calendar alternates the two series for YouTube.

### Engineering rules

- Put all copy rules in one `content-rules.ts` file. The generator prompts and the linter both read from it.
- Claude API: use the latest Claude model, with structured JSON output for hooks, scripts and shot plans.
- Free assets only, and every asset's licence is recorded in a `CREDITS.md` per video.
- Ship a seed with 3 example projects built from these finished scripts, so the app is usable on first run:

  > **HIRED (English):** "Forty job applications. Forty rejections. Same resume, same silence. So Sam tried something different. He recorded a one minute video about the project he was proudest of. The first take was a mess. Um, so, basically, I, uh, built this app. He almost gave up. Instead, he dropped the raw take into ShifuCut. The ums vanished. The restarts vanished. His strongest line went first. I built this in a weekend because my mom needed it. Captions on. He posted it. Three days later, a founder sent him a message. Interview on Monday. Your story is your resume. Comment HIRED."

  > **3AM (Hinglish):** "Raat teen baje jo idea aata hai, woh subah tak zinda nahi rehta. Tum sochte ho, subah likh lunga. Subah uthte ho, aur dimaag ekdum khaali. Idea gaya. Isliye teen baje wala rule seekh lo. Jab idea aaye, light mat jalao, likhne mat baitho. Bas phone uthao, aur bolke record kar lo. Neend mein bolo, atak ke bolo, umm umm karke bolo. Koi farak nahi padta. Subah woh voice-wali video ShifuCut pe daal do. Saare umm, saare lambe pause, khud kat jaate hain. Captions bhi lag jaate hain. Aur jo idea raat ko bas ek khayal tha... woh nashte se pehle reel ban chuka hota hai. Teen baje ka idea, subah ki reel. Yeh video save kar lo taaki bhool na jao, aur comment mein 3AM likho."

  > **LINE (Hinglish):** "Ek reel ne ek raat mein das lakh views kiye. Aur creator ko khud nahi pata tha kyun. Usne bas paanch minute bina script ke bola tha. Idhar udhar ki baatein. Like, mujhe lagta hai, toh basically. Kuch khaas nahi. Phir ShifuCut mein daala. Aur reel ki shuruaat mein ek line thi, jo usne chauthe minute mein, bolte bolte kahi thi. Use yaad bhi nahi thi. Wahi line logon ke dil pe lagi. Comments mein log wahi line likh rahe the. ShifuCut ne paanch minute mein se woh ek line dhoondh nikaali, aur sabse aage laga di. Tumhari agli viral line bhi shayad... tumhari kisi lambi recording mein chhupi baithi hai. Yeh video save kar lo, aur comment mein LINE likho."

### Build order

1. Scaffold and seed.
2. Ideas → Script with the linter.
3. Post kit.
4. Calendar.
5. Voice and word timings.
6. Shot plan.
7. Three.js preview.
8. MP4 render.

After each step, run the app, check that it works, and tell me what you built and what is still missing before moving on.
