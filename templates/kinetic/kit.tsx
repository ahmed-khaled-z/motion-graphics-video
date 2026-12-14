// Kinetic-type style kit: big headline words that rise in on their beat, real photos as
// sticker cut-outs, hand-drawn doodles that draw themselves, and fast push cuts.
// Self-contained (imports only from remotion). Copy this folder to src/kinetic/ in
// ~/projects/iamahero-promo; see styles/kinetic.md in the skill.
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

export const C = {
  violet: '#685bc6',
  magenta: '#e705a3',
  gold: '#ffd77a',
  cream: '#fffdfb',
  ink: '#1f1a3d',
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const lerp = (f: number, a: number, b: number, from: number, to: number, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], {...clamp, easing: ease});

/** 0 → 1 spring that starts at `at`. Start it 2–4 frames before the word's onset. */
export const usePop = (at: number, damping = 12, mass = 0.7) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config: {damping, mass}});
};

/** Plain paper background: cream with a faint dot grid, the stage for every card. */
export const Paper: React.FC<{color?: string; dots?: boolean}> = ({color = C.cream, dots = true}) => (
  <AbsoluteFill
    style={{
      backgroundColor: color,
      backgroundImage: dots ? `radial-gradient(${C.violet}14 2.5px, transparent 2.5px)` : undefined,
      backgroundSize: '44px 44px',
    }}
  />
);

/**
 * A card is one headline moment. Visible from `from` to `to` (absolute frames).
 * It enters with a quick push from below and leaves with a push up, so cards hand off
 * on the beat instead of crossfading. Put the next card's `from` = this card's `to` - 4.
 */
export const Card: React.FC<{
  from: number;
  to: number;
  enter?: 'push' | 'cut';
  exit?: 'push' | 'cut';
  children: React.ReactNode;
}> = ({from, to, enter = 'push', exit = 'push', children}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const inY = enter === 'push' ? lerp(f, from, from + 7, 220, 0) : 0;
  const outY = exit === 'push' ? lerp(f, to - 6, to, 0, -260, Easing.in(Easing.cubic)) : 0;
  const opacity = enter === 'push' ? lerp(f, from, from + 4, 0, 1) : 1;
  return <AbsoluteFill style={{transform: `translateY(${inY + outY}px)`, opacity}}>{children}</AbsoluteFill>;
};

type WordsProps = {
  /** The headline, words separated by spaces. Arabic reads right to left on its own. */
  text: string;
  /** Frame each word lands on: one number per word, or one start frame + `stagger`. */
  at: number[] | number;
  stagger?: number;
  size?: number;
  color?: string;
  font?: string;
  weight?: number;
  /** Word indexes (0-based, reading order) painted in an accent colour with a marker swipe behind them. */
  accent?: number[];
  accentColor?: string;
  /** How accent words are marked: a marker swipe behind (needs `marker` colour) or a drawn underline. */
  marker?: string;
  deco?: 'marker' | 'underline';
  dir?: 'rtl' | 'ltr';
  lineHeight?: number;
  style?: React.CSSProperties;
};

