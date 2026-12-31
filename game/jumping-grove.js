// Tap a crown to jump there. A second tap during a jump chooses the next landing.
export function jumpingGrove(S, mushrooms, tree) {
  const crowns = [...mushrooms, tree];
  const { girl } = S;
  let perch = null,
    flight = null,
    queued = null,
    compression = 0;
  function launch(to) {
    const distance = Math.hypot(to.x - girl.x, to.z - girl.z);
    const spring = perch?.rebound && !to.ground;
    const duration = spring
      ? perch.rebound + 0.065 * Math.max(0, to.height() - girl.lift)
      : 0.48 + 0.075 * distance + 0.07 * Math.abs(to.height() - girl.lift);
    flight = { to, x: girl.x, z: girl.z, h: girl.lift, t: 0, duration };
    if (distance > 0.01) girl.face = to.x < girl.x ? -1 : 1;
    girl.view = 'side';
    if (!spring) S.sfx.hop();
  }
  function choose(to) {
    if (S.playing() === toy) {
      if (flight || compression > 0) queued = to;
      else launch(to);
      return;
    }
    if (S.playing()) return;
    const start = () => {
      if (S.playing()) return;
      S.play(toy);
      girl.lift = girl.hop = girl.hopV = 0;
      launch(to);
    };
    if (Math.hypot(to.x - girl.x, to.z - girl.z) < 3.5) start();
    else S.walkThen(to.x, to.z + 1.05, start, 0.6);
  }
  function down() {
    const from = flight?.to || perch;
    if (!from || from.ground) return;
    const floor = { x: from.x, z: from.z + 1.12, height: () => 0, ground: true };
    choose(floor);
  }
  const toy = {
    shot: {
      ax: tree.x,
      az: tree.z + 2,
      fx: 0,
      fz: 0,
      ly: 2.15, // Keep the same vertical room for the treetop and the bouncing child.
      get span() {
        return (7.45 * innerWidth) / innerHeight;
      },
      get tall() {
        return Math.max(6.7, (7.45 * innerWidth) / innerHeight);
      },
      rise: 0.26,
      riseTall: 0.26
    },
    rate: 5,
    get off() {
      return perch && !flight?.to.ground && !queued?.ground ? down : null;
    },
    // (the hand taps on another crown than hers)
    tip: {
      at() {
        const c = crowns.find(q => q !== perch && q !== tree) || tree;
        return S.onScreen(c.x, c.height() * 0.82, c.z);
      }
    },
    lets: obj => crowns.some(c => c.tap === obj.userData.tap),
    touch(distance, sx, sy) {
      // A fingertip can miss the edge of a little cap.
      for (const c of crowns) {
        const [x, y] = S.onScreen(c.x, c.height() * (c === tree ? 0.54 : 0.82), c.z);
        if (Math.hypot(x - sx, y - sy) < 24) {
          choose(c);
          return true;
        }
      }
      // (beside them all: to the one nearest to the finger. Down she gets by the button)
      const far = c => (([x, y]) => Math.hypot(x - sx, y - sy))(S.onScreen(c.x, c.height(), c.z));
      choose(crowns.reduce((a, c) => (far(c) < far(a) ? c : a)));
      return true;
    },
    step(dt, inp) {
      if (inp.act || (!flight && (inp.x || inp.y))) down();
      if (!flight) {
        girl.lift = perch.height();
        // Ride the cap down, then spring off as it unfolds. A tap during
        // either half of the bounce chooses where the next arc lands.
        if (compression > 0 && (compression -= dt) <= 0) {
          launch(queued || perch);
          queued = null;
        }
        return;
      }
      const a = flight,
        b = a.to;
      a.t += dt;
      const k = Math.min(1, a.t / a.duration);
      girl.x = a.x + (b.x - a.x) * k;
      girl.z = a.z + (b.z - a.z) * k;
      girl.lift = a.h + (b.height() - a.h) * k + 4.9 * a.duration ** 2 * k * (1 - k);
      if (k < 1) return;
      flight = null;
      if (b.ground) {
        queued = perch = null;
        S.stopPlay();
        return;
      }
      perch = b;
      b.land();
      if (b.rebound) compression = 0.12;
      else if (queued) {
        launch(queued);
        queued = null;
      }
    },
    state: () => ({
      perch: crowns.indexOf(perch),
      jumping: !!flight && flight.to !== perch,
      bouncing: !!perch?.rebound && flight?.to === perch,
      targets: crowns.map(c => S.onScreen(c.x, c.height() * (c === tree ? 0.54 : 0.82), c.z))
    })
  };
  for (const c of crowns) {
    c.tap = () => choose(c);
    S.tap(c.obj, c.tap);
  }
  return { toy, state: toy.state };
}
