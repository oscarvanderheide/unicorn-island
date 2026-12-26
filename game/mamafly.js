// The high point's film on the candy island's square (docs/islands/regenboog-party-plan.md, beats 8 to 13). foldcake.js has the
// bear, the hats and the red button; from the moment the cake has shot up under their feet it is told here:
//   the guests  a look at everybody round the cake, then the three of them close by, hats on. Then the party train down
//               (partytrain.js), all three aboard
//   the present the bear gives the baby a parcel, star-shaped and glowing. She scratches it open: the lost star. It goes on its
//               ribbon round her neck (gear.star 'worn')
//   mama        faint in the stars over the houses, the spot at her horn's tip empty, and she opens her wings of starlight. The
//               baby thinks of the star in its place. She wants to bring it: she flaps as hard as she can, once, twice, comes a
//               hoof's height off the ground, lands on her own four feet and looks up
//   the idea    (film 2) she thinks of a helicopter; the girls think ... and think ... aha: the witch on her broom, she flies!
// S.gear.babyFell: the present is opened, the first film seen (its name is from an older story; saves have it). S.gear.sawMama: both
// films seen; only then does the parrot take the oar (parrotoar.js). A game closed between the two: the baby stands on the
// square and waits, and coming near her begins the second.
import { bubbleOver, bubbleOverTwo, THOUGHTS } from './bubble.js';
import { STORY } from './story.js';
import { come as sisterCome, run as sisterRun, home as sisterHome, mine as sisterMine } from './sister.js';
import { mamaSky } from './mamasky.js';
import { MAMA_KEY } from './loststar.js';
import { E, U, P, C, piece, ink, line } from './cut.js';
import { partyNight } from './party.js';
import { partyTrain } from './partytrain.js';

/** the witch on her broom, for a thought bubble */
export const WITCH_FLYING = {
  w: 300,
  h: 340,
  frames: 1,
  size: 0.5,
  draw(g) {
    g.save();
    g.translate(20, -10);
    STORY.heks.draw(g, 3);
    g.restore();
    g.save();
    g.translate(-12, 222);
    STORY.bezem.draw(g, 0);
    g.restore();
  }
};
/** what the baby thinks of on the lawn (Oscar, 2026-12-02: "she should have a thinking balloon about a helicopter"): a candy
 *  pink helicopter, its rotor whirring, a round window, skids. All of it inside the bubble's cloud: the rotor's tips stay in
 *  the middle four fifths, where the cloud's top lobes are */
export const HELI = {
  w: 220,
  h: 170,
  frames: 1,
  size: 0.5,
  draw(g) {
    // the whirr: pale arcs over the blade
    for (const [y, a] of [
      [12, 0.55],
      [30, 0.4]
    ])
      line(g, `rgba(255,255,255,${a})`, 3, [
        [40, y + 6],
        [76, y],
        [112, y - 2],
        [148, y],
        [184, y + 6]
      ]);
    // the tail boom and its fin, behind the body
    piece(g, '#e98fb0', C(130, 86, 196, 76, 10, 6), 0.4);
    piece(
      g,
      '#f4a6c4',
      P([
        [186, 80],
        [196, 48],
        [210, 50],
        [204, 84]
      ]),
      0.4
    );
    // its little tail rotor
    line(g, '#7d8a9a', 4, [
      [204, 40],
      [204, 64]
    ]);
    piece(g, '#7d8a9a', E(204, 52, 5, 5), 0.3);
    // the skids
    for (const [x0, x1] of [
      [78, 72],
      [118, 124]
    ])
      line(g, '#8d97a6', 5, [
        [x0, 120],
        [x1, 146]
      ]);
    piece(g, '#8d97a6', C(48, 148, 152, 148, 4), 0.3);
    line(g, '#8d97a6', 7, [
      [52, 148],
      [42, 140]
    ]);
    // the body: a fat round pod
    piece(g, '#f4a6c4', E(98, 88, 62, 44), 0.5);
    ink(g, '#e98fb0', U(E(98, 112, 56, 18)));
    // the round window at its front, a shine on it
    piece(g, '#cfeaf0', E(72, 80, 30, 26), 0.4);
    ink(g, 'rgba(255,255,255,.75)', E(62, 70, 8, 10));
    // a yellow star on its side
    {
      const st = Array.from({ length: 10 }, (_, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          k = i % 2 ? 6 : 13;
        return [126 + Math.cos(a) * k, 88 + Math.sin(a) * k];
      });
      piece(g, '#fff3c4', P(st), 0.3);
    }
    // the mast and the blade, across the top
    line(g, '#7d8a9a', 6, [
      [104, 46],
      [104, 26]
    ]);
    piece(g, '#7d8a9a', C(32, 22, 176, 22, 5), 0.4);
    piece(g, '#5f6b7a', E(104, 23, 10, 7), 0.3);
  }
};

