/* ════ -aurore- : grenouilles, têtards et bêtes à antennes ════
   Grenouilles : une tête-corps ronde, des yeux qui dépassent, de longues pattes, et de quoi s'abriter ou porter.
   Bêtes à antennes : des petits quadrupèdes à collerette de fourrure, mi-peluches mi-insectes. */
(() => {
  const { TAU, pick, rng, nuance, ajoute, sol, rouleau } = Aurore;
  const NOIR = "#281C34";
  const voile = (m, a, b, c) => m.tri(a, b, c).tri(a, c, b);
  const boule = (m, c, x, y, z, rx, ry = rx, rz = rx, n = 12, mat = "uni") => m.peint(c, mat).boule(x, y, z, rx, ry, rz, n);
  /* un œil tourné vers +x */
  const oeil = (m, x, y, z, k, iris = "#F8D868") => { rouleau(m.peint(iris, "uni"), x, y, z, k, k * .5, "x", 14); rouleau(m.peint(NOIR, "uni"), x + k * .18, y, z, k * .72, k * .3, "x", 14); m.peint("#FFFFFF", "lueur").boule(x + k * .36, y + k * .28, z + k * .25, k * .06, k * .18, k * .18, 6); m.peint("#FFFFFF", "lueur").boule(x + k * .36, y - k * .25, z - k * .25, k * .05, k * .08, k * .08, 5); };
  const pre = (m, r, rx) => {
    sol(m, rx, rx * .85);
    if (m._sansMotte) return;
    for (let i = 0; i < 11; i++) { const a = r() * TAU, d = rng(r, .6, rx * .9), x = Math.sin(a) * d, z = Math.cos(a) * d * .8; m.peint("#6CA850", "brins", { vent: .5, net: 1 }).carte([x, 0, z], [Math.sin(a), 0, Math.cos(a)], .28, { h: rng(r, .14, .28), bas: 1 }); if (i % 3 === 0) { boule(m, pick(r, ["#F27BA8", "#F5DF4D", "#FAF9F6"]), x + .1, .06, z, .05, .03, .05, 7); } }
  };
  const feuille = (m, c, x, y, z, l, w, o = {}) => m.dans({ x, y, z, ...o }, q => { const P = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, co = Math.cos(a); return [co * l, co * co * l * .14, Math.sin(a) * w * (1 - Math.max(0, co) ** 3 * .6)]; }); for (let i = 0; i < 12; i++) { q.peint(i < 6 ? c : nuance(c, 1.12), "uni", { vent: .2 }); voile(q, [0, -l * .02, 0], P[i], P[(i + 1) % 12]); } q.peint(nuance(c, 1.4), "uni").membre([[-l * 1.2, 0, 0, .022], [0, -.004, 0, .012], [l * .9, l * .13, 0, .004]], 5); });
  const fleur = (m, c, x, y, z, R, o = {}) => m.dans({ x, y, z, ...o }, q => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; q.peint(nuance(c, i % 2 ? 1.1 : .95), "uni", { vent: .15 }).dans({ x: Math.cos(a) * R * .6, z: Math.sin(a) * R * .6, ry: -a, rz: -.25 }, v => v.boule(0, 0, 0, R * .48, R * .09, R * .26, 9)); } boule(q, "#F8B830", 0, R * .06, 0, R * .3, R * .18, R * .3, 10); });
  const champignon = (m, c, x, y, z, s, o = {}) => m.dans({ x, y, z, s, ...o }, q => { q.peint("#F4E8D0", "uni").tour([[.09, 0], [.065, .12], [.075, .24]], 10); q.peint("#E8D4B0", "uni").tour([[.05, .2], [.25, .21]], 14); q.peint(c, "uni").tour([[.27, .2], [.24, .28], [.15, .35], [.05, .38], [0, .382]], 14); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = .07 + (i % 3) * .06; boule(q, "#FFF6E4", Math.sin(a) * d, .375 - d * d * 2.3, Math.cos(a) * d, .03, .016, .03, 7); } });
  const baie = (m, c, x, y, z, k) => { for (let i = 0; i < 7; i++) { const a = i * 2.4, v = -.6 + i * .24, w = Math.sqrt(Math.max(0, 1 - v * v)); boule(m, nuance(c, i % 2 ? 1.18 : 1), x + Math.cos(a) * w * k, y + v * k, z + Math.sin(a) * w * k, k * .68, k * .68, k * .68, 8); } boule(m, "#5CA044", x, y + k * 1.35, z, k * .6, k * .16, k * .6, 8); };

  /* ════ les grenouilles ════ */
  const PEAUX = [["#78C840", "#F8FCC8", "#3C8C38"], ["#A8CC38", "#FFF4B8", "#5C8C2C"], ["#48B87C", "#E4FCE0", "#1C7860"], ["#F09840", "#FFF0C0", "#B85828"], ["#68A8E0", "#E8F8FF", "#3C68B0"], ["#E878A8", "#FFE8F0", "#A84878"]];
  const PORTS = ["ombrelle", "champignon", "fleur", "baies", "baton", "cape", "gland", "fraise", "rien"];
  function grenouille(m, f, r) {
    const [c, ventre, pattes] = f.peau, Y = .62, R = .3, porte = f.port;
    boule(m, c, 0, Y, 0, R, R * .92, R * 1.06, 18);
    boule(m, ventre, .1, Y - .08, 0, R * .74, R * .68, R * .82, 16);
    for (const s of [-1, 1]) {
      /* les yeux : deux dômes au sommet */
      boule(m, c, .06, Y + .24, s * .17, .14, .14, .14, 14); boule(m, f.fard, .13, Y + .25, s * .175, .095, .12, .12, 12);
      if (f.dort) m.peint(NOIR, "uni").membre([[.215, Y + .25, s * .11, .011], [.235, Y + .225, s * .175, .013], [.215, Y + .25, s * .24, .011]], 5); else oeil(m, .21, Y + .255, s * .175, .072, f.iris);
      boule(m, "#F890A0", R * .9, Y - .04, s * .21, .02, .035, .055, 8);
      /* les longues pattes arrière et les pieds palmés */
      const pied = [.1, .03, s * .24];
      m.peint(pattes, "uni").membre([[-.04, Y - .22, s * .13, .036], [-.14, .24, s * .27, .025], [...pied, .02]], 7);
      for (const d of [-.5, 0, .5]) m.peint(f.bouts, "uni").membre([[...pied, .02], [pied[0] + .13, .018, pied[2] + d * .16 + s * .02, .014]], 5).boule(pied[0] + .14, .02, pied[2] + d * .17 + s * .02, .022, .018, .022, 6);
    }
    m.peint(nuance(pattes, .7), "uni").membre([[R * .95, Y - .02, -.09, .008], [R * 1.01, Y - .06, 0, .01], [R * .95, Y - .02, .09, .008]], 5);
    const bras = (s, main) => { m.peint(pattes, "uni").membre([[.04, Y - .08, s * .27, .03], [(.04 + main[0]) / 2, Math.min(Y - .2, main[1]), s * (.38), .022], [...main, .017]], 6); for (const d of [-1, 0, 1]) boule(m, f.bouts, main[0] + .035, main[1] - .01, main[2] + d * .035, .022, .018, .018, 6); };
    if (porte === "ombrelle") { bras(-1, [.08, Y - .06, -.4]); bras(1, [.2, Y + .16, .34]); m.peint("#5C8C38", "uni").membre([[.2, Y + .1, .34, .018], [.12, Y + .44, .2, .016], [.0, Y + .62, .05, .015]], 6); feuille(m, f.accent2, 0, Y + .64, 0, .54, .42, { rx: .5, rz: .1 }); }
    else if (porte === "champignon") { bras(-1, [.14, Y - .18, -.34]); bras(1, [.14, Y - .18, .34]); champignon(m, f.accent, -.02, Y + .16, 0, 1.3); }
    else if (porte === "fleur") { bras(-1, [.12, Y - .2, -.36]); bras(1, [.12, Y - .2, .36]); fleur(m, f.accent, -.05, Y + .38, 0, .38, { rz: .2, rx: .25 }); m.peint("#5C8C38", "uni").membre([[-.03, Y + .38, 0, .03], [-.1, Y + .52, 0, .014]], 6); }
    else if (porte === "baies") { bras(-1, [-.12, Y + .06, -.35]); bras(1, [-.12, Y + .06, .35]); [[-.4, .04, 0, .15], [-.34, .26, -.17, .13], [-.34, .26, .17, .13], [-.48, .27, 0, .12], [-.32, .46, 0, .125], [-.46, .06, .17, .1]].forEach(([x, y, z, k], i) => baie(m, i % 2 ? f.accent : f.accent2b, x, Y + y, z, k)); m.peint("#C89858", "uni").membre([[-.3, Y - .06, -.22, .016], [.24, Y - .14, -.2, .014], [.3, Y - .16, 0, .014], [.24, Y - .14, .2, .014], [-.3, Y - .06, .22, .016]], 5); }
    else if (porte === "baton") { bras(-1, [.1, Y - .22, -.33]); bras(1, [.26, Y - .06, .36]); m.peint("#8C6038", "uni").membre([[.34, 0, .42, .02], [.28, Y - .1, .37, .026], [.18, Y + .36, .34, .02]], 6).membre([[.22, Y + .2, .35, .016], [.3, Y + .3, .38, .008]], 5); boule(m, "#C89858", -.32, Y + .06, 0, .18, .2, .22, 12); m.peint("#8C6038", "uni").membre([[-.32, Y + .24, 0, .05], [-.35, Y + .32, 0, .07]], 8); }
    else if (porte === "cape") { bras(-1, [.14, Y - .14, -.34]); bras(1, [.14, Y - .14, .34]); for (let i = 0; i < 7; i++) { const a = -1.35 + i * .45, haut = [-Math.cos(a) * .27, Y + .06, Math.sin(a) * .3], bas = [-Math.cos(a) * .66, .12 + (i % 2) * .1, Math.sin(a) * .68], g = [-Math.cos(a - .24) * .3, Y - .02, Math.sin(a - .24) * .34], d = [-Math.cos(a + .24) * .3, Y - .02, Math.sin(a + .24) * .34]; m.peint(nuance(f.accent, i % 2 ? 1.1 : .9), "uni", { vent: .4 }); voile(m, haut, g, bas); voile(m, haut, bas, d); } }
    else if (porte === "gland") { bras(-1, [.14, Y - .18, -.33]); bras(1, [.14, Y - .18, .33]); m.peint("#A87040", "uni").dans({ y: Y + .31, rz: .16 }, q => { q.tour([[.27, 0], [.25, .09], [.16, .17], [0, .2]], 14); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; boule(q, "#8C5830", Math.sin(a) * .24, .07 + (i % 2) * .04, Math.cos(a) * .24, .04, .035, .04, 6); } q.peint("#8C5830", "uni").membre([[0, .18, 0, .026], [-.03, .3, 0, .018]], 6); }); }
    else if (porte === "fraise") { bras(-1, [-.04, Y + .04, -.36]); bras(1, [-.04, Y + .04, .36]); m.peint("#E8404C", "uni").dans({ x: -.44, y: Y - .02, rz: .5, s: 1.4 }, q => { q.tour([[0, -.06], [.16, .04], [.24, .2], [.2, .34], [.08, .4], [0, .41]], 14); for (let i = 0; i < 16; i++) { const a = i * 2.4, t = .25 + (i % 4) * .18, k = .24 * (t < .6 ? .4 + t : 1); boule(q, "#F8E080", Math.sin(a) * k * .96, -.04 + t * .42, Math.cos(a) * k * .96, .016, .022, .016, 5); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; feuille(q, "#58A840", Math.sin(a) * .09, .4, Math.cos(a) * .09, .1, .05, { ry: a - Math.PI / 2 }); } }); }
    else { bras(-1, [.2, Y - .18, -.32]); bras(1, [.2, Y - .18, .32]); }
  }
  function tetard(m, f, r) {
    const Y = .52, corps = f.noir;
    boule(m, corps, .04, Y, 0, .28, .27, .29, 18);
    boule(m, nuance(corps, 1.5), .11, Y - .1, 0, .2, .15, .21, 14);
    const Q = Array.from({ length: 8 }, (_, i) => { const t = i / 7; return [-.2 - t * .55, Y - .04 + Math.sin(t * 5) * .08, 0, .1 * (1 - t) + .008]; });
    m.peint(corps, "uni", { vent: .3 }).membre(Q, 8, { plat: .6 });
    m.peint(f.queue, "uni", { vent: .4 }); for (let i = 1; i < 7; i++) for (const s of [-1, 1]) { voile(m, Q[i].slice(0, 3), [Q[i][0], Q[i][1] + s * (Q[i][3] + .09 * (1 - i / 8)), 0], [Q[i + 1][0], Q[i + 1][1] + s * (Q[i + 1][3] + .09 * (1 - (i + 1) / 8)), 0]); voile(m, Q[i].slice(0, 3), [Q[i + 1][0], Q[i + 1][1] + s * (Q[i + 1][3] + .09 * (1 - (i + 1) / 8)), 0], Q[i + 1].slice(0, 3)); }
    for (const s of [-1, 1]) {
      boule(m, f.fard, .2, Y + .07, s * .16, .1, .13, .12, 12);
      oeil(m, .29, Y + .075, s * .16, .072, f.iris);
      if (f.pattes) { m.peint(corps, "uni").membre([[.02, Y - .22, s * .14, .03], [.06, .14, s * .17, .018], [.08, .03, s * .18, .015]], 6); for (const d of [-1, 0, 1]) m.membre([[.08, .03, s * .18, .014], [.16, .018, s * .18 + d * .05, .009]], 4); }
    }
    boule(m, "#C8506C", .31, Y - .05, 0, .02, .025, .04, 8);
    m.peint("#E8FAFF", "verre"); for (let i = 0; i < 5; i++) { const k = rng(r, .02, .045); m.boule(rng(r, -.6, .6), rng(r, .85, 1.35), rng(r, -.35, .35), k, k, k, 7); }
  }
  const fiche_gren = r => ({ peau: pick(r, PEAUX), port: pick(r, PORTS), fard: pick(r, ["#F8A0A8", "#F8B890", "#F090B8", "#FFE0A0"]), iris: pick(r, ["#F8C848", "#E8883C", "#F8E078", "#C8E860"]), bouts: pick(r, ["#48B8D8", "#F8A038", "#F8E058", "#F87898"]), dort: r() < .12, accent: pick(r, ["#E8503C", "#F888B0", "#F8C830", "#A878E0", "#F87830"]), accent2: pick(r, ["#5CB448", "#88C440", "#3C9C60", "#C8802C"]), accent2b: pick(r, ["#5C58C8", "#A83C78", "#3C8CC8"]) });
  const mare = (dessine, { rx = 1.1, eau = false, vire = -.62 } = {}) => (m, seed) => {
    const r = DS.hasard(seed);
    if (eau) sol(m, rx, rx * .85, { c: "#68C4DC", t: "uni", bord: "#3C8CA8" }); else pre(m, r, rx);
    if (eau && !m._sansMotte) for (let i = 0; i < 3; i++) { const a = i * 2.2 + 1, x = Math.sin(a) * .7, z = Math.cos(a) * .55; feuille(m, "#5CAC48", x, .02, z, .22, .2, { ry: a }); if (i === 0) fleur(m, "#F8B0D0", x, .07, z, .12); }
    m.dans({ ry: vire }, q => dessine(q, r)); m.emprise = [rx * 2, rx * 1.7];
  };
  const NOIRS = ["#342C40", "#2C3848", "#3C3430"];
  const gren = port => mare((m, r) => grenouille(m, { ...fiche_gren(r), port }, r));
  const fiche_tet = (r, pattes) => ({ noir: pick(r, NOIRS), fard: pick(r, ["#F8A0A8", "#F8B890", "#F090B8"]), iris: pick(r, ["#F8C848", "#E8883C", "#C8E860"]), queue: pick(r, ["#A8B8C8", "#B8A8D0", "#98C8C0"]), pattes });
  ajoute("grenouilles", "Grenouilles -aurore-", [
    ["grenouille", "Grenouille au hasard", mare((m, r) => grenouille(m, fiche_gren(r), r))],
    ["gren_ombrelle", "Grenouille à la feuille", gren("ombrelle")], ["gren_champi", "Grenouille au champignon", gren("champignon")], ["gren_fleur", "Grenouille à la fleur", gren("fleur")], ["gren_baies", "Cueilleuse de baies", gren("baies")], ["gren_baton", "Grenouille en voyage", gren("baton")], ["gren_cape", "Grenouille à la cape", gren("cape")], ["gren_gland", "Grenouille au gland", gren("gland")], ["gren_fraise", "Porteuse de fraise", gren("fraise")],
    ["tetard", "Têtard au hasard", mare((m, r) => tetard(m, fiche_tet(r, false), r), { eau: true, vire: -.15 })], ["tetard_pattes", "Têtard à pattes", mare((m, r) => tetard(m, fiche_tet(r, true), r), { vire: -.25 })]]);

  /* ════ les bêtes à antennes ════ */
  const ROBES = {
    mousse: { poil: "#B4D060", clair: "#F4F0C8", fonce: "#5C8C38", accent: "#F89848", oeil: "#34283C" },
    prune: { poil: "#6C485C", clair: "#F0A0B0", fonce: "#3C2838", accent: "#F86C90", oeil: "#241828" },
    lagon: { poil: "#4CA89C", clair: "#F8ECD8", fonce: "#2C5878", accent: "#88D8B0", oeil: "#1C3868" },
    soleil: { poil: "#F8CC40", clair: "#FFF4CC", fonce: "#5C94B0", accent: "#F87C40", oeil: "#3C2C28" },
    praline: { poil: "#C89468", clair: "#F8E8CC", fonce: "#6C4430", accent: "#E8603C", oeil: "#3C2420" },
    lilas: { poil: "#B49CE0", clair: "#F8F0FF", fonce: "#5C4890", accent: "#F8A0C8", oeil: "#2C2048" },
    menthe: { poil: "#A8E0B0", clair: "#F8FCF0", fonce: "#3C8C78", accent: "#F888A8", oeil: "#6C2C68" }
  };
  const ANTENNES = ["plume", "massue", "cornes", "longues", "boules"];
  const DOS = ["ailes", "champignons", "carapace", "feuilles", "fleurs", "queue", "rien"];
  function bete(m, f, r) {
    const R = f.robe, { poil, clair, fonce, accent } = R;
    /* le corps et les quatre pattes, chaussées de sombre */
    boule(m, poil, -.16, .34, 0, .3, .21, .21, 16, "poil"); boule(m, clair, .02, .32, 0, .2, .2, .2, 14, "poil");
    for (const x of [-.34, .04]) for (const s of [-1, 1]) { m.peint(x > 0 ? clair : poil, "uni").membre([[x, .28, s * .11, .08], [x + .02, .09, s * .13, .062]], 10); boule(m, fonce, x + .045, .055, s * .13, .08, .055, .065, 10); for (const d of [-1, 0, 1]) boule(m, clair, x + .115, .045, s * .13 + d * .032, .018, .018, .016, 5); }
    for (let i = 0; i < 6; i++) { const a = i * 2.4; boule(m, fonce, -.24 + Math.cos(a) * .12, .46 + Math.sin(i) * .04, Math.sin(a) * .14, .055, .025, .045, 7); }
    /* la collerette de touffes */
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, y = .47 + Math.sin(a) * .2, z = Math.cos(a) * .23; m.peint(i % 2 ? clair : nuance(clair, .93), "poil").membre([[.1, y, z * .82, .075], [.02, y + Math.sin(a) * .09, z * 1.35, .004]], 5); }
    /* la tête */
    const hx = .24, hy = .6;
    boule(m, f.masque ? clair : poil, hx, hy, 0, .25, .24, .28, 18, "poil");
    if (f.masque) boule(m, poil, hx - .03, hy + .06, 0, .25, .22, .285, 16, "poil");
    for (const s of [-1, 1]) {
      if (f.gros) { boule(m, fonce, hx + .16, hy + .03, s * .17, .1, .13, .12, 14); oeil(m, hx + .24, hy + .035, s * .18, .092, nuance(R.oeil, 2.4)); }
      else oeil(m, hx + .23, hy + .02, s * .13, .068, clair);
      boule(m, accent, hx + .22, hy - .09, s * .17, .02, .03, .045, 8);
      m.peint(clair, "uni").membre([[hx + .2, hy - .07, s * .22, .045], [hx + .14, hy - .11, s * .34, .003]], 5);
    }
    boule(m, clair, hx + .22, hy - .1, 0, .07, .055, .11, 10); m.peint(fonce, "uni").membre([[hx + .29, hy - .09, -.04, .008], [hx + .295, hy - .115, 0, .01], [hx + .29, hy - .09, .04, .008]], 4); boule(m, fonce, hx + .3, hy - .065, 0, .015, .018, .03, 7);
    /* les antennes */
    for (const s of [-1, 1]) {
      const B = [hx, hy + .2, s * .12], au = (t, l = 1) => [B[0] - t * .06 * l, B[1] + t * .36 * l, B[2] + s * t * t * .22 * l];
      if (f.antennes === "plume") { m.peint(fonce, "uni").membre([0, .35, .7, 1].map(t => [...au(t), .018]), 6); for (let i = 1; i < 9; i++) { const t = i / 9, p = au(t), l = .11 * Math.sin(t * 2.7) + .02; m.peint(accent, "uni", { vent: .3 }); voile(m, p, [p[0] + l, p[1] + l * .3, p[2]], au(t + .1)); voile(m, p, au(t + .1), [p[0] - l, p[1] + l * .3, p[2]]); } }
      else if (f.antennes === "massue") { m.peint(fonce, "uni").membre([[...au(0), .025], [...au(.5), .025], [...au(1), .03]], 7); m.peint(nuance(fonce, 1.25), "uni").membre([[...au(.85), .04], [...au(1.25), .065], [...au(1.45), .02]], 9); }
      else if (f.antennes === "cornes") { m.peint(poil, "uni").membre([[...au(0), .06], [...au(.55), .048], [...au(.95), .042]], 8); for (const d of [-1, 1]) { m.peint(accent, "uni").membre([[...au(.9), .038], [au(1)[0], au(1)[1] + .09, au(1)[2] + d * .09, .016]], 7); } for (let i = 1; i < 4; i++) { const p = au(i * .24); boule(m, fonce, p[0], p[1], p[2], .058, .018, .058, 8); } }
      else if (f.antennes === "longues") { m.peint(fonce, "uni").membre(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [B[0] - t * t * .45, B[1] + Math.sin(t * 2.4) * .34, B[2] + s * t * .3, .022 * (1 - t * .55)]; }), 6); }
      else { m.peint(fonce, "uni").membre([[...au(0), .02], [...au(.6), .017], [...au(1), .015]], 6); const p = au(1); boule(m, accent, p[0], p[1] + .02, p[2], .06, .06, .06, 10, "poil"); }
    }
    /* ce qu'elle a sur le dos */
    const d = f.dos;
    if (d === "ailes") for (const s of [-1, 1]) for (const [long, haut, z] of [[.62, .5, .34], [.6, .16, .4]]) { const P = Array.from({ length: 12 }, (_, i) => { const t = i / 12 * TAU, u = (1 - Math.cos(t)) / 2, v = Math.sin(t) * .13 * (.4 + u * .6); return [-.08 - u * long + v * .4, .54 + u * haut + v, s * (.1 + u * z)]; }); m.peint("#E4F4FF", "uni", { vent: .5 }); for (let i = 1; i < 11; i++) voile(m, P[0], P[i], P[i + 1]); m.peint(fonce, "uni", { vent: .5 }); for (let i = 0; i < 12; i++) m.membre([[...P[i], .008], [...P[(i + 1) % 12], .008]], 3); }
    if (d === "champignons") { champignon(m, accent, -.26, .46, .06, 1.15, { rz: .18 }); champignon(m, accent, -.04, .5, -.13, .7, { rx: -.3 }); champignon(m, accent, -.42, .42, -.08, .75, { rz: .55 }); }
    if (d === "carapace") { boule(m, fonce, -.24, .46, 0, .3, .22, .24, 18); for (let i = 0; i < 4; i++) m.peint(nuance(fonce, 1.45), "uni").membre(Array.from({ length: 7 }, (_, k) => { const a = -1.35 + k * .45; return [-.44 + i * .13, .46 + Math.cos(a) * .22 * Math.sin((i + 1) / 5 * Math.PI), Math.sin(a) * .235 * Math.sin((i + 1.2) / 5.4 * Math.PI), .012]; }), 4); }
    if (d === "feuilles") for (const s of [-1, 1]) for (let i = 0; i < 2; i++) feuille(m, i ? nuance(accent, .9) : fonce, -.22 - i * .18, .56 - i * .06, s * (.14 + i * .02), .22, .1, { ry: s * (2.6 - i * .2), rz: .35 });
    if (d === "fleurs") [[-.08, .55, .05, .11], [-.28, .54, -.09, .13], [-.42, .46, .1, .09]].forEach(([x, y, z, k], i) => fleur(m, i % 2 ? clair : accent, x, y, z, k, { rx: z * 2 }));
    if (d === "queue" || d === "ailes" || d === "champignons") { const Q = [[-.44, .36, 0, .06], [-.6, .46, 0, .09], [-.68, .62, 0, .11], [-.66, .8, 0, .085], [-.58, .9, 0, .02]]; for (let i = 0; i < 4; i++) m.peint(i % 2 ? fonce : poil, "poil").membre([Q[i], Q[i + 1]], 10); }
    else boule(m, clair, -.47, .38, 0, .09, .09, .09, 10, "poil");
  }
  const fiche_bete = r => ({ robe: ROBES[pick(r, Object.keys(ROBES))], antennes: pick(r, ANTENNES), dos: pick(r, DOS), gros: r() < .6, masque: r() < .45 });
  const pose = f => (m, seed) => { const r = DS.hasard(seed); pre(m, r, 1.1); m.dans({ ry: -.3, s: 1.15 }, q => bete(q, typeof f === "function" ? f(r) : f, r)); m.emprise = [2.2, 1.9]; };
  const B = (robe, antennes, dos, gros, masque = false) => ({ robe: ROBES[robe], antennes, dos, gros, masque });
  ajoute("bestioles", "Bêtes à antennes -aurore-", [
    ["bete", "Bête à antennes au hasard", pose(fiche_bete)],
    ["bete_phalene", "Phalène-chaton", pose(B("prune", "plume", "fleurs", true, true))], ["bete_mante", "Mante-faon", pose(B("menthe", "massue", "feuilles", true))], ["bete_scarabee", "Scarabée-agneau", pose(B("lagon", "massue", "carapace", true, true))], ["bete_libellule", "Libellule-renardeau", pose(B("soleil", "boules", "ailes", true))], ["bete_champi", "Porte-champignons", pose(B("praline", "massue", "champignons", false, true))], ["bete_cerf", "Faon-chenille", pose(B("mousse", "cornes", "queue", false, true))], ["bete_nuage", "Bombyx-nuage", pose(B("lilas", "plume", "ailes", false))]]);
})();
