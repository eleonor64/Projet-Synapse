"""Basket modelée avec Blender (module bpy), exportée en triangles colorés par rôle.
Usage : python chaussure.py  →  écrit chaussure.js (et chaussure.blend) à côté.
Repère Blender : X largeur, -Y avant, Z haut. Repère du moteur : (x, y, z) = (X, Z, -Y)."""
import json, math, os
import bpy      # à importer avant bmesh et mathutils
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ICI = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)

def P(x, f, z):                      # x largeur, f avant, z haut
    return Vector((x, -f, z))

def objet(nom, bm, role):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nom); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nom, me); ob["role"] = role
    bpy.context.collection.objects.link(ob)
    return ob

def biseau(ob, largeur, segments=1):
    m = ob.modifiers.new("biseau", "BEVEL"); m.width = largeur; m.segments = segments; m.limit_method = "ANGLE"

# ── la tige : des sections le long du pied, puis une subdivision ──
#   (avant, demi-largeur, hauteur du dessus)
SECTIONS = [(-.40, .27, .62), (-.34, .36, .73), (-.18, .385, .73), (.03, .38, .66), (.19, .38, .60),
            (.36, .40, .56), (.50, .39, .53), (.59, .33, .46), (.645, .19, .35)]
OUVERTES = range(1, 3)               # bandes du dessus laissées ouvertes (le col)

def tige():
    bm = bmesh.new()
    anneaux = []
    for f, w, t in SECTIONS:
        demi = [(w * .99, .21), (w * 1.03, .30), (w * .97, .21 + (t - .21) * .66), (w * .62, .21 + (t - .21) * .95)]
        pts = demi + [(0, t)] + [(-x, z) for x, z in reversed(demi)]
        anneaux.append([bm.verts.new(P(x, f, z)) for x, z in pts])
    n = len(anneaux[0])
    for j in range(len(anneaux) - 1):
        for i in range(n - 1):
            if j in OUVERTES and 2 <= i <= 5: continue
            bm.faces.new((anneaux[j][i], anneaux[j][i + 1], anneaux[j + 1][i + 1], anneaux[j + 1][i]))
    bm.faces.new(anneaux[0]); bm.faces.new(list(reversed(anneaux[-1])))
    ob = objet("tige", bm, "dessus")
    biseau(ob, .03)
    return ob

def contour(k, dk=0.0):
    """contour de la semelle vu de dessus"""
    d = [(w * k + dk, f * k) for f, w, _ in SECTIONS]
    return [(x, f) for x, f in d] + [(-x, f) for x, f in reversed(d)]

def galette(nom, pts, z0, z1, role, b=.03, evase=1.0):
    bm = bmesh.new()
    bas = [bm.verts.new(P(x * evase, f * evase, z0)) for x, f in pts]
    haut = [bm.verts.new(P(x, f, z1)) for x, f in pts]
    n = len(pts)
    for i in range(n):
        bm.faces.new((bas[i], bas[(i + 1) % n], haut[(i + 1) % n], haut[i]))
    bm.faces.new(haut); bm.faces.new(list(reversed(bas)))
    ob = objet(nom, bm, role); biseau(ob, b)
    return ob

def ruban(nom, lignes, epaisseur, role, b=.012):
    """une plaque courbe épaisse : une grille de points (rangées de même longueur)"""
    bm = bmesh.new()
    v = [[bm.verts.new(p) for p in l] for l in lignes]
    for j in range(len(v) - 1):
        for i in range(len(v[0]) - 1):
            bm.faces.new((v[j][i], v[j][i + 1], v[j + 1][i + 1], v[j + 1][i]))
    ob = objet(nom, bm, role)
    s = ob.modifiers.new("epaisseur", "SOLIDIFY"); s.thickness = epaisseur; s.offset = 0
    biseau(ob, b)
    return ob

haut = tige()
galette("semelle", contour(1.05, .006), 0.0, .20, "semelle", .045, evase=.96)
galette("lisere", contour(1.025, .002), .195, .255, "lisere", .012)

