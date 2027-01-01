#!/usr/bin/env python3
"""Le logo « aurore » et les écrans du jeu (menu, inventaire, boutique, gachapon, réglages, pause), en SVG animés.

    python3 ecrans.py chemin/vers/Fredoka-SemiBold.ttf"""
import math, os
from generer import *   # la palette, les formes et les ornements

L, H = 1280, 720
DOSSIER = os.path.join(ICI, "ecrans")


def largeur(mot, taille):
    return sum(GLYPHES[CARTE.get(ord(c), ".notdef")].width for c in mot) * taille / UPM


# ── le logo : « aurore » devant un soleil qui se lève, la grenouille à feuille perchée dessus ──
def grenouille(x, y, k=1.0):
    v, vf = "#A9D98C", "#7FB869"
    corps = forme(f"M{x-52},{y+30} C{x-60},{y-22} {x-30},{y-34} {x},{y-34} C{x+30},{y-34} {x+60},{y-22} {x+52},{y+30} Q{x},{y+48} {x-52},{y+30}Z", v, 4)
    yeux = "".join(f'<circle cx="{x+s*27}" cy="{y-32}" r="18" fill="{v}" stroke="{TRAIT}" stroke-width="4"/>' for s in (-1, 1))
    pupilles = "".join(f'<circle cx="{x+s*26}" cy="{y-32}" r="8.5" fill="{ENCRE}"/><circle cx="{x+s*26-3}" cy="{y-35}" r="3" fill="#FFF"/>' for s in (-1, 1))
    ventre = f'<ellipse cx="{x}" cy="{y+22}" rx="30" ry="17" fill="{CREME}"/>'
    joues = "".join(f'<ellipse cx="{x+s*33}" cy="{y}" rx="10" ry="6.5" fill="{ROSE}" opacity=".85"/>' for s in (-1, 1))
    bouche = trait(f"M{x-14},{y-2} Q{x-7},{y+9} {x},{y} Q{x+7},{y+9} {x+14},{y-2}", ENCRE, 3.5)
    mains = "".join(forme(f"M{x+s*30},{y+30} q{s*14},2 {s*12},14 q{-s*6},6 {-s*12},0 q{-s*6},6 {-s*12},-1 q{-s*2},-12 {s*12},-13Z", v, 3.5) for s in (-1, 1))
    tige = trait(f"M{x},{y-34} Q{x-4},{y-50} {x+4},{y-58}", vf, 5)
    c = corps + ventre + yeux + anime(pupilles, "cligne", x, y - 32) + joues + bouche + mains + anime(tige + feuille(x + 4, y - 58, 34, -24, "#8FC878"), "balance", x, y - 34)
    return f'<g transform="translate({x} {y}) scale({k}) translate({-x} {-y})">{anime(c, "respire", x, y + 40)}</g>'


def logo(cx, cy, k=1.0):
    s = ""
    rayons = "".join(forme(f"M{cx},{cy+30} L{cx+math.sin(a-.07)*250:.1f},{cy+30-math.cos(a-.07)*190:.1f} L{cx+math.sin(a+.07)*250:.1f},{cy+30-math.cos(a+.07)*190:.1f}Z", "#FCE7A4", 0, "none", 'opacity=".7"')
                     for a in [(i - 3) * .38 for i in range(7)])
    s += anime(rayons, "respire", cx, cy + 30)
    s += forme(f"M{cx-135},{cy+30} A135,120 0 0 1 {cx+135},{cy+30}Z", "url(#aube)", 5)
    # les lettres arrivent l'une après l'autre
    mot, taille = "aurore", 118
    x = cx - largeur(mot, taille) / 2
    couleurs = ["#F6A6A2", "#F9BE86", "#F7D482", "#A9D98C", "#9CC9E8", "#C6B2EC"]
    for i, c in enumerate(mot):
        l = largeur(c, taille)
        lettre = texte(c, x + l / 2, cy + 74, taille, couleurs[i], None, TRAIT, 18) + texte(c, x + l / 2, cy + 74, taille, couleurs[i], None, LAIT, 6) + texte(c, x + l / 2, cy + 74, taille, couleurs[i])
        s += anime(anime(lettre, "saute", x + l / 2, cy + 74, i * .14), "arrive", x + l / 2, cy + 40, i * .08)
        x += l
    s += grenouille(cx, cy - 98, .92)
    for dx, dy, r, d in ((-190, -60, 14, 0), (182, -78, 11, .7), (214, 10, 8, 1.3), (-214, 30, 9, .4), (112, -130, 7, 1.7)):
        s += etincelle(cx + dx, cy + dy, r, OR, d)
    return f'<g transform="translate({cx} {cy}) scale({k}) translate({-cx} {-cy})">{s}</g>'


