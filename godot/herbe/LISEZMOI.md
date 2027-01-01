# Herbe et couleurs harmonisées (Godot 4.4 ou plus)

Ouvrir ce dossier comme projet Godot et lancer pour voir la démonstration (`demo.tscn`).

## Dans ton jeu
1. Copier les `.gdshader`, `.gdshaderinc`, `herbe.gd`, `herbe.tres` et `ambiance.gd`
   à la racine du projet (sinon, corriger le chemin `res://herbe.tres` dans `herbe.gd`).
2. Sol herbeux : un `ShaderMaterial` avec `sol.gdshader`.
3. Herbe : un `Node3D` au niveau du sol avec le script `herbe.gd`. Régler `surface`, puis « Ressemer ».
   `masque` (image noir et blanc) évite les chemins, le sable et le potager ; l'image doit couvrir la surface.
4. Autres objets : `decor.gdshader`, avec la texture dans `texture_base` (mipmaps activés à l'import).
5. Lumière : appeler `Ambiance.poser(self)` ou recopier ses réglages dans ton `WorldEnvironment`.

Si tu changes les couleurs de l'herbe, change-les dans `palette.gdshaderinc` : le sol et les brins les partagent.

## Limites
- Terrain plat : sur un relief, il faut poser chaque touffe à la hauteur du sol.
- Les touffes visibles coûtent cher sur mobile : baisser `touffes_par_m2` et `distance_max`.
- Essayé avec le rendu « Compatibility » ; en « Forward+ » les teintes peuvent différer un peu.
- `masque` et `texture_base` n'ont pas été essayés.
