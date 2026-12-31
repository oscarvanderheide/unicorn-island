// The flower table's sketch by itself, to try with a finger (try.html). Every other flower the other sister's hand is ready for it
import { openFlowerTable, drawFlower, drawStalk } from './bench.js';
import { cutout } from '../../game/cut.js';
import { PAPER } from '../../game/kit.js';
let ac = null,
  turn = 0;
const ask = new URLSearchParams(location.search),
  tone = (f, d = 0.16, v = 0.05, type = 'triangle') => {
    ac = ac || new AudioContext();
    if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime;
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + d);
  },
  sfx = {
    note: f => tone(f, 0.3),
    tick: () => tone(1500, 0.03, 0.02, 'square'),
    page: () => tone(420, 0.08, 0.03),
    swish: () => tone(260, 0.12, 0.03, 'sine'),
    pop: () => tone(620, 0.1),
    puff: () => tone(180, 0.4, 0.05, 'sine'),
    squeak: () => tone(1100, 0.08, 0.02),
    giggle: () => [880, 1040, 940].forEach((f, i) => setTimeout(() => tone(f, 0.08, 0.03, 'sine'), i * 80)),
    chime: () => [784, 988, 1319].forEach((f, i) => setTimeout(() => tone(f, 0.5), i * 90))
  },
  row = document.getElementById('row'),
  open = () => {
    window.__table = openFlowerTable({
      sfx,
      kid: ask.get('kid') || ['anna', 'fenna'][turn++ % 2],
      petals: +(ask.get('petals') || 8),
      done(w, f) {
        window.__word = w;
        row.append(cutout(250, 372, g => (g.save(), g.translate(125, 125), drawStalk(g, 240), drawFlower(g, f), g.restore()), PAPER, 2)); // prettier-ignore
        while (row.children.length > 6) row.firstChild.remove();
        setTimeout(open, 2000);
      }
    });
  };
document.body.addEventListener('pointerdown', e => {
  if (!document.getElementById('flowertable') && !e.target.closest('#flowertable')) setTimeout(open, 60);
});
open();
