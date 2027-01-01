#!/usr/bin/env python3
"""L'interface du supermarché (-aurore-), en SVG animés, dans la même famille que le cybercafé.

    python3 supermarche.py chemin/vers/Fredoka-SemiBold.ttf"""
import os
from ecrans_pc import *

SM = os.path.join(ICI, "supermarche")
VERT_SM, MENTHE, PECHE, CIEL, BEURRE = "#93BFA6", "#C2D8C0", "#E9A99C", "#A0B6D2", "#FBE7B4"
VOILE = '<rect width="1280" height="720" fill="#5C4C5C" opacity=".35"/>'


# ── les pictos des produits et des rayons (centrés en x, y ; environ 80 × 80) ──
def _boite_(x, y, col, l=46, h=66):
    return boite(x - l / 2, y - h / 2, l, h, 8, col) + boite(x - l / 2 + 8, y - 12, l - 16, 24, 6, "#FFFBF4", 2)


def _bouteille(x, y, col, bouchon="#E9A99C"):
    return forme(f"M{x-8},{y-34} H{x+8} V{y-22} Q{x+20},{y-14} {x+20},{y} V{y+30} Q{x+20},{y+36} {x+14},{y+36} H{x-14} Q{x-20},{y+36} {x-20},{y+30} V{y} Q{x-20},{y-14} {x-8},{y-22}Z", col, 3) + rect(x - 10, y - 42, 20, 10, 3, bouchon, 2.5) + boite(x - 18, y + 2, 36, 18, 4, "#FFFBF4", 2)


