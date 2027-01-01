/* ════ -aurore- : générateurs de poissons et d'insectes ════
   Poissons : un profil de dos, de ventre et d'épaisseur, une peau peinte face par face, des nageoires à rayons.
   Insectes : ronds et trapus, un gros œil cerclé, des pattes courtes ; cornes, bandes, ailes et parures changent l'espèce. */
(() => {
  const { TAU, pick, rng, nuance, ajoute, sol, anneau, barre, rouleau } = Aurore;
  const NOIR = "#241C30", BLANC = "#FFF8EC";
  const voile = (m, a, b, c) => m.tri(a, b, c).tri(a, c, b);
  const eventail = (m, o, pts) => { for (let i = 0; i < pts.length - 1; i++) voile(m, o, pts[i], pts[i + 1]); };
  /* courbe lisse par des points [t, valeur] */
  const courbe = P => t => { let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], u = Math.max(0, Math.min(1, (t - b[0]) / (c[0] - b[0]))); return .5 * (2 * b[1] + (c[1] - a[1]) * u + (2 * a[1] - 5 * b[1] + 4 * c[1] - d[1]) * u * u + (3 * b[1] - a[1] - 3 * c[1] + d[1]) * u * u * u); };
  /* un œil posé sur le côté : un anneau clair, une grande pupille, un reflet ; il regarde vers ±z */
  const oeil = (m, x, y, z, k, iris = "#F4E4A0") => [-1, 1].forEach(s => { rouleau(m.peint(iris, "uni"), x, y, z * s, k, k * .5, "z", 14); rouleau(m.peint(NOIR, "uni"), x + k * .08, y, (z + k * .16) * s, k * .68, k * .3, "z", 14); m.peint("#FFFFFF", "lueur").boule(x + k * .3, y + k * .28, (z + k * .36) * s, k * .17, k * .17, k * .06, 6); });

  /* ════ les poissons ════ */
  /* une livrée : dos, flanc, ventre, motif, nageoires, reflet des rayons */
  const LIVREES = [
    { dos: "#2C50C0", flanc: "#48B4F0", ventre: "#E4F8FF", motif: "#1C2870", nageoire: "#7C58D8", rayon: "#B8A4FF" },
    { dos: "#1C6C70", flanc: "#3CC4B0", ventre: "#F0FCE4", motif: "#0C3C48", nageoire: "#F0A030", rayon: "#FFE080" },
    { dos: "#A82C38", flanc: "#F86844", ventre: "#FFE8C4", motif: "#5C1830", nageoire: "#F8B438", rayon: "#FFF0A0" },
    { dos: "#5C6C28", flanc: "#BCC458", ventre: "#FCF8D4", motif: "#34401C", nageoire: "#D86C30", rayon: "#F8B870" },
    { dos: "#6C3C98", flanc: "#D884D0", ventre: "#FFF0F8", motif: "#3C1C60", nageoire: "#48A8D8", rayon: "#A8ECFF" },
    { dos: "#8C5420", flanc: "#F0B848", ventre: "#FFF6D8", motif: "#4C2C14", nageoire: "#C8503C", rayon: "#F89878" },
    { dos: "#44546C", flanc: "#A4BCD0", ventre: "#F8FCFF", motif: "#242C44", nageoire: "#5C7898", rayon: "#C4D8EC" }
  ];
  const MOTIFS = ["barres", "taches", "ligne", "obliques", "selles", "bandeau", "uni", "moities"];
  function teinte(f, t, v, i, j) {
    const L = f.livree, base = v > .52 ? L.dos : v > -.3 ? L.flanc : L.ventre, tete = t > .74;
    switch (f.motif) {
      case "barres": return !tete && v > -.25 && (t * 8.4 + .2) % 2 < 1 ? L.motif : base;
      case "taches": return !tete && v > -.15 && (i * 7 + j * 3 + f.k) % 9 < 2 ? L.motif : base;
      case "ligne": { const zig = .04 + Math.sin(t * 38) * .16; return t < .86 && Math.abs(v - zig) < .17 ? L.motif : Math.abs(v - zig - .3) < .14 ? L.ventre : base; }
      case "obliques": return !tete && v > -.35 && ((t * 7 - v * 1.4 + 9) % 2) < .8 ? L.ventre : base;
      case "selles": return v > .15 && Math.sin(t * 15 + f.k) > .25 ? L.motif : base;
      case "bandeau": return Math.abs(t - .5) < .1 || Math.abs(t - .18) < .07 ? BLANC : Math.abs(t - .5) < .14 || Math.abs(t - .18) < .11 ? L.motif : base;
      case "moities": return t > .6 ? base : v > -.5 ? L.motif : L.flanc;
      case "clown": return [.22, .52, .8].some(x => Math.abs(t - x) < .055) ? BLANC : [.22, .52, .8].some(x => Math.abs(t - x) < .095) ? NOIR : "#F8802C";
      case "koi": return Math.sin(t * 12 + j * .9) + Math.sin(j * 1.7 + t * 5 + f.k) > .8 ? L.flanc : (i * 5 + j * 3 + f.k) % 17 === 0 ? NOIR : BLANC;
      default: return base;
    }
  }
  /* les silhouettes : [t, dos], [t, ventre], [t, épaisseur] de la queue (0) au museau (1) */
  const FORMES = {
    perche: { dos: [[0, .075], [.2, .14], [.45, .27], [.66, .25], [.82, .17], [.93, .09], [1, .02]], bas: [[0, -.075], [.2, -.11], [.45, -.19], [.66, -.18], [.82, -.13], [.93, -.08], [1, -.03]], w: [[0, .03], [.25, .09], [.6, .14], [.85, .11], [1, .025]] },
    bossu: { dos: [[0, .09], [.2, .2], [.45, .34], [.68, .37], [.82, .31], [.92, .14], [1, .02]], bas: [[0, -.09], [.22, -.2], [.48, -.27], [.72, -.23], [.88, -.16], [1, -.06]], w: [[0, .035], [.3, .12], [.65, .16], [.86, .12], [1, .04]] },
    fusele: { dos: [[0, .055], [.25, .1], [.55, .16], [.75, .14], [.9, .08], [1, .015]], bas: [[0, -.055], [.25, -.09], [.55, -.13], [.75, -.11], [.9, -.06], [1, -.02]], w: [[0, .025], [.3, .07], [.65, .1], [.88, .07], [1, .018]] },
    bec: { dos: [[0, .065], [.3, .15], [.55, .22], [.72, .17], [.86, .075], [1, .012]], bas: [[0, -.065], [.3, -.12], [.55, -.16], [.72, -.13], [.86, -.06], [1, -.012]], w: [[0, .03], [.4, .11], [.65, .12], [.86, .05], [1, .01]] },
    disque: { dos: [[0, .08], [.18, .26], [.42, .46], [.62, .45], [.8, .28], [.93, .1], [1, .02]], bas: [[0, -.08], [.18, -.24], [.42, -.42], [.62, -.4], [.8, -.23], [.93, -.09], [1, -.03]], w: [[0, .02], [.3, .07], [.65, .09], [.88, .06], [1, .02]] },
    ventru: { dos: [[0, .075], [.18, .14], [.45, .26], [.68, .27], [.85, .22], [.95, .12], [1, .03]], bas: [[0, -.075], [.18, -.17], [.45, -.33], [.68, -.31], [.85, -.2], [.95, -.11], [1, -.05]], w: [[0, .035], [.3, .15], [.6, .21], [.85, .16], [1, .05]] }
  };
  function poisson(m, f) {
    const N = 32, S = 22, L = f.L, F = FORMES[f.forme], haut = courbe(F.dos), bas = courbe(F.bas), large = courbe(F.w), k = f.h || 1;
    const X = t => -L / 2 + t * L, D = t => haut(t) * k, B = t => bas(t) * k;
    const pt = (i, j) => { const t = i / N, a = j / S * TAU, s = Math.sin(a), c = Math.cos(a), d = D(t), b = B(t); return [X(t), (d + b) / 2 + Math.sign(s) * Math.abs(s) ** .85 * (d - b) / 2, Math.sign(c) * Math.abs(c) ** .8 * large(t)]; };
    for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { m.peint(teinte(f, (i + .5) / N, Math.sin((j + .5) / S * TAU), i, j), "uni"); m.quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)); }
    m.peint(f.livree.dos, "uni"); for (let j = 0; j < S; j++) m.tri([X(0), 0, 0], pt(0, j), pt(0, j + 1));
    const C = f.motif === "clown" ? { nageoire: "#F8802C", rayon: NOIR } : f.motif === "koi" ? { nageoire: "#F4E8E0", rayon: f.livree.flanc } : f.livree;
    /* une nageoire : une membrane entre sa base et ses pointes, le bord dentelé, un rayon par pointe */
    const nageoire = (base, bouts, dents = .16, z = 0) => {
      for (let i = 0; i < base.length - 1; i++) {
        const a = base[i], b = base[i + 1], c = bouts[i], d = bouts[i + 1], mil = [0, 1, 2].map(n => (c[n] + d[n]) / 2 + ((a[n] + b[n]) / 2 - (c[n] + d[n]) / 2) * dents);
        m.peint(C.nageoire, "uni", { vent: .25 }); voile(m, a, c, mil); voile(m, a, mil, b); m.peint(nuance(C.nageoire, 1.16), "uni", { vent: .25 }); voile(m, b, mil, d);
      }
      m.peint(C.rayon, "uni", { vent: .25 }); base.forEach((a, i) => barre(m, a, bouts[i], .0075, 3));
    };
    /* la queue */
    const q = X(0) + .015, h = (D(0) - B(0)) / 2, Q = {
      fourche: [[-.27, .2], [-.22, .13], [-.15, .06], [-.11, 0], [-.15, -.06], [-.22, -.13], [-.27, -.2]],
      ronde: [[-.13, .15], [-.22, .12], [-.26, .06], [-.28, 0], [-.26, -.06], [-.22, -.12], [-.13, -.15]],
      eventail: [[-.18, .27], [-.3, .22], [-.36, .11], [-.33, 0], [-.36, -.11], [-.3, -.22], [-.18, -.27]],
      filaments: [[-.72, .24], [-.25, .12], [-.18, .05], [-.14, 0], [-.18, -.05], [-.25, -.12], [-.72, -.2]],
      epee: [[-.24, .15], [-.2, .09], [-.18, .03], [-.17, -.02], [-.2, -.08], [-.34, -.13], [-.68, -.17]]
    }[f.queue];
    nageoire(Q.map((_, i) => [q, h * (1 - i / 3), 0]), Q.map(([x, y]) => [q + x * f.ample, y * f.ample, 0]), .2);
    /* la dorsale : [position le long du dos, hauteur, recul] */
    const Ds = { crete: [[.24, .05, .02], [.34, .11, .05], [.44, .15, .06], [.54, .18, .07], [.64, .16, .07]], voile: [[.18, .16, .2], [.3, .2, .18], [.42, .24, .14], [.54, .24, .11], [.66, .15, .08]], epines: [[.26, .07, .05], [.36, .1, .04], [.46, .15, .03], [.56, .2, .03], [.66, .17, .02]], courte: [[.4, .04, .03], [.47, .1, .06], [.53, .14, .08], [.59, .12, .08], [.66, .04, .05]] }[f.dorsale];
    nageoire(Ds.map(([t]) => [X(t), D(t) - .012, 0]), Ds.map(([t, y, r]) => [X(t) - r, D(t) + y * f.ample, 0]), f.dorsale === "epines" ? .45 : .14);
    nageoire([.16, .24, .32, .4].map(t => [X(t), B(t) + .012, 0]), [[.16, .08, .09], [.24, .13, .09], [.32, .12, .08], [.4, .05, .05]].map(([t, y, r]) => [X(t) - r, B(t) - y * f.ample, 0]));
    /* les pectorales et les pelviennes */
    [-1, 1].forEach(s => {
      const t = .64, z = large(t) * s, y = B(t) * .35;
      nageoire([[X(t), y + .05, z * .96], [X(t) + .005, y + .01, z * .97], [X(t), y - .03, z * .93]], [[X(t) - .17, y + .07, z + s * .1], [X(t) - .2, y - .02, z + s * .12], [X(t) - .13, y - .11, z + s * .08]], .18);
      nageoire([[X(.6), B(.6) + .02, z * .4], [X(.53), B(.53) + .02, z * .4]], [[X(.52), B(.6) - .1, z * .8], [X(.45), B(.53) - .07, z * .75]], .2);
    });
    /* la tête : l'ouïe, la bouche aux lèvres marquées, l'œil */
    const zz = (t, y) => { const d = D(t), b = B(t), s = Math.max(-1, Math.min(1, (y - (d + b) / 2) / ((d - b) / 2))); return large(t) * Math.cos(Math.asin(s)) ** .8; };
    [-1, 1].forEach(s => m.peint(nuance(f.livree.dos, .8), "uni").membre(Array.from({ length: 7 }, (_, i) => { const u = i / 6, t = .745 - Math.sin(u * Math.PI) * .045, y = D(t) * .68 + (B(t) * .78 - D(t) * .68) * u; return [X(t), y, s * zz(t, y) * 1.01, .0085]; }), 4));
    const yb = (D(.94) + B(.94)) / 2 - .012;
    m.peint("#5C2440", "uni"); [-1, 1].forEach(s => m.membre([[X(1.0), yb, 0, .011], [X(.95), yb - .008, s * zz(.95, yb) * 1.04, .01], [X(.89), yb - .035, s * zz(.89, yb - .035) * 1.02, .006]], 5));
    m.peint(nuance(f.livree.ventre, .9), "uni"); [-1, 1].forEach(s => m.membre([[X(1.005), yb - .022, 0, .018], [X(.945), yb - .036, s * zz(.945, yb) * .98, .012]], 6));
    const te = .84, ye = D(te) * .42, K = f.oeil;
    oeil(m, X(te), ye, zz(te, ye) - K * .12, K, f.iris || "#F4E4A0");
    if (f.barbillons) { m.peint(f.livree.ventre, "uni"); [-1, 1].forEach(s => m.membre([[X(.95), yb - .04, s * .03, .012], [X(1.0), yb - .14, s * .08, .008], [X(.96), yb - .22, s * .11, .003]], 4)); }
  }
  /* « au hasard » : une silhouette, une livrée, un motif, une queue, une dorsale */
  function fiche_poisson(r) {
    const forme = pick(r, Object.keys(FORMES));
    return { forme, L: forme === "disque" ? rng(r, .85, 1.0) : forme === "fusele" || forme === "bec" ? rng(r, 1.25, 1.45) : rng(r, 1.05, 1.3), h: rng(r, .88, 1.14), livree: pick(r, LIVREES), motif: pick(r, MOTIFS), queue: pick(r, ["fourche", "ronde", "eventail", "filaments", "epee"]), dorsale: pick(r, ["crete", "voile", "epines", "courte"]), ample: rng(r, .85, 1.25), oeil: rng(r, .05, .068), iris: pick(r, ["#F4E4A0", "#FFFFFF", "#F8A070", "#C8F0FF"]), barbillons: r() < .14, k: 1 + Math.floor(r() * 9) };
  }

  /* ── le décor sous l'eau ── */
  function fond(m, r, rx = 1.5) {
    sol(m, rx, rx * .75, { c: "#ECD8A8", t: "sable", bord: "#A8906C" });
    if (m._sansMotte) return;
    for (const [x, z] of [[-rx * .7, -.35], [rx * .68, -.25], [rx * .5, .45], [-rx * .45, .5]]) for (let k = 0; k < 3; k++) { let p = [x + k * .09 - .09, 0, z]; const h = rng(r, .25, .6), c = pick(r, ["#48A068", "#6CB850", "#2C8C7C"]); for (let i = 1; i <= 5; i++) { const q = [p[0] + Math.sin(i * 1.7 + k) * .06, h * i / 5, z + (k - 1) * .04]; m.peint(c, "uni", { vent: i * .18 }).membre([[...p, .028 * (1 - i * .12)], [...q, .022 * (1 - i * .12)]], 5); p = q; } }
    for (let i = 0; i < 3; i++) Roches.bloc(m, rng(r, -rx * .6, rx * .6), -.02, rng(r, -.55, -.25), .14, rng(r, .12, .24), .11, r, { col: "#9C94A8" });
    const c = pick(r, ["#F8707C", "#F8A048", "#C878D0"]);
    for (const [dx, h] of [[0, .36], [.1, .24], [-.09, .28]]) m.peint(c, "uni").membre([[-rx * .3 + dx * .5, 0, -.45, .045], [-rx * .3 + dx, h, -.45, .03]], 6).boule(-rx * .3 + dx, h, -.45, .045, .045, .045, 7);
    m.peint("#E8FAFF", "verre"); for (let i = 0; i < 9; i++) { const k = rng(r, .018, .045); m.boule(rng(r, -rx * .8, rx * .8), rng(r, .6, 1.9), rng(r, -.4, .4), k, k, k, 7); }
  }
  const aquarium = (dessine, { rx = 1.5, y = 1.0 } = {}) => (m, seed) => { const r = DS.hasard(seed); fond(m, r, rx); m.dans({ y, ry: -.16 }, q => dessine(q, r, seed)); m.emprise = [rx * 2, rx * 1.6]; };
  const BASE = { forme: "perche", L: 1.2, h: 1, livree: LIVREES[0], motif: "uni", queue: "fourche", dorsale: "crete", ample: 1, oeil: .06, k: 1 };
  const espece = f => aquarium((m, r) => poisson(m, { ...BASE, ...(typeof f === "function" ? f(r) : f) }));
  const ESPECES_P = [
    ["perche", "Perche rayée", r => ({ motif: "barres", livree: pick(r, [LIVREES[0], LIVREES[3], LIVREES[5]]), dorsale: "epines" })],
    ["bossu", "Poisson à bosse", r => ({ forme: "bossu", motif: "selles", queue: "eventail", dorsale: "courte", livree: pick(r, [LIVREES[0], LIVREES[2], LIVREES[4]]) })],
    ["epee", "Porte-épée", r => ({ forme: "fusele", motif: "ligne", queue: "filaments", dorsale: "voile", livree: pick(r, LIVREES) })],
    ["loche", "Loche à barbillons", r => ({ forme: "fusele", motif: "ligne", queue: "fourche", dorsale: "courte", barbillons: true, livree: pick(r, [LIVREES[0], LIVREES[3], LIVREES[6]]) })],
    ["brochet", "Brochet tacheté", r => ({ forme: "bec", L: 1.45, motif: "taches", queue: "ronde", dorsale: "courte", livree: pick(r, [LIVREES[1], LIVREES[3]]) })],
    ["clown", "Poisson-clown", { forme: "perche", L: .95, h: 1.1, motif: "clown", queue: "ronde", dorsale: "crete", oeil: .066 }],
    ["rouge", "Poisson rouge", r => ({ forme: "ventru", L: .9, motif: "uni", queue: "eventail", dorsale: "voile", ample: 1.35, oeil: .085, livree: pick(r, [LIVREES[2], LIVREES[5]]) })],
    ["koi", "Carpe koï", r => ({ forme: "fusele", L: 1.4, h: 1.25, motif: "koi", queue: "eventail", dorsale: "crete", barbillons: true, k: 1 + Math.floor(r() * 9), livree: pick(r, [LIVREES[2], LIVREES[5]]) })],
    ["ange", "Poisson-disque", r => ({ forme: "disque", L: .95, motif: pick(r, ["bandeau", "barres", "obliques"]), queue: "ronde", dorsale: "voile", livree: pick(r, LIVREES) })],
    ["sardine", "Sardine", { forme: "fusele", h: .85, motif: "uni", livree: LIVREES[6], dorsale: "courte" }],
    ["requin", "Requin", { forme: "bec", L: 1.75, motif: "uni", livree: LIVREES[6], queue: "fourche", ample: 1.5, dorsale: "courte", oeil: .04 }]
  ];
  function poisson_globe(m, r) {
    const c = pick(r, ["#F8C838", "#C8A870", "#78C8B0", "#F49870"]), R = .4;
    m.peint(c, "uni").boule(0, .04, 0, R, R * .94, R * .9, 18); m.peint("#FFF8E8", "uni").boule(.02, -.08, 0, R * .93, R * .76, R * .86, 16);
    m.peint(nuance(c, .62), "uni"); for (let i = 0; i < 70; i++) { const v = 1 - 2 * (i + .5) / 70, w = Math.sqrt(1 - v * v), a = i * 2.39996, d = [w * Math.cos(a), v, w * Math.sin(a)]; if (d[0] > .72 && v > -.4) continue; m.membre([[d[0] * R * .93, .04 + d[1] * R * .9, d[2] * R * .87, .026], [d[0] * R * 1.2, .04 + d[1] * R * 1.16, d[2] * R * 1.12, .003]], 4); }
    oeil(m, R * .68, .14, R * .62, .1);
    m.peint("#E86C78", "uni").boule(R * .99, -.01, 0, .045, .055, .075, 10); m.peint(NOIR, "uni").boule(R * 1.03, -.01, 0, .02, .028, .042, 8);
    m.peint(nuance(c, 1.15), "uni", { vent: .3 }); eventail(m, [-R * .9, .04, 0], [[-R * 1.4, .24, 0], [-R * 1.5, .04, 0], [-R * 1.4, -.16, 0]]); [-1, 1].forEach(s => eventail(m, [.04, -.04, s * R * .88], [[-.12, .08, s * R * 1.25], [-.16, -.08, s * R * 1.28], [-.08, -.18, s * R * 1.1]]));
  }
  function raie(m, r) {
    const c = pick(r, ["#5C6C9C", "#7C6C88", "#3C7C8C"]), dessous = "#F4F0E8";
    const bord = [[.62, 0], [.52, .14], [.4, .3], [.2, .64], [-.04, .96], [-.12, .66], [-.2, .42], [-.34, .26], [-.5, 0]];
    for (const s of [-1, 1]) for (let i = 0; i < bord.length - 1; i++) { const [x0, z0] = bord[i], [x1, z1] = bord[i + 1], y0 = z0 * z0 * .22, y1 = z1 * z1 * .22, a = [x0, y0, z0 * s], b = [x1, y1, z1 * s], haut = [.02, .14, 0], bas = [.02, -.06, 0]; m.peint(nuance(c, i % 2 ? 1.06 : .96), "uni", { vent: .15 }); s > 0 ? m.tri(haut, b, a) : m.tri(haut, a, b); m.peint(dessous, "uni"); s > 0 ? m.tri(bas, a, b) : m.tri(bas, b, a); }
    m.peint(nuance(c, .8), "uni").membre([[-.48, .01, 0, .045], [-.85, .04, .04, .022], [-1.25, .1, -.02, .006]], 6);
    m.peint("#E8F4FF", "uni"); for (let i = 0; i < 12; i++) { const x = rng(r, -.25, .3), z = rng(r, -.42, .42); m.boule(x, .14 - Math.abs(z) * .17 + z * z * .22, z, .028, .012, .028, 6); }
    oeil(m, .36, .12, .11, .055);
  }
  function anguille(m, r) {
    const [a, b] = pick(r, [["#8C9C48", "#F8E088"], ["#6C5C88", "#E8C8F0"], ["#C86438", "#F8D0A0"], ["#3C7484", "#B8E8E0"]]);
    const P = Array.from({ length: 22 }, (_, i) => { const t = i / 21; return [-.95 + t * 1.75, Math.sin(t * 8) * .17 * (1 - t * .6), Math.cos(t * 5) * .08, .02 + .085 * Math.min(1, t * 2.4)]; });
    for (let i = 0; i < 21; i++) m.peint(i % 4 === 0 ? b : a, "uni").membre([P[i], P[i + 1]], 9);
    m.peint(nuance(a, .8), "uni", { vent: .25 }); for (let i = 1; i < 18; i++) voile(m, [P[i][0], P[i][1] + P[i][3], P[i][2]], [P[i][0] - .04, P[i][1] + P[i][3] + .09, P[i][2]], [P[i + 1][0], P[i + 1][1] + P[i + 1][3], P[i + 1][2]]);
    const h = P[21]; m.peint(a, "uni").boule(h[0] + .04, h[1], h[2], .15, .115, .11, 12); m.dans({ x: h[0], y: h[1], z: h[2] }, q => oeil(q, .1, .04, .095, .045));
    m.peint("#C8505C", "uni").boule(h[0] + .18, h[1] - .035, h[2], .025, .018, .06, 8);
  }
  function baudroie(m, r) {
    const c = pick(r, ["#4C3C6C", "#3C4C5C", "#6C3C54"]);
    m.peint(c, "uni").boule(-.05, .06, 0, .42, .38, .3, 16);
    m.peint("#341828", "uni").boule(.24, -.08, 0, .24, .15, .23, 14);
    m.peint("#FFF8E8", "uni"); for (let i = -4; i <= 4; i++) { const z = i * .045, x = .45 - i * i * .007; m.membre([[x, .02, z, .02], [x + .01, -.06, z, .003]], 4).membre([[x - .02, -.2, z, .022], [x, -.12, z, .003]], 4); }
    m.peint(c, "uni").membre([[.18, -.2, -.22, .045], [.47, -.22, 0, .055], [.18, -.2, .22, .045]], 8);
    oeil(m, .24, .2, .22, .07);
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
    oeil(m, .17, .49, .09, .045);
    m.peint(nuance(c, .7), "uni"); for (let i = 0; i < 4; i++) m.membre([[.1 - i * .05, .56 - i * .05, 0, .026], [.07 - i * .08, .64 - i * .05, 0, .003]], 5);
    m.peint(nuance(c, 1.3), "uni", { vent: .3 }); eventail(m, [-.1, .1, 0], [[-.24, .2, 0], [-.28, .08, 0], [-.22, -.06, 0], [-.09, -.06, 0]]);
  }
  const banc = aquarium((m, r) => {
    const f = fiche_poisson(r);
    [[.5, .15, 0], [-.1, .45, -.25], [-.15, -.2, .28], [-.72, .18, .1], [.15, -.05, -.5], [-.78, -.24, -.25], [.6, -.36, -.1]].forEach(([x, y, z]) => m.dans({ x, y, z, s: .34 }, q => poisson(q, f)));
  }, { y: 1.05 });
  ajoute("poissons", "Poissons -aurore-", [["hasard", "Poisson au hasard", aquarium((m, r) => poisson(m, fiche_poisson(r)))], ["banc", "Banc au hasard", banc], ...ESPECES_P.map(([id, nom, f]) => [id, nom, espece(f)]),
    ["globe", "Poisson-globe", aquarium(poisson_globe)], ["raie", "Raie", aquarium((m, r) => m.dans({ rx: .6 }, q => raie(q, r)), { y: .9 })], ["anguille", "Anguille", aquarium(anguille)], ["baudroie", "Baudroie à lanterne", aquarium(baudroie)], ["meduse", "Méduse", aquarium(meduse, { y: 1.05 })], ["hippocampe", "Hippocampe", aquarium(hippocampe)]]);

  /* ════ les insectes : la tête vers +x, de profil, posés au sol ou sur une feuille ════ */
  function pre(m, r, rx = 1.2) {
    sol(m, rx, rx * .85);
    if (m._sansMotte) return;
    for (let i = 0; i < 12; i++) { const a = r() * TAU, d = rng(r, .6, rx * .92), x = Math.sin(a) * d, z = Math.cos(a) * d * .8, k = pick(r, ["#F27BA8", "#F5DF4D", "#FAF9F6", "#B98AE0"]); m.peint("#6CA850", "brins", { vent: .5, net: 1 }).carte([x, 0, z], [Math.sin(a), 0, Math.cos(a)], .28, { h: rng(r, .16, .3), bas: 1 }); if (i % 2) { for (let p = 0; p < 5; p++) m.peint(k, "uni").boule(x + .1 + Math.sin(p / 5 * TAU) * .045, .1, z + Math.cos(p / 5 * TAU) * .045, .035, .016, .035, 6); m.peint("#F8C030", "uni").boule(x + .1, .115, z, .028, .022, .028, 6); m.peint("#5C9C48", "uni").membre([[x + .1, 0, z, .008], [x + .1, .1, z, .008]], 4); } }
  }
  const feuille = (m, y, l = .95, w = .55) => { const P = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, c = Math.cos(a); return [c * l, y + c * c * .05, Math.sin(a) * w * (1 - Math.max(0, c) ** 3 * .6)]; }); for (let i = 0; i < 14; i++) { m.peint(i < 7 ? "#5CA448" : "#6CB450", "uni"); voile(m, [0, y - .025, 0], P[i], P[(i + 1) % 14]); } m.peint("#A4D070", "uni").membre([[-l * 1.18, y - .02, 0, .028], [0, y - .012, 0, .018], [l * .95, y + .045, 0, .006]], 5); m.peint("#5C8C40", "uni").membre([[-l * .75, y - .02, 0, .035], [-l * .85, 0, 0, .05]], 6); };
  const fleur = (m, r, y, R = .6) => { const k = pick(r, ["#F888B0", "#F8D038", "#B898F0", "#FAF6EC", "#F87858"]); m.peint("#5C9C48", "uni").membre([[0, 0, 0, .06], [.05, y * .5, 0, .045], [0, y - .06, 0, .04]], 8); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; m.peint(nuance(k, i % 2 ? 1.08 : .96), "uni").dans({ x: Math.cos(a) * R * .62, y: y - .03, z: Math.sin(a) * R * .62, ry: -a }, q => q.boule(0, 0, 0, R * .44, .03, R * .2, 10)); } m.peint("#F8B828", "uni").boule(0, y - .02, 0, R * .36, .08, R * .36, 12); };
  const posee = (dessine, { y = .34, sur = "feuille", rx = 1.2, s = 1 } = {}) => (m, seed) => { const r = DS.hasard(seed); pre(m, r, rx); if (sur === "feuille") feuille(m, y); else fleur(m, r, y); m.dans({ y, ry: -.25, s }, q => dessine(q, r, seed)); m.emprise = [rx * 2, rx * 1.7]; };
  /* une patte courte et ronde : hanche, genou, bout arrondi posé */
  const patte = (m, x, y, z, dx, w, c, k = .045) => [-1, 1].forEach(s => { m.peint(c, "uni").membre([[x, y, s * z, k], [x + dx * .6, y * .7, s * w, k * .9], [x + dx, k * .6, s * (w + .03), k * .75]], 7); m.boule(x + dx, k * .6, s * (w + .03), k * .95, k * .7, k * .85, 7); });
  const antennes = (m, x, y, z, long, c, { bout = .03, plume = false, raies = null } = {}) => [-1, 1].forEach(s => {
    const P = Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [x + t * long * .75, y + Math.sin(t * 2.2) * long * .8, s * (z + t * long * .3), .011]; });
    for (let i = 0; i < 7; i++) { m.peint(raies && i % 2 ? raies : c, "uni").membre([P[i], P[i + 1]], 4); if (plume && i > 0) { m.peint(nuance(c, 1.2), "uni"); barre(m, P[i].slice(0, 3), [P[i][0] - .05, P[i][1] + .05 * Math.sin(i / 7 * Math.PI), P[i][2]], .008, 3); barre(m, P[i].slice(0, 3), [P[i][0] + .04, P[i][1] - .05 * Math.sin(i / 7 * Math.PI), P[i][2]], .008, 3); } }
    if (bout) m.peint(c, "uni").boule(P[7][0], P[7][1], P[7][2], bout, bout, bout, 7);
  });
  /* des points posés sur un ellipsoïde (carapace) */
  const sur_dome = (m, c, cx, cy, rx, ry, rz, liste, k) => { m.peint(c, "uni"); for (const [u, v] of liste) for (const s of [-1, 1]) {
    const h = Math.sqrt(Math.max(.04, 1 - u * u - v * v)), p = [cx + u * rx, cy + h * ry, s * v * rz], n = [u / rx, h / ry, s * v / rz], l = Math.hypot(...n).valueOf(), N = n.map(a => a / l);
    const a = [N[1], -N[0], 0], la = Math.hypot(...a) || 1, A = a.map(x => x / la), B = [N[1] * A[2] - N[2] * A[1], N[2] * A[0] - N[0] * A[2], N[0] * A[1] - N[1] * A[0]];
    const o = p.map((x, i) => x + N[i] * .016), P = Array.from({ length: 10 }, (_, i) => { const t = i / 10 * TAU; return p.map((x, q) => x + N[q] * .009 + (A[q] * Math.cos(t) + B[q] * Math.sin(t)) * k); });
    for (let i = 0; i < 10; i++) voile(m, o, P[i], P[(i + 1) % 10]);
  } };

  /* ── les coléoptères ── */
  const CARAPACES = ["#E8903C", "#D84438", "#2C9C74", "#3C7CC4", "#8C5C38", "#4C3C50", "#A4B838", "#E4B83C", "#8C58A8", "#5C2C30"];
  const CORNES = ["hercule", "rhino", "fourche", "cerf", "pince", "girafe", "charancon", "longicorne", "aucune"];
  function coleoptere(m, f) {
    const Y = .27, { c, tete, pattes: pc } = f, L = f.long, H = f.haut, cx = -.16, nuc = nuance(c, .6);
    m.peint(nuance(tete, .8), "uni").boule(cx + .04, Y - .05, 0, L * .92, .11, .26, 14);
    m.peint(c, f.metal ? "metal" : "uni").boule(cx, Y + .05, 0, L, H, .33, 20);
    /* la suture entre les élytres et le bord du bouclier */
    m.peint(nuc, "uni").membre(Array.from({ length: 11 }, (_, i) => { const a = .25 + i / 10 * 2.65; return [cx + Math.cos(a) * L * 1.005, Y + .05 + Math.sin(a) * H * 1.005, 0, .012]; }), 4);
    if (f.motif === "points") sur_dome(m, f.c2, cx, Y + .05, L, H, .33, [[-.55, .35], [.05, .55], [.4, .28], [-.15, .22], [-.4, .75]].slice(0, f.n), .06);
    if (f.motif === "raies") { m.peint(f.c2, "uni"); for (const v of [.3, .68]) for (const s of [-1, 1]) m.membre(Array.from({ length: 9 }, (_, i) => { const u = -.8 + i * .2, h = Math.sqrt(Math.max(.03, 1 - u * u - v * v)); return [cx + u * L, Y + .055 + h * H, s * v * .33, .018]; }), 4); }
    if (f.motif === "damier") { for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) sur_dome(m, f.c2, cx, Y + .048, L, H, .33, [[i * .25, .16 + j * .3]], .05); }
    if (f.motif === "bord") { m.peint(f.c2, "uni"); for (const s of [-1, 1]) m.membre(Array.from({ length: 9 }, (_, i) => { const a = -1.2 + i * .3; return [cx + Math.sin(a) * L * .96, Y + .02, s * Math.cos(a) * .32, .03]; }), 5); }
    m.peint("#FFFFFF", "uni").boule(cx - L * .2, Y + .05 + H * .9, .14, L * .28, H * .09, .045, 8);
    /* le corselet puis la tête, à gros œil */
    m.peint(f.cors, f.metal ? "metal" : "uni").boule(cx + L * .86, Y + .05, 0, .16, H * .74, .27, 16);
    const hx = cx + L * .86 + .18, hy = Y + .01;
    m.peint(tete, "uni").boule(hx, hy, 0, .15, .14, .19, 14);
    oeil(m, hx + .03, hy + .025, .17, .085);
    const cn = nuance(tete, .85);
    m.peint(cn, "uni");
    if (f.corne === "hercule") { m.membre([[cx + L * .86, Y + H * .75, 0, .07], [hx + .16, Y + H + .16, 0, .055], [hx + .45, Y + H + .1, 0, .014]], 9); m.membre([[hx + .08, hy + .02, 0, .05], [hx + .3, hy + .07, 0, .038], [hx + .38, hy + .22, 0, .01]], 8); [.12, .26].forEach(d => m.membre([[hx + d, Y + H + .14, 0, .022], [hx + d - .02, Y + H + .06, 0, .004]], 5)); }
    else if (f.corne === "rhino") { m.membre([[hx + .08, hy + .08, 0, .06], [hx + .24, hy + .28, 0, .042], [hx + .17, hy + .48, 0, .012]], 9); m.membre([[cx + L * .86, Y + H * .75, 0, .04], [cx + L * .92, Y + H * .95 + .08, 0, .008]], 7); }
    else if (f.corne === "fourche") { m.membre([[hx + .08, hy + .08, 0, .055], [hx + .22, hy + .3, 0, .035]], 9); [-1, 1].forEach(s => m.membre([[hx + .22, hy + .3, 0, .032], [hx + .22 + s * .09, hy + .44, s * .04, .01]], 7)); }
    else if (f.corne === "cerf") [-1, 1].forEach(s => { m.membre([[hx + .1, hy - .02, s * .08, .045], [hx + .3, hy, s * .18, .036], [hx + .46, hy + .02, s * .06, .012]], 8).membre([[hx + .31, hy, s * .17, .02], [hx + .32, hy, s * .06, .006]], 5).membre([[hx + .22, hy, s * .14, .018], [hx + .24, hy, s * .05, .005]], 5); });
    else if (f.corne === "pince") [-1, 1].forEach(s => m.membre(Array.from({ length: 6 }, (_, i) => { const a = i / 5 * 2.4; return [hx + .1 + Math.sin(a) * .18, hy, s * (.05 + Math.sin(a * 1.25) * .13), .036 - i * .005]; }), 7));
    else if (f.corne === "girafe") { m.peint(c, "uni").membre([[hx - .06, hy + .06, 0, .06], [hx + .02, hy + .3, 0, .042], [hx + .14, hy + .44, 0, .045]], 10); m.peint(tete, "uni").boule(hx + .2, hy + .46, 0, .1, .085, .09, 12); m.dans({ x: hx + .22, y: hy + .48 }, q => oeil(q, 0, 0, .08, .045)); m.dans({ x: hx + .24, y: hy + .52 }, q => antennes(q, 0, 0, .04, .2, NOIR)); }
    else if (f.corne === "charancon") { m.peint(tete, "uni").membre([[hx + .1, hy - .01, 0, .06], [hx + .3, hy - .03, 0, .032], [hx + .42, hy - .12, 0, .022]], 9); }
    if (f.corne === "longicorne") antennes(m, hx + .03, hy + .12, .06, .75, NOIR, { bout: 0, raies: f.c2 });
    else if (f.corne === "charancon") antennes(m, hx + .24, hy + .02, .04, .22, NOIR);
    else if (f.corne !== "girafe") antennes(m, hx + .05, hy + .11, .08, .16, pc);
    patte(m, cx + L * .55, Y - .08, .14, .14, .34, pc); patte(m, cx, Y - .09, .17, .01, .38, pc); patte(m, cx - L * .55, Y - .08, .14, -.14, .34, pc);
  }
  const fiche_cole = r => { const c = pick(r, CARAPACES), sombre = r() < .5; return { c, c2: pick(r, [BLANC, "#F8D038", NOIR, "#E8603C", "#68E0C8"]), cors: r() < .5 ? c : nuance(c, pick(r, [.55, .75, 1.3])), tete: sombre ? "#3C2C38" : nuance(c, .72), pattes: sombre ? "#3C2C38" : nuance(c, .55), motif: pick(r, ["uni", "uni", "points", "raies", "damier", "bord"]), n: 2 + Math.floor(r() * 4), corne: pick(r, CORNES), long: rng(r, .34, .46), haut: rng(r, .19, .28), metal: r() < .2 }; };
  const COLEO = { c: "#8C5C38", c2: BLANC, cors: "#5C3C28", tete: "#3C2C38", pattes: "#3C2C38", motif: "uni", n: 4, corne: "aucune", long: .42, haut: .23, metal: false };
  const cole = f => posee((m, r) => coleoptere(m, { ...COLEO, ...(typeof f === "function" ? f(r) : f) }), { s: .95 });
  function cloporte(m, r) {
    const c = pick(r, ["#8C889C", "#A87C68", "#6C8498"]);
    for (let i = 0; i < 8; i++) { const x = -.45 + i * .11, k = Math.sin((i + 1.2) / 10 * Math.PI); m.peint(nuance(c, i % 2 ? 1.1 : .92), "uni").boule(x, .16 + k * .07, 0, .095, .1 + k * .16, .18 + k * .15, 14); }
    m.peint(c, "uni").boule(.45, .18, 0, .13, .13, .17, 12); oeil(m, .47, .2, .155, .065); antennes(m, .52, .26, .07, .2, NOIR, { bout: 0 });
    for (let i = 0; i < 6; i++) patte(m, -.32 + i * .13, .12, .16, .02, .3, nuance(c, .6), .028);
  }

  /* ── les abeilles : trapues, une fourrure au corselet, un abdomen à bandes ── */
  const ABEILLES = { miel: ["#F8B828", "#4C2C28", "#C8802C"], bourdon: ["#F8CC30", "#2C2030", "#F8CC30"], feu: ["#F86C28", "#2C2030", "#F8A040"], bleue: ["#48C4E8", "#2C2038", "#B8783C"], charpentiere: ["#3C5CC8", "#242048", "#3C74D8"], orchidee: ["#2CB878", "#147C70", "#38C8A0"], neige: ["#F4F0F0", "#3C3448", "#D8D0D8"], rose: ["#F880B0", "#5C2C58", "#F8B0C8"], cendre: ["#C8C0C8", "#4C4454", "#8C8494"] };
  function abeille(m, f) {
    const Y = .34, [a, b, fourrure] = ABEILLES[f.robe], g = f.gros;
    const A = [[-.5, .1], [-.41, .17], [-.31, .21], [-.2, .215], [-.1, .17]];
    A.forEach(([x, R], i) => m.peint(i % 2 ? b : a, f.poil ? "poil" : "uni").boule(x, Y - .02, 0, .085, R * g, R * g, 16));
    m.peint(b, "uni").membre([[-.55, Y - .02, 0, .024], [-.65, Y - .04, 0, .002]], 5);
    m.peint(fourrure, "poil").boule(.07, Y + .05, 0, .19, .18 * g, .18 * g, 16);
    m.peint(nuance(fourrure, 1.15), "poil"); for (let i = 0; i < (f.poil ? 22 : 10); i++) { const t = i * 2.39996, v = .2 + (i % 5) * .16, w = Math.sqrt(1 - v * v); m.boule(.07 + Math.cos(t) * w * .18, Y + .05 + v * .17 * g, Math.sin(t) * w * .17 * g, .04, .035, .04, 6); }
    m.peint(b, "uni").boule(.29, Y + .03, 0, .14, .15, .16, 16);
    oeil(m, .34, Y + .045, .135, .098, f.iris);
    antennes(m, .33, Y + .15, .05, .24, NOIR);
    m.peint(nuance(b, 1.3), "uni").membre([[.41, Y - .06, 0, .02], [.45, Y - .14, 0, .01]], 5);
    /* les ailes : deux paires ovales, translucides à nervures */
    const aile = (s, x, y, long, large, leve) => { const P = Array.from({ length: 12 }, (_, i) => { const t = i / 12 * TAU, u = (1 - Math.cos(t)) / 2, v = Math.sin(t) * large * (.45 + u * .55); return [x - u * long * .85 + v * .25, y + u * long * leve + v * .8, s * (.08 + u * long * .36)]; }); m.peint(f.aile, "uni", { vent: .6 }); for (let i = 1; i < 11; i++) voile(m, P[0], P[i], P[i + 1]); m.peint(nuance(f.aile, .6), "uni", { vent: .6 }); for (let i = 0; i < 12; i++) barre(m, P[i], P[(i + 1) % 12], .006, 3); [4, 6, 8].forEach(i => barre(m, P[0], P[i], .004, 3)); };
    [-1, 1].forEach(s => { aile(s, .08, Y + .19 * g, .56, .2, .42); aile(s, -.02, Y + .15 * g, .4, .13, .16); });
    patte(m, .14, Y - .12, .09, .07, .19, b, .032); patte(m, 0, Y - .13, .11, -.01, .22, b, .032); patte(m, -.16, Y - .13, .11, -.1, .22, b, .036);
    if (f.pollen) [-1, 1].forEach(s => m.peint("#F8D838", "poil").boule(-.23, .16, s * .24, .06, .07, .05, 9));
  }
  const fiche_abeille = r => ({ robe: pick(r, Object.keys(ABEILLES)), gros: rng(r, .88, 1.28), poil: r() < .55, pollen: r() < .35, aile: pick(r, ["#E4F4FF", "#E8D0B0", "#B8B0F0", "#F4E4F8"]), iris: pick(r, ["#F4E4A0", "#FFFFFF", "#A8F0E0"]) });
  const ruche = f => posee((m, r) => abeille(m, { gros: 1, poil: false, aile: "#E4F4FF", ...(typeof f === "function" ? f(r) : f) }), { y: .52, sur: "fleur" });

  /* ── les chenilles : dodues, un gros œil, et une parure ── */
  const PARURES = ["cornes", "fleurs", "fourrure", "piquants", "feuilles", "boucles", "oreilles", "plumeaux", "taches"];
  function chenille(m, f) {
    const n = f.n, { a, b, ventre } = f, segs = Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return { x: -.48 + t * .8, y: .2 + Math.sin(t * Math.PI) * .03, k: .15 + Math.sin(.4 + t * 2.4) * .045 }; });
    const T = { x: .42, y: .23, k: .2 };
    segs.forEach(({ x, y, k }, i) => { m.peint(i % 2 ? b : a, f.parure === "fourrure" ? "poil" : "uni").boule(x, y, 0, .085, k * 1.1, k, 16); m.peint(ventre, "uni").boule(x, .08, .0, .08, .06, k * .78, 10); [-1, 1].forEach(s => m.peint(nuance(ventre, .75), "uni").boule(x, .035, s * k * .6, .045, .04, .04, 7)); });
    m.peint(f.tete, "uni").boule(T.x, T.y, 0, .17, T.k * .98, T.k * .95, 18);
    oeil(m, T.x + .06, T.y - .01, .16, .085);
    m.peint("#F87890", "uni"); [-1, 1].forEach(s => m.boule(T.x + .13, T.y - .09, s * .12, .028, .02, .03, 7));
    const deco = f.deco, dos = i => segs[i].y + segs[i].k * 1.1;
    if (f.parure === "cornes") [-1, 1].forEach(s => m.peint(deco, "uni").membre([[T.x - .02, T.y + .17, s * .08, .03], [T.x - .03, T.y + .33, s * .14, .02], [T.x + .05, T.y + .4, s * .16, .012]], 6).boule(T.x + .05, T.y + .4, s * .16, .035, .035, .035, 7));
    else antennes(m, T.x, T.y + .16, .06, .13, NOIR, { bout: .032 });
    if (f.parure === "fleurs") segs.forEach((s, i) => { if (i % 2) return; for (let p = 0; p < 5; p++) m.peint(deco, "uni").boule(s.x + Math.cos(p / 5 * TAU) * .045, dos(i), Math.sin(p / 5 * TAU) * .045, .035, .016, .035, 6); m.peint("#F8D038", "uni").boule(s.x, dos(i) + .012, 0, .025, .022, .025, 6); });
    if (f.parure === "fourrure") segs.forEach((s, i) => { m.peint(i % 2 ? deco : nuance(a, 1.25), "poil"); for (let p = 0; p < 7; p++) { const u = -1.3 + p * .43; m.membre([[s.x, s.y + Math.cos(u) * s.k, Math.sin(u) * s.k * .9, .022], [s.x - .03, s.y + Math.cos(u) * (s.k + .09), Math.sin(u) * (s.k + .08), .002]], 4); } });
    if (f.parure === "piquants") segs.forEach((s, i) => [-.7, 0, .7].forEach(u => m.peint(deco, "uni").membre([[s.x, s.y + Math.cos(u) * s.k, Math.sin(u) * s.k, .028], [s.x - .03, s.y + Math.cos(u) * (s.k + .13), Math.sin(u) * (s.k + .11), .003]], 5)));
    if (f.parure === "feuilles") for (let i = 0; i < n - 1; i++) { const s = segs[i]; m.peint(nuance(deco, i % 2 ? 1.15 : .9), "uni", { vent: .2 }).dans({ x: s.x - .04, y: dos(i) + .02 + i * .012, rz: .55 }, q => { q.boule(0, 0, 0, .14, .022, .13, 8); barre(q.peint(nuance(deco, .6), "uni"), [-.12, .022, 0], [.11, .022, 0], .006, 3); }); }
    if (f.parure === "boucles") [2, n - 2].forEach(i => [-1, 1].forEach(s => m.peint(deco, "uni").membre(Array.from({ length: 10 }, (_, k) => { const u = k / 9 * 4.6, R = .09 * (1 - k / 14); return [segs[i].x - .02 + Math.sin(u) * R, dos(i) + .09 - Math.cos(u) * R, s * .07, .016]; }), 5)));
    if (f.parure === "oreilles") [-1, 1].forEach(s => { m.peint(deco, "uni").dans({ x: T.x - .06, y: T.y + .27, z: s * .11, rx: s * .35 }, q => { q.boule(0, 0, 0, .045, .13, .05, 9); q.peint("#F8B0C8", "uni").boule(.035, 0, 0, .015, .085, .028, 7); }); m.peint(deco, "uni").boule(segs[0].x - .11, segs[0].y + .04, 0, .07, .07, .07, 9); });
    if (f.parure === "plumeaux") segs.forEach((s, i) => { if (i % 2 === 0) return; m.peint(deco, "uni").membre([[s.x, dos(i) - .02, 0, .016], [s.x - .05, dos(i) + .14, 0, .012]], 5); for (let p = 0; p < 6; p++) { const u = p / 6 * TAU; m.boule(s.x - .055 + Math.cos(u) * .045, dos(i) + .15 + Math.sin(u) * .045, 0, .028, .028, .028, 6); } });
    if (f.parure === "taches") segs.forEach((s, i) => { m.peint(deco, "uni"); [-1, 1].forEach(z => m.boule(s.x, s.y + s.k * .45, z * s.k * .9, .035, .04, .02, 8)); m.boule(s.x, dos(i) - .005, 0, .035, .018, .045, 7); });
  }
  const fiche_chenille = r => { const [a, b, ventre] = pick(r, [["#8CC83C", "#A8D850", "#F89C40"], ["#F8A030", "#4C3428", "#E8C090"], ["#6C4430", "#885438", "#D89860"], ["#F0F4DC", "#A8C850", "#F8E8B0"], ["#E8503C", "#F87850", "#F8D8A0"], ["#58C0B0", "#78D8C0", "#F0F8D8"], ["#C878C8", "#E8A0D8", "#F8E0F0"]]); return { a, b, ventre, tete: r() < .35 ? "#5C3828" : a, deco: pick(r, ["#F8D038", "#F870A0", "#48C8D8", "#F8F0E0", "#E8603C", "#5CA848", "#9C6CD8"]), parure: pick(r, PARURES), n: 5 + Math.floor(r() * 3) }; };

  /* ── papillons de jour et de nuit : les ailes dressées, vues de profil ── */
  function papillon(m, f) {
    const Y = .3;
    const plan = (s, [x, y]) => [x, Y + .08 + y, s * (.05 + y * f.ouvert + Math.max(0, -x) * .05)];
    const aile = (s, contour, c, bord, ocelles) => {
      const pts = []; for (let i = 0; i < contour.length; i++) { const a = contour[i], b = contour[(i + 1) % contour.length], z = contour[(i + contour.length - 1) % contour.length], d = contour[(i + 2) % contour.length]; for (let k = 0; k < 3; k++) { const u = k / 3; pts.push([0, 1].map(n => .5 * (2 * a[n] + (b[n] - z[n]) * u + (2 * z[n] - 5 * a[n] + 4 * b[n] - d[n]) * u * u + (3 * a[n] - z[n] - 3 * b[n] + d[n]) * u * u * u))); } }
      const o = contour[0], vers = (p, k) => [o[0] + (p[0] - o[0]) * k, o[1] + (p[1] - o[1]) * k];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; m.peint(c, "uni", { vent: .2 }); voile(m, plan(s, o), plan(s, vers(a, .82)), plan(s, vers(b, .82))); m.peint(bord, "uni", { vent: .2 }); voile(m, plan(s, vers(a, .82)), plan(s, a), plan(s, b)); voile(m, plan(s, vers(a, .82)), plan(s, b), plan(s, vers(b, .82))); }
      for (const [x, y, k, col, coeur] of ocelles) { const p = plan(s, [x, y]); rouleau(m.peint(col, "uni", { vent: .2 }), p[0], p[1], p[2] + s * .004, k, .012, "z", 14); if (coeur) rouleau(m.peint(coeur, "uni", { vent: .2 }), p[0], p[1], p[2] + s * .01, k * .55, .012, "z", 12); }
    };
    for (const s of [-1, 1]) { aile(s, f.derriere, f.b, f.bord, f.o2); aile(s, f.devant, f.a, f.bord, f.o1); m.peint(f.nervure || f.bord, "uni"); if (f.nervures) for (const i of [2, 3, 4]) { const p = f.devant[i % f.devant.length]; barre(m, plan(s * 1.08, f.devant[0]), plan(s * 1.08, [p[0] * .9, p[1] * .9]), .006, 3); } }
    for (let i = 0; i < 4; i++) m.peint(i % 2 ? f.corps : nuance(f.corps, 1.2), "poil").boule(-.34 + i * .09, Y - .02 + i * .012, 0, .065, .06 + i * .012, .06 + i * .012, 12);
    m.peint(f.fourrure, "poil").boule(.07, Y + .05, 0, .13, .13, .12, 14);
    m.peint(f.corps, "uni").boule(.23, Y + .05, 0, .11, .11, .12, 14);
    oeil(m, .27, Y + .055, .1, .072);
    antennes(m, .27, Y + .14, .04, .34, f.corps, f.nuit ? { bout: 0, plume: true } : { bout: .032 });
    patte(m, .1, Y - .06, .06, .09, .17, NOIR, .018); patte(m, .02, Y - .07, .06, -.01, .19, NOIR, .018); patte(m, -.08, Y - .07, .06, -.1, .19, NOIR, .018);
  }
  const FORMES_AILE = {
    large: { devant: [[.08, 0], [.34, .36], [.26, .68], [-.06, .66], [-.16, .34]], derriere: [[.0, -.02], [-.2, .3], [-.46, .36], [-.5, .12], [-.28, -.06]] },
    pointe: { devant: [[.08, 0], [.36, .48], [.42, .78], [.04, .62], [-.14, .3]], derriere: [[.0, -.02], [-.18, .34], [-.48, .4], [-.4, .1], [-.2, -.04]] },
    queue: { devant: [[.08, 0], [.32, .42], [.2, .72], [-.14, .62], [-.18, .3]], derriere: [[.0, -.02], [-.24, .3], [-.48, .26], [-.66, -.06], [-.86, -.16], [-.5, -.02], [-.2, -.06]] },
    ronde: { devant: [[.08, 0], [.3, .34], [.16, .58], [-.14, .56], [-.2, .28]], derriere: [[.0, -.02], [-.22, .28], [-.46, .24], [-.44, -.04], [-.2, -.08]] }
  };
  const fiche_pap = r => {
    const [a, b, bord] = pick(r, [["#F8902C", "#F8A83C", "#2C2028"], ["#3CA0F0", "#68C8F8", "#1C2860"], ["#A8E078", "#C8EC90", "#F4F8E8"], ["#F888B8", "#F8E080", "#F8B8D0"], ["#E8503C", "#F89038", "#F8D890"], ["#B888E8", "#E0C0F8", "#4C2C70"], ["#F8F0E0", "#F8D858", "#5C4C48"], ["#48C0A0", "#88E0C8", "#14584C"]]);
    const F = FORMES_AILE[pick(r, Object.keys(FORMES_AILE))], nuit = r() < .45, o = pick(r, [NOIR, BLANC, "#F8D038", "#E8603C", "#5CD0F0"]);
    return { ...F, a, b, bord, nuit, corps: nuit ? nuance(a, .72) : "#3C2C40", fourrure: nuit ? nuance(a, 1.15) : "#5C4454", ouvert: rng(r, .22, .42), nervures: r() < .4,
      o1: [[.14, .42, rng(r, .045, .085), o, r() < .5 ? BLANC : NOIR], [-.01, .54, .03, o], [.1, .22, r() < .5 ? .028 : .001, o]], o2: [[-.28, .16, rng(r, .04, .09), o, r() < .6 ? NOIR : null]] };
  };
  const PAP = {
    monarque: { ...FORMES_AILE.pointe, a: "#F8902C", b: "#F8A83C", bord: "#2C2028", nervures: true, o1: [[.3, .68, .022, BLANC], [.18, .64, .02, BLANC], [.38, .6, .018, BLANC]], o2: [[-.4, .34, .018, BLANC], [-.46, .22, .018, BLANC]], corps: "#2C2028", fourrure: "#2C2028", ouvert: .3 },
    lune: { ...FORMES_AILE.queue, a: "#A8E078", b: "#B8E888", bord: "#F4F0D8", o1: [[.08, .44, .06, "#F8F0C0", "#5C8C58"]], o2: [[-.28, .14, .055, "#F8F0C0", "#5C8C58"]], corps: "#E8C8A0", fourrure: "#F8E8D0", ouvert: .26, nuit: true },
    erable: { ...FORMES_AILE.ronde, a: "#F890B8", b: "#F8E468", bord: "#F8B8D0", o1: [[.06, .3, .13, "#F8E468"]], o2: [[-.26, .1, .08, "#F8B0C0"]], corps: "#F8E468", fourrure: "#F8EC80", ouvert: .34, nuit: true },
    paon: { ...FORMES_AILE.large, a: "#D85C3C", b: "#E8823C", bord: "#F8D8A0", o1: [[.08, .46, .1, "#F8D858", "#2C2038"], [.1, .49, .025, BLANC]], o2: [[-.3, .18, .095, "#F8D858", "#2C2038"]], corps: "#6C4438", fourrure: "#C8946C", ouvert: .3, nuit: true }
  };
  const voltige = f => posee((m, r) => papillon(m, typeof f === "function" ? f(r) : f), { y: .5, sur: "fleur" });

  /* ── libellule, fourmi, sauterelle, mante, luciole ── */
  function libellule(m, r) {
    const c = pick(r, ["#28B4D8", "#48C068", "#F0544C", "#8C68E0", "#F8A828"]), Y = .34;
    for (let i = 0; i < 9; i++) m.peint(i % 2 ? c : nuance(c, .68), "uni").membre([[-.08 - i * .09, Y - i * .006, 0, .06 - i * .004], [-.165 - i * .09, Y - (i + 1) * .006, 0, .055 - i * .004]], 10);
    m.peint(nuance(c, .8), "uni").boule(.02, Y + .02, 0, .15, .12, .12, 14); m.peint(c, "uni").boule(.2, Y + .03, 0, .11, .11, .13, 14);
    oeil(m, .22, Y + .07, .1, .095); antennes(m, .26, Y + .12, .03, .11, NOIR, { bout: 0 });
    m.dans({ rx: 0 }, q => { for (const s of [-1, 1]) for (const [x, long, r0] of [[.08, .82, 0], [-.04, .7, -.16]]) { const P = Array.from({ length: 10 }, (_, i) => { const t = i / 10 * TAU, u = (1 - Math.cos(t)) / 2, v = Math.sin(t) * .1; return [x + r0 * u + v, Y + .1 + u * long * .42, s * (.05 + u * long * .85)]; }); q.peint("#E4F6FF", "uni", { vent: .5 }); for (let i = 1; i < 9; i++) voile(q, P[0], P[i], P[i + 1]); q.peint(c, "uni", { vent: .5 }); for (let i = 0; i < 10; i++) barre(q, P[i], P[(i + 1) % 10], .006, 3); barre(q, P[0], P[5], .005, 3); } });
    patte(m, .14, Y - .06, .06, .08, .16, NOIR, .018); patte(m, .04, Y - .07, .07, .0, .19, NOIR, .018); patte(m, -.07, Y - .07, .07, -.09, .18, NOIR, .018);
  }
  function fourmi(m, r) {
    const c = pick(r, ["#4C3448", "#B84830", "#8C5830"]), Y = .26;
    m.peint(c, "uni").boule(-.36, Y + .02, 0, .22, .18, .18, 16).boule(-.09, Y, 0, .06, .05, .05, 8).boule(.07, Y + .01, 0, .14, .1, .11, 12).boule(.34, Y + .09, 0, .18, .17, .18, 16);
    oeil(m, .39, Y + .1, .165, .085); antennes(m, .42, Y + .22, .06, .26, c);
    m.peint(nuance(c, .6), "uni"); [-1, 1].forEach(s => m.membre([[.48, Y + .02, s * .07, .028], [.58, Y - .02, s * .03, .006]], 5));
    patte(m, .16, Y - .05, .07, .12, .24, c, .032); patte(m, .04, Y - .06, .08, .0, .28, c, .032); patte(m, -.07, Y - .05, .07, -.13, .25, c, .032);
    m.peint("#7CC058", "uni").dans({ x: -.06, y: Y + .44, rz: .35 }, q => q.boule(0, 0, 0, .3, .022, .18, 10)); m.peint("#5C8C40", "uni").membre([[.3, Y + .1, 0, .014], [.12, Y + .38, 0, .012]], 5);
  }
  function sauterelle(m, r) {
    const c = pick(r, ["#84C040", "#A8C844", "#C89850"]), Y = .27;
    m.peint(c, "uni").membre([[-.52, Y - .02, 0, .04], [-.3, Y, 0, .13], [-.05, Y + .02, 0, .14]], 12).boule(.09, Y + .05, 0, .16, .15, .13, 14).boule(.3, Y + .09, 0, .15, .18, .14, 16);
    m.peint(nuance(c, 1.3), "uni").membre([[-.44, Y - .06, 0, .03], [-.05, Y - .07, 0, .08]], 8);
    oeil(m, .34, Y + .12, .13, .09); antennes(m, .33, Y + .26, .05, .48, nuance(c, .6), { bout: .018 });
    for (const s of [-1, 1]) { m.peint(c, "uni").membre([[-.08, Y, s * .13, .075], [-.34, Y + .34, s * .24, .035]], 9); m.peint(nuance(c, .75), "uni").membre([[-.34, Y + .34, s * .24, .028], [-.54, .03, s * .28, .022], [-.4, .022, s * .31, .02]], 7); m.peint(nuance(c, 1.12), "uni").membre([[.04, Y + .14, s * .04, .05], [-.4, Y + .12, s * .06, .045], [-.68, Y + .04, s * .06, .006]], 5, { plat: .35 }); }
    patte(m, .18, Y - .1, .09, .1, .22, nuance(c, .7), .03); patte(m, .02, Y - .1, .1, -.02, .25, nuance(c, .7), .03);
  }
  function mante(m, r) {
    const [c, c2] = pick(r, [["#78C04C", "#4C8C34"], ["#F8B0C8", "#F078A0"], ["#C8E080", "#F8F0A0"], ["#F4F0F0", "#F8A8C0"]]), Y = .3;
    m.peint(c, "uni").membre([[-.56, Y - .06, 0, .035], [-.3, Y - .01, 0, .13], [-.06, Y, 0, .08]], 12).membre([[-.06, Y, 0, .075], [.14, Y + .34, 0, .055]], 10);
    m.dans({ x: .18, y: Y + .46 }, q => { q.peint(c, "uni").loft([[-.1, .03, .04, .04], [.01, .11, .15], [.1, .08, .17], [.15, 0, 0]], 14); oeil(q, .05, .06, .14, .085); antennes(q, .05, .13, .05, .3, c2, { bout: 0 }); });
    for (const s of [-1, 1]) { m.peint(c2, "uni").membre([[.08, Y + .24, s * .06, .035], [.34, Y + .08, s * .15, .048], [.44, Y + .36, s * .13, .026], [.38, Y + .44, s * .12, .01]], 8); m.peint(c2, "uni").membre([[.0, Y + .08, s * .05, .05], [-.35, Y + .13, s * .1, .075], [-.66, Y + .04, s * .06, .008]], 5, { plat: .3 }); }
    patte(m, -.06, Y - .05, .07, .07, .25, c, .026); patte(m, -.28, Y - .06, .08, -.16, .28, c, .026);
  }
  function luciole(m, r) {
    abeille(m, { robe: "cendre", gros: .85, poil: false, aile: "#E4F4FF" });
    m.peint("#E8FF60", "lueur").boule(-.43, .33, 0, .18, .17, .17, 16);
    m.peint("#F8FF90", "lueur"); for (let i = 0; i < 9; i++) m.boule(rng(r, -.8, .6), rng(r, .1, .9), rng(r, -.5, .5), .018, .018, .018, 5);
  }

  /* « au hasard » : dix graines de suite parcourent les dix familles */
  function insecte_hasard(m, seed) {
    const F = [
      posee((q, r) => coleoptere(q, fiche_cole(r))), voltige(fiche_pap), posee((q, r) => abeille(q, fiche_abeille(r)), { y: .52, sur: "fleur" }), posee((q, r) => chenille(q, fiche_chenille(r))), posee(libellule, { y: .45 }),
      posee((q, r) => coleoptere(q, fiche_cole(r)), { y: .4, sur: "fleur" }), posee(fourmi), posee(sauterelle), posee(mante), posee(luciole, { y: .5 })];
    F[Math.abs(seed * 3) % F.length](m, seed);
  }
  ajoute("insectes", "Insectes -aurore-", [["insecte", "Insecte au hasard", insecte_hasard],
    ["coleo", "Coléoptère au hasard", posee((m, r) => coleoptere(m, fiche_cole(r)))],
    ["hercule", "Scarabée hercule", cole({ c: "#D89C3C", cors: "#3C2C38", corne: "hercule", motif: "points", c2: "#4C3428", n: 3, long: .4 })],
    ["scarabee", "Scarabée rhinocéros", cole(r => ({ c: pick(r, ["#A83C2C", "#2C8C6C", "#6C4430"]), cors: "#5C2C28", corne: "rhino", metal: true }))],
    ["cerf", "Lucane cerf-volant", cole(r => ({ c: pick(r, ["#4C3440", "#6C2C30", "#2C5C68"]), cors: "#2C2030", corne: "cerf", long: .45, haut: .19 }))],
    ["coccinelle", "Coccinelle", cole(r => ({ c: pick(r, ["#E8443C", "#E8443C", "#F89828", "#F8CC38"]), c2: "#34283C", cors: "#34283C", tete: "#34283C", motif: "points", n: 2 + Math.floor(r() * 4), long: .35, haut: .28 }))],
    ["bijou", "Bupreste bijou", cole({ c: "#48B878", c2: "#E8603C", cors: "#2C8C9C", tete: "#1C5C68", pattes: "#1C5C68", motif: "raies", metal: true, haut: .18, long: .46 })],
    ["tortue", "Chrysomèle tortue", cole({ c: "#2C94A4", c2: "#E8D858", cors: "#2C94A4", motif: "damier", haut: .26, long: .35 })],
    ["girafe", "Charançon girafe", cole({ c: "#D04438", cors: "#3C2430", tete: "#3C2430", corne: "girafe", long: .34, haut: .25 })],
    ["charancon", "Charançon", cole({ c: "#A87848", cors: "#8C6038", tete: "#8C6038", corne: "charancon", long: .33, haut: .25 })],
    ["longicorne", "Longicorne", cole({ c: "#68A4C4", c2: "#2C2838", cors: "#48809C", motif: "points", n: 3, corne: "longicorne", haut: .17, long: .46 })],
    ["cloporte", "Cloporte", posee(cloporte)],
    ["abeille", "Abeille au hasard", posee((m, r) => abeille(m, fiche_abeille(r)), { y: .52, sur: "fleur" })],
    ["miel", "Abeille à miel", ruche({ robe: "miel", pollen: true })], ["bourdon", "Bourdon", ruche({ robe: "bourdon", poil: true, gros: 1.28 })], ["charpentiere", "Abeille charpentière", ruche({ robe: "charpentiere", gros: 1.18, aile: "#B8B0F0" })],
    ["chenille", "Chenille au hasard", posee((m, r) => chenille(m, fiche_chenille(r)))],
    ["papillon", "Papillon au hasard", voltige(fiche_pap)], ["monarque", "Papillon monarque", voltige(PAP.monarque)], ["lune", "Papillon lune", voltige(PAP.lune)], ["erable", "Sphinx de l'érable", voltige(PAP.erable)], ["paon", "Paon de nuit", voltige(PAP.paon)],
    ["libellule", "Libellule", posee(libellule, { y: .45 })], ["fourmi", "Fourmi porteuse", posee(fourmi)], ["sauterelle", "Sauterelle", posee(sauterelle)], ["mante", "Mante", posee(mante)], ["luciole", "Luciole", posee(luciole, { y: .5 })]]);
})();
