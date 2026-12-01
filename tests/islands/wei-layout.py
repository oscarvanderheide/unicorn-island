# Draws the meadow's proposed layout over its map (world coordinates): python3 tests/islands/wei-layout.py, then PORT=9481 node cdp.mjs tests/islands/shoot-layout.mjs -> tmp-shots/wei-layout.png. Needs tmp-shots/map-wei.json (tests/t-paper-map.mjs).
import json, math, os
M = json.load(open('tmp-shots/map-wei.json'))
V = M['view']; W, H = 1600, 920
def P(x, z): return ((x - V['x']) / V['w'] * W, (z - V['z']) / V['h'] * H)
k = W / V['w']
out = []
def poly(pts, **a):
    s = ' '.join('%.1f,%.1f' % P(x, z) for x, z in pts)
    out.append('<polygon points="%s" %s/>' % (s, ' '.join('%s="%s"' % (n.replace('_', '-'), v) for n, v in a.items())))
def line(pts, **a):
    s = ' '.join('%.1f,%.1f' % P(x, z) for x, z in pts)
    out.append('<polyline points="%s" fill="none" stroke-linecap="round" stroke-linejoin="round" %s/>' % (s, ' '.join('%s="%s"' % (n.replace('_', '-'), v) for n, v in a.items())))
def circ(x, z, r, **a):
    cx, cy = P(x, z); out.append('<circle cx="%.1f" cy="%.1f" r="%.1f" %s/>' % (cx, cy, r * k, ' '.join('%s="%s"' % (n.replace('_', '-'), v) for n, v in a.items())))
def text(x, z, s, size=15, col='#2b2420', bold=True, anchor='middle'):
    cx, cy = P(x, z)
    out.append('<text x="%.1f" y="%.1f" font-size="%d" font-weight="%d" fill="%s" stroke="#fffaf0" stroke-width="4" paint-order="stroke" text-anchor="%s" dominant-baseline="middle" font-family="ui-rounded,system-ui,sans-serif">%s</text>' % (cx, cy, size, 700 if bold else 500, col, anchor, s))
def blob(cx, cz, rx, rz, n=40, wob=0.05, seed=1):
    return [(cx + rx * math.cos(a) * (1 + wob * math.sin(3 * a + seed)), cz + rz * math.sin(a) * (1 + wob * math.cos(2 * a + seed))) for a in [i / n * 6.283 for i in range(n)]]
def rect(x0, z0, x1, z1, ang=0.0, r=0.35):
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2; hw, hd = (x1 - x0) / 2, (z1 - z0) / 2; pts = []
    for i in range(40):
        a = i / 40 * 6.283
        sx = math.copysign(1, math.cos(a)) * (hw - r) + math.cos(a) * r
        sz = math.copysign(1, math.sin(a)) * (hd - r) + math.sin(a) * r
        pts.append((cx + sx * math.cos(ang) - sz * math.sin(ang), cz + sx * math.sin(ang) + sz * math.cos(ang)))
    return pts
def arrow(a, b, col='#c0392b'):
    (x0, y0), (x1, y1) = P(*a), P(*b)
    out.append('<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="2.5" stroke-dasharray="7 5" marker-end="url(#ah)"/>' % (x0, y0, x1, y1, col))
def cross(x, z, col='#c0392b'):
    cx, cy = P(x, z); d = 9
    out.append('<path d="M%.1f %.1f L%.1f %.1f M%.1f %.1f L%.1f %.1f" stroke="%s" stroke-width="3.5" stroke-linecap="round"/>' % (cx - d, cy - d, cx + d, cy + d, cx - d, cy + d, cx + d, cy - d, col))
COL = dict(wheat='#e7c95e', poppy='#e0735e', lavender='#a993cf', hedge='#5f8248', lane='#efe3c3', laneE='#b9a57a',
           yard='#dcc49a', green='#d8e6a0', pasture='#c6dc8a', rise='#8a6a3a', tree='#5d8a45', note='#1f5fa8')
WASH = '<rect x="0" y="0" width="%d" height="%d" fill="#fffaf0" opacity="0.58"/>' % (W, H)

# ---- the low rises (no stairs: she steps up 0.34 by herself)
for pts, h in [(blob(34.9, 1.15, 4.6, 2.0, seed=2), '0.25'), (blob(51.3, -4.8, 2.5, 2.0, seed=4), '0.15'), (blob(48.0, 7.3, 4.2, 2.6, seed=5), '0.2')]:
    poly(pts, fill='#b8925a', fill_opacity='0.18', stroke=COL['rise'], stroke_width=2.5, stroke_dasharray='10 6')