def p_cereales(x, y): return _boite_(x, y, "#F2D29C") + "".join(rond(x + a, y + b, 5, "#E4B47C", 1.5) for a, b in ((-8, -2), (6, 2), (-1, 6)))
def p_pates(x, y): return _boite_(x, y, CIEL) + trait(f"M{x-12},{y-4} q12,14 24,0 M{x-12},{y+5} q12,14 24,0", "#F2D29C", 3)
def p_farine(x, y): return forme(f"M{x-24},{y+34} V{y-18} L{x-16},{y-32} H{x+16} L{x+24},{y-18} V{y+34}Z", "#F6EFE6", 3) + rect(x - 14, y - 4, 28, 20, 5, PECHE, 2)
def p_sucre(x, y): return _boite_(x, y, "#F2BFD0", 50, 58) + boite(x - 7, y - 7, 14, 14, 3, "#FFFBF4", 2)
def p_cafe(x, y): return _boite_(x, y, "#B89A88") + rond(x, y, 7, "#8A6450", 2)
def p_huile(x, y): return _bouteille(x, y, "#E8D27A", VERT_SM)
def p_pain(x, y): return forme(f"M{x-32},{y-8} Q{x-30},{y-30} {x},{y-26} Q{x+30},{y-30} {x+32},{y-8} Q{x+26},{y-4} {x+26},{y+2} V{y+28} H{x-26} V{y+2} Q{x-26},{y-4} {x-32},{y-8}Z", "#E8B87C", 3.5) + boite(x - 15, y - 2, 30, 20, 6, "#FBE7B4", 2)
def p_confiture(x, y): return boite(x - 24, y - 20, 48, 52, 14, "#E08890") + rect(x - 20, y - 34, 40, 14, 5, "#F2DCA4", 2.5) + boite(x - 15, y - 6, 30, 22, 6, "#FFFBF4", 2)
def p_eau(x, y): return _bouteille(x, y, "#BCE0F0", "#7EA9E0")
def p_soda(x, y): return boite(x - 20, y - 30, 40, 62, 9, PECHE) + rect(x - 16, y - 36, 32, 8, 3, "#C9C6D2", 2) + trait(f"M{x-18},{y+4} q18,-14 36,0", "#FFFBF4", 5)
def p_jus(x, y): return forme(f"M{x-22},{y+34} V{y-20} L{x},{y-36} L{x+22},{y-20} V{y+34}Z", "#F8CFB4", 3) + rond(x, y + 6, 11, "#F2A848", 2)
def p_lait(x, y): return forme(f"M{x-22},{y+34} V{y-18} L{x-12},{y-34} H{x+12} L{x+22},{y-18} V{y+34}Z", "#F6F4EE", 3) + rect(x - 22, y - 2, 44, 20, 0, CIEL, 2)
def p_oeufs(x, y): return boite(x - 34, y, 68, 28, 10, "#D8C4A8") + "".join(f'<ellipse cx="{x+a}" cy="{y-4}" rx="10" ry="13" fill="#FBEFDB" stroke="{T}" stroke-width="2.5"/>' for a in (-21, 0, 21))
def p_fromage(x, y): return forme(f"M{x-32},{y+22} V{y-6} L{x+30},{y-26} L{x+32},{y+22}Z", "#F7D482", 3.5) + "".join(rond(x + a, y + b, r, "#E8B85C", 1.5) for a, b, r in ((-14, 8, 6), (10, -4, 5), (14, 12, 4)))
def p_yaourt(x, y): return forme(f"M{x-22},{y-16} H{x+22} L{x+15},{y+30} H{x-15}Z", "#F6F4EE", 3) + rect(x - 25, y - 24, 50, 10, 4, "#C6B2EC", 2.5) + ic_coeur(x, y + 6, 8, "#F2BFD0")
def p_viande(x, y): return boite(x - 34, y - 20, 68, 48, 12, "#F6F4EE") + f'<ellipse cx="{x}" cy="{y+4}" rx="24" ry="17" fill="#E08890" stroke="{T}" stroke-width="2.5"/>' + trait(f"M{x-12},{y+2} q12,-8 24,2", "#FFFBF4", 4)
def p_pizza(x, y): return rond(x, y, 32, "#E8B87C", 3.5) + rond(x, y, 23, "#F7D482", 2) + "".join(rond(x + a, y + b, 6, "#E0584C", 1.5) for a, b in ((-9, -8), (10, -4), (-2, 11)))
def p_frites(x, y): return "".join(rect(x - 20 + i * 9, y - 32 + (i % 2) * 7, 8, 34, 3, "#F7D482", 2) for i in range(5)) + forme(f"M{x-26},{y-8} H{x+26} L{x+18},{y+34} H{x-18}Z", PECHE, 3)
def p_glace(x, y): return rond(x, y - 14, 18, "#F2BFD0", 3) + forme(f"M{x-17},{y-6} H{x+17} L{x},{y+36}Z", "#E8B87C", 3)
def p_papier(x, y): return "".join(boite(x + a - 20, y - 24, 40, 54, 18, "#F6F4EE") + rond(x + a, y - 14, 7, "#D8C4A8", 2) for a in (-14, 16))
def p_lessive(x, y): return forme(f"M{x-24},{y+34} V{y-20} Q{x-24},{y-32} {x-10},{y-32} H{x+8} L{x+24},{y-14} V{y+34}Z", CIEL, 3.5) + rect(x - 14, y - 40, 18, 9, 3, PECHE, 2.5) + rond(x, y + 8, 13, "#FFFBF4", 2)
def p_shampoing(x, y): return boite(x - 18, y - 22, 36, 56, 14, "#C6B2EC") + rect(x - 7, y - 36, 14, 16, 3, "#FFFBF4", 2.5) + boite(x - 11, y - 4, 22, 24, 8, "#FFFBF4", 2)
def p_savon(x, y): return boite(x - 30, y - 10, 60, 34, 16, "#C2E6DC") + "".join(rond(x + a, y + b, r, "#FFFBF4", 2) for a, b, r in ((-12, -22, 9), (8, -28, 6), (18, -16, 5)))
def p_pomme(x, y): return rond(x, y + 4, 27, "#E0584C", 3.5) + trait(f"M{x},{y-22} q0,-10 8,-14", "#8A6450", 4) + f'<ellipse cx="{x+15}" cy="{y-28}" rx="10" ry="5" fill="#A8C858" stroke="{T}" stroke-width="2"/>'
def p_banane(x, y): return forme(f"M{x-32},{y-14} Q{x-10},{y+36} {x+32},{y+10} Q{x+36},{y+18} {x+30},{y+24} Q{x-14},{y+50} {x-36},{y-12}Z", "#F7D482", 3.5)
def p_carotte(x, y): return forme(f"M{x-14},{y-12} Q{x},{y-20} {x+14},{y-12} L{x+2},{y+36} H{x-2}Z", "#F2A848", 3) + trait(f"M{x},{y-16} l-10,-18 M{x},{y-16} v-22 M{x},{y-16} l10,-18", "#8CCB8A", 5)
def p_chips(x, y): return forme(f"M{x-24},{y-30} H{x+24} L{x+20},{y} L{x+26},{y+32} H{x-26} L{x-20},{y}Z", "#F7D482", 3) + f'<ellipse cx="{x}" cy="{y+4}" rx="15" ry="11" fill="#FBEFDB" stroke="{T}" stroke-width="2"/>'
def p_chocolat(x, y): return boite(x - 22, y - 34, 44, 68, 6, "#8A6450") + "".join(trait(f"M{x-22},{y-34+i*17} h44", "#6E5046", 3) for i in (1, 2, 3)) + boite(x - 22, y + 4, 44, 30, 4, "#C6B2EC", 2.5)


