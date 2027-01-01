import { piece, ink, line, E, P, C, S, U } from './cut.js';
import { come, mine, run, home } from './sister.js';
import { FLOSS } from './kids.js';
import { playSolo, prepareSolo } from './music.js';
import { head, leg, hand, hairTop, put, SKIN } from './people2.js';
const ivory = '#fff0cc',
  melon = '#e76d57',
  mint = '#4ba79c',
  sun = '#f8c64e',
  dark = '#362b3b';
/** printed pictures that stay inside one shape */
function within(g, shape, fn) {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  fn();
  g.restore();
}
function drink(g, x, y) {
  piece(g, ivory, C(x - 13, y - 43, x - 4, y - 42, 2));
  piece(g, ivory, C(x - 4, y - 42, x + 2, y - 14, 2));
  piece(
    g,
    ivory,
    P([
      [x - 15, y - 27],
      [x + 15, y - 27],
      [x + 10, y + 6],
      [x - 10, y + 6]
    ])
  );
  ink(
    g,
    '#f19339',
    P([
      [x - 12, y - 19],
      [x + 12, y - 19],
      [x + 8, y + 3],
      [x - 8, y + 3]
    ])
  );
  piece(g, sun, E(x + 12, y - 26, 9, 9));
  ink(g, ivory, E(x + 12, y - 26, 6, 6));
}
const canopy = {
  w: 560,
  h: 270,
  size: 2.55,
  frames: 1,
  draw(g) {
    for (const x of [36, 524]) piece(g, '#986345', C(x, 40, x, 260, 8));
    piece(
      g,
      '#bd794f',
      P([
        [27, 192],
        [533, 192],
        [533, 265],
        [27, 265]
      ])
    );
    for (let x = 45; x < 530; x += 24) piece(g, '#e1a863', C(x, 197, x, 259, 10));
    piece(g, '#733f38', C(25, 190, 535, 190, 9));
    // (clear of the dancers' raised hands, which are in front of the counter from where she stands)
    // (the glass she drinks from stands at 288, a card of its own)
    for (const x of [66, 240, 336]) drink(g, x, 176);
    for (let i = 0; i < 11; i++) {
      const x = 16 + i * 48,
        c = i % 2 ? ivory : melon;
      piece(
        g,
        c,
        P([
          [x, 74],
          [x + 48, 74],
          [x + 48 + (5 - i) * 4, 8],
          [x + (5 - i) * 4, 8]
        ])
      );
      piece(g, c, E(x + 24, 73, 24, 17));
    }
    let prev;
    for (let i = 0; i <= 16; i++) {
      const pt = [36 + i * 30, 90 + 38 * Math.sin((i * Math.PI) / 16)];
      if (prev) piece(g, dark, C(...prev, ...pt, 1.7));
      piece(g, [sun, mint, melon, ivory][i % 4], E(pt[0], pt[1] + 6, 7, 9));
      prev = pt;
    }
  }
};
/** one glass off the counter, at the canopy's own scale */
const GLASS_CARD = { w: 44, h: 56, size: (56 * 2.55) / 270, frames: 1, draw: g => drink(g, 20, 48) };

/* ---------- the two dancers ---------- */
// The same doll as the villagers and the guitarist (people2.js, STYLE.md), at 200 units a step like Anna. Until 2026-12-23 they
// were drawn at 155, so their lines and paper edge came out thicker than everyone's, with black glasses where the eyes belong
// (Oscar: "The beach club characters dont fit with the style of our game"). Their sunglasses are now pushed up in her hair
// and hung in the collar of his shirt.
// 0 sways back, one foot up, 1 between, 2 sways forward and laughs, 3 sips
// 6 to 13: they dance for real, one sway to and fro in eight drawings (`DANCE`), when the girls join in: she with both arms up,
// waving over to the side her hips are not, he pumping his fists; feet stepping, knees giving, their drinks put down
// Tapped: 4 is her twirl (both arms up, the skirt wide) or his throw (an arm up, the hat gone); 5 is her dizzy (her
// sunglasses slid down) or him blind under the hat (arms groping)
const DANCE = 6;
const PLUM = '#6E5A80',
  GLASS = '#4B3D3D';
