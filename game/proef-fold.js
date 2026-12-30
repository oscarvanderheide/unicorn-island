// The tower's first room: stairs that fold. Every flight is a strip of folded card, two flights to one strip, as in a book with
// tabs: pull it, and one flight folds itself away while the other unfolds, step by step. The door is high up, and at the
// beginning she can come as far as the ledge before it: the last flight is missing. The answer lies back down again.
//   red: floor to 1, or 2 to 3 (its tab on the floor)     blue: 1 to 2, or 1 to 3     yellow: 3 to the door, or floor to 2 (both on 1)
// docs/islands/kasteel-nieuw/check.py: in none of the 32 ways it can stand is she stuck.
import { THREE } from './kit.js';
import { partCard } from './cardfield.js';
import * as D from './proef-cards3.js';
import { clamp, soft, mix } from './proef-kit.js';

export const NODES = { F: [-0.4, 0], 1: [-6.2, 1.9], 2: [0.9, 3.5], 3: [-5.0, 5.3], T: [5.9, 6.1] };
const Z = -1.45,
  COL = { red: ['#D9594C', '#F08A7C'], blue: ['#4F86BE', '#8DBCE6'], yellow: ['#E3A92F', '#F6D67E'] },
  // [from, to, the strip, which of its two, where it starts and ends]
  FLIGHTS = [
    ['F', '1', 'red', 0, [-1.5, 0], [-5.1, 1.9], 8],
    ['2', '3', 'red', 1, [0.0, 3.5], [-3.9, 5.3], 8],
    ['1', '2', 'blue', 0, [-5.1, 1.9], [-0.2, 3.5], 10],
    ['1', '3', 'blue', 1, [-7.1, 1.9], [-6.3, 5.3], 9],
    ['3', 'T', 'yellow', 0, [-3.8, 5.3], [4.7, 6.1], 14],
    ['F', '2', 'yellow', 1, [3.9, 0], [1.9, 3.5], 9]
  ],
  TABS = { red: ['F', 0.9, 1.0], blue: ['1', -7.35, 3.15], yellow: ['1', -5.6, 3.15] },
  START = { red: 1, blue: 0, yellow: 1 };

