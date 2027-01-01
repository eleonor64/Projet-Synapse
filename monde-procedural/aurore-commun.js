/* ════ -aurore- : petites pièces communes aux nouveaux modèles ════
   Les modèles s'ajoutent au catalogue de MondeGenerateurs ; leur nom porte « -aurore- ». */
window.Aurore = (() => {
  const TAU = Math.PI * 2;
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const rng = (r, a, b) => a + r() * (b - a);
  const { nuance } = Maisons;

  /* range des modèles dans une catégorie (créée au besoin) : [id, nom, fonction] */
  function ajoute(cle, nomCategorie, liste) {
    const C = MondeGenerateurs.CATALOG;
    if (!C[cle]) C[cle] = { nom: nomCategorie, items: [] };
    for (const [id, nom, fn] of liste) C[cle].items.push({ id: "aurore_" + id, nom: nom + " -aurore-", fn });
  }

  /* un disque de sol bombé (herbe, sable, pavés, eau) ; absent sur la carte */
  function sol(m, rx, rz = rx, { c = "#A6CF8C", t = "herbe", bord = "#A58C8C" } = {}) {
    if (m._sansMotte) return;
    m.peint(bord, "pierre").loft([[-.3, rx * .6, rz * .58], [-.14, rx * .93, rz * .93], [-.05, rx * .98, rz * .98]], 18, { tours: 4 });
    m.peint(c, t, { e: 1.4 }).loft([[-.06, rx, rz], [-.005, rx * .98, rz * .98], [.012, rx * .6, rz * .6], [.016, 0, 0]], 18, { plan: 1 });
  }
  const paves = (m, rx, rz) => sol(m, rx, rz, { c: "#CFC8BE", t: "dallage", bord: "#9C94A0" });
  const mer = (m, rx, rz) => sol(m, rx, rz, { c: "#6FC3CC", t: "eau", bord: "#3E7888" });

  /* un anneau debout dans le plan xy */
  const anneau = (m, x, y, z, R, r, n = 16, seg = 5) => m.membre(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU; return [x + Math.cos(a) * R, y + Math.sin(a) * R, z, r]; }), seg);
  /* une barre entre deux points */
  const barre = (m, a, b, r, seg = 5) => m.membre([[...a, r], [...b, r]], seg);
  /* un cylindre couché, d'axe x (ax = "x") ou z */
  const rouleau = (m, x, y, z, r, long, ax = "x", seg = 10) => m.dans({ x, y, z, ...(ax === "x" ? { rz: Math.PI / 2 } : { rx: Math.PI / 2 }) }, q => q.tour([[r, -long / 2], [r, long / 2]], seg));

  return { TAU, pick, rng, nuance, ajoute, sol, paves, mer, anneau, barre, rouleau };
})();