# col : un bourrelet autour de l'ouverture et un fond sombre
def tube(nom, pts, rayon, role, ferme=False, res=1):
    cu = bpy.data.curves.new(nom, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = rayon; cu.bevel_resolution = res; cu.use_fill_caps = True
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
    for k, p in enumerate(pts): sp.points[k].co = (*p, 1)
    sp.use_cyclic_u = ferme
    ob = bpy.data.objects.new(nom, cu); ob["role"] = role; bpy.context.collection.objects.link(ob)
    return ob

col = [(.20 * math.sin(a), -.15 + .19 * math.cos(a), .69 + .02 * math.cos(a) * -1) for a in [i / 12 * math.tau for i in range(12)]]
tube("col", [P(x, f, z) for x, f, z in col], .042, "dessus_clair", ferme=True)
galette("fond", [(x * .95, (f + .15) * .95 - .15) for x, f, _ in col], .60, .63, "sombre", .0)

# languette : couchée sur le cou-de-pied puis redressée
TRACE = [(.33, .52, .19), (.24, .66, .225), (.17, .82, .235), (.14, .945, .215), (.13, .985, .15)]   # (avant, haut, demi-largeur)
def points_languette(avance, retrait=1.0):
    return [[P(x * w * retrait, f + avance - (.035 * x * x), z) for x in (-1, -.55, 0, .55, 1)] for f, z, w in TRACE]
ruban("languette", points_languette(0), .075, "languette")
ruban("languette_creux", [l for l in points_languette(.042, .76)][2:4], .012, "sombre", .004)

# boucle : un cadre d'un seul tenant, posé à plat sur la languette
def boucle(centre_f, centre_z, pente):
    bm = bmesh.new()
    def q(u, v, e):
        return bm.verts.new(P(u, centre_f - v * math.sin(pente) + e * math.cos(pente), centre_z + v * math.cos(pente) + e * math.sin(pente)))
    def rect(w, h, e): return [q(-w, -h, e), q(w, -h, e), q(w, h, e), q(-w, h, e)]
    a, b, c, d = rect(.195, .13, 0), rect(.115, .062, 0), rect(.195, .13, .06), rect(.115, .062, .06)
    for i in range(4):
        j = (i + 1) % 4
        for quatre in ((c[i], c[j], d[j], d[i]), (a[j], a[i], b[i], b[j]), (a[i], a[j], c[j], c[i]), (d[i], d[j], b[j], b[i])):
            bm.faces.new(quatre)
    ob = objet("boucle", bm, "blanc"); biseau(ob, .014)

boucle(.265, .69, math.radians(30))

# lacets posés sur la surface réelle de la tige
dg = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(haut, dg)
def sur(x, f, saillie):
    p, n, *_ = bvh.ray_cast(P(x, f, 2), Vector((0, 0, -1)))
    return p + Vector((0, 0, saillie))
for k, (f0, f1) in enumerate([(.36, .48), (.48, .36)]):
    tube(f"lacet{k}", [sur(-.17 + .34 * t, f0 + (f1 - f0) * t, .024 + .012 * k) for t in (0, .25, .5, .75, 1)], .027, "lacet")
for f in (.36, .48):
    for s in (-1, 1):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.04, location=sur(s * .19, f, .02))
        bpy.context.object["role"] = "blanc"

# ── export : tous les triangles, modificateurs appliqués, avec leur rôle ──
dg = bpy.context.evaluated_depsgraph_get()
tris = []
for ob in bpy.context.scene.collection.all_objects:
    ev = ob.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles()
    for t in me.loop_triangles:
        pts = [ev.matrix_world @ me.vertices[i].co for i in t.vertices]
        tris.append([ob["role"], *[round(c, 4) for p in pts for c in (p.x * .89, p.z, -p.y * .95)]])
    ev.to_mesh_clear()
with open(os.path.join(ICI, "chaussure.js"), "w") as fh:
    fh.write("/* généré par chaussure.py — ne pas modifier à la main */\nglobalThis.CHIBI_CHAUSSURE = " + json.dumps(tris, separators=(",", ":")) + ";\n")
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ICI, "chaussure.blend"), compress=True)
print(len(tris), "triangles")
