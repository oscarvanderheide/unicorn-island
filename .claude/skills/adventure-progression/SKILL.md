---
name: adventure-progression
description: Use when planning or changing gates, routes, landings, reveals, quest objects, saves or story resets. Check which places can be seen, entered and left at every stage, including shortcuts by flight.
---

# Walk the adventure in both directions

Read the island's page (`docs/islands/<island>.md`), the plan it names, island-design and story-beats. Preserve the requested order and all promised freedoms. Discuss any proposed removal of a route, puzzle or branch with the owner first. A plan alone authorizes no game changes.

## Draw the boundaries before placing props

Draw one map with a separate overlay or small map for each meaningful stage. Mark the current physical barrier, what is visible from foot and air, walkable and landable ground, ways back, optional detours and the event that changes the map. Include both orders of independent tasks. Name the visible consequence of each event.

Trace the perimeter. A wall must meet something impassable at both ends. Check water edges, slopes, gaps behind buildings, moving platforms and approaches from the wrong side. Give every accessible place a way out. After opening, the physical change and return route should persist for the story round.

## Ask what can bypass it

- Approach on foot, riding, by boat and by air wherever available. Try tapping an object through a barrier. Check companions, automatic walks, doors and returning from rooms too.
- Treat what she sees and where she can land as separate questions. Test directly overhead and the search for nearby ground over water, a wall or an island edge. A hidden lawn can still be a shortcut. Keep other islands reachable.
- Trace each essential object through pickup, competing uses, leaving, reloading and spending it. Explain how she recovers it. No duplicated gifts, vanished keys or replay of a whole puzzle to replace a lost item.
- Leave before a change, during the transition and after it. Resume with scenery, position, characters, rewards and exits in agreement. Check older saves and a fresh dream. Protect the girls' real saves. Use isolated test saves only.

- A way on is as easy to tap as it looks: a four-year-old's finger lands beside it and stays down long, on a phone. She never walks up to a door and then stands there with nothing happening. For a door: `byTap` (docs/plan/build.md).

## Prove the route

Let the one look (skill `testing`, two minutes at most) walk through the boundary you changed; think the rest through in the code. When thorough testing was asked for, show a failed shortcut, a legitimate opening and a return after reload. Both branch orders and skipped optional activities: in the code, or when thorough testing was asked for.  Use real taps in both directions at 750 × 313. In that thorough test, follow the candy exits test for reachability. A jump to a story point is useful setup but cannot prove the path there. Check airborne and ground views separately. Record any untested transition and its risk. Independent-playtesting only when thorough testing was asked for.
