# Fossils (since 2.83.0), a pixel at a time: the places where one lies in the ground, the field lab with its tank, and the fossils themselves.
#
#   python3 tools/fossil/fossil.py            writes assets/br_fossil.png
#   python3 tools/fossil/fossil.py look.png   also writes it six times as big, to look at
#
# assets/br_fossil.png:  0,0     the pit from above, 56 x 40 a cell: a row each for sand, earth and a cave's floor; five in a row, from the first tips of bone to the empty hole
#                        0,120   the fossils, 18 x 18 each, in the order of PICS
#                        0,138   the wooden floor of the lab, 128 x 40; 128,138 the plate you stand on, 48 x 28
#                        176,138 the small things: sign 18 x 24, spade 18 x 24, lantern 12 x 16, crate 28 x 24, console 26 x 32
#                        0,180   the tent, 76 x 64; 76,180 the tank's back, 40 x 64; 116,180 its glass and frame, 40 x 64; 156,180 the floodlight, 16 x 48
# All of it is this game's own drawing. (What the fossils are called, and who comes out of them, is as in the games.)
import math, os, random, sys
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
INK = (32, 20, 28)


def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, u): return tuple(int(round(a[i] + (b[i] - a[i]) * u)) for i in range(3))


class Pic:  # a small picture: shapes with light from the top left, and one dark line round all of it
    def __init__(self, w, h): self.w, self.h, self.p = w, h, {}
    def put(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h: self.p[(x, y)] = c
    def rect(self, x, y, w, h, c):
        for j in range(h):
            for i in range(w): self.put(x + i, y + j, c)
    def box(self, x, y, w, h, c, hi=0.3, lo=0.3):  # a flat piece with a lit top and left edge
        L, D = mix(c, (255, 255, 240), hi), mix(c, (24, 14, 40), lo)
        for j in range(h):
            for i in range(w): self.put(x + i, y + j, L if j == 0 or (i == 0 and j < h - 1) else D if j == h - 1 or i == w - 1 else c)
    def mask(self, pts):
        im = Image.new('1', (self.w, self.h), 0); ImageDraw.Draw(im).polygon(pts, fill=1); q = im.load(); return {(x, y) for y in range(self.h) for x in range(self.w) if q[x, y]}
    def shape(self, M, c, hi=0.35, lo=0.35):  # a set of texels: lit where nothing lies above or to the left, dark where nothing lies below or to the right
        L, D = mix(c, (255, 252, 232), hi), mix(c, (30, 16, 44), lo)
        for (x, y) in M:
            up, lf, dn, rt = (x, y - 1) in M, (x - 1, y) in M, (x, y + 1) in M, (x + 1, y) in M; self.put(x, y, L if not up or (not lf and dn) else D if not dn or not rt else c)
    def ell(self, cx, cy, rx, ry): return {(x, y) for y in range(self.h) for x in range(self.w) if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1}
    def ink(self, col=INK):  # the line round it
        S = set(self.p)
        for (x, y) in S:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + dx, y + dy)
                if q not in S: self.put(q[0], q[1], col)
    def art(self, rows, pal, x0=0, y0=0):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in pal: self.put(x0 + i, y0 + j, pal[ch])
    def onto(self, im, x, y, al=255):
        for (i, j), c in self.p.items(): im.putpixel((x + i, y + j), tuple(c) + (al,) if len(c) == 3 else tuple(c))


# ----- the fossils: K the line, o lit, # stone or bone, x in shade, d deep, and two of its own -----
BONE = {'K': '2c2028', 'o': 'f6ecd0', '#': 'd8c49c', 'x': 'a88c68', 'd': '74583f'}
def pal(**k):
    P = dict(BONE); P.update(k); return {a: rgb(b) for a, b in P.items()}
