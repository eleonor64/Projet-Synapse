extends Node3D
## Scène d'essai. Lancer avec « -- photo=chemin.png » pour enregistrer une image et quitter.

const DECOR := preload("res://decor.gdshader")

var hasard := RandomNumberGenerator.new()


func _ready() -> void:
	hasard.seed = 5
	Ambiance.poser(self)

	var sol := MeshInstance3D.new()
	var plan := PlaneMesh.new()
	plan.size = Vector2(400, 400)
	sol.mesh = plan
	var matiere := ShaderMaterial.new()
	matiere.shader = preload("res://sol.gdshader")
	sol.material_override = matiere
	add_child(sol)

	var chemin := Rect2(-9, -1.2, 7.5, 2.4)
	var herbe := Herbe.new()
	herbe.surface = Vector2(72, 72)
	herbe.trous = [chemin]
	add_child(herbe)
	_boite(Vector3(chemin.get_center().x, 0.01, chemin.get_center().y), Vector3(chemin.size.x, 0.02, chemin.size.y), "#D9BC84")

	# une maison, des arbres, des rochers et un personnage, tous avec le même shader de décor
	_boite(Vector3(-5, 1.2, -6), Vector3(3.6, 2.4, 3), "#C9BFB2")
	var toit := _forme(PrismMesh.new(), Vector3(-5, 3.2, -6), "#B4614C")
	toit.scale = Vector3(4.2, 1.6, 3.4)
	_boite(Vector3(-5.6, 0.75, -4.49), Vector3(0.8, 1.5, 0.08), "#8C4A3A")
	_boite(Vector3(-4.1, 1.4, -4.49), Vector3(0.7, 0.7, 0.08), "#F5D583")
	for p in [Vector3(5, 0, -7), Vector3(9, 0, -13), Vector3(-11, 0, -12), Vector3(13, 0, -4)]:
		_arbre(p)
	for p in [Vector3(3.2, 0, 0.6), Vector3(3.9, 0, 1.1), Vector3(-7, 0, 3)]:
		var roche := SphereMesh.new()
		roche.radial_segments = 7
		roche.rings = 3
		var r := _forme(roche, p + Vector3(0, 0.25, 0), "#9AA6AE")
		r.scale = Vector3.ONE * hasard.randf_range(0.8, 1.3)
	var corps := CapsuleMesh.new()
	corps.radius = 0.25
	corps.height = 0.9
	_forme(corps, Vector3(0, 0.65, 0), "#5FB8A4")
	var tete := SphereMesh.new()
	tete.radius = 0.33
	tete.height = 0.66
	_forme(tete, Vector3(0, 1.35, 0), "#E96F4A")

	var camera := Camera3D.new()
	camera.fov = 42
	add_child(camera)
	camera.look_at_from_position(Vector3(0.6, 3.3, 9.5), Vector3(0, 0.9, -2))

	for argument in OS.get_cmdline_user_args():
		if argument.begins_with("photo="):
			for i in 12:
				await get_tree().process_frame
			await RenderingServer.frame_post_draw
			get_viewport().get_texture().get_image().save_png(argument.trim_prefix("photo="))
			get_tree().quit()


func _forme(mesh: Mesh, position_: Vector3, couleur: String) -> MeshInstance3D:
	var noeud := MeshInstance3D.new()
	noeud.mesh = mesh
	var matiere := ShaderMaterial.new()
	matiere.shader = DECOR
	matiere.set_shader_parameter("teinte", Color(couleur))
	noeud.material_override = matiere
	noeud.position = position_
	add_child(noeud)
	return noeud


func _boite(position_: Vector3, taille: Vector3, couleur: String) -> MeshInstance3D:
	var mesh := BoxMesh.new()
	mesh.size = taille
	return _forme(mesh, position_, couleur)


func _arbre(p: Vector3) -> void:
	var tronc := CylinderMesh.new()
	tronc.top_radius = 0.18
	tronc.bottom_radius = 0.3
	tronc.height = 2.0
	tronc.radial_segments = 7
	_forme(tronc, p + Vector3(0, 1, 0), "#8A6248")
	for i in 4:
		var boule := SphereMesh.new()
		boule.radial_segments = 8
		boule.rings = 4
		var f := _forme(boule, p + Vector3(hasard.randf_range(-0.8, 0.8), hasard.randf_range(2.1, 3.2), hasard.randf_range(-0.5, 0.5)), "#4F8F4A" if i % 2 else "#6AA64C")
		f.scale = Vector3.ONE * hasard.randf_range(1.6, 2.2)