PRODUITS = [("cereales", p_cereales, "Céréales"), ("pates", p_pates, "Pâtes"), ("farine", p_farine, "Farine"), ("sucre", p_sucre, "Sucre"), ("cafe", p_cafe, "Café"), ("huile", p_huile, "Huile"),
            ("pain_de_mie", p_pain, "Pain de mie"), ("confiture", p_confiture, "Confiture"), ("chips", p_chips, "Chips"), ("chocolat", p_chocolat, "Chocolat"), ("eau", p_eau, "Eau"), ("soda", p_soda, "Soda"),
            ("jus", p_jus, "Jus"), ("lait", p_lait, "Lait"), ("oeufs", p_oeufs, "Œufs"), ("fromage", p_fromage, "Fromage"), ("yaourt", p_yaourt, "Yaourt"), ("viande", p_viande, "Viande"),
            ("pizza", p_pizza, "Pizza"), ("frites", p_frites, "Frites"), ("glace", p_glace, "Glace"), ("papier_toilette", p_papier, "Papier toilette"), ("lessive", p_lessive, "Lessive"), ("shampoing", p_shampoing, "Shampoing"),
            ("savon", p_savon, "Savon"), ("pomme", p_pomme, "Pommes"), ("banane", p_banane, "Bananes"), ("carotte", p_carotte, "Carottes")]
LICENCES = [("Épicerie", p_cereales, True, ""), ("Boissons", p_soda, True, ""), ("Produits laitiers", p_lait, False, "450"), ("Viandes", p_viande, False, "900"),
            ("Surgelés", p_glace, False, "1 200"), ("Entretien", p_lessive, False, "600"), ("Fruits et légumes", p_pomme, False, "750"), ("Hygiène", p_shampoing, False, "500")]


def logo_marche(cx, cy, k=1.0):
    s = forme(f"M{cx-210},{cy-20} Q{cx},{cy-150} {cx+210},{cy-20} V{cy+80} Q{cx},{cy+112} {cx-210},{cy+80}Z", VERT_SM, 6)
    for i in range(7):
        x = cx - 210 + i * 60
        s += forme(f"M{x},{cy+78} h60 v14 a30,26 0 0 1 -60,0Z", "#FFFBF4" if i % 2 else PECHE, 4)
    s += texte("aurore", cx, cy + 4, 104, "#FFFBF4", None, T, 12) + texte("MARCHÉ", cx, cy + 58, 50, BEURRE, None, T, 8)
    s += anime(p_pomme(cx - 122, cy - 88), "balance", cx - 122, cy - 88) + anime(p_pain(cx, cy - 112), "respire", cx, cy - 112) + anime(p_lait(cx + 122, cy - 88), "balance", cx + 122, cy - 88)
    return f'<g transform="translate({cx} {cy}) scale({k}) translate({-cx} {-cy})">{s}</g>'


def touche(x, y, k, mot):
    l = max(58, largeur(k, 24) + 30)
    return boite(x, y, l + largeur(mot, 24) + 34, 58, 29, "#FFFBF4") + boite(x + 5, y + 5, l, 48, 14, BEURRE) + texte(k, x + 5 + l / 2, y + 38, 24) + gauche(mot, x + l + 16, y + 38, 24)


