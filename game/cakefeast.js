// The feast at the long table (yardfeast.js), with the third cake on it, and again with every three new ones. A short film
// (docs/islands/wei.md, "The farm"):
//   call    the baker laughs and calls; the picture dips
//   walk    he stands behind his table, the flute player beside him plays, and the whole farm walks in
//   share   one after the other a slice flies from the cakes to each of them, and a straight wedge is gone from the cake for each
//   eat     the music stops, all bite at once, three times, and somebody burps
//   last    one slice is left: the piglet jumps onto the table and has it
//   dance   the flute plays faster, and all dance; the picture dips, and everybody is home again
// While they are at the table their own step rests (`has`, `with`, set-wei.js).
import { THREE } from './kit.js';
import { sliceCard } from './bakeui.js';
import { lipsOf } from './farmbits.js';
import { come, home } from './sister.js';

// who stands where, from the table's middle, and from how far out each walks in: behind the table and round its ends, the
// small ones in front, nobody between the camera and the cakes
const SEAT = {
  girl: [-2.05, 0.72],
  uni: [-2.75, 0.85],
  sister: [2.05, 0.72, 2.4, 1.2],
  baker: [0.05, -1.05],
  flute: [1.95, -1.05],
  farmer: [-1.85, -1.05, -2.4, -0.4],
  boys: [
    [-0.9, -1.0, -2.8, -1.2],
    [0.98, -1.0, 2.8, -1.4]
  ],
  ewe: [-3.65, 0.15, -2.4, 0.3],
  ewe2: [-2.95, -0.75, -1.8, -0.4],
  lamb: [-3.6, 1.1, -2.2, 0.5],
  cow: [-4.1, -1.15, -2.0, -0.4],
  calf: [3.1, 0.3, 1.8, 0.3],
  pig: [2.8, 1.15, 1.6, 0.8],
  pig2: [0.56, 1.2, 1.6, 1.6],
  peacock: [3.1, -0.6, 1.2, 1.0],
  donkey: [-4.75, -0.1, -1.6, 0.2],
  foal: [-4.75, 0.85, -1.6, 0.6],
  // (the hens have the crumbs)
  hen: [3.75, 0.95, 0.8, 0.4],
  hen2: [-0.56, 1.4, -2.4, 0.8]
};
const BEAT = 0.4,
  SHARE = 0.42;

/** o: { at: [x, z] the table (the world's measure), top, spots: [[x, y, z], ...] the cakes, cakes() -> what lies there,
 *  cut(i, n) a slice out of cake i, one of its n (none left: gone), clear() all eaten, baker, flute (folk.js), farmer, boys: [figures],
 *  herd: () => [[seat, figure, sound], ...], pig2 } */
