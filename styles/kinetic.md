# Style: kinetic

Bold headline words on a plain cream page, real kids' photos as sticker cut-outs, hand-drawn doodles that draw themselves, and fast push cuts between short "cards". Reference: the Cucucuentos short "Tu peque, protagonista" (big serif headline over a white page, three real kids holding their books, a star, a heart and a stroke doodled around them).

Use it for short, punchy ads (15–25 s) where the message is a few strong phrases. For a story-driven ad with illustrated scenes, the default `hero-ad` style in `SKILL.md` fits better.

The kit lives in this skill's `templates/kinetic/`:

| File | What it holds |
|---|---|
| `kit.tsx` | `Paper`, `Card`, `Words`, `Slam`, `Cutout`, `PhotoToHero`, `Doodle`, `Button`, `TypeOn`, brand colours `C`, `lerp`/`usePop` |
| `KineticExample.tsx` | A ~15 s reference build ("طفلك، بطل الحكاية" → photo becomes the hero → real book → "ده أنا!" → end card), with its `B` beat map |

Setup in the promo project, once: copy the folder to `~/projects/iamahero-promo/src/kinetic/` (keep `kit.tsx` there as the shared kit; it imports only from `remotion`). For each new video, copy `KineticExample.tsx` to `src/<slug>/`, import the kit from `../kinetic/kit`, and register the composition in `src/Root.tsx` as usual. Pass the brand font from `FontLoader` (`src/brand.ts`) as the `font` prop.

## How it differs from `hero-ad`

- **Text is the main visual.** Each card is a headline of 1–5 words that builds word by word on the voiceover. This is the one style where on-screen words are allowed beyond the CTA, domain and numerals. They are headlines, never subtitles: show the key phrase of a line, not the whole line.
- **Real photos as stickers.** Kids and books are cut out of real photos (`scripts/cutout.sh`) and placed with a white outline and soft shadow. No illustrated scenes, no `Book3D`.
- **Plain background.** `Paper` (cream with a faint dot grid) on every card. Colour comes from the words, the marker swipes and the doodles.
- **Cuts, not fades.** Cards hand off with a quick push (`Card`), on a beat.

## Assets

Same sources as `SKILL.md` section 2 (covers from the admin MCP, site images under `~/projects/iamahero/public/assets/images/`). Put this video's files in `public/<slug>/`.

- **Cut-outs:** `bash ~/.claude/skills/motion-graphics-video/scripts/cutout.sh <photo> public/<slug>/<name>.png 900` gives a transparent PNG trimmed to the subject. The first run makes `.venv-cutout` and downloads the model (~180 MB). Look at the result on a cream background before using it; when hair or hands come out ragged, use the photo with `shape="blob"` or `"round"` instead.
- **Photo → hero pairs** for `PhotoToHero`: the real photo and the illustrated version with the same framing (`dreams/child.jpg` and its hero versions, `hero/` girl photo + astronaut). Crop both to the same box first.
- **Book covers:** `Cutout` with `shape="card"`; no cut-out needed.

## Building a card

```tsx
<Card from={B.card2 - 4} to={B.card3}>
  <div style={{position: 'absolute', top: 230, width: '100%'}}>
    <Words text="صورة واحدة..." at={[B.soura, B.wahda]} size={150} font={font} accent={[1]} />
  </div>
  <PhotoToHero photo={photo} hero={hero} enter={B.wahda} at={B.morph} x={540} y={560} width={760} height={940} />
  <Doodle kind="sparkle" at={B.morph} x={880} y={600} size={130} color={C.gold} fill />
</Card>
```

- **One card per script line** (or two short lines). The next card's `from` is this card's `to` minus 4, so the push overlaps.
- **`Words`**: `at` takes one frame per word, from `B`; it starts each word 3 frames early so the word is up on its onset. `accent` paints chosen words magenta (or `accentColor`); add `marker={C.gold}` for a highlighter swipe behind them, or `deco="underline"` for a drawn underline. Sizes: 110–130 for a lead-in, 150–200 for the headline, never more than ~9 words on screen.
- **`Slam`**: one word or a two-word exclamation, slammed on its exact onset with a shake. Use it once or twice per video, on the emotional payoff.
- **`Cutout`**: `from="below"` for kids entering, `"pop"` for props, `"left"`/`"right"` for a book sliding in. Keep the headline's area clear: kids sit in the lower half.
- **`PhotoToHero`**: the brand's key moment. Bring the photo in early (`enter`), and put the wipe's centre (`at`) on the word that says hero or story.
- **`Doodle`**: `star`, `heart`, `sparkle`, `swoosh`, `underline`, `squiggle`, `arrow`, `loop`, `burst`. Two or three per card, started on or just after a beat, in brand colours. They decorate; they never sit on a face or a word.
- **End card**: `<Logo />` (from `src/Logo.tsx`), `Button` with the CTA, `TypeOn` with `tota-tota.com` on the spoken domain.

## Review

Same loop as `SKILL.md` section 4, plus for this style:

- Every headline word is fully up (not mid-rise) one beat after its onset, and no word wraps alone onto a second line; shorten the line or lower `size` if it does.
- Nothing overlaps the headline: cut-outs, doodles and the photo card stay clear of the text block.
- No card stays still for more than ~1.5 s: add a doodle or bring the next element in earlier.
- Arabic reads right to left with punctuation at the end of the line (`الحكاية.`, `ده أنا!`).

## Without a voiceover

For a music-only cut, set `B` by hand (a card every ~2–2.5 s, words 5–8 frames apart) or from the music's beats, and leave `vo` unset.
