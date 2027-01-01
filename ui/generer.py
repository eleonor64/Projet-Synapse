#!/usr/bin/env python3
"""Dessine l'interface « Feden » en SVG animés : bannières, boîtes de dialogue, boutons, alerte et icônes.

    pip install fonttools
    python3 generer.py chemin/vers/Fredoka-SemiBold.ttf      (police libre, licence OFL)

Le texte est converti en tracés : les fichiers n'ont besoin d'aucune police pour s'afficher.
Pour changer un texte, modifiez-le ici puis relancez."""
import math, os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ICI = os.path.dirname(os.path.abspath(__file__))
POLICE = TTFont(sys.argv[1])
GLYPHES, CARTE, UPM = POLICE.getGlyphSet(), POLICE.getBestCmap(), POLICE["head"].unitsPerEm

# la palette
TRAIT, ENCRE = "#3F7A5C", "#2F5C48"
CREME, CLAIR, LAIT = "#FCEFC8", "#FEF8E6", "#FFFDF4"
OR, ORF, JAUNE = "#F7D482", "#D9A548", "#FCE7A4"
ROSE, ROSEF = "#F6A6A2", "#C9716F"


def texte(t, x, y, taille, couleur=ENCRE, large=None, contour=None, ep=0):
    """un texte centré en x, posé sur la ligne de base y, ramené à « large » au besoin"""
    noms = [CARTE.get(ord(c), ".notdef") for c in t]
    avance = sum(GLYPHES[n].width for n in noms)
    k = taille / UPM
    kx = min(k, large / avance) if large else k
    plume = SVGPathPen(GLYPHES)
    cx = x - avance * kx / 2
    for n in noms:
        GLYPHES[n].draw(TransformPen(plume, (kx, 0, 0, -k, cx, y)))
        cx += GLYPHES[n].width * kx
    d = plume.getCommands()
    bord = f'<path d="{d}" fill="none" stroke="{contour}" stroke-width="{ep}" stroke-linejoin="round"/>' if contour else ""
    return f'{bord}<path d="{d}" fill="{couleur}"/>'


