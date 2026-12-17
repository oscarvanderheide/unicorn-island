// Expose the patient's own paper silhouette, in the coordinates of the doll's drawing.
// Both cards stand on the same baseline. The baby faces right, the child looks at us.
import { drawKid, KID } from './kids.js';

export function expose(canvas, patient) {
  const g = canvas.getContext('2d'),
    kid = patient.kid;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.save();
  const scale = ((canvas.width / 1.5) * patient.H) / patient.h;
  g.translate(canvas.width / 2 - (patient.w * scale) / 2, canvas.height - patient.h * scale);
  g.scale(scale, scale);
  if (kid) drawKid(g, kid, { view: 'front', wear: patient.wear });
  else patient.views.side(g, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#336481';
  g.fillRect(0, 0, patient.w, patient.h);
  g.globalCompositeOperation = 'source-over';
  const bone = '#e1faf9',
    deep = '#21405a';
  const oval = (x, y, w, h, c = bone) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    g.fill();
  };
  const joint = (x, y, u, v, r = 2.6, c = bone) => {
    g.lineCap = 'round';
    g.lineWidth = r * 2;
    g.strokeStyle = c;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(u, v);
    g.stroke();
    oval(x, y, r * 1.35, r * 1.35, c);
    oval(u, v, r * 1.35, r * 1.35, c);
  };
  if (kid) {
    const { headY: y, neck, hem, arm, foot } = KID[kid],
      hip = hem - 9;
    oval(100, y, 32, 31, '#afdae7');
    oval(100, y + 15, 21, 19, '#afdae7');
    for (let i = neck - 9; i < hip; i += 7) oval(100, i, 4, 2.7);
    joint(85, neck + 12, 115, neck + 12);
    joint(91, hip, 109, hip, 5);
    for (const d of [-1, 1]) {
      oval(100 + d * 13, y + 6, 7, 8, deep);
      oval(99 + d * 13, y + 4, 2, 2);
      const x = 100 + d * 9,
        knee = (hip + foot) / 2;
      joint(x, hip + 5, x, knee - 3);
      joint(x, knee + 4, x, foot);
      joint(x, foot + 6, x + 5 * d, foot + 6);
      joint(100 + d * 18, neck + 14, 100 + d * 21, neck + arm / 2 + 9);
      joint(100 + d * 22, neck + arm / 2 + 16, 100 + d * 25, neck + arm + 12);
      for (let j = 0; j < 4; j++) joint(100 + 5 * d, neck + 19 + j * 8, 100 + d * (15 - j), neck + 22 + j * 8, 1.5);
    }
    for (let i = -2; i <= 2; i++) oval(100 + i * 4, y + 22 - i * i, 1.8, 1.8, deep);
  } else {
    for (let i = 0; i < 12; i++) oval(55 + i * 7, 117 - 6 * Math.sin(i / 4), 2.6, 4);
    for (let i = 0; i < 6; i++) joint(77 + i * 9, 118, 73 + i * 9, 143 - i, 2);
    for (const x of [68, 85, 126, 141]) {
      joint(x, 148, x - 3, 164);
      joint(x - 3, 171, x, 182);
      oval(x + 2, 186, 6, 3);
    }
    joint(130, 115, 151, 93, 4);
    joint(168, 59, 177, 28, 4, '#ffe792');
    for (let i = 0; i < 4; i++) joint(165 + i * 2, 53 - i * 6, 174 + i * 2, 56 - i * 6, 1, deep);
    oval(160, 92, 29, 28, '#afdae7');
    oval(184, 109, 18, 12, '#afdae7');
    oval(168, 90, 8, 8, deep);
    oval(166, 88, 2, 2);
    oval(194, 107, 3, 2, deep);
    joint(48, 116, 31, 132, 2);
    joint(31, 137, 40, 148, 2);
  }
  g.restore();
  g.globalCompositeOperation = 'destination-over';
  g.fillStyle = '#162d47';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.globalCompositeOperation = 'source-over';
}
