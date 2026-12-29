# What you can earn for your camp (since 2.77.0), a pixel at a time: the paddling pool, the trampoline, the swing and the rest. The camp's first things are in camp.py.
#
#   python3 tools/camp/yard.py            writes assets/br_yard.png
#   python3 tools/camp/yard.py look.png   also writes it four times as big, to look at
#
# assets/br_yard.png, 384 x 192. Where each thing is stands in CELLS below and in YD_C in js/royale/yardkit.js. The light comes from the top left; whatever is of a coral red takes a pot of paint. All of it is this game's own.
import math, os, sys
from PIL import Image
from camp import INK, Pic, rgb

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
CELLS = {'pool': (0, 0, 60, 34), 'poolf': (60, 0, 60, 34), 'tramp': (120, 0, 52, 30), 'tramp2': (172, 0, 52, 30), 'swing': (224, 0, 60, 54), 'tyre': (284, 0, 20, 16), 'drum': (304, 0, 32, 32), 'lamp': (336, 0, 16, 34), 'scope': (352, 0, 32, 36),
         'bed0': (0, 36, 46, 30), 'bed1': (46, 36, 46, 30), 'flow0': (92, 36, 30, 30), 'flow1': (122, 36, 30, 30), 'flow2': (152, 36, 30, 30), 'fence': (182, 36, 40, 22),
         'arch': (0, 70, 64, 62), 'fount': (64, 70, 56, 46), 'jet0': (120, 70, 30, 30), 'jet1': (150, 70, 30, 30), 'jet2': (180, 70, 30, 30), 'mill': (210, 70, 34, 52), 'sail0': (244, 70, 36, 36), 'sail1': (280, 70, 36, 36), 'sail2': (316, 70, 36, 36),
         'pot': (352, 40, 18, 18)}
SHEET = Image.new('RGBA', (384, 192), (0, 0, 0, 0))
R = ['#f4907c', '#e8705a', '#c8503e', '#9c362e']  # the coral that can be painted over, light to dark
C = ['#fff6e0', '#f6ead0', '#e4d2ac', '#c4ac84']  # cream
W = ['#d8a870', '#b88254', '#8a5a34', '#5c3820']  # wood
S = ['#e6e8f4', '#c4c8dc', '#989cb8', '#6c7092']  # stone
G = ['#a4e07a', '#6cc05c', '#429a4c', '#2a7040']  # leaves


def save(P, name):
    ox, oy, w, h = CELLS[name]
    assert (w, h) == (P.w, P.h), name
    for y in range(h):
        for x in range(w):
            if P.p[y][x] is not None:
                SHEET.putpixel((ox + x, oy + y), P.p[y][x] + (255,))


def ring(P, cx, cy, rx, ry, tk, col, front=None):  # a fat tube lying on the ground. front: only the half nearest to you (True), or the other (False)
    for y in range(P.h):
        for x in range(P.w):
            u, v = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            if front is not None and (v >= 0) != front:
                continue
            d = math.hypot(u, v)
            if 1 - tk <= d <= 1:
                P.put(x, y, col(math.atan2(v, u), (d - 1 + tk) / tk, u, v))


def pool():
    def stripe(a, t, u, v, lift):
        k = int((a / (2 * math.pi) + 1) * 12 + 0.5) % 2
        L = R if k else C
        return L[0 if t < 0.3 and v < 0 or lift else 1 if t < 0.62 else 2]
    P = Pic(60, 34)
    for dy in (5, 4, 3, 2, 1):  # the outside, below the rim
        P.oval(30, 13 + dy, 28, 12.5, lambda u, v: R[3] if int((math.atan2(v, u) / (2 * math.pi) + 1) * 12 + 0.5) % 2 else C[3])
    P.oval(30, 14, 25, 10, '#2f86cc')
    P.oval(30, 15, 24.6, 9.4, '#4aa8e4')
    P.oval(29, 16, 21, 7, '#62bcee')
    for x0, y0, n in ((14, 14, 7), (30, 11, 5), (36, 18, 8), (20, 20, 5), (44, 14, 3)):
        P.line(x0, y0, x0 + n, y0, '#d6f4ff')
    ring(P, 30, 13, 28, 12.5, 0.2, lambda a, t, u, v: stripe(a, t, u, v, False))
    P.ink()
    save(P, 'pool')
    F = Pic(60, 34)  # the near half of the rim once more, to stand before whoever is in the water
    for y in range(14, 34):
        for x in range(60):
            u, v = (x + 0.5 - 30) / 28, (y + 0.5 - 13) / 12.5
            if math.hypot(u, v) > 0.8:
                F.p[y][x] = P.p[y][x]
    save(F, 'poolf')