# ── les briques des écrans ──
def ciel():
    s = '<rect width="1280" height="720" fill="url(#ciel)"/>'
    for x, y, k, d in ((150, 120, 1.0, 0), (1080, 90, 1.25, 1.2), (900, 210, .7, 2.1), (330, 250, .6, .6)):
        s += anime(f'<g opacity=".85">' + "".join(f'<ellipse cx="{x+a*k}" cy="{y+b*k}" rx="{r*k}" ry="{r*k*.62}" fill="#FFF"/>' for a, b, r in ((0, 0, 48), (44, 8, 36), (-42, 10, 34), (8, -18, 34))) + "</g>", "derive", x, y, d)
    s += forme("M-20,560 Q220,470 520,560 T1300,540 V740 H-20Z", "#BFE3A6", 4) + forme("M-20,640 Q300,560 700,640 T1300,620 V740 H-20Z", "#9CCF8E", 4)
    for x, y, r in ((90, 660, 15), (180, 690, 11), (1150, 655, 16), (1060, 695, 10), (720, 690, 12)):
        s += anime(fleur(x, y, r, "#FFF8E8"), "tourne", x, y)
    return s


def voile(fond):
    return ciel() + fond + '<rect width="1280" height="720" fill="#2F5C48" opacity=".28"/>'


def panneau(x, y, l, h, titre=None):
    s = f'<rect x="{x}" y="{y+10}" width="{l}" height="{h}" rx="40" fill="{TRAIT}" opacity=".25"/>'
    s += rect(x, y, l, h, 40, "url(#vert-doux)", 5) + rect(x + 14, y + 14, l - 28, h - 28, 28, "url(#papier)", 3)
    if titre:
        w = max(240, largeur(titre, 36) + 90)
        s += etiquette_titre(x + l / 2 - w / 2, y - 30, w, titre)
    return s


def etiquette_titre(x, y, l, mot):
    return rect(x, y, l, 62, 31, OR, 4) + rect(x + 7, y + 7, l - 14, 48, 24, "url(#vert)", 2.5) + texte(mot, x + l / 2, y + 44, 36, LAIT, l - 44, TRAIT, 7)


def gros_bouton(ident, x, y, l, mot, fond="url(#vert)", h=66, taille=30, orne=""):
    return bouton(ident, x, y, l, mot, fond, l - 60, orne, h, taille)


def rond_fermer(x, y):
    c = f'<circle cx="{x}" cy="{y}" r="27" fill="{OR}" stroke="{TRAIT}" stroke-width="4"/><circle cx="{x}" cy="{y}" r="19" fill="url(#peche)" stroke="{TRAIT}" stroke-width="2"/>'
    c += trait(f"M{x-8},{y-8} L{x+8},{y+8} M{x+8},{y-8} L{x-8},{y+8}", LAIT, 6)
    return f'<g class="bouton" style="transform-origin:{x}px {y}px">{c}</g>'


def monnaie(x, y, quoi, valeur):
    s = rect(x, y, 170, 46, 23, LAIT, 3.5)
    s += anime(piece(x + 24, y + 23), "pivote", x + 24, y + 23) if quoi == "piece" else anime(etoile(x + 24, y + 23, 19, w=3), "tourne-doux", x + 24, y + 23)
    return s + texte(valeur, x + 104, y + 33, 26, ENCRE, 110)


