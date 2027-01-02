// The fair (docs/islands/regenboog-fair-plan.md): what all its pieces share. How far the story is (kept in the save), what is
// open, white or in colour, her own wrapping paper, and where everything stands. set-regenboog.js makes one of these and
// hands it to every piece: jungle(S, fair), doors(S, fair), square(S, fair) and so on.
//
// The rule that keeps it whole after a reload, a jump in the story book or a new round: how a thing stands is READ every
// frame (`fair.past('party')`, `fair.gate('stage')`, `fair.white()`), never remembered by the piece itself. `fair.on` is only
// for what happens once, a film or a burst of confetti.
import { atStation } from './fair-track.js';
import { THREE, paper, card, whiteEdge, lazyTex, paperBump } from './kit.js';
import { drawPrints, SAMPLE } from './paperworks.js';
import { ownPaper } from './fair-suits.js';
import { starPast } from './loststar.js';

/** ('ribbon': together again, and they look round for the boat. There was a ribbon to follow once; the name stays, it is in the saves) */
export const STEPS = ['jungle', 'square', 'asked', 'paper', 'small', 'party', 'ribbon', 'boat', 'done'];
/** the steps in which she is alone on the island: no sister, no unicorn (paper.js, S.alone) */
export const ALONE = ['jungle', 'square', 'asked', 'paper', 'small', 'party'];
/** where everything stands, in the set's measure [x, z] (x east, z south). Nobody types these a second time */
/** what her wrapping paper can be made of: the rolls in the barn's rack (fair-barn.js). Every paint and every mixture must show on every one of them; and no
 *  white: with little on it, white paper would not be seen for hers in a white fair */
export const PAPERS = ['#f6b9ce', '#aadfc9', '#434b82', '#cbb5ef', '#bd9065', '#3d7a74'];
export const SPOTS = {
  // (where the wave leaves her, and the glade where the wood begins)
  ashore: [0.9, 46.3],
  landing: [-24.6, 36.2],
  snake: [-12.5, 33.7],
  bell: [-6.2, 28.8],
  doors: [-3, 27],
  inside: [-1.9, 24.2],
  // (the teacups, on the garden's lawn; the town hall's front, at the end of the street)
  carousel: [-41.6, 5.0],
  hall: [-3, 6.6],
  bath: [-31.6, 23.0],
  parcels: [-3.1, 20.1],
  // (halfway along the alley to the workshop)
  stage: [5.7, 12],
  // (well clear of the paint on the left: the snapper's red cushion is at its near end)
  sheet: [16.3, 15],
  horse: [20, 18],
  // (the fairy's, under the paint shelves)
  bench: [10.85, 9.2],
  bridge: [-13.5, 17],
  maypole: [-18.6, 24.6],
  wheel: [-19.4, 7.0],
  swings: [-31, 5.0],
  // (the bear with his barrel organ, beside the wide way: fair-organ.js)
  organ: [-25.3, 14.4],
  // (before the lowest of its steps: fair-station.js)
  station: atStation(0, 0),
  platform: atStation(-0.2, 3.9),
  jetty: [-55.2, 20]
};
/** till the surprise: her sister and her unicorn, each under a white cover, left and right of the foot of the town hall's steps, like two statues
 *  still to be unveiled (fair-fairy.js) */