export function cakeFeast(S, o) {
  const { girl, sfx } = S,
    [wx, wz] = o.at,
    at = new THREE.Vector3();
  let film = null,
    phase = null,
    t = 0,
    cast = [],
    left = 0,
    beat = 0,
    feasts = 0;
  // (one card a guest, drawn again for each feast as a slice of the cake it comes from)
  const slices = [];
  const slice = i => {
    if (slices[i]) return slices[i];
    const s = (slices[i] = { cake: { layers: [0], icing: 0, tops: [] }, k: 0 });
    const spec = sliceCard(s.cake);
    s.f = S.figure('taartpunt' + i, { ...spec, draw: (g, k) => sliceCard(s.cake).draw(g, k) });
    s.f.g.visible = false;
    s.f.act = () => s.f.setFrame(s.k);
    return s;
  };
  const put = (f, x, z) => {
    f.x = x;
    f.z = z;
    f.y = S.heightAt(x, z) ?? f.y;
    f.walking = false;
  };
  const toward = (f, x, z, v, dt) => {
    const dx = x - f.x,
      dz = z - f.z,
      d = Math.hypot(dx, dz);
    f.walking = d >= 0.06;
    if (!f.walking) return true;
    const s = Math.min(d, v * dt);
    f.x += (dx / d) * s;
    f.z += (dz / d) * s;
    if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
    return false;
  };
  const seat = (f, [x, z, ox = 0, oz = 0], say, act = true, v = 1.7) => {
    const c = { f, x: wx + x, z: wz + z, v, say, was: [f.x, f.z, f.face], in: x < 0 ? 1 : -1 };
    if (act) {
      c.act = f.act;
      f.act = tick => f.setFrame(c.frame ?? (f.walking ? 1 + (Math.floor(tick / 3) % 2) : 0));
    }
    f.lift = f.tilt = 0;
    f.poseName = null;
    put(f, c.x + ox, c.z + oz);
    f.face = c.in;
    cast.push(c);
    return c;
  };
  const gather = () => {
    cast = [];
    seat(girl, SEAT.girl, null, false);
    girl.view = 'side';
    const z = come(S, 'taartfeest', [wx + SEAT.sister[0] + SEAT.sister[2], wz + SEAT.sister[1] + SEAT.sister[3]]);
    if (z) seat(z, SEAT.sister, null, false).was = null;
    if (S.uni && !S.uni.away) {
      const c = seat(S.uni, SEAT.uni, () => sfx.neigh(), false);
      c.was = null;
      c.uni = true;
    }
    for (const [name, f, say] of o.herd()) seat(f, SEAT[name], say).pecks = name.startsWith('hen');
    o.boys.forEach((f, i) => {
      const c = seat(f, SEAT.boys[i]);
      // (their running drawings are the last two)
      f.act = tick => f.setFrame(f.walking ? 4 + (Math.floor(tick / 3) % 2) : 0);
      c.boy = true;
    });
    seat(o.farmer, SEAT.farmer).frame = 0;
    seat(o.baker, SEAT.baker).frame = 0;
    seat(o.flute.f, SEAT.flute, null, false).flute = true;
    seat(o.pig2, SEAT.pig2, () => sfx.squeak()).last = true;
    o.flute.gig('jacques');
  };
  const scatter = () => {
    o.flute.gig(null);
    for (const c of cast) {
      const { f } = c;
      if (c.act) f.act = c.act;
      f.lift = f.tilt = 0;
      f.floatY = undefined;
      f.walking = false;
      f.poseName = null;
      if (c.was) {
        put(f, c.was[0], c.was[1]);
        f.face = c.was[2];
      }
    }
    // (she stays by the table; her sister runs home from there)
    put(girl, wx + SEAT.girl[0], wz + SEAT.girl[1]);
    home(S, 'taartfeest', 1);
    for (const s of slices) s.f.g.visible = false;
    cast = [];
  };
  const go = p => {
    phase = p;
    t = 0;
    beat = 0;
  };
  /** in front of its mouth, where the mouth is drawn this moment */
  const mouth = f => {
    const [fx, fy] = lipsOf(f);
    f.mesh.updateWorldMatrix(true, false);
    f.mesh.localToWorld(at.set((fx - 0.5) * f.W, (1 - fy) * f.H, 0));
    return [at.x + (f.face || 1) * 0.1, at.y - 0.19, f.z + 0.08];
  };
  const crumbs = ([x, y, z], n = 4) => S.confetti(x, y + 0.15, z, ['#fbf3e6', '#e8c58f', '#f4a6c4'], n, undefined, 1.0);
  const eaters = () => cast.filter(c => !c.last && !c.pecks);
  const STEP = {
    call: () => t > 1.3 && (go('dark'), S.dip(() => (gather(), (film.shot = SHOT), go('walk')))),
    walk(dt) {
      let there = true;
      for (const c of cast)
        if (!toward(c.f, c.x, c.z, c.v, dt)) there = false;
        else c.f.face = c.in;
      if ((there && t > 2.2) || t > 7) {
        for (const c of cast) {
          put(c.f, c.x, c.z);
          c.f.face = c.in;
        }
        go('share');
      }
    },
    share() {
      const who = eaters();
      while (beat < who.length && t > 0.4 + beat * SHARE) {
        const c = who[beat],
          i = beat % 3,
          s = (c.slice = slice(beat));
        Object.assign(s.cake, o.cakes()[i]);
        s.k = 0;
        s.f.redress();
        s.from = o.spots[i];
        s.t0 = t;
        s.f.face = c.in;
        s.f.with = c.f;
        // (each cake in as many slices as there are who have some of it; one of the third stays, for the piglet)
        o.cut(i, Math.ceil((who.length - i) / 3) + (i === 2 ? 1 : 0));
        sfx.click();
        beat++;
      }
      if (t > 0.4 + who.length * SHARE + 1.3) {
        o.flute.gig('rest');
        go('eat');
      }
    },
    eat() {
      // a breath without music, and then all of them at once
      if (beat < 3 && t > 0.7 + beat * 0.85) {
        beat++;
        sfx.munch();
        for (const c of eaters()) {
          c.f.hopV = 1.1;
          crumbs(mouth(c.f));
          if (beat < 3) c.slice.k = beat;
          else {
            c.slice.f.g.visible = false;
            c.slice = null;
          }
        }
      }
      if (beat === 3 && t > 3.3) {
        beat = 4;
        sfx.burp();
        o.farmer.hopV = 1.6;
      }
      if (t > 4.4) go('last');
    },
    last(dt) {
      // the piglet has had none: up onto the table it goes, and what is left is his
      const c = cast.find(q => q.last),
        { f } = c,
        [x, y, z] = o.spots[2],
        k = Math.min(1, Math.max(0, (t - 0.5) / 0.75));
      if (!beat && t > 0.5) {
        beat = 1;
        c.say();
      }
      f.face = 1;
      f.x = c.x + (x - 0.52 - c.x) * k;
      f.z = c.z + (z + 0.12 - c.z) * k;
      const g0 = S.heightAt(c.x, c.z) ?? f.y;
      if (k > 0) f.floatY = g0 + (y - g0) * k + Math.sin(k * Math.PI) * 0.9;
      if (beat === 1 && t > 1.7) {
        beat = 2;
        o.cut(2, 1);
        sfx.munch();
        crumbs([x, y + 0.1, z + 0.1], 14);
        f.hopV = 1.4;
      }
      if (beat === 2 && t > 2.5) {
        beat = 3;
        c.say();
        sfx.giggle();
        for (const q of cast) if (!q.last) q.f.hopV = 1.6 + Math.random();
        S.confetti(x, y + 0.7, z, ['#f4a6c4', '#f8c6d8', '#f2c65c'], 10, S.heartGeo, 1.8);
      }
      if (t > 3.6) {
        o.flute.gig('dans');
        go('dance');
      }
    },
    dance() {
      // on the beat, the one half and then the other; every fourth beat they turn round
      const n = Math.floor(t / BEAT);
      if (n > beat) {
        beat = n;
        cast.forEach((c, i) => {
          if (c.f.kid) return;
          if ((i + n) % 2) c.f.hopV = 2.0;
          if (n % 4 === 0 && !c.flute) c.f.face *= -1;
          if (c.f === o.baker) c.frame = n % 4 < 2 ? 2 : 0;
        });
        if (n % 8 === 4) S.confetti(wx, o.top + 1.2, wz, ['#f4a6c4', '#f2c65c', '#8fc7d8'], 12, S.starGeo, 2.2);
      }
      for (const c of cast) {
        if (c.f.kid) c.f.flossT = 0.3;
        else if (!c.flute) c.f.tilt = Math.sin((t / BEAT) * Math.PI) * 0.09;
      }
      if (t > 10.5) {
        go('dark');
        S.dip(() => {
          scatter();
          o.clear();
          feasts++;
          film = phase = null;
          S.stopPlay();
        });
      }
    }
  };
  const SHOT = {
    ax: wx - 0.4,
    az: wz + 0.3,
    fx: 0,
    fz: 0,
    fy: 1,
    lag: 1,
    span: 9.9,
    tall: 7,
    rise: 0.34,
    riseTall: 0.44,
    ly: 0.6,
    yaw: 0,
    dof: 0.8,
    range: 2.4,
    min: 3
  };
  return {
    /** at the table now: its own step rests */
    has: f => cast.some(c => c.f === f),
    start() {
      film = { cinema: true, name: 'taartfeest', rate: 1, look: [wx, wz], step() {} };
      go('call');
      o.baker.hopV = 2.6;
      sfx.hello();
      S.play(film);
    },
    state: () => ({ phase, feasts, guests: cast.map(c => c.f.name), t: +t.toFixed(1) }),
    step(dt) {
      if (!film || phase === 'dark' || !phase) return;
      t += dt;
      if (S.uni && !S.uni.away) S.uni.stay = 2;
      STEP[phase]?.(dt);
      // the slices: over to the mouth in a bow, and there they stay
      for (const c of cast) {
        const s = c.slice;
        if (!s) continue;
        const [x, y, z] = mouth(c.f),
          k = phase === 'share' ? Math.min(1, (t - s.t0) / 0.8) : 1,
          [ax, ay, az] = s.from;
        s.f.x = ax + (x - ax) * k;
        s.f.z = az + 0.1 + (z - az - 0.1) * k;
        s.f.floatY = s.f.y = ay + 0.2 + (y - ay - 0.2) * k + Math.sin(k * Math.PI) * 0.6;
        s.f.g.visible = true;
      }
    }
  };
}
