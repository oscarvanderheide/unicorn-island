// The bears' bakery on the candy island, a room of its own: a doll's house four storeys high, cut open, with the shop at the
// bottom where she, her baby and the finished sweets wait. The ball of dough rolls down through it (sweetball.js), everything
// that is drawn is in worksroom.js. She stays free to walk about the shop; the picture goes up and down with the ball.
//   a finger above the shop   belongs to the bakery: it holds a tap, tips a seesaw, picks up a sweet, or slides the picture
//   a finger in the shop      is hers, as everywhere; off the front, over the mat, she is out on the square again
import { THREE } from './kit.js';
import { roomShell } from './rooms.js';
import * as B from './sweetball.js';
import { worksRoom, WINDOWS, FLOOR, X, Y } from './worksroom.js';
import { cottage } from './biscuit-cards.js';

const W = 7.5,
  D = 3,
  H = FLOOR / 100 + 0.1,
  SPAN = 7.9,
  LENS = 17;

export default {
  name: 'snoepwerk',
  build(S) {
    const root = S.root,
      [ox, oz] = S.at([0, 0]),
      plane = new THREE.Vector3(ox, 0, oz);
    const { put } = roomShell(S, {
      W,
      D,
      H,
      floor: '#e6b583',
      boards: '#d39c68',
      wall: '#f7dcc0',
      side: '#f6d9b4',
      dark: '#8a5a4a',
      windows: WINDOWS,
      sky: '#a9dbe2',
      door: 'snoepwerk',
      mat: '#e98fae',
      arrive: () => {
        S.girl.lift = 0;
        S.girl.poseName = null;
        S.girl.view = 'front';
        // (first she sees where she is; then the picture goes up to the dough)
        B.view.y = 1e4;
        B.view.look = 1.6;
      }
    });
    // (nor do its walls: a doll's house stands open to the light)
    root.traverse(o => o.isMesh && (o.castShadow = false));
    // the square's houses through the windows
    for (const [cx, cy, , h] of WINDOWS)
      put(cottage(0.62, '#58afac', '#f6cf8f'), cx + 0.08, cy - h / 2 - 0.02, -D / 2 - 0.08);
    const room = worksRoom(root, D),
      day = S.lamp(0, '#fff0d8', 7, 1),
      hot = S.lamp(1, '#ff9a4a', 2.6, 1.4);

    /* her finger: more than one may be busy at a time, so the bakery takes its own before the game does */
    const at = e => {
      const p = S.fingerAt(e.clientX, e.clientY, plane);
      return p && [375 + (p.x - ox) * 100, FLOOR - p.y * 100];
    };
    const mine = (x, y) => y < 890 || B.balls.some(b => b.st === 'free' && Math.hypot(b.x - x, b.y - y) < 30);
    const here = () => S.where() === 'snoepwerk' && !S.playing();
    addEventListener(
      'pointerdown',
      e => {
        if (!here() || e.target !== document.querySelector('canvas')) return;
        const p = at(e);
        if (!p || !mine(...p)) return;
        e.stopPropagation();
        B.down(e.pointerId, ...p);
      },
      true
    );
    addEventListener(
      'pointermove',
      e => {
        const F = B.fingers.get(e.pointerId);
        if (!F) return;
        e.stopPropagation();
        const [x, y] = at(e) || [F.x, F.y];
        if (F.scroll !== undefined) {
          B.view.y = B.clamp(B.view.y + (F.y - y), 0, Math.max(0, B.view.foot - B.view.h));
          B.view.look = 4;
          // (the picture itself comes after it a moment later: measured on the glass, not on the wall)
          F.y = y;
          return;
        }
        const t = performance.now(),
          k = 1000 / Math.max(8, t - (F.t || t - 16));
        F.vx = B.mix(F.vx || 0, (x - F.x) * k, 0.4);
        F.vy = B.mix(F.vy || 0, (y - F.y) * k, 0.4);
        F.t = t;
        B.move(e.pointerId, x, y);
      },
      true
    );
    for (const n of ['pointerup', 'pointercancel'])
      addEventListener(
        n,
        e => {
          if (!B.fingers.has(e.pointerId)) return;
          e.stopPropagation();
          B.lifted(e.pointerId);
        },
        true
      );

    let glow = 0,
      still = false;
    return {
      start: [-0.4, D / 2 - 0.75],
      uni: [0.5, D / 2 - 0.7],
      shadow: { follow: 20 },
      step({ dt }) {
        if (S.where() !== 'snoepwerk') {
          day.intensity = hot.intensity = 0;
          return;
        }
        B.view.h = (SPAN * 100 * innerHeight) / innerWidth;
        B.view.foot = FLOOR + 40;
        if (!still) B.tick(Math.min(0.1, dt));
        B.view.y = B.clamp(B.view.y, 0, Math.max(0, B.view.foot - B.view.h));
        glow = room.step(dt);
        const mid = B.view.y + B.view.h / 2;
        // (from far off with a long lens: what lies a little deeper stays where it belongs beside the ball's way)
        S.lens({
          ly: Y(mid) - 0.5,
          glide: 5,
          dist: SPAN / 2 / (Math.tan((LENS * Math.PI) / 360) * (innerWidth / innerHeight))
        });
        day.intensity += (2.2 - day.intensity) * Math.min(1, dt * 4);
        day.position.set(0.4, Y(mid - 40), 1.7);
        hot.position.set(X(628), Y(520), 0.35);
        hot.intensity = 0.5 + 1.3 * glow;
      },
      toys: {
        snoepwerken: {
          state: () => ({
            view: Math.round(B.view.y),
            balls: B.balls.length,
            fingers: B.fingers.size,
            ...room.state()
          }),
          // for the pictures: time by hand
          hold: () => (still = true),
          go: () => (still = false)
        }
      },
      shots: [
        {
          name: 'snoepwerk',
          ax: 0,
          az: 0,
          fx: 0,
          fz: 0,
          fy: 0,
          lag: 1,
          span: SPAN,
          tall: SPAN,
          rise: 0.07,
          riseTall: 0.07,
          fov: LENS,
          dof: 0.25,
          range: 4,
          min: 3
        }
      ],
      places: { start: [-0.4, D / 2 - 0.75] }
    };
  }
};