def tramp():
    for name, dent in (('tramp', 0), ('tramp2', 1)):
        P = Pic(52, 30)
        for x, y in ((8, 21), (18, 25), (33, 25), (42, 21)):  # its legs
            P.box(x, y - 6, x + 1, y + 3, S[2])
            P.box(x, y - 6, x, y + 3, S[1])
        P.oval(26, 13.5, 24.4, 11.5, R[3])
        P.oval(26, 12, 24.4, 11, lambda u, v: R[0] if v < -0.35 and u < 0.4 else R[1] if v < 0.45 else R[2])
        P.oval(26, 12.4, 20.5, 8.2, C[3])
        for i in range(28):  # springs
            a = i / 28 * 2 * math.pi
            P.put(26 + math.cos(a) * 20, 12.4 + math.sin(a) * 7.9, S[0] if i % 2 else S[3])
        P.oval(26, 12.6 + dent, 18.4, 6.8, '#2c3050')
        P.oval(26, 13 + dent * 2, 15 - dent * 3, 5 - dent, '#3c4268' if not dent else '#20243e')
        if not dent:
            P.line(17, 11, 24, 10, '#5a628e')
        P.ink()
        save(P, name)


def swing():
    P = Pic(60, 54)
    for x0, x1 in ((10, 3), (10, 17), (49, 42), (49, 56)):  # two pairs of legs
        for k in range(3):
            P.line(x0 + k - 1, 6, x1 + k - 1, 51, W[k])
    P.box(4, 34, 16, 35, W[2])
    P.box(43, 34, 55, 35, W[2])
    P.box(4, 4, 55, 7, W[1])  # the beam
    P.box(4, 4, 55, 4, W[0])
    P.box(4, 7, 55, 7, W[2])
    for x in (4, 55):
        P.box(x, 4, x, 7, W[0] if x == 4 else W[3])
    for x in (9, 48):  # and the knots that hold it
        P.box(x, 3, x + 2, 8, C[3])
        P.box(x, 3, x, 8, C[1])
        P.put(x + 1, 5, C[2])
    P.ink()
    save(P, 'swing')
    P = Pic(20, 16)  # an old tyre
    P.oval(10, 8, 9, 7, lambda u, v: '#5a5e7c' if v < -0.4 and u < 0.3 else '#3c4060' if v < 0.4 else '#282a44')
    P.oval(10, 7.6, 4.6, 3, None)
    for i in range(12):
        a = i / 12 * 2 * math.pi
        P.put(10 + math.cos(a) * 8.2, 8 + math.sin(a) * 6.3, '#747a9c' if a > math.pi and a < 5 else '#1e2038')
    P.ink()
    save(P, 'tyre')


