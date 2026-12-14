// Reference build for the kinetic-type style: a ~15 s "طفلك، بطل الحكاية" promo.
// Copy, rename, and replace B with frames from words.tsv. Every animation keys off B,
// so moving a beat moves everything that lands on it.
import React from 'react';
import {AbsoluteFill, Html5Audio, staticFile} from 'remotion';
import {Button, C, Card, Cutout, Doodle, Paper, PhotoToHero, Slam, TypeOn, Words} from './kit';

export const FPS = 30;

// Beat map: absolute frames at 30 fps. With a voiceover, each one is the snapped onset of
// the word in the comment (from timings.sh). Without one, these are the defaults.
export const B = {
  tifl: 8, //        "طفلك،"
  batal1: 26, //     "بطل"
  hekaya: 34, //     "الحكاية."
  card2: 92,
  soura: 100, //     "صورة"
  wahda: 110, //     "واحدة"
  morph: 150, //     "بطل" (photo becomes the hero)
  card3: 200,
  gowwa: 208, //     "جوّه"
  ketabo: 218, //    "كتابه"
  howa: 230, //      "هو"
  card4: 296,
  daAna: 306, //     "ده أنا!"
  card5: 356,
  cta: 368, //       "اطلبي"
  domain: 392, //    "توتا توتا دوت كوم"
  end: 450,
};

export type KineticProps = {
  font: string;
  vo?: string;
  child: string; // real child photo, transparent cut-out (scripts/cutout.sh)
  kid2: string; // second real child cut-out
  photo: string; // the same child's photo, full rectangle, for the morph
  hero: string; // that child as the illustrated hero, same framing as `photo`
  cover: string; // real book cover
};

export const kineticDefaults: KineticProps = {
  font: 'inherit',
  child: staticFile('kinetic/child.png'),
  kid2: staticFile('kinetic/kid2.png'),
  photo: staticFile('kinetic/photo.jpg'),
  hero: staticFile('kinetic/hero.jpg'),
  cover: staticFile('kinetic/cover.png'),
};

export const KineticExample: React.FC<KineticProps> = ({font, vo, child, kid2, photo, hero, cover}) => (
  <AbsoluteFill style={{fontFamily: font}}>
    <Paper />
    {vo ? <Html5Audio src={vo} /> : null}

    {/* 1. Hook: headline + real kids as stickers, like the reference thumbnail */}
    <Card from={0} to={B.card2} enter="cut">
      <div style={{position: 'absolute', top: 250, width: '100%'}}>
        <Words text="طفلك،" at={B.tifl} size={120} font={font} />
        <Words text="بطل الحكاية." at={[B.batal1, B.hekaya]} size={190} font={font} accent={[0]} marker={C.gold} style={{marginTop: 10}} />
      </div>
      <Cutout src={kid2} at={B.batal1 + 4} x={310} y={1020} width={470} rotate={-6} from="below" />
      <Cutout src={child} at={B.hekaya + 2} x={740} y={930} width={520} rotate={5} from="below" />
      <Doodle kind="star" at={B.batal1 + 2} x={170} y={880} size={110} color={C.gold} fill />
      <Doodle kind="heart" at={B.hekaya + 6} x={930} y={820} size={90} color={C.magenta} />
      <Doodle kind="swoosh" at={B.hekaya + 8} x={540} y={720} size={300} color={C.violet} />
    </Card>

    {/* 2. Photo → hero, on "بطل" */}
    <Card from={B.card2 - 4} to={B.card3}>
      <div style={{position: 'absolute', top: 230, width: '100%'}}>
        <Words text="صورة واحدة..." at={[B.soura, B.wahda]} size={150} font={font} accent={[1]} />
      </div>
      <PhotoToHero photo={photo} hero={hero} enter={B.wahda} at={B.morph} x={540} y={560} width={760} height={940} />
      <Doodle kind="sparkle" at={B.morph} x={880} y={600} size={130} color={C.gold} fill />
      <Doodle kind="sparkle" at={B.morph + 4} x={200} y={1420} size={90} color={C.magenta} fill />
      <div style={{position: 'absolute', top: 1560, width: '100%'}}>
        <Words text="وبقى البطل" at={B.morph + 4} size={140} font={font} accent={[1]} accentColor={C.violet} marker={C.gold} />
      </div>
    </Card>

    {/* 3. The real book */}
    <Card from={B.card3 - 4} to={B.card4}>
      <div style={{position: 'absolute', top: 260, width: '100%'}}>
        <Words text="جوّه كتابه هو" at={[B.gowwa, B.ketabo, B.howa]} size={170} font={font} accent={[2]} marker={C.gold} deco="underline" />
      </div>
      <Cutout src={cover} at={B.ketabo} x={540} y={700} width={700} rotate={-4} shape="card" from="below" float={6} />
      <Doodle kind="arrow" at={B.howa + 6} x={900} y={740} size={170} color={C.violet} rotate={180} />
    </Card>

    {/* 4. Payoff word */}
    <Card from={B.card4 - 4} to={B.card5}>
      <AbsoluteFill style={{justifyContent: 'center'}}>
        <Slam text="ده أنا!" at={B.daAna} font={font} />
      </AbsoluteFill>
      <Doodle kind="burst" at={B.daAna} x={540} y={700} size={260} color={C.gold} stroke={9} />
      <Doodle kind="heart" at={B.daAna + 3} x={200} y={1250} size={120} color={C.magenta} fill />
      <Doodle kind="star" at={B.daAna + 5} x={890} y={1200} size={110} color={C.violet} fill />
    </Card>

    {/* 5. End card: in the promo project, put <Logo /> above the button */}
    <Card from={B.card5 - 4} to={B.end + 999} exit="cut">
      <div style={{position: 'absolute', top: 520, width: '100%'}}>
        <Words text="توتا توتا" at={B.card5} size={200} font={font} color={C.violet} accent={[1]} accentColor={C.magenta} />
      </div>
      <div style={{position: 'absolute', top: 960, width: '100%', textAlign: 'center'}}>
        <Button text="اطلبي كتابه دلوقتي" at={B.cta} tap={B.domain - 6} font={font} />
      </div>
      <div style={{position: 'absolute', top: 1200, width: '100%'}}>
        <TypeOn text="tota-tota.com" at={B.domain} font={font} />
      </div>
      <Doodle kind="loop" at={B.card5 + 6} x={540} y={430} size={360} color={C.gold} />
      <Doodle kind="star" at={B.cta + 4} x={180} y={1080} size={90} color={C.gold} fill />
    </Card>
  </AbsoluteFill>
);
