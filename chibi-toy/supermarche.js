/* ════ -aurore supermarché- : tout le matériel d'un jeu de supermarché, dans le style des chibis ════
   Même établi que le cybercafé (cybercafe.js) : aplats, ombres lavande, un chibi mesure environ 4 unités.
   Pivot au sol, face vers +z. Ce qu'on déplace ou qui bouge est une « partie » à son nom. Les marques sont inventées. */
window.ChibiMarche = (() => {
  const A = ChibiCafe, { C, GAIS, cles, OBJETS, dalle, pieds4, succulente, mug, coeur, tapisRond } = A.atelier;
  const TAU = Math.PI * 2, PI = Math.PI;
  const CATALOG = {};
  function cat(cle, nom, liste) {
    CATALOG[cle] = { nom, items: liste.map(([id, n, f]) => { OBJETS[id] = f; return { id, nom: n, f }; }) };
  }

  /* ═══════════ les dessins d'étiquette : posés à plat sur une face, vers +z ═══════════ */
  const MOTIFS = {
    epi: (q, r) => { q.bloc(0, -r, 0, r * .16, r * 1.4, .008, C.boisf, 0); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) q.a(s * r * .3, -r * .15 + i * r * .42, .002, () => q.bloc(0, 0, 0, r * .3, r * .5, .008, C.jaune, 0), { rz: -s * .55 }); q.bloc(0, r * .7, .002, r * .28, r * .45, .008, C.jaune, 0); },
    goutte: (q, r, col = C.azur) => { q.disque(0, -r * .25, 0, r * .68, .008, col, 10); q.tri([-r * .62, -r * .02, .005], [r * .62, -r * .02, .005], [0, r, .005], col); },
    fleur: (q, r, col = C.rose) => { for (let i = 0; i < 5; i++) q.disque(Math.sin(i / 5 * TAU) * r * .55, Math.cos(i / 5 * TAU) * r * .55, 0, r * .45, .006, col, 8); q.disque(0, 0, .004, r * .32, .006, C.jaune, 8); },
    feuille: (q, r, col = C.vert) => { q.tri([-r, 0, .005], [0, -r * .55, .005], [r, 0, .005], col); q.tri([r, 0, .005], [0, r * .55, .005], [-r, 0, .005], col); },
    soleil: (q, r) => { q.disque(0, 0, 0, r * .55, .008, C.jaune, 10); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; q.tri([Math.cos(a - .18) * r * .68, Math.sin(a - .18) * r * .68, .005], [Math.cos(a) * r, Math.sin(a) * r, .005], [Math.cos(a + .18) * r * .68, Math.sin(a + .18) * r * .68, .005], C.jaune); } },
    coeur: (q, r, col = C.rouge) => coeur(q, 0, 0, 0, r * .8, col),
    rond: (q, r, col = C.orange) => { q.disque(0, 0, 0, r * .75, .008, col, 12); q.a(r * .25, r * .8, .002, () => MOTIFS.feuille(q, r * .35), { rz: .6 }); },
    vache: (q, r) => { q.disque(0, 0, 0, r * .8, .008, C.blanc, 12); for (const [x, y, k] of [[-.35, .25, .25], [.3, -.15, .3], [.15, .45, .16]]) q.disque(x * r, y * r, .004, k * r, .006, C.nuit, 8); },
    etoile: (q, r, col = C.jaune) => { for (let i = 0; i < 5; i++) { const a = PI / 2 + i / 5 * TAU; q.tri([Math.cos(a) * r, Math.sin(a) * r, .005], [Math.cos(a + TAU / 10) * r * .45, Math.sin(a + TAU / 10) * r * .45, .005], [0, 0, .005], col); q.tri([Math.cos(a - TAU / 10) * r * .45, Math.sin(a - TAU / 10) * r * .45, .005], [Math.cos(a) * r, Math.sin(a) * r, .005], [0, 0, .005], col); } },
    bulles: (q, r) => { for (const [x, y, k] of [[-.35, -.2, .42], [.3, .15, .5], [-.1, .6, .24]]) q.disque(x * r, y * r, 0, k * r, .006, C.blanc, 10); },
  };
  const motif = (q, nom, x, y, z, r, col) => q.a(x, y, z, () => MOTIFS[nom](q, r, col));
  /* un bandeau clair avec son dessin : l'étiquette d'un emballage */
  const etiquette = (q, y, z, l, h, dessin, col = C.blanc, teinte) => { q.bloc(0, y, z - .004, l, h, .012, col, 0); motif(q, dessin, 0, y + h / 2, z + .004, Math.min(l, h) * .36, teinte); };

  /* ═══════════ les emballages ═══════════ */
  const paquet = (l, h, p, col, dessin, teinte) => q => { q.bloc(0, 0, 0, l, h, p, col, .012); q.bloc(0, h * .78, p / 2, l * .8, h * .1, .008, C.blanc, 0); etiquette(q, h * .2, p / 2 + .006, l * .76, h * .48, dessin, C.blanc, teinte); q.bloc(0, h * .2, -p / 2 - .004, l * .6, h * .5, .008, C.creme, 0); };
  const sachet = (l, h, p, col, dessin, teinte) => q => {
    const anneau = (y, a, b) => [[a, b * .4], [a * .7, b], [-a * .7, b], [-a, b * .4], [-a, -b * .4], [-a * .7, -b], [a * .7, -b], [a, -b * .4]].map(([x, z]) => [x, y, z]);
    q.S.peau([anneau(0, l * .44, p * .3), anneau(h * .14, l / 2, p / 2), anneau(h * .68, l * .48, p * .46), anneau(h * .9, l * .44, p * .1)], col, { o: { uni: 1 } });
    q.bloc(0, h * .88, 0, l * .94, h * .12, p * .14, col, 0); q.bloc(0, h * .975, 0, l * .96, h * .03, p * .18, C.creme, 0);
    etiquette(q, h * .24, p / 2 + .006, l * .66, h * .36, dessin, C.blanc, teinte);
  };
  const bouteille = (r, h, col, bouchon, dessin, teinte, bande = C.blanc) => q => {
    const T = (y, k) => [y, r * k, r * k, 0, 0];
    q.S.tour([T(h * .9, .36), T(h * .76, .42), T(h * .62, .95), T(h * .56, 1), T(h * .04, 1), T(0, .86)], 12, col, { bouts: [1, 1], o: { uni: 1 } });
    q.cyl(0, h * .88, 0, r * .42, h * .12, bouchon, 10);
    q.cyl(0, h * .18, 0, r * 1.04, h * .28, bande, 12, { b: .004 }); motif(q, dessin, 0, h * .32, r * 1.05, r * .6, teinte);
  };
  const canette = (col, dessin, teinte) => q => { q.cyl(0, 0, 0, .085, .24, col, 14, { b: .014 }); q.cyl(0, .236, 0, .066, .008, C.metal, 14, { b: 0 }); q.cyl(.0, .244, .02, .018, .006, C.gris, 8, { b: 0 }); motif(q, dessin, 0, .12, .088, .05, teinte); };
  const brique = (col, dessin, teinte) => q => {
    const l = .17, p = .15, h = .34;
    q.bloc(0, 0, 0, l, h, p, col, .012);
    const a = [-l / 2, h, p / 2], b = [l / 2, h, p / 2], c = [l / 2, h, -p / 2], d = [-l / 2, h, -p / 2], e = [-l / 2, h + .07, 0], f = [l / 2, h + .07, 0];
    q.quad(a, b, f, e, C.blanc); q.quad(c, d, e, f, C.blanc); q.tri(b, c, f, col); q.tri(d, a, e, col);
    q.bloc(0, h + .06, 0, l, .025, .012, col, 0); q.cyl(.04, h + .028, .042, .02, .025, teinte || C.bleu, 8);
    etiquette(q, .06, p / 2 + .006, l * .82, .17, dessin, C.blanc, teinte);
  };
  const pot = (col, couvercle, dessin, teinte) => q => { q.cyl(0, 0, 0, .095, .2, col, 14, { b: .025 }); q.cyl(0, .19, 0, .075, .05, couvercle, 14, { b: .012 }); q.cyl(0, .045, 0, .099, .1, C.blanc, 14, { b: .004 }); motif(q, dessin, 0, .095, .101, .04, teinte); };
  const flacon = (col, bouchon, dessin, teinte, pompe) => q => {
    q.bloc(0, 0, 0, .2, .3, .13, col, .055); q.cyl(0, .29, 0, .045, .05, col, 10);
    if (pompe) { q.cyl(0, .33, 0, .018, .06, bouchon, 8); q.bloc(.025, .38, 0, .1, .03, .045, bouchon, .012); } else q.cyl(0, .33, 0, .052, .06, bouchon, 10);
    etiquette(q, .05, .072, .15, .18, dessin, C.blanc, teinte);
  };
  const barquette = (col, morceaux, forme) => q => {
    q.bloc(0, 0, 0, .34, .06, .24, C.blanc, .025);
    for (const [x, z, k] of morceaux) {
      if (forme === "cuisse") { q.a(x, .075, z, () => { q.boule(0, 0, 0, .055 * k, col, .035, .045); q.tube([[.03, 0, 0], [.11, .004, 0]], .012, C.creme, 5); q.boule(.115, .004, 0, .018, C.creme); }, { ry: k * 4 }); }
      else { q.a(x, .06, z, () => { q.bloc(0, 0, 0, .13 * k, .035, .16, col, .014); q.bloc(.01, .034, .01, .07 * k, .004, .02, "#F2CFC4", 0); q.bloc(-.02, .034, -.04, .05, .004, .014, "#F2CFC4", 0); }, { ry: k - .9 }); }
    }
    q.bloc(0, .045, .122, .16, .012, .006, C.jaune, 0);
  };
  const oeufs = n => q => {
    const col = n / 2, l = col * .1 + .05;
    q.bloc(0, 0, 0, l, .07, .24, C.cartonc, .02);
    for (let i = 0; i < col; i++) for (const z of [-.055, .055]) q.boule(-(col - 1) * .05 + i * .1, .1, z, .04, i % 2 ? "#F6E7D4" : "#EFD9C0", .052, .04);
    q.a(0, .07, -.12, () => { q.bloc(0, 0, -.012, l, .17, .024, C.cartonc, .008); motif(q, "soleil", 0, .095, .002, .05); }, { rx: -.35 });
  };
  const fromage = q => { const h = .13, a = [-.16, 0, .1], b = [.16, 0, .1], c = [-.16, 0, -.12], J = "#F0D078", d = p => [p[0], h, p[2]]; q.tri(a, c, b, J); q.tri(d(a), d(b), d(c), J); q.quad(a, b, d(b), d(a), "#F5DC8E"); q.quad(b, c, d(c), d(b), "#E8C260"); q.quad(c, a, d(a), d(c), "#F0D078"); for (const [x, y, r] of [[-.07, .06, .028], [.03, .045, .018], [-.11, .1, .015]]) q.disque(x, y, .1, r, .006, "#D9AE55", 10); q.bloc(-.165, .02, -.01, .012, .09, .2, C.rouge, 0); };
  const yaourts = q => { for (let i = 0; i < 4; i++) { const x = (i % 2 - .5) * .15, z = (Math.floor(i / 2) - .5) * .15; q.cyl(x, 0, z, .055, .13, C.blanc, 12, { r2: .068 }); q.cyl(x, .128, z, .07, .012, [C.rose, C.jaune, C.menthe, C.lilas][i], 12); if (z > 0) motif(q, "coeur", x, .065, z + .066, .032, [C.rose, C.jaune, C.menthe, C.lilas][i]); } };
  const pizza = q => { q.bloc(0, 0, 0, .46, .07, .46, C.corail, .012); q.cyl(0, .066, 0, .17, .012, "#E7B878", 18, { b: .003 }); q.cyl(0, .074, 0, .14, .01, C.jaune, 18, { b: .003 }); for (const [x, z] of [[-.06, -.04], [.07, .02], [-.01, .08], [.03, -.08]]) q.cyl(x, .082, z, .028, .008, C.rouge, 10, { b: .002 }); q.bloc(0, .02, .232, .3, .03, .006, C.blanc, 0); };
  const frites = q => { sachet(.3, .36, .13, C.bleu, "soleil")(q); for (let i = 0; i < 4; i++) q.a(-.06 + i * .04, .34, .0, () => q.bloc(0, 0, 0, .022, .07, .022, C.jaune, .004), { rz: (i - 1.5) * .12 }); };
  const glace = q => { q.cyl(0, 0, 0, .13, .2, C.rose, 16, { r2: .155, b: .012 }); q.cyl(0, .19, 0, .162, .045, C.blanc, 16, { b: .012 }); q.cyl(0, .04, 0, .147, .1, C.creme, 16, { r2: .156, b: .003 }); motif(q, "fleur", 0, .095, .158, .05); };
  const rouleauWC = (q, x, y, z) => { q.cyl(x, y, z, .085, .15, C.blanc, 14, { b: .012 }); q.cyl(x, y + .148, z, .03, .006, C.cartonc, 10, { b: 0 }); };
  const papier = q => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) rouleauWC(q, (i - .5) * .175, j * .155, 0); q.bloc(0, .05, .088, .34, .2, .006, C.azur, 0); motif(q, "fleur", 0, .15, .098, .065, C.blanc); };
  const dentifrice = q => { q.bloc(0, 0, 0, .34, .09, .1, C.menthe, .016); q.bloc(0, .012, .052, .28, .064, .006, C.blanc, 0); motif(q, "goutte", -.08, .045, .058, .028, C.sarcelle); for (let i = 0; i < 3; i++) q.bloc(.0 + i * .045, .035, .058, .03, .018, .004, [C.rose, C.corail, C.rouge][i], 0); };
  const savon = q => { q.bloc(0, 0, 0, .22, .075, .14, C.lilas, .034); q.bloc(0, .074, 0, .12, .004, .06, C.blanc, 0); for (const [x, y, r] of [[.08, .1, .028], [.115, .14, .018], [.06, .16, .013]]) q.boule(x, y, .02, r, C.blanc); };
  const lessive = q => { q.bloc(0, 0, 0, .3, .42, .16, C.bleu, .06); q.bloc(.1, .38, 0, .09, .09, .12, C.bleu, .03); q.cyl(-.07, .41, 0, .05, .07, C.corail, 10); q.tube([[.02, .41, 0], [.02, .49, 0], [.12, .49, 0], [.13, .43, 0]], .022, C.bleu, 6); etiquette(q, .07, .087, .24, .24, "bulles", C.blanc); motif(q, "goutte", 0, .18, .1, .06, C.sarcelle); };
  const packEau = q => { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) q.a((i - 1) * .13, 0, (j - .5) * .13, () => bouteille(.06, .42, C.azur, C.blanc, "goutte", C.sarcelle, "#E4F1F4")(q)); q.bloc(0, .09, .128, .4, .13, .006, C.blanc, 0); q.bloc(0, .09, -.128, .4, .13, .006, C.blanc, 0); motif(q, "goutte", 0, .155, .14, .05); };
  const painMie = q => { q.bloc(0, 0, 0, .34, .17, .18, "#E4B47C", .03); q.bloc(0, .13, 0, .34, .09, .18, "#D69A62", .045); for (const x of [-.07, 0, .07]) q.bloc(x, .218, 0, .008, .004, .14, "#B87E4E", 0); q.bloc(0, .0, .092, .2, .17, .004, C.blanc, 0); motif(q, "epi", 0, .085, .1, .06); q.bloc(.19, .07, 0, .05, .08, .05, C.rouge, .016); };
  const chocolat = q => { q.bloc(0, 0, 0, .22, .3, .04, "#A87A62", .008); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) q.bloc((i - .5) * .09, .19 + j * .055, .024, .08, .045, .01, "#8A5E4A", .004); q.bloc(0, 0, .022, .226, .18, .008, C.violet, 0); etiquette(q, .03, .032, .16, .12, "coeur", C.blanc, C.corail); };

  /* les fruits et légumes, à la pièce */
  const LEGUMES = {
    pomme: (q, i = 0) => { const k = i % 3 === 2 ? "#B8CC7C" : C.rouge; q.boule(0, .075, 0, .085, k, .075, .085); q.tube([[0, .14, 0], [.015, .19, 0]], .008, C.boisf, 4); q.a(.04, .17, 0, () => MOTIFS.feuille(q, .035), { rz: .3 }); },
    orange: q => { q.boule(0, .085, 0, .088, C.orange); q.boule(0, .17, 0, .018, C.vert, .008); },
    banane: q => { for (let i = 0; i < 3; i++) q.a((i - 1) * .055, .035, 0, () => { q.S.tube([[0, .09, -.14, .012], [0, .02, -.08, .033], [0, 0, 0, .038], [0, .025, .09, .032], [0, .1, .13, .012]], 7, i === 1 ? "#F2D478" : C.jaune, { o: { uni: 1 } }); }, { ry: (i - 1) * .18 }); q.boule(0, .13, -.14, .03, C.boisf); },
    patate: (q, i = 0) => { q.a(0, .06, 0, () => { q.boule(0, 0, 0, .095, "#D6B080", .062, .07); for (const [x, y] of [[-.03, .03], [.045, .015]]) q.boule(x, y, .06, .008, "#A07C58"); }, { ry: i }); },
    tomate: q => { q.boule(0, .065, 0, .085, "#D9776C", .068, .085); for (let i = 0; i < 5; i++) q.a(0, .13, 0, () => q.tri([0, .004, 0], [.055, .012, .012], [.055, .012, -.012], C.vert), { ry: i / 5 * TAU }); q.cyl(0, .125, 0, .01, .035, C.vert, 5); },
    carotte: q => { q.S.tube([[-.17, .045, 0, .006], [-.05, .045, 0, .028], [.11, .045, 0, .045], [.14, .045, 0, .03]], 8, C.orange, { o: { uni: 1 } }); for (const s of [-1, 0, 1]) q.tube([[.13, .05, 0], [.21, .08 + Math.abs(s) * -.01, s * .045]], .01, C.vert, 4); },
  };

  /* ═══════════ les produits : [id, nom, licence, largeur, hauteur, profondeur, dessin, couleur du carton] ═══════════ */
  const PRODUITS = [
    ["cereales", "Céréales", "epicerie", .3, .42, .13, paquet(.3, .42, .13, C.jaune, "epi"), C.jaune],
    ["pates", "Pâtes", "epicerie", .22, .34, .11, sachet(.22, .34, .11, C.bleu, "epi"), C.bleu],
    ["farine", "Farine", "epicerie", .24, .32, .16, sachet(.24, .32, .16, C.creme, "epi"), C.creme],
    ["sucre", "Sucre", "epicerie", .24, .3, .16, sachet(.24, .3, .16, C.rose, "etoile", C.rose), C.rose],
    ["cafe", "Café", "epicerie", .22, .34, .14, sachet(.22, .34, .14, "#A8806A", "coeur", "#A8806A"), "#A8806A"],
    ["huile", "Huile", "epicerie", .17, .44, .17, bouteille(.085, .44, "#E8D27A", C.vert, "feuille", C.vert), "#E8D27A"],
    ["pain_mie", "Pain de mie", "epicerie", .42, .22, .18, painMie, "#E4B47C"],
    ["confiture", "Confiture", "epicerie", .2, .24, .2, pot("#C86C78", C.jaune, "rond", C.rouge), C.rouge],
    ["beurre_cacahuete", "Beurre de cacahuète", "epicerie", .2, .24, .2, pot("#D29C62", C.bleu, "etoile"), "#D29C62"],
    ["chocolat", "Chocolat", "epicerie", .22, .3, .06, chocolat, C.violet],
    ["chips", "Chips", "epicerie", .28, .36, .14, sachet(.28, .36, .14, C.corail, "soleil"), C.corail],
    ["eau", "Bouteille d'eau", "boissons", .13, .42, .13, bouteille(.062, .42, C.azur, C.bleu, "goutte", C.sarcelle, C.blanc), C.azur],
    ["pack_eau", "Pack d'eau", "boissons", .42, .42, .27, packEau, C.azur],
    ["soda", "Soda", "boissons", .17, .46, .17, bouteille(.085, .46, "#B98A80", C.corail, "bulles", C.blanc, C.corail), C.corail],
    ["jus", "Jus d'orange", "boissons", .17, .42, .15, brique(C.orange, "rond", C.orange), C.orange],
    ["canette", "Canette", "boissons", .17, .25, .17, canette(C.sarcelle, "etoile", C.blanc), C.sarcelle],
    ["lait", "Lait", "boissons", .17, .42, .15, brique(C.bleu, "vache"), C.blanc],
    ["vin", "Vin", "boissons", .16, .52, .16, bouteille(.078, .52, "#8E5C70", C.rouge, "feuille", C.violet, C.creme), "#8E5C70"],
    ["biere", "Bière", "boissons", .14, .42, .14, bouteille(.07, .42, "#C49458", C.jaune, "epi", undefined, C.creme), "#C49458"],
    ["viande", "Viande", "frais", .34, .1, .24, barquette("#D4837E", [[-.08, 0, 1], [.08, .005, .85]]), C.corail],
    ["poulet", "Poulet", "frais", .34, .12, .24, barquette("#EFC9A6", [[-.09, -.04, .9], [.04, .04, 1.1], [.06, -.05, .8]], "cuisse"), C.orange],
    ["oeufs_6", "Œufs (6)", "frais", .35, .22, .26, oeufs(6), C.cartonc],
    ["oeufs_12", "Œufs (12)", "frais", .65, .22, .26, oeufs(12), C.cartonc],
    ["fromage", "Fromage", "frais", .34, .13, .23, fromage, C.jaune],
    ["yaourts", "Yaourts", "frais", .3, .14, .3, yaourts, C.lilas],
    ["pizza", "Pizza surgelée", "surgeles", .46, .09, .46, pizza, C.corail],
    ["frites", "Frites surgelées", "surgeles", .3, .41, .13, frites, C.bleu],
    ["glace", "Bac de glace", "surgeles", .33, .24, .33, glace, C.rose],
    ["papier_toilette", "Papier toilette", "hygiene", .36, .31, .18, papier, C.azur],
    ["lessive", "Lessive", "hygiene", .3, .5, .17, lessive, C.bleu],
    ["liquide_vaisselle", "Liquide vaisselle", "hygiene", .2, .39, .14, flacon(C.menthe, C.vert, "bulles", undefined), C.menthe],
    ["shampoing", "Shampoing", "hygiene", .2, .42, .14, flacon(C.lilas, C.violet, "fleur", C.lilas, 1), C.lilas],
    ["dentifrice", "Dentifrice", "hygiene", .34, .09, .1, dentifrice, C.menthe],
    ["savon", "Savon", "hygiene", .22, .17, .14, savon, C.lilas],
    ["javel", "Eau de Javel", "hygiene", .2, .39, .14, flacon(C.blanc, C.rouge, "goutte", C.bleu), C.gris],
    ["pomme", "Pomme", "fruits_legumes", .18, .19, .18, LEGUMES.pomme, C.rouge],
    ["orange", "Orange", "fruits_legumes", .18, .18, .18, LEGUMES.orange, C.orange],
    ["banane", "Bananes", "fruits_legumes", .2, .17, .3, LEGUMES.banane, C.jaune],
    ["patate", "Pomme de terre", "fruits_legumes", .2, .13, .15, LEGUMES.patate, "#D6B080"],
    ["tomate", "Tomate", "fruits_legumes", .18, .16, .18, LEGUMES.tomate, "#D9776C"],
    ["carotte", "Carotte", "fruits_legumes", .4, .1, .12, LEGUMES.carotte, C.orange],
  ].map(([id, nom, licence, l, h, p, f, col]) => ({ id, nom, licence, l, h, p, f, col }));
  const P = Object.fromEntries(PRODUITS.map(p => [p.id, p]));
  const LICENCES = { epicerie: "Épicerie", boissons: "Boissons", frais: "Frais", surgeles: "Surgelés", hygiene: "Hygiène & entretien", fruits_legumes: "Fruits & légumes" };

  /* une rangée de produits, centrée, posée en (y, z) sur « large » */
  const rangee = (q, id, y, z, large, x = 0, prof = 1) => {
    const p = P[id], n = Math.max(1, Math.floor(large / (p.l + .03))), pas = large / n;
    for (let j = 0; j < prof; j++) for (let i = 0; i < n; i++) q.a(x - large / 2 + (i + .5) * pas, y, z - j * (p.p + .03), () => p.f(q, i));
  };
  for (const L of Object.keys(LICENCES)) cat("prod_" + L, LICENCES[L], PRODUITS.filter(p => p.licence === L).map(p => ["sm_" + p.id, p.nom, p.f]));

  /* la cagette en bois des fruits et légumes */
  const cagette = (q, id, plein = 1) => {
    const l = .84, p = .58;
    q.bloc(0, 0, 0, l, .04, p, C.boisf, .008);
    for (const s of [-1, 1]) { for (const y of [.07, .17]) { q.bloc(0, y, s * (p / 2 - .015), l, .07, .03, C.boisc, .008); q.bloc(s * (l / 2 - .015), y, 0, .03, .07, p, C.boisc, .008); } for (const u of [-1, 1]) q.bloc(s * (l / 2 - .03), .02, u * (p / 2 - .03), .06, .24, .06, C.bois, .01); }
    if (!plein) return;
    const d = P[id], nx = Math.max(1, Math.floor((l - .08) / d.l)), nz = Math.max(1, Math.floor((p - .08) / d.p));
    for (let e = 0; e < 2; e++) for (let i = 0; i < nx - e; i++) for (let j = 0; j < nz - e; j++) q.a((i - (nx - e - 1) / 2) * d.l, .04 + e * d.h * .6, (j - (nz - e - 1) / 2) * d.p, () => d.f(q, i + j), { ry: d.l > d.p * 1.5 || d.p > d.l * 1.4 ? 0 : (i * 2 + j) * .7 });
  };

  /* ═══════════ les cartons de livraison ═══════════ */
  const TAILLES = { petit: [.62, .42, .5], moyen: [.86, .56, .64], grand: [1.15, .74, .82] };
  /* « ouvre » : 0 fermé, 1 ouvert ; null : les rabats s'ouvrent et se referment en boucle */
  function carton(q, [l, h, p], { ouvre = 0, id = null } = {}) {
    const ep = .025;
    if (ouvre === 0) { q.bloc(0, 0, 0, l, h, p, C.carton, .02); q.bloc(0, h - .004, 0, .13, .012, p + .004, C.cartonc, 0); q.bloc(0, h * .72, p / 2, .13, h * .28, .006, C.cartonc, 0); q.bloc(0, h * .72, -p / 2, .13, h * .28, .006, C.cartonc, 0); }
    else {
      q.bloc(0, 0, 0, l, ep, p, C.carton, 0); for (const s of [-1, 1]) { q.bloc(s * (l / 2 - ep / 2), 0, 0, ep, h, p, C.carton, .008); q.bloc(0, 0, s * (p / 2 - ep / 2), l, h, ep, C.carton, .008); }
      q.bloc(0, ep, 0, l - ep * 2, .008, p - ep * 2, "#B48C68", 0);
      const angle = ouvre === null ? cles([[0, { k: 0 }], [.5, { k: 0 }], [1.3, { k: 1 }], [2.8, { k: 1 }], [3.6, { k: 0 }], [4, { k: 0 }]]) : null, d = ouvre === null ? 4 : 0;
      /* quatre rabats sur leurs charnières */
      for (const [nom, x, z, ry, large, prof] of [["rabat_avant", 0, p / 2, 0, l, p / 2], ["rabat_arriere", 0, -p / 2, PI, l, p / 2], ["rabat_droit", l / 2, 0, PI / 2, p, l * .34], ["rabat_gauche", -l / 2, 0, -PI / 2, p, l * .34]]) {
        const place = t => ({ x, y: h, z, ry, rx: -PI / 2 + (angle ? angle(t).k : 1) * (PI / 2 + .75) });
        const f = () => q.bloc(0, 0, prof / 2, large - .006, .018, prof - .006, C.cartonc, .006);
        angle ? q.partie(nom, f, { place, d }) : q.partie(nom, f, { place });
      }
    }
    if (id) {
      const prod = P[id], r = Math.min(l, h) * .3;
      q.bloc(0, h * .16, p / 2 + .004, l * .62, h * .52, .008, C.blanc, 0); q.bloc(0, h * .16, p / 2 + .007, l * .62, h * .12, .008, prod.col, 0);
      /* le produit en réduction, comme imprimé sur le carton */
      q.a(0, h * .3, p / 2 + .02, () => prod.f(q), { s: Math.min(h * .34 / prod.h, l * .5 / prod.l), sz: .14 });
    } else { q.bloc(-l * .22, h * .2, p / 2 + .004, l * .3, h * .3, .008, C.blanc, 0); for (let i = 0; i < 5; i++) q.bloc(-l * .31 + i * l * .045, h * .25, p / 2 + .01, l * (i % 2 ? .012 : .024), h * .2, .004, C.nuit, 0); q.a(l * .2, h * .35, p / 2 + .008, () => { for (const s of [-1, 1]) q.tri([s * .05, -.06, 0], [s * .05, .03, 0], [0, .03, 0], C.boisf), q.tri([s * .05 - .03, .02, 0], [s * .05 + .03, .02, 0], [s * .05, .08, 0], C.boisf); }); }
  }
  /* le carton ouvert, rempli de son produit */
  const cartonPlein = (q, taille, id) => {
    const [l, h, p] = taille, d = P[id], e = .045;
    carton(q, taille, { ouvre: 1, id });
    const nx = Math.max(1, Math.floor((l - e * 2) / d.l)), nz = Math.max(1, Math.floor((p - e * 2) / d.p)), ny = Math.max(1, Math.min(3, Math.floor((h + d.h * .35) / d.h)));
    const haut = Math.min(h - d.h * .65, (ny - 1) * d.h);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) q.partie(`produit_${i * nz + j + 1}`, () => q.a((i - (nx - 1) / 2) * ((l - e * 2) / nx), Math.max(.03, haut), (j - (nz - 1) / 2) * ((p - e * 2) / nz), () => d.f(q, i + j)));
  };
  const tailleDe = d => d.l > .4 || d.h > .45 || d.p > .35 ? TAILLES.grand : d.h < .2 ? TAILLES.petit : TAILLES.moyen;

  cat("cartons", "Cartons", [
    ...Object.entries(TAILLES).flatMap(([n, t]) => [[`sm_carton_${n}`, `Carton ${n}`, q => carton(q, t)], [`sm_carton_${n}_ouvert`, `Carton ${n} ouvert`, q => carton(q, t, { ouvre: 1 })], [`sm_carton_${n}_anime`, `Carton ${n} qui s'ouvre`, q => carton(q, t, { ouvre: null })]]),
    ["sm_pile_cartons", "Pile de cartons livrés", q => { [["cereales", -.7, 0, 0, .1], ["pain_mie", .3, 0, .1, -.15], ["cafe", -.6, .58, 0, -.1], ["lait", 1.25, 0, -.15, .3], ["pates", .35, .58, .05, .2]].forEach(([id, x, y, z, ry]) => q.a(x, y, z, () => carton(q, TAILLES.moyen, { id }), { ry })); }],
    ["sm_carton_aplati", "Carton aplati", q => { q.bloc(0, 0, 0, 1.2, .03, .8, C.carton, 0); q.bloc(.12, .03, .03, .9, .025, .7, C.cartonc, 0); q.bloc(-.1, .055, 0, .13, .006, .5, C.boisc, 0); }],
  ]);
  cat("cartons_produits", "Cartons étiquetés", PRODUITS.map(d => [`sm_carton_de_${d.id}`, `Carton : ${d.nom}`, q => carton(q, tailleDe(d), { id: d.id })]));
  cat("cartons_pleins", "Cartons ouverts pleins", PRODUITS.map(d => [`sm_ouvert_${d.id}`, `Ouvert : ${d.nom}`, q => d.licence === "fruits_legumes" ? cagette(q, d.id) : cartonPlein(q, tailleDe(d), d.id)]));

  window.ChibiMarcheKit = { CATALOG, cat, P, PRODUITS, LICENCES, TAILLES, MOTIFS, motif, etiquette, rangee, cagette, carton };

  const lister = () => Object.values(CATALOG).flatMap(c => c.items);
  return { CATALOG, LICENCES, PRODUITS, figurine: A.figurine, batir: A.batir, glb: A.glb, zip: A.zip, pret: A.pret, lister };
})();