def hud():
    s = boite(24, 20, 300, 78, 39, "#FFFBF4", 4) + ic_soleil(66, 59) + gauche("Mardi", 104, 54, 28) + gauche("14:30 · jour 12", 104, 84, 22, TRAIT) + ic_horloge(280, 59)
    s += boite(342, 34, 190, 50, 25, "#FFFBF4", 3.5) + piece(368, 59) + texte("1 245,80", 458, 68, 26)
    s += boite(962, 20, 294, 78, 39, "#FFFBF4", 4) + gauche("Magasin niv. 3", 988, 54, 26) + jauge(988, 66, 240, .62, "#8CCB8A", 18)
    s += boite(1000, 112, 256, 58, 29, VERT_SM, 4) + texte("OUVERT", 1110, 152, 30, "#FFFBF4", None, T, 6) + anime(rond(1226, 141, 14, BEURRE, 3), "respire", 1226, 141)
    # le réticule et la bulle de l'objet visé
    s += f'<circle cx="640" cy="360" r="5" fill="#FFF" stroke="{TRAIT}" stroke-width="2.5"/><circle cx="640" cy="360" r="20" fill="none" stroke="#FFF" stroke-width="2" opacity=".6"/>'
    s += boite(676, 300, 220, 60, 30, "#FFFBF4") + texte("Carton de pâtes", 786, 339, 23, ENCRE, 196)
    x = 24
    for k, mot in (("E", "Ouvrir"), ("Clic", "Prendre"), ("R", "Poser"), ("G", "Jeter"), ("F", "Prix")):
        s += touche(x, 640, k, mot)
        x += max(58, largeur(k, 24) + 30) + largeur(mot, 24) + 50
    return s + boite(1080, 636, 176, 66, 22, "#FFFBF4") + p_pates(1118, 669) + texte("x12", 1200, 682, 34)


def fen(titre, actif):
    s = fond_bureau("#E4F0E4", "#FBEFDB") + fenetre(titre, 40, 20, 1200, 680, VERT_SM)
    for i, mot in enumerate(("Produits", "Licences", "Mobilier", "Gestion", "Magasin")):
        s += bouton_doux(66, 106 + i * 66, 180, mot, PECHE if mot == actif else MENTHE, 50, 22)
    return s + boite(66, 610, 180, 60, 30, BEURRE) + piece(96, 640) + texte("1 245,80", 172, 650, 25)


def carte(x, y, l, h, titre, dessin, prix=None, mot="ACHETER", fond=MENTHE):
    s = boite(x, y, l, h, 22, "#FFFBF4") + dessin(x + l / 2, y + 66) + texte(titre, x + l / 2, y + 140, 23, ENCRE, l - 16)
    if prix:
        s += piece(x + l / 2 - 40, y + 168) + texte(prix, x + l / 2 + 18, y + 178, 27)
    return s + bouton_doux(x + 24, y + h - 50, l - 48, mot, fond, 34, 18)


