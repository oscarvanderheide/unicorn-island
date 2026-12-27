// Where the grass that bends (game/tallgrass.js) could grow on the village and in the forest: a proposal, nothing of it is built.
// Every outline is in the world's measure ([x, z], as in tmp-shots/map-<set>.json), so a chosen one can become a `high` for tallGrass:
// take the set's ORIGIN off it, and keep the ways and the water out as draw.mjs does.
//   go    fits: ground without a use of its own, seen and walked through
//   ask   could be, and why it is a choice
//   no    stays short: something low lies there, or the ground is open for a reason
// tags: where a number stands on the map, when the middle of its outline will not do
export const MAPS = {
  dorp: {
    title: 'The village',
    crop: [-44, -20.5, 31, 27.5],
    tags: { 2: [[-24.2, 8.4]], 3: [[6.6, 13.2]], 4: [[7.9, 8.9]], 7: [[-9.2, 4.8]], 8: [[15.3, 0.6]], 9: [[-32.6, -11.6]], D: [[12.4, -3.4]] },
    names: [
      ['her house', -10, -14.9],
      ['playground', -26, -6],
      ['duck pond', -19, 3.7],
      ['fortune teller', -38.6, 2.2],
      ['square', 0.6, 2.6],
      ['grandma', 8.1, -0.6],
      ['to the forest', 10.2, -14.6],
      ['to the meadow', 22.5, 4.1],
      ['jetty', 12.2, 11.4],
      ['shed', 4.1, 18.8]
    ],
    zones: [
      ['go', '1', 'Behind the flower garden, down to the beach', [[-11.6, 21.6], [-9.2, 22.3], [-6, 23], [-3, 22.7], [0.5, 22.9], [3.4, 22], [5, 22.2], [4, 25], [-2, 26], [-8, 25.4], [-11, 24]], 'a big empty lawn now'],
      ['go', '2', 'South of the pond, to the hut’s bridge', [[-26.8, 6.2], [-24, 5.6], [-22.6, 6.6], [-21, 7.6], [-20, 9.2], [-17.4, 9], [-16, 7], [-14.2, 7.4], [-14, 9.6], [-18, 11], [-24, 11], [-27, 9]], 'a wild bank; the daisies stay free'],
      ['go', '3', 'Round the hammock', [[-0.6, 11.6], [0.8, 11.5], [1.2, 13], [2.9, 14.35], [4.6, 13], [5, 11.5], [6.8, 11.2], [7.8, 13], [7.6, 16], [6.2, 16.2], [5.9, 14.5], [-0.8, 14.5]], 'she lies among the grass; short under it'],
      ['go', '4', 'Between the brook and the jetty', [[0.6, 5.5], [4.2, 5.3], [6.2, 6.9], [9, 8.5], [9.9, 9.6], [9, 11.4], [7.6, 10.6], [5.4, 8], [2.6, 7.2], [0.2, 7]], 'the jetty’s few loose tufts become one patch'],
      ['go', '5', 'At the foot of her hill', [[-18.6, -4.7], [-15, -4.9], [-13.4, -4.6], [-13.7, -2], [-15.6, -2.2], [-18.4, -1.7], [-19.6, -2.8]], 'an empty corner between three ways'],
      ['ask', '6', 'Under the fruit trees', [[-14.6, 9.6], [-12.6, 10], [-11.3, 11.6], [-10.8, 13.6], [-11.4, 14.5], [-14.6, 14.6]], 'a real orchard has it, but fallen fruit gets lost in it'],
      ['ask', '7', 'The brook’s north bank', [[-13, 3.6], [-9.6, 3.9], [-6, 4.9], [-4, 5.3], [-3.8, 7], [-6, 6.6], [-9, 6], [-12.6, 5.6]], 'fun to run through along the boat, but it hides the bank'],
      ['ask', '8', 'Along the east beach', [[13.8, -4.6], [14.8, -4.4], [16.4, -1], [16.4, 2.9], [14.3, 2.9], [14.3, -1], [13.7, -3]], 'wild by the sea, but this is a busy crossing'],
      ['ask', '9', 'Round the back of the playground', [[-34.8, -9], [-33.4, -12.2], [-30.6, -13.9], [-26, -14.6], [-21.6, -14.6], [-20.6, -13.4], [-24, -13.3], [-29, -13], [-32.8, -11], [-34.2, -8.4], [-34, -5.4], [-35, -5]], 'a soft green edge, but mostly behind the toys'],
      ['ask', '10', 'Between the pines on the low ridge', [[-32.6, -3.9], [-27, -4.1], [-22, -2.6], [-21.8, -1], [-24, -0.9], [-27, -1.7], [-32.4, -1.5]], 'looks wild, but in front of the playground'],
      ['no', 'A', 'Her front garden', [[-16.4, -13], [-12, -12.8], [-5.9, -12.4], [-5.8, -8.4], [-10, -8.9], [-14, -9]], 'the game’s first view: tulips, washing, a neat lawn'],
      ['no', 'B', 'The flower garden', [[-11.2, 16.2], [6.2, 16.2], [6.4, 20], [-11.2, 21.2]], 'young plants and seeds are low'],
      ['no', 'C', 'The mud kitchen’s bank', [[-11, 9.2], [-3, 9.4], [-2.8, 14.3], [-10.4, 14.3]], 'fruit rolls about and gets picked up here'],
      ['no', 'D', 'Dog, landing mat, drawbridge', [[6.9, -10.8], [9.3, -10.9], [13.3, -7.4], [13.2, -5], [13.4, 1.6], [11.7, 2.2], [11.4, -6], [7, -8.4]], 'the zipline lands here, the dog waits here'],
      ['no', 'E', 'The fortune teller’s islet', [[-41.6, 2.4], [-38.5, 1.3], [-35.4, 2.8], [-34.8, 5], [-37, 7.3], [-41, 7.2]], 'moon stones and the tortoise are low']
    ],
    start: 'I would start with 1, 2 and 3.'
  },
  bos: {
    title: 'The forest',
    crop: [-38.9, -59.5, 45, -19],
    tags: { 2: [[-14.4, -53.4]], 4: [[21.6, -41.6], [27, -41.6]], 8: [[-18, -49.6]], C: [[7.6, -46.9]], D: [[16, -46.6]] },
    names: [
      ['old beech', -9, -45.2],
      ['egg’s cave', 6.2, -51.6],
      ['picnic', 15.9, -49.4],
      ['cabin', 24.2, -45],
      ['treehouse', 31.4, -38.6],
      ['witch', -26.3, -42.2],
      ['harpist', 12.4, -29.7],
      ['owl’s nest', -10, -54.4],
      ['boars', -18.4, -52.3],
      ['to the village', 10.2, -20],
      ['jetty', -24.4, -23.2]
    ],
    zones: [
      ['go', '1', 'Below the treehouse', [[27, -36], [30, -35.6], [34, -36], [35, -34], [33, -30], [29, -30]], 'a big empty lawn now; you fly over it on the zipline'],
      ['go', '2', 'The hidden way to the owl’s nest', [[-17.3, -52.6], [-15, -54.6], [-11.4, -55], [-11.2, -52.4], [-13.4, -52], [-16, -50.8]], 'the grass parts; it feels like a secret'],
      ['go', '3', 'The way up from the jetty', [[-23.4, -27], [-20, -30.6], [-17.4, -30.4], [-17.3, -28.6], [-20, -26.6], [-22, -25]], 'a wild way in for who comes by boat'],
      ['go', '4', 'Round the cabin', [[21, -45.4], [22.6, -43.9], [23, -42.2], [23, -41], [21, -41]], 'overgrown, nobody home; the door stays free', [[25, -41], [25.1, -42.2], [25.8, -43.8], [27.2, -45.4], [27.4, -41]]],
      ['go', '5', 'The rim of the harpist’s glade', [[14.9, -29.4], [17.4, -29], [17.4, -23], [12.6, -21.4], [13.4, -23.6], [15.2, -25.4]], 'soft edges; the middle stays open for the concert', [[4, -29.2], [6, -28.4], [5.9, -25.6], [6.8, -23.6], [7.4, -21.4], [4, -22]]],
      ['ask', '6', 'The way to the treehouse', [[19, -39.4], [27.6, -37.6], [27.6, -34.6], [19, -36.6]], 'lovely to run through, but the squirrels walk here too'],
      ['ask', '7', 'The fawn’s glade', [[13, -38.6], [14.8, -37.5], [17, -37.5], [18.8, -38.6], [18.8, -36.4], [13, -36.4]], 'a fawn in long grass is sweet, but the glade is small and its bug is low'],
      ['ask', '8', 'The boars’ glade', [[-20.4, -51.2], [-19, -51], [-16.8, -51.1], [-15.6, -51.8], [-15.6, -49.8], [-20.4, -49.8]], 'only striped backs showing: funny, but the red toadstool has to be found here'],
      ['ask', '9', 'South rim of the beech’s clearing', [[-13, -41], [-11.4, -39.6], [-8, -39.1], [-3.8, -39.3], [-2.5, -40.2], [-1.5, -37.8], [-13, -37.8]], 'a soft edge, but berry footsteps vanish in it'],
      ['no', 'A', 'Middle of the beech’s clearing', [[-11.6, -44.6], [-5, -45], [-2, -44.4], [-2.6, -41], [-5, -40], [-10.5, -40]], 'leaves, berries, hide and seek'],
      ['no', 'B', 'The lane of sleeping pines', [[5.6, -30.6], [8.2, -31.4], [5.8, -36.6], [1.2, -39.6], [-1, -39.6], [2, -36.4]], 'the pines sleep with their tops on the ground'],
      ['no', 'C', 'Before the cave', [[3.6, -48.6], [9.6, -48.6], [9.6, -45.4], [3.6, -45.6]], 'the egg hops behind her from here, and would be half hidden'],
      ['no', 'D', 'The picnic', [[14, -49], [18.4, -49], [18.4, -46], [14, -46]], 'cloth and guests are low'],
      ['no', 'E', 'The witch’s garden', [[-29.8, -42.6], [-22, -43], [-22, -38.6], [-29.6, -38.6]], 'the films play here; the spilled potion is low'],
      ['no', 'F', 'Hedgehog and gnomes', [[-24.4, -34.8], [-20.6, -34.8], [-20.6, -31.8], [-24.4, -31.8]], 'a hedgehog and little doors are low', [[-17.2, -31.4], [-14.3, -31.4], [-14.3, -28.5], [-17.2, -28.5]]]
    ],
    start: 'I would start with 1 and 2.'
  }
};
