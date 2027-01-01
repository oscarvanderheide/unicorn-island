// The island that comes up out of the sea under the boat: a fair, frozen and white until the surprise (docs/islands/regenboog-fair-plan.md).
// This file is the ground everything stands on: the land and the jetty, the island's rising, the way out of each place, the
// cameras, and which pieces there are. What stands there is made by the pieces, each in a file of its own:
//   jungle, doors       fair-jungle.js, fair-doors.js      the landing, the parrot, the wall with its bell
//   square, fairy       fair-square.js, fair-fairy.js      the merry-go-round and the fronts; who asks for paper, and the surprise
//   workshop            fair-workshop.js                   behind the fronts: paint, prints, the roll
//   garden              fair-garden.js                     over the bridge: the wide way, the wheel, the maypole
//   planting            fair-planting.js                   what grows round the rides
//   ride, station       fair-ride.js, fair-station.js      the rails, the last parcel, up to the star and into the sea
//   (by boat to the castle: fair-cliff.js, which belongs to the sea and is called by voyage.js)
// How far the story is, what is open and what is white: fair.js. A piece draws a wall; the stop in it is here (`bars`).
import { THREE, WATER_Y, paper, slab, blob, edgeMat, whiteEdge, grassMap, grassBump, facet } from './kit.js';
import { shore } from './props.js';
import { pitOutline } from './fair-bath.js';
import { hallSteps } from './fair-townhall.js';
import { regenboogLand, BACK } from './lands.js';
import { theFair, ARCH, STEPS, SPOTS, LINES } from './fair.js';
import { jungle } from './fair-jungle.js';
import { lion } from './fair-lion.js';
import { doors } from './fair-doors.js';
import { disguise } from './fair-disguise.js';
import { flatfish } from './fair-flatfish.js';
import { square } from './fair-square.js';
import { fairy } from './fair-fairy.js';
import { workshop } from './fair-workshop.js';
import { garden } from './fair-garden.js';
import { ride } from './fair-ride.js';
import { along } from './fair-along.js';
import { organ } from './fair-organ.js';
import { wrapping } from './fair-wrap.js';
import { station, stationFloors } from './fair-station.js';
import { swings } from './fair-swings.js';
import { jetty } from './fair-jetty.js';
import { planting } from './fair-planting.js';
import { boardwalk } from './fair-boardwalk.js';
import { sealight } from './fair-sealight.js';
import { floats } from './fair-floats.js';
import { ways } from './fair-ways.js';
import { shoreline } from './fair-shore.js';
import { ashore, FALL } from './fair-ashore.js';
import { lawn } from './fair-lawn.js';

const NEAR = -0.5,
  SIDE = 1.8,
  // what the pictures of the garden have in common
  GARDEN = { lag: 0.7, tall: 9, riseTall: 0.45, fy: 1, near: NEAR, dof: 0.5, range: 4.5, pad: 0.2 };
/** the street's own picture */
const GATE = [2.2, 15.4, 4.3, 19.7]; // before the workshop's gate, and in it
const SQUARE = {
  // low, and looking up a little: the roofs and the town hall's clock in the picture
  name: 'plein',
  zone: [-9.75, 3, 3.75, 27.5],
  pad: 0.1,
  ax: -3,
  az: 16.5,
  fx: 0.45,
  fz: 0.55,
  lag: 0.7,
  span: 17,
  // (upright wide enough for both gates to show at its sides)
  tall: 11,
  rise: 0.25,
  riseTall: 0.32,
  ly: 2.9,
  fy: 1,
  // (at the street's low end it comes along with her: she never sinks out of the picture)
  near: -1.9,
  side: 2.5,
  ahead: 0.7,
  dof: 0.4,
  range: 5,
  // near the workshop's gate it comes closer and half round to it with her own steps: then the way into the narrow alley is no leap
  opens: { near: [3.1, 18], from: 4.5, to: 1, out: true, ax: 1.5, az: 18.8, fx: 0.5, fz: 0.75, span: 11.5, rise: 0.38, ly: 0.7, yaw: ARCH.work[2] * 0.5 }
};
const rect = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1]
];

