"""The tower's puzzles, checked: python3 check.py. Can each be solved, is there a way to get stuck, how many answers?"""
from collections import deque
from itertools import product

# 1. The stairs that fold. A strip shows one flight and folds the other away; a tab works from the ledge it hangs on.
STRIPS = {'red': (('F', '1'), ('2', '3')), 'blue': (('1', '2'), ('1', '3')), 'yellow': (('3', 'T'), ('F', '2'))}
TABS = {'red': 'F', 'blue': '1', 'yellow': '1'}
START = ('F', (1, 0, 1))  # out: second to third, first to second, floor to second
names = list(STRIPS)


def steps(s):
    at, st = s
    for i, n in enumerate(names):
        if TABS[n] == at:
            yield (at, tuple(1 - v if j == i else v for j, v in enumerate(st))), 'pull ' + n
    for i, n in enumerate(names):
        a, b = STRIPS[n][st[i]]
        if at in (a, b):
            to = b if at == a else a
            yield (to, st), 'to ' + to


seen, todo = {START}, deque([START])
while todo:
    s = todo.popleft()
    if s[0] != 'T':
        for t, _ in steps(s):
            if t not in seen:
                seen.add(t)
                todo.append(t)
good, more = {s for s in seen if s[0] == 'T'}, True
while more:
    new = {s for s in seen - good if any(t in good for t, _ in steps(s))}
    good |= new
    more = bool(new)
print('stairs:', len(seen), 'ways it can stand,', len(seen - good), 'of them stuck')


def walk(plan):
    s = START
    for m in plan:
        s = next((t for t, n in steps(s) if n == m), None)
        if s is None:
            return 'does not work'
    return 'reaches the door' if s[0] == 'T' else 'ends at ' + s[0]


print('  down again and yellow:', walk(['to 2', 'to 3', 'to 2', 'to 1', 'pull yellow', 'to 2', 'to 3', 'to T']))
print('  all three tabs:', walk(['pull red', 'to 1', 'pull blue', 'pull yellow', 'to 3', 'to T']))

# 2. The room that tips. Two girls (6 each) and the baby (3), each on one of four mats: far left, left, right, far right.
MATS = (-2, -1, 1, 2)
level = [p for p in product(MATS, repeat=3) if 6 * p[0] + 6 * p[1] + 3 * p[2] == 0]
print('tipping room:', len(MATS) ** 3, 'ways to stand, level in', len(level), level)
