/* ════ -aurore- : tonneaux et murailles médiévales modulables ════
   Les murs se règlent en longueur (unités, mesurée le long du mur) et en arrondi (degrés : 0 = droit, ± = courbe d'un côté ou de l'autre).
   Le pivot est au milieu : deux modules de même réglage se raccordent bout à bout. */
(() => {
  const { TAU, pick, rng, nuance, ajoute, paves } = Aurore;
  const PIERRE = ["#C4BCB4", "#B4B0BC", "#D0C4B0", "#BCB4A8"], BOIS = ["#A87850", "#B88A60", "#8A6050", "#C89C6C"], FER = "#6C687C";

  /* ── tonneaux ── */
  /* un tonneau debout de rayon R et de hauteur H, posé en 0 */
  function tonneau(m, r, { R = .22, H = .55, c = pick(r, BOIS), ouvert = null } = {}) {
    const ventre = y => R * (.82 + .18 * Math.sin(y / H * Math.PI));
    const n = 8, profil = Array.from({ length: n + 1 }, (_, i) => [ventre(i / n * H), i / n * H]);
    m.peint(c, "bois", { e: 2 }).tour(profil, 14, { vif: 1, tours: 7, ferme: 0 });
    for (const y of [.07, .26, .74, .93]) m.peint(FER, "metal").tour([[ventre((y - .03) * H) + .008, (y - .03) * H], [ventre((y + .03) * H) + .008, (y + .03) * H]], 14, { vif: 1, ferme: 0 });
    const haut = ventre(H);
    m.peint(nuance(c, 1.12), "bois", { e: 1 }).tour([[haut, H - .005], [haut * .86, H], [haut * .84, H - .035]], 14, { vif: 1, ferme: 0 });
    m.peint(nuance(c, 1.05), "bois", { e: 1 }).tour([[ventre(0), .001], [ventre(0) * .86, .03], [0, .03]], 14, { vif: 1, ferme: 0 });
    if (ouvert) m.peint(ouvert.c, ouvert.t).tour([[haut * .86, H - .055], [0, H - .045]], 14, { ferme: 0 });
    else { m.peint(nuance(c, .95), "bois", { e: 1 }).tour([[haut * .86, H - .035], [0, H - .035]], 14, { ferme: 0 }); m.peint(nuance(c, .6), "bois").boite(haut * .45, H - .036, 0, .05, .012, .05); }
  }
  /* couché le long de x, son axe à la hauteur y */
  const couche = (m, r, o, x, y, z, ry = 0) => m.dans({ x, y, z, ry }, q => q.dans({ x: (o.H || .55) / 2, rz: Math.PI / 2 }, p => tonneau(p, r, o)));
  const chevalet = (m, x, z, l, c) => { m.peint(c, "bois", { e: 2 }); for (const s of [-1, 1]) { m.boite(x + s * l / 2, 0, z, .07, .1, .5); m.boite(x + s * l / 2, .08, z - .17, .07, .1, .08).boite(x + s * l / 2, .08, z + .17, .07, .1, .08); } m.boite(x, .02, z, l, .05, .06); };

  const debout = (m, seed) => { const r = DS.hasard(seed); tonneau(m, r, { R: rng(r, .2, .25), H: rng(r, .5, .62) }); m.emprise = [.8, .8]; };
  const chevalets = (m, seed) => { const r = DS.hasard(seed), c = pick(r, BOIS); chevalet(m, 0, 0, .36, nuance(c, .75)); couche(m, r, { c }, 0, .33, 0); m.peint("#C8A050", "metal").boite(.3, .24, 0, .08, .035, .035).boite(.33, .2, 0, .025, .06, .025); m.emprise = [1, .8]; };
  const plein = (quoi) => (m, seed) => {
    const r = DS.hasard(seed);
    const o = quoi === "eau" ? { ouvert: { c: "#6FC3CC", t: "eau" } } : { ouvert: { c: "#8A6050", t: "bois" } };
    tonneau(m, r, o);
    if (quoi === "pommes") for (let i = 0; i < 16; i++) { const a = i * 2.4, d = Math.sqrt(i / 16) * .14; m.peint(pick(r, ["#E0545C", "#E8784C", "#A8C858"]), "uni").boule(Math.cos(a) * d, .52 + (i < 5 ? .06 : .02), Math.sin(a) * d, .047, .045, .047, 7); }
    if (quoi === "epees") for (let i = 0; i < 4; i++) m.dans({ x: (i - 1.5) * .07, y: .5, z: (i % 2 - .5) * .1, rz: (i - 1.5) * -.14, rx: (i % 2 - .5) * .2 }, q => { q.peint("#BCC0CC", "metal").boite(0, -.2, 0, .035, .36, .012); q.peint("#C8A050", "metal").boite(0, .16, 0, .12, .025, .03); q.peint("#6A4638", "bois").boite(0, .18, 0, .025, .1, .025); q.peint("#C8A050", "metal").boule(0, .29, 0, .025, .025, .025, 6); });
    m.emprise = [.8, .8];
  };
  const pile = (m, seed) => { const r = DS.hasard(seed), c = pick(r, BOIS);
    for (const [y, zs] of [[.22, [-.44, 0, .44]], [.6, [-.22, .22]], [.98, [0]]]) zs.forEach(z => couche(m, r, { c: nuance(c, .9 + r() * .2) }, rng(r, -.02, .02), y, z));
    m.peint(nuance(c, .65), "bois", { e: 2 }); for (const s of [-1, 1]) m.boite(0, 0, s * .68, .5, .14, .07); m.emprise = [1.2, 1.8]; };
  const groupe = (m, seed) => { const r = DS.hasard(seed); m.dans({ x: -.26, z: -.1, ry: r() * 6 }, q => tonneau(q, r)); m.dans({ x: .24, z: -.16, ry: r() * 6 }, q => tonneau(q, r, { R: .2, H: .5 })); m.dans({ x: .02, z: .28, ry: r() * 6 }, q => tonneau(q, r, { R: .14, H: .34 })); couche(m, r, { R: .13, H: .32 }, .42, .13, .25, .6); m.emprise = [1.4, 1.2]; };

  /* ── murs modulables ── */
  /* le chemin du mur : s va de -L/2 à L/2, angle = ouverture totale de l'arc en radians */
  function chemin(L, deg) {
    const a = deg * Math.PI / 180, plat = Math.abs(a) < .01, R = plat ? 0 : L / a;
    const dz = plat ? 0 : R * (1 - Math.sin(a / 2) / (a / 2));   // l'arc reste centré sur le pivot
    return s => plat ? { x: s, z: 0, ry: 0 } : { x: R * Math.sin(s / R), z: R * (1 - Math.cos(s / R)) - dz, ry: -s / R };
  }
  /* pose f dans le repère du mur : x le long du mur, z vers son épaisseur */
  const sur = (m, P, s, f) => { const p = P(s); m.dans({ x: p.x, z: p.z, ry: p.ry }, f); };
  /* la longueur d'un bloc posé à la distance z de l'axe (les courbes écartent la face extérieure) */
  const etire = (L, deg, z) => 1 + Math.abs(z * deg * Math.PI / 180 / L);
  const assises = (m, r, P, L, deg, { h, e, c, y0 = 0, trou = () => false, haut = () => h }) => {
    const rangs = Math.max(1, Math.round((h - y0) / .14)), dy = (h - y0) / rangs, k = etire(L, deg, e / 2);
    for (let j = 0; j < rangs; j++) {
      const y = y0 + j * dy;
      for (let s = -L / 2, i = 0; s < L / 2 - .001; i++) {
        let l = i === 0 && j % 2 ? .14 : rng(r, .22, .34);
        l = Math.min(l, L / 2 - s); if (L / 2 - s - l < .1) l = L / 2 - s;
        const mi = s + l / 2;
        if (!trou(mi, y + dy / 2, l) && y + dy / 2 < haut(mi)) sur(m, P, mi, q => q.peint(nuance(c, .86 + r() * .26), "pierre").boite(0, y, 0, l * k - .008, dy - .008, e + rng(r, -.012, .012)));
        s += l;
      }
    }
  };
  const creneaux = (m, r, P, L, deg, y, e, c) => {
    const n = Math.max(1, Math.round(L / .34)), pas = L / n;
    for (const cote of [-1, 1]) for (let i = 0; i < n; i++) { const s = -L / 2 + (i + .5) * pas; sur(m, P, s, q => { q.peint(nuance(c, .9 + r() * .18), "pierre").boite(0, y, cote * (e / 2 - .045), pas * .56, .18, .09); q.peint(nuance(c, 1.12), "pierre").boite(0, y + .18, cote * (e / 2 - .045), pas * .62, .04, .12); }); }
  };
  /* une dalle continue au-dessus (ou au pied) du mur, coupée en petits tronçons pour suivre la courbe */
  const bandeau = (m, P, L, deg, y, h, e, c, t = "dallage") => {
    const n = Math.max(1, Math.ceil(L / .3), Math.ceil(Math.abs(deg) / 8)), pas = L / n, k = etire(L, deg, e / 2);
    for (let i = 0; i < n; i++) sur(m, P, -L / 2 + (i + .5) * pas, q => q.peint(c, t).boite(0, y, 0, pas * k + .004, h, e));
  };
  const LONG = { id: "longueur", nom: "Longueur", min: 1, max: 10, pas: .5, defaut: 3 }, ARC = { id: "arrondi", nom: "Arrondi (°)", min: -180, max: 180, pas: 5, defaut: 0 };
  function mur(dessin) {
    const fn = (m, seed, reg = {}) => {
      const r = DS.hasard(seed), L = +(reg.longueur ?? LONG.defaut), deg = +(reg.arrondi ?? ARC.defaut), P = chemin(L, deg), c = pick(r, PIERRE);
      dessin(m, r, P, L, deg, c);
      const a = P(-L / 2), b = P(L / 2), mi = P(0);
      m.emprise = [Math.abs(b.x - a.x) + .9, Math.abs(a.z - mi.z) + 1];
    };
    fn.reglages = [LONG, ARC];
    return fn;
  }

  const rempart = mur((m, r, P, L, deg, c) => {
    const h = 1.1, e = .42;
    bandeau(m, P, L, deg, 0, .12, e + .12, nuance(c, .8), "pierre");
    assises(m, r, P, L, deg, { h, e, c, y0: .12 });
    bandeau(m, P, L, deg, h, .07, e + .1, nuance(c, 1.08));
    creneaux(m, r, P, L, deg, h + .07, e + .1, c);
  });
  const muret = mur((m, r, P, L, deg, c) => {
    assises(m, r, P, L, deg, { h: .42, e: .2, c });
    bandeau(m, P, L, deg, .42, .06, .27, nuance(c, 1.1), "pierre");
  });
  const ruine = mur((m, r, P, L, deg, c) => {
    const ph = r() * 9, haut = s => .5 + .34 * Math.sin(s * 2.1 + ph) + .22 * Math.sin(s * 5.3 + ph * 2);
    assises(m, r, P, L, deg, { h: 1.1, e: .36, c, haut });
    for (let i = 0; i < L * 5; i++) sur(m, P, rng(r, -L / 2, L / 2), q => q.dans({ z: pick(r, [-1, 1]) * rng(r, .24, .45), ry: r() * 3, rz: rng(r, -.3, .3) }, p => p.peint(nuance(c, .8 + r() * .25), "pierre").boite(0, 0, 0, rng(r, .08, .18), rng(r, .04, .09), rng(r, .07, .13))));
    for (let i = 0; i < L * 3; i++) sur(m, P, rng(r, -L / 2, L / 2), q => q.peint(pick(r, ["#86BC78", "#A4CE88"]), "herbe").boule(0, .03, pick(r, [-1, 1]) * .22, .09, .07, .08, 6));
  });
  const porte = mur((m, r, P, L, deg, c) => {
    const h = 1.3, e = .46, demi = Math.min(.42, L / 2 - .2), arc = s => .72 + .3 * Math.sqrt(Math.max(0, 1 - (s / demi) ** 2));
    assises(m, r, P, L, deg, { h, e, c, trou: (s, y, l) => Math.abs(s) - l * .3 < demi && y < arc(Math.max(-demi, Math.min(demi, s))) });
    for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI, x = -Math.cos(a) * (demi + .03), y = .72 + Math.sin(a) * .31; sur(m, P, x, q => q.dans({ y, rz: Math.PI / 2 - a }, p => p.peint(nuance(c, 1.16), "pierre").boite(0, -.02, 0, .13, .13, e + .06))); }
    for (const s of [-1, 1]) sur(m, P, s * (demi + .05), q => q.peint(nuance(c, 1.1), "pierre").boite(0, 0, 0, .14, .74, e + .06));
    sur(m, P, 0, q => { const bois = pick(r, BOIS); for (let i = 0; i < 6; i++) { const x = -demi + (i + .5) * demi / 3; q.peint(nuance(bois, .85 + r() * .25), "bois", { e: 2 }).boite(x, 0, 0, demi / 3 - .008, arc(x) - .02, .08); } q.peint(FER, "metal"); for (const y of [.18, .6]) q.boite(0, y, 0, demi * 2, .045, .1); for (const x of [-.07, .07]) q.boule(x, .42, .06, .022, .022, .022, 6).boule(x, .42, -.06, .022, .022, .022, 6); });
    bandeau(m, P, L, deg, h, .07, e + .1, nuance(c, 1.08));
    creneaux(m, r, P, L, deg, h + .07, e + .1, c);
  });
  const palissade = mur((m, r, P, L, deg) => {
    const c = pick(r, BOIS), n = Math.max(2, Math.round(L / .14)), pas = L / n;
    for (let i = 0; i < n; i++) sur(m, P, -L / 2 + (i + .5) * pas, q => { const h = rng(r, .72, .86), R = pas * .52; q.peint(nuance(c, .82 + r() * .3), "ecorce").tour([[R, 0], [R, h]], 7, { ferme: 0 }); q.peint(nuance(c, 1.15), "bois").tour([[R, h], [0, h + .13]], 7, { ferme: 0 }); });
    for (const y of [.22, .58]) bandeau(m, P, L, deg, y, .07, .21, nuance(c, .65), "bois");
  });

  /* la tour qui ferme ou relie deux murs */
  const tour = (m, seed, reg = {}) => {
    const r = DS.hasard(seed), c = pick(r, PIERRE), R = +(reg.rayon ?? .55), H = +(reg.hauteur ?? 1.7);
    m.peint(nuance(c, .82), "pierre").tour([[R + .08, 0], [R + .02, .14]], 16, { vif: 1 });
    const rangs = Math.round((H - .14) / .15), dy = (H - .14) / rangs, n = Math.max(8, Math.round(R * TAU / .28));
    for (let j = 0; j < rangs; j++) for (let i = 0; i < n; i++) { const a = (i + (j % 2) / 2) / n * TAU; m.dans({ x: Math.sin(a) * (R - .08), z: Math.cos(a) * (R - .08), ry: a }, q => q.peint(nuance(c, .86 + r() * .26), "pierre").boite(0, .14 + j * dy, 0, TAU * R / n - .008, dy - .008, .16)); }
    m.peint(nuance(c, 1.08), "dallage").tour([[R + .1, H], [R + .1, H + .08], [0, H + .08]], 16, { vif: 1 });
    const nc = Math.max(6, Math.round(R * TAU / .36));
    for (let i = 0; i < nc; i++) { const a = i / nc * TAU; m.dans({ x: Math.sin(a) * (R + .05), z: Math.cos(a) * (R + .05), ry: a }, q => q.peint(nuance(c, .95), "pierre").boite(0, H + .08, 0, TAU * R / nc * .55, .2, .1)); }
    for (const a of [0, Math.PI]) m.dans({ x: Math.sin(a) * (R + .005), z: Math.cos(a) * (R + .005), ry: a }, q => q.peint("#3F3A52", "uni").boite(0, H * .55, 0, .06, .24, .02));
    m.emprise = [R * 2 + .8, R * 2 + .8];
  };
  tour.reglages = [{ id: "rayon", nom: "Rayon", min: .35, max: 1.2, pas: .05, defaut: .55 }, { id: "hauteur", nom: "Hauteur", min: .8, max: 3.5, pas: .1, defaut: 1.7 }];

  ajoute("medieval", "Médiéval -aurore-", [
    ["rempart", "Rempart crénelé", rempart], ["muret", "Muret de pierre", muret], ["mur_ruine", "Mur en ruine", ruine], ["mur_porte", "Mur avec porte", porte], ["palissade", "Palissade", palissade], ["tour_rempart", "Tour de rempart", tour],
    ["tonneau", "Tonneau", debout], ["tonneau_chevalets", "Tonneau sur chevalets", chevalets], ["tonneau_eau", "Tonneau d'eau", plein("eau")], ["tonneau_pommes", "Tonneau de pommes", plein("pommes")], ["tonneau_epees", "Tonneau d'épées", plein("epees")], ["tonneaux_groupe", "Groupe de tonneaux", groupe], ["tonneaux_pile", "Pile de tonneaux", pile],
  ]);
})();
