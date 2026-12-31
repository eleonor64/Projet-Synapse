/* ════ Figurines ════
   D'après reference/04 à 08 : grosse tête, grosses moufles, grosses baskets, jambes fines,
   visage en pixels nets et de vraies poses. Construites avec le moteur de la galerie (DS.Mod). */
window.ChibiPieces = (() => {
  const TAU = Math.PI * 2;
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const nuance = (c, k) => "#" + hx(c).map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0")).join("");

  /* ── Visages : deux yeux de 5 × 5 pixels. o = encre, c = iris, w = reflet, b = blanc ── */
  const YEUX = {
    blase:   ["ooooo", "obccb", "bbccb", ".....", "....."],
    kawaii:  [".ooo.", "owcco", "occco", "occwo", ".ooo."],
    surpris: [".ooo.", "obbbo", "obcbo", "obbbo", ".ooo."],
    clos:    [".....", ".....", "o...o", ".ooo.", "....."],
    xd:      ["oo...", "..oo.", "....o", "..oo.", "oo..."],
    xd_open: ["oo...", "..oo.", "....o", "..oo.", "oo..."]
  };
  const BOUCHES = { blase: ["ooo"], kawaii: ["o.o", ".o."], surpris: [".o.", ".o."], clos: ["o.o", ".o."], xd: [".oo.", "o..o"], xd_open: ["oooo", "orro", ".oo."] };

  function visage(q, cfg, z) {
    const u = .042, iris = cfg.eyeCol || "#6A5A70";
    const COUL = { o: "#2C1E30", c: iris, w: "#FFFFFF", b: "#FFF8F4", r: "#E0647A" };
    const pixel = (ch, x, y, k = 0) => q.peint(COUL[ch], "lueur").boite(x, y, z + k, u, u, .012);
    for (const s of [-1, 1]) YEUX[cfg.expr || "blase"].forEach((ligne, j) => [...ligne].forEach((ch, i) => {
      if (ch === ".") return;
      pixel(ch, s * .155 + (i - 2) * u * -s, .05 - j * u);
    }));
    const b = BOUCHES[cfg.expr || "blase"];
    b.forEach((ligne, j) => [...ligne].forEach((ch, i) => { if (ch !== ".") pixel(ch, (i - (ligne.length - 1) / 2) * u, -.2 - j * u); }));
    q.peint("#F4949C", "lueur");
    for (const s of [-1, 1]) q.boite(s * .235, -.155, z - .002, u * 2, u, .012);
  }

  /* ── Tête : facettes larges et face plate, comme un jouet ── */
  const PROFIL = [[-.25, .36], [.25, .36], [.39, .23], [.42, -.06], [.3, -.32], [0, -.39], [-.3, -.32], [-.42, -.06], [-.39, .23]];
  function coque(q, niveaux, profil = PROFIL) {
    const P = ([y, k, kz = k, dz = 0], i) => [profil[i % profil.length][0] * k, y, profil[i % profil.length][1] * kz + dz];
    for (let n = 0; n < niveaux.length - 1; n++) for (let i = 0; i < profil.length; i++) {
      const a = P(niveaux[n], i), b = P(niveaux[n], i + 1), c = P(niveaux[n + 1], i + 1), d = P(niveaux[n + 1], i);
      q.tri(a, b, c).tri(a, c, d);
    }
    for (let i = 1; i < profil.length - 1; i++) { q.tri(P(niveaux[0], 0), P(niveaux[0], i + 1), P(niveaux[0], i)); const t = niveaux[niveaux.length - 1]; q.tri(P(t, 0), P(t, i), P(t, i + 1)); }
  }

  /* ── Coiffures ── */
  function cheveux(q, cfg) {
    const c = cfg.hairCol, clair = nuance(c, 1.14), st = cfg.hair;
    q.peint(c, "poil", { haut: clair, e: 1.6 });
    /* calotte et nuque : derrière le plan du visage */
    const ARRIERE = [[-.43, .12], [.43, .12], [.46, -.08], [.34, -.38], [0, -.46], [-.34, -.38], [-.46, -.08]];
    coque(q, [[-.22, .92], [.02, 1.02], [.3, 1.0]], ARRIERE);
    coque(q, [[.2, 1.08], [.34, .98], [.44, .72], [.48, .3]]);
    /* frange en mèches pointues qui s'arrête au-dessus des yeux, et deux mèches de tempe */
    const meche = (x0, x1, y, bas, z) => { q.tri([x0, y, z], [(x0 + x1) / 2, bas, z + .012], [x1, y, z]); };
    [[-.38, -.22, .1], [-.24, -.08, .14], [-.1, .08, .11], [.05, .22, .15], [.19, .38, .1]].forEach(([a, b, bas]) => meche(a, b, .27, bas, .392));
    q.boite(0, .25, .365, .76, .09, .05);
    for (const s of [-1, 1]) q.membre([[s * .4, .26, .22, .085], [s * .43, .02, .28, .07], [s * .39, -.24, .3, .02]], 5);

    for (const s of [-1, 1]) {
      if (st === "couettes") {
        q.peint(cfg.topAcc || "#F27BA8", "uni").boule(s * .46, .22, -.1, .075, .075, .075, 6);
        q.peint(c, "poil", { haut: clair, e: 1.6 }).membre([[s * .46, .22, -.1, .1], [s * .7, .12, -.12, .19], [s * .78, -.2, -.1, .17], [s * .68, -.52, -.04, .09], [s * .78, -.68, 0, .012]], 6);
      } else if (st === "macarons") {
        const R = (cfg.macaronR || .18) * 1.05;
        q.peint(c, "poil", { haut: clair, e: 1.6 }).boule(s * .46, .2, -.08, R, R, R, 7, { vif: 1 });
        q.peint(cfg.topAcc || "#F27BA8", "uni").boule(s * .39, .2, -.08, .05, R * .8, R * .8, 7);
      } else if (st === "tresses") {
        for (let k = 0; k < 6; k++) q.peint(c, "poil", { haut: clair }).boule(s * (.44 + (k % 2) * .035), -.02 - k * .14, .06 - k * .008, .11 - k * .006, .095, .1 - k * .005, 6, { vif: 1 });
        q.peint(cfg.topAcc || "#F27BA8", "uni").boule(s * .47, -.86, .02, .06, .045, .06, 6);
        q.peint(c, "poil").membre([[s * .47, -.9, .02, .05], [s * .48, -1.04, .03, .008]], 5);
      } else if (st === "carre") {
        q.peint(c, "poil", { haut: clair, e: 1.6 }).membre([[s * .39, .2, 0, .14], [s * .46, -.14, .02, .16], [s * .4, -.38, .08, .06]], 6, { plat: 1.5 });
      }
    }
    q.peint(c, "poil", { haut: clair, e: 1.6 });
    if (st === "carre") q.membre([[0, .1, -.34, .3], [0, -.28, -.34, .24], [0, -.4, -.3, .1]], 7, { plat: .6 });
    if (st === "queue") { q.membre([[0, .34, -.36, .12], [0, .42, -.62, .2], [0, .08, -.78, .19], [0, -.4, -.66, .1], [0, -.66, -.74, .012]], 6); q.peint(cfg.topAcc || "#F27BA8", "uni").boule(0, .37, -.44, .09, .09, .07, 6); }
    if (st === "long") for (const [x, l] of [[-.3, .9], [0, 1.04], [.3, .9]]) q.membre([[x * .9, .1, -.3, .19], [x * 1.25, -.34, -.34, .18], [x * 1.05, -.64, -.3, .14], [x * 1.3, -l, -.26, .015]], 6, { plat: .7 });
  }

  /* ── Couvre-chefs : posés au sommet du crâne (y = .3) ── */
  function chapeau(q, cfg) {
    const c = cfg.hatMain, a = cfg.hatAcc, H = cfg.hat;
    const dome = (h = .62, tex = "laine") => { q.peint(c, tex, { e: 1.4 }); coque(q, [[.27, 1.17], [.42, 1.1], [h - .06, .82], [h, .4]]); };
    const oreilles = (f) => [-1, 1].forEach(f);
    const yeuxCousus = (y, z, col = "#3A2634") => [-1, 1].forEach(s => q.peint(col, "uni").boule(s * .17, y, z, .05, .055, .03, 6));
    if (H === "lapin") {
      dome(); oreilles(s => { q.peint(c, "laine").membre([[s * .2, .56, -.02, .09], [s * .3, .86, -.04, .15], [s * .36, 1.1, -.08, .08]], 6, { plat: .65 }); q.peint(a, "uni").membre([[s * .23, .64, .07, .035], [s * .31, .88, .07, .075], [s * .35, 1.04, .03, .03]], 5, { plat: .35 }); });
      [-1, 1].forEach(s => { q.peint(a, "uni").boule(s * .2, .47, .4, .11, .11, .05, 8); q.peint("#6A4438", "uni").boite(s * .2, .455, .45, .12, .032, .02).boite(s * .2, .41, .45, .032, .12, .02); });
    } else if (H === "chat") {
      dome(); q.peint(a, "feutre", { e: 1.5 }); coque(q, [[.29, 1.2], [.38, 1.17]]);
      oreilles(s => { q.peint(c, "laine").loft([[.5, .17, .1, s * .3, 0], [.68, .09, .06, s * .36, 0], [.84, 0, 0, s * .4, 0]], 4, { vif: 1 }); q.peint(a, "uni").loft([[.55, .08, .02, s * .31, .09], [.74, 0, 0, s * .37, .04]], 4, { vif: 1 }); });
    } else if (H === "ours" || H === "renard") {
      dome(.66);
      oreilles(s => {
        if (H === "ours") { q.peint(c, "laine").boule(s * .34, .64, -.04, .17, .17, .1, 7, { vif: 1 }); q.peint(a, "uni").boule(s * .34, .64, .05, .085, .085, .04, 7); }
        else { q.peint(c, "poil").loft([[.5, .19, .11, s * .28, 0], [.74, .11, .07, s * .38, 0], [1.0, 0, 0, s * .46, 0]], 4, { vif: 1 }); q.peint(a, "uni").loft([[.54, .09, .02, s * .29, .1], [.82, 0, 0, s * .41, .04]], 4, { vif: 1 }); q.peint("#3A2A36", "uni").loft([[.86, .045, .035, s * .43, 0], [1.02, 0, 0, s * .465, 0]], 4, { vif: 1 }); }
      });
      yeuxCousus(.46, .42);
      q.peint(a, H === "ours" ? "laine" : "poil").boule(0, .37, .44, .13, .085, .07, 7, { vif: 1 });
      q.peint("#3A2634", "uni").boule(0, .4, .51, .045, .032, .025, 6);
    } else if (H === "beret") {
      q.dans({ y: .4, x: .06, rz: -.14 }, b => {
        b.peint(c, "toile", { e: 2 }); coque(b, [[-.06, 1.02], [.04, 1.4], [.14, 1.2], [.2, .55]]);
        b.peint(nuance(c, .8), "uni").boule(.02, .24, 0, .045, .07, .045, 6);
      });
    } else if (H === "pompon") {
      dome(.7); q.peint(a, "laine", { e: 2 }); coque(q, [[.26, 1.21], [.4, 1.18]]);
      q.peint(a, "laine").boule(0, .82, 0, .17, .16, .17, 7, { vif: 1 });
    } else if (H === "champignon") {
      q.peint(a, "papier"); coque(q, [[.28, 1.12], [.36, 1.6]]);
      q.peint(c, "uni"); coque(q, [[.36, 1.72], [.5, 1.6], [.68, 1.16], [.8, .5]]);
      q.peint(a, "papier");
      [[0, .8, .06], [-.5, .56, .34], [.46, .6, .32], [-.62, .52, -.2], [.58, .56, -.24], [.04, .62, -.5]].forEach(([x, y, z], i) => q.boule(x, y, z, .11 - (i % 2) * .025, .06, .11 - (i % 2) * .025, 7));
    } else if (H === "astro") {
      q.peint(c, "metal"); coque(q, [[.26, 1.2], [.48, 1.14], [.64, .8], [.72, .3]]);
      oreilles(s => q.peint(a, "metal").dans({ x: s * .5, y: .1, rz: Math.PI / 2 }, o => o.tour([[.15, -.06], [.15, .06], [.08, .09]], 9)));
      q.peint("#5A6E9C", "verre").boite(0, .36, .42, .46, .14, .05);
      q.peint(a, "metal").membre([[.3, .6, 0, .018], [.38, .92, 0, .014]], 4).peint("#FF8FB0", "lueur").boule(.39, .95, 0, .055, .055, .055, 7);
    } else if (H === "cornes") {
      q.peint(c, "uni"); coque(q, [[.3, 1.12], [.38, 1.06], [.46, .78]]);
      oreilles(s => q.peint(c, "stipe", { e: 2 }).membre([[s * .28, .42, .06, .1], [s * .42, .66, .08, .065], [s * .38, .86, .1, .008]], 6).peint(a, "uni").boule(s * .39, .84, .1, .028, .04, .028, 5));
    } else if (H === "sorciere") {
      q.peint(c, "toile", { e: 2 }).tour([[.72, .34], [.5, .4], [.42, .44]], 11);
      q.peint(c, "toile", { e: 2 }).loft([[.42, .42, .42], [.66, .27, .27, .03, -.02], [.92, .16, .16, .08, -.06], [1.1, .08, .08, .22, -.1], [1.14, 0, 0, .36, -.1]], 9, { vif: 1 });
      q.peint(a, "uni").tour([[.43, .43], [.39, .52]], 9, { ferme: 0 });
      q.boule(0, .48, .42, .07, .07, .03, 5);
    } else if (H === "couronne") {
      q.peint(c, "metal").tour([[.28, .42], [.33, .58]], 10, { ferme: 0 });
      for (let k = 0; k < 6; k++) { const t = k / 6 * TAU; q.peint(c, "metal").loft([[.57, .09, .09, Math.sin(t) * .3, Math.cos(t) * .3], [.76, 0, 0, Math.sin(t) * .33, Math.cos(t) * .33]], 4, { vif: 1 }); q.peint(a, "verre").boule(Math.sin(t) * .33, .78, Math.cos(t) * .33, .035, .035, .035, 6); }
      q.peint(a, "verre").boule(0, .5, .33, .055, .065, .035, 6);
    } else if (H === "casque") {
      q.peint(c, "metal").membre([[-.49, .08, 0, .05], [-.42, .44, 0, .05], [0, .58, 0, .05], [.42, .44, 0, .05], [.49, .08, 0, .05]], 6);
      oreilles(s => { q.peint(c, "metal").dans({ x: s * .48, y: 0, rz: Math.PI / 2 }, o => o.tour([[.19, -.07], [.19, .07]], 9)); q.peint(a, "lueur").dans({ x: s * .56, y: 0, rz: Math.PI / 2 }, o => o.tour([[.09, -.015], [.09, .015]], 9)); });
    }
  }

  /* ── Poses : hanches, genoux, chevilles et épaules, coudes, poignets ── */
  const POSES = {
    a:         { g: [[.16, .5], [.19, .2], [.02, 0]], d: [[.16, .5], [.19, .2], [.02, 0]], bg: [[.4, 1.02], [.55, .84], [0, 0]], bd: [[.4, 1.02], [.55, .84], [0, 0]] },
    coucou:    { g: [[.15, .5], [.17, .2], [0, 0]], d: [[.15, .5], [.22, .2], [.04, 0]], bg: [[.4, 1.0], [.5, .8], [0, 0]], bd: [[.46, 1.3], [.55, 1.6], [.06, 0]], inclin: -.06, tete: .1 },
    timide:    { g: [[.08, .5], [.17, .2], [0, 0]], d: [[.08, .5], [.17, .2], [0, 0]], bg: [[.33, 1.0], [.13, .92], [.24, 0]], bd: [[.33, 1.0], [.13, .92], [.24, 0]], tete: -.09 },
    dynamique: { g: [[.24, .52], [.34, .2], [.06, 0]], d: [[.2, .52], [.3, .2], [-.02, 0]], bg: [[.52, 1.1], [.7, 1.34], [.1, 0]], bd: [[.46, .96], [.62, .78], [-.06, 0]], inclin: .1, tete: -.07 },
    joyeux:    { g: [[.2, .62], [.34, .46], [-.2, 0]], d: [[.2, .62], [.34, .46], [-.2, 0]], bg: [[.52, 1.34], [.66, 1.66], [0, 0]], bd: [[.52, 1.34], [.66, 1.66], [0, 0]], haut: .16 },
    course:    { g: [[.14, .46], [.16, .18], [.04, 0]], d: [[.19, .66], [.21, .6], [.3, -.06]], bg: [[.46, 1.06], [.62, 1.0], [.2, 0]], bd: [[.44, .98], [.56, .86], [-.3, 0]], inclin: .05, tete: .06, avance: .08 },
    hanche:    { g: [[.14, .5], [.15, .2], [0, 0]], d: [[.19, .5], [.27, .2], [.06, 0]], bg: [[.5, .98], [.24, .82], [0, 0]], bd: [[.4, 1.0], [.5, .76], [.04, 0]], inclin: -.07, tete: .08 }
  };

  function basket(q, cfg, x, y, z, ouvre) {
    q.dans({ x, y, z, ry: ouvre }, s => {
      s.peint(cfg.shoeBot, "uni").boite(0, 0, .05, .34, .07, .48, { r: .03 });
      s.peint(cfg.shoeSole, "papier").boite(0, .07, .05, .35, .08, .49, { r: .02 });
      s.peint(cfg.shoeMain, "toile", { e: 2 }).loft([[.15, .165, .22, 0, .05], [.27, .17, .2, 0, .02], [.37, .12, .13, 0, -.04]], 8, { vif: 1 });
      s.peint(cfg.shoeSole, "papier").loft([[.15, .13, .07, 0, .23], [.24, .11, .05, 0, .21]], 7, { vif: 1 });
      s.peint(cfg.shoeTongue, "uni").boite(0, .28, .14, .15, .17, .07, { r: .015 });
      s.peint("#FFF6EC", "uni");
      for (const h of [.27, .33]) s.boite(0, h, .19, .17, .022, .03);
    });
  }

  function main(q, cfg, p, s) {
    if (cfg.hands === "moufles") {
      q.peint(cfg.handCol, "laine", { e: 1.6 }).boule(p[0], p[1], p[2], .185, .2, .165, 8, { vif: 1 });
      q.boule(p[0] - s * .13, p[1] + .04, p[2] + .06, .07, .09, .07, 6, { vif: 1 });
      q.peint(nuance(cfg.handCol, 1.25), "uni").boule(p[0] - s * .04, p[1] + .13, p[2], .11, .06, .11, 7);
    } else if (cfg.hands === "gants") {
      q.peint(cfg.handCol, "toile", { e: 2 }).boule(p[0], p[1], p[2], .12, .13, .11, 7, { vif: 1 });
      q.boule(p[0] - s * .09, p[1] + .02, p[2] + .04, .045, .06, .045, 5);
    } else q.peint(cfg.skin, "uni").boule(p[0], p[1], p[2], .07, .085, .06, 7);
  }

  /* ── Le corps : tout sauf la tête ── */
  function corps(m, cfg) {
    const P = POSES[cfg.pose] || POSES.a, peau = cfg.skin, haut = P.haut || 0;
    m.plancher = .55;
    for (const [s, j, bras] of [[-1, P.g, P.bg], [1, P.d, P.bd]]) {
      const [genou, cheville, pied] = j, z = pied[0], lever = cheville[1] - .2;
      const hanche = [s * .11, .76 + haut, 0], k = [s * genou[0], genou[1] + haut, z * .5 + (lever > .2 ? .16 : 0)], c = [s * cheville[0], cheville[1] + haut, z];
      m.peint(peau, "uni").membre([[...hanche, .082], [...k, .06], [...c, .05]], 6);
      m.peint(cfg.sock, "raies", { e: 3 }).membre([[(k[0] + c[0]) / 2, (k[1] + c[1]) / 2, (k[2] + c[2]) / 2, .068], [c[0], c[1] - .04, c[2], .075]], 7);
      basket(m, cfg, c[0], c[1] - .2, c[2], s * .16);

      const [coude, poignet, av] = bras, ep = [s * .2, 1.2 + haut, 0], cd = [s * coude[0], coude[1] + haut, av[0] * .5], pg = [s * poignet[0], poignet[1] + haut, av[0]];
      if (cfg.top === "hoodie") {
        m.peint(cfg.topCol, "feutre", { e: 1.5 }).membre([[...ep, .1], [...cd, .115], [pg[0], pg[1] + .03, pg[2], .15]], 7);
        m.peint(cfg.topAcc, "uni").membre([[pg[0], pg[1] + .045, pg[2], .156], [pg[0], pg[1] - .005, pg[2], .14]], 7);
      } else {
        m.peint(peau, "uni").membre([[...ep, .068], [...cd, .052], [...pg, .042]], 6);
        m.peint(cfg.topCol, "feutre", { e: 1.5 }).membre([[ep[0], ep[1], 0, .095], [(ep[0] + cd[0]) / 2, (ep[1] + cd[1]) / 2, cd[2] / 2, .1]], 7);
      }
      main(m, cfg, [pg[0] + (pg[0] - cd[0]) * .3, pg[1] + (pg[1] - cd[1]) * .3, pg[2] + (pg[2] - cd[2]) * .3], s);
    }
    m.dans({ y: haut }, q => {
      /* bas */
      if (cfg.top !== "robe") {
        if (cfg.bottom === "jupe") {
          for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, b = (k + 1) / 14 * TAU, P1 = (t, r, y) => [Math.sin(t) * r, y, Math.cos(t) * r * .82];
            q.peint(k % 2 ? cfg.botCol : nuance(cfg.botCol, .82), "uni").quad(P1(a, .38, .6), P1(b, .38, .6), P1(b, .17, .86), P1(a, .17, .86)); }
        } else {
          q.peint(cfg.botCol, "toile", { e: 2 }).tour([[.2, .7], [.19, .86]], 9);
          for (const s of [-1, 1]) q.membre([[s * .1, .76, 0, .12], [s * .14, .62, 0, .11]], 7);
        }
        q.peint(cfg.beltCol || cfg.topAcc, "uni").tour([[.19, .84], [.19, .9]], 9);
        q.peint("#F2D46B", "metal").boite(0, .842, .186, .07, .055, .02);
      }
      /* haut */
      if (cfg.top === "robe") {
        q.peint(cfg.topCol, "feutre", { e: 1.5 }).tour([[.42, .58], [.27, .84], [.15, 1.04], [.2, 1.18], [.13, 1.3]], 11);
        q.peint(cfg.topAcc, "uni").tour([[.428, .575], [.405, .63]], 11, { ferme: 0 }).tour([[.165, 1.0], [.165, 1.06]], 11, { ferme: 0 });
      } else if (cfg.top === "hoodie") {
        q.peint(cfg.topCol, "feutre", { e: 1.5 }).tour([[.29, .8], [.3, .92], [.25, 1.14], [.13, 1.29]], 10);
        q.peint(cfg.topAcc, "uni").tour([[.296, .8], [.3, .87]], 10, { ferme: 0 });
        q.peint(cfg.topCol, "feutre", { e: 1.5 }).boule(0, 1.2, -.2, .24, .17, .14, 8);
        q.boite(0, .9, .262, .27, .15, .05, { r: .03 });
        q.peint(cfg.topAcc, "uni").membre([[-.06, 1.24, .17, .014], [-.08, 1.06, .27, .014]], 4).membre([[.06, 1.24, .17, .014], [.08, 1.08, .265, .014]], 4);
      } else {
        q.peint(peau, "uni").tour([[.165, .86], [.16, 1.0]], 9);
        q.peint(cfg.topCol, "feutre", { e: 1.5 }).tour([[.2, .97], [.22, 1.15], [.11, 1.29]], 9);
        q.peint(cfg.topAcc, "uni").tour([[.206, .97], [.21, 1.02]], 9, { ferme: 0 }).boite(0, 1.05, .21, .1, .09, .02);
      }
      if (cfg.collar) { q.peint("#FFF8F0", "papier"); for (const s of [-1, 1]) q.tri([0, 1.25, .16], [s * .17, 1.24, .13], [s * .08, 1.13, .22]).tri([0, 1.25, .16], [s * .08, 1.13, .22], [s * .17, 1.24, .13]); }
      q.peint(peau, "uni").tour([[.075, 1.24], [.075, 1.36]], 8);

      /* dans le dos */
      if (cfg.back === "sac") {
        q.peint(cfg.hatMain, "toile", { e: 2 }).boite(0, .86, -.34, .44, .42, .22, { r: .05 });
        q.peint(cfg.hatAcc, "uni").boite(0, .9, -.46, .3, .18, .05).boule(0, 1.14, -.47, .04, .04, .03, 6);
      } else if (cfg.back === "cape") {
        q.peint(cfg.hatMain, "toile", { e: 2 });
        const A = [[-.2, 1.27, -.14], [.2, 1.27, -.14], [.5, .5, -.44], [.17, .58, -.5], [-.17, .46, -.5], [-.5, .56, -.42]];
        for (let k = 1; k < A.length - 1; k++) q.tri(A[0], A[k], A[k + 1]).tri(A[0], A[k + 1], A[k]);
        q.peint(cfg.hatAcc, "metal").boule(0, 1.25, .15, .05, .05, .03, 7);
      } else if (cfg.back === "ailes") {
        for (const s of [-1, 1]) {
          q.peint(cfg.hatMain, "uni");
          const A = [[s * .1, 1.14, -.2], [s * .42, 1.5, -.34], [s * .86, 1.52, -.38], [s * .66, 1.26, -.36], [s * .7, 1.02, -.34], [s * .46, 1.08, -.32], [s * .42, .86, -.3], [s * .24, 1.0, -.25]];
          for (let k = 1; k < A.length - 1; k++) q.tri(A[0], A[k], A[k + 1]).tri(A[0], A[k + 1], A[k]);
          q.peint(cfg.hatAcc, "uni").membre([[s * .1, 1.14, -.2, .03], [s * .42, 1.5, -.34, .026], [s * .86, 1.52, -.38, .008]], 5);
        }
      } else if (cfg.back === "queue_renard") {
        q.peint(cfg.hatMain, "poil").membre([[0, .78, -.18, .08], [.14, .66, -.48, .19], [.34, .84, -.66, .2], [.42, 1.12, -.66, .13]], 7);
        q.peint(cfg.hatAcc, "poil").membre([[.42, 1.1, -.66, .132], [.45, 1.34, -.6, .012]], 7);
      }
    });
    return m;
  }

  function tete(m, cfg) {
    m.plancher = .72;
    m.peint(cfg.skin, "uni");
    coque(m, [[-.34, .5, .66, .06], [-.24, .86, .96, 0], [-.14, 1, 1], [.2, 1, 1], [.34, .86, .9], [.42, .55, .6]]);
    for (const s of [-1, 1]) m.boule(s * .42, -.03, 0, .06, .09, .06, 6);
    visage(m, cfg, .362);
    cheveux(m, cfg);
    if (cfg.hat && cfg.hat !== "rien") chapeau(m, cfg);
    return m;
  }

  /* la figurine : un socle d'ombre, le corps et la tête (qui respire à part) */
  function figurine(cfg) {
    const P = POSES[cfg.pose] || POSES.a;
    const c = corps(new DS.Mod(), cfg), t = tete(new DS.Mod(), cfg), o = new DS.Mod();
    c.finesse = t.finesse = 40;
    o.sansCreux = true; o.peint("#4A3C74").tour([[.6, .005], [0, .005]], 16, { ferme: 0 });
    c.fini(); t.fini(); o.fini();
    return { corps: c, tete: t, ombre: o, pose: P };
  }

  /* un seul modèle, pour l'export */
  function assemblee(cfg) {
    const P = POSES[cfg.pose] || POSES.a, m = new DS.Mod();
    corps(m, cfg);
    m.dans({ y: 1.66 + (P.haut || 0), rz: P.tete || 0 }, q => tete(q, cfg));
    return m.fini();
  }

  const PRESETS = [
    {
      nom: "Lapin Street", skin: "#F8DEC6", expr: "blase", eyeCol: "#9A7A42",
      hat: "lapin", hatMain: "#9DBBC4", hatAcc: "#72584A",
      hair: "couettes", hairCol: "#F6CA54",
      top: "crop", topCol: "#445256", topAcc: "#EC8850", bottom: "short", botCol: "#82A8C8", beltCol: "#D87868",
      hands: "moufles", handCol: "#5E7E80", pose: "course",
      shoeMain: "#F09C3C", shoeSole: "#EAECE6", shoeBot: "#6C988E", shoeTongue: "#F4C85E", sock: "#82A8C2"
    },
    {
      nom: "Chaton >_<", skin: "#F7DCC4", expr: "xd", eyeCol: "#3E3444",
      hat: "chat", hatMain: "#EE989E", hatAcc: "#F5EFE8", hatBot: "#DF747E",
      hair: "carre", hairCol: "#566888",
      top: "crop", topCol: "#96A2B8", topAcc: "#E88E94", bottom: "short", botCol: "#7E8AA4", beltCol: "#B8A4C8",
      hands: "moufles", handCol: "#8E84A4", pose: "timide",
      shoeMain: "#E6E2DC", shoeSole: "#A69AC2", shoeBot: "#887CA8", shoeTongue: "#E2C6D2", sock: "#988EB2"
    },
    {
      nom: "Béret Soleil", skin: "#F9E0CA", expr: "clos", eyeCol: "#483C44",
      hat: "beret", hatMain: "#E8BA52", hatAcc: "#F4EEE2",
      hair: "tresses", hairCol: "#F2ECE4",
      top: "robe", topCol: "#82A2BC", topAcc: "#F4EEE2", bottom: "short", botCol: "#82A2BC",
      hands: "nues", handCol: "#F9E0CA", pose: "a",
      shoeMain: "#76A0C4", shoeSole: "#E8E2DA", shoeBot: "#B49078", shoeTongue: "#ECE4D4", sock: "#C4A888"
    },
    {
      nom: "Ourson Rose", skin: "#F9DEC8", expr: "xd", eyeCol: "#443440",
      hat: "ours", hatMain: "#7AA27E", hatAcc: "#EEE2CE",
      hair: "macarons", hairCol: "#F296B2", macaronR: 0.22,
      top: "crop", topCol: "#AA4E5A", topAcc: "#F0C860", bottom: "jupe", botCol: "#E6D49C", beltCol: "#D4A060",
      hands: "nues", handCol: "#F9DEC8", pose: "hanche",
      shoeMain: "#D86A6A", shoeSole: "#EEE6DC", shoeBot: "#8A6E68", shoeTongue: "#EFE4D4", sock: "#C8A498"
    },
    {
      nom: "Neige O_O", skin: "#BC8264", expr: "surpris", eyeCol: "#2E2226",
      hat: "pompon", hatMain: "#ECE6DC", hatAcc: "#CEBC9C",
      hair: "macarons", hairCol: "#A46444", macaronR: 0.19,
      top: "hoodie", topCol: "#789E90", topAcc: "#F0EAE0", bottom: "short", botCol: "#E4DCCE", beltCol: "#C4B094",
      hands: "gants", handCol: "#688E84", pose: "joyeux",
      shoeMain: "#628CAE", shoeSole: "#E8E2DA", shoeBot: "#6C8C7E", shoeTongue: "#E6C468", sock: "#98B8C8"
    },
    {
      nom: "Champi Menthe", skin: "#F8DEC6", expr: "blase", eyeCol: "#584E70",
      hat: "champignon", hatMain: "#8A7EB8", hatAcc: "#F2ECE0",
      hair: "carre", hairCol: "#70C6A0",
      top: "robe", topCol: "#F4B49E", topAcc: "#FAF6EE", collar: true, bottom: "short", botCol: "#F4B49E",
      hands: "moufles", handCol: "#6A6894", pose: "a", back: "rien",
      shoeMain: "#E8C658", shoeSole: "#E8E4DA", shoeBot: "#7E78A4", shoeTongue: "#9E94C4", sock: "#9E94C4"
    },
    {
      nom: "Sorcière Étoile", skin: "#F9E2CE", expr: "kawaii", eyeCol: "#6E52A8",
      hat: "sorciere", hatMain: "#4A446E", hatAcc: "#F2CA5A",
      hair: "long", hairCol: "#E8A6C4",
      top: "robe", topCol: "#5C5488", topAcc: "#F4D478", bottom: "jupe", botCol: "#4A446E",
      hands: "nues", handCol: "#F9E2CE", pose: "coucou", back: "cape",
      shoeMain: "#524A7A", shoeSole: "#F0EAE0", shoeBot: "#3A3458", shoeTongue: "#F2CA5A", sock: "#C6B6E4"
    },
    {
      nom: "Cyber Beat", skin: "#EAC0A2", expr: "blase", eyeCol: "#32A8B8",
      hat: "casque", hatMain: "#384258", hatAcc: "#52E2D8",
      hair: "queue", hairCol: "#3A4E74",
      top: "hoodie", topCol: "#445472", topAcc: "#52E2D8", bottom: "short", botCol: "#2E384C", beltCol: "#52E2D8",
      hands: "gants", handCol: "#384258", pose: "dynamique", back: "sac",
      shoeMain: "#48C8C4", shoeSole: "#ECEAE6", shoeBot: "#344058", shoeTongue: "#F6D458", sock: "#3A4864"
    },
    {
      nom: "Fée Royale", skin: "#F9E0CA", expr: "kawaii", eyeCol: "#D87A96",
      hat: "couronne", hatMain: "#F4CC58", hatAcc: "#EC6E94",
      hair: "couettes", hairCol: "#F6E2A2",
      top: "robe", topCol: "#F4B4CC", topAcc: "#FFF8F0", bottom: "jupe", botCol: "#F4B4CC",
      hands: "nues", handCol: "#F9E0CA", pose: "joyeux", back: "ailes",
      shoeMain: "#F098B4", shoeSole: "#FFF8F2", shoeBot: "#C67E9A", shoeTongue: "#F4CC58", sock: "#F8DCE6"
    },
    {
      nom: "Kitsune Renard", skin: "#F8DEC6", expr: "clos", eyeCol: "#8C4838",
      hat: "renard", hatMain: "#E07850", hatAcc: "#FAF4EA",
      hair: "carre", hairCol: "#362C3A",
      top: "robe", topCol: "#FAF2E6", topAcc: "#D85848", collar: true, bottom: "jupe", botCol: "#D85848",
      hands: "moufles", handCol: "#E07850", pose: "timide", back: "queue_renard",
      shoeMain: "#D85848", shoeSole: "#FAF4EA", shoeBot: "#5E4648", shoeTongue: "#FAF4EA", sock: "#FAF2E6"
    },
    {
      nom: "Astro Pastel", skin: "#EAC0A2", expr: "surpris", eyeCol: "#3A5478",
      hat: "astro", hatMain: "#DCE8F4", hatAcc: "#8AA8CC",
      hair: "macarons", hairCol: "#7CA2D4", macaronR: 0.19,
      top: "hoodie", topCol: "#EAEFF6", topAcc: "#6E92C4", bottom: "short", botCol: "#7898C4", beltCol: "#FF86A8",
      hands: "gants", handCol: "#7898C4", pose: "coucou", back: "sac",
      shoeMain: "#7898C4", shoeSole: "#F8FAFC", shoeBot: "#485E84", shoeTongue: "#FF98B4", sock: "#DCE8F4"
    },
    {
      nom: "Diablotin Lilas", skin: "#F9DEC8", expr: "xd", eyeCol: "#6A4C8C",
      hat: "cornes", hatMain: "#645888", hatAcc: "#F6D8E8",
      hair: "couettes", hairCol: "#E4B2D8",
      top: "crop", topCol: "#524874", topAcc: "#F49EB8", bottom: "jupe", botCol: "#8C7CB4", beltCol: "#F49EB8",
      hands: "moufles", handCol: "#645888", pose: "course", back: "ailes",
      shoeMain: "#645888", shoeSole: "#F4EEF8", shoeBot: "#42385E", shoeTongue: "#F6D8E8", sock: "#C8BCE4"
    }
  ];

  const OPTIONS = {
    hat: [["lapin","Lapin"],["chat","Chat"],["beret","Béret"],["ours","Ourson"],["pompon","Pompon"],["champignon","Champi"],["renard","Kitsune"],["astro","Astronaute"],["cornes","Cornes"],["sorciere","Sorcière"],["couronne","Couronne"],["casque","Casque"],["rien","Aucun"]],
    hair: [["couettes","Couettes"],["carre","Carré"],["tresses","Tresses"],["macarons","Macarons"],["queue","Queue haute"],["long","Long ondulé"]],
    expr: [["blase","Blasé"],["xd",">_<"],["xd_open",">_< Ouvert"],["clos","Paisible"],["surpris","O_O"],["kawaii","Brillant"]],
    top: [["crop","Crop-top"],["hoodie","Hoodie"],["robe","Robe trapèze"]],
    bottom: [["short","Mini-short"],["jupe","Mini-jupe"]],
    hands: [["moufles","Moufles"],["gants","Gants"],["nues","Mains fines"]],
    back: [["rien","Aucun"],["ailes","Ailes"],["sac","Sac à dos"],["cape","Cape"],["queue_renard","Queue Kitsune"]],
    pose: [["a","A-stance"],["coucou","Coucou"],["timide","Timide"],["dynamique","Dynamique"],["joyeux","Saut"],["course","En course"],["hanche","Main sur la hanche"]]
  };

  const PALETTES = [
    ["#9DBBC4","#F6CA54","#F09C3C","#82A8C8","#5E7E80"],
    ["#EE989E","#566888","#A69AC2","#E6E2DC","#8E84A4"],
    ["#E8BA52","#F2ECE4","#76A0C4","#C4A888","#82A2BC"],
    ["#7AA27E","#F296B2","#D86A6A","#EAD284","#AA4E5A"],
    ["#8A7EB8","#70C6A0","#F4B49E","#E8C658","#6A6894"],
    ["#ECE6DC","#A46444","#789E90","#628CAE","#CEBC9C"],
    ["#F29A7E","#4E6482","#78B8B0","#F2D478","#645878"]
  ];
  const SKINS = ["#F9E0CA", "#F8DEC6", "#EAC0A2", "#C99272", "#BC8264"];

  function randomConfig() {
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const pal = pick(PALETTES);
    return {
      nom: "Aléatoire",
      skin: pick(SKINS),
      expr: pick(OPTIONS.expr)[0],
      eyeCol: "#4A424E",
      hat: pick(OPTIONS.hat.slice(0, 12))[0],
      hatMain: pal[0], hatAcc: "#F0EAE0",
      hair: pick(OPTIONS.hair)[0],
      hairCol: pal[1],
      top: pick(OPTIONS.top)[0],
      topCol: pal[2], topAcc: pal[1],
      bottom: pick(OPTIONS.bottom)[0],
      botCol: pal[3], beltCol: pal[0],
      hands: pick(OPTIONS.hands)[0],
      handCol: pal[4],
      back: pick(OPTIONS.back)[0],
      pose: pick(OPTIONS.pose)[0],
      shoeMain: pal[2], shoeSole: "#EAE6DE", shoeBot: pal[4], shoeTongue: pal[1], sock: pal[3]
    };
  }


  return { figurine, assemblee, PRESETS, OPTIONS, randomConfig, SKINS };
})();
