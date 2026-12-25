# Professor Oak on foot (since 2.33.0), who shows new players round on the training island: his walking sheet, in the shape of the game's other trainers.
#
#   python3 tools/gym/oak.py            writes trainers/sprite/30027/
#   python3 tools/gym/oak.py look.png   also writes both sheets six times as big, to look at
#
# From the front he is the Oak of the Gyms (tools/gym/leaders.py, the same pixels, with his legs and arms moving). From behind and from the side he is
# built on the Rich Boy (trainers/sprite/30018), who has the same parting and an open jacket: grey hair, a long white coat, brown trousers.
import os, shutil, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); sys.path.insert(0, HERE)
import leaders
SRC, OUT = os.path.join(ROOT, 'trainers', 'sprite', '30018'), os.path.join(ROOT, 'trainers', 'sprite', '30027')
C = 32
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
HAIR = {'503038': '4c4038', '885838': '8c7a6c', 'b08058': 'b4a290'}
COAT = {'303030': '8688a0', '505060': 'c4c6d8', '787890': 'f4f4fc', 'a8a8d8': 'c4c6d8', 'e8e8f8': 'f4f4fc'}
LEGS = {'303030': '4c4038', '505060': '6a5040', '787890': '8a6c54', 'a8a8d8': '6a5040', 'e8e8f8': '8a6c54', '885838': '303030', '503038': '303030', 'b08058': '505060'}

def key(p): return '%02x%02x%02x' % p[:3]

def redo(cell, hem):  # one frame of the Rich Boy as Oak; hem: the first row under the coat
    o = cell.copy(); q = o.load()
    for y in range(C):
        for x in range(C):
            p = q[x, y]
            if p[3] < 40: q[x, y] = (0, 0, 0, 0); continue
            k = key(p); t = LEGS.get(k) if y >= hem else HAIR.get(k) if y < 21 else COAT.get(k)
            if t: q[x, y] = hx(t)
    return o

def front():  # the Gym's Oak: standing, and a step to each side
    pal, rows = next((L[1], L[2]) for L in leaders.LEAD if L[0] == 'oak'); pal = dict(leaders.BASE, **pal); R = [r for r in rows.split('\n') if r.strip()]
    top = 31 - len(R); st = Image.new('RGBA', (C, C)); s = st.load()
    for j, r in enumerate(R):
        for i, ch in enumerate(r):
            if ch != '.': s[i + 5, top + j] = hx(pal[ch])
    def step(m):  # one foot forward and down, the other lifted and hidden behind the hem; the body a pixel up, the arms swing
        o = Image.new('RGBA', (C, C)); d = o.load(); legs = 28
        for y in range(C):
            for x in range(C):
                p = s[x, y]
                if p[3] and y < legs: d[x, y - 1] = p
        for x in range(C):  # the front leg is a pixel longer
            for y in range(legs, C):
                p = s[x, y]; near = x < 16
                if p[3] and near: d[x, y] = p
            if s[x, legs - 1][3] and x < 16: d[x, legs - 1] = s[x, legs - 1]
        for x in range(16, C):  # the far one: only its shoe's tip, up under the coat
            p = s[x, legs]
            if p[3]: d[x, legs - 1] = p
            p = s[x, legs + 1] if legs + 1 < C else (0, 0, 0, 0)
            if p[3]: d[x, legs] = hx('000000')
        return o if m else o.transpose(Image.FLIP_LEFT_RIGHT)
    return st, step(1), step(0)

def main(look):
    w = Image.open(os.path.join(SRC, 'Walk-Anim.png')).convert('RGBA'); W = Image.new('RGBA', w.size); I = Image.new('RGBA', (C, C * 8))
    st, a, b = front()
    for r in range(8):
        for f in range(4):
            cell = w.crop((f * C, r * C, f * C + C, r * C + C)); up = f % 2 == 0
            n = [a, st, b, st][f] if r == 0 else redo(cell, 26 if up else 27)
            W.paste(n, (f * C, r * C))
            if f == 1: I.paste(n, (0, r * C))
    os.makedirs(OUT, exist_ok=True); W.save(os.path.join(OUT, 'Walk-Anim.png'), optimize=True); I.save(os.path.join(OUT, 'Idle-Anim.png'), optimize=True)
    shutil.copyfile(os.path.join(SRC, 'AnimData.xml'), os.path.join(OUT, 'AnimData.xml'))
    if look:
        v = Image.new('RGBA', (C * 5, C * 8), (106, 170, 90, 255)); v.alpha_composite(W, (0, 0)); v.alpha_composite(I, (C * 4, 0)); v.resize((C * 30, C * 48), Image.NEAREST).save(look)

if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else '')