const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k)),
  mix = (a, b, k) => a + (b - a) * k,
  GOLD = ['#fff6d0', '#ffe9a8', '#f2c65c'],
  WRAPS = ['#f7dc78', '#7fc4b6', '#f08fa8', '#fff6d2'];
// on the cake: from everybody jumping out till the train
const F = {
  guests: 1.4, // down to them, round the cake
  near: 6.4, // close to the three of them
  glad: 7.8,
  end: 10.6
};
// on the square, once they are out of the train
const G = {
  gives: 2.6, // the bear holds out the parcel, and it is hers
  there: 3.7,
  sniff: 4.4,
  scratch: 5.4, // she scratches at the paper, twice
  opens: 7.6, // it falls open: the star
  neck: 9.4, // up it goes, and round her neck
  worn: 10.6,
  up: 13.0, // they look up
  mama: 14.2, // her mama, faint in the stars
  call: 16.0,
  open: 16.8,
  cloud: 18.6, // the baby thinks: the star in its place
  try1: 22.6, // she flaps
  land1: 24.0,
  try2: 25.2, // and again, as hard as she can
  land2: 27.6,
  look: 28.4, // she looks up, her head low
  end: 31.6
};
// the second film's beats, before the cake
const C2 = {
  sniff: 0.3, // she looks at her girl, sad
  up: 1.6, // she looks up at the sky
  heli: 2.3, // and thinks of a helicopter: that flies!
  sigh: 7.9, // but she has none
  think: 8.6, // the girls think ... and think
  aha: 13.2, // aha!
  witch: 14.2, // one bubble over both: the witch on her broom
  end: 21.0
};

