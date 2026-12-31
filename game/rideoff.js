// Whatever she gets on and stays on until she has had enough: how she gets off it, and what a finger does on it.
//   the button   bottom right, where her unicorn's own button is: she stands on the grass, arms up. Any toy with
//                `off` shows it (a getter: what gets her off, or null while she is still getting on or is off already)
//   the hand     a paper hand that taps, beside her. It comes when nothing has been pushed yet, stays away once she knows, and comes back
//                after a long while of nothing. A toy says where with `tip`: { at() [x, y] on the screen, beat() 0 .. 1 how far
//                down the finger is, for what goes by timing, knows() she can do it }. Without `tip` there is no hand
import { piece, line, ink, E, P, S as curve } from './cut.js';
import { KID, drawKid } from './kids.js';

const PATIENCE = 1.4, // (so long she sits there before it shows)
  AGAIN = 9; // (and so long after her last push)

/** she with both feet on the grass again, arms up */
const drawOff = who => g => {
  piece(g, '#7fae5e', curve([[6, 108], [22, 99], [64, 95], [106, 99], [122, 108], [104, 121], [64, 125], [24, 121]]));
  ink(g, '#9cc57a', E(64, 108, 40, 7));
  // (her drawing is 200 wide and as high as she is)
  const k = 110 / (who === 'fenna' ? 276 : 240);
  g.save();
  g.translate(64 - 100 * k, 3);
  g.scale(k, k);
  drawKid(g, who, { view: 'front', pose: 'up' });
  g.restore();
  // (a tuft before her feet: she stands in it)
  for (const [x, y] of [[36, 112], [92, 113]]) piece(g, '#6b9a4d', P([[x - 8, y + 4], [x - 6, y - 8], [x - 2, y - 1], [x + 1, y - 12], [x + 4, y - 1], [x + 9, y - 7], [x + 8, y + 4]]), 0.5);
};
const drawHand = skin => g => {
  // a hand from below, its first finger out: the tip is at (21, 6)
  piece(g, skin, curve([[14, 14], [21, 5], [28, 14], [29, 36], [44, 36], [55, 44], [54, 62], [47, 78], [22, 78], [10, 62], [4, 47], [9, 42], [15, 48]]));
  line(g, 'rgba(120,70,50,.35)', 2, [[37, 38], [37, 50]]);
  line(g, 'rgba(120,70,50,.35)', 2, [[46, 41], [45, 52]]);
};

// how long the button stays once she is off (also when a ride ends by itself, just as she reaches for it)
const LINGER = 1.5;
/** `o`: toy() what she is on, her() where she is on the screen, kid() which sister, draw(w, h, draw) a cut-out canvas */
export function rideOffButton(o) {
  const btn = document.getElementById('off'),
    tapper = document.getElementById('tapper'),
    ring = tapper?.querySelector('i');
  let who = null,
    hand = null,
    on = null,
    t = 0,
    quiet = 0,
    pushes = 0,
    pressed = 0,
    linger = 0,
    at = null;
  const learned = new Set();
  const paint = () => {
    who = o.kid();
    if (btn) btn.style.backgroundImage = `url(${o.draw(128, 128, drawOff(who)).toDataURL()})`;
    hand?.remove();
    hand = o.draw(62, 84, drawHand(KID[who].skin));
    tapper?.prepend(hand);
  };
  const press = () => {
    const off = o.toy()?.off;
    if (!off || pressed > 0) return !!off;
    pressed = 5;
    btn?.classList.add('on');
    off();
    return true;
  };
  btn?.addEventListener('pointerdown', e => {
    e.stopPropagation();
    e.preventDefault();
    press();
  });
  return {
    press,
    /** she did something: the hand goes away */
    pushed() {
      quiet = 0;
      if (++pushes >= 3 && on) learned.add(on);
    },
    step(dt) {
      const toy = o.toy(),
        can = !!toy?.off;
      // (it stays a moment after she is off: the unicorn's button comes in its place, and a second tap of a quick finger must
      // not put her up there)
      linger = can ? LINGER : Math.max(0, linger - dt);
      const shows = can || pressed > 0 || linger > 0;
      if (toy !== on) {
        on = toy;
        t = quiet = pushes = pressed = 0;
        at = null;
      }
      if (btn && btn.hidden === shows) {
        if (btn.hidden && o.kid() !== who) paint();
        btn.hidden = !btn.hidden;
      }
      pressed = Math.max(0, pressed - dt);
      if (btn && !pressed) btn.classList.remove('on');
      if (!tapper) return;
      const tip = can && !pressed ? toy.tip : null;
      if (!tip) {
        t = quiet = 0;
        tapper.hidden = true;
        return;
      }
      // (a thing that goes with her walk: walking is the push)
      if (toy.going?.()) {
        pushes = Math.max(pushes, 1);
        quiet = 0;
      }
      t += dt;
      quiet += dt;
      const knows = tip.knows ? tip.knows() : pushes > 0 || learned.has(toy),
        show = quiet > (knows ? AGAIN : tip.knows && pushes ? 0.5 : PATIENCE);
      if (show && (tapper.hidden || !at)) {
        const [x, y] = tip.at ? tip.at() : o.her();
        // (beside her, clear of the buttons and of the edge)
        at = [Math.max(60, Math.min(innerWidth - 170, x + (tip.at ? 0 : 105))), Math.max(70, Math.min(innerHeight - 95, y + (tip.at ? 0 : 20)))];
        tapper.style.transform = `translate(${at[0]}px,${at[1]}px)`;
      }
      tapper.hidden = !show;
      if (!show) return;
      // down, a moment, and up; the ring runs out from under the finger
      const c = (t % 1.3) / 1.3,
        down = tip.beat ? tip.beat() : c < 0.2 ? c / 0.2 : c < 0.35 ? 1 : Math.max(0, 1 - (c - 0.35) / 0.25),
        out = tip.beat ? down : c < 0.18 ? 0 : Math.min(1, (c - 0.18) / 0.5);
      hand.style.transform = `translate(${(1 - down) * 9}px,${(1 - down) * 15}px) rotate(${(1 - down) * 9 - 14}deg)`;
      ring.style.transform = `scale(${0.3 + out * 0.9})`;
      ring.style.opacity = out > 0 ? (tip.beat ? down : 1 - out) : 0;
    },
    state: () => ({ shown: !!btn && !btn.hidden, hand: !!tapper && !tapper.hidden, pushes })
  };
}
