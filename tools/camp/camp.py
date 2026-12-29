# Your camp (since 2.59.0), a pixel at a time: the tent, the fire and everything else that stands about on the little island where the Pokémon live that you have won with.
#
#   python3 tools/camp/camp.py            writes assets/br_camp.png
#   python3 tools/camp/camp.py look.png   also writes it four times as big, to look at
#
# assets/br_camp.png, 256 x 128. Where each thing is stands in CELLS below and in CP_C in js/royale/campkit.js. All of it is this game's own.
import math, os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
INK = (28, 26, 44)
CELLS = {'tent': (0, 0, 64, 52), 'stones': (64, 0, 32, 18), 'fire0': (96, 0, 16, 24), 'fire1': (112, 0, 16, 24), 'fire2': (128, 0, 16, 24), 'fire3': (144, 0, 16, 24), 'log': (160, 0, 36, 18), 'post': (196, 0, 12, 40), 'sign': (208, 0, 30, 30),
         'rug': (0, 56, 56, 34), 'bask': (56, 56, 22, 20), 'hamb': (80, 56, 72, 36), 'hamf': (152, 56, 72, 36), 'star': (226, 56, 28, 36),
         'ball0': (0, 96, 12, 12), 'ball1': (12, 96, 12, 12), 'ball2': (24, 96, 12, 12), 'ball3': (36, 96, 12, 12), 'hand': (48, 96, 18, 18), 'pat': (66, 96, 18, 18), 'dish': (84, 96, 20, 12), 'pail': (104, 96, 14, 16), 'fort': (120, 96, 26, 20), 'heart': (146, 96, 9, 8), 'heart0': (155, 96, 9, 8), 'z': (164, 96, 7, 7), 'note': (172, 96, 7, 9), 'boat': (180, 92, 52, 34)}
SHEET = Image.new('RGBA', (256, 128), (0, 0, 0, 0))


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


class Pic:  # a picture as a table of colours; what is None is see-through
    def __init__(self, w, h):
        self.w, self.h, self.p = w, h, [[None] * w for _ in range(h)]

    def put(self, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h:
            self.p[y][x] = c if c is None or isinstance(c, tuple) else rgb(c)

    def get(self, x, y):
        return self.p[y][x] if 0 <= x < self.w and 0 <= y < self.h else None

    def box(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.put(x, y, c)

    def oval(self, cx, cy, rx, ry, c):
        for y in range(self.h):
            for x in range(self.w):
                u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
                if u * u + v * v <= 1:
                    self.put(x, y, c(u, v) if callable(c) else c)

    def poly(self, pts, c):
        for y in range(self.h):
            for x in range(self.w):
                inside, j = False, len(pts) - 1
                for i in range(len(pts)):
                    (xi, yi), (xj, yj) = pts[i], pts[j]
                    if (yi > y + 0.5) != (yj > y + 0.5) and x + 0.5 < (xj - xi) * (y + 0.5 - yi) / (yj - yi) + xi:
                        inside = not inside
                    j = i
                if inside:
                    self.put(x, y, c(x, y) if callable(c) else c)

    def line(self, x0, y0, x1, y1, c):
        n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
        for i in range(n + 1):
            self.put(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), c)

    def ink(self, c=INK, diag=False):  # a dark line round everything
        out = []
        for y in range(self.h):
            for x in range(self.w):
                if self.p[y][x] is None and any(self.get(x + a, y + b) not in (None, c) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) + (((1, 1), (-1, 1), (1, -1), (-1, -1)) if diag else ())):
                    out.append((x, y))
        for x, y in out:
            self.p[y][x] = c

    def save(self, name):
        ox, oy, w, h = CELLS[name]
        assert (w, h) == (self.w, self.h), name
        for y in range(h):
            for x in range(w):
                if self.p[y][x] is not None:
                    SHEET.putpixel((ox + x, oy + y), self.p[y][x] + (255,))


