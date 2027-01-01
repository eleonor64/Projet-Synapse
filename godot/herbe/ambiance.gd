class_name Ambiance
## Le ciel, le soleil et l'étalonnage : ce qui tient toutes les couleurs ensemble.

static func poser(parent: Node3D) -> void:
	var ciel := ProceduralSkyMaterial.new()
	ciel.sky_top_color = Color("#2F7FD0")
	ciel.sky_horizon_color = Color("#BFE3EE")
	ciel.ground_horizon_color = Color("#BFE3EE")
	ciel.ground_bottom_color = Color("#6F9A6A")

	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = Sky.new()
	env.sky.sky_material = ciel
	# l'ambiance bleu-vert teinte toutes les ombres de la même façon
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#9FC4D8")
	env.ambient_light_energy = 0.42
	env.tonemap_mode = Environment.TONE_MAPPER_LINEAR
	# un voile clair au loin réunit les plans
	env.fog_enabled = true
	env.fog_mode = Environment.FOG_MODE_DEPTH
	env.fog_depth_begin = 22.0
	env.fog_depth_end = 110.0
	env.fog_light_color = Color("#A9D2D4")
	env.fog_sky_affect = 0.0
	env.adjustment_enabled = true
	env.adjustment_saturation = 0.95
	env.adjustment_contrast = 1.03

	var monde := WorldEnvironment.new()
	monde.environment = env
	parent.add_child(monde)

	var soleil := DirectionalLight3D.new()
	soleil.rotation_degrees = Vector3(-48, -35, 0)
	soleil.light_color = Color("#FFF0D2")
	soleil.light_energy = 0.68
	soleil.shadow_enabled = true
	soleil.shadow_opacity = 0.75
	soleil.directional_shadow_max_distance = 40.0
	parent.add_child(soleil)
