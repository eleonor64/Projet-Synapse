# Propositions d'assets 3D — Personnalisation style DS

Ce dossier m'est propre : il sert de **bac à sable et de vitrine de propositions** pour tout ce qui touche à la **personnalisation 3D du personnage dans le style « console de poche » (Nintendo DS)** d'Agora.

L'objectif est de proposer ici des concepts, des architectures et des **prototypes d'assets 3D jouables**, construits directement sur le moteur DS que Claude a déjà mis en place (`outils/ds/moteur.js`), sans modifier aucun fichier de production (`src/`, `index.html`, `build.py`, `tests.js`). Tout ce qui plaît pourra ensuite être repris et intégré proprement dans `src/js/90d-relief.js`, `outils/ds/` ou un futur éditeur de profil 3D DS.

---

## Ce que j'ai observé dans le travail de Claude

En parcourant le dépôt (y compris la branche `origin/main` / `v0.9.90-en-cours`), deux briques majeures coexistent aujourd'hui :

1. **La garde-robe complète (`src/js/98h-garde-robe.js` + `src/js/99-profil.js`)** : 613 pièces réparties en 15 rayons (`regard`, `corps`, `barbe`, `visage`, `habit`, `tete`, `cou`, `dos`, `main`, `carrure`, `pose`, `geste`, `ami`, `effet`, `fond`) avec palettes `PROFIL_PEAUX`, `PROFIL_IRIS`, `PROFIL_CHEVEUX`, `PROFIL_TISSUS`. Elle est actuellement affichée via le moteur « encre » (`Perso.monte`).
2. **Le moteur 3D façon DS (`outils/ds/moteur.js`) et le `voyageur` (`src/js/90d-relief.js`)** : un superbe moteur WebGL2 low-poly (textures procédurales 64×64 peintes en code, ombres de creux cuites, lumière chaude / ombres violettes, tramage 5 bits et contour fin). Sur `origin/main`, Claude a déjà commencé à habiller la figurine 3D du Run (`VOY_CHEFS`, `VOY_COUS`, `VOY_CAPES`, `VOY_SACS`, `VOY_AILES`, `VOY_HABITS`, `VOY_ROBES`, `voyCoiffe`).

### Les grands chantiers ouverts pour la personnalisation 3D DS
- **Objets en main (`main`)** : totalement absents de la figurine 3D pour l'instant (alors que l'amphore, la truelle, la palette, la disquette ou la lanterne sont emblématiques d'Agora).
- **Compagnons (`ami`)** : non encore rendus en 3D aux côtés du personnage.
- **Auras et effets (`effet`)** : aucune particule/orbite 3D en `lueur` autour de l'avatar.
- **Matières DS sur les tenues (`habit` & `cou`)** : le `voyageur` actuel utilise presque exclusivement `"uni"`, alors que `moteur.js` dispose de 40+ textures 64×64 (`metal`, `tissu`, `laine`, `hermine`, `mosaique`, `entrelacs`, `signes`, `marbre`, `plume`, `damier`…).
- **Silhouettes dédiées aux thèmes Histoire de l'Art** : distinguer vraiment un Némès, un Pétase ailé, un casque corinthien, des ailes de Victoire, un tube à plans ou une pile de livres.
- **Cabine d'essayage / Podium 3D DS** : une scène dédiée à la personnalisation (socles inspirés des `fond` de la garde-robe, rotation au doigt, réactions).

---

## Contenu de ce dossier

| Fichier | Rôle |
|---|---|
| [README.md](./README.md) | Présentation du dossier et mode d'emploi. |
| [PROPOSITIONS.md](./PROPOSITIONS.md) | Catalogue détaillé de toutes les propositions (8 axes, budgets de triangles, palettes conformes à `DESIGN.md`, plan d'intégration). |
| [assets-perso-ds.js](./assets-perso-ds.js) | Prototypes d'assets 3D DS codés avec `DS.Mod` (`outils/ds/moteur.js`) : figurine, 8 chapeaux, 6 tenues texturées, 6 objets en main, 5 accessoires de dos, 5 compagnons animés, 4 auras 3D et 4 socles/podiums. |
| [vitrine.html](./vitrine.html) | Cabine d'essayage interactive pour manipuler, combiner et inspecter en temps réel les assets 3D proposés (avec compteur de triangles et tenues préréglées). |

---

## Tester la vitrine 3D en local

Depuis la racine du dépôt :

```bash
python3 -m http.server 8080
```

Puis ouvrir dans un navigateur :
`http://localhost:8080/propositions-ds-3d/vitrine.html`

> Aucune dépendance externe : `vitrine.html` charge directement `../outils/ds/moteur.js` et `./assets-perso-ds.js`.
