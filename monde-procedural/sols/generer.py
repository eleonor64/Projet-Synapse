"""Textures de sol à poser, façon Animal Crossing : un carré sans raccord par matière, et sa planche de 47 tuiles.
   python3 generer.py   (Pillow seul)"""
import math, random
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops, ImageFilter

ICI = Path(__file__).parent
T = 512          # dessin, réduit à 256 px pour le carré et 128 px par tuile
TUILE = 128

def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def nuance(h, k): return tuple(max(0, min(255, round(v * k))) for v in rgb(h))

class Carre:
    """un dessin qui se répète : tout ce qui sort d'un bord rentre par le bord opposé"""
    def __init__(self, fond, graine):
        self.im = Image.new("RGB", (T, T), rgb(fond)); self.d = ImageDraw.Draw(self.im); self.r = random.Random(graine)
    def partout(self):
        return [(dx, dy) for dx in (-T, 0, T) for dy in (-T, 0, T)]
    def poly(self, pts, col):
        for dx, dy in self.partout(): self.d.polygon([(x + dx, y + dy) for x, y in pts], fill=col)
    def rond(self, x, y, rx, ry, col):
        for dx, dy in self.partout(): self.d.ellipse((x - rx + dx, y - ry + dy, x + rx + dx, y + ry + dy), fill=col)
    def boite(self, x0, y0, x1, y1, col, r=0):
        for dx, dy in self.partout(): self.d.rounded_rectangle((x0 + dx, y0 + dy, x1 + dx, y1 + dy), radius=r, fill=col)
    def trait(self, pts, col, l):
        for dx, dy in self.partout(): self.d.line([(x + dx, y + dy) for x, y in pts], fill=col, width=l, joint="curve")
    def semis(self, n):
        """n points bien répartis : un par case d'une grille, un peu déplacé"""
        k = math.ceil(math.sqrt(n)); c = T / k
        return [((i + self.r.uniform(.15, .85)) * c, (j + self.r.uniform(.15, .85)) * c) for i in range(k) for j in range(k)]
    def taches(self, n, cols, a, b):
        for x, y in self.semis(n): self.rond(x, y, self.r.uniform(a, b), self.r.uniform(a, b) * .7, self.r.choice(cols))

def fleur(c, x, y, r, col, coeur):
    for i in range(5):
        a = i / 5 * math.tau + x
        c.rond(x + math.cos(a) * r, y + math.sin(a) * r, r * .72, r * .72, col)
    c.rond(x, y, r * .6, r * .6, coeur)

def touffe(c, x, y, s, col):
    for dx, h in ((-s, s * 1.1), (0, s * 1.7), (s, s * 1.2)):
        c.poly([(x + dx * .4 - s * .3, y), (x + dx, y - h), (x + dx * .4 + s * .3, y)], col)

def herbe(c):
    c.taches(30, [nuance("#8FCB6B", 1.05), nuance("#8FCB6B", .96)], 30, 60)
    for x, y in c.semis(36): touffe(c, x, y, 11, nuance("#8FCB6B", c.r.choice([.86, 1.14])))

def herbe_fleurie(c):
    herbe(c)
    for i, (x, y) in enumerate(c.semis(16)):
        fleur(c, x, y, 13, rgb(["#FFF8E8", "#F7B6C2", "#FBE08A", "#C9B6F0"][i % 4]), rgb("#F2B84B"))

def terre(c):
    c.taches(36, [nuance("#C39A6B", 1.07), nuance("#C39A6B", .93)], 24, 52)
    for x, y in c.semis(49):
        r = c.r.uniform(4, 10); c.rond(x, y + r * .35, r, r * .7, nuance("#C39A6B", .8)); c.rond(x, y, r, r * .7, nuance("#C39A6B", 1.15))

