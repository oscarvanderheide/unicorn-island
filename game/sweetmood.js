// What a sweet from the sweet works (sweetworks.js) does to who ate it, outside on the island: her, her baby and the big bear.
//   colour      hair, coat or fur takes it, until the next sweet (hers goes with her clothes: S.closet.sweet)
//   air         floats, higher with more air, and sinks after about ten seconds
//   length      tall for a moment, and springs back
//   chocolate   round the mouth, licked off after about eight
import { E, U, piece, ink } from './cut.js';
import { standCard } from './cardfield.js';
import { airUp } from './lift.js';

const AIR = 10,
  LONG = 6,
  CHOC = 8;
const BEARD = {
  w: 60,
  h: 40,
  draw(g) {
    piece(g, '#8f5a43', U(E(30, 15, 24, 9), E(16, 24, 8, 9), E(31, 27, 8, 9), E(45, 23, 8, 9)), 0.4);
    ink(g, '#4a2320', E(30, 14, 8, 2.4));
  }
};
// the bear in a colour is his pale drawing, tinted (gummy.js: calm, happy, hugging)
const PALE = { 0: 12, 1: 13, 8: 14 };
// where the chocolate goes on the baby's drawing, side on (figures.js: her muzzle)
const MOUTH = [193, 113, 0.12];
const mix = (a, b, k) => a + (b - a) * k;

/** bear: the big gummy bear's figure */
export function sweetMood(S, bear) {
  const now = new Map(); // who -> what is still at work
  let pale = false;
  const draw = bear.setFrame;
  bear.setFrame = (i, v) => {
    draw(pale ? (PALE[i] ?? i) : i, v);
    // (whoever asks which face he has gets the one that was asked for)
    bear.frame = i;
  };
  const who = id => (id === 'girl' ? S.girl : id === 'baby' ? S.uni : bear);
  /** the drawing's paper under coloured light: `how` much of the colour */
  const tint = (f, c, how) => {
    if (c) f.mat.color.setRGB(...c.map(v => mix(1, v / 255, how))).convertSRGBToLinear();
    else f.mat.color.set('#ffffff');
  };
  // the chocolate on the baby and the bear: a small card on the drawing (hers is in her own: kids.js), only seen side on for the baby
  const beard = (f, px, py, high) => {
    const m = standCard(BEARD, high, 2);
    m.castShadow = false;
    m.position.set((px / f.w - 0.5) * f.W, (1 - py / f.h) * f.H - high, 0.03);
    m.visible = false;
    f.mesh.add(m);
    return m;
  };
  const beards = { bear: beard(bear, 150, 137, 0.38) };
  const wear = q => S.closet.sweet({ ...(q.verf ? { verf: q.verf } : {}), ...(q.choc > 0 ? { baard: 1 } : {}) });

  return {
    /** they come out: what each of them ate last (sweetworks.js) */
    take(ate) {
      for (const a of ate) {
        const f = who(a.id);
        if (!f) continue;
        const q = {
          f,
          id: a.id,
          verf: a.verf,
          tint: a.tint,
          air: a.air > 0.2 ? AIR : 0,
          high: 0.35 + 0.45 * a.air,
          long: a.len > 0.4 ? LONG : 0,
          much: 0.42 * Math.min(1, a.len / 1.7),
          choc: a.choc > 0.1 ? CHOC : 0
        };
        now.set(a.id, q);
        if (a.id === 'girl') wear(q);
        else tint(f, a.tint, a.id === 'bear' ? 1 : 0.75);
        if (a.id === 'bear') {
          pale = !!a.tint;
          bear.setFrame(bear.frame);
        }
      }
    },
    /** the colour in her hair, for the wall's own drawing of her */
    tint: () => now.get('girl')?.tint || null,
    step(dt) {
      if (!now.size) return;
      const busy = S.playing() || S.riding();
      for (const [id, q] of now) {
        const f = q.f,
          k = 1 - Math.exp(-(q.air > 0 && !busy ? 2 : 1.4) * dt);
        q.air = Math.max(0, q.air - dt);
        q.long = Math.max(0, q.long - dt);
        // (a toy or a film puts them where it wants them: down first)
        q.up = mix(q.up || 0, q.air > 0 && !busy ? q.high * (id === 'bear' ? 0.35 : 1) : 0, k);
        q.tall = mix(q.tall || 0, q.long > 0 && !busy ? q.much : 0, 1 - Math.exp(-5 * dt));
        q.t = (q.t || 0) + dt;
        airUp(f, 'snoep', q.up < 0.01 ? 0 : q.up * (1 + 0.1 * Math.sin(q.t * 2.2)));
        f.mesh.scale.y = q.tall < 0.004 ? 1 : 1 + q.tall * (1 + 0.06 * Math.sin(q.t * 9));
        const was = q.choc;
        q.choc = Math.max(0, q.choc - dt);
        if (id === 'girl') {
          if (was > 0 && !q.choc) wear(q);
        } else {
          const b = beards[id] || (beards[id] = beard(f, ...MOUTH));
          b.visible = q.choc > 0 && (id === 'bear' || f.view === 'side');
        }
      }
    },
    state: () =>
      Object.fromEntries(
        [...now].map(([id, q]) => [
          id,
          { tint: q.tint, up: +(q.f.airUp || 0).toFixed(2), tall: +(q.tall || 0).toFixed(2), choc: q.choc > 0 }
        ])
      )
  };
}
