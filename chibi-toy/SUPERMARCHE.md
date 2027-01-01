# -aurore marché-

Les éléments d'un jeu de gestion de supermarché, dans le style des chibis.

| Quoi | Où |
|---|---|
| Produits, cartons (fermés, ouverts, animés), rayons, frigos, caisses, argent, bureau, murs et sols, façade, rue | `supermarche.html` |
| Clients, caissiers, réassort, passants, gérant, et leurs gestes | `supermarche-personnages.html` |
| Le facteur à vélo et sa tournée | `livraison.html` et `../godot/livraison/livraison.gd` |
| Écran de jeu, PC de gestion, popups et icônes des produits (SVG) | `../ui/supermarche/` |
| Sons et ambiances (WAV, synthétisés) | `../sons/supermarche/` |
| Les bâtiments où l'on entre (supermarché et cybercafé) | `../monde-procedural/`, catégorie « Bâtiments à jouer » |

## Dans Godot 4

1. Les objets sont à l'échelle des figurines (un personnage mesure environ 4 unités), pivot au sol, face vers +z.
2. Les bâtiments du générateur sont cinq fois plus petits : mettre les figurines et les meubles à `scale = 0.2`.
3. Dans les bâtiments, les nœuds en `-col` créent leur collision à l'import. Les portes sont des nœuds à part, sans collision :
   c'est au jeu de les bloquer si elles doivent être fermées.
4. Les animations `boucle` et celles des personnages ne bouclent pas toutes seules : `loop_mode = Animation.LOOP_LINEAR`.
5. Gestes des personnages : `prend_haut`, `prend_bas`, `pose_tapis`, `attente`, `paie_carte`, `paie_billets`, `scanne`, `porte`,
   `marche`, `course`, `pedale`, `depose`. Le squelette n'a pas de genou.
6. Les fichiers des bâtiments sont lourds (30 à 40 Mo) car tout le mobilier est dedans.