def case(x, y, c=96, motif="", choisi=False, n=None):
    s = rect(x, y, c, c, 22, CREME if choisi else LAIT, 5 if choisi else 3, ORF if choisi else TRAIT)
    s += motif
    if n:
        s += f'<circle cx="{x+c-12}" cy="{y+c-12}" r="15" fill="url(#vert)" stroke="{TRAIT}" stroke-width="2.5"/>' + texte(str(n), x + c - 12, y + c - 5, 18, LAIT)
    return f'<g class="bouton" style="transform-origin:{x+c/2}px {y+c/2}px">{s}</g>'


# ── les petits objets des cases ──
def pomme(x, y):
    return forme(f"M{x},{y-14} C{x+30},{y-26} {x+34},{y+26} {x},{y+24} C{x-34},{y+26} {x-30},{y-26} {x},{y-14}Z", "#F08C84", 3.5) + trait(f"M{x},{y-14} V{y-28}", "#8A5A3A", 4) + feuille(x + 2, y - 24, 22, -20)


def poisson(x, y):
    return forme(f"M{x-24},{y} Q{x-2},{y-28} {x+20},{y} Q{x-2},{y+28} {x-24},{y}Z", "#9CC9E8", 3.5) + forme(f"M{x+16},{y} L{x+32},{y-15} L{x+32},{y+15}Z", "#7FB3DA", 3.5) + f'<circle cx="{x-12}" cy="{y-4}" r="4" fill="{ENCRE}"/>'


def champignon(x, y):
    return rect(x - 11, y - 2, 22, 28, 10, CREME, 3.5) + forme(f"M{x-28},{y+2} C{x-26},{y-36} {x+26},{y-36} {x+28},{y+2} Q{x},{y+10} {x-28},{y+2}Z", "#F29A74", 3.5) + "".join(f'<circle cx="{x+a}" cy="{y+b}" r="{r}" fill="{LAIT}"/>' for a, b, r in ((-12, -12, 5), (8, -18, 4), (15, -5, 4)))


def coquillage(x, y):
    return forme(f"M{x},{y+22} L{x-28},{y-4} Q{x-22},{y-26} {x},{y-26} Q{x+22},{y-26} {x+28},{y-4}Z", "#FBD5BC", 3.5) + trait(f"M{x},{y+20} L{x-16},{y-18} M{x},{y+20} V{y-24} M{x},{y+20} L{x+16},{y-18}", "#E8A98F", 3)


def bonnet(x, y, col="#C6B2EC"):
    return forme(f"M{x-28},{y+14} C{x-30},{y-30} {x+30},{y-30} {x+28},{y+14}Z", col, 3.5) + rect(x - 31, y + 8, 62, 18, 9, CREME, 3.5) + f'<circle cx="{x}" cy="{y-24}" r="10" fill="{LAIT}" stroke="{TRAIT}" stroke-width="3"/>'


def lampe(x, y):
    return trait(f"M{x},{y+24} V{y-6}", "#8A5A3A", 5) + rect(x - 15, y + 22, 30, 8, 4, "#C99548", 3) + forme(f"M{x-22},{y+2} L{x-13},{y-26} H{x+13} L{x+22},{y+2}Z", "#FCE7A4", 3.5)


def chaise(x, y):
    return rect(x - 18, y - 28, 36, 34, 12, "#E8BC7C", 3.5) + rect(x - 24, y + 2, 48, 12, 6, "#F6D29A", 3.5) + trait(f"M{x-17},{y+15} V{y+28} M{x+17},{y+15} V{y+28}", "#8A5A3A", 5)


def peluche(x, y):
    s = "".join(f'<circle cx="{x+a*19}" cy="{y-19}" r="11" fill="#D9A878" stroke="{TRAIT}" stroke-width="3.5"/>' for a in (-1, 1))
    s += f'<circle cx="{x}" cy="{y+2}" r="25" fill="#E8BC8C" stroke="{TRAIT}" stroke-width="3.5"/><ellipse cx="{x}" cy="{y+10}" rx="12" ry="9" fill="{CREME}"/>'
    return s + "".join(f'<circle cx="{x+a*10}" cy="{y-4}" r="3.5" fill="{ENCRE}"/>' for a in (-1, 1)) + f'<circle cx="{x}" cy="{y+7}" r="3.5" fill="{ENCRE}"/>'


