#!/usr/bin/env python3
"""Les écrans du cybercafé (-aurore cybercafe-), en SVG animés, dans la même famille que l'interface Aurore.

    python3 cybercafe.py chemin/vers/Fredoka-SemiBold.ttf"""
import math, os, re
from ecrans import *   # palette, formes, panneaux et boutons

SORTIE = os.path.join(ICI, "cybercafe")
NUIT, SARCELLE, CORAIL, LILAS, VERT, ARDOISE = "#3F3B52", "#5FAFB4", "#EE7E72", "#B7A0E4", "#8CCB8A", "#6E6A82"


def gauche(t, x, y, taille, couleur=ENCRE, large=None):
    """un texte aligné à gauche"""
    l = min(largeur(t, taille), large or 1e9)
    return texte(t, x + l / 2, y, taille, couleur, large)


def droite(t, x, y, taille, couleur=ENCRE):
    return texte(t, x - largeur(t, taille) / 2, y, taille, couleur)


def jauge(x, y, l, v, couleur, h=22):
    return rect(x, y, l, h, h / 2, CREME, 3) + (rect(x, y, max(h, l * v), h, h / 2, couleur, 3) if v > 0 else "")


# ── les petites images ──
def ic_ecran(x, y, courbe=False):
    d = f"M{x-34},{y-24} Q{x},{y-(12 if courbe else 24)} {x+34},{y-24} V{y+14} Q{x},{y+(24 if courbe else 14)} {x-34},{y+14}Z"
    return forme(d, NUIT, 3.5) + rect(x - 26, y - 16, 52, 22, 4, "#A8D4F2", 0, "none") + rect(x - 5, y + 16, 10, 12, 2, ARDOISE, 2) + rect(x - 20, y + 26, 40, 7, 3, ARDOISE, 2.5)


def ic_tour(x, y, col=NUIT):
    return rect(x - 18, y - 32, 36, 64, 7, col, 3.5) + "".join(f'<circle cx="{x}" cy="{y-18+i*20}" r="8" fill="{c}" stroke="{TRAIT}" stroke-width="2"/>' for i, c in enumerate(("#F48BD8", "#7FE6E0", "#F6D274")))


def ic_clavier(x, y):
    return rect(x - 36, y - 16, 72, 32, 7, CREME, 3.5) + "".join(rect(x - 30 + i * 11, y - 10 + j * 9, 8, 6, 2, (CORAIL, VERT, LILAS)[(i + j) % 3], 0, "none") for i in range(6) for j in range(3))


def ic_souris(x, y):
    return rect(x - 16, y - 26, 32, 52, 16, CREME, 3.5) + trait(f"M{x},{y-26} V{y-4} M{x-16},{y-4} H{x+16}", TRAIT, 2.5) + rect(x - 4, y - 20, 8, 12, 4, CORAIL, 2)


def ic_chaise(x, y):
    return rect(x - 18, y - 34, 36, 40, 12, LILAS, 3.5) + rect(x - 24, y + 4, 48, 12, 6, "#8E74C4", 3.5) + trait(f"M{x},{y+16} V{y+28} M{x-20},{y+32} L{x},{y+26} L{x+20},{y+32}", ARDOISE, 5)


def ic_bureau(x, y):
    return rect(x - 38, y - 14, 76, 12, 5, "#E3BE94", 3.5) + trait(f"M{x-28},{y} V{y+26} M{x+28},{y} V{y+26}", ARDOISE, 6)


def ic_borne(x, y):
    return forme(f"M{x-22},{y+34} V{y-32} H{x+22} V{y-2} L{x+30},{y+6} V{y+34}Z", CORAIL, 3.5) + rect(x - 15, y - 24, 30, 20, 4, "#A8D4F2", 2.5) + f'<circle cx="{x+8}" cy="{y+8}" r="5" fill="{JAUNE}" stroke="{TRAIT}" stroke-width="2"/>' + trait(f"M{x-8},{y+10} V{y+2}", TRAIT, 3)


