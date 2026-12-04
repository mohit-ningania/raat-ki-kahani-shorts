# v2 quality rules (English series, `videos/en-*`)

The client reviewed the Hindi batch and flagged three defects. They are fixed in the engine and
in `pro.js`, but a video can still bring them back. Every `en-*` video must follow these rules.

## 1. No flickering letters
- `P.flicker()` is now always 1 and `P.ignite()` is a clean switch-on. Do not bring strobing back:
  never toggle `visible`, scale or opacity of any text, sign, caption or screen on a stepped/random
  timer. The old strobe is still available as `P.strobe()` only for a deliberate one-off glitch on a
  non-text object, and only for ≤ 0.3 s.
- Text appears with `P.pop` / `P.win` / `P.fadeUp`, and stays rock steady while it is on screen.
- Canvas text: `px >= 220` for signs, letters at least ~40 px tall in the 1080x1920 frame. Do not
  shrink a sign until its text turns to mush; cut away instead.
- No z-fighting: put every sign / screen quad at least 0.02 in front of the surface it sits on,
  `depthWrite: false` (P.sign already does) and a `renderOrder` above the surface.
- Thin 1-px lines on canvases shimmer when they move: use line widths >= 4 px on 256+ px canvases.

## 2. Hair never covers the face
- The engine now clamps `headTurn` to ±32°, `headNod` / `headTilt` to ±14°, and the hair caps sit
  higher. For a bigger look-away, turn the whole body (`face: deg`) instead of the head.
- Hair styles: `bowl`, `cap`, `bun`, `long` (no other strings). Hats are fine.
- Avoid pure side-profile close-ups of a character (camera more than ~60° off the face direction
  at a head-and-shoulders framing). Three-quarter views are fine.

## 3. Light that glows, but never blows out
- Set bloom: `{ strength: 0.35–0.5, radius: 0.45–0.55, threshold: 1.0 }`. The stage caps the total
  (incl. flashes) at 0.75.
- `P.neon(color, I)` with I <= 1.3; `P.neonText` default 0.85, never above 1.1; `P.halo` small
  (size <= 1.2 and never behind a face); `P.glowQuad` intensity <= 0.9.
- `fx.flash` strength <= 0.35, bloom <= 0.4, frames <= 4, and at most ~4 flashes per video.
- Faces and caption band must never sit on a white-hot background. Keep `charTint` near white.
- Light cones: opacity <= 0.22.

## Story + edit (international audience)
- Everything on screen in English. The product is **ShifuCut** (exact spelling, one word).
- No real logos, game HUDs, team crests, league names or trademarked characters. GTA VI is fine as
  spoken words only; on screen use a generic "open-world game" look.
- Never show a specific calendar date. Clock times in a story (11:59 PM) are fine.
- Hook in the first second: the first frame must already be interesting (motion + a bold visual).
- A cut or a strong camera move every 1.5–3 s, timed to words in `words.json`.
- Keep the caption band (65–75 % of frame height) free of busy detail and text.
- Choice endings (A or B): show two big, readable cards "A" and "B" with a 2–4 word label each,
  popping in on the spoken "A," / "B,". Then the comment prompt.
- Keyword endings: a clean end card "Comment KEYWORD" that pops in on the spoken keyword.
- The ShifuCut "magic moment" (raw clip -> clean reel) is the visual peak of every video:
  messy timeline/waveform with red filler chunks, chunks snipping out, a hook line flying to the
  front, captions sliding on. Make it satisfying and readable.

## Process
- Start from the matching Hindi video where one exists (see the brief), reuse its set pieces, but
  re-time every beat to the new `words.json`, translate all on-screen text to English, and
  upgrade: more camera motion, cleaner composition, and the rules above.
- Check your work with stills, not full renders:
  `PRODUCER_PLAYER_READY_TIMEOUT_MS=600000 PRODUCER_PUPPETEER_PROTOCOL_TIMEOUT_MS=600000 timeout 1500 node engine/render.mjs videos/<slug> --snap 0.3,2,5,...`
  then look at `videos/<slug>/out/snaps/*.png` (make a contact sheet with Pillow to save time).
  Check: faces clear of hair, no blown-out glow, all text readable and English, caption band clear.