OBJETS = [pomme, poisson, champignon, coquillage, bonnet, lampe, chaise, peluche]


# ── les écrans ──
def menu():
    s = ciel() + logo(640, 250, 1.12)
    s += gros_bouton("jouer", 490, 415, 300, "JOUER", "url(#peche)", 86, 44)
    s += gros_bouton("continuer", 510, 520, 260, "CONTINUER")
    s += gros_bouton("options", 510, 602, 260, "OPTIONS")
    s += pousse(470, 515) + anime(fleur(806, 425, 20, "#F8B6AE"), "tourne", 806, 425)
    return s + grenouille(150, 610, .8)


def inventaire():
    s = voile("") + panneau(190, 90, 900, 560, "SAC")
    for i, (mot, actif) in enumerate((("OBJETS", True), ("TENUES", False), ("MEUBLES", False))):
        s += gros_bouton(f"onglet{i}", 232 + i * 178, 140, 166, mot, "url(#peche)" if actif else "url(#vert)", 50, 22)
    n = 0
    for j in range(3):
        for i in range(5):
            x, y = 232 + i * 108, 218 + j * 108
            motif = OBJETS[n % 8](x + 48, y + 48) if n < 11 else ""
            s += case(x, y, 96, motif, n == 1, [3, 7, 2, 12, 0, 0, 0, 0, 4, 1, 0][n] if n < 11 else None)
            n += 1
    # la fiche de l'objet choisi
    s += rect(790, 200, 258, 408, 30, CREME, 4)
    s += f'<circle cx="919" cy="296" r="70" fill="{LAIT}" stroke="{TRAIT}" stroke-width="3"/>' + anime(f'<g transform="translate(919 296) scale(1.7) translate(-919 -296)">{poisson(919, 296)}</g>', "flotte", 919, 296)
    s += texte("Poisson-bulle", 919, 406, 32, ENCRE, 220) + texte("Pêché au lever du jour.", 919, 446, 20, TRAIT, 220) + texte("Vaut 120 pièces.", 919, 474, 20, TRAIT, 220)
    s += gros_bouton("utiliser", 814, 518, 210, "DONNER", "url(#peche)", 60, 26)
    return s + rond_fermer(1076, 106) + monnaie(232, 566, "piece", "2 450") + monnaie(420, 566, "etoile", "18")