def forme(d, fill, w=4, trait=TRAIT, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{trait}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'


def rect(x, y, l, h, r, fill, w=4, trait=TRAIT):
    return f'<rect x="{x}" y="{y}" width="{l}" height="{h}" rx="{r}" fill="{fill}" stroke="{trait}" stroke-width="{w}"/>'


def trait(d, couleur=TRAIT, w=4, extra=""):
    return f'<path d="{d}" fill="none" stroke="{couleur}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def anime(contenu, classe, x=0, y=0, retard=0.0):
    """enveloppe animée, dont le pivot est (x, y)"""
    return f'<g class="{classe}" style="transform-origin:{x}px {y}px;animation-delay:{retard:.2f}s">{contenu}</g>'


# ── les petits ornements ──
def etincelle(x, y, r, couleur=OR, retard=0.0):
    d = f"M{x},{y-r} Q{x+r*.18},{y-r*.18} {x+r},{y} Q{x+r*.18},{y+r*.18} {x},{y+r} Q{x-r*.18},{y+r*.18} {x-r},{y} Q{x-r*.18},{y-r*.18} {x},{y-r}Z"
    return anime(forme(d, couleur, 1.5, couleur), "scintille", x, y, retard)


def etoile(x, y, r, fill=JAUNE, w=3.5, bord=ORF):
    pts = [(x + math.sin(i * math.pi / 5) * (r if i % 2 == 0 else r * .52), y - math.cos(i * math.pi / 5) * (r if i % 2 == 0 else r * .52)) for i in range(10)]
    return forme("M" + " L".join(f"{a:.1f},{b:.1f}" for a, b in pts) + "Z", fill, w, bord) + f'<circle cx="{x-r*.22}" cy="{y-r*.22}" r="{r*.13}" fill="#FFF"/>'


def fleur(x, y, r, petale=LAIT, coeur=OR, bord=TRAIT, w=2.5):
    p = "".join(f'<circle cx="{x+math.sin(i*2*math.pi/5)*r*.62:.1f}" cy="{y-math.cos(i*2*math.pi/5)*r*.62:.1f}" r="{r*.46:.1f}" fill="{petale}" stroke="{bord}" stroke-width="{w}"/>' for i in range(5))
    return p + "".join(f'<circle cx="{x+math.sin(i*2*math.pi/5)*r*.55:.1f}" cy="{y-math.cos(i*2*math.pi/5)*r*.55:.1f}" r="{r*.4:.1f}" fill="{petale}"/>' for i in range(5)) + f'<circle cx="{x}" cy="{y}" r="{r*.34:.1f}" fill="{coeur}" stroke="{ORF}" stroke-width="1.5"/>'


def feuille(x, y, l, angle, fill="#9CCF8E"):
    return f'<g transform="rotate({angle} {x} {y})">{forme(f"M{x},{y} C{x+l*.25},{y-l*.46} {x+l*.72},{y-l*.4} {x+l},{y} C{x+l*.72},{y+l*.4} {x+l*.25},{y+l*.46} {x},{y}Z", fill, 3)}{trait(f"M{x+l*.12},{y} L{x+l*.72},{y}", TRAIT, 2)}</g>'


def note(x, y, s, fill, double=False, retard=0.0):
    tete = lambda a, b: f'<ellipse cx="{a}" cy="{b}" rx="{7.5*s}" ry="{6*s}" transform="rotate(-18 {a} {b})" fill="{fill}" stroke="{TRAIT}" stroke-width="2.5"/>'
    barre = lambda d: trait(d, TRAIT, 7 * s) + trait(d, fill, 3 * s)
    if double:
        c = barre(f"M{x+6*s},{y} L{x+6*s},{y-27*s} L{x+30*s},{y-33*s} L{x+30*s},{y-7*s}") + barre(f"M{x+6*s},{y-19*s} L{x+30*s},{y-25*s}") + tete(x, y + s) + tete(x + 24 * s, y - 5 * s)
    else:
        c = barre(f"M{x+6*s},{y} L{x+6*s},{y-28*s} Q{x+19*s},{y-23*s} {x+18*s},{y-12*s}") + tete(x, y + s)
    return anime(c, "flotte", x + 10 * s, y - 14 * s, retard)


def bezier(p0, p1, p2, t):
    return tuple((1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c for a, b, c in zip(p0, p1, p2))


def perles(p0, p1, p2, n, couleurs, r=5.5, retard=0.0):
    """une guirlande qui pend entre p0 et p2 et se balance"""
    c = trait(f"M{p0[0]},{p0[1]} Q{p1[0]},{p1[1]} {p2[0]},{p2[1]}", "#C7A86A", 2.5)
    for i in range(1, n + 1):
        a, b = bezier(p0, p1, p2, i / (n + 1))
        c += f'<circle cx="{a:.1f}" cy="{b:.1f}" r="{r if i % 2 else r * .75}" fill="{couleurs[i % len(couleurs)]}" stroke="{TRAIT}" stroke-width="2"/>'
    return anime(c, "ondule", (p0[0] + p2[0]) / 2, min(p0[1], p2[1]), retard)


def pompon(x, y, long, retard=0.0, corps=OR):
    c = trait(f"M{x},{y} L{x},{y+long}", "#C7A86A", 2.5) + f'<circle cx="{x}" cy="{y+long}" r="6" fill="{JAUNE}" stroke="{TRAIT}" stroke-width="2.5"/>'
    c += forme(f"M{x-6},{y+long+5} Q{x},{y+long+1} {x+6},{y+long+5} L{x+11},{y+long+27} Q{x},{y+long+32} {x-11},{y+long+27}Z", corps, 2.5)
    c += trait(f"M{x-3},{y+long+13} L{x-5},{y+long+26} M{x+3},{y+long+13} L{x+5},{y+long+26}", ORF, 1.8)
    return anime(c, "balance", x, y, retard)


def pendeloque(x, y, long, r, retard=0.0, quoi="etoile"):
    c = trait(f"M{x},{y} L{x},{y+long}", "#C7A86A", 2.5) + f'<circle cx="{x}" cy="{y+long*.5}" r="4" fill="{CREME}" stroke="{TRAIT}" stroke-width="2"/>'
    c += etoile(x, y + long + r, r, w=2.5, bord=TRAIT) if quoi == "etoile" else fleur(x, y + long + r, r)
    return anime(c, "balance", x, y, retard)


# ── les bannières ──
def level_up():
    s = pendeloque(538, 150, 48, 13, .0) + pendeloque(795, 150, 46, 14, .6) + pendeloque(590, 168, 22, 10, .3, "fleur")
    s += perles((545, 172), (590, 222), (640, 172), 6, [CREME, "#A9D8B4"]) + perles((695, 172), (745, 226), (792, 170), 6, ["#A9D8B4", CREME], retard=.5)
    # les pans repliés, puis le ruban
    for sens, x0 in ((1, 494), (-1, 842)):
        s += forme(f"M{x0+sens*56},108 L{x0},118 L{x0+sens*22},148 L{x0+sens*4},182 L{x0+sens*66},170Z", "#F0C976", 4)
        s += forme(f"M{x0+sens*50},164 L{x0+sens*68},182 L{x0+sens*68},160Z", "#C99548", 3)
    ruban = "M540,108 Q668,74 796,108 L790,170 Q668,140 546,170Z"
    s += forme(ruban, "url(#or)", 4.5) + trait("M550,116 Q668,85 786,116", LAIT, 3) + trait("M554,161 Q668,132 782,161", LAIT, 3)
    s += texte("LEVEL UP!", 668, 143, 49, LAIT, 214, TRAIT, 9)
    s += anime(feuille(556, 104, 34, 205) + feuille(562, 100, 30, 300) + fleur(573, 98, 19, "#F8B6AE"), "respire", 573, 98)
    s += note(514, 104, .85, "#8FCB9B", retard=.2) + note(783, 82, 1.0, "#F6A193", True, .9) + note(828, 119, .8, OR, retard=1.5)
    for x, y, r, d in ((744, 72, 13, 0), (792, 124, 11, .7), (510, 140, 9, 1.1), (634, 70, 7, .4), (820, 190, 10, 1.6), (522, 206, 7, .9)):
        s += etincelle(x, y, r, OR, d)
    return s


def quest():
    # le grand parchemin du bas
    s = ""
    for sens, x0 in ((1, 895), (-1, 1279)):
        s += forme(f"M{x0+sens*30},128 L{x0},132 L{x0+sens*16},158 L{x0},186 L{x0+sens*44},180Z", "#F5D48E", 4)
    s += forme("M922,118 Q1087,108 1252,118 L1249,180 Q1087,170 925,180Z", "url(#parchemin)", 4.5)
    s += trait("M934,127 Q1087,118 1240,127", OR, 3) + trait("M936,170 Q1087,161 1238,170", OR, 3)
    s += texte("NEW ADVENTURE UNLOCKED!", 1087, 159, 20, ENCRE, 276)
    # le titre vert et son rouleau
    s += forme("M1003,88 Q1090,78 1170,88 L1163,104 L1172,124 Q1090,114 1002,124Z", "url(#vert)", 4.5) + texte("QUEST", 1087, 114, 28, LAIT, 92, TRAIT, 6)
    rouleau = forme("M985,90 L1008,84 L1024,132 L1001,139Z", CREME, 4) + forme("M977,93 Q975,79 991,77 L1008,75 Q1022,78 1015,87 L987,95 Q979,99 977,93Z", "#F3DB9C", 4) + forme("M999,141 Q996,128 1011,127 L1025,124 Q1037,128 1030,136 L1008,143 Q1001,146 999,141Z", "#F3DB9C", 4) + trait("M995,103 L1008,99 M999,115 L1012,111", ORF, 2.5)
    s += anime(rouleau, "respire", 1005, 110, .4)
    s += anime(feuille(1150, 92, 30, -55) + feuille(1158, 106, 28, 18) + fleur(1160, 124, 16), "respire", 1160, 124, 1.0)
    for x, y, r, d in ((975, 96, 10, 0), (1192, 88, 9, .8), (906, 198, 8, 1.4), (973, 206, 11, .5), (1268, 108, 12, 1.1)):
        s += etincelle(x, y, r, OR, d)
    return s


# ── les boîtes de dialogue ──
def cadre(x0, x1, y0, y1, c=26):
    """un cartouche aux coins échancrés"""
    return (f"M{x0+c},{y0} H{x1-c} C{x1-c+4},{y0+14} {x1-14},{y0+c-4} {x1},{y0+c} V{y1-c} C{x1-14},{y1-c+4} {x1-c+4},{y1-14} {x1-c},{y1} "
            f"H{x0+c} C{x0+c-4},{y1-14} {x0+14},{y1-c+4} {x0},{y1-c} V{y0+c} C{x0+14},{y0+c-4} {x0+c-4},{y0+14} {x0+c},{y0}Z")


def etiquette(x, y, l, mot, fond, fonce):
    s = forme(f"M{x+16},{y} H{x+l-16} Q{x+l},{y+2} {x+l-2},{y+14} Q{x+l+12},{y+23} {x+l-2},{y+32} Q{x+l},{y+45} {x+l-16},{y+46} H{x+16} Q{x},{y+45} {x+2},{y+32} Q{x-12},{y+23} {x+2},{y+14} Q{x},{y+2} {x+16},{y}Z", fond, 4)
    s += f'<rect x="{x+9}" y="{y+6}" width="{l-18}" height="34" rx="13" fill="none" stroke="{fonce}" stroke-width="2.5"/>'
    return s + texte(mot, x + l / 2, y + 33, 28, LAIT, l - 50, TRAIT, 6)


def boite_player():
    s = perles((112, 398), (190, 458), (275, 398), 9, [CREME, "#9FD0A8"]) + perles((420, 398), (500, 456), (585, 398), 9, ["#9FD0A8", CREME], retard=.7)
    s += perles((250, 398), (345, 470), (440, 398), 11, [LAIT, JAUNE], 4.5, .35)
    # le liseré festonné
    d = "M92,401 " + " ".join(f"q{14.6},{20} {29.2},0" for _ in range(18)) + " Z"
    s += forme(d, CREME, 3.5)
    s += forme(cadre(72, 632, 270, 400, 34), "url(#vert-doux)", 4.5) + forme(cadre(86, 618, 282, 388, 28), "url(#papier)", 3)
    s += etiquette(117, 257, 176, "PLAYER", "url(#vert)", "#B9E0C0")
    s += texte("HELLO! WELCOME TO THE ADVENTURE", 336, 348, 23, ENCRE, 430) + note(566, 348, .62, ENCRE, retard=.3)
    s += note(567, 295, 1.0, "#F6A193", True, .6) + note(598, 371, .85, "#F3B45C", retard=1.3)
    s += anime(fleur(76, 372, 16, "#F8B6AE"), "tourne", 76, 372) + anime(fleur(590, 397, 10), "tourne", 590, 397, 1.5)
    for x, y, r, d2 in ((97, 318, 11, 0), (112, 300, 6, .9), (607, 326, 7, .5)):
        s += etincelle(x, y, r, OR, d2)
    return s


def boite_npc():
    s = pompon(744, 394, 20, 0) + pompon(1221, 394, 26, .9)
    s += perles((762, 396), (815, 446), (880, 396), 8, [CREME, "#F8B6AE"]) + perles((1060, 398), (1135, 446), (1212, 392), 3, [CREME, OR], 4.5, .6)
    s += trait("M1075,398 Q1140,452 1205,394", "#C7A86A", 7) + trait("M1075,398 Q1140,452 1205,394", CREME, 3)
    s += forme(cadre(708, 1254, 270, 400, 30), "url(#peche)", 4.5) + forme(cadre(723, 1239, 283, 387, 24), "url(#papier)", 3)
    for x in (737, 1225):
        s += forme(f"M{x},326 L{x+8},335 L{x},344 L{x-8},335Z", "#F6B48E", 2.5)
    s += etiquette(752, 257, 156, "NPC", "url(#peche)", "#FBD5BC")
    s += texte("CAN YOU HELP ME FIND THE LOST STARS?", 981, 348, 23, ENCRE, 458)
    s += anime(fleur(1207, 278, 22), "tourne", 1207, 278) + anime(fleur(1229, 372, 12, "#F8B6AE"), "tourne", 1229, 372, 1.0) + anime(fleur(722, 376, 13, "#F8B6AE"), "tourne", 722, 376, 2.0)
    for x, y, r, d in ((1182, 262, 8, .2), (1252, 300, 10, .9), (698, 296, 7, 1.4)):
        s += etincelle(x, y, r, OR, d)
    return s


# ── les boutons ──
def pilule(x, y, l, h, fond, mot, taille, large):
    s = f'<rect x="{x}" y="{y+6}" width="{l}" height="{h}" rx="{h/2}" fill="{TRAIT}" opacity=".28"/>'
    s += rect(x, y, l, h, h / 2, OR, 4) + rect(x + 7, y + 7, l - 14, h - 14, (h - 14) / 2, fond, 2.5)
    s += f'<path d="M{x+h*.45},{y+15} Q{x+h*.6},{y+11} {x+h},{y+11}" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round" opacity=".75"/>'
    return s + texte(mot, x + l / 2, y + h / 2 + taille * .36, taille, LAIT, large, TRAIT, 6)


def reflet(ident, x, y, l, h):
    """une bande de lumière qui traverse le bouton de temps en temps"""
    return (f'<clipPath id="{ident}"><rect x="{x+7}" y="{y+7}" width="{l-14}" height="{h-14}" rx="{(h-14)/2}"/></clipPath>'
            f'<g clip-path="url(#{ident})"><g class="reflet" style="--course:{l+80}px"><path d="M{x-46},{y} h22 l-18,{h} h-22Z" fill="#FFF" opacity=".42"/></g></g>')


def bouton(nom, x, y, l, mot, fond, large, orne, h=54, taille=25):
    c = pilule(x, y, l, h, fond, mot, taille, large) + reflet("r-" + nom, x, y, l, h) + orne
    return f'<g class="bouton" style="transform-origin:{x+l/2}px {y+h/2}px">{c}</g>'


def btn_play():
    x, y = 74, 643
    ruban = forme("M76,643 L108,640 L100,664 L112,688 L92,707 L60,702 L76,684 L64,668Z", "#F5D48E", 4) + forme("M276,640 L246,642 L254,668 L244,694 L262,708 L292,698 L274,682 L286,660Z", "#F5D48E", 4)
    c = ruban + pilule(82, 640, 186, 70, "url(#peche)", "PLAY", 40, 104) + reflet("r-play", 82, 640, 186, 70)
    c += forme("M80,662 Q70,690 100,708 L128,712 Q100,698 98,668Z", CREME, 3.5) + forme("M262,646 Q282,662 268,686 L252,660 Q254,648 262,646Z", CREME, 3.5)
    return f'<g class="bouton" style="transform-origin:175px 675px">{anime(c, "bat", 175, 675)}</g>' + etincelle(66, 642, 11) + etincelle(284, 716, 9, OR, .8) + etincelle(258, 632, 7, OR, 1.4)


def pousse(x, y):
    return anime(trait(f"M{x},{y+14} Q{x-2},{y+4} {x},{y}", TRAIT, 4) + feuille(x, y, 22, -38) + feuille(x, y, 18, 212), "balance", x, y + 14)


def sac(x, y):
    c = trait(f"M{x-7},{y-8} Q{x},{y-22} {x+7},{y-8}", TRAIT, 7) + trait(f"M{x-7},{y-8} Q{x},{y-22} {x+7},{y-8}", "#D9A868", 3)
    c += rect(x - 16, y - 10, 32, 26, 7, "#E8BC7C", 3.5) + forme(f"M{x-16},{y-6} H{x+16} V{y+2} Q{x},{y+10} {x-16},{y+2}Z", "#F6D29A", 3) + f'<circle cx="{x}" cy="{y+5}" r="3.5" fill="{JAUNE}" stroke="{TRAIT}" stroke-width="2"/>'
    return anime(c, "balance", x, y - 20)


BOUTONS = {
    "menu": lambda: bouton("menu", 292, 652, 118, "MENU", "url(#vert)", 70, pousse(392, 642)),
    "quest": lambda: bouton("quest", 428, 652, 118, "QUEST", "url(#vert)", 76, etincelle(522, 648, 17) + etincelle(543, 668, 7, OR, .9)),
    "shop": lambda: bouton("shop", 564, 652, 118, "SHOP", "url(#vert)", 70, anime(fleur(665, 658, 17, "#F8B6AE"), "tourne", 665, 658)),
    "bag": lambda: bouton("bag", 700, 652, 118, "BAG", "url(#vert)", 60, sac(802, 660)),
    "claim": lambda: bouton("claim", 838, 652, 118, "CLAIM", "url(#peche)", 76, anime(fleur(938, 654, 18), "tourne", 938, 654, .5)),
}


def alerte():
    c = forme("M1108,798 L1100,798Z", "none", 0, "none")
    c = forme("M1118,794 L1101,796 L1110,810 L1100,828 L1128,826Z", "#F5D48E", 3.5) + forme("M1228,794 L1247,792 L1238,808 L1249,826 L1218,826Z", "#F5D48E", 3.5)
    c += forme("M1113,789 Q1174,781 1236,789 L1234,822 Q1174,814 1115,822Z", "url(#parchemin)", 4) + texte("NEW ALERT!", 1174, 810, 18, ENCRE, 102)
    c += anime(fleur(1125, 782, 13, "#F8B6AE"), "tourne", 1125, 782)
    return f'<g transform="translate(0,0)">{anime(c, "sonne", 1174, 782)}</g>' + etincelle(1236, 776, 12) + etincelle(1254, 794, 6, OR, .7)


# ── les icônes : un écrin vert, un motif ──
def ecrin(x, y, motif, classe="respire", retard=0.0):
    s = f'<rect x="{x-27}" y="{y-22}" width="54" height="54" rx="12" fill="{TRAIT}" opacity=".25"/>'
    s += rect(x - 27, y - 27, 54, 54, 12, OR, 3.5) + rect(x - 21, y - 21, 42, 42, 8, "url(#vert)", 2)
    return f'<g class="bouton" style="transform-origin:{x}px {y}px">{s}{anime(motif, classe, x, y, retard)}</g>'


def coeur(x, y):
    return forme(f"M{x},{y+15} C{x-26},{y-2} {x-14},{y-22} {x},{y-8} C{x+14},{y-22} {x+26},{y-2} {x},{y+15}Z", ROSE, 3.5, ROSEF) + f'<ellipse cx="{x-8}" cy="{y-6}" rx="4" ry="3" fill="#FFF" opacity=".85"/>'


def piece(x, y):
    return f'<ellipse cx="{x}" cy="{y}" rx="15" ry="17" fill="{OR}" stroke="{ORF}" stroke-width="3.5"/><ellipse cx="{x+1}" cy="{y}" rx="8" ry="11" fill="{JAUNE}" stroke="{ORF}" stroke-width="2.5"/><circle cx="{x-6}" cy="{y-9}" r="2.5" fill="#FFF"/>'


def boussole(x, y):
    aiguille = forme(f"M{x},{y-12} L{x+5},{y} L{x-5},{y}Z", "#F08C84", 1.5) + forme(f"M{x},{y+12} L{x+5},{y} L{x-5},{y}Z", "#8FB8E0", 1.5)
    return f'<circle cx="{x}" cy="{y}" r="17" fill="{OR}" stroke="{ORF}" stroke-width="3"/><circle cx="{x}" cy="{y}" r="12" fill="{LAIT}" stroke="{TRAIT}" stroke-width="2"/>' + anime(f'<g transform="rotate(38 {x} {y})">{aiguille}</g><circle cx="{x}" cy="{y}" r="2.5" fill="{TRAIT}"/>', "cherche", x, y)


ICONES = {
    "etoile": lambda: ecrin(995, 805, etoile(995, 806, 18, w=3, bord=ORF), "tourne-doux"),
    "note": lambda: ecrin(1059, 805, note(1055, 816, .9, "#F6A193"), "respire", .3),
    "coeur": lambda: ecrin(995, 877, coeur(995, 877), "bat"),
    "fleur": lambda: ecrin(1059, 877, fleur(1059, 877, 18, "#F8B6AE"), "tourne"),
    "pousse": lambda: ecrin(1123, 877, trait("M1123,892 Q1121,880 1123,874", TRAIT, 4) + feuille(1123, 875, 20, -40) + feuille(1123, 877, 17, 214), "balance", .6),
    "piece": lambda: ecrin(1187, 877, piece(1187, 877), "pivote"),
    "boussole": lambda: ecrin(1251, 877, boussole(1251, 877), "respire", .9),
}

DEFS = "".join(f'<linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1">' + "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in s) + "</linearGradient>" for i, s in (
    ("vert", ((0, "#A5D9AE"), (1, "#71B78A"))), ("vert-doux", ((0, "#C6E8C6"), (1, "#93CBA2"))), ("peche", ((0, "#FBC59C"), (1, "#F2976E"))),
    ("or", ((0, "#FBE3A6"), (1, "#F2C570"))), ("parchemin", ((0, "#FEF6DC"), (1, "#FBE7B4"))), ("papier", ((0, "#FFFBEC"), (1, "#FCF0CC")))))

STYLE = """
.scintille{animation:scintille 2.2s ease-in-out infinite}
.flotte{animation:flotte 3s ease-in-out infinite}
.balance{animation:balance 3.2s ease-in-out infinite}
.ondule{animation:ondule 3.6s ease-in-out infinite}
.respire{animation:respire 3.4s ease-in-out infinite}
.tourne{animation:tourne 12s linear infinite}
.tourne-doux{animation:tourne-doux 2.8s ease-in-out infinite}
.bat{animation:bat 1.8s ease-in-out infinite}
.sonne{animation:sonne 3s ease-in-out infinite}
.pivote{animation:pivote 3.2s ease-in-out infinite}
.cherche{animation:cherche 4s ease-in-out infinite}
.reflet{animation:reflet 4.2s ease-in-out infinite}
.arrive{animation:arrive .7s cubic-bezier(.3,1.6,.5,1) both}
.bouton{cursor:pointer;transition:transform .18s cubic-bezier(.3,1.8,.5,1),filter .18s}
.bouton:hover{transform:scale(1.07);filter:brightness(1.06)}
.bouton:active{transform:scale(.94)}
@keyframes scintille{0%,100%{transform:scale(1) rotate(0);opacity:1}50%{transform:scale(.45) rotate(35deg);opacity:.5}}
@keyframes flotte{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-8px) rotate(7deg)}}
@keyframes balance{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-6deg)}}
@keyframes ondule{0%,100%{transform:skewX(2.5deg) scaleY(1)}50%{transform:skewX(-2.5deg) scaleY(1.05)}}
@keyframes respire{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
@keyframes tourne{to{transform:rotate(360deg)}}
@keyframes tourne-doux{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg) scale(1.08)}}
@keyframes bat{0%,40%,100%{transform:scale(1)}10%{transform:scale(1.07)}20%{transform:scale(.99)}30%{transform:scale(1.05)}}
@keyframes sonne{0%,55%,100%{transform:rotate(0)}62%{transform:rotate(7deg)}69%{transform:rotate(-6deg)}76%{transform:rotate(4deg)}84%{transform:rotate(-2deg)}}
@keyframes pivote{0%,60%,100%{transform:scaleX(1)}72%{transform:scaleX(.12)}84%{transform:scaleX(1)}}
@keyframes cherche{0%,100%{transform:rotate(-25deg)}40%{transform:rotate(30deg)}65%{transform:rotate(-8deg)}}
@keyframes reflet{0%,62%{transform:translateX(0)}92%,100%{transform:translateX(var(--course))}}
@keyframes arrive{from{transform:translateY(18px) scale(.6);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
"""


def svg(contenu, boite, titre):
    x, y, l, h = boite
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {l} {h}" width="{l}" height="{h}" role="img" aria-label="{titre}">'
            f'<title>{titre}</title><style>{STYLE}</style><defs>{DEFS}</defs>{contenu}</svg>\n')