export const COVERS = [
  [-4.4, 10.4],
  [-1.6, 10.4]
];
/** the wall, the canal and the row of fronts between square and workshop: their middle line, half their depth, and the way through */
export const LINES = {
  wall: { z: 27, half: 0.55, x0: -45.6, x1: 24.9, high: 3 },
  doors: { x: -3, wide: 7, high: 6.7 },
  canal: { x: -13.5, half: 0.8, z0: -1.6, z1: 26.4 },
  bridge: { z: 17, wide: 1.9 },
  fronts: { x: 6.5, half: 0.12, z0: -1.4, z1: 26.4, north: 5.4, west: -12.7 },
  stage: { z: 7.4, wide: 2.2 },
  // the workshop's barn: its back wall (z), how far to us the right side wall comes, and where its floor ends (the left one goes on to there, along the alley).
  // The door (BARNDOOR) is in the corner back left
  barn: { x0: 6.6, x1: 22.4, z: 8.6, east: 17.6, front: 21.7 }
};
/** the two gates in the street, to the bridge and to the workshop: their middle, and their turn */
export const ARCH = { garden: [-9.4, 17.2, 0.62], work: [3.4, 17.2, -0.62] };
/** the workshop's one way in, on the inside: a wide open doorway in its back left corner, a little aslant, so that one looks through it at the little door at the
 *  end of the alley, and never loses sight of her in between. Its middle, its turn, and the hole in it: only half as wide as the big roll is long */
export const BARNDOOR = { x: 8.05, z: 8.95, turn: 0.35, wide: 2, high: 2.3 };
/** the thin alley to the workshop: down its middle, from behind the gate in the street to the little door at its end, and round the corner to BARNDOOR */
export const LANE = [[4.75, 15.5], [5.65, 14.2], [5.7, 10], [5.75, 6.9], [6.3, 6.35], [7.75, 7.5]];
/** which step opens what for good. (The great doors open a little sooner, as she stands before them: fair.unlock) */
export const GATES = { stage: 'asked', doors: 'square', bridge: 'ribbon' };
/** where she is put when a save is opened whose own spot is shut (or has changed) */
const STANDS = {
  jungle: 'landing',
  square: 'inside',
  asked: [-4.6, 21.5],
  paper: [12.0, 18.6],
  small: [12.0, 18.6],
  // (where the surprise leaves her: left of the parcels, the fairy on their other side)
  party: [-6.0, 20.6],
  ribbon: [-4.4, 21.0],
  boat: 'platform',
  // (the boat before her)
  done: [-60.0, 20]
};
const idx = step => STEPS.indexOf(step);
/** a save that has the island, but from before the fair: with the star it is all behind her, without it she begins in the jungle */
export const fromOld = gear =>
  gear.island && !gear.fair ? { step: starPast(gear, 'worn') ? 'done' : 'jungle', prints: [] } : gear.fair;

const WHITE = '#f1f3f5',
  WHITE_EDGE = '#d3d7dc',
  // her sheet, in steps (paperworks.js has its prints laid out over the same)
  LONG = 3.3,
  DEEP = 2.2;

