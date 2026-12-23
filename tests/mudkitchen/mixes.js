// Three bowls that could not be more different, and what comes out of each. The same rule draws them all (mud.js).
export const BLOOM = {
  // little water, flowers, stirred halfway: a pink and yellow marbled dough
  wet: 0.16, stir: 0.42, seed: 5, stains: [['#F27FA8', 0.55], ['#F5CF6A', 0.4]],
  things: [
    { k: 'pinkdaisy', x: -0.5, y: -0.45, h: 150, rot: -0.35, sink: 0.38 }, { k: 'tulip', x: 0.42, y: -0.5, h: 165, rot: 0.3, sink: 0.36 }, { k: 'daisy', x: 0.02, y: -0.62, h: 150, rot: 0.05, sink: 0.4 },
    { petal: '#F4A6C4', x: -0.62, y: 0.2, rot: 0.5 }, { petal: '#F2C65C', x: -0.18, y: 0.55, rot: -0.6 }, { petal: '#F4A6C4', x: 0.5, y: 0.42, rot: 1.0 }, { petal: '#FCF8F1', x: 0.72, y: 0.02, rot: 0.2 }, { petal: '#E98F8F', x: 0.15, y: 0.2, rot: 2.2 }
  ],
  cake: [
    { on: 'top', k: 'pinkdaisy', x: -0.55, y: -0.3, h: 135, rot: -0.35, sink: 0.36, back: true }, { on: 'top', k: 'daisy', x: 0.02, y: -0.45, h: 150, rot: 0.04, sink: 0.36, back: true }, { on: 'top', k: 'tulip', x: 0.55, y: -0.1, h: 150, rot: 0.32, sink: 0.36, back: true },
    { petal: '#F4A6C4', x: -0.62, y: 0.42, rot: 0.6 }, { petal: '#F2C65C', x: -0.1, y: 0.18, rot: -0.4 }, { petal: '#FCF8F1', x: 0.36, y: 0.5, rot: 0.9 }, { petal: '#E98F8F', x: 0.66, y: 0.12, rot: 0.2 }, { petal: '#F2C65C', x: -0.3, y: 0.66, rot: 0.1 }
  ]
};
export const WOOD = {
  // hardly any water, everything hard and rough: a dark lumpy dough that holds the furrow
  wet: 0.02, stir: 0.96, seed: 11, stains: [['#5A4334', 0.35]],
  things: [
    { k: 'cone', x: -0.5, y: -0.25, h: 135, rot: -0.5, sink: 0.3 }, { k: 'redleaf', x: 0.05, y: -0.62, h: 130, rot: 0.2, sink: 0.3 }, { k: 'cone', x: 0.55, y: -0.3, h: 125, rot: 0.55, sink: 0.36 },
    { k: 'pebble', x: 0.62, y: 0.36, h: 62, rot: 0.1, sink: 0.3 }, { k: 'pebble', x: -0.62, y: 0.38, h: 70, rot: -0.1, sink: 0.35 }, { k: 'snail', x: -0.02, y: 0.18, h: 105, rot: -0.12, sink: 0.06, coat: 0.05 }
  ],
  cake: [
    { on: 'top', k: 'cone', x: -0.62, y: -0.2, h: 125, rot: -0.55, sink: 0.3, back: true }, { on: 'top', k: 'redleaf', x: -0.16, y: -0.5, h: 130, rot: -0.12, sink: 0.26, back: true }, { on: 'top', k: 'cone', x: 0.62, y: -0.25, h: 120, rot: 0.6, sink: 0.3, back: true },
    { on: 'top', k: 'snail', x: 0.1, y: 0.35, h: 105, rot: 0, sink: 0.05, coat: 0.03 },
    { k: 'pebble', x: -0.55, y: 0.34, h: 62, rot: -0.1, sink: 0.25 }, { k: 'pebble', x: 0.12, y: 0.12, h: 66, rot: 0.1, sink: 0.25 }, { k: 'pebble', x: 0.58, y: 0.42, h: 54, rot: 0.2, sink: 0.25 }
  ]
};
export const SOUP = {
  // mostly brook water and grass: green soup, everything floats
  wet: 0.98, stir: 0.62, seed: 17, stains: [['#8DBB52', 0.62], ['#CFE08A', 0.25]],
  things: [
    { k: 'apple', x: -0.42, y: -0.25, h: 135, rot: -0.25, sink: 0.45, coat: 0.05 }, { k: 'pear', x: 0.42, y: -0.35, h: 150, rot: 0.5, sink: 0.42, coat: 0.05 },
    { k: 'leaf', x: 0.0, y: 0.32, h: 110, rot: 1.2, flat: true }, { k: 'yellowleaf', x: 0.6, y: 0.3, h: 95, rot: -0.7, flat: true }, { k: 'leaf', x: -0.66, y: 0.28, h: 90, rot: 2.4, flat: true }
  ],
  cake: [
    { k: 'apple', x: -0.55, y: -0.15, h: 130, rot: -0.5, sink: 0.14 }, { k: 'pear', x: 0.6, y: -0.2, h: 140, rot: 1.2, sink: 0.1 },
    { k: 'leaf', x: 0.05, y: 0.1, h: 100, rot: 1.3, flat: true }, { k: 'yellowleaf', x: 0.95, y: 0.5, h: 85, rot: -0.6, flat: true }, { k: 'leaf', x: -0.95, y: 0.4, h: 80, rot: 2.2, flat: true }
  ]
};
/** what is in the bowl in the first pictures: an apple, petals and leaves, halfway stirred */
export const FIRST = {
  wet: 0.36, stir: 0.4, seed: 7, stains: [['#E46A5C', 0.45], ['#F2C65C', 0.3]],
  things: [
    { k: 'apple', x: -0.45, y: -0.4, h: 130, rot: -0.2, sink: 0.4 }, { k: 'tulip', x: 0.5, y: -0.5, h: 160, rot: 0.35, sink: 0.36 }, { k: 'leaf', x: 0.12, y: -0.66, h: 115, rot: 0.1, sink: 0.35 },
    { petal: '#F2C65C', x: -0.7, y: 0.15, rot: 0.4 }, { petal: '#F4A6C4', x: 0.66, y: 0.24, rot: -0.5 }, { petal: '#F2C65C', x: -0.3, y: 0.62, rot: 1 }
  ],
  cake: [
    { on: 'top', k: 'leaf', x: -0.1, y: -0.5, h: 110, rot: -0.05, sink: 0.3, back: true }, { on: 'top', k: 'apple', x: -0.45, y: 0.05, h: 118, rot: -0.2, sink: 0.36, back: true }, { on: 'top', k: 'tulip', x: 0.5, y: -0.1, h: 150, rot: 0.3, sink: 0.36, back: true },
    { petal: '#F2C65C', x: -0.55, y: 0.36, rot: 0.5 }, { petal: '#F4A6C4', x: 0.12, y: 0.24, rot: -0.3 }, { petal: '#F2C65C', x: 0.56, y: 0.5, rot: 0.8 }
  ]
};
