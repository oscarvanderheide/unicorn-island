// The square of the fair (docs/islands/regenboog-fair-plan.md, steps 6 and 14; docs/islands/regenboog-street.md): a street, and
// everybody who came to surprise her. Until the surprise all of it is blank white card, seen from the back and held up with a
// strut and a piece of tape: what she pushes answers once and stands still again, and now and then somebody giggles.
//   houses       leaning, down both sides, two gates between them, and the town hall at the end: fair-street.js, fair-townhall.js
//   to play with the gumball machine's crank, and the ball bath over in the garden: fair-play.js
//   guests       a wobble while they are blank. At the surprise they turn round on their foot, one after the other.
//                Who they are and what each does in colour: fair-guests.js
// The fairy's film asks for it: fair.parts.square.stage() in the dark, .turnOne() for each of them, .turn() as the clock strikes, .come() and
// .push() as they all go to the girl with the parcels (fair-fairy.js, docs/islands/regenboog-surprise.md). Not asked for (a save opened after it), they simply stand there in colour.
import { THREE, card, paper, whiteEdge } from './kit.js';
import { C as LIMB, P, piece } from './cut.js';
import { LINES, SPOTS } from './fair.js';
import { street } from './fair-street.js';
import { fairPlay } from './fair-play.js';
import { GUESTS, PARTY, guestActs, leap } from './fair-guests.js';
import { keepers } from './fair-keepers.js';
import { parade } from './fair-parade.js';
import { life } from './fair-life.js';

const ROSE = '#e8798f',
  GOLD = '#f0c04e',
  MINT = '#7fcabb',
  SKY = '#86bfe2',
  LILAC = '#b79be3',
  ORANGE = '#ee9a5c',
  PLUM = '#5b4358',
  // (the struts behind the blank guests: bare card too. The one coloured thing in the white street is the handle of the workshop's gate)
  STRUT = '#dcdce4',
  TAPE = '#c9ccd8',
  BALLS = [ROSE, SKY, GOLD, MINT, LILAC, ORANGE];
