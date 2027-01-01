# A faster start: cards first, then what her saved game needs

Step 1 is a plan. What steps 2 and 3 were after is built in another way, "Only what is nearby" in [build.md](build.md): the game starts with only the part of the world her save is at, and the other parts come when she goes there, behind clouds. So the rest never comes in bit by bit while she plays. The times below are from before that. It follows on "How long the start takes" in [build.md](build.md).

## What happens now

1. The title shows, and the code comes in: about 0.5 s.
2. The whole world is built for the game that was played last: 39 places, about 2.9 s. Then the first picture: about 1 s.
3. Only then do the save cards come, at about 4 to 5 s.
4. A tap on **another** card starts the page again and builds the whole world a second time: about 5 s more.

Times are from a MacBook with other work running. An imitated phone takes one and a half to two times as long. No real iPhone was timed.

| Place | Building it |
|---|---|
| Village | 0.5 s |
| Forest | 0.5 s |
| Fair | 0.5 s |
| Farm | 0.35 s |
| Beach | 0.3 s |
| Castle | 0.25 s |
| All 33 others together (rooms, snow, traffic island, moon) | 0.5 s |

Drawing the cards takes a few thousandths of a second and needs no world at all.

## What each saved game needs

Counted with the camera at up to nine places on each island: which islands does it look at? The count uses boxes round the islands, so it says too much rather than too little.

| She is | Also in the picture | To build first | Can wait |
|---|---|---|---|
| Asleep, a new game | nothing | the bedroom, next to nothing | 2.9 s |
| In the village or at home | forest, farm, snow | 1.4 s | 1.5 s |
| In the forest | village, snow | 1.0 s | 1.9 s |
| On the farm or the beach | the other one, village, forest, sometimes the castle | 1.6 to 1.9 s | 1.0 to 1.2 s |
| At the fair | beach, farm, castle | 1.4 s | 1.5 s |
| At the castle | the farm, from one place | 0.6 s | 2.3 s |
| On the snow | forest, sometimes the farm | 0.9 s | 2.0 s |

So the village alone is not enough for a game at home: the forest and the farm would be missing behind it.

## Step 1: the cards first

The cards come right after the title, at about 1.5 to 2 s. The world is built behind them while somebody chooses. It is still the whole world, in the same order as now.

- **The choice comes before the save is read.** Any card then goes straight in, and the second start of 5 s is gone.
- **Chosen before the world is there:** the chosen card stays up, the three dots bounce under it, and she goes in as soon as it is ready.
- **Chosen later:** she goes straight in.
- **It looks a little different:** behind the cards it is plain dark blue until the world is there. Now the room shows through.

What has to change in `paper.js`:

- `SAVED` and `saveSlot` are fixed when the page opens. They become something set by the choice.
- Coins she has already picked up are left out **while** the world is built (`coinAt`, `takenCoins`). They have to be taken away afterwards, when the save is read.
- The photos belong to a save and are opened with it (`makePhotos`). That waits for the choice.
- The building breathes only between two places, so a tap could wait half a second, longer on a phone. The big islands get breaths in between, or the press shows by itself without the page.
- The bin under a card, a new game with its mirror, and the controller have to work while the building goes on.

**Gain:** about 2.5 s sooner to the cards, and about 5 s less for the second girl's game. **Risk:** small. The world is the same one.

## Step 2: her own island first

The chosen save says where she is (`isle`, `where`). That island is built first, then what is in its picture, by the table above. Before the choice it goes by the save played last; another choice changes only the order of what is still to come.

She still goes in only when everything is there, so this step brings nothing by itself. It makes step 3 possible, and it can be checked: the finished world must be the same whatever the order.

- **An order in `lands.js`:** for each island, what its pictures need.
- **The list of places keeps its fixed order,** whatever is built first. Much code takes the first one that fits.
- **Things handed from one place to another** (`S.shared`: the boat, the zip line's end, the castle's tower, the star) have to work in either order. Most ask only when they need it. Each one is gone through.

## Step 3: in before the rest is there

She goes in as soon as what is in the picture is built. The rest comes in small pieces while she plays.

- **Small pieces.** One island in one go is a hitch of half a second, longer on a phone. Each big island's `build` has to be able to pause, and so do its grass and its gluing. At about 4 thousandths of a second per picture the rest takes some 10 to 20 s.
- **Not while it would show:** it pauses during a film or a ride, and an island appears only outside the picture.
- **She is faster than the building.** A door finishes its room in the dark of the door. Before a bridge, the boat or flying, the island she heads for goes first. If it is still not there, a short dark moment finishes it. She never meets an empty sea or a closed way.
- **The sea** is cut round every island. It has to know all outlines beforehand, or it runs through an island that comes later.
- **The save is applied again to every late island:** opened gates, the pumpkin, the fair risen or not, animals at the table that come from elsewhere.

**Gain:** 1 to 2.3 s sooner in the game, by the table. Only for whoever chooses quickly: after step 1 most of this passes while the cards are up. **Risk:** much larger. Nearly everything that loops over all islands may now find one missing.

## Saves stay safe

- Nothing is written until the chosen game is completely back. That lock (`saving`) is there already and stays.
- Until the choice the saves are only read. The keys keep their names.
- In step 3 a game is written only from what the save itself holds, never from an island that is not there yet.
- Before shipping: choose each of three saves at every moment of the building, close the page halfway, throw one away halfway. All three must be unchanged, apart from the one thrown away.

## Memory on an iPhone

- Step 1 builds the same world once. Changing cards no longer needs a second one. The peak should stay as it is: 1.5 to 1.7 GB in the last runs.
- Step 3 starts lower and ends the same. Building and playing at once could make a new peak, so it is measured with `tests/tools/safari/run.sh`, in turns with the version before.
- Nothing is built twice or kept as a copy.

## Order and stopping points

1. Build step 1 and try it on a real iPhone.
2. Is the wait after choosing still annoying there? Then steps 2 and 3, starting with the castle and the forest, where they bring most. Otherwise stop.

Each step goes to the test address by itself and can be taken back by itself.