STONE = {'S': '9a8c84', 's': '78695f', 'L': 'c0b4a8', 'D': '584a46'}
PICS = ['helix', 'dome', 'amber', 'root', 'claw', 'skull', 'armor', 'plume', 'jaw', 'sail', 'bird', 'drake', 'fish', 'dino']
FOS = {
'helix': (pal(o='e8d4b0', **{'#': 'c0986c', 'x': '906848', 'd': '5c3c30'}), '''
.....KKKKKK.......
...KKoooo##KK.....
..Kooo#oo####K....
.Koo##KKKK###xK...
.Ko#KKo##xKK#xxK..
Koo#Ko#ooKx#K#xK..
Ko#Ko#oKKoK#K#xK..
Ko#Ko#KoxKKxK#xxK.
Ko#Ko#KKKKxK##x#K.
K##xK#xxxxK##x##K.
Kx##KKKKKK##x##xK.
.K####xx###x##xK..
.Kxx####xx##xxK...
..Kxxx####xxKK....
...KKxxxxxKK......
.....KKKKK........
'''),
'dome': (pal(o='f0dcb4', **{'#': 'c49a6a', 'x': '8c6646', 'd': '583a30'}), '''
......KKKKKK......
....KKoooo##KK....
...Koooo######K...
..Kooo########xK..
.Koo##KK##KK##xxK.
.Ko##KddKKddK##xK.
Koo##KKo##xKK##xxK
Ko#####o##x#####xK
Ko#KKKKKKKKKKKK#xK
Kx#Ko#Ko#xKo#xK#xK
.KxKo#Ko#xKo#xKxK.
.KKo#xKo#xKKo#xKK.
.Ko#xKKo#xK.Ko#xK.
.KKKK.KKKK...KKKK.
'''),
'amber': (pal(o='fff0a0', **{'#': 'f4a828', 'x': 'c86c14', 'd': '7c3410', 'w': 'fffce4', 'm': '5c2c1c'}), '''
.......KKKK.......
.....KKoooxK......
....Kowwoo##K.....
...Kowwoo####K....
..Kowwo##m###xK...
..Kowo##mm####xK..
.Koo##m#mm#m###xK.
.Ko###mmmmmm###xK.
.Ko####mmmm####xK.
.Ko##m##mm##m##xK.
.Kx##mm#mm#mm##xK.
..Kx##m####m##xK..
..Kxx########xxK..
...Kxxx####xxxK...
....KKxxxxxxKK....
......KKKKKK......
'''),
'root': (pal(o='e4d8e8', **{'#': 'a894b4', 'x': '74608a', 'd': '483a5c', 'p': 'd88cb0'}), '''
...KK..KKK..KK....
..KooKKooxKKoxK...
..Ko#KKo#xKo#xK...
...Ko#Ko#xK#xK.KK.
.KKKo#Ko#x#xKKKoxK
KooK#o#o##x#Kooo#K
Ko##K##o####o##xK.
.KKx#o######xxKK..
...Ko###dd##xK....
...Ko##dddd#xK....
..Koo##dddd##xK...
.Ko#x###dd###xxK..
.Kx#x#######xKxxK.
..KKKxx#xx#xK.KK..
.....KxKKxxK......
......K..KK.......
'''),
'claw': (pal(o='dce8dc', **{'#': '98b0a0', 'x': '648070', 'd': '3c5048'}), '''
..........KKKK....
........KKoo#xK...
.......Koo##xxK...
......Koo##xKKK...
.....Koo##xK......
....Koo##xK..KK...
....Ko##xK..KoxK..
...Koo#xK..Ko#xK..
...Ko##xK.Koo#xK..
...Ko##oKKo##xK...
...Kx##ooo##xK....
...Kxx######xK....
..KooKx###xxK.....
..Ko##KxxxxK......
..Kx#xxKKKK.......
...KKKK...........
'''),
'skull': (pal(o='f4f0e4', **{'#': 'c4c0c0', 'x': '8c8894', 'd': '4c4858'}), '''
.....KKKKKKK......
...KKooooo##KK....
..Kooooo#####xK...
.Kooo#o#####x#xK..
.Koo########xx#xK.
KooK#o######x##xK.
Ko#######KKK#x#xK.
Ko##KKK#KdddK##xK.
Ko#KdddKKdddKx#xK.
Kx#KdddK#KKK##xK..
.Kx#KKK######xxK..
.K#o###KK####xK...
..KKo##dd###xK....
...KoKoKoK#xK.....
...K#K#K#KxK......
....K.K.K.K.......
'''),
'armor': (pal(o='f0e4c4', **{'#': 'c8ae7c', 'x': '947850', 'd': '5c4634'}), '''
.KKKKKKKKKKKKKKK..
Kooooooooooooo#xK.
Koo####KKK####xxK.
Ko###KKoo#KK###xK.
Ko##Koo####xK##xK.
Ko##Ko#KKK#xK##xK.
Ko#Koo#KdK##xK#xK.
Ko#Ko##KKK##xK#xK.
Ko##Ko#####xK##xK.
.Kx#Kx###xxK##xK..
.Kx##KKxxKK###xK..
..Kx###KK####xK...
..Kxx#######xK....
...KKxx##xxKK.....
.....KKxxKK.......
.......KK.........
'''),
'plume': (pal(o='f8f0d8', **{'#': 'd4b888', 'x': 'a07c54', 'd': '6c4c38', 'r': 'c86850', 'b': '5c94b0'}), '''
.............KKK..
..........KKKoxK..
........KKoo#oxK..
......KKoo##ox#K..
.....Kooor#oxr#K..
....Koorr#ox#rxK..
...Koorr#ox#r#xK..
..Ko#rr#oxrr##K...
..Ko#r#oxrr#bxK...
.Ko###ox###bbK....
.Ko##ox##bbbxK....
.Ko#ox#bbbbxK.....
.K#ox#bbbxKK......
.KoxKKKKKK........
KoxK..............
KKK...............
'''),
'jaw': (pal(o='f8ecd4', **{'#': 'd0b08c', 'x': '9c7458', 'd': '5c3c34', 'w': 'fffdf0'}), '''
...............KK.
.............KKoK.
...........KKo#xK.
..KKKKKKKKKoo##xK.
.Koooooooooo##xxK.
Koo#KKKKKKKK##xK..
Ko#KwKwKwKwKK#xK..
Kx#KwKwKwKwK##xK..
.KK.K.K.K.K.K#xK..
..K.K.K.K.K.K#xK..
.KwKwKwKwKwKo#xK..
.KwKwKwKwKwKo##xK.
Koo#o#o#o#oo###xK.
Kx###########xxK..
.KKxxxxxxxxxKKK...
...KKKKKKKKK......
'''),
'sail': (pal(o='e8f4f8', **{'#': 'a4c4d4', 'x': '6c90a8', 'd': '40586c', 'p': 'e8a8c0'}), '''
........KK........
....KK.KooK.KK....
..KKooKKo#KKoxK...
.KooK#oK##K#oxKKK.
.Ko##Ko##x##xKoxK.
Koo#pKo#px#px#o#xK
Ko##ppo#pp#pp##xxK
Ko#pppo#pppppp#xK.
Ko##ppp#ppppp##xK.
.Ko##ppppppp##xK..
.Kx##########xxK..
..KKKKKKKKKKKKK...
.Koo#oo##oo##xxK..
.Kx####xx####xxK..
..KKxxxKKxxxxKK...
....KKK..KKKK.....
'''),
'bird': (pal(o='fff4c8', **{'#': 'dcb868', 'x': 'a8803c', 'd': '6c4c24'}), '''
......KKKKKK......
....KKoooo##KK....
...Koooo#####xK...
..Kooo##KKK###xK..
..Koo##KdddK##xK..
..Ko###KdddK##xK..
KKKo####KKK##xxK..
Koooo#######xxK...
.KKKKoo####xKK....
Ko#o##K###xK......
.KKKKKKo##xK......
.....Koo#xK.KK....
....Ko#Ko#xKoxK...
....KxKKx#x##xK...
.....K..KxxxxK....
.........KKKK.....
'''),
'drake': (pal(o='c8f0d0', **{'#': '74b490', 'x': '447c64', 'd': '28503f'}), '''
.KK...............
KoxK....KKKKK.....
Ko#xK.KKooo#xKK...
.Ko#xKooo####xxK..
..K#ooo#KK##K#xxK.
..KKo##Ko##xKK#xK.
.KooK#Koo##xK.KxK.
.Kx#oKKo###xK.KxK.
..KKxKKo##xxK.KK..
...KKoKo##xK......
...Ko##Kx#xK......
...Kx#xKKxxKKK....
....KKK.Ko#ooxK...
........Kx###xK...
.........KKKKK....
'''),
'fish': (pal(o='c8ecff', **{'#': '6cacd8', 'x': '3c74a4', 'd': '244a70'}), '''
.....KKKKKKK......
...KKooooo##KK....
..Kooooo#####xK...
.Kooo########xxK..
.Ko#KKK####KK#xxK.
Koo#KdK###KoxK#xK.
Ko##KKK##Ko#xK#xK.
Ko######Koo#xKxxK.
Kooo####Ko##xKxK..
KKKKo###Ko#xKxxK..
KdddKo##KoxKxxK...
.KKKoo###KKxxK....
..Kx######xxK.....
...KKxxxxxKK......
.....KKKKK........
'''),
'dino': (pal(o='ffe0c8', **{'#': 'e09468', 'x': 'a85c40', 'd': '6c3428'}), '''
...KK..KK..KK.....
..KoxKKoxKKoxK....
..Ko#K#o#K#o#xK...
.Koo#oo##oo##xK...
.Ko##########xxK..
KoKKKKKKKKKKKKxxK.
Ko#o##o##o##o##xK.
Kx#KK#KK#KK#K##xK.
.KoKoKoKoKoKoKxxK.
.K#K#K#K#K#K#K#xK.
.KxK#K#K#K#KxK#xK.
..K.KxKxKxK.K##xK.
.....K.K.K..Kx#xK.
............KoxK..
.............KK...
'''),
}