def ic_cafe(x, y):
    s = forme(f"M{x-20},{y-6} H{x+18} L{x+13},{y+26} H{x-15}Z", CORAIL, 3.5) + trait(f"M{x+17},{y+1} q14,2 10,12 q-4,8 -14,6", TRAIT, 4)
    return s + anime(trait(f"M{x-8},{y-14} q-6,-8 0,-15 M{x+6},{y-14} q6,-8 0,-15", ARDOISE, 3.5), "monte", x, y - 20)


def ic_balai(x, y):
    return trait(f"M{x+18},{y-30} L{x-6},{y+10}", "#9B6D58", 6) + forme(f"M{x-18},{y+2} L{x+6},{y+16} L{x-8},{y+34} L{x-30},{y+18}Z", JAUNE, 3.5)


def ic_cle(x, y):
    return f'<g transform="rotate(-40 {x} {y})">' + forme(f"M{x-9},{y-30} a18,18 0 0 0 2,30 V{y+26} a7,7 0 0 0 14,0 V{y} a18,18 0 0 0 2,-30 L{x+6},{y-18} H{x-6}Z", "#B9BCCB", 3.5) + "</g>"


def ic_eclair(x, y, col=JAUNE):
    return forme(f"M{x+6},{y-32} L{x-18},{y+6} H{x-2} L{x-8},{y+32} L{x+18},{y-8} H{x+2}Z", col, 3.5)


def ic_maison(x, y):
    return forme(f"M{x-30},{y-2} L{x},{y-28} L{x+30},{y-2} H{x+22} V{y+28} H{x-22} V{y-2}Z", CREME, 3.5) + rect(x - 8, y + 6, 16, 22, 4, CORAIL, 2.5)


def ic_bouclier(x, y):
    return forme(f"M{x},{y-30} L{x+28},{y-20} Q{x+26},{y+18} {x},{y+32} Q{x-26},{y+18} {x-28},{y-20}Z", SARCELLE, 3.5) + etoile(x, y - 1, 13, w=2.5)


def ic_burger(x, y):
    return forme(f"M{x-30},{y-4} Q{x-28},{y-30} {x},{y-30} Q{x+28},{y-30} {x+30},{y-4}Z", "#E8AE62", 3.5) + rect(x - 32, y - 4, 64, 9, 4, VERT, 2.5) + rect(x - 30, y + 5, 60, 12, 5, "#9B6D58", 2.5) + rect(x - 30, y + 17, 60, 13, 6, "#E8AE62", 3)


def ic_horloge(x, y, r=24):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{LAIT}" stroke="{TRAIT}" stroke-width="4"/>' + anime(trait(f"M{x},{y} V{y-r*.65}", ENCRE, 4), "aiguille", x, y) + trait(f"M{x},{y} H{x+r*.45}", ENCRE, 4)


def ic_soleil(x, y):
    return anime(etoile(x, y, 22, JAUNE, 3), "tourne-doux", x, y)


