# motion-graphics-video

A Claude Code skill that turns a recorded voiceover into a **vertical motion-graphics video synced word for word** to the audio. Built for **Tota Tota** promos in a Remotion project, and the second half of a two-skill pipeline:

1. [`voiceover-script`](https://github.com/ahmed-khaled-z/voiceover-script): idea → Egyptian Arabic TTS script + visual notes
2. **`motion-graphics-video`**: TTS audio + visual notes → 1080×1920 MP4

## Styles

Each video picks one style; adding a style never changes the others.

| Style | Looks like | Files |
|---|---|---|
| `hero-ad` (default) | Illustrated brand scenes: 3D book, circle-wipe reveals, confetti, step badges | `SKILL.md`, reference build `src/ad/` in the promo project |
| `kinetic` | Big headline words on a plain cream page, real kids as sticker cut-outs, self-drawing doodles, push cuts | [`styles/kinetic.md`](styles/kinetic.md), kit in [`templates/kinetic/`](templates/kinetic) |

Ask for one by name (`/motion-graphics-video ~/Downloads/vo.wav kinetic`), or let the script's brief line carry it.

## How it syncs

Whisper (`faster-whisper`, medium) gives word timestamps, but its word starts drift into the pauses before them. `scripts/timings.sh` snaps each start to the nearest silence edge found by `ffmpeg silencedetect`, so every word gets a real **onset** and a frame number at 30 fps. Those frames become a `B` beat map, and every animation in the video is keyed to an absolute beat frame, so nothing drifts between scenes.

## Requirements

- macOS / Linux with `ffmpeg`, `python3`, Node
- The Remotion project at `~/projects/iamahero-promo` (the reference build is in `src/ad/`)
- The Tota Tota admin MCP connected, for real book covers
- Claude Code

## Install

```bash
git clone https://github.com/ahmed-khaled-z/motion-graphics-video.git ~/.claude/skills/motion-graphics-video
bash ~/.claude/skills/motion-graphics-video/setup.sh   # venv with faster-whisper; timings.sh also runs it on first use
```

The whisper `medium` model (~1.5 GB) downloads on the first transcription. Set `MODEL=small` for a faster, less accurate run.

## Use

Send Claude the audio (and the script's visual notes, if you have them):

```text
/motion-graphics-video ~/Downloads/voiceover.wav
```

It also triggers on its own when you send a voiceover and ask for a video or motion graphics (موشن جرافيك).

Claude then:

1. Builds the beat map from the audio.
2. Pulls real assets: book covers from the admin MCP, site images, the logo.
3. Writes the scenes in `src/<slug>/`.
4. Renders half-scale drafts and reviews contact sheets until every beat lands.
5. Delivers the final MP4 to `~/Downloads`.

## Scripts

| Script | What it does |
|---|---|
| `setup.sh` | Creates `.venv` with `faster-whisper`; `setup.sh cutout` creates `.venv-cutout` with `rembg` |
| `scripts/timings.sh <audio> <dir>` | Duration + transcript; writes `words.tsv` (word, whisper start/end, snapped onset, frame) and `silences.txt` |
| `scripts/energy.py <f32> <from> <to>` | 50 ms loudness bars, for placing words whisper merged or misheard |
| `scripts/sheet.sh <video> <out.jpg> <t…>` | Contact sheet of frames at the given seconds, 9 per row, in order |
| `scripts/cutout.sh <photo> <out.png> [width]` | Transparent cut-out of the person or object in a photo, trimmed and scaled (kinetic style) |

## Output rules

- 1080×1920, 30 fps, H.264 + AAC, voiceover plus a ~2 s end-card hold.
- Real product imagery only (covers, logo, site art); no AI-generated scenes.
- `hero-ad`: no captions or subtitles; on-screen text is limited to the CTA, the domain and step numbers.
- `kinetic`: short headline phrases on screen are the design (never full subtitles).
