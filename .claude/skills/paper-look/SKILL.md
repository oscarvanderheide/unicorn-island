---
name: paper-look
description: A second pair of eyes on how an island of the game looks from the camera before it is shown. Shoots every named place of the island(s) at a phone's size and has a reviewer who did not build it look for overlaps, hidden figures, scattered planting, copied props and cramped spots. Part of testing thoroughly (skill testing): use it when asked for, or before a version goes to the children's address, not after every change. Also when asked "/paper-look <island>".
---

# /paper-look <island ...> [places]

Many corrections are about things a screenshot already showed: a prop running into the bed, a tree in front of her, flowers scattered like litter, a ladder through her. Whoever placed them looks at the shot and sees what they meant to build. This skill has someone else look.

Islands (set names): `dorp` `bos` `wei` `strand` `regenboog` `sneeuw` `kasteel`, and rooms such as `huis` `boomhut` `kasteelzaal`. No island given: the ones changed on this branch (`git diff --name-only origin/main -- game/set-*.js`). Optional places: `PLACES=start,swing`.

## 1. Shoot

From the root of your task worktree, with its server running (`.claude/tools/task.sh start` printed both ports; `cat "$(git rev-parse --absolute-git-dir)/task-ports"` shows them again):

```sh
SETS=wei,dorp node cdp.mjs tests/t-paper-placelook.mjs     # PLACES=a,b for only those
```

The shots land in `tmp-shots/look-<set>-<place>.png`, 750 × 313 points at ×2, a phone held lying down. A film on arriving is waited out.

## 2. Hand them to a reviewer who did not build it

Start one Agent per island (general-purpose, all in one message so they run side by side). Give each **only** the absolute paths of its shots and the checklist below, not what you changed or meant: a reviewer told the intent sees the intent. Ask for a list per shot: the place, what is wrong, where in the picture, how bad (noticeable at a glance / only looking closely), and the plainest fix (move it which way, take it out). Nothing wrong is a fine answer.

Checklist (each line has gone wrong before):
- **Running into each other.** Seen from this camera, does any thing stand through or against another (a toy level with a bed runs into it, a mirror in front of a bed, a ball under a slide's foot, a pinwheel where she lands)? Furniture or props crammed with no room round them?
- **Figures hidden.** Is the girl, her sister or the unicorn hidden or cut off by something between them and the camera (a tree, a hill's front row, a ladder, a lamp in front of what she holds up)? A faint see-through of her means something is in front of her: is that something needed there?
- **Planted, not scattered.** Ground cover grows in patches with bare lawn between, one kind and one family of colours per patch, thick in the middle; trees in groves of two or three at the back and sides. Wrong: an even scatter of many kinds, a tree in the middle of the view, anything astride a path's edge or a stepping stone.
- **Things make sense.** A path starts and ends at something; stepping stones do not run under a deck; water lies above its rim; a strip of sand or a wet edge narrows to nothing rather than stopping square; nothing hangs in mid-air (a chair, a rug, a lamp) unless it is meant to.
- **A real place.** Before looking for faults, write down: what place is this, who works or lives here, which things belong together? Then list every thing you cannot explain at the spot where it stands, things that could trade places without anyone minding, a thing alone on open lawn, a pen or fence that shuts nothing in, a person or animal on the wrong side of one.
- **This island's own.** Anything that looks like another island's thing (the village's windmills and garden flowers, the same lanterns, benches or tufts everywhere)?
- **The picture as a whole.** Busy blobs in the soft-focus foreground; a toy's spot so tight she covers it; an empty stretch that reads as unfinished.
- **Thought bubbles** in a shot: do the small puffs lead to the thinker's head?

Afterwards, yourself: read "How it feels" on the island's page and look at the shots once more. Is that what you feel? The reviewer does not get that page
beforehand.

## 3. Check, fix, shoot again

The reviewer can be wrong: look at each shot it names yourself before you act. A thing that belongs nowhere is fixed with the `placing-things` skill, not by nudging it. Fix what is real, shoot only those places again (`PLACES=`), once. Then report in a line or two what the look found, what you fixed, and what you left and why.