/** Headline that builds word by word: each word rises out of its own mask on its beat. */
export const Words: React.FC<WordsProps> = ({
  text,
  at,
  stagger = 5,
  size = 150,
  color = C.ink,
  font = 'inherit',
  weight = 800,
  accent = [],
  accentColor = C.magenta,
  marker,
  deco = 'marker',
  dir = 'rtl',
  lineHeight = 1.15,
  style,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  const startOf = (i: number) => (Array.isArray(at) ? at[i] ?? at[at.length - 1] + stagger * (i - at.length + 1) : at + i * stagger);
  return (
    <div
      style={{
        direction: dir,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: size * 0.28,
        rowGap: size * 0.05,
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight,
        color,
        textAlign: 'center',
        padding: '0 70px',
        ...style,
      }}
    >
      {words.map((w, i) => {
        const s = startOf(i) - 3;
        const p = spring({frame: f - s, fps, config: {damping: 14, mass: 0.6}});
        const isAccent = accent.includes(i);
        const m = lerp(f, s + 5, s + 13, 0, 1);
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block'}}>
            {isAccent && deco === 'underline' ? (
              <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{position: 'absolute', left: '-15%', width: '130%', bottom: '-0.02em', height: '0.32em', overflow: 'visible', opacity: m > 0 ? 1 : 0, transform: `scaleX(${m})`, transformOrigin: dir === 'rtl' ? 'right' : 'left'}}>
                <path d="M2 12 C30 4 62 6 98 9" fill="none" stroke={marker ?? C.gold} strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{strokeWidth: size * 0.12}} />
              </svg>
            ) : null}
            {isAccent && marker && deco === 'marker' ? (
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: '0.16em',
                  height: '0.42em',
                  background: marker,
                  borderRadius: '0.2em',
                  transform: `scaleX(${m})`,
                  transformOrigin: dir === 'rtl' ? 'right' : 'left',
                }}
              />
            ) : null}
            <span style={{position: 'relative', display: 'inline-block', overflow: 'hidden', padding: '0.08em 0.06em 0.12em', verticalAlign: 'top'}}>
              <span
                style={{
                  display: 'inline-block',
                  color: isAccent ? accentColor : color,
                  transform: `translateY(${(1 - p) * 110}%) rotate(${(1 - p) * 6}deg)`,
                }}
              >
                {w}
              </span>
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** One word slammed onto the screen: scales down from big with a small shake. Lands exactly on `at`. */
export const Slam: React.FC<{text: string; at: number; size?: number; color?: string; font?: string; style?: React.CSSProperties}> = ({
  text,
  at,
  size = 260,
  color = C.magenta,
  font = 'inherit',
  style,
}) => {
  const f = useCurrentFrame();
  if (f < at - 1) return null;
  const scale = lerp(f, at - 1, at + 4, 2.4, 1, Easing.out(Easing.back(2)));
  const op = lerp(f, at - 1, at + 1, 0, 1);
  const shake = f >= at && f < at + 6 ? Math.sin((f - at) * 2.6) * (6 - (f - at)) * 2 : 0;
  return (
    <div style={{fontFamily: font, fontWeight: 900, fontSize: size, color, lineHeight: 1, textAlign: 'center', opacity: op, transform: `translateX(${shake}px) scale(${scale})`, ...style}}>
      {text}
    </div>
  );
};

/**
 * A real photo as a sticker: white outline + soft shadow, pops in on `at`, then floats.
 * Give it a transparent PNG from scripts/cutout.sh for a true cut-out, or any photo with
 * `shape="round"` / `"blob"` for a masked sticker.
 */
export const Cutout: React.FC<{
  src: string;
  at: number;
  x: number;
  y: number;
  width: number;
  rotate?: number;
  shape?: 'cutout' | 'round' | 'blob' | 'card';
  float?: number;
  from?: 'pop' | 'below' | 'left' | 'right';
}> = ({src, at, x, y, width, rotate = 0, shape = 'cutout', float = 10, from = 'pop'}) => {
  const f = useCurrentFrame();
  const p = usePop(at - 3, 11, 0.8);
  if (f < at - 3) return null;
  const bob = Math.sin((f - at) / 18) * float;
  const off = (1 - p) * 700;
  const tx = from === 'left' ? -off : from === 'right' ? off : 0;
  const ty = from === 'below' ? off : 0;
  const scale = from === 'pop' ? 0.4 + p * 0.6 : 1;
  const mask: React.CSSProperties =
    shape === 'round'
      ? {borderRadius: '50%', aspectRatio: '1', objectFit: 'cover', border: '14px solid white'}
      : shape === 'blob'
        ? {borderRadius: '58% 42% 55% 45% / 48% 56% 44% 52%', aspectRatio: '0.9', objectFit: 'cover', border: '14px solid white'}
        : shape === 'card'
          ? {borderRadius: 28, border: '12px solid white'}
          : {};
  const outline = shape === 'cutout' ? 'drop-shadow(0 0 0 white) drop-shadow(6px 0 0 white) drop-shadow(-6px 0 0 white) drop-shadow(0 6px 0 white) drop-shadow(0 -6px 0 white) ' : '';
  return (
    <Img
      src={src}
      style={{
        position: 'absolute',
        left: x - width / 2,
        top: y,
        width,
        ...mask,
        filter: `${outline}drop-shadow(0 24px 30px rgba(31,26,61,0.22))`,
        transform: `translate(${tx}px, ${ty + bob}px) scale(${scale}) rotate(${rotate + (1 - p) * -12}deg)`,
        transformOrigin: '50% 100%',
      }}
    />
  );
};

/**
 * The "من صورة لبطل" moment: the real photo, then a wipe with a sparkling edge reveals the
 * illustrated hero in the same frame. The wipe crosses on `at` (the word it lands on).
 */
export const PhotoToHero: React.FC<{
  photo: string;
  hero: string;
  at: number;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Frame the photo card pops in (default 12 frames before the wipe). Bring it in early so the screen is never empty. */
  enter?: number;
  duration?: number;
  radius?: number;
}> = ({photo, hero, at, x, y, width, height, enter, duration = 14, radius = 36}) => {
  const f = useCurrentFrame();
  const inAt = enter ?? at - 12;
  const p = usePop(inAt, 13, 0.8);
  if (f < inAt) return null;
  const t = lerp(f, at - duration / 2, at + duration / 2, 0, 1, Easing.inOut(Easing.cubic));
  const edge = t * (width + height);
  const box: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
  return (
    <div
      style={{
        position: 'absolute',
        left: x - width / 2,
        top: y,
        width,
        height,
        borderRadius: radius,
        overflow: 'hidden',
        border: '14px solid white',
        boxShadow: '0 30px 60px rgba(31,26,61,0.25)',
        transform: `scale(${0.6 + p * 0.4}) rotate(${(1 - p) * 8 - 2}deg)`,
        opacity: lerp(f, inAt, inAt + 4, 0, 1),
      }}
    >
      <Img src={photo} style={box} />
      <Img src={hero} style={{...box, clipPath: `polygon(0 0, ${edge}px 0, ${edge - height}px 100%, 0 100%)`}} />
      {t > 0 && t < 1 ? (
        <div
          style={{
            position: 'absolute',
            top: -height,
            left: edge - height / 2 - 6,
            width: 12,
            height: height * 3,
            background: `linear-gradient(${C.gold}, white, ${C.gold})`,
            boxShadow: `0 0 40px 14px ${C.gold}`,
            transform: `rotate(${(Math.atan2(width, height) * 180) / Math.PI - 90 + 45}deg)`,
          }}
        />
      ) : null}
    </div>
  );
};

const DOODLES = {
  star: 'M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z',
  heart: 'M50 88 C18 64 6 46 10 28 C14 12 36 8 50 26 C64 8 86 12 90 28 C94 46 82 64 50 88 Z',
  swoosh: 'M6 70 C30 30 60 20 94 30',
  underline: 'M4 60 C30 48 60 52 96 44',
  squiggle: 'M4 50 C14 30 24 70 34 50 S54 30 64 50 S84 70 96 50',
  arrow: 'M10 80 C30 40 60 30 86 26 M70 14 L88 26 L74 42',
  sparkle: 'M50 4 L56 44 L96 50 L56 56 L50 96 L44 56 L4 50 L44 44 Z',
  loop: 'M10 60 C20 20 70 10 80 40 C88 64 52 80 44 58 C38 40 70 30 94 46',
  burst: 'M50 10 L50 30 M50 70 L50 90 M10 50 L30 50 M70 50 L90 50 M22 22 L35 35 M65 65 L78 78 M78 22 L65 35 M35 65 L22 78',
};
export type DoodleKind = keyof typeof DOODLES;

/** A hand-drawn mark that draws itself starting at `at` (stroke animation), then wiggles a little. */
export const Doodle: React.FC<{
  kind: DoodleKind;
  at: number;
  x: number;
  y: number;
  size?: number;
  color?: string;
  stroke?: number;
  fill?: boolean;
  rotate?: number;
  draw?: number;
}> = ({kind, at, x, y, size = 120, color = C.gold, stroke = 7, fill = false, rotate = 0, draw = 10}) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const d = lerp(f, at, at + draw, 0, 1);
  const wiggle = Math.sin((f - at) / 7) * 4;
  return (
    <svg
      viewBox="0 0 100 100"
      style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, overflow: 'visible', transform: `rotate(${rotate + wiggle}deg) scale(${0.7 + d * 0.3})`}}
    >
      <path
        d={DOODLES[kind]}
        pathLength={1}
        fill={fill ? color : 'none'}
        fillOpacity={fill ? lerp(f, at + draw * 0.7, at + draw + 4, 0, 1) : 0}
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="1"
        strokeDashoffset={1 - d}
        opacity={d > 0 ? 1 : 0}
      />
    </svg>
  );
};

