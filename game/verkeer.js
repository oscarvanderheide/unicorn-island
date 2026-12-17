// The traffic island's roads and everybody on them (set-verkeer.js). One road network as data: the set draws its slabs from
// it, the cars drive its lanes, her car turns where she pushes, a tap on a road finds the way there along it.
//   makeNet(nodes, edges)   nodes { name: [x, z, lit] }, edges [[from, to, [[x, z] ...]]] (centrelines, in the set's measure).
//                           Every edge has two lanes, one each way, on the right of the way they go (as at home)
//   loop(pts)               a closed lane by itself (the bike path, the train's track)
//   makeTraffic(net)        the drivers: each brakes for whoever stands or drives ahead of it on its way, waits at a red
//                           light and at a give-way junction until it is empty and its way out is free, and at a closed
//                           level crossing. Nobody ever bumps into anybody
// Positions are in the set's own measure; the set moves what it draws by its origin.

export const LANE = 0.45, // from a road's middle to a lane's
  ROAD = 1.8, // a road's width
  TRIM = 1.35; // how far from a junction's middle a lane ends (the stop line)
const DEC = 5, // how hard everybody brakes (steps per second, per second)
  ACC = 2.2;

/* ---------------- lines: points with their running length ---------------- */
export function measure(pts) {
  const cum = [0];
  for (let i = 1; i < pts.length; i++)
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1] };
}
/** where on line `L` one is after `s` of it: [x, z, hx, hz] (hx, hz: which way it goes there) */
export function pointAt(L, s) {
  const { pts, cum, len } = L;
  if (L.closed) s = ((s % len) + len) % len;
  else s = Math.max(0, Math.min(len, s));
  let lo = 0,
    hi = cum.length - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (cum[m] <= s) lo = m;
    else hi = m;
  }
  const a = pts[lo],
    b = pts[hi],
    d = cum[hi] - cum[lo] || 1,
    k = (s - cum[lo]) / d,
    hx = (b[0] - a[0]) / d,
    hz = (b[1] - a[1]) / d;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, hx, hz];
}
/** a smooth line through the points (Catmull-Rom), every `step` or so */
export function smooth(pts, step = 0.2, closed = false) {
  const n = pts.length,
    at = i => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]),
    raw = [];
  const spans = closed ? n : n - 1;
  for (let i = 0; i < spans; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)],
      m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < m; k++) {
      const t = k / m;
      raw.push(
        [0, 1].map(
          j =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
        )
      );
    }
  }
  if (!closed) raw.push(pts[n - 1]);
  return raw;
}
/** the line moved sideways by `d`: to the right of the way it goes (to the left for d < 0) */
export function offset(pts, d, closed = false) {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)],
      b = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      hx = (b[0] - a[0]) / l,
      hz = (b[1] - a[1]) / l;
    return [p[0] - hz * d, p[1] + hx * d];
  });
}
function cutLine(L, a, b) {
  const out = [pointAt(L, a).slice(0, 2)];
  for (let i = 0; i < L.pts.length; i++) if (L.cum[i] > a && L.cum[i] < L.len - b) out.push(L.pts[i]);
  out.push(pointAt(L, L.len - b).slice(0, 2));
  return out;
}
/** a bend from one point and way to another (a cubic curve), as a line */
function bend(p0, h0, p1, h1, k, n = 12) {
  const c0 = [p0[0] + h0[0] * k, p0[1] + h0[1] * k],
    c1 = [p1[0] - h1[0] * k, p1[1] - h1[1] * k],
    out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      u = 1 - t;
    out.push([0, 1].map(j => u * u * u * p0[j] + 3 * u * u * t * c0[j] + 3 * u * t * t * c1[j] + t * t * t * p1[j]));
  }
  return measure(out);
}

