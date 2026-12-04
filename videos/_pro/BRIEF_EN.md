# Brief: English ShifuCut shorts (`videos/en-*`)

You are building animated 3D faceless YouTube Shorts / Instagram Reels (1080x1920, 30 fps) with the
engine in /home/user/faceless-youtube-shorts-3d. Each video folder `videos/<slug>/` already contains
`script.txt`, `words.json` (word timings of the English voiceover) and `audio/` (vo.mp3 + music.mp3 +
sfx wavs: bell boom bubble click ding fail hit poof pop punch shutter snip sparkle swoosh thud whoosh).
You write `video.js`, `story.json` (short shot plan) and `CREDITS.md`.

The videos promote ShifuCut, an app that takes raw talking clips and automatically removes filler
words (um, like, you know…), long pauses and retakes, picks the best line as the hook and adds
captions, in minutes. Audience: international, English.

Read first, in order:
1. `videos/_pro/QUALITY.md`: mandatory quality rules. The client rejected flickering text, hair over
   faces and blown-out glow in the last batch. This is the most important file.
2. `videos/_pro/README.md` and `videos/_pro/pro.js`: shared kit (`import * as P from '../_pro/pro.js'`).
3. `videos/gta6/video.js` (and `videos/en-gta6/video.js`, a finished English one): structure reference.
4. `engine/README.md` for API detail. Do NOT edit anything in `engine/` or `videos/_pro/`.

Per video:
- If `video.js` already exists, a previous worker started it: read it, keep what is good, finish it.
- Build the `T` timing table from `words.json` (real start times). Duration = last word end + ~0.6 s.
- Follow QUALITY.md exactly; be MORE engaging than the Hindi originals (first-second hook visual, a cut
  or strong camera move every 1.5–3 s, a satisfying ShifuCut "magic moment").
- Check with stills (`render.mjs --snap`, 8–12 times) and look at them; fix rule breaks. Never run a
  full render. Run one snapshot command at a time, with
  `PRODUCER_PLAYER_READY_TIMEOUT_MS=600000 PRODUCER_PUPPETEER_PROTOCOL_TIMEOUT_MS=600000 timeout 1500`.
  The machine has 4 CPUs shared with other workers and a renderer.
- `CREDITS.md`: structure as `videos/gta6/CREDITS.md` (voice: ElevenLabs "Ben Chamsou - Narrator &
  Storyteller"; music Kevin MacLeod "Sneaky Adventure" CC BY 4.0; Mixkit sfx).
- When a video passes and you won't touch it again: `touch videos/<slug>/READY` (a render queue picks
  it up). Do that per video, not at the end.

Story notes per slug:
- en-deadline: adapt `videos/deadline`. Brand-deal deadline thriller, clock 11:50 PM → 11:59 PM, "Sent".
- en-one-year: NEW. "Every video you post adds one year to your channel's life… every video you don't
  post takes two." Maya with 40 drafts, channel dying (a life/age meter draining), a strange app
  ShifuCut arrives, drafts become videos, the channel comes back to life, then a creepy message "Want to
  see who sent you this?" Ends A (she taps yes) / B (she deletes the app), "Comment A or B. The top
  answer decides part two." Mysterious, cinematic, cliffhanger.
- en-player47: NEW. An ORIGINAL elimination game show (copy no existing show's costumes, masks, shapes or
  logos). 100 creators in an arena, rule "whoever posts last each day is eliminated", Day 1: 99 left,
  Day 5: 60, everyone drowning in edits, player 47 never touches a timeline and uses ShifuCut, Day 30
  two players left, the other figures it out. Ends A (he copies her) / B (he tries to sabotage her).
- en-morning: NEW, morning-routine app-ad energy (may borrow from `videos/monday-saat-baje`). Coffee,
  phone on tripod, say one thing you learned yesterday, mess up and keep going, ShifuCut while finishing
  the coffee, post done before the mug is empty, "One minute a morning. Thirty posts a month." Bright
  sunrise palette.
- en-library: NEW fantasy mini-series "Episode one. The Silent Library". A city where every story is
  kept as video. One library went silent. Its keeper, an old editor, has cut by hand for 40 years.
  Shelves overflow with 10,000 unedited stories. A small cute machine rolls in, listens to every clip,
  finds the line that matters and cuts the ums, pauses and retakes. By sunrise the library is alive.
  The keeper asks its name and its screen blinks "ShifuCut". "But it was not alone": a second glowing
  machine in the dark. "EPISODE 2" tease + "Comment LIBRARY". Warm lamplight, tall shelves of glowing
  film reels, dawn. Respect the glow limits.
- en-fast: adapt `videos/idea-race`. Someone else posted the same idea first because editing took 3
  days. Next time, shoot to post in 20 minutes with ShifuCut. "Fastest beats perfect."
- en-match: adapt `videos/match-rant` but football/soccer: match ends, heartbreak, "that penalty, that
  missed chance, that referee", rant to camera, ShifuCut, reel live half an hour after the final
  whistle. No real team names, crests or league logos.
- en-hook: adapt `videos/pehle-teen-second`. The "Hi guys, welcome back to my channel" intro loses
  viewers in 3 seconds. Say your strongest line first. ShifuCut cuts the boring intro, best line first,
  captions from the first frame.
