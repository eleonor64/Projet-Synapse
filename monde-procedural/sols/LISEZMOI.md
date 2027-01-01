# Sols -aurore-

- `carres/` : un carré de 256 px sans raccord par matière (à répéter sur un grand sol).
- `tuiles/` : une planche de 1024 × 768 px (8 × 6 cases de 128 px, 47 tuiles), bords arrondis transparents, à poser par-dessus l'herbe.
- `index.html` : pour essayer et peindre dans le navigateur.

Les tuiles sont rangées dans l'ordre de `CAS` (fichier `liste.js`), de gauche à droite puis de haut en bas.
Chaque numéro dit quels voisins sont de la même matière : 1 nord, 2 est, 4 sud, 8 ouest,
16 nord-est, 32 sud-est, 64 sud-ouest, 128 nord-ouest.

## Dans Godot 4

1. Créer un `TileSet` avec des tuiles de 128 × 128 et glisser la planche dedans (la dernière case est vide).
2. Ajouter un *terrain set* en mode **Match Corners and Sides**, avec un terrain par matière.
3. Pour chaque tuile, peindre le centre puis les voisins indiqués par son numéro.
4. Dans le `TileMapLayer`, onglet *Terrains*, peindre : les bords se choisissent seuls.

Ces étapes n'ont pas été essayées dans Godot.

Régénérer : `python3 generer.py` (Pillow).
