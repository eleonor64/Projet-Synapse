/* Synapse — atelier de peluches : des animaux assis, cousus, sur le moteur des chibis.
   ChibiPeluches.tirage(graine) tire une peluche ; figurine(cfg) se monte avec ChibiMoteur.mount(…, { fabrique }). */
window.ChibiPeluches = (() => {
  const { Sculpteur, M, nuance } = ChibiMoteur;
  const TAU = Math.PI * 2, CORPS = 0, TETE = 1, BRAS_G = 2, BRAS_D = 4, QUEUE = 6;
  const L = { o: { lisse: 1 } }, ENCRE = "#2A1C2A", BLANC = "#FFF9F0";

  /* ── les catalogues ── */
  /* [tissu, second] : le second habille le museau, les semelles et l'intérieur des oreilles */
  const ESPECES = {
    ours: { nom: "Ours", tissus: [["#C48A58", "#F4DCB4"], ["#8C5C44", "#E4C4A0"], ["#F0E4CC", "#E8B4A0"]] },
    lapin: { nom: "Lapin", tissus: [["#F4EEE6", "#F4A8B8"], ["#C8B0A0", "#F8E0D4"], ["#F4C0CC", "#FFF0EC"]] },
    chat: { nom: "Chat", tissus: [["#F4B060", "#FFF0D8"], ["#9C9CB4", "#F0ECF4"], ["#4C4458", "#E8C8D0"]] },
    chien: { nom: "Chien", tissus: [["#E4C090", "#FFF4E0"], ["#B4745C", "#F4E0C8"], ["#F0EAE0", "#C89070"]] },
    renard: { nom: "Renard", tissus: [["#E87C3C", "#FFF4E4"], ["#B8B4CC", "#FBF8FF"], ["#C85448", "#FFE8D4"]] },
    panda: { nom: "Panda", tissus: [["#F8F4EC", "#3C3444"], ["#F8ECE0", "#A85C48"], ["#F4F0F8", "#5C6CA8"]] },
    koala: { nom: "Koala", tissus: [["#A8ACBC", "#F4F0F4"], ["#B8A4A0", "#F8ECE8"], ["#A4B8CC", "#F0F8FC"]] },
    cochon: { nom: "Cochon", tissus: [["#F8B8C0", "#F08898"], ["#F4C8B0", "#E89C90"], ["#E8B4DC", "#CC84C0"]] },
    souris: { nom: "Souris", tissus: [["#BCB4C8", "#F8B4C4"], ["#E8D4B8", "#F4A8A0"], ["#F4F0EC", "#F8C0CC"]] },
    grenouille: { nom: "Grenouille", tissus: [["#94CC64", "#F8F0BC"], ["#5CBCAC", "#E4F8E4"], ["#F4C450", "#FFF4D0"]] },
    elephant: { nom: "Éléphant", tissus: [["#98B4DC", "#F4B8C8"], ["#B4ACC4", "#F0C8D0"], ["#A8D4C8", "#F8C4B4"]] },
    mouton: { nom: "Mouton", tissus: [["#FBF6EC", "#D8A890"], ["#F8D4DC", "#9C7484"], ["#5C5068", "#E4C4B4"]] },
  };
  const OPTIONS = {
    espece: ["Animal", Object.entries(ESPECES).map(([v, e]) => [v, e.nom])],
    forme: ["Silhouette", [["classique", "Classique"], ["boule", "Toute ronde"], ["doudou", "Doudou mou"]]],
    motif: ["Tissu", [["uni", "Uni"], ["raye", "Rayé"], ["patchwork", "Patchwork"], ["pois", "À pois"]]],
    yeux: ["Yeux", [["perles", "Perles"], ["boutons", "Boutons"], ["brodes", "Brodés, fermés"], ["billes", "Grandes billes"]]],
    cou: ["Au cou", [["noeud", "Gros nœud"], ["echarpe", "Écharpe"], ["collerette", "Collerette"], ["grelot", "Collier à grelot"], ["rien", "Rien"]]],
    tete: ["Sur la tête", [["rien", "Rien"], ["fleur", "Fleur"], ["fete", "Chapeau de fête"], ["couronne", "Couronne"], ["bonnet", "Bonnet"]]],
    objet: ["Dans les pattes", [["rien", "Rien"], ["coeur", "Cœur"], ["etoile", "Étoile"], ["carotte", "Carotte"], ["miel", "Pot de miel"]]],
    piece: ["Rapiéçage", [["non", "Neuve"], ["oui", "Rapiécée"]]],
  };
  const RUBANS = ["#E4546C", "#4C84C4", "#F4B83C", "#5CA878", "#9C6CC4", "#F08CA8", "#3C4C74"];

  /* une graine donne toujours la même peluche */
  function hasard(graine) {
    let a = (graine >>> 0) + 0x6D2B79F5;
    return () => { a = a + 0x6D2B79F5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function tirage(graine) {
    const r = hasard(graine), un = l => l[Math.floor(r() * l.length)], poids = (l, p) => r() < p ? l[0] : un(l.slice(1));
    const espece = un(Object.keys(ESPECES)), [tissu, second] = un(ESPECES[espece].tissus);
    const v = cle => OPTIONS[cle][1].map(([k]) => k);
    return { graine, espece, tissu, second, ruban: un(RUBANS), forme: poids(v("forme"), .5), motif: poids(v("motif"), .55), yeux: un(v("yeux")),
      cou: un(v("cou")), tete: poids(v("tete"), .45), objet: poids(v("objet"), .45), piece: poids(v("piece"), .75) };
  }

  /* ── géométrie ── */
  const rond = (q, x, y, z, a, b, p, c, n = 10) => q.boule(x, y, z, a, b, p, c, { n, m: Math.max(4, Math.round(n / 2)), o: { lisse: 1 } });
  /* un profil est une liste [y, rx, rz] de haut en bas ; devant() donne le z de sa face avant en (x, y) */
  function rayons(P, y) {
    let i = 0; while (i < P.length - 2 && y < P[i + 1][0]) i++;
    const [y0, a0, b0] = P[i], [y1, a1, b1] = P[i + 1], t = Math.max(0, Math.min(1, (y0 - y) / (y0 - y1)));
    return [a0 + (a1 - a0) * t, b0 + (b1 - b0) * t];
  }
  const devant = (P, y, x = 0) => { const [a, b] = rayons(P, y); return b * Math.sqrt(Math.max(0, 1 - (x / a) ** 2)); };
  /* le tissu : une couleur par facette selon le motif */
  function etoffe(c, motif, ruban) {
    if (motif === "raye") return (i, j) => j % 2 ? nuance(c, .86) : c;
    if (motif === "patchwork") { const t = [c, nuance(c, 1.16), nuance(c, .84), c, ruban]; return (i, j) => t[((i >> 2) * 7 + (j >> 1) * 3) % t.length]; }
    return () => c;
  }
  /* une couture : de petits points en travers d'une ligne de points [x, y, z] */
  function couture(q, pts, col, dx = .035, dy = 0) {
    for (const [x, y, z] of pts) q.tube([[x - dx, y - dy, z, .011], [x + dx, y + dy, z, .011]], 3, col, { o: { uni: 1 } });
  }

  function corps(cfg) {
    const k = cfg.forme === "boule" ? 1.16 : cfg.forme === "doudou" ? .86 : 1;
    return [[1.9, .34, .3], [1.62, .6 * k, .52 * k], [1.2, .76 * k, .66 * k], [.76, .82 * k, .72 * k], [.38, .7 * k, .62 * k], [.12, .36, .32]];
  }
  function profilTete(cfg) {
    const F = { classique: [1.08, .95, .96], boule: [1.18, 1.0, 1.02], doudou: [1.04, .92, .92] }[cfg.forme] || [1.08, .95, .96];
    const HY = cfg.forme === "doudou" ? 2.55 : 2.64;
    const P = [[1, .05], [.9, .48], [.68, .76], [.36, .94], [0, 1], [-.36, .95], [-.68, .78], [-.9, .5], [-1, .06]].map(([k, r]) => [HY + k * F[1], r * F[0], r * F[2]]);
    return { P, HY, F };
  }

  /* une oreille de tissu : deux faces bombées autour d'un axe, l'intérieur en second tissu */
  function oreille(q, s, pts, c, dedans) {
    q.tube(pts.map(([x, y, r]) => [s * x, y, -.02, r, .42]), 10, c, L);
    if (dedans) q.tube(pts.slice(0, -1).map(([x, y, r], i) => [s * x, y + (i ? 0 : .06), .02 + r * .36, r * .55, .2]), 8, dedans, L);
  }
  const OREILLES = {
    ours: (q, HY, F, c, d) => { for (const s of [-1, 1]) { rond(q, s * .82 * F[0], HY + .72 * F[1], -.04, .36, .36, .22, c, 12); rond(q, s * .82 * F[0], HY + .72 * F[1], .13, .22, .22, .09, d, 10); } },
    panda: (q, HY, F, c, d) => { for (const s of [-1, 1]) rond(q, s * .82 * F[0], HY + .74 * F[1], -.04, .36, .36, .24, d, 12); },
    souris: (q, HY, F, c, d) => { for (const s of [-1, 1]) { rond(q, s * 1.06 * F[0], HY + .78 * F[1], -.08, .62, .62, .13, c, 16); rond(q, s * 1.06 * F[0], HY + .78 * F[1], .04, .43, .43, .04, d, 14); } },
    koala: (q, HY, F, c, d) => { for (const s of [-1, 1]) { rond(q, s * 1.04 * F[0], HY + .5 * F[1], -.1, .5, .48, .2, c, 12); rond(q, s * 1.04 * F[0], HY + .5 * F[1], .07, .32, .3, .08, d, 10); for (let i = 0; i < 5; i++) { const a = .5 + i * .5; rond(q, s * (1.04 * F[0] + Math.sin(a) * .42), HY + .5 * F[1] + Math.cos(a) * .4, -.08, .14, .14, .12, d, 6); } } },
    lapin: (q, HY, F, c, d, mou) => { for (const s of [-1, 1]) oreille(q, s, mou && s > 0 ? [[.4, HY + .72, .2], [.6, HY + 1.4, .3], [1.06, HY + 1.6, .27], [1.5, HY + 1.16, .08]] : [[.38, HY + .72, .2], [.52, HY + 1.38, .31], [.64, HY + 1.98, .26], [.7, HY + 2.28, .05]], c, d); },
    chat: (q, HY, F, c, d) => { for (const s of [-1, 1]) oreille(q, s, [[.66 * F[0], HY + .6, .34], [.86 * F[0], HY + 1.02, .22], [1.0 * F[0], HY + 1.34, .015]], c, d); },
    renard: (q, HY, F, c, d) => { for (const s of [-1, 1]) { oreille(q, s, [[.66 * F[0], HY + .6, .42], [.92 * F[0], HY + 1.1, .28], [1.1 * F[0], HY + 1.58, .02]], c, d); q.tube([[s * 1.0 * F[0], HY + 1.28, -.02, .17, .5], [s * 1.12 * F[0], HY + 1.62, -.02, .008]], 8, "#5C3C40", L); } },
    chien: (q, HY, F, c, d) => { for (const s of [-1, 1]) q.tube([[s * .72 * F[0], HY + .76, 0, .2, .5], [s * 1.18 * F[0], HY + .5, .02, .34, .4], [s * 1.32 * F[0], HY - .06, .06, .34, .38], [s * 1.28 * F[0], HY - .52, .1, .2, .38], [s * 1.25 * F[0], HY - .66, .1, .03, .4]], 10, nuance(c, .78), L); },
    cochon: (q, HY, F, c, d) => { for (const s of [-1, 1]) q.tube([[s * .68 * F[0], HY + .66, 0, .32, .42], [s * .96 * F[0], HY + 1.02, .1, .24, .4], [s * 1.02 * F[0], HY + .92, .38, .02, .4]], 10, d, L); },
    elephant: (q, HY, F, c, d) => { for (const s of [-1, 1]) { rond(q, s * 1.34 * F[0], HY + .08, -.16, .66, .78, .12, c, 16); rond(q, s * 1.38 * F[0], HY + .06, -.05, .45, .56, .05, d, 14); } },
    mouton: (q, HY, F, c, d) => { for (const s of [-1, 1]) q.tube([[s * .92 * F[0], HY + .3, 0, .14, .5], [s * 1.34 * F[0], HY + .1, .04, .24, .4], [s * 1.66 * F[0], HY - .18, .06, .03, .4]], 10, d, L); },
    grenouille: () => {},
  };

  function visageDe(q, cfg, T, c, d) {
    const { P, HY } = T, e = cfg.espece, grenouille = e === "grenouille", fil = "#4A3040";
    /* ── les yeux ── */
    const ey = grenouille ? HY + .86 : HY + (cfg.yeux === "billes" ? .02 : .06), ex = grenouille ? .6 : .46;
    for (const s of [-1, 1]) {
      let z = devant(P, ey, ex) + .005;
      if (grenouille) { rond(q, s * ex, ey, .42, .42, .42, .36, c, 14); z = .77; }
      else if (e === "panda") rond(q, s * (ex + .03), ey - .03, z - .07, .25, .31, .1, d, 12);
      else if (e === "mouton" && cfg.tissu !== d) rond(q, s * ex, ey, z - .08, .2, .22, .09, nuance(c, 1.06), 10);
      const x = s * ex, sombre = e === "panda" || (cfg.tissu === "#4C4458" || cfg.tissu === "#5C5068");
      if (cfg.yeux === "boutons") {
        const bouton = sombre ? "#F4E4C8" : "#4C3444", r = .17;
        rond(q, x, ey, z + .03, r, r, .06, bouton, 14); rond(q, x, ey, z + .065, r * .68, r * .68, .035, nuance(bouton, sombre ? .9 : 1.35), 12);
        /* le fil en croix ; la peluche rapiécée a un œil recousu d'un seul trait */
        for (const k of [-1, 1]) q.tube([[x - .07, ey - .07 * k, z + .11, .016], [x + .07, ey + .07 * k, z + .11, .016]], 4, sombre ? fil : "#F8E8D0");
      } else if (cfg.yeux === "brodes") {
        const trait = sombre ? "#F4E4C8" : ENCRE, y = ey - .02;
        q.tube([-1, -.5, 0, .5, 1].map(u => [x + u * .16, y + .09 * (1 - u * u), grenouille ? .8 : devant(P, y + .05, ex + u * .16 * s) + (e === "panda" ? .07 : .02), Math.abs(u) === 1 ? .012 : .03]), 5, trait);
      } else {
        const g = cfg.yeux === "billes" ? 1.45 : 1;
        if (g > 1 || sombre) rond(q, x, ey, z, .15 * g, .17 * g, .07, BLANC, 14);
        rond(q, x, ey, z + .045, .115 * g, .135 * g, .07, ENCRE, 12);
        rond(q, x - .04 * g, ey + .05 * g, z + .11, .04 * g, .044 * g, .022, "#FFFFFF", 7);
        if (g > 1) rond(q, x + .045, ey - .075, z + .11, .022, .024, .015, "#FFFFFF", 6);
      }
    }
    /* ── le museau, le nez et la bouche ── */
    const bouche = (y, z, k = 1) => { for (const s of [-1, 1]) q.tube([[0, y, z, .018], [s * .07 * k, y - .055 * k, z - .004, .018], [s * .15 * k, y - .01, z - .03, .012]], 4, fil); };
    if (grenouille) {
      const y = HY - .28;
      q.tube([-1, -.66, -.33, 0, .33, .66, 1].map(u => [u * .5, y + .14 * u * u, devant(P, y + .14 * u * u, u * .5) + .012, Math.abs(u) === 1 ? .012 : .026]), 5, fil);
      for (const s of [-1, 1]) rond(q, s * .11, HY + .08, devant(P, HY + .08, .11), .03, .025, .025, fil, 6);
      return;
    }
    const my = HY - .34, mz = devant(P, my) - .1;
    if (e === "cochon") {
      rond(q, 0, my + .03, mz + .06, .33, .25, .2, d, 14);
      for (const s of [-1, 1]) rond(q, s * .11, my + .03, mz + .25, .045, .075, .03, nuance(d, .6), 8);
      bouche(my - .3, devant(P, my - .3) + .02, .9); return;
    }
    if (e === "elephant") {
      q.tube([[0, HY - .12, mz - .02, .26], [0, HY - .46, mz + .36, .2], [0, HY - .84, mz + .54, .17], [0, HY - 1.06, mz + .74, .15], [0, HY - .98, mz + .94, .14]], 10, c, L);
      rond(q, 0, HY - .95, mz + .99, .12, .12, .07, d, 10); return;
    }
    const plat = e === "renard" || e === "chien", a = plat ? .36 : .42, b = .28, p = plat ? .34 : .24;
    rond(q, 0, my, mz + (plat ? .05 : 0), a, b, p, e === "koala" ? nuance(c, 1.16) : d === "#3C3444" || d === "#A85C48" || d === "#5C6CA8" ? BLANC : d, 14);
    const face = mz + (plat ? .05 : 0) + p;
    if (e === "koala") { rond(q, 0, my + .1, face - .01, .17, .26, .13, "#4C3C4C", 12); bouche(my - .21, face - .03, .7); return; }
    const nez = e === "lapin" || e === "souris" || e === "chat" ? "#E4647C" : fil;
    rond(q, 0, my + .1, face - .02, plat ? .14 : .11, plat ? .1 : .08, .08, nez, 10);
    rond(q, -.04, my + .14, face + .055, .028, .02, .012, "#FFFFFF", 6);
    q.tube([[0, my + .05, face + .01, .016], [0, my - .06, face, .016]], 4, fil);
    bouche(my - .06, face, 1);
    if (e === "lapin") for (const s of [-1, 1]) q.boite(s * .036, my - .16, face - .045, .062, .09, .03, "#FFFFFF", { uni: 1 });
    if (e === "chat" || e === "souris") for (const s of [-1, 1]) for (const k of [-.05, .08]) q.tube([[s * .3, my + k * .6, face - .06, .008], [s * .86, my + k * 1.6, face - .16, .004]], 3, nuance(c, cfg.tissu === "#4C4458" ? 1.9 : .6));
  }

  function surTete(q, cfg, T) {
    const { HY, F } = T, haut = HY + F[1], r = cfg.ruban;
    if (cfg.tete === "fleur") {
      const x = -.64, y = HY + .68 * F[1], z = .64 * F[2];
      for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; rond(q, x + Math.sin(t) * .19, y + Math.cos(t) * .19, z, .14, .14, .07, r, 9); }
      rond(q, x, y, z + .06, .11, .11, .08, "#FFE070", 10);
    } else if (cfg.tete === "fete") {
      q.dans(M.chaine(M.t(0, haut - .1, 0), M.rz(-.2)), w => {
        w.tour([[.9, .02], [.6, .15], [.3, .28], [0, .42]].map(([y, a]) => [y, a, a]), 12, (i, j) => j % 2 ? "#FFF4DC" : r, { bouts: [1, 0] });
        rond(w, 0, .95, 0, .13, .13, .13, "#FFE070", 8);
      });
    } else if (cfg.tete === "couronne") {
      q.dans(M.chaine(M.t(.04, haut - .06, 0), M.rz(-.12)), w => {
        const R = .38, n = 12;
        for (let i = 0; i < n; i++) {
          const p = (k, y) => [Math.sin(k / n * TAU) * R, y, Math.cos(k / n * TAU) * R], hi = i % 2 ? .18 : .4, hj = i % 2 ? .4 : .18;
          for (const [A, B, C] of [[p(i, -.06), p(i + 1, -.06), p(i + 1, hj)], [p(i, -.06), p(i + 1, hj), p(i, hi)]]) w.tri(A, B, C, "#F8C848").tri(A, C, B, "#D8A030");
          if (!(i % 2)) rond(w, ...p(i + 1, .41), .06, .06, .06, r, 6);
        }
      });
    } else if (cfg.tete === "bonnet") {
      q.dans(M.chaine(M.t(0, haut - .34, -.04), M.rx(-.14)), w => {
        w.tour([[.66, .05], [.56, .4], [.34, .68], [.08, .82]].map(([y, a]) => [y, a, a * .9]), 16, r, { bouts: [1, 0], o: { lisse: 1 } });
        w.tour([[.16, .84], [-.06, .88]].map(([y, a]) => [y, a, a * .9]), 16, BLANC, { bouts: [0, 0], o: { lisse: 1 } });
        rond(w, 0, .78, 0, .2, .2, .2, BLANC, 10);
      });
    }
  }

  function auCou(q, cfg, T) {
    const r = cfg.ruban, y = T.HY - T.F[1] + .04, Z = .62;
    if (cfg.cou === "rien") return;
    const anneau = (yy, a, b, c) => q.tour([[yy + b, a - .06, (a - .06) * .9], [yy, a, a * .9], [yy - b, a - .04, (a - .04) * .9]], 16, c, { bouts: [1, 1], o: { lisse: 1 } });
    if (cfg.cou === "noeud") {
      anneau(y, .6, .07, r);
      for (const s of [-1, 1]) { q.tube([[s * .06, y - .02, Z, .07, .6], [s * .34, y + .05, Z + .06, .2, .45], [s * .52, y, Z, .08, .5]], 8, r, L); q.tube([[s * .05, y - .06, Z + .03, .07, .35], [s * .24, y - .42, Z + .14, .12, .3], [s * .3, y - .56, Z + .13, .004]], 6, nuance(r, .88)); }
      rond(q, 0, y - .02, Z + .08, .13, .13, .11, nuance(r, .82), 10);
    } else if (cfg.cou === "echarpe") {
      anneau(y, .74, .14, r);
      q.tube([[.24, y - .04, .66, .19, .25], [.38, y - .4, .8, .19, .22], [.4, y - .76, .82, .17, .2]], 8, r);
      for (let i = 0; i < 4; i++) q.tube([[.27 + i * .085, y - .74, .84, .024], [.27 + i * .085, y - .92, .85, .008]], 4, r);
      q.tube([[.22, y - .5, .86, .03, .3], [.55, y - .52, .84, .03, .3]], 4, BLANC);
    } else if (cfg.cou === "collerette") {
      anneau(y + .02, .56, .06, r);
      for (let i = 0; i < 12; i++) { const t = (i + .5) / 12 * TAU, x = Math.sin(t), z = Math.cos(t) * .9; q.tube([[x * .52, y, z * .52, .15, .35], [x * .84, y - .24, z * .84, .11, .3], [x * .9, y - .3, z * .9, .01]], 6, BLANC, L); }
      rond(q, 0, y - .02, .6, .09, .09, .07, r, 8);
    } else {
      anneau(y, .6, .08, r);
      rond(q, 0, y - .2, .68, .17, .17, .16, "#F8C848", 12);
      q.tube([[-.1, y - .24, .82, .022], [.1, y - .24, .82, .022]], 4, "#5C3C30");
      rond(q, 0, y - .29, .81, .035, .035, .03, "#5C3C30", 6);
    }
  }

  /* l'objet est tenu contre le ventre, entre les deux pattes */
  function objet(q, cfg, B) {
    const y = 1.02, z = devant(B, y) + .3, r = cfg.ruban;
    if (cfg.objet === "coeur") {
      const c = "#E4546C";
      for (const s of [-1, 1]) rond(q, s * .17, y + .1, z, .24, .24, .18, c, 12);
      q.tube([[0, y + .08, z, .39, .46], [0, y - .16, z, .22, .5], [0, y - .34, z, .01]], 10, c, L);
      couture(q, [-2, -1, 0, 1].map(i => [0, y + i * .1, z + .19]), "#FFD0D8");
    } else if (cfg.objet === "etoile") {
      const P = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, k = i % 2 ? .24 : .5; return [Math.sin(a) * k, y + Math.cos(a) * k, z]; });
      P.forEach((p, i) => { const s = P[(i + 1) % 10]; q.tri([0, y, z + .18], s, p, "#FFD85C").tri([0, y, z - .14], p, s, "#E8B840"); });
    } else if (cfg.objet === "carotte") {
      q.tube([[-.18, y + .24, z, .18], [.02, y + .02, z + .05, .15], [.34, y - .34, z + .04, .015]], 10, "#F48C38", L);
      for (const [dx, dy] of [[-.2, .28], [-.34, .14], [-.06, .32]]) q.tube([[-.18, y + .28, z, .05, .6], [-.18 + dx, y + .28 + dy, z, .09, .4], [-.18 + dx * 1.35, y + .28 + dy * 1.35, z, .006]], 5, "#68A850");
    } else if (cfg.objet === "miel") {
      q.tour([[y + .22, .2, .2, z], [y + .16, .27, .27, z], [y - .08, .34, .34, z], [y - .3, .25, .25, z]], 14, "#C87C48", { bouts: [1, 1], o: { lisse: 1 } });
      q.tour([[y + .32, .25, .25, z], [y + .22, .26, .26, z]], 14, r, { bouts: [1, 1] });
      q.boite(0, y - .05, z + .33, .34, .18, .03, "#FFF0C8", { uni: 1 });
      rond(q, 0, y - .05, z + .355, .05, .065, .012, "#F4A830", 8);
    }
  }

  function bati(S, cfg) {
    const e = cfg.espece, c = cfg.tissu, d = cfg.second, T = profilTete(cfg), B = corps(cfg), mou = cfg.forme === "doudou";
    const panda = e === "panda", membre = panda ? d : e === "mouton" ? d : c, tissu = etoffe(c, cfg.motif, cfg.ruban), pattes = e === "panda" || e === "mouton" ? etoffe(membre, "uni") : tissu;
    const fil = nuance(c, c === "#4C4458" || c === "#5C5068" ? 1.8 : .68), semelle = panda ? "#F4B8C0" : d;

    S.surOs(CORPS, q => {
      q.tour(B.map(([y, a, b]) => [y, a, b]), 16, tissu, { bouts: [1, 1], o: { lisse: 1 } });
      /* le ventre rapporté, cousu tout autour, puis la couture du milieu */
      const vy = .86, va = .44, vb = .5;
      if (e !== "mouton") {
        const pt = (u, v, k) => { const x = va * u * k, y = vy + vb * v * k; return [x, y, devant(B, y, x) + .028]; };
        const N = 14;
        for (const [k0, k1] of [[0, .45], [.45, .75], [.75, 1]]) for (let i = 0; i < N; i++) {
          const a = i / N * TAU, b = (i + 1) / N * TAU, P = (t, k) => pt(Math.sin(t), Math.cos(t), k), m = panda ? BLANC : e === "koala" ? nuance(c, 1.18) : d;
          q.tri(P(a, k0), P(b, k1), P(a, k1), m); if (k0) q.tri(P(a, k0), P(b, k0), P(b, k1), m);
        }
        for (let i = 0; i < 22; i++) { const t = i / 22 * TAU, [x, y, z] = pt(Math.sin(t), Math.cos(t), 1.09); q.tube([[x - Math.sin(t) * .028, y - Math.cos(t) * .03, z, .011], [x + Math.sin(t) * .028, y + Math.cos(t) * .03, z, .011]], 3, fil, { o: { uni: 1 } }); }
      }
      if (cfg.motif === "pois") for (const [y, x, k] of [[1.48, .36, 1], [1.5, -.34, 1], [.95, .66, 1], [.9, -.64, 1], [.42, .5, 1], [.4, -.46, 1], [1.3, .3, -1], [.9, -.36, -1], [.55, .28, -1], [1.35, -.46, -1]]) rond(q, x, y, k * (devant(B, y, x) - .012), .085, .085, .04, nuance(d === c ? BLANC : d, 1), 8);
      if (cfg.piece === "oui") {
        const x = -.5, y = .56, z = devant(B, y, x) + .04;
        q.dans(M.chaine(M.t(x, y, z), M.ry(Math.atan2(x, z) * .8), M.rz(.18)), w => {
          w.boite(0, 0, 0, .34, .34, .035, cfg.ruban, { uni: 1 });
          for (const s of [-1, 1]) for (const u of [-.1, 0, .1]) { w.tube([[u, s * .14, .03, .012], [u, s * .21, .025, .012]], 3, BLANC); w.tube([[s * .14, u, .03, .012], [s * .21, u, .025, .012]], 3, BLANC); }
        });
      }
      /* les jambes, tendues devant, et leurs semelles à coussinets */
      const long = mou ? 1.16 : 1;
      for (const s of [-1, 1]) {
        q.tube([[s * .44, .46, .24, .28], [s * .64, .36, .74 * long, .29], [s * .78, .37, 1.08 * long, .3]], 12, pattes, L);
        rond(q, s * .8, .38, 1.14 * long, .35, .36, .3, e === "mouton" ? d : membre, 14);
        rond(q, s * .8, .37, 1.14 * long + .27, .25, .27, .055, semelle, 14);
        if (!["grenouille", "elephant", "mouton", "cochon"].includes(e)) {
          rond(q, s * .8, .31, 1.14 * long + .325, .11, .095, .025, nuance(semelle, panda ? .85 : .8), 8);
          for (const [u, v] of [[-.14, .45], [0, .52], [.14, .45]]) rond(q, s * .8 + u, v, 1.14 * long + .315, .05, .055, .022, nuance(semelle, panda ? .85 : .8), 6);
        }
      }
      /* l'étiquette qui dépasse de la couture */
      const [a] = rayons(B, .55);
      q.boite(a + .06, .5, -.1, .2, .14, .025, BLANC, { uni: 1 });
      q.boite(a + .09, .5, -.084, .08, .035, .008, cfg.ruban, { uni: 1 });
      /* la laine du mouton */
      if (e === "mouton") for (let j = 0; j < 3; j++) { const y = 1.42 - j * .42, n = 9, [ra, rb] = rayons(B, y); for (let i = 0; i < n; i++) { const t = (i + (j % 2) * .5) / n * TAU; rond(q, Math.sin(t) * ra * .95, y, Math.cos(t) * rb * .95, .23, .22, .23, tissu(i * 2, j), 7); } }
      if (e === "grenouille") for (const [x, y] of [[.4, 1.35], [-.5, 1.05], [.2, .6]]) rond(q, x, y, -devant(B, y, x) + .01, .13, .11, .04, nuance(c, .74), 8);
      auCou(q, cfg, T);
    });

    /* les bras ; avec un objet, ils se referment dessus */
    for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => {
      const tient = cfg.objet !== "rien", long = mou ? 1.12 : 1, zb = devant(B, 1.02) + .34;
      const pts = tient ? [[s * .52, 1.6, .06, .2], [s * .84, 1.24, .42, .21], [s * .6, 1.0, zb, .2]] : [[s * .52, 1.6, .02, .2], [s * .92, 1.22 / long, .2, .22], [s * 1.04 * long, .86 / long, .44, .23]];
      q.tube(pts, 10, pattes, L);
      const [x, y, z] = pts[2], px = tient ? x - s * .07 : x + s * .02;
      rond(q, px, y - .03, z + .02, .24, .25, .24, membre, 12);
      if (!tient) rond(q, px, y - .06, z + .235, .12, .13, .04, semelle, 8);
    });
    if (cfg.objet !== "rien") S.surOs(CORPS, q => objet(q, cfg, B));

    S.surOs(QUEUE, q => {
      const z = -rayons(B, .6)[1];
      if (["chat", "souris", "elephant"].includes(e)) {
        const fin = e === "chat" ? .15 : e === "souris" ? .05 : .08;
        q.tube([[0, .5, z + .06, fin], [.55, .2, z - .34, fin], [1.15, .24, z - .18, fin * .95], [1.4, .52, z + .2, fin * .8]], 8, e === "souris" ? d : c, L);
        if (e === "elephant") rond(q, 1.43, .56, z + .22, .13, .15, .13, nuance(c, .7), 8); else if (e === "chat") rond(q, 1.41, .53, z + .21, .14, .14, .14, d, 8);
      } else if (e === "renard") {
        q.tube([[0, .5, z + .1, .14], [.62, .36, z - .34, .34], [1.18, .58, z - .24, .38]], 12, c, L);
        q.tube([[1.15, .57, z - .24, .38], [1.48, .88, z - .04, .24], [1.62, 1.24, z + .12, .01]], 12, d, L);
      } else if (e === "chien") q.tube([[0, .6, z + .08, .16], [.1, .82, z - .3, .15], [.22, 1.12, z - .36, .11]], 8, c, L);
      else if (e === "cochon") q.tube(Array.from({ length: 12 }, (_, i) => { const t = i / 11, a = t * 7.5; return [Math.sin(a) * .15 * (1 - t * .4), .6 + Math.cos(a) * .15 * (1 - t * .4), z - .02 - t * .42, .055 * (1 - t * .6)]; }), 6, d, L);
      else if (e !== "grenouille") rond(q, 0, .54, z - .06, .27, .27, .24, panda ? d : e === "lapin" ? BLANC : c, 12);
    });

    S.surOs(TETE, q => {
      const { P, HY, F } = T;
      q.visage = q.cadre = { x0: -F[0], x1: F[0], y0: HY - F[1], y1: HY + F[1], z: F[2] * .36 };
      q.tour(P, 20, tissu, { bouts: [1, 1], o: { lisse: 1 } });
      q.visage = null;
      if (cfg.motif === "pois") for (const [x, y] of [[-.72, .34], [.78, .16], [.52, .66]]) rond(q, x, HY + y, devant(P, HY + y, x) - .02, .08, .08, .04, d === c ? BLANC : d, 8);
      OREILLES[e](q, HY, F, c, d, mou);
      /* la couture du front, du haut du crâne jusqu'au nez */
      couture(q, [.84, .7, .56, .42, .28].map(k => [0, HY + k * F[1], devant(P, HY + k * F[1]) + .012]), fil);
      visageDe(q, cfg, T, c, d);
      if (e === "mouton") for (const [x, y, z, r] of [[0, .94, .3, .3], [-.34, .88, .22, .25], [.34, .88, .22, .25], [-.15, 1.06, .02, .27], [.2, 1.02, -.08, .26], [-.62, .7, .14, .2], [.62, .7, .14, .2], [0, .8, -.4, .3]]) rond(q, x, HY + y * F[1], z, r, r * .9, r, tissu(Math.round(x * 5) + 4, 0), 8);
      surTete(q, cfg, T);
    });
  }

  /* les joues, brodées sur la tête */
  function joues(T) {
    const t = document.createElement("canvas"); t.width = t.height = 256;
    const g = t.getContext("2d"), { F } = T;
    g.fillStyle = "rgba(236,100,132,.42)";
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 * (1 + s * .68 / F[0]), 128 * (1 + .3 / F[1]), 128 * .17 / F[0], 128 * .1 / F[1], 0, 0, TAU); g.fill(); }
    return t;
  }

  function figurine(cfg0) {
    const cfg = { ...tirage(cfg0?.graine ?? 1), ...cfg0 }, S = new Sculpteur();
    if (!ESPECES[cfg.espece]) cfg.espece = "ours";
    /* facettes comptées : une peluche reste low poly */
    S.detail = .68;
    bati(S, cfg);
    S.adoucir();
    const T = profilTete(cfg), phase = (cfg.graine % 7) || 0;
    function anime(u0) {
      const u = u0 ? u0 + phase : 0, s = u0 ? Math.sin(u * 1.8) : 0;
      const sol = M.chaine(M.s(1, 1 + s * .01, 1)), os = [sol];
      os[TETE] = M.chaine(sol, M.t(0, 1.75, 0), M.rz(u0 ? Math.sin(u * .7) * .07 : 0), M.t(0, -1.75, 0));
      for (const [k, c] of [[BRAS_G, -1], [BRAS_D, 1]]) os[k] = M.chaine(sol, M.t(c * .52, 1.6, 0), M.rz(c * (u0 && cfg.objet === "rien" ? Math.sin(u * 1.8 + c) * .035 : 0)), M.t(-c * .52, -1.6, 0));
      os[QUEUE] = M.chaine(sol, M.t(0, .5, -.6), M.ry(u0 ? Math.sin(u * 2.2) * .14 : 0), M.t(0, -.5, .6));
      for (const k of [3, 5, 7]) os[k] = sol;
      return { os, saut: 0, expr: "ouvert" };
    }
    return { cfg, sculpture: S, anime, visage: () => joues(T), pieds: [-.8, 1.1, .8, 1.1], assise: [0, 0, 1] };
  }

  return { figurine, tirage, ESPECES, OPTIONS, RUBANS };
})();
