# The village, version 2: proposal (2026-12-20, awaiting Oscar)

**Next layout** — [The walk from home](dorp-v3-plan.md) proposes changes to the built version below.


Oscar (2026-12-20): "no need for blocking areas; would be nice to have a real cozy but alive feel with other characters
feeling like they are living there too; its alright to change the island size shape and layout; i like the feel of
separate areas in the other island". Full proposal with beats: https://claude.ai/artifact/UPJjLZa6Xx9AzpwHP2EdUh

![sketch](dorp-v2-sketch.jpg)

- Nothing locked. Six areas parted by the land: home on a hill (~1.2, house, garden, mills, plane, the old babies' pen);
  the square closed in by five houses (shop, grandma, window lady, post office, accordion man); the park behind a hedge
  with an arch (pond, fisherman, playground); vegetable gardens lower in the south behind a new brook and a low wall
  (replace the farm: the meadow is the farm now; pig to the meadow); the purple hut on a pine knoll; the waterfront
  (both bridges, pumpkin, jetty, zipline mat) where they are today.
- The brook (Claude's idea): from the duck pond under two little bridges to the sea by the jetty; a paper boat sails it.
- Alive (Claude's ideas): villagers walk small rounds, windows and doors answer taps, shutters open in the morning,
  windows light at night, people shelter in rain, neighbours stop and chat.
- Memorable character: a new postman. Thread (never blocking): his letters scatter, each shows a door colour, she brings
  each to its house.
- Open for Oscar: farm to gardens + pig to meadow; new postman and window lady; the letters thread; the brook; pen on
  the hill.
- Build steps: land and moves; houses; villagers' rounds and letters; boat, wheel, hidden bits.

## Built, step 1 (2026-12-20): the land

Oscar said yes to all five questions (2026-12-20 19:00 UTC) and asked for a postman's cap as the reward for all letters
(the letters stay optional). Built in `lands.js` (`dorpLand`), `set-dorp.js` and the new `village.js`:

- The hill is 0.96 high (six steps of 0.16 south and east); her house, her garden, the old babies' pen at its back
  (in front of the houses' row the houses stood between the pen and the camera). A lobe of land in the north carries it.
- Four townhouses (`village.js townhouse`: stepped, bell and pointed gables, panes that glow at evening) and the clothes
  shop in a row against the hill's foot, the stairs between grandma's and the window lady's. The square's cobbles reach
  their doorsteps. Grandma's bench beside her door.
- The park in the enlarged west lobe: a clipped hedge from the hill's corner to the brook with a white arch, the
  playground north of the pond (`PLAY`), the purple hut's knoll moved 3 further west.
- The brook (`BROOK`, `BROOK_SAND`): a ribbon of water from the pond to the beach west of the jetty, a little fall where
  it drops onto the sand, two footbridges (`FOOTBRIDGES`); walking through it splashes (`wade`).
- The vegetable gardens in the south lobe: the farm's well, can, rows, scarecrow and gardener, a shed, three
  neighbours' beds. Hen, chicks and the pig left the village; the pig and its mud are on the meadow's farm.
- New places: `square`, `brook`, `hedgearch`, `hut`, `houses`; new shot `plein`. Hide spots and the birdwatcher moved
  (paper.js `HIDES`, `WATCH`).

## Built, steps 2 and 3 (2026-12-20): the houses answer, the villagers, the letters

- `village.js townhouse`: hinged doors (a tap on a house opens its door a moment), shutters that swing on a tap and
  shut one by one in the evening, open in the morning. `villagers.js windows`: a tap on a pane; the accordion man's
  window gives a few notes.
- The window lady (`raamvrouw`, `PEOPLE3`) leans out of her upper window: waves when she is near, shakes out a rug or
  waters her flowers now and then. A ginger cat (`dorpskat`) on grandma's sill purrs at a tap.
- The postman (`postbode`) walks his round along the doors (z -3.0), opening each, and rests by the post office. The
  accordion man moved into the gap between the clothes shop and the window lady's house: in front of her door he hid her.
- (The letters were redone on 2026-12-22, see `dorp.md`; the spots and stamps below are the old ones.)
- Letters (optional, nothing waits on them): the first tap on the postman blows his five letters all over: in the
  park's hedge by the arch, on the fruit stall's awning, in the brook against the west footbridge, on the scarecrow's
  hat, by the old babies' pen. Up-high ones flutter down at a tap. Each has a stamp the colour of its door (muzikant,
  raam, oma, the gardens' shed, her own house). She carries one at a time; a wrong door knocks and keeps it; the right
  one opens, hearts and a coin. All five: he walks over and his cap is hers (`pet`, kids.js; in the wardrobe after).
  Letters flutter every few seconds, more after 50 s without a find. `S.gear.post = { drop, got, cap }`.
- Tests: `tests/t-dorp-post.mjs` (the whole thread), `t-dorp-letters.mjs` (each letter from where she looks),
  `t-dorp-houses.mjs` (day and evening).

## Built, step 4 (2026-12-20): the brook's toys and hidden bits (`brook.js`)

- A paper boat folded on the bank where the brook leaves the pond. A tap: she puts it on the water; it sails the whole
  brook, squashes under both footbridges, splashes down the little fall, out to sea, soaks and sinks. A new one lies
  on the bank once she is 7 away from it.
- A water wheel in the brook below the square (post on the gardens' bank), turning; a tap spins it fast, splashing.
- Reeds at the pond's north edge rustle and peep now and then; a tap and four ducklings paddle a lap of the pond.
- A nest on the window lady's gutter by the stairs: cheeps when she is near; a tap and three beaks open.
- Not built from the proposal: the cat on the hut's roof, a crab under the jetty, a giant pumpkin under leaves (the
  waterfront already has its pumpkin: one of each kind per island).
- Test: `tests/t-dorp-brook.mjs`.