export function folding(S, K, H) {
  const { girl, uni, sfx, confetti, root } = S;
  // the ledges
  for (const [n, w] of [['1', 2.9], ['2', 2.5], ['3', 3.0], ['T', 2.8]]) {
    const [x, y] = NODES[n];
    const m = H.put(D.ledge(w), 0.85, x + (n === '3' ? -0.05 : 0), y - 0.82, -1.5);
    m.castShadow = false;
  }
  const doors = [false, true].map(o => {
    const m = H.put(D.smallDoor(o), 2.3, 6.2, 6.1, -2.45, { shadow: false, live: true });
    m.visible = !o;
    return m;
  });
  const light = H.glow(3.4, '#ffe2a0', 0.4);
  light.position.set(6.2, 7.2, -2.1);
  const rope = H.put(D.cord, 1.8, 7.75, 6.7, -2.3, { shadow: false, live: true });
  // where each flight goes, painted on the wall in its own colour: a row of small steps
  const marks = FLIGHTS.map(([, , c, , a, b, n]) => {
    const g = new THREE.Group(),
      mat = new THREE.MeshBasicMaterial({ color: COL[c][0], transparent: true, opacity: 0.2, depthWrite: false });
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.07), mat);
      m.position.set(mix(a[0], b[0], (i + 0.5) / n), mix(a[1], b[1], (i + 0.5) / n) - 0.12, -2.5);
      g.add(m);
    }
    g.userData.live = true;
    root.add(g);
    return mat;
  });
  const flights = FLIGHTS.map(([from, to, c, half, a, b, n]) => {
    const dx = (b[0] - a[0]) / n,
      dy = (b[1] - a[1]) / n,
      steep = Math.abs(dy) > Math.abs(dx),
      proto = partCard({ ...D.step(...COL[c]) }, 0.42),
      list = Array.from({ length: n }, (_, i) => {
        const m = i ? new THREE.Mesh(proto.geometry, proto.material) : proto;
        m.castShadow = true;
        m.customDepthMaterial = proto.customDepthMaterial;
        m.scale.set(steep ? 1.5 : Math.max(0.55, (Math.abs(dx) + 0.05) / 0.48), 1, 1);
        m.userData.live = m.userData.walkIn = true;
        root.add(m);
        return m;
      });
    return { from, to, c, half, a, b, n, list, k: START[c] === half ? 1 : 0 };
  });
  const out = { ...START },
    tabs = Object.entries(TABS).map(([c, [node, x, y]]) => {
      const m = H.put(D.tab(...COL[c]), 1.5, x, y, -2.2, { live: true });
      return { c, node, x, y, m, pull: 9, glow: 0 };
    });
  const lay = f => {
    // (folded: a small packet against the ledge it starts from. Step by step it comes out of it)
    f.list.forEach((m, i) => {
      const e = soft(0, 1, clamp(f.k * (f.n + 3) - i, 0, 3) / 3),
        t = ((i + 0.5) / f.n) * e;
      m.position.set(mix(f.a[0], f.b[0], t), mix(f.a[1], f.b[1], t + (0.5 / f.n) * e) - 0.42 + (1 - e) * 0.05, Z - 0.35 + i * 0.012 - (1 - e) * 0.5);
      m.rotation.z = (1 - e) * (i % 2 ? 0.05 : -0.05);
    });
  };
  flights.forEach(lay);

  /* ---------------- who is where ---------------- */
  let here = 'F',
    way = null, // the line she walks: { pts, s, to: [names], then }
    pulling = null,
    idle = 0,
    wrong = 0,
    pulls = 0,
    ropeT = 9,
    solved = false,
    zs = null;
  const open = f => out[f.c] === f.half,
    /** the way from one ledge to another over what is out now, or null */
    route = (a, b) => {
      const seen = { [a]: null },
        todo = [a];
      while (todo.length) {
        const n = todo.shift();
        if (n === b) break;
        for (const f of flights)
          if (open(f)) {
            const m = f.from === n ? f.to : f.to === n ? f.from : null;
            if (m && !(m in seen)) {
              seen[m] = [n, f];
              todo.push(m);
            }
          }
      }
      if (!(b in seen)) return null;
      const list = [];
      for (let n = b; seen[n]; n = seen[n][0]) list.unshift([n, seen[n][1]]);
      return list;
    },
    walk = (to, then) => {
      const r = route(here, to);
      if (!r) return false;
      const pts = [[girl.x, girl.y]];
      let at = here;
      for (const [n, f] of r) {
        const fwd = f.from === at;
        pts.push(fwd ? f.a : f.b, fwd ? f.b : f.a, NODES[n]);
        at = n;
      }
      if (to === 'F' && !r.length) pts.push(NODES.F);
      way = { pts, s: 0, len: H.long(pts), to, then };
      return true;
    },
    no = c => {
      sfx.note(196);
      wrong++;
      girl.hopV = 0;
      girl.face *= -1;
      for (const t of tabs) if (!c || t.c === c) t.glow = 1;
    },
    pull = t => {
      pulling = { t: 0, tab: t };
      pulls++;
      sfx.whirr();
    };
  /** a finger: a tab, a ledge, the door, or anywhere on the floor */
  const point = (cx, cy) => {
    const p = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, -1.8));
    if (!p) return true;
    if (way || pulling || solved) return true;
    idle = 0;
    const tb = tabs.map(t => [t, Math.hypot(p.x - t.x, p.y - (t.y + 0.55))]).sort((a, b) => a[1] - b[1])[0];
    if (tb[1] < 1.0) {
      const t = tb[0];
      if (here === t.node) pull(t);
      else if (!walk(t.node, () => pull(t))) no(t.c);
      return true;
    }
    const nd = Object.entries(NODES).filter(([n]) => n !== 'F').map(([n, [x, y]]) => [n, Math.hypot((p.x - x) * 0.75, p.y - y - 0.6)]).sort((a, b) => a[1] - b[1])[0];
    let to = nd[1] < 1.5 ? nd[0] : p.y < 1.6 ? 'F' : null;
    if (!to) {
      // (on a flight: to its far end)
      let best = 0.8;
      for (const f of flights)
        if (open(f))
          for (let i = 0; i <= 10; i++) {
            const d = Math.hypot(p.x - mix(f.a[0], f.b[0], i / 10), p.y - mix(f.a[1], f.b[1], i / 10) - 0.3);
            if (d < best) {
              best = d;
              to = f.from === here ? f.to : f.from;
            }
          }
    }
    if (!to || to === here) return true;
    if (!walk(to)) {
      no();
      // (the flights that would come there show where they go)
      flights.forEach((f, i) => {
        if (f.to === to || f.from === to) marks[i].hot = 1;
      });
    }
    return true;
  };
  const place = (f, back) => {
    if (way) {
      const [x, y, face] = H.along(way.pts, Math.max(0, way.s - back));
      H.set(f, x, y, Z + 0.25 + back * 0.12, way.s > back && way.s < way.len + back, face || f.face);
    }
  };
  const toy = {
    name: 'vouwtrap',
    rate: 1.4,
    look: [0, 0],
    shot: H.shot(0),
    touch: (d, cx, cy) => point(cx, cy),
    step(dt, q) {
      uni.busy = true;
      const z = K.sis();
      idle += dt;
      if (way) {
        way.s += 3.0 * dt;
        if (K.every(0.34, K.time(), dt)) sfx.knock?.();
        place(girl, 0);
        if (way.s > 1.15) place(z, 1.15);
        if (way.s >= way.len + 0.01) {
          here = way.to;
          const then = way.then,
            [nx, ny] = NODES[here];
          zs = { x: z.x, y: z.y, to: [nx - 0.95 * (here === '3' || here === '1' ? -1 : 1), ny], pts: way.pts, s: way.s, len: way.len };
          way = null;
          H.set(girl, nx, ny, Z + 0.25, false, girl.face);
          then?.();
          if (here === 'T') top();
        }
      } else if (zs) {
        // (her sister comes the last bit and stands beside her)
        zs.s += 3 * dt;
        const [x, y, face, end] = H.along(zs.pts, zs.s - 1.15);
        if (!end && zs.s - 1.15 < zs.len - 1.0) H.set(z, x, y, Z + 0.4, true, face);
        else {
          H.set(z, z.x, zs.to[1], Z + 0.4, false, Math.sign(girl.x - z.x) || 1);
          zs = null;
        }
      }
      if (pulling) {
        const p = pulling,
          t = (p.t += dt),
          tb = p.tab;
        girl.view = 'back';
        girl.poseName = t < 0.75 ? 'up' : null;
        if (K.at(0.45, t - dt, dt)) {
          sfx.squeak();
          out[tb.c] = 1 - out[tb.c];
          tb.pull = 0;
        }
        if (t > 0.5 && t < 1.7 && K.every(0.1, t, dt)) sfx.click();
        if (K.at(1.75, t - dt, dt)) {
          sfx.thud(0.6);
          const f = flights.find(q2 => q2.c === tb.c && open(q2));
          confetti(f.b[0], f.b[1], Z + 0.3, [COL[tb.c][1], '#fcf8f1'], 9, S.bitGeo, 1.6);
          sfx.note(tb.c === 'red' ? 523 : tb.c === 'blue' ? 587 : 659);
        }
        if (t > 1.9) {
          pulling = null;
          girl.view = 'side';
        }
      } else if (!way && q && !solved) {
        // arrows and the stick: the flight that goes most that way; the button pulls the nearest tab
        if (q.act) {
          const t = tabs.filter(b => b.node === here).sort((a, b) => b.pull - a.pull)[0];
          if (t) pull(t);
        } else if (q.x || q.y) {
          const [hx, hy] = NODES[here];
          let best = 0.45,
            to = null;
          for (const f of flights)
            if (open(f) && (f.from === here || f.to === here)) {
              const n = f.from === here ? f.to : f.from,
                [x, y] = NODES[n],
                d = Math.hypot(x - hx, y - hy),
                k = ((x - hx) * q.x - (y - hy) * q.y * 1.6) / d;
              if (k > best) {
                best = k;
                to = n;
              }
            }
          if (to) walk(to);
        }
      }
      help(dt);
    }
  };
  /** nothing happens for a while: the two halves of a strip shine together; later her sister looks at the yellow tab */
  const help = dt => {
    if (solved) return;
    const z = K.sis();
    if (idle > 11 || wrong >= 2) {
      const at3 = here === '3',
        c = at3 || pulls === 0 || !open(flights[4]) ? 'yellow' : null;
      if (c) {
        tabs.find(t => t.c === c).glow = 1;
        flights.forEach((f, i) => f.c === c && (marks[i].hot = 1));
      } else marks[4].hot = 1;
      sfx.note(880);
      if (!way && !pulling) {
        z.poseName = 'wijs';
        z.face = Math.sign((c ? TABS.yellow[1] : 5) - z.x) || 1;
        setTimeout(() => (z.poseName = null), 1800);
      }
      idle = 3;
      wrong = 0;
    }
  };
  /** up there: one pull at the golden cord, and all of the stairs come out at once, for the baby too */
  const top = () => {
    solved = true;
    S.stopPlay();
    const z = K.sis();
    let s = 0;
    const path = [[uni.x, 0], [3.9, 0], [1.9, 3.5], [0.9, 3.5], [0, 3.5], [-3.9, 5.3], [-3.8, 5.3], [4.7, 6.1]],
      len = H.long(path),
      still = () => {
        H.set(girl, NODES.T[0], 6.1, Z + 0.25, false);
        H.set(z, NODES.T[0] - 1, 6.1, Z + 0.4, false);
      };
    K.play({ rate: 1.2 }, [
      [2.2, (dt, t, a) => {
        if (a) K.look(0, 0, H.shot(0));
        still();
        girl.face = z.face = -1;
        if (K.at(0.5, t, dt)) sfx.neigh();
        if (K.at(0.6, t, dt)) uni.hopV = 2.4;
      }],
      [1.6, (dt, t, a) => {
        still();
        if (a) ropeT = 0;
        girl.face = 1;
        girl.poseName = t > 0.2 && t < 1.1 ? 'up' : null;
        if (K.at(0.6, t, dt)) {
          sfx.ding();
          all = true;
        }
      }],
      [1.3, (dt, t) => {
        still();
        girl.face = -1;
        if (K.every(0.09, t, dt)) sfx.click();
        if (K.at(1.1, t, dt)) sfx.chime();
      }],
      [null, (dt, t) => {
        still();
        s += 4.3 * dt;
        const [x, y, face] = H.along(path, s);
        H.set(uni, x, y, Z + 0.3, s < len, face);
        if (K.every(0.3, t, dt)) sfx.knock?.();
        return s >= len;
      }],
      [1.3, (dt, t, a) => {
        still();
        if (a) {
          uni.hopV = 2;
          sfx.giggle();
        }
        if (K.at(0.6, t, dt)) {
          doors[0].visible = false;
          doors[1].visible = true;
          sfx.door(true);
        }
      }],
      [1.9, (dt, t) => {
        // in at the door, one after the other
        [z, girl, uni].forEach((f, i) => {
          const k = clamp((t - i * 0.42) / 0.8, 0, 1);
          f.x = mix([NODES.T[0] - 1, NODES.T[0], 4.7][i], 6.25, k);
          f.z = mix(Z + 0.3, -2.38, k);
          f.view = f === uni ? 'back' : 'back';
          f.floatY = f.y = 6.1;
          K.walks(f, k > 0 && k < 1);
          if (k >= 1) f.g.visible = false;
        });
      }],
      ...H.climb('kantel')
    ], () => H.arrive('kantel'));
  };
  let all = false;
  return {
    info: () => ({ here, out: Object.values(out).join(''), pulls, solved, walks: !!way }),
    enter() {
      here = 'F';
      const z = K.sis();
      H.set(girl, ...NODES.F, Z + 0.25, false, 1);
      H.set(z, NODES.F[0] - 1.1, 0, Z + 0.4, false, 1);
      K.put(uni, 2.3, -0.5);
      uni.face = 1;
      S.play(toy);
    },
    point,
    step(dt) {
      for (const [i, f] of flights.entries()) {
        const want = all || open(f) ? 1 : 0;
        if (f.k !== want) {
          f.k = want ? Math.min(1, f.k + dt / 1.15) : Math.max(0, f.k - dt / 0.8);
          lay(f);
        }
        const m = marks[i];
        m.hot = Math.max(0, (m.hot || 0) - dt / 2.4);
        m.opacity = 0.3 * (1 - f.k) + 0.7 * m.hot * (0.6 + 0.4 * Math.sin(K.time() * 9));
      }
      for (const t of tabs) {
        t.pull += dt;
        t.glow = Math.max(0, t.glow - dt / 2);
        const can = t.node === here && !way && !pulling,
          d = 0.55 * soft(0, 0.12, t.pull) * soft(1.1, 0.5, t.pull);
        t.m.position.y = t.y - d;
        t.m.rotation.z = Math.sin(K.time() * 2.1 + t.x) * (can ? 0.07 : 0.025) + Math.sin(K.time() * 17) * 0.09 * t.glow;
        t.m.scale.setScalar(1 + 0.1 * t.glow);
      }
      ropeT += dt;
      rope.position.y = 6.7 - 0.5 * soft(0.3, 0.6, ropeT) * soft(1.2, 0.8, ropeT);
      light.material.opacity = 0.34 + 0.1 * Math.sin(K.time() * 1.9);
      if (!solved && Math.abs(uni.x - 2.3) < 1 && K.every(4.5, K.time(), dt)) uni.face *= -1;
    }
  };
}
