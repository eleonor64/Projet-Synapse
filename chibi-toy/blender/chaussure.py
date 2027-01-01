"""Basket modelée avec Blender (module bpy), exportée en triangles.
Usage : python chaussure.py  →  écrit chaussure.js (et chaussure.blend) à côté.
Repère Blender : X largeur, -Y avant, Z haut. Repère du moteur : (x, y, z) = (X, Z, -Y).
Chaque triangle sort avec un rôle (recoloré par figurine) et une valeur claire ou foncée."""
import json, math, os, random
import bpy      # à importer avant bmesh et mathutils
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ICI = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(7)

def P(x, f, z):                      # x largeur, f avant, z haut
    return Vector((x, -f, z))

def objet(nom, bm, role):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nom, me); ob["role"] = role
    bpy.context.collection.objects.link(ob)
    return ob

def biseau(ob, largeur):
    m = ob.modifiers.new("biseau", "BEVEL"); m.width = largeur; m.segments = 1; m.limit_method = "ANGLE"

def prisme(nom, etages, role, b=.02):
    """des contours de même taille empilés : [(z, [(x, f), ...]), ...]"""
    bm = bmesh.new()
    v = [[bm.verts.new(P(x, f, z)) for x, f in pts] for z, pts in etages]
    n = len(v[0])
    for j in range(len(v) - 1):
        for i in range(n):
            bm.faces.new((v[j][i], v[j][(i + 1) % n], v[j + 1][(i + 1) % n], v[j + 1][i]))
    bm.faces.new(v[-1]); bm.faces.new(list(reversed(v[0])))
    ob = objet(nom, bm, role)
    if b: biseau(ob, b)
    return ob

# ── semelle : face avant large et plate, pans coupés, peinte en grands triangles ──
#   sommets du contour (x, avant) : avant-droit → arrière → avant-gauche → milieu de la face
PLAN = [(.212, .572), (.298, .526), (.352, .42), (.357, .12), (.347, -.22), (.24, -.39),
        (-.24, -.39), (-.347, -.22), (-.357, .12), (-.352, .42), (-.298, .526), (-.212, .572), (0, .6)]
def plan(k): return [(x * k, f * k) for x, f in PLAN]

def peinte(nom, faces, role):
    """des triangles donnés un à un, chacun avec sa valeur"""
    bm = bmesh.new(); vus = {}
    def v(p):
        cle = tuple(round(c, 5) for c in p)
        if cle not in vus: vus[cle] = bm.verts.new(P(*p))
        return vus[cle]
    tons = []
    for pts, ton in faces:
        bm.faces.new([v(p) for p in pts]); tons.append(ton)
    ob = objet(nom, bm, role)
    at = ob.data.attributes.new("ton", "FLOAT", "FACE")
    for d, t in zip(at.data, tons): d.value = t
    return ob

def bande(k0, z0, k1, z1, tons):
    """les quadrilatères entre deux contours, deux triangles chacun"""
    a, b, n, out = plan(k0), plan(k1), len(PLAN), []
    for i in range(n):
        j = (i + 1) % n
        if tons[i] is None: continue
        t1, t2 = tons[i]
        out.append(([(*a[i], z0), (*a[j], z0), (*b[i], z1)], t1))
        out.append(([(*a[j], z0), (*b[j], z1), (*b[i], z1)], t2))
    return out

N = len(PLAN)
#   filet sombre en bas, arête claire en haut
faces = bande(.94, 0.0, 1.012, .035, [(.66, .66)] * N)
faces += bande(1.012, .186, .993, .208, [(1.3, 1.3)] * N)
#   flancs : pans sombres (les deux derniers segments sont la face avant, faite à part)
flancs = [(1.14, 1.08), (1.0, 1.06), (.93, .98), (1.02, .95), (.95, 1.0), (.98, 1.02), (1.0, .95),
          (.95, 1.02), (1.07, 1.0), (1.02, 1.08), (.86, .9), None, None]
peinte("flancs", bande(1.012, .035, 1.012, .186, flancs), "flanc")
#   face avant, à peine bombée : quatre grands triangles
g, m, d = (tuple(c) for c in (plan(1.012)[-2], plan(1.012)[-1], plan(1.012)[0]))
bas, hau = .035, .186
for pts, ton in [(((*g, bas), (*m, bas), (*g, hau)), .93), (((*g, hau), (*m, bas), (*m, hau)), 1.2),
                 (((*m, bas), (*d, hau), (*m, hau)), 1.08), (((*m, bas), (*d, bas), (*d, hau)), 1.02)]:
    faces.append((list(pts), ton))
#   dessus et dessous
haut_, bas_ = plan(.995), plan(.94)
for i in range(1, N - 1):
    faces.append(([(*haut_[0], .208), (*haut_[i], .208), (*haut_[i + 1], .208)], 1.0))
    faces.append(([(*bas_[0], 0), (*bas_[i + 1], 0), (*bas_[i], 0)], .56))
peinte("semelle", faces, "semelle")
prisme("lisere", [(.2, plan(.985)), (.215, plan(1.0)), (.265, plan(.995)), (.28, plan(.955))], "lisere", 0)

# ── tige : bout rond et haut, col qui enserre la chaussette ──
#   (avant, demi-largeur, hauteur du dessus)
SECTIONS = [(-.37, .25, .58), (-.29, .325, .66), (-.12, .345, .64), (.08, .34, .60),
            (.24, .355, .585), (.38, .35, .545), (.48, .305, .475), (.545, .18, .375)]
