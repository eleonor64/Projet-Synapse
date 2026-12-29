#!/usr/bin/env python3
"""Assemble « Trieur de modèles.html » (un seul fichier, à ouvrir d'un double-clic) : moteur, statues, modèles, et les œuvres réduites à 420 pixels."""
import base64, re, subprocess, tempfile
from pathlib import Path
d = Path(__file__).resolve().parent; plans = d.parent.parent / "assets/plans"
FICHIERS = [f for f in ("moteur.js", "statues.js", "modeles.js", "tableaux.js", "animaux.js", "reliques.js", "elements.js", "reliques2.js", "reliques3.js", "reliques4.js", "schemas2.js", "schemas3.js", "schemas4.js", "statues3.js") if (d / f).exists()]
SERIE3 = [f for f in FICHIERS if re.match(r"(reliques[2-9]|schemas[2-9]|statues3)\.js", f)]  # seule la série 3 est à trier ; le reste lui sert de base
js = "\n".join(("DS_MODELES.serie3 = DS_MODELES.length;\n" if f == SERIE3[0] else "") + (d / f).read_text(encoding="utf8") for f in FICHIERS)
ids = [i for f in SERIE3 for i in re.findall(r'(?:tableau|retable|manuscrit|image)\("([a-z0-9]+)"', (d / f).read_text(encoding="utf8"))]
img = {}
with tempfile.TemporaryDirectory() as t:
    for i in dict.fromkeys(ids):
        src, out = plans / f"{i}.webp", Path(t) / f"{i}.webp"; w, h = map(int, re.findall(r"pixel(?:Width|Height): (\d+)", subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(src)], capture_output=True, text=True).stdout))
        subprocess.run(["cwebp", "-quiet", "-q", "78", "-resize", *(["420", "0"] if w >= h else ["0", "420"]), str(src), "-o", str(out)], check=True); img[i] = "data:image/webp;base64," + base64.b64encode(out.read_bytes()).decode()
js += "\nconst DS_IMAGES = {" + ",".join(f'{k}:"{v}"' for k, v in img.items()) + "};"
t = (d / "trieur-source.html").read_text(encoding="utf8").replace("/*@@MOTEUR@@*/", js)
(d.parent.parent / "Trieur de modèles.html").write_text(t, encoding="utf8"); print("écrit :", len(t) // 1024, "Ko,", len(img), "œuvres")