# ----- the pit: the ground cut away in steps, strings from peg to peg, and what lies in it -----
GROUND = {'sand': ['f4dca0', 'e0bc78', 'c4985c', '9c7448', '70503a', 'fff0c4'], 'earth': ['b8885c', '94683f', '74502f', '543a26', '3a281e', 'd4a878'], 'cave': ['8c8494', '6c6478', '524a60', '3c364a', '2a2536', 'aca4b4']}
RIBS = '''
..............................
.........KKKKKKKK.............
.......KKoooooo##KK...........
......Koooo#######xK..KK......
.....Kooo##KKK#####xKKoxKK....
.....Koo##KdddK####xooo##xKKK.
.....Ko###KdddK###xxK###o#ooxK
.....Ko####KKK###xxxKx#xK##x#K
....Koo##o######xxxKKKxKKKxxK.
....Ko#KoKoK##xxxKKoxKKoxKKKoK
....KxKo#K#KoKxxKo#xKo#xKo#xKK
.....KKxKxK#KxKKo#xKo#xKo#xK..
.......K.KxKKK.KoxKKoxKKoxK...
..........K....K#xKK#xKK#xK...
...............KxK.KxK.KxK....
................K...K...K.....
'''
def noise(seed):
    R = random.Random(seed); G = [[R.random() for _ in range(9)] for _ in range(9)]
    def at(x, y):
        a, b = int(x), int(y); u, v = x - a, y - b; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); return (G[b][a] * (1 - u) + G[b][a + 1] * u) * (1 - v) + (G[b + 1][a] * (1 - u) + G[b + 1][a + 1] * u) * v
    return at