export default {
  name: 'regenboog',
  build(S) {
    const { root, girl } = S,
      { SAND, BEACH, bridge: BR } = regenboogLand(),
      BMZ = (BR.z0 + BR.z1) / 2,
      J0 = BR.x0,
      JE = BR.x1 + 0.9;
    const fair = (S.shared.fair = theFair(S));

    /* ---------------- the land and the jetty ---------------- */
    shore(S, [[SAND, 0, 0.87, paper('#8fb98a', { map: grassMap, bump: grassBump }), [pitOutline(0.05)]]]);
    for (let x = J0; x < JE - 0.02; x += 0.32)
      root.add(
        slab(rect(x, BR.z0 - 0.05, Math.min(x + 0.28, JE), BR.z1 + 0.05), 0.02, 0.06, paper('#c9a878'), edgeMat)
      );
    // (at its other end it lies against the boardwalk, which has posts of its own)
    for (const x of [J0 + 0.15])
      for (const z of [BR.z0, BR.z1]) {
        const m = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6)), paper('#8d6a48'));
        m.castShadow = true;
        m.position.set(x, -0.5, z);
        root.add(m);
      }
    // (far to the east: the roller coaster stands in it)
    S.sea({ land: [SAND, BEACH], x0: -78, x1: 86, z0: -38, z1: 66, deep: [230, 180, 0, 0], fine: 1.8 });
    S.floorBox(0.02, J0, BR.z0, JE, BR.z1).tread = 'wood';
    const planks = boardwalk(S, fair, SAND);
    // (before the ground: the first floor that holds a spot counts)
    hallSteps(S);
    stationFloors(S);
    S.floor(0, SAND, 0.22);
    ways(S, fair);
    const green = lawn(S, fair, SAND);
    shoreline(S, fair, SAND, BEACH);

    /* ---------------- the ground of each place ---------------- */
    const ground = (pts, h, col) => root.add(slab(pts, h, h, paper(col), whiteEdge));
    // the jungle's floor and its one path, from the landing in two bends to the doors
    ground(blob(-3, 34.9, 16.6, 6.4, 811, 72, 0.03), 0.01, '#5f8f5a');
    // under the street (its paving: fair-street.js)
    ground(rect(LINES.fronts.west + 0.1, LINES.fronts.north, LINES.fronts.x, LINES.wall.z - 0.5), 0.01, '#e6e1d6');
    // (the workshop's boards: fair-barn.js)

    /* ---------------- under the sea, until she has rowed through all seven rings (voyage.js); then it rises ---------------- */
    const SUNK = -5.2;
    S.sink('down');
    S.raise(SUNK);
    S.seaLand(false, false);
    let rising = -1,
      risen = false,
      first = true,
      late = false,
      rises = 0;
    const riseT = 6.5;
    const [mx, mz] = S.at([-3, 14]);
    let cut = false;
    const riseNow = () => {
      risen = true;
      rising = -1;
      S.sink(false);
      S.raise(0);
      // (in a film it was cut already: `ready`, `rise`)
      if (cut) S.seaShow();
      else S.seaLand(true);
      cut = false;
      S.gear.island = true;
    };
    S.shared.island = {
      risen: () => risen,
      middle: [mx, mz],
      now: () => {
        if (!risen) riseNow();
      },
      /** in a film (starchase.js): the sea is cut round it already, a little every frame, but nothing of it shows yet; `now` brings it */
      ready: () => {
        if (risen || cut) return;
        cut = true;
        S.seaLand(true, 'held');
      },
      rise: () => {
        if (risen || rising >= 0) return false;
        rising = 0;
        rises++;
        S.sink('rising');
        // (the sea round it is cut meanwhile, a little every frame: all at once the film stood still for a second)
        cut = true;
        S.seaLand(true, 'soon');
        S.sfx.whoosh();
        return true;
      }
    };
    /* where the blast throws her down (starchase.js): she alone, into the sea before the shore (fair-ashore.js). (The name is from the rainbow that
       stood here) */
    const [lx, lz] = S.at(FALL);
    S.shared.rainbow = {
      land() {
        S.stopPlay();
        girl.x = lx;
        girl.z = lz;
        fair.go('jungle');
        // (opened again halfway through the film she stands on the sand)
        S.saveAt(...S.at(SPOTS.ashore));
        S.shared.boat?.hide(true);
        fair.parts.ashore.film();
      }
    };

    /* ---------------- the stops, and the ways through them ---------------- */
    // (in the set's measure: middle, half its size. `gate`: gone for good once fair.gate says so)
    const bars = [];
    const bar = (x0, z0, x1, z1, gate = null) => {
      const w = S.wall((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2);
      if (gate) bars.push({ w, gate, hx: w[2], hz: w[3] });
    };
    {
      const { wall: W, doors: D, canal: C, bridge: B, fronts: F, stage: G } = LINES,
        [wz0, wz1] = [W.z - W.half, W.z + W.half],
        [d0, d1] = [D.x - D.wide / 2, D.x + D.wide / 2];
      bar(W.x0, wz0, d0, wz1);
      bar(d1, wz0, W.x1, wz1);
      bar(d0, wz0, d1, wz1, 'doors');
      // the canal, and the bridge over it
      bar(C.x - C.half, C.z0, C.x + C.half, B.z - B.wide / 2);
      bar(C.x - C.half, B.z + B.wide / 2, C.x + C.half, C.z1);
      bar(C.x - C.half, B.z - B.wide / 2, C.x + C.half, B.z + B.wide / 2, 'bridge');
      // the fronts between square and workshop with the way through, and the ones along the north
      bar(F.x - F.half, F.z0, F.x + F.half, G.z - G.wide / 2);
      bar(F.x - F.half, G.z + G.wide / 2, F.x + F.half, F.z1);
      bar(F.x - F.half, G.z - G.wide / 2, F.x + F.half, G.z + G.wide / 2, 'stage');
      bar(F.west, F.north - 0.3, F.x, F.north + 0.3);
    }

    /* ---------------- the pieces ---------------- */
    // (first: it listens who is made after it. Its step comes last, for it goes after where everybody is)
    const wrap = wrapping(S, fair),
      glow = sealight(S, fair);
    const pieces = {
      planks,
      sea: { step: e => glow.step(e.dt), toys: { zeelicht: glow.toy } },
      floats: floats(S, fair, glow),
      ashore: ashore(S, fair, BEACH),
      jungle: jungle(S, fair),
      lion: lion(S, fair),
      doors: doors(S, fair),
      disguise: disguise(S, fair),
      flatfish: flatfish(S, fair),
      square: square(S, fair),
      fairy: fairy(S, fair),
      workshop: workshop(S, fair),
      garden: garden(S, fair),
      ride: ride(S, fair),
      station: station(S, fair),
      jetty: jetty(S, fair),
      swings: swings(S, fair, SPOTS.swings),
      planting: planting(S, fair),
      organ: organ(S, fair),
      along: along(S, fair),
      green,
      wrap
    };
    // what stands higher than she flies (peaks.js): the big tent, the wheel, the swing ride's top, a tree; the houses along the street with
    // the town hall, the barn's walls and beam, the great doors. (Not the jungle's high wood, that ducks when she flies: fair-doors.js; nor the
    // roller coaster, far too high to go over: that slides into the sea, fair-ride.js)
    const box = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    for (const [at, h, open] of [
      [[...SPOTS.carousel, 5], 7.3, true],
      [box(-22.4, 6.4, -16.4, 7.1), 6.8],
      [[...SPOTS.swings, 1.2], 5],
      [[-26, 1.4, 1.6], 5.1],
      [[[-9.9, 5.6], [-6.3, 5.6], [-7.8, 11.5], [-9, 25.7], [-12.2, 25.7], [-11, 8.4]], 7.1],
      [[[0, 5.6], [3.9, 5.6], [5.3, 15], [6.1, 25.7], [3, 25.7], [1.7, 8.6]], 7.6],
      [box(-5.9, 5, 0, 8.5), 7.8],
      [box(7.4, 8.4, 22.6, 9.2), 5.7],
      [box(7.4, 9.2, 7.8, 15.2), 5.7],
      [box(22.2, 9.2, 22.6, 17.8), 5.7],
      [box(7.6, 14.1, 22.4, 14.7), 5.8],
      [box(-13.5, 27.5, 7.5, 28.1), 6.7],
      [box(-37.2, 37.2, -30.6, 37.6), 3.6]
    ])
      S.peak(at, h, open);
    const all = Object.values(pieces),
      gather = k => Object.assign({}, ...all.map(p => p[k] || {}));

    // where she stands at each step of the story (the story book in paper.js)
    const places = {
      start: SPOTS.landing,
      ...SPOTS,
      station: SPOTS.platform,
      // (before the bench, not in it)
      bench: [SPOTS.bench[0], SPOTS.bench[1] + 1.1]
    };
    const [ox, oz] = S.at([0, 0]);
    for (const step of STEPS) {
      const [x, z] = fair.stand(step);
      places['stand-' + step] = [x - ox, z - oz];
    }

    return {
      comes: 'level',
      start: SPOTS.landing,
      uni: [SPOTS.landing[0] - 1, SPOTS.landing[1] + 0.4],
      standNow: () => fair.stand(),
      mood: () => fair.mood(),
      suit: () => fair.parts.disguise?.suit(),
      mayStand: (x, z) => fair.mayStand(x, z),
      pets: all.flatMap(p => p.pets || []),
      shadow: { follow: 20 },
      back: BACK,
      sky: 3,
      step(e) {
        if (first) {
          first = false;
          // (up already when it was built behind the clouds: its sea is not cut a second time)
          if (!risen && (S.gear.island || S.where() === 'regenboog')) riseNow();
          // (a direct look at the island, ?set=regenboog: from the landing, or from ?step=<a step of the story>)
          if (S.where() === 'regenboog' && !S.gear.fair) {
            const want = new URLSearchParams(location.search).get('step');
            fair.go(STEPS.includes(want) ? want : 'jungle');
            [girl.x, girl.z] = fair.stand();
            S.cut('a direct look');
          }
        }
        if (risen && !S.gear.island && S.where() !== 'regenboog') {
          // (a new round of the story, paper.js goHome: down under the sea again)
          risen = false;
          rising = -1;
          S.sink('down');
          S.raise(SUNK);
          S.seaLand(false);
          S.shared.boat?.hide(false);
        }
        if (rising >= 0) {
          const was = rising;
          rising += e.dt;
          const k = Math.min(1, rising / riseT),
            up = 1 - Math.pow(1 - k, 3);
          S.raise(SUNK * (1 - up) + Math.sin(rising * 5) * 0.05 * (1 - k));
          if (Math.floor(was / 0.35) !== Math.floor(rising / 0.35)) {
            for (let i = 0; i < 3; i++) {
              const [x, z] = S.at(SAND[Math.floor(Math.random() * SAND.length)]);
              S.confetti(x, -0.6, z, ['#cfeaf0', '#ffffff', '#9fd3e0'], 10, undefined, 3.2);
            }
            S.sfx.splash();
          }
          if (k >= 1) riseNow();
        }
        // (her sister comes along in the boat on every trip. Not while the island comes up under it: she lands there alone, and misses
        // both of them until the fair is over. And the film at the cliff has her in its own hands)
        S.shared.boat?.crew(rising < 0 && (!risen || fair.past('done')) && !(S.gear.sawMama && S.shared.boat.taken?.()));
        if (!risen && rising < 0) return;
        fair.step(e);
        for (const b of bars) {
          const open = fair.gate(b.gate);
          b.w[2] = open ? -9 : b.hx;
          b.w[3] = open ? -9 : b.hz;
        }
        if (risen && S.where() === 'regenboog') {
          // through the doors: she is in
          if (fair.at() === 'jungle' && girl.z < S.at([0, LINES.wall.z - 1.4])[1] && !S.playing()) fair.go('square');
          // evening with lamps from the surprise until she rows away
          if (fair.past('party') && !fair.past('done')) S.night();
          // (opened again after the splash: still the same evening)
          else if (fair.past('done') && !S.gear.sawMama && !S.gear.wings && !late) S.night(true);
          late = true;
          // (the lamps burn whenever it is dark there)
          if (fair.past('party')) S.gala(0.65 * S.eve());
          // the boat is a secret until its parcel is open
          if (S.gear.fair && !fair.past('done')) S.shared.boat?.hide(true);
        }
        for (const p of all) p.step?.(e);
      },
      toys: {
        // (`mine`, for tests: these are her prints and her paper)
        kermis: { state: fair.state, go: fair.go, mine: (prints, hue) => (fair.prints(prints), !!fair.paper(hue)) },
        opkomst: { state: () => ({ risen, rising: rising >= 0, rises }), rise: () => S.shared.island.rise() },
        ...gather('toys')
      },
      spots: gather('spots'),
      places,
      // one still camera for each place, gliding into the next
      // (the picture runs ahead of her: `ahead` in paper.js)
      leads: true,
      shots: [
        ...all.flatMap(p => p.shots || []),
        {
          name: 'brug-regenboog',
          zone: [BR.x0 - 0.2, BMZ - 1.5, BR.x1 - 0.2, BMZ + 1.5],
          span: 15,
          tall: 10,
          rise: 0.32,
          dof: 0.5,
          range: 3,
          play: false
        },
        // the alley behind the street's garden gate, seen from the garden: from straight before it the front houses would stand between.
        // (Behind the workshop's gate the picture goes straight to the barn, where she comes in by its door)
        ...[['steeg-tuin', [-12.7, 14.6, -9.75, 19.4], -13.3, -0.42]].map(([name, zone, ax, yaw]) => ({
          name,
          zone,
          pad: 0.1,
          hold: true,
          // (over the bridge into the garden: the wide way shows)
          ahead: 0.8,
          ax,
          az: 17.9,
          yaw,
          fx: 0.5,
          fz: 0.4,
          lag: 1,
          span: 12,
          tall: 8.5,
          rise: 0.42,
          riseTall: 0.5,
          ly: 0.7,
          fy: 1,
          dof: 0.4,
          range: 4.5
        })),
        // before the workshop's gate the picture comes round behind her and looks in through the arch: from over the square the house beside it hides her
        {
          name: 'plein-poort',
          zone: GATE,
          pad: 0,
          ax: 3.3,
          az: 17.4,
          fx: 0.4,
          fz: 0.4,
          lag: 1,
          fov: 40,
          span: 6,
          tall: 5,
          dist: 6,
          rise: 0.34,
          riseTall: 0.42,
          yaw: ARCH.work[2],
          ly: 1.15,
          fy: 1,
          glide: 2,
          dof: 0.35,
          range: 5
        },
        // (a shot holds on to her as long as she is in its zone: this one lets go of her before the gate)
        {
          ...SQUARE,
          when: () => {
            const [x, z] = S.at([0, 0]);
            return !(S.girl.x - x > GATE[0] && S.girl.z - z > GATE[1] && S.girl.z - z < GATE[3]);
          }
        },
        // the boardwalk: its look-out, its length, and the jetty with the boat at its end
        {
          ...GARDEN,
          name: 'uitkijk',
          zone: [-59.4, 8.2, -55.2, 12.6],
          ax: -58.2,
          az: 11.2,
          span: 10,
          rise: 0.27,
          ly: 1.2,
          fx: 0.55,
          fz: 0.6,
          side: SIDE
        },
        // (by the bench: from the side of the sea, past the station's fan, that would stand before her)
        {
          ...GARDEN,
          name: 'bankje',
          zone: [-58.8, 12.6, -54.6, 17],
          ax: -57.2,
          az: 14.4,
          span: 11,
          rise: 0.29,
          ly: 1.3,
          fx: 0.3,
          fz: 0.8,
          side: 0.8,
          yaw: 0
        },
        {
          ...GARDEN,
          name: 'boulevard',
          zone: [-58.8, 10, -55.2, 25.4],
          ax: -57.6,
          az: 15,
          span: 12,
          rise: 0.27,
          ly: 1.4,
          fx: 0.3,
          fz: 1,
          side: SIDE
        },
        {
          ...GARDEN,
          name: 'steiger',
          zone: [-62.6, 18.9, -58.6, 21.1],
          ax: -61.6,
          az: 19.6,
          span: 10,
          rise: 0.34,
          ly: 0.6,
          fx: 0.55,
          fz: 0.6,
          side: SIDE
        },
        // every ride its own picture, with nothing but its own planting and the sea behind it
        {
          ...GARDEN,
          name: 'kopjes',
          zone: [-47, -2, -37.2, 10.8],
          ax: -40.2,
          az: 6.6,
          span: 11,
          rise: 0.31,
          ly: 1.5,
          fx: 0.15,
          fz: 0.3,
          side: 6,
          yaw: 0
        },
        {
          ...GARDEN,
          name: 'zweefmolen',
          zone: [-37.2, -2, -24.4, 13.6],
          ax: -30.6,
          az: 8.4,
          span: 12.5,
          rise: 0.2,
          ly: 2.2,
          fx: 0.3,
          fz: 0.4,
          side: SIDE
        },
        {
          ...GARDEN,
          name: 'rad',
          zone: [-24.4, -2, -14.3, 14],
          ax: -19.2,
          az: 11.4,
          span: 12,
          rise: 0.24,
          ly: 2,
          fx: 0.4,
          fz: 0.4,
          side: SIDE
        },
        {
          ...GARDEN,
          name: 'ballenbak',
          zone: [-37, 19, -25.4, 26.4],
          ax: -31,
          az: 22.6,
          span: 13.2,
          rise: 0.46,
          ly: 1.05,
          fx: 0.55,
          fz: 0.6,
          side: SIDE
        },
        {
          ...GARDEN,
          name: 'meipaal',
          zone: [-25.4, 19, -14.3, 26.4],
          ax: -19,
          az: 23.4,
          span: 12,
          rise: 0.32,
          ly: 1,
          fx: 0.55,
          fz: 0.6,
          side: SIDE
        },
        {
          ...GARDEN,
          name: 'station',
          zone: [-55.4, -2, -47, 13],
          ax: -51.8,
          az: 8.6,
          span: 11.5,
          rise: 0.4,
          ly: 1.15,
          fx: 0.55,
          fz: 0.6,
          side: SIDE
        },
        // where the path to the swing ride begins: far enough back that the whole ride is in the picture
        {
          ...GARDEN,
          name: 'zweefpad',
          zone: [-37.2, 13.6, -24.6, 19],
          ax: -31,
          az: 15.6,
          span: 14.5,
          rise: 0.25,
          ly: 1.9,
          fx: 0.5,
          fz: 0.85,
          side: SIDE
        },
        // the wide way
        {
          ...GARDEN,
          name: 'tuin',
          zone: [-56, -2, -9.75, 27.5],
          ax: -26,
          az: 16.4,
          span: 13,
          rise: 0.3,
          ly: 1.3,
          fx: 0.7,
          fz: 0.7,
          ahead: 1,
          side: SIDE
        },
        { name: 'regenboog', span: 11.6, tall: 8, fy: 1, ly: 0.48, rise: 0.4, riseTall: 0.36 }
      ]
    };
  }
};