/* ---------------- the network ---------------- */
export function makeNet(nodeDefs, edgeDefs) {
  const nodes = {},
    lanes = [],
    edges = [];
  for (const [name, [x, z, lit]] of Object.entries(nodeDefs))
    nodes[name] = { name, x, z, lit: !!lit, out: [], in: [], busy: new Set(), phase: 0, t: 0 };
  for (const [a, b, pts] of edgeDefs) {
    const A = nodes[a],
      B = nodes[b],
      mid = measure(smooth([[A.x, A.z], ...pts, [B.x, B.z]]));
    const e = { a: A, b: B, mid, lanes: [] };
    edges.push(e);
    for (const dir of [1, -1]) {
      const line = dir > 0 ? mid.pts : [...mid.pts].reverse(),
        L = measure(offset(line, LANE)),
        cut = measure(cutLine(L, TRIM, TRIM));
      const lane = {
        id: lanes.length,
        kind: 'lane',
        edge: e,
        dir,
        from: dir > 0 ? A : B,
        to: dir > 0 ? B : A,
        ...cut,
        stops: []
      };
      const [, , hx, hz] = pointAt(lane, lane.len);
      lane.axis = Math.abs(hx) > Math.abs(hz) ? 'ew' : 'ns';
      lanes.push(lane);
      e.lanes.push(lane);
      lane.from.out.push(lane);
      lane.to.in.push(lane);
    }
    e.lanes[0].rev = e.lanes[1];
    e.lanes[1].rev = e.lanes[0];
  }
  const conns = new Map();
  /** the turn through a junction from the end of one lane to the start of the next */
  const conn = (a, b) => {
    const key = a.id + '>' + b.id;
    let c = conns.get(key);
    if (!c) {
      const [x0, z0, hx0, hz0] = pointAt(a, a.len),
        [x1, z1, hx1, hz1] = pointAt(b, 0),
        d = Math.hypot(x1 - x0, z1 - z0);
      c = { kind: 'conn', node: a.to, from: a, to: b, ...bend([x0, z0], [hx0, hz0], [x1, z1], [hx1, hz1], d * 0.45) };
      conns.set(key, c);
    }
    return c;
  };
  /** turning round on the spot, from one lane over to the other */
  const uturn = (lane, s) => {
    const [x0, z0, hx, hz] = pointAt(lane, s),
      s1 = Math.max(0, lane.rev.len - s - 0.6),
      [x1, z1, hx1, hz1] = pointAt(lane.rev, s1);
    return {
      kind: 'turn',
      from: lane,
      to: lane.rev,
      toS: s1,
      ...bend([x0, z0], [hx, hz], [x1, z1], [hx1, hz1], 0.9, 16)
    };
  };
  /** the nearest point on any lane: { lane, s, d } */
  const nearest = (x, z) => {
    let best = null;
    for (const L of lanes)
      for (let i = 1; i < L.pts.length; i++) {
        const [ax, az] = L.pts[i - 1],
          [bx, bz] = L.pts[i],
          ex = bx - ax,
          ez = bz - az,
          l2 = ex * ex + ez * ez || 1,
          k = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l2)),
          d = Math.hypot(ax + ex * k - x, az + ez * k - z);
        if (!best || d < best.d) best = { lane: L, s: L.cum[i - 1] + k * Math.sqrt(l2), d };
      }
    return best;
  };
  /** the way along the roads from a lane (at s) to another (at s1): the lanes to take after this one, or null */
  const route = (from, s0, to, s1) => {
    if (from === to && s1 >= s0) return [];
    const dist = new Map([[from, from.len - s0]]),
      prev = new Map(),
      open = [from];
    while (open.length) {
      open.sort((p, q) => dist.get(p) - dist.get(q));
      const L = open.shift();
      if (L === to && L !== from) break;
      for (const n of L.to.out) {
        if (n === L.rev) continue;
        const d = dist.get(L) + 1.5 + (n === to ? s1 : n.len);
        if (!dist.has(n) || d < dist.get(n)) {
          dist.set(n, d);
          prev.set(n, L);
          if (!open.includes(n)) open.push(n);
        }
      }
    }
    if (!prev.has(to)) return null;
    const way = [];
    for (let L = to; L !== from; L = prev.get(L)) way.unshift(L);
    return way;
  };
  return { nodes, edges, lanes, conn, uturn, nearest, route };
}
/** a closed lane by itself: no junctions on it (the bike path, the train's track) */
export function loop(pts, step = 0.2) {
  const sm = smooth(pts, step, true);
  const L = { kind: 'loop', ...measure([...sm, sm[0]]), stops: [] };
  L.closed = true;
  return L;
}

