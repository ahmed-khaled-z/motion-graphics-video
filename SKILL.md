---
name: motion-graphics-video
description: Build a motion-graphics video synced word-for-word to a recorded voiceover, in the Tota Tota Remotion project, in one of several styles (hero-ad illustrated scenes, kinetic headline type with photo cut-outs). Use when the user sends voiceover audio (a TTS .wav/.mp3) to turn into a video, or asks for a motion graphics / promo video from a script (موشن جرافيك، فيديو).
---

# Motion-graphics video

Turn a voiceover into a vertical 1080×1920 motion-graphics video where every visual beat lands on its word. Usually follows `voiceover-script`: its **visual notes** are the storyboard and its flagged words are the beats. If there are no notes, derive the storyboard from the transcript.

## 0. Pick the style

Use the style the user or the script names (`voiceover-script` writes it in its brief line). With none named, ask once, with one line on each; with no answer, use `hero-ad`.

| Style | Looks like | Guide |
|---|---|---|
| **`hero-ad`** (default) | Illustrated brand scenes: 3D book, circle-wipe reveals, confetti, step badges; no on-screen words beyond CTA, domain, numerals | This file, sections 1–5 |
| **`kinetic`** | Big headline words building on a plain cream page, real kids as sticker cut-outs, self-drawing doodles, push cuts | [`styles/kinetic.md`](styles/kinetic.md) for sections 2–3; sections 1, 4, 5 here still apply |

A new style gets its own `styles/<name>.md`, its kit in `templates/<name>/`, and a row here. Existing styles stay as they are.

Everything is built in **`~/projects/iamahero-promo`** (Remotion 4). The reference build is `src/ad/`: `lib.tsx` holds the primitives, `scenesA.tsx`/`scenesB.tsx` the scenes, `TotaAd.tsx` the stitching. Read them before writing a new video: new videos reuse `src/ad/lib.tsx` and copy the scene patterns.

## 1. Beat map

```bash
bash ~/.claude/skills/motion-graphics-video/scripts/timings.sh "<audio>" <scratch>/t
```

For a voiceover that is not Arabic, prefix the language: `VO_LANG=en bash .../timings.sh ...`. It prints the duration and transcript and writes `words.tsv` with each word's snapped **onset** and its frame at 30 fps. Whisper mishears Masri spellings (`حواديد`، `كوا`), so match rows to the script by position rather than by spelling. When a word looks wrong (a shout merged into the next phrase, two words sharing one onset), read the loudness around it:

```bash
~/.claude/skills/motion-graphics-video/.venv/bin/python ~/.claude/skills/motion-graphics-video/scripts/energy.py <scratch>/t/vo16.f32 33.2 35.0
```

Write the beats as a `B` object of frames, named after what happens (`B.hero`, `B.mama`), in the new video's `lib`-style file. Done when every flagged word in the visual notes has a named beat.

## 2. Assets

(`kinetic`: see [`styles/kinetic.md`](styles/kinetic.md), which adds photo cut-outs with `scripts/cutout.sh`.)

Real product imagery only; no AI-generated scenes. `Photo` from `src/ad/lib.tsx` resolves paths under `public/ad/`, which already holds all 7 covers and the site images; add new images there and put only the voiceover in `public/<slug>/`. Flat SVG characters and props drawn for the video (see `src/dino/art.tsx`: dinosaurs, gate, footprints, valley) are fine; they are brand graphics, not AI renders.

- **Book covers:** admin MCP `books_list` → `book_get` → `coverImageUrl`; download and scale to 900 px wide.
- **Site images:** `~/projects/iamahero/public/assets/images/`: `dreams/` (one real boy photo, `child.jpg`, plus the same boy as knight, superhero, doctor, footballer), `hero/` (girl photo + astronaut), `how-it-works/` (mom and child unboxing, and more), `after-slider.jpg` (open book mockup).
- **Logo:** the `Logo` component (`src/Logo.tsx`). Its rows can be clipped to animate word by word: illustration `inset(0 0 43% 0)`, first TOTA `inset(57% 0 22% 0)`, second `inset(78% 0 0 0)`.
- **Voiceover:** `public/<slug>/vo.wav`, played with `Html5Audio` from frame 0.

Before framing a zoom on a photo, read real coordinates off a grid, since guessed coordinates land on the sofa:

```bash
ffmpeg -loglevel error -y -i <image> -vf "drawgrid=w=100:h=100:t=2:c=yellow@0.8" <scratch>/grid.jpg
```

## 3. Build

(`kinetic`: build from `templates/kinetic/` as [`styles/kinetic.md`](styles/kinetic.md) says; the bullets below on frames, beats and delivery size still hold.)

- New folder `src/<slug>/`, composition registered in `src/Root.tsx`: 1080×1920, 30 fps, duration = voiceover + ~2 s hold on the end card.
- **Absolute frames everywhere.** Scenes read `useCurrentFrame()` directly and key every animation off `B`; stitch them with `Range` + `Reveal` as in `TotaAd.tsx`, so timing never drifts between scenes.
- **Land on the word:** a `pop` spring peaks ~4 frames after it starts, so start it 2–4 frames before the onset. Hard hits (shake, burst, flash) go exactly on the onset.
- Primitives in `src/ad/lib.tsx`: `Reveal` (circle wipe with brand ring), `Book3D` + `HeroCover`, `Burst` (confetti/hearts/sparkles), `Rays`, `Twinkles`, `Doodles`, `Blob`, `Crown`, `Heart`, `Sparkle`, `Tap` (finger tap + ripple), `Numeral` (step badge), `lerp`/`pop`/`shake`.
- Brand: violet `#685bc6`, magenta `#e705a3`, gold `#ffd77a`, cream `#fffdfb`; fonts come from `FontLoader` in `src/brand.ts`.
- On-screen text is limited to the CTA button, the domain and step numerals; **no captions or subtitles**. (`kinetic` is the exception: its headlines are the design, still never full subtitles.)

## 4. Review loop

```bash
cd ~/projects/iamahero-promo && npx remotion render src/index.ts <Id> out/<slug>-draft.mp4 --scale=0.5 --crf 24 --log=error
bash ~/.claude/skills/motion-graphics-video/scripts/sheet.sh out/<slug>-draft.mp4 <scratch>/sheet.jpg 0.2 1.5 3.0 ...
```

A half-scale render takes ~30 s. Sheet the frames just after each beat and read them; fix framing, empty moments and overlaps; re-render. For one frame at full size: `npx remotion still src/index.ts <Id> <out.png> --frame=<n>`. Done when every beat's sheet frame shows its visual landed and no frame is empty or clipped.

## 5. Deliver

```bash
npx remotion render src/index.ts <Id> out/<slug>.mp4 --codec h264 --crf 17 --audio-codec aac --audio-bitrate 192k --log=error
cp out/<slug>.mp4 ~/Downloads/<slug>.mp4
```

Check with `ffprobe` (1080×1920, h264 + aac, duration ≥ voiceover), send it with `SendUserFile`, and report what each scene does, anything assumed, and what was left out (e.g. no music bed).

## Gotchas

- The shell is zsh: `$var` holding a list does not word-split and `timeout` does not exist. Put loops in a bash script.
- Homebrew ffmpeg has no `drawtext`; label contact sheets by order, not burned-in text.
- The live site's `/ar` returns 404 and shows a cookie banner: draw phone screens as brand graphics instead of screenshotting.
- In `Book3D` the left page lives on the inside of the cover; a separate left-page layer gets hidden behind the opened cover.