def drum():
    P = Pic(32, 32)
    for y in range(9, 29):  # the barrel, a little fuller in the middle
        w = 11.5 + 2 * math.sin((y - 9) / 19 * math.pi)
        for x in range(32):
            u = (x + 0.5 - 16) / w
            if abs(u) <= 1:
                P.put(x, y + round(2.4 * math.sqrt(1 - u * u)) - 1, R[0] if u < -0.55 else R[1] if u < 0.2 else R[2] if u < 0.68 else R[3])
    for y0 in (13, 26):  # bands of rope
        for x in range(32):
            u = (x + 0.5 - 16) / (12.6 if y0 == 13 else 12)
            if abs(u) <= 1:
                y = y0 + round(2.6 * math.sqrt(1 - u * u)) - 1
                P.put(x, y, C[1] if u < 0.3 else C[3])
                P.put(x, y + 1, C[2] if x % 3 else W[2])
    for i, x in enumerate((6, 11, 16, 21, 26)):  # the lacing
        P.line(x, 17, x + (2 if i % 2 else -2), 26, C[1] if i < 3 else C[3])
    P.oval(16, 8.5, 13, 5.6, W[2])
    P.oval(16, 7.6, 13, 5.4, lambda u, v: C[0] if u + v < -0.2 else C[1])
    P.oval(16, 7.8, 9.5, 3.6, lambda u, v: C[2] if u + v > 0.4 else C[1])
    P.oval(16, 7.8, 4, 1.6, C[2])
    P.ink()
    save(P, 'drum')


def lamp():
    P = Pic(16, 34)
    P.box(7, 14, 8, 31, W[2])
    P.box(7, 14, 7, 31, W[1])
    P.box(5, 30, 10, 32, S[2])
    P.box(5, 30, 9, 30, S[0])
    P.oval(8, 9, 6, 6.4, lambda u, v: '#fff6c8' if u * u + v * v < 0.16 else '#ffe08a' if u * u + v * v < 0.5 else '#ffc45a' if u < 0.3 else '#e89a3c')
    for y in (5, 9, 13):  # paper on hoops
        for x in range(2, 14):
            if P.get(x, y) is not None:
                P.put(x, y, '#e8a84a' if x < 10 else '#c07a2c')
    P.box(5, 1, 10, 2, R[1])
    P.box(5, 1, 7, 1, R[0])
    P.box(4, 3, 11, 3, R[2])
    P.box(5, 15, 10, 16, R[2])
    P.box(5, 15, 8, 15, R[1])
    P.ink()
    save(P, 'lamp')


def scope():
    P = Pic(32, 36)
    for x1 in (6, 16, 25):  # three legs
        P.line(16, 17, x1, 33, W[2])
        P.line(15, 17, x1 - 1, 33, W[1])
    P.box(13, 15, 18, 18, S[2])
    P.box(13, 15, 16, 15, S[0])
    ax, ay, dx, dy = 4.5, 20.5, 0.85, -0.527  # the tube, up towards the sky on the right
    for y in range(36):
        for x in range(32):
            d = (x + 0.5 - ax) * dx + (y + 0.5 - ay) * dy
            k = (x + 0.5 - ax) * -dy + (y + 0.5 - ay) * dx
            w = 1.9 if d < 6 else 2.9 if d < 16 else 4
            if 0 <= d <= 26 and abs(k) <= w:
                gold = 6 <= d < 7.6 or 16 <= d < 17.6 or d > 24.6
                P.put(x, y, (['#ffe27a', '#f0b83c', '#c08428'] if gold else ['#8c9ce0', '#5264b4', '#3a4688'])[0 if k < -w * 0.35 else 1 if k < w * 0.4 else 2])
    P.oval(26.6, 7, 1.7, 3.2, lambda u, v: '#bff0ff' if u + v < 0.3 else '#7cc8f0')
    P.ink()
    save(P, 'scope')


def bush(P, cx, cy, r, seed):
    P.oval(cx, cy, r, r * 0.86, lambda u, v: G[0] if u + v < -0.7 else G[1] if u + v < 0.1 else G[2] if u + v < 0.8 else G[3])
    for i in range(int(r * 2.4)):  # leaves
        a = i * 2.4 + seed
        d = r * (0.3 + 0.62 * ((i * 7 + seed) % 5) / 5)
        x, y = cx + math.cos(a) * d, cy + math.sin(a) * d * 0.8
        P.put(x, y, G[0] if (x - cx) + (y - cy) < 0 else G[3])
        P.put(x + 1, y, G[1] if (x - cx) + (y - cy) < 0 else G[2])