/** onIsland(x, z): she stands on the candy island (the world's measure); hill: foldcake.js; table: partytable.js */
export function mamaFlies(S, onIsland, hill, table) {
  const { girl, sfx } = S,
    me = {},
    [cx, , cz] = hill.top;
  const thinkA = bubbleOver(S, 'gedachte-heksvliegt', WITCH_FLYING, 0, 1.25),
    both = bubbleOverTwo(S, 'gedachte-heksvliegt-samen', WITCH_FLYING, 0, 1.25),
    // (the girls think hard: each a hand under her chin, "..." in her cloud, bubble.js)
    swirlA = bubbleOver(S, 'gedachte-puntjes', THOUGHTS.dots, 0, 0.9, true),
    swirlB = bubbleOver(S, 'gedachte-puntjes-zus', THOUGHTS.dots, 0, 0.9, true),
    heliB = bubbleOver(S, 'gedachte-helikopter', HELI, 0, 1.15),
    keyB = bubbleOver(S, 'gedachte-mama-taart', MAMA_KEY, 0, 1.35),
    sky = mamaSky(S),
    { star, parcel } = hill,
    party = partyNight(S, hill, table),
    train = partyTrain(S, hill, party);
  // the bubble's puffs end at her head, which is at the front of her drawing (side-on), not over her middle
  const headOf = {
    get x() {
      const u = S.uni;
      return u.x + (u.face || 1) * u.W * 0.3;
    },
    get z() {
      return S.uni.z;
    },
    get y() {
      return S.uni.y || 0;
    },
    get floatY() {
      return S.uni.floatY ?? S.uni.y ?? 0;
    },
    get lift() {
      return S.uni.lift || 0;
    }
  };
  const film = {
    cinema: true,
    look: [cx, cz],
    rate: 0.9,
    shot: {
      span: 22,
      tall: 15,
      rise: 0.1,
      riseTall: 0.16,
      ly: 2.55,
      fy: 0,
      fx: 1,
      fz: 1,
      lag: 1,
      min: 3,
      yaw: 0,
      dof: 0.12,
      range: 8
    },
    step() {}
  };
  // the second film: before the cake, from where the island's own cameras look (north), so nothing cuts
  const film2 = {
    cinema: true,
    look: [0, 0],
    rate: 0.9,
    shot: {
      span: 8.2,
      tall: 9,
      rise: 0.45,
      riseTall: 0.45,
      ly: 0.95,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      min: 3,
      yaw: 0,
      dof: 0.2,
      range: 8
    },
    step() {}
  };
  let tf = -1, // on the cake
    t = -1, // on the square
    t2 = -1,
    parked = false,
    coming = false,
    comingT = 0,
    callT = 0;
  const lawnSpots = () => ({
      // (well clear of the cake: the plain ground of the square is behind them)
      uni: [cx + 0.7, cz + 5.1],
      girl: [cx - 0.75, cz + 5.2],
      zus: [cx - 1.8, cz + 5.2]
    }),
    BEAR = [cx + 3.1, cz + 4.6];
  // her sister, while this film has her (sister.js)
  const sis = () => (sisterMine(S, me) ? S.zus() : null);

  /* ---- on the cake: who is there, and the three of them ---- */
  const begin = () => {
    tf = 0;
    const z = S.zus();
    if (z?.out) sisterCome(S, me, [z.x, z.z]);
    Object.assign(film.shot, { span: 22, tall: 15, ly: 2.55, rise: 0.1, riseTall: 0.16, dof: 0.12 });
    film.look = [cx, cz];
    film.rate = 0.8;
    S.play(film);
    return true;
  };
  const stepFest = dt => {
    const was = tf;
    tf += dt;
    const at = x => was < x && tf >= x,
      u = S.uni,
      z = sis();
    if (u) u.busy = true;
    if (at(F.guests)) {
      film.look = [cx - 0.4, cz + 2];
      Object.assign(film.shot, { span: 17, tall: 11.5, ly: 1.5, rise: 0.12, riseTall: 0.18 });
    }
    if (at(F.near)) {
      film.look = [cx, cz];
      Object.assign(film.shot, { span: 8, tall: 6, ly: hill.TOP + 0.65 });
    }
    for (const [i, f] of [girl, u, z].entries())
      if (f && (at(F.glad + i * 0.35) || at(F.glad + 1.5 + i * 0.2))) f.hopV = f === u ? 2.7 : 2.3;
    if (at(F.glad)) sfx.cheer();
    if (at(F.glad + 0.5)) sfx.neigh();
    if (tf < F.end) return;
    tf = -1;
    train.ride(present);
  };

  /* ---- on the square: the present, and her mama ---- */
  let from = null;
  const present = () => {
    const u = S.uni,
      z = S.zus();
    // (sent away meanwhile, or no baby here: nothing is lost, the bear has it still)
    if (!u || u.away) return;
    if (z?.out) sisterCome(S, me, [z.x, z.z]);
    t = 0;
    from = [hill.bear.x, hill.bear.z];
    hill.hands(true);
    hill.doors(false);
    S.shared.hush = true;
    film.look = [cx + 0.8, cz + 5.0];
    film.rate = 1;
    Object.assign(film.shot, { span: 7.8, tall: 7, ly: 0.85, rise: 0.5, riseTall: 0.5, dof: 0.2 });
    S.play(film);
  };
  const gift = (x, y, z, spin = 0, size = 1) => {
    parcel.g.visible = size > 0.01;
    parcel.x = x;
    parcel.z = z;
    parcel.floatY = parcel.y = y;
    parcel.lean = spin;
    star.put({ x, y: y + 0.24, z: z - 0.05, spin, size: 0.55, glow: 0.85 + 0.15 * Math.sin(t * 4) });
  };
  const stepPresent = dt => {
    const was = t;
    t += dt;
    const at = x => was < x && t >= x,
      in_ = (a, b) => t >= a && t < b,
      tick = q => Math.floor(t * q) !== Math.floor(was * q),
      u = S.uni,
      z = sis(),
      bear = hill.bear,
      s = lawnSpots(),
      spot = [s.uni[0] + 1.05, s.uni[1] + 0.12];
    if (!u) return;
    u.busy = true;
    // they gather before the cake, and the bear comes with something behind his back
    if (t < G.gives) {
      for (const [f, to, v] of [
        [girl, s.girl, 1.8],
        [z, s.zus, 1.8],
        [u, s.uni, 1.6]
      ]) {
        if (!f) continue;
        const there = sisterRun(f, to[0], to[1], dt, v);
        if (f === u) f.strolling = !there;
        if (there) {
          f.view = 'side';
          f.face = 1;
        }
      }
      const k = ease(t / 2.0);
      bear.x = mix(from[0], BEAR[0], k);
      bear.z = mix(from[1], BEAR[1], k);
      bear.lean = k < 1 ? Math.sin(t * 9) * 0.07 : 0;
      gift(bear.x + 0.9, 0.7, bear.z - 0.2, 0.12);
    }
    if (at(G.gives)) {
      for (const f of [girl, z, u]) if (f) ((f.walking = f.strolling = false), (f.view = 'side'), (f.face = 1));
      hill.pose('gives');
      sfx.whoosh();
    }
    if (in_(G.gives, G.there)) {
      // (from behind his back onto his paw, held out a moment, and down in front of her)
      const k = (t - G.gives) / (G.there - G.gives),
        e = ease(k / 0.3),
        f = ease((k - 0.5) / 0.5),
        paw = [BEAR[0] - 1.2, 1.12, BEAR[1] - 0.12 + 0.2 * e];
      gift(
        mix(mix(BEAR[0] + 0.9, paw[0], e), spot[0], f),
        mix(mix(0.7, paw[1], e), 0.02, f) + Math.sin(f * Math.PI) * 0.5,
        mix(paw[2], spot[1], f),
        0.12 - e * 0.12
      );
    }
    if (at(G.there)) {
      sfx.thud(0.3);
      sfx.chime();
      u.hopV = 2;
      hill.pose('glad');
    }
    if (in_(G.there, G.opens)) {
      const busy = in_(G.scratch, G.scratch + 0.7) || in_(G.scratch + 1.1, G.opens);
      gift(spot[0], 0.02, spot[1], busy ? Math.sin(t * 30) * 0.1 : 0);
      // she sniffs at it, looks at her girl, and scratches at the paper
      u.lean += ((in_(G.sniff, G.sniff + 0.8) || busy ? -0.2 : 0) - u.lean) * Math.min(1, dt * 7);
      if (busy && tick(5)) {
        sfx.rustle();
        S.confetti(spot[0], 0.4, spot[1] + 0.1, WRAPS, 3, undefined, 1.2);
      }
      if (at(G.sniff)) sfx.peep();
    }
    if (at(G.opens)) {
      parcel.g.visible = false;
      sfx.pop?.();
      sfx.chime();
      S.confetti(spot[0], 0.5, spot[1] + 0.1, WRAPS, 34, undefined, 2.8);
      S.confetti(spot[0], 0.7, spot[1] + 0.1, GOLD, 18, S.starGeo, 2.2);
      u.lean = 0;
      u.hopV = 2.6;
      girl.hopV = 2.2;
      if (z) z.hopV = 2;
    }
    if (in_(G.opens, G.worn)) {
      // it comes up out of the paper, hangs there, and goes round her neck
      const up = ease((t - G.opens) / 1.1),
        k = ease((t - G.neck) / (G.worn - G.neck)),
        nx = u.x + u.W * 0.12,
        ny = (u.y || 0) + u.H * 0.36,
        y = mix(0.1, 1.05, up) + Math.sin(t * 2.4) * 0.04;
      star.put({
        x: mix(spot[0], nx, k),
        y: mix(y, ny, k) + Math.sin(k * Math.PI) * 0.35,
        z: mix(spot[1], u.z + 0.08, k),
        spin: k * Math.PI * 2 + Math.sin(t * 2) * 0.08,
        size: mix(1.15, 0.38, k),
        glow: 1
      });
    }
    if (at(G.worn)) {
      star.put(null);
      hill.hands(false);
      // (from here on it is hers, whatever happens)
      S.gear.babyFell = true;
      S.starTo('worn');
      S.save();
      party.neck(true);
      sfx.chime();
      sfx.cheer();
      party.wave();
      u.hopV = 2.4;
      S.confetti(u.x, (u.y || 0) + u.H * 0.5, u.z + 0.1, GOLD, 16, S.starGeo, 1.8);
    }
    if (at(G.worn + 0.8)) for (const f of [girl, z]) if (f) f.hopV = 2.1;
    if (at(G.worn + 1.3)) sfx.neigh();
    // the lamps lower; over the houses, far away: her mama
    if (at(G.up)) {
      party.hush(true);
      film.look = [cx - 1.5, cz + 4.5];
      film.rate = 0.7;
      Object.assign(film.shot, { span: 24, tall: 15, ly: 3.2, rise: 0.03, riseTall: 0.05, dof: 0 });
      sky.place([cx - 4.6, 7.4, cz - 13], 1.25, [cx - 1, cz + 16]);
    }
    const beat = 0.5 + 0.5 * Math.sin((t - G.mama) * 3.6);
    if (t >= G.up && t < G.end) {
      const show = 0.8 * ease((t - G.mama) / 2) * (1 - ease((t - G.end + 1.8) / 1.6));
      S.gloom(0.35 * ease((t - G.up) / 1.2) * (1 - ease((t - G.end + 1.4) / 1.4)));
      sky.set(show, ease((t - G.open) / 2.6), beat);
    }
    if (in_(G.up + 0.6, G.cloud - 0.3)) for (const f of [girl, z, u]) if (f) f.view = 'back';
    if (at(G.mama)) [0, 4, 7].forEach((n, i) => setTimeout(() => sfx.note(523 * 2 ** (n / 12)), i * 220));
    if (at(G.call)) sfx.neigh();
    if (at(G.call + 0.7) || at(G.open + 1.6)) u.hopV = 2.4;
    if (at(G.open)) sfx.whoosh();
    // her baby turns: she wants to bring it to her
    if (at(G.cloud - 0.3)) {
      for (const f of [girl, z, u]) if (f) ((f.view = 'side'), (f.face = f === u ? -1 : 1));
      film.look = [cx - 0.2, cz + 5.0];
      film.rate = 1.1;
      Object.assign(film.shot, { span: 8, tall: 7, ly: 0.9, rise: 0.45, dof: 0.15 });
    }
    if (at(G.cloud)) hill.pose('calm');
    if (at(G.cloud)) keyB.show(G.try1 - G.cloud - 0.5, headOf, u.H * 0.82, 1);
    // she flaps as hard as she can: a little, and then a hoof's height off the ground
    const flies = (a, b, high) => {
      if (!in_(a, b)) return;
      const k = (t - a) / (b - a),
        y = high * Math.sin(Math.PI * Math.min(1, k * 1.08)) + Math.sin(t * 28) * 0.03 * Math.min(1, k * 5);
      u.floatY = u.y = (S.heightAt(u.x, u.z) ?? 0) + Math.max(0, y);
      u.strolling = true;
      u.dirX = -1;
      u.dirZ = 0;
      u.lean = 0.1 + Math.sin(t * 22) * 0.09;
      if (tick(5)) sfx.flutter();
      if (tick(9))
        S.confetti(u.x + (Math.random() - 0.5) * 0.8, 0.08, u.z + 0.1, ['#ffffff', '#f6efe2'], 2, undefined, 0.8);
    };
    flies(G.try1, G.land1, 0.12);
    flies(G.try2, G.land2, 0.34);
    if (at(G.try1) || at(G.try2)) sfx.neigh();
    for (const [e, v] of [
      [G.land1, 0.3],
      [G.land2, 0.6]
    ])
      if (at(e)) {
        u.floatY = undefined;
        u.strolling = false;
        u.lean = 0;
        sfx.thud(v);
      }
    // she gathers herself for the second
    if (in_(G.land1 + 0.4, G.try2)) u.lean = -0.1 + Math.sin(t * 34) * 0.05;
    if (at(G.try2 + 1)) for (const f of [girl, z]) if (f) f.hopV = 1.8;
    // she looks up at her, and her head goes down
    if (in_(G.look, G.look + 1.6)) u.lean += (0.14 - u.lean) * Math.min(1, dt * 4);
    if (t >= G.look + 1.6) u.lean += (-u.face * -0.2 - u.lean) * Math.min(1, dt * 3);
    if (at(G.look + 0.2)) sfx.peep();
    if (at(G.look + 1.7)) sfx.note(330);
    if (at(G.look + 2.4)) sfx.note(262);
    if (t < G.end) return;
    t = -1;
    sky.set(0, 0, 0);
    party.hush(false);
    begin2(true);
  };

  /* ---- a game closed between the films: she stands on the square with her star, and waits for her girl ---- */
  const waits = () => !!S.gear.babyFell && !S.gear.sawMama && S.where() === 'regenboog' && !!S.uni && !S.uni.away;
  const unpark = () => {
    if (parked && S.uni) {
      S.uni.busy = S.uni.waits = false;
      S.uni.lean = 0;
    }
    parked = coming = false;
  };
  const comeTo = () => {
    if (coming || t2 >= 0 || t >= 0) return;
    coming = true;
    const s = lawnSpots();
    S.walkThen(s.girl[0], s.girl[1], () => begin2(false), 0.25);
  };
  const stepParked = dt => {
    const u = S.uni;
    if (!parked) {
      [u.x, u.z] = lawnSpots().uni;
      u.floatY = undefined;
      u.view = 'side';
      parked = true;
      coming = false;
    }
    u.busy = u.waits = true;
    u.strolling = false;
    const near = Math.hypot(girl.x - u.x, girl.z - u.z);
    u.face = Math.sign(girl.x - u.x) || u.face || 1;
    u.lean += (-u.face * 0.18 - u.lean) * Math.min(1, dt * 3);
    callT -= dt;
    if (callT <= 0) {
      callT = 4.5;
      if (near < 6) sfx.note(262);
    }
    if (!coming && !S.playing() && near < 2.1) comeTo();
    if (coming && S.playing()) coming = false; // (something else took her: try again later)
    comingT = coming && !girl.walking ? comingT + dt : 0;
    if (comingT > 0.6) coming = false;
  };
  if (S.uni)
    S.uni.onTap = () => {
      if (!parked || t >= 0 || t2 >= 0 || S.playing()) return false;
      S.uni.hopV = 2;
      sfx.neigh();
      comeTo();
      return true;
    };
  const begin2 = on => {
    coming = false;
    if (!waits() || t2 >= 0 || (!on && S.playing())) return;
    t2 = 0;
    const s = lawnSpots(),
      u = S.uni;
    [girl.x, girl.z] = s.girl;
    [u.x, u.z] = s.uni;
    girl.walking = false;
    girl.view = u.view = 'side';
    girl.face = 1;
    u.face = -1;
    film2.look = [s.uni[0] - 1.15, s.uni[1]];
    S.play(film2);
    sisterCome(S, me, s.zus);
  };
  // the second film: on the lawn, the helicopter, the girls' thinking, and the witch in one bubble over both
  const step2 = dt => {
    const was = t2;
    t2 += dt;
    const u = S.uni,
      at = x => was < x && t2 >= x,
      z = S.zus(),
      zus = z && z.out && z.owner === me ? z : null,
      s = lawnSpots();
    u.busy = true;
    u.view = 'side';
    girl.walking = false;
    girl.view = 'side';
    // her sister comes running to her spot on the left
    if (zus && sisterRun(zus, s.zus[0], s.zus[1], dt, 2.8)) {
      zus.face = 1;
      zus.view = 'side';
    }
    // she looks at her girl, sad, and sniffs; then up at the sky
    if (t2 < C2.up) u.lean += (-u.face * 0.2 - u.lean) * Math.min(1, dt * 4);
    if (at(C2.sniff)) sfx.note(330);
    if (at(C2.sniff + 0.7)) sfx.note(262);
    if (t2 >= C2.up && t2 < C2.sigh) u.lean += (u.face * 0.16 - u.lean) * Math.min(1, dt * 4);
    if (at(C2.up)) sfx.peep();
    // a helicopter flies too! (a bubble over her head; its rotor whirrs, and she hops, hopeful)
    if (at(C2.heli)) {
      heliB.show(C2.sigh - C2.heli - 0.2, headOf, u.H * 0.82, 1);
      sfx.whirr();
    }
    if (t2 > C2.heli + 0.3 && t2 < C2.sigh - 0.4 && Math.floor(t2 * 2.2) !== Math.floor(was * 2.2)) sfx.flutter();
    if (at(C2.heli + 1.4) || at(C2.heli + 3.0)) {
      u.hopV = 1.8;
      sfx.neigh();
    }
    // but she has none: her head goes down again
    if (t2 >= C2.sigh && t2 < C2.witch + 1.4) u.lean += (-u.face * 0.22 - u.lean) * Math.min(1, dt * 3);
    if (at(C2.sigh)) sfx.note(294);
    if (at(C2.sigh + 0.6)) sfx.note(247);
    // the girls think ... and think (a hand under each chin, "..." in a cloud over each) ... aha!
    if (at(C2.think)) swirlA.show(C2.aha - C2.think, girl, null, 1);
    if (at(C2.think + 0.9) && zus) swirlB.show(C2.aha - C2.think - 0.9, zus, null, -1);
    if (at(C2.aha)) {
      swirlA.hide();
      swirlB.hide();
      girl.hopV = 3.2;
      sfx.chime();
      sfx.whoosh();
      S.confetti(girl.x, (girl.y || 0) + 1.25, girl.z + 0.1, ['#f2c65c', '#fff3c4', '#f2c83f'], 22, S.starGeo, 2.4);
    }
    if (at(C2.aha + 0.35) && zus) zus.hopV = 2.6;
    // one bubble, over both of them: the witch on her broom (she flies!)
    if (at(C2.witch)) {
      if (zus && Math.hypot(zus.x - s.zus[0], zus.z - s.zus[1]) < 0.4) both.show(C2.end - C2.witch - 0.6, girl, zus);
      else thinkA.show(C2.end - C2.witch - 0.6, girl, null, 1);
    }
    // her baby looks up at the bubble, and her head comes up again: a little hop, a hopeful neigh
    if (at(C2.witch + 1.4)) {
      u.lean = u.face * 0.15;
      u.hopV = 2;
      sfx.neigh();
    }
    if (t2 > C2.witch + 2.2) u.lean *= Math.exp(-dt * 3);
    if (t2 > C2.end) {
      t2 = -1;
      both.hide();
      thinkA.hide();
      S.gear.sawMama = true;
      S.save();
      S.morning();
      unpark();
      hill.doors(true);
      S.shared.hush = false;
      if (S.playing() === film2) S.stopPlay();
      sisterHome(S, me, -1);
    }
  };
  // and later, as often as they like: the train climbs the cake from the square first
  const rideAgain = () => {
    if (!S.gear.sawMama || S.playing() || S.flying()) return;
    S.walkThen(
      cx - 0.4,
      cz + 5.0,
      () => {
        sisterCome(S, me, [cx - 1.4, cz + 5.0]);
        train.ride(() => sis() && sisterHome(S, me, -1), true);
      },
      0.6
    );
  };
  return {
    party,
    begin,
    again: () => rideAgain(),
    /** he has wrapped it: evening falls, the lamps go on */
    evening() {
      S.night();
      party.lamps(true);
    },
    /** (for a test: the train at once, from the tall cake) */
    trainNow() {
      hill.tall();
      sisterCome(S, me, [cx + 0.5, cz]);
      [girl, S.zus(), S.uni].forEach((f, i) => {
        if (!f) return;
        f.x = cx + [-0.1, 0.5, -0.7][i];
        f.z = cz;
        f.floatY = f.y = hill.TOP;
      });
      train.ride(() => sis() && sisterHome(S, me, -1));
    },
    /** (for a test: the present at once, the three of them down from the train) */
    presentNow() {
      hill.tall();
      party.lamps(true, true);
      party.ready();
      party.surprise();
      party.hatsFrom([cx, 2, cz + 3]);
      sisterCome(S, me, [cx - 2.2, cz + 3.4]);
      [girl.x, girl.z] = [cx - 1, cz + 3.6];
      [S.uni.x, S.uni.z] = [cx + 0.6, cz + 3.9];
      present();
    },
    /** (for a test: on to this second of the film on the square) */
    seek(to) {
      if (t >= 0) t = to;
    },
    state: () => ({
      film: tf >= 0 || t >= 0,
      tf: +tf.toFixed(1),
      t: +t.toFixed(1),
      film2: t2 >= 0,
      t2: +t2.toFixed(1),
      party: party.state(),
      train: train.state(),
      has: S.gear.star,
      opened: !!S.gear.babyFell,
      parked,
      seen: !!S.gear.sawMama,
      onTop: hill.onTop(girl.x, girl.z),
      stage: S.quest.stage
    }),
    step({ dt }) {
      party.step(dt, tf >= 0 || t >= 0 || !!S.playing());
      for (const b of [thinkA, both, swirlA, swirlB, heliB, keyB]) b.step(dt);
      if (t2 >= 0) return step2(dt);
      if (tf >= 0) return stepFest(dt);
      if (t >= 0) return stepPresent(dt);
      if (waits() && !S.playing()) stepParked(dt);
      else if (parked && !waits()) unpark();
    }
  };
}