def tent():
    P = Pic(64, 52)
    # two slopes of striped canvas that meet at a ridge pole, the front open; the light comes from the top left
    A = ['#f6ead0', '#e4d2ac', '#c4ac84']
    R = ['#e8705a', '#c8503e', '#9c362e']
    top, foot = 6, 47

    def side(x, y):  # the front's two halves
        t = (y - top) / (foot - top)
        half = 4 + 25 * max(0, t) ** 1.08
        u = (x + 0.5 - 32) / half
        k = int((abs(u) * half + 1.5) / 5.4)
        ramp = R if k % 2 else A
        shade = 0 if u < -0.35 else 1 if u < 0.5 else 2
        if y > foot - 4:
            shade = min(2, shade + 1)
        return ramp[shade]
    P.poly([(32, top - 2), (62, foot), (2, foot)], side)
    # the opening, and what one sees of the inside
    P.poly([(32, 15), (43, foot), (21, foot)], lambda x, y: '#2c2440' if y < 30 else '#3a2e50')
    P.poly([(32, 30), (40, foot), (24, foot)], lambda x, y: '#4c3c62')
    P.box(25, 42, 38, 46, '#6a88c8')  # the bed roll
    P.box(25, 42, 38, 42, '#9cb8ec')
    P.box(25, 41, 29, 45, '#f4f0e4')
    P.box(25, 45, 29, 45, '#c8c0b0')
    # the flaps, tied back
    for s in (-1, 1):
        for y in range(16, foot):
            t = (y - 15) / (foot - 15)
            ex = 32 + s * (11 * t)
            w = 3.4 * math.sin(min(1, t * 1.5) * math.pi) + 1 if y < 38 else 1.4
            for i in range(int(round(w)) + 1):
                P.put(ex + s * -0 + s * (i - 1) if s > 0 else ex - i, y, ('#fff6e0' if s < 0 else '#e4d2ac') if i else '#c4ac84')
        P.box(32 + s * 8 - 1, 36, 32 + s * 8 + 1, 37, '#ffd23f')
    # the ridge, a little flag on it
    P.line(32, 0, 32, 7, '#8a5a34')
    P.poly([(33, 0), (41, 2), (33, 5)], '#ffd23f')
    P.line(33, 4, 36, 3, '#d89c1c')
    for s in (-1, 1):  # the guy ropes and their pegs
        P.line(32 + s * 28, foot - 1, 32 + s * 31, foot + 3, '#8a7a5a')
        P.box(32 + s * 31 - (1 if s > 0 else 0), foot + 1, 32 + s * 31 + (0 if s > 0 else 1), foot + 3, '#6a4a2c')
    P.ink()
    P.save('tent')


def fire():
    P = Pic(32, 18)
    for i, (x, y, r) in enumerate([(5, 9, 3.4), (9, 5, 3), (16, 4, 3.2), (23, 5, 3), (27, 9, 3.4), (24, 13, 3.4), (16, 14, 3.6), (8, 13, 3.4)]):
        P.oval(x, y, r, r * 0.8, lambda u, v: '#d4d0d8' if v < -0.35 and u < 0.4 else '#a8a4b4' if v < 0.35 else '#74708a')
    P.oval(16, 9, 8.4, 4.4, lambda u, v: '#3a2a2c' if u * u + v * v > 0.5 else '#5c3428')
    for a, b in (((10, 11), (21, 6)), ((22, 11), (11, 6)), ((16, 12), (16, 6))):
        P.line(a[0], a[1], b[0], b[1], '#7c4c2c')
        P.line(a[0], a[1] - 1, b[0], b[1] - 1, '#a87048')
    P.ink()
    P.save('stones')
    # four pictures of the flames: each tongue leans another way
    for f in range(4):
        P = Pic(16, 24)
        a = f * math.pi / 2
        for col, k, up in (('#e8502c', 1.0, 21), ('#ff8c2e', 0.76, 17), ('#ffc93c', 0.52, 12.5), ('#fff4b8', 0.28, 7.5)):
            up = up + (1.6 * math.sin(a + k * 3))
            for y in range(24):
                t = (23 - y) / up
                if t > 1 or t < 0:
                    continue
                w = 6.6 * k * (math.sin(min(1, 0.32 + t * 0.9) * math.pi) ** 0.8) * (1 - t ** 3 * 0.4)
                sway = math.sin(a + t * 3.4) * 2.3 * t
                for x in range(16):
                    if abs(x + 0.5 - 8 - sway) <= w:
                        P.put(x, y, col)
        # a spark that has come loose
        P.put(8 + round(4 * math.sin(a + 1)), 1 + f % 3, '#ffc93c')
        P.save('fire%d' % f)


