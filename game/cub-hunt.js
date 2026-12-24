import { hedge, tree, cub, partyCub, BALLOON, flossCart, ladder } from './biscuit-cards.js';

// The honey bear's three cubs are hiding round the clearing (Oscar, on the first try: "the game to find the three baby
// bears is way too easy it requires no exploration or thinking or wondering at all"). Nothing points the way. Each hides
// somewhere real and gives itself away only to who looks: one of three bushes giggles and shows an ear, one cub peeks
// out from behind one of the grove's trees, and one has fallen asleep in the floss on the bears' handcart beside the lane, which
// the bear's own picture does not show: she has to walk back. Tapping the wrong bush or tree still answers (a rustle, petals); a
// child who is stuck long gets bigger peeks and louder giggles. They can be found in any order, even before she has met
// the bear: a found cub runs home to him by itself.
// (Oscar, 2026-12-18: "the small bears in the starting area should only reveal themselves after having interacted with the
// crying bear": until she has met him they are not there; cubs found before that in an older game stay home)
// (Oscar, 2026-12-22: "I don't think there should be water in the starting area ... we rode with a boat over the ocean ...
// So the third cup could hide somewhere else". It slept on a doughnut ring in a pond here, and with it home she could paddle
// about in the ring; the pond and the ring went, the cart stands there now)
// Each was at work for the party (docs/islands/regenboog-party-plan.md, beat 1) and is found with it: the pink one tangled in the
// bunting, the mint one with four hats down over its eyes, the lilac one asleep on a balloon that rises and sinks as it breathes.
export function cubHunt(S, { prop, wall, ox, oz, burst, coats }) {
  const { girl, gear, sfx } = S;
  const mask = () => gear.cubMask ?? (1 << (gear.cubsHome || 0)) - 1;
  const home = i => !!(mask() & (1 << i));
  // where each cub stands next to its father when it gets home (he is at 0.85, 2.54)
  const slot = i => [1.71 + i * 0.73, 2.85 + i * 0.13];
  let time = 0,
    ready = false,
    run = null,
    idle = 0,
    wasE = false,
    wasP = false;
  const near = (x, z, r) => Math.hypot(girl.x - ox - x, girl.z - oz - z) < r;
  // a tap: she walks over, then it happens (any time, also while the cubs are not hinting yet)
  function bind(node, x, z, go) {
    node.userData.mobileTarget = node.userData.tapWhenVisible = true;
    S.tap(node, () => {
      if (!node.visible || S.playing()) return;
      S.walkThen(
        ox + x,
        oz + z,
        () => {
          if (node.visible && !S.playing() && near(x, z, 1.4)) go();
        },
        1.15
      );
    });
  }
  const babies = coats.map((c, i) => prop(i < 2 ? partyCub(c, ['flags', 'hats'][i]) : cub(c, false, 0.84), 0, 0));
  babies.forEach(b => (b.visible = false));
  function found(i, from, land) {
    if (home(i) || run || !gear.metCub) return;
    run = { i, from, land, t: 0 };
    idle = 0;
    sfx.giggle();
    burst(from[0], from[1] + 0.5, from[2], 10);
  }

  // ---- the west: three bushes in a row; the cub is in the one furthest from the bear, nearest the rainbow
  const bushAt = [
    [-14.8, 3.3],
    [-11.8, 3.65],
    [-8.8, 3.2]
  ];
  const bushes = bushAt.map(([x, z], i) => prop(hedge(1.6, i === 1), x, z));
  const shake = [0, 0, 0];
  // the cub crouches behind the first bush; only its ears come up over it
  const ears = prop(partyCub(coats[0], 'flags'), -15, 3.05);
  bushes.forEach((b, j) => {
    const [x, z] = bushAt[j];
    bind(b, x, z + 1.25, () => {
      shake[j] = 0.8;
      sfx.rustle();
      if (j === 0 && !home(0)) found(0, [x - 0.2, 0.5, z - 0.25], [x + 0.6, z + 1.9]);
      else burst(x, 1.1, z, 4);
    });
  });

  // ---- the east: three candy-floss trees round the grape jelly on the grove's lawn; the cub sits up in the middle one and
  // leans out from behind its crown now and then
  const treeAt = [
    [9.5, 5.5],
    [13.1, 3.9],
    [16.3, 5.8]
  ];
  const trees = treeAt.map(([x, z], j) => prop(tree([3.9, 4.3, 3.6][j], ['#8cceb2', '#f3a5bf', '#a5cec7'][j]), x, z));
  // (the floss picker's ladder leans on the first tree, its basket at its foot: biscuit-gate.js)
  prop(ladder(), treeAt[0][0] - 0.62, treeAt[0][1] + 0.12).rotation.z = -0.2;
  const perch = [treeAt[1][0], 1.95, treeAt[1][1] - 0.4];
  const peeker = prop(partyCub(coats[1], 'hats'), perch[0], perch[2], perch[1]);
  const sway = trees.map(() => 0);
  trees.forEach((t, j) => {
    const [x, z] = treeAt[j];
    bind(t, x + 0.5, z + 1.3, () => {
      sway[j] = 1;
      sfx.rustle();
      burst(x, 2.9, z + 0.3, 7);
      if (j === 1 && !home(1)) found(1, [perch[0] - 1.3, perch[1], perch[2] + 0.5], [x - 1.4, z + 1.8]);
    });
  });

  // ---- the south of the lane: the bears' handcart, heaped with the candy floss they came to pick, and a cub asleep in the heap.
  // The heap goes up and down with its snoring, and at the top of each breath two ears show
  const cartAt = [-7.9, 9.7],
    beside = [cartAt[0] - 1.5, cartAt[1] + 0.15]; // (where she comes to stand)
  const cart = prop(flossCart(), cartAt[0], cartAt[1]);
  wall(cartAt[0], cartAt[1], 0.95, 0.22);
  const sleeper = prop(partyCub(coats[2], 'balloon'), cartAt[0] - 0.12, cartAt[1] - 0.1);
  let jig = 0,
    wake = -1, // (she has shaken the heap: it comes up out of it, still half asleep, and then it is found)
    snoring = 0,
    puffs = 0;
  const rummage = () => {
    jig = 1;
    puffs++;
    sfx.rustle();
    burst(cartAt[0], 1.3, cartAt[1] + 0.1, 8);
    if (gear.metCub && !home(2) && run?.i !== 2 && wake < 0) wake = 0;
    else sfx.boing();
  };
  for (const o of [cart, sleeper]) bind(o, ...beside, rummage);

  function step(dt, on) {
    time += dt;
    ready = on;
    // (the half minute counts only while the cubs are being looked for)
    if (ready) idle += dt;
    // a child who has looked a long while without finding one gets louder, longer hints
    const stuck = idle > 30,
      period = stuck ? 3.6 : 6.5,
      peek = (i, len) => {
        const k = (time + i * 2.1) % period;
        return ready && k < len ? Math.sin((Math.PI * k) / len) : 0;
      };

    // west
    const e = home(0) || run?.i === 0 ? 0 : peek(0, stuck ? 2 : 1.3);
    ears.visible = !!gear.metCub && !home(0) && run?.i !== 0;
    ears.position.y = -0.3 + (stuck ? 1.4 : 1.1) * e;
    if (e > 0 && !wasE && near(-13, 3.5, stuck ? 16 : 10)) sfx.giggle();
    wasE = e > 0;
    bushes.forEach((b, j) => {
      shake[j] = Math.max(0, shake[j] - dt);
      const tell = j === 0 && e > 0.3;
      b.rotation.z = shake[j] > 0 || tell ? 0.07 * Math.sin(time * 16) * (tell ? e : 1) : 0;
    });

    // east
    const p = home(1) || run?.i === 1 ? 0 : peek(1, stuck ? 2.4 : 1.6);
    peeker.visible = !!gear.metCub && !home(1) && run?.i !== 1;
    peeker.position.x = perch[0] - 1.5 * p;
    peeker.rotation.z = 0.25 * p;
    if (p > 0 && !wasP && near(perch[0], perch[2] + 1.5, stuck ? 16 : 10)) sfx.giggle();
    wasP = p > 0;
    trees.forEach((t, j) => {
      sway[j] = Math.max(0, sway[j] - dt * 1.2);
      t.rotation.z = 0.05 * sway[j] * Math.sin(time * 12);
    });

    // south
    jig = Math.max(0, jig - dt * 1.1);
    const sleeping = !!gear.metCub && !home(2) && run?.i !== 2;
    snoring += dt / (stuck ? 2.6 : 4);
    if (snoring >= 1) {
      snoring -= 1;
      if (sleeping && wake < 0 && near(cartAt[0], cartAt[1], stuck ? 14 : 8)) sfx.snore();
    }
    // (in slowly, held a little, and out again)
    const breath = sleeping ? Math.sin(Math.PI * Math.min(1, snoring / 0.6)) : 0,
      out = wake < 0 ? 0 : Math.min(1, Math.max(0, (wake - 0.35) / 0.8));
    cart.scale.y = 1 + 0.045 * breath + 0.06 * jig * Math.sin(time * 15);
    cart.rotation.z = 0.02 * jig * Math.sin(time * 12);
    sleeper.visible = sleeping;
    // (the balloon under it lifts it out of the heap)
    sleeper.position.y = 0.3 - BALLOON + (stuck ? 1.55 : 1.4) * breath * (1 - out) + 1.55 * out * out * (3 - 2 * out);
    sleeper.rotation.z = 0.12 * Math.sin(time * 5) * out;
    if (wake >= 0) {
      wake += dt;
      if (!sleeping) wake = -1;
      else if (wake > 1.7 && !run) {
        // (the balloon bursts under it, and off it goes)
        wake = -1;
        sfx.pop?.();
        burst(sleeper.position.x, sleeper.position.y + 0.3, sleeper.position.z + 0.1, 14);
        found(
          2,
          [sleeper.position.x, sleeper.position.y + BALLOON, sleeper.position.z],
          [cartAt[0] + 1.5, cartAt[1] - 2.6]
        );
      }
    }

    // a found cub: a leap out of its hiding place, then it hops all the way home to its father
    if (run) {
      const { i, from, land } = run,
        b = babies[i],
        [hx, hz] = slot(i);
      run.t += dt;
      const t = run.t,
        leap = Math.min(1, t / 0.9),
        legs = Math.hypot(hx - land[0], hz - land[1]),
        // (caught: it stands there a moment with its flags or its hats, and only then runs)
        stays = i < 2 ? 2.7 : 1.1,
        k = Math.min(1, Math.max(0, (t - stays) / (legs / 3.2)));
      b.visible = true;
      b.rotation.z = i < 2 && t > 1.1 && k === 0 ? 0.13 * Math.sin((t - 1.1) * 11) * Math.min(1, (stays - t) * 2) : 0;
      if (t < 0.9 || k === 0) {
        b.position.set(
          from[0] + (land[0] - from[0]) * leap,
          from[1] * (1 - leap) + Math.sin(leap * Math.PI) * 1.2,
          from[2] + (land[1] - from[2]) * leap
        );
        if (t >= 0.9 && t - dt < 0.9) sfx.boing();
      } else
        b.position.set(
          land[0] + (hx - land[0]) * k,
          Math.abs(Math.sin(k * legs * 1.6)) * 0.35,
          land[1] + (hz - land[1]) * k
        );
      if (k === 1) {
        gear.cubMask = mask() | (1 << i);
        gear.cubsHome = [0, 1, 2].filter(home).length;
        run = null;
        b.visible = false;
        sfx.note([523, 659, 784][i]);
        S.save();
      }
    }
  }
  return {
    home,
    step,
    state: () => ({
      mask: gear.cubMask,
      returning: run?.i,
      ready,
      puffs,
      ears: +(sleeper.visible ? sleeper.position.y - 0.3 + BALLOON : 0).toFixed(2),
      cart: cartAt,
      waking: wake >= 0,
      idle: Math.round(idle),
      peek: [
        +ears.position.y.toFixed(2),
        +(perch[0] - peeker.position.x).toFixed(2),
        ears.visible,
        peeker.visible,
        +time.toFixed(1)
      ]
    })
  };
}
