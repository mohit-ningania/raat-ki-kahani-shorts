# Brief: put the REAL ShifuCut app UI into the en-* videos

The client sent screenshots of the real ShifuCut app and wants that UI in every English video that is
not rendered yet. A shared kit draws it: `videos/_pro/app.js` (read the whole file first, it is short).

Screens (all animate with a progress u over `dur` seconds):
- `home`: "Good evening / <name>", time-saved chip, lavender "Start a new video" card, "Drop a clip" button (pulses), Record / Auto-cut / Captions tiles.
- `editor`: the magic moment. Preview window (top) + purple Export button + timeline: purple clips with red filler chunks
  (labels from `opts.fillers`, e.g. ['um','pause','uh','retake']) that snip out, a gold HOOK clip that flies to the front,
  a gold banner with `opts.hook` (the story's best line, short, UPPERCASE, <= 26 chars), a "N cuts" counter (`opts.cuts`),
  then caption words (`opts.words`) on the preview. Give it dur 2.5-4 s.
- `captions`: "Edit captions" panel, Editorial style, words list (`opts.words`), big italic serif caption on the preview.
- `styles`: "Caption styles" carousel (Note / Editorial / Signature), "Big words go behind you" toggle, "Restyle captions".
- `layouts`: "Caption layouts / Place every word".
- `stats`: "<name>, ShifuCut has saved you 2 hours 26 minutes of editing across 8 videos." + counters
  (`opts.name`, `saved: '2 h 26 m'`, `savedLong`, `videos`, `cuts`, `captionWords`).
- `export`: progress ring, then "Ready to post" with a green check (`opts.doneText` can say "Posted").
- `opts.preview(g, x, y, w, h, t, u)` draws what is in the preview window (default: a stylised talking creator).
  Make it match the story when easy (e.g. Mars: rust sky + helmet; cat: an orange cat). Keep it simple shapes.

Usage:
```js
import * as A from '../_pro/app.js';
const ph = A.appPhone({ w: 1.5, at: [...], rot: [...], opts: { name: 'Maya', title: 'Day 214' }, script: [
  { t: T.drop - 0.2, screen: 'home', dur: 1.2 },
  { t: T.cut, screen: 'editor', dur: 3.2, opts: { hook: 'THE SUNSET IS BLUE', words: ['the','sunset','is','blue'], cuts: 63 } },
  { t: T.post, screen: 'export', dur: 1.4, opts: { doneText: 'Posted' } },
]});
someSet.add(ph.group);
// EVERY shot in which the phone is visible must call ph.tick(ctx.t) in its update (P.chain(..., (ctx) => ph.tick(ctx.t))).
```
`A.drawScreen(g, W, H, name, u, opts)` draws a screen into any canvas (for flat cards; keep W:H = 720:1560).

Rules:
1. Replace the old invented ShifuCut UI (holo timelines, generic phone screens, neon "SHIFUCUT" panels) in the
   ShifuCut moment with the app phone. The magic moment = the `editor` screen in a CLOSE shot: the phone fills
   at least ~55 % of the frame height, nearly face-on (<= 20 deg off), so the UI text is readable. Show 2-4 screens
   across the story (e.g. home -> editor -> captions/styles -> export or stats). Keep the 3D story world around it;
   a hand/character holding the phone or the phone floating in the scene is fine. You may keep a short 3D
   "snip" flourish (scissors, flying red chunks) next to the phone, but the app UI must be the star.
2. The phone is not glowing: do not add halos/neon frames behind it; scene bloom per QUALITY.md (0.35-0.5).
3. The screen text is the app's own; never write a real person's name (use the story character's first name),
   no real logos. The product name is "ShifuCut".
4. Everything else from QUALITY.md still applies (no flicker, hair, glow, caption band 65-75 % kept clear of other
   text: frame so the timeline + hook banner sit above ~64 % of frame height when possible).
5. Check with stills (8-12 times incl. 3+ in the app moment) and LOOK at them; text on the phone must be readable.
   `PRODUCER_PLAYER_READY_TIMEOUT_MS=600000 PRODUCER_PUPPETEER_PROTOCOL_TIMEOUT_MS=600000 timeout 1500 node engine/render.mjs videos/<slug> --snap 0.3,5,...`
   One snapshot command at a time; never a full render (a render queue does that). 4 CPUs are shared.
6. `audio.tail` must be <= 0.4 (render validation: hard end 0.1-0.4 s after the last word).
7. Do NOT edit `engine/` or `videos/_pro/` (if app.js has a real bug, describe it in your reply and work around it).
   en-ai-clone, en-case, en-date are being redone by their own worker; other workers leave them alone.
8. When a video passes: `touch videos/<slug>/READY` right away (the queue renders it). Then the next video.

Reply at the end with one line per slug.