def log():
    P = Pic(36, 18)
    for y in range(5, 15):
        for x in range(3, 31):
            t = (y - 5) / 9
            c = '#b88254' if t < 0.25 else '#9c6840' if t < 0.6 else '#7a4c2e'
            if (x * 7 + y * 3) % 11 == 0:
                c = '#7a4c2e' if t < 0.6 else '#5c3820'
            P.put(x, y, c)
    P.oval(30.5, 10, 4, 5.4, lambda u, v: '#7a4c2e' if u * u + v * v > 0.72 else '#e8c08c' if u * u + v * v > 0.42 or u * u + v * v < 0.14 else '#c89860')
    P.oval(9, 5.5, 4, 1.6, '#8cc050')  # moss
    P.put(7, 6, '#5c9438')
    P.put(12, 5, '#5c9438')
    P.line(17, 5, 17, 2, '#7a4c2e')  # a twig with a leaf
    P.put(18, 2, '#8cc050')
    P.put(19, 1, '#a8d868')
    P.ink()
    P.save('log')


def post():
    P = Pic(12, 40)
    P.box(3, 6, 4, 38, '#8a5a34')
    P.box(3, 6, 3, 38, '#b07c4c')
    P.box(3, 5, 9, 6, '#8a5a34')
    P.box(3, 5, 9, 5, '#b07c4c')
    P.put(8, 7, '#5c5670')
    P.box(6, 8, 10, 8, '#5c5670')
    P.box(6, 9, 10, 13, '#ffd878')
    P.box(7, 10, 9, 12, '#fff6d0')
    P.box(6, 14, 10, 14, '#5c5670')
    P.box(2, 36, 5, 38, '#6a4a2c')
    P.ink()
    P.save('post')


def sign():
    P = Pic(30, 30)
    P.box(6, 12, 8, 28, '#8a5a34')
    P.box(21, 12, 23, 28, '#8a5a34')
    P.box(6, 12, 6, 28, '#b07c4c')
    P.box(21, 12, 21, 28, '#b07c4c')
    P.box(2, 3, 27, 18, '#d8a46c')
    P.box(2, 3, 27, 4, '#f0c48c')
    P.box(2, 17, 27, 18, '#a87444')
    P.line(2, 11, 27, 11, '#c08c58')
    # a paw, cut into the wood
    P.oval(15, 13, 4, 3, '#6a4426')
    for x, y in ((9.5, 9.5), (13, 7), (17.2, 7), (20.7, 9.5)):
        P.oval(x, y, 1.7, 2, '#6a4426')
    P.ink()
    P.save('sign')


