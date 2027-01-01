#!/usr/bin/env python3
"""Les sons du supermarché (-aurore-), synthétisés ici même : aucun enregistrement extérieur.

    python3 supermarche.py        -> supermarche/*.wav et supermarche/index.html"""
import os, wave
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
DOSSIER = os.path.join(ICI, "supermarche")
R = 44100
rng = np.random.default_rng(7)


def temps(d): return np.arange(int(R * d)) / R
def note(f, d, harm=((1, 1),), chute=8.0, attaque=.003):
    t = temps(d)
    s = sum(a * np.sin(2 * np.pi * f * h * t) for h, a in harm)
    return s * np.exp(-chute * t) * np.minimum(1, t / attaque)


def bande(n, bas, haut):
    """du bruit entre deux fréquences (filtrage par transformée de Fourier, donc sans à-coup au bouclage)"""
    X = np.fft.rfft(rng.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / R)
    X *= (1 / (1 + (bas / np.maximum(f, 1)) ** 6)) * (1 / (1 + (f / haut) ** 6))
    s = np.fft.irfft(X, n)
    return s / np.max(np.abs(s))


def bruit(d, bas, haut, chute=20.0, attaque=.002):
    t = temps(d)
    return bande(len(t), bas, haut) * np.exp(-chute * t) * np.minimum(1, t / attaque)


def place(d, *morceaux):
    """morceaux : (instant en secondes, signal, volume)"""
    s = np.zeros(int(R * d))
    for t, x, v in morceaux:
        i = int(R * t)
        n = min(len(x), len(s) - i)
        s[i:i + n] += x[:n] * v
    return s


def tintement(f, d=.5, chute=9): return note(f, d, ((1, 1), (2.76, .45), (5.4, .2)), chute, .001)
def choc(f, d=.18, chute=30): return note(f, d, ((1, 1), (1.6, .4)), chute, .001)


# ── la caisse ──
def bip_scan(): return note(1480, .11, ((1, 1), (3, .15)), 6, .004)
def caisse_tiroir(): return place(.9, (0, bruit(.25, 300, 2500, 12), .7), (.05, choc(160), .6), (.14, tintement(1900), .5), (.2, tintement(2530), .45), (.3, bruit(.12, 3000, 9000, 30), .25))
def touche_tpe(): return place(.09, (0, note(1050, .07, ((1, 1),), 18), .8), (0, bruit(.015, 2000, 8000, 250), .3))
def tpe_valide(): return place(.55, (0, note(1320, .14, ((1, 1), (2, .2)), 7), .7), (.15, note(1760, .35, ((1, 1), (2, .2)), 6), .7))
def tpe_erreur(): return place(.5, (0, note(240, .16, ((1, 1), (2, .6), (3, .4)), 4), .6), (.2, note(200, .26, ((1, 1), (2, .6), (3, .4)), 4), .6))
def pieces(): return place(.6, *[(t, tintement(f, .25, 18), v) for t, f, v in ((0, 2900, .5), (.07, 3600, .4), (.13, 2500, .45), (.24, 3300, .3), (.33, 4100, .22))])
def billets(): return place(.55, *[(t, bruit(.16, 1800, 9000, 22, .03), v) for t, v in ((0, .6), (.13, .45), (.27, .55))])


# ── les cartons ──
def carton_souleve(): return place(.4, (0, bruit(.3, 150, 1800, 12, .04), .8), (.02, choc(110), .5))
def carton_pose(): return place(.35, (0, choc(85, .25, 22), .9), (0, bruit(.14, 120, 1400, 35), .7))
def carton_ouvre():
    t = temps(.75)
    dechire = bande(len(t), 900, 6000) * (.5 + .5 * (np.sin(2 * np.pi * 38 * t * (1 + t)) > 0)) * np.clip(np.minimum(t / .05, (.5 - t) / .08), 0, 1)
    return dechire * .8 + place(.75, (.5, bruit(.16, 200, 2000, 24), .6), (.62, bruit(.12, 200, 2000, 30), .45))
def carton_jete(): return place(.8, (0, choc(70, .4, 10), .8), (0, bruit(.25, 100, 1200, 14), .8), (.1, note(310, .6, ((1, 1), (2.4, .6), (3.9, .3)), 7), .25), (.22, choc(95), .4))


# ── les rayons ──
def pose_plastique(): return place(.16, (0, choc(420, .1, 45), .6), (0, bruit(.06, 1500, 6000, 70), .5))
def pose_verre(): return place(.4, (0, tintement(2100, .35, 16), .45), (0, tintement(3170, .25, 22), .25), (0, choc(300, .08, 60), .3))
def pose_carton(): return place(.18, (0, choc(190, .12, 38), .6), (0, bruit(.09, 200, 2200, 50), .6))
def porte_frigo(): return place(.7, (0, bruit(.18, 100, 900, 16), .7), (.02, choc(130), .5), (.16, tintement(1650, .4, 12), .18), (.3, bruit(.4, 60, 500, 5, .1), .4))


