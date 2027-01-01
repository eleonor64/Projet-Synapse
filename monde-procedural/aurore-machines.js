/* ════ -aurore- : distributeurs et machines ════
   Des silhouettes arrondies, des couleurs claires, de gros produits lisibles et une enseigne en volume qui dit ce qu'on vend. */
(() => {
  const { TAU, pick, rng, nuance, ajoute, paves, anneau, barre, rouleau, partie, cles } = Aurore;
  const GAIS = ["#F0545C", "#38A8E0", "#48C490", "#F8B830", "#A878E0", "#F880AC"];
  const CORPS = ["#F4686C", "#4CB8E8", "#5CCCA0", "#F8C048", "#F890B8", "#B490E8"];
  const NOIR = "#3C3448", CHROME = "#E0E4F0", BLANC = "#FFF8EC";

  /* un caisson aux coins ronds, face vers +z ; rh : rayon du haut, rb : du bas */
  const galbe = (m, x, y, w, h, z0, z1, rh = .1, rb = .04) => m.dans({ x, y }, q => {
    const P = [], arc = (cx, cy, r, a0) => { for (let i = 0; i <= 4; i++) { const a = a0 + i / 4 * Math.PI / 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    arc(w / 2 - rb, rb, rb, -Math.PI / 2); arc(w / 2 - rh, h - rh, rh, 0); arc(-w / 2 + rh, h - rh, rh, Math.PI / 2); arc(-w / 2 + rb, rb, rb, Math.PI);
    q.plaque(P, z0, z1);
  });
  const ampoules = (m, pts) => pts.forEach(([x, y, z], i) => m.peint(i % 2 ? "#FFF4A8" : "#FFFFFF", "lueur").boule(x, y, z, .022, .022, .018, 6));
  const etoile = (m, x, y, z, R, c, mat = "lueur") => m.dans({ x, y, z }, q => {
    const P = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i / 10 * TAU, k = i % 2 ? R * .46 : R; return [Math.cos(a) * k, Math.sin(a) * k]; });
    q.peint(c, mat);
    for (let i = 0; i < 10; i++) { const a = P[i], b = P[(i + 1) % 10]; q.tri([0, 0, .06], [...a, 0], [...b, 0]).tri([0, 0, -.06], [...b, 0], [...a, 0]); }
  });
  const canette = (m, x, y, z, c, s = 1) => m.dans({ x, y, z, s }, q => {
    q.peint(c, "uni").tour([[.045, 0], [.056, .012], [.056, .125], [.045, .14]], 10);
    q.peint(CHROME, "metal").tour([[.045, .14], [.035, .15], [0, .15]], 10);
    q.peint(BLANC, "uni").tour([[.0575, .05], [.0575, .09]], 10, { ferme: 0 });
  });
  const piece_monnaie = (m, x, y, z) => rouleau(m.peint("#F8D050", "metal"), x, y, z, .035, .012, "z", 10);

  function distributeur_boissons(m, seed) {
    const r = DS.hasard(seed), c = pick(r, CORPS);
    paves(m, 1.15, .95);
    m.peint(NOIR, "uni"); [-1, 1].forEach(s => m.boite(s * .36, 0, 0, .14, .08, .5));
    m.peint(c, "uni"); galbe(m, 0, .07, .96, 1.5, -.28, .26, .17, .05);
    m.peint(nuance(c, .8), "uni"); galbe(m, 0, .11, .88, 1.42, .26, .275, .14, .04);
    /* la vitrine : trois rangs de grosses canettes sur fond lumineux */
    m.peint(CHROME, "metal"); galbe(m, -.09, .6, .66, .84, .27, .3, .06, .03);
    m.peint("#E8FAFF", "lueur"); galbe(m, -.09, .63, .6, .78, .3, .306, .04, .02);
    for (let j = 0; j < 3; j++) {
      const y = .67 + j * .25, k = GAIS[(j * 2 + seed) % GAIS.length];
      m.peint(CHROME, "metal").boite(-.09, y - .035, .34, .6, .03, .09);
      for (let i = 0; i < 4; i++) {
        canette(m, -.31 + i * .147, y, .36, i % 3 === 2 ? pick(r, GAIS) : k);
        m.peint(NOIR, "uni").boite(-.31 + i * .147, y - .036, .39, .08, .03, .006); m.peint("#8CFFB8", "lueur").boite(-.31 + i * .147, y - .03, .394, .045, .016, .004);
      }
    }
    /* monnayeur */
    m.peint(CHROME, "metal"); galbe(m, .34, .66, .14, .68, .27, .3, .05, .03);
    m.peint("#8CFFB8", "lueur").boite(.34, 1.2, .305, .09, .06, .006);
    m.peint(NOIR, "uni"); for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) m.boite(.315 + i * .05, .98 + j * .055, .303, .032, .032, .01);
    piece_monnaie(m, .34, .9, .31); m.peint(NOIR, "uni").boite(.34, .86, .302, .012, .08, .008).boite(.34, .72, .303, .08, .06, .008);
    /* la trappe et la canette qui vient de tomber */
    m.peint(CHROME, "metal"); galbe(m, -.09, .2, .66, .28, .27, .3, .06, .06);
    m.peint(NOIR, "uni"); galbe(m, -.09, .24, .58, .2, .3, .306, .04, .04);
    const tombe = pick(r, GAIS), bas = { x: .02, y: .3, z: .33, rz: Math.PI / 2, s: 1 };
    partie(m, "canette", q => canette(q, 0, -.07, 0, tombe), { duree: 4, place: cles([[0, bas], [1.4, bas], [1.8, { ...bas, s: .001 }], [1.81, { x: -.163, y: .99, z: .36, rz: 0, s: .001 }], [2.1, { x: -.163, y: .99, z: .36, rz: 0, s: 1 }], [2.8, { x: -.163, y: .99, z: .42, rz: 0, s: 1 }], [3.25, { x: .02, y: .28, z: .37, rz: 2.2, s: 1 }], [3.45, { ...bas, y: .36 }], [3.65, bas], [4, bas]]) });
    /* flancs : de grosses bulles */
    m.peint(BLANC, "uni"); [[.35, .11], [.62, .06], [.86, .09], [1.16, .05], [1.3, .08]].forEach(([y, k], i) => m.boule(.482, y, -.08 + (i % 2) * .16, .008, k, k, 12));
    /* l'enseigne : une canette géante penchée */
    m.peint(NOIR, "uni").tour([[.16, 1.56], [.14, 1.6]], 14);
    m.dans({ x: .02, y: 1.58, rz: -.22 }, q => canette(q, 0, 0, 0, nuance(c, .9), 3.1));
    barre(m.peint("#F4F0F8", "uni"), [.1, 2.02, .02], [.24, 2.22, .04], .018);
    ampoules(m, Array.from({ length: 9 }, (_, i) => [-.36 + i * .09, 1.485, .29]));
    /* la corbeille de tri */
    m.peint("#5CCCA0", "uni").dans({ x: .78, z: .12 }, q => q.tour([[.12, 0], [.14, .36]], 12).tour([[.15, .36], [.15, .4], [.06, .43]], 12));
    m.peint(NOIR, "uni").dans({ x: .78, z: .12 }, q => q.tour([[.06, .431], [0, .432]], 10));
    canette(m, .68, 0, .42, pick(r, GAIS), .9);
    m.emprise = [1.6, 1.2];
  }
  function distributeur_friandises(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#F890B8", "#B490E8", "#F8C048", "#5CCCA0"]);
    paves(m, 1.15, .95);
    m.peint(NOIR, "uni"); [-1, 1].forEach(s => m.boite(s * .36, 0, 0, .14, .08, .5));
    m.peint(c, "uni"); galbe(m, 0, .07, .98, 1.48, -.28, .26, .24, .05);
    m.peint(CHROME, "metal"); galbe(m, -.1, .46, .68, .94, .26, .285, .1, .04);
    m.peint("#5C4878", "uni"); galbe(m, -.1, .5, .62, .86, .285, .29, .07, .02);
    for (let j = 0; j < 4; j++) {
      const y = .54 + j * .205;
      m.peint(CHROME, "metal").boite(-.1, y - .02, .33, .62, .022, .09);
      for (let i = 0; i < 3; i++) {
        const x = -.3 + i * .2, k = pick(r, GAIS), genre = (j + i + seed) % 3;
        if (genre === 0) { m.peint(k, "uni").dans({ x, y, z: .35 }, q => q.plaque([[-.065, 0], [.065, 0], [.055, .14], [-.055, .14]], -.025, .025)); m.peint(BLANC, "uni").boule(x, y + .07, .377, .03, .035, .006, 10); }
        else if (genre === 1) { m.peint(k, "uni"); galbe(m, x, y + .01, .12, .11, .32, .37, .03, .03); m.peint("#FFF0A0", "uni").boite(x, y + .045, .372, .12, .04, .006); }
        else { m.peint(k, "uni").boule(x, y + .065, .35, .062, .062, .04, 10); m.peint(BLANC, "uni"); anneau(m, x, y + .065, .392, .032, .008, 10, 4); }
        anneau(m.peint("#F4F0F8", "uni"), x, y + .05, .405, .07, .005, 12, 3);
      }
    }
    m.peint(BLANC, "uni"); galbe(m, .35, .58, .15, .7, .26, .29, .06, .04);
    m.peint("#8CFFB8", "lueur").boite(.35, 1.14, .295, .1, .07, .006);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) m.peint(GAIS[(i + j) % 6], "uni").boite(.31 + i * .04, .82 + j * .055, .292, .028, .032, .012);
    piece_monnaie(m, .35, .72, .3);
    m.peint(CHROME, "metal"); galbe(m, -.1, .15, .68, .24, .26, .29, .06, .06);
    m.peint(NOIR, "uni"); galbe(m, -.1, .19, .6, .16, .29, .296, .04, .04);
    const sachet = pick(r, GAIS), fin = { x: -.06, y: .2, z: .33, rz: 1.35, s: 1 }, haut = { x: -.1, y: .95, z: .37, rz: 0 };
    partie(m, "sachet", q => { q.peint(sachet, "uni").plaque([[-.065, -.07], [.065, -.07], [.055, .07], [-.055, .07]], -.025, .025); q.peint(BLANC, "uni").boule(0, 0, .027, .03, .035, .006, 10); },
      { duree: 4, place: cles([[0, fin], [1.4, fin], [1.8, { ...fin, s: .001 }], [1.81, { ...haut, s: .001 }], [2.1, { ...haut, s: 1 }], [2.8, { ...haut, z: .44, s: 1 }], [3.3, { x: -.07, y: .17, z: .4, rz: 2.4, s: 1 }], [3.55, { ...fin, y: .25 }], [3.75, fin], [4, fin]]) });
    /* l'enseigne : une sucette géante et deux bonbons */
    barre(m.peint(BLANC, "uni"), [0, 1.5, 0], [0, 1.88, 0], .035, 7);
    m.dans({ y: 2.1 }, q => { q.peint(BLANC, "uni"); rouleau(q, 0, 0, 0, .27, .1, "z", 20); q.peint("#F0545C", "uni"); [.24, .16, .08].forEach((R, i) => { anneau(q, 0, 0, .055, R, .028, 20, 5); anneau(q, 0, 0, -.055, R, .028, 20, 5); }); });
    [-1, 1].forEach(s => m.dans({ x: s * .32, y: 1.6, rz: -s * .35 }, q => { const k = s > 0 ? "#38A8E0" : "#F8B830"; q.peint(k, "uni").boule(0, 0, 0, .11, .085, .085, 10); [-1, 1].forEach(t => q.peint(nuance(k, 1.2), "uni").plaque(t > 0 ? [[.09, 0], [.19, -.07], [.19, .07]] : [[-.19, -.07], [-.09, 0], [-.19, .07]], -.02, .02)); }));
    m.emprise = [1.4, 1.2];
  }
  function capsules(m, seed) {
    const r = DS.hasard(seed);
    paves(m, 1.25, .95);
    [[0, 0, 1.12], [-.68, .14, .82], [.66, .18, .9]].forEach(([x, z, s], n) => m.dans({ x, z, s, ry: -x * .3 }, q => {
      const c = CORPS[(seed + n * 2) % CORPS.length];
      q.peint(nuance(c, .75), "uni").tour([[.27, 0], [.28, .04], [.22, .09]], 16);
      q.peint(c, "uni").tour([[.15, .09], [.12, .3], [.14, .44]], 16);
      q.tour([[.26, .44], [.28, .5], [.28, .68], [.22, .74]], 16);
      /* la façade : la molette, la fente, le bec */
      q.peint(BLANC, "uni"); galbe(q, 0, .48, .24, .22, .26, .292, .05, .05);
      const t0 = n * .7, tour = cles([[0, { rz: 0 }], [t0 + .2, { rz: 0 }], [t0 + 1.1, { rz: -TAU }], [4, { rz: -TAU }]]);
      partie(q, "molette", p => { p.peint(CHROME, "metal"); rouleau(p, 0, 0, 0, .05, .03, "z", 12); p.boite(0, -.015, .02, .11, .03, .02); }, { duree: 4, place: t => ({ x: 0, y: .6, z: .305, ...tour(t) }) });
      const cache = { y: .5, z: .28, s: .001, rx: 0 };
      partie(q, "capsule", p => { p.peint(GAIS[(n * 2 + 1) % 6], "uni").boule(0, 0, 0, .05, .048, .05, 10); p.peint(BLANC, "uni").boule(0, .02, 0, .047, .03, .047, 10); },
        { duree: 4, place: cles([[0, cache], [t0 + 1.1, cache], [t0 + 1.25, { y: .5, z: .32, s: 1, rx: 0 }], [t0 + 1.6, { y: .055, z: .42, s: 1, rx: 3 }], [t0 + 1.9, { y: .055, z: .52, s: 1, rx: 6.28 }], [3.8, { y: .055, z: .52, s: 1, rx: 6.28 }], [3.99, { y: .055, z: .52, s: .001, rx: 6.28 }], [4, cache]]) });
      q.peint(NOIR, "uni"); galbe(q, 0, .49, .11, .06, .292, .3, .02, .01);
      /* le globe : des capsules serrées tout autour d'un coeur clair */
      q.peint("#E4F8FF", "uni").boule(0, 1.06, 0, .27, .28, .27, 16);
      const N = 52;
      for (let i = 0; i < N; i++) {
        const v = 1 - 2 * (i + .5) / N, w = Math.sqrt(1 - v * v), a = i * 2.39996, k = GAIS[(i * 5 + n) % GAIS.length];
        if (v > .82 || v < -.86) continue;
        q.peint(v > .25 && i % 3 === 0 ? "#E4F8FF" : k, "uni").boule(Math.sin(a) * w * .27, 1.06 + v * .27, Math.cos(a) * w * .27, .078, .078, .078, 8);
      }
      q.peint(c, "uni").tour([[.16, 1.3], [.18, 1.35], [.1, 1.42]], 16).boule(0, 1.45, 0, .055, .055, .055, 9);
      q.tour([[.2, .73], [.18, .8]], 16);
    }));
    for (let i = 0; i < 4; i++) { const x = rng(r, -.8, .8), z = rng(r, .45, .7), k = pick(r, GAIS); m.peint(k, "uni").boule(x, .07, z, .07, .065, .07, 10); m.peint(BLANC, "uni").boule(x, .1, z, .065, .036, .065, 10); }
    m.emprise = [2.2, 1.4];
  }
  function machine_pince(m, seed) {
    const r = DS.hasard(seed), c = pick(r, CORPS);
    paves(m, 1.25, 1.1);
    m.peint(c, "uni"); galbe(m, 0, 0, 1.08, .68, -.4, .4, .06, .08);
    m.peint(BLANC, "uni"); galbe(m, 0, .06, .96, .5, .4, .412, .08, .08);
    for (let i = -2; i <= 2; i++) etoile(m, i * .17, .16 + Math.abs(i % 2) * .05, .425, .05, GAIS[(i + 7) % 6], "uni");
    m.peint(c, "uni"); [-1, 1].forEach(a => [-1, 1].forEach(b => m.boite(a * .5, .68, b * .36, .09, .96, .09)));
    m.peint("#BCE8FF", "uni"); galbe(m, 0, .68, .92, .96, -.38, -.36, .02, .02);
    m.peint("#D8F4FF", "uni").boite(0, .67, 0, .92, .025, .68);
    /* de vraies peluches, grosses, avec leurs yeux */
    const POILS = ["#D89C68", "#FFF4EC", "#F8B0C4", "#9CD870", "#A0C0F0", "#F8BC68"];
    const peluche = (x, y, z, k, s, ry) => m.dans({ x, y, z, s, ry }, q => {
      q.peint(k, "uni").boule(0, .09, 0, .1, .1, .09, 10).boule(0, .25, 0, .12, .11, .1, 12);
      [-1, 1].forEach(a => q.boule(a * .085, .35, 0, .045, .052, .03, 8).boule(a * .09, .04, .06, .045, .04, .055, 8));
      q.peint(NOIR, "uni"); [-1, 1].forEach(a => q.boule(a * .045, .27, .095, .018, .022, .012, 7));
      q.peint("#F87890", "uni"); [-1, 1].forEach(a => q.boule(a * .08, .235, .077, .022, .014, .01, 6)); q.boule(0, .235, .1, .018, .012, .012, 6);
    });
    [[-.28, -.18, 1], [.04, -.22, 1.15], [.3, -.14, 1], [-.32, .12, .9], [-.08, .08, 1.05], [.24, .14, .95]].forEach(([x, z, s], i) => peluche(x, .69, z, POILS[(i + seed) % 6], s, rng(r, -.4, .4)));
    const px = rng(r, -.18, .18);
    m.peint(CHROME, "metal"); barre(m, [-.46, 1.6, 0], [.46, 1.6, 0], .025);
    /* [instant, x, hauteur de la pince] : descendre, saisir, remonter, porter à gauche, lâcher, revenir */
    const P = [[0, px, 1.31], [.6, px, 1.31], [1.5, px, 1.02], [2, px, 1.02], [2.9, px, 1.31], [4, -.34, 1.31], [4.6, -.34, 1.31], [5.6, px, 1.31], [6, px, 1.31]];
    const X = cles(P.map(([t, x]) => [t, { x }])), Y = cles(P.map(([t, , y]) => [t, { y }]));
    partie(m, "chariot", q => q.peint(CHROME, "metal").boite(0, 0, 0, .14, .07, .14), { duree: 6, place: t => ({ x: X(t).x, y: 1.55 }) });
    partie(m, "cable", q => barre(q.peint(CHROME, "metal"), [0, 0, 0], [0, -1, 0], .012), { duree: 6, place: t => ({ x: X(t).x, y: 1.55, sy: 1.55 - Y(t).y - .02 }) });
    const serre = cles([[0, { s: 1 }], [1.5, { s: 1.15 }], [2, { s: .8 }], [4, { s: .8 }], [4.3, { s: 1.15 }], [6, { s: 1 }]]);
    partie(m, "pince", q => { q.peint(CHROME, "metal").boule(0, 0, 0, .07, .05, .07, 10); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5, s = Math.sin(a), k = Math.cos(a); q.membre([[s * .04, -.02, k * .04, .018], [s * .14, -.11, k * .14, .018], [s * .08, -.21, k * .08, .008]], 5); } }, { duree: 6, place: t => ({ x: X(t).x, y: Y(t).y, sx: serre(t).s, sz: serre(t).s }) });
    const pris = POILS[(seed + 2) % 6];
    const lache = cles([[0, { x: px, y: .72 }], [2, { x: px, y: .72 }], [2.9, { x: px, y: 1.01 }], [4, { x: -.34, y: 1.01 }], [4.25, { x: -.34, y: 1.01 }], [4.7, { x: -.34, y: .74 }], [5.2, { x: -.34, y: .74, s: .001 }], [5.21, { x: px, y: .72, s: .001 }], [5.8, { x: px, y: .72 }], [6, { x: px, y: .72 }]]);
    partie(m, "peluche_prise", q => { q.peint(pris, "uni").boule(0, .09, 0, .1, .1, .09, 10).boule(0, .25, 0, .12, .11, .1, 12); [-1, 1].forEach(a => q.boule(a * .085, .35, 0, .045, .052, .03, 8).boule(a * .09, .04, .06, .045, .04, .055, 8)); q.peint(NOIR, "uni"); [-1, 1].forEach(a => q.boule(a * .045, .27, .095, .018, .022, .012, 7)); }, { duree: 6, place: t => { const p = lache(t); return { ...p, s: .8 * (p.s === undefined ? 1 : p.s) }; } });
    /* commandes */
    m.peint(nuance(c, 1.15), "uni").dans({ y: .6, z: .45, rx: .3 }, q => q.boite(0, 0, 0, .68, .07, .22));
    barre(m.peint(NOIR, "uni"), [-.17, .66, .47], [-.15, .8, .48], .018); m.peint("#F0545C", "uni").boule(-.15, .82, .48, .055, .055, .055, 10);
    m.peint("#48C490", "uni").boule(.08, .68, .48, .055, .03, .055, 10); m.peint("#F8B830", "uni").boule(.22, .68, .48, .055, .03, .055, 10);
    m.peint(NOIR, "uni"); galbe(m, .32, .08, .24, .22, .412, .42, .05, .03);
    /* le fronton */
    m.peint(c, "uni"); galbe(m, 0, 1.63, 1.14, .34, -.42, .42, .15, .03);
    m.peint("#FFF6C8", "lueur"); galbe(m, 0, 1.69, .86, .2, .42, .43, .08, .03);
    for (let i = -2; i <= 2; i++) m.peint(GAIS[(i + 8) % 6], "uni").boule(i * .14, 1.79, .435, .045, .045, .012, 10);
    ampoules(m, Array.from({ length: 12 }, (_, i) => [-.52 + i * .0945, 1.66, .43]));
    etoile(m, 0, 2.18, 0, .24, "#FFE060");
    m.emprise = [1.5, 1.4];
  }
  function borne_arcade(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#6C54C8", "#E8546C", "#2CA4B4", "#F89C38"]), k = pick(r, ["#FFE060", "#6CF0D8", "#FF90C0"]);
    paves(m, 1.05, 1.05);
    /* les deux joues découpées */
    const J = [[[-.34, 0], [.3, 0], [.3, .66], [-.34, .66]], [[-.34, .66], [.42, .66], [.42, .82], [-.34, .82]], [[-.34, .82], [.12, .82], [.06, 1.36], [-.34, 1.36]], [[-.34, 1.36], [.28, 1.36], [.26, 1.66], [-.34, 1.66]], [[-.34, 1.66], [.26, 1.66], [.1, 1.76], [-.28, 1.76]]];
    [-1, 1].forEach(s => m.dans({ x: s * .38, ry: -Math.PI / 2 }, q => { q.peint(c, "uni"); J.forEach(P => q.plaque(P, -.035, .035)); }));
    [-1, 1].forEach(s => { m.peint(k, "uni"); barre(m, [s * .415, .08, .26], [s * .415, .5, -.18], .035, 6); barre(m, [s * .415, .08, .1], [s * .415, .38, -.22], .022, 6); m.dans({ x: s * .42, y: 1.16, z: -.14, ry: Math.PI / 2 }, q => etoile(q, 0, 0, 0, .13, k, "uni")); });
    m.peint(nuance(c, .7), "uni").boite(0, 0, -.06, .7, .66, .5).boite(0, .66, -.26, .7, 1.0, .12);
    /* le pupitre */
    m.peint(BLANC, "uni").dans({ y: .74, z: .26, rx: .16 }, q => q.boite(0, -.04, 0, .72, .08, .32));
    barre(m.peint(NOIR, "uni"), [-.18, .79, .28], [-.16, .93, .28], .018); m.peint("#F0545C", "uni").boule(-.16, .95, .28, .05, .05, .05, 10);
    [0, 1, 2].forEach(i => m.peint(GAIS[(i * 2) % 6], "uni").boule(.03 + i * .11, .8 - (i === 1 ? .01 : 0), .28 + (i % 2) * .05, .042, .025, .042, 10));
    /* l'écran : un envahisseur en gros pixels, son canon et son tir */
    m.dans({ y: 1.12, z: -.08, rx: -.14 }, q => {
      q.peint(NOIR, "uni"); galbe(q, 0, -.28, .68, .56, -.02, .02, .05, .05);
      q.peint("#241C4C", "lueur").boite(0, -.23, .022, .6, .46, .006);
      const S = ["..x.....x..", "...x...x...", "..xxxxxxx..", ".xx.xxx.xx.", "xxxxxxxxxxx", "x.xxxxxxx.x", "x.x.....x.x", "...xx.xx..."], p = .032;
      partie(q, "envahisseur", e => S.forEach((l, j) => [...l].forEach((v, i) => { if (v === "x") e.peint("#6CF09C", "lueur").boite((i - 5) * p, .14 - j * p, 0, p, p, .004); })), { duree: 3, place: t => ({ x: .08 * Math.round(Math.sin(t / 3 * TAU) * 4) / 4, y: Math.floor(t * 4) % 2 * .008, z: .03, s: .92 }) });
      partie(q, "tir", e => e.peint("#FFE060", "lueur").boite(0, 0, 0, .016, .06, .004), { duree: 1, place: t => ({ x: .02, y: -.15 + t * .2, z: .032, s: t > .9 ? .001 : 1 }) });
      q.peint("#FF90C0", "lueur").boite(.02, -.2, .03, .1, .028, .004).boite(.02, -.175, .03, .03, .028, .004);
      for (let i = 0; i < 14; i++) q.peint("#FFFFFF", "lueur").boite(rng(r, -.28, .28), rng(r, -.18, .18), .028, .01, .01, .003);
    });
    /* fronton lumineux et monnayeur */
    m.peint(NOIR, "uni").boite(0, 1.42, -.06, .7, .3, .46);
    m.peint(k, "lueur"); galbe(m, 0, 1.45, .64, .22, .17, .19, .05, .03);
    for (let i = -1; i <= 1; i++) etoile(m, i * .18, 1.56, .2, .06, c, "uni");
    m.peint(NOIR, "uni"); galbe(m, 0, .18, .26, .3, .19, .205, .04, .04);
    m.peint("#FF6060", "lueur").boite(-.05, .34, .208, .025, .06, .004).boite(.05, .34, .208, .025, .06, .004);
    piece_monnaie(m, .02, .03, .48); piece_monnaie(m, .16, .03, .42);
    m.emprise = [1.2, 1.2];
  }
  function photomaton(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#5CCCA0", "#F890B8", "#4CB8E8", "#F8C048"]), rideau = pick(r, ["#D8484C", "#5C4C9C", "#2C7C8C"]);
    paves(m, 1.3, 1.05);
    m.peint(c, "uni"); galbe(m, -.42, 0, .42, 1.72, -.4, .4, .14, .03);
    m.peint(nuance(c, .85), "uni").boite(.22, 0, -.34, .86, 1.6, .1).boite(.63, 0, 0, .06, 1.6, .78);
    m.peint(c, "uni"); galbe(m, .22, 1.46, .92, .28, -.4, .4, .12, .02);
    m.peint("#D8D0E0", "uni").boite(.22, 0, 0, .86, .04, .76);
    for (let i = 0; i < 9; i++) partie(m, "rideau", q => q.peint(nuance(rideau, i % 2 ? 1.16 : .92), "uni").tour([[.045, -1.13 + (i > 5 ? -(i - 5) * .02 : 0)], [.04, 0]], 8), { duree: 5, place: t => ({ x: .02 + i * .07, y: 1.47, z: .34 + (i % 2) * .03, rx: .035 * Math.sin(t / 5 * TAU * 3 + i * .8) }) });
    const eclair = cles([[0, { s: .001 }], [2, { s: .001 }], [2.1, { s: 1 }], [2.3, { s: .001 }], [2.7, { s: .001 }], [2.8, { s: 1 }], [3, { s: .001 }], [5, { s: .001 }]]);
    partie(m, "flash", q => q.peint("#FFFFFF", "lueur").boule(0, 0, 0, .14, .14, .05, 12), { duree: 5, place: t => ({ x: .22, y: 1.6, z: .43, s: eclair(t).s }) });
    m.peint(CHROME, "metal"); barre(m, [-.2, 1.47, .36], [.64, 1.47, .36], .016);
    m.peint(NOIR, "uni").tour([[.04, 0], [.03, .34]], 8); m.peint("#F0545C", "uni").dans({ x: .42, z: -.05 }, q => q.tour([[.14, .34], [.14, .42]], 14)); m.peint(CHROME, "metal").dans({ x: .42, z: -.05 }, q => q.tour([[.12, 0], [.03, .04], [.03, .34]], 10));
    /* la bande de photos et l'enseigne en appareil */
    m.peint(BLANC, "uni"); galbe(m, -.42, .52, .24, .74, .4, .415, .03, .03);
    for (let i = 0; i < 4; i++) { const y = .56 + i * .17; m.peint(GAIS[(i + seed) % 6], "uni").boite(-.42, y, .417, .19, .14, .006); m.peint("#FFE4CC", "uni").boule(-.42, y + .06, .424, .038, .042, .008, 10); m.peint(NOIR, "uni"); [-1, 1].forEach(s => m.boule(-.42 + s * .013, y + .065, .433, .005, .007, .003, 5)); }
    m.peint(NOIR, "uni"); galbe(m, -.42, .22, .2, .16, .4, .412, .03, .03);
    m.peint("#FFF6C8", "lueur"); galbe(m, .22, 1.52, .66, .16, .4, .41, .05, .03);
    m.dans({ x: .18, y: 1.74 }, q => { q.peint(NOIR, "uni"); galbe(q, 0, 0, .44, .26, -.1, .1, .06, .04); q.boite(-.11, .24, 0, .14, .07, .14); q.peint(CHROME, "metal"); rouleau(q, .02, .13, .11, .1, .05, "z", 16); q.peint("#38A8E0", "uni").boule(.02, .13, .14, .065, .065, .025, 12); q.peint("#FFFFFF", "lueur").boule(-.005, .155, .165, .018, .018, .008, 6); q.boite(.15, .18, .104, .07, .045, .006); });
    m.emprise = [1.7, 1.2];
  }
  function glaces(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#FFB4C8", "#A8E4D0", "#BCD4F8"]);
    paves(m, 1.15, .95);
    m.peint(c, "uni"); galbe(m, 0, .06, 1.0, .86, -.3, .3, .1, .08);
    m.peint(BLANC, "uni"); galbe(m, 0, .9, 1.06, .09, -.34, .34, .04, .02);
    for (let i = 0; i < 6; i++) m.peint(i % 2 ? BLANC : nuance(c, .82), "uni").boite(-.4 + i * .16, .18, .303, .13, .5, .012);
    const PARFUMS = ["#F890B0", "#FFF0C0", "#8C5C44", "#A8E4A0", "#F8B060", "#B8A0E8"];
    for (let i = 0; i < 6; i++) { const x = -.33 + (i % 3) * .33, z = i < 3 ? -.13 : .12, k = PARFUMS[(i + seed) % 6]; m.peint(CHROME, "metal").dans({ x, y: .96, z }, q => q.tour([[.12, 0], [.13, .06]], 12)); m.peint(k, "uni").boule(x, 1.03, z, .11, .075, .11, 12); m.peint(nuance(k, 1.18), "uni").boule(x + .02, 1.07, z, .055, .04, .055, 8); }
    m.peint(CHROME, "metal"); [-1, 1].forEach(s => barre(m, [s * .5, .95, -.26], [s * .5, 1.66, -.26], .025));
    m.peint("#F0545C", "uni"); for (let i = 0; i < 8; i++) m.peint(i % 2 ? BLANC : "#F0545C", "uni").dans({ x: -.49 + i * .14, y: 1.68, z: -.05, rx: .3 }, q => { q.boite(0, 0, 0, .14, .035, .62); q.boite(0, -.07, .3, .13, .08, .025); });
    /* un cornet géant qui coiffe le tout */
    partie(m, "cornet", q => {
      q.peint("#E4A858", "toile", { e: 4 }).tour([[.02, 0], [.2, .44]], 14);
      q.peint(PARFUMS[seed % 6], "uni").boule(0, .52, 0, .23, .17, .23, 14); for (let i = 0; i < 7; i++) q.boule(Math.sin(i * .9) * .19, .45, Math.cos(i * .9) * .19, .06, .07, .06, 7);
      q.peint(PARFUMS[(seed + 3) % 6], "uni").boule(.02, .73, 0, .17, .15, .17, 12);
      q.peint("#F0444C", "uni").boule(.03, .9, 0, .055, .055, .055, 9);
    }, { duree: 4, place: t => ({ y: 1.78 + .03 * Math.abs(Math.sin(t / 4 * TAU * 2)), z: -.12, rz: -.14, ry: t / 4 * TAU }) });
    m.emprise = [1.5, 1.3];
  }

  ajoute("machines", "Machines -aurore-", [["boissons", "Distributeur de boissons", distributeur_boissons], ["friandises", "Distributeur de friandises", distributeur_friandises], ["capsules", "Machines à capsules", capsules], ["pince", "Machine à peluches", machine_pince], ["arcade", "Borne d'arcade", borne_arcade], ["photomaton", "Cabine photo", photomaton], ["glaces", "Comptoir à glaces", glaces]]);
})();
