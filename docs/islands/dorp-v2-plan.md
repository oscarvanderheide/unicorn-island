# The village, version 2: proposal (2026-12-20, awaiting Oscar)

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
