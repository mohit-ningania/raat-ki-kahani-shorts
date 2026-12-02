# _pro: shared upgrade kit for the shorts

`videos/_pro/pro.js` is a shared module. A video imports it with a relative path; the engine's esbuild bundles it, and the `acs` alias resolves inside it too:

```js
import { defineVideo, Set3D, world, fx, orbit, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';
```

The module follows the video rules:

- Everything is a function of `t`. Randomness comes from `mulberry32` / `hash`, never `Math.random`.
- Nothing touches the DOM at module top level, because `video.js` is also evaluated in Node. Canvas and texture work only runs inside the builders.
- The engine lint scans only the video folder, so keep `_pro` clean by hand.

Reference video: `videos/gta6/video.js`.

## Timing and easing

| API | What it does |
| --- | --- |
| `P.E.outBack(x, s)`, `inBack`, `outElastic`, `outCubic`, `inOutCubic`, `inOutSine`, `outExpo`, `spring(t, f, z)` | easing curves |
| `P.seg(t, a, b)` | local 0..1 progress |
| `P.pop(t, t0, dur, s)` | 0 before `t0`, then an overshooting pop to 1 |
| `P.popOut(t, t1)` | anticipating shrink |
| `P.win(t, a, b)` | `pop` then `popOut` |
| `P.elastic(t, t0)` | elastic pop |
| `P.setS(obj, s)` | uniform scale that hides the object at 0 |
| `P.squash(t, t0, k)` | `[sx, sy]` landing squash, volume-preserving |
| `P.popSquash(obj, t, t0)` | pop with squash on landing |
| `P.bob(t, a, f, ph)` | sine wobble |
| `P.flicker(t, seed, rate, duty)` | stepped 0/1 neon flicker |
| `P.ignite(t, t0, dur)` | off, stutters, then solid |
| `P.impact(t, hits, A, k)` | exponential-decay shake amplitude |

## Signs and canvas

All of these return a `THREE.Mesh` quad.

| API | What it makes |
| --- | --- |
| `P.sign(w, h, draw, { at, rot, glowI, order })` | canvas quad; `glowI > 0` makes it emissive so it blooms; `order` is the renderOrder |
| `P.pill(w, h, label, { bg, fg, rim })` | rounded label |
| `P.neonText(text, { w, h, color, intensity })` | glowing tube lettering; intensity 1.0–1.2 is plenty |
| `P.neonFrame(w, h, { color, intensity })` | neon rounded-rectangle tube |
| `P.rr`, `P.txt`, `P.fit` | canvas drawing helpers |

## Materials and glow

| API | What it makes |
| --- | --- |
| `P.toon(color)`, `P.neon(color, I)` | toon and emissive materials |
| `P.ink(group, width)` | inverted-hull ink outline on a prop |
| `P.halo(color, size, I, at)` | additive soft glow sprite (fake bloom); keep it small on screen |
| `P.glowQuad(w, h, color, I, { at, rot, soft })` | additive strip for light trails, lasers, LED strips and wet-road reflections |

Engine effects are re-exported as `P.lightCone`, `P.dust` and `P.sparks` (= `fx.burst`).

## Particles

Each returns `{ object, update }`. Pass it to `set.add()`.

| API | What it makes |
| --- | --- |
| `P.rain({ center, size, count, speed, len, tilt })` | additive streaks; 1500 is cheap |
| `P.embers({ center, size, count, rise, life, color })` | rising sparks, hearts or ash |
| `P.confetti({ at, t0, count, speed, gravity, life, colors })` | tumbling `InstancedMesh` quads |
| `P.speedLines({ center, size, count, speed })` | streaming lines |

## Camera language

Camera helpers go in `shot.update`, which runs after the engine camera path:

```js
update: P.camFx({
  shake: 0.012,                 // handheld (units), or (t) => amp
  hits: [7.11], hitAmp: 0.2,    // impact shake
  dutch: 8,                     // roll degrees, or (t) => deg
  punch: [[t, 0.12, 0.18]],     // FOV punch-in on a word: [time, amount, duration]
  zoom: [[t0, t1, 1.35]],       // dolly-zoom (vertigo)
})
```

- `P.chain(f1, f2)` combines update functions.
- For a tracking shot, set `camera.position` and `lookAt` yourself first. See `chaseCam` in gta6.

## Acting

These helpers return engine track keys, so spread them into an actor's `track`.

| API | What it does |
| --- | --- |
| `P.anticipate(t0, pose)` | crouch for 0.13 s before the action |
| `P.jump({ t0, from, to, h, dur, land })` | crouch, stretch, an arc in 2-frame steps, then squash on landing |
| `P.loop({ t0, t1, poses, every, exprs })` | alternates poses: laughing, typing, yelling |
| `P.react(kind, t0, { dur })` | `kind` is `shock`, `yell`, `laugh`, `cheer`, `slump`, `think` or `freeze` |
| `P.walk` | the engine walk |

## Props on characters

Props are `P.headset()`, `P.gamepad()` or anything you build. Do **not** use the engine's `hold` for a prop: the engine detaches it for good after any other shot renders.

Wear props from `shot.update` instead. `P.wear` re-parents them every frame:

```js
const GEAR = {};
const gearUp = (ctx) => { P.wear(ctx.cast.gamer, 'head', GEAR.h ??= P.headset()); P.wear(ctx.cast.gamer, 'R', GEAR.p ??= P.gamepad()); };
update: P.chain(gearUp, P.camFx({ ... })),
```

## Lessons from the pilot (gta6)

- **Bloom budget.**
  - Emissive surfaces above about 1.2 turn into white blobs. `neonText` defaults to 1.15.
  - Large `neonFrame`s near the camera should stay at 0.6–1.0.
  - White flat pills close to the camera bloom too; give them a dark background.
- **Characters and fixtures.** Keep monitor backs, mic arms and chair backs out of the line between the camera and the face. Move cameras to the side, or animate the fixture away (the chair rolls back when he jumps).
- **Particles.** Keep dust and bursts away from close-up camera positions; motes grow huge near the lens.
- **Coloured lights.** Hue-cycling lights should stay inside the palette (magenta to violet to blue). A full hue cycle turns the room green.
- **Cost.** Per-frame cost matched the old videos: about 1.07 s per still in `--snap`, against 1.07 s for das-retake. The only extra is warm-up: about 9 s more, for more shots and textures.
  - Avoid camera `blur` keys; each sample is a full render.
  - Prefer hard cuts with a whoosh for whip energy.
