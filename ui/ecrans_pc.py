#!/usr/bin/env python3
"""Ce qui s'affiche sur les moniteurs du jeu (-aurore cybercafe-) : le bureau, les logiciels de gestion et les jeux.
Format 16:9, dans la même palette douce que le reste.

    python3 ecrans_pc.py chemin/vers/Fredoka-SemiBold.ttf
    node ecrans_pc_png.js        (les mêmes en PNG, pour les textures 3D et Godot)"""
import math, os
from cybercafe import *

PC = os.path.join(SORTIE, "pc")
T = "#B08792"   # le contour des fenêtres


def boite(x, y, l, h, r, fond, w=3):
    return rect(x, y, l, h, r, fond, w, T)


def rond(x, y, r, fond, w=3):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fond}" stroke="{T}" stroke-width="{w}"/>'


def plein(d, fond, extra=""):
    return f'<path d="{d}" fill="{fond}" {extra}/>'


def fond_bureau(c1="#F6D9D5", c2="#EAD9EC"):
    """le fond d'écran : un ciel et des collines"""
    s = f'<rect width="1280" height="720" fill="{c1}"/><rect width="1280" height="360" fill="{c2}" opacity=".55"/>'
    s += f'<circle cx="1010" cy="250" r="86" fill="#FCE7B4"/>'
    for x, y, k in ((200, 130, 1.1), (760, 100, .8), (1130, 170, .6)):
        s += "".join(f'<ellipse cx="{x+a*k}" cy="{y+b*k}" rx="{r*k}" ry="{r*k*.62}" fill="#FFF8F0"/>' for a, b, r in ((0, 0, 52), (48, 10, 38), (-46, 12, 36), (8, -20, 36)))
    s += plein("M0,520 Q260,380 560,500 T1280,470 V720 H0Z", "#C8DDBF") + plein("M0,600 Q340,500 720,600 T1280,570 V720 H0Z", "#B4CFAE")
    return s


def barre_taches(actif=""):
    s = boite(14, 648, 1252, 60, 30, "#FFF8F0") + rond(50, 678, 22, "#F2BFD0") + ic_coeur(50, 678, 11, "#FFF8F0")
    for i, (nom, col) in enumerate((("Gérance", "#C2E6DC"), ("Colibri", "#F8CFB4"), ("Banque", "#F2D29C"), ("Jeux", "#CDBBDD"))):
        x = 92 + i * 152
        s += boite(x, 657, 142, 42, 21, col if nom == actif else "#F6EAE2") + texte(nom, x + 71, 686, 20, ENCRE, 120)
    return s + boite(862, 657, 180, 42, 21, "#FFFBF4") + f'<g transform="translate(884 678) scale(.7)">{ic_soleil(0, 0)}</g>' + texte("14:30", 964, 687, 24) + boite(1054, 657, 196, 42, 21, "#FBE7B4") + piece(1078, 678) + texte("2 450", 1164, 687, 24)


def ic_coeur(x, y, r, col):
    return plein(f"M{x},{y+r} C{x-r*1.7},{y-r*.1} {x-r*.9},{y-r*1.5} {x},{y-r*.45} C{x+r*.9},{y-r*1.5} {x+r*1.7},{y-r*.1} {x},{y+r}Z", col)


def fenetre(titre, x=90, y=40, l=1100, h=590, bandeau="#CDBBDD"):
    s = f'<rect x="{x}" y="{y+8}" width="{l}" height="{h}" rx="26" fill="#7A5866" opacity=".16"/>' + boite(x, y, l, h, 26, "#FFFBF4", 4)
    s += plein(f"M{x+2},{y+62} V{y+26} Q{x+2},{y+2} {x+26},{y+2} H{x+l-26} Q{x+l-2},{y+2} {x+l-2},{y+26} V{y+62}Z", bandeau) + texte(titre, x + l / 2, y + 44, 30, "#FFFBF4", None, T, 6)
    return s + "".join(rond(x + l - 40 - i * 40, y + 32, 13, c, 2.5) for i, c in enumerate(("#F4A9A0", "#FBE3A6", "#B4D0AC")))


