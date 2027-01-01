@tool
class_name Herbe
extends Node3D
## Sème des touffes d'herbe sur un rectangle plat, par carrés de « pas » mètres pour que Godot
## n'affiche que ceux qu'on voit. Ajouter ce script à un Node3D posé au niveau du sol.

@export var surface := Vector2(40, 40)
@export var touffes_par_m2 := 9.0
@export var hauteur := 0.32
@export var pas := 8.0
@export var distance_max := 60.0
## Image facultative couvrant toute la surface : noir = pas d'herbe (chemins, sable, potager).
@export var masque: Texture2D
@export var graine := 1
@export var materiau: Material = preload("res://herbe.tres")
@export_tool_button("Ressemer") var ressemer := semer

## Rectangles (en coordonnées locales x, z) où rien ne pousse.
var trous: Array[Rect2] = []


func _ready() -> void:
	semer()


func semer() -> void:
	for enfant in get_children():
		enfant.queue_free()
	var hasard := RandomNumberGenerator.new()
	hasard.seed = graine
	var image := masque.get_image() if masque else null
	if image and image.is_compressed():
		image.decompress()
	var modeles: Array[ArrayMesh] = []
	for i in 4:
		modeles.append(_touffe(hasard))
	var nx := ceili(surface.x / pas)
	var nz := ceili(surface.y / pas)
	var taille := Vector2(surface.x / nx, surface.y / nz)
	for i in nx:
		for j in nz:
			var coin := -surface / 2.0 + Vector2(i, j) * taille
			var places: Array[Transform3D] = []
			for k in roundi(taille.x * taille.y * touffes_par_m2):
				var p := coin + Vector2(hasard.randf(), hasard.randf()) * taille
				var grandeur := hasard.randf_range(0.6, 1.35)
				var angle := hasard.randf() * TAU
				if trous.any(func(t: Rect2): return t.has_point(p)):
					continue
				if image:
					var uv := (p / surface + Vector2(0.5, 0.5)).clamp(Vector2.ZERO, Vector2(0.999, 0.999))
					if image.get_pixelv(Vector2i(uv * Vector2(image.get_size()))).r < 0.5:
						continue
				var base := Basis(Vector3.UP, angle).scaled(Vector3.ONE * grandeur)
				var centre := coin + taille / 2.0
				places.append(Transform3D(base, Vector3(p.x - centre.x, 0, p.y - centre.y)))
			if places.is_empty():
				continue
			var multi := MultiMesh.new()
			multi.transform_format = MultiMesh.TRANSFORM_3D
			multi.mesh = modeles[(i * 7 + j * 3) % modeles.size()]
			multi.instance_count = places.size()
			for k in places.size():
				multi.set_instance_transform(k, places[k])
			var carre := MultiMeshInstance3D.new()
			carre.multimesh = multi
			carre.material_override = materiau
			carre.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			carre.position = Vector3(coin.x + taille.x / 2.0, 0, coin.y + taille.y / 2.0)
			carre.visibility_range_end = distance_max
			carre.visibility_range_end_margin = pas
			add_child(carre)


## une touffe : cinq brins en triangle, larges au pied, pointes penchées
func _touffe(hasard: RandomNumberGenerator) -> ArrayMesh:
	var points := PackedVector3Array()
	var uvs := PackedVector2Array()
	var normales := PackedVector3Array()
	for b in 5:
		var a := b * TAU / 5.0 + hasard.randf()
		var pied := Vector3(cos(a), 0, sin(a)) * hasard.randf_range(0.02, 0.14)
		var cote := Vector3(-sin(a), 0, cos(a)) * hasard.randf_range(0.035, 0.06)
		var h := hauteur * hasard.randf_range(0.55, 1.0)
		var pointe := pied + Vector3(cos(a), 0, sin(a)) * h * hasard.randf_range(0.15, 0.55) + Vector3.UP * h
		points.append_array([pied - cote, pied + cote, pointe])
		uvs.append_array([Vector2(0, 0), Vector2(1, 0), Vector2(0.5, 1)])
		normales.append_array([Vector3.UP, Vector3.UP, Vector3.UP])
	var tableaux := []
	tableaux.resize(Mesh.ARRAY_MAX)
	tableaux[Mesh.ARRAY_VERTEX] = points
	tableaux[Mesh.ARRAY_TEX_UV] = uvs
	tableaux[Mesh.ARRAY_NORMAL] = normales
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, tableaux)
	return mesh