- en-bakery: adapt `videos/dukaan-brand` as a tiny BAKERY. New cake, zero dollars for ads, owner
  stumbling with the oven beeping. ShifuCut removes ums and beeps. Her line "I bake this one for my
  daughter's birthday every year" becomes the first line. Looks agency-made. Customers repeat the line.
- en-grandma: adapt `videos/mummy-cooking` as GRANDMA's first cooking video. "Is it on? Wait, wait,
  start again", onions/oil mix-up, kettle screams, Grandpa asks about dinner, 20 min footage / 4 min
  recipe. The grandson uses ShifuCut and "Salt by heart, not by spoon" opens the reel.
- en-noscript: adapt `videos/bina-script`. Blank page, forget everything on camera, don't write a
  script, pick one topic, talk 5 minutes, ShifuCut finds the story and the sharpest line.
- en-filler: adapt `videos/matlab-count` with English fillers (like, um, you know, basically, so,
  actually, I mean, right). Each is a tiny brake, ten a minute and the video crawls. ShifuCut catches
  every kind. "What's your filler word? Comment FILLER".

When all your videos are done, reply with one short line per slug (passes the check, or what is still
imperfect).

## Fresh topics (added; NOT based on any Hindi video. Do not adapt Hindi videos for these)
- en-mars: sci-fi. Day 214 on Mars, Commander Rivera records 3 hours but Earth has room for 30 seconds, 20-minute signal delay, dust storm / broken drill / blue sunset. ShifuCut cuts silences and ums. Her line "the sunset here is blue, and it made me miss your faces" becomes the hook. Sent. 10 million on Earth watching. "Comment MARS". Mars base, rover, Earth control room.
- en-case: detective noir. 6 hours of interview footage, a missing necklace, Detective Hale out of time; the suspect rambles ("Um, I mean, like I said, I was home"); the partner drops the tapes into ShifuCut and goes for coffee; 6 hours become 90 seconds; at the top: "I never touched the blue box". Nobody told him the box was blue. Case closed. "Comment CASE". Rainy-window interrogation room, evidence board.
- en-loop: time-loop thriller. Lena wakes on the same Monday (alarm, coffee, the video she never posts); "Loop 312"; she uses ShifuCut while making breakfast, posts before nine; the clock passes midnight and it is finally Tuesday; a message on her phone from herself. Ends A (she opens it) / B (she deletes it), "Comment A or B".
- en-survive: post-apocalyptic survival (an "outbreak"; keep it PG, no gore, no zombies shown up close, just empty streets, a dark city, distant silhouettes). Day 12, power out, phone at 10 % battery, nightly records of clean water and safe bridges; clips long, shaky, full of scared pauses; ShifuCut cuts them; "the north bridge is clear" at the top; 30 seconds, posted; by morning 40 people walk toward the north bridge. "Would you survive? Comment SURVIVE".
- en-cat: comedy. Her cat has 2 million followers, she has 200; the cat sits in a box and knocks a cup off the table; she talks to camera about the cat's chaos (vet visits, "crimes"); ShifuCut cuts the rambling; "He is not a cat, he is a landlord" becomes the hook; people follow her for the stories. "Who is the main character in your house? Comment CAT". Make the cat a cute ORIGINAL stylised cat (no famous cat characters).
- en-hired: career. 40 applications, 40 rejections; Sam records a 1-minute video about his proudest project; first take messy ("Um, so, basically, I, uh, built this app"); ShifuCut; "I built this in a weekend because my mom needed it" goes first; 3 days later a founder messages: Interview on Monday. "Your story is your resume. Comment HIRED". No real company or job-site logos.
- en-gym: fitness transformation. Day 1 can't run 2 minutes, day 90 half marathon; 90 days of filmed workouts, 80 hours of heavy breathing and "okay, one more set"; ShifuCut cuts breathing and rest breaks; daily honest line as hook ("Today I wanted to quit at minute three. I didn't."); 90 days, 90 reels, thousands train with him. "What's your day one? Comment GYM".
- en-market: finance explainer. Market crashes at 9:30, news channels show the same boring chart; a guy in his kitchen (phone propped on a cereal box, coffee) explains it better; pauses, restarts, "basically" ×40; ShifuCut; "Nobody lost money today, they lost patience" goes to the top; posted by 11; by lunch half a million people understand the crash. "Speed and clarity win. Comment MARKET". No real tickers, exchanges or news-network logos.
- en-date: storytime comedy. Worst first date, 3 hours, he brought his mom, ordered for her, asked to split the bill (for his mom too); friends crying with laughter; she tells it to camera, 15 minutes of "wait, wait, it gets worse"; ShifuCut cuts to the best 40 s with "He brought his mom" as the first line; 3 million views overnight; then HE commented. Ends A (she replies) / B (she pins it), "Comment A or B".
- en-podcast: two friends record a 2-hour podcast, nobody listens; somewhere inside is a 40-second moment nobody had heard before; ShifuCut finds it, cuts ums and cross-talk, puts the punchline first, adds captions; that one clip beats every episode combined. "Your best forty seconds are already recorded. Comment PODCAST".
