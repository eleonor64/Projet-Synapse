/* ════ -aurore- : les champs de légumes ════
   Une parcelle de terre en sillons ; chaque culture a sa silhouette (ce qui se voit hors de terre, et quelques légumes récoltés). */
(() => {
  const { TAU, pick, rng, nuance, ajoute, sol, anneau, barre } = Aurore;
  const VERT = "#4C9448", CLAIR = "#86C050";

  /* la parcelle : herbe, terre, et les sillons ; rend les positions de plantation */
  function parcelle(m, r, { rangs = 5, par = 6, W = 2.9, D = 2.4, cloture = true } = {}) {
    sol(m, W * .78, D * .8);
    m.peint("#8C5E44", "sable", { e: 1.6 }).boite(0, -.02, 0, W, .06, D);
    const P = [], dz = D / rangs;
    for (let j = 0; j < rangs; j++) {
      const z = -D / 2 + (j + .5) * dz;
      m.peint("#A4724C", "sable", { e: 1.6 }).dans({ z, y: .03, rz: Math.PI / 2 }, q => q.loft([[-W / 2 + .06, .001, dz * .34], [-W / 2 + .14, .085, dz * .36], [W / 2 - .14, .085, dz * .36], [W / 2 - .06, .001, dz * .34]], 8, { plan: 0 }));
      for (let i = 0; i < par; i++) P.push([-W / 2 + (i + .5) * W / par + rng(r, -.025, .025), .11, z + rng(r, -.015, .015), i, j]);
    }
    if (cloture) {
      const x = W / 2 + .16, z = D / 2 + .16;
      m.peint("#B08A68", "bois", { e: 2 });
      for (let a = -x; a <= x + .01; a += x / 5) { m.boite(a, 0, -z, .055, .34, .055); if (Math.abs(a) > x * .35) m.boite(a, 0, z, .055, .34, .055); }
      for (let a = -z; a <= z; a += z / 4) m.boite(-x, 0, a, .055, .34, .055).boite(x, 0, a, .055, .34, .055);
      for (const y of [.12, .25]) { m.boite(0, y, -z, x * 2, .03, .025).boite(-x, y, 0, .025, .03, z * 2).boite(x, y, 0, .025, .03, z * 2); [-1, 1].forEach(s => m.boite(s * x * .7, y, z, x * .62, .03, .025)); }
    }
    m.emprise = [W + .8, D + .8];
    return P;
  }
  /* des feuilles en bouquet, dressées et un peu ouvertes */
  const fanes = (m, r, x, y, z, h, c, n = 5, l = .07) => { for (let i = 0; i < n; i++) { const a = i * TAU / n + r(), dx = Math.sin(a) * h * .34, dz = Math.cos(a) * h * .34; m.peint(c, "uni", { vent: .3 }).membre([[x, y, z, .009], [x + dx * .5, y + h * .65, z + dz * .5, .007]], 4); m.peint(i % 2 ? c : nuance(c, 1.18), "uni", { vent: .45 }).dans({ x: x + dx * .75, y: y + h * .82, z: z + dz * .75, ry: a, rx: .7 }, q => q.boule(0, 0, 0, l * .55, .014, l, 5)); } };
  const panier = (m, r, x, z, legume) => { m.peint("#B8885C", "toile", { e: 3 }).dans({ x, z }, q => q.tour([[.14, 0], [.2, .2]], 12)); for (let i = 0; i < 8; i++) legume(m, x + Math.sin(i * 2.4) * .09 * (i < 6 ? 1 : .35), .21 + (i < 6 ? 0 : .06), z + Math.cos(i * 2.4) * .09 * (i < 6 ? 1 : .35), i); };
  const epouvantail = (m, r, x, z) => m.dans({ x, z, ry: rng(r, -.3, .3) }, q => {
    q.peint("#8A6450", "bois").boite(0, 0, 0, .055, .95, .055); barre(q, [-.38, .72, 0], [.38, .72, 0], .022);
    q.peint(pick(r, ["#C8484C", "#3C6CA8", "#8C64A8"]), "toile", { e: 3 }).boite(0, .42, 0, .25, .36, .14, { r: -.03 }).membre([[-.12, .73, 0, .065], [-.34, .69, 0, .045]], 7).membre([[.12, .73, 0, .065], [.34, .69, 0, .045]], 7);
    q.peint("#F0CC70", "brins"); [-1, 1].forEach(s => q.carte([s * .39, .62, .01], [0, 0, 1], .13, { h: .13 }));
    q.peint("#E8CCA0", "toile", { e: 4 }).boule(0, .94, 0, .115, .12, .11, 12);
    q.peint("#34303C", "uni"); [-1, 1].forEach(s => q.boule(s * .042, .96, .105, .016, .02, .008, 6)); barre(q, [-.035, .9, .108], [.035, .9, .108], .006, 3);
    q.peint("#D8B054", "toile", { e: 4 }).tour([[.22, 1.02], [.2, 1.04], [.1, 1.06], [.08, 1.16], [0, 1.19]], 14);
  });
  const arrosoir = (m, x, z) => m.dans({ x, z, ry: -.6 }, q => { q.peint("#6CA8B4", "metal").tour([[.1, 0], [.11, .2]], 12); barre(q, [.08, .06, 0], [.26, .22, 0], .018); q.boule(.28, .23, 0, .035, .035, .045, 8); anneau(q, -.1, .14, 0, .075, .012, 12, 4); });

  const champ = (dessine, recolte, opts, epou = true) => (m, seed, carre) => {
    const r = DS.hasard(seed);
    /* un carré du grand potager : la culture seule, en peu de gros pieds */
    if (carre) { const avant = m._sansMotte; m._sansMotte = true; parcelle(m, r, { W: 1.45, D: 1.2, rangs: 2, par: 3, cloture: false }).forEach(([x, y, z, i, j]) => m.dans({ x, y, z, s: 1.45 }, q => dessine(q, r, 0, 0, 0, i, j, seed))); m._sansMotte = avant; return; }
    const W = opts?.W ?? 2.9, D = opts?.D ?? 2.4, P = parcelle(m, r, opts);
    P.forEach(([x, y, z, i, j]) => dessine(m, r, x, y, z, i, j, seed));
    if (recolte) panier(m, r, W / 2 - .15, D / 2 + .34, (q, x, y, z, i) => recolte(q, r, x, y, z, i));
    if (epou) epouvantail(m, r, -W / 2 + .06, -D / 2 + .05);
    arrosoir(m, -W / 2 + .25, D / 2 + .36);
  };

  const carotte = (m, x, y, z, s = 1) => { m.peint("#F8842C", "uni").dans({ x, y, z, rx: 1.15, ry: x * 9 }, q => q.tour([[0, -.1 * s], [.032 * s, .03 * s], [.022 * s, .07 * s], [0, .075 * s]], 8)); };
  const carottes = champ((m, r, x, y, z) => { m.peint("#F8842C", "uni").boule(x, y + .01, z, .062, .055, .062, 7); fanes(m, r, x, y + .04, z, rng(r, .16, .22), "#5CA848", 5, .04); }, (m, r, x, y, z) => { carotte(m, x, y + .02, z, 1.2); fanes(m, r, x, y + .03, z - .05, .07, "#5CA848", 3, .025); }, { rangs: 4, par: 7 });
  const choux = champ((m, r, x, y, z, i, j) => {
    const violet = j === 2, k = violet ? "#8C5CA0" : "#7CB868", s = rng(r, .85, 1.12);
    m.peint(nuance(k, 1.2), "uni").boule(x, y + .085 * s, z, .095 * s, .095 * s, .095 * s, 10);
    for (let n = 0; n < 6; n++) { const a = n / 6 * TAU + r(); m.peint(n % 2 ? k : nuance(k, .86), "uni", { vent: .15 }).dans({ x: x + Math.sin(a) * .1 * s, y: y + .055, z: z + Math.cos(a) * .1 * s, ry: a, rx: -.75 }, q => q.boule(0, 0, 0, .085 * s, .016, .095 * s, 8)); }
  }, (m, r, x, y, z, i) => { m.peint(i % 3 ? "#A4D080" : "#9C6CB0", "uni").boule(x, y + .02, z, .078, .072, .078, 9); }, { rangs: 5, par: 7 });
  const tomates = champ((m, r, x, y, z) => {
    m.peint("#B08A68", "bois").boite(x, y - .05, z, .022, .62, .022);
    for (let k = 0; k < 4; k++) m.houppe(x + rng(r, -.03, .03), y + .1 + k * .13, z, .11, .09, .1, { c: "#3C8040", haut: "#90CC58", f: "feuillage", t: .75, n: 9, g: k + Math.round(x * 31) });
    for (let k = 0; k < 6; k++) { const a = k * 2.4; m.peint(k % 4 === 3 ? "#F8A030" : "#EC3C34", "uni").boule(x + Math.sin(a) * .105, y + .08 + k * .075, z + Math.cos(a) * .1, .037, .035, .037, 8); }
  }, (m, r, x, y, z) => { m.peint("#EC3C34", "uni").boule(x, y + .01, z, .06, .052, .06, 9); m.peint("#3C8040", "uni").boule(x, y + .065, z, .025, .008, .025, 5); }, { rangs: 4, par: 6 });
  const citrouilles = champ((m, r, x, y, z, i, j) => {
    const s = rng(r, .55, 1.15), k = pick(r, ["#F8902C", "#F8902C", "#F0B848", "#E86428", "#E8DCC0"]);
    for (let n = 0; n < 8; n++) { const a = n / 8 * TAU; m.peint(nuance(k, n % 2 ? .92 : 1.08), "uni").boule(x + Math.sin(a) * .075 * s, y + .095 * s, z + Math.cos(a) * .075 * s, .085 * s, .11 * s, .085 * s, 8); }
    m.peint("#6C8C40", "uni").membre([[x, y + .18 * s, z, .028 * s], [x + .025, y + .27 * s, z, .016 * s]], 6);
    for (let n = 0; n < 3; n++) { const a = r() * TAU, px = x + Math.sin(a) * .2, pz = z + Math.cos(a) * .17; m.peint("#5C9C48", "uni", { vent: .2 }).dans({ x: px, y: y + .05 + r() * .05, z: pz, ry: a, rx: r() * .4 - .2 }, q => q.boule(0, 0, 0, .09, .014, .1, 7)); m.peint("#4C8438", "uni").membre([[x, y + .02, z, .01], [px, y + .04, pz, .008]], 4); }
  }, null, { rangs: 3, par: 5 });
  const mais = champ((m, r, x, y, z) => {
    const h = rng(r, .72, .95);
    m.peint("#8CB44C", "stipe", { vent: .2 }).membre([[x, y - .05, z, .022], [x, y + h, z, .012]], 6);
    for (let k = 0; k < 5; k++) { const a = k * 2.5 + x * 7, s = Math.sin(a), c = Math.cos(a), b = y + .1 + k * h * .16; m.peint(k % 2 ? "#6CAC48" : "#88C454", "uni", { vent: .35 }).membre([[x, b, z, .024], [x + s * .13, b + .11, z + c * .13, .022], [x + s * .24, b + .05, z + c * .24, .003]], 4, { plat: .25 }); }
    m.peint("#F8D048", "uni").dans({ x: x + .04, y: y + h * .52, z: z + .02, rz: -.35 }, q => { q.tour([[.022, -.07], [.043, -.02], [.032, .07], [0, .1]], 8); q.peint("#A4CC60", "uni").tour([[.025, -.085], [.047, -.035], [.04, .01]], 8, { ferme: 0 }); });
    m.peint("#E8C870", "brins", { vent: .5, net: 1 }).carte([x, y + h + .06, z], [0, 0, 1], .15, { h: .15 });
  }, (m, r, x, y, z) => { m.peint("#F8D048", "uni").membre([[x - .06, y + .02, z, .03], [x + .06, y + .04, z, .02]], 7); m.peint("#A4CC60", "uni").membre([[x - .09, y + .01, z, .012], [x - .03, y + .02, z, .036]], 6); }, { rangs: 4, par: 8 });
  const salades = champ((m, r, x, y, z, i, j) => {
    const k = j % 2 ? "#B4DC68" : pick(r, ["#8CCC58", "#A8405C"]);
    for (let n = 0; n < 11; n++) { const a = n * 2.39996, d = .035 + n * .0075; m.peint(nuance(k, 1.2 - n * .035), "uni", { vent: .15 }).dans({ x: x + Math.sin(a) * d, y: y + .075 - n * .005, z: z + Math.cos(a) * d, ry: a, rx: -1.0 + n * .05 }, q => q.boule(0, 0, 0, .055, .012, .065, 6)); }
  }, null, { rangs: 5, par: 7 });
  const aubergines = champ((m, r, x, y, z, i, j) => {
    const poivron = j % 2;
    m.peint("#5C8C40", "uni").membre([[x, y - .03, z, .016], [x, y + .22, z, .01]], 5);
    m.houppe(x, y + .26, z, .15, .12, .14, { c: "#3C7444", haut: "#88C458", f: "feuillage", t: .72, n: 14, g: i * 7 + j });
    for (let k = 0; k < 3; k++) { const a = k * 2.2 + .5, px = x + Math.sin(a) * .13, pz = z + Math.cos(a) * .13; if (poivron) { const c = pick(r, ["#EC3C34", "#F8B828", "#58B048"]); m.peint(c, "uni").boule(px, y + .16, pz, .045, .052, .045, 9); } else m.peint("#6C3490", "uni").membre([[px, y + .21, pz, .02], [px + .01, y + .12, pz, .045], [px + .015, y + .07, pz, .032]], 8); m.peint("#5C8C40", "uni").boule(px, y + .21, pz, .024, .016, .024, 6); }
  }, (m, r, x, y, z, i) => { if (i % 2) m.peint("#6C3490", "uni").membre([[x - .06, y + .02, z, .022], [x + .02, y + .03, z, .048], [x + .06, y + .03, z, .03]], 8); else m.peint(pick(r, ["#EC3C34", "#F8B828", "#58B048"]), "uni").boule(x, y + .03, z, .055, .058, .055, 9); }, { rangs: 4, par: 6 });
  const poireaux_oignons = champ((m, r, x, y, z, i, j) => {
    if (j % 2) { m.peint(j === 3 ? "#B4487C" : "#E4B060", "uni").boule(x, y + .02, z, .055, .05, .055, 9); for (let k = 0; k < 4; k++) { const a = k * 1.7; m.peint("#5CA048", "uni", { vent: .3 }).membre([[x, y + .05, z, .014], [x + Math.sin(a) * .05, y + rng(r, .16, .24), z + Math.cos(a) * .05, .004]], 4); } }
    else { m.peint("#F4F8E4", "uni").membre([[x, y - .03, z, .028], [x, y + .09, z, .025]], 7); for (let k = 0; k < 5; k++) { const s = (k - 2) * .055; m.peint(k % 2 ? "#4C9460" : "#68AC6C", "uni", { vent: .35 }).membre([[x, y + .08, z, .018], [x + s * .6, y + .22, z, .016], [x + s * 1.7, y + .27 - Math.abs(s) * .4, z, .003]], 4, { plat: .4 }); } }
  }, (m, r, x, y, z, i) => { m.peint(i % 2 ? "#E4B060" : "#B4487C", "uni").boule(x, y + .02, z, .06, .055, .06, 9); m.peint("#C8B478", "uni").membre([[x, y + .07, z, .012], [x, y + .11, z, .002]], 4); }, { rangs: 4, par: 8 });
  function potager(m, seed) {
    const r = DS.hasard(seed);
    parcelle(m, r, { W: 5.0, D: 3.7, rangs: 1, par: 0 });
    m.peint("#CFC8BE", "dallage").boite(0, .005, 0, 4.9, .09, .26); [-.82, .82].forEach(x => m.boite(x, .012, 0, .2, .09, 3.6));
    [[carottes, -1.64, -.98], [choux, 0, -.98], [tomates, 1.64, -.98], [salades, -1.64, .98], [citrouilles, 0, .98], [aubergines, 1.64, .98]]
      .forEach(([f, x, z], k) => m.dans({ x, y: .05, z, s: .92 }, q => f(q, seed + k, true)));
    epouvantail(m, r, 2.35, 0); panier(m, r, -.4, 2.22, (q, x, y, z, i) => q.peint(["#F8842C", "#EC3C34", "#A4D080", "#6C3490"][i % 4], "uni").boule(x, y + .02, z, .065, .06, .065, 8)); arrosoir(m, .6, 2.2);
    m.emprise = [5.8, 4.8];
  }
  ajoute("champs", "Champs -aurore-", [["potager", "Grand potager", potager], ["carottes", "Champ de carottes", carottes], ["choux", "Champ de choux", choux], ["tomates", "Rangs de tomates", tomates], ["citrouilles", "Champ de citrouilles", citrouilles], ["mais", "Champ de maïs", mais], ["salades", "Champ de salades", salades], ["aubergines", "Aubergines et poivrons", aubergines], ["poireaux", "Poireaux et oignons", poireaux_oignons]]);
})();