/** Rounded CTA button that pops in, then gets a finger-tap pulse on `tap`. */
export const Button: React.FC<{text: string; at: number; tap?: number; font?: string; color?: string; size?: number}> = ({
  text,
  at,
  tap,
  font = 'inherit',
  color = C.magenta,
  size = 76,
}) => {
  const f = useCurrentFrame();
  const p = usePop(at - 3);
  if (f < at - 3) return null;
  const press = tap !== undefined ? 1 - 0.08 * Math.max(0, 1 - Math.abs(f - tap) / 4) : 1;
  return (
    <div
      style={{
        display: 'inline-block',
        fontFamily: font,
        fontWeight: 800,
        fontSize: size,
        color: 'white',
        background: color,
        padding: '0.35em 1.1em 0.45em',
        borderRadius: 999,
        boxShadow: `0 14px 0 ${C.violet}`,
        transform: `scale(${p * press})`,
      }}
    >
      {text}
    </div>
  );
};

/** Text that types itself out, one character per `speed` frames (for the domain). */
export const TypeOn: React.FC<{text: string; at: number; speed?: number; size?: number; color?: string; font?: string}> = ({
  text,
  at,
  speed = 2,
  size = 70,
  color = C.violet,
  font = 'inherit',
}) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((f - at) / speed) + 1));
  if (f < at) return null;
  const caret = n < text.length || Math.floor(f / 8) % 2 === 0;
  return (
    <div style={{direction: 'ltr', fontFamily: font, fontWeight: 800, fontSize: size, color, textAlign: 'center'}}>
      {text.slice(0, n)}
      <span style={{opacity: caret ? 1 : 0, color: C.magenta}}>|</span>
    </div>
  );
};
