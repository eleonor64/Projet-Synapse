# Propositions — Personnalisation 3D style DS pour Agora

Toutes les propositions ci-dessous sont pensées pour le moteur **`DS` (`outils/ds/moteur.js`)**, les identifiants de **`GARDE_ROBE` (`src/js/98h-garde-robe.js`)** et la charte **`DESIGN.md`** (fanzine d'archive, aplats francs, **zéro terre cuite `#C2652A`**).

---

## Principes visuels « Console de poche » (DS)

1. **Lisibilité en silhouette d'abord** : sur un écran 390 px comme sur une scène de Run ou de duel, chaque accessoire doit être reconnaissable en 1 seconde par son contour (`trait`) et 2 à 3 couleurs franches.
2. **Budget low-poly maîtrisé** :
   - Figurine de base (tête + corps + 4 membres) : **~350–500 tris**
   - Un chapeau / objet en main / accessoire de dos : **40–180 tris**
   - Un compagnon 3D animé : **140–280 tris**
   - Une aura 3D (`lueur` + `sansTrait`) : **30–120 tris**
   - Ensemble complet équipé : **< 1 100 tris** (fluide à 60 fps sur iPhone, même en duel avec 2 figurines + décor).
3. **Exploiter les textures 64×64 de `moteur.js`** : au lieu de tout peindre en `"uni"`, réserver `"uni"` à la peau et aux détails nets, et utiliser `tissu`, `laine`, `metal`, `hermine`, `mosaique`, `entrelacs`, `signes`, `marbre`, `plume`, `bois`, `papier`, `lueur` pour donner le grain peint main façon *Zelda: Phantom Hourglass* / *Animal Crossing: Wild World* / *Fantasy Life*.
4. **Rétrocompatibilité totale** : tous les identifiants proposés reprennent exactement les clés de `GARDE_ROBE` (`nemes`, `petase`, `corinthien`, `amphore`, `disquette`, `victoire`, `chouette`, `hippo`, `constellation`, etc.). Aucune migration de sauvegarde nécessaire.

---

## 1. Figurine de base, Regard & Carrures

### Propositions
- **Tête & Regard (`regard`)** : aujourd'hui le `voyageur` a deux petits yeux fixes. On peut proposer des familles de regards en micro-géométrie (`net: 1`) :
  - `pinceau` / `franc` : yeux ronds brillants avec reflet blanc + sourcils orientés.
  - `chat` / `malice` : yeux en amande relevés + sourire malicieux.
  - `sieste` / `serein` : paupières mi-closes / arcs souriants.
  - `etoile` / `gemme` : pupilles lumineuses en `lueur` (jaune `#F5DF4D` ou Aqua `#85CED1`).
  - `lunettes` / `monocle` / `soleil` : montures posées devant le nez en `net: 1` (déjà amorcées dans `90d-relief.js`, à enrichir avec `monocle` doré et `lunetoiles`).
- **Carrures (`carrure`)** : un simple multiplicateur non-uniforme sur les matrices de la figurine (`sx`, `sy`, `sz` du buste, des épaules et des jambes) suffit à traduire les 8 carrures de `GARDE_ROBE` (`menue`, `fine`, `athlete`, `large`, `trapue`, `grande`, `geante`) sans dupliquer de géométrie.
- **Animations de cabine (`pose` & `geste`)** : respiration douce, coup d'œil gauche/droite, pirouette à l'essayage d'un habit, petit saut à l'achat, et boucle spécifique pour `levite` (lévitation douce au-dessus du socle).

---

## 2. Chapeaux & Coiffes emblématiques (`tete`)

Passer des formes génériques (dôme/bord) à des **pièces signature L2 Histoire de l'Art & atelier** :

| ID `GARDE_ROBE` | Proposition 3D DS | Détails & Matières | Prototype dans `vitrine.html` |
|---|---|---|---|
| `nemes` | **Némès pharaonique** | Coiffe trapézoïdale rayée bleu outremer / or (`rayures` + `metal`), deux pans retombant sur les épaules, uræus doré au front | Oui |
| `petase` | **Pétase ailé d'Hermès** | Chapeau plat à large bord + deux petites ailes blanches découpées sur les tempes | Oui |
| `corinthien` | **Casque corinthien** | Dôme bronze (`metal`), protège-joues découpés, haut cimier rouge éditorial (`#8E1F28`) en crête | Oui |
| `beret` | **Béret d'atelier** | Galette penchée en `laine` (teintable au `tissu`), petite queue au sommet | Oui |
| `sorcier` | **Chapeau d'astrologue** | Cône tordu bleu nuit (`#2E2F78`), bord large, petites étoiles `lueur` | Oui |
| `laurier` | **Couronne de laurier** | Anneau de feuilles bicolores (`#5DA544` / `#8CCB5A`) ouvert sur le front | Oui |
| `livres` | **Pile de livres** | 3 volumes empilés légèrement de travers (couvertures aux couleurs des disquettes + tranches `papier`) | Oui |
| `mortier` | **Mortier de diplôme** | Calotte sombre, plateau carré incliné et gland doré qui pend sur le côté | Oui |
| *Prochain lot* | `hennin` (cône + voile transparent), `tricorne` (armateur nantais), `renard` (masque posé de biais sur le front), `champignon` (chapeau amanite), `nuage` (petit cumulus flottant) | — | À venir |

---

## 3. Objets en main (`main`) — *Nouveau en 3D*

C'est l'un des ajouts les plus visibles : attacher un **point d'ancrage main droite** (qui suit le balancement du bras pendant la marche, la victoire ou l'essayage).

