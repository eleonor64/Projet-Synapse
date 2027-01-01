/* ════ -aurore- : des étals qui changent ════
   Une structure (toit de toile, parasol, tente, tréteaux, tapis, camionnette), une marchandise et des couleurs. */
(() => {
  const { TAU, pick, rng, nuance, ajoute, paves, barre, anneau, rouleau } = Aurore;
  const TOILES = ["#E0484C", "#3C84C4", "#48A068", "#E89428", "#8C64C0", "#F07CA0", "#2C8C8C", "#D8B048"];
  const BOIS = ["#A87850", "#C0925E", "#8A6450", "#B88868"];
  const BLANC = "#F8F0E0";
  const pose = (m, f, x, y, z, s, ry = 0) => m.dans({ x, y, z, s, ry }, q => f(q));
  const cagette = (m, x, y, z, w, d, rx, bois) => m.dans({ x, y, z, rx }, q => { q.peint(bois, "bois", { e: 2 }).boite(0, 0, 0, w, .025, d); [-1, 1].forEach(s => q.boite(s * w / 2, 0, 0, .025, .09, d).boite(0, 0, s * d / 2, w, .09, .025)); });

  /* ── les marchandises : elles remplissent un plateau de largeur w, profondeur d, posé en (0, 0, 0) ── */
  const P = id => Aurore.produits[id][1];
  function garnis(m, r, ids, w, d, s = .5) {
    const n = ids.length, pas = w / n;
    ids.forEach((id, i) => { const x = -w / 2 + (i + .5) * pas; for (const dz of [-d / 4, d / 4]) for (const dx of [-pas / 4, pas / 4]) pose(m, P(id), x + dx, 0, dz, s * Math.min(1, pas / .42), rng(r, -.6, .6)); });
  }
  const choisis = (r, liste, n = 3) => [...liste].sort(() => r() - .5).slice(0, n);
  const coupelle = (m, x, z, c, mont = .13) => { m.peint("#C06F4C", "uni").dans({ x, z }, q => q.tour([[.07, 0], [.12, .07]], 10)); m.peint(c, "sable", { e: 3 }).dans({ x, z }, q => q.tour([[.112, .065], [.05, .065 + mont * .7], [0, .065 + mont]], 10)); };
  const GENRES = {
    fruits: { nom: "fruits", f: (m, r, w, d) => garnis(m, r, choisis(r, ["pomme", "orange", "poire", "citron", "raisin", "ananas", "banane", "cerises"]), w, d) },
    legumes: { nom: "légumes", f: (m, r, w, d) => garnis(m, r, choisis(r, ["tomates", "brocoli", "carottes", "poivrons", "aubergine", "salade", "champignons", "oignons", "patates"]), w, d) },
    boulanger: { nom: "pains", f: (m, r, w, d) => garnis(m, r, choisis(r, ["baguettes", "croissant", "pain_de_mie", "sandwich", "pizza"]), w, d, .46) },
    cremier: { nom: "crémerie", f: (m, r, w, d) => garnis(m, r, choisis(r, ["fromage", "oeufs", "yaourts", "beurre", "lait"]), w, d, .5) },
    charcutier: { nom: "charcuterie", f: (m, r, w, d) => garnis(m, r, choisis(r, ["saucisses", "jambon", "poulet", "steak", "saumon"]), w, d, .6) },
    traiteur: { nom: "plats à emporter", f: (m, r, w, d) => garnis(m, r, choisis(r, ["pizza", "lasagnes", "sushis", "nouilles", "bol_salade", "sandwich"]), w, d, .55) },
    epices: { nom: "épices", f: (m, r, w, d) => { const C = choisis(r, ["#E8542C", "#F8B820", "#C8382C", "#8C9C40", "#B87838", "#F8E0A0", "#6C4434", "#E88830"], 8); C.forEach((c, i) => coupelle(m, -w / 2 + .14 + (i % 4) * (w - .28) / 3, i < 4 ? -d / 4 : d / 4, c)); } },
    miel: { nom: "miel et confitures", f: (m, r, w, d) => { for (let i = 0; i < 14; i++) { const h = i < 8 ? 0 : .17, x = i < 8 ? -w / 2 + .11 + (i % 4) * (w - .22) / 3 : -w / 2 + .22 + (i - 8) * (w - .44) / 5, z = i < 4 ? d / 4 : -d / 4; pose(m, P("confiture"), x, h, z, .42); if (i % 3 === 0) m.peint("#F8B828", "verre").dans({ x, y: h, z }, q => q.tour([[.046, .01], [.05, .09]], 10)); } } },
    olives: { nom: "olives", f: (m, r, w, d) => { for (let i = 0; i < 6; i++) { const x = -w / 2 + .17 + (i % 3) * (w - .34) / 2, z = i < 3 ? -d / 4 : d / 4, c = pick(r, ["#8C9C38", "#3C2848", "#B4B848", "#6C3048"]); m.peint("#A87850", "bois").dans({ x, z }, q => q.tour([[.1, 0], [.135, .1]], 10)); for (let k = 0; k < 14; k++) { const a = k * 2.4, e = Math.sqrt(k / 14) * .095; m.peint(nuance(c, rng(r, .9, 1.15)), "uni").boule(x + Math.sin(a) * e, .1 + (1 - e / .1) * .045, z + Math.cos(a) * e, .026, .032, .026, 6); } } } },
    fleurs: { nom: "fleurs", f: (m, r, w, d) => { const T = choisis(r, ["tulipe", "marguerite", "rose", "lavande", "coquelicot", "jonquille", "bleuet"], 4); T.forEach((t, i) => { const x = -w / 2 + .17 + i * (w - .34) / 3; m.peint(pick(r, ["#7CA8C0", "#C06F4C", "#E8E4DC"]), "uni").dans({ x }, q => q.tour([[.09, 0], [.12, .2]], 10)); for (let k = 0; k < 11; k++) { const a = k * 2.4, e = Math.sqrt(k / 11) * .09; Aurore.fleur(m, r, t, x + Math.sin(a) * e, .15, Math.cos(a) * e, { s: .85 }); } }); } },
    tissus: { nom: "tissus", f: (m, r, w, d) => { for (let i = 0; i < 9; i++) { const c = TOILES[(i * 3 + Math.floor(r() * 8)) % 8], x = -w / 2 + .11 + (i % 5) * (w - .22) / 4, h = i < 5 ? .065 : .18; m.peint(c, "toile", { e: 3 }); rouleau(m, x + (i < 5 ? 0 : .08), h, 0, .065, d * .92, "z", 10); m.peint(BLANC, "uni"); rouleau(m, x + (i < 5 ? 0 : .08), h, 0, .022, d * .96, "z", 8); } } },
    poteries: { nom: "poteries", f: (m, r, w, d) => { for (let i = 0; i < 8; i++) { const x = -w / 2 + .14 + (i % 4) * (w - .28) / 3, z = i < 4 ? -d / 4 : d / 4; m.peint(pick(r, ["#C06F4C", "#5C8CB4", "#E8A860", "#48988C", "#E8E0D4", "#B4586C"]), "uni").dans({ x, z, s: rng(r, .75, 1.15) }, q => q.tour(pick(r, [[[.05, 0], [.1, .08], [.09, .15], [.045, .2], [.06, .25]], [[.07, 0], [.11, .05], [.12, .1]], [[.04, 0], [.08, .1], [.035, .22], [.045, .3]]]), 12)); } } }
  };

  /* ── les structures : elles dessinent le meuble et appellent `plateau` où poser la marchandise ── */
  const raye = (m, c, n, L, f) => { const e = L / n; for (let i = 0; i < n; i++) f(m.peint(i % 2 ? BLANC : c, "toile", { e: 2 }), -L / 2 + (i + .5) * e, e, i); };
  const table = (m, bois, w, y, d, z = 0) => { m.peint(bois, "bois", { e: 2 }).boite(0, y - .04, z, w, .045, d); for (const s of [-1, 1]) { barre(m, [s * (w / 2 - .08), y - .04, z - d / 2 + .08], [s * (w / 2 - .18), 0, z + d / 2 - .08], .022); barre(m, [s * (w / 2 - .08), y - .04, z + d / 2 - .08], [s * (w / 2 - .18), 0, z - d / 2 + .08], .022); } };
  const STRUCTURES = {
    baraque: (m, r, c, bois, plateau) => {
      m.peint(bois, "bois", { e: 2 }).boite(0, 0, 0, 1.5, .46, .64); m.boite(0, .46, .02, 1.6, .045, .74);
      raye(m, c, 7, 1.4, (q, x, e) => q.boite(x, .06, .33, e, .34, .015));
      m.peint(nuance(bois, .82), "bois"); [-1, 1].forEach(s => { m.boite(s * .75, .46, -.32, .06, 1.1, .06); m.boite(s * .75, .46, .32, .06, .88, .06); });
      raye(m, c, 8, 1.84, (q, x, e) => { q.dans({ x, y: 1.49, z: .03, rx: .3 }, v => v.boite(0, 0, 0, e, .035, .94)); q.dans({ x, y: 1.35, z: .48 }, v => { v.boite(0, 0, 0, e - .004, .07, .02); rouleau(v, 0, 0, 0, e / 2 - .004, .02, "z", 10); }); });
      plateau(0, .505, .04, 1.4, .56, .12);
    },
    parasol: (m, r, c, bois, plateau) => {
      table(m, bois, 1.5, .52, .7); m.peint("#D8D4E0", "metal"); barre(m, [0, 0, -.42], [0, 1.72, -.3], .022);
      m.dans({ y: 1.5, z: -.25, rx: .14 }, q => { for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + 1) / 10 * TAU, A = [Math.sin(a) * .95, 0, Math.cos(a) * .95], B = [Math.sin(b) * .95, 0, Math.cos(b) * .95], H = [0, .34, 0]; q.peint(i % 2 ? BLANC : c, "toile", { e: 2 }).tri(H, A, B).tri(H, B, A).quad(A, [A[0], -.09, A[2]], [B[0], -.09, B[2]], B).quad(B, [B[0], -.09, B[2]], [A[0], -.09, A[2]], A); } q.peint("#F8D048", "uni").boule(0, .38, 0, .045, .05, .045, 7); });
      plateau(0, .52, 0, 1.38, .62, 0);
    },
    tente: (m, r, c, bois, plateau) => {
      table(m, bois, 1.5, .52, .66, .1); m.peint(nuance(bois, .82), "bois"); for (const x of [-.86, .86]) for (const z of [-.5, .55]) m.boite(x, 0, z, .055, 1.25, .055);
      const H = [0, 1.95, .02], C = [[-.94, 1.25, -.57], [.94, 1.25, -.57], [.94, 1.25, .62], [-.94, 1.25, .62]];
      for (let i = 0; i < 4; i++) { const a = C[i], b = C[(i + 1) % 4], mil = [0, 1, 2].map(k => (a[k] + b[k]) / 2); m.peint(c, "toile", { e: 2 }).tri(H, a, mil).tri(H, mil, a); m.peint(BLANC, "toile", { e: 2 }).tri(H, mil, b).tri(H, b, mil); for (let k = 0; k < 6; k++) { const p = [0, 1, 2].map(n => a[n] + (b[n] - a[n]) * k / 6), q = [0, 1, 2].map(n => a[n] + (b[n] - a[n]) * (k + 1) / 6), bas = [(p[0] + q[0]) / 2, p[1] - .14, (p[2] + q[2]) / 2]; m.peint(k % 2 ? BLANC : c, "toile").tri(p, q, bas).tri(q, p, bas); } }
      barre(m.peint("#6C6070", "metal"), H, [0, 2.2, .02], .012); m.peint(c, "toile").tri([0, 2.2, .02], [0, 2.08, .02], [.24, 2.14, .02]).tri([0, 2.08, .02], [0, 2.2, .02], [.24, 2.14, .02]);
      plateau(0, .52, .1, 1.38, .58, 0);
    },
    treteaux: (m, r, c, bois, plateau) => {
      table(m, bois, 1.6, .46, .68); m.peint(c, "toile", { e: 3 }).boite(0, .462, 0, 1.52, .012, .66).boite(0, .24, .342, 1.52, .225, .012);
      for (const [x, h] of [[-1.02, .16], [1.04, .24]]) cagette(m, x, 0, .1, .36, h + .1, 0, bois);
      plateau(0, .475, 0, 1.4, .58, 0);
    },
    tapis: (m, r, c, bois, plateau) => {
      m.peint(c, "toile", { e: 3 }).boite(0, .005, .1, 1.75, .018, 1.05); m.peint(BLANC, "toile"); for (const z of [-.36, .56]) m.boite(0, .024, z, 1.65, .006, .06); for (let i = -8; i <= 8; i++) m.boite(i * .1, .008, .66, .03, .008, .08);
      m.peint("#B8885C", "toile", { e: 3 }).dans({ x: -.72, z: -.5 }, q => q.tour([[.15, 0], [.21, .26]], 12));
      plateau(0, .025, .12, 1.5, .72, 0);
    },
    camionnette: (m, r, c, bois, plateau) => {
      m.peint(c, "uni").boite(-.12, .2, -.38, 1.85, .38, .6).boite(-.4, .58, -.38, 1.28, .68, .6).boite(.6, .58, -.38, .46, .42, .6, { r: .05 });
      m.peint(BLANC, "uni").boite(-.4, 1.26, -.38, 1.36, .08, .68).boite(-.12, .34, -.075, 1.87, .07, .012);
      m.peint("#BCE4F4", "verre").boite(.62, .66, -.075, .32, .28, .012).boite(.835, .66, -.38, .012, .28, .46);
      m.peint("#34303C", "uni").boite(-.4, .68, -.075, 1.06, .46, .012);
      raye(m, c, 6, 1.18, (q, x, e) => q.dans({ x: x - .4, y: 1.18, z: .08, rx: .38 }, v => v.boite(0, 0, 0, e, .025, .42)));
      m.peint(bois, "bois", { e: 2 }).boite(-.4, .6, .06, 1.16, .045, .3);
      for (const x of [-.72, .6]) { m.peint("#34303C", "uni"); rouleau(m, x, .2, -.07, .19, .09, "z", 14); m.peint("#D8D4E0", "metal"); rouleau(m, x, .2, -.015, .085, .02, "z", 10); }
      m.peint("#FFF0A0", "lueur").boule(.82, .42, -.2, .02, .05, .06, 8);
      plateau(-.4, .645, .06, 1.08, .28, 0);
      cagette(m, -.5, .0, .42, .5, .34, 0, bois); cagette(m, .12, 0, .46, .5, .34, 0, bois);
      return [[-.5, .03, .42, .44, .28], [.12, .03, .46, .44, .28]];
    }
  };
  function etal(m, r, structure, genre) {
    const c = pick(r, TOILES), bois = pick(r, BOIS), G = GENRES[genre];
    const marchandise = (x, y, z, w, d, rx) => m.dans({ x, y, z, rx }, q => G.f(q, r, w, d));
    const autres = STRUCTURES[structure](m, r, c, bois, (x, y, z, w, d, rx) => marchandise(x, y, z, w, d, rx));
    for (const [x, y, z, w, d] of autres || []) marchandise(x, y, z, w, d, 0);
    /* un panneau peint et un panier au pied */
    if (structure !== "tapis" && r() < .7) m.dans({ x: pick(r, [-.98, .98]), z: .42, ry: rng(r, -.3, .3) }, q => { q.peint(bois, "bois").boite(0, 0, 0, .03, .34, .03); q.boite(0, .3, 0, .28, .2, .02); q.peint("#34303C", "uni").boite(0, .32, .012, .24, .16, .004); q.peint(BLANC, "uni").boite(-.03, .42, .016, .14, .018, .002).boite(.01, .37, .016, .16, .014, .002); });
  }
  const TOUTES = Object.keys(STRUCTURES), TOUS = Object.keys(GENRES);
  const seul = (structure, genre, k = 0) => (m, seed) => { const r = DS.hasard(seed + k * 97); paves(m, 1.4, 1.15); etal(m, r, structure || pick(r, TOUTES), genre || pick(r, TOUS)); m.emprise = [2.5, 2]; };

  /* la grande place : des étals tirés au sort autour d'une fontaine */
  function grande_place(m, seed) {
    const r = DS.hasard(seed);
    paves(m, 4.6, 4.1);
    const S = choisis(r, TOUTES.filter(s => s !== "camionnette"), 5), G = choisis(r, TOUS, 7);
    const places = [[-1.9, -2.3, 0], [0, -2.5, 0], [1.9, -2.3, 0], [-3.05, -.5, Math.PI / 2], [-3.05, 1.4, Math.PI / 2], [3.05, -.5, -Math.PI / 2]];
    places.forEach(([x, z, ry], i) => m.dans({ x, z, ry }, q => etal(q, r, S[i % S.length], G[i % G.length])));
    m.dans({ x: 2.7, z: 1.7, ry: -2.0, s: .95 }, q => etal(q, r, "camionnette", G[6]));
    m.peint("#BFB9B4", "blocs", { e: 2.4 }).tour([[.72, 0], [.72, .22], [.62, .24]], 18); m.peint("#6FC3CC", "eau").tour([[.62, .18], [0, .19]], 18);
    m.peint("#BFB9B4", "blocs", { e: 2.4 }).tour([[.13, .1], [.09, .62], [.3, .68], [.31, .74], [.26, .72]], 14); m.peint("#6FC3CC", "eau").tour([[.26, .71], [0, .72]], 14);
    m.peint("#BFE8F4", "verre"); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; m.membre([[0, .95, 0, .015], [Math.sin(a) * .18, .98, Math.cos(a) * .18, .018], [Math.sin(a) * .34, .74, Math.cos(a) * .34, .012], [Math.sin(a) * .45, .24, Math.cos(a) * .45, .006]], 5); }
    const T = choisis(r, TOILES, 3), mats = [[-3.6, -3.0], [3.6, -3.0], [3.5, 2.8], [-3.5, 2.8]];
    mats.forEach(([x, z]) => { m.peint("#8A6450", "bois").dans({ x, z }, q => q.tour([[.06, 0], [.04, 2.4]], 8)); m.peint("#FFD880", "lueur").boule(x, 2.46, z, .09, .11, .09, 8); });
    for (let k = 0; k < 3; k++) { const a = mats[k], b = mats[k + 1]; let p = [a[0], 2.35, a[1]]; for (let i = 1; i <= 20; i++) { const t = i / 20, q = [a[0] + (b[0] - a[0]) * t, 2.35 - Math.sin(t * Math.PI) * .3, a[1] + (b[1] - a[1]) * t], bas = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - .2, (p[2] + q[2]) / 2]; barre(m.peint("#55505C", "uni"), p, q, .008, 3); m.peint(T[i % 3], "toile").tri(p, q, bas).tri(q, p, bas); p = q; } }
    m.emprise = [8.4, 7.4];
  }

  const liste = [["etal_hasard", "Étal au hasard", seul()], ["grande_place", "Grande place au hasard", grande_place]];
  for (const [id, nom, s, g] of [["epices", "Marchand d'épices", "tente", "epices"], ["miel", "Étal de miel", "baraque", "miel"], ["olives", "Marchand d'olives", "parasol", "olives"], ["tissus", "Marchand de tissus", "tente", "tissus"], ["brocante", "Potier au tapis", "tapis", "poteries"], ["traiteur", "Camionnette du traiteur", "camionnette", "traiteur"], ["cremier", "Camionnette du crémier", "camionnette", "cremier"], ["fleuriste", "Fleuriste au parasol", "parasol", "fleurs"], ["maraicher", "Maraîcher sur tréteaux", "treteaux", "legumes"], ["verger", "Fruits sous la tente", "tente", "fruits"], ["charcutier", "Charcutier", "baraque", "charcutier"], ["fournil", "Boulanger au parasol", "parasol", "boulanger"]]) liste.push([id, nom, seul(s, g, liste.length)]);
  ajoute("marche", "Marché -aurore-", liste);
})();