# ---- the north quilt: three strips side by side, one slant, sharing hedgerows, on the 0.25 rise
ang = -0.08
for i, kind in enumerate(['wheat', 'poppy', 'lavender']):
    x0 = 31.2 + i * 2.55
    poly(rect(x0, -0.2, x0 + 2.5, 2.5, ang, 0.25), fill=COL[kind], stroke=COL['hedge'], stroke_width=3)
# ---- the farm's own wheat, by the house, on the 0.15 rise
poly(rect(49.4, -6.3, 53.2, -3.4, 0.05, 0.3), fill=COL['wheat'], stroke=COL['hedge'], stroke_width=3)
# ---- the south quilt: strips lying east-west, stepping down to the shore, on the 0.2 rise
for i, kind in enumerate(['lavender', 'poppy', 'wheat']):
    z0 = 5.2 + i * 1.45
    poly(rect(44.6, z0, 51.4, z0 + 1.4, 0.06, 0.25), fill=COL[kind], stroke=COL['hedge'], stroke_width=3)
# ---- the sheep's pasture, fenced, south-west
poly(blob(36.2, 8.0, 4.6, 2.5, seed=7), fill=COL['pasture'], stroke='#8a5a2a', stroke_width=3, stroke_dasharray='3 5')
# ---- the farmyard: trodden earth in front of the house
poly(blob(47.6, -1.7, 2.6, 1.25, seed=3), fill=COL['yard'], stroke=COL['laneE'], stroke_width=1.5)
# ---- the green: open lawn for the balloon and the trampoline
poly(blob(57.2, -1.2, 3.2, 2.6, seed=9), fill=COL['green'], stroke='#93ab5c', stroke_width=2)
# ---- dandelion corners: wild, at the edges
for x, z in [(55.2, 6.4), (71.6, 4.4)]:
    poly(blob(x, z, 1.4, 1.0, seed=x), fill='#eef0d8', stroke='#b9be95', stroke_width=1.5)

# ---- ways
LANE = dict(stroke=COL['lane'], stroke_width=0.95 * k)
EDGE = dict(stroke=COL['laneE'], stroke_width=0.95 * k + 4)
TRACK = dict(stroke=COL['lane'], stroke_width=0.6 * k)
TEDGE = dict(stroke=COL['laneE'], stroke_width=0.6 * k + 4)
main = [(29.6, 3.9), (33, 3.5), (37, 3.9), (40.6, 3.7), (42.6, 3.7), (45.5, 2.7), (49, 2.4), (52.5, 2.5), (57, 2.3), (60.5, 1.6), (63.2, 1.0)]
bank = [(63.2, 1.0), (66.5, 1.5), (70.0, 1.2), (72.6, 0.0), (73.6, -1.6), (73.85, -3.3)]
hill = [(42.6, 3.7), (41.6, 2.0), (40.2, 0.6), (39.5, -0.3)]
south = [(42.6, 3.7), (43.0, 6.0), (43.4, 8.5), (43.6, 11.0)]
yard = [(47.0, 2.6), (47.4, 0.0), (47.5, -0.6)]
jet = [(52.6, 2.5), (52.8, 5.5), (53.0, 8.4), (53.2, 9.6)]
for w in [main, bank, hill, south]: line(w, **EDGE)
for w in [yard, jet]: line(w, **TEDGE)
for w in [main, bank, hill, south]: line(w, **LANE)
for w in [yard, jet]: line(w, **TRACK)
circ(42.6, 3.7, 1.7, fill=COL['lane'], stroke=COL['laneE'], stroke_width=2)
# the singing stones over the pool (as now), and on from the last stone to the mountain's steps
for x, z in [(72.6, -1.4), (73.1, -2.0), (73.5, -2.7)]:
    circ(x, z, 0.28, fill='#f4efe4', stroke='#9a8f7a', stroke_width=1.5)

# ---- trees in groves (not in a row): the hill's back, behind the farmhouse, the south-east corner
for x, z in [(33.6, -7.6), (34.8, -8.3), (36.0, -7.9), (43.4, -8.2), (44.6, -8.6), (52.0, -7.6), (55.0, -6.6), (56.0, -7.1), (74.0, 6.0), (75.0, 5.0), (30.8, 9.6), (31.6, 10.6)]:
    circ(x, z, 0.62, fill=COL['tree'], fill_opacity='0.85', stroke='#2f5a2a', stroke_width=2)

# ---- what moves, what goes
arrow((38.75, 8.2), (55.3, -0.2))        # trampoline to the green
arrow((60.05, -1.8), (62.6, -1.9))       # painter to the pool's bank, facing the fall
arrow((50.6, 6.6), (36.0, 8.2))          # sheep to the pasture
arrow((52.6, -0.5), (64.5, 1.9))         # cows to drink at the pool
for x, z in [(62.75, -5.9), (60.6, -4.2), (65.3, 4.5), (70.0, 5.6)]:
    cross(x, z)

