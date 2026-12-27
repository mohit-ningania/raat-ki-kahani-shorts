# Brief: year-end batch (10 shorts)

Goal: 1080x1920, 30 fps, 3D cartoon shorts promoting ShifuCut (iPhone app, live on the App Store; it cuts
fillers, pauses and retakes, moves the best line to the front as the hook, and adds captions).

Work in `/home/user/faceless-youtube-shorts-3d` (call it E). Each `E/videos/<slug>/` already has
`script.txt`, `words.json` (exact timings) and `audio/` (vo.mp3, music.mp3, sfx: bell boom bubble click ding
fail hit poof pop punch shutter snip sparkle swoosh thud whoosh). You write `video.js`, `story.json`
(short shot plan) and `CREDITS.md`.

Read first: `videos/_pro/QUALITY.md` (mandatory), `videos/_pro/BRIEF_APP.md` (real app UI, mandatory),
`videos/_pro/README.md`, `videos/_pro/pro.js`, `videos/_pro/app.js`, then one finished build as the structure
reference: `videos/en-morning/video.js`. `engine/README.md` is the API reference.
Never edit `engine/` or `videos/_pro/`, or another worker's folder.

Rules on top of QUALITY.md
- Hinglish videos (no `en-` prefix): on-screen text in Roman Hinglish or simple English, never Devanagari.
  Captions come from words.json as they are. English videos: English only.
- Never tell people to join a waitlist. End card: "Comment <KEYWORD>" popping in on the spoken keyword, with a
  small "ShifuCut · on the App Store" line. No Apple logo or store badge artwork.
- No calendar date or year number on screen (month names and "Day 30" are fine). No real platform logos, app
  names, real people or trademarked characters. Santa and elves: own simple original designs.
- First frame already interesting; a cut or strong camera move every 1.5-3 s; caption band (65-75 % height) clear.
- Duration: `audio.tail` <= 0.4 (hard end 0.1-0.4 s after the last word).
- The two videos of a pair may share helper code and props, but need different sets, palette, characters
  and camera ideas: they run on two different accounts and must not look like re-skins.

Checking
- Stills only, through the wrapper, which queues so the 4 CPUs are not overloaded:
  `/tmp/claude-0/-home-user-raat-ki-kahani-shorts/df212746-be6c-5ff9-a41d-b7426b6e0e02/scratchpad/snap.sh <slug> 0.1,3,6,...`
  Run it in the foreground with a 600000 ms timeout; put 8-14 times in one call (startup is the slow part).
  Never call render.mjs directly and never do a full render.
- Make a contact sheet with Pillow and LOOK at it. Then check every shot at least once, 3+ in the app moment, the
  first frame and the end card. Fix faces hidden by hair, unreadable text, blown-out glow, objects through
  bodies, empty frames, anything in the caption band. Usually 3-5 rounds.
- When a video passes: `touch E/videos/<slug>/READY` at once (the render queue picks it up), then do the next.
  Do not commit or push anything.

Reply with one line per slug: passes, or exactly what is still imperfect.

## Stories
- christmas-clips (XMAS): warm Indian living room the night after Christmas, tree with lights, a phone bursting
  with floating clip cards (tree, cake, cousins' silly dance), guy falling asleep on "edit"; picks 5 clips;
  tells each story; app moment; reel live; family laughing at the phone. Red/green/gold, cosy.
- en-elves (A/B ending): snowy North Pole workshop, elves with cameras, Santa fluffing take 47, a mountain of film
  reels, head elf crying at the edit desk at midnight, youngest elf holds up the phone, app moment (hook
  "EVERY GIFT STARTS WITH SOMEONE"), reindeer asleep at dawn. A = "Sleigh crash", B = "Santa's first reel".
  Icy blue outside, amber inside.
- saal-ka-recap (RECAP): terrace at night with city lights and string lights; 12 month cards (Jan...Dec) orbit a girl;
  one clip picked from each; one-breath talk to camera (seekha / khoya / paaya cards); app moment; reel.
- en-wrapped (RECAP): a museum hall of the year, 12 framed glowing "month" rooms a guy walks through; three
  question plinths (learn / lose / proud); app moment; the gallery folds into one phone. Clean, bright, editorial.
- asli-awaaz (ASLI): feed wall of identical plastic-perfect mannequin faces, a "NAKLI" stamp, money tap closing on
  copy-paste videos; one real person with a lamp steps in; app moment; crowd of mannequins, one human in
  colour. Cool grey vs warm orange.
- en-human (HUMAN): scrolling corridor of flawless generated faces that glitch into wireframe (one short glitch only, no
  flicker), "Is this a human?" scan; Priya's messy kitchen, shaky phone, grandmother's recipe; app moment
  (hook from her line, e.g. "GRANDMA NEVER MEASURED"); her video glows in a grey feed. Teal vs kitchen yellow.
- trend-race (TREND): a comment box exploding into city-name bubbles over a night map (generic names of Indian cities
  are fine), race track with Day 1 vs Day 3 creators, a trend as an ice-cream/firework melting on a 36-hour
  clock; app moment; hot-trend win. Comedy, fast.
- en-trend (TREND): surf metaphor: the trend is a giant wave of comment bubbles, day-one surfers ride it, day-three
  guy arrives with a board to a flat sea ("Bro, this trend is dead"); app moment; he catches the next one.
- razai-reel (RAZAI): freezing foggy winter room, a guy fully wrapped in a huge patterned razai like a burrito,
  red nose, chattering teeth, phone propped on a pillow, steaming chai; app moment; reel posted while the chai
  still steams; friend also in a razai. Cosy comedy.
- en-day-one (DAYONE): Leo; a montage of the same desk with the same failed resolution note each year (no year number),
  weekend swallowed by an edit timeline; then sunrise sixty-second recordings; app moment; counters Day 1 "9
  views", Day 30 message from a stranger, Day 90 confident Leo. Blue gloom turning to gold.
