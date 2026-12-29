/* ════ Refonte Mode & Textures Low-Res 3D — 55 tenues retravaillées (Synapse) ════
   Applique l'ensemble des recommandations de l'audit directeur mode :
   - Nouvelles fonctions matières : cuirV2 (spéculaire sans bruit), metalOr / metalAcier (hue-shifting),
     pliV2 (plis asymétriques en fuseau + AO col/ceinture + gradient vertical), mancheV2 (plis de coude + emmanchure),
     avecPlis (ombres de volume par-dessus les motifs pour supprimer l'effet papier peint).
   - Corrections géométriques 3D prioritaires (maillot, philosophe, hoplite, bomber, duffle, peintrebleu,
     cardigan, capeecole, orage, poncho, boubou, tablier, peintre, robebal, astronaute, 6 robes Prodiges). */
(() => {
  const { T, Piece, ton, mel, has, add, mul, COTES } = Encre;
  const { uni } = EncreTete;
  const { HABITS, BUSTE, tissu, drap, laine, jambes, corps, col, boutons, etoiles, OURLET, ROBE, GREC, raies, tartan, P5, plaques } = EncreTenues;
  const TAU = Math.PI * 2;
  const JAUNE = "#F5DF4D", CREME = "#F6F1E7", ROUGE = "#8E1F28", AQUA = "#85CED1", ROSE = "#F27BA8", VERT = "#3E6B48", NUIT = "#2F2A48", LAV = "#6667AB", OR = "#E0B53A", MARINE = "#2B3F66", JEAN = "#3F5F96", NOIR = "#22203A", SABLE = "#CDB98A", CUIR = "#5A3A34", ACIER = "#B4BCCB";

  /* ── Helpers couleurs & ombrage avec hue-shifting (ombres froides/chaudes, jamais gris sale) ── */
  const ombre = (c, k) => k < 0 ? mel(c, "#1C1838", Math.min(.75, -k)) : mel(c, "#FFF9EA", Math.min(.75, k));
  const pan = (w, h, f) => T(w, h, t => t.tout(f));

  /* Plis asymétriques en fuseau + AO sous le col + léger gradient vertical */
  const pliV2 = (c, n = 9, k = 1, { aoHaut = .18, aoBas = .12, ceint = 0 } = {}) => {
    const step = 80 / Math.max(4, Math.round(54 / n));
    return (i, j = 24, h = 48) => {
      const q = Math.floor(i / step), u = (i % step) / step, r = has(q * 3.7 + n);
      const v = Math.min(1, j / Math.max(16, h));
      const a = .05 + .14 * v;
      let d = 0;
      if (j >= r * 7) {
        if (u < a) d -= (.36 - r * .10) * k;
        else if (u < a * 2.1) d -= .14 * k;
        else if (u > .54 - .14 * v && u < .56 + .18 * v) d += (.13 + r * .08) * k;
      }
      if (j < 4) d -= aoHaut * (1 - j / 4);
      if (ceint && j > ceint && j < ceint + 4) d -= .24 * (1 - (j - ceint) / 4);
      if (ceint && j >= ceint - 2 && j <= ceint) d += .10;
      d += (.06 - .14 * v) * aoBas / .12;
      return ombre(c, d);
    };
  };

  /* Superpose un ombrage de plis + AO par-dessus n'importe quel motif (fleurs, patchwork, vitrail…) */
  const avecPlis = (fn, { w = 80, h = 64, n = 9, force = .75, aoHaut = .16 } = {}) => (i, j) => {
    const base = fn(i, j);
    if (!base) return null;
    const hex = base.length === 9 ? base.slice(0, 7) : base;
    const suf = base.length === 9 ? base.slice(7) : "";
    const step = w / Math.max(4, n), q = Math.floor(i / step), u = (i % step) / step, r = has(q * 4.1 + n);
    const v = Math.min(1, j / h);
    let d = .05 - .12 * v;
    if (j < 4) d -= aoHaut * (1 - j / 4);
    if (u < .12) d -= (.28 - r * .08) * force;
    else if (u < .24) d -= .10 * force;
    else if (u > .52 && u < .72) d += .10 * force;
    return ombre(hex, d) + suf;
  };

  /* Cuir low-res pro : zéro bruit blanc, reflets spéculaires nets aux épaules/poitrine/coudes + coutures */
  const cuirV2 = (base, reflet = "#5A627A", sombre = "#141220") => (i, j) => {
    const x = Math.abs(i - 39.5);
    /* Coutures d'empiècement d'épaule et de flancs */
    if (j === 11 || Math.abs(x - 16) < .6) return sombre;
    if (j === 12 || Math.abs(x - 15) < .6) return mel(base, reflet, .22);
    /* Reflet spéculaire concentré sur le bombé haut poitrine/épaule */
    const s1 = Math.exp(-((j - 8) ** 2) / 14) * (Math.exp(-((x - 11) ** 2) / 40) + Math.exp(-((x - 28) ** 2) / 36));
    const s2 = Math.exp(-((j - 26) ** 2) / 10) * Math.exp(-((x - 10) ** 2) / 28) * .55;
    const sp = Math.min(1, s1 + s2);
    if (sp > .55) return mel(base, reflet, .55);
    if (sp > .28) return mel(base, reflet, .26);
    if (j < 3 || j > 44 || (x > 18 && x < 24)) return mel(base, sombre, .38);
    return base;
  };

  /* Métaux hue-shifted : Or/Bronze chaud et Acier bleu-ardoise */
  const metalOr = (i, j, vif = "") => {
    const u = (i % 16) / 16, v = j / 48;
    if (j < 2 || j > 45) return "#FFF2B2" + vif;
    if (u < .10) return "#6B3A18" + vif;
    if (u < .24) return "#9E6320" + vif;
    if (u > .46 && u < .60 && v < .65) return "#FFF6C8" + vif;
    if (u > .38 && u < .70) return "#ECC446" + vif;
    if (v > .72) return "#B87822" + vif;
    return "#D69E28" + vif;
  };
  const metalAcier = (i, j) => {
    const u = (i % 16) / 16, v = j / 48;
    if (u < .10) return "#3E4864";
    if (u < .24) return "#6A7694";
    if (u > .44 && u < .58 && v < .68) return "#F4FAFF";
    if (u > .36 && u < .68) return "#C8D3E6";
    if (v > .75) return "#7E8AA6";
    return "#A0AEC4";
  };

  /* Manches enrichies : AO emmanchure + 2 plis subtils au coude + poignet propre */
  const M2 = (f, o = {}) => T(32, 28, t => t.tout((i, j) => {
    if (o.bas && j > 27 - (o.hb || 3)) return j === 28 - (o.hb || 3) ? ombre(o.bas, -.2) : o.bas;
    const raw = typeof f === "function" ? f(i, j) : f;
    if (!raw) return null;
    const hex = raw.length === 9 ? raw.slice(0, 7) : raw;
    const suf = raw.length === 9 ? raw.slice(7) : "";
    let d = 0;
    if (j < 4) d -= .16 * (1 - j / 4); /* ombre d'emmanchure */
    if (j === 13 || j === 15) d -= .14 * Math.max(0, Math.cos((i / 32) * TAU)); /* plis de coude */
    if (j === 14) d += .08 * Math.max(0, Math.cos((i / 32) * TAU));
    if (o.bas && j === 27 - (o.hb || 3)) d -= .18;
    return ombre(hex, d) + suf;
  }));

  /* Helpers locaux repris de 98d2 */
  const TORSE = P5([[2.64, .21, .19], [2.46, .42, .3], [1.92, .38, .31], [1.4, .37, .32], [1.14, .4, .35]]);
  const AMPLE = P5([[2.66, .23, .21], [2.48, .46, .33], [1.92, .45, .37], [1.3, .47, .41], [1.1, .46, .4]]);
  const VCOURTE = P5([[2.66, .24, .22], [2.48, .465, .345], [1.92, .43, .365], [1.4, .43, .38], [1.08, .47, .42]]);
  const VLONGUE = P5([[2.66, .24, .22], [2.48, .465, .345], [1.9, .42, .36], [1.4, .47, .42], [.5, .66, .6]]);
  const JUPE = (y, a, b, c) => P5([[y, .39, .34], [y - .22, .46, .41], [a, b, c || b * .9]]);
  const NUE = (L, k) => corps(L, drap(k.peau, { d: .05 }), [[0, 2.62, 0, .16, .15], [0, 2.5, 0, .34, .24], [0, 2.38, 0, .41, .29], [0, 2.1, 0, .36, .28]], 10);
  const haut = (L, f, R = TORSE, o = {}) => corps(L, typeof f === "function" ? pan(80, 48, f) : f, R, 10, { bas: 1, ...o });
  const robe = (L, t, bas, o = {}) => corps(L, t, [...(o.buste || BUSTE), ...P5(bas)], o.n || 12, { bas: 1, p: { mou: OURLET, ...(o.p || {}) } });
  const veste = (L, f, R, { a = () => 5, bord, lb = 1.6, h = 64, p } = {}) => {
    const o = { os: "corps", deux: 1, mou: OURLET, ...p }, q = v => a(v) / 80;
    const P = new Piece(pan(80, h, (i, j) => bord && j > h - 3 ? bord : f(i, j, Math.abs(i - 39.5))), o).fendu(R, 12, v => q(v) + (bord ? lb / 80 : 0));
    L.push(P);
    if (bord) L.push(new Piece(uni(bord, .12), { ...o, fx: 0, soude: P }).fendu(R, 12, q, lb / 80));
    return P;
  };
  function pantalon(L, f, { b = NOIR, bh = .16, r = [.19, .16, .16], x = .19, k = 1.05, sem = ton(b, -.4), h = .06, taille = [.38, .33], fx } = {}) {
    const t = typeof f === "function" ? pan(32, 32, f) : drap(f), tb = drap(b, { bas: sem, haut: ton(b, .25) });
    const bassin = corps(L, t, [[0, 1.46, 0, taille[0], taille[1]], [0, 1.24, 0, taille[0] * .97, taille[1] * .86], [0, 1.1, 0, taille[0] * .74, taille[1] * .56]], 10, { bas: 1 });
    COTES.forEach(s => {
      const o = { os: s < 0 ? "jambeG" : "jambeD", pli: [.62, .13] }, j = new Piece(t, { ...o, fx: fx || 0, soude: bassin }), p = new Piece(tb, o), X = s * x;
      j.tour([[X * .94, 1.26, 0, r[0]], [X, .8, 0, (r[0] + r[1] * 2) / 3], [X, .62, 0, r[1]], [X * 1.03, .4, 0, (r[1] + r[2]) / 2], [X * 1.05, Math.max(h, bh * .7), 0, r[2]]], 7, { bas: 1 });
      EncreTenues.pied(p, X * 1.05, bh, .135, k, Math.min(.9, r[2] * .84 / .135));
      L.push(j, p);
    });
  }
  const ceinture = (L, c, b = OR, y = 1.36, r = .41, n = 10) => corps(L, T(32, 4, t => t.tout((i, j) => i > 13 && i < 18 ? b : j === 0 ? ombre(c, .26) : j === 3 ? ombre(c, -.26) : c)), [[0, y + .07, 0, r * 1.05, r * .92], [0, y - .06, 0, r * 1.06, r * .93]], n);
  const revers = (L, c, y = 1.72, z = .4) => { const p = new Piece(drap(c, { d: .06 }), { os: "corps" }); COTES.forEach(k => p.lame([[k * .1, 2.6, .27], [k * .22, 2.4, .37], [k * .17, 2.06, z + .02], [k * .06, y, z + .02]], [.05, .11, .09, .01], [k * .16, .1, 1], .02)); L.push(p); };
  const cravate = (L, f, z = .36) => { const p = new Piece(typeof f === "string" ? uni(f, .2) : T(8, 16, t => t.tout(f)), { os: "corps" }); p.lame([[0, 2.54, z - .05], [0, 2.46, z - .01], [0, 1.9, z + .02], [0, 1.66, z + .03], [0, 1.56, z + .02]], [.04, .035, .06, .075, .01], [0, 0, 1], .02); L.push(p); };
  const papillon = (L, c) => { const p = new Piece(uni(c, .2), { os: "corps" }); COTES.forEach(s => p.lame([[0, 2.54, .33], [s * .1, 2.55, .37], [s * .19, 2.54, .34]], [.02, .07, .09], [0, 0, 1], .04)); L.push(p); };
  const epaulieres = (L, t, r = .2, o = {}) => COTES.forEach(s => L.push(new Piece(t, { os: "corps", ...o }).tour([[s * .33, 2.58, 0, .05], [s * .37, 2.53, 0, r * .72], [s * .44, 2.4, 0, r * .92], [s * .46, 2.27, 0, r * .84]], 8, { haut: 1 })));
  const lambrequins = (L, c, d, y = 1.32, l = .5, r = .44, n = 14) => { const p = new Piece(T(8, 24, t => t.tout((i, j) => j > 20 ? d : i < 1 || i > 6 ? ombre(c, -.4) : j % 7 === 3 && i > 2 && i < 5 ? d : c)), { os: "corps", mou: [y, 1.6, .025, 0] }); for (let i = 0; i < n; i++) { const a = i / n * TAU, u = [Math.sin(a), 0, Math.cos(a) * .88]; p.lame([add(mul(u, r), [0, y, 0]), add(mul(u, r * 1.14), [0, y - l * .5, 0]), add(mul(u, r * 1.24), [0, y - l, 0])], [r * TAU / n * .46, r * TAU / n * .5, r * TAU / n * .5], u, .01); } L.push(p); };
  const poches = (L, c, l) => { const b = new Piece(uni(c, .16), { os: "corps" }); l.forEach(([x, y, z, w = .2, h = .2, ry = 0, d = .05]) => b.boite([x, y, z], [w, h, d], { ry })); L.push(b); };

  Object.assign(HABITS, {
    /* ═══════════════════════════════════════════════════════════
       1. LES 8 TENUES « À REFAIRE » (< 10/20) — REFONTE COMPLÈTE
       ═══════════════════════════════════════════════════════════ */

    /* 1. Maillot : VRAI short 2 jambes (fini la mini-jupe !) + maillot contrasté propre */
    maillot(L, k) {
      const c = k.tissu, c2 = ombre(c, -.32);
      jambes(L, { x: .18, h: .92, r: .12, c: k.peau, b: c, bh: .44, k: .95, sem: CREME });
      const b = corps(L, pan(48, 24, pliV2("#F5F7FC", 6, .7)), P5([[1.44, .39, .34], [1.22, .42, .37], [1.06, .34, .30]]), 10, { bas: 1 });
      COTES.forEach(s => L.push(new Piece(pan(24, 20, (i, j) => j > 16 ? c : Math.abs(i - 12) < 2 ? c : pliV2("#F5F7FC", 6, .6)(i, j)), { os: s < 0 ? "jambeG" : "jambeD", pli: [.62, .13], soude: b }).tour([[s * .175, 1.24, 0, .185], [s * .185, .84, 0, .175]], 9, { bas: 1 })));
      haut(L, T(80, 48, t => {
        t.tout((i, j) => {
          const x = Math.abs(i - 39.5);
          if (j > 43) return CREME;
          if (j > 16 && j < 26) return j === 17 || j === 25 ? CREME : c2;
          if (x > 2 && x < 7 && j < 17) return CREME;
          return pliV2(c, 8, .9)(i, j);
        });
        /* Écusson sportif lisible à gauche + bande nette au centre */
        t.r(48, 10, 5, 5, JAUNE).r(49, 11, 3, 3, ROUGE);
      }), TORSE);
      col(L, CREME, .08);
      return { t: M2(pliV2(c, 6), { bas: CREME, hb: 3 }), r: [.155, .17], court: .42 };
    },

    /* 2. Philosophe : vrai himation drapé asymétrique (épaule droite nue, pan en fuseau propre à gauche) */
    philosophe(L, k) {
      const c = k.tissu;
      jambes(L, { h: .58, c: k.peau, b: "#9A6438", bh: .10, r: .115, k: .8 });
      NUE(L, k);
      /* Himation enroulé sous le bras droit et remontant sur l'épaule gauche */
      const f = pan(96, 72, avecPlis((i, j) => {
        const ang = (i / 96) * TAU;
        const coupe = 16 + Math.sin(ang - .5) * 14;
        if (j < coupe) return null;
        if (j < coupe + 3 || j > 67) return CREME;
        if (j > 64 && j <= 67) return OR;
        return c;
      }, { w: 96, h: 72, n: 10, force: 1.0 }));
      corps(L, f, P5([[2.62, .34, .28], [2.44, .45, .34], [1.92, .43, .36], [1.32, .48, .42], [.28, .56, .50]]), 14, { p: { deux: 1, mou: OURLET } });
      /* Pan drapé souple en fuseau qui épouse l'épaule et le flanc gauche (plus de planche rectangulaire !) */
      L.push(new Piece(pan(16, 40, avecPlis((i, j) => j > 36 ? OR : i < 2 || i > 13 ? CREME : c, { w: 16, h: 40, n: 3 })), { os: "corps", mou: [2.3, .7, .04, 1] })
        .lame([[-.24, 2.54, .22], [-.34, 2.18, .36], [-.36, 1.66, .40], [-.32, 1.08, .44]], [.09, .15, .14, .06], [-.4, .1, 1], .03));
      return { t: drap(k.peau, { d: .04 }), r: [.105, .105], court: .1 };
    },

    /* 3. Hoplite : cuirasse bronze en V (metalOr), rebord 3D + pteruges, cnémides bronze + sandales */
    hoplite(L, k) {
      jambes(L, { h: 1.0, c: k.peau, b: "#7A4A28", bh: .12, r: .12, k: .85 });
      /* Cnémides (protège-tibias bronze devant la jambe, pas des bottes de pluie !) */
      COTES.forEach(s => L.push(new Piece(pan(16, 24, metalOr), { os: s < 0 ? "jambeG2" : "jambeD2" })
        .lame([[s * .18, .66, .13], [s * .185, .44, .14], [s * .19, .20, .12]], [.09, .10, .07], [s * .1, 0, 1], .04)));
      corps(L, tissu(["#B3303E", ROUGE, "#6A1620"], { w: 80, h: 24, plis: 14, prof: .32 }), P5([[1.32, .40, .35], [.84, .54, .48]]), 12, { p: { mou: OURLET } });
      lambrequins(L, "#E6D5B0", "#B87822", 1.34, .46, .43);
      /* Cuirasse en V sculptée en vrai bronze métallique */
      haut(L, pan(80, 48, (i, j) => {
        const x = Math.abs(i - 39.5);
        if (j > 43) return "#6B3A18";
        if (j === 42 || j === 43) return "#FFF2B2";
        if (j > 16 && j < 20 && x > 3 && x < 11) return "#8A5218"; /* ligne pectorale sobre */
        if (x < .8 && j > 10 && j < 40) return "#9E6320";
        return metalOr(i, j);
      }), P5([[2.62, .23, .21], [2.46, .48, .36], [2.04, .45, .38], [1.54, .36, .31], [1.34, .41, .36]]));
      ceinture(L, "#6B3A18", "#FFF2B2", 1.40, .40, 12);
      epaulieres(L, pan(16, 16, metalOr), .18);
      return { t: M2(pliV2("#B3303E", 6), { bas: OR, hb: 2 }), r: [.145, .175], court: .36 };
    },

    /* 4. Perfecto : cuirV2 bleu-noir spéculaire, zips et boucles argent nets, coupe ajustée */
    perfecto(L) {
      pantalon(L, pliV2("#262838", 8, .9), { b: "#181622", bh: .36, r: [.17, .145, .135] });
      haut(L, pliV2("#F0EEF6", 7, .7));
      veste(L, cuirV2("#1E2030", "#6A7696", "#0E0F18"), P5([[2.64, .23, .21], [2.46, .45, .33], [1.92, .40, .34], [1.4, .41, .36], [1.14, .44, .39]]), { a: v => 6.2 - v * 5.2, bord: "#C2CADB", lb: 1.4 });
      revers(L, "#2A2E44", 1.92, .41);
      ceinture(L, "#161824", "#D8E0EE", 1.16, .445);
      boutons(L, "#D8E0EE", [[-.22, 2.24, .38], [.22, 2.24, .38], [-.25, 1.56, .36], [.25, 1.56, .36]]);
      return { t: M2(cuirV2("#1E2030", "#6A7696", "#0E0F18"), { bas: "#C2CADB", hb: 2 }), r: [.155, .155, .14] };
    },

    /* 5. Aviateur : cuirV2 brun chaud spéculaire + col mouton crème + coupe bomber ajustée */
    aviateur(L) {
      pantalon(L, pliV2("#7E6F54", 8, .95), { b: "#422C22", bh: .58, r: [.21, .175, .15], k: 1.08 });
      haut(L, pliV2(CREME, 6, .7));
      veste(L, cuirV2("#6E4026", "#C89468", "#3A1E10"), P5([[2.66, .24, .22], [2.48, .47, .35], [1.92, .46, .39], [1.4, .46, .40], [1.2, .43, .38]]), { a: v => 4.2 - v * 3, bord: "#E6CDA0", lb: 1.5 });
      corps(L, laine("#EBD5AA"), [[0, 2.80, -.04, .31, .27], [0, 2.62, -.02, .42, .34], [0, 2.50, 0, .39, .29]], 12);
      corps(L, laine("#482818"), P5([[1.24, .44, .39], [1.08, .41, .36]]), 10);
      return { t: M2(cuirV2("#6E4026", "#C89468", "#3A1E10"), { bas: "#EBD5AA", hb: 4 }), r: [.165, .18, .155] };
    },

    /* 6. Jogging : survêtement sportif structuré (chevron poitrine, col zippé, bandes contrastées, baskets) */
    jogging(L, k) {
      const c = k.tissu, c2 = ombre(c, -.32);
      pantalon(L, (i, j) => {
        const bande = Math.abs(i - 8) < 1.6 || Math.abs(i - 24) < 1.6;
        return j > 28 ? c2 : bande ? CREME : pliV2(c, 7, 1.0)(i, j, 32);
      }, { b: "#FFFFFF", bh: .16, sem: c, r: [.195, .17, .135] });
      haut(L, (i, j) => {
        const x = Math.abs(i - 39.5), chev = j + x * .55;
        if (x < .8) return "#D8DDE8";
        if (j > 43) return c2;
        if (chev > 20 && chev < 24) return CREME;
        if (chev >= 24 && chev < 29) return c2;
        return pliV2(c, 8, 1.0)(i, j);
      }, P5([[2.66, .23, .21], [2.48, .46, .34], [1.92, .44, .37], [1.4, .44, .38], [1.14, .41, .36]]));
      corps(L, laine(c2), [[0, 2.76, 0, .24, .22], [0, 2.58, 0, .31, .26]], 10);
      return { t: M2((i, j) => (i > 13 && i < 18) ? CREME : pliV2(c, 6)(i, j, 28), { bas: c2, hb: 3 }), r: [.16, .17, .14] };
    },

    /* 7. Robe simultanée (Delaunay) : grands arcs lisibles 60/30/10 + ombrage 3D par-dessus */
    simultanee(L) {
      const f = avecPlis((i, j) => {
        const x1 = i - 32, y1 = j - 28, r1 = Math.hypot(x1, y1);
        const x2 = i - 64, y2 = j - 56, r2 = Math.hypot(x2, y2);
        if (r1 < 18) return r1 < 7 ? JAUNE : r1 < 12 ? (x1 > 0 ? "#C9384A" : "#2F5FA8") : "#1F2236";
        if (r2 < 20) return r2 < 8 ? "#3E8A6A" : r2 < 14 ? (y2 > 0 ? "#E8A838" : "#5A4698") : "#C9384A";
        return j > 66 ? "#1F2236" : (i > 48 ? "#EDE6D8" : "#2F5FA8");
      }, { w: 96, h: 80, n: 10, force: .85 });
      jambes(L, { h: .68, c: NUIT, b: NOIR, bh: .28 });
      robe(L, pan(96, 80, f), [[1.25, .44, .39], [.38, .58, .52]]);
      ceinture(L, "#1F2236", JAUNE, 1.56, .41, 12);
      return { t: M2(pliV2("#2F5FA8", 6), { bas: JAUNE, hb: 3 }), r: [.14, .16, .15] };
    },

    /* 8. Robe vitrail : grands panneaux gothiques lisibles + plombs fins + hiérarchie de valeurs */
    vitrail(L) {
      const f = avecPlis((i, j) => {
        const u = i % 24 - 11.5, v = j % 28 - 13.5, d = Math.hypot(u, v);
        if (Math.abs(u) > 10.8 || Math.abs(v) > 12.8 || Math.abs(d - 9.5) < .65) return "#1B1628";
        if (d < 4.2) return "#E8B83899";
        if (d < 9.5) return (u * v > 0 ? "#2A5DA8" : "#9E2A3C") + "99";
        return (Math.floor(i / 24 + j / 28) % 2 ? "#263B6E" : "#3E2A64") + "99";
      }, { w: 96, h: 84, n: 10, force: .75 });
      jambes(L, { h: .68, c: NUIT, b: NUIT, bh: .36 });
      robe(L, pan(96, 84, f), [[1.28, .44, .39], [.26, .74, .68]], { p: { fx: 7, mou: OURLET } });
      ceinture(L, "#1B1628", OR, 1.58, .40, 12);
      return { t: M2(pliV2("#263B6E", 6), { bas: OR, hb: 3 }), r: [.135, .155, .20] };
    },

    /* ═══════════════════════════════════════════════════════════
       2. LES 28 TENUES « À RETRAVAILLER » (10–12/20)
       ═══════════════════════════════════════════════════════════ */

    /* Bomber : taille affinée, bord-côte resserré, poignets propres, contraste plus franc */
    bomber(L, k) {
      const c = k.tissu, c2 = ombre(c, -.42);
      pantalon(L, pliV2("#2E3044", 8, .9), { b: CREME, sem: c, r: [.185, .155, .14] });
      haut(L, pliV2("#F0EEF6", 6, .7));
      veste(L, pliV2(c, 10, 1.1), P5([[2.66, .24, .22], [2.48, .47, .35], [1.92, .46, .39], [1.4, .47, .40], [1.2, .44, .38]]), { a: v => 4.2 - v * 2.5, bord: "#C9CEDC", lb: 1.2 });
      corps(L, laine(c2), P5([[1.24, .44, .385], [1.08, .405, .355]]), 10);
      corps(L, laine(c2), [[0, 2.72, 0, .25, .24], [0, 2.6, 0, .30, .26]], 10);
      return { t: M2(pliV2(c, 8), { bas: c2, hb: 4 }), r: [.16, .185, .145] };
    },

    /* Duffle-coat : brandebourgs plaqués contre le manteau + poches fines */
    duffle(L, k) {
      const c = k.tissu, c2 = ombre(c, -.26);
      pantalon(L, pliV2("#353248", 8, .9), { b: "#7A4F30", bh: .34 });
      haut(L, pliV2(CREME, 6, .7));
      veste(L, pliV2(c, 10, 1.15), P5([[2.66, .25, .23], [2.48, .48, .36], [1.9, .47, .40], [1.3, .52, .45], [.64, .60, .54]]), { a: () => .7, bord: c2 });
      const b = new Piece(uni("#E6D6B2", .14), { os: "corps" }), g = new Piece(uni(CUIR, .12), { os: "corps" });
      [2.12, 1.80, 1.48].forEach((y, i) => {
        const z = .38 + i * .03;
        g.boite([0, y, z], [.28, .022, .016]);
        b.boite([0, y, z + .014], [.12, .038, .032]);
      });
      L.push(g, b);
      corps(L, drap(c), [[0, 2.84, -.14, .32, .20], [0, 2.64, -.24, .48, .31], [0, 2.32, -.34, .32, .21], [0, 2.14, -.32, .08]], 9, { haut: 1 });
      poches(L, c2, [[-.28, 1.12, .43, .22, .20, 0, .035], [.28, 1.12, .43, .22, .20, 0, .035]]);
      return { t: M2(pliV2(c, 8), { bas: c2, hb: 3 }), r: [.165, .185, .175] };
    },

    /* Veste d'atelier bleue : étole plaquée contre le torse (fini les planches flottantes) */
    peintrebleu(L) {
      pantalon(L, pliV2("#4E526A", 8, .9), { b: "#7A4F30", bh: .20, r: [.195, .18, .17] });
      haut(L, avecPlis((i, j) => {
        const x = Math.abs(i - 39.5);
        if (j > 28 && j < 38 && Math.abs(x - 10) < 5) return j === 29 ? "#223C7A" : "#2D4F98";
        return "#3A62B0";
      }, { n: 9, force: 1.0 }), P5([[2.64, .24, .22], [2.46, .46, .34], [1.92, .47, .39], [1.14, .52, .45]]));
      col(L, "#3A62B0");
      boutons(L, "#1B3266", [[0, 2.2, .38], [0, 1.94, .40], [0, 1.66, .42], [0, 1.4, .44]]);
      /* Étole plaquée et souple */
      const et = new Piece(pan(12, 32, pliV2("#E9DDC0", 3, .8)), { os: "corps", mou: [2.2, .7, .03, 1] });
      COTES.forEach(s => et.lame([[s * .10, 2.60, -.18], [s * .28, 2.54, .06], [s * .22, 2.20, .35], [s * .20, 1.62, .40], [s * .21, 1.12, .44]], [.08, .10, .10, .09, .10], (q, i) => i < 2 ? [s * .3, 1, 0] : [s * .15, 0, 1], .018));
      L.push(et);
      return { t: M2(pliV2("#3A62B0", 7), { bas: "#223C7A", hb: 2 }), r: [.165, .18, .165] };
    },

    /* Cardigan : bas droit propre au-dessus de la jupe (zéro z-fighting), maille lisible */
    cardigan(L, k) {
      const c = k.tissu, c2 = ombre(c, -.28);
      jambes(L, { h: 1, c: CREME, b: "#7A4F30", bh: .20, r: .12 });
      corps(L, pan(80, 40, pliV2("#3A384C", 10, 1.2)), P5([[1.50, .36, .31], [1.26, .42, .37], [.74, .52, .47]]), 14, { p: { mou: OURLET } });
      haut(L, pliV2("#F8F6F2", 7, .7));
      col(L, "#F8F6F2");
      veste(L, avecPlis((i, j) => (i % 5 === 0 ? ombre(c, -.18) : i % 5 === 2 ? ombre(c, .14) : c), { n: 8, force: .8 }),
        P5([[2.64, .23, .21], [2.46, .46, .34], [1.92, .44, .37], [1.34, .46, .40]]), { a: v => 6 - v * 3.8, bord: c2, lb: 2 });
      boutons(L, OR, [[.06, 1.88, .39], [.06, 1.66, .40], [.06, 1.44, .41]]);
      return { t: M2((i, j) => i % 5 === 2 ? ombre(c, .14) : c, { bas: c2, hb: 4 }), r: [.155, .175, .155] };
    },

    /* Cape d'école : resserrée (fini la tente .94), vraie allure cape */
    capeecole(L, k) {
      const c = k.tissu;
      pantalon(L, pliV2("#3E3B4E", 8, .9), { b: NOIR });
      haut(L, (i, j) => Math.abs(i - 39.5) < 6 - j * .3 ? "#FFFFFF" : pliV2("#686478", 8, .7)(i, j));
      cravate(L, (i, j) => (i + j) % 6 < 3 ? c : JAUNE);
      veste(L, pliV2("#262436", 10, 1.1), P5([[2.7, .26, .24], [2.5, .51, .39], [1.9, .56, .45], [1.2, .64, .54], [.34, .74, .66]]), { a: v => 7.5 + v * 4, bord: c, lb: 1.8, h: 72 });
      corps(L, drap("#262436", { bas: c }), [[0, 2.8, -.14, .32, .20], [0, 2.62, -.26, .46, .29], [0, 2.3, -.34, .29, .20], [0, 2.12, -.32, .06]], 9, { haut: 1 });
      return { t: M2(pliV2("#262436", 7), { bas: c, hb: 3 }), r: [.165, .20, .24] };
    },

    /* Manteau d'orage : resserré (fini la cloche .88) + contraste nuageux plus franc */
    orage(L) {
      const f = avecPlis((i, j) => {
        const n = Math.sin(i * .16 + Math.sin(j * .13) * 2) + Math.sin(j * .2 - i * .07);
        return mel("#262B48", "#6874A4", Math.max(0, Math.min(1, n * .35 + .45))) + "99";
      }, { w: 80, h: 80, n: 10, force: .9 });
      pantalon(L, pliV2("#22253A", 8, .9), { b: "#181628", bh: .46 });
      haut(L, pliV2("#E2E6F2", 7, .7));
      veste(L, f, P5([[2.72, .26, .24], [2.48, .48, .36], [1.9, .44, .38], [1.4, .50, .44], [.26, .72, .66]]), { a: v => 5 + v * 5.5, bord: JAUNE, lb: 1.5, h: 80, p: { fx: 12, mou: [1.9, .6, .06, 0] } });
      revers(L, "#2A3050", 1.86, .42);
      return { t: M2(f, { bas: JAUNE, hb: 2 }), r: [.16, .175, .195], fx: 12 };
    },

    /* Poncho : pointe plus longue (y = 1.05), couvre jusqu'aux coudes, fini l'abat-jour */
    poncho(L) {
      const B = ["#B3303E", JAUNE, "#2F8F8A", CREME, "#5A3254", ROSE];
      pantalon(L, pliV2(JEAN, 8, .95), { b: "#8A5A34", bh: .38 });
      haut(L, pliV2(CREME, 6, .7));
      corps(L, pan(96, 56, avecPlis((i, j) => {
        const b = Math.floor(j / 7), z = j % 7;
        return j > 51 ? (i % 3 ? B[0] : null) : z > 1 && z < 5 && b % 2 && Math.abs(i % 8 - 4) < z ? B[(b + 2) % 6] : B[b % 6];
      }, { w: 96, h: 56, n: 10, force: .8 })), P5([[2.7, .24, .22], [2.52, .50, .37], [1.98, .66, .52], [1.38, .74, .60]]), 14, {
        mod: (p, a) => [p[0], p[1] - (Math.abs(Math.cos(a)) - .35) * .36 * (2.7 - p[1]), p[2]],
        p: { deux: 1, mou: [2.2, .8, .05, 0] }
      });
      return { t: M2(pliV2(CREME, 6)), r: [.13, .145, .135] };
    },

    /* Boubou : tombé droit et ample dès les épaules (fini le cône princesse) + vraies manches */
    boubou(L, k) {
      const c = k.tissu, d = ombre(c, -.32);
      pantalon(L, pliV2(ombre(c, -.14), 6, .9), { b: CUIR, r: [.19, .18, .155] });
      corps(L, T(96, 96, t => {
        t.tout(pliV2(c, 8, 1.0));
        for (let j = 90; j < 96; j++) t.r(0, j, 96, 1, j === 90 || j === 93 ? OR : d);
        for (let j = 0; j < 44; j++) {
          const w = j < 32 ? 9 : 9 - (j - 32) * .75;
          for (let i = 0; i < w; i++) [-1, 1].forEach(s => t.p(Math.round(47.5 + s * (i + .5)), j, i > w - 1.6 ? OR : i < 1 && j < 26 ? OR : (i + j) % 7 < 1.5 ? OR : d));
        }
      }), P5([[2.68, .22, .20], [2.50, .54, .38], [1.90, .58, .44], [1.10, .62, .50], [.36, .66, .54]]), 14, { bas: 1, p: { mou: [2.1, .5, .04, 0], drap: 2 } });
      return { drap: 2, t: M2(pliV2(c, 8), { bas: OR, hb: 3 }), r: [.19, .26, .34] };
    },

    /* Tablier d'atelier : vraie bavette + liens sur t-shirt visible aux épaules (fini la robe cloche) */
    tablier(L) {
      const P = [ROSE, JAUNE, ROUGE, "#4A3FA0", "#4F8A5B"];
      pantalon(L, pliV2("#383248", 8, .9), { b: "#5A3A34", bh: .32 });
      haut(L, pliV2("#F6F2EA", 7, .75));
      /* Bavette + jupe de tablier droite */
      corps(L, T(80, 56, t => {
        t.tout(pliV2("#A5D4D8", 8, .95));
        t.r(24, 24, 32, 12, "#86BDC2").r(24, 24, 32, 2, "#629BA2");
        t.r(28, 18, 1, 8, "#8A5F55").r(31, 17, 1, 9, ROUGE).r(27, 16, 3, 2, "#4A3FA0").r(30, 15, 3, 2, JAUNE);
        for (let i = 0; i < 16; i++) { const x = 22 + Math.floor(has(i + 5) * 36), y = 26 + Math.floor(has(i + 60) * 24); t.r(x, y, 2, 2, P[i % 5]); }
      }), P5([[2.24, .34, .31], [1.80, .38, .34], [1.28, .44, .39], [.84, .50, .44]]), 12, { bas: 1, p: { mou: OURLET } });
      plaques(L, "#7AB4BA", COTES.map(s => [[[s * .16, 2.22, .34], [s * .22, 2.52, .22], [s * .20, 2.54, -.12], [s * .16, 2.2, -.32]], [.04, .045, .045, .04], q => [q[0], .4, q[2]]]));
      ceinture(L, "#629BA2", "#629BA2", 1.56, .42, 12);
      return { t: M2(pliV2("#F6F2EA", 6), { bas: "#A5D4D8", hb: 3 }), r: [.14, .155, .145] };
    },

    /* Blouse de peintre : coupe droite mi-cuisse (fini le cône .64) + taches subtiles */
    peintre(L) {
      const c = "#6892C8", P = [ROSE, JAUNE, ROUGE, "#4A3FA0", "#4F8A5B"];
      pantalon(L, pliV2("#7E6F60", 8, .9), { b: CUIR, r: [.19, .17, .165] });
      const tache = avecPlis((i, j) => {
        for (let k = 0; k < 14; k++) if (Math.hypot(i - (16 + has(k) * 48), j - (22 + has(k + 40) * 28)) < .9 + has(k + 9) * 1.1) return P[k % 5];
        return c;
      }, { w: 80, h: 56, n: 9, force: 1.0 });
      haut(L, pan(80, 56, tache), P5([[2.62, .22, .20], [2.46, .46, .34], [1.92, .46, .38], [1.34, .50, .43], [.96, .52, .46]]));
      col(L, CREME, .09);
      plaques(L, NOIR, COTES.flatMap(s => [[[[0, 2.5, .36], [s * .15, 2.52, .42], [s * .24, 2.42, .4]], [.03, .09, .04]], [[[0, 2.5, .37], [s * .08, 2.28, .44], [s * .12, 2.08, .45]], [.03, .05, .04]]]));
      return { t: M2(pliV2(c, 7), { bas: ombre(c, -.22), hb: 3 }), r: [.165, .19, .165] };
    },

    /* Robe de bal : décolleté propre (fini les dents de scie alpha), taille pincée, lavande profonde */
    robebal(L, k) {
      const c = mel(k.tissu, "#FFFFFF", .20), c2 = ombre(k.tissu, -.22);
      jambes(L, { h: .3, c: CREME, b: ROSE, bh: .10 });
      NUE(L, k);
      robe(L, T(112, 80, t => {
        t.tout((i, j) => {
          const base = j < 28 ? c : mel(c, c2, Math.min(1, (j - 28) / 52));
          return pliV2(base, 12, 1.1)(i, j, 80);
        });
        for (let i = 0; i < 42; i++) t.p(Math.floor(has(i) * 112), 30 + Math.floor(has(i + 50) * 46), "#FFF6C8");
      }), [[1.58, .32, .27], [1.30, .70, .64], [.80, 1.00, .94], [.08, 1.14, 1.08]], { n: 16, buste: P5([[2.42, .39, .29], [2.28, .42, .31], [1.92, .34, .28]]) });
      /* Bord drapé bateau propre en géométrie (zéro créneau alpha) */
      corps(L, pan(64, 8, pliV2("#FFFDF8", 8, .6)), P5([[2.46, .41, .30], [2.36, .44, .33]]), 14);
      ceinture(L, c2, "#FFF6C8", 1.60, .34, 12);
      plaques(L, c2, COTES.map(s => [[[0, 1.62, -.34], [s * .24, 1.78, -.44], [s * .4, 1.56, -.42]], [.05, .13, .1], [0, 0, -1]]));
      return { t: drap(k.peau, { d: .04 }), r: [.105, .105], court: .1 };
    },

    /* Pull jacquard : coupe mieux structurée, bord-côte net, pantalon velours plus chaud */
    petitpull(L, k) {
      const c = k.tissu, c2 = ombre(c, -.26);
      pantalon(L, pliV2("#5E4D3E", 9, 1.05), { b: "#7A4C2E", bh: .30, r: [.205, .185, .175], k: 1.08 });
      haut(L, avecPlis((i, j) => {
        if (j > 42) return i % 2 ? c2 : ombre(c, -.12);
        if (j === 10 || j === 21) return CREME;
        if (j > 10 && j < 21) return ((i + (j > 15 ? j : 30 - j)) % 8 < 2 ? CREME : j === 15 && i % 4 === 0 ? JAUNE : c2);
        return i % 3 ? c : ombre(c, -.08);
      }, { n: 8, force: .85 }), P5([[2.66, .23, .21], [2.48, .46, .34], [1.92, .44, .37], [1.34, .44, .38], [1.14, .41, .35]]));
      corps(L, laine(c2), [[0, 2.74, 0, .23, .21], [0, 2.56, 0, .30, .25]], 10);
      return { t: M2((i, j) => i % 3 ? c : ombre(c, -.08), { bas: c2, hb: 4 }), r: [.16, .18, .155] };
    },

    /* Robe fleurie : fleurs intégrées aux plis + taille soulignée */
    robefleurie(L, k) {
      const f = avecPlis((i, j) => {
        if (j > 75) return CREME;
        const a = i >> 3, b = j >> 3, x = (i & 7) - 3.5, y = (j & 7) - 3.5, r = Math.hypot(x, y);
        if (r < 1.2) return JAUNE;
        if (r < 2.6 && (Math.abs(x) > .7 || Math.abs(y) > .7)) return ["#FFFFFF", "#F7C9D4", "#F2A06A"][(a * 3 + b * 5) % 3];
        if (r < 3.4 && x < -1 && y > 1) return "#4F8A5B";
        return k.tissu;
      }, { w: 96, h: 80, n: 11, force: .95 });
      jambes(L, { h: .88, c: k.peau, b: "#7A4F30", bh: .22, r: .115 });
      robe(L, pan(96, 80, f), [[1.48, .36, .31], [1.12, .52, .47], [.56, .72, .66]]);
      col(L, CREME, .11, -.05);
      ceinture(L, CREME, OR, 1.50, .38, 12);
      return { t: M2(f, { bas: CREME, hb: 2 }), r: [.165, .185], court: .4 };
    },

    /* Tunique : plis en fuseau asymétriques + bande brodée plus fine et vivante */
    tunique(L, k) {
      jambes(L, { h: .78, c: k.peau, b: OR, bh: .11, r: .11, k: .8 });
      corps(L, T(96, 64, t => {
        t.tout(pliV2("#F8F4EC", 10, 1.0, { ceint: 24 }));
        for (let j = 22; j < 60; j++) t.r(46, j, 4, 1, j % 6 < 2 ? OR : j % 6 < 4 ? "#2F6F9A" : ROUGE);
        t.r(0, 59, 96, 5, "#EFE8DC");
        for (let i = 0; i < 96; i++) if (i % 6 < 3) t.p(i, 61, "#2F6F9A");
      }), [...BUSTE, [0, 1.2, 0, .41, .37], [0, .5, 0, .49, .43]], 12, ROBE);
      ceinture(L, "#2F6F9A", OR, 1.54, .40, 12);
      return { t: M2(pliV2("#F8F4EC", 6, .8), { bas: OR, hb: 2 }), r: [.16, .19], court: .42 };
    },

    /* Péplos : teinte plus lumineuse, vrais plis en fuseau, fibules or */
    peplos(L, k) {
      const c = mel(k.tissu, CREME, .22);
      jambes(L, { h: .58, c: k.peau, b: OR, bh: .10, r: .11, k: .8 });
      robe(L, T(96, 80, t => {
        t.tout(pliV2(c, 11, 1.15));
        t.r(0, 73, 96, 7, CREME);
        for (let i = 0; i < 96; i++) GREC.forEach((l, b) => l[i % l.length] === "X" && t.p(i, 74 + b, ombre(k.tissu, -.35)));
      }), [[1.22, .46], [.12, .60]]);
      corps(L, T(96, 32, t => {
        t.tout(pliV2(mel(c, CREME, .45), 10, 1.0));
        t.r(0, 29, 96, 3, OR);
      }), P5([[2.6, .30, .24], [2.44, .45, .33], [1.94, .44, .36], [1.62, .51, .44]]), 12, { p: { mou: [2.2, 1, .03, 0] } });
      boutons(L, OR, [[-.32, 2.5, .22], [.32, 2.5, .22]]);
      return { t: drap(k.peau, { d: .04 }), r: [.105, .105], court: .1 };
    },

    /* Suffragette : robe crème/ivoire avec plis et ombres bleu-lavande + col victorien + écharpe nette */
    suffragette(L) {
      jambes(L, { h: .4, c: "#F4F2F8", b: "#5A3A34", bh: .26 });
      robe(L, pan(96, 80, pliV2("#F8F6F2", 10, 1.05, { ceint: 34 })), [[1.52, .35, .30], [1.20, .48, .43], [.14, .68, .63]], { buste: P5([[2.7, .22, .20], [2.46, .43, .32], [1.92, .38, .33]]) });
      corps(L, pan(48, 12, (i, j) => j < 4 ? "#6A3A8A" : j < 8 ? "#FFFFFF" : "#3E8A5B"), [[0, 2.42, 0, .46, .34], [0, 2.16, 0, .45, .35]], 12, { mod: q => [q[0], q[1] - q[0] * .95 - .22, q[2]] });
      ceinture(L, "#3E8A5B", OR, 1.52, .37, 12);
      col(L, "#FFFFFF", .08);
      boutons(L, OR, [[0, 2.34, .34], [0, 2.14, .35], [0, 1.94, .34]]);
      return { t: M2(pliV2("#F8F6F2", 7, .9), { bas: "#D0CCE0", hb: 3 }), r: [.18, .16, .13] };
    },

    /* Marquis : contraste franc entre veste bleu poudré et gilet ivoire brodé */
    marquis(L, k) {
      const c = mel(k.tissu, "#D8E4F4", .32);
      pantalon(L, pliV2(ombre(c, -.12), 8, 1.0), { b: CREME, bh: .62, r: [.18, .15, .12], sem: NOIR });
      COTES.forEach(s => L.push(new Piece(uni(NOIR), { os: s < 0 ? "jambeG2" : "jambeD2" }).boite([s * .2, .07, .12], [.24, .13, .42])));
      haut(L, avecPlis((i, j) => ((i % 10 === 5 && j % 10 === 5) ? ROUGE : (i % 10 === 4 && j % 10 === 6) ? VERT : "#FFF9EC"), { n: 6, force: .7 }), P5([[2.64, .21, .19], [2.46, .42, .3], [1.92, .38, .32], [1.4, .4, .35], [1.02, .47, .42]]));
      veste(L, pliV2(c, 10, 1.15), VLONGUE, { a: v => 5.4 + v * 9, bord: OR, lb: 1.8 });
      plaques(L, "#FFFFFF", [[[[0, 2.56, .32], [0, 2.4, .39], [0, 2.16, .4]], [.1, .13, .05]]]);
      boutons(L, OR, [2.2, 1.96, 1.72, 1.48].flatMap(y => [[-.22, y, .39], [.22, y, .39]]));
      return { t: M2(pliV2(c, 7), { bas: "#FFFFFF", hb: 4 }), r: [.15, .155, .185] };
    },

    /* Habit de cour (Soleil) : broderies royales plus grandes et propres (fini le bruit haute fréquence) */
    soleil(L) {
      const c = "#6A1E34", brod = avecPlis((i, j) => (Math.abs(i % 16 - 8) < 1.2 && j % 12 < 8) || (j % 12 === 4 && i % 16 > 5 && i % 16 < 11) ? OR : c, { n: 9, force: .9 });
      pantalon(L, pliV2(c, 8, 1.0), { b: CREME, bh: .62, r: [.2, .17, .12], k: 1, sem: "#C9304A" });
      COTES.forEach(s => L.push(new Piece(uni("#C9304A"), { os: s < 0 ? "jambeG2" : "jambeD2" }).boite([s * .2, .13, .2], [.2, .07, .1])));
      haut(L, pliV2("#FAF2E0", 7, .85), P5([[2.64, .21, .19], [2.46, .42, .3], [1.92, .39, .33], [1.4, .42, .37], [1, .5, .45]]));
      veste(L, brod, VLONGUE, { a: v => 6 + v * 4, bord: OR, lb: 2.4 });
      plaques(L, T(12, 16, t => t.tout((i, j) => (i + j) % 3 ? "#FFFFFF" : null)), [[[[0, 2.58, .3], [0, 2.3, .4], [0, 2.02, .42]], [.08, .13, .16]]], { deux: 1 });
      return { t: M2(pliV2(c, 7), { bas: "#FFFFFF", hb: 6 }), r: [.155, .17, .22] };
    },

    /* Costume galaxie : nébuleuse profonde + étoiles choisies (fini la poussière bruitée) */
    galaxie(L) {
      const f = avecPlis((i, j) => {
        const n = Math.sin(i * .13 + j * .09) + Math.sin(j * .14 - i * .07);
        const star = (i % 17 === 4 && j % 19 === 7) || (i % 23 === 11 && j % 13 === 5);
        if (star) return "#FFF3B099";
        return mel(mel("#1A1744", "#583E9E", Math.max(0, Math.min(1, n * .35 + .35))), "#D86A9A", Math.max(0, n - 1.2) * .7);
      }, { w: 80, h: 96, n: 8, force: .7 });
      pantalon(L, f, { b: "#141232", r: [.18, .155, .145], fx: 1 });
      L.forEach(p => { p.drap = 2; });
      haut(L, (i, j) => Math.abs(i - 39.5) < 6 - j * .22 ? "#FFFFFF" : "#242158");
      cravate(L, OR);
      veste(L, f, VCOURTE, { a: v => v < .5 ? 8 - v * 14 : 1 + (v - .5) * 6, h: 96, p: { fx: 1, drap: 2 } });
      revers(L, "#2A2664", 1.66, .41);
      return { drap: 2, t: M2(f, { bas: "#FFFFFF", hb: 2 }), r: [.155, .15, .145], fx: 1 };
    },

    /* Manteau de code : contraste vert/émeraude lisible même en fixe + revers structurés */
    code(L) {
      const f = avecPlis((i, j) => {
        const col = i % 6 === 0 && (j + i * 3) % 14 < 5;
        return (col ? "#54C8A8" : j % 8 === 0 ? "#1C383A" : "#13282B") + "99";
      }, { w: 80, h: 80, n: 9, force: .8 });
      pantalon(L, pliV2("#162228", 8, .9), { b: "#10141A", bh: .16, r: [.18, .15, .14] });
      haut(L, pliV2("#101E22", 6, .8));
      plaques(L, "#7FE0C4", [[[[0, 2.5, .33], [0, 2.1, .37], [0, 1.5, .37]], [.015, .015, .015]]]);
      veste(L, f, P5([[2.72, .27, .25], [2.48, .48, .36], [1.9, .44, .38], [1.4, .50, .44], [.26, .72, .66]]), { a: v => 5 + v * 4, bord: "#5FC7AE", lb: 1.4, h: 80, p: { fx: 9, drap: 2 } });
      revers(L, "#1E4644", 1.86, .43);
      return { t: M2(f, { bas: "#5FC7AE", hb: 2 }), r: [.155, .165, .17], fx: 9 };
    },

    /* Armure de nacre : vraie hiérarchie de valeurs perlée + plaques d'armure lisibles */
    nacre(L) {
      const f = avecPlis((i, j) => {
        const g = Math.floor(j / 10), u = (i + (g % 2) * 8) % 16 - 7.5, v = j % 10, b = Math.hypot(u, v);
        if (Math.abs(b - 7.6) < .7) return "#6E7A9E";
        if (Math.abs(b - 6.2) < .8) return "#FFFFFF99";
        return (v < 4 ? "#E6E2F6" : "#C8CBE4") + "99";
      }, { w: 80, h: 54, n: 8, force: .85 });
      jambes(L, { x: .185, h: 1.3, r: .145, c: "#9EA6C4", b: "#DCE0F2", bh: .50, k: 1.05, sem: "#5E6A8E" });
      haut(L, pan(80, 54, f), P5([[2.62, .22, .20], [2.46, .455, .34], [1.96, .43, .36], [1.50, .37, .33], [.96, .56, .50]]), { p: { fx: 11, drap: 2, mou: [1.2, 1, .02, 0] } });
      epaulieres(L, pan(20, 18, f), .23, { fx: 11, drap: 2 });
      L.push(new Piece(uni("#F4F1FA", .2), { os: "corps" }).tour([[0, 2.74, 0, .20, .18], [0, 2.64, .02, .24, .22], [0, 2.54, .03, .34, .27]], 12));
      boutons(L, "#5AC2D6", [[0, 2.56, .31]]);
      ceinture(L, "#4B5A88", OR, 1.50, .41, 12);
      return { drap: 2, t: M2(f, { bas: "#6E7A9E", hb: 3 }), r: [.15, .155, .155], fx: 11 };
    },

    /* Patchwork : grands carrés (16 px) à palette équilibrée + plis par-dessus */
    patchwork(L) {
      const P = [LAV, "#5DA4A8", "#C86A84", "#D8B654", "#983844", "#466E50", "#EDE5D6", "#354B74"];
      const f = avecPlis((i, j) => {
        const a = i >> 4, b = j >> 4, c = P[(a * 3 + b * 5) % 8], x = i & 15, y = j & 15;
        if (x === 0 || y === 0) return (i + j) % 2 ? CREME : ombre(c, -.35);
        return c;
      }, { w: 80, h: 72, n: 9, force: .95 });
      jambes(L, { h: .7, c: "#33283F", b: "#5A3A34", bh: .40 });
      corps(L, pan(80, 72, f), [...BUSTE, [0, 1.2, 0, .58, .50], [0, .36, 0, .78, .68]], 10, ROBE);
      col(L, CREME, .11, -.05);
      ceinture(L, "#5A3A34", OR, 1.54, .42, 12);
      return { t: M2(f, { bas: CREME, hb: 2 }), r: [.14, .165, .19] };
    },

    /* ── Les 6 robes « Prodiges » différenciées en géométrie 3D ── */

    /* 1/6 Marbre : colonne grecque droite et sculpturale + drapé d'épaule asymétrique + veines subtiles */
    marbre(L) {
      const f = avecPlis((i, j) => {
        const v = Math.sin(i * .18 + j * .11 + Math.sin(j * .15) * 1.6);
        if (v > .96) return OR + "99";
        if (v > .92) return "#DCD6CC";
        return "#F4F0E8";
      }, { w: 96, h: 80, n: 12, force: .9 });
      jambes(L, { h: .5, c: "#E6E2EA", b: OR, bh: .14, k: .85 });
      robe(L, pan(96, 80, f), [[1.52, .37, .32], [1.0, .43, .38], [.18, .50, .45]], { p: { fx: 5, mou: OURLET } });
      /* Drapé d'épaule doré asymétrique */
      corps(L, pan(48, 10, (i, j) => j < 2 || j > 7 ? OR + "99" : "#F4F0E8"), [[0, 2.46, 0, .45, .34], [0, 2.22, 0, .44, .34]], 12, { mod: p => [p[0], p[1] - p[0] * .65 - .12, p[2]], p: { fx: 5 } });
      ceinture(L, OR, "#FFF3B0", 1.64, .39, 12);
      return { t: M2(pliV2("#F4F0E8", 6), { bas: OR, hb: 3 }), r: [.13, .15, .18] };
    },

    /* 2/6 Vague : jupe à 3 volants superposés ondulés (fini le cône plat) */
    vague(L) {
      const V = ["#EAF6F6", AQUA, "#4F9DB8", "#2F6F9A", "#223C74"];
      const f = avecPlis((i, j) => {
        const w = Math.sin(i / 80 * TAU * 4) * 2.2, b = (j + w) / 14, k = Math.min(4, Math.max(0, Math.floor(b))), fr = b - Math.floor(b);
        return (fr < .14 ? "#FFFFFF" : V[k]) + "99";
      }, { w: 80, h: 64, n: 10, force: .8 });
      jambes(L, { h: .6, c: "#223C74", b: "#2F5F86", bh: .26 });
      haut(L, pan(80, 48, f), P5([[2.62, .20, .18], [2.46, .42, .30], [1.92, .35, .29], [1.56, .37, .32]]), { p: { fx: 6 } });
      /* 3 étages de volants ondulés */
      [[1.58, .38, 1.06, .56, 0], [1.14, .48, .66, .70, 1], [.72, .58, .22, .82, 2]].forEach(([y0, r0, y1, r1, q]) => {
        corps(L, pan(80, 24, (i, j) => (j > 19 ? "#FFFFFF" : V[q + 1]) + "99"), P5([[y0, r0, r0 * .9], [y1, r1, r1 * .9]]), 16, {
          mod: (p, a, j) => j ? [p[0], p[1] + Math.sin(a * 6 + q) * .05, p[2]] : p,
          p: { fx: 6, deux: 1, mou: [y0, .8, .05, q] }
        });
      });
      return { t: M2(pliV2("#4F9DB8", 6), { bas: "#FFFFFF", hb: 2 }), r: [.13, .16, .22] };
    },

    /* 3/6 Braises : col montant structuré + ourlet flammé déchiqueté + lueur rougeoyante lisible */
    braises(L) {
      const f = avecPlis((i, j) => {
        const lueur = j > 52 ? (j > 68 ? "#F5A64299" : "#C8323E99") : "#2E1928";
        return lueur;
      }, { w: 80, h: 80, n: 10, force: .85 });
      jambes(L, { h: .65, c: "#24121E", b: "#24121E", bh: .38 });
      corps(L, pan(80, 80, f), [...BUSTE, [0, 1.54, 0, .38, .33], [0, 1.0, 0, .58, .50], [0, .26, 0, .78, .68]], 16, {
        mod: (p, a, j) => j === 5 ? [p[0], p[1] + Math.abs(Math.sin(a * 5)) * .16, p[2]] : p,
        p: { fx: 3, deux: 1, mou: [1.8, .6, .05, 0] }
      });
      /* Col montant dramatique */
      corps(L, pan(48, 12, (i, j) => j < 3 ? "#E85A3C" : "#2E1928"), [[0, 2.86, -.04, .30, .24], [0, 2.60, -.02, .36, .30]], 12, { p: { deux: 1 } });
      ceinture(L, "#9E2030", OR, 1.56, .40, 12);
      return { t: M2(pliV2("#2E1928", 6), { bas: "#E85A3C", hb: 4 }), r: [.13, .16, .22] };
    },

    /* 4/6 Aurore : gradient adouci avec plis 3D + voile flottant derrière les épaules */
    aurore(L) {
      const f = avecPlis((i, j) => {
        const t = j / 80;
        const c = t < .35 ? mel("#3A3678", "#508EA4", t / .35) : t < .7 ? mel("#508EA4", "#B86A9C", (t - .35) / .35) : mel("#B86A9C", "#2A225A", (t - .7) / .3);
        return c + "99";
      }, { w: 80, h: 80, n: 11, force: .95 });
      jambes(L, { h: .65, c: NUIT, b: CREME, bh: .36 });
      robe(L, pan(80, 80, f), [[1.52, .36, .31], [1.10, .54, .48], [.24, .78, .70]], { p: { fx: 2, mou: [1.8, .6, .05, 0] } });
      /* Voile aurore flottant derrière les épaules */
      const voile = new Piece(pan(24, 32, (i, j) => mel("#80CED0", "#D882B4", j / 32) + "99"), { os: "corps", deux: 1, fx: 2, mou: [2.4, .5, .10, 0] });
      voile.grille(8, 4, (i, j) => { const a = (i / 8 - .5) * 2.2, v = j / 4, r = .48 + v * .45; return [Math.sin(a) * r, 2.52 - v * 1.9, -Math.cos(a) * r * .85 - .06]; });
      L.push(voile);
      ceinture(L, CREME, OR, 1.56, .38, 12);
      return { t: M2(pliV2("#4A4488", 6), { bas: CREME, hb: 3 }), r: [.13, .16, .20], fx: 2 };
    },

    /* 5/6 Floraison : taille marquée + manches bouffantes + col pétales + fleurs intégrées aux plis */
    floraison(L) {
      const P = [ROSE, "#FFF6FA", "#F7B9CE", "#C9C0F0"], c = "#3B6444";
      const f = avecPlis((i, j) => {
        const m = Math.floor(j / 16), a = (i + (m % 2) * 8) % 16 - 7.5, g = Math.floor((i + (m % 2) * 8) / 16), b = j % 16 - 7.5, r = Math.hypot(a, b);
        if (r < 1.6) return JAUNE + "99";
        if (r < 4.2 && Math.cos(Math.atan2(b, a) * 5 + g) > -.2) return P[(g * 3 + m * 5) % 4] + "99";
        return c;
      }, { w: 96, h: 80, n: 10, force: .95 });
      jambes(L, { h: .4, c: CREME, b: VERT, bh: .14, k: .9 });
      robe(L, pan(96, 80, f), [[1.56, .34, .29], [1.18, .56, .50], [.20, .78, .72]], { p: { fx: 13, drap: 2 } });
      /* Col pétales */
      corps(L, pan(48, 8, (i, j) => j > 5 && i % 8 > 5 ? null : "#F7B9CE"), P5([[2.58, .28, .24], [2.42, .48, .36]]), 14, { p: { deux: 1 } });
      ceinture(L, "#F7B9CE", JAUNE, 1.58, .36, 12);
      return { t: M2(f, { bas: "#F7B9CE", hb: 3 }), r: [.19, .20, .14], court: .42, fx: 13, drap: 2 };
    },

    /* 6/6 Nuit étoilée : contrastes plus profonds + manches enrichies (M2) */
    nuit(L) {
      jambes(L, { h: .68, c: "#161432", b: "#161432", bh: .40 });
      corps(L, T(80, 96, t => {
        t.tout(pliV2("#24205C", 10, 1.1));
        etoiles(8, 56, "99")(t);
        t.r(0, 89, 80, 7, OR);
        for (let i = 0; i < 80; i++) GREC.forEach((l, b) => l[i % l.length] === "X" && t.p(i, 90 + b, "#1A1744"));
        t.x.clearRect(36, 24, 9, 9);
        t.carte(36, 24, ["..XXX....", ".XXX.....", "XXX......", "XXX......", "XXX......", "XXXX....X", ".XXXXXXX.", "..XXXXX.."], { X: "#FFF3B0" });
      }), [...BUSTE, [0, 1.24, 0, .54, .47], [0, .24, 0, .82, .74]], 12, { bas: 1, p: { fx: 1, drap: 2, mou: OURLET } });
      corps(L, T(64, 16, t => t.tout((i, j) => j > 13 ? OR : pliV2("#221E58", 6)(i, j, 16))), [[0, 2.68, 0, .24, .22], [0, 2.50, .01, .50, .37], [0, 2.22, .01, .54, .44]], 12);
      boutons(L, OR, [[0, 2.5, .37]]);
      return { t: M2(pliV2("#221E58", 6), { bas: OR, hb: 3 }), r: [.13, .165, .23] };
    },

    /* ═══════════════════════════════════════════════════════════
       3. LES 19 TENUES « 13–14/20 » — FINITIONS HAUTE QUALITÉ
       ═══════════════════════════════════════════════════════════ */

    /* Astronaute : anneau de casque net, bottes massives, sac PLSS dépassant aux épaules */
    astronaute(L) {
      const f = pliV2("#F2F4FA", 9, .95), jt = (i, y) => y % 9 === 0 ? "#9AA3B8" : pliV2("#ECEFF8", 6, .85)(i, y, 32);
      pantalon(L, jt, { b: "#C9CEDC", bh: .40, r: [.23, .21, .21], x: .21, k: 1.35, sem: "#C9304A", taille: [.46, .40] });
      haut(L, (i, y) => {
        const x = i - 39.5;
        if (Math.abs(x) < 9 && y > 14 && y < 28) return y === 15 || Math.abs(x) > 8 || y === 27 ? "#6E768E" : Math.abs(x + 4) < 2 && y < 20 ? "#C9304A" : Math.abs(x) < 1.4 && y < 20 ? JAUNE : Math.abs(x - 4) < 2 && y < 20 ? "#2F8F6A" : y > 21 && y < 25 ? "#1A2338" : "#C9CEDC";
        if (Math.abs(x) > 14 && Math.abs(x) < 17) return "#C9304A";
        return f(i, y);
      }, P5([[2.68, .32, .30], [2.50, .50, .40], [1.92, .50, .42], [1.32, .48, .42], [1.12, .46, .40]]));
      /* Collier rigide de casque */
      corps(L, pan(48, 8, metalAcier), [[0, 2.78, 0, .38], [0, 2.62, 0, .42]], 14);
      /* Sac dorsal PLSS visible au-dessus des épaules en 3/4 */
      L.push(new Piece(uni("#D4DAE8", .14), { os: "corps" }).boite([0, 2.18, -.54], [.78, 1.12, .30]));
      return { t: M2(jt, { bas: "#C9304A", hb: 3 }), r: [.19, .20, .18] };
    },

    /* Armure d'or : vrai métal or/bronze (metalOr) + cape dorsale contrastée */
    armureor(L) {
      const R = "#9E2232", A = (i, j) => metalOr(i, j, "99");
      jambes(L, { x: .185, h: 1.3, r: .145, c: R, b: OR, bh: .54, k: 1.1, sem: "#6B3A18" });
      COTES.forEach(s => L.push(new Piece(pan(16, 16, metalOr), { os: s < 0 ? "jambeG2" : "jambeD2" }).boule([s * .19, .62, .08], .13, 7)));
      corps(L, pan(80, 24, pliV2(R, 9, 1.1)), P5([[1.44, .40, .35], [.98, .54, .48]]), 12, { p: { mou: OURLET } });
      haut(L, pan(80, 48, A), P5([[2.62, .22, .20], [2.46, .46, .35], [2.02, .46, .40], [1.56, .38, .33], [1.36, .42, .37]]), { p: { fx: 5, drap: 2 } });
      epaulieres(L, pan(16, 16, A), .23, { fx: 5, drap: 2 });
      ceinture(L, "#6B3A18", "#FFF2B2", 1.48, .44, 12);
      boutons(L, R, [[0, 2.22, .41]]);
      return { t: M2(A, { bas: "#6B3A18", hb: 2 }), r: [.155, .155, .165], fx: 5, drap: 2 };
    },

    /* Chevalier : vrai métal acier bleu-ardoise (metalAcier) + tabard contrasté */
    chevalier(L, k) {
      jambes(L, { x: .185, h: 1.3, r: .145, c: "#6E7892", b: ACIER, bh: .58, k: 1.1, sem: "#3E4864" });
      COTES.forEach(s => L.push(new Piece(pan(16, 16, metalAcier), { os: s < 0 ? "jambeG2" : "jambeD2" }).boule([s * .19, .64, .08], .13, 7, [1, .9, 1])));
      haut(L, pan(80, 48, metalAcier), P5([[2.62, .22, .20], [2.46, .455, .35], [2.02, .46, .40], [1.56, .39, .34], [1.4, .42, .37]]));
      corps(L, pan(80, 24, (i, j) => j % 8 === 0 ? "#3E4864" : metalAcier(i, j)), P5([[1.46, .41, .36], [1, .56, .50]]), 12);
      epaulieres(L, pan(16, 16, metalAcier), .23);
      corps(L, pan(64, 24, pliV2(k.tissu, 8, 1.1)), P5([[2.36, .49, .40], [2.1, .50, .44], [1.7, .46, .40], [1.5, .45, .40]]), 12, { p: { deux: 1 } });
      plaques(L, k.tissu, [[[[0, 1.5, .4], [0, 1.1, .54], [0, .62, .62]], [.16, .18, .2]], [[[0, 1.5, -.4], [0, 1.1, -.54], [0, .62, -.62]], [.16, .18, .2], [0, 0, -1]]], { mou: OURLET });
      ceinture(L, CUIR, OR, 1.50, .47, 12);
      L.push(new Piece(T(12, 12, t => t.carte(1, 1, ["..XXXXXX..", ".X.XXXX.X.", "XXXXXXXXXX", ".X.X..X.X.", ".X.X..X.X.", "XXXXXXXXXX"], { X: CREME })), { os: "corps", deux: 1 }).grille(1, 1, (i, j) => [-.17 + i * .34, 2.18 - j * .3, .46]));
      return { t: M2(metalAcier, { bas: "#3E4864", hb: 2 }), r: [.155, .15, .165] };
    },

    /* Hakama : plis marqués + taille légèrement abaissée */
    hakama(L, k) {
      const c = mel(k.tissu, NOIR, .35), B = "#F2EFF8", j2 = pan(40, 48, pliV2(c, 7, 1.35));
      NUE(L, k);
      veste(L, pliV2(B, 8, .9), P5([[2.67, .23, .21], [2.48, .46, .335], [1.92, .42, .36], [1.4, .40, .35]]), { a: v => Math.max(0, 6.5 - v * 13), bord: "#FFFFFF", lb: 3 });
      const b = corps(L, drap(c), P5([[1.54, .43, .38], [1.36, .455, .40], [1.14, .42, .38], [1.02, .30, .26]]), 12, { bas: 1 });
      COTES.forEach(s => {
        L.push(new Piece(j2, { os: s < 0 ? "jambeG" : "jambeD", pli: [.62, .2], soude: b }).tour([[s * .20, 1.36, 0, .23, .34], [s * .22, .62, 0, .28, .36], [s * .25, .14, 0, .33, .41]], 9),
          new Piece(drap(CREME, { bas: CUIR, hb: 5 }), { os: s < 0 ? "jambeG2" : "jambeD2" }).tour([[s * .22, .16, 0, .10], [s * .22, .08, .10, .13, .22], [s * .22, 0, .10, .13, .22]], 6, { bas: 1 }));
      });
      ceinture(L, ombre(c, -.28), ombre(c, -.28), 1.50, .445, 12);
      plaques(L, ombre(c, .12), [[[[-.17, 1.54, .43], [0, 1.51, .47], [.17, 1.54, .43]], [.03, .05, .03]], ...COTES.map(s => [[[s * .02, 1.49, .47], [s * .07, 1.32, .48], [s * .10, 1.10, .47]], [.03, .04, .045]])]);
      return { t: M2(pliV2(B, 7), { bas: "#C8C2DA", hb: 2 }), r: [.155, .20, .21] };
    },

    /* Robe Empire : ivoire/pastel lumineux + vrais plis en fuseau + ruban sous poitrine net */
    empire(L, k) {
      const c = mel(k.tissu, "#FFFDF8", .48);
      jambes(L, { h: .4, c: CREME, b: ROSE, bh: .12, k: .8 });
      robe(L, T(96, 80, t => {
        t.tout(pliV2(c, 11, 1.15, { ceint: 20 }));
        t.r(0, 73, 96, 7, "#FFFFFF");
        for (let i = 0; i < 96; i++) ["X...X...", ".X.X.X.X", "..X...X."].forEach((l, b) => l[i % 8] === "X" && t.p(i, 75 + b, OR));
      }), [[2.06, .36, .30], [1.92, .36, .31], [.12, .62, .58]], { buste: P5([[2.58, .24, .20], [2.46, .41, .30], [2.20, .39, .32]]) });
      ceinture(L, k.tissu, OR, 2.02, .375, 12);
      return { t: M2(pliV2("#FFFFFF", 6), { bas: k.tissu, hb: 3 }), r: [.19, .165], court: .3 };
    },

    /* Trench : contraste beige/camel plus riche + revers nets + manches M2 */
    trench(L) {
      const c = "#CFAF7E", f = "#9A7A4C";
      pantalon(L, pliV2("#3E3B4E", 8, .95), { b: CUIR });
      haut(L, pliV2(CREME, 6, .75));
      cravate(L, ROUGE);
      veste(L, pliV2(c, 10, 1.2, { ceint: 34 }), P5([[2.66, .24, .22], [2.48, .48, .355], [1.9, .43, .37], [1.4, .45, .40], [.42, .66, .60]]), { a: v => v < .4 ? 7 - v * 14 : 1.4 + (v - .4) * 6, bord: f, lb: 1.4, h: 72 });
      L.push(new Piece(pan(48, 16, pliV2(ombre(c, .06), 6, .9)), { os: "corps", deux: 1 }).fendu(P5([[2.66, .25, .23], [2.5, .50, .37], [2.22, .50, .43]]), 12, () => .22, 0, 2));
      revers(L, ombre(c, .16), 1.9, .44);
      ceinture(L, f, CUIR, 1.50, .465, 12);
      boutons(L, CUIR, [[-.16, 1.78, .44], [.16, 1.78, .44], [-.18, 1.22, .49], [.18, 1.22, .49]]);
      return { t: M2(pliV2(c, 7), { bas: f, hb: 4 }), r: [.16, .17, .175] };
    },

    /* Smoking : noir bleu-nuit lisible (#222436) + reflets satinés sur revers */
    smoking(L) {
      const c = "#222436";
      pantalon(L, (i, j) => Math.abs(i - 8) < 1 || Math.abs(i - 24) < 1 ? "#58607C" : pliV2(c, 8, 1.0)(i, j, 32), { b: "#141420", r: [.18, .155, .145] });
      haut(L, (i, j) => { const x = Math.abs(i - 39.5); return j > 32 ? "#4A2438" : x > 3 && x < 12 && x % 3 < 1 ? "#D2D6E6" : "#FFFFFF"; });
      boutons(L, NOIR, [[0, 2.24, .34], [0, 2.02, .35], [0, 1.80, .35]]);
      papillon(L, NOIR);
      veste(L, pliV2(c, 10, 1.15), VCOURTE, { a: v => v < .56 ? 9 - v * 13 : 1.6 + (v - .56) * 7 });
      revers(L, "#4B526E", 1.62, .41);
      plaques(L, "#C9304A", [[[[.25, 2.2, .41], [.25, 2.1, .43]], [.05, .02]]]);
      return { t: M2(pliV2(c, 7), { bas: "#FFFFFF", hb: 2 }), r: [.155, .15, .145] };
    },

    /* Costume : veste plus cintrée/structurée + rayures tennis avec ombrage de plis */
    costume(L, k) {
      const c = mel(k.tissu, NOIR, .42), f = avecPlis((i, j) => i % 6 === 0 ? ombre(c, .22) : c, { n: 9, force: .9 });
      pantalon(L, f, { b: CUIR, r: [.18, .155, .145] });
      haut(L, (i, j) => Math.abs(i - 39.5) < 6 - j * .22 ? "#FFFFFF" : pliV2(ombre(k.tissu, -.12), 6)(i, j));
      cravate(L, (i, j) => (i + j) % 5 < 2 ? JAUNE : ROUGE);
      veste(L, f, P5([[2.66, .24, .22], [2.48, .465, .345], [1.92, .41, .35], [1.4, .42, .37], [1.10, .45, .40]]), { a: v => v < .5 ? 8 - v * 14 : 1 + (v - .5) * 6 });
      revers(L, ombre(c, .14), 1.66, .41);
      col(L, "#FFFFFF", .06, .06);
      boutons(L, OR, [[.03, 1.58, .41]]);
      plaques(L, CREME, [[[[.26, 2.16, .4], [.27, 2.1, .4]], [.05, .05]]]);
      return { t: M2(f, { bas: "#FFFFFF", hb: 2 }), r: [.155, .15, .145] };
    },

    /* Bûcheron : tartan avec plis + bas de chemise souple */
    bucheron(L) {
      const f = avecPlis(tartan("#B3303E", NOIR, CREME), { n: 9, force: .9 });
      pantalon(L, pliV2(JEAN, 8, 1.0), { b: "#9A6434", bh: .34, r: [.19, .17, .165], k: 1.12 });
      haut(L, pliV2("#F0EBE0", 7, .8));
      veste(L, f, P5([[2.66, .24, .22], [2.48, .465, .34], [1.92, .42, .36], [1.4, .43, .38], [1.14, .45, .40]]), { a: v => 5 - v * 2 });
      col(L, "#B3303E");
      return { t: M2(f, { bas: "#7A1E28", hb: 2 }), r: [.15, .16, .15], court: .66 };
    },

    /* Pyjama : motifs lunes/étoiles intégrés dans des plis de volume (fini le papier peint) */
    pyjama(L) {
      const f = avecPlis((i, j) => {
        const a = i % 14, b = (j + (Math.floor(i / 14) % 2) * 7) % 14, d = Math.hypot(a - 7, b - 7), e = Math.hypot(a - 8.6, b - 6.2);
        return d < 3.2 && e > 2.6 ? JAUNE : a === 2 && b === 2 ? CREME : "#7299CC";
      }, { n: 8, force: 1.0 });
      pantalon(L, f, { b: ROSE, bh: .20, r: [.21, .20, .19], k: 1.15, sem: CREME });
      haut(L, (i, j) => Math.abs(i - 39.5) < 1 ? CREME : f(i, j), P5([[2.66, .23, .21], [2.48, .46, .33], [1.92, .46, .38], [1.3, .50, .43], [1.04, .52, .45]]));
      col(L, CREME);
      boutons(L, CREME, [[0, 2.1, .39], [0, 1.8, .41], [0, 1.5, .44]]);
      return { t: M2(f, { bas: CREME, hb: 2 }), r: [.16, .185, .185] };
    },

    /* Plage : chemise hibiscus avec ombrage de plis + t-shirt blanc ombré bleu-lavande */
    plage(L, k) {
      const c = k.tissu, f = avecPlis((i, j) => {
        const a = i % 20 - 10, b = (j + (Math.floor(i / 20) % 2) * 9) % 18 - 9, t = Math.atan2(b, a), r = Math.hypot(a, b);
        return r < 6 && Math.abs(Math.sin(t * 2.5)) > .55 ? (r < 2 ? JAUNE : "#FFFFFF") : r < 7.4 && Math.abs(Math.sin(t * 2.5)) < .2 ? "#3E8A5B" : c;
      }, { n: 8, force: .85 });
      jambes(L, { x: .185, h: 1, r: .12, c: k.peau, b: "#9A6438", bh: .10, k: .85 });
      const b = corps(L, pan(48, 24, pliV2("#EDE0C0", 8, .95)), P5([[1.44, .40, .35], [1.20, .44, .39], [1.04, .41, .37]]), 10, { bas: 1 });
      COTES.forEach(s => L.push(new Piece(pan(24, 20, pliV2("#EDE0C0", 6, .9)), { os: s < 0 ? "jambeG" : "jambeD", pli: [.62, .13], soude: b }).tour([[s * .18, 1.26, 0, .205], [s * .195, .76, 0, .22]], 8)));
      NUE(L, k);
      haut(L, pliV2("#F8F6F4", 7, .9), P5([[2.4, .40, .30], [1.92, .38, .31], [1.2, .41, .36]]));
      veste(L, f, P5([[2.64, .24, .22], [2.46, .48, .35], [1.9, .49, .41], [1.2, .54, .47]]), { a: v => 7 + v * 2, p: { drap: 2 } });
      ceinture(L, CUIR, OR, 1.42, .43, 10);
      col(L, c, .12, .01);
      return { drap: 2, t: M2(f), r: [.175, .21], court: .5 };
    },

    /* Restaurateur : blouse blanche ombrée bleu-lavande (fini le blanc plat) */
    restaurateur(L) {
      pantalon(L, pliV2(JEAN, 8, 1.0), { b: CREME, sem: AQUA });
      haut(L, raies(AQUA, CREME, 6, 2, 1));
      veste(L, (i, j) => j > 36 && j < 46 && Math.abs(Math.abs(i - 39.5) - 18) < 6 ? (j < 38 ? "#B8C0D6" : "#E8ECF6") : pliV2("#F8F9FC", 10, .95)(i, j, 64),
        P5([[2.66, .24, .22], [2.48, .47, .35], [1.9, .43, .37], [1.4, .46, .41], [.66, .58, .52]]), { a: v => 6 - v * 3 });
      revers(L, "#E8ECF6", 1.9, .41);
      poches(L, "#5A6472", [[.24, 2.1, .40, .03, .14, 0, .03], [.30, 2.1, .39, .03, .18, 0, .03]]);
      return { t: M2(pliV2("#F8F9FC", 7, .9)), r: [.155, .165, .165] };
    },

    /* Scribe : plissé blanc plus lisible + tablier égyptien net */
    scribe(L, k) {
      jambes(L, { h: .9, c: k.peau, b: OR, bh: .10, r: .12, k: .8 });
      haut(L, pan(80, 48, pliV2("#FAF6EE", 10, 1.05)));
      corps(L, pan(96, 48, pliV2("#F8F4EA", 12, 1.25)), P5([[1.50, .395, .34], [1.20, .46, .41], [.62, .56, .52]]), 12, { p: { mou: OURLET } });
      plaques(L, T(12, 24, t => t.tout((i, j) => j > 20 ? OR : i === 0 || i === 11 ? OR : j % 6 < 2 ? "#2F6F9A" : j % 6 < 4 ? ROUGE : "#4FA8A0")), [[[[0, 1.44, .38], [0, 1.1, .48], [0, .68, .56]], [.09, .12, .15]]], { mou: [1.4, 1.4, .02, 0] });
      ceinture(L, OR, "#2F6F9A", 1.50, .40);
      corps(L, pan(48, 6, (i, j) => j < 2 ? OR : "#F5F1E6"), [[0, 2.50, 0, .44, .32], [0, 2.30, 0, .43, .33]], 10, { mod: p => [p[0], p[1] - p[0] * .9 - .3, p[2]] });
      return { t: M2(pliV2("#FAF6EE", 6, .9)), r: [.15, .185], court: .3 };
    },

    /* Prêtresse : drapé plus doux aux épaules + plis ivoire plus lisibles */
    pretresse(L, k) {
      const c = mel(k.tissu, "#FFFFFF", .15);
      jambes(L, { h: .5, c: k.peau, b: OR, bh: .10, r: .11, k: .8 });
      NUE(L, k);
      robe(L, T(96, 80, t => {
        t.tout(pliV2("#FAF6EE", 11, 1.05));
        t.r(0, 73, 96, 7, "#FFFFFF");
        for (let i = 0; i < 96; i++) GREC.forEach((l, b) => l[i % l.length] === "X" && t.p(i, 74 + b, OR));
      }), [[2.0, .39, .33], [1.7, .38, .33], [1.3, .46, .41], [.12, .66, .60]], { buste: P5([[2.50, .41, .30], [2.30, .42, .33]]), p: { drap: 2 } });
      plaques(L, pan(12, 48, (i, j) => i < 2 || i > 9 || j > 44 ? OR : i === 5 || i === 6 ? ombre(c, .26) : c), [[[[-.32, 2.56, .16], [-.20, 2.30, .37], [.02, 1.98, .43], [.20, 1.70, .40]], [.075, .08, .08, .07]], [[[-.32, 2.56, -.16], [-.12, 2.20, -.40], [.20, 1.74, -.40]], [.075, .09, .08], [0, 0, -1]], [[[.22, 1.66, .41], [.26, 1.20, .52], [.28, .62, .62]], [.06, .08, .09]]], { mou: OURLET, drap: 2 });
      ceinture(L, OR, "#FFF3B0", 1.70, .41, 12);
      boutons(L, OR, [[-.32, 2.52, .20]]);
      return { t: drap(k.peau, { d: .04 }), r: [.105, .105], court: .1 };
    },

    /* Robe d'armoiries (medieval) : motifs héraldiques intégrés dans les plis */
    medieval(L) {
      jambes(L, { h: .68, c: VERT, b: "#5A3A34", bh: .34 });
      corps(L, T(80, 72, t => {
        t.tout((i, j) => {
          const b = i < 40 ? ROUGE : "#3F3894";
          return j > 66 ? JAUNE : j > 64 ? ombre(b, -.35) : pliV2(b, 9, 1.1)(i, j, 72);
        });
        for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) t.carte(i * 13 + 3, 36 + r * 14, ["..X..", ".XXX.", "XXXXX", ".XXX.", "..X.."], { X: i < 3 ? JAUNE : "#C8E6E8" });
      }), [...BUSTE, [0, 1.2, 0, .54, .48], [0, .26, 0, .82, .72]], 10, ROBE);
      ceinture(L, "#5A3A34", JAUNE, 1.66, .41, 10);
      corps(L, pan(60, 24, (i, j) => { const z = 13 + (4.5 - Math.abs(i % 10 - 4.5)) * 2; return j > z ? null : j > z - 2 ? JAUNE : pliV2(VERT, 6)(i, j, 24); }), [[0, 2.66, 0, .26, .24], [0, 2.50, .01, .50, .36], [0, 2.02, .01, .62, .48]], 12);
      return { t: M2(pliV2("#3F3894", 6), { bas: JAUNE, hb: 3 }), r: [.12, .16, .24] };
    },

    /* Mousquetaire : manches M2 plus vivantes + casaque mieux drapée */
    mousquetaire(L) {
      const c = "#3458A0";
      pantalon(L, pliV2("#423E52", 7, 1.0), { b: CUIR, bh: .68, r: [.21, .185, .15], k: 1.1 });
      COTES.forEach(s => L.push(new Piece(uni("#7A5244", .2), { os: s < 0 ? "jambeG2" : "jambeD2" }).tour([[s * .195, .74, 0, .24], [s * .20, .58, 0, .175]], 8)));
      haut(L, pliV2(CREME, 6, .75));
      veste(L, pliV2(c, 9, 1.15), P5([[2.66, .24, .22], [2.48, .48, .35], [1.92, .49, .41], [1.10, .64, .56]]), { a: v => 1.2 + v * 2, bord: "#E4E9F2", lb: 1.8 });
      L.push(new Piece(T(24, 24, t => t.carte(4, 3, [".......XX.......", "......XXXX......", ".......XX.......", ".......XX.......", "..X....XX....X..", ".XXXXXXXXXXXXXX.", ".XXXXXXXXXXXXXX.", "..X....XX....X..", ".......XX.......", ".......XX.......", ".......XX.......", "......XXXX......", ".......XX......."], { X: "#F4F7FC" })), { os: "corps", deux: 1 }).grille(1, 1, (i, j) => [-.28 + i * .56, 2.34 - j * .68, .42 + j * .05]));
      const p = new Piece(T(48, 6, t => t.tout((i, j) => j > 3 && i % 3 ? null : "#FFFFFF")), { os: "corps", deux: 1 });
      p.tour([[0, 2.68, 0, .24, .22], [0, 2.56, .02, .44, .34], [0, 2.44, .02, .49, .39]], 14);
      L.push(p);
      return { t: M2(pliV2("#62607A", 7), { bas: "#FFFFFF", hb: 4 }), r: [.16, .17, .16] };
    },

    /* Pourpoint : chausses bouffantes avec plis plus marqués + manches M2 */
    pourpoint(L, k) {
      const c = k.tissu;
      jambes(L, { x: .17, h: 1, r: .12, c: CREME, b: "#33283F", bh: .48 });
      corps(L, pan(80, 32, pliV2(ombre(c, -.14), 12, 1.4)), [[0, 1.62, 0, .36, .30], [0, 1.40, 0, .60, .52], [0, 1.06, 0, .58, .50], [0, .90, 0, .34, .30]], 12, { bas: 1 });
      corps(L, T(80, 40, t => {
        t.tout(pliV2(c, 9, 1.1));
        for (let j = 4; j < 34; j += 5) t.r(36, j, 8, 1, OR).r(39, j - 1, 2, 3, OR);
        [16, 24, 54, 62].forEach(x => t.r(x, 6, 2, 26, CREME));
        t.r(0, 36, 80, 4, OR);
      }), [...BUSTE.slice(0, 2), [0, 1.92, 0, .40, .33], [0, 1.60, 0, .40, .34], [0, 1.44, 0, .49, .42]], 10, { bas: 1 });
      return { t: M2((i, j) => i % 6 < 2 ? CREME : pliV2(c, 6)(i, j, 28), { bas: CREME, hb: 4 }), r: [.19, .185, .18] };
    },

    /* Dandy : frac sombre avec plis bleu-nuit + manches M2 */
    dandy(L, k) {
      const c = mel(k.tissu, NOIR, .35);
      pantalon(L, avecPlis(raies("#D8D2E4", "#A89EC0", 5, 1), { w: 32, h: 32, n: 6, force: .7 }), { b: "#17101C", r: [.17, .14, .13] });
      haut(L, avecPlis((i, j) => (i + j) % 6 === 0 ? OR : mel(k.tissu, OR, .45), { n: 6, force: .75 }));
      plaques(L, "#FFFFFF", [[[[0, 2.62, .3], [0, 2.44, .4], [0, 2.24, .4]], [.12, .13, .04]]]);
      veste(L, pliV2(c, 10, 1.2), P5([[2.7, .27, .25], [2.48, .465, .345], [1.86, .40, .35], [1.5, .42, .37], [.5, .56, .52]]), { a: v => v < .38 ? 7 - v * 7 : 4.2 + (v - .38) * 44, h: 64 });
      revers(L, "#2A2B3D", 1.8, .40);
      boutons(L, OR, [[-.18, 1.76, .39], [.18, 1.76, .39], [-.17, 1.58, .39], [.17, 1.58, .39]]);
      return { t: M2(pliV2(c, 7), { bas: "#FFFFFF", hb: 2 }), r: [.165, .145, .14] };
    },

    /* Redingote (manteau) : ajout de revers 3D + plis textiles + manches M2 */
    manteau(L, k) {
      const c = k.tissu, n = ombre(c, -.35);
      pantalon(L, pliV2("#423E52", 8, .95), { b: "#1F1A28", bh: .30 });
      haut(L, T(48, 32, t => { t.tout(pliV2(CREME, 6, .85)); for (let j = 4; j < 28; j += 6) t.r(23, j, 2, 2, OR); }), [[0, 2.6, 0, .20, .18], [0, 2.44, 0, .37, .27], [0, 1.50, 0, .34, .29]], { bas: 1 });
      veste(L, pliV2(c, 10, 1.2), P5([[2.64, .24, .22], [2.48, .46, .34], [1.80, .39, .33], [1.40, .49, .43], [.48, .72, .66]]), { a: v => v < .42 ? 7 - v * 11 : 2.4 + (v - .42) * 9, bord: n, lb: 1.5, h: 72 });
      revers(L, n, 1.88, .41);
      boutons(L, OR, [[-.20, 1.96, .36], [.20, 1.96, .36], [-.18, 1.70, .37], [.18, 1.70, .37]]);
      return { t: M2(pliV2(c, 7), { bas: n, hb: 4 }), r: [.15, .15, .165] };
    }
  });
})();
