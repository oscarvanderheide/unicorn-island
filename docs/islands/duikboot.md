# The submarine islet (`set-duikboot.js`)

An island with a submarine at a jetty in the water. She enters it and goes down, seen flat from the side as when
diving. The reward is a mermaid's tail that lets her swim in the open sea. The walrus captain, the waterline shot and everything down below were pitched by Claude.

A bonus out at sea between the village and the beach (`ORIGIN.duikboot`, south-west of the beach's dune), reached only
by the flying unicorn, like the rocket islet.

1. **One idea:** a little rocky harbour where a round yellow submarine waits at its jetty.
2. **Landmarks:** the yellow submarine lying side-on along the jetty's end, in front, close to the camera; the walrus's
   hut of tarred planks with a round window, at the back on the rise; a red-and-white harbour light on the rock at the
   east point.
3. **Zones:** the landing on the lawn in the north-east, where the unicorn puts her down; the harbour in the south (the
   jetty, the walrus, the submarine); the hut and its lobster pots on the rise behind.
4. **Paths:** one way of trodden shingle from the landing down to the jetty's notch, as wide as the planks at the notch;
   a branch up to the hut's door. Nothing else.
5. **Height:** the land rises gently to the north (a low rise of grey rock with the hut), so the camera's view, looking
   north, ends at the hut and the light.
6. **Its own plants:** sea thrift (pink pompoms) in two patches on the rise's foot, blue-grey sea kale in one patch by the
   hut. Grey basalt boulders with barnacles.
7. **What must stay:** the jetty and the moored submarine (the deep sea's way in and out, `S.door('diepzee')`), the walrus
   at the jetty's end, the places `start`, `jetty`, `hut`, `light`.

Down below (`set-diepzee.js`, a room seen from the side): the shelf slopes from the jetty on the left down into the dark
on the right. Sunlit turquoise at the top (fish, seaweed), twilight blue in the middle (the wreck on a ledge with the shy
octopus, the jellyfish, the whale far back), the deep at the bottom (the coral that plays notes, the bubble vents, the
anglerfish that follows the headlight).

The reward: once the octopus has come out of the wreck, a little chest shows in its hole. The claw lifts it, and back at
the jetty the walrus opens it: the mermaid tail (`gear.tail`). With it the open sea is hers to swim in (paper.js `seaAt`:
her and her unicorn only, from any beach; never within a few steps of the castle's shore, which stays for
flying). Out at sea the tail's fin flicks up behind her now and then.

## From the plan

**The picture runs ahead of her with her own steps**, so that the next place shows, and can be tapped, well before she is there (`leads: true` in the set, `ahead` on a shot, `paper.js`). She stops, it stops.

From the old plan, moved here on 2026-12-11: decisions about this island and how it was first built. Where this and the brief above disagree, the brief is newer.

### The submarine and the mermaid tail (built 2026-12-02)

A bonus after flying: an island with a submarine at a jetty; the reward a mermaid's tail to swim in the open
sea.
- **The islet** (`set-duikboot.js`, brief `islands/duikboot.md`): reached only by flying. A walrus captain, his hut, a
  harbour light, a jetty with a round yellow paper submarine (`sub.js`). A tap on it: her sister comes, the walrus opens
  the tower's door, in they go, down it goes.
- **The deep sea** (`set-diepzee.js`, a room seen from the side): sunlit, twilight and deep bands; everyone at a porthole;
  the ping, the claw on a swinging cable, sea stars, bubble vents, the shy octopus in the wreck (three frights and it
  comes out), the whale's duet, the anglerfish, the singing coral. Its figures are on `zee.html`.
- **The tail:** the octopus was sitting on a chest. The claw lifts it, the walrus opens it on the jetty, and the tail is
  hers (`gear.tail`). Then the open sea is a floor for her and her unicorn (`seaAt` in paper.js; everyone else's
  floors are as before). Kept off the castle's shore, so the castle stays for flying. Its fin flicks up behind her.
- Still open: her sister does not swim along (she goes home when they leave the islet, as from every island); a far tap from the sea onto land walks only as far as the way-finder
  reaches (a tap is rarely far).

## Sound effects

The captain answers a tap. Underwater, the octopus, lantern fish, jellies and school have their own sounds. The whale replies to sonar with a recorded call and keeps the separate pitched puzzle cues.
