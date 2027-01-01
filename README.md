# Projet Synapse

Bibliothèque 3D WebGL2 autonome et réutilisable, extraite d'Agora (**v0.9.100**, incluant la refonte 3D style DS du personnage : corps, tenues, visages pixel et coiffures DS).  
Elle regroupe **tout le customisateur de personnage 3D (« Encre »)**, **tous les modèles 3D créés (243 modèles validés + sources complètes style Nintendo DS)**, ainsi que les moteurs 3D annexes d'Agora — le tout **sans aucune dépendance externe**.

---

## Démarrage rapide

Ouvre simplement [index.html](index.html) dans ton navigateur, ou lance un serveur local depuis ce dossier (recommandé pour la planche d'atelier) :

```bash
python3 -m http.server 8000
```

Puis ouvre `http://localhost:8000` :
- **Customisateur 3D autonome** : `customisateur/index.html` (toutes les pièces débloquées, palettes, bouton aléatoire, export JSON).
- **Galerie des 243 modèles 3D** : `modeles-3d/index.html` (filtres par famille, recherche, inspection interactive à 360°).
- **Planche d'atelier complète** : `modeles-3d/ds/planche.html` (tous les modèles bruts depuis les sources).
- **Carte procédurale** : `carte-procedurale/index.html` (diorama de village, réglable par graine et région ; `?seed=7&biome=med&amb=golden`).
- **Studio Assets** : `monde-procedural/index.html` (générateurs par graine, export .OBJ).
- **Chibi-Toy** : `chibi-toy/index.html` (figurines et customiseur).

---

## Contenu du dépôt

```text
Synapse/
├── index.html                        # Accueil vers les démos 3D
├── customisateur/                    # Customisateur de personnage 3D (moteur « Encre »)
│   ├── index.html                    # Éditeur autonome prêt à l'emploi
│   ├── encre/                        # Moteur WebGL2 + tête, coiffes, tenues, accessoires, amis, auras, décors, gestes, garde-robe
│   └── agora-integration/            # Référence d'intégration dans Agora (99-profil.js, 96b-cle-portraits.js, 69-encre.css)
├── carte-procedurale/                # Diorama de village (diorama.js : plan et terrain ; decor.js : bâtiments, végétation, habitants)
├── monde-procedural/                 # Studio Assets (generateurs.js, maisons.js, roches.js)
├── chibi-toy/                        # Figurines (pieces.js : modèles ; moteur.js : scène ; blender/ : basket modelée, à régénérer avec chaussure.py)
├── modeles-3d/                       # Collection & moteur de modèles 3D style Nintendo DS
│   ├── index.html                    # Galerie interactive des 243 modèles
│   ├── ds/                           # Sources complètes (moteur.js, animaux, reliques, statues, schémas, tableaux, éléments, planche, trieur)
│   │   └── scans/                    # Pipeline Python/C++ de simplification et préparation de scans 3D (glb, qem.cpp, etc.)
│   ├── bundles/                      # Bundles précompilés (ds.*.js, statues.*.js, oeuvres.*.js)
│   └── agora-integration/            # Référence d'intégration dans Agora (17-modeles.js, 90c-modeles.js, 90d-relief.js, 10b-schemas-3d.js, 67-modeles.css)
├── moteurs-annexes/                  # Autres moteurs WebGL2 maison d'Agora
│   ├── 90-volume-moteur.js           # Vol3D (volumes architecturaux, trame et trait d'encre)
│   ├── 94b-volume-pierres.js         # Pierres facettées 3D
│   ├── 94c-cristal.js                # Cristal réfractif temps réel
│   ├── 97b-atelier-3d.js             # Atelier3D (PBR studio : bords arrondis, usure, ombres portées)
│   ├── 98-lecteur.js                 # Lecteur de cassettes 3D
│   ├── 98a-carnet.js                 # Carnet 3D à onglets
│   └── 50-volume.css
└── docs/                             # Références et notes 3D (refs-ds/, 2026-12-juges-3d.md)
```

---

## Réutiliser dans un autre projet

### 1. Afficher un personnage 3D (« Encre »)

Charge les scripts de `customisateur/encre/` dans l'ordre (voir `customisateur/index.html`) puis monte un personnage sur n'importe quel `<canvas>` :

```js
const perso = Perso.monte(document.querySelector("canvas"), {
  habit: "etoile",
  corps: "long",
  regard: "pinceau",
  tete: "laurier",
  ami: "chat",
  effet: "etincelles",
  peau: 0, iris: 0, poil: 1, tissu: 0
});
perso.salue();
```

### 2. Afficher un modèle 3D style DS

Charge les bundles dans `modeles-3d/bundles/` (`statues.*.js`, `ds.*.js`, et `oeuvres.*.js` si besoin) :

```js
const modele = DS.modele(DS_MODELES.find(m => m.id === "temple").f);
const vue = DS.vue(document.querySelector("canvas"), {
  grain: 1.5,
  trait: 1.4,
  tourne: 0.35
});
vue.charge(modele);
```

---

## Modèles inclus (243 validés)

- **Reliques** : 98
- **Schémas & maquettes** : 50
- **Animaux** : 24
- **Tableaux encadrés** : 20
- **Décor** : 15
- **Statues (scans simplifiés)** : 12
- **Arbres** : 6
- **Manuscrits** : 6
- **Pierres** : 5
- **Architecture** : 4
- **Objets** : 3
