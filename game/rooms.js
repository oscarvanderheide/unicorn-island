// A room: the doll's-house box her bedroom is (set-huis.js), for the other rooms she can walk into (Oscar: the shop, the
// treehouse and the log cabin "should also be like a room we enter, not us standing in the outside world"). A dark table
// it stands on, a floor, a back wall with windows cut out of it and the sky behind them, two side walls standing on the
// floor's edges, and the way out: walking down off the front of the room, over the mat (S.door, a cut to the door outside).
import { THREE, paper, slab, card, edgeMat, whiteEdge } from './kit.js';

/** o: { W, D, H: the room's size; floor, boards (the gaps between floorboards, or null), wall, side, dark, skirt: colours;
 *  windows: [[cx, cy, w, h]] in the back wall; openings: [[cx, w, h]] doorways in it, down to the floor; sky: what shows through them; door: the name of the door out; mat: its colour }
 *  Gives back helpers in the set's measure: put(mesh, x, y, z), box(w, h, d, col), rect(x0, z0, x1, z1), and the back wall */
export function roomShell(S, o) {
  const { W, D, H } = o,
    west = -W / 2 - (o.westWing || 0), // extend left of the original room without moving its entrance
    root = S.root,
    P = c => paper(c);
  const put = (m, x, y, z, to = root) => {
    m.position.set(x, y, z);
    to.add(m);
    return m;
  };
  const box = (w, h, d, c) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P(c));
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const rect = (x0, z0, x1, z1) => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1]
  ];
  const table = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), P(o.dark));
  table.rotation.x = -Math.PI / 2;
  table.position.set(0, -0.06, 0);
  table.receiveShadow = true;
  root.add(table);
  put(new THREE.Mesh(new THREE.PlaneGeometry(44, 18), P(o.dark)), 0, 6, -D / 2 - 1.4);
  root.add(slab(rect(west, -D / 2, W / 2, D / 2), 0, 0.12, P(o.floor), edgeMat));
  if (o.boards)
    for (let i = 1; i < 6; i++) {
      const z = -D / 2 + (i * D) / 6,
        l = slab(rect(west, z - 0.012, W / 2, z + 0.012), 0.004, 0.004, P(o.boards), P(o.boards));
      l.castShadow = false;
      root.add(l);
    }
  const holes = (o.windows || []).map(([cx, cy, w, h]) => [
    [cx - w / 2, cy - h / 2],
    [cx - w / 2, cy + h / 2],
    [cx + w / 2, cy + h / 2],
    [cx + w / 2, cy - h / 2]
  ]);
  for (const [cx, w, h] of o.openings || [])
    holes.push([
      [cx - w / 2, 0.03],
      [cx - w / 2, h],
      [cx + w / 2, h],
      [cx + w / 2, 0.03]
    ]); // a doorway in the back wall, down to the floor (the room's own door to somewhere else)
  const back = put(
    card(
      [
        [west, 0],
        [W / 2, 0],
        [W / 2, H],
        [west, H]
      ],
      0.08,
      P(o.wall),
      edgeMat,
      holes
    ),
    0,
    0,
    -D / 2
  );
  if (o.skirt)
    put(
      card(
        [
          [west, 0],
          [W / 2, 0],
          [W / 2, 0.16],
          [west, 0.16]
        ],
        0.03,
        P(o.skirt)
      ),
      0,
      0,
      -D / 2 + 0.06
    );
  // (the sky in the windows goes dark at night: the feast in the hall, the house at the story's end)
  const daySky = new THREE.Color(o.sky || '#9fcfd8'),
    nightSky = new THREE.Color('#27305a');
  for (const [cx, cy, w, h] of o.windows || []) {
    const skyM = P(o.sky || '#9fcfd8').clone(),
      pane = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.2, h + 0.2), skyM);
    pane.userData.live = true;
    pane.onBeforeRender = () => skyM.color.copy(daySky).lerp(nightSky, S.eve ? S.eve() : 0);
    put(pane, cx, cy, -D / 2 - 0.14);
    const f = 0.07,
      fr = o.frame || '#f4ecdc';
    put(
      card(
        [
          [-w / 2 - f, -h / 2 - f],
          [w / 2 + f, -h / 2 - f],
          [w / 2 + f, h / 2 + f],
          [-w / 2 - f, h / 2 + f]
        ],
        0.03,
        P(fr),
        P(fr),
        [
          [
            [-w / 2, -h / 2],
            [-w / 2, h / 2],
            [w / 2, h / 2],
            [w / 2, -h / 2]
          ]
        ]
      ),
      cx,
      cy,
      -D / 2 + 0.06
    );
  }
  for (const s of [-1, 1]) {
    const side = card(
      [
        [-D / 2, 0],
        [D / 2, 0],
        [D / 2, H],
        [-D / 2, H]
      ],
      0.08,
      P(o.side || o.wall),
      edgeMat
    );
    side.rotation.y = (s * Math.PI) / 2;
    put(side, s < 0 ? west - 0.04 : W / 2 + 0.04, 0, 0);
  }
  if (o.skirt)
    for (const s of [-1, 1]) {
      const L = D - 0.075,
        sk = card(
          [
            [-L / 2, 0],
            [L / 2, 0],
            [L / 2, 0.16],
            [-L / 2, 0.16]
          ],
          0.03,
          P(o.skirt)
        );
      sk.rotation.y = (s * Math.PI) / 2;
      put(sk, s < 0 ? west + 0.02 : W / 2 - 0.02, 0, 0.0375);
    } // the skirting board along each side wall too, from the back one's to the front   // standing straight on the floor's side edges, from the back wall to the front (Oscar: turned out they did not line up with the floor)
  if (o.mat) {
    const m = slab(rect(-0.5, D / 2 - 0.42, 0.5, D / 2 - 0.08), 0.02, 0.02, P(o.mat), whiteEdge);
    root.add(m);
    // (a tap on the mat is out: over it and off the front, through the door's own zone)
    if (o.door)
      S.tap(m, () => {
        const [mx, mz] = S.at([0, D / 2 - 0.08]);
        S.walkThen(mx, mz, () => {}, 0.05);
      });
  }
  if (o.before) o.before(); // (floors higher up in the room go first: in a set the first floor that holds a spot counts)
  S.floor(0, rect(west + 0.05, -D / 2 + 0.1, W / 2 - 0.05, D / 2 - 0.02));
  // walking down off the front of the room, anywhere along it, is the way out (the mat only shows it). `arrive`: what happens when she comes in
  if (o.door)
    S.door(o.door, [west, D / 2 - 0.3, W / 2, D / 2 + 0.1], [0, D / 2 - 0.95], [0, 1], false, o.arrive || null);
  return { put, box, rect, back, P };
}

/** the usual shot for a room: the whole box, from in front and a little above */
export const roomShot = (name, span = 7.6, tall = 5.8) => ({
  name,
  ax: 0,
  az: -0.1,
  fx: 0.3,
  fy: 0.2,
  fz: 0.25,
  lag: 1,
  span,
  tall,
  rise: 0.36,
  riseTall: 0.5
});