def sable(c):
    c.taches(25, [nuance("#F1DCA6", 1.04), nuance("#F1DCA6", .97)], 34, 70)
    for x, y in c.semis(16):
        c.trait([(x - 24 + i * 8, y + math.sin(i / 6 * math.pi) * -9) for i in range(7)], nuance("#F1DCA6", .9), 5)
    for x, y in c.semis(36): c.rond(x, y, 3, 3, nuance("#F1DCA6", .82))
    for x, y in c.semis(4):
        c.poly([(x - 14, y + 8), (x - 10, y - 8), (x, y - 13), (x + 10, y - 8), (x + 14, y + 8), (x, y + 12)], rgb("#FBEFE2"))
        for a in (-9, 0, 9): c.trait([(x, y + 10), (x + a, y - 8)], rgb("#E8B7A6"), 3)

def pierres(c, n, joint, teintes, marge):
    """pavage irrégulier qui se répète : les cellules autour de points semés"""
    pts = c.semis(n)
    for i, (x, y) in enumerate(pts):
        forme = [(x - T, y - T), (x + T, y - T), (x + T, y + T), (x - T, y + T)]
        for qx, qy in [(px + dx, py + dy) for px, py in pts for dx, dy in c.partout()]:
            if abs(qx - x) + abs(qy - y) < 1e-6 or math.dist((x, y), (qx, qy)) > T * .8: continue
            nx, ny = qx - x, qy - y; l = math.hypot(nx, ny); nx /= l; ny /= l
            lim = l / 2 - marge; nouv = []
            for k, a in enumerate(forme):
                b = forme[(k + 1) % len(forme)]
                da, db = (a[0] - x) * nx + (a[1] - y) * ny - lim, (b[0] - x) * nx + (b[1] - y) * ny - lim
                if da <= 0: nouv.append(a)
                if da * db < 0: t = da / (da - db); nouv.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
            forme = nouv
        if len(forme) < 3: continue
        col = c.r.choice(teintes)
        c.poly([(px, py + 7) for px, py in forme], nuance(col, .84))
        c.poly(forme, rgb(col))
        c.poly([(x + (px - x) * .62 - 4, y + (py - y) * .62 - 5) for px, py in forme], nuance(col, 1.06))

def paves(c): pierres(c, 25, "#8E8A86", ["#CFC8BC", "#C2BDB4", "#D8D0C2", "#BDB4AA"], 5)
def dalles(c): pierres(c, 9, "#7FA86A", ["#E3D9C4", "#D9CFBA", "#E9E0CD"], 11)
def gravier(c):
    for x, y in c.semis(260):
        col = c.r.choice(["#BFB6AA", "#D5CCBE", "#A79F96", "#E2DACB"]); r = c.r.uniform(9, 15)
        c.rond(x, y + 4, r, r * .8, nuance(col, .78)); c.rond(x, y, r, r * .8, rgb(col))

def briques(c):
    h, l = T / 8, T / 4
    for j in range(8):
        for i in range(4):
            x, y = i * l + (j % 2) * l / 2, j * h; col = c.r.choice(["#D98A6C", "#CF7D62", "#E0987A", "#C8745C"])
            c.boite(x + 4, y + 4, x + l - 4, y + h - 4, nuance(col, .85), 10)
            c.boite(x + 4, y + 4, x + l - 4, y + h - 11, rgb(col), 10)

def planches(c):
    h = T / 4
    for j in range(4):
        coupe = c.r.uniform(0, T)
        for x0, x1 in ((coupe, coupe + T * .55), (coupe + T * .55, coupe + T)):
            col = c.r.choice(["#CE9A62", "#C48F58", "#D7A56C"])
            c.boite(x0 + 3, j * h + 4, x1 - 3, (j + 1) * h - 4, rgb(col), 12)
            for k in range(3):
                y = j * h + h * (.25 + .25 * k); a = x0 + c.r.uniform(20, 60)
                c.trait([(a, y), (a + c.r.uniform(40, 120), y + c.r.uniform(-4, 4))], nuance(col, .88), 4)
            for x in (x0 + 18, x1 - 18): c.rond(x, j * h + h / 2, 5, 5, nuance(col, .68))