def entree(contenu, boite, retard=0.0):
    x, y, l, h = boite
    return anime(contenu, "arrive", x + l / 2, y + h / 2, retard)


# nom du fichier : (dessin, cadrage, titre)
PIECES = {
    "banniere-level-up": (level_up, (478, 32, 380, 210), "Level up!"),
    "banniere-quest": (quest, (880, 52, 410, 178), "Quest : new adventure unlocked!"),
    "dialogue-player": (boite_player, (52, 246, 600, 220), "Boîte de dialogue Player"),
    "dialogue-npc": (boite_npc, (684, 246, 590, 228), "Boîte de dialogue NPC"),
    "bouton-play": (btn_play, (48, 620, 254, 108), "Play"),
    **{f"bouton-{n}": (f, (x, 622, 150, 100), n.capitalize()) for (n, f), x in zip(BOUTONS.items(), (280, 416, 552, 688, 826))},
    "alerte": (alerte, (1090, 756, 180, 82), "New alert!"),
    **{f"icone-{n}": (f, (x - 34, y - 34, 68, 72), n.capitalize()) for (n, f), (x, y) in zip(ICONES.items(), ((995, 805), (1059, 805), (995, 877), (1059, 877), (1123, 877), (1187, 877), (1251, 877)))},
}

if __name__ == "__main__":
    planche = ""
    for i, (nom, (dessin, boite, titre)) in enumerate(PIECES.items()):
        c = dessin()
        open(os.path.join(ICI, nom + ".svg"), "w").write(svg(entree(c, boite), boite, titre))
        c = entree(c.replace('id="r-', 'id="p-r-').replace("url(#r-", "url(#p-r-"), boite, i * .06)
        # sans le chat, la rangée du bas remonte
        planche += f'<g transform="translate(0,-130)">{c}</g>' if boite[1] > 600 else c
    fond = '<rect x="0" y="20" width="1344" height="770" fill="#FFFDF6"/>'
    open(os.path.join(ICI, "planche.svg"), "w").write(svg(fond + planche, (0, 20, 1344, 770), "Toute l'interface Feden"))
    print(len(PIECES), "pièces et la planche")