# ── le magasin ──
def sonnette(): return place(1.6, (0, tintement(988, 1.3, 3), .55), (.22, tintement(784, 1.35, 2.6), .55))
def clic_souris(): return place(.08, (0, bruit(.012, 2500, 9000, 300), .8), (.045, bruit(.012, 1800, 7000, 300), .5))
def clavier():
    return place(1.2, *[(i * .095 + rng.uniform(0, .03), bruit(.035, 900 + rng.uniform(0, 900), 7000, 110), rng.uniform(.4, .8)) for i in range(12)])
def pas(bas, haut, chute, grave): return place(.16, (0, bruit(.1, bas, haut, chute, .004), .7), (.004, choc(grave, .08, 50), .35))
def pas_carrelage(): return pas(900, 5000, 60, 210)
def pas_trottoir(): return pas(300, 2600, 40, 120)


# ── les ambiances (elles bouclent) ──
def bourdon_frigo():
    d = 6.0
    t = temps(d)
    s = .5 * np.sin(2 * np.pi * 50 * t) + .35 * np.sin(2 * np.pi * 100 * t) + .12 * np.sin(2 * np.pi * 150 * t) + .18 * bande(len(t), 60, 700)
    return s * (1 + .06 * np.sin(2 * np.pi * t / 3))


def rue_lointaine():
    d = 8.0
    t = temps(d)
    s = bande(len(t), 60, 600) * (.7 + .3 * np.sin(2 * np.pi * t / d)) + .35 * bande(len(t), 300, 1500) * np.maximum(0, np.sin(2 * np.pi * (t / d * 2 + .2))) ** 3
    return s + place(d, (2.3, note(3300, .09, ((1, 1),), 20), .12), (2.45, note(3700, .11, ((1, 1),), 18), .12), (5.6, note(3100, .09, ((1, 1),), 20), .09))


def musique():
    """une petite boucle douce : quatre accords, une basse et une mélodie"""
    battement = 60 / 92
    d = 16 * battement
    hz = lambda n: 440 * 2 ** ((n - 69) / 12)
    morceaux = []
    for i, (basse, accord, melodie) in enumerate(((48, (60, 64, 67, 71), (76, 79, 74)), (45, (60, 64, 69, 72), (72, 76, 71)), (41, (60, 65, 69, 72), (69, 72, 77)), (43, (62, 65, 67, 71), (74, 71, 67)))):
        t0 = i * 4 * battement
        for b in (0, 2):
            morceaux.append((t0 + b * battement, note(hz(basse), 1.1, ((1, 1), (2, .3)), 2.5, .02), .34))
        for b in (1, 3):
            morceaux += [(t0 + b * battement, note(hz(n), .6, ((1, 1), (2, .18)), 5, .012), .1) for n in accord]
        for b, n in zip((0, 1.5, 2.5), melodie):
            morceaux.append((t0 + b * battement, note(hz(n), .9, ((1, 1), (3, .12)), 4, .01), .22))
    long = place(d + 2, *morceaux)
    s = long[:int(R * d)].copy()
    reste = long[int(R * d):]          # les dernières résonances reviennent au début : la boucle ne saute pas
    s[:len(reste)] += reste
    return s


SONS = [("Caisse", ["bip_scan", "caisse_tiroir", "touche_tpe", "tpe_valide", "tpe_erreur", "pieces", "billets"]),
        ("Cartons", ["carton_souleve", "carton_pose", "carton_ouvre", "carton_jete"]),
        ("Rayons et frigos", ["pose_plastique", "pose_verre", "pose_carton", "porte_frigo"]),
        ("Magasin et rue", ["sonnette", "clic_souris", "clavier", "pas_carrelage", "pas_trottoir"]),
        ("Ambiances en boucle", ["bourdon_frigo", "rue_lointaine", "musique"])]
BOUCLES = SONS[-1][1]


def ecrit(nom, s, crete):
    s = s / np.max(np.abs(s)) * crete
    if nom not in BOUCLES:
        n = int(R * .006)
        s[-n:] *= np.linspace(1, 0, n)
    with wave.open(os.path.join(DOSSIER, nom + ".wav"), "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(R)
        f.writeframes((s * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    os.makedirs(DOSSIER, exist_ok=True)
    for groupe, noms in SONS:
        for nom in noms:
            ecrit(nom, globals()[nom](), .35 if nom in BOUCLES else .8)
    blocs = "".join(f"<h2>{g}</h2>" + "".join(f'<figure><figcaption>{n.replace("_", " ")} · <a href="{n}.wav" download>{n}.wav</a></figcaption><audio controls preload="none"{" loop" if n in BOUCLES else ""} src="{n}.wav"></audio></figure>' for n in noms) for g, noms in SONS)
    open(os.path.join(DOSSIER, "index.html"), "w").write(f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Les sons du supermarché -aurore-</title>
<style>body{{margin:0 auto;padding:20px;max-width:640px;background:#FBF1E8;color:#7A5866;font:16px/1.4 ui-rounded,system-ui,sans-serif}}figure{{margin:0 0 12px}}audio{{width:100%}}a{{color:inherit}}</style>
</head>
<body>
<h1>Les sons du supermarché -aurore-</h1>
{blocs}
</body>
</html>
""")
    print(sum(len(n) for _, n in SONS), "sons")