const box = (x0, y0, x1, y1) => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1]
];
const rect = (x0, z0, x1, z1) => box(x0, z0, x1, z1);
export function square(S, fair) {
  const { sfx, root, girl } = S,
    F = LINES.fronts;
  const at = (g, x, z, turn = 0) => {
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    return g;
  };
  const put = (g, pts, col, z, y = 0, x = 0, t = 0.06) => {
    const m = card(pts, t, paper(col), whiteEdge);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  // (the houses, the gates, the paving, the lights)
  const houses = street(S, fair);

  /* ---------------- everybody who waits for the surprise ---------------- */
  /** drawing 0: blank, from behind, a strut taped to it; after that its own drawings, one further on */
  const bothSides = (spec, rest) => {
    const bare = fair.blank(spec);
    return {
      ...spec,
      frames: spec.frames + 1,
      still: true,
      front: undefined,
      back: undefined,
      draw(g, f) {
        if (f) return spec.draw(g, f - 1);
        bare.draw(g, rest);
        const { w: W, h: H } = spec,
          k = Math.max(W, H) / 250;
        piece(g, STRUT, P([[W / 2 - 9 * k, H * 0.42], [W / 2 + 9 * k, H * 0.42], [W / 2 + 14 * k, H - 8], [W / 2 - 14 * k, H - 8]]), 0.8);
        piece(g, TAPE, LIMB(W / 2 - 24 * k, H * 0.45, W / 2 + 24 * k, H * 0.43, 8 * k), 0.4);
      }
    };
  };
  // (the middle of the open street)
  const [cx, cz] = [-3, 13.6],
    [px, pz] = SPOTS.parcels;
  const guests = GUESTS.map(([name, spec, [x, z], glad, face]) => {
    const f = S.figure('gast-' + name, bothSides(spec, 0));
    [f.x, f.z] = S.at([x, z]);
    f.face = face;
    const q = { f, glad: glad.map(n => n + 1), far: Math.hypot(x - cx, z - cz), k: 0, go: -1, wob: 0, joy: 0, shown: -1, peek: 0, face, home: S.at([x, z]), party: S.at([px + PARTY[name][0], pz + PARTY[name][1]]), way: null, wait: 0, lean: 0 };
    f.onTap = () => {
      if (q.k < 1) {
        // (stiff card on a strut: it rocks once, and holds its laugh)
        q.wob = 1;
        f.hopV = 1.3;
        sfx.knock();
        setTimeout(() => sfx.giggle(), 350);
      } else if (!march.tap(q)) {
        q.joy = 0;
        q.act.tap();
      }
    };
    return q;
  });
  const acts = guestActs(S, fair, guests);
  // (who works on the street: the panda's popcorn cart, the sloth on the lights, the mole upstairs)
  const staff = keepers(S, fair, { rope: houses.rope, pop: acts.pop, guest: name => guests[GUESTS.findIndex(([n]) => n === name)] });
  // (and now and then all of them march round the street)
  const march = parade(S, fair, { guests, cart: staff.cart });
  // (and what each of them does all day, by itself)
  const busy = life(S, fair, { guests, cart: staff.cart, march, clock: houses.hall });
  /* the unwrapping: they all stand round the parcels. They are there when the light comes on (they went in the dark: the eyes come
     nearer), hold their breath while she opens one, and leap for joy, the nearest first. After the hug each goes home again */
  const flags = new THREE.Group();
  {
    const a = [PARTY.giraf[0] + 0.25, 1.95],
      b = [PARTY.stelten[0] - 0.4, 1.85],
      n = 9,
      at = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 0.3];
    for (let i = 0; i < n; i++) {
      const [x0, y0] = at(i / n),
        [x1, y1] = at((i + 1) / n),
        d = Math.hypot(x1 - x0, y1 - y0),
        g = new THREE.Group();
      put(g, box(0, -0.012, d, 0.012), PLUM, 0, 0, 0, 0.02);
      put(g, [[d * 0.12, 0], [d * 0.88, 0], [d * 0.5, -0.3]], BALLS[i % 6], 0.01, 0, 0, 0.02);
      g.position.set(x0, y0, 0);
      g.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      flags.add(g);
    }
    flags.position.set(px, 0, pz + PARTY.giraf[1] + 0.12);
    flags.userData.live = true;
    flags.visible = false;
    root.add(flags);
    S.glue(flags);
  }
  // paper streamers: a curled strip
  const curl = new THREE.PlaneGeometry(0.055, 0.7, 1, 14);
  {
    const p = curl.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getY(i) * 13;
      p.setXYZ(i, p.getX(i) + Math.sin(u) * 0.07, p.getY(i), Math.cos(u) * 0.07);
    }
    curl.computeVertexNormals();
  }
  const streamers = (x, z) => {
    for (const d of [-1.6, 0, 1.6]) {
      S.confetti(x + d, 3.1, z, BALLS, 5, curl, 0.4);
      S.confetti(x + d, 3.1, z, BALLS, 9, undefined, 0.8);
    }
  };
  const tall = guests[GUESTS.findIndex(([n]) => n === 'giraf')];
  let gathered = null,
    beat = 0,
    tense = 0;
  /* the surprise (fair-fairy.js give): in the dark two of them have gone to the town hall, to the parcels. After the light has been
     down the street they all come to her, those two behind the parcels */
  const PUSH = ['olifant', 'zebra'],
    // (where they stand in the dark; the others at home)
    STAGE = { olifant: [-4.9, 9.4], zebra: [-1.1, 9.4], nijlpaard: [-6.3, 12.4], kangoeroe: [-3.2, 12.6] },
    // (when each sets out: the kangaroo goes down the middle before the parcels, the giraffe crosses behind her)
    SETS = { kangoeroe: 0, giraf: 0.5, nijlpaard: 0.7, stelten: 2.2 };
  // home after the party: the elephant first, and he and the giraffe round the popcorn cart
  const HOMEWARD = { olifant: { after: 0.1, via: [-4.9, 16.9] }, giraf: { after: 0.95, via: [-4.9, 15.5] } };
  const byName = name => guests[GUESTS.findIndex(([n]) => n === name)];
  const staging = dt => {
    let all = fair.parts.staged === 'come';
    for (const q of guests) {
      if (q.way !== null && (q.way -= dt) <= 0) {
        q.way = 0;
        if (leap(S, q, ...q.party, dt)) {
          q.way = null;
          q.there = true;
          q.f.face = Math.sign(S.at([px, 0])[0] - q.f.x) || 1;
          q.f.hopV = 1.6;
          q.joy = 3;
        }
      }
      all &&= q.there;
    }
    // (held up once the parcels are past)
    flags.visible = ['giraf', 'stelten', 'olifant'].every(n => byName(n).there);
    if (!all) return;
    // (from here on it is as if they had always stood there)
    fair.parts.staged = null;
    gathered = true;
    const [x, z] = S.at([px, pz]);
    for (const q of guests) q.far = Math.hypot(q.f.x - x, q.f.z - z);
  };
  const gather = dt => {
    const is = fair.at() === 'party';
    if (fair.parts.staged) {
      if (is) return staging(dt);
      fair.parts.staged = gathered = null;
    }
    if (is !== gathered) {
      for (const [i, q] of guests.entries()) {
        const near = !is && gathered && S.where() === 'regenboog' && Math.hypot(q.f.x - q.party[0], q.f.z - q.party[1]) < 1;
        // (home again, one after the other. A save opened here, or the dark before the light: they simply stand there)
        q.way = near ? (HOMEWARD[GUESTS[i][0]]?.after ?? 0.5 + i * 0.45) : null;
        q.via = near ? HOMEWARD[GUESTS[i][0]]?.via : null;
        if (!near) [q.f.x, q.f.z] = is ? q.party : q.home;
        q.f.face = is ? Math.sign(S.at([px, 0])[0] - q.f.x) || 1 : near ? q.f.face : q.face;
        const [x, z] = S.at(is ? [px, pz] : [cx, cz]);
        q.far = Math.hypot(q.f.x - x, q.f.z - z);
      }
      gathered = is;
    }
    // (the tall ones hold them up; as the giraffe goes they fall apart)
    const up = (is && !(held && wave < 1)) || (!is && flags.visible && tall.way > 0);
    if (flags.visible && !up && !is && !fair.white()) for (const d of [-1.4, 0, 1.4]) S.confetti(...(([x, z]) => [x, 1.7, z])(S.at([px + d, pz - 1.6])), BALLS, 8, undefined, 0.6);
    flags.visible = up;
    tense += ((is && breath > 0 ? 1 : 0) - tense) * Math.min(1, dt * 7);
    breath = Math.max(0, breath - dt);
    beat += dt;
    const on = Math.floor(beat / 0.46) !== Math.floor((beat - dt) / 0.46);
    for (const q of guests) {
      if (q.way !== null && (q.way -= dt) <= 0) {
        q.way = 0;
        if (q.via) {
          if (leap(S, q, ...S.at(q.via), dt)) q.via = null;
        } else if (leap(S, q, ...q.home, dt)) {
          q.way = null;
          q.f.face = q.face;
        }
      }
      // (the cheer runs outwards from the parcel, and then they hop on the beat)
      if (q.wait > 0 && (q.wait -= dt) <= 0) {
        q.joy = q.cheer;
        q.f.hopV = 2.6;
      } else if (is && q.joy > 0.3 && on && !q.f.lift) q.f.hopV = 1.5;
    }
  };
  let held = false,
    breath = 0,
    wave = -1,
    hush = 16;
  const show = (q, n) => {
    if (q.shown === n) return;
    q.shown = n;
    q.f.setFrame(n);
  };

  /* lent to the little theatre in the jungle: for as long as she is there, nobody of them stands on the street */
  let lent = null; // { at: the step of the story it was in }
  const lend = is => {
    if (!is === !lent) return;
    lent = is ? { at: fair.at() } : null;
    march.hold(is);
    staff.cart.lend(is);
    for (const q of guests) {
      q.act.stop();
      Object.assign(q, { way: null, joy: 0, wait: 0, wob: 0, peek: 0 });
      Object.assign(q.f, { x: q.home[0], z: q.home[1], face: q.face, lift: 0, lean: 0 });
      q.f.g.visible = !is;
    }
  };

  fair.parts.square = {
    /** `true`: the six guests and the panda with the cart are not here (not drawn, nothing to tap), whatever they did is over, and no parade or
     *  popcorn round begins. `false`: all of them stand at home, at rest. White paper, or another step of the story, ends it by itself */
    lend,
    /** one of the guests to go somewhere else (the big wheel): { f, joy, home, way, ... }, or null when they are busy. Whoever has it moves it, and gives it back
     *  with way = 0: then it goes home by itself. The parade and the unwrapping leave it alone as long as `way` is Infinity */
    borrow(name) {
      const q = byName(name);
      // (in the middle of something of its own: it leaves that)
      if (q?.life && !q.act.state().on) busy.drop(q);
      if (!q || lent || fair.white() || gathered || fair.parts.staged || q.k < 1 || q.way !== null || q.act.state().on || march.loud()) return null;
      q.way = Infinity;
      return q;
    },
    /** in the dark: they stay blank although the step says party already, and each goes to where the light will find it */
    stage() {
      fair.parts.staged = 'wait';
      held = true;
      wave = -1;
      for (const [i, q] of guests.entries()) {
        const at = STAGE[GUESTS[i][0]];
        [q.f.x, q.f.z] = at ? S.at(at) : q.home;
        q.f.face = q.face;
        Object.assign(q, { way: null, there: false, joy: 0, go: -1 });
      }
    },
    /** they all come to her. The two at the parcels are moved by the film (push) */
    come() {
      fair.parts.staged = 'come';
      for (const [i, q] of guests.entries()) q.way = PUSH.includes(GUESTS[i][0]) ? null : SETS[GUESTS[i][0]];
    },
    /** the one that goes with parcel `i`, `k` (0 .. 1) of the way from the town hall to its place behind it, `lift` in its hop */
    push(i, k, lift) {
      const q = byName(PUSH[i]),
        a = S.at(STAGE[PUSH[i]]);
      // (on the way a little behind the parcel, and the elephant clear of the panda's cart, that only then sets out)
      const way = Math.sin(Math.PI * k);
      q.f.x = a[0] + (q.party[0] - a[0]) * k + (i ? 0 : 0.12 * way);
      q.f.z = a[1] + (q.party[1] - a[1]) * k - 0.3 * way;
      q.f.face = i ? -1 : 1;
      q.f.lift = lift;
      q.joy = Math.max(q.joy, 0.4);
      if (k >= 1) q.there = true;
    },
    /** the film was broken off: they simply stand where they belong */
    unstage() {
      if (fair.parts.staged !== 'wait') return;
      fair.parts.staged = gathered = null;
      held = false;
    },
    /** the lights and the colour of the street (fair-street.js reveal), and its clock: where its face is, and one or two eyes open */
    reveal: houses.reveal,
    rope: houses.rope,
    clock: () => houses.hall.eyes()[0],
    peek: n => houses.hall.peek(n),
    /** round turns the next of them, the nearest to us first; gives back where, [x, y, z] in the world */
    turnOne() {
      const q = guests.filter(g => g.go < 0).sort((a, b) => b.f.z - a.f.z)[0];
      if (!q) return null;
      q.go = 0;
      q.f.hopV = 2.4;
      return [q.f.x, q.f.H, q.f.z];
    },
    /** the clock strikes: whoever has not turned yet does it now */
    turn() {
      wave = 0;
      for (const q of guests) if (q.go < 0) q.go = 0;
      houses.hall.wake();
    },
    /** all of them glad, for so long */
    cheer(secs = 3) {
      for (const q of guests) q.joy = secs + q.far * 0.05;
    },
    /** something is about to come out of the paper: they lean in, and hold their breath */
    breath(secs = 1.2) {
      breath = secs;
    },
    /** it is out, at [x, z] in the world: streamers from above, and the nearest leap first */
    hurray(x, z, secs = 2.4) {
      breath = 0;
      for (const q of guests) {
        q.wait = 0.03 + Math.hypot(q.f.x - x, q.f.z - z) * 0.13;
        q.cheer = secs;
      }
      streamers(x, z - 0.5);
      staff.hurray();
    },
    /** where eyes open in the dark: theirs, and of some more behind the counters */
    eyes: () => [
      ...guests.map(({ f }) => [f.x, f.y + f.H * 0.78, f.z]),
      ...houses.eyes.map(([x, y, z]) => {
        const [a, b] = S.at([x, z]);
        return [a, y, b];
      })
    ]
  };

  const play = fairPlay(S, fair, houses.gums);

  return {
    step(o) {
      const { dt } = o;
      play.step(o);
      const white = fair.white(),
        here = S.where() === 'regenboog';
      if (white && !fair.parts.staged) held = false;
      houses.step(dt);
      // the guests: blank, or turning round, or in colour
      if (held && wave >= 0) {
        wave += dt;
        if (wave > 0.8) held = false;
      }
      if (lent && (white || !here || lent.at !== fair.at())) lend(false);
      acts.step(dt);
      if (!lent) gather(dt);
      march.step(dt);
      busy.step(dt);
      // (as long as it is white it is still here: no music on the square, hardly any behind the fronts. It comes back with the colour)
      const soft = here && white && fair.past('square') ? (girl.x > S.at([F.x, 0])[0] ? 0.4 : 0) : fair.parts.organ?.loud() ? 0 : march.loud() ? 0.12 : 1;
      if (window.musicSoft !== soft) window.musicSoft = soft;
      for (const q of guests) {
        if (lent) {
          q.f.g.visible = false;
          continue;
        }
        if (held && q.go >= 0) q.go += dt;
        q.k = held ? Math.max(0, Math.min(1, q.go / 0.5)) : white ? 0 : 1;
        const e = q.k;
        q.f.pose.rotation.y = e < 0.5 ? e * Math.PI : (e - 1) * Math.PI;
        // blank, and behind her back: it has turned a little her way. The moment she looks it stands as still as card
        if (white && here && !S.playing() && fair.at() === 'square') {
          const dx = q.f.x - girl.x,
            dz = q.f.z - girl.z,
            d = Math.hypot(dx, dz) || 1,
            looks = ((girl.dirX || 0) * dx + (girl.dirZ || 0) * dz) / d > 0.1 || !girl.walking;
          if (!looks && d < 11) {
            const to = Math.max(-0.75, Math.min(0.75, -dx * 0.3));
            if (Math.abs(q.peek) < 0.05 && Math.abs(to) > 0.3 && (q.said = (q.said || 0) + 1) < 4) sfx.rustle(0.25);
            q.peek += (to - q.peek) * Math.min(1, dt * 1.6);
          }
          if (q.wob > 0) q.peek *= Math.exp(-dt * 6);
        } else q.peek *= Math.exp(-dt * 3);
        q.f.pose.rotation.y += q.peek;
        q.joy = Math.max(0, q.joy - dt);
        if (held && e >= 1 && !q.joy) q.joy = 2.5;
        const does = e >= 1 ? q.act.step(dt) : null;
        if (does !== null) q.f.pose.rotation.y += q.act.me.turn;
        show(q, e < 0.5 ? 0 : does !== null ? does + 1 : q.pose != null ? q.pose + 1 : q.joy > 0 && !q.act.me.rest ? q.glad[Math.floor(q.joy / 0.34) % 2] : q.act.me.rest + 1);
        if (does !== null) continue;
        q.wob = Math.max(0, q.wob - dt * 0.8);
        // (leaning in to see, everybody towards the parcels)
        q.f.lean = Math.sin(q.wob * 20) * 0.26 * q.wob + (gathered ? (q.f.face > 0 ? -1 : 1) * 0.11 * tense : 0) + (q.tip || 0);
      }
      staff.step(dt);
      // now and then one of them cannot hold it
      if (here && white && !S.playing() && girl.z < S.at([0, LINES.wall.z - 1])[1] && girl.x < S.at([F.x, 0])[0]) {
        hush -= dt;
        if (hush < 0) {
          hush = 9 + Math.random() * 8;
          sfx.giggle();
        }
      }
    },
    toys: {
      ...play.toys,
      stadhuis: houses.hall.toy,
      uitlenen: { state: () => ({ lent: !!lent, seen: [...guests.map(q => q.f), staff.cart.f].filter(f => f.g.visible).length }), lend },
      ...staff.toys,
      optocht: march.toy,
      bezig: busy.toy,
      plein: {
        // (`reveal`, for tests: how far the surprise has come up the street)
        reveal: now => houses.reveal.set(now),
        state: () => ({ ...houses.state(), white: fair.white(), held, guests: guests.map(q => +q.k.toFixed(1)), acts: guests.map(q => q.act.state()) })
      }
    },
    spots: { ...play.spots, ...staff.spots, ...houses.hall.spots }
  };
}