def pit(kind, stage):
    C = [rgb(c) for c in GROUND[kind]]; P = Pic(56, 40); R = random.Random(11); SP = {(x, y): R.random() for y in range(40) for x in range(56)}; N = noise(5); W = noise(8); E = noise(21)
    x0, y0, x1, y1 = 6, 6, 50, 35
    for y in range(40):  # loose earth thrown out all round it, thinner further out
        for x in range(56):
            d = max(x0 - x, x - x1 + 1, y0 - y, y - y1 + 1); w = 2.2 + 3.4 * E(x / 8, y / 6)
            if 0 < d < w: P.put(x, y, C[5] if SP[(x, y)] < 0.12 else C[2] if SP[(x, y)] > 0.93 else C[0] if E(x / 8, y / 6 + 1) > 0.45 else C[1])
    for y in range(y0, y1):  # the hole: its far wall in layers, its floor, the shade the edge throws
        for x in range(x0, x1):
            a, b = y - y0, x - x0; c = C[2]
            if a < 6: c = [C[4], C[3], C[1], C[3], C[2], C[4]][a] if (x + a) % 9 else C[3]
            elif b < 2: c = C[4]
            elif a < 8 or b < 4: c = C[3]
            elif x >= x1 - 2: c = C[1]
            else: c = C[3] if SP[(x, y)] < 0.05 else C[1] if SP[(x, y)] > 0.96 else C[2]
            P.put(x, y, c)
    if stage < 4:
        S = Pic(56, 40); S.art([r for r in RIBS.strip('\n').split('\n')], pal(), 14, 14); need = [0.36, 0.5, 0.7, 9][stage]
        heap = {}
        for y in range(y0 + 7, y1):
            for x in range(x0 + 3, x1 - 1):
                r = 0.62 * N(x / 7.5, y / 6) + 0.38 * W(x / 4 % 8, y / 5) + 0.10 * abs(y - 21) / 14 - 0.34 * max(0, 1 - math.hypot((x - 25) / 9, (y - 19) / 5)) - 0.22 * max(0, 1 - math.hypot((x - 41) / 6, (y - 23) / 6)); heap[(x, y)] = r
        for (x, y), r in heap.items():
            if (x, y) in S.p and r < need: P.put(x, y, S.p[(x, y)])
        for (x, y), r in heap.items():  # the earth still on it, with a lit upper edge
            if r < need: continue
            up = heap.get((x, y - 1), 9) < need; dn = heap.get((x, y + 1), 9) < need; P.put(x, y, C[5] if up else C[3] if dn else C[0] if SP[(x, y)] < 0.1 else C[2] if SP[(x, y)] > 0.95 else C[1])
    else:  # empty: the mark of what lay there
        S = Pic(56, 40); S.art([r for r in RIBS.strip('\n').split('\n')], pal(), 14, 14)
        for (x, y) in S.p: P.put(x, y, C[3] if (x, y - 1) in S.p else C[4]); P.put(x, y + 1, C[1]) if (x, y + 1) not in S.p and y + 1 < y1 else None
    for i in (0, 1, 2, 3):  # pegs and strings
        for j in (0, 1):
            x, y = x0 - 2 + i * 16, (y0 - 2, y1)[j]; P.rect(x, y - 2, 2, 4, rgb('e8d8b4')); P.put(x + 1, y + 1, rgb('8c6c48')); P.put(x + 1, y, rgb('b89468')); P.put(x, y + 2, INK); P.put(x + 1, y + 2, INK)
    st = rgb('fffbe8')
    for x in range(x0, x1 + 1):
        if (x - x0 + 2) % 16 > 1: P.put(x, y0 - 3, st); P.put(x, y1 - 1, st)
    for k in (0, 3):
        for y in range(y0 - 1, y1 - 2): P.put(x0 - 2 + k * 16 + (0 if k else 1), y, st)
    if stage < 4:
        for y in range(y0 - 1, y1 - 2):
            if y % 3: P.put(x0 + 14, y, mix(P.p.get((x0 + 14, y), st), st, 0.75)); P.put(x0 + 30, y, mix(P.p.get((x0 + 30, y), st), st, 0.75))
    return P


