/* ════ Diorama ════
   Un bloc de terre découpé, en paliers francs : rivière et cascades, pont, rues, maisons alignées,
   monument au sommet d'un escalier, champs, bosquets, port. Tout est composé sur une grille,
   puis construit avec le moteur de la galerie (DS.Mod). Une graine redonne toujours le même monde. */
window.Diorama = (() => {
  const TAU = Math.PI * 2, N = 30, DEMI = N / 2, PALIER = .72, BASE = -2.7;
  const { nuance } = Maisons;

  const BIOMES = {
    med: { nom: "Méditerranée", herbe: "#B4C86A", herbe2: "#C9CE76", roche: "#E0C9A0", terre: "#B98160", strate: "#9A6A66", chemin: "#EBDDBE", eau: "#46BBD0", fond: "#C9BE8C", champ: ["#D9A84E", "#A5B85A"], ciel: ["#BFE3F0", "#F7ECD6"], mer: true, moulin: false, phare: true, monument: ["temple", "tholos"], arbres: ["olivier", "olivier", "cypres", "cypres", "pin-parasol"], buissons: ["buisson", "lavande", "buisson_rond"], fleurs: ["#F27BA8", "#FAF9F6", "#B98AE0"] },
    bocage: { nom: "Bocage", herbe: "#8FC06A", herbe2: "#A6CC74", roche: "#B9B4AE", terre: "#9C7052", strate: "#7C5C62", chemin: "#DCC9A2", eau: "#4BA9CC", fond: "#A8A078", champ: ["#E2BE55", "#8CB450"], ciel: ["#B8DCF2", "#EEF2DC"], mer: false, moulin: true, phare: false, monument: ["cathedrale", "chateau"], arbres: ["chene", "chene", "arbre_bouleau", "arbre_saule"], buissons: ["buisson", "buisson_baies", "buisson_rond"], fleurs: ["#F5DF4D", "#FAF9F6", "#F27BA8"] },
    sakura: { nom: "Sakura", herbe: "#A2CA7C", herbe2: "#B8D488", roche: "#BCB2B4", terre: "#A0746C", strate: "#76607A", chemin: "#E4D6C8", eau: "#63B8D6", fond: "#B2A894", champ: ["#8CC870", "#C8D878"], ciel: ["#D8D4F4", "#FCE9EC"], mer: false, moulin: false, phare: false, monument: ["palais", "tholos"], arbres: ["arbre_cerisier", "arbre_cerisier", "arbre_cerisier", "arbre_saule", "pin-parasol"], buissons: ["buisson", "buisson_fleurs", "buisson_rond"], fleurs: ["#FFB7D2", "#FAF9F6", "#FF8FB8"] },
    alpin: { nom: "Alpage", herbe: "#E4ECF6", herbe2: "#F4F7FD", roche: "#9AA2B8", terre: "#8A6A60", strate: "#5C5870", chemin: "#CDBFAE", eau: "#4E9CC4", fond: "#8890A0", champ: ["#D8D4C8", "#C4C0B8"], ciel: ["#A9CCEC", "#EAF1FA"], mer: false, moulin: false, phare: false, neige: true, monument: ["chateau", "cathedrale"], arbres: ["arbre_sapin", "arbre_sapin", "arbre_sapin", "arbre_bouleau"], buissons: ["buisson_baies"], fleurs: ["#E2545A", "#FAF9F6", "#8FB4F0"] },
    gothique: { nom: "Port gothique", herbe: "#7FA684", herbe2: "#94B08C", roche: "#8E8AA4", terre: "#7A5C62", strate: "#4E4460", chemin: "#B9B0B4", eau: "#3E86A8", fond: "#6C6A7C", champ: ["#B89A5A", "#7C9460"], ciel: ["#9AA6D0", "#E6D8E0"], mer: true, moulin: true, phare: true, monument: ["cathedrale"], arbres: ["arbre_sapin", "cypres", "chene", "arbre_saule"], buissons: ["buisson_baies", "lavande", "buisson_rond"], fleurs: ["#B98AE0", "#E06A78", "#D8D4F0"] }
  };

  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  const fois = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  /* ════ 1. Le plan ════ */
  function plan(seed, B) {
    const r = DS.hasard(seed * 977 + 13), H = new Int8Array(N * N).fill(1), T = new Array(N * N).fill("herbe"), pris = new Uint8Array(N * N);
    const id = (i, j) => j * N + i, dans = (i, j) => i >= 0 && j >= 0 && i < N && j < N;
    const entre = (a, b) => a + Math.floor(r() * (b - a + 1));
    const miroir = r() < .5;

    /* paliers : j = 0 au fond, N-1 devant. Les bords des terrasses font des redents, sauf près de l'escalier */
    const mx = entre(17, 20);                               // axe du monument et de l'escalier
    const bord3 = [], bord2 = [];
    let a = entre(8, 9), b = entre(13, 14);
    for (let i = 0; i < N; i++) {
      if (i % 3 === 0) { a = Math.max(7, Math.min(10, a + entre(-1, 1))); b = Math.max(12, Math.min(15, b + entre(-1, 1))); }
      bord3[i] = a; bord2[i] = b;
    }
    for (let i = mx - 5; i <= mx + 5; i++) { bord3[i] = 9; bord2[i] = 13; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      if (j < bord3[i]) H[id(i, j)] = 3; else if (j < bord2[i]) H[id(i, j)] = 2;
    }
    /* un sommet rocheux à l'arrière gauche */
    const sx = entre(0, 2), sr = entre(4, 5);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) if (Math.hypot(i - sx, j) < sr + (r() - .5)) H[id(i, j)] = j < 3 && i < sr - 1 ? 5 : 4;

    /* la rivière : large de 2, descend du fond vers l'avant et franchit chaque falaise en cascade */
    const riv = [];
    let x = entre(8, 10);
    for (let j = 0; j < N; j++) {
      if ([3, 6, 11, 15, 24, 27].includes(j)) x = Math.max(7, Math.min(11, x + (r() < .5 ? -1 : 1)));
      riv[j] = x;
    }
    const surf = [];                                         // niveau de la rivière, qui ne fait que descendre
    let niv = 9;
    for (let j = 0; j < N; j++) { niv = Math.min(niv, j < 9 ? 3 : j < 13 ? 2 : 1); surf[j] = niv; }
    for (let j = 0; j < N; j++) for (const i of [riv[j], riv[j] + 1]) {
      const k = id(i, j); H[k] = surf[j]; T[k] = "eau"; pris[k] = 1;
    }
    for (let j = 1; j < N; j++) if (riv[j] !== riv[j - 1]) {  // coude : on remplit la marche
      for (const i of [riv[j - 1], riv[j - 1] + 1]) { const k = id(i, j); H[k] = surf[j]; T[k] = "eau"; pris[k] = 1; }
    }

    /* anse de mer à l'avant droit, avec plage */
    if (B.mer) {
      for (let j = 22; j < N; j++) for (let i = 20; i < N; i++) {
        const d = Math.hypot((i - 30) / 1.25, j - 30);
        const k = id(i, j);
        if (d < 7.2) { H[k] = 1; T[k] = "eau"; pris[k] = 1; }
        else if (d < 8.8) { T[k] = "sable"; }
      }
    }

    /* sans mer, une mare aux canards à l'avant droit */
    let mare = null;
    if (!B.mer) {
      mare = [entre(22, 24), 26];
      for (let j = 22; j < N - 1; j++) for (let i = 17; i < N - 1; i++) {
        const d = Math.hypot((i + .5 - mare[0]) / 1.35, j + .5 - mare[1]);
        const k = id(i, j);
        if (d < 2.6) { T[k] = "eau"; pris[k] = 1; }
        else if (d < 3.3) pris[k] = 1;
      }
    }

    /* rues : la grand-rue (z = 19) franchit la rivière ; une rue monte au monument */
    const rue = 19, chemin = (i, j) => { if (!dans(i, j)) return; const k = id(i, j); if (T[k] !== "eau") { T[k] = "chemin"; pris[k] = 1; } };
    for (let i = 2; i < N - 2; i++) for (const j of [rue, rue + 1]) chemin(i, j);
    for (let j = 8; j <= rue; j++) for (const i of [mx - 1, mx]) chemin(i, j);
    for (let j = rue - 3; j <= rue + 3; j++) for (let i = mx - 3; i <= mx + 2; i++) chemin(i, j);   // la place
    const rx = riv[rue];
    for (let j = 10; j <= rue; j++) for (const i of [3, 4]) chemin(i, j);                          // sentier des champs
    const escaliers = [];
    for (const j of [9, 13]) escaliers.push({ i: mx - 1, j, l: 2, bas: j < 10 ? 2 : 1 });
    escaliers.push({ i: 3, j: bord2[3], l: 2, bas: 1 });

    const libre = (i0, j0, w, d, marge = 0) => {
      let h = null;
      for (let j = j0 - marge; j < j0 + d + marge; j++) for (let i = i0 - marge; i < i0 + w + marge; i++) {
        if (!dans(i, j)) return false;
        const k = id(i, j), dedans = i >= i0 && i < i0 + w && j >= j0 && j < j0 + d;
        if (!dedans) continue;
        if (pris[k]) return false;
        if (h === null) h = H[k]; else if (H[k] !== h) return false;
      }
      return true;
    };
    const prend = (i0, j0, w, d) => { for (let j = j0; j < j0 + d; j++) for (let i = i0; i < i0 + w; i++) if (dans(i, j)) pris[id(i, j)] = 1; };

    /* le monument, en haut de l'escalier */
    const monument = { i: mx - 4, j: 1, w: 8, d: 7 };
    for (let j = 0; j < 9; j++) for (let i = mx - 5; i <= mx + 4; i++) { const k = id(i, j); if (T[k] !== "eau") H[k] = 3; }
    prend(monument.i, monument.j, monument.w, monument.d);
    for (let j = 6; j < 9; j++) for (let i = mx - 3; i <= mx + 2; i++) chemin(i, j);

    /* maisons : d'abord au nord de la grand-rue (façades face à nous), puis de part et d'autre */
    const maisons = [];
    const pose = (i, j, face, type) => { if (!libre(i, j, 3, 3)) return false; prend(i, j, 3, 3); maisons.push({ i, j, face, type }); return true; };
    const types = ["chaumiere", "haute", "longue", "echoppe"];
    let t = entre(0, 3);
    const suite = () => types[t++ % 4];
    for (const i of [mx + 3, mx + 7, mx - 7, rx - 4, rx - 8, mx - 11]) if (i >= 1 && i <= N - 4) pose(i, rue - 3, 0, suite());
    for (const i of [mx + 3, mx + 7]) pose(i, rue + 2, i === mx + 3 ? -1 : 0, suite());
    for (const i of [rx - 4, rx + 3]) if (i >= 1) pose(i, rue + 3, 0, suite());
    for (const [i, j] of [[mx + 4, 10], [mx - 6, 10], [mx + 8, 10], [mx - 6, 5], [mx + 6, 4], [0, 15]]) if (maisons.length < 13 && i >= 0 && i <= N - 3) pose(i, j, 0, suite());

    /* grands repères : moulin, phare */
    let moulin = null, phare = null;
    if (B.moulin) for (const [i, j] of [[1, 23], [13, 24], [1, 10], [24, 3]]) if (!moulin && libre(i, j, 3, 3)) { moulin = { i, j }; prend(i, j, 3, 3); }
    if (B.phare) for (const [i, j] of [[26, 17], [27, 14], [27, 10], [26, 22]]) if (!phare && libre(i, j, 3, 3)) { phare = { i, j }; prend(i, j, 3, 3); }

    /* champs à l'ouest, au premier plan */
    const champs = [];
    let c = 0;
    let verger = null;
    for (const [i, j, w, d] of [[13, 23, 6, 4], [13, 24, 4, 4], [1, 22, 6, 4], [24, 22, 4, 6], [21, 14, 4, 4], [1, 14, 2, 4]]) if (!verger && libre(i, j, w, d)) { verger = { i, j, w, d }; prend(i, j, w, d); }
    /* les plus grands rectangles libres d'abord : trois champs au plus */
    for (const [w, d] of [[9, 7], [8, 6], [7, 6], [7, 5], [6, 5], [6, 4], [5, 4], [5, 3], [4, 3]])
      for (let j = N - 1 - d; j >= 9 && champs.length < 3; j--) for (let i = 1; i < N - w && champs.length < 3; i++) {
        if (!libre(i, j, w, d)) continue;
        prend(i, j, w, d); champs.push({ i, j, w, d, k: c % 2 }); c++;
        for (let y = j; y < j + d; y++) for (let u = i; u < i + w; u++) T[id(u, y)] = "champ";
      }

    const meules = [];
    for (const [i, j] of [[18, 26], [7, 23], [26, 14], [14, 27], [1, 19], [27, 23], [12, 15]]) if (meules.length < 3 && libre(i, j, 2, 2)) { meules.push([i, j]); prend(i, j, 2, 2); }

    /* retournement : la moitié des mondes sont le miroir des autres */
    const M = i => miroir ? N - 1 - i : i, MX = (i, w) => miroir ? N - i - w : i;
    if (miroir) {
      for (let j = 0; j < N; j++) for (let i = 0; i < N / 2; i++) {
        const p = id(i, j), q = id(N - 1 - i, j);
        [H[p], H[q]] = [H[q], H[p]]; [T[p], T[q]] = [T[q], T[p]]; [pris[p], pris[q]] = [pris[q], pris[p]];
      }
    }
    maisons.forEach(m => { m.i = MX(m.i, 3); m.face *= miroir ? -1 : 1; });
    champs.forEach(f => f.i = MX(f.i, f.w));
    if (moulin) moulin.i = MX(moulin.i, 3);
    if (phare) phare.i = MX(phare.i, 3);
    monument.i = MX(monument.i, monument.w);
    if (verger) verger.i = MX(verger.i, verger.w);
    meules.forEach(m => m[0] = MX(m[0], 2));
    if (mare && miroir) mare[0] = N - mare[0];
    escaliers.forEach(e => e.i = MX(e.i, e.l));
    const rivM = riv.map(v => miroir ? N - 2 - v : v);

    return { H, T, pris, id, dans, r, entre, rue, mx: M(mx) + (miroir ? 1 : 0), riv: rivM, surf, maisons, champs, moulin, phare, monument, escaliers, miroir, verger, meules, mare };
  }

  /* monde : case (i, j) → mètres */
  const X = i => i - DEMI, Z = j => j - DEMI;

  /* ════ 2. Le sol ════ */
  function terrain(P, B, seed) {
    const { H, T, id, dans } = P, r = DS.hasard(seed * 53 + 7);
    const sol = new DS.Mod(); sol.sansCreux = true;
    const eau = new DS.Mod(); eau.sansCreux = true;
    const haut = (i, j) => {                                 // hauteur du sol d'une case (le lit, sous l'eau)
      const k = id(i, j);
      return H[k] * PALIER - (T[k] === "eau" ? .5 : 0);
    };
    const H2 = (i, j) => dans(i, j) ? haut(i, j) : BASE;

    /* ombre de contact : une case plus haute à côté assombrit le coin */
    const occ = (vx, vz, y) => {
      let n = 0;
      for (const [a, b] of [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]]) {
        const i = Math.floor(vx + a + DEMI), j = Math.floor(vz + b + DEMI);
        if (dans(i, j) && haut(i, j) > y + .3) n++;
      }
      return 1 - n * .17;
    };
    const poly = (m, pts, col, y, mat, e, ombre = true) => {
      m.peint("#FFFFFF", mat, { e, net: 1 });
      const c = hx(col), cv = pts.map(p => fois(c, ombre ? occ(p[0], p[1], y) : 1));
      for (let k = 1; k < pts.length - 1; k++) {
        m.cv = [cv[0], cv[k], cv[k + 1]];
        const A = pts[0], Bp = pts[k], C = pts[k + 1];
        const croix = (Bp[0] - A[0]) * (C[1] - A[1]) - (Bp[1] - A[1]) * (C[0] - A[0]);
        if (croix < 0) m.tri([A[0], y, A[1]], [Bp[0], y, Bp[1]], [C[0], y, C[1]]);
        else { m.cv = [cv[0], cv[k + 1], cv[k]]; m.tri([A[0], y, A[1]], [C[0], y, C[1]], [Bp[0], y, Bp[1]]); }
      }
      m.cv = null;
    };
    /* mur vertical entre deux points (vu depuis le côté droit de a → b) */
    const mur = (m, a, b, y0, y1, col, mat, e, sombreBas = .74) => {
      if (y1 - y0 < .002) return;
      m.peint("#FFFFFF", mat, { e, net: 1 });
      const c = hx(col), c0 = fois(c, sombreBas), du = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u0 = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) ? a[0] : a[1], u = [[u0, y0], [u0 + du, y0], [u0 + du, y1], [u0, y1]];
      m.cv = [c0, c0, c]; m.tri([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], u[0], u[1], u[2]);
      m.cv = [c0, c, c]; m.tri([a[0], y0, a[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], u[0], u[2], u[3]);
      m.cv = null;
    };

    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = id(i, j), t = T[k], y = haut(i, j), x0 = X(i), x1 = x0 + 1, z0 = Z(j), z1 = z0 + 1;
      /* coins coupés : un coin saillant (les deux voisins plus bas) est rogné, les terrasses s'arrondissent */
      const plusBas = (a, b) => dans(a, b) && haut(a, b) < y - .3;
      const C = .34;
      const coins = [
        { p: [x0, z0], a: [i - 1, j], b: [i, j - 1], pa: [x0, z0 + C], pb: [x0 + C, z0] },
        { p: [x1, z0], a: [i, j - 1], b: [i + 1, j], pa: [x1 - C, z0], pb: [x1, z0 + C] },
        { p: [x1, z1], a: [i + 1, j], b: [i, j + 1], pa: [x1, z1 - C], pb: [x1 - C, z1] },
        { p: [x0, z1], a: [i, j + 1], b: [i - 1, j], pa: [x0 + C, z1], pb: [x0, z1 - C] }
      ];
      const contour = [], aretes = [];
      const coupe = coins.map(c => t !== "eau" && plusBas(...c.a) && plusBas(...c.b));
      coins.forEach((c, n) => { if (coupe[n]) contour.push({ p: c.pa, v: [c.a, c.b] }, { p: c.pb, v: [c.b] }); else contour.push({ p: c.p, v: [c.b] }); });
      contour.forEach((c, n) => aretes.push({ a: c.p, b: contour[(n + 1) % contour.length].p, v: c.v }));

      const pts = contour.map(c => c.p);
      const bruit = .5 + .5 * Math.sin(i * .71 + seed) * Math.cos(j * .63 - seed * .3);
      if (t === "herbe") poly(sol, pts, r() < .08 ? nuance(B.herbe2, 1.05) : bruit > .56 ? B.herbe2 : B.herbe, y, B.neige ? "sable" : "herbe", .5);
      else if (t === "chemin") poly(sol, pts, B.chemin, y, "dallage", .55);
      else if (t === "sable") poly(sol, pts, "#EFDCAE", y, "sable", .6);
      else if (t === "champ") poly(sol, pts, "#A87C58", y, "sable", .9);
      else poly(sol, pts, B.fond, y, "sable", .6);

      /* le triangle laissé par un coin coupé retombe sur la terrasse du dessous */
      coins.forEach((c, n) => {
        if (!coupe[n]) return;
        const bas = Math.min(haut(...c.a), haut(...c.b)), bi = haut(...c.a) <= haut(...c.b) ? c.a : c.b;
        const tb = T[id(...bi)];
        poly(sol, [c.pa, c.p, c.pb], tb === "chemin" ? B.chemin : tb === "eau" ? B.fond : tb === "sable" ? "#EFDCAE" : B.herbe, bas, tb === "chemin" ? "dallage" : tb === "herbe" && !B.neige ? "herbe" : "sable", .5);
      });

      /* parois */
      for (const s of aretes) {
        const vois = s.v.map(([a, b]) => H2(a, b)), bord = s.v.some(([a, b]) => !dans(a, b));
        const bas = bord ? BASE : Math.min(...vois);
        if (bas >= y - .002) continue;
        if (!bord) {
          mur(sol, s.b, s.a, bas, y - .12, B.roche, "falaise", .62);
          const lip = t === "chemin" ? nuance(B.chemin, .86) : t === "eau" ? B.fond : t === "sable" ? "#E0C894" : nuance(B.herbe, .86);
          mur(sol, s.b, s.a, y - .12, y, lip, t === "eau" ? "sable" : B.neige ? "uni" : "herbe", .9, .9);
          if (t === "herbe" && y - bas > .3) {               // frange d'herbe qui retombe
            sol.peint(nuance(B.herbe, .92), "brins", { net: 1 });
            const mx = (s.a[0] + s.b[0]) / 2, mz = (s.a[1] + s.b[1]) / 2, dx = s.b[0] - s.a[0], dz = s.b[1] - s.a[1], l = Math.hypot(dx, dz) || 1, n = [-dz / l, 0, dx / l];
            const dehors = (mx - (x0 + .5)) * n[0] + (mz - (z0 + .5)) * n[2] > 0 ? 1 : -1;
            sol.carte([mx + n[0] * dehors * .035, y + .03, mz + n[2] * dehors * .035], [n[0] * dehors, .25, n[2] * dehors], l * 1.1, { h: -(.2 + r() * .14), bas: 1 });
          }
        } else {
          /* la tranche du bloc : herbe, terre, galets, roche sombre */
          const strates = [[y - .14, y, nuance(t === "eau" ? B.fond : B.herbe, .82), "herbe", .9], [y - .75, y - .14, B.terre, "sable", .9], [y - .92, y - .75, nuance(B.roche, .9), "blocs", 1.4], [BASE + .7, y - .92, B.terre, "falaise", .55], [BASE, BASE + .7, B.strate, "falaise", .7]];
          for (const [a, b, col, mat, e] of strates) if (b > a + .02 && b > BASE) mur(sol, s.b, s.a, Math.max(a, BASE), b, col, mat, e, a <= BASE ? .65 : .9);
          if (r() < .5) {
            const mx = (s.a[0] + s.b[0]) / 2, mz = (s.a[1] + s.b[1]) / 2, yy = BASE + .5 + r() * (y - BASE - 1.2);
            sol.peint(nuance(B.roche, .75 + r() * .35), "pierre", { net: 1 }).boule(mx, yy, mz, .09 + r() * .16, .07 + r() * .1, .09 + r() * .16, 6, { vif: 1 });
          }
        }
      }
      /* dessous : rochers pendants */
      if ((i % 3 === 1 && j % 3 === 1)) {
        const l = .6 + r() * 1.6 * (1 - Math.hypot(i - 14.5, j - 14.5) / 22);
        sol.peint(nuance(B.strate, .8 + r() * .25), "falaise", { net: 1 }).loft([[BASE - l, 0, 0, x0 + .5, z0 + .5], [BASE - l * .55, .55, .55, x0 + .5 + (r() - .5) * .4, z0 + .5], [BASE + .02, 1.55, 1.55, x0 + .5, z0 + .5]], 7, { vif: 1, ferme: 0 });
      }
    }
    /* fond du bloc */
    sol.peint(nuance(B.strate, .7), "pierre", { net: 1 });
    sol.quad([-DEMI, BASE, -DEMI], [DEMI, BASE, -DEMI], [DEMI, BASE, DEMI], [-DEMI, BASE, DEMI]);

    /* l'eau : surface, cascades et nappe qui tombe du bord */
    const ecumes = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = id(i, j); if (T[k] !== "eau") continue;
      const y = H[k] * PALIER - .14, x0 = X(i), z0 = Z(j), profonde = nuance(B.eau, .9);
      const rive = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([a, b]) => dans(i + a, j + b) && T[id(i + a, j + b)] !== "eau");
      poly(eau, [[x0, z0], [x0 + 1, z0], [x0 + 1, z0 + 1], [x0, z0 + 1]], rive ? B.eau : profonde, y, "onde", .42, false);
      const faces = [[[0, 1], [x0, z0 + 1], [x0 + 1, z0 + 1]], [[1, 0], [x0 + 1, z0 + 1], [x0 + 1, z0]], [[0, -1], [x0 + 1, z0], [x0, z0]], [[-1, 0], [x0, z0], [x0, z0 + 1]]];
      for (const [[a, b], p, q] of faces) {
        const hors = !dans(i + a, j + b);
        const chute = hors ? BASE - .5 : T[id(i + a, j + b)] === "eau" && H[id(i + a, j + b)] < H[k] ? H[id(i + a, j + b)] * PALIER - .14 : null;
        if (chute === null) continue;
        const d = .03, p2 = [p[0] + a * d, p[1] + b * d], q2 = [q[0] + a * d, q[1] + b * d];
        mur(eau, p2, q2, chute, y, nuance(B.eau, 1.12), "onde", .7, 1.25);
        /* mousse à la lèvre et au pied */
        eau.peint("#F4FBFF", "uni", { net: 1 });
        for (let n = 0; n < 4; n++) {
          const u = (n + .5) / 4, px = p[0] + (q[0] - p[0]) * u + a * .06, pz = p[1] + (q[1] - p[1]) * u + b * .06;
          eau.boule(px, y, pz, .13 + r() * .05, .06, .13, 6);
          if (!hors) ecumes.push([px + a * .14, chute + .02, pz + b * .14]);
        }
        /* filets blancs dans la chute */
        for (let n = 0; n < 3; n++) {
          const u = .15 + r() * .7, l = (y - chute) * (.3 + r() * .5), yy = chute + r() * (y - chute - l);
          const px = p[0] + (q[0] - p[0]) * u + a * .05, pz = p[1] + (q[1] - p[1]) * u + b * .05;
          eau.peint("#CDEFF8", "uni", { net: 1 }).boite(px, yy, pz, a ? .015 : .05, l, b ? .015 : .05);
        }
      }
    }
    return { sol, eau, ecumes };
  }

  return { BIOMES, plan, terrain, N, DEMI, PALIER, X, Z };
})();