def boutique():
    s = voile("") + panneau(140, 90, 1000, 570, "BOUTIQUE")
    s += monnaie(920, 124, "piece", "2 450")
    articles = [("Bonnet lilas", "350", bonnet), ("Lampe miel", "520", lampe), ("Chaise d'osier", "680", chaise), ("Ourson", "900", peluche),
                ("Pomme", "40", pomme), ("Champignon", "90", champignon), ("Coquillage", "150", coquillage), ("Poisson", "120", poisson)]
    for n, (nom, prix, motif) in enumerate(articles):
        x, y = 176 + (n % 4) * 236, 190 + (n // 4) * 224
        s += rect(x, y, 220, 208, 28, LAIT, 3.5)
        s += f'<circle cx="{x+110}" cy="{y+70}" r="52" fill="{CREME}"/>' + anime(motif(x + 110, y + 70), "respire", x + 110, y + 70, n * .3)
        s += texte(nom, x + 110, y + 146, 23, ENCRE, 196)
        s += gros_bouton(f"prix{n}", x + 40, y + 156, 140, prix, "url(#vert)", 44, 24, piece(x + 40, y + 178))
    s += pendeloque(160, 104, 60, 14) + pendeloque(1118, 190, 40, 11, .8, "fleur")
    return s + rond_fermer(1126, 106)


def gachapon():
    s = voile("")
    # le faisceau et la machine
    s += anime("".join(forme(f"M640,330 L{640+math.sin(a-.09)*620:.0f},{330-math.cos(a-.09)*620:.0f} L{640+math.sin(a+.09)*620:.0f},{330-math.cos(a+.09)*620:.0f}Z", "#FCEFC8", 0, "none", 'opacity=".28"') for a in [i * math.tau / 12 for i in range(12)]), "tourne-lent", 640, 330)
    s += forme("M500,380 H780 L805,610 Q640,632 475,610Z", "url(#peche)", 6) + rect(462, 598, 356, 40, 18, "url(#or)", 5)
    s += f'<circle cx="640" cy="258" r="168" fill="#E4F4FB" stroke="{TRAIT}" stroke-width="6"/>'
    couleurs = ["#F6A6A2", "#9CC9E8", "#A9D98C", "#F7D482", "#C6B2EC", "#F9BE86"]
    boules = [(548, 352), (606, 372), (668, 374), (728, 350), (575, 306), (640, 322), (704, 306), (540, 270), (610, 260), (676, 262), (738, 268)]
    for i, (x, y) in enumerate(boules):
        c = f'<circle cx="{x}" cy="{y}" r="33" fill="{LAIT}" stroke="{TRAIT}" stroke-width="3.5"/>' + forme(f"M{x-33},{y} A33,33 0 0 0 {x+33},{y}Z", couleurs[i % 6], 3.5) + f'<circle cx="{x-12}" cy="{y-14}" r="6" fill="#FFF"/>'
        s += anime(c, "secoue", x, y, i * .13)
    s += trait("M520,190 Q550,130 620,112", "#FFF", 12, 'opacity=".8"') + rect(520, 400, 240, 24, 12, "url(#or)", 4)
    poignee = f'<circle cx="640" cy="478" r="42" fill="{OR}" stroke="{TRAIT}" stroke-width="5"/>' + rect(630, 444, 20, 68, 10, LAIT, 4)
    s += anime(poignee, "manivelle", 640, 478)
    s += rect(590, 540, 100, 62, 26, ENCRE, 5)
    sortie = f'<circle cx="640" cy="578" r="30" fill="{LAIT}" stroke="{TRAIT}" stroke-width="4"/>' + forme("M610,578 A30,30 0 0 0 670,578Z", "#F6A6A2", 4)
    s += anime(sortie, "roule", 640, 578) + grenouille(640, 104, .7)
    s += etiquette_titre(120, 70, 330, "GACHAPON") + monnaie(1000, 70, "etoile", "18")
    s += gros_bouton("x1", 170, 590, 250, "TOURNER x1", "url(#vert)", 76, 28) + gros_bouton("x10", 860, 590, 250, "TOURNER x10", "url(#peche)", 76, 28)
    s += anime(etoile(258, 694, 14, w=2.5), "tourne-doux", 258, 694) + texte("1", 296, 703, 26, LAIT, None, TRAIT, 6)
    s += anime(etoile(948, 694, 14, w=2.5), "tourne-doux", 948, 694) + texte("9", 986, 703, 26, LAIT, None, TRAIT, 6)
    for x, y, r, d in ((420, 200, 16, 0), (862, 160, 12, .6), (884, 420, 18, 1.1), (392, 430, 11, 1.5)):
        s += etincelle(x, y, r, OR, d)
    return s + rond_fermer(1226, 96)


def reglages():
    s = voile("") + panneau(340, 100, 600, 564, "RÉGLAGES")
    for i, (nom, v) in enumerate((("Musique", .7), ("Sons", .85), ("Ambiance", .45))):
        y = 200 + i * 86
        s += texte(nom, 452, y + 9, 28, ENCRE, 150) + rect(550, y - 11, 340, 22, 11, CREME, 3.5)
        s += rect(550, y - 11, 340 * v, 22, 11, "url(#vert)", 3.5) + f'<g class="bouton" style="transform-origin:{550+340*v}px {y}px"><circle cx="{550+340*v}" cy="{y}" r="22" fill="{OR}" stroke="{TRAIT}" stroke-width="4"/><circle cx="{550+340*v}" cy="{y}" r="9" fill="{LAIT}"/></g>'
    for i, (nom, oui) in enumerate((("Vibrations", True), ("Mode calme", False))):
        y = 458 + i * 62
        s += texte(nom, 500, y + 9, 28, ENCRE, 220) + rect(780, y - 22, 96, 44, 22, "url(#vert)" if oui else "#E4DCC4", 3.5)
        s += f'<circle cx="{854 if oui else 802}" cy="{y}" r="17" fill="{LAIT}" stroke="{TRAIT}" stroke-width="3.5"/>'
    s += gros_bouton("ok", 510, 586, 260, "VALIDER", "url(#peche)")
    return s + rond_fermer(926, 116) + grenouille(1060, 590, .9)


def pause():
    s = voile(logo(260, 190, .6)) + panneau(450, 120, 380, 500, "PAUSE")
    for i, (ident, mot, fond) in enumerate((("reprendre", "REPRENDRE", "url(#peche)"), ("sac2", "SAC", "url(#vert)"), ("carte", "CARTE", "url(#vert)"), ("reglages2", "RÉGLAGES", "url(#vert)"), ("quitter", "QUITTER", "url(#vert)"))):
        s += gros_bouton(ident, 500, 180 + i * 84, 280, mot, fond)
    return s + anime(fleur(470, 600, 22, "#F8B6AE"), "tourne", 470, 600) + anime(fleur(812, 140, 18), "tourne", 812, 140) + grenouille(1060, 580, 1.0)


ECRANS = {"menu": (menu, "Menu principal"), "inventaire": (inventaire, "Sac"), "boutique": (boutique, "Boutique"),
          "gachapon": (gachapon, "Gachapon"), "reglages": (reglages, "Réglages"), "pause": (pause, "Pause")}

PLUS_DEFS = "".join(f'<linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1">' + "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in s) + "</linearGradient>" for i, s in (
    ("ciel", ((0, "#BFE2F2"), (.55, "#FBE6D4"), (1, "#FDF3D8"))), ("aube", ((0, "#FBD38A"), (1, "#F8A98C")))))