# ---- labels
L = [(37.5, -5.0, 'windy hill · kite'), (35.9, -2.2, 'flute'), (47.35, -4.2, 'FARMHOUSE'), (47.6, -1.7, 'farmyard · cake table'),
     (51.3, -4.8, 'farm wheat · bales'), (57.9, -3.0, 'balloon'), (55.5, 0.2, 'trampoline'), (57.4, -1.4, 'the green'),
     (35.0, 1.1, 'north quilt'), (48.0, 7.3, 'south quilt'), (36.2, 8.0, 'sheep pasture · lamb'), (66.6, -1.4, 'singing stones'),
     (62.6, -2.5, 'painter'), (65.0, 2.4, 'cows drink'), (63.0, 7.0, 'giant asleep'), (67.3, -9.0, 'mountain · nest'),
     (55.2, 6.4, 'dandelions'), (71.6, 4.4, 'dandelions'), (53.2, 10.5, 'jetty'), (30.0, 2.8, 'from the village'),
     (43.6, 12.0, 'to the beach'), (74.0, -4.2, 'steps up')]
for x, z, s in L: text(x, z, s, 14 if s.isupper() or ' · ' in s else 13)

# numbered notes
NOTES = [
 (31.2, -0.9, '1'), (49.4, -6.9, '2'), (44.3, 4.9, '3'), (31.8, 6.0, '4'), (60.0, -3.4, '5'), (61.0, 0.4, '6'), (73.2, 1.2, '7'), (62.75, -6.6, '8')]
for x, z, n in NOTES:
    cx, cy = P(x, z)
    out.append('<circle cx="%.1f" cy="%.1f" r="12" fill="%s"/><text x="%.1f" y="%.1f" font-size="14" font-weight="700" fill="#fff" text-anchor="middle" dominant-baseline="central" font-family="ui-rounded,system-ui,sans-serif">%s</text>' % (cx, cy, COL['note'], cx, cy + 0.5, n))

legend = '''
<div class="leg">
 <b>The meadow: farm valley between two heights (proposal; faded underneath: the meadow today)</b>
 <ol>
  <li>North quilt: wheat, poppy, lavender strips side by side on a low rise (0.25) at the hill's foot</li>
  <li>Farm wheat beside the farmhouse, hay bales at its end (slight rise 0.15)</li>
  <li>South quilt: three strips stepping down towards the shore (0.2)</li>
  <li>Sheep pasture, fenced, with the lamb; no field under it</li>
  <li>The green: open lawn for the balloon and the trampoline</li>
  <li>The lane ends at the pool; cows drink there; painter on the west bank, facing the fall</li>
  <li>Round the pool's south bank (or over the singing stones) to the mountain's steps</li>
  <li>Gone: the tree in the mountain, the bale at the rock, the east-lobe fields</li>
 </ol>
 <span class="k"><i style="background:#b8925a33;border:2px dashed #8a6a3a"></i>low rise, no stairs</span>
 <span class="k"><i style="background:#c6dc8a;border:2px dotted #8a5a2a"></i>fenced pasture</span>
 <span class="k"><i style="background:#5d8a45;border-radius:50%"></i>tree grove</span>
 <span class="k"><b style="color:#c0392b">⤍ ✕</b> moves / goes</span>
</div>'''
html = '''<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#2c2226;font-family:ui-rounded,system-ui,sans-serif}
.wrap{position:relative;width:%dpx;height:%dpx;background:#fffaf0}
.wrap img,.wrap svg{position:absolute;left:0;top:0;width:%dpx;height:%dpx}
.leg{position:absolute;left:0;top:%dpx;width:%dpx;box-sizing:border-box;columns:2;column-gap:28px;border-radius:0;background:#fffaf0ee;border-radius:12px;padding:10px 14px;font-size:12.5px;line-height:1.35;color:#2b2420;box-shadow:0 3px 0 #b9a888}
.leg b{font-size:14px}.leg ol{margin:6px 0 6px 18px;padding:0}.leg li::marker{color:#1f5fa8;font-weight:700}
.k{display:inline-flex;align-items:center;gap:5px;margin-right:12px;font-size:12px}.k i{display:inline-block;width:18px;height:12px}
</style></head><body><div class="wrap"><img src="../paper/islands/wei-map.jpg">
<svg viewBox="0 0 %d %d" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c0392b"/></marker></defs>%s%s</svg>%s</div></body></html>''' % (W, H + 120, W, H, H, W, W, H, WASH, '\n'.join(out), legend)
open('tmp-my/layout.html', 'w').write(html)
print('ok')
