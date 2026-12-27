// Ideas for the village's shore, drawn as zones.mjs is: ZONES=shore node docs/islands/grass-maps/draw.mjs. 1 to 5 are built (game/cove.js, skipstones.js, sandchannel.js, knockboat.js).
import { MAPS as GRASS } from './zones.mjs';
export const MAPS = {
  dorp: {
    ...GRASS.dorp,
    title: 'The village’s shore',
    start: '1 is built. I would do 2 next.',
    heads: { go: 'Built', ask: 'Ideas', no: 'Better left quiet' },
    file: 'shore-dorp',
    // (the outlines may lie over the water)
    open: true,
    tags: { 1: [[-18, 13]] },
    zones: [
      ['go', '1', 'The cove', [[-14, 10.8], [-13.8, 17.2], [-15.6, 17.4], [-17, 15.6], [-18.6, 18.2], [-21.3, 18.2], [-21.3, 16.4], [-19.2, 14], [-22, 12], [-22, 10.8]], 'wide sand, boulders, stones to walk out to a rock'],
      ['ask', '2', 'The brook’s mouth', [[8.4, 12.6], [11.4, 13], [11.6, 16.6], [8.6, 17.2], [7.4, 15]], 'a small sandbank: what she throws in the brook washes up here'],
      ['ask', '3', 'The south point', [[-6, 24.6], [1, 24.8], [3.4, 26.6], [-1, 28], [-7, 27.2]], 'flat stones to throw: they skip over the sea'],
      ['ask', '4', 'Below the playground', [[-36.6, -12.4], [-34.4, -11.6], [-34.2, -5], [-36.8, -4]], 'the children’s channel: open the little dam and the sea runs in'],
      ['ask', '5', 'East, by the big bridge', [[14.6, -4.6], [16.8, -4.2], [17.4, 1.8], [15.6, 2.2]], 'an upturned boat to knock on; something knocks back'],
      ['no', 'A', 'Behind her house', [[-20, -18.4], [-10, -19.6], [2, -17.4], [1.4, -15.8], [-10, -18], [-19, -16.6]], 'hardly seen from the front'],
      ['no', 'B', 'By the fortune teller’s bridge', [[-28.6, 1.4], [-26.6, 1.4], [-26.4, 7.4], [-28.4, 7.4]], 'calm, on the way to the evening']
    ]
  }
};
