# -aurore cybercafe-

Le matériel d'un jeu de gestion de cybercafé, dans le style des chibis.

- `cybercafe.html` : les objets et les lieux, avec export `.glb` (un par un, par catégorie ou tout en `.zip`).
- `cybercafe-personnages.html` : les clients, le personnel, les voyous et la police, avec leurs animations.
- `../ui/cybercafe/` : les écrans en SVG animés.

## Dans Godot 4

1. Décompresser `aurore_cybercafe.zip` dans le projet.
2. Chaque objet est à l'échelle des figurines (un personnage mesure environ 4 unités), pivot au sol, face vers +z.
3. Ce qui se déplace ou bouge est un nœud à part (`ecran`, `chaise`, `porte`, `rabat_gauche`…).
4. Les objets animés ont une animation `boucle` (les lieux complets, eux, sont fixes : pour animer, poser les objets un par un). Godot ne la boucle pas tout seul :
   cocher « Loop » à l'import, ou `animation.loop_mode = Animation.LOOP_LINEAR`.
5. Les couleurs sont aux sommets. Le matériau `lueur` (écrans, néons) n'est pas éclairé.
6. Les personnages exportés ont un squelette et toutes les animations (`joue`, `balaie`, `porte`, `frappe`, `colere`…).
   Le poste de jeu s'exporte à part, depuis la page des objets. Le squelette n'a pas de genou.