def bed():
    for name, ripe in (('bed0', 0), ('bed1', 1)):
        P = Pic(46, 30)
        P.box(3, 13, 42, 18, '#6a4630')
        for x in range(4, 42, 3):
            P.put(x, 14 + x % 2, '#8a6044')
        for cx, cy, r, s in ((11, 10, 6.4, 1), (23, 8.6, 7.4, 3), (35, 10, 6.4, 5)):
            bush(P, cx, cy, r, s)
        if ripe:
            for x, y, c in ((8, 9, 0), (13, 12, 1), (20, 6, 1), (26, 10, 0), (22, 12, 2), (33, 8, 2), (37, 12, 0)):
                A = (('#ff9ab0', '#f04a6c', '#b02848'), ('#a8c0ff', '#5a7cf0', '#3448a8'), ('#ffe890', '#f8c030', '#b87c18'))[c]
                P.box(x, y, x + 2, y + 2, A[1])
                P.put(x, y, A[0])
                P.put(x + 2, y + 2, A[2])
                P.put(x + 1, y - 1, G[3])
        for y in range(17, 28):  # planks
            for x in range(2, 44):
                k = (y - 17) // 5
                P.put(x, y, W[3] if (y - 17) % 5 == 4 else W[0] if (y - 17) % 5 == 0 else W[1] if (x + k * 13) % 21 < 14 else '#a87448')
        for x in (2, 41):
            P.box(x, 15, x + 2, 28, W[2])
            P.box(x, 15, x, 28, W[0])
        P.ink()
        save(P, name)


def flow():
    for n, (a, b, c) in enumerate((('#ffb0d0', '#ff7aa8', '#ffe27a'), ('#fff6b0', '#ffd23f', '#f08a3c'), ('#d0c4ff', '#9a86f0', '#fff6d0'))):
        P = Pic(30, 30)
        for y in range(16, 28):  # half a barrel
            w = 11 - (y - 16) * 0.22
            for x in range(30):
                u = (x + 0.5 - 15) / w
                if abs(u) <= 1:
                    P.put(x, y, S[1] if y in (18, 25) and u < 0.2 else S[3] if y in (18, 25) else W[0] if u < -0.6 else W[2] if u > 0.55 else W[1])
                    if x % 5 == 2 and y not in (18, 25):
                        P.put(x, y, W[2] if u < 0.55 else W[3])
        P.box(5, 14, 24, 16, G[2])
        for cx, cy, r, s in ((9, 13, 4.6, 1), (15, 11.6, 5.4, 2), (21, 13, 4.6, 4)):
            bush(P, cx, cy, r, s)
        for x, y in ((7, 11), (12, 6), (18, 7), (23, 11), (15, 12), (10, 15), (20, 15)):  # each flower five dots and an eye
            for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
                P.put(x + dx, y + dy, a if dx + dy < 0 else b)
            P.put(x, y, c)
        P.ink()
        save(P, 'flow' + str(n))


def fence():
    P = Pic(40, 22)
    for y in (8, 15):
        P.box(1, y, 38, y + 2, C[2])
        P.box(1, y, 38, y, C[1])
        P.box(1, y + 2, 38, y + 2, C[3])
    for i in range(5):
        x = 2 + i * 8
        P.box(x, 4, x + 3, 20, R[1])
        P.box(x, 4, x, 20, R[0])
        P.box(x + 3, 4, x + 3, 20, R[2])
        P.box(x + 1, 2, x + 2, 3, R[0])
        P.box(x, 20, x + 3, 20, R[3])
    P.ink()
    save(P, 'fence')


