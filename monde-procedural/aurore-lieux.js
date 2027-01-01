/* ════ -aurore- : le marché, et les grands intérieurs ════ */
(() => {
  const { TAU, pick, rng, nuance, ajoute, sol, paves, anneau, barre, rouleau } = Aurore;
  const M = Aurore.meubles, { BOIS, TISSU, pose, plante, tapis, lampe } = M;

  /* ── les marchandises : un étal porte des caisses penchées, pleines ── */
  const caisse = (m, x, y, z, w = .42, d = .34, rx = .22) => { m.peint("#C0925E", "bois", { e: 2 }).dans({ x, y, z, rx }, q => { q.boite(0, 0, 0, w, .025, d); [-1, 1].forEach(s => q.boite(s * w / 2, 0, 0, .025, .1, d).boite(0, 0, s * d / 2, w, .1, .025)); }); };
  const tas = (m, r, x, y, z, k, genre, w = .38, d = .3, rx = .22) => m.dans({ x, y, z, rx }, q => {
    const pas = genre === "pain" ? .13 : genre === "poisson" ? .11 : .09, nx = Math.floor(w / pas), nz = Math.floor(d / pas);
    for (let e = 0; e < 2; e++) for (let i = 0; i < nx - e; i++) for (let j = 0; j < nz - e; j++) {
      const px = (i - (nx - e - 1) / 2) * pas + rng(r, -.01, .01), pz = (j - (nz - e - 1) / 2) * pas, py = .07 + e * .065;
      q.peint(nuance(k, rng(r, .92, 1.12)), "uni");
      if (genre === "pain") { q.boule(px, py, pz, .045, .038, .072, 8); q.peint("#FCE4B4", "uni").boule(px, py + .036, pz, .012, .006, .045, 5); }
      else if (genre === "poisson") { q.boule(px, py - .02, pz, .03, .022, .07, 8).tri([px, py - .02, pz + .065], [px - .035, py - .02, pz + .11], [px + .035, py - .02, pz + .11]); q.peint("#2C3444", "uni").boule(px + .012, py, pz - .045, .008, .008, .008, 4); }
      else if (genre === "fromage") { rouleau(q, px, py - .01, pz, .044, .04, "z", 9); }
      else if (genre === "long") { q.membre([[px, py - .01, pz - .06, .01], [px, py, pz + .04, .028]], 5); q.peint("#5C9C5C", "uni").boule(px, py + .005, pz + .075, .022, .022, .025, 5); }
      else { q.boule(px, py, pz, .045, .042, .045, 7); if (genre === "fruit") q.peint("#5C8C48", "uni").boite(px, py + .036, pz, .008, .025, .008); }
    }
  });
  const ardoise = (m, x, y, z) => { m.peint("#C0925E", "bois").boite(x, y, z, .17, .13, .015); m.peint("#34303C", "uni").boite(x, y + .015, z + .01, .14, .1, .004); m.peint("#F8F4EC", "uni").boite(x - .015, y + .075, z + .014, .08, .012, .002).boite(x + .005, y + .045, z + .014, .09, .012, .002); };
  /* la baraque : comptoir, quatre poteaux, toile rayée à festons */
  function baraque(m, r, c, marchandises, { genre } = {}) {
    const W = 1.5;
    m.peint("#A87850", "bois", { e: 2 }).boite(0, 0, 0, W, .46, .62); m.boite(0, .46, .02, W + .1, .05, .72);
    m.peint(c, "toile", { e: 2 }).boite(0, .06, .312, W - .1, .34, .015); m.peint("#F8F0E0", "toile"); for (let i = -3; i <= 3; i += 2) m.boite(i * .18, .06, .322, .14, .34, .012);
    m.peint("#8A6450", "bois"); [-1, 1].forEach(s => { m.boite(s * W / 2, .46, -.3, .06, 1.08, .06); m.boite(s * W / 2, .46, .3, .06, .86, .06); });
    const n = 8, L = W + .34, e = L / n;
    for (let i = 0; i < n; i++) { const x = -L / 2 + (i + .5) * e, k = i % 2 ? "#F8F0E0" : c; m.peint(k, "toile", { e: 2 }).dans({ x, y: 1.47, z: .03, rx: .3 }, q => q.boite(0, 0, 0, e, .035, .92)); m.dans({ x, y: 1.34, z: .47 }, q => { q.peint(k, "toile").boite(0, 0, 0, e - .004, .07, .02); rouleau(q, 0, .0, 0, e / 2 - .004, .02, "z", 10); }); }
    marchandises.forEach(([k, g = genre], i) => { const x = -W / 2 + .27 + i * (W - .54) / (marchandises.length - 1); caisse(m, x, .54, .08, .42, .42); tas(m, r, x, .54, .08, k, g, .38, .38); });
    ardoise(m, -W / 2 + .2, .6, .36);
  }
  const panier = (m, r, x, z, k) => { m.peint("#B8885C", "toile", { e: 3 }).dans({ x, z }, q => q.tour([[.11, 0], [.16, .17]], 10)); for (let i = 0; i < 9; i++) m.peint(nuance(k, rng(r, .9, 1.15)), "uni").boule(x + Math.sin(i * 2.4) * .08 * (i < 6 ? 1 : .4), .18 + (i < 6 ? 0 : .055), z + Math.cos(i * 2.4) * .08 * (i < 6 ? 1 : .4), .048, .045, .048, 7); };
  const sacs = (m, r, x, z) => [[0, 0, "#E8D4A8"], [.24, .06, "#D8C090"]].forEach(([dx, dz, k]) => { m.peint(k, "toile", { e: 4 }).boule(x + dx, .15, z + dz, .13, .17, .12, 10).boule(x + dx, .33, z + dz, .05, .045, .05, 7); });

  const etal_fruits = (m, r) => { baraque(m, r, "#E0484C", [["#E8443C", "fruit"], ["#F8A830", "fruit"], ["#A8CC48", "fruit"]]); panier(m, r, .68, .56, "#F8D048"); caisse(m, -.6, 0, .6, .38, .3, 0); tas(m, r, -.6, 0, .6, "#C8385C", "fruit", .34, .26, 0); };
  const etal_legumes = (m, r) => { baraque(m, r, "#48A068", [["#F07830", "long"], ["#6CAC48", "rond"], ["#8C5CA8", "rond"]]); sacs(m, r, -.75, .55); panier(m, r, .7, .56, "#E0443C"); for (let i = 0; i < 3; i++) m.peint("#F89830", "uni").boule(.25 + i * .02, .11 + (i === 2 ? .13 : 0), .58 + (i % 2) * .13, .13, .11, .13, 10); };
  const etal_pain = (m, r) => { baraque(m, r, "#D8943C", [["#D89048"], ["#C07838"], ["#E8B068"]], { genre: "pain" }); m.peint("#B8885C", "toile", { e: 3 }).dans({ x: .72, z: .52 }, q => q.tour([[.1, 0], [.13, .34]], 10)); for (let i = 0; i < 6; i++) m.peint("#D89850", "uni").membre([[.72 + Math.sin(i) * .05, .15, .52 + Math.cos(i) * .05, .028], [.72 + Math.sin(i) * .14, .66, .52 + Math.cos(i) * .12, .03]], 6); sacs(m, r, -.78, .56); };
  const etal_poisson = (m, r) => { baraque(m, r, "#3C84C4", [["#A8C0D8"], ["#F09878"], ["#7CA8C0"]], { genre: "poisson" }); m.peint("#E8F8FF", "uni"); for (let i = 0; i < 26; i++) m.boule(rng(r, -.65, .65), .53, rng(r, .26, .36), .035, .025, .035, 5); m.peint("#9A6A4E", "bois", { e: 1.8 }).dans({ x: .75, z: .55 }, q => q.tour([[.13, 0], [.17, .2], [.14, .36]], 12)); m.peint("#6FC3CC", "eau").dans({ x: .75, z: .55 }, q => q.tour([[.13, .34], [0, .345]], 12)); };
  const etal_fromage = (m, r) => { baraque(m, r, "#8C64C0", [["#F8D058"], ["#FCE8B0"], ["#E8A030"]], { genre: "fromage" }); [[.66, .06], [.66, .17]].forEach(([x, y]) => m.peint("#F8C848", "uni").dans({ x, y: y - .06, z: .58 }, q => q.tour([[.17, 0], [.18, .05], [.17, .1], [0, .105]], 14))); panier(m, r, -.7, .56, "#F8F0E0"); };
  const etal_fleurs = (m, r) => {
    baraque(m, r, "#F07CA0", [["#F27BA8", "rond"], ["#F5DF4D", "rond"], ["#B98AE0", "rond"]]);
    for (const [x, z, y] of [[-.72, .56, 0], [-.4, .66, 0], [.48, .62, 0], [.76, .52, 0], [-.98, .2, 0], [.98, .2, 0]]) { m.peint(pick(r, ["#7CA8C0", "#C06F4C", "#E8E4DC"]), "uni").dans({ x, y, z }, q => q.tour([[.09, 0], [.12, .22]], 10)); const k = pick(r, ["#F27BA8", "#F5DF4D", "#FAF9F6", "#E0484C", "#B98AE0", "#F8A040"]); for (let i = 0; i < 8; i++) { const a = i * 2.4, d = .03 + (i % 3) * .035, h = .38 + (i % 4) * .04; m.peint("#5C9660", "uni").membre([[x, .2, z, .008], [x + Math.sin(a) * d, h, z + Math.cos(a) * d, .006]], 4); m.peint(k, "uni").boule(x + Math.sin(a) * d, h + .02, z + Math.cos(a) * d, .045, .038, .045, 7); m.peint("#F8E060", "uni").boule(x + Math.sin(a) * d, h + .055, z + Math.cos(a) * d, .014, .01, .014, 5); } }
  };
  const etal_poterie = (m, r) => {
    baraque(m, r, "#2C8C8C", [["#C06F4C", "fromage"], ["#5C8CB4", "fromage"]]);
    const vase = (x, y, z, k, s) => m.peint(k, "uni").dans({ x, y, z, s }, q => q.tour([[.05, 0], [.1, .08], [.09, .15], [.045, .2], [.06, .25]], 12));
    [-.5, -.17, .17, .5].forEach((x, i) => vase(x, .52, -.18, TISSU[(i * 2 + 1) % 7], 1)); vase(-.72, 0, .58, "#C06F4C", 1.5); vase(-.4, 0, .66, "#5C8CB4", 1); vase(.7, 0, .56, "#E8A860", 1.25);
  };
  function charrette(m, r) {
    m.peint("#A87850", "bois", { e: 2 }).boite(0, .34, 0, 1.0, .05, .56); [-1, 1].forEach(s => m.boite(0, .38, s * .27, 1.0, .16, .035)); [-1, 1].forEach(s => m.boite(s * .49, .38, 0, .035, .16, .56));
    m.peint("#8A6450", "bois"); [-1, 1].forEach(s => { barre(m, [-.5, .4, s * .2], [-.95, .52, s * .2], .022); anneau(m, .12, .25, s * .36, .25, .032, 16, 5); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; barre(m, [.12 - Math.cos(a) * .23, .25 - Math.sin(a) * .23, s * .36], [.12 + Math.cos(a) * .23, .25 + Math.sin(a) * .23, s * .36], .012, 4); } }); barre(m, [.12, .25, -.38], [.12, .25, .38], .025); barre(m, [-.38, 0, 0], [-.38, .34, 0], .025);
    tas(m, r, -.22, .34, 0, "#F89830", "rond", .44, .46, 0); tas(m, r, .24, .34, 0, "#6CAC48", "rond", .44, .46, 0);
  }
  function guirlande(m, a, b, n = 12) { let p = a; for (let i = 1; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * .22, a[2] + (b[2] - a[2]) * t]; barre(m.peint("#55505C", "uni"), p, q, .007, 3); m.peint(TISSU[i % 7], "toile").tri(p, q, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - .16, (p[2] + q[2]) / 2]).tri(q, p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - .16, (p[2] + q[2]) / 2]); p = q; } }
  function place_marche(m, seed) {
    const r = DS.hasard(seed);
    paves(m, 3.6, 3.1);
    const etals = [etal_fruits, etal_pain, etal_legumes, etal_fleurs];
    m.dans({ x: -1.15, z: -1.45 }, q => etals[0](q, r)); m.dans({ x: .95, z: -1.5 }, q => etals[1](q, r));
    m.dans({ x: -2.2, z: .35, ry: Math.PI / 2 }, q => etals[2](q, r)); m.dans({ x: 2.2, z: .25, ry: -Math.PI / 2 }, q => etals[3](q, r));
    m.dans({ x: .75, z: 1.35, ry: -.35 }, q => charrette(q, r));
    /* le puits au milieu, et les fanions d'un mât à l'autre */
    m.peint("#BFB9B4", "blocs", { e: 2.4 }).tour([[.4, 0], [.4, .34], [.34, .36]], 16); m.peint("#6FC3CC", "eau").tour([[.33, .3], [0, .31]], 16);
    m.peint("#8A6450", "bois"); [-1, 1].forEach(s => m.boite(s * .37, .3, 0, .07, .78, .07)); barre(m, [-.37, .95, 0], [.37, .95, 0], .025); m.peint("#C66852", "tuile").tour([[.55, 1.05], [0, 1.45]], 8); barre(m.peint("#D8C088", "toile"), [0, .95, 0], [0, .62, 0], .008, 3); m.peint("#9A6A4E", "bois").dans({ y: .48 }, q => q.tour([[.07, 0], [.085, .13]], 9));
    const mats = [[-2.6, -1.9], [2.6, -1.9], [2.5, 1.9], [-2.5, 1.9]];
    mats.forEach(([x, z]) => { m.peint("#8A6450", "bois").dans({ x, z }, q => q.tour([[.05, 0], [.035, 2.05]], 8)); m.peint("#FFD880", "lueur").boule(x, 2.1, z, .075, .09, .075, 8); });
    for (let i = 0; i < 3; i++) guirlande(m, [mats[i][0], 2.0, mats[i][1]], [mats[i + 1][0], 2.0, mats[i + 1][1]], 18);
    panier(m, r, -.85, 1.3, "#E0443C"); sacs(m, r, -1.5, 1.45); caisse(m, -.35, 0, 1.75, .42, .34, 0); tas(m, r, -.35, 0, 1.75, "#F8D048", "fruit", .38, .3, 0);
    m.emprise = [6.4, 5.4];
  }
  const seul = f => (m, seed) => { paves(m, 1.35, 1.15); f(m, DS.hasard(seed)); m.emprise = [2.4, 2]; };
  ajoute("marche", "Marché -aurore-", [["place", "Place du marché", place_marche], ["fruits", "Étal de fruits", seul(etal_fruits)], ["legumes", "Étal de légumes", seul(etal_legumes)], ["pain", "Étal du boulanger", seul(etal_pain)], ["poisson", "Étal du poissonnier", seul(etal_poisson)], ["fromage", "Étal du fromager", seul(etal_fromage)], ["fleurs", "Étal de fleurs", seul(etal_fleurs)], ["poterie", "Étal de poteries", seul(etal_poterie)],
    ["charrette", "Charrette de légumes", (m, seed) => { paves(m, 1.15, .9); charrette(m, DS.hasard(seed)); }]]);

  /* ── les grands intérieurs : plusieurs coins, des cloisons basses pour voir partout ── */
  function coque(m, r, { w, d, h = 1.5, zones }) {
    const mur = pick(r, ["#F0E4CC", "#E4CCC4", "#CCDCD0", "#D8D4E4", "#F4DCB0"]);
    m.peint("#7C6470", "pierre").boite(-.05, -.22, -.05, w + .2, .14, d + .2);
    m.plancher = .8;
    zones.forEach(([x0, x1, z0, z1, mat, col]) => m.peint(col, mat, { e: 2.2 }).boite((x0 + x1) / 2, -.08, (z0 + z1) / 2, x1 - x0, .08, z1 - z0));
    m.peint(mur, "papier").boite(0, -.08, -d / 2 - .05, w + .2, h + .08, .1).boite(-w / 2 - .05, -.08, 0, .1, h + .08, d);
    m.peint(nuance(mur, .76), "bois", { e: 2 }).boite(0, 0, -d / 2 + .008, w, .09, .016).boite(-w / 2 + .008, 0, 0, .016, .09, d);
    m.peint("#8A6A5C", "bois").boite(0, h, -d / 2 - .05, w + .22, .07, .13).boite(-w / 2 - .05, h, 0, .13, .07, d + .02);
    m.plancher = 0;
    return mur;
  }
  /* une cloison à mi-hauteur entre deux points, alignée sur x ou z */
  const cloison = (m, mur, x0, z0, x1, z1, h = .52) => { const lx = Math.abs(x1 - x0) || .08, lz = Math.abs(z1 - z0) || .08; m.peint(mur, "papier").boite((x0 + x1) / 2, 0, (z0 + z1) / 2, lx, h, lz); m.peint("#8A6A5C", "bois").boite((x0 + x1) / 2, h, (z0 + z1) / 2, lx + .04, .04, lz + .04); };
  const parquet = r => ["bois", pick(r, ["#C89C6C", "#B08058", "#D8B88C"])];
  /* des pièces spacieuses : chaque coin suit son ancrage (un mur ou son centre), les meubles gardent leur taille */
  const K = 1.55, au = (m, ax, az, f) => m.dans({ x: ax * (K - 1), z: az * (K - 1) }, f);
  const zones_ = l => l.map(([a, b, c, d, ...reste]) => [a * K, b * K, c * K, d * K, ...reste]);

  function maison_coupe(m, seed) {
    const r = DS.hasard(seed), W = 5.4, D = 3.8, x0 = -W / 2, z0 = -D / 2, bois = pick(r, BOIS);
    const mur = coque(m, r, { w: W * K, d: D * K, zones: zones_([[x0, -.1, z0, .2, ...parquet(r)], [-.1, -x0, z0, .2, "carreau", pick(r, ["#E8D8C0", "#C8D4DC", "#E4B8A4"])], [x0, .9, .2, -z0, "bois", "#C89468"], [.9, -x0, .2, -z0, "mosaique", "#C8E0E4"]]) });
    cloison(m, mur, (-.1) * K, (z0) * K, (-.1) * K, (-.7) * K); cloison(m, mur, (x0) * K, (.2) * K, (-1.6) * K, (.2) * K); cloison(m, mur, (-.8) * K, (.2) * K, (.1) * K, (.2) * K); cloison(m, mur, (.9) * K, (.2) * K, (.9) * K, (-z0) * K); cloison(m, mur, (1.75) * K, (.2) * K, (-x0) * K, (.2) * K);
    /* chambre */
    au(m, -1.4, z0, () => { pose(m, M.lit, -1.75, z0 + .55, 0, r, pick(r, TISSU), bois); pose(m, M.chevet, -2.35, z0 + .18, 0, r, bois); pose(m, M.armoire, -.55, z0 + .2, 0, r, bois); tapis(m, r, -1.4, -.55, .9, .6); pose(m, M.bureau, x0 + .22, -.45, Math.PI / 2, r, bois); pose(m, M.chaise, x0 + .54, -.45, -Math.PI / 2, r, bois);
    M.fenetre_mur(m, r, -1.1, .74, z0, 0); M.cadre_mur(m, r, -1.75, .92, z0, 0, .3, .2); });
    /* cuisine */
    au(m, 1.5, z0, () => { pose(m, M.cuisine, .75, z0 + .22, 0, r); pose(m, M.frigo, 1.75, z0 + .2, 0, r); pose(m, M.table, 1.55, -.6, 0, r, .66, .46, bois); [-1, 1].forEach(s => pose(m, M.chaise, 1.55 + s * .48, -.6, -s * Math.PI / 2, r, bois)); M.fenetre_mur(m, r, 2.35, .74, z0, 0); });
    /* salon */
    au(m, x0, 1.1, () => { tapis(m, r, -1.15, 1.1, 1.3, .95); pose(m, M.canape, -.25, 1.05, -Math.PI / 2, r); pose(m, M.table_basse, -1.0, 1.05, Math.PI / 2, r); pose(m, M.cheminee_salon, x0 + .16, 1.1, Math.PI / 2, r); pose(m, M.fauteuil, -1.45, 1.6, 2.5, r); pose(m, M.bibliotheque, .6, .42, 0, r); lampe(m, r, x0 + .24, 0, .45, .95); plante(m, r, .68, 0, 1.66, 1.3);
    M.cadre_mur(m, r, x0, .95, -1.1, Math.PI / 2, .3, .22); });
    /* salle de bain */
    au(m, 1.9, 1.1, () => { pose(m, M.baignoire, 1.95, 1.55, 0, r); pose(m, M.lavabo, 2.5, .7, -Math.PI / 2, r); pose(m, M.toilettes, 1.2, .5, 0, r); tapis(m, r, 1.75, 1.0, .6, .36); });
    m.emprise = [W * K + .4, D * K + .4];
  }
  function grand_sejour(m, seed) {
    const r = DS.hasard(seed), W = 4.6, D = 3.4, x0 = -W / 2, z0 = -D / 2, bois = pick(r, BOIS);
    coque(m, r, { w: W * K, d: D * K, h: 1.75, zones: zones_([[x0, .45, z0, -z0, ...parquet(r)], [.45, -x0, z0, -z0, "carreau", pick(r, ["#E8D8C0", "#C8D4DC"])]]) });
    au(m, -x0, z0, () => { pose(m, M.cuisine, 1.15, z0 + .22, 0, r); pose(m, M.frigo, 2.05, z0 + .2, 0, r); });
    au(m, 1.4, -.55, () => { /* l'îlot et ses tabourets */
    m.peint(bois, "bois", { e: 2 }).boite(1.4, 0, -.55, .9, .42, .36); m.peint("#E8E0D4", "marbre").boite(1.4, .42, -.55, 1.0, .05, .46);
    for (let i = 0; i < 3; i++) { const x = 1.1 + i * .3; barre(m.peint("#6C6070", "metal"), [x, 0, -.12], [x, .3, -.12], .018); m.peint(pick(r, TISSU), "uni").dans({ x, z: -.12 }, q => q.tour([[.1, .29], [.1, .35], [0, .355]], 10)); }
    for (let i = 0; i < 4; i++) m.peint(["#E8443C", "#F8A830", "#A8CC48"][i % 3], "uni").boule(1.2 + i * .06, .51 + (i % 2) * .04, -.55, .045, .045, .045, 7); });
    au(m, 1.4, .85, () => { tapis(m, r, 1.4, .85, 1.5, 1.0); pose(m, M.table, 1.4, .85, 0, r, 1.1, .6, bois); [-.32, .32].forEach(x => { pose(m, M.chaise, 1.4 + x, .42, 0, r, bois); pose(m, M.chaise, 1.4 + x, 1.3, Math.PI, r, bois); }); });
    au(m, -.9, .2, () => { tapis(m, r, -.9, .2, 1.7, 1.25); pose(m, M.canape, -.85, -.35, 0, r); pose(m, M.table_basse, -.85, .25, 0, r); pose(m, M.fauteuil, -.05, .35, -1.4, r); pose(m, M.fauteuil, -1.7, .45, 1.3, r); });
    au(m, x0, z0, () => { pose(m, M.cheminee_salon, x0 + .16, -.1, Math.PI / 2, r); pose(m, M.bibliotheque, -1.9, z0 + .15, 0, r); pose(m, M.bibliotheque, -1.22, z0 + .15, 0, r); });
    au(m, 0, z0, () => { M.fenetre_mur(m, r, -.35, .85, z0, 0); M.cadre_mur(m, r, .35, 1.0, z0, 0, .3, .24); }); au(m, x0, 0, () => { M.fenetre_mur(m, r, x0, .85, .95, Math.PI / 2); M.fenetre_mur(m, r, x0, .85, -1.1, Math.PI / 2); M.cadre_mur(m, r, x0, 1.38, -.1, Math.PI / 2, .36, .22);
    lampe(m, r, x0 + .24, 0, 1.45, 1.05); }); au(m, 0, z0, () => plante(m, r, .25, 0, -1.4, 1.6)); au(m, x0, -z0, () => plante(m, r, -2.0, 0, 1.05, 1.2));
    m.emprise = [W * K + .4, D * K + .4];
  }
  function loft(m, seed) {
    const r = DS.hasard(seed), W = 4.2, D = 3.2, x0 = -W / 2, z0 = -D / 2, bois = pick(r, BOIS), H = 1.25;
    coque(m, r, { w: W * K, d: D * K, h: 2.55, zones: zones_([[x0, -x0, z0, -z0, ...parquet(r)]]) });
    au(m, x0, z0, () => { /* la mezzanine sur le fond, son garde-corps et l'escalier */
    m.peint("#A87850", "bois", { e: 2 }).boite(-.35, H, z0 + .65, 3.5, .11, 1.3); [x0 + .12, -.55, 1.34].forEach(x => m.boite(x, 0, z0 + 1.26, .09, H, .09));
    m.peint("#8A6450", "bois"); for (let i = 0; i <= 18; i++) { const x = x0 + .06 + i * .18; if (x < 1.3) m.boite(x, H + .11, z0 + 1.28, .03, .32, .03); } m.boite(-.4, H + .43, z0 + 1.28, 3.4, .045, .055);
    for (let i = 0; i < 9; i++) m.peint("#A87850", "bois", { e: 2 }).boite(1.75, i * H / 9, z0 + 2.62 - i * .16, .6, H / 9, .18); barre(m.peint("#6C5060", "bois"), [1.44, .42, z0 + 2.65], [1.44, H + .42, z0 + 1.28], .025);
    m.dans({ y: H + .11 }, q => { pose(q, M.lit, -1.2, z0 + .55, 0, r, pick(r, TISSU), bois); pose(q, M.chevet, -1.8, z0 + .18, 0, r, bois); pose(q, M.commode, .3, z0 + .2, 0, r, bois); tapis(q, r, -.4, z0 + .8, .7, .6); plante(q, r, 1.15, 0, z0 + .25, 1.1); }); });
    /* dessous : le bureau ; devant : le salon */
    au(m, x0, z0, () => { pose(m, M.bureau, -1.45, z0 + .22, 0, r, bois); pose(m, M.chaise, -1.45, z0 + .58, Math.PI, r, bois); pose(m, M.bibliotheque, -.3, z0 + .15, 0, r); pose(m, M.cuisine, .85, z0 + .24, 0, r); });
    au(m, -.4, .65, () => { tapis(m, r, -.65, .65, 1.4, 1.0); pose(m, M.canape, -.65, .2, 0, r); pose(m, M.table_basse, -.65, .8, 0, r); pose(m, M.fauteuil, .25, .95, -2.0, r); }); au(m, x0, 0, () => { plante(m, r, x0 + .22, 0, .5, 1.7); lampe(m, r, -1.45, 0, .25, 1.05);
    M.fenetre_mur(m, r, x0, 1.72, -.15, Math.PI / 2); M.fenetre_mur(m, r, x0, .7, .95, Math.PI / 2); }); au(m, x0, z0, () => { M.fenetre_mur(m, r, .9, 1.9, z0, 0); M.cadre_mur(m, r, -1.2, 2.0, z0, 0, .34, .26); });
    m.emprise = [W * K + .4, D * K + .4];
  }
  /* ── dedans les boutiques ── */
  const comptoir = (m, r, x, z, ry, c) => m.dans({ x, z, ry }, q => { q.peint(c, "bois", { e: 2 }).boite(0, 0, 0, .9, .48, .36); q.peint("#E8E0D4", "marbre").boite(0, .48, 0, .98, .05, .44); q.peint("#55505C", "metal").boite(-.2, .53, 0, .2, .1, .16); q.peint("#9CD8F0", "lueur").boite(-.2, .63, -.02, .14, .08, .02); plante(q, r, .28, .53, 0, .6); });
  function salon_coiffure(m, seed) {
    const r = DS.hasard(seed), W = 4.2, D = 3.0, x0 = -W / 2, z0 = -D / 2, c = pick(r, ["#F07CA0", "#3CA8A0", "#C8484C", "#8C64C0"]);
    coque(m, r, { w: W * K, d: D * K, h: 1.7, zones: zones_([[x0, -x0, z0, -z0, "carreau", pick(r, ["#E8D8E0", "#D0E0E0", "#E8DCC8"])]]) });
    /* trois postes : miroir, tablette, fauteuil */
    for (const x of [-1.35, -.35, .65]) au(m, x, z0, () => {
      m.peint("#E8D090", "metal").boite(x, .55, z0 + .02, .58, .84, .03); m.peint("#BCE0F0", "verre").boite(x, .59, z0 + .04, .5, .76, .015); m.peint("#FFF2A8", "lueur"); for (let i = 0; i < 4; i++) [-1, 1].forEach(s => m.boule(x + s * .31, .66 + i * .21, z0 + .05, .028, .028, .025, 7));
      m.peint("#A87850", "bois").boite(x, .44, z0 + .13, .6, .04, .24); for (let i = 0; i < 3; i++) m.peint(pick(r, TISSU), "verre").dans({ x: x - .18 + i * .1, y: .48, z: z0 + .14 }, q => q.tour([[.03, 0], [.033, .1], [.012, .13]], 8));
      m.dans({ x, z: z0 + .65, ry: Math.PI + rng(r, -.4, .4) }, q => { q.peint("#C8CCD8", "metal").tour([[.18, 0], [.05, .04], [.045, .22]], 12); q.peint(c, "uni").boite(0, .2, 0, .34, .1, .33, { r: .02 }).boite(0, .28, -.16, .32, .4, .08, { r: .03 }).boite(0, .72, -.16, .17, .11, .08); q.peint("#C8CCD8", "metal"); [-1, 1].forEach(s => q.boite(s * .2, .38, 0, .045, .045, .3)); q.boite(0, .08, .23, .24, .025, .11); });
    });
    au(m, x0, 0, () => { /* le bac, les casques sécheurs, l'attente et la caisse */
    m.dans({ x: x0 + .22, z: .15, ry: Math.PI / 2 }, q => { q.peint("#55505C", "uni").boite(0, 0, -.05, .4, .42, .2); q.peint("#F8F8FC", "uni").tour([[.08, .4], [.19, .52], [.17, .54]], 14); barre(q.peint("#C8CCD8", "metal"), [0, .5, -.18], [0, .66, -.16], .016); q.peint(c, "uni").boite(0, .18, .42, .34, .1, .34, { r: .02 }).boite(0, .24, .24, .32, .2, .08); q.peint("#C8CCD8", "metal").boite(0, 0, .42, .08, .18, .08); }); });
    au(m, x0, .9, () => { for (const z of [.65, 1.15]) m.dans({ x: x0 + .24, z, ry: Math.PI / 2 }, q => { q.peint(c, "uni").boite(0, .2, 0, .34, .09, .32, { r: .02 }).boite(0, .28, -.15, .32, .32, .07, { r: .03 }); q.peint("#C8CCD8", "metal").boite(0, 0, 0, .09, .2, .09); barre(q, [0, .5, -.2], [0, .95, -.2], .018); q.peint("#F4F0F8", "uni").boule(0, .92, -.04, .17, .15, .17, 14); }); });
    au(m, -x0, .55, () => comptoir(m, r, 1.5, .55, -Math.PI / 2, c));
    au(m, 0, -z0, () => { pose(m, M.canape, .35, 1.15, Math.PI, r, c); pose(m, M.table_basse, -.5, 1.1, 0, r); }); au(m, -x0, z0, () => plante(m, r, 1.85, 0, -1.25, 1.7)); au(m, -x0, -z0, () => plante(m, r, 1.85, 0, 1.25, 1.2)); tapis(m, r, .2, .35, 1.6, .6);
    au(m, x0, 0, () => { M.cadre_mur(m, r, x0, 1.1, -.7, Math.PI / 2, .34, .42); M.fenetre_mur(m, r, x0, 1.15, .9, Math.PI / 2); }); au(m, 0, z0, () => M.fenetre_mur(m, r, 1.55, .85, z0, 0));
    m.emprise = [W * K + .4, D * K + .4];
  }
  function interieur_vetements(m, seed) {
    const r = DS.hasard(seed), W = 4.2, D = 3.0, x0 = -W / 2, z0 = -D / 2, c = pick(r, ["#5C8CB4", "#C8606C", "#6CA888", "#9C7CB8"]), bois = pick(r, BOIS);
    coque(m, r, { w: W * K, d: D * K, h: 1.7, zones: zones_([[x0, -x0, z0, -z0, ...parquet(r)]]) });
    /* des mannequins sur leurs socles, habillés comme les chibis */
    const socle = (x, z, ry, n, h = .84) => { m.peint("#E8E0D4", "marbre").dans({ x, z }, q => q.tour([[.2, 0], [.2, .07], [0, .072]], 16)); Aurore.mannequin(m, seed * 11 + n, x, .07, z, ry, h); };
    au(m, -.6, z0, () => { [[-1.62, -.95], [-.95, -1.05], [-.28, -.95], [.39, -1.05]].forEach(([x, z], n) => socle(x, z, rng(r, -.25, .25), n)); });
    au(m, -1, .1, () => { [[-1.55, .15], [-.8, .05], [-.05, .2]].forEach(([x, z], n) => socle(x, z, rng(r, -.4, .4), n + 4)); });
    au(m, -.9, 1.1, () => { [[-1.25, 1.05], [-.45, 1.1]].forEach(([x, z], n) => socle(x, z, rng(r, -.4, .4), n + 7)); });
    au(m, 1.4, z0, () => { /* cabines d'essayage */
    for (const x of [1.05, 1.7]) { m.peint(bois, "bois", { e: 2 }).boite(x - .3, 0, z0 + .33, .05, 1.35, .66).boite(x + .3, 0, z0 + .33, .05, 1.35, .66); barre(m.peint("#C8CCD8", "metal"), [x - .3, 1.32, z0 + .65], [x + .3, 1.32, z0 + .65], .016); const ouvert = x > 1.3; for (let i = 0; i < (ouvert ? 3 : 7); i++) m.peint(nuance(c, i % 2 ? 1.15 : .92), "toile").dans({ x: x - .24 + i * .08, z: z0 + .65 }, q => q.tour([[.05, .2], [.045, 1.31]], 8)); if (ouvert) { m.peint("#BCE0F0", "verre").boite(x, .15, z0 + .03, .34, 1.0, .02); } } });
    au(m, -x0, .75, () => comptoir(m, r, 1.45, .75, -Math.PI / 2, c)); tapis(m, r, .6, .4, 1.0, .7);
    au(m, -x0, -z0, () => plante(m, r, 1.85, 0, 1.25, 1.4)); au(m, x0, 0, () => M.fenetre_mur(m, r, x0, 1.15, .95, Math.PI / 2)); au(m, 0, z0, () => M.cadre_mur(m, r, -.6, 1.3, z0, 0, .6, .22));
    m.emprise = [W * K + .4, D * K + .4];
  }
  function exposition_meubles(m, seed) {
    const r = DS.hasard(seed), W = 5.2, D = 3.6, x0 = -W / 2, z0 = -D / 2, bois = pick(r, BOIS);
    coque(m, r, { w: W * K, d: D * K, h: 1.7, zones: zones_([[x0, -x0, z0, -z0, "dallage", "#E0D8CC"]]) });
    const estrade = (x, z, w, d) => { m.peint("#A87850", "bois", { e: 2 }).boite(x, 0, z, w, .07, d); };
    const prix = (x, y, z) => { m.peint("#F8D050", "uni").boite(x, y, z, .14, .09, .012); m.peint("#55505C", "uni").boite(x, y + .035, z + .008, .09, .016, .004); };
    au(m, 0, z0, () => { estrade(-1.6, -1.0, 1.7, 1.35); estrade(.4, -1.15, 1.7, 1.05); estrade(2.05, -.9, .95, 1.55);
    m.dans({ y: .07 }, q => {
      pose(q, M.lit, -1.85, -1.1, 0, r, pick(r, TISSU), bois); pose(q, M.chevet, -1.2, -1.5, 0, r, bois); pose(q, M.commode, -1.0, -.75, -.4, r, bois);
      pose(q, M.canape, .4, -1.35, 0, r); pose(q, M.table_basse, .4, -.85, 0, r); lampe(q, r, 1.05, 0, -1.45, .95);
      pose(q, M.armoire, 2.15, -1.45, 0, r, bois); pose(q, M.bibliotheque, 2.35, -.65, -Math.PI / 2, r);
    });
    prix(-1.6, .09, -.31); prix(.4, .09, -.61); prix(2.05, .09, -.11); });
    au(m, -1.2, .75, () => { tapis(m, r, -1.2, .75, 1.35, .9); pose(m, M.table, -1.2, .75, 0, r, .9, .56, bois); [-1, 1].forEach(s => pose(m, M.chaise, -1.2 + s * .62, .75, -s * Math.PI / 2, r, bois)); });
    au(m, .5, .7, () => { pose(m, M.fauteuil, .15, .55, .5, r); pose(m, M.fauteuil, .75, .35, -.3, r); pose(m, M.fauteuil, .65, 1.15, -2.3, r); });
    au(m, x0, 0, () => pose(m, M.bureau, x0 + .22, -.05, Math.PI / 2, r, bois));
    au(m, x0, -z0, () => { /* des tapis roulés, des lampes, la caisse */
    for (let i = 0; i < 5; i++) m.peint(TISSU[(i + seed) % 7], "toile", { e: 3 }).dans({ x: x0 + .18 + (i % 2) * .15, z: 1.2 + i * .11, rz: -.07 }, q => q.tour([[.075, 0], [.075, .95 - (i % 3) * .12]], 10)); });
    lampe(m, r, -.35, 0, .05, .7); lampe(m, r, -.05, 0, -.15, 1.0);
    au(m, -x0, -z0, () => comptoir(m, r, 1.9, 1.15, Math.PI, pick(r, TISSU))); au(m, -x0, 0, () => plante(m, r, 2.35, 0, .45, 1.6)); au(m, 0, z0, () => plante(m, r, -.55, 0, -1.5, 1.4));
    au(m, 0, z0, () => { M.fenetre_mur(m, r, -.7, .85, z0, 0); M.fenetre_mur(m, r, 1.4, .85, z0, 0); }); au(m, x0, 0, () => { M.cadre_mur(m, r, x0, 1.1, -.8, Math.PI / 2, .34, .26); M.cadre_mur(m, r, x0, 1.05, .55, Math.PI / 2, .24, .3); });
    m.emprise = [W * K + .4, D * K + .4];
  }
  ajoute("interieurs", "Intérieurs -aurore-", [["maison_coupe", "Maison entière en coupe", maison_coupe], ["grand_sejour", "Grand séjour et cuisine", grand_sejour], ["loft", "Loft à mezzanine", loft], ["int_coiffeur", "Intérieur du coiffeur", salon_coiffure], ["int_vetements", "Intérieur de la boutique de vêtements", interieur_vetements], ["int_meubles", "Exposition du magasin de meubles", exposition_meubles]]);
})();