| ID `GARDE_ROBE` | Proposition 3D DS | Détails & Matières | Prototype dans `vitrine.html` |
|---|---|---|---|
| `amphore` | **Amphore grecque** | Profil `tour()` panse + col évasé + 2 anses en `membre()`, bande noire à figures / méandre (`meandre`) | Oui |
| `disquette` | **Disquette d'Agora** | Boîtier carré 3,5" teinté à la couleur de tirage (`tissu`), volet `metal` argenté, étiquette `papier` | Oui |
| `palette` | **Palette de peintre** | Plaque en `bois` + 5 pastilles de gouache (Very Peri, Aqua, Rose riso, Illuminating, Rouge éditorial) + pinceau | Oui |
| `truelle` | **Truelle d'archéologue** | Manche en `bois` tourné, col coudé et lame triangulaire en `metal` | Oui |
| `lanterne` | **Lanterne** | Cage en `metal` sombre + cœur incandescent en `lueur` (`#FFD966`) qui éclaire visuellement la main | Oui |
| `heqa` | **Crosse de pharaon** | Bâton courbé à bandes alternées or (`metal`) et lapis (`#2F4A8A`) | Oui |
| *Prochain lot* | `maquette` (mini-temple dorique tenu sur la paume), `voussoir` (clé de voûte sculptée), `batonmage` (bâton + gemme d'Agora au bout), `boule` (sphère de cristal), `tasse` (mug fumant), `gladius` (glaive antique) | — | À venir |

---

## 4. Accessoires de dos (`dos`)

Donner du relief à la vue de 3/4 dos (essentielle quand l'avatar avance sur le chemin du Run !) :

| ID `GARDE_ROBE` | Proposition 3D DS | Détails & Matières | Prototype dans `vitrine.html` |
|---|---|---|---|
| `victoire` | **Ailes de la Victoire** | Grandes ailes sculptées en 3 rangs de plumes (`plume`, marbre chaud `#F6F2EA`), inspiration Samothrace | Oui |
| `rouleau` | **Tube à plans** | Cylindre en bandoulière (`bois`/`papier`), capuchon `metal` et parchemin qui dépasse | Oui |
| `lyre` | **Lyre grecque** | Caisse de résonance bombée, deux bras courbes en `bois` + traverse `metal` + 4 cordes tendues | Oui |
| `etoffestellaire` | **Cape stellaire** | Cape drapé bleu nuit avec `vent: .35` (ondule nativement dans le shader DS !) et éclats `lueur` | Oui |
| `chevalet` | **Chevalet d'atelier** | Trépied plié en `bois` + petite toile encadrée (`toile`) dans le dos | Oui |
| *Prochain lot* | `mecanique` (ailes à engrenages `metal`), `stele` (stèle gravée `signes`), `propulseur` (jetpack rétro), `sacados` (sac de fouille avec pioche et gourde) | — | À venir |

---

## 5. Compagnons 3D (`ami`) — *Nouveau en 3D*

Un compagnon posé ou flottant à droite de l'avatar (avec sa propre ombre ronde au sol et un petit cycle de respiration / sautillement / flottement) :

| ID `GARDE_ROBE` | Proposition 3D DS | Animation | Prototype dans `vitrine.html` |
|---|---|---|---|
| `chouette` | **Chouette d'Athéna** | Perchée / flottante, grands yeux ronds dorés, aigrettes, texture `plume` ; hoche doucement la tête | Oui |
| `hippo` | **Hippopotame bleu** | Inspiré de *William* (faïence égyptienne `#58A6C4` + nénuphars peints), corps rondouillard très DS ; sautille sur place | Oui |
| `disquette` | **Disquette vivante** | Mini-disquette 3D avec deux grands yeux brillants et un petit saut joyeux en rythme | Oui |
| `goutte` | **Esprit d'encre** | Goutte bleu-encre (`#24224A`) flottante avec couronne d'éclats `lueur` et yeux lumineux | Oui |
| `chat` | **Chat d'atelier** | Petit chat assis, queue courbée, collier à grelot doré, oreilles roses | Oui |
| *Prochain lot* | `oie` (Oie de Meïdoum), `renard` (Renard argenté miniature), `sphinx` (Sphinx de poche), `dragon` (Dragon en papier plié `papier`), `robot` (Cube rétro à antenne) | — | À venir |

---

## 6. Auras & Effets 3D (`effet`) — *Nouveau en 3D*

En style DS, les effets les plus réussis ne sont pas des particules floues mais de **petites géométries nettes en `lueur` (`sansTrait: 1`)** animées par `pose(e, t)` :

| ID `GARDE_ROBE` | Proposition 3D DS | Rendu | Prototype dans `vitrine.html` |
|---|---|---|---|
| `constellation` | **Constellation** | 5 étoiles à 4 branches (clin d'œil direct à `DESIGN.md`) en orbite inclinée autour du personnage | Oui |
| `lucioles` | **Lucioles** | 7 petits cubes lumineux (`#F5DF4D` / `#85CED1`) qui montent et ondulent lentement | Oui |
| `cercle` | **Cercle magique** | Anneau gravé au sol (`lueur`, Aqua/Very Peri) qui tourne lentement + 4 repères cardinaux | Oui |
| `cristaux` | **Cristaux en lévitation** | 4 petits prismes taillés (rappel de la gemme du semestre) qui flottent et pivotent autour de la taille | Oui |
| *Prochain lot* | `pages` (feuillets `papier` qui tourbillonnent), `petales` (pétales rose riso), `hieroglyphes` (plaquettes dorées flottantes), `pixels` (voxels colorés qui montent) | — | À venir |

---

## 7. Tenues texturées & Cols (`habit` & `cou`)

L'objectif est de **sortir du tout-`uni`** sur le buste et la robe en combinant formes simples + textures 64×64 :

| ID `GARDE_ROBE` | Proposition 3D DS | Matières DS utilisées | Prototype dans `vitrine.html` |
|---|---|---|---|
| `etoile` | **Manteau étoilé** | Dégradé `tissu` + col rose riso + ourlet `metal` or + éclats `lueur` | Oui |
| `hoplite` | **Cuirasse d'hoplite** | Torse `metal` bronze + spalières + jupe à ptéryges (`tissu` rouge éditorial) | Oui |
| `vitrail` | **Robe vitrail** | Robe longue `mosaique` (Very Peri / Aqua / Illuminating / Rose) + ceinture plombée | Oui |
| `restaurateur` | **Blouse de restaurateur** | Blouse longue `toile` crème + poches + badge + crayon dépassant | Oui |
| `armureor` | **Armure d'or** | Plastron et épaulières `metal` or brillant + cape courte bordeaux | Oui |
| `toge` | **Toge drapée** | Drapé `tissu` ivoire + bande pourpre (`clavus`) en diagonale sur l'épaule | Oui |

---

## 8. Cabine d'essayage & Socles (`fond`)

Plutôt qu'un personnage flottant dans le vide, poser la figurine sur un **petit socle-diorama DS** correspondant au `fond` choisi dans la garde-robe :
- `temple` : dalle de marbre octogonale + deux fûts de colonnes doriques brisées (`cannelure`).
- `soleil` : disque de pavés chauds + petit muret d'archive.
- `lune` : socle bleu nuit + croissant de lune doré (`lueur`) en arrière-plan.
- `rosace` : médaillon gothique au sol en `mosaique` et bordure de pierre.

---

## Plan d'intégration suggéré (quand vous voudrez basculer)

1. **Étape 1 (immédiate, sans risque)** : brancher les **objets en main (`main`)** et les **chapeaux emblématiques** sur `voyageur()` dans `src/js/90d-relief.js` pour que le Run et les duels reflètent encore mieux la tenue du joueur.
2. **Étape 2** : ajouter le **compagnon (`ami`)** dans les scènes de halte, de fête finale et de profil.
3. **Étape 3** : proposer un bouton ou une bascule « Vue figurine DS » dans `src/js/99-profil.js` (ou remplacer/doubler le moteur encre par la cabine 3D DS) avec génération des vignettes de rayon via `DS.vue` hors-écran (exactement comme `outils/ds/planche.html`).
