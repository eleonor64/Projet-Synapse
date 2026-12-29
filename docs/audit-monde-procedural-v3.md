# Audit Strict Modélisateur 3D — Monde Procédural (V3 → V4)

Comparaison directe des rendus du générateur `monde-procedural/` face aux références cibles de `ref-objet/` (`01` à `16`).

## 1. Bilan de l'audit V3 (avant corrections)

| Catégorie | Note V3 | Défauts majeurs identifiés vs `ref-objet/` | Corrections appliquées en V4 |
| :--- | :---: | :--- | :--- |
| **Bâtiments** | **12.5 / 20** | UVs étirées sur `box()` (créneaux vs donjon), marbre à croix artificielles, château sans créneaux sur tours rondes, cheminées cubiques | `TEXTURE_2D_ARRAY` + UVs world-scale automatiques, marbre crème organique propre, tuiles romaines bombées, chevrons + faîtières 3D, cheminées fuselées, château crénelé + escalier 5 marches + socle rocheux multi-blocs, coupoles nervurées |
| **Arbres** | **12.5 / 20** | Sapin à pompon détaché, saule en rupture boule/rideaux, palmier aliasé et cassé en 2 segments | Sapin conique dense à 7 étages + flèche pointue, palmier en rubans courbés continus `bentCard` + tronc annelé, saule en cascades courbées `bentCard` + couronne unifiée, `foliageCluster` orienté tangent à la sphère + mipmaps propres |
| **Buissons & Plantes** | **10.0 / 20** | Feuilles "pissenlit", fleurs/baies en gros icosaèdres LEGO, fougère sans fronde pennée ni roseaux ni lotus | `leaf_bush` 90 feuilles ovales denses (`ref 13`), fleurs peintes en cards dédiées (`leaf_flower`), petites grappes de baies lisses, vraies frondes pennées courbées + roseaux à massette + lotus multi-pétales (`ref 12`) |
| **Pierres & Rochers** | **9.5 / 20** | Diagonales de triangulation visibles, pas de vrai edge-highlight sur les arêtes entre facettes, galets anguleux, cristaux fissurés, falaise en pots empilés | Vrai **Edge-Highlight géométrique** (`aEdge` = 0 au centre, 1 sur les arêtes réelles, `ref 16`), UVs planaires locales, galets lisses (`smooth: true`), menhir asymétrique `sculptRock` + runes sans Z-fighting, shader cristal dédié (`flag = 4`), falaise en 6 strates `sculptRock` |
| **Diorama & Caméra** | **11.5 / 20** | Socle plat en crépi (`plaster`), cadrage coupé en bas, manque d'AO et de contraste | Base rocheuse multi-blocs `sculptRock` + couche `grass` dédiée, AO de contact au sol + SSS backlit Ghibli/Zelda, auto-framing caméra basé sur la Bounding Box réelle |
| **Globale** | **11.2 / 20** | Base WebGL2 solide mais rendu trop "primitives + textures plaquées" | **Passé en V4** (toutes les 10 corrections majeures implémentées et vérifiées visuellement dans Brave) |