# ── la boutique en ligne ──
def boutique_colibri():
    s = '<rect width="1280" height="720" fill="#DCEFF0"/>' + rect(40, 30, 1200, 660, 34, LAIT, 5)
    s += rect(60, 50, 1160, 86, 24, SARCELLE, 3.5) + texte("Colibri", 160, 112, 52, LAIT, None, TRAIT, 7)
    s += anime(feuille(262, 82, 40, -30) + feuille(262, 88, 32, 20, "#7FE6E0"), "balance", 262, 85)
    s += rect(330, 72, 480, 44, 22, LAIT, 3) + gauche("Rechercher un article...", 356, 101, 20, ARDOISE) + monnaie(860, 70, "piece", "2 450")
    s += rect(1050, 70, 150, 46, 23, CREME, 3.5) + texte("Panier  3", 1125, 101, 22)
    for i, (mot, on) in enumerate((("Postes", True), ("Confort", False), ("Loisirs", False), ("Cuisine", False), ("Sécurité", False))):
        s += gros_bouton(f"cat{i}", 70, 162 + i * 72, 180, mot, "url(#peche)" if on else "url(#vert)", 56, 24)
    articles = [("Bureau simple", "80", ic_bureau), ("Chaise gamer", "220", ic_chaise), ("Écran plat", "180", ic_ecran), ("Écran incurvé", "390", lambda x, y: ic_ecran(x, y, True)),
                ("Tour basique", "250", lambda x, y: ic_tour(x, y, "#F3E4C8")), ("Tour à LED", "690", ic_tour), ("Clavier", "35", ic_clavier), ("Souris", "20", ic_souris)]
    for n, (nom, prix, motif) in enumerate(articles):
        x, y = 280 + (n % 4) * 232, 160 + (n // 4) * 232
        s += rect(x, y, 214, 214, 26, CLAIR, 3.5) + f'<circle cx="{x+107}" cy="{y+70}" r="52" fill="{CREME}"/>' + anime(motif(x + 107, y + 72), "respire", x + 107, y + 70, n * .3)
        s += texte(nom, x + 107, y + 148, 23, ENCRE, 192) + gros_bouton(f"achat{n}", x + 37, y + 158, 140, prix, "url(#vert)", 44, 24, piece(x + 37, y + 180))
    s += rect(70, 530, 180, 130, 22, CREME, 3.5) + texte("Livraison", 160, 568, 22) + texte("devant la porte", 160, 594, 17, TRAIT, 160) + texte("demain 8 h", 160, 628, 24, ENCRE)
    return s + rect(280, 630, 912, 40, 20, CREME, 3) + gauche("Colis en route : 2 écrans, 1 chaise", 304, 658, 20) + jauge(860, 639, 310, .62, VERT)


# ── le PC de gestion ──
def fenetre_pc(titre, onglet):
    s = '<rect width="1280" height="720" fill="#6E6A82"/>' + rect(36, 28, 1208, 664, 30, NUIT, 5) + rect(52, 88, 1176, 588, 20, LAIT, 3)
    s += "".join(f'<circle cx="{80+i*30}" cy="58" r="10" fill="{c}"/>' for i, c in enumerate((CORAIL, JAUNE, VERT))) + texte(titre, 640, 70, 32, LAIT)
    for i, mot in enumerate(("Finances", "Commandes", "Jeux", "Avis", "Personnel")):
        on = mot == onglet
        s += gros_bouton(f"o{i}", 74, 112 + i * 70, 190, mot, "url(#peche)" if on else "url(#vert)", 54, 23)
    return s


def finances():
    s = fenetre_pc("Gestion du café", "Finances")
    for i, (nom, v, col) in enumerate((("Recettes du jour", "+ 640", VERT), ("Dépenses du jour", "- 265", CORAIL), ("En caisse", "2 450", JAUNE))):
        x = 296 + i * 308
        s += rect(x, 112, 292, 112, 24, CLAIR, 3.5) + rect(x + 16, 128, 14, 80, 7, col, 2.5) + gauche(nom, x + 48, 154, 22, TRAIT) + gauche(v, x + 48, 204, 42)
    s += rect(296, 244, 584, 410, 24, CLAIR, 3.5) + gauche("Les 7 derniers jours", 320, 282, 24)
    for i, (j, a, b) in enumerate((("Lun", .35, .2), ("Mar", .45, .22), ("Mer", .62, .3), ("Jeu", .5, .42), ("Ven", .8, .28), ("Sam", .95, .35), ("Dim", .7, .25))):
        x = 330 + i * 78
        for dx, v, col in ((0, a, VERT), (28, b, CORAIL)):
            s += anime(rect(x + dx, 600 - v * 280, 24, v * 280, 8, col, 3), "pousse-barre", x + dx + 12, 600, i * .07)
        s += texte(j, x + 26, 634, 20, TRAIT)
    s += rect(900, 244, 304, 410, 24, CLAIR, 3.5) + gauche("À payer", 924, 282, 24)
    for i, (nom, v, quand) in enumerate((("Loyer", "450", "dans 3 jours"), ("Électricité", "128", "aujourd'hui"), ("Salaires", "210", "vendredi"), ("Internet", "40", "dans 9 jours"))):
        y = 300 + i * 70
        s += rect(916, y, 272, 60, 16, CREME, 3) + gauche(nom, 930, y + 27, 22) + gauche(quand, 930, y + 50, 16, CORAIL if quand == "aujourd'hui" else ARDOISE) + droite(v, 1172, y + 40, 26)
    return s + gros_bouton("payer", 956, 586, 192, "PAYER", "url(#peche)", 56, 26)


def licences():
    s = fenetre_pc("Bibliothèque de jeux", "Jeux")
    jeux = [("Royaume des Nuages", "8E74C4", "F6D274", "Acheté", 5), ("Pic Rouge", "5FAFB4", "F29BB2", "Acheté", 4), ("Podium Turbo", "EE7E72", "F6F1EA", "300", 4),
            ("Éclat Noir", "3F3B52", "7FE6E0", "450", 5), ("Deux Lunes", "8CCB8A", "F3E4C8", "180", 3), ("Bâtisseurs", "F4A66A", "A8D4F2", "220", 4)]
    for n, (nom, fond, motif, prix, note_) in enumerate(jeux):
        x, y = 296 + (n % 3) * 308, 112 + (n // 3) * 274
        s += rect(x, y, 292, 260, 24, CLAIR, 3.5) + rect(x + 96, y + 16, 100, 134, 14, "#" + fond, 3.5) + rect(x + 108, y + 28, 76, 14, 5, LAIT, 0, "none")
        m = [lambda a, b: f'<circle cx="{a}" cy="{b}" r="26" fill="#{motif}"/>', lambda a, b: f'<path d="M{a-30},{b+24} L{a},{b-30} L{a+30},{b+24}Z" fill="#{motif}"/>',
             lambda a, b: rect(a - 28, b, 56, 22, 5, "#" + motif, 0, "none") + rect(a - 10, b - 28, 20, 40, 5, "#" + motif, 0, "none")][n % 3]
        s += anime(m(x + 146, y + 100), "respire", x + 146, y + 100, n * .25) + texte(nom, x + 146, y + 180, 23, ENCRE, 268)
        s += "".join(etoile(x + 98 + i * 24, y + 200, 10, JAUNE if i < note_ else "#E4DCC4", 2) for i in range(5))
        if prix == "Acheté":
            s += rect(x + 76, y + 216, 140, 36, 18, CREME, 3) + texte("Installé", x + 146, y + 242, 22)
        else:
            s += gros_bouton(f"lic{n}", x + 76, y + 214, 140, prix, "url(#vert)", 40, 22, piece(x + 76, y + 234))
    return s


def avis():
    s = fenetre_pc("Avis des clients", "Avis")
    s += rect(296, 112, 290, 542, 24, CLAIR, 3.5) + texte("4,2", 441, 230, 100) + "".join(etoile(345 + i * 48, 270, 22, JAUNE if i < 4 else "#E4DCC4", 3) for i in range(5)) + texte("128 avis", 441, 330, 24, TRAIT)
    for i, (nom, v, col) in enumerate((("Propreté", .86, VERT), ("Matériel", .72, SARCELLE), ("Confort", .58, LILAS), ("Prix", .8, JAUNE), ("Sécurité", .4, CORAIL))):
        y = 370 + i * 54
        s += gauche(nom, 320, y + 17, 21) + jauge(430, y, 136, v, col)
    for i, (qui, n, mot, col) in enumerate((("Mina", 5, "Les nouvelles chaises sont trop bien !", LILAS), ("Théo", 4, "Bonne connexion, café correct.", SARCELLE),
                                            ("Sam", 2, "Il fait beaucoup trop froid ici...", CORAIL), ("Lou", 5, "J'ai adoré la salle VR.", VERT))):
        y = 112 + i * 137
        s += rect(606, y, 598, 125, 22, CLAIR, 3.5) + f'<circle cx="668" cy="{y+62}" r="38" fill="{col}" stroke="{TRAIT}" stroke-width="3.5"/>'
        s += "".join(f'<circle cx="{668+a*13}" cy="{y+58}" r="4.5" fill="{ENCRE}"/>' for a in (-1, 1)) + trait(f"M657,{y+74} Q668,{y+(82 if n > 3 else 68)} 679,{y+74}", ENCRE, 3)
        s += gauche(qui, 728, y + 45, 26) + "".join(etoile(1060 + k * 28, y + 36, 12, JAUNE if k < n else "#E4DCC4", 2) for k in range(5)) + gauche(mot, 728, y + 92, 23, TRAIT, 450)
    return s


def personnel():
    s = fenetre_pc("Recrutement", "Personnel")
    for i, (metier, role, salaire, motif, pris) in enumerate((("Technicien", "Répare les PC", "90 / jour", ic_cle, True), ("Nettoyage", "Garde la salle propre", "60 / jour", ic_balai, False),
                                                              ("Videur", "Arrête les voleurs", "110 / jour", ic_bouclier, False), ("Chef", "Prépare les repas", "95 / jour", ic_burger, False))):
        x = 296 + i * 230
        s += rect(x, 112, 214, 470, 26, CLAIR, 3.5) + f'<circle cx="{x+107}" cy="212" r="74" fill="{CREME}" stroke="{TRAIT}" stroke-width="3"/>' + anime(f'<g transform="translate({x+107} 212) scale(1.5) translate({-x-107} -212)">{motif(x+107, 212)}</g>', "respire", x + 107, 212, i * .3)
        s += texte(metier, x + 107, 336, 30, ENCRE, 196) + texte(role, x + 107, 372, 19, TRAIT, 190) + texte(salaire, x + 107, 420, 24)
        s += jauge(x + 30, 446, 154, (.8, .55, .9, .65)[i], SARCELLE) + texte("efficacité", x + 107, 494, 17, ARDOISE)
        s += gros_bouton(f"emb{i}", x + 22, 510, 170, "ENGAGÉ" if pris else "ENGAGER", "url(#vert)" if pris else "url(#peche)", 54, 23)
    return s + rect(296, 600, 908, 54, 20, CREME, 3) + gauche("Les salaires sont retirés chaque vendredi.", 320, 636, 22)


def commandes():
    s = fenetre_pc("Suivi des commandes", "Commandes")
    for i, (nom, detail, motif, etat, v, col) in enumerate((("2 x Écran plat", "Commandé hier", ic_ecran, "En route", .65, SARCELLE), ("Chaise gamer", "Commandée ce matin", ic_chaise, "En préparation", .25, LILAS),
                                                          ("Tour à LED", "Arrivée à 8 h", ic_tour, "Devant la porte", 1, VERT), ("Clavier + souris", "Arrivés à 8 h", ic_clavier, "Devant la porte", 1, VERT))):
        y = 112 + i * 116
        s += rect(296, y, 908, 104, 24, CLAIR, 3.5) + f'<circle cx="356" cy="{y+52}" r="42" fill="{CREME}"/>' + anime(motif(356, y + 52), "respire", 356, y + 52, i * .3)
        s += gauche(nom, 420, y + 45, 28) + gauche(detail, 420, y + 78, 19, ARDOISE) + gauche(etat, 740, y + 42, 22, TRAIT) + jauge(740, y + 58, 420, v, col)
    return s + rect(296, 586, 600, 66, 22, CREME, 3) + gauche("Déballez les colis pour les poser dans la salle.", 320, 627, 22) + gros_bouton("colibri", 916, 590, 288, "OUVRIR COLIBRI", "url(#peche)", 58, 24)


# ── pendant le jeu ──
def hud():
    s = ""
    s += rect(24, 20, 300, 74, 37, LAIT, 4) + ic_soleil(66, 57) + gauche("Jour 12", 102, 52, 26) + gauche("14:30", 102, 82, 22, TRAIT) + ic_horloge(278, 57)
    s += monnaie(340, 34, "piece", "2 450") + monnaie(522, 34, "etoile", "4,2")
    s += rect(956, 20, 300, 74, 37, "url(#vert)", 4) + texte("OUVERT", 1076, 70, 36, LAIT, None, TRAIT, 7) + anime(f'<circle cx="1206" cy="57" r="17" fill="{JAUNE}" stroke="{TRAIT}" stroke-width="4"/>', "respire", 1206, 57)
    # les jauges du gérant
    s += rect(24, 590, 340, 108, 28, LAIT, 4)
    for y, motif, v, col in ((618, ic_burger, .42, CORAIL), (666, ic_eclair, .75, SARCELLE)):
        s += f'<g transform="translate(62 {y}) scale(.6)">{motif(0, 0)}</g>' + jauge(100, y - 11, 240, v, col)
    # la barre des outils
    for i, (motif, nom) in enumerate(((ic_balai, "Balai"), (ic_cle, "Réparer"), (ic_cafe, "Café"), (lambda x, y: f'<g transform="rotate(38 {x} {y})">' + forme(f"M{x-6},{y+32} L{x-7},{y+6} L{x-12},{y-22} Q{x},{y-40} {x+12},{y-22} L{x+7},{y+6} L{x+6},{y+32}Z", "#E3BE94", 3.5) + "</g>", "Batte"), (ic_ecran, "Tablette"))):
        x = 420 + i * 100
        s += case(x, 598, 88, motif(x + 44, 640), i == 0) + texte(str(i + 1), x + 16, 620, 18, TRAIT)
    s += rect(940, 540, 316, 158, 28, LAIT, 4) + gauche("À faire", 964, 578, 24)
    for i, (mot, fait) in enumerate((("Balayer l'entrée", True), ("Réparer le poste 3", False), ("Payer l'électricité", False))):
        y = 610 + i * 32
        s += rect(964, y - 18, 22, 22, 7, VERT if fait else CREME, 3) + (trait(f"M969,{y-8} l5,6 l9,-11", LAIT, 4) if fait else "") + gauche(mot, 998, y, 21, ARDOISE if fait else ENCRE)
    # viseur et invite
    s += f'<circle cx="640" cy="360" r="7" fill="{LAIT}" stroke="{TRAIT}" stroke-width="3"/>'
    s += rect(530, 400, 220, 46, 23, LAIT, 3.5) + rect(540, 408, 32, 30, 9, NUIT, 2.5) + texte("E", 556, 431, 22, LAIT) + gauche("Ramasser", 586, 432, 23)
    return s


def bilan():
    s = voile("") + panneau(340, 90, 600, 580, "FIN DU JOUR 12")
    for i, (nom, v, col) in enumerate((("Clients servis", "34", ENCRE), ("Heures de jeu vendues", "+ 520", "#3E8B57"), ("Snacks et boissons", "+ 120", "#3E8B57"), ("Électricité", "- 128", "#C9534F"), ("Salaires", "- 90", "#C9534F"), ("Vols et casse", "- 47", "#C9534F"))):
        y = 162 + i * 52
        s += anime(rect(376, y, 528, 44, 16, CREME if i % 2 else CLAIR, 3) + gauche(nom, 398, y + 31, 24) + droite(v, 882, y + 31, 26, col), "entre", 376, y, i * .18)
    s += rect(376, 486, 528, 70, 24, OR, 4) + gauche("Bénéfice", 402, 532, 32) + droite("+ 375", 878, 533, 40)
    s += gros_bouton("dormir", 490, 580, 300, "DORMIR", "url(#peche)", 66, 32)
    return s + anime(etoile(360, 130, 24), "tourne-doux", 360, 130) + anime(etoile(920, 130, 24), "tourne-doux", 920, 130, 1.0)


def alerte(titre, motif, lignes, bouton1, bouton2, couleur):
    s = '<rect width="1280" height="720" fill="#2F2B45" opacity=".55"/>' + rect(370, 140, 540, 450, 40, LAIT, 6)
    s += rect(386, 156, 508, 130, 28, couleur, 3.5) + f'<circle cx="640" cy="160" r="70" fill="{LAIT}" stroke="{TRAIT}" stroke-width="5"/>'
    s += anime(f'<g transform="translate(640 160) scale(1.4) translate(-640 -160)">{motif(640, 160)}</g>', "secoue", 640, 160)
    s += texte(titre, 640, 272, 36, LAIT, 470, TRAIT, 7)
    for i, l in enumerate(lignes):
        s += texte(l, 640, 336 + i * 38, 25, ENCRE, 480)
    return s + gros_bouton("a1", 410, 490, 220, bouton1, "url(#peche)", 66, 27) + gros_bouton("a2", 650, 490, 220, bouton2, "url(#vert)", 66, 27)


def alerte_police():
    s = alerte("DESCENTE DE POLICE", ic_bouclier, ["Logiciels piratés sur 3 postes", "et matériel de minage non déclaré.", "Amende : 1 200"], "PAYER", "CONTESTER", "#3C5C94")
    gyro = "".join(anime(f'<circle cx="{x}" cy="190" r="46" fill="{c}" opacity=".85"/>', "gyro", x, 190, d) for x, c, d in ((300, "#D95D66", 0), (980, "#7EA9E0", .4)))
    return s + gyro


def alerte_panne():
    return alerte("COUPURE DE COURANT", ic_eclair, ["Les postes sont éteints.", "Le disjoncteur est au fond", "de la salle."], "Y ALLER", "PLUS TARD", NUIT)


def alerte_voleur():
    return alerte("AU VOLEUR !", ic_clavier, ["Un client s'enfuit", "avec un clavier.", "Rattrapez-le avant la rue !"], "POURSUIVRE", "LAISSER", "#D95D66")


def titre_jeu():
    s = ciel()
    s += forme("M390,620 V300 H890 V620Z", "#F3E4C8", 5) + rect(370, 270, 540, 44, 20, CORAIL, 5) + rect(430, 460, 250, 130, 16, NUIT, 4) + rect(720, 430, 130, 190, 16, SARCELLE, 4)
    s += "".join(anime(ic_ecran(492 + i * 125, 520), "respire", 492 + i * 125, 520, i * .5) for i in range(2))
    s += "".join(forme(f"M{420+i*54},390 h54 v36 q-27,26 -54,0Z", (SARCELLE, LAIT)[i % 2], 3.5) for i in range(5))
    s += rect(330, 60, 620, 180, 40, NUIT, 6) + anime(texte("AURORE", 640, 145, 88, "#F48BD8", None, TRAIT, 14), "respire", 640, 120) + texte("CYBER CAFÉ", 640, 212, 54, "#7FE6E0", None, TRAIT, 10)
    s += "".join(anime(f'<circle cx="{360+i*56}" cy="{74 if j == 0 else 226}" r="7" fill="{JAUNE}"/>', "scintille", 360 + i * 56, 74 if j == 0 else 226, (i + j) * .2) for i in range(11) for j in range(2))
    s += gros_bouton("jouer", 490, 636, 300, "OUVRIR", "url(#peche)", 70, 34)
    return s + gros_bouton("continuer", 120, 636, 260, "CONTINUER") + gros_bouton("options", 900, 636, 260, "OPTIONS")


ECRANS_CAFE = {"titre": (titre_jeu, "Écran titre"), "hud": (hud, "En jeu"), "boutique_colibri": (boutique_colibri, "Boutique Colibri"), "gestion_finances": (finances, "Finances"), "gestion_commandes": (commandes, "Commandes"),
               "gestion_jeux": (licences, "Licences de jeux"), "gestion_avis": (avis, "Avis des clients"), "gestion_personnel": (personnel, "Recrutement"),
               "bilan_jour": (bilan, "Bilan du jour"), "alerte_police": (alerte_police, "Descente de police"), "alerte_panne": (alerte_panne, "Coupure de courant"), "alerte_voleur": (alerte_voleur, "Vol")}

CAFE_STYLE = """<style>
.monte{animation:monte 2.4s ease-in-out infinite}
.aiguille{animation:tourne 8s linear infinite}
.pousse-barre{animation:pousse-barre .9s cubic-bezier(.3,1.5,.5,1) both}
.entre{animation:entre .6s ease-out both}
.gyro{animation:gyro .8s steps(1) infinite}
@keyframes monte{0%{transform:translateY(5px);opacity:0}45%{opacity:1}100%{transform:translateY(-8px);opacity:0}}
@keyframes pousse-barre{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes entre{from{transform:translateX(-40px);opacity:0}to{transform:none;opacity:1}}
@keyframes gyro{0%,100%{opacity:1}50%{opacity:.12}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>"""

# la même douceur que les objets : le vert des contours devient un mauve cacao, les fonds foncés s'éclaircissent
DOUX = dict(zip("3F7A5C 2F5C48 6E6A82 3F3B52 2F2B45 3C5C94 D95D66 C9534F 3E8B57 5FAFB4 EE7E72 B7A0E4 8CCB8A 7FE6E0 F48BD8 9CCF8E BFE3A6 D9A548 F7D482 8E74C4 A8D4F2 93CBA2 71B78A A5D9AE C6E8C6 F2976E F8A98C FBC59C".split(),
                "B08792 7A5866 AD949E 9C7F8E 8F7483 A3B4D2 DF9C9C C97C7C 7FA57F A3C8C2 E9A99C CDBBDD B4D0AC C2E6DC F2BFD0 C2D6B0 D6E4C4 D8A878 F2D29C B7A2C8 C9E0EA C5D9BA AFC9A6 D2E2C6 E4EDD8 EBA893 F4BCA8 F8CFB4".split()))


def adoucir(svg):
    return re.sub(r"#([0-9A-Fa-f]{6})", lambda m: "#" + DOUX.get(m[1].upper(), m[1]), svg)


if __name__ == "__main__":
    os.makedirs(SORTIE, exist_ok=True)
    for nom, (dessin, titre) in ECRANS_CAFE.items():
        chemin = os.path.join(SORTIE, nom + ".svg")
        ecrire(chemin, CAFE_STYLE + dessin(), (0, 0, L, H), titre)
        svg = adoucir(open(chemin).read())
        open(chemin, "w").write(svg)
    liste = ", ".join(f'["{n}", "{t}"]' for n, (_, t) in ECRANS_CAFE.items())
    open(os.path.join(SORTIE, "index.html"), "w").write(f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Interfaces -aurore cybercafe-</title>
<style>
  body {{ margin: 0; padding: 20px; background: #FBF1E8; color: #7A5866; font: 16px/1.5 ui-rounded, system-ui, sans-serif; }}
  main {{ max-width: 960px; margin: auto; display: grid; gap: 18px; }}
  figure {{ margin: 0; }}
  figcaption {{ display: flex; justify-content: space-between; padding: 4px 6px; }}
  img {{ display: block; width: 100%; border-radius: 16px; background: #CDB9C0; }}
  a {{ color: inherit; }}
</style>
</head>
<body>
<main>
  <h1>Interfaces -aurore cybercafe-</h1>
  <p><a href="../../chibi-toy/cybercafe.html">Objets</a> · <a href="../../chibi-toy/cybercafe-personnages.html">Personnages</a></p>
</main>
<script>
  for (const [fichier, titre] of [{liste}])
    document.querySelector("main").insertAdjacentHTML("beforeend", `<figure><img src="${{fichier}}.svg" alt="${{titre}}"><figcaption><span>${{titre}}</span><a href="${{fichier}}.svg">ouvrir le SVG</a></figcaption></figure>`);
</script>
</body>
</html>
""")
    print(len(ECRANS_CAFE), "écrans")
