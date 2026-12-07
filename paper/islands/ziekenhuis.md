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

One wide doll's-house room in three parts, west to east:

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
`lichtbak`, `controle`; the toys `mri` (the film), `dokter`, `weegschaal`, `lichtbak`, and outside `ambulance`, `heli`,
`patient` (their code: `hospitaltoys.js`).
