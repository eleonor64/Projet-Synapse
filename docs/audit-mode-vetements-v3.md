# Audit #3 — Mode Ultra-Strict (88 Nouvelles Tenues Mixtes F/H)

**Source analysée :** `customisateur/habits-mode.js` + rendus 3D WebGL2 réels (alternance Femme / Homme).

**Verdict général :** Un catalogue ambitieux en volume (88 tenues), avec quelques réussites low-res très propres dès qu'une vraie géométrie dédiée est sculptée (`hj_sailor_dark`, `hj_lolita`, `hc_newlook`, `hj_kimono_mod`, `na_hachi`). En revanche, **plus de la moitié du lot souffre de clonage de silhouettes** (`VESTE` / `LONG` / `TORSE` recyclés en série), de **motifs qui moirent ou s'écrasent** à la résolution DS (`tweed`, `tartan` sur `LONG`, zèbre, chevrons 1px), et de **trahisons sévères d'inspirations Haute Couture / Manga** (Iris van Herpen, Mugler, Rick Owens, Schiaparelli, Miyake, Comme des Garçons, Giorno, Rohan).

## 1. Statistiques globales
- **Total analysé :** 88 nouvelles tenues
- **Moyenne globale :** **12,69 / 20** (Min : 8,5 / Max : 16,5)
- **Répartition :** `≥ 16` : **7** (8 %) · `14–15,9` : **14** (15,9 %) · `12–13,9` : **40** (45,5 %) · `10–11,9` : **21** (23,9 %) · `< 10` : **6** (6,8 %)
- **Par collection :** Harajuku `13,64` · NANA `13,10` · Streetwear `13,04` · Editorial `12,50` · JoJo `12,23` · Haute Couture `11,78`

## 2. Rejets critiques (< 10/20) & priorités absolues
- `hc_iris` (**8.5**) — Refonte 3D + texture (ailettes organiques, supprimer rayures marinière et boules blanches)
- `jj_zebra` (**9.0**) — Refonte texture (réduire fréquence zèbre, veste uniquement, 1 seule couleur pop)
- `hc_mugler` (**9.0**) — Refonte 3D (vrai sablier + bustier/décolleté V, supprimer la fente beige 2D)
- `st_oversize_tee` (**9.5**) — Refonte texture (vrai motif pixel-art streetwear)
- `na_glam` (**9.5**) — Refonte 3D + texture (éclair large 3-4px cerclé or + décolleté V)
- `hc_rick` (**9.5**) — Refonte 3D + valeurs (tunique asymétrique en pointe, semelles blanches, niveaux de gris/charbon)

## 3. Les 6 chantiers systémiques dans `habits-mode.js`
1. Créer 5 gabarits 3D dédiés : `cape()`, `trench()`, `crop()`, `corset()`, `cargoPoches()`.
2. Coupler `revers()` à l'ouverture `a(v)` de `veste()`.
3. Remplacer les boules flottantes `ep()` par des pads d'épaule tailleur intégrés.
4. Ajouter 3 shaders matières : `satin(c)`, `velours(c)`, `denim(c)`.
5. Normaliser l'échelle UV des motifs entre `pant` (32×32) et `veste` (80×64).
6. Appliquer la règle anti-moiré DS : minimum **2px** sur tout motif graphique structurant.