PLUS_STYLE = """
.saute{animation:saute 2.8s ease-in-out infinite}
.cligne{animation:cligne 3.8s ease-in-out infinite}
.derive{animation:derive 9s ease-in-out infinite}
.secoue{animation:secoue 2.6s ease-in-out infinite}
.manivelle{animation:manivelle 3.4s cubic-bezier(.5,0,.3,1) infinite}
.roule{animation:roule 3.4s ease-in-out infinite}
.tourne-lent{animation:tourne 40s linear infinite}
@keyframes saute{0%,60%,100%{transform:translateY(0)}70%{transform:translateY(-12px)}80%{transform:translateY(0) scale(1.05,.94)}90%{transform:none}}
@keyframes cligne{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
@keyframes derive{0%,100%{transform:translateX(-18px)}50%{transform:translateX(18px)}}
@keyframes secoue{0%,55%,100%{transform:none}65%{transform:translate(-3px,-5px) rotate(-9deg)}75%{transform:translate(3px,-2px) rotate(8deg)}85%{transform:rotate(-3deg)}}
@keyframes manivelle{0%,40%{transform:rotate(0)}70%,100%{transform:rotate(360deg)}}
@keyframes roule{0%,62%{transform:translateY(-22px) scale(.2);opacity:0}76%{transform:translateY(6px) scale(1.1);opacity:1}84%,96%{transform:none;opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
"""


def ecrire(chemin, contenu, boite, titre):
    x, y, l, h = boite
    open(chemin, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {l} {h}" width="{l}" height="{h}" role="img" aria-label="{titre}">'
                            f'<title>{titre}</title><style>{STYLE}{PLUS_STYLE}</style><defs>{DEFS}{PLUS_DEFS}</defs>{contenu}</svg>\n')


if __name__ == "__main__":
    os.makedirs(DOSSIER, exist_ok=True)
    ecrire(os.path.join(ICI, "logo-aurore.svg"), logo(300, 210), (50, 20, 500, 300), "aurore")
    for nom, (dessin, titre) in ECRANS.items():
        ecrire(os.path.join(DOSSIER, nom + ".svg"), dessin(), (0, 0, L, H), titre)
    print("logo et", len(ECRANS), "écrans")