def tige():
    bm = bmesh.new()
    anneaux = []
    for f, w, t in SECTIONS:
        z = lambda k: .26 + (t - .26) * k
        col = .64 if f in (-.29, -.12) else .78
        demi = [(w * .98, .26), (w * 1.02, z(.38)), (w * .88, z(col)), (w * .5, z(.97))]
        pts = demi + [(0, t)] + [(-x, h) for x, h in reversed(demi)]
        anneaux.append([bm.verts.new(P(x, f, h)) for x, h in pts])
    n = len(anneaux[0])
    for j in range(len(anneaux) - 1):
        for i in range(n - 1):
            if j in (0, 1, 2) and 2 <= i <= 5: continue          # le col reste ouvert
            bm.faces.new((anneaux[j][i], anneaux[j][i + 1], anneaux[j + 1][i + 1], anneaux[j + 1][i]))
    bm.faces.new(anneaux[0]); bm.faces.new(list(reversed(anneaux[-1])))
    ob = objet("tige", bm, "dessus"); biseau(ob, .016)
    return ob
haut = tige()

def tube(nom, pts, rayon, role, ferme=False):
    cu = bpy.data.curves.new(nom, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = rayon; cu.bevel_resolution = 0; cu.use_fill_caps = True
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
    for k, p in enumerate(pts): sp.points[k].co = (*p, 1)
    sp.use_cyclic_u = ferme
    ob = bpy.data.objects.new(nom, cu); ob["role"] = role; bpy.context.collection.objects.link(ob)
    return ob

# ── languette : un volet à pans coupés, cadre clair autour d'un fond plus sombre ──
BASE_F, BASE_Z, PENTE = .28, .50, math.radians(13)        # couchée vers l'arrière
def volet(nom, contour, e0, e1, role, b):
    def q(u, v, e):
        return P(u, BASE_F - v * math.sin(PENTE) + e * math.cos(PENTE), BASE_Z + v * math.cos(PENTE) + e * math.sin(PENTE))
    bm = bmesh.new()
    a = [bm.verts.new(q(u, v, e0)) for u, v in contour]; c = [bm.verts.new(q(u, v, e1)) for u, v in contour]
    n = len(a)
    for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], c[(i + 1) % n], c[i]))
    bm.faces.new(c); bm.faces.new(list(reversed(a)))
    ob = objet(nom, bm, role)
    if b: biseau(ob, b)
    return q
volet("languette", [(-.165, 0), (.165, 0), (.202, .34), (.185, .385), (.115, .448), (-.115, .448), (-.185, .385), (-.202, .34)], -.07, .04, "languette", .016)
q = volet("creux", [(-.125, .02), (.125, .02), (.167, .345), (.1, .41), (-.1, .41), (-.167, .345)], .03, .062, "creux", 0)

# boucle : un cadre d'un seul tenant, légèrement pliée en son milieu (le haut dessine un M)
def boucle(cv):
    bm = bmesh.new()
    def cadre(w, h, e, creux_haut, creux_bas):
        pts = [(-w, -h, 0, 0), (0, -h, creux_bas, .012), (w, -h, 0, 0), (w, h, 0, 0), (0, h, creux_haut, .012), (-w, h, 0, 0)]
        return [bm.verts.new(q(u, cv + v - dv, e - de)) for u, v, dv, de in pts]
    a, b = cadre(.15, .128, .045, .012, .004), cadre(.09, .058, .045, .009, .004)
    c, d = cadre(.15, .128, .115, .012, .004), cadre(.09, .058, .115, .009, .004)
    for i in range(6):
        j = (i + 1) % 6
        for f in ((c[i], c[j], d[j], d[i]), (a[j], a[i], b[i], b[j]), (a[i], a[j], c[j], c[i]), (d[i], d[j], b[j], b[i])):
            bm.faces.new(f)
    ob = objet("boucle", bm, "boucle"); biseau(ob, .01)
boucle(.16)

# lacets croisés, posés sur la surface réelle de la tige
dg = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(haut, dg)
def sur(x, f, saillie):
    p, n, *_ = bvh.ray_cast(P(x, f, 2), Vector((0, 0, -1)))
    return p + Vector((0, 0, saillie))
for k, (f0, f1) in enumerate([(.372, .505), (.505, .372), (.432, .437)]):
    tube(f"lacet{k}", [sur(-.18 + .36 * t, f0 + (f1 - f0) * t, .02 + .012 * k) for t in (0, .25, .5, .75, 1)], .025 if k < 2 else .03, "lacet")
for s in (-1, 1):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=.056, location=sur(s * .205, .432, .03))
    bpy.context.object["role"] = "blanc"

# ── export : triangles, rôle et valeur ──
#   la semelle alterne clair et foncé d'un triangle à l'autre (la « peinture » de la référence)
dg = bpy.context.evaluated_depsgraph_get()
tris = []
for ob in bpy.context.scene.collection.all_objects:
    ev = ob.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles()
    role = ob["role"]
    par_face = {}
    for k, t in enumerate(me.loop_triangles):
        pts = [ev.matrix_world @ me.vertices[i].co for i in t.vertices]
        if "ton" in me.attributes: ton = me.attributes["ton"].data[t.polygon_index].value
        elif role == "dessus": ton = par_face.setdefault(t.polygon_index, random.choice((.93, 1.0, 1.0, 1.07)))
        else: ton = 1.0
        tris.append([role, round(ton, 3), *[round(c, 4) for p in pts for c in (p.x, p.z, -p.y)]])
    ev.to_mesh_clear()
with open(os.path.join(ICI, "chaussure.js"), "w") as fh:
    fh.write("/* généré par chaussure.py — ne pas modifier à la main */\nglobalThis.CHIBI_CHAUSSURE = " + json.dumps(tris, separators=(",", ":")) + ";\n")
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ICI, "chaussure.blend"), compress=True)
print(len(tris), "triangles")
