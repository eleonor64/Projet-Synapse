/* ════ -aurore- : arbres et pierres ════ */
(() => {
  const { TAU, pick, rng, nuance, ajoute, sol, barre } = Aurore;
  const tronc = (m, c, pts, seg = 8) => m.peint(c, "ecorce", { e: 1.2 }).membre(pts, seg);
  const racines = (m, r0, n = 5) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + .4, s = Math.sin(a), c = Math.cos(a); m.membre([[s * r0 * 2.6, -.02, c * r0 * 2.6, r0 * .25], [s * r0 * 1.2, .08, c * r0 * 1.2, r0 * .5], [0, .3, 0, r0 * .7]], 5); } };
  const cailloux = (m, r, n, d) => { for (let i = 0; i < n; i++) { const a = r() * TAU; Roches.bloc(m, Math.sin(a) * d, 0, Math.cos(a) * d, rng(r, .07, .12), rng(r, .07, .13), .08, r, { col: "#ABA8B6", biseau: 0 }); } };

  /* ── arbres ── */
  function ginkgo(m, seed) {
    const r = DS.hasard(seed), h = rng(r, 1.3, 1.6);
    sol(m, 1.1, 1.1, { c: "#B8CC7C" });
    tronc(m, "#8C7468", [[0, -.05, 0, .22], [.02, h * .5, 0, .14], [0, h, 0, .09], [0, h + .9, 0, .04]]); racines(m, .18, 4);
    const O = { c: "#E0A828", haut: "#FFF09A", f: "feuillage", t: .62 };
    [[0, h + .2, 0, .66], [.04, h + .68, 0, .52], [-.02, h + 1.1, .02, .38], [0, h + 1.44, 0, .22]].forEach(([x, y, z, k], i) => m.houppe(x, y, z, k, k * .6, k, { ...O, n: Math.round(22 + k * 40), g: seed + i }));
    for (let i = 0; i < 24; i++) { const a = r() * TAU, d = rng(r, .2, .95); m.peint(i % 3 ? "#F0C040" : "#FFE27A", "uni", { net: 1 }).boule(Math.cos(a) * d, .03, Math.sin(a) * d, .06, .008, .045, 5); }
  }
  function erable(m, seed) {
    const r = DS.hasard(seed), h = rng(r, 1.0, 1.25), c = pick(r, [["#C4402C", "#FF9A4C"], ["#A82C48", "#F26A5C"], ["#D46A20", "#FFC050"]]);
    sol(m, 1.15, 1.1, { c: "#A8C080" });
    tronc(m, "#6E5048", [[0, -.05, 0, .25], [-.06, h * .45, .02, .15], [.04, h, 0, .11]]); racines(m, .2);
    const branches = [[-.62, h + .34, .12], [.6, h + .4, -.06], [.06, h + .84, 0], [.16, h + .2, .5]];
    branches.forEach(([x, y, z]) => m.peint("#6E5048", "ecorce").membre([[0, h * .8, 0, .09], [x * .6, (h + y) / 2, z * .6, .06], [x, y, z, .03]], 6));
    const O = { c: c[0], haut: c[1], f: "feuillage", t: .68 };
    branches.forEach(([x, y, z], i) => m.houppe(x, y, z, .52, .34, .48, { ...O, n: 40, g: seed + i }));
    m.houppe(0, h + .44, -.04, .6, .4, .56, { ...O, n: 44, g: seed + 7 });
    for (let i = 0; i < 20; i++) { const a = r() * TAU, d = rng(r, .25, 1); m.peint(i % 2 ? c[0] : c[1], "uni", { net: 1 }).boule(Math.cos(a) * d, .03, Math.sin(a) * d, .06, .008, .045, 5); }
  }
  function peuplier(m, seed) {
    const r = DS.hasard(seed), h = rng(r, 2.6, 3.2);
    sol(m, .85, .85);
    tronc(m, "#8A7468", [[0, -.05, 0, .17], [0, .7, 0, .11], [0, h * .8, 0, .04]]); racines(m, .13, 4);
    const n = 6;
    for (let i = 0; i < n; i++) { const t = i / (n - 1), k = .42 * Math.sin(Math.PI * (.18 + t * .72)) + .08; m.houppe(rng(r, -.05, .05), .85 + t * (h - .9), rng(r, -.05, .05), k, .36, k, { c: "#477E54", haut: "#CCE488", f: "feuillage", t: .6, n: 30, g: seed + i }); }
    cailloux(m, r, 2, .55);
  }
  function baobab(m, seed) {
    const r = DS.hasard(seed), h = rng(r, 1.5, 1.8);
    sol(m, 1.3, 1.25, { c: "#E0C486", t: "sable", bord: "#A8846C" });
    tronc(m, "#A8806C", [[0, -.05, 0, .42], [0, .45, 0, .52], [0, 1.0, 0, .34], [0, h, 0, .26]], 11); racines(m, .34, 6);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + r(), x = Math.sin(a) * rng(r, .55, .9), z = Math.cos(a) * rng(r, .45, .75), y = h + rng(r, .25, .6);
      m.peint("#A8806C", "ecorce").membre([[0, h - .1, 0, .16], [x * .55, h + .2, z * .55, .1], [x, y, z, .045]], 7);
      m.houppe(x, y + .08, z, .36, .2, .34, { c: "#5C8C48", haut: "#D4E878", f: "feuillage", t: .52, n: 24, g: seed + i });
    }
    cailloux(m, r, 3, .95);
    for (let i = 0; i < 6; i++) { const a = r() * TAU; m.peint("#C8AC64", "brins", { vent: .5, net: 1 }).carte([Math.sin(a) * .85, 0, Math.cos(a) * .85], [Math.sin(a), 0, Math.cos(a)], .4, { h: .3, bas: 1 }); }
  }
  function pommier(m, seed) {
    const r = DS.hasard(seed), h = rng(r, .9, 1.1), fruit = pick(r, ["#E0443C", "#F0A030", "#C8385C", "#A8C840"]);
    sol(m, 1.15, 1.15);
    tronc(m, "#82604E", [[0, -.05, 0, .22], [.03, h * .5, 0, .14], [0, h, 0, .12]]); racines(m, .18);
    m.houppe(0, h + .55, 0, .82, .64, .78, { c: "#4E9058", haut: "#CCE888", f: "feuillage", t: .68, n: 62, g: seed });
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39996, y = rng(r, -.45, .7), d = Math.sqrt(1 - y * y * .8);
      m.peint(fruit, "uni", { net: 1 }).boule(Math.sin(a) * d * .84, h + .55 + y * .62, Math.cos(a) * d * .8, .075, .072, .075, 7);
    }
    for (let i = 0; i < 4; i++) m.peint(fruit, "uni", { net: 1 }).boule(rng(r, -.7, .7), .07, rng(r, .35, .8), .07, .065, .07, 7);
    m.dans({ x: .68, z: .5, ry: -.5 }, q => { q.peint("#B8885C", "toile", { e: 2 }).tour([[.14, 0], [.2, .2]], 10); q.peint(fruit, "uni", { net: 1 }); [[0, 0], [.08, .05], [-.08, .03], [.02, -.08]].forEach(([x, z]) => q.boule(x, .22, z, .07, .06, .07, 7)); });
  }
  function bambous(m, seed) {
    const r = DS.hasard(seed);
    sol(m, 1.05, 1.0, { c: "#9CBC7C" });
    for (let i = 0; i < 11; i++) {
      const a = i * 2.39996, d = .12 + .055 * i, x = Math.sin(a) * d, z = Math.cos(a) * d * .8, h = rng(r, 1.5, 2.7), px = rng(r, -.16, .16), pz = rng(r, -.1, .1), c = pick(r, ["#8CB454", "#A4C45C", "#74A050"]);
      const n = Math.round(h / .34);
      for (let k = 0; k < n; k++) {
        const t0 = k / n, t1 = (k + 1) / n;
        m.peint(c, "stipe", { e: .6, vent: t1 * .4 }).membre([[x + px * t0 * t0, h * t0, z + pz * t0 * t0, .05], [x + px * t1 * t1, h * t1 - .012, z + pz * t1 * t1, .045]], 7);
        m.peint(nuance(c, 1.25), "uni").boule(x + px * t1 * t1, h * t1, z + pz * t1 * t1, .058, .018, .058, 7);
        if (k > 2 && r() < .6) { const b = r() * TAU; m.peint("#6CA450", "feuillage", { vent: .6 }).carte([x + px * t1 * t1 + Math.sin(b) * .16, h * t1 + .04, z + pz * t1 * t1 + Math.cos(b) * .16], [Math.sin(b) * .4, 1, Math.cos(b) * .4], .36, { spin: r() * TAU }); }
      }
      m.peint("#7CB458", "feuillage", { vent: .6 }).carte([x + px, h + .08, z + pz], [.2, .5, 1], .42, { spin: r() * TAU });
    }
    cailloux(m, r, 4, .82);
  }
  function glycine(m, seed) {
    const r = DS.hasard(seed), h = rng(r, 1.5, 1.7), c = pick(r, [["#8464C8", "#E4D4FF"], ["#C86CA8", "#FFE0F4"], ["#6C8CD4", "#DCEcff"]]);
    sol(m, 1.3, 1.15);
    tronc(m, "#6E5448", [[.1, -.05, 0, .2], [-.12, .5, .05, .13], [.1, 1.0, -.04, .11], [0, h, 0, .09]]); racines(m, .15, 4);
    const pts = [[-.75, h + .2, .1], [.75, h + .24, -.05], [0, h + .34, .42], [.05, h + .42, -.4], [0, h + .5, 0]];
    pts.forEach(([x, y, z], i) => {
      m.peint("#6E5448", "ecorce").membre([[0, h - .1, 0, .07], [x * .6, y + .06, z * .6, .045], [x, y, z, .025]], 6);
      m.houppe(x, y, z, .42, .2, .38, { c: "#5C9458", haut: "#C8E488", f: "feuillage", t: .5, n: 24, g: seed + i });
    });
    for (let i = 0; i < 40; i++) {
      const a = i * 2.39996, d = rng(r, .25, 1.02), x = Math.sin(a) * d, z = Math.cos(a) * d * .68, long = rng(r, .25, .7), y = h + .16 + rng(r, -.04, .1);
      for (let k = 0; k < 6; k++) { const t = k / 5; m.peint(nuance(k % 2 ? c[0] : c[1], 1 - t * .1), "uni", { vent: .3 + t * .5, net: 1 }).boule(x + (k % 2) * .025, y - t * long, z, .058 * (1 - t * .6), .05, .055 * (1 - t * .6), 5); }
    }
  }
  function arbre_mort(m, seed) {
    const r = DS.hasard(seed), h = rng(r, 1.3, 1.6), c = pick(r, ["#8C7C7C", "#766468", "#A49490"]);
    sol(m, 1.05, 1.0, { c: "#B4AC8C" });
    tronc(m, c, [[0, -.05, 0, .28], [.08, h * .35, 0, .17], [-.08, h * .72, .03, .13], [.04, h, 0, .1]]); racines(m, .24, 6);
    const branche = (x, y, z, dx, dy, dz, e) => {
      m.peint(c, "ecorce").membre([[x, y, z, e], [x + dx * .6, y + dy * .45, z + dz * .6, e * .7], [x + dx, y + dy, z + dz, e * .25]], 6);
      if (e > .055) for (let k = 0; k < 2; k++) branche(x + dx * .7, y + dy * .6, z + dz * .7, dx * rng(r, .1, .7) + rng(r, -.2, .2), dy * rng(r, .4, .8), rng(r, -.25, .25), e * .55);
    };
    branche(0, h, 0, -.5, .65, .1, .09); branche(0, h, 0, .55, .55, -.12, .09); branche(0, h * .7, 0, .5, .18, .25, .07); branche(0, h, 0, .05, .8, 0, .08);
    m.peint("#2E2430", "uni").boule(.02, h * .5, .15, .07, .11, .03, 7);
    cailloux(m, r, 3, .75);
  }

  /* ── pierres ── */
  const mousses = ["#86B25E", "#7AA060", "#9CB456"];
  function dolmen(m, seed) {
    const r = DS.hasard(seed), col = pick(r, ["#ABA8B6", "#B4ADA6", "#9EA6B6"]), mousse = pick(r, mousses);
    sol(m, 1.3, 1.15);
    [[-.55, -.18, .1], [.55, -.18, -.15], [0, -.45, 0]].forEach(([x, z, a]) => Roches.bloc(m, x, -.02, z, .24, rng(r, .84, .92), .22, r, { col, ry: a, mousse }));
    Roches.bloc(m, 0, .8, -.18, 1.0, rng(r, .3, .38), .68, r, { col, mousse, ry: rng(r, -.2, .2) });
    for (let i = 0; i < 6; i++) Roches.bloc(m, rng(r, -.9, .9), 0, rng(r, .35, .85), .11, rng(r, .08, .16), .1, r, { col, biseau: 0 });
  }
  function orgues(m, seed) {
    const r = DS.hasard(seed), col = pick(r, ["#6C6A7C", "#7C6870", "#5C6C7C"]);
    sol(m, 1.25, 1.15, { c: "#8CB48C" });
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) {
      const x = i * .26 + (j % 2) * .13, z = j * .22, d = Math.hypot(x, z * 1.3);
      if (d > .86 || r() < .06) continue;
      const h = Math.max(.14, 1.6 - d * 1.5 - z * .9 + rng(r, -.16, .16));
      m.peint(nuance(col, rng(r, .9, 1.12)), "falaise").loft([[-.05, .148, .148, x, z], [h, .14, .14, x, z]], 6, { vif: 1, ph: .52 });
      m.peint(nuance(col, 1.34), "pierre").loft([[h, .14, .14, x, z], [h + .03, .11, .11, x, z], [h + .032, 0, 0, x, z]], 6, { vif: 1, ph: .52 });
    }
  }
  function cheminee_fee(m, seed) {
    const r = DS.hasard(seed), col = pick(r, ["#D8A878", "#C8906C", "#E0C090"]);
    sol(m, 1.15, 1.05, { c: "#E4D0A4", t: "sable", bord: "#A8846C" });
    [[0, 0, 1], [-.62, .18, .62], [.58, .3, .44]].forEach(([x, z, k]) => {
      let y = 0, l = .34 * k;
      for (let i = 0; i < 4; i++) { const h = rng(r, .28, .4) * k, l2 = l * rng(r, .78, .9); m.peint(nuance(col, i % 2 ? .88 : 1.06), "falaise").loft([[y, l, l, x, z], [y + h, l2, l2, x, z]], 9); y += h; l = l2; }
      Roches.bloc(m, x, y - .04, z, l * 2.2, .3 * k, l * 2, r, { col: "#8C7484" });
    });
  }
  function geode(m, seed) {
    const r = DS.hasard(seed), c = pick(r, [["#9C70E0", "#E4CCFF"], ["#4CB4CC", "#D4F8FF"], ["#E07CA0", "#FFDCEC"], ["#F0B848", "#FFF0B8"]]);
    sol(m, 1.1, 1.0, { c: "#A8B48C" });
    for (let i = 0; i < 9; i++) { const a = Math.PI * (.5 + i / 8), x = Math.cos(a + Math.PI / 2) * .72, z = -Math.abs(Math.sin(a + Math.PI / 2)) * .5 + .12; Roches.bloc(m, x, -.02, z, .28, rng(r, .45, .8) + (Math.abs(x) < .4 ? .35 : 0), .24, r, { col: "#7C7484" }); }
    for (let i = 0; i < 18; i++) {
      const x = rng(r, -.46, .46), z = rng(r, -.28, .34), h = rng(r, .2, .62) * (1 - Math.abs(x)), l = rng(r, .05, .09);
      m.dans({ x, z, rz: -x * .7, rx: z * .5 }, q => { q.peint(c[0], "verre", { haut: c[1] }).loft([[0, l, l], [h, l * .85, l * .85], [h + l * 1.7, 0, 0]], 6, { vif: 1 }); });
    }
  }
  function ecueils(m, seed) {
    const r = DS.hasard(seed), col = pick(r, ["#8C8898", "#9C948C", "#7C8898"]);
    Aurore.mer(m, 1.35, 1.2);
    [[-.12, -.15, .52, 1.25], [.55, .18, .28, .6], [-.68, .28, .24, .42], [.16, .58, .16, .24]].forEach(([x, z, l, h]) => {
      Roches.bloc(m, x, -.05, z, l, h * rng(r, .85, 1.15), l * .85, r, { col, mousse: h > .5 ? "#86B25E" : null });
      m.peint("#F4FCFF", "uni", { net: 1 });
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; m.boule(x + Math.sin(a) * l * 1.02, .025, z + Math.cos(a) * l * .9, .075, .022, .055, 5); }
    });
    m.peint("#F8F4EC", "uni").boule(-.12, 1.36, -.1, .1, .075, .07, 7).boule(-.04, 1.42, -.1, .055, .055, .055, 7);
    m.peint("#F0A030", "uni").membre([[0, 1.41, -.1, .022], [.07, 1.4, -.1, .004]], 4);
    m.peint("#8C94A4", "uni").boule(-.17, 1.38, -.1, .09, .035, .08, 6);
  }
  function ruines(m, seed) {
    const r = DS.hasard(seed), col = pick(r, ["#E4DED0", "#D8C8B4", "#C8C4CC"]);
    sol(m, 1.35, 1.15);
    [[-.68, -.3, 1.35], [0, -.42, .85], [.68, -.3, .45]].forEach(([x, z, h]) => {
      m.peint(col, "blocs").boite(x, 0, z, .38, .1, .38);
      m.peint(col, "cannelure").loft([[.1, .15, .15, x, z], [.1 + h, .125, .125, x, z]], 12);
      m.peint(nuance(col, .85), "marbre").loft([[.1 + h, .125, .125, x, z], [.16 + h, .08, .1, x + .03, z]], 7, { vif: 1 });
      if (h > 1) m.peint(col, "marbre").boite(x, .14 + h, z, .42, .11, .42);
    });
    m.dans({ x: .1, y: .14, z: .34, rz: Math.PI / 2, ry: .35 }, q => { q.peint(col, "cannelure").tour([[.14, -.42], [.13, .42]], 12); });
    for (let i = 0; i < 7; i++) Roches.bloc(m, rng(r, -1, 1), 0, rng(r, .05, .8), rng(r, .07, .15), rng(r, .07, .15), .1, r, { col });
    m.peint("#5E9A5E", "lierre", { net: 1 }).carte([-.68, .7, -.14], [0, .1, 1], .55, { o: [-.68, .7, -1] });
  }

  ajoute("arbres", "Arbres", [["ginkgo", "Ginkgo doré", ginkgo], ["erable", "Érable flamboyant", erable], ["peuplier", "Peuplier élancé", peuplier], ["baobab", "Baobab", baobab],
    ["pommier", "Pommier chargé", pommier], ["bambous", "Bosquet de bambous", bambous], ["glycine", "Glycine en grappes", glycine], ["arbre_mort", "Arbre mort", arbre_mort]]);
  ajoute("pierres", "Pierres & Rochers", [["dolmen", "Dolmen", dolmen], ["orgues", "Orgues de basalte", orgues], ["cheminees", "Cheminées de fée", cheminee_fee], ["geode", "Géode ouverte", geode], ["ecueils", "Écueils en mer", ecueils], ["ruines", "Colonnes en ruine", ruines]]);
})();
