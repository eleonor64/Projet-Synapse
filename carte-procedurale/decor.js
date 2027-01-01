/* ════ Le peuplement du diorama : bâtisses, pont, escaliers, végétation, menus objets, habitants. */
(() => {
  const { BIOMES, plan, terrain, N, PALIER: PA, X, Z } = Diorama;
  const { nuance } = Maisons;
  const TAU = Math.PI * 2;
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const cache = new Map();                                   // les modèles répétés ne sont construits qu'une fois

  const fixe = (m, p, plus = {}) => { const W = DS.V.pose(p); return { m, pose: () => ({ W }), trait: .8, ...plus }; };
  const garde = (cle, f) => { let m = cache.get(cle); if (!m) { m = f(); m.fini(); cache.set(cle, m); } return m; };
  const galerie = id => garde("g:" + id, () => { const m = new DS.Mod(); DS_MODELES.find(x => x.id === id).f(m); return m; });
  const atelier = (id, seed) => garde("a:" + id + seed, () => {
    for (const c of Object.values(MondeGenerateurs.CATALOG)) { const it = c.items.find(i => i.id === id); if (it) return MondeGenerateurs.generate(it, seed, { sansMotte: true }); }
    throw Error("modèle inconnu : " + id);
  });
  const vegetal = (nom, k) => nom === "lavande" ? atelier("buisson_lavande", 3 + k) : /^(arbre_|buisson_)/.test(nom) ? atelier(nom, 3 + k * 8) : galerie(nom);

  /* ── habitants ── */
  const habitant = k => garde("h" + k, () => {
    const m = new DS.Mod(), r = DS.hasard(k * 41 + 9);
    const peau = pick(r, ["#F6CBA6", "#E9B48E", "#B9805E", "#F8D9BC"]), poil = pick(r, ["#4A3348", "#8A5438", "#D9A24A", "#2F2B3A", "#B4544A"]);
    const habit = ["#D9584C", "#4C7FB4", "#6C9C58", "#E0A93C", "#9A62A8", "#3E8E8A"][k % 6], robe = r() < .5;
    [-1, 1].forEach(s => m.peint("#4E3E48", "uni").boite(s * .055, 0, 0, .075, .15, .095));
    m.peint(habit, "tissu", { e: 3 }).tour(robe ? [[.17, .1], [.11, .25], [.085, .39]] : [[.11, .13], [.11, .27], [.09, .39]], 8);
    [-1, 1].forEach(s => { m.peint(habit, "uni").membre([[s * .09, .36, 0, .038], [s * .16, .22, .01, .032]], 5); m.peint(peau, "uni").boule(s * .165, .19, .012, .033, .033, .033, 5); });
    m.peint(peau, "uni").boule(0, .55, 0, .165, .16, .155, 9);
    m.peint("#2F2638", "uni", { net: 1 }).boite(-.06, .52, .148, .028, .05, .012).boite(.06, .52, .148, .028, .05, .012);
    m.peint("#F09090", "uni", { net: 1 }).boite(-.1, .49, .13, .034, .018, .012).boite(.1, .49, .13, .034, .018, .012);
    m.peint(poil, "poil").boule(0, .62, -.035, .185, .15, .17, 9);
    if (r() < .45) m.peint("#E4C47A", "toile", { e: 3 }).tour([[.27, .68], [.13, .71], [.11, .78], [0, .8]], 9);
    return m;
  });
  const ombreRonde = () => garde("ombre", () => { const m = new DS.Mod(); m.peint("#1E1A38"); m.tour([[0, 0], [1, 0]], 12, { ferme: 0 }); m.sansCreux = true; return m; });
  const oiseauAile = () => garde("aile", () => { const m = new DS.Mod(); m.sansCreux = true; m.peint("#FBFCFF", "uni", { net: 1 }); m.tri([0, 0, .06], [.3, .02, -.03], [0, 0, -.07]).tri([0, 0, -.07], [.3, .02, -.03], [0, 0, .06]); return m; });
  const bouffee = () => garde("fumee", () => { const m = new DS.Mod(); m.sansCreux = true; m.peint("#CFC8D4", "uni", { net: 1 }).boule(0, 0, 0, .09, .08, .09, 6); return m; });

  /* ── la barque ── */
  const barque = () => garde("barque", () => {
    const m = new DS.Mod();
    m.peint("#B9714A", "bois", { e: 2 }).loft([[0, .12, .42], [.1, .26, .66], [.2, .3, .72]], 8, { vif: 1 });
    m.peint("#7E4E40", "bois").loft([[.19, .31, .74], [.23, .31, .74]], 8, { vif: 1, ferme: 0 });
    m.peint("#D9A876", "bois").boite(0, .2, .12, .5, .035, .1).boite(0, .2, -.26, .46, .035, .1);
    m.peint("#8A6450", "bois").membre([[0, .2, 0, .025], [0, 1.15, 0, .018]], 5);
    m.peint("#F6EBD2", "toile", { net: 1 }).tri([.02, .36, 0], [.02, 1.08, 0], [.02, .36, .56]).tri([.02, .36, .56], [.02, 1.08, 0], [.02, .36, 0]);
    return m;
  });

  window.Diorama.monde = (seed, cle) => {
    const B = BIOMES[cle] || BIOMES.med, P = plan(seed, B), { H, T, id, dans, r, rue, mx, riv } = P;
    const pieces = [], sol = terrain(P, B, seed);
    pieces.push({ m: sol.sol, pose: () => ({}), trait: .7 }, { m: sol.eau, pose: () => ({}), sansTrait: true });

    const Y = (i, j) => H[id(i, j)] * PA;
    const ombre = (x, y, z, rx, rz = rx, v = .28) => pieces.push(fixe(ombreRonde(), { x, y: y + .012, z, sx: rx, sz: rz }, { voile: v }));
    const fumees = [];

    /* objets menus : un seul modèle, ombrage simple */
    const f = new DS.Mod(); f.sansCreux = true;

    /* ── monument ── */
    {
      const { i, j, w, d } = P.monument, x = X(i) + w / 2, z = Z(j) + d / 2, y = 3 * PA;
      const nom = B.monument[seed % B.monument.length];
      const m = nom === "temple" || nom === "tholos" ? galerie(nom) : atelier(nom, seed % 7 + 2);
      const s = nom === "temple" ? 1.08 : nom === "tholos" ? 1.5 : 1.55;
      /* parvis */
      f.peint(nuance(B.chemin, 1.07), "dallage", { e: .7, net: 1 }).boite(x, y - .06, z + .1, w - .9, .14, d - .5);
      const bas = m.min[1] < -1 ? 0 : .1;
      pieces.push(fixe(m, { x, y: y + bas, z, s }));
      ombre(x, y + .08, z, w * .42, d * .42, .2);
      /* deux bannières et deux vasques au sommet des marches */
      for (const k of [-1, 1]) {
        const bx = X(mx) + k * 1.55, bz = Z(8) + .45;
        f.peint("#7E6456", "bois").boite(bx, y, bz, .09, 1.5, .09).boite(bx + k * .2, y + 1.4, bz, .5, .05, .05);
        f.peint(pick(r, ["#C8504A", "#4C6FB0", "#8E5AA0", "#3E8E7A"]), "toile", { net: 1 }).plaque((k > 0 ? [[bx + .06, y + .72], [bx + .24, y + .6], [bx + .42, y + .72], [bx + .42, y + 1.4], [bx + .06, y + 1.4]] : [[bx - .42, y + .72], [bx - .24, y + .6], [bx - .06, y + .72], [bx - .06, y + 1.4], [bx - .42, y + 1.4]]), bz - .012, bz + .012);
      }
    }

    /* ── maisons ── */
    P.maisons.forEach((h, n) => {
      const x = X(h.i) + 1.5, z = Z(h.j) + 1.5, y = Y(h.i + 1, h.j + 1), ry = h.face * Math.PI / 2;
      const m = new DS.Mod(); Maisons.maison(m, seed * 13 + n * 7 + 1, cle, h.type); m.fini();
      pieces.push(fixe(m, { x, y: y + .02, z, ry, s: .96 }));
      ombre(x, y, z, 1.45, 1.3, .22);
      const [fx, fy, fz] = m.fumee, c = Math.cos(ry), s = Math.sin(ry);
      if (r() < .75) fumees.push([x + (fx * c + fz * s) * .96, y + fy * .96, z + (-fx * s + fz * c) * .96]);
    });

    if (P.moulin) {
      const x = X(P.moulin.i) + 1.5, z = Z(P.moulin.j) + 1.5, y = Y(P.moulin.i + 1, P.moulin.j + 1);
      const m = garde("moulin" + cle, () => {
        const q = new DS.Mod(), st = Maisons.STYLES[cle];
        q.peint(nuance(st.pierre, .85), "blocs", { e: 2 }).tour([[1, -.2], [.92, .35]], 10);
        q.peint(st.mur[0], "papier").tour([[.88, .35], [.66, 2.1]], 10);
        q.peint("#7A5444", "bois").tour([[.72, 2.08], [.72, 2.22]], 10);
        q.peint(st.toit[0], "tuile", { e: 1.4 }).tour([[.86, 2.2], [.5, 2.75], [0, 3.15]], 10, { vif: 1 });
        Maisons.porte(q, st, 0, .08, .9, { bois: "#7A5444", volet: st.volet[0] });
        Maisons.fenetre(q, st, 0, 1.45, .76, 0, { bois: "#7A5444", w: .24, h: .28 });
        Maisons.tonneau(q, .95, 0, .5); Maisons.caisse(q, -.95, 0, .55);
        return q;
      });
      const ailes = garde("ailes", () => {
        const q = new DS.Mod(); q.sansCreux = true;
        q.peint("#7A5444", "bois").boule(0, 0, 0, .14, .14, .14, 8);
        for (let k = 0; k < 4; k++) q.dans({ rz: k * TAU / 4 }, p => {
          p.peint("#7A5444", "bois").boite(0, .1, 0, .07, 1.55, .06);
          p.peint("#F4E8CC", "toile", { net: 1 }).boite(.2, .42, -.02, .34, 1.15, .03);
          for (let n = 0; n < 5; n++) p.peint("#9A7258", "bois").boite(.2, .42 + n * .27, 0, .4, .035, .045);
        });
        return q;
      });
      pieces.push(fixe(m, { x, y, z }));
      pieces.push({ m: ailes, trait: .8, pose: (e, t) => ({ x, y: y + 1.95, z: z + 1, rz: t * .55 }) });
      ombre(x, y, z, 1.4);
    }
    if (P.phare) {
      const x = X(P.phare.i) + 1.5, z = Z(P.phare.j) + 1.5, y = Y(P.phare.i + 1, P.phare.j + 1);
      pieces.push(fixe(atelier("phare", 4), { x, y, z, ry: -.3, s: 1.15 }));
      ombre(x, y, z, 1.3);
    }

    /* ── escaliers ── */
    for (const e of P.escaliers) {
      const x = X(e.i) + e.l / 2, z = Z(e.j), y = e.bas * PA, n = 5;
      for (let k = 0; k < n; k++) f.peint(nuance(B.roche, 1.06 + (k % 2) * .05), "blocs", { e: 2, net: 1 }).boite(x, y, z + (k + .5) * 1.05 / n, e.l - .16, PA * (n - k) / n + .012, 1.05 / n + .006);
      for (const s of [-1, 1]) {
        f.peint(nuance(B.roche, .9), "pierre").boite(x + s * (e.l / 2 - .02), y, z + .55, .18, .3, 1.15).boite(x + s * (e.l / 2 - .02), y + .28, z + .1, .18, PA - .06, .24);
        f.peint(nuance(B.roche, 1.12), "pierre").boite(x + s * (e.l / 2 - .02), y + PA + .22, z + .1, .24, .08, .3);
      }
    }

    /* ── le pont ── */
    const pontX = X(riv[rue]) + 1, pontZ = Z(rue) + 1, pontY = PA;
    {
      const q = new DS.Mod(), L = 3.3, n = 14, bosse = u => Math.sin(Math.PI * u) * .3;
      const pierre = nuance(B.roche, 1.05);
      for (let k = 0; k < n; k++) {
        const u = (k + .5) / n, x = -L / 2 + u * L, y = bosse(u);
        q.peint(nuance(B.chemin, k % 2 ? 1.14 : 1.24), "sable", { e: 1.2 }).boite(x, y - .08, 0, L / n + .01, .14, 1.7);
        const voute = Math.abs(x) < 1.02 ? Math.sqrt(1 - (x / 1.02) ** 2) * .5 - .46 : -.66;
        for (const s of [-1, 1]) {
          q.peint(nuance(pierre, .9 + (k % 3) * .06), "blocs", { e: 1.6 }).boite(x, voute, s * .9, L / n + .004, y - voute + .06, .2);
          q.peint(nuance(pierre, .97 + (k % 2) * .07), "pierre").boite(x, y + .04, s * .9, L / n - .02, .24, .18);
          if (Math.abs(x) < 1.02) q.peint(nuance(pierre, 1.15), "pierre").boite(x, voute - .06, s * .93, L / n - .02, .09, .2);
        }
      }
      for (const s of [-1, 1]) for (const t of [-1, 1]) {
        q.peint(pierre, "blocs", { e: 2 }).boite(t * (L / 2 - .08), -.1, s * .9, .26, .55, .28);
        q.peint(nuance(pierre, 1.14), "pierre").boite(t * (L / 2 - .08), .45, s * .9, .34, .08, .36);
      }
      q.sansCreux = true; q.fini();
      pieces.push(fixe(q, { x: pontX, y: pontY + .02, z: pontZ }));
    }

    /* ── place : fontaine et étals ── */
    {
      const x = X(mx), z = Z(rue + 3) + .1, y = PA;
      f.peint(nuance(B.roche, 1.1), "blocs", { e: 2 }).dans({ x, y, z }, q => {
        q.tour([[.9, 0], [.9, .24], [.8, .24], [.8, .08]], 12, { vif: 1, ferme: 0 });
        q.peint("#8FDCEB", "onde", { net: 1 }).tour([[.81, .17], [0, .17]], 12, { ferme: 0 });
        q.peint(nuance(B.roche, 1.16), "pierre").tour([[.17, .1], [.11, .6], [.32, .7], [.34, .78], [.09, .8], [.07, 1.02], [0, 1.1]], 10);
        q.peint("#D8F4FA", "uni", { net: 1 });
        for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; q.membre([[0, 1.1, 0, .025], [Math.sin(a) * .25, 1.08, Math.cos(a) * .25, .022], [Math.sin(a) * .46, .72, Math.cos(a) * .46, .018], [Math.sin(a) * .56, .2, Math.cos(a) * .56, .03]], 4); }
      });
      ombre(x, y, z, 1.1);
      [[-2.3, -2.1, 0], [-2.3, 2.3, .4], [2.1, 2.4, -.4]].forEach(([dx, dz, ry], n) => {
        const toile = ["#D9584C", "#4C86B4", "#E0A93C"][(n + seed) % 3];
        f.dans({ x: X(mx) + dx, y: PA, z: Z(rue) + dz, ry }, q => {
          q.peint("#A8744E", "bois", { e: 2 }).boite(0, 0, 0, 1.05, .42, .5);
          [-1, 1].forEach(s => q.peint("#7A5444", "bois").boite(s * .5, 0, -.2, .07, 1.05, .07).boite(s * .5, 0, .22, .07, .86, .07));
          for (let k = 0; k < 7; k++) q.peint(k % 2 ? "#FBF3E4" : toile, "toile", { net: 1 }).dans({ x: -.54 + k * .18, y: .98, z: .02, rx: .34 }, t => t.boite(0, 0, 0, .182, .04, .72));
          for (let k = 0; k < 12; k++) q.peint(pick(r, ["#E0624A", "#F0B440", "#8FB84C", "#B86AA0", "#E8D8B0"]), "uni").boule(-.4 + (k % 6) * .16, .47 + (k > 5 ? .05 : 0), -.05 + (k > 5 ? -.1 : .1), .07, .06, .07, 6);
        });
        ombre(X(mx) + dx, PA, Z(rue) + dz, .7, .5);
      });
    }

    /* ── lanternes le long des rues ── */
    const lanterne = (x, y, z) => {
      f.peint("#4E4656", "metal").boite(x, y, z, .14, .08, .14).boite(x, y, z, .06, .95, .06);
      f.peint("#FFDF8A", "lueur").boite(x, y + .95, z, .15, .19, .15);
      f.peint("#4E4656", "metal").boite(x, y + 1.14, z, .24, .06, .24, { r: .07 });
    };
    for (let i = 3; i < N - 3; i += 5) if (T[id(i, rue + 1)] === "chemin") lanterne(X(i) + .5, Y(i, rue + 1), Z(rue + 2) - .12);
    for (const j of [10, 16]) lanterne(X(mx) - 1.1, Y(P.miroir ? N - mx : mx - 1, j), Z(j) + .5);

    /* ── champs : du blé, ou des fleurs en bandes ; un pied de vigne rase sous la neige ── */
    P.champs.forEach((c, n) => {
      const y = Y(c.i, c.j), col = B.champ[c.k];
      const fleurs = ["tulipe", "lavande", "tournesol", "coquelicot", "marguerite"][Math.abs(seed + n) % 5];
      const teintes = ["#E8404C", "#F8C830", "#F080B0", "#FAF6F0", "#9860C8", "#F87830"];
      for (let z = Z(c.j) + .3, rang = 0; z < Z(c.j + c.d) - .15; z += .22, rang++) {
        f.peint("#8A6248", "sable", { e: 2, net: 1 }).boite(X(c.i) + c.w / 2, y - .02, z, c.w - .25, .07, .17);
        for (let x = X(c.i) + .22; x < X(c.i + c.w) - .15; x += c.k === 0 || B.neige ? .14 : fleurs === "tournesol" ? .26 : .17) {
          const px = x + (r() - .5) * .08, pz = z + (r() - .5) * .08;
          if (B.neige) f.peint(nuance(col, .85 + r() * .25), "frondaison", { net: 1 }).boule(px, y + .09, pz, .09, .07, .09, 6);
          else if (c.k === 0) Aurore.ble(f, r, px, y, pz, .36 + r() * .1, { grain: nuance(col, 1.08), paille: col, penche: .18, epi: 1.6, barbes: false });
          else Aurore.fleur(f, r, fleurs, px, y, pz, { s: fleurs === "tournesol" ? .85 : 1.4, ...(fleurs === "tulipe" ? { c: teintes[(Math.floor(rang / 3) + n) % 6] } : {}) });
        }
      }
      /* clôture */
      const x0 = X(c.i) + .06, x1 = X(c.i + c.w) - .06, z0 = Z(c.j) + .06, z1 = Z(c.j + c.d) - .06;
      for (const [ax, az, bx, bz] of [[x0, z0, x1, z0], [x1, z0, x1, z1], [x1, z1, x0, z1], [x0, z1, x0, z0]]) {
        const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / .7);
        for (let k = 0; k < n; k++) f.peint("#A87C58", "bois", { e: 3 }).boite(ax + (bx - ax) * k / n, y, az + (bz - az) * k / n, .09, .36, .09);
        for (const h of [.13, .26]) f.peint("#C09468", "bois", { e: 3 }).boite((ax + bx) / 2, y + h, (az + bz) / 2, Math.abs(bx - ax) || .045, .045, Math.abs(bz - az) || .045);
      }
    });

    /* ── mer : ponton et barques ── */
    if (B.mer) {
      const sable = [];
      for (let j = 22; j < N - 2; j++) for (let i = 1; i < N - 2; i++) if (T[id(i, j)] === "sable" && T[id(i, j + 1)] === "eau") sable.push([i, j]);
      if (sable.length) {
        const [i, j] = sable[sable.length >> 1], x = X(i) + .5, y = PA;
        for (let k = 0; k < 13; k++) f.peint(nuance("#B58A62", .88 + r() * .24), "bois", { e: 2 }).boite(x, y - .06, Z(j) + .6 + k * .22, 1, .08, .19);
        for (let k = 0; k < 4; k++) for (const s of [-1, 1]) f.peint("#7A5444", "bois").boite(x + s * .5, y - .7, Z(j) + 1 + k * .72, .11, .84, .11);
        Maisons.caisse(f, x - .3, y + .02, Z(j) + 1, .26); Maisons.tonneau(f, x + .3, y + .02, Z(j) + 1.3, .7);
        const bm = barque(), eauY = PA - .16;
        [[1.1, 2.4, .3], [-1.3, 3.2, -.5]].forEach(([dx, dz, ry], n) => {
          const bx = x + dx, bz = Math.min(Z(j) + dz, Z(N) - .9), ci = Math.floor(bx + Diorama.DEMI), cj = Math.floor(bz + Diorama.DEMI);
          if (dans(ci, cj) && T[id(ci, cj)] === "eau") pieces.push({ m: bm, trait: .8, pose: (e, t) => ({ x: bx, y: eauY + Math.sin(t * 1.3 + n * 2) * .025, z: bz, ry, rz: Math.sin(t * 1.1 + n) * .05 }) });
        });
      }
    }

    /* ── verger et meules : le premier plan vit aussi ── */
    if (P.verger) {
      const v = P.verger, nom = B.arbres[0] === "arbre_sapin" ? "arbre_bouleau" : B.arbres[0];
      for (let j = 0; j < v.d; j += 2) for (let i = 0; i < v.w; i += 2) {
        const x = X(v.i + i) + 1, z = Z(v.j + j) + 1, y = Y(v.i + i, v.j + j), s = .46;
        pieces.push(fixe(vegetal(nom, 0), { x, y: y - .065 * s, z, ry: i + j, s }, { trait: .6 }));
        ombre(x, y, z, .42, .42, .28);
        if (!B.neige) for (let n = 0; n < 4; n++) f.peint(seed % 2 ? "#E2574A" : "#F2A33C", "uni").boule(x + (r() - .5) * .9, y + .05, z + (r() - .5) * .9, .055, .055, .055, 6);
      }
    }
    for (const [i, j] of P.meules) {
      const x = X(i) + 1, z = Z(j) + 1, y = Y(i, j), c = B.neige ? "#C9B488" : "#E0B654";
      for (const [dx, dz, s] of [[-.35, -.2, 1], [.42, .3, .72]]) {
        f.peint(c, "poil", { e: 2 }).dans({ x: x + dx, y, z: z + dz, s }, q => q.tour([[.4, 0], [.46, .22], [.3, .55], [0, .76]], 10));
        f.peint("#8A6248", "bois").boite(x + dx, y + .7 * s, z + dz, .05, .22, .05);
        ombre(x + dx, y, z + dz, .55 * s);
      }
    }
    if (P.mare) {
      const cn = garde("canard", () => { const q = new DS.Mod(); q.sansCreux = true; q.peint("#FBF6EC", "uni").boule(0, .07, 0, .11, .09, .16, 8).boule(0, .18, .12, .065, .065, .065, 7); q.peint("#F0A030", "uni").boite(0, .16, .19, .05, .025, .07); q.peint("#FBF6EC", "uni").tri([-.06, .1, -.12], [0, .17, -.23], [.06, .1, -.12]).tri([.06, .1, -.12], [0, .17, -.23], [-.06, .1, -.12]); return q; });
      for (let n = 0; n < 4; n++) {
        const R = .5 + n * .35, v = (n % 2 ? -1 : 1) * (.25 + n * .03);
        pieces.push({ m: cn, trait: .7, pose: (e, t) => { const a = t * v + n * 1.9; return { x: X(P.mare[0]) + Math.sin(a) * R, y: PA - .15 + Math.sin(t * 2 + n) * .012, z: Z(P.mare[1]) + Math.cos(a) * R * .7, ry: a + Math.sign(v) * Math.PI / 2 }; } });
      }
    }

    /* ── rochers taillés : crêtes de la montagne, écueils en mer ── */
    {
      const col = nuance(B.roche, .98), mousse = B.neige ? "#EEF3FC" : B.herbe;
      let n = 0;
      for (let j = 1; j < 9; j++) for (let i = 1; i < N - 1; i++) {
        const k = id(i, j);
        if (n < 7 && !P.pris[k] && H[k] >= 4 && r() < .2) { Roches.bloc(f, X(i) + .5, H[k] * PA - .03, Z(j) + .5, .34 + r() * .2, .5 + r() * .7, .34 + r() * .15, r, { col, mousse }); P.pris[k] = 1; n++; }
      }
      if (B.mer) for (let j = 23; j < N - 1; j += 3) for (let i = 1; i < N - 1; i += 3) {
        if (T[id(i, j)] === "eau" && T[id(i + 1, j)] === "eau" && Math.abs(i - N / 2) > 9 && r() < .55) Roches.bloc(f, X(i) + .5, PA - .45, Z(j) + .5, .25 + r() * .2, .5 + r() * .45, .25 + r() * .2, r, { col, mousse });
      }
    }

    /* ── végétation ── */
    const libreAutour = (i, j) => {
      const y = H[id(i, j)];
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        if (!dans(i + a, j + b)) return false;
        const k = id(i + a, j + b);
        if (H[k] !== y || T[k] === "eau" || T[k] === "chemin") return false;
      }
      return true;
    };
    const arbres = [], ph = r() * 9;
    const boise = (i, j) => Math.sin(i * .55 + ph) + Math.cos(j * .47 - ph * 2) + Math.sin((i + j) * .31 + ph);
    const ordre = Array.from({ length: N * N }, (_, k) => [r(), k]).sort((a, b) => a[0] - b[0]);
    for (const [, k] of ordre) {
      const i = k % N, j = k / N | 0;
      if (P.pris[k] || T[k] !== "herbe") continue;
      const bord = Math.min(i, N - 1 - i, j), dense = boise(i, j) > -.25 || bord <= 2 || H[k] >= 4;
      const x = X(i) + .5 + (r() - .5) * .4, z = Z(j) + .5 + (r() - .5) * .4, y = H[k] * PA;
      const devant = j > 24;                                  // rien de haut au premier plan
      const ecart = dense ? 1.05 : 2.4;
      if (!devant && arbres.length < 150 && (dense || r() < .2) && libreAutour(i, j) && !arbres.some(a => Math.hypot(a[0] - x, a[1] - z) < ecart)) {
        const nom = pick(r, B.arbres), s = (.62 + r() * .22) * (H[k] >= 4 ? .85 : 1);
        pieces.push(fixe(vegetal(nom, r() < .5 ? 0 : 1), { x, y: y - .065 * s, z, ry: r() * TAU, s }, { trait: .6 }));
        ombre(x, y, z, .62 * s, .62 * s, .3);
        arbres.push([x, z]);
        continue;
      }
      const hasardObjet = r();
      if (hasardObjet < .07) {
        const nom = pick(r, B.buissons), s = .55 + r() * .25;
        if (libreAutour(i, j)) { pieces.push(fixe(vegetal(nom, 0), { x, y: y - .065 * s, z, ry: r() * TAU, s }, { trait: .5 })); continue; }
      }
      if (hasardObjet < .42) {
        f.peint(nuance(B.herbe, B.neige ? .9 : .82 + r() * .3), "brins", { net: 1, vent: .5 });
        for (const a of [0, 1.1, 2.1]) f.carte([x, y, z], [Math.sin(a + i), 0, Math.cos(a + i)], .42, { h: .2 + r() * .14, bas: 1, o: [x, y - .4, z] });
      }
      if (hasardObjet > .9) {
        const c = pick(r, B.fleurs);
        for (let n = 0; n < 4; n++) {
          const fx = x + (r() - .5) * .6, fz = z + (r() - .5) * .6;
          f.peint("#4E8A54", "uni", { net: 1 }).boite(fx, y, fz, .022, .13, .022);
          f.peint(c, "uni", { net: 1 }).boule(fx, y + .15, fz, .06, .038, .06, 6);
          f.peint("#F5DF4D", "uni", { net: 1 }).boule(fx, y + .18, fz, .022, .018, .022, 5);
        }
      } else if (hasardObjet > .86) {
        for (let n = 0; n < 3; n++) f.peint(nuance(B.roche, .95 + r() * .2), "pierre").boule(x + (r() - .5) * .5, y + .04, z + (r() - .5) * .5, .09 + r() * .12, .08 + r() * .08, .09 + r() * .1, 6, { vif: 1 });
      }
    }

    /* berges : roseaux, nénuphars, rochers dans le courant */
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) {
      const k = id(i, j); if (T[k] !== "eau") continue;
      const y = H[k] * PA - .14, x = X(i), z = Z(j), bord = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([a, b]) => T[id(i + a, j + b)] !== "eau");
      if (!bord.length || (j >= rue - 1 && j <= rue + 2)) continue;
      const [a, b] = bord[0], px = x + .5 + a * .36 + (b ? (r() - .5) * .7 : 0), pz = z + .5 + b * .36 + (a ? (r() - .5) * .7 : 0);
      const t = r();
      if (t < .2 && !B.neige) {
        f.peint("#5E9A5A", "brins", { net: 1, vent: .5 }).carte([px, y - .05, pz], [a || .3, 0, b || 1], .5, { h: .6, bas: 1, o: [px, y - .5, pz] });
        f.peint("#8A5A44", "uni", { net: 1 }).boite(px + .05, y + .3, pz, .055, .17, .055);
      } else if (t < .38) f.peint(nuance(B.roche, 1 + r() * .15), "pierre").boule(px, y + .02, pz, .16 + r() * .1, .12, .15 + r() * .1, 7, { vif: 1 });
      else if (t < .5 && !B.neige) {
        const q = x + .5, s = z + .5;
        f.peint("#5FA868", "uni", { net: 1 }).dans({ x: q, y: y + .012, z: s }, p => p.tour([[.18, 0], [0, .012]], 8, { ferme: 0 }));
        if (r() < .5) f.peint("#FFC2DA", "uni", { net: 1 }).boule(q + .04, y + .06, s, .06, .045, .06, 6);
      }
    }

    /* petit bétail : un chien près de la place, un chat près d'une maison */
    pieces.push(fixe(galerie("chien"), { x: X(mx) + 1.9, y: PA - .05, z: Z(rue + 3), ry: -.7, s: .42 }));
    if (P.maisons[1]) { const h = P.maisons[1]; pieces.push(fixe(galerie("chat"), { x: X(h.i) + .3, y: Y(h.i + 1, h.j + 1) - .05, z: Z(h.j) + 2.8, ry: .5, s: .42 })); }

    f.fini(); pieces.push({ m: f, pose: () => ({}), trait: .6 });

    /* ── habitants ── */
    const marche = z => {                                     // hauteur le long de la montée
      if (z < Z(9)) return 3 * PA;
      if (z < Z(10)) return (3 - (z - Z(9))) * PA;
      if (z < Z(13)) return 2 * PA;
      if (z < Z(14)) return (2 - (z - Z(13))) * PA;
      return PA;
    };
    const solPont = x => { const u = (x - pontX + 1.65) / 3.3; return u > 0 && u < 1 ? PA + .08 + Math.sin(Math.PI * u) * .3 : PA; };
    const trajets = [
      { a: [X(3), Z(rue) + .7], b: [X(N - 3), Z(rue) + .7], y: x => solPont(x) },
      { a: [X(N - 4), Z(rue) + 1.35], b: [X(4), Z(rue) + 1.35], y: x => solPont(x) },
      { a: [X(mx) - .4, Z(7)], b: [X(mx) - .4, Z(rue - 1)], y: (x, z) => marche(z) },
      { a: [X(mx) + .45, Z(rue - 2)], b: [X(mx) + .45, Z(7)], y: (x, z) => marche(z) },
      { a: [X(mx) - 2.6, Z(rue + 2)], b: [X(mx) + 2.2, Z(rue + 2)], y: () => PA },
      { a: [X(mx) - 2, Z(rue - 2)], b: [X(mx) + 2, Z(rue - 1)], y: () => PA },
      { a: [X(mx) - 3, Z(8)], b: [X(mx) + 3, Z(8)], y: () => 3 * PA }
    ];
    trajets.forEach((tr, n) => {
      const m = habitant((n + seed) % 12), dx = tr.b[0] - tr.a[0], dz = tr.b[1] - tr.a[1], L = Math.hypot(dx, dz), v = .45 + (n % 3) * .12, dec = r() * L * 2;
      const ou = t => { const s = (t * v + dec) % (L * 2), aller = s < L, u = (aller ? s : L * 2 - s) / L; const x = tr.a[0] + dx * u, z = tr.a[1] + dz * u; return { x, z, y: tr.y(x, z), ry: Math.atan2(dx, dz) + (aller ? 0 : Math.PI) }; };
      pieces.push({ m, trait: .9, chair: true, pose: (e, t) => { const p = ou(t); return { x: p.x, y: p.y + Math.abs(Math.sin(t * 7 + n)) * .04, z: p.z, ry: p.ry, rz: Math.sin(t * 7 + n) * .06, s: 1.08 }; } });
      pieces.push({ m: ombreRonde(), voile: .3, pose: (e, t) => { const p = ou(t); return { x: p.x, y: p.y + .015, z: p.z, s: .2 }; } });
    });

    /* ── fumées et oiseaux ── */
    const bm = bouffee();
    fumees.forEach(([x, y, z], n) => { for (let k = 0; k < 3; k++) pieces.push({ m: bm, sansTrait: true, alpha: .55, pose: (e, t) => { const u = (t * .22 + k / 3 + n * .37) % 1; return { x: x + u * u * .5, y: y + u * 1.25, z: z + Math.sin(u * 5 + n) * .08, s: (.35 + u * 1.1) * (1 - u * u * .7) }; } }); });
    const aile = oiseauAile();
    for (let n = 0; n < 4; n++) {
      const rayon = 7 + n * 1.3, vit = .16 + n * .012, dec = n * .5 + r() * 3, alt = 6.2 + (n % 2) * .5;
      const ou = t => { const a = t * vit + dec; return { x: Math.sin(a) * rayon, z: Math.cos(a) * rayon - 2, ry: a + Math.PI / 2 }; };
      for (const s of [-1, 1]) pieces.push({ m: aile, sansTrait: true, pose: (e, t) => { const p = ou(t); return { x: p.x, y: alt + Math.sin(t * .7 + n) * .2, z: p.z, ry: p.ry, rz: s * Math.sin(t * 8 + n) * .6, sx: s < 0 ? -1 : 1 }; } });
    }

    /* écume qui bout au pied des chutes */
    const em = garde("ecume", () => { const q = new DS.Mod(); q.sansCreux = true; q.peint("#F6FCFF", "uni", { net: 1 }).boule(0, 0, 0, .12, .08, .12, 7); return q; });
    sol.ecumes.forEach(([x, y, z], n) => pieces.push({ m: em, sansTrait: true, pose: (e, t) => { const s = .75 + Math.sin(t * 5 + n * 1.7) * .35; return { x, y, z, s }; } }));

    const vues = {
      ile: { cx: 0, cy: -1.1, cz: .8, rayon: 23, yaw: .6, pitch: .6 },
      village: { cx: X(mx), cy: PA + .6, cz: Z(rue), rayon: 7.4, yaw: .45, pitch: .52 },
      monument: { cx: X(P.monument.i) + 4, cy: 3 * PA + 1.2, cz: Z(P.monument.j) + 4, rayon: 6.2, yaw: .5, pitch: .4 },
      pont: { cx: pontX, cy: PA + .3, cz: pontZ, rayon: 4.6, yaw: .42, pitch: .46 }
    };
    const tris = pieces.reduce((a, p) => a + p.m.tris, 0);
    return { pieces, vues, nom: B.nom, maisons: P.maisons.length, arbres: arbres.length, tris: Math.round(tris), plan: P };
  };
})();
