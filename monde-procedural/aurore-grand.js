/* ════ -aurore- : arbres géants, grands rochers et phare ════ */
(() => {
  const { TAU, pick, rng, nuance, ajoute, sol, mer, anneau, barre } = Aurore;
  const { BOIS, TISSU } = Aurore.meubles;
  const ecorce = (m, c, pts, seg = 10) => m.peint(c, "ecorce", { e: 1.4 }).membre(pts, seg);
  const contreforts = (m, c, R, n = 8, h = 1) => { m.peint(c, "ecorce", { e: 1.4 }); for (let i = 0; i < n; i++) { const a = i / n * TAU + .3, s = Math.sin(a), k = Math.cos(a), d = R * (2.1 + (i % 3) * .25); m.membre([[s * d, -.04, k * d, R * .1], [s * R * 1.35, h * .14, k * R * 1.35, R * .3], [s * R * .6, h * .6, k * R * .6, R * .3]], 6); } };
  const herbes = (m, r, d, n) => { for (let i = 0; i < n; i++) { const a = r() * TAU, k = rng(r, d * .55, d), x = Math.sin(a) * k, z = Math.cos(a) * k; m.peint("#7CAC5C", "brins", { vent: .5, net: 1 }).carte([x, 0, z], [Math.sin(a), 0, Math.cos(a)], rng(r, .25, .45), { h: rng(r, .16, .28), bas: 1 }); if (i % 2) m.peint(pick(r, ["#F27BA8", "#F5DF4D", "#FAF9F6"]), "uni").boule(x + .15, .06, z, .045, .035, .045, 6); } };
  /* une petite porte et des fenêtres éclairées : elles donnent l'échelle */
  const porte_tronc = (m, z, r) => { m.peint("#8A5C44", "bois", { e: 2 }).dans({ z }, q => { q.boite(0, 0, 0, .3, .36, .08); q.tour([[.15, .36], [.11, .45], [0, .5]], 10); q.peint("#E8D090", "metal").boule(.08, .22, .05, .022, .022, .016, 6); }); m.peint("#BFB9B4", "pierre").boite(0, 0, z + .12, .42, .05, .18); };
  const lucarne = (m, x, y, z, ry) => m.dans({ x, y, z, ry }, q => { q.peint("#8A5C44", "bois").boule(0, 0, 0, .12, .14, .04, 12); q.peint("#FFE9A0", "lueur").boule(0, 0, .025, .085, .105, .025, 12); q.peint("#8A5C44", "bois").boite(0, -.1, .045, .016, .2, .012).boite(0, -.008, .045, .17, .016, .012); });
  const lanterne = (m, x, y, z, fil) => { barre(m.peint("#5C4C54", "uni"), [x, y + fil, z], [x, y + .09, z], .007, 3); m.peint("#FFD880", "lueur").boule(x, y, z, .065, .085, .065, 8); m.peint("#5C4C54", "uni").boule(x, y + .09, z, .05, .025, .05, 7); };

  function sequoia(m, seed) {
    const r = DS.hasard(seed), c = "#A0604C";
    sol(m, 2.2, 2.1);
    ecorce(m, c, [[0, -.1, 0, .72], [0, 1.2, 0, .56], [.04, 3.6, 0, .4], [0, 6.2, 0, .18], [0, 7.4, 0, .06]], 12);
    contreforts(m, c, .66, 8, 1.3);
    porte_tronc(m, .68, r); lucarne(m, 0, 1.15, .55, 0);
    for (let i = 0; i < 9; i++) {
      const t = i / 8, y = 2.9 + i * .58, R = 1.55 * (1 - t * .72), n = 5;
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU + i * .9 + rng(r, -.2, .2), x = Math.sin(a) * R, z = Math.cos(a) * R;
        m.peint(c, "ecorce").membre([[0, y + .12, 0, .07], [x * .8, y - .04, z * .8, .03]], 5);
        m.houppe(x * .82, y, z * .82, R * .5, R * .2 + .06, R * .5, { c: "#2E6450", haut: "#94C468", f: "feuillage", t: .62, n: 13, g: seed + i * 7 + k });
      }
    }
    m.houppe(0, 7.35, 0, .38, .55, .38, { c: "#2E6450", haut: "#94C468", f: "feuillage", t: .6, n: 20, g: seed });
    herbes(m, r, 1.9, 22); m.emprise = [3.6, 3.6];
  }
  function chene_millenaire(m, seed) {
    const r = DS.hasard(seed), c = "#7C5C4C";
    sol(m, 3.0, 2.8);
    ecorce(m, c, [[0, -.1, 0, .98], [-.06, .7, 0, .74], [.05, 1.6, 0, .66], [0, 2.4, 0, .6]], 12);
    contreforts(m, c, .9, 9, 1.4);
    porte_tronc(m, .95, r); lucarne(m, -.5, 1.4, .54, -.7); lucarne(m, .46, 1.85, .55, .65);
    const B = [[-1.9, 3.3, .3], [1.9, 3.5, -.2], [0, 4.4, 0], [.7, 3.2, 1.35], [-.9, 3.6, -1.2], [1.1, 4.1, -.8], [-1.0, 4.2, .8]];
    B.forEach(([x, y, z]) => ecorce(m, c, [[0, 2.1, 0, .42], [x * .45, y * .5 + 1.3, z * .45, .24], [x * .92, y - .15, z * .92, .09]], 8));
    const O = { c: "#3E7C4C", haut: "#CCE480", f: "feuillage", t: .42 };
    B.forEach(([x, y, z], i) => m.houppe(x, y, z, 1.15, .78, 1.05, { ...O, n: 64, g: seed + i }));
    m.houppe(0, 5.1, 0, 1.4, .95, 1.3, { ...O, n: 84, g: seed + 9 });
    /* balançoire et lanternes */
    m.peint("#D8C088", "toile"); [-.22, .22].forEach(k => barre(m, [-1.75 + k, 2.75, .45], [-1.75 + k, .62, .45], .014, 4)); m.peint("#B08A68", "bois").boite(-1.75, .58, .45, .58, .06, .2);
    [[1.6, 2.2, .35], [.75, 2.1, 1.2], [1.25, 2.55, -.35]].forEach(([x, y, z]) => lanterne(m, x, y, z, .75));
    herbes(m, r, 2.6, 34); m.emprise = [5, 4.6];
  }
  function saule_geant(m, seed) {
    const r = DS.hasard(seed), c = "#8C7058", v = pick(r, [["#78A84C", "#D8EC8C"], ["#5C9C78", "#BCE8B8"]]);
    mer(m, 3.0, 2.8);
    sol(m, 1.7, 1.6);
    ecorce(m, c, [[0, -.1, 0, .68], [-.18, .8, 0, .46], [.14, 1.7, 0, .36], [0, 2.7, 0, .24]], 11);
    contreforts(m, c, .58, 7, 1);
    const tetes = [[0, 3.6, 0, 1.15], [-1.3, 3.05, .2, .8], [1.3, 3.1, -.2, .8], [.1, 3.0, 1.1, .7], [-.1, 3.1, -1.1, .7]];
    tetes.forEach(([x, y, z, R], i) => { ecorce(m, c, [[0, 2.3, 0, .18], [x * .6, y - .1, z * .6, .1], [x, y, z, .05]], 7); m.houppe(x, y + .15, z, R * .88, R * .48, R * .88, { c: v[0], haut: v[1], f: "feuillage", t: .44, n: Math.round(R * 30), g: seed + i }); });
    for (let i = 0; i < 46; i++) {
      const a = i * 2.39996, d = rng(r, 1.25, 2.1), x = Math.sin(a) * d, z = Math.cos(a) * d * .85, y0 = 3.45 - d * .3 + rng(r, -.15, .2), long = rng(r, .9, Math.max(1, y0 - .6));
      for (let k = 0; k < 4; k++) { const y = y0 - long * (k + .5) / 4; m.peint(nuance(k % 2 ? v[0] : v[1], 1 - k * .04), "feuillage", { vent: .25 + k * .25 }).carte([x * (1 + k * .012), y, z * (1 + k * .012)], [Math.sin(a), 0, Math.cos(a)], long / 4 * .95, { h: long / 4 * 1.4, spin: 0 }); }
    }
    herbes(m, r, 1.6, 16); m.emprise = [5.4, 5];
  }
  function cerisier_geant(m, seed) {
    const r = DS.hasard(seed), c = "#6C4C54", f = pick(r, [["#F088AC", "#FFE8F0"], ["#E8A0D0", "#FFF0FC"], ["#F8A090", "#FFEAE0"]]);
    sol(m, 2.9, 2.6, { c: "#B4D090" });
    ecorce(m, c, [[0, -.1, 0, .66], [.25, .8, 0, .46], [-.12, 1.6, .05, .38], [.06, 2.4, 0, .28]], 11);
    contreforts(m, c, .56, 7, 1);
    const B = [[-2.0, 2.9, .2], [2.0, 3.1, -.1], [.1, 4.1, 0], [.9, 2.8, 1.2], [-1.0, 3.4, -.9], [-.9, 3.5, .9], [1.2, 3.8, -.8]];
    B.forEach(([x, y, z], i) => { ecorce(m, c, [[0, 2.0, 0, .24], [x * .5, y * .5 + 1.2, z * .5, .13], [x * .95, y - .1, z * .95, .05]], 8); m.houppe(x, y, z, 1.0, .58, .92, { c: f[0], haut: f[1], f: "feuillage", t: .42, n: 56, g: seed + i }); });
    m.houppe(0, 4.55, 0, 1.15, .72, 1.05, { c: f[0], haut: f[1], f: "feuillage", t: .42, n: 66, g: seed + 11 });
    for (let i = 0; i < 90; i++) { const a = r() * TAU, d = rng(r, .6, 2.6); m.peint(pick(r, f), "uni", { net: 1 }).boule(Math.cos(a) * d, .03, Math.sin(a) * d * .9, .055, .008, .04, 5); }
    [[-1.6, 1.85, .25], [1.5, 2.0, .15], [.7, 1.9, 1.0]].forEach(([x, y, z]) => lanterne(m, x, y, z, .7));
    m.peint("#C8484C", "bois"); m.boite(1.5, .24, 1.35, .85, .07, .34).boite(1.17, 0, 1.35, .07, .24, .3).boite(1.83, 0, 1.35, .07, .24, .3);
    m.emprise = [5.4, 4.6];
  }
  function banyan(m, seed) {
    const r = DS.hasard(seed), c = "#A08470";
    sol(m, 3.2, 2.8, { c: "#A0C478" });
    ecorce(m, c, [[0, -.1, 0, .6], [0, 1.4, 0, .46], [0, 2.6, 0, .36]], 11);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = Math.sin(a) * .42, z = Math.cos(a) * .42; ecorce(m, c, [[x * 1.9, -.05, z * 1.9, .13], [x * 1.1, 1.1, z * 1.1, .1], [x * .7, 2.5, z * .7, .12]], 6); }
    const B = [[-2.3, 2.9, .2], [2.3, 3.0, -.2], [.2, 2.9, 1.7], [-.3, 3.0, -1.7], [-1.4, 3.2, 1.2], [1.5, 3.2, 1.1], [1.3, 3.2, -1.2], [-1.4, 3.2, -1.1]];
    B.forEach(([x, y, z], i) => {
      ecorce(m, c, [[0, 2.3, 0, .24], [x * .55, y, z * .55, .14], [x, y, z, .07]], 7);
      m.houppe(x, y + .25, z, 1.0, .55, .95, { c: "#3C7450", haut: "#B4D874", f: "feuillage", t: .42, n: 46, g: seed + i });
      /* les racines qui descendent des branches */
      for (let k = 0; k < 2; k++) { const u = .55 + k * .28 + rng(r, -.06, .06), px = x * u + rng(r, -.12, .12), pz = z * u + rng(r, -.12, .12); ecorce(m, c, [[px, -.04, pz, rng(r, .035, .07)], [px + .03, y * .5, pz, .022], [px, y - .05, pz, .035]], 5); }
    });
    m.houppe(0, 3.9, 0, 1.6, .85, 1.5, { c: "#3C7450", haut: "#B4D874", f: "feuillage", t: .4, n: 90, g: seed + 13 });
    herbes(m, r, 2.8, 26); m.emprise = [6, 5.2];
  }
  function arbre_maison(m, seed) {
    const r = DS.hasard(seed), c = "#7C5C4C", st = pick(r, ["bocage", "pastel", "nordique", "sakura"]);
    sol(m, 2.8, 2.5);
    ecorce(m, c, [[0, -.1, -.2, .74], [.06, 1.2, -.2, .52], [-.06, 2.4, -.25, .42], [0, 3.6, -.3, .24]], 11);
    contreforts(m, c, .66, 7, 1.1);
    m.peint("#B08A68", "bois", { e: 2.2 }).boite(0, 2.15, .1, 2.6, .11, 2.1);
    m.peint("#8A6450", "bois", { e: 2 }); [[-1.15, .9], [1.15, .9], [-1.15, -.6], [1.15, -.6]].forEach(([x, z]) => barre(m, [x, 2.16, z], [x * .28, 1.1, -.2 + z * .2], .065, 6));
    m.dans({ x: .25, y: 2.26, z: -.1, s: .62 }, q => { q._sansMotte = true; Maisons.maison(q, seed, st, "chaumiere"); });
    m.peint("#8A6450", "bois", { e: 2 }); for (let i = -6; i <= 6; i++) { if (i < -4 || i > -2) m.boite(i * .21, 2.26, 1.12, .045, .3, .045); } for (let i = -4; i <= 5; i++) m.boite(-1.27, 2.26, i * .21, .045, .3, .045).boite(1.27, 2.26, i * .21, .045, .3, .045);
    m.boite(.38, 2.54, 1.12, 1.8, .045, .055).boite(-1.15, 2.54, 1.12, .28, .045, .055).boite(-1.27, 2.54, .1, .055, .045, 2.1).boite(1.27, 2.54, .1, .055, .045, 2.1);
    m.peint("#A87850", "bois"); [-.2, .2].forEach(k => barre(m, [-.63 + k, -.02, 1.75], [-.63 + k, 2.3, 1.14], .032)); for (let i = 1; i < 12; i++) { const t = i / 12; barre(m, [-.83, t * 2.28, 1.75 - t * .59], [-.43, t * 2.28, 1.75 - t * .59], .022); }
    const O = { c: "#4C8A54", haut: "#D0E884", f: "feuillage", t: .42 };
    [[-1.5, 3.5, -.5, .9], [1.55, 3.75, -.6, .95], [0, 4.5, -.4, 1.35], [-.7, 4.0, -1.1, .9], [.8, 3.5, -1.2, .8]].forEach(([x, y, z, R], i) => { ecorce(m, c, [[0, 2.9, -.3, .2], [x * .8, y - .2, z, .07]], 7); m.houppe(x, y, z, R, R * .68, R * .9, { ...O, n: Math.round(R * 54), g: seed + i }); });
    lanterne(m, 1.15, 1.8, 1.0, .36); lanterne(m, -1.15, 1.7, -.5, .45);
    m.peint("#D8C088", "toile"); barre(m, [1.25, 2.2, .6], [1.7, .45, .9], .01, 3); m.peint("#B8885C", "toile", { e: 3 }).dans({ x: 1.7, y: .22, z: .9 }, q => q.tour([[.13, 0], [.18, .22]], 10));
    herbes(m, r, 2.5, 24); m.emprise = [4.6, 4.2];
  }

  /* ── grands rochers ── */
  const bloc = (m, x, y, z, rx, h, rz, r, o) => Roches.bloc(m, x, y, z, rx, h, rz, r, o);
  function cascade(m, seed) {
    const r = DS.hasard(seed), col = pick(r, ["#9C98A8", "#A89C90", "#8C9CA8"]), mousse = "#86B25E";
    sol(m, 2.7, 2.4);
    [[-1.35, -.8, .85, 2.3], [1.35, -.75, .9, 2.0], [0, -1.15, 1.0, 3.0], [-1.85, .0, .55, 1.05], [1.9, .05, .5, .85]].forEach(([x, z, l, h]) => bloc(m, x, -.08, z, l, h, l * .8, r, { col, mousse }));
    /* la chute : une nappe et son écume, du sommet au bassin */
    const ch = [[0, 2.98, -.65], [0, 2.6, -.28], [0, 1.4, -.17], [0, .08, -.02]];
    for (let i = 0; i < ch.length - 1; i++) { const a = ch[i], b = ch[i + 1], w = .28 + i * .05; m.peint("#8CD8EC", "eau", { vent: .15 }).quad([-w, a[1], a[2]], [-w - .05, b[1], b[2]], [w + .05, b[1], b[2]], [w, a[1], a[2]]); for (let k = 0; k < 7; k++) { const t = r(), x = rng(r, -w, w); m.peint("#F4FCFF", "uni").boule(x, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + .025, .025, rng(r, .08, .2), .012, 5); } }
    m.peint("#6FC3CC", "eau").loft([[.045, 1.25, .85, 0, .7], [.05, 0, 0, 0, .7]], 20, { plan: 1 });
    m.peint("#F4FCFF", "uni"); for (let i = 0; i < 16; i++) m.boule(rng(r, -.5, .5), .07, rng(r, -.02, .35), rng(r, .07, .16), .07, .1, 6);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; if (Math.cos(a) > -.5) bloc(m, Math.sin(a) * 1.3, -.02, .7 + Math.cos(a) * .9, .17, rng(r, .12, .26), .14, r, { col }); }
    [[-1.35, 2.25, -.8], [1.35, 1.95, -.75], [0, 2.95, -1.3]].forEach(([x, y, z], i) => m.houppe(x, y + .28, z, .45, .4, .42, { c: "#3E7C50", haut: "#C0E080", f: "feuillage", t: .55, n: 26, g: seed + i }));
    m.emprise = [4.6, 4];
  }
  function arche_geante(m, seed) {
    const r = DS.hasard(seed), col = pick(r, ["#D8946C", "#C87C6C", "#E0AC74"]);
    sol(m, 2.9, 2.2, { c: "#E8D0A0", t: "sable", bord: "#A8846C" });
    const pts = [[-1.75, -.1], [-1.72, .9], [-1.5, 1.8], [-.95, 2.5], [0, 2.75], [.95, 2.5], [1.5, 1.8], [1.72, .9], [1.75, -.1]];
    pts.forEach(([x, y], i) => { const e = i === 4 ? .38 : i === 0 || i === 8 ? .62 : .46; bloc(m, x, y - e * .6, rng(r, -.07, .07), e, e * 1.75, e * .85, r, { col: nuance(col, i % 2 ? .92 : 1.05), ry: rng(r, -.25, .25) }); });
    for (let i = 0; i < 12; i++) { const a = r() * TAU, d = rng(r, .9, 2.5); bloc(m, Math.sin(a) * d, 0, Math.cos(a) * d * .65, .17, rng(r, .1, .3), .15, r, { col, biseau: 0 }); }
    m.peint("#5C9C6C", "uni"); [[-2.35, .7, 1], [2.3, -.6, .75]].forEach(([x, z, k]) => { m.dans({ x, z, s: k }, q => { q.membre([[0, 0, 0, .13], [0, .9, 0, .12]], 8); q.membre([[0, .45, 0, .08], [.28, .5, 0, .08], [.3, .82, 0, .07]], 7); q.membre([[0, .32, 0, .07], [-.24, .36, 0, .07], [-.25, .62, 0, .06]], 7); q.peint("#F27BA8", "uni").boule(0, .98, 0, .07, .05, .07, 7).peint("#5C9C6C", "uni"); }); });
    m.emprise = [5.2, 3.4];
  }
  function cercle_pierres(m, seed) {
    const r = DS.hasard(seed), col = pick(r, ["#A8A6B4", "#B4AC9C"]);
    sol(m, 2.6, 2.5, { c: "#A4C878" });
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, x = Math.sin(a) * 1.85, z = Math.cos(a) * 1.8, h = rng(r, .85, 1.45) * (Math.cos(a) > .6 ? .65 : 1); bloc(m, x, -.05, z, .26, h, .15, r, { col, ry: a, mousse: r() < .6 ? "#86B25E" : null }); if (i % 3 === 0) m.peint("#8CF0FF", "lueur").boite(x * .915, h * .45, z * .915, .045, .2, .012, { r: 0 }); }
    bloc(m, 0, -.04, 0, .55, .34, .4, r, { col });
    m.peint("#8CF0FF", "lueur").dans({ y: .82 }, q => q.tour([[0, -.24], [.14, 0], [0, .24]], 6));
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; m.peint("#C4F8FF", "lueur").boule(Math.sin(a) * .34, .78 + (i % 2) * .22, Math.cos(a) * .34, .025, .025, .025, 5); }
    herbes(m, r, 2.3, 26); m.emprise = [4.4, 4.2];
  }
  function cairn(m, seed) {
    const r = DS.hasard(seed);
    sol(m, 1.4, 1.3);
    [[0, 0, 7, 1], [-.75, .35, 4, .6], [.72, .42, 3, .5]].forEach(([x, z, n, k]) => { let y = -.02, l = .46 * k; for (let i = 0; i < n; i++) { const h = rng(r, .17, .25) * (k + .2); m.peint(pick(r, ["#ABA8B6", "#C4B8A8", "#9CA4B8", "#B8A0A0"]), "pierre", { e: 1.6 }).boule(x + rng(r, -.04, .04), y + h / 2, z + rng(r, -.04, .04), l, h / 2, l * rng(r, .75, .95), 10); y += h * .88; l *= .84; } });
    herbes(m, r, 1.2, 12);
  }
  function mesa(m, seed) {
    const r = DS.hasard(seed), col = pick(r, ["#D88860", "#C87858", "#E0A068"]);
    sol(m, 3.0, 2.6, { c: "#ECD4A4", t: "sable", bord: "#A8846C" });
    [[-.35, -.35, 1.35, 3], [1.35, .15, .72, 2], [-1.75, .5, .45, 1]].forEach(([x, z, R, n]) => { let y = -.06; for (let i = 0; i <= n; i++) { const h = rng(r, .48, .66), k = R * (1 - i * .11); m.peint(nuance(col, i % 2 ? 1.12 : .9), "falaise", { e: 1.6 }).loft([[y, k * 1.07, k * .86, x, z], [y + h * .35, k, k * .8, x, z], [y + h, k * .94, k * .75, x, z]], 11, { vif: 1, ph: i * .5 }); y += h; } m.peint(nuance(col, 1.22), "sable").loft([[y - .01, R * (1 - n * .11) * .96, R * (1 - n * .11) * .77, x, z], [y + .012, R * (1 - n * .11) * .9, R * (1 - n * .11) * .72, x, z], [y + .014, 0, 0, x, z]], 11, { vif: 1, ph: n * .5, plan: 1 }); });
    for (let i = 0; i < 14; i++) { const a = r() * TAU, d = rng(r, 1.5, 2.6); bloc(m, Math.sin(a) * d, 0, Math.cos(a) * d * .8, .14, rng(r, .09, .22), .12, r, { col, biseau: 0 }); }
    m.emprise = [5.4, 4.4];
  }
  function aiguilles(m, seed) {
    const r = DS.hasard(seed), col = pick(r, ["#8C8CA0", "#9C8C8C", "#7C90A4"]);
    sol(m, 2.4, 2.2, { c: "#9CC084" });
    [[0, -.3, .6, 3.8], [-.9, .1, .45, 2.5], [.95, 0, .5, 2.9], [-.35, .65, .3, 1.35], [.55, .75, .26, .95], [-1.5, .65, .24, .8], [1.55, -.55, .3, 1.6]].forEach(([x, z, l, h], i) => {
      bloc(m, x, -.08, z, l, h * .55, l * .85, r, { col }); bloc(m, x + rng(r, -.06, .06), h * .42, z, l * .74, h * .42, l * .62, r, { col: nuance(col, 1.08), ry: rng(r, 0, 1.5) }); bloc(m, x + rng(r, -.08, .08), h * .74, z, l * .45, h * .34, l * .4, r, { col: nuance(col, 1.18), ry: rng(r, 0, 1.5), mousse: h > 2 ? "#F4F8FF" : null });
      if (h < 1.5) m.houppe(x + l * .8, .2, z + l * .5, .24, .22, .22, { c: "#3E7C50", haut: "#C0E080", f: "feuillage", t: .55, n: 16, g: seed + i });
    });
    m.emprise = [4.2, 3.6];
  }

  /* ── le grand phare : un îlot, la maison du gardien, la tour rayée et sa lanterne ── */
  function grand_phare(m, seed) {
    const r = DS.hasard(seed), bande = pick(r, ["#D8484C", "#3C74B0", "#E8803C", "#38947C"]), roc = "#9C94A0";
    mer(m, 3.3, 2.9);
    [[-.5, -.3, 1.5, .75], [.95, .15, 1.1, .6], [-1.55, .55, .65, .4], [.25, .75, .9, .45], [1.95, -.55, .45, .65], [-1.9, -.7, .4, .85]].forEach(([x, z, l, h]) => bloc(m, x, -.1, z, l, h, l * .85, r, { col: roc }));
    const X = -.6, Z = -.35, sol0 = .62;
    m.peint("#CFC8BE", "blocs", { e: 2 }).loft([[.4, .96, .96, X, Z], [sol0 + .12, .9, .9, X, Z]], 14);
    m.peint("#E0D8CC", "dallage").loft([[sol0 + .12, .9, .9, X, Z], [sol0 + .125, 0, 0, X, Z]], 14, { plan: 1 });
    const H = 3.4, n = 6, base = sol0 + .1, R = t => .64 - t * .24;
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; m.peint(i % 2 ? bande : "#FBF6EC", "papier", { e: 1.4 }).loft([[base + a * H, R(a), R(a), X, Z], [base + b * H, R(b), R(b), X, Z]], 16); }
    const haut = base + H;
    m.dans({ x: X, z: Z + R(0) - .02, y: base }, q => { q.peint("#8A5C44", "bois", { e: 2 }).boite(0, 0, 0, .3, .42, .09).tour([[.15, .42], [.1, .52], [0, .56]], 10); q.peint("#E8D090", "metal").boule(.08, .25, .055, .022, .022, .016, 6); });
    [[.22, .35], [.42, -.5], [.62, .6], [.82, -.2]].forEach(([t, a]) => lucarne(m, X + Math.sin(a) * R(t), base + t * H, Z + Math.cos(a) * R(t), a));
    m.peint("#55505C", "metal").loft([[haut, .42, .42, X, Z], [haut + .08, .64, .64, X, Z], [haut + .14, .64, .64, X, Z], [haut + .141, 0, 0, X, Z]], 16, { tours: 1 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; barre(m, [X + Math.sin(a) * .6, haut + .14, Z + Math.cos(a) * .6], [X + Math.sin(a) * .6, haut + .4, Z + Math.cos(a) * .6], .014, 4); }
    m.dans({ x: X, y: haut + .4, z: Z, rx: Math.PI / 2 }, q => anneau(q, 0, 0, 0, .6, .018, 20, 4));
    m.peint("#FFF2A0", "lueur").loft([[haut + .14, .3, .3, X, Z], [haut + .66, .3, .3, X, Z]], 12);
    m.peint("#55505C", "metal"); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; barre(m, [X + Math.sin(a) * .31, haut + .14, Z + Math.cos(a) * .31], [X + Math.sin(a) * .31, haut + .66, Z + Math.cos(a) * .31], .018, 4); }
    m.peint(bande, "metal").loft([[haut + .66, .46, .46, X, Z], [haut + .86, .36, .36, X, Z], [haut + 1.04, .14, .14, X, Z], [haut + 1.08, 0, 0, X, Z]], 16);
    m.peint("#E8D090", "metal").boule(X, haut + 1.13, Z, .07, .07, .07, 8); barre(m, [X, haut + 1.14, Z], [X, haut + 1.42, Z], .012, 4);
    /* la maison du gardien, sur son rocher, et l'escalier jusqu'à l'eau */
    m.peint("#CFC8BE", "blocs", { e: 2 }).boite(.9, .3, .05, 1.35, .27, 1.05);
    m.dans({ x: .9, y: .56, z: .05, s: .5 }, q => { q._sansMotte = true; Maisons.maison(q, seed, pick(r, ["bocage", "nordique", "pastel"]), "chaumiere"); });
    m.peint("#CFC8BE", "pierre"); for (let i = 0; i < 6; i++) m.boite(-.1 + i * .07, .62 - i * .11, .72 + i * .17, .46, .08, .2);
    m.peint("#B08A68", "bois", { e: 2 }).boite(.55, .06, 2.0, .95, .07, .4); m.peint("#7C5C4C", "ecorce"); [[.12, 1.85], [.98, 1.85], [.12, 2.18], [.98, 2.18]].forEach(([x, z]) => barre(m, [x, -.1, z], [x, .26, z], .05));
    m.dans({ x: 1.45, y: .02, z: 2.1, ry: .3 }, q => { q.peint(bande, "bois", { e: 2 }).loft([[-.02, .28, .1], [.18, .44, .2]], 10, { ferme: 0 }); q.peint("#D8A878", "bois").loft([[.08, .36, .16], [.082, 0, 0]], 10, { plan: 1 }); });
    m.peint("#FFFFFF", "uni"); [[-1.6, 3.7, .3], [.5, 4.5, -.5], [1.2, 3.2, .4]].forEach(([x, y, z]) => { m.boule(x, y, z, .07, .045, .05, 7); [-1, 1].forEach(s => m.membre([[x, y, z, .022], [x + s * .13, y + .07, z, .012], [x + s * .26, y + .03, z, .004]], 4)); });
    m.emprise = [5.6, 5];
  }

  ajoute("arbres", "Arbres", [["sequoia", "Séquoia géant", sequoia], ["chene_geant", "Chêne millénaire", chene_millenaire], ["saule_geant", "Grand saule sur l'étang", saule_geant], ["cerisier_geant", "Cerisier géant", cerisier_geant], ["banyan", "Banian aux cent racines", banyan], ["arbre_maison", "Arbre-maison", arbre_maison]]);
  ajoute("pierres", "Pierres & Rochers", [["cascade", "Falaise à cascade", cascade], ["arche_geante", "Grande arche du désert", arche_geante], ["cercle", "Cercle de pierres levées", cercle_pierres], ["cairn", "Cairns", cairn], ["mesa", "Mesas", mesa], ["pics", "Aiguilles rocheuses", aiguilles]]);
  ajoute("batiments", "Bâtiments", [["grand_phare", "Grand phare de l'îlot", grand_phare]]);
})();