# ----- the lab -----
TEAL, CREAM, WOOD, STEEL, BRASS = rgb('3fa294'), rgb('f2e6c8'), rgb('b07c48'), rgb('7c88a8'), rgb('eeb83c')
def deck():  # planks, a line of nails at each end
    P = Pic(128, 40)
    for r in range(7):
        y = 2 + r * 5; off = (r * 37) % 41; c = mix(WOOD, rgb('8c5c34'), [0, 0.35, 0.1, 0.5, 0.2, 0.4, 0.05][r])
        for x in range(2, 126):
            for j in range(5):
                k = c if j not in (0, 4) else mix(c, (255, 240, 200), 0.28) if j == 0 else mix(c, (40, 20, 20), 0.45)
                if (x + off) % 41 == 0: k = mix(c, (40, 20, 20), 0.5)
                elif (x + off) % 41 in (2, 39) and j == 2: k = rgb('5c3c28')
                elif j == 2 and (x * 7 + r * 31) % 23 < 4: k = mix(c, (40, 20, 20), 0.15)
                P.put(x, y + j, k)
    P.ink(); return P
def plate():
    P = Pic(48, 28); P.shape(P.ell(24, 14.5, 23, 12.5), rgb('565f80'), 0.4, 0.4); P.shape(P.ell(24, 13.5, 21, 11), STEEL, 0.4, 0.3)
    for (x, y) in P.ell(24, 13.5, 17, 8.6): P.put(x, y, rgb('2c3450'))
    for (x, y) in P.ell(24, 13.5, 15, 7.4): P.put(x, y, rgb('1c4a58') if (x + y) % 2 else rgb('235868'))
    for a in range(0, 1000):  # a coiled shell on it
        u = a / 1000; r = 1.5 + u * 10.5; t = u * 4.2 * math.pi; x, y = 24 + math.cos(t) * r, 13.5 + math.sin(t) * r * 0.52; P.put(int(x), int(y), rgb('9ff0dc') if u > 0.15 else rgb('e8fff4'))
    for i in range(8):
        a = i / 8 * 6.2832 + 0.39; P.rect(int(24 + math.cos(a) * 19), int(13.5 + math.sin(a) * 9.8), 2, 1, BRASS)
    P.ink(); return P
