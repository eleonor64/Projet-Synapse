extends Node3D
## La livraison à vélo : le facteur arrive, prend un colis, le porte jusqu'à ce nœud, le pose, salue et repart.
## Posez ce script sur un Node3D placé devant la porte (+Z vers la rue), et mettez à côté les trois fichiers
## aurore_facteur.glb, aurore_velo_postal.glb et aurore_colis.glb (boutons de chibi-toy/livraison.html).
## Les modèles mesurent 4 unités ; `echelle` = 0.2 les met à la taille des bâtiments du générateur.

signal colis_livre(colis: Node3D)
signal tournee_finie

@export var echelle := 0.2
@export var recul := 5.1          ## distance (en unités chibi) entre la rue et le seuil
@export var demarrer_seul := true
@export var en_boucle := false

const DOSSIER := "res://"
var _facteur: Node3D
var _velo: Node3D
var _colis: Node3D
var _anim: AnimationPlayer
var _roues: AnimationPlayer
var _tour: Tween

func _ready() -> void:
	_velo = _charge("aurore_velo_postal.glb")
	_facteur = _charge("aurore_facteur.glb")
	_anim = _facteur.find_children("*", "AnimationPlayer", true, false)[0]
	_roues = _velo.find_children("*", "AnimationPlayer", true, false)[0]
	if demarrer_seul:
		livrer()

func _charge(nom: String) -> Node3D:
	var n: Node3D = load(DOSSIER + nom).instantiate()
	n.scale = Vector3.ONE * echelle
	add_child(n)
	return n

func _geste(nom: String) -> void:
	var a := _anim.get_animation(nom)
	a.loop_mode = Animation.LOOP_LINEAR
	_anim.play(nom, 0.2)

func _p(x: float, y: float, z: float) -> Vector3:
	return Vector3(x, y, z + recul) * echelle

func _roule(oui: bool) -> void:
	var nom := _roues.get_animation_list()[0]
	_roues.get_animation(nom).loop_mode = Animation.LOOP_LINEAR
	if oui:
		_roues.play(nom)
	else:
		_roues.pause()

## Les colis posés sur le vélo : le numéro 2 est celui qu'on livre.
func _montre_sur_velo(nom: String, visible_: bool) -> void:
	var n := _velo.find_child(nom, true, false)
	if n:
		n.visible = visible_

func livrer() -> void:
	if _tour:
		_tour.kill()
	if _colis:
		_colis.queue_free()
		_colis = null
	_montre_sur_velo("colis_2", true)
	_velo.position = _p(-11, 0, 0)
	_velo.rotation = Vector3.ZERO
	_facteur.position = _p(-11, 0, 0)
	_facteur.rotation.y = PI / 2
	_geste("pedale")
	_roule(true)
	_tour = create_tween()
	# arrivée
	_tour.tween_property(_velo, "position", _p(0, 0, 0), 3.0).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	_tour.parallel().tween_property(_facteur, "position", _p(0, 0, 0), 3.0).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)
	# il descend
	_tour.tween_callback(func(): _roule(false); _geste("repos"))
	_tour.tween_property(_facteur, "position", _p(-1.35, 0, 1.25), 0.6)
	_tour.parallel().tween_property(_facteur, "rotation:y", PI, 0.6)
	# il prend le colis
	_tour.tween_callback(_prend)
	_tour.tween_interval(0.6)
	# jusqu'à la porte
	_tour.tween_property(_facteur, "position", _p(0.2, 0, -3.9), 2.2)
	_tour.parallel().tween_property(_facteur, "rotation:y", PI - 0.29, 0.3)
	_tour.tween_callback(func(): _facteur.rotation.y = PI; _geste("depose"))
	_tour.tween_interval(0.9)
	_tour.tween_callback(_pose)
	_tour.tween_interval(1.1)
	_tour.tween_callback(func(): _geste("salut"))
	_tour.tween_interval(0.6)
	# retour au vélo
	_tour.tween_callback(func(): _geste("marche"))
	_tour.tween_property(_facteur, "rotation:y", 0.0, 0.2)
	_tour.tween_property(_facteur, "position", _p(0, 0, 0), 2.0)
	# il repart
	_tour.tween_callback(func(): _facteur.rotation.y = PI / 2; _geste("pedale"); _roule(true))
	_tour.tween_property(_velo, "position", _p(13, 0, 0), 2.8).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	_tour.parallel().tween_property(_facteur, "position", _p(13, 0, 0), 2.8).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN)
	_tour.tween_callback(_fin)

func _prend() -> void:
	_montre_sur_velo("colis_2", false)
	_geste("porte")
	_colis = _charge("aurore_colis.glb")
	remove_child(_colis)
	_facteur.add_child(_colis)
	_colis.scale = Vector3.ONE * 0.78
	_colis.position = Vector3(0, 1.65, 0.95)

func _pose() -> void:
	_colis.reparent(self)
	var t := create_tween()
	t.tween_property(_colis, "position", _p(0.2, 0.02, -5.1), 0.5)
	t.parallel().tween_property(_colis, "rotation", Vector3.ZERO, 0.5)
	t.parallel().tween_property(_colis, "scale", Vector3.ONE * echelle, 0.5)
	t.tween_callback(func(): colis_livre.emit(_colis))

func _fin() -> void:
	tournee_finie.emit()
	if en_boucle:
		livrer()
