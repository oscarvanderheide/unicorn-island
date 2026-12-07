// The hospital island's toys (paper/islands/ziekenhuis.md). Inside, the check-up corner (set-mri.js): the doctor, the scale,
// the light box. Outside (set-ziekenhuis.js): the helicopter, the ambulance, the grandpa in his wheelchair.
import { ZIEKENHUIS } from './hospitalcards.js';

/** the check-up corner, at the west end of the room. o: { x (its middle), D, put, box, P } */
export function checkup(S, o) {
  const doc = S.figure('dokter', ZIEKENHUIS.dokter);
  [doc.x, doc.z] = S.at([o.x + 0.4, -o.D / 2 + 1.0]);
  doc.floatY = doc.y = 0;
  doc.face = 1;
  return { toys: {}, spots: { dokter: [o.x + 0.4, 0.9, -o.D / 2 + 1.0] }, places: { dokter: [o.x + 1.1, -o.D / 2 + 1.9] } };
}

/** the outside toys. o: { H, FRONT, put, box, P } */
export function outside(S, o) {
  return { toys: {}, spots: {}, places: {} };
}