def sign():
    P = Pic(18, 24); P.rect(4, 14, 2, 9, rgb('7c5030')); P.rect(12, 14, 2, 9, rgb('7c5030')); P.box(1, 2, 16, 12, CREAM)
    P.art(['.oo.....oo.', '.oooooooooo', '.oooooooooo', '.oo.....oo.'], {'o': rgb('4a3440')}, 3, 6); P.art(['oo', 'oo'], {'o': rgb('4a3440')}, 3, 7); P.ink(); return P
def spade():
    P = Pic(18, 24); H = P.ell(9, 21, 8, 3.2); P.shape(H, rgb('b48c5c'))
    for i in range(12): P.put(9 + (i > 6), 5 + i, rgb('d8a464')); P.put(10 + (i > 6), 5 + i, rgb('8c5c34'))
    P.box(7, 2, 7, 3, rgb('c84c3c')); P.rect(9, 3, 3, 1, rgb('5c1c20')); P.box(8, 16, 6, 5, STEEL); P.ink(); return P
def lantern():
    P = Pic(12, 16); P.box(3, 12, 6, 2, rgb('8c6c3c')); P.box(3, 4, 6, 2, rgb('8c6c3c')); P.rect(4, 6, 4, 6, rgb('ffd870')); P.rect(5, 7, 2, 4, rgb('fffbe0')); P.rect(4, 1, 1, 3, rgb('5c4830')); P.rect(7, 1, 1, 3, rgb('5c4830')); P.rect(4, 1, 4, 1, rgb('5c4830')); P.ink(); return P
def crate():
    P = Pic(28, 24)
    for (x, y) in P.ell(14, 10, 11, 5): P.put(x, y, rgb('f0d488') if (x * 3 + y * 5) % 4 else rgb('c89c50'))
    P.art(['.oo.....oo.', 'ooooooooooo', '##ooooooo##', '.##.....##.'], {'o': rgb('f8f0dc'), '#': rgb('c0a884')}, 4, 4); s = [r for r in FOS['helix'][1].strip('\n').split('\n')]
    for j in range(8):
        for i in range(8):
            ch = s[j * 2][i * 2] if i * 2 < len(s[j * 2]) else '.'
            if ch in FOS['helix'][0]: P.put(17 + i, 3 + j, FOS['helix'][0][ch])
    for r in range(3): P.box(2, 11 + r * 4, 24, 4, mix(WOOD, rgb('8c5c34'), r * 0.3))
    P.box(3, 11, 3, 12, rgb('8c5c34')); P.box(22, 11, 3, 12, rgb('8c5c34')); P.ink(); return P
def console():
    P = Pic(26, 32); P.box(3, 16, 20, 14, rgb('4c5678')); P.box(5, 25, 16, 3, rgb('343c58')); P.box(1, 13, 24, 5, STEEL)
    for i, c in enumerate(['e85c4c', 'f0b83c', '6cd870', '58b8f0']): P.box(4 + i * 5, 14, 3, 2, rgb(c), 0.5, 0.2)
    P.box(3, 1, 20, 12, rgb('5c678c')); P.rect(5, 3, 16, 8, rgb('0c2830')); P.ink(); return P