def damier(c):
    n = T / 4
    for i in range(4):
        for j in range(4):
            col = "#F7EBD3" if (i + j) % 2 else "#E7928F"
            c.boite(i * n + 2, j * n + 2, (i + 1) * n - 2, (j + 1) * n - 2, nuance(col, .9), 14)
            c.boite(i * n + 8, j * n + 8, (i + 1) * n - 8, (j + 1) * n - 8, rgb(col), 12)

def carreaux(c):
    n = T / 4
    for i in range(4):
        for j in range(4):
            x, y = (i + .5) * n, (j + .5) * n
            c.boite(x - n / 2 + 3, y - n / 2 + 3, x + n / 2 - 3, y + n / 2 - 3, rgb("#F3F6F4"), 8)
            fleur(c, x, y, 15, rgb("#7FB7C9" if (i + j) % 2 else "#93C7B0"), rgb("#F7D482"))

def neige(c):
    c.taches(25, [rgb("#FFFFFF"), rgb("#E6EEF9")], 30, 66)
    for x, y in c.semis(16):
        for a in range(3):
            t = a * math.pi / 3; c.trait([(x - math.cos(t) * 11, y - math.sin(t) * 11), (x + math.cos(t) * 11, y + math.sin(t) * 11)], rgb("#BFD4EE"), 4)

def eau(c):
    c.taches(20, [nuance("#79C6DC", 1.06), nuance("#79C6DC", .95)], 40, 80)
    for x, y in c.semis(16):
        c.trait([(x - 36 + i * 6, y + math.sin(i / 12 * math.tau) * 8) for i in range(13)], rgb("#D5F2F7"), 7)
    for x, y in c.semis(9): c.rond(x, y, 5, 5, rgb("#EAFBFD"))

def feuilles(c):
    c.taches(25, [nuance("#B79A6C", 1.07), nuance("#B79A6C", .93)], 30, 60)
    for x, y in c.semis(42):
        a = c.r.uniform(0, math.tau); col = c.r.choice(["#E08B4A", "#D8663F", "#EDB04E", "#B9763F"]); u, v = math.cos(a), math.sin(a)
        f = lambda s, t: (x + u * s - v * t, y + v * s + u * t)
        c.poly([f(-26, 0), f(-12, -12), f(8, -14), f(26, 0), f(8, 14), f(-12, 12)], rgb(col))
        c.trait([f(-34, 0), f(18, 0)], nuance(col, .72), 4)

def mosaique(c):
    n = T / 8
    teintes = ["#F2A7A0", "#F7D482", "#9ED3B4", "#9CC3E6", "#C9B6F0", "#FCEFC8"]
    for i in range(8):
        for j in range(8):
            col = c.r.choice(teintes)
            pts = [((i + a) * n + c.r.uniform(-6, 6), (j + b) * n + c.r.uniform(-6, 6)) for a, b in ((.1, .1), (.9, .1), (.9, .9), (.1, .9))]
            c.poly(pts, rgb(col))

# nom : (titre, fond, dessin)
SOLS = {
    "herbe": ("Herbe", "#8FCB6B", herbe), "herbe_fleurie": ("Herbe fleurie", "#8FCB6B", herbe_fleurie),
    "terre": ("Chemin de terre", "#C39A6B", terre), "sable": ("Sable", "#F1DCA6", sable),
    "paves": ("Pavés ronds", "#8E8A86", paves), "dalles": ("Dalles dans l'herbe", "#7FA86A", dalles),
    "gravier": ("Gravier", "#B3AA9E", gravier), "briques": ("Briques", "#E9D3BE", briques),
    "planches": ("Planches", "#8F6440", planches), "damier": ("Damier", "#C9A98C", damier),
    "carreaux": ("Carreaux à fleurs", "#B9C9C4", carreaux), "mosaique": ("Mosaïque", "#E9E2D6", mosaique),
    "neige": ("Neige", "#F2F6FD", neige), "eau": ("Eau", "#79C6DC", eau), "feuilles": ("Feuilles d'automne", "#B79A6C", feuilles),
}

