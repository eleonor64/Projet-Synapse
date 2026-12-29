#!/usr/bin/env python3
"""Fabrique les modèles 3D de l'appli à partir de l'atelier, sans les refusés (refuses.txt) :
    python3 outils/ds/faire_appli.py   puis   python3 build.py   (--moteur : seulement ds.js)
assets/modeles/ : ds (moteur et modèles), statues, oeuvres, chargés seulement quand on en a besoin. Leur nom porte une empreinte
du contenu (ds.1a2b3c4d.js) : un fichier modifié n'est jamais confondu avec celui que le navigateur a gardé. sw.js est tenu à jour.
src/data/17-modeles.js : la liste (nom, famille, vue), toujours dans l'appli."""
import base64, hashlib, json, re, subprocess, sys, tempfile
from pathlib import Path
d = Path(__file__).resolve().parent; racine = d.parent.parent; plans = racine / "assets/plans"; sortie = racine / "assets/modeles"; sortie.mkdir(exist_ok=True)
refus = {m for l in (d / "refuses.txt").read_text(encoding="utf8").splitlines() if not l.startswith("#") for m in l.split()}
PREFIXE = {"S": "sch-", "T": "sch-", "rel": "rel-", "el": "ele-", "tableau": "tab-", "retable": "tab-", "manuscrit": "ms-"}
def trie(t):
    """retire les modèles refusés : un modèle commence en début de ligne, sa suite est toujours en retrait"""
    out, saute, otes = [], False, []
    for l in t.split("\n"):
        if saute and l[:1] not in (" ", "\t"): saute = False
        m = None if saute else re.match(r'(ajoute|rel|el|A|S|T|tableau|retable|manuscrit)\("([^"]+)"', l)
        if m and PREFIXE.get(m[1], "") + m[2] in refus: saute = True; otes.append(PREFIXE.get(m[1], "") + m[2])
        if not saute: out.append(l)
    return "\n".join(out), otes
lis = lambda f: (d / f).read_text(encoding="utf8"); js, otes = [lis("moteur.js"), "/* statues.js et oeuvres.js arrivent à part, quand on les demande */"], []
for f in ("modeles.js", "tableaux.js", "animaux.js", "reliques.js", "elements.js", "reliques2.js", "reliques3.js", "reliques4.js", "schemas2.js", "schemas3.js", "schemas4.js", "statues3.js"): t, o = trie(lis(f)); js.append(t); otes += o
assert set(otes) == refus, refus ^ set(otes)
if "--moteur" in sys.argv:
    """v0.9.90 : seul le moteur a changé. On ne refait que ds.*.js ; marche partout, sans sips ni cwebp"""
    texte = "\n".join(js); nom = f"ds.{hashlib.sha1(texte.encode()).hexdigest()[:8]}.js"
    for f in sortie.glob("ds.*.js"): f.unlink()
    (sortie / nom).write_text(texte, encoding="utf8")
    for f in (racine / "src/data/17-modeles.js", racine / "sw.js"): s, n = re.subn(r"ds\.[0-9a-f]{8}\.js", nom, f.read_text(encoding="utf8")); assert n == 1, (f, n); f.write_text(s, encoding="utf8")
    print("moteur seul :", nom); sys.exit()
for f in sortie.glob("*.js"): f.unlink()
FICHIERS = {}
def range_(nom, texte): FICHIERS[nom] = f"{nom}.{hashlib.sha1(texte.encode()).hexdigest()[:8]}.js"; (sortie / FICHIERS[nom]).write_text(texte, encoding="utf8")
range_("ds", "\n".join(js)); range_("statues", lis("statues.js").replace("const DS_STATUES", "var DS_STATUES", 1))
voir = r'''const fs=require("fs");(0,eval)(process.argv.slice(1).map(f=>fs.readFileSync(f,"utf8")).join("\n")+"\n;globalThis.X=[DS,DS_MODELES,DS_SOURCES,DS_STATUES]");const [DS,L,S,ST]=X;
console.log(JSON.stringify({S,L:L.map(m=>{const M=DS.modele(m.f);return {id:m.id,nom:m.nom,fam:m.fam,de:m.de,yaw:m.yaw,pitch:m.pitch,relique:m.relique,image:M.image||m.image,statue:!!(ST[m.id]||M.cuit),scans:M.scans&&M.scans.filter((x,i,l)=>x!==m.id&&l.indexOf(x)===i).join(" "),schema:m.schema}})}))'''
R = json.loads(subprocess.run(["node", "-e", voir, str(sortie / FICHIERS["statues"]), str(sortie / FICHIERS["ds"])], capture_output=True, text=True, check=True).stdout)
img = {}
with tempfile.TemporaryDirectory() as t:
    for i in dict.fromkeys(m["image"] for m in R["L"] if m.get("image")):
        src, out = plans / f"{i}.webp", Path(t) / f"{i}.webp"; w, h = map(int, re.findall(r"pixel(?:Width|Height): (\d+)", subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(src)], capture_output=True, text=True).stdout))
        subprocess.run(["cwebp", "-quiet", "-q", "80", "-resize", *(["520", "0"] if w >= h else ["0", "520"]), str(src), "-o", str(out)], check=True); img[i] = "data:image/webp;base64," + base64.b64encode(out.read_bytes()).decode()
range_("oeuvres", "/* Les œuvres encadrées, entières : une image lue depuis un fichier ne peut pas être posée sur un volume hors ligne */\nvar DS_IMAGES = {" + ",".join(f'{k}:"{v}"' for k, v in img.items()) + "};\n")
L = [[m["id"], m["nom"], m["fam"], {k: v for k, v in (("de", m.get("de")), ("y", m.get("yaw")), ("p", m.get("pitch")), ("im", m.get("image")), ("st", 1 if m["statue"] else None), ("sc", m.get("scans")), ("l", m.get("schema"))) if v not in (None, "")}] for m in R["L"]]
for m in L:
    if m[2] == "Décor": m[3].pop("de", None)
ecris = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))
(racine / "src/data/17-modeles.js").write_text("/* ════ Modèles 3D validés (généré par outils/ds/faire_appli.py, ne pas éditer) ════ [identifiant, nom, famille, { de : auteur ou lieu, y et p : l'angle, im : œuvre encadrée, st : statue, sc : scans employés, l : légendes }] */\nconst MODELES = " + "[" + ",\n".join(map(ecris, L)) + "]" + ";\n/* les statues viennent de scans libres : [original, scanné par, licence, adresse] */\nconst MODELES_SOURCES = " + ecris(R["S"]) + ";\nconst MODELES_FICHIERS = " + ecris(FICHIERS) + ";\n", encoding="utf8")
sw = racine / "sw.js"; s = sw.read_text(encoding="utf8"); noms = iter(FICHIERS.values()); s2 = re.sub(r'"\./assets/modeles/[^"]+"', lambda m: f'"./assets/modeles/{next(noms)}"', s); assert s2.count("./assets/modeles/") == 3 and next(noms, None) is None and s2.count("./assets/usure/") >= 20; sw.write_text(s2, encoding="utf8")  # v0.9.90 : ne touche qu'aux trois fichiers de modèles (avant, la ligne entière était réécrite et les images d'usure disparaissaient)
print(len(L), "modèles,", len(otes), "refusés retirés ;", ", ".join(f"{f.name} {f.stat().st_size // 1024} Ko" for f in sorted(sortie.iterdir())), ";", len(img), "œuvres")