def arch():
    P = Pic(64, 62)
    def frame(x, y):
        return None
    for x0 in (5, 54):  # the posts, a lattice
        P.box(x0, 24, x0 + 4, 60, C[2])
        P.box(x0, 24, x0, 60, C[0])
        P.box(x0 + 4, 24, x0 + 4, 60, C[3])
        for y in range(28, 60, 6):
            P.box(x0 + 1, y, x0 + 3, y, R[2])
            P.box(x0 + 1, y - 1, x0 + 3, y - 1, R[1])
    for i in range(400):  # the bow
        a = math.pi + math.pi * i / 399
        for k, c in ((27, C[3]), (26, C[2]), (25, C[1]), (24, C[2]), (23, C[3])):
            P.put(32 + math.cos(a) * k, 29 + math.sin(a) * k * 0.86, c)
    n = 0
    for i in range(17):  # leaves over all of it, thicker at the top
        a = math.pi + math.pi * i / 16
        bush(P, 32 + math.cos(a) * 24.6, 28 + math.sin(a) * 21, 4 + 1.6 * math.sin(a - math.pi) + (i * 7 % 3) * 0.4, i)
    for x, y, r in ((7, 33, 3.4), (56, 36, 3.6), (8, 44, 2.6), (57, 48, 2.6)):
        bush(P, x, y, r, n)
    F = (('#ffb0d0', '#ff7aa8', '#ffe27a'), ('#ffffff', '#e4e0f8', '#ffd23f'), ('#ffe890', '#f8c030', '#f08a3c'))
    for i, (x, y) in enumerate(((7, 26), (9, 17), (15, 11), (22, 7), (30, 5), (38, 8), (46, 10), (52, 16), (56, 24), (26, 10), (42, 6), (12, 22), (52, 22), (7, 35), (57, 38), (8, 45), (57, 49))):
        a, b, c = F[i % 3]
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            P.put(x + dx, y + dy, a if dx + dy < 0 else b)
        P.put(x, y, c)
    P.ink()
    save(P, 'arch')


def fount():
    P = Pic(56, 46)
    for dy in range(8, -1, -1):  # the basin
        P.oval(28, 31 + dy * 0.8, 27 - dy * 0.35, 9.8, S[3] if dy > 5 else S[2] if dy > 2 else S[1])
    P.oval(28, 30, 27, 9.8, lambda u, v: S[0] if u + v < 0.2 else S[1])
    P.oval(28, 30.4, 23.5, 7.4, '#2f86cc')
    P.oval(28, 31, 23, 6.6, '#4aa8e4')
    P.oval(27, 32, 18, 4.4, '#62bcee')
    for x0, y0, n in ((9, 30, 5), (16, 34, 6), (38, 33, 7), (42, 29, 4)):
        P.line(x0, y0, x0 + n, y0, '#d6f4ff')
    for i in range(10):  # its stones
        x = 3 + i * 5.4
        u = (x - 28) / 26.5
        y = 32 + 9.6 * math.sqrt(max(0, 1 - u * u))
        P.line(x, y - 1, x, y + 4, S[3])
    P.box(25, 16, 31, 32, S[1])  # the foot, and the bowl on it
    P.box(25, 16, 26, 32, S[0])
    P.box(30, 16, 31, 32, S[2])
    P.oval(28, 32, 5, 2, S[2])
    for dy in range(4, -1, -1):
        P.oval(28, 14 + dy, 13 - dy * 1.8, 4.2, S[2] if dy > 1 else S[1])
    P.oval(28, 13.4, 13, 4.2, lambda u, v: S[0] if u + v < 0.2 else S[1])
    P.oval(28, 13.6, 10, 2.8, '#4aa8e4')
    P.oval(27, 14, 7, 1.7, '#8ad4f8')
    P.ink()
    save(P, 'fount')
    for f in range(3):  # what springs from it
        J = Pic(30, 30)
        for i in range(8):
            a = -math.pi / 2 + (i - 3.5) * 0.33
            for t in range(13):
                q = (t + f / 3) / 12.6
                x = 15 + math.cos(a) * 14.4 * q
                y = 12 - (18 + 4 * abs(math.sin(a))) * q + 32 * q * q + 1.6 * math.sin(-a) * -q
                if (t + f + i) % 3 < 2 and y < 28:
                    J.put(x, y, '#ffffff' if (t + f) % 3 == 0 else '#bfe8ff' if i % 2 else '#8ad4f8')
        J.box(14, 3 + f % 2, 15, 13, '#d6f4ff')
        J.put(14, 2 + f % 2, '#ffffff')
        J.put(15, 1 + (f + 1) % 2, '#bfe8ff')
        save(J, 'jet' + str(f))