function flowers(g, at, col) {
  for (const [x, y] of at) {
    ink(
      g,
      col,
      U(...[0, 1, 2, 3, 4].map(i => E(x + 5 * Math.cos(i * 1.257 - 0.3), y + 5 * Math.sin(i * 1.257 - 0.3), 3.6, 3.6)))
    );
    ink(g, '#E6B748', E(x, y, 2.8, 2.8));
  }
}
/** sunglasses that nobody looks through: two dark lenses and a bridge */
function shades(g, frame, x, y, k, rot) {
  put(g, x, y, k, rot, () => {
    piece(g, frame, U(E(-11, 0, 11, 9), E(12, 0, 11, 9), C(-4, -3, 5, -3, 2.5)), 0.5);
    ink(g, GLASS, U(E(-11, 0, 8, 6.2), E(12, 0, 8, 6.2)));
    for (const d of [-14, 9])
      line(g, '#A9C4CC', 2, [
        [d, 1],
        [d + 4, -4]
      ]);
  });
}
function strawHat(g) {
  put(g, 3, -25, 1, -0.06, () => {
    piece(
      g,
      '#E6B748',
      S([
        [-31, 2],
        [-32, -20],
        [-17, -31],
        [0, -26],
        [17, -31],
        [32, -20],
        [31, 2]
      ])
    );
    piece(g, '#6FA9B8', C(-30, -6, 30, -6, 5), 0.4);
    piece(g, '#F4ECDC', C(-49, 2, 49, 2, 5.5));
  });
}
function dancer({ skin: [sk, sk2], shirt, shirt2, hair, woman }) {
  return {
    w: 230,
    h: 330,
    size: 1.65,
    frames: DANCE + 8,
    // (more drawings than a walk has, and still no walk: paper.js `cyc`)
    still: true,
    does: [
      'sways back',
      'between',
      'sways on, laughs',
      'sips',
      woman ? 'twirls' : 'throws his hat',
      woman ? 'dizzy' : 'blind under his hat',
      ...Array.from({ length: 8 }, (_, i) => 'dances ' + (i + 1))
    ],
    draw(g, f) {
      const dance = f >= DANCE,
        ph = ((f - DANCE + 0.5) / 8) * Math.PI * 2,
        s = dance ? Math.sin(ph) : [-1, 0, 1, 0, 0, 0][f],
        // (her arms and head come a little after her hips)
        late = dance ? Math.sin(ph - 0.7) : s,
        low = dance ? 5 * Math.abs(s) : 0,
        sip = f === 3,
        twirl = woman && f === 4,
        dizzy = woman && f === 5,
        toss = !woman && f === 4,
        blind = !woman && f === 5,
        flare = twirl ? 24 : dance ? 7 : 0,
        at = 108,
        cx = at - (dance ? s * 5 : 0),
        hx = cx + s * (dance ? 18 : 7),
        shoe = woman ? '#E6B748' : '#8D6A48',
        shoe2 = woman ? '#CF9C35' : '#7A5A3E',
        up = d => (dance ? Math.max(0, -d * s) * 12 : d === s ? 13 : 0);
      // the legs: the foot on the side she sways to comes off the sand
      const legAt = (d, col, sc) =>
        leg(
          g,
          col,
          sc,
          [hx + d * 15, 234 + low],
          [dance ? (hx + at) / 2 + d * (21 + low) : cx + d * 19 + s * 6, 266 + low / 2 - up(d) / 2],
          [dance ? at + d * 23 : cx + d * 20 + s * 3, 302 - up(d)],
          9
        );
      legAt(-1, sk2, shoe2);
      legAt(1, sk, shoe);
      if (!woman)
        for (const d of [-1, 1])
          piece(
            g,
            PLUM,
            dance
              ? C(hx + d * 14, 226 + low, (hx + at) / 2 + d * (20 + low), 257 + low / 2 - up(d) / 2, 17, 15)
              : C(hx + d * 14, 226, cx + d * 18 + s * 6, 258 - up(d) / 2, 17, 15),
            0.6
          );
      // (everything above her legs sinks with her knees)
      g.save();
      g.translate(0, low);
      // the far arm, up in the air to the music
      const far = dance ? (woman ? [cx - 64 - late * 6, 134] : [cx - 58, 176 + late * 10]) : [cx - 60, 156];
      const armTo = woman ? [cx - 74 - late * 14, 70 + late * 20] : [cx - 70, 150 + late * 44],
        wave = dance ? armTo : twirl ? [cx - 62, 78] : dizzy || blind ? [cx - 82, 180] : [cx - 72, 112 + s * 14];
      piece(g, sk2, U(C(cx - 24, 158, ...far, 9), C(...far, ...wave, 9, 8), E(...wave, 11, 11)));
      piece(g, shirt2, C(cx - 20, 156, cx - 38, 157, 13, 12.5), 0.6);
      if (woman)
        piece(
          g,
          PLUM,
          S([
            [hx - 26, 196],
            [hx + 26, 196],
            [hx + 40 + flare * 0.7, 228],
            [hx + 52 + flare + s * 5, 258 - flare],
            [hx + s * 3, 268 - flare / 3],
            [hx - 52 - flare + s * 5, 258 - flare],
            [hx - 40 - flare * 0.7, 228]
          ])
        );
      const body = S(
        woman
          ? [
              [cx - 27, 138],
              [cx + 27, 138],
              [cx + 35, 166],
              [hx + 33, 212],
              [hx, 218],
              [hx - 33, 212],
              [cx - 35, 166]
            ]
          : [
              [cx - 29, 138],
              [cx + 29, 138],
              [cx + 41, 172],
              [hx + 42, 236],
              [hx, 242],
              [hx - 42, 236],
              [cx - 41, 172]
            ]
      );
      piece(g, shirt, body);
      within(g, body, () =>
        flowers(
          g,
          woman
            ? [
                [cx - 21, 164],
                [cx + 3, 178],
                [hx - 17, 199],
                [hx + 22, 203]
              ]
            : [
                [cx - 24, 168],
                [hx - 5, 194],
                [hx - 27, 217],
                [hx + 22, 222]
              ],
          '#FCF8F1'
        )
      );
      if (!woman) {
        // an open collar, and his sunglasses hung in it
        piece(
          g,
          sk2,
          P([
            [cx - 21, 134],
            [cx + 9, 134],
            [cx - 6, 160]
          ]),
          0.3
        );
        shades(g, '#6FA9B8', cx - 6, 163, 0.72, 0.12);
      }
      head(g, cx + 5 + (dance ? -late * 5 : s * 4), 94 + Math.abs(s) * 2, dance ? -late * 0.13 : s * 0.09, {
        skin: [sk, sk2],
        ear: true,
        eyes: sip || dizzy ? 'shut' : f === 2 || twirl || dance ? 'glad' : 'open',
        mouth: sip || dizzy || toss || blind ? 'oh' : f === 2 || twirl || dance ? 'laugh' : 'smile',
        back: (_, r) => {
          if (woman) piece(g, hair, U(E(-30, -r + 4, 21, 19), E(-7, -3, r + 1, r - 1)));
          else piece(g, hair, E(-7, -2, r, r - 3));
        },
        top: (_, r) => {
          hairTop(g, hair, r);
          if (woman) {
            piece(g, '#E6B748', E(-28, 22, 4.5, 4.5), 0.4);
            if (dizzy) shades(g, '#E88A76', 8, 9, 1.1, 0.3);
            else shades(g, '#E88A76', 11, -r + 11, 1, 0.12);
          } else if (f < 4 || dance) strawHat(g);
        }
      });
      // the near arm, with the drink (put down while the other thing goes on)
      const free = f > 3,
        h = dance ? (woman ? [cx + 82 - late * 14, 70 - late * 20] : [cx + 72, 150 - late * 44]) : sip ? [cx + 50, 172] : twirl || toss ? [cx + 66, 80] : free ? [cx + 82, 176] : [cx + 72, 186 - s * 4],
        elbow = dance ? (woman ? [cx + 70 - late * 6, 134] : [cx + 60, 178 - late * 10]) : sip ? [cx + 50, 204] : twirl || toss ? [cx + 56, 140] : free ? [cx + 50, 184] : [cx + 44, 206];
      if (!free) put(g, h[0] + 3, h[1] - 2, 1.15, 0, () => drink(g, 0, 0));
      piece(g, sk, U(C(cx + 25, 162, ...elbow, 9), C(...elbow, ...h, 9, 8)), 0.8);
      hand(g, sk, h, 10);
      piece(g, shirt, C(cx + 22, 158, ...(dance ? [cx + 38, 157 + (woman ? -4 : 8)] : [cx + 33, 177]), 13.5, 13), 0.6);
      g.restore();
    }
  };
}
/** his hat by itself, for when it leaves his head */
const HAT = { w: 112, h: 48, size: (48 * 1.65) / 330, frames: 1, draw: g => put(g, 53, 65, 1, 0, () => strawHat(g)) };
export const DANCERS = {
  salsa: dancer({ skin: ['#AE7653', '#94603F'], shirt: '#8CCFC2', shirt2: '#74B9AC', hair: '#4B3D3D', woman: true }),
  rumba: dancer({ skin: SKIN.sun, shirt: '#E88A76', shirt2: '#D17463', hair: '#7A4B32', woman: false })
};
/** the bar and the two who dance before it. A tap on the guitarist: the girls join in (`joinIn`). One music: `guitar` (the guitarist beside it, folk.js) plays, and they dance to
 *  her. A tap on her: she twirls faster and faster and stands dizzy, stars round her head. A tap on him: he throws his
 *  hat up, it comes down over his eyes and he gropes about till it is back. A tap on the bar or the glass: she walks up, takes the glass, drinks it
 *  up in two gulps and puts it back */
