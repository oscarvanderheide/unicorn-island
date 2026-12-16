// The west wing. Each station has its own carpet and a clear aisle across the front.
import { THREE, card, slab, blob, whiteEdge, PAPER } from './kit.js';
import { expose } from './radiograph.js';
import { cutout } from './cut.js';
import { KID, drawKid } from './kids.js';

const XRAY = -6.35, MARK = 0.026;
export function xrayFloor(S) {
  S.floorBox(MARK + 0.025 / 2, XRAY - 0.25, -1, XRAY + 0.25, -0.6);
}

export const westWing = 7.6;
const clamp = t => Math.max(0, Math.min(1, t));
const ease = t => clamp(t) ** 2 * (3 - 2 * clamp(t));
const cream = '#fff8e9',
  teal = '#549d9e',
  pink = '#ed88ab',
  plum = '#594962',
  honey = '#f5c45c';

export function ward(S, { put, box, P, hangFilm }) {
  const { girl, uni, sfx } = S,
    toys = {},
    spots = {},
    places = {};
  const group = (x, y, z, parent = S.root) => put(new THREE.Group(), x, y, z, parent);
  const block = (parent, x, y, z, w, h, d, c) => put(box(w, h, d, c), x, y, z, parent);
  function oval(parent, x, y, z, w, h, c, angle = 0) {
    const points = Array.from({ length: 24 }, (_, i) => [
      w * Math.cos((i * Math.PI) / 12),
      h * Math.sin((i * Math.PI) / 12)
    ]);
    const part = put(card(points, 0.025, P(c)), x, y, z, parent);
    part.rotation.z = angle;
    return part;
  }
  function heart(parent, x, y, z, size) {
    const h = group(x, y, z, parent);
    for (const d of [-1, 1]) oval(h, d * 0.26 * size, 0, 0, size * 0.45, size * 0.74, pink, -d * 0.63);
    return h;
  }
  const station = (x, col) => {
    S.root.add(slab(blob(x, -0.65, 1.18, 1.1, 227, 36, 0.025), 0.012, 0.012, P(col), whiteEdge));
    return group(x, 0, -0.8);
  };
  // Walk up together, then let one patient stand on the mark while the other watches.
  function visit(name, obj, duration, animate) {
    const x = obj.position.x,
      z = obj.position.z;
    const state = { visits: 0, t: 0, patient: null };
    toys[name] = { state: () => ({ ...state }) };
    spots[name] = [x, 1, z - 0.65];
    places[name] = [x, z + 0.9];
    const [wx, wz] = S.at([x, z]);
    S.tap(
      obj,
      () => {
        if (S.playing()) return;
        S.walkThen(
          wx,
          wz + 0.85,
          () => {
            if (S.playing()) return;
            const together = uni.g.visible && !uni.away;
            const pony = name === 'rontgen' && together && state.visits % 2 === 1;
            const patient = pony ? uni : girl;
            const actors = together ? [girl, uni] : [girl];
            const from = actors.map(f => [f.x, f.z]);
            let time = 0;
            state.patient = pony ? 'eenhoorn' : girl.kid;
            state.visits++;
            state.t = 0;
            if (together) uni.busy = true;
            const side = name === 'rontgen' ? -1 : 1;
            const measure = name === 'meetlat';
            S.play({
              cinema: true,
              rate: 2,
              touch: () => true,
              look: S.at([x + side * 0.18, z]),
              shot: {
                fx: 1,
                fz: 1,
                fy: 0,
                lag: 1,
                dof: 0.14,
                range: 4,
                yaw: 0,
                min: 2,
                span: Math.max(4.5, ((measure ? 4 : 2.85) * innerWidth) / innerHeight),
                tall: 3.7,
                ly: measure ? 0.81 : 0.33,
                rise: 0.12,
                riseTall: 0.18
              },
              step(dt) {
                time += dt;
                const q = ease(time / 0.85);
                actors.forEach((f, i) => {
                  const watch = f !== patient;
                  f.x = from[i][0] * (1 - q) + (wx + (watch ? side * 1.17 : 0)) * q;
                  f.z = from[i][1] * (1 - q) + (wz + (watch ? 0.65 : 0)) * q;
                  if (watch) f.z += 0.52 * Math.sin(q * Math.PI);
                  f.lift = 0.16 * Math.sin(q * Math.PI);
                  f.view = watch || pony ? 'side' : 'front';
                  f.face = watch ? -side : 1;
                });
                if (time < 0.85) return;
                const prev = state.t;
                state.t = Math.min(duration, time - 0.85);
                animate(state.t, patient, k => prev < k && state.t >= k, state.visits);
                if (state.t >= duration) {
                  state.patient = null;
                  S.stopPlay();
                }
              }
            });
          },
          0.32
        );
      },
      name
    );
  }

  // The travelling bar uncovers the X-ray from the top down, then rolls it up again.
  const scanner = station(XRAY, '#b3e4df');
  S.wall(XRAY, -1.69, 0.98, 0.32);
  block(scanner, 0, 1, -0.94, 1.99, 2, 0.28, cream);
  block(scanner, 0, 0.92, -0.77, 1.68, 1.72, 0.12, '#38607a');
  block(scanner, 0, 0.88, -0.69, 1.5, 1.55, 0.06, '#21384f');
  for (const d of [-1, 1]) {
    block(scanner, d * 0.93, 0.91, -0.32, 0.105, 1.82, 0.95, teal);
    block(scanner, d * 0.93, 0.92, 0.17, 0.045, 1.78, 0.035, cream);
    oval(scanner, d * 0.076, MARK, 0, 0.07, 0.2, teal).rotation.x = -Math.PI / 2;
  }
  heart(scanner, 0, 1.89, -0.73, 0.145);
  for (const d of [-1, 1]) oval(scanner, d * 0.74, 1.88, -0.73, 0.06, 0.06, d < 0 ? honey : teal);
  const bar = block(scanner, 0, 1.62, 0.29, 2.01, 0.11, 0.14, '#77caca');
  bar.userData.live = true;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 480;
  const texture = new THREE.CanvasTexture(cv);
  texture.colorSpace = THREE.SRGBColorSpace;
  const screen = put(
    new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: texture, fog: false })),
    0,
    0.8,
    0.21,
    scanner
  );
  screen.userData.live = true;
  screen.visible = false;
  const pulse = heart(scanner, 0, 0.45, 0.25, 0.07);
  pulse.userData.live = true;
  pulse.visible = false;
  visit('rontgen', scanner, 5, (t, f, cross) => {
    if (cross(0.1)) {
      expose(cv, f);
      texture.needsUpdate = true;
      sfx.click();
    }
    const q = ease((t - 0.3) / 1.65) - ease((t - 4.1) / 0.82);
    screen.visible = q > 0;
    screen.scale.y = Math.max(0.001, q);
    screen.position.y = 1.52 - 0.75 * q;
    texture.repeat.y = q;
    texture.offset.y = 1 - q;
    bar.position.y = 1.59 - 1.59 * q;
    const pony = f === uni;
    pulse.position.x = pony ? 0.05 : 0.045;
    pulse.position.y = pony ? 0.33 : (f.h - KID[f.kid].neck - 27) * 0.005 + 0.02;
    pulse.visible = t > 1.92 && t < 4.1;
    const beat = pony ? 0.48 : 0.72;
    pulse.scale.setScalar(1 + 0.45 * Math.max(0, Math.sin(((t - 2) * Math.PI * 2) / beat)));
    for (let i = 0; i < (pony ? 4 : 3); i++) if (cross(2 + i * beat)) sfx.heart(pony ? 1.5 : 1);
    if (cross(4.1)) hangFilm(cv);
    if (cross(4.85)) sfx.ding();
  });

  // A spotted measuring stick. The head follows the child up or down like a sliding ruler.
  const giraffe = station(-8.79, '#f8e6ab');
  S.wall(-8.79, -1.71, 0.78, 0.27);
  block(giraffe, -0.48, 1.12, -0.94, 0.42, 2.24, 0.1, honey);
  for (let i = 0; i < 17; i++) {
    block(giraffe, -0.33, i * 0.125 + 0.13, -0.86, i % 4 ? 0.09 : 0.19, 0.024, 0.04, plum);
    if (i % 2) oval(giraffe, -0.57, i * 0.125 + 0.13, -0.86, 0.085, 0.11, '#cc8041', i);
  }
  const head = group(-0.45, 2.24, -0.65, giraffe);
  head.userData.live = true;
  for (const d of [-1, 1]) {
    block(head, d * 0.14, 0.3, 0, 0.055, 0.28, 0.06, honey);
    oval(head, d * 0.14, 0.44, 0.04, 0.068, 0.064, '#ad684a');
    oval(head, d * 0.35, 0.21, 0, 0.16, 0.075, honey, d * 0.55);
  }
  oval(head, 0, 0, 0.06, 0.35, 0.33, honey);
  oval(head, 0, -0.14, 0.1, 0.32, 0.18, '#ffe7b5');
  for (const d of [-1, 1]) {
    oval(head, d * 0.14, 0.06, 0.11, 0.038, 0.05, plum);
    oval(head, d * 0.085, -0.13, 0.14, 0.025, 0.03, '#ad684a');
  }
  block(head, 0.48, -0.34, 0.29, 0.85, 0.055, 1.06, teal);
  visit('meetlat', giraffe, 4.2, (t, f, cross, n) => {
    const height = f.H - 0.19;
    const scale = 1 + (n % 2 ? 0.72 : -0.52) * (ease((t - 1.2) / 0.55) - ease((t - 2.85) / 0.54));
    f.g.scale.setScalar(scale);
    head.position.y = 2.24 + (height * scale + 0.34 - 2.24) * (ease(t / 0.85) - ease((t - 3.5) / 0.7));
    if (cross(0.85)) sfx.click();
    if (cross(1.2) || cross(2.85)) sfx.boing();
    if (cross(2)) sfx.giggle();
  });

  // The loose roll unwinds from the trolley and circles her like a ribbon.
  const cart = station(-11.17, '#f4cfda');
  S.wall(-11.17, -1.69, 1, 0.32);
  for (const d of [-1, 1]) {
    oval(cart, d * 0.74, 0.14, -0.72, 0.13, 0.13, plum);
    oval(cart, d * 0.74, 0.14, -0.68, 0.06, 0.06, cream);
  }
  block(cart, 0, 0.55, -0.91, 1.85, 0.66, 0.47, '#eb9eae');
  block(cart, 0, 0.91, -0.91, 1.99, 0.09, 0.54, cream);
  for (const d of [-1, 1]) {
    block(cart, d * 0.45, 0.55, -0.65, 0.82, 0.53, 0.05, '#ffd9cb');
    block(cart, d * 0.45, 0.7, -0.6, 0.23, 0.05, 0.07, '#b97183');
  }
  function roll(parent, x, y, z, r) {
    const spool = group(x, y, z, parent);
    for (const [i, c] of [cream, '#d7cdbf', cream, '#ac846a'].entries())
      oval(spool, 0, 0, i * 0.032, r * (1 - i * 0.22), r * (1 - i * 0.22), c);
    return spool;
  }
  for (const d of [-1, 1]) roll(cart, d * 0.64, 1.16, -0.83, 0.21);
  roll(cart, 0, 1.34, -0.83, 0.38);
  const patch = group(0, 2.12, -1.15, cart);
  patch.rotation.z = 0.38;
  block(patch, 0, 0, 0, 1.04, 0.42, 0.05, '#efa477');
  for (const d of [-1, 1]) {
    oval(patch, d * 0.52, 0, 0, 0.21, 0.21, '#efa477');
    for (const h of [-0.07, 0.07]) for (const x of [0.35, 0.51]) oval(patch, d * x, h, 0.04, 0.026, 0.026, '#b57152');
  }
  block(patch, 0, 0, 0.05, 0.41, 0.39, 0.035, cream);
  heart(patch, 0, 0, 0.09, 0.17);
  const flying = roll(cart, 0, 0, 0, 0.16);
  flying.userData.live = true;
  flying.visible = false;
  // During a turn of the roll two cropped cards meet at the ribbon. Keep the
  // actual doll's wardrobe and animation cache untouched until the final turn.
  const halves = [0, 1].map(() => {
    const map = new THREE.CanvasTexture(document.createElement('canvas'));
    map.colorSpace = THREE.SRGBColorSpace;
    const m = put(
      new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map, alphaTest: 0.5 })),
      0,
      0,
      0,
      cart
    );
    m.userData.live = true;
    m.visible = false;
    m.castShadow = true;
    return m;
  });
  visit('verband', cart, 3.8, (t, f, cross) => {
    const q = clamp((t - 0.2) / 2.45),
      a = q * 8 * Math.PI;
    const undo = S.closet.wearing('verband');
    const seam = undo ? 1 - q : q;
    flying.visible = t > 0.2 && t < 2.65;
    flying.position.set(0.42 * Math.sin(a), seam * f.H, 0.38 * Math.cos(a));
    if (cross(0.2)) {
      const plain = { ...f.wear };
      if (undo) delete plain.dress;
      for (const [i, m] of halves.entries()) {
        const wear = i ? { ...plain, dress: 'verband' } : plain;
        const map = m.material.map;
        map.image = cutout(f.w, f.h, g => drawKid(g, f.kid, { view: 'front', wear }), PAPER, 1.25);
        map.needsUpdate = true;
      }
    }
    if (t >= 0.2 && t < 2.65) {
      f.mesh.visible = false;
      for (const [i, m] of halves.entries()) {
        const height = i ? seam : 1 - seam,
          bottom = i ? 0 : seam;
        m.visible = height > 0;
        m.scale.set(f.W, height * f.H, 1);
        m.position.y = (bottom + height / 2) * f.H;
        m.material.map.repeat.y = height;
        m.material.map.offset.y = bottom;
      }
    }
    flying.rotation.z = -a;
    if (cross(0.2) || cross(0.81) || cross(1.42) || cross(2.03)) sfx.flutter();
    if (cross(2.65)) {
      for (const m of halves) m.visible = false;
      f.mesh.visible = true;
      S.closet.buy('verband');
      S.save();
      sfx.ding();
    }
  });
  return { toys, spots, places };
}
