# The hospital island (`set-ziekenhuis.js`, inside: `set-mri.js`)

Oscar, 2026-12-07: "a secret island with a hospital and inside it, there should be a way of going inside an MRI scanner
and then operator will see something funny inside the character going inside the scanner. Could be a cutscene. Make sure
there's enough other things to do see and interact with just like on other islands." (He demos the game to MRI
researchers.) Everything past his words is Claude's own pitch.

A secret: out at sea north-west, beyond the forest's west shore and the fortune-teller's pines, where nothing points at
it (`ORIGIN.ziekenhuis`). Only the flying unicorn gets there, as to the other bonus islands. `?set=ziekenhuis` starts there.

1. **One idea:** a friendly little hospital in a birch garden, where nothing hurts and everything answers a tap; inside it
   the big white scanner that sees what she is thinking.
2. **Landmarks:** the hospital at the back (white, three tall windows a floor, a pink heart with a white plus over the
   doors: no red cross, which is not ours to use); the rescue helicopter on its round pad in the west; the ambulance
   parked by the doors in the east; the birches round the back.
3. **Zones:** the landing in the south, where the unicorn puts her down; the path north to the doors; the helipad west of
   the path; the ambulance's bay east of it; the garden in the south-east with the bench and the patient.
4. **Paths:** one wide path from the landing to the doors; a branch west to the helipad, one east to the bench. Nothing
   else.
5. **Height:** flat, the helipad a low round step (she steps up onto it).
6. **Its own plants:** birches (white trunks, black marks, a light green crown) in groups at the back and by the bench;
   chamomile (white petals, yellow eyes) in patches by the doors and the bench.

## Inside (`set-mri.js`, a room far beside the world, in through the doors)

One wide doll's-house room in four parts, west to east:

- **The west wing** (`ward.js`). The bandage trolley wraps either sister from her toes up, leaving a gap for her smile. Tap again to unwind. The first visit unlocks the outfit for both sisters in the clothes shop. The spotted giraffe measures her, then makes her grow or shrink for a few seconds. The walk-in X-ray takes turns with the child and her unicorn. The bar reveals their bones and a beating heart, quicker for the unicorn. The latest picture joins the three animal films on the wall.

- **The check-up corner:** the doctor in her white coat with a stethoscope (a tap: she listens to her heart, ba-dum,
  ba-dum, and paper hearts float up; standing near her unicorn: its heart); a scale she steps onto (the needle swings and
  settles; her unicorn on it: round and round); a light box on the wall with an X-ray of something funny (a tap: the next
  one).
- **The scanner room:** the scanner, folded card: a tall white housing with a round bore, its opening facing east where
  the table runs out of it. The nurse beside it.
- **The control room**, east of a glass wall: the operator at her desk with a big monitor turned to the room.

**The scan** (a film; a tap on the scanner, its table or the nurse):

1. *on the table*: she walks to the table and sits on it, then lies back (her bed's way of lying down, no blanket); the
   nurse puts the head coil over her head and ear muffs on her. Her unicorn walks to the glass and waits there.
2. *in*: the table slides her into the bore, head first; the camera side-on from the room.
3. *the scan*: the camera goes into the control room, behind the operator: the scanner knocks and buzzes (soft), and the
   picture on the monitor fills in line by line: her head, from the side, in grey, as a real scan is.
4. *the funny part*: something in it that should not be there. The first time always the best one: the activity in her
   brain lights up red and yellow, in the shape of a unicorn (Oscar's audience will know the colours). After that, in
   turn: a little unicorn running in a wheel in her head; her brain full of the things she has eaten on her travels.
   The operator leans in, looks, looks at the window, looks again, and laughs till she has to hold the desk. Her unicorn
   at the glass neighs.
5. *out*: the table slides out, the nurse takes the coil off, she sits up and hops down. The first time a coin.

No letters or digits anywhere: not on the monitor, the console or the signs.

## What must stay

The places `start`, `deur`, `heli`, `ambulance`, `bank`; inside `start`, `scanner`, `dokter`, `weegschaal`,
`lichtbak`, `controle`; the toys `verband`, `meetlat`, `rontgen`, `mri` (the film), `dokter`, `weegschaal`, `lichtbak`, and outside `ambulance`, `heli`,
`patient` (their code: `hospitaltoys.js`).

## From the plan

Moved here from `paper/PLAN.md` on 2026-12-11: Oscar's decisions about this island and how it was first built. Where this and the brief above disagree, the brief is newer.

### The hospital island and the MRI scanner (Oscar, 2026-12-07)

"How about creating a secret island with a hospital and inside it, there should be a way of going inside an MRI scanner
and then operator will see something funny inside the character going inside the scanner. Could be a cutscene. Make sure
there's enough other things to do see and interact with just like on other islands." (For a talk to MRI researchers,
demoing what Claude Code can make.) Built the same day (`set-ziekenhuis.js` outside, `set-mri.js` inside, the toys in
`hospitaltoys.js`, the scan pictures in `scan.js`, figures on `ziekenhuis.html`, brief `islands/ziekenhuis.md`); what
goes beyond his words is Claude's own.

- **Where:** a secret out at sea north-west beyond the forest (`ORIGIN.ziekenhuis`), reached only by the flying unicorn
  (`?set=ziekenhuis` starts there). A white hospital with a pink heart-and-plus sign (not a red cross), glass doors that
  slide open as she comes, birches and chamomile in patches.
- **The scan (a film):** a tap on the scanner, its table or the nurse. She lies down on the table, the nurse lays the head
  coil over her head, the table slides her in head first; the camera goes behind the glass to the operator while the
  scanner knocks and buzzes and her head comes in line by line on the monitor, a grey sagittal slice. Then the funny
  part, in turn: her brain's activity lighting up red and yellow in the shape of a unicorn (with a colour bar), a unicorn
  running in a wheel in her head, the sweets she ate. The operator leans in, stares over her glasses and laughs till she
  cries. Back out, a coin the first time.
- **Inside, the check-up corner (Claude's):** the doctor listens to her heart with the stethoscope (ba-dum, paper hearts
  float up), every other time her unicorn's, quicker and higher; a scale whose needle swings on a real spring, round and
  round when her unicorn hops on; a light box with X-rays in turn: a cat that swallowed a fish, a dog with a rubber duck in
  its tummy, a unicorn whose horn is a bone too.
- **Outside (Claude's):** an ambulance whose blue lamps flash and sing two notes (it wakes the grandpa); a pink helicopter
  on its pad: each tap gives the rotor a push, it slows by itself, and pushed fast enough it lifts off, hovers rocking and
  settles again (a coin the first lift-off); a grandpa in a wheelchair with his leg in plaster under the birches, asleep,
  who waves his crutch and wiggles his toes; three coins lying about.