export function theFair(S) {
  const { gear } = S,
    unlocked = new Set(),
    heard = [],
    pairs = [];
  let whiteSays = null,
    last = null,
    played = false;

  /* ---- how far the story is ---- */
  const at = () => (gear.fair && gear.fair.step) || null,
    past = step => idx(at()) >= idx(step) && at() !== null;
  const tell = live => {
    for (const l of heard)
      if (!l.fired && past(l.step)) {
        l.fired = true;
        // (`true`: it was so already, no film)
        l.fn(!(live && l.step === at()));
      }
  };
  /** on to `step`: kept in the save, and everybody hears it. Never back. False when she was there already */
  const go = step => {
    if (past(step)) return false;
    gear.fair = { prints: [], ...gear.fair, step };
    if (step === 'done') {
      gear.parrotOar = 'back';
      gear.boat = 'regenboog';
      if (!starPast(gear, 'worn')) S.starTo('worn');
    }
    last = step;
    if (past('party')) whiteSays = null;
    // (after the splash she sits in the boat: opened again she is on the jetty, not back at the station)
    if (step === 'done') S.saveAt(...fair.stand('done'));
    else S.save();
    tell(true);
    return true;
  };

  /* ---- her own paper ---- */
  const sheet = document.createElement('canvas');
  sheet.width = 990;
  sheet.height = 660;
  const map = new THREE.CanvasTexture(sheet);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1 / LONG, 1 / DEEP);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const printed = new THREE.MeshStandardMaterial({
    map,
    bumpMap: paperBump,
    bumpScale: 0.6,
    roughness: 0.93,
    side: THREE.DoubleSide
  });
  const list = () => (gear.fair && gear.fair.prints && gear.fair.prints.length ? gear.fair.prints : SAMPLE);
  /** the paper's own colour, under the prints */
  const base = () => (PAPERS.includes(gear.fair?.paper) ? gear.fair.paper : PAPERS[0]);
  // the story's paper as it was when her sheet began anew (fair-workshop.js): the boat stays wrapped in that one while she paints the next
  const storySheet = document.createElement('canvas');
  storySheet.width = 495;
  storySheet.height = 330;
  const storyMap = new THREE.CanvasTexture(storySheet);
  storyMap.wrapS = storyMap.wrapT = THREE.RepeatWrapping;
  storyMap.repeat.copy(map.repeat);
  storyMap.colorSpace = THREE.SRGBColorSpace;
  storyMap.anisotropy = 4;
  const storyPrinted = printed.clone();
  storyPrinted.map = storyMap;
  const draw = (c, tex, col, prints) => {
    const g = c.getContext('2d');
    g.fillStyle = col;
    g.fillRect(0, 0, c.width, c.height);
    drawPrints(g, prints, 0, 0, c.width, c.height, c.width);
    tex.needsUpdate = true;
  };
  const redraw = () => {
    draw(sheet, map, base(), list());
    const kept = gear.fair?.story;
    draw(storySheet, storyMap, PAPERS.includes(kept?.paper) ? kept.paper : base(), kept?.prints?.length ? kept.prints : list());
  };
  redraw();
  // the dress from the fair's shop is folded from it; whoever has it on gets the new one a moment after the last print
  ownPaper.hers = () => {
    if (gear.fair?.prints?.length) return { base: base(), prints: gear.fair.prints };
    const kept = gear.fair?.story;
    return kept?.prints?.length ? { base: kept.paper || PAPERS[0], prints: kept.prints } : null;
  };
  let later = 0;
  const changed = () => {
    redraw();
    clearTimeout(later);
    later = setTimeout(() => S.closet.newPaper(), 500);
  };

  /* ---- white ---- */
  const bare = new Map();
  const blankOf = m => {
    let w = bare.get(m);
    if (w) return w;
    if (m.alphaTest > 0 && m.map) {
      // (a cut-out picture: its outline filled white)
      w = m.clone();
      w.map = lazyTex(() => {
        const from = m.map.image,
          c = document.createElement('canvas');
        c.width = from.width;
        c.height = from.height;
        const g = c.getContext('2d');
        g.drawImage(from, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = WHITE;
        g.fillRect(0, 0, c.width, c.height);
        return c;
      });
      w.map.colorSpace = THREE.SRGBColorSpace;
    } else if (m.isMeshStandardMaterial) {
      w = paper(m === whiteEdge ? WHITE_EDGE : WHITE, { side: m.side });
    } else {
      w = m.clone();
      if (w.color) w.color.set(WHITE);
    }
    bare.set(m, w);
    return w;
  };

  const fair = {
    STEPS,
    SPOTS,
    LINES,
    at,
    past,
    go,
    /** fn(already) once she comes to `step`: `false` as it happens, `true` when a save opens (or a step is skipped) past it */
    on(step, fn) {
      heard.push({ step, fn, fired: false });
    },
    /** what the pieces lend each other (`fair.parts.ride`, `fair.parts.roll`): see the plan, "The seam" */
    parts: {},

    /* ---- what is open: 'stage', 'doors', 'bridge' ---- */
    gate: name => past(GATES[name]) || unlocked.has(name),
    /** open a gate a moment before its step (not kept in the save) */
    unlock: name => unlocked.add(name),

    /* ---- white or in colour ---- */
    /** is the fair white now? With true or false: said by a film, until the save says the same */
    white(is) {
      if (is !== undefined) whiteSays = is;
      return whiteSays ?? !past('party');
    },
    /** the blank twin of `group`: the same shapes in white paper. Which of the two shows is kept by itself. Ask for it when
     *  the group is whole, before S.tap and before it is glued (glue both: S.glue) and put it beside the group yourself */
    twin(group) {
      const w = group.clone(true),
        from = [];
      group.traverse(o => from.push(o));
      let i = 0;
      w.traverse(o => {
        const src = from[i++];
        if (!o.isMesh) return;
        o.material = Array.isArray(src.material) ? src.material.map(blankOf) : blankOf(src.material);
        if (src.customDepthMaterial) o.customDepthMaterial = src.customDepthMaterial;
        // (a card's own raycast knows its cut-away margins)
        if (Object.hasOwn(src, 'raycast')) o.raycast = src.raycast;
      });
      group.userData.live = w.userData.live = true;
      group.userData.tapWhenVisible = w.userData.tapWhenVisible = true;
      group.visible = !fair.white();
      w.visible = !group.visible;
      pairs.push([group, w]);
      return w;
    },
    /** a drawing ({ w, h, draw, ... }) with nothing on it: for a figure of its own (S.figure) that is still blank */
    blank: spec => ({
      ...spec,
      draw(g, f) {
        spec.draw(g, f);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = WHITE;
        g.fillRect(-9999, -9999, 19999, 19999);
        g.globalCompositeOperation = 'source-over';
      }
    }),

    /* ---- her own paper ---- */
    /** her prints ([u, v, a, hoof, colour], paperworks.js); given a list, that is what they are from now on */
    prints(now) {
      if (now && gear.fair) {
        gear.fair.prints = now.slice(-60);
        changed();
      }
      return (gear.fair && gear.fair.prints) || [];
    },
    /** the colour of her paper, before anything is on it; given one of PAPERS, that is what it is from now on. Her prints stay. Given null: none is chosen
     *  any more (it still answers with a colour, for whatever has to be drawn) */
    paper(now) {
      if (now !== undefined && gear.fair) {
        gear.fair.paper = now;
        changed();
      }
      return base();
    },
    /** has she taken a roll from the rack yet? */
    chosen: () => PAPERS.includes(gear.fair?.paper),
    /** the paper itself, as a material: it changes by itself as she paints */
    sheet: printed,
    /** the paper of the story, as a material: it stays as it was when her sheet begins anew */
    storySheet: storyPrinted,
    keepStory() {
      if (gear.fair?.prints?.length) gear.fair.story = { prints: gear.fair.prints, paper: gear.fair.paper };
    },
    /** a parcel in her paper, `w` x `h` x `d`, its foot at y = 0: the prints as large as on the sheet */
    parcel(w, h, d) {
      const g = new THREE.BoxGeometry(w, h, d),
        uv = g.attributes.uv,
        n = g.attributes.normal;
      for (let i = 0; i < uv.count; i++) {
        const nx = Math.abs(n.getX(i)) > 0.5,
          ny = Math.abs(n.getY(i)) > 0.5;
        uv.setXY(i, uv.getX(i) * (nx ? d : w), uv.getY(i) * (ny ? d : h));
      }
      g.translate(0, h / 2, 0);
      const m = new THREE.Mesh(g, printed);
      m.castShadow = m.receiveShadow = true;
      return m;
    },
    /** a piece of card in the story's paper, cut to `pts` ([x, y], upright, as kit.js `card`) */
    wrap: (pts, thick = 0.05) => card(pts, thick, storyPrinted, whiteEdge),

    /* ---- alone ---- */
    /** her sister and her unicorn are back, a moment before the save says so (as they jump out of the parcels) */
    together: () => S.alone(false),
    /** how she feels, all of it: glad (null), except while the story says something else. Sad as she thinks of the two she has lost (fair-ashore.js),
     *  confused while the fairy hides something from her (fair-fairy.js); both only for that moment */
    mood() {
      if (!at() || past('ribbon')) return null;
      return fair.parts.ashore?.sad() ? 'sad' : fair.parts.fairy?.puzzling() ? 'confused' : null;
    },

    /* ---- where, in the world's measure ---- */
    spot: name => S.at(SPOTS[name]),
    /** where she stands when a save opens at this step */
    stand(step = at()) {
      const s = STANDS[step] || 'landing';
      return S.at(typeof s === 'string' ? SPOTS[s] : s);
    },
    /** may she be found at (x, z) (the set's measure) at this step? */
    mayStand(x, z) {
      const L = LINES;
      if (at() === null || at() === 'jungle') return z > L.wall.z + 0.6;
      if (z > L.wall.z - 0.6) return z > L.wall.z + 0.6;
      // (once they are wrapped up beside the merry-go-round she is not left behind in the workshop: the game may have been closed
      //  in the middle of the surprise)
      if (x > ARCH.work[0] + 0.4 && at() === 'party') return false;
      // (not in or behind the barn's walls, nor before its floor)
      if (
        x > L.fronts.x &&
        (z < L.barn.z + 0.5 ||
          z > L.barn.front - 0.3 ||
          x > L.barn.x1 - 0.4 ||
          x < L.barn.x0 + 0.4)
      )
        return false;
      if (x > L.fronts.x - 0.4) return past('asked') && x > L.fronts.x + 0.4;
      if (x < L.canal.x + 0.9) return past('ribbon') && x < L.canal.x - 0.9;
      return z > L.fronts.north + 0.4;
    },

    /** set-regenboog.js, every frame */
    step() {
      if (at() !== last) {
        // (a save opened, or a new round begun: from the beginning again)
        last = at();
        whiteSays = null;
        unlocked.clear();
        for (const l of heard) l.fired = false;
        redraw();
      }
      tell(false);
      // (a film or a toy is over: kept, with the place where it has brought her)
      const busy = !!S.playing();
      if (played && !busy && at() !== null && S.where() === 'regenboog') S.save();
      played = busy;
      const w = fair.white();
      for (const [a, b] of pairs) {
        // (`both`: at the surprise the colour walks down the street, and each of the two shows a part: fair-street.js reveal)
        const part = fair.both?.has(a),
          // (and what stands on the street by itself turns with the houses beside it. The town hall, north of 9, waits for the strike)
          blank = w && !(fair.coloured != null && a.position.z > 9 && a.position.z >= fair.coloured);
        a.visible = part || !blank;
        b.visible = part || blank;
      }
    },
    state: () => ({
      step: at(),
      white: fair.white(),
      prints: fair.prints().length,
      alone: S.alone()
    })
  };
  return fair;
}

/* ---------------- stand-ins ---------------- */
/** a plain piece of card with a white edge, for whatever is still to be made: `w` wide, `h` high, standing at (x, z) */
export function standIn(S, x, z, w, h, colour, { y = 0, round = false, tap = null, name, walkIn = false } = {}) {
  const pts = round
    ? Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        return [(Math.cos(a) * w) / 2, h / 2 + (Math.sin(a) * h) / 2];
      })
    : [
        [-w / 2, 0],
        [w / 2, 0],
        [w / 2, h * 0.86],
        [w * 0.32, h],
        [-w * 0.32, h],
        [-w / 2, h * 0.86]
      ];
  const g = new THREE.Group();
  g.userData.live = g.userData.tapWhenVisible = true;
  if (walkIn) g.userData.walkIn = true;
  g.add(card(pts, 0.08, paper(colour), whiteEdge));
  g.position.set(x, y, z);
  S.root.add(g);
  if (tap) S.tap(g, tap, name);
  return g;
}
