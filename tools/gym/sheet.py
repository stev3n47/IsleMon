# What every sheet of Leaders or villains is made with (since 2.41.0), and a look at any of them eight times as big, beside Brock and Misty.
#
#   python3 tools/gym/sheet.py look.png assets/br_johto.png            every picture in that sheet, and its badges
#   python3 tools/gym/sheet.py look.png assets/br_magma.png assets/br_aqua.png      several of them, one below the other
#
# A person is rows of letters, one letter a colour (the shared ones are BASE in leaders.py), the last row the ground they stand on. A row is 22 wide, as in leaders.py, or anything
# even up to 32: it stands in the middle of its 32 pixels either way. leaders() writes a region's Leaders with their badges under them, team() a villain team in one row.
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
from leaders import ROOT, BASE, LEAD, badge

ASSETS = os.path.join(ROOT, 'assets')


def person(name, pal, rows, base=BASE):
    im = Image.new('RGBA', (32, 32)); px = im.load(); P = dict(base); P.update(pal); rows = rows.strip('\n').split('\n'); w = len(rows[0]); y0 = 31 - len(rows)
    assert w % 2 == 0 and w <= 32 and y0 >= 0, '%s: %d by %d' % (name, w, len(rows))
    for j, r in enumerate(rows):
        assert len(r) == w, '%s, row %d: %d letters, not %d: %s' % (name, j, len(r), w, r)
        for i, ch in enumerate(r):
            if ch != '.':
                assert ch in P, '%s, row %d: no colour %s' % (name, j, ch)
                c = P[ch]; px[(32 - w) // 2 + i, y0 + j] = tuple(int(c[k:k + 2], 16) for k in (0, 2, 4)) + (255,)
    return im


def leaders(file, who, badges):  # who: (name, colours, rows) each, in the order of the region's gyms; badges in the same order
    assert len(who) == len(badges), '%d Leaders and %d badges' % (len(who), len(badges))
    im = Image.new('RGBA', (32 * len(who), 48))
    for n, L in enumerate(who):
        im.paste(person(*L), (n * 32, 0)); im.paste(badge(*badges[n]), (n * 16, 32))
    im.save(os.path.join(ASSETS, file), optimize=True); return im


def team(file, who):  # who: (name, colours, rows) or a picture that is there already, in the order of the team's pics
    im = Image.new('RGBA', (32 * len(who), 32))
    for n, W in enumerate(who):
        im.paste(W if isinstance(W, Image.Image) else person(*W), (n * 32, 0))
    im.save(os.path.join(ASSETS, file), optimize=True); return im


def look(out, files, S=8, cols=5):  # Brock and Misty first in every row, on the island's green; badges under the last row of their sheet
    know = [person(*L) for L in LEAD[1:3]]; rows = []
    for f in files:
        sh = Image.open(f).convert('RGBA'); n = sh.width // 32
        for k in range(0, n, cols):
            r = Image.new('RGBA', ((cols + 2) * 33, 33)); all_ = know + [sh.crop((i * 32, 0, i * 32 + 32, 32)) for i in range(k, min(n, k + cols))]
            for i, p in enumerate(all_): r.paste(p, (i * 33, 0))
            rows.append(r)
        if sh.height == 48:
            r = Image.new('RGBA', ((cols + 2) * 33, 18))
            for i in range(n): r.paste(sh.crop((i * 16, 32, i * 16 + 16, 48)), (2 + i * 18, 0))
            rows.append(r)
    im = Image.new('RGBA', (rows[0].width, sum(r.height for r in rows)), (122, 176, 96, 255)); y = 0
    for r in rows: im.alpha_composite(r, (0, y)); y += r.height
    im.resize((im.width * S, im.height * S), Image.NEAREST).save(out)


if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit('python3 tools/gym/sheet.py look.png assets/br_leaders.png ...')
    look(sys.argv[1], sys.argv[2:])