def licences_sm():
    s = fen("Licences de vente", "Licences")
    for n, (nom, dessin, acquise, prix) in enumerate(LICENCES):
        x, y = 268 + (n % 4) * 240, 104 + (n // 4) * 290
        s += carte(x, y, 224, 270, nom, dessin, None if acquise else prix, "OBTENUE" if acquise else "ACHETER", "#8CCB8A" if acquise else PECHE)
    return s


def m_etagere(x, y): return "".join(boite(x - 36, y - 30 + i * 24, 72, 8, 3, "#E3BE94", 2.5) for i in range(3)) + trait(f"M{x-34},{y-36} V{y+30} M{x+34},{y-36} V{y+30}", VERT_SM, 7)
def m_frigo(x, y): return boite(x - 30, y - 40, 60, 78, 8, CIEL) + boite(x - 23, y - 32, 46, 60, 5, "#E4F4FA", 2) + trait(f"M{x+14},{y-6} v18", T, 4)
def m_congel(x, y): return boite(x - 40, y - 10, 80, 42, 10, "#F6F4EE") + boite(x - 34, y - 16, 68, 14, 6, CIEL, 2.5)
def m_caisse(x, y): return boite(x - 40, y, 80, 32, 8, VERT_SM) + boite(x + 4, y - 30, 34, 26, 5, "#6E6A82", 2.5) + boite(x - 36, y - 8, 36, 10, 4, "#6E6A82", 2)
def m_agrandir(x, y): return boite(x - 30, y - 20, 44, 44, 6, BEURRE) + trait(f"M{x+20},{y-34} h18 v18 M{x+38},{y-34} l-22,22", T, 5)
def m_reserve(x, y): return boite(x - 34, y + 4, 34, 30, 5, "#D3A676") + boite(x + 2, y + 4, 34, 30, 5, "#D3A676") + boite(x - 16, y - 28, 34, 30, 5, "#E4BE8E")


def mobilier():
    s = fen("Mobilier et extensions", "Mobilier")
    for n, (nom, dessin, prix) in enumerate((("Étagère simple", m_etagere, "80"), ("Réfrigérateur", m_frigo, "320"), ("Congélateur", m_congel, "380"), ("Caisse", m_caisse, "450"),
                                              ("Rack de réserve", m_etagere, "120"), ("Extension du magasin", m_agrandir, "1 500"), ("Entrepôt voisin", m_reserve, "900"), ("Caisse automatique", m_caisse, "1 200"))):
        s += carte(268 + (n % 4) * 240, 104 + (n // 4) * 290, 224, 270, nom, dessin, prix)
    return s


def gestion():
    s = fen("Gestion", "Gestion")
    s += boite(268, 104, 470, 300, 22, "#FFF8E8") + texte("Factures", 503, 148, 30)
    for i, (nom, prix, paye) in enumerate((("Loyer", "180,00", False), ("Électricité", "62,40", False), ("Salaires", "210,00", True))):
        y = 170 + i * 72
        s += boite(286, y, 434, 60, 18, "#FFFBF4", 2) + gauche(nom, 306, y + 40, 24) + droite(prix, 590, y + 40, 26) + bouton_doux(608, y + 12, 98, "PAYÉ" if paye else "PAYER", "#8CCB8A" if paye else PECHE, 34, 17)
    s += boite(754, 104, 462, 300, 22, "#FFF8E8") + texte("Banque", 985, 148, 30) + gauche("Emprunt en cours", 778, 200, 23, TRAIT) + droite("750,00", 1192, 202, 30)
    s += jauge(778, 218, 414, .35, CIEL) + gauche("Mensualité : 45,00 par jour", 778, 278, 21, TRAIT) + bouton_doux(778, 306, 200, "EMPRUNTER", CIEL, 52, 21) + bouton_doux(992, 306, 200, "REMBOURSER", MENTHE, 52, 21)
    s += boite(268, 420, 948, 256, 22, "#FFF8E8") + texte("Recrutement", 742, 462, 30)
    for i, (nom, role, sal, pris) in enumerate((("Mina", "Caissière", "60", True), ("Théo", "Caissier", "55", False), ("Lou", "Réassort", "50", False), ("Sami", "Réassort", "52", False))):
        x = 286 + i * 230
        s += boite(x, 480, 218, 180, 20, "#FFFBF4", 2) + rond(x + 42, 522, 26, ["#F2BFD0", "#C2E6DC", "#F2D29C", "#CDBBDD"][i], 2.5) + gauche(nom, x + 80, 516, 24) + gauche(role, x + 80, 544, 18, TRAIT, 126)
        s += texte(sal + " par jour", x + 109, 588, 21) + bouton_doux(x + 24, 604, 170, "RENVOYER" if pris else "EMBAUCHER", PECHE if pris else "#8CCB8A", 40, 18)
    return s


def magasin():
    s = fen("Mon magasin", "Magasin")
    s += gauche("Nom du magasin", 280, 136, 26) + boite(268, 154, 500, 68, 20, "#FFFBF4", 4) + gauche("aurore marché", 292, 200, 34) + anime(rect(548, 168, 4, 40, 2, ENCRE, 0, "none"), "cligne", 550, 188)
    for j, (titre, y) in enumerate((("Couleur de l'enseigne", 272), ("Couleur des murs", 400))):
        s += gauche(titre, 280, y, 26)
        for i, c in enumerate((VERT_SM, PECHE, CIEL, "#CDBBDD", BEURRE, "#F2BFD0")):
            s += rond(304 + i * 78, y + 48, 30, c, 7 if i == j else 3)
    s += boite(808, 130, 408, 420, 26, "#E4F0E4") + logo_marche(1012, 340, .72)
    return s + bouton_doux(268, 590, 300, "ENREGISTRER", "#8CCB8A", 64, 28)


def prix():
    s = VOILE + boite(360, 110, 560, 544, 40, "#FFFBF4", 5) + texte("Fixer le prix", 640, 172, 40) + boite(420, 200, 120, 120, 24, MENTHE) + p_cereales(480, 260)
    s += gauche("Céréales", 566, 244, 34) + gauche("En rayon : 12", 566, 286, 22, TRAIT)
    for i, (nom, v) in enumerate((("Prix d'achat", "2,10"), ("Prix du marché", "3,20"))):
        s += boite(396, 344 + i * 58, 488, 48, 16, "#F6EFE6", 2) + gauche(nom, 416, 377 + i * 58, 23) + droite(v, 862, 378 + i * 58, 27)
    s += bouton_doux(396, 470, 68, "−", CIEL, 60, 40) + boite(476, 466, 328, 70, 22, "#FFFBF4", 5) + texte("3,50", 640, 516, 44) + bouton_doux(816, 470, 68, "+", CIEL, 60, 40)
    return s + texte("+ 67 % de marge", 640, 562, 22, "#5E9C6E") + bouton_doux(520, 576, 240, "VALIDER", "#8CCB8A", 58, 28)


def tpe():
    s = VOILE + boite(430, 40, 420, 640, 50, "#8E86A8", 6) + boite(466, 74, 348, 140, 22, "#E4F0E4", 4) + texte("À saisir : 15,90", 640, 110, 22, TRAIT) + texte("15,90", 640, 188, 70)
    for i, k in enumerate(("1", "2", "3", "4", "5", "6", "7", "8", "9", ",", "0", "⌫")):
        x, y = 466 + (i % 3) * 120, 234 + (i // 3) * 88
        s += boite(x, y, 108, 76, 20, "#FFFBF4", 4) + texte("<" if k == "⌫" else k, x + 54, y + 53, 40)
    return s + bouton_doux(466, 594, 168, "ANNULER", PECHE, 60, 24) + bouton_doux(646, 594, 168, "VALIDER", "#8CCB8A", 60, 24)


def billet(x, y, v, col):
    return boite(x, y, 150, 76, 12, col) + rond(x + 75, y + 38, 26, "#FFFBF4", 2) + texte(v, x + 75, y + 48, 28)


def monnaie_rendue():
    s = VOILE + boite(140, 60, 1000, 600, 40, "#FFFBF4", 5) + texte("Rendre la monnaie", 640, 122, 40)
    for i, (nom, v, fond) in enumerate((("Total", "15,90", "#F6EFE6"), ("Reçu", "20,00", "#F6EFE6"), ("À rendre", "4,10", BEURRE), ("Dans la main", "4,00", MENTHE))):
        x = 176 + i * 236
        s += boite(x, 148, 220, 100, 22, fond) + texte(nom, x + 110, 184, 22, TRAIT) + texte(v, x + 110, 232, 40)
    for i, (v, col) in enumerate((("5", "#B4D4EC"), ("10", "#F2C9D2"), ("20", "#C2D8C0"), ("50", "#F8CFB4"), ("100", "#CDBBDD"))):
        s += billet(182 + i * 188, 290, v, col)
    for i, v in enumerate(("2", "1", "50c", "20c", "10c", "5c", "1c")):
        x = 222 + i * 139
        s += rond(x, 450, 50 - i * 3, "#F7D482" if i < 5 else "#E4A87C", 4) + texte(v, x, 461, 30)
    return s + bouton_doux(340, 560, 250, "REPRENDRE", PECHE, 64, 26) + bouton_doux(690, 560, 250, "ENCAISSER", "#8CCB8A", 64, 26)


def bilan_sm():
    s = VOILE + boite(250, 40, 780, 640, 40, "#FFFBF4", 5) + texte("Fin de journée · Mardi", 640, 104, 40)
    for i, (nom, v, col) in enumerate((("Ventes", "+ 486,20", "#5E9C6E"), ("Achats de stock", "- 152,00", "#C0645C"), ("Salaires", "- 110,00", "#C0645C"), ("Loyer", "- 60,00", "#C0645C"), ("Électricité", "- 18,40", "#C0645C"))):
        y = 132 + i * 60
        s += boite(290, y, 700, 50, 16, "#F6EFE6" if i % 2 else "#FFF8E8", 2) + gauche(nom, 314, y + 34, 25) + droite(v, 966, y + 35, 28, col)
    s += boite(290, 442, 700, 70, 22, BEURRE) + gauche("Bénéfice", 314, 488, 32) + droite("+ 145,80", 966, 490, 40)
    for x, mot, n, col, bouche in ((440, "contents", "34", "#C2E6DC", "q14,14 28,0"), (780, "mécontents", "3", "#F8CFB4", "q14,-12 28,0")):
        s += rond(x - 60, 562, 30, col, 3) + rond(x - 71, 554, 3.5, ENCRE, 0) + rond(x - 49, 554, 3.5, ENCRE, 0) + trait(f"M{x-74},{572} {bouche}", ENCRE, 4) + gauche(f"{n} {mot}", x - 18, 572, 28)
    return s + bouton_doux(500, 600, 280, "JOUR SUIVANT", "#8CCB8A", 60, 26)


def stock_bas():
    return VOILE.replace(".35", "0") + boite(430, 270, 420, 180, 36, "#FFFBF4", 5) + p_lait(500, 360) + gauche("Stock bas !", 560, 344, 40, "#C0645C") + gauche("Lait : 2 restants", 560, 396, 27) + anime(rond(836, 284, 28, PECHE, 4) + texte("!", 836, 297, 38, "#FFFBF4", None, T, 5), "saute", 836, 284)


def icones():
    s = '<rect width="1280" height="720" fill="#FBF1E8"/>'
    for i, (_, dessin, nom) in enumerate(PRODUITS):
        x, y = 30 + (i % 7) * 176, 24 + (i // 7) * 174
        s += boite(x, y, 162, 160, 26, "#FFFBF4") + dessin(x + 81, y + 70) + texte(nom, x + 81, y + 146, 21, ENCRE, 146)
    return s


ECRANS_SM = {"logo": (lambda: logo_marche(640, 370, 1.9), "Logo Aurore Marché"), "hud": (hud, "En jeu"), "pc_produits": (sm_marche, "PC : commandes"), "pc_licences": (licences_sm, "PC : licences"),
             "pc_mobilier": (mobilier, "PC : mobilier et extensions"), "pc_gestion": (gestion, "PC : factures, banque, recrutement"), "pc_magasin": (magasin, "PC : personnalisation"),
             "prix": (prix, "Fixer un prix"), "tpe": (tpe, "Terminal de paiement"), "monnaie": (monnaie_rendue, "Rendre la monnaie"), "bilan": (bilan_sm, "Bilan du jour"),
             "stock_bas": (stock_bas, "Alerte de stock"), "icones_produits": (icones, "Icônes des produits")}


def sauve(chemin, contenu, cadre, titre):
    ecrire(chemin, CAFE_STYLE + contenu, cadre, titre)
    svg = adoucir(open(chemin).read())
    open(chemin, "w").write(svg)


if __name__ == "__main__":
    os.makedirs(os.path.join(SM, "produits"), exist_ok=True)
    for nom, (dessin, titre) in ECRANS_SM.items():
        sauve(os.path.join(SM, nom + ".svg"), dessin(), (0, 0, L, H), titre)
    for nom, dessin, titre in PRODUITS:   # une icône seule par produit, pour les étiquettes et les racks
        sauve(os.path.join(SM, "produits", nom + ".svg"), dessin(60, 60), (0, 0, 120, 120), titre)
    liste = ", ".join(f'["{n}", "{t}"]' for n, (_, t) in ECRANS_SM.items())
    page = open(os.path.join(SORTIE, "index.html")).read()
    page = page.replace("Interfaces -aurore cybercafe-", "Interfaces -aurore supermarché-").replace("../../chibi-toy/cybercafe.html", "../../chibi-toy/supermarche.html").replace("../../chibi-toy/cybercafe-personnages.html", "../../chibi-toy/supermarche-personnages.html")
    debut, fin = page.index("of [[") + 3, page.index("])\n    document")
    open(os.path.join(SM, "index.html"), "w").write(page[:debut] + "[" + liste + page[fin:])
    print(len(ECRANS_SM), "écrans et", len(PRODUITS), "icônes")
