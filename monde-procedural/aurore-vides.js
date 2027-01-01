/* ════ -aurore- : pièces vides, meubles rangés à côté ════
   La pièce est au centre ; chaque meuble est une partie à son nom, posée sur un plancher à part.
   L'export .glb donne un nœud par meuble (pivot au sol, face vers +z) : on n'a plus qu'à les glisser dans la pièce. */
(() => {
  const { pick, ajoute, partie } = Aurore, M = Aurore.meubles;
  /* [nom, fonction, largeur] */
  const CATALOGUE = {
    salon: [["canape", M.canape], ["fauteuil", M.fauteuil], ["table_basse", M.table_basse], ["bibliotheque", M.bibliotheque], ["cheminee", M.cheminee_salon], ["tapis", (q, r) => M.tapis(q, r, 0, 0, 1.15, .85)], ["lampadaire", (q, r) => M.lampe(q, r, 0, 0, 0, .95)], ["plante", (q, r) => M.plante(q, r, 0, 0, 0, 1.3)]],
    chambre: [["lit", M.lit], ["chevet", M.chevet], ["armoire", M.armoire], ["commode", M.commode], ["bureau", M.bureau], ["chaise", M.chaise]],
    cuisine: [["cuisine", M.cuisine], ["frigo", M.frigo], ["table", M.table], ["chaise", M.chaise], ["chaise", M.chaise]],
    bain: [["baignoire", M.baignoire], ["lavabo", M.lavabo], ["toilettes", M.toilettes]],
    decor: [["cadre", (q, r) => M.cadre_mur(q, r, 0, .1, 0, 0, .3, .22)], ["fenetre", (q, r) => M.fenetre_mur(q, r, 0, .1, 0, 0)],
      ["pouf", (q, r) => { const c = pick(r, M.TISSU); q.peint(c, "toile", { e: 2 }).loft([[0, .13, .13], [.06, .17, .17], [.14, .16, .16], [.19, .08, .08], [.195, 0, 0]], 14); }],
      ["coussins", (q, r) => { for (let i = 0; i < 3; i++) q.peint(pick(r, M.TISSU), "toile", { e: 3 }).dans({ x: -.15 + i * .15, y: .09, ry: i * .4 - .4, rz: i * .2 - .2 }, p => p.boite(0, -.08, 0, .17, .16, .07, { r: .02 })); }],
      ["vase", (q, r) => { q.peint(pick(r, M.TISSU), "uni").tour([[.05, 0], [.1, .1], [.05, .22], [.06, .27]], 12); for (let i = 0; i < 7; i++) Aurore.fleur(q, r, pick(r, ["tulipe", "marguerite", "rose"]), Math.sin(i * 2.4) * .05, .08, Math.cos(i * 2.4) * .05, {}); }],
      ["livres", (q, r) => { for (let i = 0, y = 0; i < 5; i++) { const h = .03 + r() * .025; q.peint(pick(r, M.TISSU), "uni").dans({ y, ry: r() * .5 - .25 }, p => p.boite(0, 0, 0, .22, h, .16)); y += h; } }],
      ["horloge", q => { q.peint("#A87850", "bois").boite(0, 0, 0, .28, .06, .18).boite(0, .06, 0, .22, .6, .15).boite(0, .66, 0, .3, .3, .18); q.peint("#FFF8EC", "uni"); Aurore.rouleau(q, 0, .81, .095, .11, .01, "z", 18); q.peint("#3C3448", "uni").boite(0, .81, .105, .012, .075, .006).boite(.025, .808, .106, .055, .012, .006); q.peint("#E8D090", "metal"); Aurore.barre(q, [0, .6, .085], [0, .22, .085], .008); q.boule(0, .2, .09, .045, .045, .012, 12); }],
      ["aquarium", (q, r) => { q.peint("#A87850", "bois", { e: 2 }).boite(0, 0, 0, .5, .34, .26); q.peint("#7CCCE0", "eau").boite(0, .34, 0, .44, .26, .22); q.peint("#3C3448", "uni").boite(0, .6, 0, .47, .03, .25); for (let i = 0; i < 4; i++) { const x = -.15 + i * .1, y = .4 + r() * .14; q.peint(pick(r, ["#F89030", "#F0545C", "#FFE060", "#F880AC"]), "lueur").boule(x, y, .115, .035, .022, .01, 8).boule(x - .038, y, .115, .012, .022, .006, 6); } }],
      ["portemanteau", (q, r) => { q.peint("#8A6050", "bois").tour([[.16, 0], [.14, .03], [.028, .06], [.025, .95]], 10); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; Aurore.barre(q, [0, .86, 0], [Math.cos(a) * .12, .95, Math.sin(a) * .12], .012); } q.boule(0, .98, 0, .04, .04, .04, 8); q.peint(pick(r, M.TISSU), "toile", { e: 2 }).boite(.12, .52, 0, .06, .4, .18, { r: .01 }); }]],
  };
  const TOUT = Object.values(CATALOGUE).flat();

  /* la pièce au milieu, les meubles en rangées à sa droite */
  const vide = (liste, w, d, opts = {}, colonnes = 5) => (m, seed) => {
    const r = DS.hasard(seed);
    M.piece(m, r, { w, d, ...opts });
    const pas = 1.35, prof = 1.15, x0 = w / 2 + .35 + pas / 2, rangs = Math.ceil(liste.length / colonnes), z0 = -(rangs - 1) * prof / 2;
    m.peint("#E8E0D4", "dallage", { e: 1.5 }).boite(x0 + (colonnes - 1) * pas / 2, -.14, 0, colonnes * pas + .1, .12, rangs * prof + .1);
    liste.forEach(([nom, f], i) => { const p = { x: x0 + (i % colonnes) * pas, z: z0 + Math.floor(i / colonnes) * prof, y: -.02 }, graine = seed * 31 + i; partie(m, nom, q => f(q, DS.hasard(graine)), { place: () => p }); });
    m.emprise = [w + colonnes * pas + 1, Math.max(d, rangs * prof) + .5];
  };
  const carrelage = { sol_: "carreau", solC: "#D8D0C8" };
  ajoute("vides", "Pièces vides (Godot) -aurore-", [
    ["vide_salon", "Salon vide et ses meubles", vide([...CATALOGUE.salon, ...CATALOGUE.decor], 2.6, 2.2, {}, 5)],
    ["vide_chambre", "Chambre vide et ses meubles", vide([...CATALOGUE.chambre, ...CATALOGUE.decor], 2.4, 2, {}, 4)],
    ["vide_cuisine", "Cuisine vide et ses meubles", vide(CATALOGUE.cuisine, 2.4, 2, carrelage, 3)],
    ["vide_bain", "Salle de bain vide et ses meubles", vide(CATALOGUE.bain, 1.9, 1.5, { sol_: "mosaique", solC: "#C8E0E4" }, 2)],
    ["vide_grande", "Grande pièce vide et tous les meubles", vide(TOUT, 4.6, 3.4, {}, 6)],
    ["vide_petite", "Petite pièce vide et tous les meubles", vide(TOUT, 1.9, 1.6, {}, 6)],
  ]);
})();