# les 47 voisinages utiles : un coin ne compte que si ses deux côtés sont là
COINS = ((16, 1, 2), (32, 4, 2), (64, 4, 8), (128, 1, 8))
CAS = [b for b in range(256) if all(not b & c or (b & v and b & h) for c, v, h in COINS)]

def masque(bits):
    """bits : voisins de même matière, 1 nord, 2 est, 4 sud, 8 ouest, 16 NE, 32 SE, 64 SO, 128 NO. Dessiné plus grand que la tuile
    pour que le liseré ne se voie pas sur les côtés qui se raccordent."""
    S, B, m = TUILE * 4, 64, 52
    im = Image.new("L", (S + 2 * B, S + 2 * B), 0); d = ImageDraw.Draw(im)
    a, b = B + m, B + S - m
    d.rounded_rectangle((a, a, b, b), radius=120, fill=255)
    for bit, boite in ((1, (a, 0, b, B + S / 2)), (2, (B + S / 2, a, S + 2 * B, b)), (4, (a, B + S / 2, b, S + 2 * B)), (8, (0, a, B + S / 2, b))):
        if bits & bit: d.rectangle(boite, fill=255)
    for bit, boite in ((16, (b - 1, 0, S + 2 * B, a)), (32, (b - 1, b - 1, S + 2 * B, S + 2 * B)), (64, (0, b - 1, a, S + 2 * B)), (128, (0, 0, a, a))):
        if bits & bit: d.rectangle((boite[0], boite[1], boite[2] + 1, boite[3] + 1), fill=255)
    # bord légèrement ondulé, nul aux raccords
    px = im.load(); out = im.copy(); q = out.load(); W = im.width
    for y in range(W):
        for x in range(W):
            dx = math.sin((y - B) / S * math.tau * 3) * 7; dy = math.sin((x - B) / S * math.tau * 3) * 7
            q[x, y] = px[min(W - 1, max(0, round(x + dx))), min(W - 1, max(0, round(y + dy)))]
    dedans = out.filter(ImageFilter.MinFilter(21))
    coupe = (B, B, B + S, B + S)
    return out.crop(coupe), dedans.crop(coupe)

def main():
    (ICI / "carres").mkdir(exist_ok=True); (ICI / "tuiles").mkdir(exist_ok=True)
    masques = [masque(b) for b in CAS]
    for i, (nom, (_, fond, dessin)) in enumerate(SOLS.items()):
        c = Carre(fond, 11 + i); dessin(c)
        # réduit avec une marge répétée : les bords restent identiques d'un côté à l'autre
        def reduit(n):
            grand = Image.new("RGB", (T * 3, T * 3))
            for x in range(3):
                for y in range(3): grand.paste(c.im, (x * T, y * T))
            k = n / T
            return grand.resize((n * 3, n * 3), Image.LANCZOS).crop((n, n, n * 2, n * 2))
        reduit(256).save(ICI / "carres" / f"{nom}.png", optimize=True)
        motif = reduit(TUILE).convert("RGBA")
        bord = ImageChops.multiply(motif.convert("RGB"), Image.new("RGB", motif.size, (196, 184, 178))).convert("RGBA")
        planche = Image.new("RGBA", (TUILE * 8, TUILE * 6), (0, 0, 0, 0))
        for b, (dehors, dedans) in enumerate(masques):
            t = Image.composite(motif, bord, dedans.resize((TUILE, TUILE), Image.LANCZOS))
            t.putalpha(dehors.resize((TUILE, TUILE), Image.LANCZOS))
            planche.paste(t, ((b % 8) * TUILE, (b // 8) * TUILE))
        planche.save(ICI / "tuiles" / f"{nom}.png", optimize=True)
    liste = ", ".join(f'["{n}", "{t}"]' for n, (t, _, _) in SOLS.items())
    (ICI / "liste.js").write_text(f"window.SOLS = [{liste}];\nwindow.CAS = {CAS};\n")
    print(len(SOLS), "sols")

if __name__ == "__main__":
    main()
