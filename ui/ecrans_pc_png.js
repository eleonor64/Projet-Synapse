/* les écrans de PC en PNG (pour Godot), et en petit pour les moniteurs 3D (chibi-toy/cybercafe-ecrans.js) : node ecrans_pc_png.js (demande Playwright) */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const dir = path.join(__dirname, "cybercafe", "pc");
(async () => {
  const nav = await chromium.launch(), page = await nav.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: "reduce" });
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".svg"))) {
    await page.goto("file://" + path.join(dir, f));
    await page.screenshot({ path: path.join(dir, f.replace(".svg", ".png")) });
  }
  /* les moniteurs 3D : les mêmes en 640 × 360, réunis dans un script (les pages marchent ainsi sans serveur) */
  const petit = await nav.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: .5, reducedMotion: "reduce" }), images = {};
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".svg"))) {
    await petit.goto("file://" + path.join(dir, f));
    images[f.replace(".svg", "")] = "data:image/jpeg;base64," + (await petit.screenshot({ type: "jpeg", quality: 86 })).toString("base64");
  }
  fs.writeFileSync(path.join(__dirname, "../chibi-toy/cybercafe-ecrans.js"), "/* produit par ui/ecrans_pc_png.js : ne pas modifier à la main */\nwindow.CafeEcrans = " + JSON.stringify(images) + ";\n");
  await nav.close();
})();