def bouton_doux(x, y, l, mot, fond="#E9A99C", h=52, taille=24):
    return f'<rect x="{x}" y="{y+5}" width="{l}" height="{h}" rx="{h/2}" fill="#7A5866" opacity=".18"/>' + boite(x, y, l, h, h / 2, fond) + texte(mot, x + l / 2, y + h / 2 + taille * .36, taille, "#FFFBF4", l - 24, T, 5)


# ── le bureau ──
def bureau():
    s = fond_bureau()
    icones = [("Gérance", "#C2E6DC", ic_ecran), ("Colibri", "#F8CFB4", lambda x, y: feuille(x - 24, y + 8, 50, -28, "#C2E6DC") + feuille(x - 20, y + 12, 40, 20, "#B4D0AC")), ("Banque", "#F2D29C", lambda x, y: piece(x - 10, y + 4) + piece(x + 12, y - 8)), ("Jeux", "#CDBBDD", ic_borne),
              ("Courrier", "#C9E0EA", lambda x, y: boite(x - 30, y - 20, 60, 42, 8, "#FFFBF4") + trait(f"M{x-28},{y-16} L{x},{y+5} L{x+28},{y-16}", T, 3)), ("Personnel", "#F4BCA8", ic_bouclier), ("Déco", "#D6E4C4", ic_maison), ("Cuisine", "#FBE3A6", ic_burger)]
    for i, (nom, col, motif) in enumerate(icones):
        x, y = 44 + (i // 4) * 150, 36 + (i % 4) * 146
        s += boite(x + 14, y, 100, 100, 28, col) + f'<g transform="translate({x+64} {y+50})">{motif(0, 0)}</g>' + boite(x + 6, y + 108, 116, 30, 15, "#FFFBF4", 2) + texte(nom, x + 64, y + 130, 20, ENCRE, 104)
    s += rond(1060, 226, 5, T, 0)
    s += boite(912, 380, 330, 240, 28, "#FFFBF4") + gauche("Aujourd'hui", 938, 424, 28)
    for i, (mot, v) in enumerate((("Postes occupés", "6 / 8"), ("Clients venus", "34"), ("Recettes", "+ 640"), ("Avis", "4,2"))):
        s += gauche(mot, 938, 470 + i * 40, 22, TRAIT) + droite(v, 1216, 470 + i * 40, 24)
    return s + barre_taches()


# ── le logiciel de gérance : les postes et leur temps ──
def gerance():
    s = fond_bureau("#EAD9EC", "#C9E0EA") + fenetre("Gérance du café", 40, 20, 1200, 612, "#A3C8C2")
    etats = [("occupé", "Mina", "00:42", .7), ("occupé", "Théo", "01:15", .45), ("libre", "", "", 0), ("occupé", "Sam", "00:06", .95), ("panne", "", "", 0), ("occupé", "Lou", "02:00", .2), ("libre", "", "", 0), ("occupé", "Noa", "00:31", .6)]
    for n, (etat, qui, temps, v) in enumerate(etats):
        x, y = 66 + (n % 4) * 222, 102 + (n // 4) * 256
        fond = {"occupé": "#F4F8F0", "libre": "#FFF8E8", "panne": "#FBE6E2"}[etat]
        s += boite(x, y, 208, 240, 22, fond) + texte(f"Poste {n+1}", x + 104, y + 36, 24)
        s += f'<g transform="translate({x+104} {y+92})">{ic_ecran(0, 0)}</g>'
        if etat == "occupé":
            s += texte(qui, x + 104, y + 156, 22, TRAIT) + texte(temps, x + 104, y + 196, 34, "#C97C7C" if v > .9 else ENCRE) + jauge(x + 24, y + 210, 160, v, "#EBA893" if v > .9 else "#A3C8C2", 16)
        elif etat == "libre":
            s += texte("Libre", x + 104, y + 160, 28, "#7FA57F") + bouton_doux(x + 34, y + 178, 140, "OUVRIR", "#B4D0AC", 44, 20)
        else:
            s += texte("En panne", x + 104, y + 160, 28, "#C97C7C") + bouton_doux(x + 34, y + 178, 140, "RÉPARER", "#E9A99C", 44, 20)
    s += boite(958, 102, 258, 496, 22, "#FFF8E8") + texte("Tarif de l'heure", 1087, 146, 24) + texte("3,50", 1087, 214, 56) + bouton_doux(988, 232, 80, "-", "#C9E0EA", 46, 34) + bouton_doux(1106, 232, 80, "+", "#C9E0EA", 46, 34)
    s += gauche("File d'attente", 982, 336, 22)
    for i, (qui, col) in enumerate((("Iris", "#CDBBDD"), ("Max", "#F8CFB4"))):
        y = 356 + i * 58
        s += boite(978, y, 218, 48, 16, "#FFFBF4", 2) + rond(1004, y + 24, 14, col, 2) + gauche(qui, 1030, y + 32, 21) + droite("1 h", 1176, y + 32, 20, TRAIT)
    s += bouton_doux(982, 520, 210, "PLACER", "#E9A99C", 56, 24)
    return s + barre_taches("Gérance")


# ── la boutique en ligne ──
def colibri():
    s = fond_bureau("#DCEFF0", "#FBE6D4") + fenetre("Colibri - tout livré devant la porte", 40, 20, 1200, 612, "#A3C8C2")
    for i, (mot, on) in enumerate((("Postes", True), ("Confort", False), ("Loisirs", False), ("Cuisine", False), ("Sécurité", False), ("Déco", False))):
        s += bouton_doux(66, 106 + i * 66, 160, mot, "#E9A99C" if on else "#C2D8C0", 50, 22)
    for n, (nom, prix, motif) in enumerate((("Bureau", "80", ic_bureau), ("Chaise douce", "220", ic_chaise), ("Écran", "180", ic_ecran), ("Écran courbe", "390", lambda x, y: ic_ecran(x, y, True)), ("Tour", "250", ic_tour), ("Clavier", "35", ic_clavier))):
        x, y = 248 + (n % 3) * 224, 104 + (n // 3) * 256
        s += boite(x, y, 208, 242, 22, "#FFFBF4") + rond(x + 104, y + 74, 54, "#FBEFDB", 0) + motif(x + 104, y + 76) + texte(nom, x + 104, y + 160, 23, ENCRE, 188)
        s += piece(x + 66, y + 188) + texte(prix, x + 116, y + 197, 28) + bouton_doux(x + 42, y + 206, 124, "AJOUTER", "#B4D0AC", 30, 17)
    s += boite(928, 104, 288, 498, 22, "#FFF8E8") + texte("Panier", 1072, 146, 30)
    for i, (nom, prix) in enumerate((("Chaise douce", "220"), ("Écran courbe", "390"), ("Clavier x2", "70"))):
        y = 168 + i * 66
        s += boite(946, y, 252, 56, 16, "#FFFBF4", 2) + gauche(nom, 962, y + 36, 21, ENCRE, 150) + droite(prix, 1182, y + 36, 23)
    s += trait("M950,388 H1194", T, 3) + gauche("Total", 956, 436, 28) + droite("680", 1190, 438, 40) + gauche("Livraison demain 8 h", 956, 488, 20, TRAIT) + bouton_doux(956, 520, 232, "COMMANDER", "#E9A99C", 58, 26)
    return s + barre_taches("Colibri")


# ── la banque ──
def banque():
    s = fond_bureau("#FBE6D4", "#FCE7B4") + fenetre("Banque du Pré", 110, 30, 1060, 600, "#D8A878")
    s += boite(140, 112, 480, 170, 24, "#FBEFDB") + gauche("Solde du café", 166, 156, 24, TRAIT) + gauche("2 450", 166, 240, 76) + piece(560, 160) + piece(580, 188)
    s += boite(640, 112, 500, 170, 24, "#F4F8F0") + gauche("Emprunt en cours", 666, 156, 24, TRAIT) + gauche("1 800", 666, 214, 46) + jauge(666, 236, 300, .55, "#A3C8C2") + bouton_doux(990, 200, 126, "RENDRE", "#B4D0AC", 48, 21)
    s += gauche("Dernières opérations", 150, 332, 26)
    for i, (nom, v) in enumerate((("Heures de jeu", "+ 520"), ("Snacks et boissons", "+ 120"), ("Colibri : chaise douce", "- 220"), ("Électricité", "- 128"))):
        y = 350 + i * 64
        s += boite(140, y, 640, 54, 18, "#FFF8E8" if i % 2 else "#FFFBF4", 2) + rond(172, y + 27, 13, "#B4D0AC" if v[0] == "+" else "#F4BCA8", 2) + gauche(nom, 200, y + 35, 22) + droite(v, 756, y + 36, 26, "#7FA57F" if v[0] == "+" else "#C97C7C")
    s += boite(804, 312, 336, 290, 24, "#FBE6E2") + texte("Loyer", 972, 362, 30) + texte("450", 972, 440, 72) + texte("à payer dans 3 jours", 972, 484, 22, TRAIT) + bouton_doux(856, 516, 232, "PAYER", "#E9A99C", 58, 28)
    return s + barre_taches("Banque")


# ── la boutique de jeux ──
def jeux_boutique():
    s = fond_bureau("#EAD9EC", "#F6D9D5") + fenetre("La Ludothèque", 60, 24, 1160, 608, "#B7A2C8")
    s += boite(90, 108, 720, 300, 26, "#C9E0EA") + scene_nuages(90, 108, 720, 300) + boite(110, 330, 360, 60, 18, "#FFFBF4", 2) + gauche("Royaume des Nuages", 130, 370, 30)
    s += bouton_doux(640, 334, 150, "INSTALLÉ", "#B4D0AC", 50, 22)
    for i, (nom, col, etat) in enumerate((("Pic Rouge", "#F4BCA8", "Installé"), ("Podium Turbo", "#A3C8C2", "62 %"), ("Éclat Noir", "#CDBBDD", "450"), ("Deux Lunes", "#F2D29C", "180"), ("Bâtisseurs", "#B4D0AC", "220"))):
        x = 90 + i * 220
        s += boite(x, 428, 204, 174, 20, "#FFFBF4") + boite(x + 14, 440, 176, 70, 14, col, 2) + ic_coeur(x + 102, 475, 18, "#FFFBF4") + texte(nom, x + 102, 540, 22, ENCRE, 180)
        s += (jauge(x + 24, 558, 156, .62, "#A3C8C2") + texte("téléchargement", x + 102, 597, 14, TRAIT)) if "%" in etat else bouton_doux(x + 42, 552, 120, etat, "#B4D0AC" if etat == "Installé" else "#E9A99C", 38, 19)
    s += boite(830, 108, 360, 300, 26, "#FFF8E8") + gauche("Les plus demandés", 856, 154, 25)
    for i, nom in enumerate(("Royaume des Nuages", "Podium Turbo", "Bâtisseurs", "Pic Rouge")):
        y = 176 + i * 56
        s += rond(872, y + 20, 18, "#F2D29C", 2) + texte(str(i + 1), 872, y + 28, 22) + gauche(nom, 904, y + 28, 22, ENCRE, 260)
    return s + barre_taches("Jeux")


# ── le courrier ──
def courrier():
    s = fond_bureau() + fenetre("Courrier", 60, 24, 1160, 608, "#9CB8CE")
    mails = [("Mairie", "Votre enseigne est validée", "#C9E0EA", False), ("Sam", "Il fait froid au poste 4 !", "#F4BCA8", True), ("Colibri", "Votre colis part ce soir", "#C2E6DC", False), ("Police", "Contrôle prévu cette semaine", "#A3B4D2", True), ("Mina", "Merci pour le tournoi", "#CDBBDD", False), ("Inconnu", "Une offre... très discrète", "#D6CDCB", False)]
    for i, (de, objet, col, neuf) in enumerate(mails):
        y = 104 + i * 84
        s += boite(84, y, 440, 74, 20, "#FBEFDB" if i == 3 else "#FFFBF4", 3 if i == 3 else 2) + rond(122, y + 37, 24, col, 2) + gauche(de, 160, y + 32, 23) + gauche(objet, 160, y + 60, 18, TRAIT, 330) + (rond(500, y + 20, 8, "#E9A99C", 0) if neuf else "")
    s += boite(544, 104, 652, 494, 24, "#FFF8E8") + gauche("Contrôle prévu cette semaine", 578, 162, 32) + gauche("De : la police du quartier", 578, 198, 20, TRAIT) + trait("M578,220 H1162", T, 2.5)
    for i, l in enumerate(("Bonjour,", "Un agent passera vérifier les licences de vos jeux", "et votre installation électrique.", "Les logiciels copiés et les machines non déclarées", "sont passibles d'une amende.", "Bonne journée.")):
        s += gauche(l, 578, 264 + i * 36, 22, ENCRE, 590)
    return s + bouton_doux(578, 520, 220, "RÉPONDRE", "#B4D0AC") + bouton_doux(818, 520, 220, "SUPPRIMER", "#E9A99C") + barre_taches()


# ── l'écran d'un poste client ──
def session():
    s = fond_bureau("#E4D5EC", "#C9E0EA") + boite(390, 90, 500, 480, 40, "#FFFBF4", 5) + rond(640, 196, 70, "#F8CFB4", 4)
    s += "".join(rond(640 + a * 25, 188, 8, ENCRE, 0) for a in (-1, 1)) + trait("M616,218 Q640,238 664,218", ENCRE, 5)
    s += texte("Poste 3", 640, 330, 56) + texte("Temps restant", 640, 384, 26, TRAIT) + texte("00:42:10", 640, 462, 76) + jauge(450, 484, 380, .7, "#A3C8C2") + bouton_doux(500, 516, 280, "AJOUTER DU TEMPS", "#E9A99C", 46, 21)
    return s + boite(440, 600, 400, 56, 28, "#FFF8E8") + texte("Bon jeu !", 640, 638, 28)


# ── la machine à miner, celle qu'on cache ──
def minage():
    s = fond_bureau("#CDBBDD", "#A3B4D2") + fenetre("pierres_de_lune.exe", 90, 40, 1100, 590, "#9C7F8E")
    s += boite(120, 122, 660, 300, 24, "#FBF4EC") + gauche("Cours de la pierre de lune", 146, 166, 24)
    pts = [(150, 380), (230, 352), (300, 366), (380, 300), (450, 322), (530, 250), (610, 272), (680, 200), (750, 214)]
    s += plein("M" + " L".join(f"{x},{y}" for x, y in pts) + " L750,400 L150,400Z", "#E2D6EC") + trait("M" + " L".join(f"{x},{y}" for x, y in pts), "#A892BC", 7) + "".join(rond(x, y, 7, "#FFFBF4") for x, y in pts)
    s += boite(800, 122, 360, 300, 24, "#F4F8F0") + texte("Gagné ce jour", 980, 172, 26, TRAIT) + texte("+ 310", 980, 268, 76, "#7FA57F") + texte("Électricité : - 190", 980, 330, 22, "#C97C7C") + texte("Discrétion", 980, 374, 20, TRAIT) + jauge(850, 386, 260, .35, "#EBA893", 18)
    for i in range(4):
        x = 120 + i * 262
        s += boite(x, 444, 246, 156, 20, "#FFF8E8") + texte(f"Carte {i+1}", x + 123, 482, 24) + texte(f"{61+i*5} °C", x + 123, 530, 34, "#C97C7C" if i == 3 else ENCRE) + jauge(x + 30, 552, 186, .6 + i * .1, "#EBA893" if i == 3 else "#A3C8C2", 18)
    return s + barre_taches()


# ── les jeux (inventés) ──
def hud_jeu(vies=3, score="1 240"):
    return "".join(ic_coeur(52 + i * 46, 50, 19, "#E9849A" if i < vies else "#E4D5D8") for i in range(3)) + boite(1060, 24, 190, 52, 26, "#FFFBF4") + etoile(1092, 50, 18) + texte(score, 1172, 61, 28)


def perso(x, y, col="#F2BFD0", k=1.0):
    s = f'<ellipse cx="{x}" cy="{y+4}" rx="{30*k}" ry="{8*k}" fill="#7A5866" opacity=".18"/>' + boite(x - 26 * k, y - 58 * k, 52 * k, 58 * k, 22 * k, col)
    s += "".join(rond(x + a * 18 * k, y - 60 * k, 11 * k, col) for a in (-1, 1)) + "".join(rond(x + a * 10 * k, y - 36 * k, 4 * k, ENCRE, 0) for a in (-1, 1))
    return s + trait(f"M{x-8*k},{y-22*k} Q{x},{y-14*k} {x+8*k},{y-22*k}", ENCRE, 3.5 * k)


def nuage_plateforme(x, y, l):
    return "".join(f'<circle cx="{x+26+i*40}" cy="{y+18}" r="30" fill="#FFF8F0"/>' for i in range(max(1, int(l // 40)))) + boite(x, y, l, 40, 20, "#FFF8F0", 0)


def scene_nuages(x, y, l, h):
    return f'<g transform="translate({x} {y}) scale({l/720} {h/300})">' + "".join(nuage_plateforme(a, b, c) for a, b, c in ((40, 200, 180), (300, 150, 140), (500, 210, 170))) + perso(360, 148) + etoile(430, 90, 22) + etoile(580, 130, 18) + "</g>"


def jeu_nuages():
    s = '<rect width="1280" height="720" fill="#C9E0EA"/><rect y="420" width="1280" height="300" fill="#DCE8F2"/>' + rond(1040, 180, 80, "#FCE7B4", 0)
    for a, b, l in ((60, 560, 300), (440, 470, 240), (760, 380, 200), (1010, 510, 240), (260, 300, 160)):
        s += nuage_plateforme(a, b, l)
    s += "".join(etoile(x, y, 24) for x, y in ((320, 250), (560, 420), (860, 320), (1120, 450))) + perso(540, 466, "#F2BFD0", 1.5) + perso(860, 376, "#C2E6DC", 1.1)
    return s + hud_jeu(2, "3 580") + texte("Royaume des Nuages", 640, 62, 34, "#FFFBF4", None, T, 7)


def jeu_course():
    s = '<rect width="1280" height="720" fill="#FBE6D4"/>' + rond(640, 300, 110, "#F8CFB4", 0) + plein("M0,330 Q320,240 640,330 T1280,320 V720 H0Z", "#C8DDBF")
    s += plein("M560,320 H720 L1120,720 H160Z", "#B8A6B2") + "".join(plein(f"M{640-w},{y} h{w*2} l{w*.3},{h} h{-w*2.6}Z", "#FFF8F0") for y, w, h in ((350, 4, 24), (410, 6, 40), (500, 10, 60), (620, 16, 80)))

    def auto(x, y, col, k):
        return boite(x - 70 * k, y - 50 * k, 140 * k, 60 * k, 24 * k, col) + boite(x - 42 * k, y - 86 * k, 84 * k, 48 * k, 20 * k, "#C9E0EA") + rond(x - 50 * k, y + 8 * k, 18 * k, "#7A5866", 0) + rond(x + 50 * k, y + 8 * k, 18 * k, "#7A5866", 0) + rond(x - 46 * k, y - 22 * k, 8 * k, "#FBE3A6", 0) + rond(x + 46 * k, y - 22 * k, 8 * k, "#FBE3A6", 0)
    s += auto(540, 440, "#A3C8C2", .6) + auto(780, 500, "#CDBBDD", .8) + auto(610, 630, "#E9A99C", 1.5)
    return s + boite(40, 30, 240, 110, 30, "#FFFBF4") + gauche("Tour 2 / 3", 68, 76, 28) + gauche("1:12", 68, 118, 34) + boite(1000, 30, 240, 110, 30, "#FFFBF4") + texte("2e", 1120, 106, 66) + texte("Podium Turbo", 640, 80, 38, "#FFFBF4", None, T, 8)


def jeu_duel():
    s = '<rect width="1280" height="720" fill="#E4D5EC"/><rect y="520" width="1280" height="200" fill="#E0BC96"/>' + "".join(trait(f"M{i*160},520 L{i*160-60},720", "#C4987A", 4) for i in range(10))
    s += "".join(rond(90 + i * 118, 470, 44, ("#F8CFB4", "#C2E6DC", "#CDBBDD", "#FBE3A6")[i % 4], 0) for i in range(11))
    s += perso(440, 600, "#F2BFD0", 3.2) + perso(850, 600, "#C2E6DC", 3.2) + etoile(648, 450, 58) + etoile(588, 400, 22) + etoile(716, 388, 28)
    s += gauche("Mina", 70, 74, 28) + jauge(70, 90, 460, .72, "#E9A99C", 34) + droite("Théo", 1210, 74, 28) + jauge(750, 90, 460, .38, "#A3C8C2", 34) + rond(640, 96, 52, "#FFFBF4", 4) + texte("47", 640, 112, 44)
    return s + texte("DUEL DE COUSSINS", 640, 206, 46, "#FFFBF4", None, T, 9)


def jeu_batisseurs():
    s = '<rect width="1280" height="720" fill="#D6EAF0"/>' + rond(150, 140, 70, "#FCE7B4", 0)
    cols = {"h": "#B4D0AC", "t": "#E0BC96", "p": "#D6CDCB", "b": "#D8A878", "r": "#E9A99C", "v": "#C9E0EA"}
    carte = ["................", "................", ".........rr.....", "........rrrr....", "..hh....bvbb....", ".hhhh...bbbb....", "hhhhhh..bbbb..hh", "tttttthhhhhhhhtt", "ttpttttttttpttt" + "t"]
    for j, ligne in enumerate(carte):
        for i, c in enumerate(ligne):
            if c != ".":
                s += boite(i * 80 + 1, j * 70 + 91, 78, 68, 12, cols[c], 2.5)
    s += perso(440, 512, "#F2BFD0", 1.4)
    for i, c in enumerate("htpbrv"):
        x = 400 + i * 82
        s += boite(x, 626, 74, 74, 18, "#FFFBF4", 5 if i == 3 else 2.5) + boite(x + 14, 640, 46, 46, 10, cols[c], 2)
    return s + hud_jeu(3, "512") + texte("Bâtisseurs", 640, 66, 38, "#FFFBF4", None, T, 8)


def oups():
    s = '<rect width="1280" height="720" fill="#C9D3E8"/>' + rond(640, 240, 110, "#FFFBF4", 5)
    s += "".join(trait(f"M{640+a*40-12},{210} l24,24 M{640+a*40+12},{210} l-24,24", ENCRE, 7) for a in (-1, 1)) + trait("M606,296 Q640,266 674,296", ENCRE, 7)
    s += texte("Oups, ce poste fait dodo.", 640, 440, 50) + texte("Appelez le technicien pour le réveiller.", 640, 496, 30, TRAIT)
    return s + jauge(440, 540, 400, .38, "#A3C8C2", 30) + texte("38 %", 640, 616, 28)


# ── le supermarché : la commande, la caisse et le terminal de paiement ──
def sm_marche():
    s = fond_bureau("#E4F0E4", "#FBEFDB") + fenetre("Le Marché - commandes du magasin", 40, 20, 1200, 612, "#93BFA6")
    for i, (mot, on) in enumerate((("Produits", True), ("Licences", False), ("Mobilier", False), ("Gestion", False), ("Magasin", False))):
        s += bouton_doux(66, 106 + i * 66, 180, mot, "#E9A99C" if on else "#C2D8C0", 50, 22)
    for n, (nom, prix, col) in enumerate((("Céréales", "3,20", "#F2D29C"), ("Pain de mie", "1,60", "#E4B47C"), ("Pâtes", "1,10", "#A0B6D2"), ("Café", "4,80", "#B89A88"), ("Huile", "2,90", "#E8D27A"), ("Sucre", "1,40", "#F2BFD0"))):
        x, y = 268 + (n % 3) * 218, 104 + (n // 3) * 256
        s += boite(x, y, 202, 242, 22, "#FFFBF4") + boite(x + 66, y + 22, 70, 100, 12, col) + boite(x + 78, y + 50, 46, 40, 8, "#FFFBF4", 2) + texte(nom, x + 101, y + 156, 23, ENCRE, 182)
        s += piece(x + 62, y + 184) + texte(prix, x + 120, y + 193, 27) + bouton_doux(x + 38, y + 204, 126, "AJOUTER", "#B4D0AC", 30, 17)
    s += boite(928, 104, 288, 498, 22, "#FFF8E8") + texte("Panier", 1072, 146, 30)
    for i, (nom, prix) in enumerate((("Céréales x8", "25,60"), ("Pâtes x12", "13,20"), ("Lait x6", "7,80"))):
        y = 168 + i * 66
        s += boite(946, y, 252, 56, 16, "#FFFBF4", 2) + gauche(nom, 962, y + 36, 21, ENCRE, 150) + droite(prix, 1182, y + 36, 23)
    s += trait("M950,388 H1194", T, 3) + gauche("Total", 956, 436, 28) + droite("46,60", 1190, 438, 36) + gauche("Livré sur le trottoir", 956, 488, 20, TRAIT) + bouton_doux(956, 520, 232, "COMMANDER", "#E9A99C", 58, 26)
    return s


def sm_caisse():
    s = '<rect width="1280" height="720" fill="#E4F0E4"/>' + boite(20, 20, 1240, 90, 28, "#93BFA6") + texte("CAISSE 1", 150, 82, 44, "#FFFBF4", None, T, 6) + texte("Merci de votre visite", 1000, 80, 30, "#FFFBF4", None, T, 5)
    s += boite(20, 130, 800, 570, 28, "#FFFBF4")
    for i, (nom, prix) in enumerate((("Lait", "1,60"), ("Céréales", "3,90"), ("Pomme x4", "2,20"), ("Lessive", "6,40"), ("Chocolat", "1,80"))):
        y = 154 + i * 96
        s += boite(44, y, 752, 82, 20, "#FFF8E8" if i % 2 else "#F6EFE6", 2) + gauche(nom, 72, y + 56, 40) + droite(prix, 768, y + 58, 44)
    s += boite(840, 130, 420, 300, 28, "#FFF8E8") + texte("TOTAL", 1050, 206, 40) + texte("15,90", 1050, 350, 130)
    return s + bouton_doux(840, 460, 420, "CARTE", "#A0B6D2", 110, 48) + bouton_doux(840, 590, 420, "ESPÈCES", "#B4D0AC", 110, 48)


def sm_tpe():
    s = '<rect width="1280" height="720" fill="#6E6A82"/>' + boite(240, 30, 800, 190, 30, "#E4F0E4", 6) + texte("15,90", 640, 172, 130)
    for i, k in enumerate(("1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK")):
        x, y = 240 + (i % 3) * 272, 250 + (i // 3) * 116
        s += boite(x, y, 256, 100, 26, "#E9A99C" if k == "C" else "#B4D0AC" if k == "OK" else "#FFFBF4", 5) + texte(k, x + 128, y + 72, 58)
    return s


# l'ordre compte : le moteur 3D range les écrans dans une mosaïque à cette place
ECRANS_PC = [("bureau", bureau, "Bureau"), ("gerance", gerance, "Gérance des postes"), ("colibri", colibri, "Boutique Colibri"), ("banque", banque, "Banque"),
             ("ludotheque", jeux_boutique, "Ludothèque"), ("courrier", courrier, "Courrier"), ("session", session, "Poste client"), ("minage", minage, "Minage caché"),
             ("jeu_nuages", jeu_nuages, "Royaume des Nuages"), ("jeu_course", jeu_course, "Podium Turbo"), ("jeu_duel", jeu_duel, "Duel de coussins"), ("jeu_batisseurs", jeu_batisseurs, "Bâtisseurs"),
             ("oups", oups, "Poste en panne"), ("sm_marche", sm_marche, "Supermarché : commandes"), ("sm_caisse", sm_caisse, "Supermarché : caisse"), ("sm_tpe", sm_tpe, "Supermarché : terminal de paiement")]

if __name__ == "__main__":
    os.makedirs(PC, exist_ok=True)
    for nom, dessin, titre in ECRANS_PC:
        chemin = os.path.join(PC, nom + ".svg")
        ecrire(chemin, CAFE_STYLE + dessin(), (0, 0, L, H), titre)
        svg = adoucir(open(chemin).read())
        open(chemin, "w").write(svg)
    print(len(ECRANS_PC), "écrans de PC")
