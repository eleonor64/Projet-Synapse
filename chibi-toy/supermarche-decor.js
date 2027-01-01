/* ════ -aurore supermarché- : le mobilier, la caisse, l'argent, le bâtiment, la rue et les lieux ════ */
(() => {
  const K = ChibiMarcheKit, { cat, P, PRODUITS, LICENCES, TAILLES, motif, rangee, cagette, carton } = K;
  const { C, GAIS, cles, OBJETS, dalle, pieds4, succulente, mug } = ChibiCafe.atelier;
  const TAU = Math.PI * 2, PI = Math.PI;
  const VERT = "#93BFA6", VERTF = "#6E9C86";   // la couleur du magasin
  const deLa = l => PRODUITS.filter(p => p.licence === l).map(p => p.id);

  /* ═══════════ 2. les rayons ═══════════ */
  const etiquettes = (q, y, z, large, n) => { q.bloc(0, y, z, large, .075, .025, VERTF, .008); for (let i = 0; i < n; i++) { const x = -large / 2 + (i + .5) * large / n; q.bloc(x, y + .008, z + .016, Math.min(.2, large / n - .05), .058, .006, C.blanc, 0); q.bloc(x - .02, y + .028, z + .021, .08, .016, .003, C.nuit, 0); } };
  /* une face de gondole : quatre tablettes ; « ids » : les produits, de bas en haut */
  const face = (q, l, ids, { serre = 2 } = {}) => {
    [.14, .82, 1.46, 2.06].forEach((y, i) => {
      const prof = i ? .56 : .68, z = prof / 2 + .06;
      q.bloc(0, y, z, l, .05, prof, C.blanc, .012); etiquettes(q, y - .03, z + prof / 2, l - .06, 4);
      if (ids && ids[i]) rangee(q, ids[i], y + .05, .06 + prof - P[ids[i]].p / 2 - .04, l - .1, 0, Math.max(1, Math.min(serre, Math.floor((prof - .04) / (P[ids[i]].p + .03)))));
    });
  };
  const montants = (q, l, h = 2.72) => { for (const s of [-1, 1]) { q.bloc(s * (l / 2 + .03), 0, .04, .07, h, .1, VERT, .02); q.bloc(s * (l / 2 + .03), 0, .38, .07, .14, .68, VERT, .02); } };
  const etagere = (ids, l = 2.4) => q => { montants(q, l); q.bloc(0, .1, 0, l, 2.55, .06, C.creme, .01); q.bloc(0, 0, .36, l, .12, .68, VERTF, .02); q.bloc(0, 2.66, .02, l + .14, .1, .12, VERT, .03); face(q, l, ids); };
  const etagereDouble = ids => q => { q.a(0, 0, .03, () => etagere(ids)(q)); q.a(0, 0, -.03, () => etagere(ids && [...ids].reverse())(q), { ry: PI }); };
  const etagereAngle = ids => q => { q.a(-.75, 0, -.72, () => etagere(ids, 1.6)(q)); q.a(.8, 0, .85, () => etagere(ids && [...ids].reverse(), 1.6)(q), { ry: -PI / 2 }); q.bloc(.48, 0, -.4, .8, 2.7, .8, VERT, .1); q.a(.48, 2.72, -.4, () => succulente(q), { s: 2 }); };
  const gondole = ids => q => { etagereDouble(ids)(q); for (const s of [-1, 1]) q.a(s * 1.36, 0, 0, () => { q.bloc(0, 0, 0, .1, 1.7, 1.2, VERT, .03); q.bloc(0, 1.76, 0, .14, .46, .8, C.jaune, .05); motif(q, "etoile", s * .08, 2.0, 0, .15, C.blanc); }); };

  /* une porte vitrée : le cadre et deux reflets, on voit à travers */
  const vitre = (q, l, h) => { for (const x of [-l / 2 + .04, l / 2 - .04]) q.bloc(x, 0, 0, .08, h, .06, C.blanc, .02); for (const y of [0, h - .1]) q.bloc(0, y, 0, l - .08, .1, .06, C.blanc, .02); for (const [x, y, k] of [[-.18, .68, 1], [-.05, .62, .6]]) q.a(x * l, y * h, .02, () => q.bloc(0, 0, 0, .03, h * .2 * k, .006, C.azur, 0), { rz: -.7 }); };
  const frigo = (ids, portes = 1, { ouvre = false } = {}) => q => {
    const l = portes * 1.25, h = 2.7, p = .8;
    q.bloc(0, 0, -p / 2 + .04, l + .1, h, .08, C.blanc, .01); for (let i = 0; i <= portes; i++) q.bloc(-l / 2 + i * 1.25, 0, 0, .07, h, p, C.blanc, .02);
    q.bloc(0, 0, 0, l + .1, .3, p, C.azur, .04); q.bloc(0, h - .24, 0, l + .14, .34, p + .04, C.azur, .07); q.lueur(() => { q.bloc(0, h - .27, p / 2 - .08, l - .1, .03, .05, "#F4FCFF", 0); for (let i = 0; i < portes; i++) q.disque(-l / 2 + .625 + i * 1.25, h - .08, p / 2 + .025, .075, .01, C.blanc, 14); });
    for (let i = 0; i < portes; i++) {
      const x = -l / 2 + .625 + i * 1.25;
      [.3, .86, 1.4, 1.92].forEach((y, k) => { q.bloc(x, y, -.04, 1.16, .03, .62, C.gris, .006); const id = ids && ids[(k + i) % ids.length]; if (id) q.a(x, 0, 0, () => rangee(q, id, y + .03, .22 - P[id].p / 2, 1.08, 0, Math.max(1, Math.min(2, Math.floor(.56 / (P[id].p + .02)))))); });
      const s = i % 2 ? 1 : -1, ouverture = cles([[0, { k: 0 }], [.6, { k: 0 }], [1.4, { k: 1 }], [2.8, { k: 1 }], [3.6, { k: 0 }], [4, { k: 0 }]]);
      const place = t => ({ x: x + s * .59, y: .3, z: p / 2 + .02, ry: ouvre ? s * ouverture(t).k * 1.7 : 0 });
      q.partie(`porte_${i + 1}`, () => q.a(-s * .59, 0, 0, () => { vitre(q, 1.18, h - .55); q.bloc(-s * .48, .8, .06, .045, .6, .05, C.ardoise, .015); }), { place, d: ouvre ? 4 : 0 });
    }
  };
  const congelateur = (ids, { ouvre = false } = {}) => q => {
    const l = 2.4, h = .95, p = 1.05;
    q.bloc(0, 0, 0, l - .1, .1, p - .1, C.ardoise, .02); q.bloc(0, .1, 0, l, .3, p, C.blanc, .08); for (const s of [-1, 1]) { q.bloc(0, .38, s * (p / 2 - .06), l, h - .38, .12, C.blanc, .04); q.bloc(s * (l / 2 - .06), .38, 0, .12, h - .38, p, C.blanc, .04); }
    q.bloc(0, .16, p / 2 + .004, l - .3, .16, .012, C.azur, .006); for (let i = 0; i < 5; i++) motif(q, "etoile", -.8 + i * .4, .24, p / 2 + .02, .05, C.blanc);
    q.lueur(() => q.bloc(0, .4, 0, l - .22, .015, p - .22, "#DDF2F6", 0));
    const liste = ids || [];
    liste.forEach((id, i) => { const pr = P[id], w = (l - .3) / liste.length, x = -(l - .3) / 2 + (i + .5) * w; if (i) q.bloc(x - w / 2, .4, 0, .03, .45, p - .22, C.gris, .008); for (let e = 0; e < 2; e++) for (let j = 0; j < Math.max(1, Math.floor(w / (pr.l + .01))); j++) q.a(x - w / 2 + (j + .5) * w / Math.max(1, Math.floor(w / (pr.l + .01))), .42 + e * Math.min(.2, pr.h), ((j + e) % 2 - .5) * .24, () => pr.f(q, j), { ry: (j - e) * .12 }); });
    const glisse = cles([[0, { k: 0 }], [.5, { k: 0 }], [1.3, { k: 1 }], [2.7, { k: 1 }], [3.5, { k: 0 }], [4, { k: 0 }]]);
    for (const [i, s] of [[0, -1], [1, 1]]) q.partie(`couvercle_${i + 1}`, () => q.a(0, 0, 0, () => { vitre(q, l / 2 - .02, p - .14); q.bloc(0, .05, .05, .3, .045, .05, C.ardoise, .015); }, { y: 0, z: (p - .14) / 2, rx: -PI / 2 }), { place: t => ({ x: s * l / 4 - s * (ouvre && i ? glisse(t).k * (l / 2 - .2) : 0), y: h + .01 + i * .05, z: 0 }), d: ouvre ? 4 : 0 });
  };
  const rack = rempli => q => {
    const l = 2.8, p = .9;
    for (const x of [-l / 2, 0, l / 2]) for (const z of [-p / 2, p / 2]) q.bloc(x, 0, z, .08, 2.9, .08, C.bleu, .016);
    [.16, 1.1, 2.04].forEach((y, n) => {
      for (const z of [-p / 2, p / 2]) q.bloc(0, y - .02, z, l, .09, .06, C.orange, .012); q.bloc(0, y + .05, 0, l, .035, p, C.boisc, .008);
      for (let i = 0; i < 2; i++) { const x = -l / 4 + i * l / 2, d = PRODUITS[(n * 2 + i) * 5 % PRODUITS.length]; q.bloc(x, y - .01, p / 2 + .045, .26, .11, .012, C.blanc, .004); q.a(x, y + .045, p / 2 + .062, () => d.f(q), { s: .09 / Math.max(d.h, d.l), sz: .15 }); if (rempli && !(n === 2 && i === 1)) q.a(x, y + .085, 0, () => carton(q, TAILLES.grand, { id: d.id })); }
    });
  };
  const porteEtiquette = q => { q.bloc(0, 0, 0, .5, .16, .04, VERTF, .012); q.bloc(0, .02, .025, .44, .12, .006, C.blanc, 0); q.bloc(-.08, .08, .03, .22, .022, .004, C.nuit, 0); q.bloc(-.1, .04, .03, .18, .016, .004, C.gris, 0); q.texte("$2", .12, .05, .032, .07, C.rouge); };
  const panneauPrix = q => { q.cyl(0, 0, 0, .18, .05, C.ardoise, 14); q.cyl(0, .04, 0, .025, 1.1, C.metal, 8); q.bloc(0, 1.12, 0, .78, .5, .06, C.jaune, .03); q.bloc(0, 1.17, .034, .68, .4, .008, C.blanc, 0); q.texte("PROMO", 0, 1.42, .045, .1, C.rouge); q.texte("$1", 0, 1.22, .045, .15, C.nuit); };

  cat("rayons", "Rayons", [
    ["sm_etagere", "Étagère simple (vide)", etagere()], ["sm_etagere_double", "Étagère double (vide)", etagereDouble()], ["sm_etagere_angle", "Étagère d'angle", etagereAngle()], ["sm_gondole", "Gondole avec têtes", gondole()],
    ["sm_rayon_epicerie", "Rayon épicerie", etagere(["farine", "pates", "cereales", "cafe"])], ["sm_rayon_petit_dej", "Rayon petit-déjeuner", etagere(["pain_mie", "confiture", "beurre_cacahuete", "chocolat"])], ["sm_rayon_boissons", "Rayon boissons", etagere(["pack_eau", "soda", "canette", "vin"])], ["sm_rayon_hygiene", "Rayon hygiène", etagere(["lessive", "papier_toilette", "shampoing", "savon"])], ["sm_rayon_entretien", "Rayon entretien", etagere(["lessive", "javel", "liquide_vaisselle", "dentifrice"])],
    ["sm_gondole_pleine", "Gondole remplie", gondole(["sucre", "chips", "huile", "cereales"])], ["sm_angle_plein", "Angle rempli", etagereAngle(["chips", "soda", "chocolat", "canette"])],
    ["sm_frigo_simple", "Frigo simple (vide)", frigo(null, 1, { ouvre: true })], ["sm_frigo_double", "Frigo double (vide)", frigo(null, 2, { ouvre: true })], ["sm_frigo_boissons", "Frigo à boissons", frigo(["canette", "soda", "eau", "jus"], 2)], ["sm_frigo_frais", "Frigo des produits frais", frigo(["yaourts", "lait", "oeufs_6", "fromage"], 2)], ["sm_frigo_viande", "Frigo boucherie", frigo(["viande", "poulet"], 1)],
    ["sm_congelateur", "Congélateur coffre (vide)", congelateur(null, { ouvre: true })], ["sm_congelateur_plein", "Congélateur rempli", congelateur(["pizza", "frites", "glace"])],
    ["sm_etal_fruits", "Étal de fruits et légumes", q => { q.bloc(0, 0, -.1, 2.8, .5, 1.0, C.bois, .04); q.a(0, .52, -.05, () => { for (const [i, id] of ["pomme", "orange", "banane"].entries()) q.a((i - 1) * .9, 0, -.2, () => cagette(q, id)); }, { rx: .18 }); for (const [i, id] of ["patate", "tomate", "carotte"].entries()) q.a((i - 1) * .9, 0, .75, () => cagette(q, id)); q.bloc(0, 1.25, -.62, 2.9, .34, .06, VERT, .03); q.texte("FRUITS", 0, 1.31, -.585, .24, C.blanc); }],
    ["sm_cagette", "Cagette vide", q => cagette(q, "pomme", 0)],
    ["sm_rack", "Rack de réserve (vide)", rack(false)], ["sm_rack_plein", "Rack de réserve rempli", rack(true)], ["sm_porte_etiquette", "Porte-étiquette de prix", porteEtiquette], ["sm_panneau_promo", "Panneau promo", panneauPrix],
  ]);

  /* ═══════════ la caisse ═══════════ */
  const BILLETS = [[1, C.menthe, C.sarcelle], [5, C.azur, C.bleu], [10, C.fluo, C.corail], [20, C.jaune, "#C9A45A"], [50, C.lilas, C.violet], [100, "#C8E0BC", C.vert]];
  const billet = (q, v, col, trait, l = .42) => { const p = l * .52; q.bloc(0, 0, 0, l, .006, p, col, 0); for (const s of [-1, 1]) { q.bloc(0, .006, s * (p / 2 - .02), l - .05, .001, .008, trait, 0); q.bloc(s * (l / 2 - .03), .006, 0, .008, .001, p - .04, trait, 0); } q.cyl(l * .24, .005, 0, p * .27, .003, trait, 14, { b: 0 }); q.a(-l * .14, .008, 0, () => q.texte(String(v), 0, -l * .055, 0, l * .11, trait), { rx: -PI / 2 }); };
  const PIECES = [["1c", .055, "#C98E6C"], ["5c", .065, "#C98E6C"], ["10c", .06, "#E4C478"], ["25c", .072, "#E4C478"], ["50c", .08, "#E4C478"], ["1", .078, "#CFC9C8"], ["2", .09, "#D8D2D0"]];
  const piece = (q, nom, r, col, epais = .022) => { q.cyl(0, 0, 0, r, epais, col, 16, { b: .005 }); q.cyl(0, epais - .002, 0, r * .68, .005, nom === "1" ? "#E4C478" : nom === "2" ? "#CFC9C8" : col, 16, { b: 0 }); q.a(0, epais + .004, 0, () => q.texte(nom.replace("c", ""), 0, -r * .36, 0, r * .72, C.nuit), { rx: -PI / 2 }); };
  const carteBancaire = q => { q.bloc(0, 0, 0, .36, .012, .23, C.violet, .005); q.bloc(0, .012, -.055, .36, .001, .045, C.nuit, 0); q.bloc(-.09, .012, .02, .065, .002, .05, C.jaune, 0); for (let i = 0; i < 4; i++) q.bloc(-.11 + i * .07, .012, .075, .05, .001, .016, C.blanc, 0); };
  const liasse = (q, i = 3) => { const [v, col, t] = BILLETS[i]; for (let k = 0; k < 6; k++) q.a((k % 2) * .008, k * .008, (k % 3) * .004, () => billet(q, v, col, t)); q.bloc(-.03, 0, 0, .07, .058, .23, C.blanc, .008); };

  /* le tiroir : six cases à billets derrière, sept à pièces devant */
  const tiroirPlein = q => {
    q.bloc(0, 0, 0, 1.3, .04, .82, C.ardoise, .008); for (const s of [-1, 1]) { q.bloc(s * .65, 0, 0, .04, .16, .86, C.gris, .012); q.bloc(0, 0, s * .41, 1.3, .16, .04, C.gris, .012); }
    q.bloc(0, .03, .06, 1.28, .11, .02, C.gris, .004);
    BILLETS.forEach(([v, col, t], i) => { const x = -.53 + i * .212; if (i) q.bloc(x - .106, .03, -.17, .012, .11, .45, C.gris, .004); q.a(x, .05, -.17, () => { for (let k = 0; k < 3; k++) q.a(0, k * .012, 0, () => billet(q, v, col, t), { ry: PI / 2 }); }); });
    PIECES.forEach(([n, r, col], i) => { const x = -.55 + i * .183; if (i) q.bloc(x - .092, .03, .235, .012, .09, .33, C.gris, .004); for (let k = 0; k < 5; k++) q.a(x + Math.sin(k * 2.3 + i) * .022, .04 + k * .012, .235 + Math.cos(k * 1.7 + i) * .09, () => piece(q, n, Math.min(r, .072), col)); });
  };
  const tiroirCaisse = (q, anime) => {
    q.bloc(0, 0, -.06, 1.44, .04, .86, C.nuit, .01); for (const s of [-1, 1]) q.bloc(s * .7, .02, -.06, .05, .24, .86, C.ardoise, .012); q.bloc(0, .02, -.47, 1.44, .24, .05, C.ardoise, .012); q.bloc(0, .24, -.06, 1.46, .06, .9, C.ardoise, .02);
    const o = cles([[0, { z: 0 }], [.4, { z: 0 }], [.65, { z: .72 }], [2.6, { z: .72 }], [3, { z: 0 }], [3.4, { z: 0 }]]);
    q.partie("tiroir", () => { tiroirPlein(q); q.bloc(0, -.005, .45, 1.36, .19, .05, C.blanc, .02); q.disque(0, .095, .48, .035, .02, C.jaune, 10); }, { place: t => ({ y: .05, z: anime ? o(t).z : .6 }), d: anime ? 3.4 : 0 });
  };
  const scannerMain = q => { q.a(0, 0, 0, () => { q.bloc(0, .02, -.02, .09, .22, .1, C.nuit, .035); q.bloc(0, .2, .05, .13, .12, .26, C.creme, .05); q.lueur(() => q.bloc(0, .225, .182, .09, .06, .008, C.rouge, 0)); q.bloc(0, .14, .055, .03, .06, .03, C.corail, .01); }, { rx: .15 }); };
  const socleScanner = q => { q.cyl(0, 0, 0, .14, .04, C.ardoise, 14); q.tube([[0, .03, -.04], [0, .18, -.06]], .025, C.ardoise, 6); q.a(0, .1, 0, () => scannerMain(q)); };
  const tpe = q => { q.a(0, .04, 0, () => { q.bloc(0, 0, 0, .3, .09, .48, C.nuit, .035); q.a(0, .096, -.12, () => dalle(q, .23, .15, 0, "sm_tpe"), { rx: -PI / 2, z: -.045 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) q.bloc(-.07 + j * .07, .088, .0 + i * .055, .048, .018, .036, i === 3 ? [C.corail, C.blanc, C.vert][j] : C.blanc, .006); }, { rx: .16 }); q.bloc(0, 0, -.14, .2, .1, .14, C.ardoise, .02); };
  const ecranCaisse = q => { q.cyl(0, 0, 0, .14, .04, C.blanc, 14); q.tube([[0, .03, 0], [0, .42, 0]], .03, C.blanc, 8); q.bloc(0, .38, 0, .72, .46, .07, C.blanc, .025); q.a(0, .41, .04, () => dalle(q, .64, .38, 0, "sm_caisse")); };
  const tapisRoulant = (q, anime, l = 2.2) => {
    q.bloc(0, 0, 0, l + .16, .04, .74, C.ardoise, .008); q.bloc(0, .02, 0, l, .05, .66, C.nuit, .008);
    for (const s of [-1, 1]) { q.bloc(0, .02, s * .365, l + .16, .1, .06, C.metal, .018); q.a(s * l / 2, .05, 0, () => q.cyl(0, -.31, 0, .04, .62, C.metal, 10), { rx: PI / 2 }); }
    /* les nervures avancent d'un pas à chaque boucle : le tapis paraît sans fin */
    const n = 10, pas = l / n;
    for (let i = 0; i < n; i++) q.partie(`nervure_${i + 1}`, () => q.bloc(0, 0, 0, .035, .008, .62, C.ardoise, 0), { place: t => ({ x: -l / 2 + pas * (i + (anime ? (t / .8) % 1 : .5)), y: .07 }), d: anime ? .8 : 0 });
  };
  const sacPapier = (q, n = 0) => {
    const l = .46, h = .52, p = .3;
    q.bloc(0, 0, 0, l, .03, p, C.carton, 0); for (const s of [-1, 1]) { q.bloc(0, 0, s * p / 2, l, h, .016, C.carton, 0); q.bloc(s * l / 2, 0, 0, .016, h, p, "#C09870", 0); q.tube([[-.1, h - .02, s * .16], [-.07, h + .13, s * .16], [.07, h + .13, s * .16], [.1, h - .02, s * .16]], .012, C.boisf, 5); }
    q.cyl(0, .2, p / 2 + .004, .001, .001, C.carton, 3); motif(q, "feuille", 0, .26, p / 2 + .012, .09, VERTF);
    if (n > 0) q.a(-.1, .25, -.03, () => P.cereales.f(q), { rz: .08 });
    if (n > 1) { q.a(.11, .32, 0, () => P.soda.f(q), { rz: -.1, s: .85 }); q.a(0, .46, .06, () => P.pomme.f(q), { s: .8 }); q.a(.02, .4, -.07, () => { q.S.tube([[0, 0, 0, .03], [.03, .22, 0, .045], [.05, .38, 0, .02]], 8, "#E4B47C", { o: { uni: 1 } }); }); }
  };
  const sacPlastique = (q, n = 1) => { q.bloc(0, 0, 0, .44, .32 + n * .04, .28, "#E8F0EC", .11); for (const s of [-1, 1]) q.tube([[s * .19, .3, 0], [s * .15, .52, 0], [s * .05, .5, 0], [s * .09, .34, 0]], .022, "#E8F0EC", 6); motif(q, "feuille", 0, .18, .145, .09, VERTF); if (n > 1) q.a(0, .28, 0, () => P.canette.f(q)); };
  const comptoirCaisse = (anime, clients = true) => q => {
    q.bloc(-.35, 0, 0, 3.4, .94, 1.0, VERT, .07); q.bloc(-.35, .94, 0, 3.5, .09, 1.1, C.blanc, .025); q.bloc(-.35, .1, .505, 3.1, .12, .02, VERTF, .006);
    q.a(-.95, 1.03, .08, () => tapisRoulant(q, anime, 1.7));
    q.bloc(.35, 1.03, .08, .36, .03, .5, C.nuit, .006); q.lueur(() => q.bloc(.35, 1.06, .08, .22, .006, .04, C.rouge, 0));
    q.a(.75, 1.03, -.28, () => ecranCaisse(q), { ry: PI - .25 }); q.a(1.05, 1.03, .34, () => tpe(q)); q.a(.7, 1.03, .28, () => socleScanner(q), { ry: PI });
    q.a(.75, .6, -.5, () => tiroirCaisse(q, anime), { ry: PI, s: .6 });
    q.a(1.7, 0, 0, () => { q.bloc(0, 0, 0, .65, .62, .9, VERT, .05); q.bloc(0, .62, 0, .7, .06, .96, C.blanc, .02); q.a(0, .68, 0, () => sacPapier(q, 2)); });
    if (clients) { q.a(-1.5, 1.11, .08, () => P.lait.f(q), { ry: .4 }); q.a(-1.1, 1.11, .15, () => P.cereales.f(q), { ry: -.3 }); q.a(-.65, 1.11, .02, () => P.pomme.f(q)); }
    q.a(-2.0, 0, -.3, () => { q.cyl(0, 0, 0, .03, 2.4, C.metal, 8); q.lueur(() => q.bloc(0, 2.38, 0, .34, .34, .34, C.jaune, .1)); q.texte("1", 0, 2.43, .175, .24, C.nuit); });
  };
  const caisseAuto = q => {
    q.bloc(0, 0, 0, 1.7, .95, .8, C.blanc, .1); q.bloc(0, .95, 0, 1.76, .07, .86, C.ardoise, .02); q.bloc(-.4, 1.02, .08, .5, .03, .44, C.nuit, .006); q.lueur(() => q.bloc(-.4, 1.05, .08, .3, .006, .04, C.rouge, 0));
    q.tube([[.25, 1.0, -.25], [.25, 1.7, -.3]], .055, C.blanc, 10); q.bloc(.25, 1.55, -.28, .84, .58, .09, C.blanc, .03); q.a(.25, 1.6, -.22, () => dalle(q, .74, .48, 0, "sm_caisse"));
    q.a(.45, 1.02, .2, () => tpe(q)); q.a(-.4, 1.05, .08, () => P.confiture.f(q)); q.a(1.15, 0, 0, () => { q.bloc(0, 0, 0, .55, .6, .76, C.blanc, .06); q.a(0, .6, 0, () => sacPapier(q, 1)); });
    q.cyl(-.75, 1.0, -.3, .03, .75, C.metal, 8); q.lueur(() => q.boule(-.75, 1.82, -.3, .09, C.vert));
    q.bloc(0, .45, .41, 1.0, .22, .012, VERT, .006); q.texte("SELF", 0, .49, .42, .14, C.blanc);
  };

  cat("caisse", "Caisse & paiement", [
    ["sm_caisse", "Comptoir de caisse complet", comptoirCaisse(true)], ["sm_caisse_vide", "Comptoir de caisse libre", comptoirCaisse(false, false)], ["sm_tapis_roulant", "Tapis roulant", q => tapisRoulant(q, true)],
    ["sm_tiroir_caisse", "Tiroir-caisse qui s'ouvre", q => tiroirCaisse(q, true)], ["sm_tiroir_ouvert", "Tiroir-caisse ouvert", q => tiroirCaisse(q, false)], ["sm_ecran_caisse", "Écran de caisse", ecranCaisse],
    ["sm_scanner", "Scanner à code-barres", socleScanner], ["sm_scanner_main", "Douchette seule", scannerMain], ["sm_tpe", "Terminal de paiement", tpe], ["sm_caisse_auto", "Caisse automatique", caisseAuto],
    ["sm_sac_papier", "Sac en papier (vide)", q => sacPapier(q, 0)], ["sm_sac_papier_1", "Sac en papier (un peu)", q => sacPapier(q, 1)], ["sm_sac_papier_2", "Sac en papier (plein)", q => sacPapier(q, 2)], ["sm_sac_plastique", "Sac plastique", q => sacPlastique(q, 1)], ["sm_sac_plastique_plein", "Sac plastique rempli", q => sacPlastique(q, 2)],
    ["sm_panier", "Panier de courses", q => { for (const s of [-1, 1]) { q.bloc(0, .02, s * .2, .6, .28, .025, C.corail, .008); q.bloc(s * .3, .02, 0, .025, .28, .42, C.corail, .008); } q.bloc(0, 0, 0, .58, .03, .4, C.rouge, .006); q.tube([[-.28, .28, 0], [-.2, .5, 0], [.2, .5, 0], [.28, .28, 0]], .018, C.nuit, 6); q.a(-.1, .03, 0, () => P.pates.f(q)); q.a(.14, .03, .03, () => P.jus.f(q)); }],
    ["sm_chariot", "Chariot", q => { const h = .55; for (const s of [-1, 1]) { for (let i = 0; i < 7; i++) q.bloc(-.54 + i * .18, h, s * .36, .025, .55, .025, C.metal, 0); for (const y of [h, h + .27, h + .54]) q.bloc(0, y, s * .36, 1.12, .025, .025, C.metal, 0); for (const x of [-.48, .48]) { q.tube([[x, .16, s * .3], [x * 1.05, h, s * .34]], .025, C.metal, 6); q.a(x, .09, s * .3, () => q.disque(0, 0, 0, .09, .07, C.nuit, 12)); } } for (const x of [-.56, .56]) for (const y of [h, h + .27, h + .54]) q.bloc(x, y, 0, .025, .025, .74, C.metal, 0); q.bloc(0, h, 0, 1.1, .02, .72, C.gris, 0); q.tube([[-.56, h + .55, -.36], [-.74, h + .72, -.36], [-.74, h + .72, .36], [-.56, h + .55, .36]], .03, C.corail, 8); }],
  ]);
  cat("argent", "Argent & paiements", [
    ...BILLETS.map(([v, col, t]) => [`sm_billet_${v}`, `Billet de ${v}`, q => billet(q, v, col, t)]), ...PIECES.map(([n, r, col]) => [`sm_piece_${n}`, `Pièce de ${n}`, q => piece(q, n, r, col)]),
    ["sm_carte", "Carte bancaire", carteBancaire], ["sm_liasse", "Liasse de billets", q => liasse(q)],
    ["sm_monnaie", "Tas de monnaie", q => { PIECES.forEach(([n, r, col], i) => { for (let k = 0; k <= i % 3; k++) q.a(Math.sin(i * 2.4) * .2, k * .023, Math.cos(i * 2.4) * .2, () => piece(q, n, r, col)); }); q.a(0, 0, -.38, () => billet(q, 10, C.fluo, C.corail), { ry: .3 }); }],
  ]);

  /* ═══════════ bureau et utilitaires ═══════════ */
  const chaise = q => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; q.tube([[0, .14, 0], [Math.sin(a) * .45, .1, Math.cos(a) * .45]], .045, C.blanc, 8); q.boule(Math.sin(a) * .45, .065, Math.cos(a) * .45, .068, C.ardoise); } q.cyl(0, .12, 0, .08, .34, C.metal, 8); q.bloc(0, .44, 0, .86, .15, .8, VERT); q.a(0, .55, -.38, () => q.bloc(0, .1, 0, .74, .86, .15, VERT), { rx: -.1 }); };
  const bureau = q => { pieds4(q, 2.1, 1.05, .9, C.metal); q.bloc(0, .88, 0, 2.2, .12, 1.15, C.boisc); q.bloc(.72, .3, 0, .55, .58, .9, VERT, .04); for (const y of [.42, .68]) q.bloc(.72, y, .46, .22, .04, .03, C.blanc, .01); };
  const ordinateur = q => { q.bloc(0, 0, -.2, .5, .055, .34, C.blanc); q.tube([[0, .03, -.24], [0, .34, -.28]], .055, C.blanc, 10); q.bloc(0, .21, -.22, 1.22, .77, .08, C.blanc, .035); q.a(0, .265, -.17, () => dalle(q, 1.12, .64, 0, "sm_marche")); q.bloc(-.1, 0, .22, .82, .055, .3, C.creme, .02); for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) q.bloc(-.46 + i * .08, .048, .13 + j * .085, .064, .026, .066, C.blanc, .008); q.S.tour([[.09, .012, .22, 0, .52], [.07, .055, .22, 0, .52], [0, .07, .22, 0, .52]], 10, C.creme, { o: { uni: 1 } }); };
  const bureauGerant = q => { bureau(q); q.a(-.25, 1.0, .0, () => ordinateur(q)); q.a(.82, 1.0, .2, () => mug(q, VERT)); q.a(-.92, 1.0, -.25, () => succulente(q)); q.a(.75, 1.0, -.3, () => { for (let i = 0; i < 3; i++) q.bloc(0, i * .06, 0, .38, .055, .28, [C.rose, C.jaune, C.bleu][i], .012); }); q.a(-.25, 0, .98, () => chaise(q), { ry: PI }); };
  const benne = (q, anime) => {
    q.bloc(0, .18, 0, 1.9, 1.05, 1.15, VERTF, .09); q.bloc(0, 1.17, 0, 2.0, .12, 1.22, "#5C8674", .03); for (const s of [-1, 1]) { for (const z of [-.42, .42]) q.a(s * .8, .12, z, () => q.disque(0, 0, 0, .12, .1, C.nuit, 12)); q.bloc(s * .99, .75, 0, .08, .14, .6, "#5C8674", .02); }
    motif(q, "feuille", 0, .72, .585, .28, C.blanc);
    const o = cles([[0, { k: 0 }], [.4, { k: 0 }], [1.1, { k: 1 }], [2.2, { k: 1 }], [2.9, { k: 0 }], [3.2, { k: 0 }]]);
    q.partie("couvercle", () => { q.bloc(0, 0, .6, 2.0, .08, 1.2, C.ardoise, .03); q.bloc(0, .02, 1.17, .5, .09, .07, C.nuit, .02); }, { place: t => ({ y: 1.3, z: -.6, rx: anime ? -o(t).k * 1.9 : 0 }), d: anime ? 3.2 : 0 });
  };
  const etiqueteuse = q => { q.bloc(0, .02, -.04, .1, .28, .13, C.nuit, .04); q.bloc(0, .26, .03, .18, .16, .36, C.jaune, .06); q.a(0, .42, -.02, () => dalle(q, .14, .09, 0, "sm_tpe"), { rx: -.5 }); q.lueur(() => q.bloc(0, .3, .215, .12, .04, .008, C.rouge, 0)); q.cyl(0, .4, .14, .06, .09, C.blanc, 12); };
  const interrupteur = q => { q.bloc(0, 0, 0, .3, .38, .04, C.blanc, .015); const o = cles([[0, { a: .22 }], [1, { a: .22 }], [1.1, { a: -.22 }], [2, { a: -.22 }], [2.1, { a: .22 }]]); q.partie("bascule", () => q.bloc(0, -.09, .02, .13, .18, .045, C.creme, .015), { place: t => ({ y: .19, z: .02, rx: o(t).a }), d: 2.1 }); q.lueur(() => q.disque(0, .05, .024, .018, .006, C.vert, 8)); };

  cat("bureau", "Bureau & utilitaires", [
    ["sm_bureau_gerant", "Bureau du gérant", bureauGerant], ["sm_bureau", "Bureau simple", bureau], ["sm_chaise", "Chaise de bureau", chaise], ["sm_ordinateur", "Ordinateur de gestion", ordinateur],
    ["sm_benne", "Benne à cartons", q => benne(q, true)], ["sm_benne_fermee", "Benne fermée", q => benne(q, false)], ["sm_etiqueteuse", "Pince à prix (stock)", etiqueteuse], ["sm_interrupteur", "Interrupteur", interrupteur],
  ]);

  /* ═══════════ 1. le bâtiment, par modules de 4 ═══════════ */
  const H = 5;
  const carrelage = (q, n = 4, x = 0, z = 0, pas = 1) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) q.bloc(x - n * pas / 2 + (i + .5) * pas, -.08, z - n * pas / 2 + (j + .5) * pas, pas - .015, .08, pas - .015, (i + j) % 2 ? "#F4EDE2" : "#E4DCD4", 0); };
  const plinthe = (q, l, z = .17, x = 0) => q.bloc(x, 0, z, l, .22, .07, VERTF, .015);
  const mur = (q, l = 4) => { q.bloc(0, 0, 0, l, H, .3, "#F2E8DC", .012); q.bloc(0, H - .9, .155, l, .34, .012, VERT, 0); plinthe(q, l); };
  const murFenetre = q => { q.bloc(0, 0, 0, 4, 1.4, .3, "#F2E8DC", .012); q.bloc(0, 3.6, 0, 4, H - 3.6, .3, "#F2E8DC", .012); for (const s of [-1, 1]) q.bloc(s * 1.75, 1.4, 0, .5, 2.2, .3, "#F2E8DC", .012); q.a(0, 1.4, 0, () => vitre(q, 3.0, 2.2), { sz: 3 }); q.bloc(0, 1.36, .06, 3.2, .09, .36, C.blanc, .025); plinthe(q, 4); };
  const murPorte = q => { for (const s of [-1, 1]) { q.bloc(s * 1.55, 0, 0, .9, H, .3, "#F2E8DC", .012); plinthe(q, .9, .17, s * 1.55); q.bloc(s * 1.13, 0, 0, .12, 3.6, .4, C.bois, .03); } q.bloc(0, 3.6, 0, 2.2, H - 3.6, .3, "#F2E8DC", .012); q.bloc(0, 3.5, 0, 2.38, .14, .4, C.bois, .03); };
  const murCoin = q => { q.a(0, 0, -1.85, () => mur(q)); q.a(-1.85, 0, .15, () => mur(q, 3.7), { ry: PI / 2 }); };
  const plafond = q => { q.bloc(0, 0, 0, 4, .1, 4, "#EFE7DD", 0); for (let i = -1; i <= 1; i++) { q.bloc(i * 1.33, -.005, 0, .025, .008, 4, C.gris, 0); q.bloc(0, -.005, i * 1.33, 4, .008, .025, C.gris, 0); } q.lueur(() => { for (const [x, z] of [[-1.33, -1.33], [1.33, 1.33], [1.33, -1.33], [-1.33, 1.33]]) q.bloc(x * .98, -.03, z * .98, 1.1, .03, .5, "#FFFBEA", .008); }); };
  const beton = q => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) q.bloc(-1 + i * 2, -.08, -1 + j * 2, 1.98, .08, 1.98, (i + j) % 2 ? "#C4BAB8" : "#BCB2B2", 0); for (const [x, z, r] of [[-.9, .6, .35], [1.1, -1.0, .22]]) q.cyl(x, -.003, z, r, .006, "#ADA3A6", 12, { b: 0 }); };
  const murIndus = q => { for (let i = 0; i < 10; i++) for (let j = 0; j < 4 - i % 2 * 0; j++) { const dec = i % 2 * .5, x = -2 + j + .5 + dec - .25; q.bloc(Math.min(1.75, x), i * .5, 0, .96, .47, .28, (i + j) % 3 ? "#C9BEBC" : "#BFB4B4", .01); } q.bloc(-1.875, 0, 0, .25, H, .3, "#B4AAAC", .01); q.tube([[-2, 4.5, .24], [2, 4.5, .24]], .07, C.metal, 10); };
  const porteReserve = (q, anime) => { const o = cles([[0, { k: 0 }], [.5, { k: 0 }], [1.2, { k: 1 }], [2.5, { k: 1 }], [3.2, { k: 0 }], [3.6, { k: 0 }]]); for (const s of [-1, 1]) q.bloc(s * 1.06, 0, 0, .14, 3.6, .36, C.metal, .03); q.bloc(0, 3.52, 0, 2.26, .14, .36, C.metal, .03); for (const s of [-1, 1]) q.partie(s < 0 ? "porte_gauche" : "porte_droite", () => q.a(-s * .5, 0, 0, () => { q.bloc(0, 0, 0, .99, 3.5, .09, C.gris, .02); q.disque(0, 2.35, .05, .26, .02, C.ardoise, 16); q.disque(0, 2.35, .062, .2, .02, C.azur, 16); q.bloc(0, .15, .05, .9, .7, .012, C.ardoise, .006); }), { place: t => ({ x: s * 1.0, ry: anime ? s * o(t).k * 1.4 : 0 }), d: anime ? 3.6 : 0 }); };
  const porteLivraison = (q, anime) => { const o = cles([[0, { k: 0 }], [.5, { k: 0 }], [2, { k: 1 }], [3.5, { k: 1 }], [5, { k: 0 }]]); for (const s of [-1, 1]) q.bloc(s * 1.7, 0, 0, .18, 3.9, .34, C.ardoise, .04); q.bloc(0, 3.8, 0, 3.58, .5, .42, C.ardoise, .06); const n = 12, hl = 3.8 / n; for (let i = 0; i < n; i++) q.partie(`lame_${i + 1}`, () => { q.bloc(0, 0, 0, 3.24, hl - .02, .09, i % 2 ? C.metal : C.gris, .02); if (!i) q.bloc(0, .04, .06, .4, .08, .05, C.jaune, .015); }, { place: t => { const y = i * hl + (anime ? o(t).k * 3.6 : 0); return { y: Math.min(y, 3.8), s: y > 3.82 ? 0 : 1 }; }, d: anime ? 5 : 0 }); };
  const porteEntree = (q, anime) => {
    const o = cles([[0, { k: 0 }], [.5, { k: 0 }], [1.2, { k: 1 }], [2.6, { k: 1 }], [3.3, { k: 0 }], [4, { k: 0 }]]);
    for (const s of [-1, 1]) q.bloc(s * 1.9, 0, 0, .18, 3.8, .3, VERTF, .04); q.bloc(0, 3.66, 0, 3.98, .3, .36, VERTF, .06); q.lueur(() => q.disque(0, 3.82, .19, .05, .01, C.vert, 10));
    for (const s of [-1, 1]) q.partie(s < 0 ? "porte_gauche" : "porte_droite", () => { vitre(q, .9, 3.6); q.bloc(-s * .32, 1.5, .05, .045, .55, .05, C.ardoise, .015); q.bloc(0, 1.25, 0, .8, .07, .05, C.blanc, .015); }, { place: t => ({ x: s * (.45 + (anime ? o(t).k * .86 : 0)), y: .04, z: s * .03 }), d: anime ? 4 : 0 });
    q.bloc(0, 0, .3, 1.9, .025, .6, C.ardoise, .008);
  };
  const pancarte = (q, etat) => {
    const o = cles([[0, { a: 0 }], [1.2, { a: 0 }], [1.7, { a: PI }], [3.2, { a: PI }], [3.7, { a: TAU }], [4, { a: TAU }]]);
    for (const s of [-1, 1]) q.tube([[s * .32, .5, 0], [0, .86, 0]], .008, C.nuit, 4); q.disque(0, .87, 0, .03, .03, C.jaune, 8);
    const faceP = (mot, col) => { q.bloc(0, -.22, .02, .84, .44, .03, col, .014); q.texte(mot, 0, -.09, .04, mot.length > 5 ? .17 : .22, C.blanc); };
    q.partie("panneau", () => { faceP("OPEN", VERTF); q.a(0, 0, 0, () => faceP("CLOSED", C.rouge), { ry: PI }); }, { place: t => ({ y: .3, ry: etat === null ? o(t).a : etat ? 0 : PI }), d: etat === null ? 4 : 0 });
  };
  const enseigne = (q, col = VERT) => { q.bloc(0, 0, 0, 6.4, 1.15, .22, col, .09); q.bloc(0, .12, .115, 6.1, .91, .02, C.blanc, .008); q.texte("AURORE", -.35, .45, .135, .62, VERTF); q.texte("MARCHE", -.35, .18, .135, .3, C.corail); motif(q, "feuille", 2.2, .6, .14, .42, VERT); q.a(-2.65, .55, .14, () => { q.disque(0, 0, 0, .3, .03, C.jaune, 18); }); q.a(-2.65, .42, .17, () => P.pomme.f(q), { s: 1.5, sz: .2 }); q.lueur(() => { for (let i = 0; i < 13; i++) q.boule(-2.9 + i * .483, 1.2, .08, .055, C.jaune); }); };
  const store = (q, l, col = VERT) => { const n = Math.round(l / .45), w = l / n; for (let i = 0; i < n; i++) { const k = i % 2 ? C.blanc : col; q.a(-l / 2 + (i + .5) * w, 0, .42, () => q.bloc(0, -.04, 0, w + .002, .08, .92, k, .012), { rx: .42 }); q.a(-l / 2 + (i + .5) * w, -.25, .84, () => { q.bloc(0, -.06, 0, w - .01, .2, .03, k, .008); q.disque(0, -.06, 0, w / 2 - .01, .025, k, 12); }); } };
  const vitrine = (q, l = 3.4) => { q.bloc(0, 0, 0, l, .7, .3, VERT, .04); q.a(0, .7, 0, () => vitre(q, l, 2.8), { sz: 2 }); q.bloc(0, .68, .08, l + .06, .1, .34, C.blanc, .02); q.bloc(0, 1.9, 0, .07, .07, .1, C.blanc, .02); q.bloc(0, .75, 0, .08, 2.7, .1, C.blanc, .02); };
  const facadeMagasin = (q, anime = true) => {
    for (const s of [-1, 1]) { q.a(s * 3.75, 0, 0, () => vitrine(q)); q.bloc(s * 5.65, 0, 0, .45, H, .45, "#F2E8DC", .05); q.a(s * 3.7, 3.72, .22, () => store(q, 3.4)); }
    q.a(0, 0, 0, () => porteEntree(q, anime)); q.bloc(0, 3.95, 0, 11.2, 1.05, .34, "#F2E8DC", .03); for (const s of [-1, 1]) q.bloc(s * 2.02, 0, 0, .16, 3.95, .4, "#F2E8DC", .03);
    q.a(0, 3.9, .3, () => enseigne(q)); q.bloc(0, H, 0, 11.6, .16, .55, VERTF, .04); q.a(1.25, 1.7, .16, () => pancarte(q, true), { s: .65 });
  };

  cat("magasin", "Intérieur du magasin", [
    ["sm_sol_carrelage", "Sol carrelé (4 × 4)", q => carrelage(q)], ["sm_mur", "Mur modulaire", mur], ["sm_mur_fenetre", "Mur avec fenêtre", murFenetre], ["sm_mur_porte", "Mur avec passage", murPorte], ["sm_mur_coin", "Angle de murs", murCoin], ["sm_plinthe", "Plinthe", q => plinthe(q, 4, 0)], ["sm_plafond", "Plafond à néons", plafond],
    ["sm_sol_beton", "Sol de réserve en béton", beton], ["sm_mur_industriel", "Mur industriel", murIndus], ["sm_porte_reserve", "Porte de la réserve", q => porteReserve(q, true)], ["sm_porte_livraison", "Porte de livraison", q => porteLivraison(q, true)],
  ]);
  cat("facade", "Façade & enseigne", [
    ["sm_facade", "Façade complète", q => facadeMagasin(q)], ["sm_vitrine", "Grande vitrine", q => vitrine(q)], ["sm_porte_entree", "Porte d'entrée coulissante", q => porteEntree(q, true)], ["sm_enseigne", "Enseigne « Aurore marché »", q => enseigne(q)], ["sm_enseigne_rose", "Enseigne rose", q => enseigne(q, C.rose)], ["sm_enseigne_bleue", "Enseigne bleue", q => enseigne(q, C.bleu)], ["sm_enseigne_vierge", "Enseigne à personnaliser", q => { q.bloc(0, 0, 0, 6.4, 1.15, .22, VERT, .09); q.bloc(0, .12, .115, 6.1, .91, .02, C.blanc, .008); }],
    ["sm_store", "Store rayé", q => q.a(0, .35, 0, () => store(q, 3.6))], ["sm_pancarte", "Pancarte qui se retourne", q => pancarte(q, null)], ["sm_pancarte_open", "Pancarte « Open »", q => pancarte(q, true)], ["sm_pancarte_closed", "Pancarte « Closed »", q => pancarte(q, false)],
  ]);

  /* ═══════════ la rue ═══════════ */
  const trottoir = (q, l = 4, p = 4) => { for (let i = 0; i < l; i++) for (let j = 0; j < p; j++) q.bloc(-l / 2 + i + .5, -.2, -p / 2 + j + .5, .97, .2, .97, (i * 3 + j) % 4 ? "#D8CEC8" : "#CEC4C2", .012); };
  const route = (q, passage) => { q.bloc(0, -.3, 0, 4, .18, 4, "#8E848E", 0); for (const s of [-1, 1]) q.bloc(0, -.125, s * 1.8, 4, .012, .08, C.blanc, 0); if (passage) for (let i = 0; i < 5; i++) q.bloc(-1.4 + i * .7, -.125, 0, .38, .012, 3.0, C.blanc, 0); else for (const x of [-1, 1]) q.bloc(x, -.125, 0, 1.0, .012, .11, C.jaune, 0); };
  const lampadaire = q => { q.cyl(0, 0, 0, .22, .18, C.ardoise, 12); q.cyl(0, .16, 0, .07, 4.0, C.ardoise, 10); q.tube([[0, 4.1, 0], [0, 4.45, .15], [0, 4.45, .6]], .05, C.ardoise, 8); q.cyl(0, 4.28, .65, .24, .14, C.ardoise, 14, { r2: .12 }); q.lueur(() => q.boule(0, 4.25, .65, .15, "#FFF0BC", .1, .15)); };
  const arbre = (q, col = C.vert) => { q.S.tube([[0, 0, 0, .18], [.03, .8, 0, .13], [0, 1.7, 0, .11]], 9, C.boisf, { o: { uni: 1 } }); for (const [x, y, z, r] of [[0, 2.35, 0, .82], [-.55, 2.0, .15, .52], [.55, 2.1, -.1, .56], [.1, 3.0, .05, .52]]) q.boule(x, y, z, r, col, r * .85, r); };
  const buisson = (q, col = C.vert) => { for (const [x, y, z, r] of [[0, .3, 0, .42], [-.36, .22, .08, .3], [.37, .24, -.05, .33]]) q.boule(x, y, z, r, col, r * .8, r); for (const [x, y, z] of [[-.2, .55, .2], [.25, .5, .25], [.05, .66, .02]]) q.boule(x, y, z, .055, C.rose); };
  const banc = q => { for (const s of [-1, 1]) { q.bloc(s * .8, 0, 0, .1, .5, .55, C.ardoise, .03); q.bloc(s * .8, .5, -.26, .08, .65, .08, C.ardoise, .02); } for (let i = 0; i < 3; i++) q.bloc(0, .48, -.18 + i * .18, 1.9, .07, .15, C.bois, .02); for (let i = 0; i < 2; i++) q.bloc(0, .75 + i * .2, -.29, 1.9, .15, .06, C.bois, .02); };
  const borne = q => { q.cyl(0, 0, 0, .13, .75, C.ardoise, 12); q.cyl(0, .56, 0, .138, .09, C.blanc, 12); q.boule(0, .77, 0, .13, C.ardoise, .1, .13); };
  const maison = (q, col, toit, h, l = 4) => { q.bloc(0, 0, 0, l, h, 1.6, col, .06); q.bloc(0, h, 0, l + .24, .2, 1.84, toit, .06); q.bloc(0, h + .2, -.1, l - .5, .25, 1.3, toit, .08); for (let y = 1.7; y < h - .6; y += 1.35) for (let x = -l / 2 + .75; x < l / 2 - .5; x += 1.2) { q.bloc(x, y, .81, .62, .82, .04, C.blanc, .012); q.bloc(x, y + .06, .835, .5, .7, .012, (x * 7 + y * 3) % 2 > 1 ? C.jaune : C.azur, 0); q.bloc(x, y - .08, .85, .76, .09, .14, toit, .025); } q.bloc(-l * .24, 0, .81, .76, 1.35, .05, toit, .02); q.bloc(l * .2, .35, .81, 1.6, .95, .04, C.azur, .012); q.a(l * .2, 1.44, .82, () => store(q, 1.7, toit), { s: .6 }); };
  const roue = (q, nom, x, y, z, r, anime) => q.partie(nom, () => { q.a(0, 0, 0, () => { q.disque(0, 0, 0, r, .2, C.nuit, 16); q.disque(0, 0, .11, r * .5, .02, C.blanc, 14); q.bloc(0, -r * .08, .125, r * .8, r * .16, .01, C.gris, 0); }); }, { place: t => ({ x, y, z, rz: anime ? -t * TAU : 0 }), d: anime ? 1 : 0 });
  const voiture = (col, anime) => q => { q.bloc(0, .34, 0, 2.9, .62, 1.4, col, .24); q.bloc(-.18, .92, 0, 1.6, .6, 1.3, col, .24); for (const s of [-1, 1]) { q.bloc(-.5, 1.04, s * .66, .6, .36, .02, C.azur, .008); q.bloc(.18, 1.04, s * .66, .6, .36, .02, C.azur, .008); } q.bloc(.62, 1.03, 0, .04, .38, 1.1, C.azur, .008); q.bloc(-.99, 1.03, 0, .04, .38, 1.1, C.azur, .008); q.lueur(() => { for (const s of [-1, 1]) { q.boule(1.45, .68, s * .45, .11, "#FFF0BC", .1, .13); q.boule(-1.45, .68, s * .45, .06, C.corail, .09, .12); } }); for (const [i, x] of [[0, -.9], [1, .9]]) for (const s of [-1, 1]) roue(q, `roue_${i}_${s > 0 ? "a" : "b"}`, x, .34, s * .66, .34, anime); };
  const camion = anime => q => { q.bloc(-.55, .5, 0, 2.6, 1.9, 1.6, C.blanc, .1); q.bloc(1.38, .45, 0, 1.15, 1.35, 1.5, VERT, .22); for (const s of [-1, 1]) { q.bloc(1.5, 1.15, s * .76, .6, .45, .02, C.azur, .008); q.a(-.55, 1.45, s * .81, () => { motif(q, "feuille", 0, 0, 0, .5, VERTF); }, { ry: s > 0 ? 0 : PI }); } q.bloc(1.97, 1.1, 0, .03, .5, 1.3, C.azur, .008); q.bloc(.2, .36, 0, 3.6, .2, 1.4, C.ardoise, .05); for (const [i, x] of [[0, -1.2], [1, 1.3]]) for (const s of [-1, 1]) roue(q, `roue_${i}_${s > 0 ? "a" : "b"}`, x, .4, s * .77, .4, anime); };
  const velo = anime => q => { for (const [i, x] of [[0, -.6], [1, .6]]) q.partie("roue_" + i, () => { q.anneau(0, 0, 0, .38, .04, C.nuit, 20); for (let k = 0; k < 4; k++) q.a(0, 0, 0, () => q.bloc(0, -.36, 0, .015, .72, .015, C.metal, 0), { rz: k * PI / 4 }); }, { place: t => ({ x, y: .42, rz: anime ? -t * TAU : 0 }), d: anime ? 1 : 0 }); q.tube([[-.6, .42, 0], [-.22, .9, 0], [.4, .9, 0], [.6, .42, 0]], .035, C.rose, 6); q.tube([[-.22, .9, 0], [0, .42, 0], [.4, .9, 0]], .035, C.rose, 6); q.tube([[-.6, .42, 0], [0, .42, 0]], .028, C.rose, 6); q.bloc(-.24, .93, 0, .24, .08, .13, C.nuit, .03); q.tube([[.4, .9, 0], [.44, 1.12, 0]], .03, C.rose, 6); q.tube([[.44, 1.12, -.25], [.44, 1.12, .25]], .025, C.nuit, 6); q.bloc(.72, .82, 0, .3, .22, .32, C.boisc, .06); };

  /* le vélo du facteur, à la taille d'un chibi assis : l'avant vers +x, la selle à l'origine. Les colis sont des nœuds à part. */
  const colis = (q, l = .9, h = .6, p = .8) => { q.bloc(0, 0, 0, l, h, p, "#D3A676", .04); q.bloc(0, h - .004, 0, l * .18, .02, p + .01, "#E8C890", 0); q.bloc(0, 0, 0, l * .18, h, p + .012, "#E8C890", 0); q.bloc(-l * .27, h * .3, p / 2 + .008, l * .28, h * .32, .012, C.blanc, 0); };
  const veloPostal = (q, anime = true, charge = true) => {
    const J = "#F2C94C", N = C.nuit;
    for (const [i, x] of [[0, -1.05], [1, 2.25]]) q.partie("roue_" + i, () => { q.anneau(0, 0, 0, .68, .075, N, 24); q.anneau(0, 0, 0, .6, .025, C.metal, 24); for (let k = 0; k < 5; k++) q.a(0, 0, 0, () => q.bloc(0, -.6, 0, .025, 1.2, .025, C.metal, 0), { rz: k * PI / 5 }); q.disque(0, 0, 0, .1, .22, J, 10); }, { place: t => ({ x, y: .75, rz: anime ? -t * TAU : 0 }), d: anime ? 1 : 0 });
    q.tube([[-1.05, .75, 0], [-.15, 1.22, 0], [1.6, 1.4, 0]], .065, J, 8); q.tube([[-.15, 1.22, 0], [.55, .62, 0], [1.6, 1.4, 0]], .065, J, 8); q.tube([[-1.05, .75, 0], [.55, .62, 0]], .05, J, 8);
    q.tube([[2.25, .75, 0], [1.6, 1.55, 0], [1.3, 2.05, 0]], .06, J, 8); q.tube([[1.3, 2.05, -.55], [1.38, 2.08, 0], [1.3, 2.05, .55]], .045, C.metal, 8); for (const s of [-1, 1]) q.tube([[1.31, 2.05, s * .42], [1.3, 2.05, s * .6]], .065, N, 8);
    q.bloc(-.08, 1.24, 0, .6, .15, .34, N, .07); q.disque(.55, .62, .09, .2, .04, C.metal, 16);
    for (const s of [-1, 1]) q.bloc(.55 + s * .25, .62 - s * .22 - .03, s * .24, .26, .07, .18, N, .02);
    for (const [x, r] of [[-1.05, .75], [2.25, .75]]) q.tube([[x - .62, r + .48, 0], [x, r + .78, 0], [x + .62, r + .48, 0]], .055, J, 8);
    /* le porte-bagages, la caisse jaune et son blason, le panier avant, la sonnette et le phare */
    q.bloc(-1.35, 1.62, 0, 1.05, .07, .8, C.metal, .02); q.tube([[-1.3, 1.62, 0], [-1.05, .75, 0]], .04, C.metal, 6);
    q.bloc(2.0, 1.55, 0, .6, .45, .7, J, .06); q.disque(1.56, 2.18, .3, .08, .03, C.metal, 12); q.lueur(() => q.boule(2.34, 1.76, 0, .09, "#FFF0BC", .09, .11));
    q.a(-1.35, 1.69, 0, () => { q.bloc(0, 0, 0, .98, .6, .84, J, .06); for (const s of [-1, 1]) { q.bloc(0, .16, s * .427, .46, .3, .012, C.blanc, 0); q.tri([-.23, .46, s * .437], [0, .3, s * .437], [.23, .46, s * .437], C.corail); } });
    if (charge) { q.partie("colis_1", () => colis(q, .84, .52, .74), { place: () => ({ x: -1.35, y: 2.29 }) }); q.partie("colis_2", () => colis(q, .6, .4, .56), { place: () => ({ x: -1.3, y: 2.81, ry: .18 }) }); q.partie("colis_3", () => colis(q, .46, .34, .5), { place: () => ({ x: 2.0, y: 2.0, ry: -.12 }) }); }
  };

  cat("rue", "La rue", [
    ["sm_velo_postal", "Vélo du facteur et ses colis", q => veloPostal(q)], ["sm_velo_postal_vide", "Vélo du facteur à l'arrêt", q => veloPostal(q, false, false)], ["sm_colis", "Colis", q => colis(q)], ["sm_porte_livraison", "Porte à livrer", q => { q.bloc(0, 0, -.35, 5.4, 5.6, .5, "#F0E2C8", .04); q.bloc(0, 0, -.06, 2.7, 4.7, .12, "#8A6450", .04); q.bloc(0, 0, 0, 2.3, 4.5, .12, "#8CBCA4", .04); for (const y of [.5, 2.5]) q.bloc(0, y, .065, 1.7, 1.6, .03, "#7AA892", .02); q.disque(.85, 2.2, .1, .1, .06, "#E8C878", 12); q.bloc(0, 0, .55, 2.9, .06, .9, "#B4A8A8", .02); q.bloc(1.85, 2.4, -.05, .3, .42, .08, C.blanc, .02); q.disque(1.85, 2.61, .01, .07, .03, C.corail, 10); q.bloc(-1.9, 2.3, .0, .8, .55, .24, "#F2C94C", .05); q.bloc(-1.9, 2.66, .125, .5, .05, .012, C.nuit, 0); q.bloc(0, 4.75, .1, 3.1, .14, .7, "#B8604E", .04); }],
    ["sm_trottoir", "Trottoir (4 × 4)", q => trottoir(q)], ["sm_route", "Route avec marquage", q => route(q)], ["sm_passage_pieton", "Passage piéton", q => route(q, true)], ["sm_lampadaire", "Lampadaire", lampadaire], ["sm_arbre", "Arbre", q => arbre(q)], ["sm_arbre_rose", "Arbre en fleurs", q => arbre(q, C.rose)], ["sm_arbuste", "Arbuste", buisson], ["sm_banc", "Banc public", banc], ["sm_borne", "Borne", borne],
    ["sm_immeuble_rose", "Façade voisine rose", q => maison(q, C.rose, C.violet, 5.2)], ["sm_immeuble_bleu", "Façade voisine bleue", q => maison(q, C.bleu, C.ardoise, 6.4)], ["sm_immeuble_creme", "Façade voisine crème", q => maison(q, C.creme, C.corail, 3.9, 3.2)],
    ["sm_voiture", "Voiture qui roule", voiture(C.corail, true)], ["sm_voiture_bleue", "Voiture bleue garée", voiture(C.bleu, false)], ["sm_camion", "Camion de livraison", camion(true)], ["sm_velo", "Vélo", velo(true)],
  ]);

  /* ── dans le supermarché jouable : le mobilier du début, rayons vides (la coque vient du générateur) ── */
  const { meubles } = ChibiCafe.atelier;
  OBJETS.amenagement_supermarche = q => {
    const m = meubles(q);
    /* la réserve, au fond à droite */
    m("sm_rack", 8.6, -9.1); m("sm_rack", 11.5, -9.1); m("sm_rack", 11.9, -5.3, -PI / 2); m("sm_carton_moyen", 10.0, -3.4, .2); m("sm_carton_aplati", 11.4, -2.9, -.1);
    /* le mur du fond : frais et surgelés ; à gauche : les étagères */
    m("sm_frigo_double", -10.9, -9.2); m("sm_frigo_double", -8.0, -9.2); m("sm_frigo_simple", -5.8, -9.2); m("sm_congelateur", -3.4, -9.0); m("sm_congelateur", -.6, -9.0); m("sm_etagere", 2.4, -9.4); m("sm_etagere", 5.1, -9.4);
    for (const z of [-5.4, -2.6, .2]) m("sm_etagere", -12.5, z, PI / 2);
    /* quatre rayons doubles, des allées larges */
    for (let i = 0; i < 4; i++) m("sm_etagere_double", -8.3 + i * 4, -3.6, PI / 2);
    m("sm_etal_fruits", 11.4, 1.2, -PI / 2);
    m("sm_caisse_vide", -7.4, 4.6); m("sm_caisse_vide", -1.4, 4.6); m("sm_bureau_gerant", 11.3, 6.6, -PI / 2);
    m("sm_chariot", -11.4, 7.4, .2); m("sm_chariot", -11.4, 8.7, .1); m("sm_panneau_promo", 7.2, 7.4, -.3);
  };

  /* ═══════════ les lieux ═══════════ */
  const a = (q, x, z, nom, ry = 0, y = 0) => q.a(x, y, z, () => q.partie(nom, () => OBJETS[nom](q)), { ry });
  const coque = (q, x0, x1, z0, z1, { sol = true } = {}) => {
    if (sol) for (let x = x0; x < x1 - .01; x += 1) for (let z = z0; z < z1 - .01; z += 1) q.bloc(x + .5, -.08, z + .5, .985, .08, .985, (Math.round(x + z) & 1) ? "#F4EDE2" : "#E4DCD4", 0);
    const l = x1 - x0, p = z1 - z0;
    q.bloc((x0 + x1) / 2, 0, z0 - .15, l + .3, 4.4, .3, "#F2E8DC", .012); q.bloc(x0 - .15, 0, (z0 + z1) / 2, .3, 4.4, p, "#F2E8DC", .012);
    q.bloc((x0 + x1) / 2, 3.5, z0 + .008, l, .3, .012, VERT, 0); q.bloc(x0 + .008, 3.5, (z0 + z1) / 2, .012, .3, p, VERT, 0); plinthe(q, l, z0 + .02, (x0 + x1) / 2); q.bloc(x0 + .02, 0, (z0 + z1) / 2, .07, .22, p, VERTF, .015);
  };
  const boutiqueDepart = q => {
    coque(q, -6, 6, -4, 4);
    a(q, -3.6, -3.7, "sm_etagere"); a(q, -1.0, -3.7, "sm_rayon_epicerie"); a(q, 1.6, -3.7, "sm_etagere"); a(q, -5.7, -.4, "sm_rayon_petit_dej", PI / 2);
    a(q, 2.6, 1.7, "sm_caisse"); a(q, 4.9, -2.9, "sm_bureau_gerant", -.5);
    for (const [x, z, id] of [[-2.4, 1.4, "farine"], [-1.4, 2.1, "cereales"], [-2.5, 2.6, "pates"]]) q.a(x, 0, z, () => carton(q, TAILLES.moyen, { id }), { ry: x * .2 });
    a(q, -.3, 1.7, "sm_ouvert_cereales", -.3); a(q, -5.3, 3.3, "sm_panier", .4);
  };
  const supermarcheAgrandi = q => {
    coque(q, -10, 10, -7, 7);
    ["sm_frigo_frais", "sm_frigo_boissons", "sm_frigo_boissons"].forEach((n, i) => a(q, -7.8 + i * 2.9, -6.5, n)); a(q, 1.5, -6.5, "sm_frigo_viande"); a(q, 4.4, -6.4, "sm_congelateur_plein"); a(q, 7.4, -6.4, "sm_congelateur_plein");
    a(q, -9.6, -3.2, "sm_rayon_hygiene", PI / 2); a(q, -9.6, -.5, "sm_rayon_entretien", PI / 2); a(q, -9.6, 2.2, "sm_rayon_boissons", PI / 2);
    for (const [x, n] of [[-6, "sm_gondole_pleine"], [-2.4, "sm_rayon_petit_dej"], [1.2, "sm_rayon_epicerie"]]) { a(q, x, -2.4, n, PI / 2); a(q, x, .6, n, PI / 2); }
    a(q, 5.8, -1.4, "sm_etal_fruits", -PI / 2); a(q, -5.6, 4.4, "sm_caisse"); a(q, -.8, 4.4, "sm_caisse_vide"); a(q, 3.6, 4.6, "sm_caisse_auto"); a(q, 8.4, 4.4, "sm_panneau_promo", -.4); a(q, 8.3, 2.6, "sm_chariot", -.9); a(q, 8.5, 1.4, "sm_chariot", -1.0);
  };
  const reserve = q => {
    for (let x = -5; x < 5; x += 2) for (let z = -4; z < 4; z += 2) q.bloc(x + 1, -.08, z + 1, 1.98, .08, 1.98, ((x + z) / 2 & 1) ? "#C4BAB8" : "#BCB2B2", 0);
    for (const x of [-3, 1]) q.a(x, 0, -4.15, () => murIndus(q)); q.bloc(3.9, 0, -4.15, 1.8, 5, .3, "#C4B9B8", .012); q.a(-5.15, 0, -2, () => murIndus(q), { ry: PI / 2 }); q.a(-5.15, 0, 2, () => porteLivraison(q, false), { ry: PI / 2 });
    a(q, -3.2, -3.4, "sm_rack_plein"); a(q, .2, -3.4, "sm_rack_plein"); a(q, 3.4, -3.4, "sm_rack"); a(q, .2, -.6, "sm_rack_plein"); a(q, 4.4, .6, "sm_porte_reserve", -PI / 2);
    a(q, -3.4, 1.8, "sm_pile_cartons", .5); a(q, 1.9, 2.6, "sm_carton_aplati", .3); a(q, 3.3, 2.0, "sm_carton_moyen_ouvert", -.4);
  };
  const dehors = q => {
    for (let x = -12; x < 12; x += 4) { q.a(x + 2, 0, 2.2, () => trottoir(q)); q.a(x + 2, 0, 6.2, () => route(q, x === 4)); }
    a(q, 0, 0, "sm_facade"); a(q, -8.4, -.6, "sm_immeuble_rose"); a(q, 8.6, -.6, "sm_immeuble_bleu");
    a(q, -6.4, 3.2, "sm_lampadaire"); a(q, 6.4, 3.2, "sm_lampadaire"); a(q, -10.4, 2.4, "sm_arbre"); a(q, 10.6, 2.6, "sm_arbre_rose"); a(q, -3.6, 2.6, "sm_banc"); a(q, 5.0, 1.0, "sm_benne_fermee", -.2);
    for (const x of [-1.8, 1.8]) a(q, x, 3.7, "sm_borne"); a(q, 2.9, 1.3, "sm_pile_cartons", -.3); a(q, -6.0, 5.4, "sm_camion"); a(q, 8.4, 7.0, "sm_voiture_bleue", PI);
  };
  cat("lieux", "Lieux", [["sm_lieu_depart", "La petite boutique du début", boutiqueDepart], ["sm_lieu_supermarche", "Le grand supermarché", supermarcheAgrandi], ["sm_lieu_reserve", "La réserve", reserve], ["sm_lieu_rue", "La rue devant le magasin", dehors]]);
})();