/* ---------------- the lights at a lit junction ---------------- */
// green one way, amber, all red a moment, then the other way. `hurry` (a tap on its button) shortens the green
const PHASES = [
  ['ns', 'g', 7],
  ['ns', 'a', 1.6],
  [null, 'r', 1.2],
  ['ew', 'g', 7],
  ['ew', 'a', 1.6],
  [null, 'r', 1.2]
];
export function lightOf(node, axis) {
  const [ax, c] = PHASES[node.phase];
  return ax === axis ? c : 'r';
}
function stepLights(node, dt) {
  node.t += dt;
  if (node.t >= PHASES[node.phase][2]) {
    node.t = 0;
    node.phase = (node.phase + 1) % PHASES.length;
    node.changed = true;
  }
}
export function hurry(node) {
  const p = PHASES[node.phase];
  if (p[1] === 'g') node.t = Math.max(node.t, p[2] - 1.2);
}

/* ---------------- everybody on wheels ---------------- */
// a vehicle: { seg (a lane, a turn through a junction, a turn round, a loop), s, v, vmax, len, want (null: drives on; a
// function giving the speed it wants), next (the lane after this one), lat (sideways off its lane: parked at the kerb) }
export function makeTraffic(net) {
  const all = [],
    peds = []; // who walks: { x, z, r }, filled by the set each frame (her, her unicorn, the geese)
  const T = { all, peds, net, closed: () => false };
  T.add = (o, seg, s) => {
    const v = {
      len: 1.3,
      vmax: 2.2,
      v: 0,
      lat: 0,
      latTo: 0,
      next: null,
      x: 0,
      z: 0,
      hx: 1,
      hz: 0,
      ...o,
      seg,
      s
    };
    if (seg.kind === 'lane' && !v.next) v.next = pick(v, seg);
    place(v);
    all.push(v);
    return v;
  };
  const pick = (v, lane) => {
    if (v.choose) return v.choose(lane);
    const outs = lane.to.out.filter(n => n !== lane.rev);
    return outs[Math.floor(Math.random() * outs.length)] || lane.rev;
  };
  const place = v => {
    const [x, z, hx, hz] = pointAt(v.seg, v.s);
    v.hx = hx;
    v.hz = hz;
    v.x = x - hz * v.lat;
    v.z = z + hx * v.lat;
  };
  /** the segment after this one, for a vehicle (without going there) */
  const after = (v, seg) => {
    if (seg.kind === 'loop') return null;
    if (seg.kind === 'lane') return v.next ? net.conn(seg, v.next) : null;
    if (seg.kind === 'turn') return seg.to;
    return seg.to;
  };
  /** a point `d` ahead of a vehicle along its way */
  const ahead = (v, d) => {
    let seg = v.seg,
      s = v.s + d;
    for (let k = 0; k < 3 && seg.kind !== 'loop' && s > seg.len; k++) {
      const n = after(v, seg);
      if (!n) return pointAt(seg, seg.len);
      s -= seg.len;
      if (seg.kind === 'turn') s += seg.toS;
      seg = n;
    }
    return pointAt(seg, s);
  };
  /** how far a vehicle may still go before it touches somebody */
  const room = v => {
    const back = v.len / 2;
    for (let d = back + 0.2; d < back + 4; d += 0.3) {
      const [px, pz] = ahead(v, d);
      for (const o of all) {
        if (o === v || o.ghost || (o.lat > 0.5 && v.lat < 0.3) || v.lat > 0.5) continue;
        if (o.track !== v.track && !v.seesAll && !o.seenByAll) continue;
        // (somebody's car is a stick from its back to its front)
        const ex = o.hx * o.len * 0.5,
          ez = o.hz * o.len * 0.5,
          ax = o.x - ex,
          az = o.z - ez,
          l2 = 4 * (ex * ex + ez * ez) || 1,
          k = Math.max(0, Math.min(1, ((px - ax) * 2 * ex + (pz - az) * 2 * ez) / l2)),
          dd = Math.hypot(ax + 2 * ex * k - px, az + 2 * ez * k - pz);
        if (dd < (o.wide || 0.5)) return d - back - 0.25;
      }
      for (const p of peds) if (Math.hypot(p.x - px, p.z - pz) < (p.r || 0.3) + 0.38) return d - back - 0.35;
    }
    return 99;
  };
  const stopLine = (v, lane) => lane.len - v.s - v.len / 2 + 0.25; // (its nose at the line, a little into the junction's square)
  /** may a vehicle at the end of its lane go on into the junction now */
  const mayEnter = (v, lane) => {
    const node = lane.to,
      dist = stopLine(v, lane);
    if (node.lit) {
      const c = lightOf(node, lane.axis);
      if (c === 'r') return false;
      if (c === 'a' && dist > (v.v * v.v) / (2 * DEC) + 0.15 && !v.going) return false;
    }
    if (v.going) return true;
    if (node.busy.size) return false;
    const out = v.next;
    if (out && all.some(o => o !== v && o.seg === out && o.s < v.len + 0.6 && o.lat < 0.5)) return false;
    return true;
  };
  T.step = dt => {
    for (const n of Object.values(net.nodes)) if (n.lit) stepLights(n, dt);
    for (const v of all) {
      if (v.frozen) continue;
      let want = v.want ? v.want(v) : v.vmax;
      // whoever is ahead
      const r = room(v);
      want = Math.min(want, Math.sqrt(2 * DEC * Math.max(0, r)));
      v.blocked = r < 1.2;
      // the stop line: red light, a busy junction, a closed crossing
      v.waiting = null;
      if (v.seg.kind === 'lane') {
        const d = stopLine(v, v.seg);
        if (d < 3.5) {
          if (mayEnter(v, v.seg)) {
            if (d < 0.8 && !v.going) {
              // (committed: the junction is hers from now, so nobody else starts across it)
              v.going = true;
              v.seg.to.busy.add(v);
            }
          } else {
            want = Math.min(want, Math.sqrt(2 * DEC * Math.max(0, d)));
            v.waiting = v.seg.to.lit ? 'light' : 'give';
          }
        }
      }
      for (const st of v.seg.stops || []) {
        let d = st.s - v.s;
        if (v.seg.kind === 'loop' && d < -v.seg.len / 2) d += v.seg.len;
        if (d > -0.05 && d < 4 && st.closed()) {
          want = Math.min(want, Math.sqrt(2 * DEC * Math.max(0, d)));
          v.waiting = 'train';
        }
      }
      if (v.lat > 0.3 && v.latTo === 0) want = Math.min(want, 0.8); // (pulling out from the kerb: slowly)
      // speed up gently, slow down as hard as it must
      if (want > v.v) v.v = Math.min(want, v.v + ACC * dt);
      else v.v = Math.max(want, v.v - Math.max(DEC, (v.v - want) * 8) * dt);
      if (v.v < 0.01) v.v = 0;
      v.lat += Math.sign(v.latTo - v.lat) * Math.min(Math.abs(v.latTo - v.lat), dt * 0.9 * (v.v > 0.1 ? 1 : 1.3));
      v.s += v.v * dt;
      v.dist = (v.dist || 0) + v.v * dt;
      // on to the next piece of the way
      for (let k = 0; k < 3 && v.seg.kind !== 'loop' && v.s >= v.seg.len; k++) {
        const seg = v.seg,
          rest = v.s - seg.len;
        if (seg.kind === 'lane') {
          if (!v.next) {
            v.s = seg.len;
            v.v = 0;
            break;
          }
          v.seg = net.conn(seg, v.next);
          v.going = false;
          seg.to.busy.add(v);
          v.s = rest;
        } else if (seg.kind === 'conn') {
          seg.node.busy.delete(v);
          v.seg = seg.to;
          v.s = rest;
          v.next = pick(v, v.seg);
          if (v.onLane) v.onLane(v.seg);
        } else if (seg.kind === 'turn') {
          v.seg = seg.to;
          v.s = seg.toS + rest;
          v.next = pick(v, v.seg);
          if (v.onLane) v.onLane(v.seg);
        }
      }
      if (v.seg.kind === 'loop') v.s = ((v.s % v.seg.len) + v.seg.len) % v.seg.len;
      place(v);
    }
  };
  T.uturn = v => {
    if (v.seg.kind !== 'lane' || v.s > v.seg.len - 0.3 || v.s < 0.2 || v.going) return false;
    const t = net.uturn(v.seg, v.s);
    v.seg.to.busy.delete(v);
    v.seg = t;
    v.s = 0;
    v.going = false;
    v.lat = 0;
    v.latTo = 0;
    return true;
  };
  T.room = room;
  T.ahead = ahead;
  return T;
}