export function beachClub(S, guitar) {
  const music = () => guitar.state().playing;
  // Joining the party. A tap on the guitarist: the girl walks onto the plank floor and flosses, her sister comes running and flosses
  // beside her, the two of the bar put their drinks down and really dance, her unicorn hops along on the beat. It is no toy that
  // holds her: whatever takes her away (a tap on the sand, the stick, a drink) ends it, and every tap means what it always does.
  // The guitarist again: faster, faster still, then one big cheer and back to the first speed.
  // The song is a recording, Sand Stomp (music/CREDITS.md), and everybody dances where that is at this moment (`party.beat`): their arms
  // are all the way out on every kick of the drum, and whoever hops lands on one.
  // Nobody dances at the first note: they listen, they begin to bob along, more and more, and after two bars (`FEEL`) off they go, on a first
  // beat. Her sister, who comes later, has to feel it too: she begins on a first beat of her own.
  // (To sit and listen: the towel beside her, set-strand.js)
  const SONG = 'sandstomp',
    BEATS = 48,
    BEAT = 0.595,
    FEEL = 8,
    PACE = [1, 1.12, 1.25],
    HERS = [-0.52, -4.3],
    SISTER = [0.42, -4.3],
    UNI = [2.35, -4.35];
  // (measured in the file itself: the first kick of each bar. It goes round just before a kick, where it is as good as silent)
  const BARS = [0.119, 2.487, 4.86, 7.237, 9.618, 11.999, 14.378, 16.764, 19.144, 21.525, 23.91, 26.291, 28.672],
    ROUND = [BARS[0], BARS.at(-1)].map(s => s - 0.007);
  const partyOwner = { party: true };
  let party = null,
    parties = 0;
  /** the beat of the song at second `s` of it: BARS are where its bars of four begin, as measured; the last is where it goes round */
  const beatAt = s => {
    let i = 0;
    while (i < BARS.length - 2 && s >= BARS[i + 1]) i++;
    return (Math.max(0, i * 4 + (4 * (s - BARS[i])) / (BARS[i + 1] - BARS[i]))) % BEATS;
  };
  /** which of the eight drawings of one swing to and fro: quickly across, and longer with the arms out, on the beat. The two of the bar
   *  take two beats for it; the girls floss twice as fast, out to one side on the kick and to the other halfway to the next */
  const drawingAt = (beat, beats = 2) => {
    const k = (beat / beats + 0.25) % 1;
    return Math.floor((k + (0.5 * Math.sin(4 * Math.PI * k)) / (4 * Math.PI)) * 8 + 1e-6) % 8;
  };
  /** the beat somebody who hops off now with speed `v` comes down on */
  const landsOn = v => Math.floor(party.beat + ((v / 7) * PACE[party.pace]) / BEAT) % BEATS;
  const joinIn = () => {
    const { girl, sfx } = S;
    if (S.playing()) return;
    if (party) {
      party.pace = (party.pace + 1) % PACE.length;
      guitar.f.hopV = 2;
      if (!party.pace) {
        sfx.chime();
        for (const x of [-1.6, 0, 1.6]) {
          const [wx, wz] = S.at([x, -4.4]);
          S.confetti(wx, (girl.y || 0) + 1.7, wz, ['#f8c64e', '#e76d57', '#4ba79c', '#fff0cc'], 14, undefined, 2.4);
        }
      }
      party.song.hurry(PACE[party.pace]);
      return;
    }
    if (music()) return;
    guitar.f.hopV = 2;
    // (it is fetched while she walks)
    prepareSolo(SONG);
    S.walkThen(
      ...S.at(HERS),
      () => {
        if (S.playing() || party) return;
        if (S.riding()) {
          // (off her unicorn: starting a toy sets her down beside it)
          S.play({ step() {} });
          S.stopPlay();
        }
        // (dancing takes two free hands: an ice is eaten up, anything else put down)
        S.hands.take(partyOwner, () => {});
        S.hands.free(partyOwner);
        girl.poseName = null;
        parties++;
        party = { beat: 0, pace: 0, at: [girl.x, girl.z], uni: false, heard: 0, feel: new Map(), land: 0, uniLand: 0, song: playSolo(SONG, 'strand', ROUND) };
        party.sister = come(S, partyOwner, S.at([4.6, -3.4]), { far: 7 });
        guitar.gig(party.song);
      },
      0.35
    );
  };
  const partyOver = () => {
    const { girl, uni } = S,
      z = party.sister;
    for (const [f, w] of party.feel) if (f.poseName !== 'floss') settle(f, w);
    if (girl.poseName === 'floss') girl.flossT = Math.min(girl.flossT, 0.01);
    girl.toMusic = girl.flossBy = false;
    if (z) {
      z.toMusic = z.flossBy = false;
      if (mine(S, partyOwner)) {
        z.flossT = 0;
        home(S, partyOwner, 1);
      }
    }
    if (party.uni && uni) {
      uni.busy = false;
      uni.lean = 0;
      uni.walking = false;
    }
    // (a song that never sounded has nothing to stop, and his bow stops the others)
    party = null;
    guitar.gig('bow');
  };
  /** flossing on the beat: one swing to and fro is two beats (kids.js draws it, paper.js shows it) */
  const flossOn = f => {
    f.toMusic = f.flossBy = true;
    f.flossT = 0.4;
    if (f.poseName !== 'floss') return;
    const i = drawingAt(party.beat, 1);
    f.flossClock = (i / FLOSS) * S.flossTime + 1e-4;
    // (at once: the drawings change twelve times a second by themselves, and that is too late for a drum)
    f.setFrame(i, f.view);
  };
  /** out of the bobbing, as she stood before */
  const settle = (f, w) => {
    f.lean = 0;
    f.pose.scale.y = 1;
    if (!f.walking) f.view = w.view;
  };
  /** she feels the beat first: still for a moment, then her knees give on every beat and she sways from side to side, more and more */
  const joins = f => {
    let w = party.feel.get(f);
    if (!w) {
      w = { view: f.view, from: party.heard, go: Math.max(FEEL, Math.ceil((party.heard + 3) / 4) * 4), off: false };
      party.feel.set(f, w);
    }
    if (!w.off) {
      // (a tap on her: she cannot wait)
      if (party.heard < w.go && f.poseName !== 'floss') {
        const k = Math.max(0, Math.min(1, (party.heard - w.from - 1) / 3, (w.go - party.heard) * 2)),
          down = 0.5 + 0.5 * Math.cos(party.beat * Math.PI * 2);
        f.view = 'front';
        f.pose.scale.y = 1 - 0.08 * k * down * down;
        f.lean = 0.08 * k * Math.cos(party.beat * Math.PI);
        return;
      }
      w.off = true;
      settle(f, w);
    }
    flossOn(f);
  };
  /** the two of the bar: they sway on, drink in hand, now on the beat, and then really dance */
  const pairAt = i => (party.heard < FEEL ? [0, 1, 2, 1][(Math.floor(party.beat) + i * 2) % 4] : DANCE + drawingAt(party.beat));
  const partyStep = dt => {
    const { girl, uni } = S;
    // (she is off, or something else has her now)
    if (
      S.playing() ||
      girl.walking ||
      S.riding() ||
      girl.swimming ||
      (girl.poseName && girl.poseName !== 'floss') ||
      Math.hypot(girl.x - party.at[0], girl.z - party.at[1]) > 0.12
    )
      return partyOver();
    const at = party.song.at();
    // (no sound on this device, or the song could not be fetched: they dance all the same. Not there yet: they wait)
    const was = party.beat;
    party.own = at === null && party.song.done;
    if (at !== null) party.beat = beatAt(at);
    else if (party.own) party.beat = (party.beat + (dt * PACE[party.pace]) / BEAT) % BEATS;
    party.heard += (party.beat - was + BEATS) % BEATS;
    guitar.f.setFrame(strumAt());
    joins(girl);
    const z = party.sister;
    if (z && mine(S, partyOwner)) {
      if (party.feel.has(z) || run(z, ...S.at(SISTER), dt, 3)) joins(z);
    }
    // her unicorn, if it is with her: out from between the dancers to the edge of the floor, and there it hops on the beat
    if (uni && !uni.away && !uni.swimming && uni.g.visible && (party.uni || !uni.busy)) {
      party.uni = uni.busy = true;
      const [ux, uz] = S.at(UNI),
        dx = ux - uni.x,
        dz = uz - uni.z,
        d = Math.hypot(dx, dz);
      if (d > 0.1) {
        const st = Math.min(d, 2.6 * dt);
        if (!S.move(uni, (dx / d) * st, (dz / d) * st)) {
          uni.x += (dx / d) * st;
          uni.z += (dz / d) * st;
        }
        uni.walking = true;
        uni.face = Math.sign(dx) || uni.face;
      } else {
        uni.walking = false;
        uni.lean = Math.cos(party.beat * Math.PI) * 0.1 * Math.min(1, party.heard / FEEL);
        const n = landsOn(2.1);
        if (n !== party.uniLand) {
          party.uniLand = n;
          if (n % 2 === 0 && party.heard > FEEL - 1) uni.hopV = 2.1;
          if (n % 8 === 0) uni.face = -uni.face;
        }
      }
    }
    const n = landsOn(1.7);
    for (const [i, f] of pair.entries())
      if (acts[i] === null) {
        f.setFrame(pairAt(i));
        if (n !== party.land && party.heard > FEEL - 1 && n % 4 === i * 2) f.hopV = 1.7;
      }
    party.land = n;
  };
  guitar.f.onTap = joinIn;
  /** her hand: down on the beat, up between two */
  const strumAt = () => Math.floor(party.beat * 2) % 2,
    act = guitar.f.act;
  guitar.f.act = tick => (party ? guitar.f.setFrame(strumAt()) : act(tick));
  function place(name, spec, x, z) {
    const f = S.figure(name, spec);
    [f.x, f.z] = S.at([x, z]);
    f.face = x > 0 ? -1 : 1;
    f.thing = true;
    return f;
  }
  const bar = place('strandbar', canopy, 0, -6.8);
  const { girl, sfx } = S,
    glass = place('strandglas', GLASS_CARD, 0.1, -6.68),
    // its place between the other glasses, on the counter as that is drawn: the sand the bar stands on lies lower than 0, and the bar
    // turns a little after the camera, so never a height or a place typed by hand
    rest = () => {
      bar.g.updateMatrixWorld(true);
      return bar.point([290, 180], 0.06).toArray();
    };
  const put = ([x, y, z]) => {
    glass.x = x;
    glass.z = z;
    glass.floatY = glass.y = y;
  };
  put(rest());
  // (the way round the others on the counter are drawn)
  glass.face = 1;
  glass.with = bar;
  let held = rest(); // (where her hands had it last: from there it goes back)
  const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
  let sip = -1,
    drinks = 0;
  const drinking = {
    cinema: false,
    look: S.at([0, -5.6]),
    step(dt) {
      const was = sip,
        hit = t => was < t && sip >= t;
      sip += dt;
      girl.walking = false;
      girl.view = 'side';
      girl.face = 1;
      girl.poseName = sip < 2.3 ? 'hold' : null;
      const h = S.hand(),
        hand = sip < 2.3 ? (held = [h.x + 0.05, h.y - 0.22, h.z + 0.05]) : held,
        there = rest(),
        // (over to her, and back onto the counter)
        k = sip < 1.5 ? ease((sip - 0.15) / 0.55) : 1 - ease((sip - 2.3) / 0.5),
        // (up to her mouth, twice)
        up = sip > 0.95 && sip < 2.15 ? Math.max(0, Math.sin(((sip - 0.95) / 0.6) * Math.PI)) : 0;
      put(there.map((v, i) => v + (hand[i] - v) * k));
      // (a little arc on the way over, and up to her mouth)
      glass.floatY = glass.y += Math.sin(k * Math.PI) * 0.25 + up * 0.14;
      if (hit(0.15)) sfx.hop();
      if (hit(1.2)) sfx.gulp();
      if (hit(1.75)) sfx.gulp();
      if (hit(2.3)) {
        sfx.chime();
        S.confetti(girl.x, 1.1, girl.z, ['#ffe36e', '#fff7c4', '#f19339'], 14, undefined, 1.8);
        girl.hopV = 2.2;
      }
      if (sip > 2.9) {
        sip = -1;
        put(there);
        girl.poseName = null;
        S.stopPlay();
      }
    }
  };
  const order = () => {
    if (S.playing()) return;
    const [wx, wz] = S.at([-0.3, -6.05]);
    S.walkThen(
      wx,
      wz,
      () => {
        if (S.playing()) return;
        drinks++;
        sip = 0;
        S.play(drinking);
      },
      0.25
    );
  };
  bar.onTap = glass.onTap = order;
  for (let i = -2; i <= 2; i++) S.solid({ x: i, z: -6.8, r: 0.55, of: ['strandbar'] });
  const pair = [place('salsa', DANCERS.salsa, -1.24, -5.27), place('rumba', DANCERS.rumba, 1.24, -5.27)];
  const hat = S.figure('rumba-hoed', HAT);
  hat.thing = true;
  hat.g.visible = false;
  const acts = [null, null]; // (per dancer: seconds into their own thing, or null)
  pair.forEach((f, i) => {
    S.solid({ x: i ? 1.24 : -1.24, z: -5.27, r: 0.31, of: [f.name] });
    let frame = 0;
    f.act = tick => {
      const t = acts[i];
      if (t === null && party) frame = pairAt(i);
      else if (t === null) frame = (Math.floor(tick / (music() ? 3 : 6)) + i) % 4;
      else if (i === 0) frame = t < 1.9 ? 4 : t < 3.6 ? 5 : 2;
      else frame = t < 1.35 ? 4 : t < 3.3 ? 5 : 2;
      f.setFrame(frame);
    };
    const facing = f.face;
    f.onTap = () => {
      if (acts[i] !== null) return;
      acts[i] = 0;
      f.hopV = 2.4;
      if (i === 0) sfx.whirr();
      else sfx.boing();
    };
    f.turn = k => (f.face = facing * k);
  });
  // (where his hat sits, lies over his eyes, and how high it flies: places on his card)
  const ON = [113, 78],
    OVER = [115, 108];
  const step = ({ dt }) => {
    const [her, him] = pair;
    if (sip < 0) put(rest());
    if (party) partyStep(dt);
    if (acts[0] !== null) {
      const was = acts[0],
        hit = m => was < m && acts[0] >= m;
      const t = (acts[0] += dt);
      // the twirl: the card turns round and round, faster and faster
      her.turn(t < 1.9 ? Math.cos(t * t * 5) : 1);
      her.lean = t > 1.9 && t < 3.6 ? Math.sin((t - 1.9) * 6) * 0.22 * (1 - (t - 1.9) / 2) : 0;
      if (t > 1.9 && t < 3.6 && Math.floor(t / 0.16) !== Math.floor(was / 0.16)) {
        const p = her.point([113, 46]);
        S.confetti(p.x + Math.cos(t * 7) * 0.32, p.y + Math.sin(t * 7) * 0.08, her.z + 0.06, ['#ffe36e', '#fff7c4'], 1, S.starGeo, 0.25);
      }
      if (hit(1.9)) sfx.boing();
      if (hit(3.6)) sfx.giggle();
      if (t > 4.3) {
        acts[0] = null;
        her.turn(1);
        her.lean = 0;
      }
    }
    if (acts[1] !== null) {
      const was = acts[1],
        hit = m => was < m && acts[1] >= m;
      const t = (acts[1] += dt);
      const a = him.point(ON),
        b = him.point(OVER),
        k = Math.min(1, t / 1.35),
        back = Math.max(0, Math.min(1, (t - 3.0) / 0.3));
      // (up, spinning, and down over his eyes; at the end he pushes it back up)
      hat.g.visible = t < 3.3;
      hat.x = a.x + (b.x - a.x) * k * (1 - back);
      hat.z = him.z + 0.04;
      hat.floatY = hat.y = a.y + (b.y - a.y) * k * (1 - back) + Math.sin(k * Math.PI) * 1.1 - 0.06;
      hat.face = him.face;
      hat.lean = t < 1.35 ? k * Math.PI * 4 : Math.sin(t * 7) * 0.08 * (1 - back);
      him.lean = t > 1.35 && t < 3.0 ? Math.sin((t - 1.35) * 5) * 0.16 : 0;
      if (hit(1.35)) sfx.pop();
      if (hit(3.3)) {
        sfx.hoho();
        him.hopV = 2;
      }
      if (t > 3.9) {
        acts[1] = null;
        hat.g.visible = false;
        him.lean = 0;
      }
    }
  };
  return {
    step,
    state: () => ({ party: party && { beat: party.beat, heard: party.heard, pace: party.pace, at: party.song.at(), own: !!party.own, frames: [S.girl, party.sister, ...pair, guitar.f].map(f => f?.frame), sister: party.sister?.poseName }, parties, music: music(), drinks, sip, acts: [...acts] })
  };
}
