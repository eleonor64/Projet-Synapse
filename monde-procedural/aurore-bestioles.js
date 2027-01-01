/* ════ -aurore- : générateurs de poissons et d'insectes ════
   Chaque bête est décrite par une fiche (forme, nageoires ou ailes, motif, couleurs) ; « au hasard » tire la fiche avec la graine. */
(() => {
  const { TAU, pick, rng, nuance, ajoute, sol, anneau, barre } = Aurore;
  const PALETTES = [["#F8842C", "#FFF8EC", "#34303C"], ["#3C84D8", "#F8D838", "#1C3468"], ["#E8444C", "#FFF0D0", "#8C1C34"], ["#48B89C", "#E8F8B0", "#146458"], ["#F8C828", "#FFF4C0", "#6C4420"], ["#A870D8", "#F8C8F0", "#4C2478"], ["#F870A0", "#FFF0F4", "#7C2850"], ["#8CA4BC", "#F4F8FC", "#344860"]];
  const NOIR = "#241C30";
  /* un triangle vu des deux côtés */
  const voile = (m, a, b, c) => m.tri(a, b, c).tri(a, c, b);
  const eventail = (m, o, pts) => { for (let i = 0; i < pts.length - 1; i++) voile(m, o, pts[i], pts[i + 1]); };
  const oeil = (m, x, y, z, k) => [-1, 1].forEach(s => { m.peint("#FFFFFF", "uni").boule(x, y, z * s, k, k, k * .55, 10); m.peint(NOIR, "uni").boule(x + k * .18, y, (z + k * .42) * s, k * .56, k * .6, k * .3, 8); m.peint("#FFFFFF", "lueur").boule(x + k * .36, y + k * .25, (z + k * .66) * s, k * .17, k * .17, k * .08, 5); });

  /* ── le décor sous l'eau ── */
  function fond(m, r, rx = 1.5) {
    sol(m, rx, rx * .75, { c: "#ECD8A8", t: "sable", bord: "#A8906C" });
    if (m._sansMotte) return;
    for (const [x, z] of [[-rx * .7, -.35], [rx * .68, -.25], [rx * .5, .45], [-rx * .45, .5]]) for (let k = 0; k < 3; k++) { let p = [x + k * .09 - .09, 0, z]; const h = rng(r, .3, .75), c = pick(r, ["#48A068", "#6CB850", "#2C8C7C"]); for (let i = 1; i <= 5; i++) { const q = [p[0] + Math.sin(i * 1.7 + k) * .06, h * i / 5, z + (k - 1) * .04]; m.peint(c, "uni", { vent: i * .18 }).membre([[...p, .028 * (1 - i * .12)], [...q, .022 * (1 - i * .12)]], 5); p = q; } }
    for (let i = 0; i < 3; i++) Roches.bloc(m, rng(r, -rx * .6, rx * .6), -.02, rng(r, -.55, -.25), .14, rng(r, .12, .24), .11, r, { col: "#9C94A8" });
    const c = pick(r, ["#F8707C", "#F8A048", "#C878D0"]);
    for (const [dx, h] of [[0, .36], [.1, .24], [-.09, .28]]) { m.peint(c, "uni").membre([[-rx * .3 + dx * .5, 0, -.45, .045], [-rx * .3 + dx, h, -.45, .03]], 6).boule(-rx * .3 + dx, h, -.45, .045, .045, .045, 7); }
    m.peint("#F89858", "uni").dans({ x: rx * .25, y: .03, z: .6 }, q => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; q.membre([[0, .012, 0, .045], [Math.cos(a) * .14, .006, Math.sin(a) * .14, .012]], 5); } });
    m.peint("#E8FAFF", "verre"); for (let i = 0; i < 9; i++) { const k = rng(r, .018, .045); m.boule(rng(r, -rx * .8, rx * .8), rng(r, .6, 1.9), rng(r, -.4, .4), k, k, k, 7); }
  }

  /* ── un poisson : museau vers +x, centre en (0, 0, 0) ── */
  function fiche_poisson(r) {
    const [a, b, c] = pick(r, PALETTES);
    return { L: rng(r, .8, 1.4), H: rng(r, .16, .42), W: rng(r, .09, .2), ventre: rng(r, .7, 1.25), nez: rng(r, .45, .9), queue: pick(r, ["fourche", "ronde", "voile", "pointue", "croissant"]), dorsale: pick(r, ["voile", "pointe", "longue", "epines"]), motif: pick(r, ["ventre", "rayures", "taches", "bandes", "degrade", "ecailles", "masque"]), a, b, c, oeil: rng(r, .055, .095), barbillons: r() < .15, k: 1 + Math.floor(r() * 6) };
  }
  function couleur_poisson(f, t, v, i, j) {
    /* t : de la queue (0) au museau (1) ; v : du ventre (-1) au dos (1) */
    switch (f.motif) {
      case "ventre": return v < -.25 ? f.b : v > .65 ? f.c : f.a;
      case "rayures": return Math.floor(t * 9) % 2 ? f.b : f.a;
      case "bandes": return v > .75 || (v > .05 && v < .4) ? f.c : v < -.3 ? f.b : f.a;
      case "taches": return (i * 7 + j * 5 + f.k * 3) % 11 < 3 ? f.c : v < -.5 ? f.b : f.a;
      case "degrade": return nuance(t < .35 ? f.c : t < .6 ? f.a : f.b, 1);
      case "ecailles": return nuance(v < -.5 ? f.b : f.a, (i + j) % 2 ? 1.14 : .9);
      case "masque": return Math.abs(t - .8) < .05 ? f.c : t > .85 ? f.b : f.a;
      case "clown": return [.2, .52, .8].some(x => Math.abs(t - x) < .05) ? f.b : [.2, .52, .8].some(x => Math.abs(t - x) < .09) ? f.c : f.a;
      case "koi": return Math.sin(t * 11 + j * 1.3) + Math.sin(j * 2.1 + t * 4) > .7 ? f.b : (i * 5 + j * 3) % 13 === 0 ? f.c : f.a;
      default: return v < -.3 ? f.b : f.a;
    }
  }
  function poisson(m, f) {
    const N = 20, S = 16, L = f.L;
    /* le profil : fin à la queue, plein aux deux tiers, museau plus ou moins pointu */
    const ray = t => { const u = t < .6 ? .16 + .84 * Math.sin(t / .6 * Math.PI / 2) : Math.max(0, 1 - ((t - .6) / .4) ** (1 + f.nez * 1.6)) ** f.nez; return u; };
    const pt = (i, j) => { const t = i / N, a = j / S * TAU, s = Math.sin(a), c = Math.cos(a), k = ray(t); return [-L / 2 + t * L, s * f.H * k * (s < 0 ? f.ventre : 1), c * f.W * k]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) {
      const col = couleur_poisson(f, (i + .5) / N, Math.sin((j + .5) / S * TAU), i, j);
      m.peint(col, "uni"); m.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1));
    }
    m.peint(f.a, "uni"); for (let j = 0; j < S; j++) m.tri([-L / 2, 0, 0], pt(0, j), pt(0, j + 1));
    const nageoire = f.motif === "ecailles" || f.motif === "taches" ? f.c : nuance(f.a, .85), bord = f.b;
    /* la queue */
    const x = -L / 2 + .02, h = f.H;
    const Q = { fourche: [[-.28, h * 1.1], [-.17, h * .35], [-.14, 0], [-.17, -h * .35], [-.28, -h * 1.1]], ronde: [[-.14, h * .7], [-.27, h * .45], [-.3, 0], [-.27, -h * .45], [-.14, -h * .7]], voile: [[-.22, h * 1.4], [-.55, h * 1.1], [-.4, h * .15], [-.6, -h * .8], [-.24, -h * 1.5]], pointue: [[-.12, h * .4], [-.42, 0], [-.12, -h * .4]], croissant: [[-.3, h * 1.5], [-.2, h * .55], [-.13, 0], [-.2, -h * .45], [-.24, -h]] }[f.queue];
    const q = Q.map(([dx, y]) => [x + dx * (f.queue === "voile" ? 1.1 : 1), y, 0]);
    m.peint(nageoire, "uni", { vent: .3 }); eventail(m, [x, 0, 0], [[x + .06, h * .16, 0], ...q, [x + .06, -h * .16, 0]]);
    m.peint(bord, "uni"); for (let i = 0; i < q.length - 1; i++) barre(m, q[i], q[i + 1], .009, 3);
    /* la dorsale et l'anale */
    const dos = t => [-L / 2 + t * L, f.H * ray(t) * .94, 0], ventre = t => [-L / 2 + t * L, -f.H * ray(t) * f.ventre * .94, 0];
    const D = { voile: [.08, [[.3, 1.5], [.5, 1.1]]], pointe: [.02, [[.38, 1.35], [.56, .2]]], longue: [.04, [[.14, .55], [.42, .7], [.68, .5]]], epines: [.03, [[.24, .9], [.33, .35], [.42, 1.05], [.52, .4], [.62, .95]]] }[f.dorsale];
    m.peint(nageoire, "uni", { vent: .2 });
    const crete = D[1].map(([t, k]) => { const p = dos(t); return [p[0] - .06, p[1] + f.H * k * .8, 0]; });
    const base = [.12, .25, .4, .55, .72].map(dos), haut = [base[0], ...crete, base[4]];
    for (let i = 0; i < haut.length - 1; i++) { const t0 = .12 + .6 * i / (haut.length - 1), t1 = .12 + .6 * (i + 1) / (haut.length - 1); voile(m, dos(t0), haut[i], haut[i + 1]); voile(m, dos(t0), haut[i + 1], dos(t1)); }
    const a0 = ventre(.2), a1 = ventre(.42); voile(m, a0, [a0[0] - .1, a0[1] - f.H * .5, 0], a1);
    /* les pectorales, le dessin de l'ouïe, la bouche */
    [-1, 1].forEach(s => { const t = .64, z = f.W * ray(t) * s, px = -L / 2 + t * L; m.peint(nageoire, "uni", { vent: .25 }); eventail(m, [px, -f.H * .18, z * .98], [[px - .14, -f.H * .06, z + s * .11], [px - .19, -f.H * .3, z + s * .13], [px - .1, -f.H * .52, z + s * .08]]); m.peint(nuance(f.a, .68), "uni").membre(Array.from({ length: 6 }, (_, i) => { const a = -.9 + i / 5 * 1.8, u = .71 - Math.cos(a) * .035; return [-L / 2 + u * L, Math.sin(a) * f.H * ray(u) * .8, s * Math.cos(a * .8) * f.W * ray(u) * 1.0, .008]; }), 4); });
    const te = .82, ke = ray(te); oeil(m, -L / 2 + te * L, f.H * ke * .28, f.W * ke * .84, f.oeil);
    m.peint("#C8505C", "uni").boule(L / 2 - .015, -f.H * .08, 0, .03, .022, Math.max(.028, f.W * ray(.96) * .7), 8);
    if (f.barbillons) { m.peint(nuance(f.a, .7), "uni"); [-1, 1].forEach(s => m.membre([[L / 2 - .05, -f.H * .14, s * .04, .012], [L / 2 + .06, -f.H * .45, s * .1, .007], [L / 2 + .02, -f.H * .75, s * .13, .003]], 4)); }
  }
  /* la mise en scène : le poisson en pleine eau, au-dessus de son bout de fond */
  const aquarium = (dessine, { rx = 1.5, y = 1.0 } = {}) => (m, seed) => { const r = DS.hasard(seed); fond(m, r, rx); m.dans({ y, ry: -.12 }, q => dessine(q, r, seed)); m.emprise = [rx * 2, rx * 1.6]; };
  const espece = f => aquarium((m, r) => poisson(m, { L: 1.1, H: .28, W: .14, ventre: 1, nez: .65, queue: "fourche", dorsale: "longue", motif: "ventre", oeil: .075, k: 1, ...(typeof f === "function" ? f(r) : f) }));

  const clown = { L: .9, H: .27, W: .14, queue: "ronde", motif: "clown", a: "#F8802C", b: "#FFFAF0", c: "#2C2030", oeil: .078 };
  const rouge = r => ({ L: .78, H: .3, W: .2, ventre: 1.25, nez: .5, queue: "voile", dorsale: "voile", motif: "ventre", a: pick(r, ["#F87028", "#F84838", "#F8B028"]), b: "#FFD890", c: "#D83818", oeil: .11 });
  const koi = r => ({ L: 1.35, H: .23, W: .17, nez: .55, queue: "voile", dorsale: "longue", motif: "koi", a: "#FFF8EC", b: pick(r, ["#F05828", "#E8383C", "#F8B020"]), c: "#2C2838", barbillons: true, k: 1 + Math.floor(r() * 6) });
  const ange = r => ({ L: .8, H: .52, W: .09, nez: .7, queue: "ronde", dorsale: "voile", motif: "rayures", a: pick(r, ["#F8D030", "#48A8E0", "#F4F0F8"]), b: pick(r, ["#2C2848", "#F8F4E8"]), c: "#1C1830" });
  const sardine = { L: 1.2, H: .17, W: .095, nez: .8, motif: "bandes", a: "#8CB4CC", b: "#F4FAFF", c: "#2C5C84", dorsale: "pointe" };
  const requin = { L: 1.7, H: .25, W: .2, nez: .9, queue: "croissant", dorsale: "pointe", motif: "ventre", a: "#7C90A8", b: "#F4F6FA", c: "#54687C", oeil: .05 };

  function poisson_globe(m, r) {
    const c = pick(r, ["#F8C838", "#C8A870", "#78C8B0", "#F49870"]), R = .4;
    m.peint(c, "uni").boule(0, .04, 0, R, R * .94, R * .9, 18); m.peint("#FFF8E8", "uni").boule(.02, -.08, 0, R * .93, R * .76, R * .86, 16);
    m.peint(nuance(c, .62), "uni"); for (let i = 0; i < 70; i++) { const v = 1 - 2 * (i + .5) / 70, w = Math.sqrt(1 - v * v), a = i * 2.39996, d = [w * Math.cos(a), v, w * Math.sin(a)]; if (d[0] > .72 && v > -.4) continue; m.membre([[d[0] * R * .93, .04 + d[1] * R * .9, d[2] * R * .87, .026], [d[0] * R * 1.2, .04 + d[1] * R * 1.16, d[2] * R * 1.12, .003]], 4); }
    oeil(m, R * .72, .16, R * .58, .11);
    m.peint("#E86C78", "uni").boule(R * .99, -.01, 0, .045, .055, .075, 10); m.peint(NOIR, "uni").boule(R * 1.03, -.01, 0, .02, .028, .042, 8);
    m.peint(nuance(c, 1.15), "uni", { vent: .3 }); eventail(m, [-R * .9, .04, 0], [[-R * 1.4, .24, 0], [-R * 1.5, .04, 0], [-R * 1.4, -.16, 0]]); [-1, 1].forEach(s => eventail(m, [.04, -.04, s * R * .88], [[-.12, .08, s * R * 1.25], [-.16, -.08, s * R * 1.28], [-.08, -.18, s * R * 1.1]]));
  }
  function raie(m, r) {
    const c = pick(r, ["#5C6C9C", "#7C6C88", "#3C7C8C"]), dessous = "#F4F0E8";
    const bord = [[.62, 0], [.42, .24], [.2, .62], [-.04, .95], [-.14, .55], [-.34, .26], [-.5, 0]];
    for (const s of [-1, 1]) for (let i = 0; i < bord.length - 1; i++) { const [x0, z0] = bord[i], [x1, z1] = bord[i + 1], y0 = z0 * z0 * .22, y1 = z1 * z1 * .22, a = [x0, y0, z0 * s], b = [x1, y1, z1 * s], haut = [.02, .14, 0], bas = [.02, -.06, 0]; m.peint(nuance(c, i % 2 ? 1.06 : .96), "uni", { vent: .15 }); s > 0 ? m.tri(haut, b, a) : m.tri(haut, a, b); m.peint(dessous, "uni"); s > 0 ? m.tri(bas, a, b) : m.tri(bas, b, a); }
    m.peint(nuance(c, .8), "uni").membre([[-.48, .01, 0, .045], [-.85, .04, .04, .022], [-1.25, .1, -.02, .006]], 6);
    m.peint("#E8F4FF", "uni"); for (let i = 0; i < 12; i++) { const x = rng(r, -.25, .3), z = rng(r, -.42, .42); m.boule(x, .14 - Math.abs(z) * .17 + z * z * .22, z, .028, .012, .028, 6); }
    oeil(m, .36, .12, .13, .055);
  }
  function anguille(m, r) {
    const [a, b] = pick(r, [["#8C9C48", "#F8E088"], ["#6C5C88", "#E8C8F0"], ["#C86438", "#F8D0A0"], ["#3C7484", "#B8E8E0"]]);
    const P = Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [-.95 + t * 1.75, Math.sin(t * 8) * .17 * (1 - t * .6), Math.cos(t * 5) * .08, .02 + .085 * Math.min(1, t * 2.4)]; });
    for (let i = 0; i < 21; i++) { m.peint(i % 4 === 0 ? b : a, "uni"); m.membre([P[i], P[i + 1]], 9); }
    m.peint(nuance(a, .8), "uni", { vent: .25 }); for (let i = 1; i < 18; i++) voile(m, [P[i][0], P[i][1] + P[i][3], P[i][2]], [P[i][0] - .04, P[i][1] + P[i][3] + .09, P[i][2]], [P[i + 1][0], P[i + 1][1] + P[i + 1][3], P[i + 1][2]]);
    const h = P[21]; m.peint(a, "uni").boule(h[0] + .04, h[1], h[2], .15, .115, .11, 12); m.dans({ x: h[0], y: h[1], z: h[2] }, q => oeil(q, .11, .04, .085, .05));
    m.peint("#C8505C", "uni").boule(h[0] + .18, h[1] - .035, h[2], .025, .018, .06, 8);
  }
  function baudroie(m, r) {
    const c = pick(r, ["#4C3C6C", "#3C4C5C", "#6C3C54"]);
    m.peint(c, "uni").boule(-.05, .06, 0, .42, .38, .3, 16);
    m.peint("#341828", "uni").boule(.24, -.08, 0, .24, .15, .23, 14);
    m.peint("#FFF8E8", "uni"); for (let i = -4; i <= 4; i++) { const z = i * .045, x = .45 - i * i * .007; m.membre([[x, .02, z, .02], [x + .01, -.06, z, .003]], 4).membre([[x - .02, -.2, z, .022], [x, -.12, z, .003]], 4); }
    m.peint(c, "uni").membre([[.18, -.2, -.22, .045], [.47, -.22, 0, .055], [.18, -.2, .22, .045]], 8);
    oeil(m, .24, .2, .22, .075);
    m.peint(nuance(c, 1.2), "uni").membre([[.12, .4, 0, .022], [.3, .7, 0, .015], [.58, .62, 0, .01]], 5);
    m.peint("#C8FCFF", "lueur").boule(.6, .59, 0, .075, .075, .075, 10);
    m.peint(nuance(c, .8), "uni", { vent: .3 }); eventail(m, [-.44, .06, 0], [[-.72, .3, 0], [-.66, .06, 0], [-.74, -.18, 0]]); [-1, 1].forEach(s => eventail(m, [-.05, -.06, s * .29], [[-.28, .06, s * .46], [-.3, -.14, s * .47], [-.18, -.22, s * .38]]));
  }
  function meduse(m, r) {
    const c = pick(r, ["#F8A0D0", "#A0C8FF", "#C8A0F8", "#90F0E0"]);
    m.peint(c, "uni").loft([[.08, .4, .4], [.24, .38, .38], [.4, .24, .24], [.48, 0, 0]], 18);
    m.peint(nuance(c, 1.25), "uni").loft([[.02, .33, .33], [.08, .4, .4]], 18, { ferme: 0 });
    m.peint("#FFFFFF", "lueur"); for (let i = 0; i < 7; i++) { const a = i * 2.4, d = .1 + (i % 3) * .07; m.boule(Math.sin(a) * d, .44 - d * d * 2.1, Math.cos(a) * d, .03, .016, .03, 6); }
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, d = .3, long = rng(r, .45, .85); m.peint(i % 2 ? c : nuance(c, 1.2), "uni", { vent: .5 }).membre(Array.from({ length: 7 }, (_, k) => { const t = k / 6; return [Math.sin(a) * d * (1 - t * .25) + Math.sin(k * 2 + i) * .04, .06 - t * long, Math.cos(a) * d * (1 - t * .25), .022 * (1 - t * .8)]; }), 5); }
    [-1, 1].forEach(s => { m.peint(NOIR, "uni").boule(s * .1, .17, .38, .035, .045, .02, 8); m.peint("#FFFFFF", "lueur").boule(s * .1 + .012, .19, .398, .012, .012, .006, 5); m.peint("#F86890", "uni").boule(s * .19, .12, .36, .04, .022, .015, 7); });
  }
  function hippocampe(m, r) {
    const c = pick(r, ["#F8A830", "#F87890", "#88C860", "#68B8E0"]);
    const P = [[.2, .42, .07], [.02, .36, .12], [-.04, .18, .13], [.06, .0, .15], [.04, -.18, .12], [-.08, -.34, .08], [-.06, -.5, .055], [.08, -.55, .04], [.16, -.46, .03], [.09, -.4, .022]];
    m.peint(c, "uni").membre(P.map(([x, y, k]) => [x, y, 0, k]), 12);
    m.peint(nuance(c, 1.25), "uni"); for (let i = 0; i < 6; i++) m.boule(.15 - i * i * .004, .14 - i * .075, 0, .055, .032, .09, 8);
    m.peint(c, "uni").boule(.14, .47, 0, .13, .11, .1, 12).membre([[.2, .45, 0, .048], [.44, .36, 0, .028], [.46, .355, 0, .038]], 8);
    oeil(m, .17, .5, .082, .045);
    m.peint(nuance(c, .7), "uni"); for (let i = 0; i < 4; i++) m.membre([[.1 - i * .05, .56 - i * .05, 0, .026], [.07 - i * .08, .64 - i * .05, 0, .003]], 5);
    m.peint(nuance(c, 1.3), "uni", { vent: .3 }); eventail(m, [-.1, .1, 0], [[-.24, .2, 0], [-.28, .08, 0], [-.22, -.06, 0], [-.09, -.06, 0]]);
  }
  const banc = aquarium((m, r) => {
    const f = fiche_poisson(r); f.queue = "fourche"; f.dorsale = "longue";
    [[.5, .15, 0], [-.1, .42, -.25], [-.15, -.18, .28], [-.7, .18, .1], [.15, -.05, -.5], [-.75, -.22, -.25], [.55, -.35, -.1]].forEach(([x, y, z]) => m.dans({ x, y, z, s: .36 }, q => poisson(q, f)));
  }, { y: 1.05 });

  ajoute("poissons", "Poissons -aurore-", [["hasard", "Poisson au hasard", aquarium((m, r) => poisson(m, fiche_poisson(r)))], ["banc", "Banc au hasard", banc], ["clown", "Poisson-clown", espece(clown)], ["rouge", "Poisson rouge", espece(rouge)], ["koi", "Carpe koï", espece(koi)], ["ange", "Poisson-ange", espece(ange)], ["sardine", "Sardine", espece(sardine)], ["requin", "Requin", espece(requin)],
    ["globe", "Poisson-globe", aquarium(poisson_globe)], ["raie", "Raie", aquarium((m, r) => m.dans({ rx: .6 }, q => raie(q, r)), { y: .9 })], ["anguille", "Anguille", aquarium(anguille)], ["baudroie", "Baudroie à lanterne", aquarium(baudroie)], ["meduse", "Méduse", aquarium(meduse, { y: 1.05 })], ["hippocampe", "Hippocampe", aquarium(hippocampe)]]);

  /* ════ les insectes : la tête vers +x, grossis, posés sur leur feuille ou leur fleur ════ */
  function pre(m, r, rx = 1.2) {
    sol(m, rx, rx * .85);
    if (m._sansMotte) return;
    for (let i = 0; i < 12; i++) { const a = r() * TAU, d = rng(r, .6, rx * .92), x = Math.sin(a) * d, z = Math.cos(a) * d * .8, k = pick(r, ["#F27BA8", "#F5DF4D", "#FAF9F6", "#B98AE0"]); m.peint("#6CA850", "brins", { vent: .5, net: 1 }).carte([x, 0, z], [Math.sin(a), 0, Math.cos(a)], .28, { h: rng(r, .16, .3), bas: 1 }); if (i % 2) { for (let p = 0; p < 5; p++) m.peint(k, "uni").boule(x + .1 + Math.sin(p / 5 * TAU) * .045, .1, z + Math.cos(p / 5 * TAU) * .045, .035, .016, .035, 6); m.peint("#F8C030", "uni").boule(x + .1, .115, z, .028, .022, .028, 6); m.peint("#5C9C48", "uni").membre([[x + .1, 0, z, .008], [x + .1, .1, z, .008]], 4); } }
  }
  /* une feuille : le perchoir */
  const feuille = (m, y, l = .95, w = .55) => { const P = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, c = Math.cos(a); return [c * l, y + c * c * .05, Math.sin(a) * w * (1 - Math.max(0, c) ** 3 * .6)]; }); for (let i = 0; i < 12; i++) { m.peint(i < 6 ? "#5CA448" : "#6CB450", "uni"); voile(m, [0, y - .025, 0], P[i], P[(i + 1) % 12]); } m.peint("#A4D070", "uni").membre([[-l * 1.18, y - .02, 0, .028], [0, y - .012, 0, .018], [l * .95, y + .045, 0, .006]], 5); m.peint("#5C8C40", "uni").membre([[-l * .75, y - .02, 0, .035], [-l * .85, 0, 0, .05]], 6); };
  const fleur = (m, r, y, R = .6) => { const k = pick(r, ["#F888B0", "#F8D038", "#B898F0", "#FAF6EC", "#F87858"]); m.peint("#5C9C48", "uni").membre([[0, 0, 0, .06], [.05, y * .5, 0, .045], [0, y - .06, 0, .04]], 8); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; m.peint(nuance(k, i % 2 ? 1.08 : .96), "uni").dans({ x: Math.cos(a) * R * .62, y: y - .03, z: Math.sin(a) * R * .62, ry: -a }, q => q.boule(0, 0, 0, R * .44, .03, R * .2, 10)); } m.peint("#F8B828", "uni").boule(0, y - .02, 0, R * .36, .08, R * .36, 12); m.peint("#C88418", "uni"); for (let i = 0; i < 14; i++) { const a = i * 2.39996, d = R * .3 * Math.sqrt(i / 14); m.boule(Math.sin(a) * d, y + .055, Math.cos(a) * d, .024, .02, .024, 5); } };
  const patte = (m, a, coude, bout, k = .022) => m.membre([[...a, k * 1.2], [...coude, k], [...bout, k * .65]], 6);
  /* six pattes : l'écartement w, la hauteur du corps y */
  const pattes = (m, y, w, xs = [.2, 0, -.2], c = NOIR, k = .022) => { m.peint(c, "uni"); xs.forEach((x, i) => [-1, 1].forEach(s => patte(m, [x, y, s * .08], [x + (1 - i) * .14, y + .06, s * w * .72], [x + (1 - i) * .22, 0, s * w], k))); };
  const antennes = (m, x, y, long = .3, c = NOIR, boule = .03) => { m.peint(c, "uni"); [-1, 1].forEach(s => { m.membre([[x, y, s * .05, .012], [x + long * .45, y + long * .8, s * long * .4, .009], [x + long * .85, y + long, s * long * .62, .007]], 5); if (boule) m.boule(x + long * .85, y + long, s * long * .62, boule, boule, boule, 7); }); };
  const pois = (m, n, f) => { for (let i = 0; i < n; i++) f(i); };

  /* une aile plate (vue de dessus) : contour [x, z] depuis l'attache ; un liseré et des ocelles */
  function aile(m, contour, s, { y, leve, c, bord, tache, mat = "uni", liser = .82, vent = .35 }) {
    const P = ([x, z], k = 1) => [x * k, y + z * k * leve, s * (z * k + .04)], o = [0, y, s * .04];
    const mid = [contour.reduce((a, p) => a + p[0], 0) / contour.length, contour.reduce((a, p) => a + p[1], 0) / contour.length];
    const vers = p => [mid[0] + (p[0] - mid[0]) * liser, mid[1] + (p[1] - mid[1]) * liser];
    for (let i = 0; i < contour.length; i++) {
      const a = contour[i], b = contour[(i + 1) % contour.length];
      m.peint(c, mat, { vent }); voile(m, P(mid), P(vers(a)), P(vers(b)));
      m.peint(bord, mat, { vent }); voile(m, P(vers(a)), P(a), P(b)); voile(m, P(vers(a)), P(b), P(vers(b)));
    }
    if (tache) tache.forEach(([dx, dz, k, col]) => { const p = P([mid[0] + dx, mid[1] + dz]); m.peint(col, "uni", { vent }).boule(p[0], p[1], p[2], k, .012, k, 10); });
  }
  function papillon(m, r, f) {
    const y = 0, leve = rng(r, .15, .45);
    for (const s of [-1, 1]) {
      aile(m, f.devant, s, { y, leve, c: f.a, bord: f.c, tache: f.t1 });
      aile(m, f.derriere, s, { y: y - .015, leve: leve * .8, c: f.b, bord: f.c, tache: f.t2 });
    }
    m.peint(f.corps, "uni").membre([[-.34, 0, 0, .03], [-.18, 0, 0, .058], [0, .01, 0, .05]], 9).boule(.08, .02, 0, .1, .07, .065, 10).boule(.2, .045, 0, .075, .07, .07, 10);
    oeil(m, .235, .07, .052, .032); antennes(m, .24, .09, .28, f.corps, .028);
    pattes(m, -.02, .16, [.12, .07, .02], f.corps, .011);
  }
  const ailes_hasard = r => {
    const [a, b, c] = pick(r, PALETTES), G = rng(r, .85, 1.15), forme = pick(r, ["rond", "pointu", "queue", "large"]);
    const devant = { rond: [[.12, .02], [.34, .4], [.22, .66], [-.06, .6], [-.08, .04]], pointu: [[.14, .02], [.52, .74], [.24, .68], [-.04, .4], [-.08, .04]], queue: [[.14, .02], [.42, .6], [.2, .76], [-.04, .52], [-.08, .04]], large: [[.14, .02], [.36, .56], [.16, .8], [-.14, .66], [-.1, .04]] }[forme];
    const derriere = { rond: [[-.06, .03], [-.08, .42], [-.32, .52], [-.5, .3], [-.24, .03]], pointu: [[-.06, .03], [-.18, .44], [-.52, .46], [-.34, .14]], queue: [[-.06, .03], [-.1, .46], [-.34, .48], [-.42, .34], [-.72, .32], [-.46, .2], [-.28, .04]], large: [[-.06, .03], [-.04, .5], [-.3, .66], [-.54, .42], [-.28, .03]] }[forme];
    const t = Array.from({ length: 1 + Math.floor(r() * 3) }, (_, i) => [rng(r, -.04, .1), rng(r, -.04, .18) - i * .04, rng(r, .035, .07), i % 2 ? c : b]);
    return { devant: devant.map(([x, z]) => [x * G, z * G]), derriere: derriere.map(([x, z]) => [x * G, z * G]), a, b: r() < .5 ? a : b, c: r() < .6 ? NOIR : c, t1: t, t2: [[0, .02, rng(r, .04, .08), c]], corps: r() < .7 ? "#3C2C40" : nuance(c, .8) };
  };
  const posee = (dessine, { y, sur = "feuille", rx = 1.2, penche = 0 } = {}) => (m, seed) => { const r = DS.hasard(seed); pre(m, r, rx); sur === "feuille" ? feuille(m, y) : fleur(m, r, y); m.dans({ y: y + penche * .35, ry: -.3 }, q => q.dans({ rx: penche }, v => dessine(v, r, seed))); m.emprise = [rx * 2, rx * 1.7]; };
  const monarque = r => ({ ...ailes_hasard(r), devant: [[.14, .02], [.44, .66], [.22, .76], [-.08, .56], [-.08, .04]], derriere: [[-.06, .03], [-.06, .48], [-.32, .6], [-.52, .36], [-.28, .03]], a: "#F8902C", b: "#F8A83C", c: "#2C2028", t1: [[.06, .17, .045, "#FFF8E8"], [-.07, .14, .03, "#FFF8E8"], [.12, .02, .03, "#2C2028"]], t2: [[-.02, .04, .035, "#2C2028"]], corps: "#2C2028" });
  const morpho = r => ({ ...monarque(r), a: "#2C94F0", b: "#48B4F8", c: "#14204C", t1: [[.02, .04, .08, "#90E0FF"], [.1, .22, .028, "#FFFFFF"]], t2: [[0, .02, .07, "#90E0FF"]] });

  function coccinelle(m, r, seed) {
    const c = pick(r, ["#E8343C", "#E8343C", "#F89828", "#F8D038"]), Y = .2;
    m.peint(NOIR, "uni").boule(-.04, Y - .04, 0, .4, .15, .32, 14);
    m.peint(c, "uni").loft([[Y - .06, .43, .37, -.05], [Y + .1, .4, .34, -.06], [Y + .23, .26, .22, -.07], [Y + .29, 0, 0, -.07]], 18);
    m.peint(NOIR, "uni").membre([[-.47, Y + .02, 0, .012], [-.33, Y + .22, 0, .014], [-.07, Y + .292, 0, .014], [.2, Y + .21, 0, .014], [.34, Y + .06, 0, .012]], 5);
    const n = 2 + Math.floor(r() * 3);
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = i / n * 2.4 + .4, d = .55 + (i % 2) * .22, x = -.06 + Math.cos(a) * .36 * d, z = s * (.04 + Math.sin(a) * .29 * d), h = Y + .27 * Math.sqrt(Math.max(0, 1 - d * d * .8)) + .012; m.boule(x, h, z, .058, .03, .055, 10); }
    m.peint(NOIR, "uni").boule(.36, Y + .04, 0, .16, .14, .19, 14);
    m.peint("#FFFFFF", "uni"); [-1, 1].forEach(s => m.boule(.44, Y + .12, s * .11, .045, .035, .045, 8));
    oeil(m, .47, Y + .05, .09, .05); antennes(m, .45, Y + .13, .17, NOIR, .028); pattes(m, Y - .08, .42);
  }
  function abeille(m, r, seed, bourdon = r() < .35) {
    const Y = .3, j = bourdon ? "#F8C830" : "#F8B828", k = bourdon ? 1.25 : 1;
    [[-.46, .09, NOIR], [-.38, .15, j], [-.28, .185, NOIR], [-.17, .195, j], [-.07, .17, NOIR]].forEach(([x, R, c]) => m.peint(c, bourdon ? "poil" : "uni").boule(x, Y - .02, 0, .085, R * k, R * k, 14));
    m.peint(NOIR, "uni").membre([[-.52, Y - .02, 0, .025], [-.62, Y - .03, 0, .002]], 5);
    m.peint(j, "poil").boule(.08, Y + .03, 0, .16, .15 * k, .15 * k, 14);
    m.peint(NOIR, "uni").boule(.27, Y + .05, 0, .125, .13, .14, 14);
    oeil(m, .33, Y + .09, .095, .055); antennes(m, .32, Y + .16, .22, NOIR, .028);
    m.peint("#F87890", "uni"); [-1, 1].forEach(s => m.boule(.37, Y + .0, s * .09, .025, .02, .025, 6));
    for (const s of [-1, 1]) { aile(m, [[.06, .03], [.04, .34], [-.14, .46], [-.22, .34], [-.08, .03]], s, { y: Y + .16 * k, leve: .75, c: "#E4F4FF", bord: "#B4D4F0", liser: .88, vent: .6 }); aile(m, [[-.06, .03], [-.16, .24], [-.3, .28], [-.22, .04]], s, { y: Y + .14 * k, leve: .5, c: "#E4F4FF", bord: "#B4D4F0", liser: .86, vent: .6 }); }
    pattes(m, Y - .1, .26, [.14, .02, -.1], NOIR, .018);
  }
  function libellule(m, r) {
    const c = pick(r, ["#28B4D8", "#48C068", "#F0544C", "#8C68E0", "#F8A828"]), Y = .34;
    for (let i = 0; i < 9; i++) m.peint(i % 2 ? c : nuance(c, .68), "uni").membre([[-.08 - i * .09, Y - i * .006, 0, .055 - i * .004], [-.165 - i * .09, Y - (i + 1) * .006, 0, .05 - i * .004]], 9);
    m.peint(nuance(c, .8), "uni").boule(.02, Y + .02, 0, .14, .1, .1, 12); m.peint(c, "uni").boule(.18, Y + .03, 0, .09, .09, .11, 12);
    oeil(m, .22, Y + .09, .08, .075); antennes(m, .22, Y + .1, .12, NOIR, 0);
    for (const s of [-1, 1]) { aile(m, [[.09, .03], [.16, .6], [.08, .82], [-.01, .62], [.01, .03]], s, { y: Y + .1, leve: .22, c: "#E8F8FF", bord: "#A8D8F0", liser: .86, vent: .5, tache: [[.02, .29, .024, c]] }); aile(m, [[-.02, .03], [-.12, .58], [-.22, .72], [-.28, .52], [-.1, .03]], s, { y: Y + .09, leve: .16, c: "#E8F8FF", bord: "#A8D8F0", liser: .86, vent: .5, tache: [[-.04, .25, .022, c]] }); }
    pattes(m, Y - .05, .24, [.12, .04, -.04], NOIR, .012);
  }
  function scarabee(m, r) {
    const c = pick(r, ["#1C8C64", "#3C58C0", "#8C4CA8", "#B4602C", "#3C3448"]), Y = .2;
    m.peint(nuance(c, .55), "metal").boule(-.08, Y - .05, 0, .42, .13, .28, 14);
    for (const s of [-1, 1]) m.peint(c, "metal").boule(-.14, Y + .04, s * .12, .38, .18, .17, 16);
    m.peint(nuance(c, 1.25), "metal").boule(.23, Y + .03, 0, .17, .15, .23, 14);
    m.peint(nuance(c, .6), "metal").boule(.42, Y - .01, 0, .11, .09, .13, 12);
    const corne = pick(r, ["rhino", "lucane", "aucune"]);
    m.peint(nuance(c, .45), "metal");
    if (corne === "rhino") { m.membre([[.46, Y + .04, 0, .055], [.62, Y + .18, 0, .038], [.66, Y + .34, 0, .01]], 8); m.membre([[.24, Y + .15, 0, .04], [.34, Y + .28, 0, .008]], 6); }
    else if (corne === "lucane") [-1, 1].forEach(s => { m.membre([[.47, Y, s * .07, .038], [.64, Y + .02, s * .17, .032], [.78, Y + .04, s * .05, .01]], 8).membre([[.66, Y + .02, s * .15, .016], [.66, Y + .02, s * .06, .004]], 5); });
    oeil(m, .45, Y + .04, .095, .04); antennes(m, .48, Y + .03, .14, NOIR, .03); pattes(m, Y - .07, .44, [.18, -.04, -.26], nuance(c, .4), .03);
    m.peint("#FFFFFF", "uni"); [-1, 1].forEach(s => m.boule(-.1, Y + .215, s * .11, .14, .008, .026, 8));
  }
  function fourmi(m, r) {
    const c = pick(r, ["#34283C", "#A8402C", "#7C4C2C"]), Y = .24;
    m.peint(c, "uni").boule(-.34, Y + .02, 0, .22, .17, .17, 14).boule(-.07, Y, 0, .05, .045, .045, 8).boule(.08, Y + .01, 0, .14, .1, .1, 12).boule(.33, Y + .09, 0, .17, .16, .17, 14);
    oeil(m, .41, Y + .13, .115, .06); antennes(m, .42, Y + .21, .26, c, .025);
    m.peint(nuance(c, .6), "uni"); [-1, 1].forEach(s => m.membre([[.46, Y + .03, s * .07, .025], [.55, Y - .01, s * .04, .006]], 5));
    pattes(m, Y - .03, .36, [.16, .06, -.04], c, .022);
    m.peint("#7CC058", "uni").dans({ x: -.05, y: Y + .42, rz: .35 }, q => q.boule(0, 0, 0, .3, .02, .17, 10)); m.peint("#5C8C40", "uni").membre([[.3, Y + .1, 0, .014], [.12, Y + .36, 0, .012]], 5);
  }
  function sauterelle(m, r) {
    const c = pick(r, ["#78B838", "#A4C440", "#C09048"]), Y = .26;
    m.peint(c, "uni").membre([[-.5, Y - .02, 0, .035], [-.3, Y, 0, .11], [-.05, Y + .02, 0, .12]], 10).boule(.08, Y + .06, 0, .15, .14, .11, 12).boule(.28, Y + .1, 0, .14, .17, .12, 14);
    m.peint(nuance(c, 1.3), "uni").membre([[-.44, Y - .05, 0, .02], [-.05, Y - .06, 0, .06]], 8);
    oeil(m, .33, Y + .16, .095, .065); antennes(m, .32, Y + .26, .42, nuance(c, .6), .016);
    for (const s of [-1, 1]) { m.peint(c, "uni").membre([[-.06, Y, s * .1, .06], [-.3, Y + .34, s * .2, .035]], 8); m.peint(nuance(c, .8), "uni").membre([[-.3, Y + .34, s * .2, .026], [-.52, .02, s * .25, .016], [-.4, .01, s * .28, .012]], 6); aile(m, [[.06, .02], [-.4, .1], [-.66, .07], [-.34, .01]], s, { y: Y + .13, leve: .25, c: nuance(c, 1.15), bord: nuance(c, .8), liser: .8, vent: .1 }); }
    pattes(m, Y - .05, .28, [.18, .02], nuance(c, .7), .022);
  }
  function mante(m, r) {
    const c = pick(r, ["#6CC048", "#A8D850", "#F0A8C0"]), Y = .3;
    m.peint(c, "uni").membre([[-.55, Y - .06, 0, .03], [-.3, Y - .02, 0, .11], [-.06, Y, 0, .07]], 10).membre([[-.06, Y, 0, .065], [.14, Y + .34, 0, .045]], 8);
    m.dans({ x: .18, y: Y + .45 }, q => { q.peint(c, "uni").loft([[-.09, .03, .03, .03], [.02, .09, .13], [.09, .07, .15], [.13, 0, 0]], 12); oeil(q, .06, .06, .12, .065); antennes(q, .04, .12, .3, nuance(c, .6), 0); });
    for (const s of [-1, 1]) { m.peint(nuance(c, .85), "uni").membre([[.08, Y + .24, s * .05, .03], [.32, Y + .1, s * .14, .04], [.42, Y + .36, s * .12, .022], [.37, Y + .42, s * .11, .008]], 7); aile(m, [[.0, .02], [-.35, .12], [-.62, .08], [-.3, .01]], s, { y: Y + .09, leve: .3, c: nuance(c, 1.12), bord: nuance(c, .82), liser: .8, vent: .1 }); }
    m.peint(nuance(c, .75), "uni"); [-.08, -.26].forEach((x, i) => [-1, 1].forEach(s => patte(m, [x, Y - .04, s * .07], [x + .05 - i * .2, Y + .06, s * .26], [x + .1 - i * .42, 0, s * .36], .018)));
  }
  function chenille(m, r) {
    const [a, b] = pick(r, [["#88C848", "#F8E048"], ["#F8A030", "#34283C"], ["#68C0C8", "#F8F8E8"], ["#C880D8", "#F8D0F0"]]), n = 7 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) { const x = -.62 + i * 1.0 / (n - 1), y = .14 + Math.max(0, Math.sin(i * 1.15)) * .09, k = .13 + (i === n - 1 ? .05 : 0); m.peint(i % 2 && i < n - 1 ? b : a, "uni").boule(x, y + (i === n - 1 ? .06 : 0), 0, k * .9, k, k, 14); m.peint(NOIR, "uni"); [-1, 1].forEach(s => m.boule(x, y - k * .92, s * .08, .03, .035, .03, 6)); if (i < n - 1) { m.peint(nuance(a, .7), "uni"); m.membre([[x, y + k * .9, 0, .012], [x - .02, y + k * 1.4, 0, .004]], 4); } }
    const x = -.62 + 1.0, y = .14 + Math.max(0, Math.sin((n - 1) * 1.15)) * .09 + .06;
    oeil(m, x + .11, y + .04, .09, .055); antennes(m, x + .02, y + .14, .18, NOIR, .035);
    m.peint("#F87890", "uni"); [-1, 1].forEach(s => m.boule(x + .13, y - .05, s * .1, .03, .022, .03, 6));
  }
  function luciole(m, r, seed) {
    const Y = .34;
    m.peint("#E8FF60", "lueur").boule(-.27, Y - .04, 0, .22, .15, .15, 14);
    m.peint("#3C2C44", "uni").boule(-.06, Y, 0, .19, .13, .14, 14).boule(.13, Y + .02, 0, .11, .1, .11, 12);
    m.peint("#E8604C", "uni").boule(.13, Y + .09, 0, .085, .05, .09, 10);
    oeil(m, .2, Y + .04, .075, .05); antennes(m, .2, Y + .1, .24, NOIR, .022);
    for (const s of [-1, 1]) aile(m, [[.06, .04], [-.06, .36], [-.3, .42], [-.28, .18], [-.12, .04]], s, { y: Y + .11, leve: .7, c: "#E4F4FF", bord: "#B4D4F0", liser: .86, vent: .6 });
    pattes(m, Y - .08, .24, [.1, -.02, -.14], NOIR, .016);
    m.peint("#F8FF90", "lueur"); for (let i = 0; i < 9; i++) m.boule(rng(r, -.8, .6), rng(r, .1, .9), rng(r, -.5, .5), .018, .018, .018, 5);
  }
  /* « au hasard » : une graine choisit la famille puis ses variantes */
  function insecte_hasard(m, seed) {
    /* dix graines de suite donnent les dix familles, puis leurs variantes */
    const F = [(q, rr) => papillon(q, rr, ailes_hasard(rr)), coccinelle, abeille, libellule, scarabee, fourmi, sauterelle, mante, chenille, luciole], f = F[Math.abs(seed * 3) % F.length];
    const vol = f === libellule || f === abeille || f === luciole;
    posee(f, { penche: f.name === "" ? .7 : 0, y: vol ? .5 : .42, sur: Math.abs(seed * 5 + 1) % 9 < 4 && f !== mante && f !== sauterelle ? "fleur" : "feuille" })(m, seed);
  }
  ajoute("insectes", "Insectes -aurore-", [["insecte", "Insecte au hasard", insecte_hasard], ["papillon", "Papillon au hasard", posee((m, r) => papillon(m, r, ailes_hasard(r)), { y: .6, sur: "fleur", penche: .7 })], ["monarque", "Papillon monarque", posee((m, r) => papillon(m, r, monarque(r)), { y: .6, sur: "fleur", penche: .7 })], ["morpho", "Papillon bleu", posee((m, r) => papillon(m, r, morpho(r)), { y: .6, sur: "fleur", penche: .7 })],
    ["coccinelle", "Coccinelle", posee(coccinelle, { y: .4 })], ["abeille", "Abeille ou bourdon", posee(abeille, { y: .55, sur: "fleur" })], ["libellule", "Libellule", posee(libellule, { y: .45 })], ["scarabee", "Scarabée", posee(scarabee, { y: .4 })], ["fourmi", "Fourmi porteuse", posee(fourmi, { y: .4 })], ["sauterelle", "Sauterelle", posee(sauterelle, { y: .4 })], ["mante", "Mante religieuse", posee(mante, { y: .4 })], ["chenille", "Chenille", posee(chenille, { y: .4 })], ["luciole", "Luciole", posee(luciole, { y: .5 })]]);
})();