def flood():
    P = Pic(16, 48); P.rect(7, 12, 2, 30, STEEL); P.rect(8, 12, 1, 30, rgb('4c5678'))
    for i in range(6): P.put(7 - i, 41 + i, STEEL); P.put(8 + i, 41 + i, rgb('4c5678')); P.put(6 - i, 41 + i, STEEL); P.put(9 + i, 41 + i, rgb('4c5678'))
    P.box(2, 2, 12, 9, rgb('4c5678')); P.rect(4, 4, 8, 5, rgb('fff2b0')); P.rect(5, 5, 4, 2, rgb('ffffff')); P.ink(); return P
def tent():
    P = Pic(76, 64); top, eave, foot = 10, 30, 61; col = [CREAM, TEAL]
    for y in range(top, foot):  # striped cloth: the roof slopes, the walls hang
        roof = y < eave; k = (y - top) / (eave - top); a = 38 - (20 + 15 * k if roof else 32.5); b = 38 + (20 + 15 * k if roof else 32.5)
        for x in range(int(round(a)), int(round(b))):
            u = (x - a) / (b - a); s = int(u * 9); c = col[s % 2]; f = u * 9 - s
            c = mix(c, (24, 20, 50), 0.10 + 0.16 * max(0, u - 0.45) * 2) if not roof else mix(c, (255, 252, 230), 0.16 * (1 - k)); c = mix(c, (24, 20, 50), 0.22) if f > 0.82 else mix(c, (255, 255, 245), 0.3) if f < 0.16 else c; P.put(x, y, c)
    for s in range(9):  # the edge of the roof in scallops, with its shadow under it
        w = 70 / 9; x = 3 + s * w; M = {(i, j) for i in range(76) for j in range(eave - 1, eave + 6) if x <= i < x + w and ((i + 0.5 - x - w / 2) / (w / 2)) ** 2 + ((j - eave + 1) / 5.2) ** 2 <= 1.05}
        for (i, j) in list(M): P.put(i, j + 2, mix(P.p.get((i, j + 2), CREAM), (24, 20, 50), 0.35)) if (i, j + 2) not in M else None
        P.shape(M, col[s % 2], 0.3, 0.3)
    I = P.mask([(20, 60), (20, 42), (25, 38), (50, 38), (55, 42), (55, 60)])  # the way in: warm light, a shelf of finds, a bench
    for (x, y) in I:
        d = math.hypot((x - 38) / 18, (y - 46) / 15); P.put(x, y, rgb('ffd88c') if d < 0.45 else rgb('eca858') if d < 0.8 else rgb('b87440') if d < 1.1 else rgb('7c4c34'))
    P.box(22, 45, 32, 2, rgb('6c4630')); P.box(24, 54, 28, 2, rgb('8c5c3c')); P.rect(26, 56, 2, 4, rgb('5c3c2c')); P.rect(48, 56, 2, 4, rgb('5c3c2c'))
    P.art(['..KKK......KKKK......KKKK..', '.Ko##K....Koo##K....KyyyyK.', 'Ko#K#xK..KooooooK..KyyKyoyK', 'K#KoK#K..KoKoKooK..KyKKKyyK', 'K##KK#K..K.KoK.KK..KyyKyywK', '.K###xK...KooooK....KywwwK.', '..KKKK....KoKoK......KKKK..'], {'K': rgb('4a2c28'), 'o': rgb('f8eedc'), '#': rgb('d0a070'), 'x': rgb('946848'), 'y': rgb('f4b030'), 'w': rgb('c87820')}, 25, 38)  # finds on the shelf
    P.box(29, 50, 5, 4, rgb('58b8c8'), 0.6); P.rect(38, 52, 8, 2, rgb('f8f0dc')); P.box(47, 48, 3, 6, rgb('c84c3c'))
    for y in range(38, 61):  # the flaps, tied back
        w = 5 - int(3 * math.sin((y - 38) / 23 * math.pi)); 
        for i in range(w): P.put(19 + i, y, mix(CREAM, (24, 20, 50), 0.12 * i)); P.put(56 - i, y, mix(CREAM, (24, 20, 50), 0.1 + 0.12 * i))
    P.rect(37, 2, 2, 9, rgb('7c5030')); P.shape(P.mask([(39, 2), (50, 4), (39, 8)]), rgb('e05a48')); P.box(17, 8, 42, 3, CREAM); P.ink(); return P