def rug():
    P = Pic(56, 34)
    # a chequered blanket seen from above, one corner turned over
    for y in range(3, 31):
        for x in range(3, 53):
            skew = (y - 17) * 0.18
            u = x - skew
            if u < 5 or u > 50:
                continue
            a, b = int((u - 5) // 6) % 2, int((y - 3) // 5) % 2
            c = '#fbf4e4' if a + b == 0 else '#6fb4d8' if a + b == 1 else '#3f86b4'
            if u < 7 or u > 48 or y < 5 or y > 28:
                c = '#f0c04c' if (x + y) % 4 < 2 else '#fbe08c'
            P.put(x, y, c)
    for y in range(3, 11):
        for x in range(38, 55):
            if x - 41 > y + 1:
                P.put(x, y, None)
            elif x - 41 > y - 3:
                P.put(x, y, '#e8dcc0' if x - 41 < y - 1 else '#c8b890')
    P.ink()
    P.save('rug')
    P = Pic(22, 20)
    for y in range(9, 18):
        for x in range(2, 20):
            i = 1 if y > 15 else 0
            if x < 2 + i or x > 19 - i:
                continue
            c = '#d8a058' if (x // 2 + y // 2) % 2 else '#a87038'
            P.put(x, y, c if y < 16 else '#8a5a2c')
    P.box(2, 8, 19, 9, '#f0c078')
    for x in range(4, 18):  # the handle
        a = (x - 10.5) / 7.2
        P.put(x, round(8 - 6 * math.sqrt(max(0, 1 - a * a))), '#a87038')
    for x, y, c, d in ((6, 7, '#4a86ec', '#a6ccff'), (10, 6, '#f78cb8', '#ffdcea'), (14, 7, '#f4c22e', '#fff0a0'), (12, 8, '#a4e23e', '#eaffb0')):
        P.oval(x + 0.5, y + 0.5, 2.1, 2.1, c)
        P.put(x, y - 1, d)
    P.ink()
    P.save('bask')


def hammock():
    for name, front in (('hamb', 0), ('hamf', 1)):
        P = Pic(72, 36)
        if not front:
            for x in (4, 65):  # the posts
                P.box(x, 4, x + 2, 34, '#8a5a34')
                P.box(x, 4, x, 34, '#b88254')
                P.box(x - 1, 3, x + 3, 4, '#a87048')
        S = [('#f47c6c', '#c8503e'), ('#fbe6b4', '#d8b878'), ('#5cc0b0', '#38907f'), ('#fbe6b4', '#d8b878')]
        for x in range(8, 64):
            u = (x - 35.5) / 28
            sag = 9 + 13 * (1 - u * u)
            wide = 6.4 * (1 - abs(u) ** 3)
            if abs(u) > 0.86:
                if not front:
                    P.put(x, round(sag - 1), '#c8b890')
                    P.put(x, round(sag + 1), '#c8b890')
                continue
            k = int((x - 8) // 5) % 4
            if not front:
                for y in range(int(round(sag - wide)), int(round(sag + 1))):
                    P.put(x, y, S[k][1])
            else:
                for y in range(int(round(sag)), int(round(sag + wide)) + 1):
                    P.put(x, y, S[k][0] if y < sag + wide - 2 else S[k][1])
        P.ink()
        P.save(name)


def star():
    P = Pic(28, 36)  # a golden cup on a stump
    for y in range(24, 34):
        for x in range(5, 23):
            P.put(x, y, '#b88254' if x < 9 else '#9c6840' if x < 18 else '#7a4c2e')
    for x in (8, 13, 19):
        P.line(x, 27, x, 32, '#7a4c2e')
    P.oval(14, 24, 9.4, 3.4, lambda u, v: '#7a4c2e' if u * u + v * v > 0.8 else '#e8c08c' if u * u + v * v > 0.5 or u * u + v * v < 0.12 else '#c89860')
    P.oval(6, 33, 4, 1.8, '#7cb848')
    P.oval(22, 33.5, 3.4, 1.5, '#5c9438')
    G = lambda x, y: '#fff0a0' if x < 11 else '#ffd23f' if x < 16 else '#d89c1c'
    P.box(10, 21, 17, 23, '#d89c1c')
    P.box(10, 21, 16, 21, '#ffd23f')
    P.box(13, 17, 14, 20, '#ffd23f')
    P.poly([(7, 4), (21, 4), (19.5, 12), (16, 17), (12, 17), (8.5, 12)], G)
    P.box(7, 4, 20, 5, '#fff6c8')
    for s in (-1, 1):
        for i, (dx, y) in enumerate(((8, 6), (9, 6), (10, 7), (10, 8), (10, 9), (9, 10), (8, 11), (7, 12))):
            P.put(13.5 + s * dx + (0.5 if s < 0 else 0), y, '#fff0a0' if s < 0 else '#d89c1c')
    P.ink()
    P.save('star')


def toys():
    for f in range(4):  # a ball that rolls: two halves and a band, turned by a quarter each time
        P = Pic(12, 12)
        a = f * math.pi / 4

        def col(u, v):
            s = u * math.sin(a) + v * math.cos(a)
            lit = u + v < -0.75
            if abs(s) < 0.2:
                return '#fff8e8'
            c = ('#ff8a70' if lit else '#e8503c') if s < 0 else ('#8ce0f8' if lit else '#3ca4d8')
            return '#fff8e8' if (u + 0.4) ** 2 + (v + 0.45) ** 2 < 0.05 else c
        P.oval(6, 6, 4.9, 4.9, col)
        P.ink()
        P.save('ball%d' % f)
    H, S, D = '#ffffff', '#e8e4f0', '#b0a8c8'
    P = Pic(18, 18)  # a glove, open
    for x, y0, y1 in ((4, 5, 11), (7, 2, 11), (10, 2, 11), (13, 4, 11)):
        P.box(x - 1, y0, x, y1, H)
    P.box(3, 9, 13, 14, H)
    P.box(4, 15, 12, 15, S)
    P.box(1, 9, 2, 11, H)
    P.box(2, 11, 3, 13, H)
    P.box(12, 10, 13, 14, S)
    P.line(5, 9, 5, 10, D)
    P.line(8, 9, 8, 10, D)
    P.line(11, 9, 11, 10, D)
    P.ink()
    P.save('hand')
    P = Pic(18, 18)  # the same, patting
    P.oval(8.5, 9.5, 6.4, 4.4, lambda u, v: H if v < 0.3 else S)
    for x in (3, 6, 9, 12):
        P.box(x, 11, x + 1, 14, H if x < 12 else S)
    P.line(5, 11, 5, 13, D)
    P.line(8, 11, 8, 13, D)
    P.line(11, 11, 11, 13, D)
    P.box(14, 8, 15, 11, S)
    P.ink()
    P.save('pat')
    P = Pic(20, 12)  # a dish
    P.oval(10, 5, 8.4, 3.6, lambda u, v: '#c8503e' if u * u + v * v > 0.6 else '#7c2c28')
    for y in range(6, 10):
        P.box(2 + (y - 6), y, 17 - (y - 6), y, '#f07860' if y < 8 else '#c8503e')
    P.ink()
    P.save('dish')
    P = Pic(14, 16)  # a pail with a spade
    P.poly([(2, 6), (11, 6), (10, 15), (3, 15)], lambda x, y: '#8ce0f8' if x < 5 else '#3ca4d8' if x < 9 else '#2878a8')
    P.box(2, 6, 10, 7, '#fff8e8')
    P.line(9, 5, 11, 1, '#a87048')
    P.box(10, 1, 12, 2, '#ffd23f')
    P.ink()
    P.save('pail')
    P = Pic(26, 20)  # a castle of sand
    L, M, N = '#fbe8b4', '#e8c884', '#b89454'
    P.box(3, 11, 22, 18, M)
    P.box(3, 11, 5, 18, L)
    P.box(20, 11, 22, 18, N)
    for x0 in (2, 10, 18):
        up = 6 if x0 != 10 else 3
        P.box(x0, up + 2, x0 + 5, 17, M)
        P.box(x0, up + 2, x0 + 1, 17, L)
        P.box(x0 + 5, up + 2, x0 + 5, 17, N)
        for i in (0, 2, 4):
            P.box(x0 + i, up, x0 + i + (1 if i == 4 else 0), up + 1, L if i < 4 else N)
    P.box(12, 13, 14, 18, '#7a5a34')
    P.line(13, 0, 13, 3, '#8a5a34')
    P.poly([(14, 0), (18, 1.5), (14, 3)], '#e8503c')
    P.ink()
    P.save('fort')
    for name, a, b, c in (('heart', '#ff5a7a', '#ffb0c0', '#c8305a'), ('heart0', '#5a5470', '#7a7490', '#45405a')):
        P = Pic(9, 8)
        for y, r in enumerate(('.##.##.', '#######', '#######', '.#####.', '..###..', '...#...')):
            for x, ch in enumerate(r):
                if ch == '#':
                    P.put(x + 1, y + 1, b if (x, y) in ((1, 0), (1, 1)) else c if x + y > 7 or (x == 6 and y > 0) else a)
        P.ink()
        P.save(name)
    P = Pic(7, 7)
    for y, r in enumerate(('#####', '...#.', '..#..', '.#...', '#####')):
        for x, ch in enumerate(r):
            if ch == '#':
                P.put(x + 1, y + 1, '#d8ecff')
    P.ink()
    P.save('z')
    P = Pic(7, 9)
    P.box(3, 1, 3, 6, '#ffd23f')
    P.box(4, 1, 5, 2, '#ffd23f')
    P.box(1, 5, 3, 7, '#ffd23f')
    P.put(1, 5, '#fff0a0')
    P.ink()
    P.save('note')


def boat():
    P = Pic(52, 34)
    # the rowing boat you came in, tied to the jetty, its bow to the right
    rim = lambda x: 13 - 5.5 * max(0, (x - 26) / 24) ** 2.2 - 2.2 * max(0, (24 - x) / 22) ** 2.4
    for x in range(2, 51):
        u = (x - 25) / 25.0
        low = rim(x) + 14 * (1 - abs(u) ** (3.2 if u < 0 else 2.2)) ** 0.7 + 1.5 if abs(u) < 1 else rim(x) + 1
        for y in range(int(round(rim(x))), int(round(low)) + 1):
            t = (y - rim(x)) / 16
            P.put(x, y, '#fff6e0' if y - rim(x) < 2 else '#e8705a' if t < 0.36 else '#c8503e' if t < 0.62 else '#9c362e')
            if 5 <= round(y - rim(x)) < 6:
                P.put(x, y, '#fbe6b4')
    for x in range(5, 46):  # and what one sees of the inside
        u = (x - 25) / 21.0
        h = 5.2 * math.sqrt(max(0, 1 - u * u))
        for y in range(int(round(rim(x) - h)), int(round(rim(x)))):
            P.put(x, y, '#5c3820' if y < rim(x) - h * 0.62 else '#9c6840')
        P.put(x, round(rim(x) - h) - 1, '#fff6e0')
    for x0 in (14, 30):  # the benches
        for x in range(x0, x0 + 5):
            for y in range(int(round(rim(x) - 4)), int(round(rim(x)))):
                P.put(x, y, '#e8c08c' if y < rim(x) - 2 else '#c89860')
    P.line(20, 14, 6, 4, '#a87444')  # an oar
    P.line(20, 13, 6, 3, '#e8c08c')
    P.box(2, 1, 7, 4, '#e8c08c')
    P.box(2, 4, 7, 4, '#a87444')
    P.ink()
    P.save('boat')


if __name__ == '__main__':  # (yard.py draws with the same brush)
    for f in (tent, fire, log, post, sign, rug, hammock, star, toys, boat):
        f()
    SHEET.save(os.path.join(ROOT, 'assets', 'br_camp.png'), optimize=True)
    if len(sys.argv) > 1:
        B = Image.new('RGBA', SHEET.size, (120, 170, 90, 255))
        B.alpha_composite(SHEET)
        B.resize((B.width * 4, B.height * 4), Image.NEAREST).save(sys.argv[1])
