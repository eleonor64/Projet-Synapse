/* ════ -aurore- : le blé, les fleurs et les grands champs ════
   Les tiges sont faites de quelques triangles pour qu'un champ entier reste léger ; les mêmes servent sur la carte. */
(() => {
  const { TAU, pick, rng, nuance, ajoute, sol, barre } = Aurore;
  const voile = (m, a, b, c) => m.tri(a, b, c).tri(a, c, b);
  /* une tige : un ruban croisé de a à b */
  function tige(m, a, b, e) { voile(m, [a[0] - e, a[1], a[2]], [a[0] + e, a[1], a[2]], b); voile(m, [a[0], a[1], a[2] - e], [a[0], a[1], a[2] + e], b); }
  /* un fuseau à quatre faces, en anneaux [position le long de l'axe, rayon] */
  function fuseau(m, p, d, anneaux, tourne = 0) {
    const u = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], lx = Math.hypot(...x), X = x.map(v => v / lx), Y = [d[1] * X[2] - d[2] * X[1], d[2] * X[0] - d[0] * X[2], d[0] * X[1] - d[1] * X[0]];
    const C = anneaux.map(([t, r], i) => Array.from({ length: 4 }, (_, k) => { const a = k / 4 * TAU + tourne + (i % 2) * .5; return p.map((v, n) => v + d[n] * t + (X[n] * Math.cos(a) + Y[n] * Math.sin(a)) * r); }));
    for (let i = 0; i < C.length - 1; i++) for (let k = 0; k < 4; k++) { const q = (k + 1) % 4; m.tri(C[i][k], C[i][q], C[i + 1][q]).tri(C[i][k], C[i + 1][q], C[i + 1][k]); }
  }
  const norme = v => { const l = Math.hypot(...v) || 1; return v.map(a => a / l); };

  /* un pied de blé : la paille, l'épi en chapelet de grains, les barbes */
  function ble(m, r, x, y, z, h, { grain = "#E8B848", paille = "#D8B868", penche = .1, barbes = true, epi = 1 } = {}) {
    const a = r() * TAU, k = rng(r, .3, 1) * penche, sommet = [x + Math.sin(a) * k * h, y + h, z + Math.cos(a) * k * h];
    m.peint(paille, "uni", { vent: .5, net: 1 }); tige(m, [x, y, z], sommet, .009);
    const d = norme([Math.sin(a) * k * 1.6, 1, Math.cos(a) * k * 1.6]), L = .16 * epi, R = .03 * epi;
    m.peint(nuance(grain, rng(r, .9, 1.14)), "uni", { vent: .7, net: 1 });
    fuseau(m, sommet, d, [[0, .004], [L * .2, R], [L * .36, R * .6], [L * .55, R], [L * .7, R * .55], [L, .002]], a);
    if (barbes) { const bout = sommet.map((v, i) => v + d[i] * L * .75); m.peint(nuance(grain, 1.18), "uni", { vent: .8, net: 1 }); for (const s of [-1, 0, 1]) { const t = bout.map((v, i) => v + d[i] * L * .95 + [s * .045, 0, s * .02 * Math.cos(a)][i]); voile(m, [bout[0] - .004, bout[1], bout[2]], [bout[0] + .004, bout[1], bout[2]], t); } }
  }

  /* ── les fleurs : un pied léger par espèce ── */
  const TEINTES = { tulipe: ["#E8404C", "#F8C830", "#F080B0", "#FAF6F0", "#9860C8", "#F87830"], coquelicot: ["#E83C30", "#F05838"], marguerite: ["#FAF9F6", "#FFF0D0", "#F8C8E0"], lavande: ["#8C68C8", "#A078D8", "#7858B0"], tournesol: ["#F8C418", "#F8A818", "#F8D840"], rose: ["#E0304C", "#F888A8", "#FAF0E8", "#F8A040"], bleuet: ["#4878E0", "#6890F0"], jonquille: ["#F8E040", "#FAF8D0"] };
  function petales(m, p, n, long, large, relev, tourne = 0) {
    for (let i = 0; i < n; i++) { const a = i / n * TAU + tourne, c = Math.cos(a), s = Math.sin(a), bout = [p[0] + c * long, p[1] + relev, p[2] + s * long], mil = [p[0] + c * long * .6, p[1] + relev * .75, p[2] + s * long * .6]; voile(m, p, [mil[0] - s * large, mil[1], mil[2] + c * large], bout); voile(m, p, bout, [mil[0] + s * large, mil[1], mil[2] - c * large]); }
  }
  const coeur = (m, c, p, r, h) => { m.peint(c, "uni", { vent: .6, net: 1 }); fuseau(m, [p[0], p[1] - h * .3, p[2]], [0, 1, 0], [[0, .002], [h * .4, r], [h * .8, r * .8], [h, .002]]); };
  function fleur(m, r, type, x, y, z, { s = 1, c = pick(r, TEINTES[type]) } = {}) {
    const h = { tulipe: .3, coquelicot: .3, marguerite: .24, lavande: .34, tournesol: .68, rose: .3, bleuet: .28, jonquille: .27 }[type] * s * rng(r, .84, 1.16);
    const a = r() * TAU, t = [x + Math.sin(a) * h * .08, y + h, z + Math.cos(a) * h * .08];
    m.peint("#4C8C40", "uni", { vent: .4, net: 1 }); tige(m, [x, y, z], t, .008 * s);
    for (const k of [0, 2.6]) { const u = a + k, f = [x + Math.sin(u) * .09 * s, y + h * (.3 + k * .06), z + Math.cos(u) * .09 * s]; voile(m, [x, y + h * .08, z], [x + Math.sin(u + .6) * .045 * s, y + h * .24, z + Math.cos(u + .6) * .045 * s], f); }
    if (type === "lavande") { m.peint(c, "uni", { vent: .7, net: 1 }); fuseau(m, [t[0], t[1] - h * .22, t[2]], [0, 1, 0], [[0, .004], [h * .07, .032 * s], [h * .14, .02 * s], [h * .21, .03 * s], [h * .28, .018 * s], [h * .38, .002]], a); return; }
    if (type === "tulipe") { m.peint(c, "uni", { vent: .6, net: 1 }); fuseau(m, t, [0, 1, 0], [[0, .006], [.03 * s, .045 * s], [.07 * s, .05 * s], [.08 * s, .028 * s]], a); m.peint(nuance(c, 1.15), "uni", { vent: .6, net: 1 }); petales(m, [t[0], t[1] + .04 * s, t[2]], 3, .045 * s, .025 * s, .085 * s, a); return; }
    if (type === "tournesol") { m.peint(c, "uni", { vent: .5, net: 1 }); petales(m, t, 10, .13 * s, .035 * s, .035 * s, a); coeur(m, "#6C4020", [t[0], t[1] + .02 * s, t[2]], .06 * s, .055 * s); return; }
    if (type === "rose") { m.peint(c, "uni", { vent: .5, net: 1 }); petales(m, t, 6, .065 * s, .036 * s, .03 * s, a); m.peint(nuance(c, .84), "uni", { vent: .5, net: 1 }); fuseau(m, t, [0, 1, 0], [[0, .01], [.035 * s, .036 * s], [.065 * s, .02 * s], [.07 * s, .002]], a); return; }
    const P = { coquelicot: [5, .07, .042, .045, "#2C2030"], marguerite: [9, .07, .017, .012, "#F8C020"], bleuet: [8, .055, .016, .03, "#2C3C90"], jonquille: [6, .065, .026, .015, "#F89820"] }[type];
    m.peint(c, "uni", { vent: .6, net: 1 }); petales(m, t, P[0], P[1] * s, P[2] * s, P[3] * s, a); coeur(m, P[4], [t[0], t[1] + .012 * s, t[2]], .022 * s, .03 * s);
  }
  Aurore.ble = ble; Aurore.fleur = fleur;

  /* ── les objets des champs ── */
  const botte = (m, x, z, ry) => m.dans({ x, z, ry }, q => { q.peint("#E4C060", "toile", { e: 5 }).dans({ y: .24, rz: Math.PI / 2 }, v => v.tour([[0, -.22], [.24, -.22], [.25, 0], [.24, .22], [0, .22]], 12)); q.peint("#A87C40", "uni"); [-.1, .1].forEach(d => q.dans({ x: d, y: .24, rz: Math.PI / 2 }, v => v.tour([[.254, -.012], [.254, .012]], 12, { ferme: 0 }))); });
  function gerbe(m, r, x, z, s = 1) { m.dans({ x, z, s }, q => { for (let i = 0; i < 26; i++) { const a = i * 2.4, d = .02 + (i % 5) * .012, b = [Math.sin(a) * d, .22, Math.cos(a) * d]; q.peint("#D8B060", "uni"); tige(q, [b[0] * 3.4, 0, b[2] * 3.4], b, .008); ble(q, r, b[0], b[1], b[2], .3 + (i % 4) * .03, { penche: .35 }); } q.peint("#A86C3C", "uni").dans({ y: .22 }, v => v.tour([[.082, -.022], [.082, .022]], 10, { ferme: 0 })); }); }
  function epouvantail(m, x, z) { m.dans({ x, z, ry: .2 }, q => { q.peint("#8A6450", "bois").boite(0, 0, 0, .05, .9, .05); barre(q, [-.34, .68, 0], [.34, .68, 0], .02); q.peint("#C8484C", "toile", { e: 3 }).boite(0, .4, 0, .24, .34, .13, { r: -.03 }).membre([[-.12, .7, 0, .06], [-.3, .66, 0, .042]], 7).membre([[.12, .7, 0, .06], [.3, .66, 0, .042]], 7); q.peint("#E8CCA0", "toile", { e: 4 }).boule(0, .9, 0, .11, .11, .105, 10); q.peint("#34303C", "uni"); [-1, 1].forEach(s => q.boule(s * .04, .92, .1, .015, .02, .008, 6)); q.peint("#D8B054", "toile", { e: 4 }).tour([[.21, .98], [.19, 1.0], [.095, 1.02], [.075, 1.12], [0, 1.14]], 12); }); }

  /* ── la parcelle : herbe, terre, clôture ; un chemin la traverse parfois ── */
  const W = 6.2, D = 4.8;
  function terre(m, r, c = "#A87850") {
    m.sansCreux = true;
    sol(m, W * .66, D * .72);
    m.peint(c, "sable", { e: 1.6 }).boite(0, -.03, 0, W, .065, D);
    const x = W / 2 + .14, z = D / 2 + .14;
    m.peint("#B08A68", "bois", { e: 2 });
    for (let a = -x; a <= x + .01; a += x / 7) { m.boite(a, 0, -z, .06, .3, .06); if (Math.abs(a) > x * .2) m.boite(a, 0, z, .06, .3, .06); }
    for (let a = -z; a <= z + .01; a += z / 5) m.boite(-x, 0, a, .06, .3, .06).boite(x, 0, a, .06, .3, .06);
    for (const y of [.11, .22]) { m.boite(0, y, -z, x * 2, .028, .024).boite(-x, y, 0, .024, .028, z * 2).boite(x, y, 0, .024, .028, z * 2); [-1, 1].forEach(s => m.boite(s * x * .6, y, z, x * .8, .028, .024)); }
    m.emprise = [W + .9, D + .9];
  }
  /* parcourt la parcelle au pas donné, en laissant libre ce que `libre` refuse */
  function seme(r, pas, dz, f, libre = () => true) { for (let z = -D / 2 + dz / 2; z < D / 2; z += dz) for (let x = -W / 2 + pas / 2; x < W / 2; x += pas) { const px = x + rng(r, -.4, .4) * pas, pz = z + rng(r, -.3, .3) * dz; if (libre(px, pz)) f(px, pz, x, z); } }
  function champ_ble(etat) {
    return (m, seed) => {
      const r = DS.hasard(seed), vert = etat === "vert", moisson = etat === "moisson";
      const [grain, paille] = vert ? pick(r, [["#A4C850", "#88B048"], ["#B8D060", "#90B850"]]) : pick(r, [["#E8B440", "#D8B060"], ["#F0C860", "#E0C478"], ["#D89830", "#C8A050"]]);
      terre(m, r);
      const sentier = r() < .6, courbe = x => Math.sin(x * 1.1 + seed) * .35 + rng(DS.hasard(seed + 3), -.5, .5), coupe = moisson ? x => x > rng(DS.hasard(seed + 5), -.6, .6) : () => false;
      if (sentier && !m._sansMotte) for (let x = -W / 2 + .15; x < W / 2; x += .3) m.peint("#D8BC8C", "sable", { e: 1.4 }).boite(x, -.02, courbe(x), .32, .062, .46);
      seme(r, .17, .19, (x, z) => { if (coupe(x)) { m.peint(nuance("#D8B060", rng(r, .85, 1.1)), "uni"); for (let i = 0; i < 2; i++) tige(m, [x + i * .04, .03, z], [x + i * .06, .1 + r() * .03, z + .01], .012); } else ble(m, r, x, .03, z, rng(r, .32, .42), { grain, paille, penche: .16 }); }, (x, z) => !sentier || Math.abs(z - courbe(x)) > .3);
      if (moisson) { for (let i = 0; i < 6; i++) botte(m, 1.15 + (i % 2) * 1.1 + rng(r, -.2, .2), -1.6 + Math.floor(i / 2) * 1.5 + rng(r, -.2, .2), rng(r, -.8, .8)); gerbe(m, r, .8, 1.7, 1.1); gerbe(m, r, 2.6, .2); }
      else { for (let i = 0; i < 26; i++) { const bord = r() < .5; fleur(m, r, r() < .7 ? "coquelicot" : "bleuet", bord ? rng(r, -W / 2, W / 2) : pick(r, [-1, 1]) * (W / 2 - .08), .03, bord ? pick(r, [-1, 1]) * (D / 2 - .08) : rng(r, -D / 2, D / 2), { s: 1.25 }); } if (r() < .7) epouvantail(m, rng(r, -2, 2), rng(r, -1.6, -.6)); }
    };
  }
  function champ_fleurs(genre) {
    return (m, seed) => {
      const r = DS.hasard(seed); terre(m, r, genre === "prairie" ? "#7CA850" : "#9C7050");
      if (genre === "tulipe") { const C = [...TEINTES.tulipe].sort(() => r() - .5), large = D / 6; seme(r, .17, large / 2.4, (x, z) => { const j = Math.max(0, Math.min(5, Math.floor((z + D / 2) / large))); fleur(m, r, "tulipe", x, .03, z, { c: C[j], s: 1.05 }); }, (x, z) => { const u = ((z + D / 2) % large) / large; return u > .08 && u < .92; }); }
      else if (genre === "lavande") for (let j = 0; j < 7; j++) { const z = -D / 2 + (j + .5) * D / 7; for (let x = -W / 2 + .16; x < W / 2 - .05; x += .25) { m.peint("#7CA068", "uni", { net: 1 }).boule(x, .09, z, .15, .1, .17, 6); for (let i = 0; i < 5; i++) fleur(m, r, "lavande", x + rng(r, -.09, .09), .07, z + rng(r, -.14, .14), { s: .85 }); } }
      else if (genre === "tournesol") { seme(r, .31, .42, (x, z) => fleur(m, r, "tournesol", x, .03, z, { s: rng(r, .9, 1.15) })); }
      else if (genre === "prairie") { const T = ["marguerite", "coquelicot", "bleuet", "jonquille", "rose", "lavande"]; seme(r, .24, .24, (x, z) => fleur(m, r, pick(r, T), x, .03, z, { s: rng(r, .75, 1.15) })); for (let i = 0; i < 40; i++) m.peint("#6CA850", "brins", { vent: .5, net: 1 }).carte([rng(r, -W / 2, W / 2), .03, rng(r, -D / 2, D / 2)], [r() - .5, 0, 1], .3, { h: .2, bas: 1 }); }
      else { const autres = { coquelicot: "bleuet", marguerite: "coquelicot", rose: "rose", jonquille: "tulipe" }[genre]; seme(r, .2, .22, (x, z) => fleur(m, r, r() < .12 ? autres : genre, x, .03, z, { s: rng(r, .85, 1.2) })); }
      if (genre !== "lavande" && r() < .35) epouvantail(m, rng(r, -2, 2), rng(r, -1.5, 0));
    };
  }
  const GENRES = ["tulipe", "lavande", "tournesol", "coquelicot", "marguerite", "prairie", "rose", "jonquille"];
  ajoute("champs", "Champs -aurore-", [["ble_grand", "Grand champ de blé", champ_ble("mur")], ["ble_vert", "Grand champ de blé vert", champ_ble("vert")], ["ble_moisson", "Champ en moisson", champ_ble("moisson")],
    ["fleurs_champ", "Grand champ de fleurs au hasard", (m, seed) => champ_fleurs(GENRES[Math.abs(seed * 3) % GENRES.length])(m, seed)],
    ["tulipes", "Champ de tulipes", champ_fleurs("tulipe")], ["lavandes", "Champ de lavande", champ_fleurs("lavande")], ["tournesols", "Champ de tournesols", champ_fleurs("tournesol")], ["coquelicots", "Champ de coquelicots", champ_fleurs("coquelicot")], ["marguerites", "Champ de marguerites", champ_fleurs("marguerite")], ["roses", "Champ de roses", champ_fleurs("rose")], ["jonquilles", "Champ de jonquilles", champ_fleurs("jonquille")], ["prairie", "Prairie fleurie", champ_fleurs("prairie")]]);

  /* ── les pieds seuls, à poser un par un ── */
  const massif = (type, n, s) => (m, seed) => { const r = DS.hasard(seed), c = pick(r, TEINTES[type]); sol(m, .62, .55); for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), d = Math.sqrt((i + .3) / n) * .38; fleur(m, r, type, Math.sin(a) * d, 0, Math.cos(a) * d, { s, c }); } m.emprise = [1.3, 1.2]; };
  function un_epi(m, seed) { const r = DS.hasard(seed), [grain, paille] = pick(r, [["#E8B440", "#D8B060"], ["#F0C860", "#E0C478"], ["#A4C850", "#88B048"]]); sol(m, .55, .5); m.dans({ s: 2.3 }, q => { ble(q, r, 0, 0, 0, .38, { grain, paille, penche: .05 }); ble(q, r, -.1, 0, .03, .3, { grain, paille, penche: .25 }); ble(q, r, .11, 0, -.04, .33, { grain, paille, penche: .25 }); }); m.emprise = [1.1, 1]; }
  ajoute("champs", "Champs -aurore-", [["epi", "Épis de blé", un_epi], ["touffe_ble", "Touffe de blé", (m, seed) => { const r = DS.hasard(seed); sol(m, .7, .62); for (let i = 0; i < 40; i++) { const a = i * 2.4, d = Math.sqrt(i / 40) * .42; ble(m, r, Math.sin(a) * d, 0, Math.cos(a) * d, rng(r, .34, .5), { penche: .2 }); } m.emprise = [1.4, 1.3]; }],
    ["gerbe", "Gerbe de blé", (m, seed) => { sol(m, .6, .55); gerbe(m, DS.hasard(seed), 0, 0, 1.4); m.emprise = [1.2, 1.1]; }], ["bottes", "Bottes de paille", (m, seed) => { const r = DS.hasard(seed); sol(m, .9, .75); botte(m, -.28, 0, rng(r, -.2, .2)); botte(m, .28, .04, rng(r, -.2, .2)); m.dans({ y: .42 }, q => botte(q, 0, .02, rng(r, -.3, .3))); m.emprise = [1.8, 1.5]; }]]);
  ajoute("fleurs", "Fleurs -aurore-", [["fleur_hasard", "Fleurs au hasard", (m, seed) => { const T = Object.keys(TEINTES), t = T[Math.abs(seed * 3) % T.length]; massif(t, t === "tournesol" ? 5 : 14, t === "tournesol" ? 1.2 : 1.5)(m, seed); }],
    ["f_tulipe", "Tulipes", massif("tulipe", 13, 1.5)], ["f_coquelicot", "Coquelicots", massif("coquelicot", 12, 1.5)], ["f_marguerite", "Marguerites", massif("marguerite", 16, 1.5)], ["f_lavande", "Lavande", massif("lavande", 26, 1.4)], ["f_tournesol", "Tournesols", massif("tournesol", 5, 1.25)], ["f_rose", "Roses", massif("rose", 11, 1.55)], ["f_bleuet", "Bleuets", massif("bleuet", 15, 1.5)], ["f_jonquille", "Jonquilles", massif("jonquille", 13, 1.5)]]);
})();