GL = (4, 12, 32, 40)  # the glass within the tank's cell: x, y, w, h
def tank_back():
    P = Pic(40, 64); x, y, w, h = GL
    for j in range(h):
        for i in range(w):
            u = (i + 0.5) / w * 2 - 1; e = 1 - abs(u) ** 2.6; c = mix(rgb('0e3c4c'), rgb('2a8c98'), e * (0.55 + 0.45 * j / h)); P.put(x + i, y + j, c if (i + j * 3) % 13 else mix(c, rgb('7cf0e0'), 0.18))
    return P
def tank_front():
    P = Pic(40, 64); x, y, w, h = GL
    P.shape(P.ell(20, 56, 19.5, 6.5), rgb('4c5678'))  # the foot
    for j in range(8):
        for i in range(38):
            u = i / 37; c = mix(mix(STEEL, (255, 255, 250), 0.35), rgb('3c4464'), abs(u - 0.28) * 1.35 if u > 0.28 else (0.28 - u) * 1.6); P.put(1 + i, 49 + j, c)
    for i in range(38): P.put(1 + i, 49, mix(STEEL, (255, 255, 250), 0.5)); P.put(1 + i, 56, rgb('343c58'))
    for i in range(6): P.box(4 + i * 6, 52, 3, 2, BRASS, 0.5, 0.3)
    for j in range(10):  # the cap, with its pipes
        for i in range(38):
            u = i / 37; c = mix(mix(STEEL, (255, 255, 250), 0.35), rgb('3c4464'), abs(u - 0.28) * 1.35 if u > 0.28 else (0.28 - u) * 1.6); P.put(1 + i, 4 + j, c)
    P.shape(P.ell(20, 4.5, 19, 3.5), mix(STEEL, (255, 255, 250), 0.2)); P.rect(1, 13, 38, 1, rgb('343c58')); P.rect(1, 9, 38, 1, rgb('5c678c'))
    P.box(15, 0, 10, 5, rgb('c84c3c')); P.box(17, 1, 6, 2, rgb('f08c70')); [P.box(4 + i * 6, 10, 3, 2, BRASS, 0.5, 0.3) for i in range(6)]
    P.ink()
    for j in range(14, 49):  # glass: two bright streaks, the edges
        P.put(x - 1, j, INK); P.put(x + w, j, INK); P.put(x, j, (190, 240, 240, 150)); P.put(x + w - 1, j, (20, 70, 90, 150))
        for k, a in ((3, 170), (4, 120), (6, 70)): P.put(x + k, j, (235, 255, 252, a if 17 < j < 45 else a // 3))
        P.put(x + w - 5, j, (235, 255, 252, 80 if 22 < j < 40 else 20))
    return P


def sheet():
    im = Image.new('RGBA', (280, 244), (0, 0, 0, 0))
    for r, k in enumerate(('sand', 'earth', 'cave')):
        for s in range(5): pit(k, s).onto(im, s * 56, r * 40)
    for i, n in enumerate(PICS):
        q, rows = FOS[n]; rows = rows.strip('\n').split('\n'); P = Pic(18, 18); P.art(rows, q, (18 - max(len(r.rstrip('.')) for r in rows)) // 2, (18 - len(rows)) // 2); P.onto(im, i * 18, 120)
    for f, x, y in ((deck, 0, 138), (plate, 128, 138), (sign, 176, 138), (spade, 194, 138), (lantern, 212, 138), (crate, 224, 138), (console, 252, 138), (tent, 0, 180), (tank_back, 76, 180), (tank_front, 116, 180), (flood, 156, 180)): f().onto(im, x, y)
    return im


if __name__ == '__main__':
    im = sheet(); im.save(os.path.join(ROOT, 'assets', 'br_fossil.png'), optimize=True)
    if len(sys.argv) > 1:
        b = Image.new('RGBA', im.size, (104, 160, 88, 255)); b.alpha_composite(im); b.resize((im.width * 6, im.height * 6), 0).save(sys.argv[1])
