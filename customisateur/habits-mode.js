/* ════ Collection Mode, Manga & Haute Couture — 62 tenues mode d'élite mixtes F/H (sélectionnées sur 88 après Audit #4) (Synapse) ════
   Inspirations : JoJo's Bizarre Adventure (Araki), NANA / Paradise Kiss (Ai Yazawa),
   Haute Couture & Défilés, Harajuku & Avant-Garde, Streetwear & Techwear, Editorial & Chic.
   Toutes les tenues sont mixtes et s'adaptent automatiquement aux bases Femme (3 parties) et Homme (2 parties). */
(() => {
  const { T, Piece, ton, mel, has, add, mul, COTES } = Encre;
  const { uni } = EncreTete;
  const { HABITS, BUSTE, drap, laine, jambes, corps, col, boutons, OURLET, ROBE, raies, tartan, carreaux, P5, plaques } = EncreTenues;
  const TAU = Math.PI * 2;
  const JAUNE = "#F5DF4D", CREME = "#F6F1E7", ROUGE = "#9E2232", AQUA = "#7AD4D8", ROSE = "#F27BA8", VERT = "#3E6B48", NUIT = "#221E3A", LAV = "#6667AB", OR = "#E0B53A", MARINE = "#223458", JEAN = "#3E5E94", NOIR = "#1E1E2C", SABLE = "#D4BE94", CUIR = "#5A382C", ACIER = "#B4BCCB", BLANC = "#F8F7FA", MAGENTA = "#D63878", CYAN = "#3CE6F0", EMERAUDE = "#247A5E", BORDEAUX = "#6E1A2C", VIOLET = "#5A3494";

  /* ── Helpers textures low-res pro ── */
  const ombre = (c, k) => k < 0 ? mel(c, "#181430", Math.min(.75, -k)) : mel(c, "#FFF9EE", Math.min(.75, k));
  const pan = (w, h, f) => T(w, h, t => t.tout(f));
  const pli = (c, n = 9, k = 1, ceint = 0) => {
    const step = 80 / Math.max(4, Math.round(54 / n));
    return (i, j = 24, h = 48) => {
      const q = Math.floor(i / step), u = (i % step) / step, r = has(q * 3.7 + n), v = Math.min(1, j / Math.max(16, h)), a = .05 + .14 * v;
      let d = .05 - .12 * v;
      if (j >= r * 6) {
        if (u < a) d -= (.34 - r * .09) * k;
        else if (u < a * 2) d -= .13 * k;
        else if (u > .54 && u < .72) d += (.12 + r * .07) * k;
      }
      if (j < 4) d -= .16 * (1 - j / 4);
      if (ceint && j > ceint && j < ceint + 4) d -= .22 * (1 - (j - ceint) / 4);
      return ombre(c, d);
    };
  };
  const avecPlis = (fn, w = 80, h = 64, n = 9, force = .8) => (i, j) => {
    const base = fn(i, j);
    if (!base) return null;
    const hex = base.length === 9 ? base.slice(0, 7) : base, suf = base.length === 9 ? base.slice(7) : "";
    const step = w / Math.max(4, n), q = Math.floor(i / step), u = (i % step) / step, r = has(q * 4.1 + n), v = Math.min(1, j / h);
    let d = .04 - .11 * v - (j < 4 ? .14 * (1 - j / 4) : 0);
    if (u < .12) d -= (.26 - r * .07) * force;
    else if (u < .24) d -= .09 * force;
    else if (u > .52 && u < .70) d += .09 * force;
    return ombre(hex, d) + suf;
  };
  const cuir = (base, reflet = "#687494", sombre = "#10101A") => (i, j) => {
    const x = Math.abs(i - 39.5);
    if (j === 11 || Math.abs(x - 16) < .6) return sombre;
    const sp = Math.min(1, Math.exp(-((j - 8) ** 2) / 14) * (Math.exp(-((x - 11) ** 2) / 40) + Math.exp(-((x - 28) ** 2) / 36)) + Math.exp(-((j - 26) ** 2) / 10) * Math.exp(-((x - 10) ** 2) / 28) * .5);
    if (sp > .52) return mel(base, reflet, .55);
    if (sp > .26) return mel(base, reflet, .24);
    if (j < 3 || j > 44) return mel(base, sombre, .38);
    return base;
  };
  const pois = (bg, dot, r = 2.1, sp = 10) => avecPlis((i, j) => {
    const a = (i + (Math.floor(j / sp) % 2) * (sp / 2)) % sp - sp / 2, b = j % sp - sp / 2;
    return Math.hypot(a, b) < r ? dot : bg;
  });
  const tweed = (a, b, c) => avecPlis((i, j) => {
    const x = Math.floor(i / 2), y = Math.floor(j / 2);
    if ((x + y) % 4 === 0) return mel(a, c, .32);
    if (x % 2 === 0 || y % 2 === 0) return mel(a, b, .22);
    return a;
  }, 80, 64, 8, .55);
  const satin = (c, ref = "#FFF8EE") => (i, j) => {
    const x = Math.abs(i - 39.5), v = j / 64;
    const g1 = Math.exp(-((x - 11) ** 2) / 55) * Math.exp(-((v - .28) ** 2) / .10);
    const g2 = Math.exp(-((x - 24) ** 2) / 70) * Math.exp(-((v - .66) ** 2) / .14);
    const sp = Math.min(1, g1 * .9 + g2 * .7);
    if (sp > .42) return mel(c, ref, .38);
    if (sp > .18) return mel(c, ref, .16);
    if (x > 30 || v > .88) return ombre(c, -.22);
    return ombre(c, .03 - v * .12);
  };
  const velours = c => (i, j) => {
    const x = Math.abs(i - 39.5) / 39.5, v = j / 64;
    const rim = Math.pow(x, 2.2) * .36;
    const d = -.18 + rim - v * .08 + (j < 4 ? -.12 : 0);
    return ombre(c, d);
  };
  const denim = (c, fil = "#C99A52") => (i, j) => {
    const x = Math.abs(i - 39.5);
    if ((Math.abs(x - 15) < .6 || j === 44) && (i + j) % 3 !== 0) return fil;
    const diag = ((i + j) % 4 === 0) ? .06 : ((i + j) % 4 === 2) ? -.06 : 0;
    const usure = Math.exp(-((x - 8) ** 2) / 80) * Math.exp(-((j - 24) ** 2) / 180) * .12;
    return ombre(c, diag + usure - (j / 64) * .10);
  };
  const tartanPro = (bg, c1, c2, s = 14) => avecPlis((i, j) => {
    const a = i % s, b = j % s;
    if (a < 2 || b < 2) return c2;
    if ((a >= 4 && a < 8) || (b >= 4 && b < 8)) return (a >= 4 && a < 8 && b >= 4 && b < 8) ? ombre(c1, -.18) : c1;
    return bg;
  }, 80, 64, 8, .55);
  const damier = (a, b, s = 8) => avecPlis((i, j) => ((Math.floor(i / s) + Math.floor(j / s)) % 2 ? a : b));
  const animal = (bg, spot, s = 12) => avecPlis((i, j) => {
    const a = (i + (Math.floor(j / s) % 2) * 5) % s - s / 2, b = j % s - s / 2, d = Math.hypot(a, b * 1.2);
    return d < 2.2 ? spot : d < 3.4 && a > 0 ? ombre(bg, -.22) : bg;
  });
  const M2 = (f, o = {}) => T(32, 28, t => t.tout((i, j) => {
    if (o.bas && j > 27 - (o.hb || 3)) return j === 28 - (o.hb || 3) ? ombre(o.bas, -.2) : o.bas;
    const raw = typeof f === "function" ? f(i, j) : f;
    if (!raw) return null;
    const hex = raw.length === 9 ? raw.slice(0, 7) : raw, suf = raw.length === 9 ? raw.slice(7) : "";
    let d = (j < 4 ? -.15 * (1 - j / 4) : 0) + (j === 13 || j === 15 ? -.13 * Math.max(0, Math.cos(i / 32 * TAU)) : 0);
    return ombre(hex, d) + suf;
  }));

  /* ── Helpers géométrie mode ── */
  const TORSE = P5([[2.64, .21, .19], [2.46, .42, .30], [1.92, .38, .31], [1.4, .37, .32], [1.14, .40, .35]]);
  const COURT = P5([[2.64, .22, .20], [2.46, .45, .33], [1.92, .42, .35], [1.56, .41, .35]]);
  const VESTE = P5([[2.66, .24, .22], [2.48, .465, .345], [1.92, .41, .35], [1.4, .42, .37], [1.10, .45, .40]]);
  const LONG = P5([[2.66, .24, .22], [2.48, .47, .35], [1.90, .42, .36], [1.40, .46, .40], [.42, .58, .52]]);
  const NUE = (L, k) => corps(L, drap(k.peau, { d: .05 }), [[0, 2.62, 0, .16, .15], [0, 2.50, 0, .34, .24], [0, 2.38, 0, .41, .29], [0, 2.10, 0, .36, .28], [0, 1.72, 0, .33, .27], [0, 1.36, 0, .36, .30]], 10);
  const CROP = P5([[2.64, .22, .20], [2.46, .45, .33], [2.04, .41, .34], [1.78, .39, .33]]);
  const CORSET = P5([[2.56, .36, .27], [2.28, .44, .34], [1.86, .31, .26], [1.56, .33, .28], [1.22, .49, .42]]);
  const cape = (L, f, yBas = .62, bord) => {
    const R = P5([[2.66, .26, .24], [2.48, .54, .42], [1.92, .62, .50], [1.30, .68, .56], [yBas, .74, .60]]);
    return veste(L, f, R, { a: v => 4 + v * 5, bord, lb: 1.5, h: 72 });
  };
  const cargoPoches = (L, c, b = ACIER) => COTES.forEach(s => {
    const o = { os: s < 0 ? "jambeG" : "jambeD", pli: [.62, .13] }, X = s * .185;
    L.push(new Piece(drap(ombre(c, -.10), { d: .08 }), o).tour([[X + s * .15, 1.06, .02, .055, .10], [X + s * .17, .90, .02, .062, .11], [X + s * .16, .76, .02, .052, .095]], 6, { haut: 1, bas: 1 }));
    boutons(L, b, [[X + s * .21, .98, .02]]);
  });
  const haut = (L, f, R = TORSE, o = {}) => corps(L, typeof f === "function" ? pan(80, 48, f) : f, R, 10, { bas: 1, ...o });
  const robe = (L, t, bas, o = {}) => corps(L, typeof t === "function" ? pan(96, 80, t) : t, [...(o.buste || BUSTE), ...P5(bas)], o.n || 12, { bas: 1, p: { mou: OURLET, ...(o.p || {}) } });
  const veste = (L, f, R, { a = () => 5, bord, lb = 1.6, h = 64, p } = {}) => {
    const o = { os: "corps", deux: 1, mou: OURLET, ...p }, q = v => a(v) / 80;
    const P = new Piece(pan(80, h, (i, j) => bord && j > h - 3 ? bord : f(i, j, Math.abs(i - 39.5))), o).fendu(R, 12, v => q(v) + (bord ? lb / 80 : 0));
    L.push(P);
    if (bord) L.push(new Piece(uni(bord, .12), { ...o, fx: 0, soude: P }).fendu(R, 12, q, lb / 80));
    return P;
  };
  function pant(L, f, { b = NOIR, bh = .18, r = [.185, .155, .145], x = .185, k = 1.05, sem = ton(b, -.35), h = .06, taille = [.38, .33], yHaut = 1.46 } = {}) {
    const t = typeof f === "function" ? pan(48, 48, f) : drap(f), tb = drap(b, { bas: sem, haut: ton(b, .22) });
    const bassin = corps(L, t, [[0, yHaut, 0, taille[0], taille[1]], [0, Math.min(1.24, yHaut - .14), 0, taille[0] * .97, taille[1] * .86], [0, 1.10, 0, taille[0] * .74, taille[1] * .56]], 10, { bas: 1 });
    COTES.forEach(s => {
      const o = { os: s < 0 ? "jambeG" : "jambeD", pli: [.62, .13] }, j = new Piece(t, { ...o, soude: bassin }), p = new Piece(tb, o), X = s * x;
      j.tour([[X * .94, 1.26, 0, r[0]], [X, .80, 0, (r[0] + r[1] * 2) / 3], [X, .62, 0, r[1]], [X * 1.03, .40, 0, (r[1] + r[2]) / 2], [X * 1.05, Math.max(h, bh * .7), 0, r[2]]], 7, { bas: 1 });
      EncreTenues.pied(p, X * 1.05, bh, .135, k, Math.min(.9, r[2] * .84 / .135));
      L.push(j, p);
    });
  }
  const jupe = (L, f, y0 = 1.50, y1 = .76, r1 = .56, { cJambe = "#1E1E2C", b = NOIR, bh = .32, k = 1, sem } = {}) => {
    jambes(L, { h: 1.05, c: cJambe, b, bh, r: .12, k, ...(sem ? { sem } : {}) });
    corps(L, pan(80, 44, f), P5([[y0, .37, .32], [y0 - .22, .44, .39], [y1, r1, r1 * .92]]), 14, { p: { mou: OURLET } });
  };
  const ceint = (L, c, b = OR, y = 1.44, r = .41) => corps(L, T(32, 4, t => t.tout((i, j) => i > 13 && i < 18 ? b : j === 0 ? ombre(c, .26) : j === 3 ? ombre(c, -.26) : c)), [[0, y + .065, 0, r * 1.04, r * .92], [0, y - .055, 0, r * 1.05, r * .93]], 10);
  const revers = (L, c, y = 1.76, z = .38) => { const p = new Piece(drap(c, { d: .06 }), { os: "corps" }); COTES.forEach(k => p.lame([[k * .09, 2.58, .26], [k * .19, 2.38, .35], [k * .15, 2.06, z + .01], [k * .05, y, z + .01]], [.045, .095, .075, .01], [k * .14, .08, 1], .018)); L.push(p); };
  const crav = (L, c, z = .36) => { const p = new Piece(typeof c === "string" ? uni(c, .2) : T(8, 16, t => t.tout(c)), { os: "corps" }); p.lame([[0, 2.54, z - .05], [0, 2.46, z - .01], [0, 1.9, z + .02], [0, 1.66, z + .03], [0, 1.56, z + .02]], [.04, .035, .06, .075, .01], [0, 0, 1], .02); L.push(p); };
  const hautCol = (L, c, h = 2.86, r = .28) => corps(L, pan(48, 10, pli(c, 6)), [[0, h, -.04, r, r * .85], [0, 2.58, -.02, r + .06, r]], 12, { p: { deux: 1 } });
  const chaine = (L, c = OR, y = 2.30, z = .39) => plaques(L, c, [[[[-.24, y + .14, z - .03], [-.08, y, z + .03], [.08, y, z + .03], [.24, y + .14, z - .03]], [.022, .022, .022, .022]]]);
  const harnais = (L, c = NOIR, b = ACIER) => {
    plaques(L, c, COTES.map(s => [[[s * .20, 2.50, .24], [s * .18, 2.02, .38], [s * .20, 1.48, .38]], [.042, .042, .042]]));
    ceint(L, c, b, 1.46, .43);
    boutons(L, b, [[-.18, 2.02, .40], [.18, 2.02, .40]]);
  };
  const echarpe = (L, c, yBas = 1.15) => {
    corps(L, laine(c), [[0, 2.74, 0, .27], [0, 2.62, .02, .37], [0, 2.48, .02, .33]], 10);
    plaques(L, pan(12, 32, pli(c, 3)), [[[[-.18, 2.50, .35], [-.22, 1.95, .41], [-.20, yBas, .42]], [.09, .10, .11]]], { mou: [2.4, .8, .04, 1] });
  };
  const ep = (L, c, r = .16) => COTES.forEach(s => L.push(new Piece(pan(16, 12, pli(c, 4)), { os: "corps" }).tour([[s * .28, 2.58, 0, .06, .09], [s * .38, 2.56, 0, r * .72, r * .88], [s * .48, 2.48, 0, r * .55, r * .72], [s * .46, 2.38, 0, r * .32, r * .52]], 8, { haut: 1 })));

  /* Exposition des helpers pour outillage & prototypage */
  window.SynapseMode = {
    T, Piece, ton, mel, has, COTES, uni, BUSTE, drap, laine, jambes, corps, col, boutons, OURLET, ROBE, raies, tartan, carreaux, P5, plaques,
    JAUNE, CREME, ROUGE, AQUA, ROSE, VERT, NUIT, LAV, OR, MARINE, JEAN, NOIR, SABLE, CUIR, ACIER, BLANC, MAGENTA, CYAN, EMERAUDE, BORDEAUX, VIOLET,
    ombre, pan, pli, avecPlis, cuir, pois, tweed, satin, velours, denim, tartanPro, damier, animal, M2,
    TORSE, COURT, CROP, CORSET, VESTE, LONG, NUE, haut, robe, veste, cape, cargoPoches, pant, jupe, ceint, revers, crav, hautCol, chaine, harnais, echarpe, ep
  };

  /* Usine compacte pour décliner des tenues riches avec coupes, textures et accessoires 3D uniques */
  const REG = [];
  const addH = (id, nom, sec, fn) => { HABITS[id] = fn; REG.push([id, nom, 0, undefined, sec]); };

  /* ═══════════════════════════════════════════════════════════════════════
     COLLECTION 1 : JOJO & BIZARRE COUTURE (15 tenues)
     ═══════════════════════════════════════════════════════════════════════ */
  const S1 = "JoJo & Bizarre Couture";

  addH("jj_stardust", "Manteau Stardust", S1, L => {
    pant(L, pli("#1B1B2A", 8), { b: "#141420", bh: .26 });
    haut(L, pli("#3E5E9A", 7));
    veste(L, pli("#1B1B2A", 10), LONG, { a: v => 5 + v * 3, bord: OR, lb: 1.5, h: 72 });
    hautCol(L, "#1B1B2A", 2.88, .27);
    chaine(L, OR, 2.38, .41);
    ceint(L, "#C9304A", OR, 1.46, .42);
    ceint(L, "#3E8A5B", JAUNE, 1.36, .43);
    return { t: M2(pli("#1B1B2A", 7), { bas: OR, hb: 3 }), r: [.16, .165, .155] };
  });

  addH("jj_vento", "Costume Vento", S1, (L, k) => {
    pant(L, pli("#E24B8A", 9), { b: "#262038", bh: .20, r: [.18, .155, .15] });
    NUE(L, k);
    haut(L, (i, j) => { const x = Math.abs(i - 39.5), y = j - 20; return (x * x + y * y < 48 && j > 11 && j < 28) ? null : pli("#E24B8A", 9)(i, j); }, VESTE, { p: { deux: 1 } });
    revers(L, OR, 1.88, .41);
    boutons(L, "#2F6FB5", [[-.22, 2.32, .39], [.22, 2.32, .39], [0, 1.44, .42]]);
    ceint(L, OR, "#2F6FB5", 1.44, .41);
    return { t: M2(pli("#E24B8A", 7), { bas: OR, hb: 3 }), r: [.155, .155, .145] };
  });

  addH("jj_zip", "Tailleur Zipper", S1, L => {
    const f = pois(BLANC, NOIR, 1.9, 10);
    pant(L, f, { b: NOIR, bh: .20 });
    haut(L, (i, j) => Math.abs(i - 39.5) < 5 ? ((i + j) % 3 === 0 ? NOIR : "#44485E") : pli(BLANC, 8)(i, j));
    veste(L, f, VESTE, { a: v => 5.5 - v * 2.5, bord: OR, lb: 1.4 });
    boutons(L, OR, [[0, 2.2, .40], [0, 1.9, .41], [0, 1.6, .42]]);
    return { t: M2(f, { bas: OR, hb: 2 }), r: [.155, .155, .145] };
  });

  addH("jj_diamond", "Uniforme Diamond", S1, L => {
    pant(L, pli("#242442", 8), { b: "#181828", bh: .20, r: [.21, .20, .18] });
    haut(L, pli("#F5DF4D", 6));
    veste(L, pli("#242442", 10), LONG, { a: v => 2.5 + v * 2.5, bord: OR, lb: 1.2, h: 72 });
    hautCol(L, "#242442", 2.82, .25);
    boutons(L, OR, [[-.18, 2.28, .39], [.18, 2.28, .39], [-.18, 1.92, .40], [.18, 1.92, .40]]);
    boutons(L, "#E85A8A", [[-.26, 2.38, .38], [.26, 2.38, .38]]);
    return { t: M2(pli("#242442", 7), { bas: OR, hb: 3 }), r: [.16, .165, .155] };
  });

  addH("jj_rohan", "Atelier Mangaka", S1, (L, k) => {
    pant(L, pli("#2A2838", 8), { b: "#3E6B48", bh: .22 });
    NUE(L, k);
    haut(L, pli("#F6F4EE", 8), COURT);
    veste(L, pli("#3E9A68", 9), P5([[2.64, .22, .20], [2.46, .45, .33], [1.92, .42, .35], [1.52, .41, .35]]), { a: v => 6 - v * 2, bord: "#1E4D36", lb: 1.5 });
    ceint(L, "#1E4D36", OR, 1.40, .40);
    return { t: M2(pli("#3E9A68", 7), { bas: "#F6F4EE", hb: 3 }), r: [.15, .16, .145] };
  });

  addH("jj_dio", "Veste Éclipse Or", S1, L => {
    pant(L, pli("#D8A628", 9), { b: "#D8A628", bh: .30, sem: "#3E8A5B" });
    haut(L, pli("#181822", 7));
    veste(L, pli("#E8B838", 9), COURT, { a: v => 6.5 - v * 3, bord: "#3E8A5B", lb: 1.4 });
    ceint(L, "#3E8A5B", JAUNE, 1.42, .41);
    boutons(L, "#3E8A5B", [[0, 1.42, .43], [-.18, 2.28, .39], [.18, 2.28, .39]]);
    return { t: M2(pli("#E8B838", 6), { bas: "#181822", hb: 3 }), r: [.16, .165, .15] };
  });

  addH("jj_stone", "Combinaison Papillon", S1, L => {
    pant(L, pli("#1C2234", 8), { b: "#26304A", bh: .32, r: [.17, .15, .14] });
    haut(L, (i, j) => { const x = Math.abs(i - 39.5); return (j > 16 && j < 26 && x < 7) ? "#5AE078" : (j > 8 && j < 34 && Math.abs(x - 10) < 2) ? "#5AE078" : pli("#1C2234", 9)(i, j); }, TORSE);
    ceint(L, "#5AE078", OR, 1.44, .40);
    return { t: M2(pli("#1C2234", 6), { bas: "#5AE078", hb: 3 }), r: [.14, .145], court: .32 };
  });



  addH("jj_emeraude", "Manteau Hiérophante", S1, L => {
    pant(L, pli("#1E5242", 8), { b: "#16382E", bh: .28 });
    haut(L, pli("#E8F4EE", 7));
    veste(L, pli("#247A5E", 10), LONG, { a: v => 3 + v * 3, bord: OR, lb: 1.5, h: 72 });
    hautCol(L, "#247A5E", 2.84, .26);
    boutons(L, OR, [[0, 2.34, .39], [0, 2.02, .40], [0, 1.70, .41]]);
    return { t: M2(pli("#247A5E", 7), { bas: OR, hb: 3 }), r: [.16, .165, .155] };
  });

  addH("jj_killer", "Costume Lavande Crâne", S1, L => {
    pant(L, pli("#9A84C4", 8), { b: "#262038", bh: .20 });
    haut(L, pli("#385A4A", 7));
    crav(L, (i, j) => (j % 5 === 2 && i > 2 && i < 6) ? JAUNE : "#2B2246");
    veste(L, pli("#9A84C4", 10), VESTE, { a: v => 7.5 - v * 5, bord: "#6A5494", lb: 1.2 });
    revers(L, "#B4A0DC", 1.72, .41);
    return { t: M2(pli("#9A84C4", 7), { bas: "#385A4A", hb: 2 }), r: [.155, .15, .145] };
  });

  addH("jj_gucci", "Ensemble Gucci Runway", S1, L => {
    const f = avecPlis((i, j) => Math.abs(i - 39.5) < 4 ? "#C9304A" : Math.abs(i - 39.5) < 7 ? "#246B48" : "#F0E8D8");
    pant(L, pli("#246B48", 8), { b: "#5A382C", bh: .20 });
    haut(L, f, TORSE);
    ceint(L, "#C9304A", OR, 1.44, .41);
    col(L, "#246B48");
    return { t: M2(pli("#F0E8D8", 7), { bas: "#C9304A", hb: 3 }), r: [.155, .16, .15] };
  });


  addH("jj_velours", "Cape Velours Impérial", S1, L => {
    pant(L, pli("#2A1838", 8), { b: OR, bh: .28 });
    haut(L, pli("#F8F4EA", 7));
    veste(L, pli("#6A2278", 10), LONG, { a: v => 6 + v * 4, bord: OR, lb: 1.8, h: 72 });
    chaine(L, OR, 2.34, .41);
    ep(L, OR, .18);
    return { t: M2(pli("#6A2278", 7), { bas: OR, hb: 4 }), r: [.16, .17, .165] };
  });

  addH("jj_zebra", "Costume Zèbre Pop", S1, L => {
    const z = avecPlis((i, j) => Math.sin(i * .45 + Math.sin(j * .25) * 2.5) > .1 ? BLANC : NOIR);
    pant(L, z, { b: MAGENTA, bh: .22 });
    haut(L, pli(CYAN, 7));
    veste(L, z, VESTE, { a: v => 6 - v * 3, bord: MAGENTA, lb: 1.4 });
    revers(L, MAGENTA, 1.76, .41);
    return { t: M2(z, { bas: CYAN, hb: 2 }), r: [.155, .15, .145] };
  });

  /* ═══════════════════════════════════════════════════════════════════════
     COLLECTION 2 : NANA & PUNK-CHIC (15 tenues — Ai Yazawa / Vivienne Westwood)
     ═══════════════════════════════════════════════════════════════════════ */
  const S2 = "NANA & Punk-Chic";

  addH("na_osaki", "Rockstage Tartan", S2, L => {
    const tar = avecPlis(tartan("#B82438", NOIR, JAUNE));
    jupe(L, tar, 1.50, .82, .54, { cJambe: "#1E1E28", b: NOIR, bh: .48 });
    haut(L, cuir("#1A1A26", "#646E8C", "#0C0C14"), COURT);
    ceint(L, NOIR, ACIER, 1.48, .42);
    chaine(L, ACIER, 2.48, .35);
    boutons(L, ACIER, [[-.20, 2.26, .37], [.20, 2.26, .37]]);
    return { t: M2(cuir("#1A1A26", "#646E8C", "#0C0C14"), { bas: "#B82438", hb: 3 }), r: [.15, .15, .14] };
  });



  addH("na_hachi", "Manteau Fraise Retro", S2, L => {
    jupe(L, pli(CREME, 9), 1.46, .78, .54, { cJambe: "#F6DFC2", b: "#B83452", bh: .26 });
    haut(L, pli("#FFF6F8", 6));
    veste(L, pli("#E87498", 10), P5([[2.66, .24, .22], [2.48, .47, .35], [1.92, .43, .36], [1.34, .48, .42], [.76, .54, .48]]), { a: v => 3.5 - v * 2, bord: CREME, lb: 1.5, h: 64 });
    corps(L, laine(CREME), [[0, 2.76, 0, .27], [0, 2.58, .02, .38]], 10);
    boutons(L, CREME, [[0, 2.1, .39], [0, 1.8, .40], [0, 1.5, .42]]);
    return { t: M2(pli("#E87498", 7), { bas: CREME, hb: 4 }), r: [.16, .17, .165] };
  });

  addH("na_ren", "Blouson Clouté Bassiste", S2, L => {
    pant(L, pli("#1A1A26", 8), { b: "#12121A", bh: .36, r: [.165, .14, .13] });
    haut(L, pli("#9E2232", 7));
    veste(L, cuir("#1A1A26", "#646E8C", "#0C0C14"), VESTE, { a: v => 6 - v * 4, bord: ACIER, lb: 1.2 });
    revers(L, "#242436", 1.86, .41);
    chaine(L, ACIER, 2.46, .36);
    boutons(L, ACIER, [[-.22, 2.24, .39], [.22, 2.24, .39], [-.22, 1.98, .40], [.22, 1.98, .40]]);
    return { t: M2(cuir("#1A1A26", "#646E8C", "#0C0C14"), { bas: ACIER, hb: 2 }), r: [.155, .155, .14] };
  });

  addH("na_shin", "Cardigan Grunge Rayé", S2, L => {
    const f = avecPlis(raies("#2E2A42", "#5A4878", 8, 3, 1));
    pant(L, pli("#1E202E", 8), { b: NOIR, bh: .36 });
    haut(L, pli(BLANC, 7));
    veste(L, f, VESTE, { a: v => 6.5 - v * 2.5, bord: NOIR, lb: 1.4 });
    chaine(L, ACIER, 2.42, .38);
    return { t: M2(f, { bas: NOIR, hb: 3 }), r: [.155, .165, .155] };
  });

  addH("na_parakiss", "Robe ParaKiss Rubans", S2, L => {
    jambes(L, { h: .7, c: "#1E1E28", b: NOIR, bh: .34 });
    robe(L, pli("#242038", 11), [[1.52, .36, .31], [1.14, .54, .48], [.44, .68, .62]]);
    ceint(L, "#D63878", OR, 1.54, .38);
    col(L, "#F8F6FA", .10);
    boutons(L, "#D63878", [[0, 2.26, .36], [0, 2.02, .37], [0, 1.78, .37]]);
    return { t: M2(pli("#242038", 6), { bas: "#D63878", hb: 3 }), r: [.16, .17], court: .38 };
  });

  addH("na_leopard", "Manteau Rock Léopard", S2, L => {
    const leo = animal("#D8A658", "#3A2218", 12);
    pant(L, pli("#181822", 8), { b: "#12121A", bh: .34, r: [.165, .14, .13] });
    haut(L, pli("#181822", 7));
    veste(L, leo, LONG, { a: v => 6 + v * 3, bord: "#3A2218", lb: 1.5, h: 72 });
    return { t: M2(leo, { bas: "#3A2218", hb: 3 }), r: [.16, .17, .16] };
  });

  addH("na_bondage", "Pantalon Sanglé Punk", S2, L => {
    const f = avecPlis((i, j) => (j === 12 || j === 22) ? "#B82438" : "#1E1E2C", 32, 32, 6);
    pant(L, f, { b: NOIR, bh: .44 });
    haut(L, pli("#F4F0EA", 7));
    harnais(L, NOIR, ACIER);
    return { t: M2(pli("#F4F0EA", 6), { bas: NOIR, hb: 2 }), r: [.15, .16], court: .42 };
  });




  addH("na_tulle", "Blouson & Jupe Tulle", S2, L => {
    jupe(L, avecPlis((i, j) => j > 36 ? "#D63878" : "#221E32", 80, 44, 12), 1.50, .78, .58, { cJambe: "#1E1E28", b: NOIR, bh: .42 });
    haut(L, pli(BLANC, 6));
    veste(L, cuir("#1E1E2C", "#687494"), COURT, { a: v => 6 - v * 4, bord: ACIER, lb: 1.2 });
    return { t: M2(cuir("#1E1E2C", "#687494"), { bas: ACIER, hb: 2 }), r: [.15, .15, .14] };
  });

  addH("na_glam", "Combinaison Éclair Glam", S2, L => {
    const f = avecPlis((i, j) => { const x = i - 39.5; return Math.abs(x - (j < 24 ? j * .4 - 6 : (48 - j) * .4 - 6)) < 2.2 ? "#E8384A" : "#242A54"; });
    pant(L, pli("#242A54", 8), { b: "#E8384A", bh: .40, sem: OR });
    haut(L, f, TORSE);
    ceint(L, OR, "#E8384A", 1.44, .40);
    return { t: M2(pli("#242A54", 6), { bas: "#E8384A", hb: 3 }), r: [.15, .15, .14] };
  });


  /* ═══════════════════════════════════════════════════════════════════════
     COLLECTION 3 : HAUTE COUTURE & DÉFILÉ (16 tenues)
     ═══════════════════════════════════════════════════════════════════════ */
  const S3 = "Haute Couture & Défilé";

  addH("hc_tweed", "Tailleur Tweed Parisien", S3, (L, k) => {
    const tw = tweed(mel(k.tissu, BLANC, .45), BLANC, NOIR);
    jupe(L, tw, 1.48, .82, .50, { cJambe: k.peau, b: NOIR, bh: .16 });
    haut(L, pli(BLANC, 6));
    veste(L, tw, COURT, { a: v => 3.5 - v * 2, bord: NOIR, lb: 1.8 });
    boutons(L, OR, [[-.14, 2.18, .39], [.14, 2.18, .39], [-.14, 1.82, .40], [.14, 1.82, .40]]);
    return { t: M2(tw, { bas: NOIR, hb: 3 }), r: [.15, .155, .145] };
  });

  addH("hc_newlook", "Silhouette New Look", S3, (L, k) => {
    jupe(L, pli(NOIR, 12), 1.54, .46, .66, { cJambe: k.peau, b: NOIR, bh: .14 });
    haut(L, pli(CREME, 9), P5([[2.62, .20, .18], [2.46, .42, .30], [1.92, .34, .28], [1.54, .34, .28], [1.34, .44, .38]]));
    ceint(L, NOIR, OR, 1.56, .36);
    col(L, CREME, .10);
    return { t: M2(pli(CREME, 7), { bas: NOIR, hb: 2 }), r: [.145, .15, .135] };
  });


  addH("hc_schiaparelli", "Robe Serrure Dorée", S3, (L, k) => {
    jambes(L, { h: .4, c: k.peau, b: OR, bh: .14 });
    robe(L, pli("#181824", 11), [[1.52, .36, .31], [1.10, .48, .43], [.16, .58, .52]]);
    boutons(L, OR, [[0, 2.26, .37], [0, 2.14, .37]]);
    chaine(L, OR, 2.38, .38);
    ceint(L, OR, "#FFF3B0", 1.56, .38);
    return { t: M2(pli("#181824", 6), { bas: OR, hb: 3 }), r: [.14, .145, .135] };
  });

  addH("hc_rick", "Drapé Avant-Garde Noir", S3, L => {
    pant(L, pli("#1A1A22", 8), { b: BLANC, bh: .32, sem: NOIR });
    haut(L, pli("#2A2A34", 9), P5([[2.64, .22, .20], [2.46, .45, .33], [1.92, .42, .35], [1.20, .46, .40], [.82, .50, .44]]));
    echarpe(L, "#1A1A22", .95);
    return { t: M2(pli("#1A1A22", 7), { bas: "#3E3E4C", hb: 2 }), r: [.15, .145, .13] };
  });

  addH("hc_balmain", "Blazer Officier Or", S3, (L, k) => {
    const c = mel(k.tissu, NOIR, .35);
    pant(L, pli("#181824", 8), { b: "#12121A", bh: .24 });
    haut(L, pli("#181824", 6));
    veste(L, pli(c, 10), VESTE, { a: v => 4 - v * 2.5, bord: OR, lb: 1.5 });
    ep(L, OR, .19);
    boutons(L, OR, [2.22, 1.98, 1.74, 1.50].flatMap(y => [[-.15, y, .40], [.15, y, .40]]));
    return { t: M2(pli(c, 7), { bas: OR, hb: 3 }), r: [.16, .155, .14] };
  });

  addH("hc_miyake", "Plissé Sculptural", S3, (L, k) => {
    const c = k.tissu, pl = avecPlis((i, j) => i % 4 < 2 ? ombre(c, .16) : ombre(c, -.22), 80, 72, 16, .6);
    pant(L, pl, { b: NOIR, bh: .18, r: [.20, .19, .18] });
    haut(L, pl, P5([[2.66, .23, .21], [2.48, .48, .35], [1.92, .47, .39], [1.26, .48, .42]]));
    hautCol(L, c, 2.80, .24);
    return { t: M2(pl, { bas: ombre(c, -.25), hb: 2 }), r: [.17, .18, .17] };
  });

  addH("hc_yohji", "Manteau Asymétrique", S3, L => {
    pant(L, pli("#1A1A26", 8), { b: "#12121C", r: [.21, .20, .19] });
    haut(L, pli(BLANC, 7));
    veste(L, pli("#1E1E2C", 10), LONG, { a: v => 2 + v * 6, bord: "#4A4E66", lb: 1.4, h: 72 });
    echarpe(L, "#9E2232", 1.05);
    return { t: M2(pli("#1E1E2C", 7), { bas: "#4A4E66", hb: 3 }), r: [.165, .175, .165] };
  });

  addH("hc_cdg", "Déconstruit Pois Rouges", S3, L => {
    const f = pois("#1E1E2C", "#D63044", 2.6, 12);
    pant(L, pli("#1E1E2C", 8), { b: "#D63044", bh: .20 });
    haut(L, f, TORSE);
    col(L, BLANC, .10);
    return { t: M2(f, { bas: BLANC, hb: 3 }), r: [.16, .17, .155] };
  });

  addH("hc_mcqueen", "Redingote Épaules Royales", S3, L => {
    pant(L, pli("#1A1826", 8), { b: "#12101A", bh: .30 });
    haut(L, pli(BLANC, 7));
    veste(L, pli("#7A1A2E", 10), LONG, { a: v => 5 + v * 4, bord: OR, lb: 1.8, h: 72 });
    ep(L, "#7A1A2E", .22);
    revers(L, OR, 1.80, .41);
    return { t: M2(pli("#7A1A2E", 7), { bas: OR, hb: 4 }), r: [.165, .16, .15] };
  });

  addH("hc_mugler", "Corset Architecturé", S3, (L, k) => {
    pant(L, pli("#181824", 8), { b: "#12121A", bh: .22, r: [.17, .145, .135] });
    haut(L, (i, j) => Math.abs(i - 39.5) < 4 && j > 10 && j < 34 ? k.peau : pli("#1C1E30", 9)(i, j), TORSE);
    ep(L, "#2A2E46", .21);
    ceint(L, ACIER, BLANC, 1.50, .39);
    return { t: M2(pli("#1C1E30", 6), { bas: ACIER, hb: 2 }), r: [.155, .145, .13] };
  });



  addH("hc_versace", "Chemise Baroque Or", S3, L => {
    const bar = avecPlis((i, j) => (j < 6 || j > 42 || Math.abs(i % 16 - 8) < 2) ? OR : "#1A1826");
    pant(L, pli("#1A1826", 8), { b: "#14121E", bh: .20 });
    haut(L, bar, TORSE);
    ceint(L, "#1A1826", OR, 1.44, .41);
    col(L, OR, .09);
    return { t: M2(bar, { bas: OR, hb: 3 }), r: [.155, .165, .15] };
  });

  addH("hc_burberry", "Cape Tartan Camel", S3, L => {
    const tar = avecPlis(tartan("#D4B484", "#241E1C", "#B82434"));
    pant(L, pli("#241E1C", 8), { b: CUIR, bh: .30 });
    haut(L, pli("#241E1C", 7));
    veste(L, tar, LONG, { a: v => 5 + v * 3.5, bord: "#241E1C", lb: 1.5, h: 72 });
    ceint(L, "#241E1C", OR, 1.50, .43);
    return { t: M2(tar, { bas: "#241E1C", hb: 3 }), r: [.16, .165, .16] };
  });

  addH("hc_iris", "Sculpture Nébuleuse", S3, (L, k) => {
    const f = avecPlis((i, j) => (j % 6 < 2) ? BLANC : mel(k.tissu, AQUA, j / 72), 96, 80, 12);
    jambes(L, { h: .4, c: k.peau, b: BLANC, bh: .16 });
    robe(L, f, [[1.54, .36, .31], [1.14, .54, .48], [.22, .64, .58]]);
    ep(L, BLANC, .21);
    return { t: M2(f, { bas: BLANC, hb: 2 }), r: [.15, .16, .14] };
  });

  /* ═══════════════════════════════════════════════════════════════════════
     COLLECTION 4 : HARAJUKU & AVANT-GARDE (14 tenues)
     ═══════════════════════════════════════════════════════════════════════ */
  const S4 = "Harajuku & Avant-Garde";

  addH("hj_haori", "Haori Streetwear", S4, (L, k) => {
    const c = k.tissu;
    pant(L, pli("#1E202E", 8), { b: BLANC, bh: .20, sem: c, r: [.21, .195, .175] });
    haut(L, pli("#F6F4F0", 7));
    veste(L, avecPlis((i, j) => j > 52 ? OR : j > 48 ? BLANC : c), P5([[2.66, .24, .22], [2.48, .48, .35], [1.92, .46, .39], [1.20, .48, .42]]), { a: v => 7.5 + v * 2, bord: NOIR, lb: 1.8 });
    return { t: M2(pli(c, 7), { bas: OR, hb: 3 }), r: [.18, .22, .24] };
  });

  addH("hj_lolita", "Robe Gothic Lolita", S4, L => {
    jupe(L, avecPlis((i, j) => j > 37 ? BLANC : "#1C1828", 80, 44, 14), 1.54, .74, .64, { cJambe: BLANC, b: NOIR, bh: .24 });
    haut(L, (i, j) => Math.abs(i - 39.5) < 7 ? BLANC : pli("#1C1828", 8)(i, j), TORSE);
    col(L, BLANC, .11);
    ceint(L, "#8E2238", BLANC, 1.54, .39);
    boutons(L, BLANC, [[0, 2.24, .37], [0, 1.98, .38], [0, 1.74, .38]]);
    return { t: M2(pli("#1C1828", 6), { bas: BLANC, hb: 4 }), r: [.17, .175, .14] };
  });

  addH("hj_visualkei", "Manteau Visual Kei", S4, L => {
    pant(L, pli("#181624", 8), { b: "#100E18", bh: .44, r: [.165, .14, .13] });
    haut(L, pli("#8E1F34", 7));
    veste(L, pli("#1A1828", 10), LONG, { a: v => 5 + v * 4, bord: ACIER, lb: 1.4, h: 72 });
    harnais(L, "#1A1828", ACIER);
    hautCol(L, "#8E1F34", 2.86, .26);
    return { t: M2(pli("#1A1828", 7), { bas: ACIER, hb: 3 }), r: [.155, .16, .15] };
  });

  addH("hj_sukajan", "Bomber Sukajan", S4, (L, k) => {
    const c = k.tissu;
    pant(L, pli("#242838", 8), { b: BLANC, bh: .20, sem: "#C9304A" });
    haut(L, pli(BLANC, 6));
    veste(L, avecPlis((i, j) => (j > 16 && j < 28 && Math.abs(Math.abs(i - 39.5) - 14) < 5) ? OR : c), P5([[2.66, .24, .22], [2.48, .47, .35], [1.92, .45, .38], [1.34, .44, .38], [1.16, .42, .36]]), { a: v => 4 - v * 2.5, bord: OR, lb: 1.2 });
    corps(L, laine(ombre(c, -.35)), P5([[1.20, .43, .37], [1.08, .40, .35]]), 10);
    return { t: M2(pli("#F4EFE2", 6), { bas: ombre(c, -.35), hb: 4 }), r: [.16, .18, .15] };
  });


  addH("hj_decora", "Pull Decora Pastel", S4, L => {
    const f = avecPlis((i, j) => j < 16 ? "#F7A8C8" : j < 32 ? "#A8E6CF" : "#FFF099");
    jupe(L, pli("#A8C8F8", 10), 1.48, .82, .56, { cJambe: "#F7A8C8", b: BLANC, bh: .24, sem: "#A8E6CF" });
    haut(L, f, TORSE);
    col(L, BLANC, .10);
    return { t: M2(f, { bas: BLANC, hb: 3 }), r: [.16, .17, .16] };
  });


  addH("hj_preppy", "Gilet Sans Manches Tokyo", S4, (L, k) => {
    const c = k.tissu;
    pant(L, pli("#C8B89A", 8), { b: CUIR, bh: .20 });
    haut(L, (i, j) => j > 12 ? (i % 12 < 1 || j % 12 < 1 ? CREME : pli(c, 8)(i, j)) : pli(BLANC, 6)(i, j), TORSE);
    col(L, BLANC, .09);
    crav(L, ROUGE);
    return { t: M2(pli(BLANC, 7), { bas: c, hb: 2 }), r: [.15, .155, .145] };
  });

  addH("hj_sweet", "Robe Sweet Pastel", S4, (L, k) => {
    jupe(L, avecPlis((i, j) => j > 37 ? BLANC : "#F7C2D4", 80, 44, 14), 1.54, .76, .62, { cJambe: BLANC, b: "#E87A9E", bh: .22 });
    haut(L, pli("#FFF6F9", 7), TORSE);
    ceint(L, "#E87A9E", BLANC, 1.54, .38);
    col(L, "#F7C2D4", .10);
    return { t: M2(pli("#FFF6F9", 6), { bas: "#E87A9E", hb: 3 }), r: [.165, .17, .14] };
  });

  addH("hj_kimono_mod", "Kimono Moderne Court", S4, (L, k) => {
    const c = k.tissu;
    pant(L, pli("#1E1E2C", 8), { b: NOIR, bh: .28 });
    veste(L, avecPlis((i, j) => j > 48 ? OR : c), P5([[2.66, .24, .22], [2.48, .47, .35], [1.92, .44, .37], [1.26, .46, .40]]), { a: v => Math.max(0, 6 - v * 12), bord: BLANC, lb: 2.2 });
    ceint(L, "#C9304A", OR, 1.50, .43);
    return { t: M2(pli(c, 7), { bas: BLANC, hb: 3 }), r: [.17, .22, .26] };
  });


  addH("hj_velours_pastel", "Survêtement Velours Rose", S4, L => {
    pant(L, pli("#D87AA4", 9), { b: BLANC, bh: .18, r: [.19, .18, .19] });
    haut(L, (i, j) => Math.abs(i - 39.5) < .9 ? OR : pli("#D87AA4", 9)(i, j), COURT);
    ceint(L, "#A84A74", OR, 1.44, .40);
    return { t: M2(pli("#D87AA4", 7), { bas: OR, hb: 2 }), r: [.155, .165, .15] };
  });

  addH("hj_puffy", "Doudoune Courte Pop", S4, (L, k) => {
    const c = k.tissu;
    const mat = avecPlis((i, j) => j % 10 === 0 ? ombre(c, -.32) : j % 10 === 2 ? ombre(c, .18) : c);
    pant(L, pli("#242434", 8), { b: BLANC, bh: .22, sem: c });
    haut(L, mat, P5([[2.66, .24, .22], [2.48, .50, .38], [1.92, .48, .42], [1.34, .46, .40]]));
    hautCol(L, c, 2.82, .29);
    return { t: M2(mat, { bas: ombre(c, -.30), hb: 3 }), r: [.18, .20, .16] };
  });

  addH("hj_sailor_dark", "Uniforme Sailor Sombre", S4, L => {
    jupe(L, pli("#1E2034", 12), 1.50, .80, .56, { cJambe: "#1E2034", b: NOIR, bh: .24 });
    haut(L, pli("#1E2034", 8), TORSE);
    corps(L, pan(48, 12, (i, j) => j === 9 ? "#C9304A" : "#1E2034"), [[0, 2.66, 0, .26, .22], [0, 2.52, -.03, .48, .36], [0, 2.34, -.05, .50, .40]], 12, { mod: p => [p[0], p[1] - Math.max(0, p[2]) * .45, p[2]] });
    plaques(L, "#C9304A", COTES.map(s => [[[0, 2.28, .41], [s * .07, 2.12, .44], [s * .10, 1.96, .43]], [.03, .06, .01]]));
    return { t: M2(pli("#1E2034", 6), { bas: "#C9304A", hb: 3 }), r: [.15, .165, .15] };
  });

  /* ═══════════════════════════════════════════════════════════════════════
     COLLECTION 5 : STREETWEAR & TECHWEAR (14 tenues)
     ═══════════════════════════════════════════════════════════════════════ */
  const S5 = "Streetwear & Techwear";

  addH("st_techwear", "Techwear Cargo & Sangles", S5, L => {
    pant(L, (i, j) => j > 14 && j < 22 ? "#2E3240" : pli("#1C1E28", 8)(i, j, 32), { b: "#12141C", bh: .26, sem: "#E86A28", r: [.21, .19, .145] });
    haut(L, pli("#222634", 9), TORSE);
    harnais(L, "#14161E", "#E86A28");
    hautCol(L, "#1C1E28", 2.82, .26);
    return { t: M2(pli("#222634", 7), { bas: "#E86A28", hb: 2 }), r: [.16, .17, .145] };
  });

  addH("st_hoodie", "Hoodie Oversize Street", S5, (L, k) => {
    const c = k.tissu;
    pant(L, pli("#2A2C3A", 8), { b: BLANC, bh: .20, sem: c, r: [.21, .195, .16] });
    haut(L, (i, j) => j > 30 && j < 42 && Math.abs(i - 39.5) < 12 ? ombre(c, -.16) : j > 43 ? ombre(c, -.28) : pli(c, 9)(i, j), P5([[2.66, .24, .22], [2.48, .48, .36], [1.92, .47, .40], [1.30, .46, .40], [1.12, .43, .37]]));
    corps(L, drap(ombre(c, -.12)), [[0, 2.80, -.12, .30, .20], [0, 2.62, -.22, .46, .30], [0, 2.34, -.30, .30, .20]], 9, { haut: 1 });
    return { t: M2(pli(c, 7), { bas: ombre(c, -.28), hb: 4 }), r: [.17, .19, .155] };
  });


  addH("st_cargo_olive", "Cargo Utilitaire Olive", S5, L => {
    pant(L, pli("#4A583E", 8), { b: "#26221E", bh: .30, r: [.21, .19, .16] });
    haut(L, pli("#F0ECE4", 7));
    veste(L, pli("#3E4A34", 9), COURT, { a: v => 5 - v * 2.5, bord: "#283020", lb: 1.4 });
    ceint(L, "#26221E", OR, 1.44, .41);
    return { t: M2(pli("#F0ECE4", 6), { bas: "#3E4A34", hb: 2 }), r: [.15, .16], court: .45 };
  });

  addH("st_parka", "Parka Britpop", S5, L => {
    pant(L, pli("#2E384E", 8), { b: "#5A3A28", bh: .28 });
    haut(L, pli("#F4EFE6", 6));
    veste(L, pli("#3E5238", 10), P5([[2.66, .25, .23], [2.48, .48, .36], [1.90, .47, .40], [1.30, .50, .44], [.68, .54, .48]]), { a: v => 2 + v * 2, bord: "#2A3824", lb: 1.4, h: 68 });
    corps(L, laine("#D8C29C"), [[0, 2.82, -.06, .30, .24], [0, 2.62, -.12, .44, .32]], 10);
    return { t: M2(pli("#3E5238", 7), { bas: "#2A3824", hb: 3 }), r: [.165, .18, .165] };
  });

  addH("st_varsity_noir", "Varsity Cuir & Laine", S5, L => {
    pant(L, pli("#242432", 8), { b: BLANC, bh: .20, sem: NOIR });
    haut(L, pli(BLANC, 6));
    veste(L, pli("#1E1E2C", 9), VESTE, { a: v => 4 - v * 2.5, bord: BLANC, lb: 1.4 });
    corps(L, T(32, 6, t => t.tout((i, j) => j === 2 || j === 3 ? BLANC : "#1E1E2C")), P5([[1.20, .44, .38], [1.08, .41, .36]]), 10);
    return { t: M2(cuir("#2C2E3E", "#7A84A2"), { bas: BLANC, hb: 3 }), r: [.16, .175, .15] };
  });

  addH("st_anorak", "Anorak Colorblock", S5, (L, k) => {
    const c = k.tissu;
    const f = avecPlis((i, j) => j < 18 ? c : j < 22 ? BLANC : j < 34 ? "#242A42" : "#E86A38");
    pant(L, pli("#242A42", 8), { b: BLANC, bh: .20, sem: "#E86A38" });
    haut(L, f, P5([[2.66, .24, .22], [2.48, .48, .36], [1.92, .46, .39], [1.30, .46, .40]]));
    hautCol(L, c, 2.80, .26);
    return { t: M2(f, { bas: "#242A42", hb: 3 }), r: [.165, .18, .155] };
  });

  addH("st_denim_total", "Total Look Denim", S5, L => {
    pant(L, pli("#3A5B92", 9), { b: "#9A6438", bh: .28 });
    haut(L, pli(BLANC, 6));
    veste(L, pli("#4A6EA8", 9), VESTE, { a: v => 5.5 - v * 3, bord: JAUNE, lb: 1.0 });
    col(L, "#4A6EA8");
    boutons(L, OR, [[-.18, 2.16, .39], [.18, 2.16, .39], [-.18, 1.84, .40], [.18, 1.84, .40]]);
    return { t: M2(pli("#4A6EA8", 7), { bas: "#2E4A7A", hb: 3 }), r: [.155, .165, .15] };
  });


  addH("st_basket", "Tenue Streetball", S5, (L, k) => {
    const c = k.tissu;
    jambes(L, { x: .18, h: .92, r: .12, c: k.peau, b: BLANC, bh: .24, sem: c });
    const b = corps(L, pan(48, 20, pli("#1E2030", 7)), P5([[1.44, .39, .34], [1.22, .41, .36], [1.06, .34, .30]]), 10, { bas: 1 });
    COTES.forEach(s => L.push(new Piece(pan(24, 20, (i, j) => j > 16 ? c : pli("#1E2030", 6)(i, j)), { os: s < 0 ? "jambeG" : "jambeD", pli: [.62, .13], soude: b }).tour([[s * .175, 1.24, 0, .195], [s * .185, .80, 0, .19]], 9, { bas: 1 })));
    haut(L, (i, j) => j > 18 && j < 26 ? c : pli(BLANC, 7)(i, j), TORSE);
    return { t: M2(pli(BLANC, 6), { bas: c, hb: 2 }), r: [.15, .16], court: .32 };
  });



  addH("st_oversize_tee", "T-Shirt Oversize Graphic", S5, (L, k) => {
    const c = k.tissu;
    pant(L, pli("#262834", 8), { b: BLANC, bh: .18, r: [.21, .20, .18] });
    haut(L, T(80, 48, t => { t.tout(pli("#1E1E2C", 8)); t.r(28, 14, 24, 14, c).r(32, 18, 16, 6, BLANC); }), P5([[2.64, .22, .20], [2.46, .46, .34], [1.92, .45, .37], [1.26, .46, .39]]));
    return { t: M2(pli("#1E1E2C", 6), { bas: c, hb: 2 }), r: [.17, .19], court: .52 };
  });


  /* ═══════════════════════════════════════════════════════════════════════
     COLLECTION 6 : EDITORIAL & CHIC (14 tenues)
     ═══════════════════════════════════════════════════════════════════════ */
  const S6 = "Editorial & Chic";

  addH("ed_camel", "Quiet Luxury Camel", S6, L => {
    pant(L, pli("#EFE8DA", 9), { b: "#8A6240", bh: .18, r: [.19, .175, .165] });
    haut(L, pli("#F8F4EC", 7));
    veste(L, pli("#C8A276", 10), LONG, { a: v => 5 + v * 3, bord: "#A88258", lb: 1.4, h: 72 });
    revers(L, "#D6B288", 1.82, .41);
    ceint(L, "#A88258", OR, 1.48, .42);
    return { t: M2(pli("#C8A276", 7), { bas: "#A88258", hb: 3 }), r: [.155, .165, .155] };
  });

  addH("ed_oldmoney", "Old Money Cachemire", S6, L => {
    pant(L, pli("#F2ECE0", 9), { b: "#5A3A28", bh: .18, r: [.19, .17, .16] });
    haut(L, pli("#243658", 8), TORSE);
    /* Pull noué sur les épaules */
    corps(L, laine("#EFE8DA"), [[0, 2.66, 0, .26, .22], [0, 2.48, .01, .47, .35], [0, 2.30, .01, .46, .36]], 12);
    plaques(L, "#EFE8DA", COTES.map(s => [[[s * .14, 2.44, .36], [s * .06, 2.16, .40], [s * .08, 1.92, .39]], [.05, .06, .04]]));
    ceint(L, "#5A3A28", OR, 1.42, .40);
    return { t: M2(pli("#243658", 7), { bas: "#1A2844", hb: 3 }), r: [.155, .16, .145] };
  });

  addH("ed_parisien", "Chic Parisien Marinière", S6, L => {
    pant(L, pli("#242636", 8), { b: "#181822", bh: .16, r: [.18, .155, .145] });
    haut(L, avecPlis(raies(BLANC, MARINE, 6, 2, 1)));
    veste(L, pli("#1E2030", 10), VESTE, { a: v => 6.5 - v * 3.5, bord: "#343850", lb: 1.2 });
    revers(L, "#282C42", 1.76, .41);
    return { t: M2(pli("#1E2030", 7), { bas: BLANC, hb: 2 }), r: [.155, .15, .145] };
  });



  addH("ed_safari", "Saharienne Chic", S6, L => {
    pant(L, pli("#D8C6A4", 9), { b: "#6E4A30", bh: .22 });
    haut(L, (i, j) => (j > 14 && j < 24 && Math.abs(Math.abs(i - 39.5) - 10) < 4) ? "#B8A27E" : pli("#CCB892", 9)(i, j), TORSE);
    ceint(L, "#6E4A30", OR, 1.48, .41);
    col(L, "#CCB892");
    return { t: M2(pli("#CCB892", 7), { bas: "#A8926E", hb: 2 }), r: [.155, .16], court: .52 };
  });

  addH("ed_ski", "Ski Couture Alpin", S6, L => {
    pant(L, (i, j) => Math.abs(i - 8) < 1.5 || Math.abs(i - 24) < 1.5 ? "#C9304A" : pli("#F4F6FA", 8)(i, j, 32), { b: "#242838", bh: .32, sem: "#C9304A" });
    haut(L, (i, j) => j > 16 && j < 24 ? "#C9304A" : j >= 24 && j < 28 ? MARINE : pli("#F4F6FA", 8)(i, j), P5([[2.66, .24, .22], [2.48, .48, .36], [1.92, .46, .39], [1.34, .45, .39]]));
    hautCol(L, MARINE, 2.82, .27);
    return { t: M2(pli("#F4F6FA", 7), { bas: MARINE, hb: 3 }), r: [.17, .185, .16] };
  });





  addH("ed_satin", "Robe Satin Champagne", S6, (L, k) => {
    jambes(L, { h: .4, c: k.peau, b: OR, bh: .14 });
    robe(L, pli("#F0DFC2", 12), [[1.52, .35, .30], [1.14, .48, .43], [.20, .58, .53]]);
    ceint(L, OR, "#FFF6D0", 1.56, .37);
    return { t: M2(pli("#F0DFC2", 6), { bas: OR, hb: 2 }), r: [.14, .145], court: .26 };
  });

  addH("ed_art_deco", "Gala Art Déco Or", S6, (L, k) => {
    const dec = avecPlis((i, j) => (Math.abs((i % 16) - 8) === (j % 8) || j > 72) ? OR : "#1A1828", 96, 80, 10);
    jambes(L, { h: .4, c: k.peau, b: OR, bh: .14 });
    robe(L, dec, [[1.50, .38, .33], [1.10, .46, .41], [.28, .54, .48]]);
    ceint(L, OR, "#FFF3B0", 1.46, .40);
    return { t: M2(pli("#1A1828", 6), { bas: OR, hb: 3 }), r: [.14, .145], court: .28 };
  });

  addH("ed_monochrome", "Monochrome Crème Studio", S6, L => {
    pant(L, pli("#EFECE4", 9), { b: "#D6CFC0", bh: .18, r: [.195, .18, .17] });
    haut(L, pli("#F8F6F0", 8), TORSE);
    hautCol(L, "#F8F6F0", 2.82, .24);
    ceint(L, "#B89A78", OR, 1.44, .40);
    return { t: M2(pli("#F8F6F0", 7), { bas: "#D6CFC0", hb: 3 }), r: [.155, .165, .15] };
  });

  /* ═══════════════════════════════════════════════════════════════════════
     REFONTE AUDIT #3 ULTRA-STRICT — 27 GAGNANTES DU TOURNOI V1 / V2 / V3
     + 4 améliorations systémiques (cape, cargoPoches, denim)
     ═══════════════════════════════════════════════════════════════════════ */
  Object.assign(HABITS, {
    /* 1. hc_iris (Gagnante V2) */
    hc_iris: L => {
      const f = (i, j) => {
        const x = Math.abs(i - 47.5) / 48, v = j / 80, rib = Math.sin((x * 5 - v * 3) * Math.PI);
        return rib > .68 ? "#C8E8FF" : mel("#161E3A", "#3B70A8", (rib + 1) * .35 + (1 - v) * .25);
      };
      jambes(L, { h: .85, c: "#161E3A", b: "#161E3A", bh: .20, r: .115 });
      robe(L, f, [[1.44, .32, .27], [.98, .44, .38], [.40, .54, .46]], { buste: CORSET.slice(0, 4) });
      COTES.forEach(s => plaques(L, "#B8E0FF", [[[[s * .16, 2.46, -.18], [s * .62, 2.74, -.26], [s * .66, 2.26, -.20], [s * .48, 1.80, -.16]], [.03, .11, .09, .04]]]));
      ceint(L, "#D8F0FF", "#3B70A8", 1.56, .35);
      return { t: M2(satin("#1E2C52", "#B8E0FF")), r: [.13, .125, .115] };
    },
    /* 2. jj_zebra (Gagnante V2) */
    jj_zebra: L => {
      const zeb = (i, j) => Math.sin(i * .24 + Math.sin(j * .16) * 1.8) > .12 ? CREME : NOIR;
      pant(L, pli(NOIR, 8), { b: NOIR, bh: .24, sem: OR });
      haut(L, pli(NOIR, 7));
      veste(L, avecPlis(zeb, 80, 72, 6, .45), LONG, { a: v => 5 + v * 2.5, bord: NOIR, lb: 1.5, h: 72 });
      hautCol(L, NOIR, 2.86, .27);
      chaine(L, OR, 2.36, .40);
      ceint(L, NOIR, OR, 1.44, .42);
      return { t: M2(avecPlis(zeb, 32, 28, 4, .35), { bas: NOIR, hb: 3 }), r: [.16, .16, .15] };
    },
    /* 3. hc_mugler (Gagnante V1) */
    hc_mugler: (L, k) => {
      pant(L, cuir(NOIR, "#4A5470"), { b: NOIR, bh: .24, r: [.17, .14, .125] });
      NUE(L, k);
      const bust = P5([[2.52, .48, .33], [2.24, .44, .34], [1.86, .30, .25], [1.54, .32, .27], [1.20, .52, .42]]);
      corps(L, pan(80, 56, (i, j) => {
        const x = Math.abs(i - 39.5);
        if (j < 20 && x < (20 - j) * .72) return null;
        if (j < 22 && Math.abs(x - (20 - j) * .72) < 1.8) return ACIER;
        return cuir(NOIR, "#586280")(i, j);
      }), bust, 12, { bas: 1, p: { deux: 1 } });
      COTES.forEach(s => plaques(L, NOIR, [[[[s * .26, 2.58, .02], [s * .54, 2.64, .02], [s * .48, 2.46, .04]], [.05, .07, .04]]]));
      ceint(L, ACIER, NOIR, 1.84, .33);
      return { t: M2(cuir(NOIR, "#586280")), r: [.14, .135, .12] };
    },
    /* 4. st_oversize_tee (Gagnante V2) */
    st_oversize_tee: L => {
      pant(L, pli("#2C2E3C", 8), { b: CREME, bh: .18, r: [.21, .20, .19], sem: NOIR });
      cargoPoches(L, "#2C2E3C", "#2C2E3C");
      const R = P5([[2.64, .22, .20], [2.46, .47, .35], [1.92, .45, .37], [1.34, .46, .39]]);
      haut(L, (i, j) => {
        const x = i - 39.5, y = j - 22;
        if (Math.hypot(x, y + 3) < 6) return "#E85648";
        if (Math.abs(x) < 12 && y > 0 && y < 10) {
          const w = Math.sin(x * .42) * 2.5 + 4;
          return y > w ? MARINE : (y > w - 2 ? AQUA : CREME);
        }
        return pli(CREME, 6)(i, j);
      }, R);
      return { t: M2(pli(CREME, 5)), r: [.17, .17, .16], court: 1 };
    },
    /* 5. na_glam (Gagnante V1) */
    na_glam: (L, k) => {
      pant(L, velours(NUIT), { b: ROUGE, bh: .26, r: [.18, .15, .19], sem: OR });
      NUE(L, k);
      haut(L, (i, j) => {
        const x = Math.abs(i - 39.5);
        if (j < 18 && x < (18 - j) * .65) return null;
        const bx = (j < 24 ? (24 - j) * .6 - 4 : (24 - j) * .6 + 4), d = Math.abs((i - 39.5) - bx);
        if (j > 12 && j < 42 && d < 2.8) return ROUGE;
        if (j > 12 && j < 42 && d < 4.4) return OR;
        return velours(NUIT)(i, j);
      }, TORSE, { p: { deux: 1 } });
      ep(L, OR, .16);
      ceint(L, ROUGE, OR, 1.44, .41);
      return { t: M2(velours(NUIT), { bas: OR, hb: 3 }), r: [.145, .145, .135] };
    },
    /* 6. hc_rick (Gagnante V2) */
    hc_rick: L => {
      pant(L, pli("#181822", 8), { b: "#14141C", bh: .28, r: [.21, .16, .145], sem: BLANC });
      haut(L, pli("#14141C", 7));
      veste(L, pli("#464A5C", 9), LONG, { a: v => 9 - v * 5, bord: "#222430", lb: 1.4, h: 72 });
      hautCol(L, "#464A5C", 2.90, .30);
      ceint(L, "#14141C", ACIER, 1.46, .42);
      return { t: M2(pli("#181822", 6)), r: [.15, .145, .135] };
    },
    /* 7. jj_rohan (Gagnante V1) */
    jj_rohan: (L, k) => {
      pant(L, pli("#2A2838", 8), { b: VERT, bh: .22, yHaut: 1.38 });
      NUE(L, k);
      haut(L, pli(CREME, 6), CROP);
      veste(L, pli("#3E9A68", 8), P5([[2.64, .22, .20], [2.46, .45, .34], [2.04, .42, .35], [1.78, .40, .34]]), { a: v => 5.5 - v * 1.5, bord: "#1E4D36", lb: 1.4, h: 38 });
      ceint(L, "#1E4D36", OR, 1.36, .39);
      return { t: M2(pli("#3E9A68", 6), { bas: CREME, hb: 3 }), r: [.15, .155, .14] };
    },
    /* 8. na_bondage (Gagnante V3) */
    na_bondage: L => {
      const f = (i, j) => {
        if ((j > 12 && j < 16) || (j > 28 && j < 32)) return CREME;
        if (Math.abs(i - 24) < 1.8) return ACIER;
        return pli("#1A1A26", 7)(i, j);
      };
      pant(L, f, { b: NOIR, bh: .30, sem: ACIER });
      haut(L, cuir("#1A1A26", "#4E5670"));
      harnais(L, ROUGE, ACIER);
      chaine(L, ACIER, 2.32, .41);
      return { t: M2(cuir("#1A1A26", "#4E5670"), { bas: CREME, hb: 3 }), r: [.15, .15, .14] };
    },
    /* 9. jj_vento (Gagnante V1) */
    jj_vento: (L, k) => {
      pant(L, pli("#D84A86", 8), { b: "#262038", bh: .20, r: [.18, .155, .15] });
      NUE(L, k);
      const R = P5([[2.64, .22, .20], [2.46, .46, .34], [1.90, .38, .32], [1.46, .40, .34], [1.14, .47, .40]]);
      corps(L, pan(80, 56, (i, j) => {
        const x = (i - 39.5) / 8.5, y = -(j - 21) / 8.5;
        const heart = Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y;
        if (heart < 0 && j > 8 && j < 32) return null;
        if (heart < .38 && j > 7 && j < 33) return OR;
        if (j > 52) return OR;
        return pli("#D84A86", 8)(i, j);
      }), R, 12, { bas: 1, p: { deux: 1 } });
      hautCol(L, "#D84A86", 2.82, .25);
      boutons(L, "#2458A8", [[-.22, 2.34, .37], [.22, 2.34, .37], [0, 1.44, .41]]);
      ceint(L, OR, "#2458A8", 1.44, .41);
      return { t: M2(pli("#D84A86", 6), { bas: OR, hb: 3 }), r: [.155, .155, .145] };
    },
    /* 10. jj_stone (Gagnante V1) */
    jj_stone: (L, k) => {
      pant(L, (i, j) => (Math.abs(i - 12) < 2.2 || Math.abs(i - 36) < 2.2) ? "#8CF048" : pli("#1C2234", 7)(i, j), { b: "#161A28", bh: .22, sem: "#8CF048" });
      NUE(L, k);
      haut(L, (i, j) => {
        const dx = Math.abs(i - 39.5), dy = j - 22;
        if (j < 10 && dx < 12) return null;
        const wing1 = Math.hypot((dx - 6) * .9, (dy + 4) * 1.1) < 5.5;
        const wing2 = Math.hypot((dx - 5) * 1.1, (dy - 4) * 1.2) < 4.2;
        if (dx < 1.5 && Math.abs(dy) < 7) return NOIR;
        if (wing1 || wing2) return "#8CF048";
        return pli("#1C2234", 7)(i, j);
      }, TORSE, { p: { deux: 1 } });
      ceint(L, "#8CF048", NOIR, 1.44, .41);
      return { t: M2(pli("#1C2234", 5), { bas: "#8CF048", hb: 3 }), r: [.14, .14, .13], court: 1 };
    },
    /* 11. hj_sukajan (Gagnante V1) */
    hj_sukajan: L => {
      pant(L, denim("#243048"), { b: NOIR, bh: .20 });
      haut(L, pli(CREME, 6));
      const R = P5([[2.64, .22, .20], [2.46, .48, .36], [1.92, .47, .39], [1.50, .40, .34]]);
      veste(L, (i, j) => {
        if (j > 42) return j % 3 === 0 ? OR : BORDEAUX;
        const dx = Math.abs(i - 39.5) - 16, dy = j - 20, r = Math.hypot(dx, dy);
        if (r < 5.5 && r > 3.6) return OR;
        if (r < 2.6) return CREME;
        return satin(BORDEAUX, "#D86880")(i, j);
      }, R, { a: v => 2.5, bord: CREME, lb: 1.4, h: 48 });
      return { t: M2((i, j) => (Math.abs(i - 16) < 2.2 ? BORDEAUX : satin(CREME)(i, j)), { bas: BORDEAUX, hb: 4 }), r: [.165, .17, .15] };
    },
    /* 12. hc_schiaparelli (Gagnante V3) */
    hc_schiaparelli: L => {
      jambes(L, { h: .85, c: NOIR, b: "#E82880", bh: .18, r: .115 });
      robe(L, velours(NOIR), [[1.42, .35, .30], [.94, .48, .42], [.42, .54, .48]]);
      plaques(L, OR, [[[[0, 2.34, .37], [0, 2.18, .39], [0, 1.96, .40]], [.09, .045, .08]]]);
      echarpe(L, "#E82880", 1.05);
      ceint(L, OR, "#E82880", 1.48, .39);
      return { t: M2(velours(NOIR), { bas: OR, hb: 3 }), r: [.135, .13, .12] };
    },
    /* 13. hc_miyake (Gagnante V1) */
    hc_miyake: L => {
      const acc = c => (i, j) => ombre(c, Math.sin(i * .78) * .16 - (j / 64) * .08);
      pant(L, acc(CREME), { b: "#3A2C26", bh: .18, r: [.22, .22, .21] });
      const R = P5([[2.64, .24, .22], [2.46, .52, .38], [2.00, .56, .44], [1.56, .52, .42], [1.22, .42, .36]]);
      haut(L, acc("#C85A3A"), R);
      hautCol(L, "#C85A3A", 2.82, .25);
      return { t: M2(acc("#C85A3A")), r: [.17, .175, .145] };
    },
    /* 14. hc_cdg (Gagnante V2) */
    hc_cdg: L => {
      jambes(L, { h: .9, c: NOIR, b: NOIR, bh: .20, r: .115, sem: ROUGE });
      robe(L, (i, j) => {
        const x = (i - 47.5) / 6, y = -(j - 26) / 6;
        if (Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y < 0 && j > 16 && j < 36) return "#E0283E";
        return pli(NOIR, 7)(i, j);
      }, [[1.50, .44, .36], [1.14, .68, .54], [.72, .56, .48]]);
      corps(L, drap(BLANC, { d: .04 }), [[0, 2.64, 0, .23, .21], [0, 2.50, .02, .40, .32]], 12);
      return { t: M2(pli(NOIR, 6), { bas: BLANC, hb: 3 }), r: [.16, .165, .14] };
    },
    /* 15. ed_oldmoney (Gagnante V1) */
    ed_oldmoney: L => {
      pant(L, pli(CREME, 7), { b: CUIR, bh: .18 });
      haut(L, pli(MARINE, 7));
      corps(L, laine(CREME), [[0, 2.64, -.02, .30, .24], [0, 2.52, -.01, .45, .33], [0, 2.38, -.03, .42, .31]], 12);
      plaques(L, CREME, [
        [[[-.22, 2.48, .32], [-.06, 2.28, .38], [.08, 2.12, .38]], [.055, .055, .045]],
        [[[.22, 2.48, .32], [.06, 2.28, .38], [-.08, 2.12, .38]], [.055, .055, .045]]
      ]);
      ceint(L, CUIR, OR, 1.44, .40);
      return { t: M2(pli(MARINE, 6)), r: [.15, .15, .14] };
    },
    /* 16. jj_gucci (Gagnante V2) */
    jj_gucci: L => {
      pant(L, pli(CREME, 7), { b: BORDEAUX, bh: .22 });
      haut(L, satin(CREME));
      veste(L, (i, j) => (j > 56 ? (j > 62 ? VERT : ROUGE) : pli(VERT, 8)(i, j)), LONG, { a: v => 5 + v * 2, bord: OR, lb: 1.3, h: 72 });
      crav(L, ROUGE, .37);
      ceint(L, BORDEAUX, OR, 1.44, .41);
      return { t: M2(pli(VERT, 6), { bas: OR, hb: 3 }), r: [.155, .16, .145] };
    },
    /* 17. hj_velours_pastel (Gagnante V2) */
    hj_velours_pastel: L => {
      pant(L, velours("#A88CE0"), { b: BLANC, bh: .18, r: [.185, .165, .21] });
      haut(L, pli(BLANC, 6), COURT);
      veste(L, velours("#A88CE0"), COURT, { a: v => 5, bord: BLANC, lb: 1.4, h: 48 });
      ceint(L, BLANC, ACIER, 1.46, .40);
      return { t: M2(velours("#A88CE0"), { bas: BLANC, hb: 3 }), r: [.15, .155, .14] };
    },
    /* 18. ed_safari (Gagnante V1) */
    ed_safari: L => {
      pant(L, pli("#C4AE86", 7), { b: CUIR, bh: .22 });
      cargoPoches(L, "#C4AE86", CUIR);
      haut(L, pli("#4A3226", 6));
      veste(L, (i, j) => {
        const x = Math.abs(i - 39.5);
        if ((j > 16 && j < 26 && x > 10 && x < 20) || (j > 36 && j < 48 && x > 10 && x < 21)) return ombre(SABLE, -.16);
        return pli(SABLE, 7)(i, j);
      }, VESTE, { a: v => 4.5, bord: "#8E7854", lb: 1.2 });
      ceint(L, CUIR, OR, 1.46, .42);
      return { t: M2(pli(SABLE, 6), { bas: CUIR, hb: 2 }), r: [.15, .15, .14] };
    },
    /* 19. ed_monochrome (Gagnante V1) */
    ed_monochrome: L => {
      pant(L, pli("#EAE2D4", 6), { b: "#9A7A5A", bh: .20, r: [.20, .19, .18] });
      haut(L, laine("#DDD2C0"));
      veste(L, satin(CREME, BLANC), LONG, { a: v => 5 + v * 2.5, bord: "#C8BBA6", lb: 1.3, h: 72 });
      hautCol(L, "#DDD2C0", 2.82, .25);
      ceint(L, "#9A7A5A", OR, 1.46, .42);
      return { t: M2(satin(CREME, BLANC)), r: [.155, .16, .15] };
    },
    /* 20. na_shin (Gagnante V1) */
    na_shin: L => {
      pant(L, pli("#1E1E28", 8), { b: NOIR, bh: .26, sem: ACIER });
      haut(L, pli("#181822", 6));
      const f = avecPlis((i, j) => (Math.floor(j / 5) % 2 ? "#B8A4E0" : "#1E1E2C"), 80, 64, 6, .4);
      veste(L, f, P5([[2.64, .23, .21], [2.46, .48, .36], [1.90, .46, .38], [1.34, .48, .40], [1.02, .48, .40]]), { a: v => 6, bord: "#1E1E2C", lb: 1.4 });
      chaine(L, ACIER, 2.32, .40);
      ceint(L, NOIR, ACIER, 1.44, .42);
      return { t: M2(f), r: [.165, .17, .15] };
    },
    /* 21. jj_zip (Gagnante V1) */
    jj_zip: L => {
      const f = avecPlis((i, j) => {
        const a = (i + (Math.floor(j / 14) % 2) * 7) % 14 - 7, b = j % 14 - 7;
        return (Math.hypot(a * 1.3, b) < 2.3 || (Math.abs(a) < 1.2 && b > 0 && b < 4)) ? NOIR : BLANC;
      }, 80, 64, 6, .4);
      pant(L, f, { b: NOIR, bh: .20 });
      haut(L, (i, j) => ((Math.floor(i / 2) + Math.floor(j / 2)) % 2 ? "#222436" : "#444864"));
      veste(L, f, VESTE, { a: v => Math.max(1.5, 8 - v * 9), bord: OR, lb: 1.6 });
      boutons(L, OR, [[0, 2.02, .40], [0, 1.74, .41], [0, 1.46, .42]]);
      return { t: M2(f, { bas: OR, hb: 3 }), r: [.155, .155, .145] };
    },
    /* 22. jj_emeraude (Gagnante V1) */
    jj_emeraude: L => {
      pant(L, pli("#144234", 8), { b: "#102820", bh: .24, sem: OR });
      haut(L, (i, j) => ((Math.floor(i / 6) + Math.floor(j / 6)) % 2 ? "#48F0B0" : "#185A46"));
      cape(L, pli(EMERAUDE, 8), .76, OR);
      echarpe(L, CREME, 1.24);
      ceint(L, OR, "#48F0B0", 1.46, .42);
      return { t: M2(pli(EMERAUDE, 6), { bas: OR, hb: 3 }), r: [.155, .16, .145] };
    },
    /* 23. hj_preppy (Gagnante V1) */
    hj_preppy: L => {
      jupe(L, tartanPro(MARINE, BORDEAUX, CREME, 14), 1.50, .82, .56, { cJambe: CREME, b: CUIR, bh: .20 });
      haut(L, (i, j) => {
        const x = Math.abs(i - 39.5);
        if (j < 13 && x < (13 - j) * .72) return BLANC;
        const a = Math.abs((i % 16) - 8), b = Math.abs((j % 16) - 8);
        return (a + b < 5) ? BORDEAUX : (Math.abs(a + b - 7) < 1.2 ? CREME : MARINE);
      }, COURT);
      crav(L, BORDEAUX, .37);
      return { t: M2(pli(BLANC, 5), { bas: MARINE, hb: 2 }), r: [.14, .14, .13] };
    },
    /* 24. hc_versace (Gagnante V1) */
    hc_versace: L => {
      pant(L, satin(NOIR, "#444864"), { b: NOIR, bh: .18, sem: OR });
      haut(L, (i, j) => {
        const x = Math.abs(i - 39.5);
        if (j > 38 && j < 46) return ((Math.floor(i / 4) + (j > 41 ? 1 : 0)) % 2 === 0 || j === 39 || j === 45) ? OR : NOIR;
        const r = Math.hypot(x, j - 22);
        if (r < 7.5 && r > 5.5) return OR;
        if (r < 4) return mel(OR, "#FFF2C8", .35);
        return satin(NOIR, "#484C68")(i, j);
      });
      ceint(L, NOIR, OR, 1.44, .41);
      chaine(L, OR, 2.34, .40);
      return { t: M2(satin(NOIR, "#484C68"), { bas: OR, hb: 4 }), r: [.15, .15, .14] };
    },
    /* 25. hc_tweed (Gagnante V1) */
    hc_tweed: L => {
      const f = tweed("#EAE4DA", "#C4BCAE", "#3A3A46");
      jupe(L, f, 1.50, .82, .52, { cJambe: "#F2D8BE", b: NOIR, bh: .16 });
      haut(L, satin(BLANC));
      veste(L, (i, j) => {
        const x = Math.abs(i - 39.5);
        if ((j > 16 && j < 23 && x > 11 && x < 20) || (j > 34 && j < 42 && x > 11 && x < 20)) return j === 17 || j === 35 ? NOIR : ombre("#EAE4DA", -.10);
        return f(i, j);
      }, COURT, { a: v => 4.5, bord: NOIR, lb: 1.5, h: 48 });
      chaine(L, CREME, 2.34, .40);
      boutons(L, OR, [[-.14, 2.24, .38], [.14, 2.24, .38], [-.14, 1.92, .39], [.14, 1.92, .39]]);
      return { t: M2(f, { bas: NOIR, hb: 3 }), r: [.15, .15, .14] };
    },
    /* 26. ed_satin (Gagnante V2) */
    ed_satin: L => {
      jambes(L, { h: .85, c: "#C8B090", b: "#B89860", bh: .16, r: .115 });
      robe(L, satin("#E4CCA8", "#FFFDF6"), [[1.44, .35, .30], [.94, .46, .40], [.42, .52, .46]]);
      echarpe(L, "#FAF4EA", 1.18);
      ceint(L, OR, CREME, 1.50, .37);
      return { t: M2(satin("#E4CCA8", "#FFFDF6")), r: [.135, .13, .12] };
    },
    /* 27. ed_art_deco (Gagnante V1) */
    ed_art_deco: L => {
      jambes(L, { h: .95, c: "#1E1E2A", b: OR, bh: .18, r: .115 });
      robe(L, (i, j) => {
        const x = Math.abs(i - 47.5);
        if (j > 68) return (Math.floor(i / 3) % 2 ? OR : NOIR);
        const chev = Math.abs(((j + Math.floor(x * .9)) % 18) - 9);
        if (chev < 1.8) return OR;
        return satin(NOIR, "#444864")(i, j);
      }, [[1.46, .37, .32], [1.02, .42, .37], [.64, .46, .41]]);
      chaine(L, CREME, 2.26, .40);
      return { t: M2(satin(NOIR, "#444864"), { bas: OR, hb: 3 }), r: [.135, .13, .12], court: 1 };
    },
    /* Bonus systémiques (cape, cargoPoches, denim) */
    hc_burberry: L => {
      pant(L, pli(NOIR, 8), { b: NOIR, bh: .22 });
      haut(L, pli(NOIR, 7));
      cape(L, tartanPro("#D8C094", "#242028", ROUGE, 16), .72, "#242028");
      ceint(L, NOIR, OR, 1.44, .42);
      return { t: M2(pli(NOIR, 6)), r: [.15, .15, .14] };
    },
    jj_velours: L => {
      pant(L, velours(VIOLET), { b: OR, bh: .24 });
      haut(L, satin(CREME));
      cape(L, velours(VIOLET), .64, OR);
      ep(L, OR, .16);
      chaine(L, OR, 2.34, .40);
      ceint(L, OR, VIOLET, 1.44, .42);
      return { t: M2(velours(VIOLET), { bas: OR, hb: 3 }), r: [.155, .155, .145] };
    },
    st_cargo_olive: L => {
      pant(L, pli("#5E6B48", 8), { b: "#262820", bh: .24, r: [.21, .195, .18] });
      cargoPoches(L, "#5E6B48", NOIR);
      haut(L, pli(CREME, 6));
      veste(L, (i, j) => {
        const x = Math.abs(i - 39.5);
        return (j > 18 && j < 28 && x > 10 && x < 20) ? ombre("#5E6B48", -.20) : pli("#5E6B48", 8)(i, j);
      }, COURT, { a: v => 5, bord: "#3A442C", lb: 1.3, h: 48 });
      ceint(L, "#262820", ACIER, 1.46, .41);
      return { t: M2(pli("#5E6B48", 6)), r: [.155, .155, .145] };
    },
    st_denim_total: L => {
      pant(L, denim(JEAN), { b: CUIR, bh: .20 });
      haut(L, pli(CREME, 6));
      veste(L, denim(JEAN), COURT, { a: v => 5, bord: ombre(JEAN, -.22), lb: 1.3, h: 48 });
      boutons(L, "#C99A52", [[-.14, 2.24, .38], [.14, 2.24, .38], [-.14, 1.94, .39], [.14, 1.94, .39]]);
      ceint(L, CUIR, OR, 1.46, .41);
      return { t: M2(denim(JEAN)), r: [.155, .155, .145] };
    }
  });

  /* Enregistre les 62 tenues mode d'élite dans GARDE_ROBE.habit */
  if (typeof GARDE_ROBE !== "undefined" && GARDE_ROBE.habit) {
    GARDE_ROBE.habit[1].push(...REG);
  }
})();