def mill():
    P = Pic(34, 52)
    for y in range(14, 50):  # a tower of planks that narrows to the top
        w = 6.5 + (y - 14) * 0.2
        for x in range(34):
            u = (x + 0.5 - 17) / w
            if abs(u) <= 1:
                row = (y - 14) % 6
                P.put(x, y, C[0] if u < -0.6 else C[3] if u > 0.55 else C[2] if row == 5 else C[1])
    P.poly([(8, 15), (17, 4), (26, 15)], lambda x, y: R[0] if x < 13 else R[1] if x < 19 else R[2])  # its cap
    P.box(8, 14, 25, 15, R[3])
    P.box(14, 39, 20, 49, W[2])
    P.box(14, 39, 14, 49, W[1])
    P.put(19, 45, '#ffd23f')
    P.box(13, 38, 21, 38, W[3])
    P.box(15, 25, 19, 30, '#3a4688')
    P.box(15, 25, 17, 27, '#8ad4f8')
    P.box(14, 31, 20, 31, W[1])
    P.ink()
    save(P, 'mill')
    for f in range(3):  # the sails, a sixth of the way round to the next arm each time
        Q = Pic(36, 36)
        for k in range(4):
            a = k * math.pi / 2 + f * math.pi / 6
            ca, sa = math.cos(a), math.sin(a)
            for i in range(0, 32):
                d = i / 2
                Q.put(18 + ca * d - 0.5, 18 + sa * d - 0.5, W[2])
                if d > 4:
                    for w in range(1, 11):
                        x, y = 18 + ca * d - sa * w * 0.5 - 0.5, 18 + sa * d + ca * w * 0.5 - 0.5
                        Q.put(x, y, C[0] if w < 9 and (int(d) % 4) else R[1] if w < 9 else W[1])
        Q.oval(18, 18, 2.4, 2.4, lambda u, v: '#ffe27a' if u + v < 0 else '#c08428')
        Q.ink()
        save(Q, 'sail' + str(f))


def pot():
    P = Pic(18, 18)  # a pot of paint
    for y in range(5, 16):
        for x in range(3, 15):
            u = (x + 0.5 - 9) / 6
            P.put(x, y + (1 if abs(u) < 0.6 else 0), S[0] if u < -0.5 else S[1] if u < 0.3 else S[2])
    P.box(3, 9, 14, 13, R[1])
    P.box(3, 9, 5, 13, R[0])
    P.box(12, 9, 14, 13, R[2])
    P.oval(9, 5, 6, 2.4, S[3])
    P.oval(9, 5.2, 5, 1.7, R[1])
    P.line(5, 5, 8, 4, R[0])
    P.box(5, 7, 6, 11, R[0])
    P.box(6, 7, 6, 12, R[1])
    P.ink()
    save(P, 'pot')


for f in (pool, tramp, swing, drum, lamp, scope, bed, flow, fence, arch, fount, mill, pot):
    f()
SHEET.save(os.path.join(ROOT, 'assets', 'br_yard.png'), optimize=True)
if len(sys.argv) > 1:
    B = Image.new('RGBA', SHEET.size, (120, 170, 90, 255))
    B.alpha_composite(SHEET)
    B.resize((B.width * 4, B.height * 4), Image.NEAREST).save(sys.argv[1])
