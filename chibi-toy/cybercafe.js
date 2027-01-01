/* ════ -aurore cybercafe- : tout le matériel d'un jeu de cybercafé, dans le style des chibis ════
   Mêmes aplats, mêmes ombres lavande, même échelle que les figurines (un chibi mesure environ 4 unités).
   Chaque objet : pivot au sol, face vers +z. Ce qu'on déplace ou qui bouge est une « partie » à son nom. */
window.ChibiCafe = (() => {
  const { Sculpteur, M } = ChibiMoteur, TAU = Math.PI * 2, PI = Math.PI;
  const OS_MAX = 48;

  /* la palette : tout le monde pioche ici, c'est ce qui tient l'ensemble */
  const C = { blanc: "#F6EEE2", creme: "#EDDABF", gris: "#CFC4C2", ardoise: "#A99598", nuit: "#806C78", rose: "#E7AAB0", corail: "#DF9484", rouge: "#CF8482",
    orange: "#E9B07E", jaune: "#EFD28A", vert: "#A3BF93", menthe: "#B4D3BC", sarcelle: "#89B5AE", bleu: "#A0B6D2", azur: "#BDD9E2", lilas: "#C0ACD0", violet: "#A892BC",
    bois: "#C4987A", boisf: "#A07C66", boisc: "#E0BC96", metal: "#C2B8C0", carton: "#CEA87F", cartonc: "#DEBC94", ecran: "#685868", cyan: "#ACDCCD", fluo: "#F0B8C8" };
  const GAIS = [C.rose, C.jaune, C.menthe, C.bleu, C.lilas, C.orange];

  const alea = g => { let a = (g * 2654435761) >>> 0 || 1; return () => { a ^= a << 13; a >>>= 0; a ^= a >> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; };
  const pose = p => p.m || M.chaine(M.t(p.x || 0, p.y || 0, p.z || 0), M.ry(p.ry || 0), M.rx(p.rx || 0), M.rz(p.rz || 0), M.s(Math.max(.001, (p.s ?? 1) * (p.sx ?? 1)), Math.max(.001, (p.s ?? 1) * (p.sy ?? 1)), Math.max(.001, (p.s ?? 1) * (p.sz ?? 1))));
  /* des clés [instant, { … }] : on glisse de l'une à l'autre */
  function cles(liste) {
    const defaut = k => k[0] === "s" ? 1 : 0, noms = [...new Set(liste.flatMap(l => Object.keys(l[1])))];
    return t => {
      let i = 0; while (i < liste.length - 2 && t >= liste[i + 1][0]) i++;
      const [a, A] = liste[i], [b, B] = liste[i + 1] || liste[i], k = Math.max(0, Math.min(1, (t - a) / (b - a || 1))), d = k * k * (3 - 2 * k);
      return Object.fromEntries(noms.map(n => { const u = n in A ? A[n] : defaut(n), v = n in B ? B[n] : defaut(n); return [n, u + (v - u) * d]; }));
    };
  }

  /* ── le petit établi : des volumes de jouet posés sur le sculpteur des chibis ── */
  function etabli(graine) {
    const S = new Sculpteur(); S.grain = .3; S.detail = 1; S.nu = 0;
    const parties = [{ nom: "decor", base: M.id(), place: null }], lueurs = new Set();
    let duree = 0, dedans = false;
    const q = { S, parties, lueurs, r: alea(graine), get duree() { return duree; } };
    q.pick = a => a[Math.floor(q.r() * a.length)];
    q.a = (x, y, z, f, o = {}) => { S.dans(pose({ x, y, z, ...o }), () => f(q)); return q; };
    /* une partie : un nœud à part dans le .glb ; « place(t) » l'anime, « d » est la durée de la boucle */
    q.partie = (nom, f, { place = null, d = 0 } = {}) => {
      if (d) duree = Math.max(duree, d);
      if (dedans || parties.length >= OS_MAX) { S.dans(pose(place ? place(0) : {}), () => f(q)); return q; }
      const k = parties.length, base = S.mat;
      parties.push({ nom, base, place });
      dedans = true; S.surOs(k, () => f(q)); dedans = false;
      return q;
    };
    q.tri = (a, b, c, col) => { S.tri(a, b, c, col); return q; };
    q.quad = (a, b, c, d, col) => { S.quad(a, b, c, d, col); return q; };
    /* ce qui brille (écrans, voyants, néons) : sans ombre dans l'export */
    q.lueur = f => { const a = S.pos.length / 9; f(q); for (let i = a; i < S.pos.length / 9; i++) lueurs.add(i); return q; };
    /* un pavé tout en rondeurs, posé en y : coins en arc, arêtes à deux pans */
    q.bloc = (x, y, z, l, h, p, col, b = Math.min(l, h, p) * .28) => {
      b = Math.min(b, l * .45, h * .45, p * .45);
      const fin = b < .012, coins = [[1, -1, -PI / 2], [1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI]];
      const anneau = (yy, i) => {
        const a = l / 2 - i, c = p / 2 - i, k = Math.max(.001, b * 1.5 - i);
        return coins.flatMap(([u, v, d]) => (fin ? [0, 1] : [0, .5, 1]).map(t => { const g = d + t * PI / 2, kk = Math.min(k, a, c); return [x + u * (a - kk) + Math.cos(g) * kk, yy, z + v * (c - kk) + Math.sin(g) * kk]; }));
      };
      const bords = fin ? [[0, b * .5], [h - b, 0], [h, b]] : [[0, b], [b * .3, b * .3], [b, 0], [h - b, 0], [h - b * .3, b * .3], [h, b]];
      S.peau(bords.map(([yy, i]) => anneau(y + yy, i)), col, { o: { uni: 1 } });
      return q;
    };
    q.cyl = (x, y, z, r, h, col, n = 12, { r2 = r, b = Math.min(r, h) * .24 } = {}) => {
      n = r > .07 ? Math.max(n, 16) : n;
      const e = v => Math.max(.001, v);
      S.tour([[y + h, e(r2 - b), e(r2 - b), z, x], [y + h - b * .3, e(r2 - b * .3), e(r2 - b * .3), z, x], [y + h - b, r2, r2, z, x], [y + b, r, r, z, x], [y + b * .3, e(r - b * .3), e(r - b * .3), z, x], [y, e(r - b), e(r - b), z, x]], n, col, { o: { uni: 1 } });
      return q;
    };
    q.boule = (x, y, z, rx, col, ry = rx, rz = rx) => { S.boule(x, y, z, rx, ry, rz, col, { n: rx > .2 ? 12 : 8, m: rx > .2 ? 8 : 5 }); return q; };
    q.tube = (pts, r, col, n = 6) => { S.tube(pts.map(p => [...p, r]), n, col, { o: { uni: 1 } }); return q; };
    /* un disque ou un cylindre couché, face à nous */
    q.disque = (x, y, z, r, ep, col, n = 14) => { S.dans(pose({ x, y, z, rx: PI / 2 }), () => q.cyl(0, -ep / 2, 0, r, ep, col, n)); return q; };
    q.anneau = (x, y, z, R, r, col, n = 16) => q.tube(Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * TAU) * R, y + Math.sin(i / n * TAU) * R, z]), r, col, 5);
    /* des lettres en petits cubes, centrées sur x */
    q.texte = (mot, x, y, z, t, col) => {
      const px = t / 5, large = mot.length * 4 * px - px;
      [...mot].forEach((c, i) => (POLICE[c] || "").split("").forEach((v, j) => { if (v === "1") q.bloc(x - large / 2 + i * 4 * px + (j % 3) * px + px / 2, y + (4 - (j / 3 | 0)) * px, z, px * 1.02, px * 1.02, px * .8, col, 0); }));
      return q;
    };
    return q;
  }
  const POLICE = Object.fromEntries("A:010101111101101 B:110101110101110 C:011100100100011 D:110101101101110 E:111100110100111 F:111100110100100 G:011100101101011 H:101101111101101 I:111010010010111 L:100100100100111 M:101111111101101 N:110101101101101 O:010101101101010 P:110101110100100 R:110101110101101 S:011100010001110 T:111010010010010 U:101101101101111 V:101101101101010 Y:101101010010010 Z:111001010100111 0:010101101101010 1:010110010010111 2:110001010100111 3:111001111001111 4:101101111001001 5:111100111001111 6:111100111101111 7:111001001001001 8:111101111101111 9:111101111001111 $:011110010011110 !:010010010000010".split(" ").map(s => s.split(":")));

  /* ═══════════ le catalogue ═══════════ */
  const CATALOG = {};
  const OBJETS = {};
  function cat(cle, nom, liste) {
    CATALOG[cle] = { nom: nom + " -aurore cybercafe-", items: liste.map(([id, n, f]) => { OBJETS[id] = f; return { id, nom: n, f }; }) };
  }
  const pieds4 = (q, l, p, h, col, r = .055) => { for (const a of [-1, 1]) for (const b of [-1, 1]) q.cyl(a * (l / 2 - r * 1.6), 0, b * (p / 2 - r * 1.6), r, h, col, 8); };

  /* ── les petites douceurs ── */
  const succulente = (q, col = C.rose) => { q.cyl(0, 0, 0, .09, .13, col, 14, { r2: .115 }); q.cyl(0, .12, 0, .095, .015, C.boisf, 12); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; q.boule(Math.cos(a) * .058, .16, Math.sin(a) * .058, .045, i % 2 ? C.vert : C.menthe, .055, .045); } q.boule(0, .19, 0, .05, C.menthe, .065, .05); };
  const mug = (q, col = C.lilas) => { q.cyl(0, 0, 0, .085, .15, col, 14); q.cyl(0, .14, 0, .07, .014, C.boisf, 12); q.anneau(.1, .075, 0, .045, .016, col, 10); };
  const coeur = (q, x, y, z, r, col) => { for (const s of [-1, 1]) q.disque(x + s * r * .48, y + r * .3, z, r * .58, .012, col, 12); q.tri([x - r, y + r * .12, z + .006], [x, y - r * .85, z + .006], [x + r, y + r * .12, z + .006], col); };
  const coussin = (q, col = C.rose) => { q.bloc(0, 0, 0, .46, .36, .15, col, .07); coeur(q, 0, .17, .08, .07, C.blanc); };
  const guirlande = (q, x0, x1, y, z, n = 12) => { const P = t => [x0 + (x1 - x0) * t, y - Math.sin(t * PI * 3) ** 2 * .16, z]; q.tube(Array.from({ length: 31 }, (_, i) => P(i / 30)), .012, C.nuit, 4); q.lueur(() => { for (let i = 0; i < n; i++) { const p = P((i + .5) / n); q.boule(p[0], p[1] - .06, p[2], .05, [C.jaune, C.fluo, C.cyan][i % 3], .065, .05); } }); };
  const tapisRond = (q, r, col, bord = C.blanc) => { q.cyl(0, 0, 0, r, .016, bord, 28, { b: .005 }); q.cyl(0, .006, 0, r * .86, .018, col, 28, { b: .005 }); q.cyl(0, .012, 0, r * .42, .018, bord, 20, { b: .005 }); q.cyl(0, .018, 0, r * .3, .018, col, 20, { b: .005 }); };

  /* ── 1. les postes de jeu ── */
  const HAUT = 1.0;   // dessus des bureaux
  const bureauSimple = q => { pieds4(q, 2.1, 1.05, .9, C.metal); q.bloc(0, .88, 0, 2.2, .12, 1.15, C.boisc); };
  const bureauGamer = q => {
    for (const x of [-.98, .98]) { q.bloc(x, 0, 0, .14, .1, 1.05, C.blanc); q.tube([[x, .08, -.15], [x * .96, .9, -.1]], .075, C.blanc, 12); }
    q.bloc(0, .87, 0, 2.3, .13, 1.15, C.boisc, .055);
    q.lueur(() => q.bloc(0, .875, .555, 1.9, .03, .03, C.fluo, .012));
    q.tube([[-.95, .55, -.14], [.95, .55, -.14]], .045, C.blanc, 10);
  };
  const bureauAngle = q => { q.bloc(-.35, .88, -.1, 2.6, .12, 1.0, C.bois); q.bloc(.45, .88, .85, 1.0, .12, .95, C.bois); for (const [x, z] of [[-1.55, -.5], [-1.55, .3], [.85, -.5], [.85, 1.2], [.05, 1.2]]) q.cyl(x, 0, z, .06, .9, C.boisf, 8); };
  const comptoir = q => { q.bloc(0, 0, 0, 2.6, 1.15, .9, C.sarcelle); q.bloc(0, 1.15, 0, 2.8, .14, 1.05, C.boisc); for (let i = 0; i < 5; i++) q.bloc(-.96 + i * .48, .12, .46, .34, .9, .04, C.menthe); };

  const chaisePlastique = q => { pieds4(q, .85, .8, .45, C.gris); q.bloc(0, .42, 0, .88, .11, .82, C.azur); q.a(0, .5, -.38, () => q.bloc(0, 0, 0, .84, .85, .1, C.azur), { rx: -.1 }); };
  const chaiseBureau = (q, col = C.menthe) => {
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; q.tube([[0, .14, 0], [Math.sin(a) * .45, .1, Math.cos(a) * .45]], .045, C.blanc, 10); q.boule(Math.sin(a) * .45, .065, Math.cos(a) * .45, .068, C.ardoise); }
    q.cyl(0, .12, 0, .08, .3, C.metal, 8); q.bloc(0, .4, 0, .88, .16, .82, col);
    q.a(0, .52, -.4, () => { q.bloc(0, .1, 0, .76, .9, .15, col); }, { rx: -.1 });
    for (const s of [-1, 1]) { q.tube([[s * .46, .48, -.05], [s * .48, .8, -.05]], .045, C.blanc, 10); q.bloc(s * .48, .78, .02, .14, .09, .5, C.creme); }
  };
  const chaiseGamer = (q, col = C.lilas) => {
    chaiseBureau(q, col);
    q.a(0, .52, -.41, () => {
      q.bloc(0, .15, 0, .86, 1.15, .22, col, .1); for (const s of [-1, 1]) q.a(s * .42, .35, .06, () => q.bloc(0, 0, 0, .19, .85, .22, C.creme, .085), { rz: s * -.06 });
      q.bloc(0, 1.24, 0, .6, .36, .24, col, .11); for (const s of [-1, 1]) q.a(s * .2, 1.56, 0, () => q.boule(0, 0, 0, .11, col, .13, .08), { rz: s * -.35 });
      q.bloc(0, .45, .11, .52, .24, .13, C.creme, .06); coeur(q, 0, 1.43, .13, .075, C.blanc);
    }, { rx: -.1 });
    q.bloc(0, .53, .02, .6, .07, .66, C.creme, .03);
  };

  const n_ = nom => Math.max(0, ECRANS.indexOf(nom)) % 4;
  /* Les images affichées sur les moniteurs (dessinées dans ui/ecrans_pc.py, rangées dans cybercafe-ecrans.js),
     en mosaïque 4 × 4. Une image remplit la dalle en gardant ses proportions, quitte à être rognée. */
  const ECRANS = ["bureau", "gerance", "colibri", "banque", "ludotheque", "courrier", "session", "minage", "jeu_nuages", "jeu_course", "jeu_duel", "jeu_batisseurs", "oups", "sm_marche", "sm_caisse", "sm_tpe"];
  const cadre = (l, h, f = 16 / 9) => { const k = l / h / f, du = k < 1 ? k : 1, dv = k > 1 ? 1 / k : 1; return [(1 - du) / 2, (1 - dv) / 2, du, dv]; };
  const dalle = (q, l, h, z = 0, nom = "bureau", part = [0, 1]) => {
    if (!q.plat) {
      const n = ECRANS.indexOf(nom), [u0, v0, du, dv] = cadre(l / (part[1] - part[0]), h), S = q.S;
      const uv = (u, v) => [2 + (n % 4 + Math.min(.998, Math.max(.002, u))) / 4, (Math.floor(n / 4) + Math.min(.997, Math.max(.003, v))) / 4];
      const P = [[-l / 2, 0, z + .012], [l / 2, 0, z + .012], [l / 2, h, z + .012], [-l / 2, h, z + .012]], T = [uv(u0 + du * part[0], v0 + dv), uv(u0 + du * part[1], v0 + dv), uv(u0 + du * part[1], v0), uv(u0 + du * part[0], v0)];
      q.bloc(0, 0, z, l, h, .02, C.ecran, .004);
      q.lueur(() => { for (const ids of [[0, 1, 2], [0, 2, 3]]) { const i = S.uv.length; S.tri(P[ids[0]], P[ids[1]], P[ids[2]], C.azur, { uni: 1 }); ids.forEach((k, j) => { S.uv[i + j * 2] = T[k][0]; S.uv[i + j * 2 + 1] = T[k][1]; }); } });
      return;
    }
    const jeu = n_(nom);
    const ciel = [C.azur, C.lilas, "#F6DCD0", C.menthe][jeu % 4], pres = [C.vert, C.violet, C.rose, C.sarcelle][jeu % 4], loin = [C.menthe, C.lilas, C.corail, C.vert][jeu % 4];
    const colline = (cx, r, hh, zz, col) => { for (let i = 0; i < 12; i++) { const a = PI - i / 12 * PI, b = PI - (i + 1) / 12 * PI; q.tri([cx, .01, zz], [cx + Math.cos(b) * r, .01 + Math.sin(b) * hh, zz], [cx + Math.cos(a) * r, .01 + Math.sin(a) * hh, zz], col); } };
    q.lueur(() => {
      q.bloc(0, 0, z, l, h, .02, ciel, .006);
      colline(-l * .17, l * .3, h * .56, z + .016, loin); colline(l * .2, l * .28, h * .4, z + .019, pres); colline(-l * .22, l * .26, h * .26, z + .022, pres);
      q.disque(l * .27, h * .72, z + .016, h * .11, .01, C.jaune, 18);
      for (const [dx, r] of [[-.27, .075], [-.2, .1], [-.13, .07]]) q.disque(l * dx, h * .76 + (r > .09 ? h * .025 : 0), z + .02, h * r, .008, C.blanc, 12);
      coeur(q, -l * .42, h * .9, z + .018, h * .045, C.fluo);
    });
  };
  const ecranCRT = (q, jeu = "session") => { q.bloc(0, 0, 0, .55, .07, .45, C.creme); q.cyl(0, .06, 0, .1, .08, C.creme); q.bloc(0, .13, 0, .9, .74, .5, C.creme, .08); q.bloc(0, .17, -.3, .6, .56, .3, C.creme, .12); q.a(0, .2, .24, () => { q.bloc(0, 0, 0, .74, .58, .03, C.gris); q.a(0, .04, .02, () => dalle(q, .66, .5, 0, jeu)); }); q.lueur(() => q.boule(.34, .16, .255, .022, C.vert)); };
  const ecranPlat = (q, jeu = "bureau") => { q.bloc(0, 0, 0, .5, .055, .34, C.blanc); q.tube([[0, .03, -.04], [0, .34, -.08]], .055, C.blanc, 12); q.bloc(0, .21, -.02, 1.22, .77, .08, C.blanc, .035); q.a(0, .265, .03, () => dalle(q, 1.12, .64, 0, jeu)); };
  const ecranCourbe = (q, jeu = "jeu_course") => {
    q.bloc(0, 0, 0, .7, .055, .4, C.blanc); q.tube([[0, .03, -.06], [0, .4, -.14]], .065, C.blanc, 12);
    const n = 5, R = 2.2;
    for (let i = 0; i < n; i++) { const a = (i - 2) * .152; q.a(Math.sin(a) * R, .22, -.1 + (1 - Math.cos(a)) * R, () => { q.bloc(0, 0, 0, .35, .8, .065, C.blanc, .012); q.a(0, .05, .038, () => dalle(q, .345, .7, .008, jeu, [i / n, (i + 1) / n])); }, { ry: -a }); }
  };
  const ecranTriple = q => { q.a(0, 0, 0, () => ecranPlat(q, "jeu_course")); for (const s of [-1, 1]) q.a(s * 1.16, 0, .16, () => ecranPlat(q, s < 0 ? "gerance" : "ludotheque"), { ry: -s * .45 }); };

  const ventilo = (q, x, y, z, r, col, nom, d = 1) => q.partie(nom, () => { q.disque(0, 0, 0, r * .25, .03, C.blanc, 10); for (let i = 0; i < 5; i++) q.a(0, 0, 0, () => q.lueur(() => q.tri([0, 0, .008], [r * .92, r * .12, .008], [r * .7, r * .6, .008], col)), { rz: i / 5 * TAU }); }, { d, place: t => ({ x, y, z, rz: -t / d * TAU * 2 }) });
  const tourBase = q => { q.bloc(0, 0, 0, .46, 1.0, .9, C.creme); q.bloc(0, .72, .455, .36, .07, .02, C.gris); q.bloc(0, .6, .455, .36, .07, .02, C.gris); q.lueur(() => q.disque(0, .46, .455, .035, .02, C.vert, 8)); for (let i = 0; i < 4; i++) q.bloc(0, .12 + i * .06, .455, .3, .02, .015, C.ardoise, 0); };
  const tourGamer = q => { q.bloc(0, 0, 0, .52, 1.08, .95, C.lilas, .1); q.bloc(0, .1, .465, .36, .86, .05, C.blanc, .022); q.lueur(() => { q.disque(0, .86, .505, .04, .015, C.fluo, 12); q.bloc(0, .2, .5, .05, .52, .012, C.cyan, .005); }); coeur(q, 0, .04, .485, .035, C.blanc); };
  const tourRGB = q => {
    q.bloc(0, 0, 0, .56, 1.15, .98, C.blanc, .1); q.bloc(0, .07, .478, .44, 1.02, .05, C.creme, .022);
    [C.fluo, C.cyan, C.jaune].forEach((c, i) => { q.anneau(0, .24 + i * .34, .52, .15, .022, c, 20); ventilo(q, 0, .24 + i * .34, .525, .14, c, "ventilateur_" + (i + 1)); });
  };
  const clavier = (q, rgb) => {
    q.bloc(0, 0, 0, .94, .065, .38, rgb ? C.lilas : C.creme, .03);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) { const col = rgb ? [C.blanc, C.rose, C.blanc, C.menthe, C.blanc, C.jaune][(i * 5 + j) % 6] : C.blanc; q.bloc(-.39 + i * .078 + (j % 2) * .008, .055, -.11 + j * .072, .065, .038, .06, col, .011); }
  };
  const souris = (q, rgb) => { q.S.tour([[.11, .02, .03], [.095, .06, .095], [.06, .085, .13], [0, .09, .14]], 10, rgb ? C.lilas : C.creme, { o: { uni: 1 } }); q.bloc(0, .095, -.05, .03, .025, .07, rgb ? C.fluo : C.gris, .008); if (rgb) q.lueur(() => q.S.tour([[.04, .093, .143], [.018, .095, .146]], 10, C.cyan, { bouts: [0, 0], o: { uni: 1 } })); };
  const casque = (q, col = C.rose) => { q.tube(Array.from({ length: 17 }, (_, i) => { const a = i / 16 * PI; return [Math.cos(a) * .27, .24 + Math.sin(a) * .27, 0]; }), .045, C.blanc, 10); for (const s of [-1, 1]) q.a(s * .13, .47, 0, () => q.boule(0, 0, 0, .065, col, .085, .045), { rz: s * -.5 }); for (const s of [-1, 1]) { q.a(s * .27, .18, 0, () => { q.bloc(0, -.15, 0, .14, .3, .24, col, .06); q.bloc(-s * .07, -.12, 0, .07, .24, .19, C.creme); }); } q.tube([[-.27, .12, .08], [-.22, .02, .24], [-.08, .03, .27]], .018, C.nuit); q.boule(-.07, .03, .27, .035, C.ardoise); };
  const tapis = (q, col = C.rose) => { q.cyl(0, 0, 0, .27, .02, col, 24, { b: .006 }); for (const s of [-1, 1]) q.cyl(s * .18, 0, -.19, .095, .018, col, 16, { b: .006 }); };
  const enceintes = q => { for (const s of [-1, 1]) q.a(s * .25, 0, 0, () => { q.bloc(0, 0, 0, .28, .46, .26, C.creme, .08); q.disque(0, .15, .13, .09, .03, C.rose, 20); q.disque(0, .15, .145, .035, .02, C.blanc, 12); q.disque(0, .35, .13, .045, .02, C.blanc, 14); }); };
  const webcam = q => { q.cyl(0, 0, 0, .14, .04, C.ardoise); q.tube([[0, .03, 0], [0, .4, 0]], .025, C.ardoise); q.bloc(0, .38, .02, .26, .13, .12, C.nuit, .04); q.disque(0, .445, .09, .04, .02, C.azur, 8); };
  const multiprise = q => { q.bloc(0, 0, 0, .9, .09, .18, C.blanc); for (let i = 0; i < 4; i++) q.disque(-.24 + i * .18, .095, 0, .001, .001, C.gris), q.cyl(-.24 + i * .18, .085, 0, .055, .012, C.gris, 10); q.lueur(() => q.bloc(-.38, .09, 0, .07, .03, .08, C.corail)); q.tube([[.45, .04, 0], [.62, .03, .05], [.7, .02, .25]], .022, C.nuit); };

  /* ═══════════ le matériel par niveaux : entrée de gamme, standard, gaming, élite ═══════════
     Chaque palier change de silhouette, pas seulement de couleur. Les bureaux gardent tous leur plateau à HAUT. */
  const OR = "#E8C476";
  const cable = (q, pts) => q.tube(pts, .012, C.nuit, 4);
  const oreilles = (q, x, y, z, col, e = .16) => { for (const s of [-1, 1]) q.a(x + s * e, y, z, () => q.boule(0, 0, 0, .075, col, .095, .05), { rz: s * -.35 }); };

  const tours = [
    q => { q.bloc(0, 0, 0, .42, .78, .78, C.cartonc, .02); for (const y of [.58, .47]) q.bloc(0, y, .395, .32, .06, .015, C.gris, .004); q.bloc(.08, .36, .4, .08, .03, .015, C.ardoise, 0); q.disque(-.1, .3, .395, .045, .02, C.gris); q.lueur(() => q.disque(.11, .3, .397, .018, .012, C.vert, 8)); for (let i = 0; i < 5; i++) q.bloc(0, .07 + i * .035, .393, .3, .012, .012, C.boisf, 0); },
    q => { q.bloc(0, 0, 0, .48, .96, .86, C.menthe, .09); q.bloc(0, .08, .43, .38, .52, .02, C.ardoise, .008); for (let i = 0; i < 7; i++) q.bloc(0, .12 + i * .065, .445, .34, .022, .012, C.sarcelle, .004); q.disque(0, .76, .44, .07, .03, C.blanc, 18); q.lueur(() => q.anneau(0, .76, .458, .048, .008, C.cyan, 16)); for (const s of [-1, 1]) q.bloc(s * .16, .955, .22, .08, .025, .1, C.sarcelle, .008); },
    q => {
      for (const x of [-.19, .19]) for (const z of [-.33, .33]) q.cyl(x, 0, z, .055, .09, C.ardoise, 10);
      q.bloc(0, .08, 0, .54, 1.06, .96, C.lilas, .1); q.bloc(0, .16, .475, .4, .9, .04, C.blanc, .018);
      q.lueur(() => { q.bloc(-.1, .22, .498, .035, .76, .012, C.fluo, .005); q.bloc(-.03, .22, .498, .035, .6, .012, C.cyan, .005); }); coeur(q, .09, .88, .505, .06, C.fluo);
      /* la vitre sur le côté : la carte graphique et le refroidisseur */
      q.bloc(.272, .22, .02, .012, .8, .76, C.nuit, .004); q.bloc(.282, .42, .02, .03, .12, .6, C.violet, .012); q.lueur(() => { q.bloc(.3, .47, .02, .012, .025, .5, C.cyan, 0); q.a(.285, .82, -.1, () => q.anneau(0, 0, 0, .1, .02, C.fluo, 16), { ry: PI / 2 }); });
    },
    q => {
      for (const x of [-.22, .22]) for (const z of [-.36, .36]) q.cyl(x, 0, z, .075, .11, OR, 12, { r2: .045 });
      q.bloc(0, .1, 0, .6, .09, 1.0, C.blanc, .035); q.bloc(0, 1.23, 0, .6, .12, 1.0, C.blanc, .045);
      for (const x of [-.25, .25]) for (const z of [-.45, .45]) q.cyl(x, .18, z, .032, 1.06, OR, 8);
      q.bloc(-.12, .19, -.02, .3, 1.04, .84, C.rose, .05); q.bloc(.07, .5, 0, .1, .11, .66, C.blanc, .03); q.bloc(.07, .24, .04, .14, .2, .5, C.lilas, .04);
      /* le circuit d'eau et ses trois ventilateurs */
      q.tube([[.1, .61, -.24], [.17, .86, -.2], [.16, .9, .12], [.08, .62, .2]], .028, C.fluo, 10); q.tube([[.06, .42, -.2], [.18, .5, .08], [.1, .6, .24]], .028, C.cyan, 10); q.cyl(.08, .84, .3, .065, .26, C.cyan, 14);
      [C.fluo, C.jaune, C.cyan].forEach((c, i) => { q.anneau(0, .36 + i * .33, .5, .14, .022, OR, 20); ventilo(q, 0, .36 + i * .33, .505, .13, c, "helice_" + (i + 1)); });
      q.lueur(() => { q.bloc(0, .185, .49, .5, .022, .02, C.fluo, .006); q.bloc(0, 1.215, .49, .5, .022, .02, C.cyan, .006); });
      oreilles(q, 0, 1.4, .3, C.rose); coeur(q, 0, 1.29, .505, .05, OR);
    },
  ];

  const ecransNiv = [
    q => { q.bloc(0, 0, 0, .46, .06, .4, C.cartonc, .02); q.cyl(0, .05, 0, .09, .07, C.cartonc, 12); q.bloc(0, .11, .02, .8, .68, .46, C.cartonc, .07); q.bloc(0, .15, -.27, .52, .5, .28, C.cartonc, .11); q.a(0, .18, .25, () => { q.bloc(0, 0, 0, .66, .52, .03, C.boisf, .01); q.a(0, .035, .02, () => dalle(q, .58, .45, 0, "session")); }); q.lueur(() => q.boule(.3, .14, .255, .02, C.vert)); cable(q, [[.1, .2, -.4], [.24, .03, -.46], [.46, .012, -.42]]); },
    q => { q.bloc(0, 0, 0, .44, .045, .3, C.gris, .018); q.tube([[0, .03, -.04], [0, .3, -.07]], .045, C.gris, 10); q.bloc(0, .2, -.02, 1.04, .68, .09, C.gris, .035); q.a(0, .27, .035, () => dalle(q, .92, .54, 0, "jeu_nuages")); q.lueur(() => q.boule(.4, .232, .028, .016, C.vert)); },
    q => {
      q.cyl(0, 0, -.1, .2, .045, C.blanc, 20); q.tube([[0, .03, -.14], [0, .3, -.26], [0, .58, -.14]], .05, C.lilas, 10); q.boule(0, .3, -.26, .075, C.blanc);
      for (let i = 0; i < 5; i++) { const a = (i - 2) * .152; q.a(Math.sin(a) * 2.2, .22, -.1 + (1 - Math.cos(a)) * 2.2, () => { q.bloc(0, 0, 0, .35, .8, .065, C.lilas, .012); q.a(0, .05, .038, () => dalle(q, .345, .7, .008, "jeu_course", [i / 5, (i + 1) / 5])); }, { ry: -a }); }
      q.lueur(() => q.bloc(0, .2, .0, .34, .025, .03, C.cyan, .008));
    },
    q => {
      for (const s of [-1, 1]) q.tube([[0, .06, -.12], [s * .34, .035, .06], [s * .52, .025, .2]], .038, OR, 10);
      q.tube([[0, .05, -.12], [0, .46, -.22]], .075, C.blanc, 14); q.anneau(0, .3, -.2, .09, .016, OR, 14);
      for (let i = 0; i < 7; i++) { const a = (i - 3) * .15; q.a(Math.sin(a) * 2.0, .27, -.16 + (1 - Math.cos(a)) * 2.0, () => { q.bloc(0, 0, 0, .31, .96, .07, C.blanc, .012); q.a(0, .06, .04, () => dalle(q, .305, .84, .008, "jeu_duel", [i / 7, (i + 1) / 7])); q.lueur(() => q.bloc(0, .012, .04, .29, .022, .012, [C.fluo, C.jaune, C.cyan][i % 3], 0)); }, { ry: -a }); }
      /* la lampe posée sur l'écran, la caméra et les oreilles */
      q.bloc(0, 1.23, -.14, .7, .055, .1, C.rose, .022); q.lueur(() => q.bloc(0, 1.225, -.085, .62, .018, .018, C.jaune, 0)); q.disque(0, 1.31, -.1, .05, .06, C.nuit); oreilles(q, 0, 1.33, -.14, C.rose, .26);
    },
  ];

  const claviers = [
    q => { q.bloc(0, 0, 0, .86, .085, .36, C.cartonc, .016); for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) q.bloc(-.34 + i * .076, .075, -.09 + j * .078, .058, .032, .058, C.gris, .005); q.bloc(0, .075, .14, .4, .028, .045, C.gris, .005); cable(q, [[0, .04, -.18], [.08, .012, -.28], [.3, .012, -.3]]); },
    q => { q.bloc(0, 0, 0, .94, .055, .38, C.menthe, .025); for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) q.bloc(-.39 + i * .078 + (j % 2) * .008, .045, -.11 + j * .072, .065, .034, .06, C.blanc, .011); },
    q => {
      q.bloc(0, 0, 0, 1.0, .07, .4, C.lilas, .03); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) q.bloc(-.43 + i * .078, .06, -.12 + j * .072, .064, .045, .06, [C.blanc, C.rose, C.blanc, C.menthe, C.blanc, C.jaune][(i * 5 + j) % 6], .013);
      q.bloc(0, 0, .285, .96, .045, .15, C.violet, .022); q.lueur(() => { q.bloc(0, .012, .205, .94, .016, .018, C.cyan, 0); q.bloc(0, .012, -.205, .94, .016, .018, C.fluo, 0); });
    },
    q => {
      /* deux moitiés en accent circonflexe, de grosses touches rondes, des coussinets pour les poignets */
      for (const s of [-1, 1]) q.a(s * .31, .03, 0, () => {
        q.bloc(0, 0, 0, .56, .09, .42, C.blanc, .04); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) q.bloc(-.2 + i * .079, .08, -.13 + j * .078, .066, .055, .064, (i + j) % 5 === 0 ? C.fluo : j === 0 ? C.lilas : C.rose, .022);
        q.bloc(0, -.01, .31, .44, .06, .17, C.rose, .03); q.cyl(0, .045, .32, .04, .012, C.blanc, 12); for (const u of [-1, 0, 1]) q.cyl(u * .055, .045, .265, .018, .012, C.blanc, 8);
        q.lueur(() => q.bloc(0, -.012, 0, .58, .018, .44, s < 0 ? C.fluo : C.cyan, .004));
      }, { ry: s * -.14, rz: s * -.04 });
      q.cyl(0, .02, -.14, .055, .11, OR, 16); q.cyl(0, .125, -.14, .04, .012, C.blanc, 12); coeur(q, 0, .06, -.07, .035, OR);
    },
  ];

  const sourisNiv = [
    q => { q.bloc(0, 0, 0, .18, .075, .27, C.cartonc, .022); for (const s of [-1, 1]) q.bloc(s * .043, .065, -.065, .078, .018, .11, C.creme, .006); cable(q, [[0, .03, -.135], [.03, .012, -.24], [.2, .012, -.28]]); },
    q => { q.S.tour([[.11, .02, .03], [.095, .06, .095], [.06, .085, .135], [0, .09, .145]], 12, C.menthe, { o: { uni: 1 } }); q.bloc(0, .096, -.05, .03, .022, .065, C.blanc, .008); },
    q => { q.S.tour([[.13, .02, .04], [.11, .07, .11], [.06, .095, .15], [0, .1, .162]], 12, C.lilas, { o: { uni: 1 } }); q.bloc(0, .115, -.06, .032, .03, .075, C.blanc, .01); for (const z of [-.02, .06]) q.bloc(-.095, .05, z, .025, .03, .06, C.rose, .008); q.lueur(() => { q.bloc(0, .115, .04, .018, .018, .11, C.cyan, .004); q.S.tour([[.032, .098, .164], [.012, .1, .167]], 12, C.fluo, { bouts: [0, 0], o: { uni: 1 } }); }); },
    q => {
      /* la souris sans fil sur son socle de recharge */
      q.bloc(0, 0, .02, .34, .05, .46, C.blanc, .022); q.lueur(() => q.bloc(0, .02, .252, .24, .018, .012, C.cyan, 0)); q.bloc(0, .05, -.12, .06, .08, .03, OR, .01);
      q.a(0, .075, .03, () => { q.S.tour([[.13, .02, .04], [.11, .07, .11], [.055, .1, .155], [0, .105, .166]], 14, C.rose, { o: { uni: 1 } }); q.bloc(-.12, .01, .03, .09, .04, .2, C.blanc, .018); q.bloc(0, .12, -.065, .036, .036, .085, OR, .012); for (let i = 0; i < 6; i++) q.disque(-.04 + (i % 2) * .08, .115, .02 + (i >> 1) * .045, .001, .001, C.nuit), q.cyl(-.035 + (i % 2) * .07, .096, .015 + (i >> 1) * .045, .016, .012, C.violet, 8); q.lueur(() => q.S.tour([[.032, .1, .17], [.01, .103, .173]], 14, C.jaune, { bouts: [0, 0], o: { uni: 1 } })); });
      oreilles(q, 0, .15, .17, C.rose, .05);
    },
  ];

  /* les manettes : la silhouette à deux poignées, et de quoi la garnir selon le niveau */
  const coque = (q, col, facade) => {
    const demi = [[0, -.17], [.13, -.185], [.26, -.19], [.35, -.16], [.41, -.08], [.45, .05], [.47, .18], [.44, .27], [.37, .29], [.30, .24], [.23, .13], [.13, .09], [0, .09]];
    const contour = [...demi, ...demi.slice(1, -1).reverse().map(([x, z]) => [-x, z])];
    const anneau = (k, y) => contour.map(([x, z]) => [x * k, y, .02 + (z - .02) * k]).reverse();
    q.S.peau([anneau(.8, 0), anneau(.95, .018), anneau(1, .055), anneau(1, .105), anneau(.96, .14), anneau(.87, .162)], col, { o: { uni: 1 } });
    q.bloc(0, .15, -.055, .46, .022, .19, facade, .01);
  };
  const croix = (q, x, y, z, col) => { q.bloc(x, y, z, .13, .022, .044, col, .008); q.bloc(x, y + .001, z, .044, .022, .13, col, .008); };
  const quatre = (q, cols, r = .024) => cols.forEach((c, i) => { const [dx, dz] = [[0, -.048], [.048, 0], [0, .048], [-.048, 0]][i]; q.cyl(.27 + dx, .17, -.045 + dz, r, .014, c, 12); q.boule(.27 + dx, .184, -.045 + dz, r * .85, c); });
  const stick = (q, x, col, chapeau) => { q.cyl(x, .155, .035, .062, .014, col, 16); q.cyl(x, .165, .035, .026, .035, C.nuit, 10); q.cyl(x, .196, .035, .048, .018, chapeau, 16); q.cyl(x, .213, .035, .03, .006, col, 12); };
  const gachettes = (q, col) => { for (const s of [-1, 1]) q.tube([[s * .17, .11, -.175], [s * .25, .12, -.2], [s * .34, .11, -.165]], .034, col, 8); };
  const manettes = [
    q => { q.bloc(0, 0, 0, .74, .09, .34, C.cartonc, .018); q.bloc(0, .085, 0, .66, .012, .27, C.gris, .004); croix(q, -.2, .095, 0, C.nuit); for (const [x, z] of [[.15, .04], [.26, -.01]]) q.cyl(x, .095, z, .042, .022, C.corail, 12); for (const x of [-.05, .04]) q.bloc(x, .095, .06, .06, .012, .022, C.ardoise, .004); cable(q, [[0, .045, -.17], [.05, .02, -.3], [-.18, .012, -.38]]); },
    q => { coque(q, C.menthe, C.blanc); croix(q, -.27, .168, -.045, C.ardoise); quatre(q, [C.sarcelle, C.sarcelle, C.sarcelle, C.sarcelle]); stick(q, -.11, C.sarcelle, C.nuit); for (const s of [-1, 1]) q.bloc(s * .045, .17, -.105, .045, .012, .022, C.ardoise, .005); },
    q => {
      coque(q, C.lilas, C.blanc); gachettes(q, C.blanc); for (const s of [-1, 1]) q.disque(s * .425, .025, .22, .028, .01, C.lilas);
      q.cyl(-.27, .155, -.045, .085, .016, C.blanc, 18); croix(q, -.27, .168, -.045, C.nuit); q.cyl(.27, .155, -.045, .085, .016, C.blanc, 18); quatre(q, [C.jaune, C.corail, C.vert, C.bleu]);
      for (const s of [-1, 1]) { stick(q, s * .11, C.ardoise, C.nuit); q.bloc(s * .045, .17, -.105, .045, .012, .022, C.ardoise, .005); }
      q.a(0, .176, -.055, () => coeur(q, 0, 0, 0, .03, C.fluo), { rx: -PI / 2 }); q.lueur(() => q.bloc(0, .12, -.187, .16, .022, .012, C.cyan, .004));
    },
    q => {
      q.bloc(0, 0, .03, .56, .08, .3, C.blanc, .035); for (const s of [-1, 1]) q.tube([[s * .2, .07, .03], [s * .2, .14, .03]], .026, OR, 10); q.lueur(() => q.bloc(0, .03, .182, .4, .022, .012, C.fluo, 0));
      q.a(0, .13, 0, () => {
        coque(q, C.rose, C.blanc); gachettes(q, OR); q.cyl(-.27, .155, -.045, .09, .018, OR, 20); croix(q, -.27, .172, -.045, C.blanc); q.cyl(.27, .155, -.045, .09, .018, OR, 20); quatre(q, [C.jaune, C.fluo, C.cyan, C.lilas], .027);
        for (const s of [-1, 1]) { stick(q, s * .11, OR, C.blanc); q.lueur(() => { q.a(s * .11, .162, .035, () => q.anneau(0, 0, 0, .068, .008, C.cyan, 18), { rx: PI / 2 }); q.tube([[s * .28, .168, .05], [s * .37, .168, .13], [s * .41, .168, .22]], .01, C.fluo, 6); }); q.tube([[s * .25, .03, .02], [s * .34, .0, .17]], .032, OR, 8); }
        q.bloc(0, .17, -.11, .17, .016, .06, C.violet, .006); q.lueur(() => q.bloc(0, .182, -.11, .13, .01, .035, C.cyan, 0)); q.a(0, .176, -.02, () => coeur(q, 0, 0, 0, .036, OR), { rx: -PI / 2 }); oreilles(q, 0, .17, -.17, C.rose, .21);
      });
    },
  ];
  /* à la taille d'un objet qu'on pose sur un bureau */
  const manetteNiv = n => q => q.a(0, 0, 0, () => manettes[n](q), { s: .6 });

  const bureauxNiv = [
    q => { for (const [x, z, k] of [[-.92, -.4, .03], [.92, -.4, -.02], [-.92, .4, -.025], [.92, .4, .02]]) q.tube([[x + k * 2, 0, z], [x, .9, z]], .055, C.boisf, 8); q.bloc(0, .88, 0, 2.1, .12, 1.05, C.bois, .015); for (const z of [-.34, .02, .36]) q.bloc(0, .997, z, 2.06, .006, .012, C.boisf, 0); q.tube([[-.9, .3, -.4], [.9, .3, -.4]], .03, C.boisf, 6); q.a(.94, 0, .4, () => q.bloc(0, 0, 0, .18, .03, .16, C.cartonc, .006), { ry: .3 }); },
    q => { q.bloc(0, .89, 0, 2.2, .11, 1.12, C.boisc, .045); for (const s of [-1, 1]) q.cyl(-1.0, 0, s * .45, .05, .9, C.blanc, 10); q.bloc(.74, 0, 0, .6, .9, .98, C.blanc, .06); for (let i = 0; i < 3; i++) { q.bloc(.74, .08 + i * .27, .495, .5, .22, .02, C.menthe, .008); q.bloc(.74, .17 + i * .27, .51, .16, .035, .025, C.sarcelle, .01); } },
    q => { bureauGamer(q); q.cyl(-1.04, .99, .38, .11, .02, C.lilas, 16); q.tube([[1.14, .9, .2], [1.27, .84, .2], [1.27, .72, .2]], .025, C.lilas, 8); q.bloc(0, .62, -.4, 1.5, .05, .22, C.lilas, .018); q.lueur(() => q.bloc(0, .875, -.555, 1.9, .03, .03, C.cyan, .012)); },
    q => {
      for (const x of [-1.12, 1.12]) { q.bloc(x, 0, -.02, .2, .09, 1.14, OR, .03); q.bloc(x, .08, -.15, .13, .82, .3, C.blanc, .055); }
      q.bloc(0, .88, -.02, 2.5, .12, 1.18, C.blanc, .055); q.bloc(1.0, .88, .78, .54, .12, .7, C.blanc, .055); q.cyl(1.15, 0, 1.02, .05, .9, OR, 10);
      for (const x of [-.95, .95]) q.bloc(x, 1.0, -.48, .09, .2, .18, OR, .02); q.bloc(0, 1.2, -.48, 2.2, .07, .26, C.rose, .025);
      q.lueur(() => { q.bloc(0, .885, .575, 1.8, .03, .03, C.fluo, .012); q.bloc(0, 1.19, -.36, 2.0, .022, .022, C.cyan, 0); q.bloc(0, .87, -.6, 2.3, .025, .025, C.fluo, 0); });
      q.tube([[-1.0, .45, -.22], [1.0, .45, -.22]], .035, OR, 10); q.a(-.9, .998, .38, () => q.cyl(0, 0, 0, .14, .012, C.fluo, 20)); coeur(q, 0, .94, .585, .055, OR);
    },
  ];

  const serreTete = (q, col, r = .045, y = .21) => q.tube(Array.from({ length: 11 }, (_, i) => { const a = -.25 + i / 10 * (PI + .5); return [Math.cos(a) * .3, y, .1 - Math.sin(a) * .34]; }), r, col, 8);
  const vrNiv = [
    q => { q.bloc(0, .06, .14, .6, .3, .24, C.carton, .012); q.bloc(0, .355, .14, .62, .025, .26, C.cartonc, .006); q.bloc(0, .11, .265, .22, .18, .012, C.cartonc, .004); for (const s of [-1, 1]) { q.disque(s * .14, .21, .012, .085, .03, C.nuit, 16); q.disque(s * .14, .21, -.006, .055, .02, C.azur, 12); } serreTete(q, C.nuit, .022); },
    q => { q.bloc(0, .05, .12, .6, .3, .24, C.blanc, .11); q.bloc(0, .09, .245, .48, .2, .02, C.gris, .008); q.lueur(() => q.boule(.17, .3, .25, .016, C.vert)); serreTete(q, C.gris); },
    q => { casqueVR(q); for (const x of [-.22, .22]) for (const y of [.11, .29]) q.disque(x, y, .272, .028, .012, C.azur, 10); for (const s of [-1, 1]) q.a(s * .31, .18, -.02, () => q.bloc(0, -.08, 0, .06, .16, .16, C.lilas, .025)); },
    q => {
      q.bloc(0, .04, .12, .68, .36, .28, C.rose, .15); q.bloc(0, .09, .262, .6, .25, .03, C.violet, .012);
      q.lueur(() => { q.bloc(0, .13, .282, .52, .17, .008, C.cyan, .004); for (const s of [-1, 1]) q.a(s * .13, .215, .29, () => coeur(q, 0, 0, 0, .05, C.fluo)); });
      serreTete(q, C.blanc, .055); q.tube([[0, .38, .15], [0, .52, -.05], [0, .24, -.24]], .045, OR, 10);
      for (const s of [-1, 1]) q.a(s * .36, .2, -.06, () => { q.bloc(0, -.15, 0, .13, .3, .26, C.blanc, .06); q.disque(s * .002, 0, 0, .001, .001, OR); q.bloc(s * .07, -.07, 0, .025, .14, .14, OR, .01); });
      q.anneau(0, .64, -.04, .17, .02, OR, 22); oreilles(q, 0, .47, .06, C.rose, .24);
    },
  ];
  const mainVR = [
    q => { q.tube([[0, -.22, 0], [0, .06, 0]], .05, C.nuit, 10); q.lueur(() => q.boule(0, .13, 0, .085, C.cyan)); q.disque(0, -.03, .052, .022, .012, C.gris, 8); },
    q => { q.tube([[0, -.24, .06], [0, 0, 0]], .055, C.blanc, 10); q.anneau(0, .09, 0, .13, .028, C.gris, 16); q.boule(0, .03, .05, .03, C.sarcelle); },
    q => { q.tube([[0, -.25, .07], [0, -.01, 0]], .062, C.lilas, 12); q.anneau(0, .11, 0, .16, .032, C.violet, 20); q.boule(0, .02, .05, .062, C.blanc, .045, .055); q.cyl(-.02, .05, .06, .022, .035, C.nuit, 10); for (const [x, c] of [[.028, C.corail], [.012, C.jaune]]) q.boule(x, .065, .08, .014, c); q.tube([[0, -.06, -.04], [0, -.12, -.06]], .022, C.rose, 8); q.lueur(() => q.anneau(0, .11, .034, .16, .007, C.cyan, 20)); },
    q => {
      q.tube([[0, -.27, .08], [0, -.02, 0]], .066, C.blanc, 14); for (const y of [-.22, -.07]) q.a(0, y, .06 * (-y - .02) / .25 + .012, () => q.anneau(0, 0, 0, .072, .012, OR, 16), { rx: PI / 2 - .3 });
      q.anneau(0, .12, 0, .19, .03, C.rose, 24); q.boule(0, .02, .05, .07, C.rose, .05, .06); coeur(q, 0, .02, .115, .036, OR); q.cyl(0, .055, .06, .022, .03, OR, 10);
      /* la dragonne qui tient la main, et le halo de suivi */
      q.tube([[0, -.24, .07], [.16, -.16, .06], [.17, -.02, .03], [.04, .03, .02]], .02, C.violet, 8);
      q.lueur(() => { q.anneau(0, .12, .034, .19, .009, C.fluo, 24); for (let i = 0; i < 7; i++) { const a = i / 6 * PI; q.boule(Math.cos(a) * .19, .12 + Math.sin(a) * .19, -.012, .022, C.cyan); } });
      oreilles(q, 0, .33, 0, C.rose, .1);
    },
  ];
  const manetteVRNiv = n => q => q.a(0, .28, 0, () => mainVR[n](q));

  /* un poste complet : chaque élément est un objet à part, qu'on peut redéplacer */
  const poste = (niv) => q => {
    const chaise = [chaisePlastique, chaiseBureau, chaiseGamer, q => chaiseGamer(q, C.rose)][niv];
    q.a(0, 0, .55, () => q.partie("tapis", () => tapisRond(q, 1.35, [C.creme, C.menthe, C.lilas, C.rose][niv])));
    q.partie("bureau", () => bureauxNiv[niv](q));
    q.a(0, 0, 1.0, () => q.partie("chaise", () => chaise(q)), { ry: PI });
    q.a(-.08, HAUT, -.22, () => q.partie("ecran", () => ecransNiv[niv](q)));
    q.a(niv ? .86 : .88, niv ? HAUT : 0, niv ? -.1 : -.05, () => q.partie("tour", () => tours[niv](q)), { s: niv ? .8 : 1 });
    q.a(-.16, HAUT, .3, () => q.partie("clavier", () => claviers[niv](q)), { s: niv > 2 ? .82 : 1 });
    q.a(.52, HAUT, .3, () => { q.partie("tapis_souris", () => tapis(q, [C.gris, C.menthe, C.lilas, C.rose][niv])); q.a(0, .02, 0, () => q.partie("souris", () => sourisNiv[niv](q))); });
    if (niv > 1) q.a(-.86, HAUT, .12, () => q.partie("casque", () => casque(q, niv > 2 ? C.rose : C.violet)), { ry: .5, s: .8 });
    if (niv > 2) q.a(-.92, HAUT, -.3, () => q.partie("micro_webcam", () => webcam(q)));
    else q.a(-.92, HAUT, -.3, () => q.partie("plante", () => succulente(q, [C.corail, C.rose, C.bleu][niv])));
    q.a(niv > 1 ? -.52 : -.74, HAUT, niv > 1 ? .4 : .3, () => q.partie("mug", () => mug(q, [C.bleu, C.menthe, C.rose, C.blanc][niv])), { ry: -.6 });
  };

  cat("postes", "Postes de jeu", [
    ["poste_debutant", "Poste débutant", poste(0)], ["poste_standard", "Poste standard", poste(1)], ["poste_gamer", "Poste gamer", poste(2)], ["poste_pro", "Poste pro", poste(3)],
    ["bureau_simple", "Bureau simple", bureauSimple], ["bureau_gamer", "Bureau gamer", bureauGamer], ["bureau_angle", "Bureau d'angle", bureauAngle], ["comptoir", "Comptoir d'accueil", comptoir],
    ["chaise_plastique", "Chaise en plastique", chaisePlastique], ["chaise_bureau", "Chaise de bureau", chaiseBureau], ["chaise_gamer", "Chaise gamer", chaiseGamer],
    ["ecran_cathodique", "Vieux moniteur", ecranCRT], ["ecran_plat", "Écran plat", ecranPlat], ["ecran_incurve", "Écran incurvé", ecranCourbe], ["ecran_triple", "Triple écran", ecranTriple],
    ...["Bureau", "Gérance", "Boutique Colibri", "Banque", "Ludothèque", "Courrier", "Poste client", "Minage caché", "Royaume des Nuages", "Podium Turbo", "Duel de coussins", "Bâtisseurs", "Panne"].map((t, i) => ["moniteur_" + ECRANS[i], "Écran « " + t + " »", q => ecranPlat(q, ECRANS[i])]),
    ["tour_basique", "Tour basique", tourBase], ["tour_gamer", "Tour gamer", tourGamer], ["tour_rgb", "Tour à ventilateurs", tourRGB],
    ["clavier", "Clavier", q => clavier(q, false)], ["clavier_rgb", "Clavier lumineux", q => clavier(q, true)], ["souris", "Souris", q => souris(q, false)], ["souris_gamer", "Souris gamer", q => souris(q, true)],
    ["casque", "Casque-micro", casque], ["tapis_souris", "Tapis de souris", tapis], ["enceintes", "Enceintes", enceintes], ["webcam", "Webcam", webcam], ["multiprise", "Multiprise", multiprise],
  ]);

  const NIVEAUX = ["entrée de gamme", "standard", "gaming", "élite"];
  cat("niveaux", "Matériel par niveaux", [["tour", "Tour", tours], ["ecran", "Écran", ecransNiv], ["clavier", "Clavier", claviers], ["souris", "Souris", sourisNiv], ["manette", "Manette", [0, 1, 2, 3].map(manetteNiv)],
    ["table", "Table", bureauxNiv], ["casque_vr", "Casque VR", vrNiv], ["manette_vr", "Manette VR", [0, 1, 2, 3].map(manetteVRNiv)]].flatMap(([id, nom, liste]) => liste.map((f, i) => [`niveau_${id}_${i + 1}`, `${nom} ${i + 1} · ${NIVEAUX[i]}`, f])));

  /* ── 2. livraison et ménage ── */
  const colis = (q, l, h, p, marque = true) => { q.bloc(0, 0, 0, l, h, p, C.carton, .03); q.bloc(0, h - .005, 0, l * .18, .02, p * 1.01, C.cartonc, .004); q.bloc(0, h * .55, p / 2, l * .18, h * .45, .012, C.cartonc, .003); if (marque) { q.bloc(-l * .22, h * .18, p / 2 + .004, l * .36, h * .28, .012, C.blanc, .003); q.a(l * .27, h * .32, p / 2 + .012, () => { q.tri([-.09, 0, 0], [0, .11, 0], [.09, 0, 0], C.sarcelle); q.tri([0, -.07, 0], [-.09, 0, 0], [.09, 0, 0], C.menthe); }); } };
  const colisOuvre = q => {
    const l = 1.1, h = .75, p = .9, d = 4;
    for (const [x, z, a, b] of [[0, p / 2, l, .04], [0, -p / 2, l, .04], [l / 2, 0, .04, p], [-l / 2, 0, .04, p]]) q.bloc(x, 0, z, a, h, b, C.carton, .008);
    q.bloc(0, 0, 0, l, .04, p, C.boisf, 0);
    const rabat = (nom, x, z, ax, long, larg) => q.partie(nom, () => q.bloc(ax === "x" ? long / 2 : 0, 0, ax === "x" ? 0 : long / 2, ax === "x" ? long : larg, .035, ax === "x" ? larg : long, C.cartonc, .006),
      { d, place: t => { const o = cles([[0, { v: 0 }], [.5, { v: 0 }], [1.5, { v: 2.3 }], [3.4, { v: 2.3 }], [4, { v: 0 }]])(t).v; return ax === "x" ? { x, y: h, z, ry: x > 0 ? PI : 0, rz: o } : { x, y: h + .037, z, ry: z > 0 ? PI : 0, rx: -o }; } });
    rabat("rabat_gauche", -l / 2, 0, "x", l / 2, p); rabat("rabat_droit", l / 2, 0, "x", l / 2, p); rabat("rabat_avant", 0, p / 2, "z", p / 2, l); rabat("rabat_arriere", 0, -p / 2, "z", p / 2, l);
    q.partie("contenu", () => q.a(0, 0, 0, () => ecranPlat(q, "bureau"), { s: .7 }), { d, place: cles([[0, { y: .05 }], [1.3, { y: .05 }], [2.2, { y: 1.05, ry: 0 }], [3, { y: 1.05, ry: .8 }], [3.6, { y: .05, ry: 0 }], [4, { y: .05 }]]) });
  };
  const pileColis = q => { q.a(-.45, 0, 0, () => colis(q, 1.0, .7, .9)); q.a(.6, 0, .1, () => colis(q, .85, .55, .75), { ry: -.25 }); q.a(-.38, .7, .03, () => colis(q, .72, .5, .65), { ry: .3 }); q.a(.62, .55, .1, () => colis(q, .45, .35, .4), { ry: .5 }); };
  const diable = q => { for (const s of [-1, 1]) { q.tube([[s * .32, .12, 0], [s * .32, 1.75, -.35], [s * .2, 1.95, -.48]], .045, C.corail); q.a(s * .42, .18, -.06, () => q.cyl(0, -.06, 0, .18, .12, C.nuit), { rz: PI / 2 }); } for (const h of [.6, 1.2, 1.72]) q.tube([[-.32, h, -h * .2 + .02], [.32, h, -h * .2 + .02]], .03, C.metal); q.bloc(0, .04, .24, .75, .06, .45, C.metal); };
  const tablette = q => { q.a(0, 0, 0, () => { q.bloc(0, 0, 0, .9, 1.2, .07, C.nuit, .03); q.lueur(() => { q.bloc(0, .07, .04, .8, 1.06, .01, C.blanc, 0); q.bloc(0, .96, .048, .8, .17, .008, C.sarcelle, 0); q.texte("COLIBRI", 0, .99, .056, .1, C.blanc); for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) { q.bloc(-.2 + i * .4, .13 + j * .27, .048, .33, .23, .008, C.creme, 0); q.disque(-.2 + i * .4, .27 + j * .27, .058, .06, .008, GAIS[i + j * 2]); q.bloc(-.2 + i * .4, .15 + j * .27, .056, .2, .04, .008, C.corail, 0); } }); }, { rx: -.18 }); q.bloc(0, 0, -.28, .3, .05, .35, C.ardoise); };

  const canette = (q, col = C.rouge) => { q.cyl(0, 0, 0, .11, .3, col, 10); q.cyl(0, .29, 0, .095, .025, C.metal, 10); q.cyl(0, .08, 0, .114, .08, C.blanc, 10, { b: .004 }); };
  const gobelet = q => { q.cyl(0, 0, 0, .09, .28, C.blanc, 10, { r2: .13 }); q.cyl(0, .08, 0, .108, .09, C.corail, 10, { r2: .118, b: .004 }); q.cyl(0, .28, 0, .14, .03, C.creme, 10); q.tube([[.02, .3, 0], [.09, .5, 0]], .018, C.rose); };
  const cartonPizza = (q, ouvert = true) => { q.bloc(0, 0, 0, .9, .09, .9, C.cartonc, .01); if (ouvert) { q.a(0, .09, -.45, () => q.bloc(0, 0, .02, .9, .9, .04, C.cartonc, .008), { rx: -.5 }); q.disque(0, .001, 0, .001, .001, C.carton); q.cyl(0, .085, 0, .34, .012, C.jaune, 14); for (let i = 0; i < 4; i++) q.cyl(Math.sin(i * 1.9) * .17, .095, Math.cos(i * 1.9) * .17, .06, .012, C.rouge, 8); } };
  const sacPoubelle = q => { q.boule(0, .32, 0, .42, C.nuit, .34, .38); q.cyl(0, .6, 0, .09, .1, C.nuit, 8); q.boule(-.09, .74, 0, .09, C.nuit, .08, .05); q.boule(.09, .73, 0, .09, C.nuit, .07, .05); };
  const boulette = (q, x, z, r = .11) => { q.S.boule(x, r, z, r, r * .9, r, C.blanc, { n: 5, m: 3 }); };
  const trognon = q => { q.cyl(0, 0, 0, .1, .05, C.corail, 8); q.cyl(0, .04, 0, .05, .14, C.creme, 8); q.cyl(0, .17, 0, .1, .05, C.corail, 8); q.tube([[0, .2, 0], [.02, .3, 0]], .015, C.boisf); };
  const tache = (q, col, x = 0, z = 0, r = .5) => { q.cyl(x, 0, z, r, .012, col, 11); for (let i = 0; i < 5; i++) { const a = q.r() * TAU; q.cyl(x + Math.cos(a) * r * .95, 0, z + Math.sin(a) * r * .8, r * (.18 + q.r() * .25), .01, col, 8); } };
  const poussiere = q => { for (let i = 0; i < 20; i++) { const a = q.r() * TAU, d = q.r() * .6, r = .05 + .11 * (1 - d / .6); q.S.boule(Math.cos(a) * d, r * .4, Math.sin(a) * d, r, r * .6, r, q.pick(["#C4B8B0", "#D2C6BC", "#B8ACA8"]), { n: 5, m: 3 }); } };
  const tasOrdures = q => { tache(q, "#CDB8A4", 0, 0, .8); q.a(-.3, 0, -.25, () => sacPoubelle(q)); q.a(.4, .11, .15, () => canette(q), { rz: PI / 2 - .05, ry: .7 }); q.a(.15, 0, .55, () => gobelet(q), { rz: .1 }); q.a(-.55, 0, .35, () => cartonPizza(q, false), { s: .7, ry: .5 }); boulette(q, .55, -.25); boulette(q, -.05, .4, .08); q.a(.62, 0, .45, () => trognon(q)); };
  const balai = q => { q.tube([[0, .35, 0], [0, 2.4, 0]], .045, C.boisc); q.bloc(0, .24, 0, .7, .13, .2, C.corail); for (let i = 0; i < 11; i++) q.tube([[-.3 + i * .06, .27, 0], [-.34 + i * .068, 0, .02]], .032, C.jaune, 5); };
  const pelle = q => { q.bloc(0, 0, .1, .65, .04, .5, C.bleu); q.bloc(0, 0, -.15, .65, .16, .05, C.bleu); for (const s of [-1, 1]) q.bloc(s * .31, 0, .03, .04, .1, .38, C.bleu); q.tube([[0, .1, -.17], [0, .3, -.4], [0, .38, -.62]], .045, C.nuit); };
  const seau = q => { q.cyl(0, 0, 0, .3, .52, C.jaune, 12, { r2: .38 }); q.cyl(0, .5, 0, .36, .03, C.azur, 12); q.tube([[-.38, .45, 0], [-.25, .78, 0], [0, .85, 0], [.25, .78, 0], [.38, .45, 0]], .022, C.metal); q.a(.08, .2, 0, () => { q.tube([[0, 0, 0], [0, 2.0, 0]], .035, C.boisc); q.boule(0, .32, 0, .14, C.blanc, .2, .14); }, { rz: -.18 }); };
  const poubelle = q => { q.cyl(0, 0, 0, .38, .95, C.sarcelle, 12, { r2: .45 }); q.cyl(0, .95, 0, .49, .1, C.menthe, 12); q.boule(0, 1.06, 0, .12, C.sarcelle, .07); };
  const pancarte = q => {
    q.tube([[-.5, 1.75, 0], [0, 2.15, 0], [.5, 1.75, 0]], .018, C.nuit); q.boule(0, 2.16, 0, .045, C.metal);
    q.partie("panneau", () => {
      q.bloc(0, -.75, 0, 1.4, .75, .08, C.creme);
      q.bloc(0, -.69, .045, 1.28, .63, .02, C.vert); q.texte("OUVERT", 0, -.47, .07, .19, C.blanc);
      q.a(0, 0, 0, () => { q.bloc(0, -.69, .045, 1.28, .63, .02, C.rouge); q.texte("FERME", 0, -.47, .07, .19, C.blanc); }, { ry: PI });
    }, { d: 5, place: cles([[0, { y: 1.75, ry: 0 }], [1.8, { y: 1.75, ry: 0 }], [2.5, { y: 1.75, ry: PI }], [4.3, { y: 1.75, ry: PI }], [5, { y: 1.75, ry: TAU }]]) });
  };
  const aLouer = q => { q.cyl(0, 0, 0, .08, 1.9, C.boisf, 8); q.bloc(0, 1.35, .09, 1.6, .75, .08, C.blanc); q.texte("A LOUER", 0, 1.6, .15, .22, C.rouge); };

  cat("livraison", "Livraison et ménage", [
    ["colis_petit", "Petit colis", q => colis(q, .6, .42, .5)], ["colis_moyen", "Colis moyen", q => colis(q, 1.0, .65, .8)], ["colis_grand", "Grand colis", q => colis(q, 1.5, 1.05, 1.0)],
    ["colis_deballage", "Colis qu'on déballe", colisOuvre], ["pile_colis", "Pile de colis", pileColis], ["diable", "Diable", diable], ["tablette", "Tablette de commande", tablette],
    ["ordure_canette", "Canette vide", q => q.a(0, .11, 0, () => canette(q), { rz: PI / 2 })], ["ordure_gobelet", "Gobelet renversé", q => q.a(0, .13, 0, () => gobelet(q), { rz: PI / 2 - .12 })],
    ["ordure_pizza", "Carton de pizza", cartonPizza], ["ordure_papiers", "Boulettes de papier", q => { boulette(q, -.18, 0); boulette(q, .15, .1, .09); boulette(q, .02, -.2, .08); }], ["ordure_trognon", "Trognon", trognon],
    ["sac_poubelle", "Sac poubelle", sacPoubelle], ["tas_ordures", "Tas d'ordures", tasOrdures], ["poussiere", "Poussière", poussiere], ["flaque", "Flaque de soda", q => tache(q, "#DDAF98")], ["traces_boue", "Traces de pas", q => { for (let i = 0; i < 6; i++) q.a((i % 2 ? .16 : -.16), 0, -1 + i * .4, () => { q.cyl(0, 0, 0, .1, .01, "#C4A690", 8); q.cyl(0, 0, -.15, .065, .01, "#C4A690", 7); }); }],
    ["balai", "Balai", balai], ["pelle", "Pelle", pelle], ["seau_serpillere", "Seau et serpillière", seau], ["poubelle", "Poubelle", poubelle], ["pancarte_ouvert", "Pancarte ouvert / fermé", pancarte], ["panneau_a_louer", "Panneau « à louer »", aLouer],
  ]);

  /* ── 3. gestion ── */
  const pcGestion = q => {
    q.partie("comptoir", () => comptoir(q));
    q.a(-.45, 1.29, -.1, () => q.partie("ecran", () => { q.bloc(0, 0, 0, .5, .05, .3, C.ardoise); q.tube([[0, .03, 0], [0, .25, -.04]], .04, C.ardoise); q.bloc(0, .18, 0, 1.0, .65, .07, C.nuit); q.a(0, .22, .036, () => dalle(q, .93, .57, 0, "gerance")); }), { ry: PI - .25 });
    q.a(-.4, 1.29, .28, () => q.partie("clavier", () => clavier(q, false)), { ry: PI, s: .8 });
    q.a(.65, 1.29, .05, () => q.partie("caisse", () => caisse(q)), { ry: PI, s: .85 });
  };
  const caisse = q => {
    q.bloc(0, 0, 0, .9, .28, .75, C.ardoise); q.a(0, .27, -.06, () => { q.bloc(0, 0, 0, .72, .18, .45, C.gris); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) q.bloc(-.16 + i * .1, .18, -.1 + j * .1, .07, .03, .07, i === 3 ? C.corail : C.blanc, .01); }, { rx: .15 });
    q.tube([[.24, .4, -.2], [.28, .66, -.26]], .03, C.ardoise); q.a(.28, .62, -.28, () => { q.bloc(0, 0, 0, .34, .2, .08, C.nuit); q.lueur(() => q.bloc(0, .04, .045, .26, .11, .01, C.vert, 0)); });
    q.partie("tiroir", () => { q.bloc(0, 0, 0, .8, .18, .65, C.metal, .02); for (let i = 0; i < 4; i++) q.bloc(-.27 + i * .18, .175, .08, .14, .03, .34, i < 2 ? C.vert : C.jaune, .006); }, { d: 3.5, place: cles([[0, { y: .045, z: .03 }], [.8, { y: .045, z: .03 }], [1.1, { y: .045, z: .52 }], [2.4, { y: .045, z: .52 }], [2.8, { y: .045, z: .03 }], [3.5, { y: .045, z: .03 }]]) });
  };
  const billet = (q, y, col, rz = 0) => q.a(0, y, 0, () => { q.bloc(0, 0, 0, .62, .018, .32, col, .004); q.cyl(0, .012, 0, .09, .01, C.menthe, 10); }, { ry: rz });
  const liasse = q => { for (let i = 0; i < 9; i++) billet(q, i * .02, i % 2 ? "#B4CFAE" : "#C6DDBC", (q.r() - .5) * .16); q.bloc(0, -.002, 0, .12, .19, .335, C.creme, .004); };
  const piecesTas = q => { for (const [x, z, n] of [[-.18, 0, 7], [.14, -.08, 4], [.1, .2, 2]]) for (let i = 0; i < n; i++) q.cyl(x + (q.r() - .5) * .03, i * .045, z, .13, .04, i % 3 ? C.jaune : C.orange, 12); q.a(.36, .02, .14, () => q.cyl(0, -.02, 0, .13, .04, C.jaune), { rz: .3 }); };
  const factures = q => { for (let i = 0; i < 4; i++) q.a((q.r() - .5) * .1, i * .014, (q.r() - .5) * .1, () => q.bloc(0, 0, 0, .6, .012, .8, i === 3 ? C.blanc : C.creme, .003), { ry: (q.r() - .5) * .5 }); q.a(0, .058, 0, () => { for (let i = 0; i < 6; i++) q.bloc(-.06, 0, -.24 + i * .09, .36, .006, .03, C.gris, 0); q.bloc(.1, 0, .31, .24, .008, .1, C.rouge, 0); q.bloc(-.15, 0, -.32, .18, .008, .07, C.sarcelle, 0); }); };
  const compteur = q => { q.bloc(0, 0, 0, .9, 1.25, .25, C.gris); q.bloc(0, .65, .135, .72, .48, .03, C.nuit); q.lueur(() => q.texte("1202", 0, .82, .165, .17, C.cyan)); q.disque(0, .38, .14, .22, .03, C.blanc); q.partie("disque", () => { q.disque(0, 0, 0, .15, .03, C.metal); q.bloc(0, .06, .02, .04, .08, .012, C.rouge, 0); }, { d: 2, place: t => ({ x: 0, y: .38, z: .165, rz: -t / 2 * TAU }) }); q.lueur(() => q.boule(.32, .16, .14, .035, C.corail)); };
  const disjoncteur = q => {
    q.bloc(0, 0, 0, 1.1, 1.3, .22, C.gris); q.bloc(0, .1, .115, .94, 1.1, .02, C.ardoise);
    for (let i = 0; i < 4; i++) q.bloc(-.33 + i * .22, .25, .13, .16, .34, .06, C.blanc);
    q.bloc(0, .68, .13, .5, .42, .05, C.jaune);
    q.partie("levier", () => { q.tube([[0, 0, 0], [0, .24, .08]], .045, C.metal); q.bloc(0, .22, .09, .26, .11, .1, C.rouge); }, { d: 4, place: cles([[0, { y: .89, z: .16, rx: 0 }], [1.4, { y: .89, z: .16, rx: 0 }], [1.6, { y: .89, z: .16, rx: 2.3 }], [3.1, { y: .89, z: .16, rx: 2.3 }], [3.4, { y: .89, z: .16, rx: 0 }], [4, { y: .89, z: .16 }]]) });
    q.partie("voyant", () => q.lueur(() => q.boule(0, 0, 0, .06, C.vert)), { d: 4, place: t => ({ x: .36, y: 1.14, z: .14, s: t > 1.6 && t < 3.3 ? .001 : 1 }) });
  };
  /* des jaquettes inventées : une couleur, un motif */
  const jaquette = (q, i) => {
    const fond = [C.violet, C.sarcelle, C.corail, C.nuit, C.vert, C.orange][i % 6], motif = [C.jaune, C.rose, C.blanc, C.cyan, C.creme, C.azur][i % 6];
    q.bloc(0, 0, 0, .46, .64, .09, fond, .015); q.bloc(0, .52, .048, .4, .07, .01, C.blanc, 0);
    const z = .05;
    [() => q.disque(0, .28, z, .13, .012, motif), () => { q.tri([-.16, .14, z], [0, .44, z], [.16, .14, z], motif); }, () => { q.bloc(0, .16, z, .26, .1, .012, motif, 0); q.bloc(0, .26, z, .09, .18, .012, motif, 0); }, () => { q.tri([-.15, .3, z], [0, .45, z], [.15, .3, z], motif); q.tri([-.15, .3, z], [.15, .3, z], [0, .13, z], motif); }, () => { q.disque(-.07, .26, z, .09, .012, motif); q.disque(.07, .32, z, .09, .012, motif); }, () => { for (let k = 0; k < 3; k++) q.bloc(-.1 + k * .1, .14, z, .07, .1 + k * .09, .012, motif, 0); }][i % 6]();
  };
  const etagereJeux = q => { for (const s of [-1, 1]) q.bloc(s * 1.05, 0, 0, .1, 2.6, .5, C.boisf); q.bloc(0, 0, -.22, 2.1, 2.6, .06, C.boisc); for (let j = 0; j < 3; j++) { q.bloc(0, .15 + j * .82, 0, 2.1, .08, .48, C.bois); for (let i = 0; i < 4; i++) q.a(-.72 + i * .48, .23 + j * .82, .08, () => jaquette(q, i + j * 4), { ry: (q.r() - .5) * .15 }); } };
  const boiteOutils = q => { q.bloc(0, 0, 0, 1.0, .4, .5, C.rouge); q.bloc(0, .39, 0, 1.04, .14, .54, C.corail); q.tube([[-.22, .5, 0], [-.18, .68, 0], [.18, .68, 0], [.22, .5, 0]], .035, C.nuit); for (const s of [-1, 1]) q.bloc(s * .3, .34, .28, .1, .14, .03, C.metal); };
  const tournevis = q => { q.a(0, .06, 0, () => { q.cyl(0, 0, 0, .065, .3, C.jaune, 8); q.cyl(0, .3, 0, .028, .34, C.metal, 8); }, { rz: PI / 2 }); };
  const fumee = (q, x, y, z, d = 2.4, n = 3) => { for (let i = 0; i < n; i++) q.partie("fumee_" + (i + 1), () => { q.boule(0, 0, 0, .14, "#D6D0D4"); q.boule(.1, .05, 0, .09, "#E4DEDF"); }, { d, place: t => { const u = (t / d + i / n) % 1; return { x: x + Math.sin(u * 5 + i) * .12, y: y + u * .9, z, s: Math.sin(u * PI) * 1.2 }; } }); };
  const eclairs = (q, x, y, z, d = 1.2) => q.partie("etincelles", () => { for (let i = 0; i < 6; i++) q.a(0, 0, 0, () => q.lueur(() => q.tri([0, .05, 0], [.03, .22, 0], [-.04, .12, 0], C.jaune)), { rz: i / 6 * TAU + .3 }); }, { d, place: t => ({ x, y, z, rz: Math.floor(t * 10) * 1.3, s: Math.floor(t * 10) % 3 ? .001 : 1 }) });
  const fele = (q, x, y, z, k = 1) => { for (const pts of [[[0, 0], [.2, .17], [.45, .22]], [[0, 0], [-.22, .1], [-.32, .28]], [[0, 0], [.08, -.2], [.3, -.27]], [[0, 0], [-.2, -.14], [-.44, -.16]]]) q.tube(pts.map(([u, v]) => [x + u * k, y + v * k, z]), .009, C.blanc, 4); };
  const pcPanne = q => { q.partie("tour", () => tourBase(q)); eclairs(q, .24, .7, .48); fumee(q, 0, 1.05, -.1); q.a(.04, .5, .48, () => q.bloc(0, 0, 0, .3, .06, .02, C.nuit, 0), { rz: .35 }); };
  const ecranCasse = q => { ecranPlat(q, "jeu_nuages"); q.bloc(0, .27, .045, 1.1, .62, .008, C.ecran, 0); fele(q, .12, .58, .06); eclairs(q, .14, .6, .09); };
  const clavierCasse = q => { q.a(-.24, 0, .02, () => q.bloc(0, 0, 0, .46, .06, .36, C.creme), { ry: .16 }); q.a(.27, 0, -.02, () => q.bloc(0, 0, 0, .44, .06, .36, C.creme), { ry: -.22 }); for (let i = 0; i < 16; i++) q.a((q.r() - .5) * 1.25, .06 * (q.r() < .5 ? 0 : 1), (q.r() - .5) * .75, () => q.bloc(0, 0, 0, .062, .035, .056, C.blanc, .01), { ry: q.r() * 3, rz: (q.r() - .5) * .5 }); };
  const etoile = (q, x, y, z, r, col) => { for (let i = 0; i < 10; i++) { const a = PI / 2 + i / 10 * TAU, b = a + TAU / 10, ra = i % 2 ? r * .5 : r, rb = i % 2 ? r : r * .5; q.tri([x, y, z + r * .3], [x + Math.cos(a) * ra, y + Math.sin(a) * ra, z], [x + Math.cos(b) * rb, y + Math.sin(b) * rb, z], col).tri([x, y, z - r * .3], [x + Math.cos(b) * rb, y + Math.sin(b) * rb, z], [x + Math.cos(a) * ra, y + Math.sin(a) * ra, z], col); } };
  const avis = q => { for (let i = 0; i < 5; i++) q.partie("etoile_" + (i + 1), () => q.lueur(() => etoile(q, 0, 0, 0, .25, i < 4 ? C.jaune : C.gris)), { d: 3, place: t => ({ x: (i - 2) * .56, y: .5 + Math.sin(i / 4 * PI) * .18 + Math.max(0, Math.sin((t * 2 - i * .25) / 3 * TAU)) * .12, ry: Math.sin(t / 3 * TAU + i) * .3 }) }); };

  cat("gestion", "Gestion et réparations", [
    ["pc_gestion", "PC de gestion", pcGestion], ["caisse", "Caisse enregistreuse", caisse], ["liasse", "Liasse de billets", liasse], ["pieces", "Pièces", piecesTas], ["factures", "Factures et loyer", factures],
    ["compteur_electrique", "Compteur électrique", compteur], ["disjoncteur", "Disjoncteur", disjoncteur], ["etagere_jeux", "Étagère de licences", etagereJeux],
    ...["Royaume des Nuages", "Pic Rouge", "Podium Turbo", "Éclat Noir", "Deux Lunes", "Bâtisseurs"].map((n, i) => ["jeu_" + (i + 1), "Jeu « " + n + " »", q => jaquette(q, i)]),
    ["boite_outils", "Boîte à outils", boiteOutils], ["tournevis", "Tournevis", tournevis], ["pc_en_panne", "PC en panne", pcPanne], ["ecran_casse", "Écran fêlé", ecranCasse], ["clavier_casse", "Clavier cassé", clavierCasse], ["avis_etoiles", "Avis des clients", avis],
  ]);

  /* ── 4. confort et activités ── */
  const clim = q => { q.bloc(0, 0, 0, 2.0, .62, .42, C.blanc, .12); q.bloc(0, .08, .215, 1.75, .12, .02, C.ardoise, 0); q.lueur(() => q.disque(.75, .45, .215, .03, .02, C.cyan, 8)); q.partie("volet", () => q.bloc(0, -.015, .05, 1.75, .03, .13, C.gris, .008), { d: 3, place: t => ({ x: 0, y: .12, z: .21, rx: .35 + Math.sin(t / 3 * TAU) * .35 }) }); for (let i = 0; i < 3; i++) q.partie("souffle_" + (i + 1), () => q.tube([[-.25, 0, 0], [0, .03, 0], [.25, 0, 0]], .022, C.azur, 4), { d: 3, place: t => { const u = (t + i) % 3 / 3; return { x: (i - 1) * .5, y: -.05 - u * .45, z: .3 + u * .4, s: Math.sin(u * PI) }; } }); };
  const radiateur = q => { for (let i = 0; i < 8; i++) q.bloc(-.7 + i * .2, .14, 0, .14, .85, .22, C.blanc, .06); for (const y of [.24, .86]) q.tube([[-.8, y, 0], [.8, y, 0]], .05, C.gris); for (const s of [-1, 1]) q.bloc(s * .68, 0, 0, .12, .16, .32, C.gris); q.boule(.85, .86, 0, .08, C.corail); };
  const chauffage = q => { q.bloc(0, 0, 0, .9, .12, .4, C.ardoise); q.bloc(0, .1, 0, .78, 1.0, .26, C.creme, .1); q.bloc(0, .22, .135, .6, .65, .02, C.nuit); q.lueur(() => { for (let i = 0; i < 3; i++) q.bloc(0, .3 + i * .2, .15, .5, .06, .02, C.orange, .008); }); q.cyl(.2, 1.08, 0, .06, .08, C.corail, 8); };
  const ventilateur = q => { q.cyl(0, 0, 0, .42, .1, C.ardoise); q.cyl(0, .08, 0, .05, 1.6, C.metal, 8); q.partie("tete", () => { q.disque(0, 0, -.1, .17, .22, C.ardoise); q.anneau(0, 0, .1, .6, .025, C.metal, 20); q.anneau(0, 0, .1, .35, .015, C.metal, 16); for (let i = 0; i < 8; i++) q.tube([[0, 0, .14], [Math.cos(i / 8 * TAU) * .6, Math.sin(i / 8 * TAU) * .6, .1]], .012, C.metal, 4); q.a(0, 0, .05, () => { for (let i = 0; i < 4; i++) q.a(0, 0, 0, () => { q.tri([0, 0, 0], [.5, .05, .03], [.34, .36, -.02], C.azur); q.tri([0, 0, -.005], [.34, .36, -.025], [.5, .05, .025], C.azur); }, { rz: i / 4 * TAU }); }); }, { d: 4, place: t => ({ x: 0, y: 1.8, z: 0, ry: Math.sin(t / 4 * TAU) * .7, rz: 0 }) }); };
  /* la manette posée dans le salon : le niveau gaming, à la couleur demandée */
  const manette = (q, col = C.lilas) => q.a(0, 0, 0, () => { coque(q, col, C.blanc); gachettes(q, C.blanc); croix(q, -.27, .168, -.045, C.nuit); quatre(q, [C.jaune, C.corail, C.vert, C.bleu]); for (const s of [-1, 1]) stick(q, s * .11, C.ardoise, C.nuit); }, { s: .75 });
  const console_ = q => { q.bloc(0, 0, 0, .95, .22, .65, C.blanc); q.bloc(0, .215, 0, .6, .03, .65, C.nuit); q.lueur(() => q.bloc(0, .09, .33, .5, .025, .012, C.cyan, 0)); q.cyl(.3, .22, .15, .06, .02, C.gris, 10); };
  const tele = (q, jeu = "jeu_batisseurs") => { q.bloc(0, 0, 0, 2.4, .55, .65, C.boisf); for (let i = 0; i < 3; i++) q.bloc(-.75 + i * .75, .1, .33, .6, .35, .02, C.bois); q.bloc(0, .55, -.05, .6, .06, .3, C.nuit); q.bloc(0, .6, -.08, 2.3, 1.35, .09, C.nuit); q.a(0, .66, -.03, () => dalle(q, 2.18, 1.23, 0, jeu)); };
  const canape = (q, col = C.corail) => { q.bloc(0, 0, 0, 2.4, .45, 1.0, col, .12); q.bloc(0, .4, -.38, 2.4, .85, .28, col, .12); for (const s of [-1, 1]) q.bloc(s * 1.12, .3, .02, .28, .5, .98, col, .12); for (const s of [-1, 1]) q.bloc(s * .5, .43, .08, .96, .14, .75, C.rose, .06); };
  const coinConsole = q => { q.a(0, 0, -1.3, () => { q.partie("meuble_tele", () => tele(q)); q.a(.7, .55, .25, () => q.partie("console", () => console_(q)), { s: .6 }); }); q.a(0, 0, 1.2, () => q.partie("canape", () => canape(q)), { ry: PI }); q.a(0, 0, .1, () => { q.cyl(0, 0, 0, 1.2, .02, C.lilas, 18); q.partie("table", () => { pieds4(q, 1.0, .6, .38, C.boisf); q.bloc(0, .38, 0, 1.1, .08, .7, C.boisc); }); for (const s of [-1, 1]) q.a(s * .25, .46, 0, () => q.partie("manette_" + (s > 0 ? 2 : 1), () => manette(q, s > 0 ? C.rose : C.menthe)), { ry: s * .4, s: .8 }); }); };
  const borne = (q, col, decor, titre) => {
    q.bloc(0, 0, -.1, 1.15, 1.25, .8, col); q.bloc(0, 1.2, -.3, 1.15, 1.25, .45, col); q.bloc(0, 2.42, -.18, 1.2, .38, .7, C.nuit);
    q.lueur(() => q.bloc(0, 2.47, .18, 1.04, .28, .02, C.creme, 0)); q.texte(titre, 0, 2.52, .2, .18, col);
    for (const s of [-1, 1]) q.bloc(s * .55, 1.15, .02, .06, 1.3, .35, col);
    q.bloc(0, 1.38, -.07, 1.0, .98, .04, C.nuit); q.a(0, 1.44, -.04, () => dalle(q, .88, .84, 0, decor));
    q.lueur(() => q.bloc(0, .2, .31, .8, .06, .02, C.jaune, 0)); q.bloc(0, .4, .31, .34, .4, .03, C.ardoise); q.disque(0, .66, .33, .04, .02, C.jaune, 8);
  };
  const pupitre = q => q.bloc(0, 1.17, .22, 1.2, .14, .55, C.ardoise);
  const borneCombat = q => { borne(q, C.rouge, "jeu_duel", "DUEL"); pupitre(q); q.partie("manche", () => { q.tube([[0, 0, 0], [0, .24, 0]], .03, C.metal); q.boule(0, .27, 0, .08, C.jaune); }, { d: 1.6, place: t => ({ x: -.3, y: 1.31, z: .24, rz: Math.sin(t / 1.6 * TAU) * .45, rx: Math.cos(t / 1.6 * TAU * 2) * .3 }) }); for (let i = 0; i < 4; i++) q.cyl(.05 + (i % 2) * .2 + (i > 1 ? .08 : 0), 1.31, .16 + (i > 1 ? .17 : 0), .06, .05, GAIS[i], 10); };
  const borneCourse = q => { borne(q, C.sarcelle, "jeu_course", "TURBO"); pupitre(q); q.partie("volant", () => { q.anneau(0, 0, 0, .27, .045, C.nuit, 18); q.tube([[-.27, 0, 0], [.27, 0, 0]], .03, C.nuit); q.disque(0, 0, 0, .07, .07, C.corail); }, { d: 2.4, place: t => ({ x: 0, y: 1.6, z: .4, rx: -.35, rz: Math.sin(t / 2.4 * TAU) * .9 }) }); q.tube([[0, 1.3, .25], [0, 1.6, .38]], .04, C.metal); q.bloc(0, 0, 1.2, .9, .35, .8, C.nuit); q.a(0, .35, 1.45, () => chaiseBaquet(q)); };
  const chaiseBaquet = q => { q.bloc(0, 0, -.25, .75, .16, .7, C.corail); q.bloc(0, .1, .12, .75, .9, .18, C.corail); };
  const borneDanse = q => { borne(q, C.violet, "jeu_nuages", "DANSE"); q.bloc(0, 0, 1.15, 2.0, .16, 1.6, C.ardoise); [[-.5, 1.15, C.rose], [.5, 1.15, C.cyan], [0, .65, C.jaune], [0, 1.65, C.vert]].forEach(([x, z, c], i) => q.partie("dalle_" + (i + 1), () => q.lueur(() => { q.bloc(0, 0, 0, .46, .04, .46, c, .01); q.a(0, .045, 0, () => q.tri([-.14, 0, .08], [0, 0, -.15], [.14, 0, .08], C.blanc), { ry: [PI / 2, -PI / 2, 0, PI][i] }); }), { d: 1.6, place: t => ({ x, y: .16, z, sy: Math.floor(t * 2.5) % 4 === i ? 2.6 : 1 }) })); };
  const babyfoot = q => { pieds4(q, 1.9, 1.15, .9, C.boisf, .09); q.bloc(0, .75, 0, 2.0, .3, 1.2, C.bois); q.bloc(0, 1.04, 0, 1.8, .015, 1.0, C.vert, 0); for (const s of [-1, 1]) q.bloc(s * .94, 1.0, 0, .08, .18, 1.2, C.boisc), q.bloc(0, 1.0, s * .56, 1.96, .18, .08, C.boisc); for (let i = 0; i < 4; i++) { const x = -.66 + i * .44, col = i % 2 ? C.bleu : C.corail; q.partie("barre_" + (i + 1), () => { q.tube([[0, 0, -.85], [0, 0, .85]], .025, C.metal, 6); q.boule(0, 0, i % 2 ? -.86 : .86, .07, C.nuit); for (const z of i === 0 || i === 3 ? [0] : [-.25, .25]) { q.bloc(0, -.14, z, .08, .2, .11, col); q.boule(0, .1, z, .065, col); } }, { d: 2, place: t => ({ x, y: 1.19, z: Math.sin(t / 2 * TAU + i) * .14, rz: Math.sin(t / 2 * TAU * 2 + i * 2) * .9 }) }); } q.boule(.1, 1.08, .15, .05, C.blanc); };
  const casqueVR = q => { q.bloc(0, .05, .12, .62, .32, .26, C.blanc, .1); q.bloc(0, .1, .255, .52, .2, .02, C.nuit, .008); q.lueur(() => q.bloc(0, .19, .272, .36, .025, .01, C.cyan, 0)); q.tube(Array.from({ length: 11 }, (_, i) => { const a = -.25 + i / 10 * (PI + .5); return [Math.cos(a) * .3, .21, .1 - Math.sin(a) * .34]; }), .045, C.ardoise); q.tube([[0, .36, .15], [0, .44, -.05], [0, .22, -.24]], .04, C.ardoise); };
  const manetteVR = q => { q.a(0, .25, 0, () => { q.tube([[0, -.24, .06], [0, 0, 0]], .055, C.blanc, 8); q.anneau(0, .09, 0, .13, .028, C.ardoise, 14); q.lueur(() => q.boule(0, .02, .05, .032, C.cyan)); }); };
  const stationVR = q => { q.cyl(0, 0, 0, 1.4, .08, C.ardoise, 22); q.lueur(() => { for (let i = 0; i < 22; i++) q.boule(Math.cos(i / 22 * TAU) * 1.28, .09, Math.sin(i / 22 * TAU) * 1.28, .045, i % 2 ? C.cyan : C.fluo); }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + PI / 3; q.cyl(Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3, .06, 2.1, C.metal, 8); q.bloc(Math.cos(a) * 1.3, 2.05, Math.sin(a) * 1.3, .2, .2, .2, C.nuit); }
    q.partie("anneau", () => q.tube(Array.from({ length: 25 }, (_, i) => [Math.cos(i / 24 * TAU) * .9, 0, Math.sin(i / 24 * TAU) * .9]), .055, C.violet, 6), { d: 3, place: t => ({ x: 0, y: 1.5 + Math.sin(t / 3 * TAU) * .08, ry: t / 3 * TAU }) });
    q.partie("casque_vr", () => casqueVR(q), { d: 3, place: t => ({ x: 0, y: 1.75 + Math.sin(t / 3 * TAU + 1) * .09, ry: Math.sin(t / 3 * TAU) * .6 }) });
    for (const s of [-1, 1]) q.partie("manette_" + (s > 0 ? "droite" : "gauche"), () => manetteVR(q), { d: 3, place: t => ({ x: s * .55, y: .85 + Math.sin(t / 3 * TAU + s * 2) * .12, z: .35 }) }); };
  const plante = q => { q.cyl(0, 0, 0, .28, .5, C.corail, 10, { r2: .36 }); q.cyl(0, .47, 0, .32, .04, C.boisf, 10); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = .9 + (i % 3) * .28, x = Math.cos(a) * .3, z = Math.sin(a) * .3; q.tube([[0, .45, 0], [x * .6, h * .85, z * .6], [x, h, z]], .022, C.vert, 5); q.a(x, h, z, () => q.boule(.08, 0, 0, .2, i % 2 ? C.vert : C.menthe, .05, .12), { ry: -a, rz: -.25 }); } };
  const lampeNeon = q => { q.cyl(0, 0, 0, .3, .07, C.nuit); q.cyl(0, .05, 0, .04, .25, C.metal, 8); q.partie("tube", () => q.lueur(() => { q.cyl(0, 0, 0, .1, 1.5, C.fluo, 10); }), { d: 4, place: t => ({ y: .3, sx: 1 + Math.sin(t / 4 * TAU) * .12, sz: 1 + Math.sin(t / 4 * TAU) * .12 }) }); q.cyl(0, 1.8, 0, .12, .08, C.nuit); };
  const affiche = (q, i = 0) => { q.bloc(0, 0, 0, 1.0, 1.4, .05, C.blanc); q.a(0, .12, .02, () => q.a(0, 0, 0, () => jaquette(q, i + 2), { s: 1.9, sz: .5 })); };

  cat("confort", "Confort et activités", [
    ["climatiseur", "Climatiseur", clim], ["radiateur", "Radiateur", radiateur], ["chauffage_appoint", "Chauffage d'appoint", chauffage], ["ventilateur", "Ventilateur", ventilateur],
    ["borne_combat", "Borne de combat", borneCombat], ["borne_course", "Borne de course", borneCourse], ["borne_danse", "Borne de danse", borneDanse], ["babyfoot", "Baby-foot", babyfoot],
    ["console", "Console de salon", console_], ["manette", "Manette", manetteNiv(2)], ["meuble_tele", "Télé et meuble", tele], ["canape", "Canapé", canape], ["coin_console", "Coin console complet", coinConsole],
    ["casque_vr", "Casque VR", casqueVR], ["manette_vr", "Manette VR", manetteVR], ["station_vr", "Station VR", stationVR], ["plante", "Plante verte", plante], ["lampe_neon", "Lampe néon", lampeNeon], ["affiche", "Affiche de jeu", affiche],
    ["succulente", "Petite succulente", succulente], ["mug", "Mug", mug], ["coussin", "Coussin cœur", coussin], ["tapis_rond", "Tapis rond", q => tapisRond(q, 1.35, C.rose)], ["guirlande", "Guirlande lumineuse", q => guirlande(q, -2, 2, .3, 0, 12)],
  ]);

  /* ── 5. à boire et à manger ── */
  const tasse = (q, col = C.corail) => { q.cyl(0, 0, 0, .13, .24, col, 12); q.cyl(0, .22, 0, .11, .025, C.boisf, 12); q.anneau(.16, .12, 0, .07, .022, col, 10); };
  const vapeur = (q, x, y, z, d = 2.4) => { for (let i = 0; i < 3; i++) q.partie("vapeur_" + (i + 1), () => q.tube([[0, 0, 0], [.04, .07, 0], [-.01, .14, 0]], .022, C.blanc, 4), { d, place: t => { const u = (t / d + i / 3) % 1; return { x: x + (i - 1) * .06, y: y + u * .35, z, s: Math.sin(u * PI) }; } }); };
  const machineCafe = q => { q.bloc(0, 0, 0, 1.0, .18, .75, C.ardoise); q.bloc(0, .16, -.2, 1.0, 1.05, .35, C.corail); q.bloc(0, .95, .04, 1.0, .32, .65, C.corail); q.lueur(() => q.bloc(-.2, 1.04, .375, .34, .15, .01, C.cyan, 0)); for (let i = 0; i < 3; i++) q.cyl(.16 + i * .13, 1.25, .08, .045, .05, GAIS[i], 8); q.cyl(0, .82, .14, .08, .15, C.metal, 8); q.a(0, .17, .14, () => q.partie("tasse", () => tasse(q, C.blanc))); q.partie("filet", () => q.cyl(0, 0, 0, .025, .42, C.boisf, 6), { d: 3.5, place: t => ({ x: 0, y: .4, z: .14, s: t > .4 && t < 2.4 ? 1 : .001 }) }); vapeur(q, 0, .45, .16); };
  const soda = (q, col = C.bleu) => canette(q, col);
  const bouteille = (q, col = C.azur) => { q.cyl(0, 0, 0, .11, .34, col, 10); q.cyl(0, .33, 0, .11, .14, col, 10, { r2: .045, b: .01 }); q.cyl(0, .46, 0, .052, .06, C.bleu, 8); q.cyl(0, .12, 0, .114, .11, C.blanc, 10, { b: .003 }); };
  const chips = (q, col = C.jaune) => { q.bloc(0, 0, 0, .36, .45, .16, col, .07); q.bloc(0, .44, 0, .34, .07, .04, col, .01); q.disque(0, .24, .085, .09, .01, C.corail); q.disque(0, .24, .093, .055, .008, C.creme); };
  const burger = q => { q.cyl(0, 0, 0, .24, .09, "#E8BC84", 12); q.cyl(0, .09, 0, .25, .07, C.boisf, 12); q.bloc(0, .16, 0, .44, .025, .44, C.jaune, .006); q.cyl(0, .185, 0, .27, .03, C.vert, 9); q.cyl(0, .215, 0, .23, .03, C.rouge, 12); q.S.tour([[.44, .02, .02], [.41, .15, .15], [.33, .23, .23], [.245, .25, .25]], 12, "#EDC48A", { o: { uni: 1 } }); for (let i = 0; i < 7; i++) q.boule(Math.cos(i * 2.4) * .12, .41 - (i % 3) * .012, Math.sin(i * 2.4) * .12, .018, C.creme); };
  const hotdog = q => { q.bloc(0, 0, 0, .66, .15, .28, "#EDC48A", .07); q.tube([[-.34, .17, 0], [0, .19, 0], [.34, .17, 0]], .075, C.rouge, 8); q.tube(Array.from({ length: 9 }, (_, i) => [-.28 + i * .07, .27, (i % 2 ? .035 : -.035)]), .016, C.jaune, 4); };
  const frites = q => { q.bloc(0, 0, 0, .34, .34, .2, C.rouge, .03); q.disque(0, .18, .105, .07, .01, C.jaune); for (let i = 0; i < 14; i++) q.a(-.12 + (i % 5) * .06, .28, -.05 + (i % 3) * .05, () => q.bloc(0, 0, 0, .045, .18 + q.r() * .12, .045, C.jaune, .008), { rz: (q.r() - .5) * .3 }); };
  const pizza = q => { const pts = [[0, -.35], [-.28, .3], [.28, .3]]; for (let i = 0; i < 3; i++) { const a = pts[i], b = pts[(i + 1) % 3]; q.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], .06, b[1]], [a[0], .06, a[1]], "#E8BC84"); } q.tri([0, .06, -.35], [-.28, .06, .3], [.28, .06, .3], C.jaune); q.tube([[-.29, .07, .31], [0, .08, .34], [.29, .07, .31]], .05, "#E8BC84", 7); for (const [x, z] of [[-.08, .12], [.1, .17], [0, -.1]]) q.cyl(x, .055, z, .06, .02, C.rouge, 8); };
  const sandwich = q => { const t = (y, h, col, k = 1) => { const p = [[-.3 * k, -.22 * k], [.3 * k, -.22 * k], [0, .3 * k]]; for (let i = 0; i < 3; i++) { const a = p[i], b = p[(i + 1) % 3]; q.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], col); } q.tri([p[0][0], y + h, p[0][1]], [p[1][0], y + h, p[1][1]], [p[2][0], y + h, p[2][1]], col); }; t(0, .08, C.creme); t(.08, .03, C.vert, 1.08); t(.11, .04, C.corail); t(.15, .03, C.jaune, 1.05); t(.18, .08, C.creme); };
  const nouilles = q => { q.cyl(0, 0, 0, .18, .34, C.blanc, 12, { r2: .25 }); q.cyl(0, .1, 0, .213, .12, C.corail, 12, { r2: .236, b: .004 }); q.cyl(0, .32, 0, .23, .03, C.jaune, 12); for (const s of [-1, 1]) q.tube([[s * .04, .3, 0], [s * .1 + .06, .68, -.05]], .015, C.bois, 5); vapeur(q, -.05, .4, 0); };
  const chocolat = q => { q.bloc(0, 0, 0, .52, .09, .18, C.violet, .03); q.bloc(0, .088, 0, .22, .008, .14, C.jaune, 0); q.bloc(.3, .01, 0, .1, .07, .15, C.boisf, .015); };
  const plateau = q => { q.bloc(0, 0, 0, 1.2, .06, .8, C.sarcelle); q.a(-.3, .06, .05, () => q.partie("burger", () => burger(q))); q.a(.22, .06, -.15, () => q.partie("frites", () => frites(q))); q.a(.35, .06, .2, () => q.partie("soda", () => soda(q))); };
  const distributeur = q => { q.bloc(0, 0, 0, 1.4, 2.7, .8, C.sarcelle, .08); q.bloc(-.2, .75, .41, .85, 1.75, .02, C.nuit); for (let j = 0; j < 4; j++) { q.bloc(-.2, .8 + j * .43, .43, .85, .03, .08, C.metal, 0); for (let i = 0; i < 3; i++) q.a(-.47 + i * .27, .83 + j * .43, .45, () => [q2 => chips(q2, GAIS[(i + j) % 6]), q2 => soda(q2, GAIS[(i * 2 + j) % 6]), chocolat, q2 => chips(q2, GAIS[(i + 3) % 6])][j](q), { s: j === 2 ? .45 : .6 }); } q.bloc(.48, 1.2, .41, .3, .9, .03, C.blanc); q.lueur(() => q.bloc(.48, 1.9, .43, .22, .12, .01, C.cyan, 0)); for (let i = 0; i < 9; i++) q.bloc(.4 + (i % 3) * .08, 1.4 + (i / 3 | 0) * .1, .43, .05, .06, .02, C.ardoise, .008); q.bloc(-.2, .2, .41, .85, .35, .03, C.ardoise); q.partie("produit", () => soda(q, C.corail), { d: 3, place: cles([[0, { x: -.2, y: 1.7, z: .45, s: .6 }], [.8, { x: -.2, y: 1.7, z: .52, s: .6 }], [1.3, { x: -.2, y: .25, z: .52, s: .6, rz: PI / 2 }], [2.4, { x: -.2, y: .25, z: .52, s: .6, rz: PI / 2 }], [2.5, { x: -.2, y: .25, z: .45, s: .001 }], [3, { x: -.2, y: 1.7, z: .45, s: .001 }]]) }); };
  const frigoBoissons = q => { q.bloc(0, 0, 0, 1.4, 2.5, .8, C.blanc, .08); q.bloc(0, .25, .405, 1.2, 2.0, .02, C.azur, 0); q.lueur(() => q.bloc(0, 2.27, .405, 1.2, .16, .02, C.corail, 0)); for (let j = 0; j < 4; j++) { q.bloc(0, .3 + j * .48, .42, 1.2, .03, .1, C.metal, 0); for (let i = 0; i < 5; i++) q.a(-.46 + i * .23, .33 + j * .48, .47, () => (j % 2 ? bouteille : soda)(q, GAIS[(i + j) % 6]), { s: .65 }); } q.tube([[.55, 1.0, .55], [.55, 1.5, .55]], .03, C.metal); };
  const comptoirCuisine = q => { q.bloc(0, 0, 0, 2.4, 1.05, 1.0, C.menthe); q.bloc(0, 1.05, 0, 2.5, .12, 1.08, C.boisc); for (const x of [-.8, 0, .8]) { q.bloc(x, .15, .51, .68, .75, .03, C.blanc); q.boule(x + .22, .6, .54, .04, C.ardoise); } };
  const plaque = q => { q.bloc(0, 0, 0, 1.1, .16, .8, C.ardoise); q.disque(-.22, .17, 0, .001, .001, C.nuit); q.cyl(-.22, .155, 0, .28, .015, C.nuit, 14); q.cyl(.3, .155, 0, .18, .015, C.nuit, 12); q.lueur(() => q.anneau(-.22, .175, 0, .001, .001, C.orange, 4)); for (let i = 0; i < 3; i++) q.cyl(-.3 + i * .25, .05, .4, .05, .05, C.blanc, 8); q.cyl(-.22, .17, 0, .3, .08, C.nuit, 14, { r2: .36 }); q.tube([[.1, .22, .05], [.55, .25, .2]], .04, C.nuit); q.partie("steak", () => { q.cyl(0, -.035, 0, .19, .07, C.boisf, 12); q.cyl(0, .02, 0, .12, .016, "#A17A68", 10); }, { d: 2.4, place: cles([[0, { x: -.22, y: .29 }], [.9, { x: -.22, y: .29 }], [1.25, { x: -.22, y: .9, rx: PI }], [1.6, { x: -.22, y: .29, rx: TAU }], [2.4, { x: -.22, y: .29, rx: TAU }]]) }); vapeur(q, -.22, .35, -.15); };
  const friteuse = q => { q.bloc(0, 0, 0, .9, .6, .75, C.metal); q.bloc(0, .59, 0, .72, .03, .55, C.jaune, 0); q.boule(.32, .42, .39, .05, C.corail); q.partie("panier", () => { for (const s of [-1, 1]) q.bloc(s * .24, 0, 0, .03, .26, .42, C.ardoise, .006), q.bloc(0, 0, s * .2, .5, .26, .03, C.ardoise, .006); q.tube([[0, .24, .22], [0, .34, .55]], .035, C.nuit); for (let i = 0; i < 10; i++) q.a(-.17 + (i % 4) * .11, .05 + (i % 3) * .06, -.12 + (i % 3) * .12, () => q.bloc(0, 0, 0, .05, .24, .05, C.jaune, .008), { rz: (q.r() - .5) * 1.6 }); }, { d: 4, place: cles([[0, { y: .42 }], [2.2, { y: .42 }], [2.8, { y: .85 }], [3.4, { y: .85 }], [4, { y: .42 }]]) }); };
  const microOndes = q => { q.bloc(0, 0, 0, 1.15, .7, .7, C.blanc); q.bloc(-.16, .1, .355, .72, .5, .02, C.nuit); q.bloc(.38, .1, .355, .28, .5, .02, C.gris); q.lueur(() => q.bloc(.38, .45, .37, .2, .1, .01, C.vert, 0)); for (let i = 0; i < 6; i++) q.bloc(.33 + (i % 2) * .1, .16 + (i / 2 | 0) * .08, .37, .06, .05, .012, C.ardoise, .005); q.partie("plat", () => { q.cyl(0, 0, 0, .2, .025, C.azur, 14); q.a(0, .02, 0, () => burger(q), { s: .5 }); }, { d: 3, place: t => ({ x: -.16, y: .14, z: .4, ry: t / 3 * TAU }) }); };
  const store = (q, y, l, col) => { for (let i = 0; i < 7; i++) q.a(-l / 2 + l / 14 + i * l / 7, y, 0, () => { q.quad([-l / 14, .35, -.55], [l / 14, .35, -.55], [l / 14, 0, .55], [-l / 14, 0, .55], i % 2 ? C.blanc : col); q.quad([-l / 14, 0, .55], [l / 14, 0, .55], [l / 14, -.18, .56], [-l / 14, -.18, .56], i % 2 ? C.blanc : col); }); };
  const standRue = q => { q.bloc(0, .25, 0, 2.4, 1.0, 1.0, C.orange); q.bloc(0, 1.25, .05, 2.55, .1, 1.15, C.boisc); for (const s of [-1, 1]) { q.a(s * .85, .28, .52, () => { q.disque(0, 0, 0, .28, .12, C.nuit); q.disque(0, 0, .07, .11, .03, C.metal); }); for (const z of [-.42, .42]) q.cyl(s * 1.12, 1.3, z, .045, 1.5, C.metal, 8); } store(q, 2.75, 2.7, C.corail); q.bloc(0, .55, .51, 1.2, .45, .03, C.creme); q.texte("MIAM", 0, .68, .54, .26, C.rouge); q.a(-.6, 1.35, .1, () => hotdog(q)); q.a(.1, 1.35, .15, () => burger(q)); q.a(.7, 1.35, .05, () => soda(q)); vapeur(q, -.6, 1.65, .1); };

  cat("resto", "À boire et à manger", [
    ["machine_cafe", "Machine à café", machineCafe], ["distributeur_snacks", "Distributeur", distributeur], ["frigo_boissons", "Frigo à boissons", frigoBoissons], ["stand_rue", "Stand de rue", standRue],
    ["comptoir_cuisine", "Comptoir de cuisine", comptoirCuisine], ["plaque_cuisson", "Plaque et poêle", plaque], ["friteuse", "Friteuse", friteuse], ["micro_ondes", "Micro-ondes", microOndes],
    ["tasse_cafe", "Tasse de café", q => { tasse(q); vapeur(q, 0, .3, 0); }], ["soda", "Canette", soda], ["bouteille_eau", "Bouteille d'eau", bouteille], ["chips", "Chips", chips], ["barre_choco", "Barre chocolatée", chocolat],
    ["burger", "Burger", burger], ["hot_dog", "Hot-dog", hotdog], ["frites", "Frites", frites], ["part_pizza", "Part de pizza", pizza], ["sandwich", "Sandwich", sandwich], ["nouilles", "Nouilles en pot", nouilles], ["plateau_repas", "Plateau repas", plateau],
  ]);

  /* ── 6. sécurité, ennuis et arrière-salle ── */
  const camera = q => { q.bloc(0, .3, -.4, .34, .4, .08, C.blanc); q.tube([[0, .5, -.38], [0, .55, -.15], [0, .45, 0]], .045, C.gris); q.partie("camera", () => { q.bloc(0, -.14, .15, .34, .28, .6, C.blanc, .08); q.disque(0, 0, .47, .11, .06, C.nuit); q.disque(0, 0, .51, .05, .02, C.azur, 8); q.lueur(() => q.boule(.11, .09, .46, .025, C.rouge)); }, { d: 5, place: t => ({ x: 0, y: .45, ry: Math.sin(t / 5 * TAU) * .8, rx: .25 }) }); };
  const alarme = (q, col = C.rouge) => { q.cyl(0, 0, 0, .3, .14, C.ardoise); q.partie("reflecteur", () => { q.lueur(() => { q.bloc(0, 0, .09, .16, .22, .04, C.blanc, .01); q.bloc(0, 0, -.09, .16, .22, .04, C.jaune, .01); }); }, { d: 1, place: t => ({ y: .17, ry: t * TAU }) }); q.S.tour([[.55, .05, .05], [.5, .17, .17], [.36, .22, .22], [.14, .24, .24]], 12, col, { bouts: [1, 0] }); q.partie("halo", () => { for (const s of [-1, 1]) q.lueur(() => q.tri([s * .26, 0, 0], [s * .8, .16, 0], [s * .8, -.16, 0], C.jaune)); }, { d: 1, place: t => ({ y: .34, ry: t * TAU }) }); };
  const batte = q => { q.cyl(0, 0, 0, .075, .05, C.boisf, 10); q.cyl(0, .04, 0, .045, .42, C.nuit, 10); q.cyl(0, .45, 0, .045, .55, C.boisc, 10, { r2: .1, b: .005 }); q.cyl(0, 1.0, 0, .1, .5, C.boisc, 10, { r2: .12, b: .01 }); q.boule(0, 1.5, 0, .12, C.boisc, .08); };
  const coffre = q => { q.bloc(0, 0, 0, 1.0, 1.0, .85, C.ardoise, .07); q.bloc(0, .1, .43, .8, .8, .03, C.gris); q.partie("molette", () => { q.disque(0, 0, 0, .15, .08, C.metal); q.bloc(0, .04, .045, .03, .1, .01, C.rouge, 0); }, { d: 4, place: cles([[0, { rz: 0 }], [1, { rz: 2.4 }], [2, { rz: -1.5 }], [3, { rz: .8 }], [4, { rz: 0 }]].map(([t, p]) => [t, { x: -.1, y: .55, z: .49, ...p }])) }); q.tube([[.18, .45, .5], [.3, .45, .5], [.3, .65, .5]], .035, C.jaune); };
  const porteBlindee = q => { for (const s of [-1, 1]) q.bloc(s * .95, 0, 0, .22, 3.5, .35, C.ardoise); q.bloc(0, 3.4, 0, 2.1, .22, .35, C.ardoise); q.partie("porte", () => { q.bloc(.84, 0, 0, 1.68, 3.35, .16, C.metal, .03); for (const y of [.35, 2.9]) for (const x of [.2, 1.5]) q.disque(x, y, .09, .06, .03, C.ardoise, 8); q.bloc(.84, 2.2, .09, .6, .3, .03, C.nuit); q.anneau(1.35, 1.6, .15, .18, .035, C.ardoise, 14); }, { d: 4, place: cles([[0, { x: -.84, ry: 0 }], [1, { x: -.84, ry: 0 }], [2, { x: -.84, ry: -1.7 }], [3, { x: -.84, ry: -1.7 }], [4, { x: -.84, ry: 0 }]]) }); };
  const porteCachee = q => { for (const s of [-1, 1]) q.bloc(s * 1.05, 0, -.05, .16, 3.2, .6, C.boisf); q.bloc(0, 3.15, -.05, 2.26, .16, .6, C.boisf); q.partie("bibliotheque", () => { q.bloc(.97, 0, -.22, 1.94, 3.1, .08, C.boisc); for (const x of [.04, 1.9]) q.bloc(x, 0, 0, .08, 3.1, .45, C.bois); for (let j = 0; j < 4; j++) { q.bloc(.97, .1 + j * .74, 0, 1.94, .07, .45, C.bois); for (let i = 0, x = .18; x < 1.75; i++) { const e = .09 + q.r() * .1; q.bloc(x + e / 2, .17 + j * .74, .02, e * .85, .38 + q.r() * .22, .32, q.pick(GAIS), .015); x += e; } } }, { d: 5, place: cles([[0, { x: -.97, ry: 0 }], [1.2, { x: -.97, ry: 0 }], [2.4, { x: -.97, ry: -1.4 }], [3.8, { x: -.97, ry: -1.4 }], [5, { x: -.97, ry: 0 }]]) }); };
  const rig = q => { for (const s of [-1, 1]) for (const z of [-.3, .3]) q.bloc(s * .95, 0, z, .08, 1.35, .08, C.metal, .015); for (const y of [.2, .85]) for (const z of [-.3, .3]) q.bloc(0, y, z, 1.95, .06, .08, C.metal, .012); q.bloc(0, .26, 0, 1.75, .16, .55, C.ardoise); for (let i = 0; i < 4; i++) { const x = -.66 + i * .44; q.bloc(x, .9, 0, .36, .42, .5, C.nuit); q.lueur(() => q.bloc(x, 1.33, 0, .3, .025, .06, i % 2 ? C.fluo : C.cyan, 0)); ventilo(q, x, 1.11, .265, .15, i % 2 ? C.fluo : C.cyan, "ventilateur_" + (i + 1), .8); q.tube([[x, .9, -.15], [x * .7, .6, .1], [x * .6, .4, 0]], .02, [C.rouge, C.jaune, C.nuit, C.bleu][i], 5); } q.lueur(() => { for (let i = 0; i < 6; i++) q.boule(-.55 + i * .22, .34, .285, .028, i % 2 ? C.vert : C.jaune); }); };
  const crypto = q => q.partie("jeton", () => { q.disque(0, 0, 0, .5, .1, C.jaune); q.anneau(0, 0, .06, .38, .025, C.orange, 20); q.anneau(0, 0, -.06, .38, .025, C.orange, 20); for (const z of [.07, -.07]) q.texte("$", 0, -.2, z, .4, C.orange); }, { d: 3, place: t => ({ y: .8 + Math.sin(t / 3 * TAU) * .1, ry: t / 3 * TAU }) });
  const disqueCD = (q, col = C.metal) => { q.cyl(0, 0, 0, .3, .02, col, 18); q.cyl(0, .018, 0, .09, .008, C.blanc, 12); q.cyl(0, .02, 0, .035, .012, C.nuit, 8); };
  const piratage = q => { q.bloc(0, 0, 0, .9, .3, .65, C.ardoise); q.lueur(() => q.disque(.3, .15, .33, .03, .02, C.vert, 8)); q.partie("plateau", () => { q.bloc(0, 0, 0, .66, .035, .64, C.gris); q.a(0, .035, .02, () => disqueCD(q)); }, { d: 3, place: cles([[0, { y: .14, z: 0 }], [.6, { y: .14, z: 0 }], [1.2, { y: .14, z: .56 }], [2.2, { y: .14, z: .56 }], [2.7, { y: .14, z: 0 }], [3, { y: .14, z: 0 }]]) }); for (let i = 0; i < 9; i++) q.a(.85, i * .028, 0, () => disqueCD(q, i % 2 ? C.azur : C.metal), { ry: i }); q.tube([[.85, 0, 0], [.85, .35, 0]], .03, C.nuit); };
  const cdPirates = q => { for (let i = 0; i < 6; i++) q.a((q.r() - .5) * .08, i * .095, 0, () => { q.bloc(0, 0, 0, .64, .085, .56, i % 2 ? C.azur : C.blanc, .012); q.bloc(0, .02, .282, .5, .045, .006, C.nuit, 0); }, { ry: (q.r() - .5) * .35 }); q.a(0, .6, 0, () => { disqueCD(q); q.bloc(0, .03, .14, .28, .008, .09, C.nuit, 0); }); };
  const bombe = q => { for (const [x, y] of [[-.23, .16], [.23, .16], [0, .16], [-.115, .46], [.115, .46]]) q.a(x, y, 0, () => { q.disque(0, 0, 0, .14, .75, C.rouge, 10); q.disque(0, 0, .39, .09, .04, C.creme, 8); }); q.bloc(0, 0, 0, .82, .08, .18, C.nuit, .01); q.tube([[-.3, .05, .2], [-.28, .62, .16], [.28, .62, .16], [.3, .05, .2]], .025, C.nuit); q.bloc(0, .55, .22, .52, .3, .14, C.nuit); q.lueur(() => q.texte("12", 0, .62, .3, .16, C.corail)); q.tube([[0, .84, .2], [.12, 1.02, .15], [.26, 1.08, .15]], .018, C.boisc, 5); q.partie("meche", () => q.lueur(() => etoile(q, 0, 0, 0, .13, C.jaune)), { d: .8, place: t => ({ x: .28, y: 1.1, z: .15, rz: t * 9, s: .7 + Math.abs(Math.sin(t * PI * 5)) * .6 }) }); };
  const bombePeinture = (q, col = C.fluo) => { q.cyl(0, 0, 0, .14, .5, C.metal, 12); q.cyl(0, .08, 0, .145, .3, col, 12, { b: .003 }); q.cyl(0, .49, 0, .07, .07, C.gris, 10); q.cyl(0, .55, 0, .045, .07, col, 8); };
  const graffiti = i => q => {
    const col = [C.fluo, C.cyan, C.jaune][i];
    for (let k = 0; k < 14; k++) q.disque((q.r() - .5) * 2.6, 1 + (q.r() - .5) * 1.5, -.01, .06 + q.r() * .22, .008, q.pick([C.violet, col, C.bleu]), 9);
    if (i === 0) { q.tube([[-1.3, .5, 0], [-.9, 1.6, 0], [-.4, .6, 0], [.1, 1.5, 0], [.6, .55, 0], [1.3, 1.4, 0]], .11, col, 6); q.tube([[-1.35, .3, .02], [1.3, .5, .02]], .05, C.blanc); }
    else if (i === 1) { q.disque(0, 1, .03, .65, .03, col, 16); for (const s of [-1, 1]) { q.tube([[s * .35, 1.35, .07], [s * .12, 1.05, .07]], .06, C.nuit); q.tube([[s * .12, 1.35, .07], [s * .35, 1.05, .07]], .06, C.nuit); } q.tube([[-.35, .65, .07], [-.15, .8, .07], [.05, .62, .07], [.25, .8, .07], [.4, .66, .07]], .05, C.nuit); }
    else { etoile(q, -.55, 1.2, .04, .6, col); etoile(q, .5, .8, .06, .45, C.fluo); q.tube([[-1.2, .35, .02], [-.2, .55, .02], [.6, .2, .02], [1.3, .45, .02]], .08, C.cyan); }
    for (let k = 0; k < 4; k++) { const x = -.8 + k * .5; q.tube([[x, .55, .01], [x, .15 + q.r() * .25, .01]], .03, col, 5); }
  };
  const bougie = q => { q.cyl(0, 0, 0, .2, .04, C.metal); q.cyl(0, .04, 0, .09, .45, C.creme, 10); q.partie("flamme", () => q.lueur(() => { q.boule(0, .08, 0, .055, C.orange, .1); q.boule(0, .06, .02, .03, C.jaune, .055); }), { d: 1.2, place: t => ({ y: .49, sx: 1 + Math.sin(t * TAU * 3) * .12, sy: 1 + Math.sin(t * TAU * 2.5) * .2 }) }); };
  const barriere = q => { for (const s of [-1, 1]) { q.tube([[s * .9, 0, .3], [s * .9, .9, 0], [s * .9, 0, -.3]], .05, C.ardoise); } for (const y of [.6, 1.0]) { q.bloc(0, y, 0, 2.2, .24, .08, C.blanc); for (let i = 0; i < 5; i++) q.a(-.84 + i * .42, y + .12, .045, () => q.bloc(0, -.12, 0, .17, .24, .01, C.bleu, 0), { rz: -.5 }); } };
  const voiturePolice = q => {
    q.bloc(0, .3, 0, 2.1, .75, 4.0, C.blanc, .25); q.bloc(0, .98, -.25, 1.85, .75, 2.1, C.blanc, .3); q.bloc(0, .42, 0, 2.14, .3, 3.6, C.bleu, .04);
    q.bloc(0, 1.13, .81, 1.55, .45, .03, C.azur, .01); q.bloc(0, 1.13, -1.31, 1.55, .45, .03, C.azur, .01); for (const s of [-1, 1]) for (const z of [-.72, .22]) q.bloc(s * .93, 1.13, z, .03, .45, .8, C.azur, .01);
    for (const s of [-1, 1]) { q.a(s * 1.07, .62, -.1, () => q.texte("POLICE", 0, -.14, 0, .28, C.blanc), { ry: s * PI / 2 }); for (const z of [-1.25, 1.25]) q.partie("roue_" + (s > 0 ? "d" : "g") + (z > 0 ? "av" : "ar"), () => q.a(0, 0, 0, () => { q.cyl(0, -.16, 0, .42, .32, C.nuit, 14); q.cyl(0, -.18, 0, .18, .36, C.metal, 10); }, { rz: PI / 2 }), { place: () => ({ x: s * 1.0, y: .42, z }) }); q.lueur(() => q.bloc(s * .65, .68, 2.0, .35, .2, .05, C.jaune)); q.lueur(() => q.bloc(s * .65, .68, -2.0, .35, .2, .05, C.rouge)); }
    q.bloc(0, 1.72, -.25, 1.2, .08, .35, C.nuit);
    for (const s of [-1, 1]) q.partie("gyrophare_" + (s > 0 ? "rouge" : "bleu"), () => q.lueur(() => q.bloc(0, 0, 0, .45, .2, .3, s > 0 ? C.rouge : C.bleu, .06)), { d: .8, place: t => ({ x: s * .3, y: 1.8, z: -.25, s: (t < .4) === (s > 0) ? 1.25 : .85 }) });
  };
  const amende = q => { q.bloc(0, 0, 0, .7, .02, 1.0, C.creme, .004); q.bloc(0, .018, -.36, .56, .008, .14, C.bleu, 0); q.a(0, .03, -.36, () => q.a(0, 0, .04, () => q.texte("POLICE", 0, 0, 0, .09, C.blanc), { rx: -PI / 2 })); for (let i = 0; i < 5; i++) q.bloc(0, .02, -.14 + i * .1, .5, .005, .035, C.gris, 0); q.a(.12, .03, .34, () => { q.cyl(0, 0, 0, .14, .006, C.rouge, 14); q.cyl(0, .004, 0, .09, .004, C.creme, 12); }); };
  const menottes = q => { for (const s of [-1, 1]) q.a(s * .26, .05, 0, () => q.a(0, 0, 0, () => q.anneau(0, 0, 0, .19, .04, C.metal, 16), { rx: PI / 2 })); q.tube([[-.08, .05, 0], [.08, .05, 0]], .025, C.ardoise); };

  cat("securite", "Sécurité, ennuis et arrière-salle", [
    ["camera", "Caméra de surveillance", camera], ["alarme", "Alarme", alarme], ["batte", "Batte de baseball", batte], ["coffre", "Coffre-fort", coffre], ["porte_blindee", "Porte blindée", porteBlindee],
    ["porte_cachee", "Bibliothèque à secret", porteCachee], ["rig_minage", "Machine à miner", rig], ["jeton_crypto", "Cryptomonnaie", crypto], ["graveur_pirate", "Graveur pirate", piratage], ["logiciels_pirates", "Logiciels piratés", cdPirates],
    ["bombe", "Bombe (dessin animé)", bombe], ["bombe_peinture", "Bombe de peinture", bombePeinture], ["graffiti_tag", "Graffiti : tag", graffiti(0)], ["graffiti_tete", "Graffiti : grimace", graffiti(1)], ["graffiti_etoiles", "Graffiti : étoiles", graffiti(2)],
    ["bougie", "Bougie de panne", bougie], ["barriere_police", "Barrière de police", barriere], ["voiture_police", "Voiture de police", voiturePolice], ["gyrophare", "Gyrophare", q => alarme(q, C.bleu)], ["amende", "Amende", amende], ["menottes", "Menottes", menottes],
  ]);

  /* ── 7. les lieux ── */
  const salle = (q, w, d, { sol = C.boisc, sol2 = "#E2C4A4", mur = C.creme, plinthe = C.blanc, bas = C.menthe, h = 3.8 } = {}) => {
    q.bloc(0, -.34, 0, w + .34, .27, d + .34, C.boisf, .09);
    const m = Math.round(d / .55);
    for (let j = 0; j < m; j++) for (let x = -w / 2, i = 0; x < w / 2 - .01; i++) { let l = i === 0 && j % 2 ? 1.1 : 2.1; l = Math.min(l, w / 2 - x); if (w / 2 - x - l < .5) l = w / 2 - x; q.bloc(x + l / 2, -.09, -d / 2 + (j + .5) * d / m, l - .012, .09, d / m - .012, (i * 2 + j) % 3 ? sol : sol2, .012); x += l; }
    q.bloc(0, -.09, -d / 2 - .1, w + .4, h, .2, mur, .06); q.bloc(-w / 2 - .1, -.09, 0, .2, h, d, mur, .06);
    q.bloc(0, 0, -d / 2 + .02, w, 1.05, .04, bas, .012); q.bloc(-w / 2 + .02, 0, 0, .04, 1.05, d, bas, .012);
    for (const [y, e] of [[0, .16], [1.04, .09]]) { q.bloc(0, y, -d / 2 + .04, w, e, .07, plinthe, .025); q.bloc(-w / 2 + .04, y, 0, .07, e, d, plinthe, .025); }
    q.bloc(0, h - .16, -d / 2 - .02, w + .44, .13, .38, plinthe, .04); q.bloc(-w / 2 - .02, h - .16, 0, .38, .13, d, plinthe, .04);
  };
  const fenetre = (q, sale) => {
    q.bloc(0, 0, 0, 2.0, 1.6, .09, C.blanc, .035); q.bloc(0, .1, .04, 1.8, 1.4, .02, sale ? "#C9C4B8" : C.azur, .006);
    q.bloc(0, .1, .06, .07, 1.4, .025, C.blanc, .01); q.bloc(0, .78, .06, 1.8, .07, .025, C.blanc, .01); q.bloc(0, -.06, .09, 2.2, .13, .28, C.boisc, .05);
    if (sale) { fele(q, .45, 1.1, .075, .8); return; }
    for (const [x, y, r] of [[-.55, 1.22, .13], [-.38, 1.28, .17], [-.2, 1.22, .12]]) q.disque(x, y, .045, r, .012, C.blanc, 16);
    q.tube([[-1.18, 1.72, .14], [1.18, 1.72, .14]], .03, C.boisf, 8);
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) q.bloc(s * (.98 + i * .09 - .02), .28 - i * .03, .14 + (i % 2) * .02, .13, 1.44 + i * .03, .08, C.rose, .04); q.bloc(s * 1.06, .72, .15, .34, .09, .12, C.blanc, .035); q.boule(s * 1.18, 1.72, .14, .055, C.boisf); }
    q.a(.6, .07, .17, () => succulente(q, C.corail), { s: 1.2 });
  };
  const porteEntree = q => { for (const s of [-1, 1]) q.bloc(s * 1.0, 0, 0, .18, 3.4, .3, C.sarcelle); q.bloc(0, 3.3, 0, 2.2, .2, .3, C.sarcelle); q.partie("porte", () => { q.bloc(.9, 0, 0, 1.8, 3.25, .1, C.menthe); q.bloc(.9, 1.3, .055, 1.45, 1.75, .01, C.azur, 0); q.bloc(.9, 1.3, -.055, 1.45, 1.75, .01, C.azur, 0); for (const z of [.1, -.1]) q.boule(1.55, 1.2, z, .09, C.jaune); }, { d: 4, place: cles([[0, { x: -.9, ry: 0 }], [.8, { x: -.9, ry: 0 }], [1.6, { x: -.9, ry: 1.5 }], [2.8, { x: -.9, ry: 1.5 }], [3.6, { x: -.9, ry: 0 }], [4, { x: -.9 }]]) }); };
  const enseigne = q => { q.bloc(0, 0, 0, 5.2, 1.3, .2, C.nuit, .08); q.lueur(() => { q.texte("AURORE", 0, .68, .13, .46, C.fluo); q.texte("CYBER CAFE", 0, .18, .13, .34, C.cyan); }); for (let i = 0; i < 16; i++) q.partie("ampoule_" + (i + 1), () => q.lueur(() => q.boule(0, 0, 0, .06, C.jaune)), { d: 1.2, place: t => ({ x: -2.42 + (i % 8) * .69, y: i < 8 ? 1.17 : .11, z: .12, s: (Math.floor(t * 2.5) + i) % 3 ? 1 : .55 }) }); };
  const facade = q => {
    q.bloc(0, -.25, .9, 8.4, .25, 2.6, C.gris, .05);
    q.bloc(0, 0, -.6, 7.6, 5.2, .6, C.creme, .08); q.bloc(0, 5.15, -.6, 8.0, .35, .9, C.corail, .08); q.bloc(0, 0, -.28, 7.7, .5, .06, C.sarcelle);
    q.a(1.9, 0, -.25, () => porteEntree(q)); q.a(-1.5, .9, -.27, () => { q.bloc(0, 0, 0, 3.8, 2.2, .06, C.blanc); q.bloc(0, .12, .02, 3.55, 1.96, .04, "#A48E98", .01); for (const x of [-1, .25]) q.a(x, .12, .06, () => { q.bloc(0, .45, 0, .8, .52, .02, C.nuit); q.lueur(() => q.bloc(0, .5, .015, .7, .42, .01, C.azur, 0)); q.bloc(0, 0, .02, .5, .45, .04, C.ardoise); }); });
    q.a(0, 3.65, -.12, () => enseigne(q)); q.a(-1.5, 3.25, .25, () => store(q, 0, 4.1, C.sarcelle));
    q.a(3.4, 0, .6, () => plante(q)); q.a(-3.6, 0, .6, () => plante(q)); q.a(.25, 0, .15, () => pancarte(q), { s: .6 });
  };
  const localAbandonne = q => {
    salle(q, 8.4, 6, { sol: "#D2BDA8", sol2: "#C6B09C", mur: "#E2D6C8", bas: "#CBBBB2", plinthe: "#D8CCC2" });
    q.a(1.2, 1.3, -2.96, () => fenetre(q, true));
    for (const [x, y, w, h] of [[-2.6, 1.8, 1.2, .8], [-1.5, .6, .6, .5], [3.4, 2.4, .7, .9]]) q.bloc(x, y, -2.985, w, h, .012, "#B9ABA4", .004);
    [[-2.5, -1.6], [.4, .8], [2.8, -.6], [-1.2, 1.9]].forEach(([x, z], i) => q.a(x, .001, z, () => q.partie("saletes_" + (i + 1), () => (i % 2 ? poussiere(q) : tache(q, "#A89078", 0, 0, .6)))));
    q.a(-3.2, 0, -2.1, () => q.partie("ordures", () => tasOrdures(q))); q.a(3.1, 0, 1.6, () => q.partie("sac_poubelle", () => sacPoubelle(q)));
    q.a(1.7, 0, 1.2, () => q.partie("carton_pizza", () => cartonPizza(q)), { s: .8, ry: .5 }); q.a(-.4, .11, -.3, () => q.partie("canette", () => canette(q)), { rz: PI / 2, ry: .6 });
    q.a(-2.2, 0, .9, () => q.partie("carton", () => colis(q, 1.1, .7, .9, false)), { ry: .4 }); q.a(3.6, 0, -2.4, () => q.partie("balai", () => balai(q)), { rx: -.18 });
  };
  const localPropre = q => { salle(q, 8.4, 6); q.a(1.2, 1.3, -2.9, () => fenetre(q)); q.a(-3.0, .05, -2.9, () => q.partie("compteur", () => compteur(q)), { s: .8 }); q.a(-4.17, 0, 1.2, () => porteEntree(q), { ry: PI / 2 }); };
  const arriereSalle = q => {
    salle(q, 6, 4.8, { sol: "#C9B09C", sol2: "#BFA592", mur: "#D6C8CE", bas: C.violet, plinthe: C.creme, h: 3.4 });
    for (let i = 0; i < 2; i++) q.a(-1.2 + i * 2.3, 0, -1.8, () => rig(q));
    q.a(-2.4, 0, .6, () => q.partie("table", () => bureauSimple(q)), { ry: PI / 2 }); q.a(-2.4, HAUT, .3, () => q.partie("graveur", () => piratage(q)), { ry: PI / 2, s: .8 }); q.a(-2.4, HAUT, 1.25, () => q.partie("cd_pirates", () => cdPirates(q)), { ry: 1.9 });
    q.a(2.2, 0, .8, () => q.partie("coffre", () => coffre(q)), { ry: -PI / 2 }); q.a(1.2, 1.5, -2.38, () => q.partie("disjoncteur", () => disjoncteur(q)), { s: .8 });
    q.tube([[-1.2, .05, -1.5], [-.2, .03, -.4], [1.1, .03, -1.4]], .05, C.nuit);
  };
  const etagere = q => { q.bloc(0, 0, .16, 1.5, .08, .34, C.boisc, .03); for (const s of [-1, 1]) q.bloc(s * .55, -.2, .07, .07, .22, .14, C.boisf, .025); let x = -.66; for (let i = 0; i < 5; i++) { const e = .08 + (i % 3) * .025; q.a(x + e / 2, .08, .16, () => q.bloc(0, 0, 0, e, .3 + (i * 7 % 4) * .035, .24, GAIS[i], .02), { rz: i === 4 ? .25 : 0 }); x += e + .008; } q.a(.22, .08, .18, () => succulente(q, C.corail), { s: 1.15 }); q.a(.56, .08, .17, () => mug(q, C.menthe), { s: 1.2, ry: -1.2 }); };
  const lit = q => { q.bloc(0, 0, 0, 1.8, .45, 3.0, C.boisf); q.bloc(0, .4, .05, 1.65, .35, 2.8, C.blanc, .15); q.bloc(0, .5, .45, 1.78, .35, 1.95, C.bleu, .15); q.bloc(0, .72, -1.0, 1.1, .2, .55, C.creme, .09); q.bloc(0, 0, -1.55, 1.9, 1.35, .18, C.bois); };
  const appartement = q => {
    salle(q, 6.4, 5.2, { mur: "#EFE0E2", bas: C.rose }); guirlande(q, -3.0, 3.1, 3.45, -2.42, 10);
    q.a(-2.1, 0, -.9, () => q.partie("lit", () => lit(q))); q.a(-.6, 0, -2.2, () => q.partie("chevet", () => { q.bloc(0, 0, 0, .7, .75, .65, C.bois); q.a(0, .75, 0, () => bougie(q), { s: .7 }); }));
    q.a(1.9, 0, -2.0, () => { q.partie("bureau", () => bureauSimple(q)); q.a(0, HAUT, -.2, () => q.partie("ordinateur", () => ecranCRT(q))); }); q.a(1.9, 0, -1.0, () => q.partie("chaise", () => chaisePlastique(q)), { ry: PI });
    q.a(.8, 1.4, -2.5, () => fenetre(q), { s: .85 }); q.a(-2.9, 0, 1.7, () => q.partie("frigo", () => { q.bloc(0, 0, 0, 1.0, 1.9, .9, C.menthe, .12); q.bloc(.38, 1.25, .47, .06, .45, .05, C.metal); q.bloc(.38, .45, .47, .06, .5, .05, C.metal); q.bloc(0, 1.12, .455, .96, .03, .01, C.ardoise, 0); }), { ry: PI / 2 });
    q.a(.4, .001, .6, () => tapisRond(q, 1.35, C.lilas)); q.a(-2.6, .82, -1.2, () => coussin(q, C.jaune), { ry: .25 }); q.a(-3.13, 2.1, 1.2, () => etagere(q), { ry: PI / 2, s: .8 }); q.a(2.6, 0, 1.4, () => q.partie("plante", () => plante(q))); q.a(-3.17, 1.5, -.6, () => affiche(q, 1), { ry: PI / 2 });
  };
  const cafeDebut = q => {
    salle(q, 8.4, 6); q.a(1.2, 1.3, -2.9, () => fenetre(q)); q.a(-4.17, 0, 1.4, () => porteEntree(q), { ry: PI / 2 });
    guirlande(q, -4.0, 4.1, 3.5, -2.82); q.a(-1.9, 1.75, -2.93, () => affiche(q, 0), { s: .75 }); q.a(3.4, 0, .1, () => plante(q), { s: 1.1 }); q.a(0, .001, 1.0, () => tapisRond(q, 1.5, C.rose)); q.a(-4.13, 1.8, -1.2, () => etagere(q), { ry: PI / 2 });
    q.a(-1.9, 0, -2.2, () => q.partie("poste", () => poste(0)(q)));
    q.a(2.7, 0, 1.3, () => q.partie("comptoir", () => pcGestion(q)), { ry: -PI / 2 });
    q.a(3.4, 0, -2.4, () => q.partie("poubelle", () => poubelle(q))); q.a(-3.3, 0, -.5, () => q.partie("colis", () => pileColis(q)), { s: .8 }); q.a(1.0, 0, 1.8, () => q.partie("balai", () => { balai(q); }), { rz: .1 });
  };
  const cafeEmpire = q => {
    salle(q, 15, 11, { mur: "#EFE0E2", bas: C.lilas, h: 4.4 });
    guirlande(q, -7.3, -.2, 4.05, -5.3, 14); guirlande(q, .2, 7.3, 4.05, -5.3, 14);
    for (const x of [-2.7, 2.7]) q.a(x, 1.9, -5.44, () => affiche(q, x < 0 ? 1 : 3), { s: .9 });
    for (const z of [-3.2, -1.4, 3.4]) q.a(-7.43, 2.2, z, () => etagere(q), { ry: PI / 2 });
    for (let i = 0; i < 4; i++) q.a(-5.4 + i * 2.7, 0, -4.7, () => q.partie("poste_" + (i + 1), () => poste(3)(q)));
    for (let i = 0; i < 3; i++) q.a(-4.0 + i * 2.7, 0, -1.3, () => q.partie("poste_" + (i + 5), () => poste(2)(q)));
    [borneCombat, borneCourse, borneDanse].forEach((f, i) => q.a(-6.8, 0, .4 + i * 1.9, () => q.partie("borne_" + (i + 1), () => f(q)), { ry: PI / 2 }));
    q.a(-2.6, 0, 3.6, () => q.partie("coin_console", () => coinConsole(q)), { ry: PI / 2, s: .85 });
    q.a(1.6, 0, 3.4, () => q.partie("station_vr", () => stationVR(q)));
    q.a(6.2, 0, -3.2, () => q.partie("distributeur", () => distributeur(q)), { ry: -PI / 2 }); q.a(6.2, 0, -1.5, () => q.partie("frigo_boissons", () => frigoBoissons(q)), { ry: -PI / 2 });
    q.a(5.6, 0, 2.6, () => q.partie("accueil", () => pcGestion(q)), { ry: -PI / 2 });
    q.a(0, 3.0, -5.45, () => q.partie("climatiseur", () => clim(q))); q.a(4.9, 2.2, -5.4, () => q.partie("enseigne", () => enseigne(q)), { s: .55 });
    for (const x of [-7.0, 6.9]) q.a(x, 0, 4.9, () => plante(q));
  };

  cat("lieux", "Lieux", [
    ["local_abandonne", "Local à nettoyer", localAbandonne], ["etagere_deco", "Étagère décorée", etagere], ["local_propre", "Local vide et propre", localPropre], ["cafe_debut", "Cybercafé : les débuts", cafeDebut], ["cafe_empire", "Cybercafé : l'empire", cafeEmpire],
    ["arriere_salle", "Arrière-salle cachée", arriereSalle], ["appartement", "Appartement", appartement], ["facade", "Façade sur la rue", facade], ["porte_entree", "Porte d'entrée", porteEntree], ["fenetre", "Fenêtre", fenetre], ["fenetre_sale", "Fenêtre sale et fêlée", q => fenetre(q, true)], ["enseigne", "Enseigne néon", enseigne],
  ]);

  /* ═══════════ l'aménagement des bâtiments jouables ═══════════
     La coque est bâtie par le générateur (monde-procedural/aurore-commerces.js), dans le style des maisons ; ici, on ne pose que ce
     qui se trouve dedans. Un meuble = un nœud à son nom, avec le suffixe « -col » qui crée sa collision à l'import dans Godot. */
  const meubles = q => { let n = 0; return (id, x, z, ry = 0, s = 1, y = 0) => q.a(x, y, z, () => q.partie(`${id}_${++n}-col`, () => OBJETS[id](q)), { ry, s }); };
  OBJETS.amenagement_cybercafe = q => {
    const m = meubles(q);
    /* l'arrière-salle cachée, au fond à droite */
    m("rig_minage", 8.4, -7.9); m("rig_minage", 10.6, -7.9); m("coffre", 11.0, -5.2, -PI / 2); m("disjoncteur", 11.6, -3.2, -PI / 2, 1, 1.8); m("graveur_pirate", 9.4, -3.0, PI, 1, .02);
    /* les postes, deux rangées et le coin débutant */
    for (const x of [-9.8, -6.6, -3.4, -.2]) m("poste_gamer", x, -7.4);
    for (const x of [-9.8, -6.6, -3.4, -.2]) m("poste_standard", x, -3.0);
    for (const x of [-9.8, -6.6, -3.4]) m("poste_debutant", x, 1.4);
    m("coin_console", 4.0, -5.4, 0, .95); m("station_vr", 3.4, .6); m("borne_combat", 10.8, .2, -PI / 2); m("borne_course", 10.7, 2.9, -PI / 2); m("borne_danse", 10.7, 5.8, -PI / 2);
    /* l'accueil, le coin snacks, l'attente */
    m("comptoir", -7.6, 5.4); m("caisse", -7.0, 5.4, PI, 1, 1.3); m("distributeur_snacks", -11.0, 2.8, PI / 2); m("frigo_boissons", -11.0, 4.6, PI / 2); m("machine_cafe", -10.9, 6.4, PI / 2);
    m("canape", 4.4, 5.6, -PI * .8); m("plante", -10.6, 7.8); m("plante", 10.7, 7.8);
    for (const x of [-7.4, -1.6, 4.2]) q.a(x, 2.5, -8.7, () => OBJETS.affiche(q), { s: 1.5 });
  };

  /* ═══════════ bâtir, afficher, exporter ═══════════ */
  /* la mosaïque des écrans, prête avant le premier affichage : attendre « pret » */
  const images = window.CafeEcrans || {};
  const vide = document.createElement("canvas"); vide.width = 2048; vide.height = 1152;
  const pret = Promise.all(ECRANS.map((nom, i) => new Promise(ok => {
    if (!images[nom]) return ok();
    const img = new Image();
    img.onload = () => { vide.getContext("2d").drawImage(img, (i % 4) * 512, Math.floor(i / 4) * 288, 512, 288); ok(); };
    img.onerror = ok; img.src = images[nom];
  })));
  function batir(id, { plat = false } = {}) {
    const q = etabli([...id].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7));
    q.plat = plat;
    OBJETS[id](q);
    q.S.adoucir();
    return q;
  }
  const monde = (p, t) => p.place ? M.mul(p.base, pose(p.place(t))) : p.base;
  function bornes(q) {
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9], S = q.S, m = q.parties.map(p => monde(p, 0));
    for (let i = 0; i < S.os.length; i++) { const p = M.point(m[S.os[i]], S.pos.slice(i * 3, i * 3 + 3)); for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], p[k]); max[k] = Math.max(max[k], p[k]); } }
    return { min, max };
  }

  /* pour ChibiMoteur.mount : l'objet est ramené à la taille d'une figurine, sans toucher à sa géométrie */
  function figurine(cfg) {
    const q = batir(cfg.objet), { min, max } = bornes(q);
    const large = Math.hypot(max[0] - min[0], max[2] - min[2]), k = Math.min(4.3 / Math.max(.01, max[1] - min[1]), 4.6 / Math.max(.01, large));
    /* posé sur le sol de la vue, là où tombent les ombres */
    const souris_ = /souris/.test(cfg.objet) && !/tapis/.test(cfg.objet), tourne = souris_ ? 2.5 : 0, penche = souris_ ? .45 : /^(manette|niveau_manette_\d|niveau_clavier_\d)$/.test(cfg.objet) ? .75 : 0, cy = (min[1] + max[1]) / 2, cz = (min[2] + max[2]) / 2;
    const vue = M.chaine(M.t(0, .01, 0), M.s(k, k, k), M.t(-(min[0] + max[0]) / 2, -Math.min(0, min[1]) + (penche ? (max[2] - min[2]) * .36 : 0), -cz), M.t(0, cy, cz), M.rx(penche), M.ry(tourne), M.t(0, -cy, -cz));
    return {
      cfg, sculpture: q.S, visage: () => vide, pieds: [99, 99, 99, 99], assise: [0, 0, 0], doux: true, visee: (Math.max(max[1], 0) - Math.min(min[1], 0)) * k / 2, infos: { tris: q.S.os.length / 3, parties: q.parties.length - 1, anime: q.parties.some(p => p.place) },
      /* les collisions invisibles de Godot (« -colonly ») ne se dessinent pas */
      anime: t => ({ os: q.parties.map(p => p.nom.endsWith("-colonly") ? M.s(0, 0, 0) : M.mul(vue, monde(p, q.duree ? t % q.duree : 0))), saut: 0, expr: "blase" })
    };
  }

  /* ── export .glb : un nœud par partie, couleurs aux sommets ── */
  const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  function trs(m) {
    const e = [0, 1, 2].map(c => Math.hypot(m[c * 4], m[c * 4 + 1], m[c * 4 + 2]) || 1e-6), r = (c, l) => m[c * 4 + l] / e[c], tr = r(0, 0) + r(1, 1) + r(2, 2); let v;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; v = [(r(1, 2) - r(2, 1)) / s, (r(2, 0) - r(0, 2)) / s, (r(0, 1) - r(1, 0)) / s, s / 4]; }
    else if (r(0, 0) > r(1, 1) && r(0, 0) > r(2, 2)) { const s = Math.sqrt(1 + r(0, 0) - r(1, 1) - r(2, 2)) * 2; v = [s / 4, (r(1, 0) + r(0, 1)) / s, (r(2, 0) + r(0, 2)) / s, (r(1, 2) - r(2, 1)) / s]; }
    else if (r(1, 1) > r(2, 2)) { const s = Math.sqrt(1 + r(1, 1) - r(0, 0) - r(2, 2)) * 2; v = [(r(1, 0) + r(0, 1)) / s, s / 4, (r(2, 1) + r(1, 2)) / s, (r(2, 0) - r(0, 2)) / s]; }
    else { const s = Math.sqrt(1 + r(2, 2) - r(0, 0) - r(1, 1)) * 2; v = [(r(2, 0) + r(0, 2)) / s, (r(2, 1) + r(1, 2)) / s, s / 4, (r(0, 1) - r(1, 0)) / s]; }
    const l = Math.hypot(...v) || 1;
    return { t: [m[12], m[13], m[14]], r: v.map(x => x / l), s: e };
  }
  function glb(id) {
    const q = batir(id), S = q.S;
    const J = { asset: { version: "2.0", generator: "Chibi-Toy cybercafe Synapse" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: id, children: [] }], meshes: [], accessors: [], bufferViews: [], buffers: [{}],
      materials: [{ name: "aplats", pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 1 }, doubleSided: true }], animations: [] };
    const morceaux = []; let taille = 0;
    const acc = (tab, type, k, cible, borne) => {
      const o = tab.byteLength; J.bufferViews.push({ buffer: 0, byteOffset: taille, byteLength: o, ...(cible ? { target: cible } : {}) }); morceaux.push(new Uint8Array(tab.buffer)); taille += o;
      const a = { bufferView: J.bufferViews.length - 1, componentType: 5126, count: tab.length / k, type };
      if (borne) { a.min = Array(k).fill(Infinity); a.max = Array(k).fill(-Infinity); for (let i = 0; i < tab.length; i++) { a.min[i % k] = Math.min(a.min[i % k], tab[i]); a.max[i % k] = Math.max(a.max[i % k], tab[i]); } }
      return J.accessors.push(a) - 1;
    };
    /* par partie : les faces ordinaires, les lueurs, puis une liste par écran (à partir de 2) */
    const ecranDe = f => { const u = S.uv.slice(f * 6, f * 6 + 6); return u[0] < 2 ? -1 : Math.floor((u[1] + u[3] + u[5]) / 3 * 4) * 4 + Math.floor(((u[0] + u[2] + u[4]) / 3 - 2) * 4); };
    const listes = q.parties.map(() => Array.from({ length: 2 + ECRANS.length }, () => []));
    for (let f = 0; f < S.os.length / 3; f++) { const e = ecranDe(f); listes[S.os[f * 3]][e >= 0 ? 2 + e : q.lueurs.has(f) ? 1 : 0].push(f); }
    const matieres = new Map([[0, 0]]);
    const unlit = () => { J.extensionsUsed = ["KHR_materials_unlit"]; return { KHR_materials_unlit: {} }; };
    const matiere = n => {
      if (matieres.has(n)) return matieres.get(n);
      if (n === 1) J.materials.push({ name: "lueur", extensions: unlit(), doubleSided: true });
      else {
        const nom = ECRANS[n - 2], [tete, data] = images[nom].split(","), bin = Uint8Array.from(atob(data), c => c.charCodeAt(0)), octets = new Uint8Array(Math.ceil(bin.length / 4) * 4);
        octets.set(bin);
        J.bufferViews.push({ buffer: 0, byteOffset: taille, byteLength: bin.length }); morceaux.push(octets); taille += octets.length;
        (J.images ||= []).push({ bufferView: J.bufferViews.length - 1, mimeType: tete.slice(5, tete.indexOf(";")), name: "ecran_" + nom });
        J.samplers ||= [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }];
        (J.textures ||= []).push({ sampler: 0, source: J.images.length - 1 });
        J.materials.push({ name: "ecran_" + nom, pbrMetallicRoughness: { baseColorTexture: { index: J.textures.length - 1 }, metallicFactor: 0, roughnessFactor: 1 }, extensions: unlit(), doubleSided: true });
      }
      matieres.set(n, J.materials.length - 1);
      return J.materials.length - 1;
    };
    const noms = new Map();
    const noeuds = q.parties.map((p, k) => {
      if (listes[k].every(l => !l.length)) return null;
      const prims = listes[k].map((faces, genre) => {
        if (!faces.length || (genre > 1 && !images[ECRANS[genre - 2]])) return null;
        const pos = new Float32Array(faces.length * 9), nor = new Float32Array(faces.length * 9), col = new Float32Array(faces.length * 9);
        faces.forEach((f, i) => {
          const a = f * 9, P = S.pos.slice(a, a + 9), u = [0, 1, 2].map(j => P[3 + j] - P[j]), v = [0, 1, 2].map(j => P[6 + j] - P[j]);
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, plate = Math.hypot(...n) ? n.map(x => x / l) : [0, 1, 0];
          for (let s = 0; s < 3; s++) { const N = S.nor.slice(a + s * 3, a + s * 3 + 3), lg = Math.hypot(...N); pos.set(P.slice(s * 3, s * 3 + 3), i * 9 + s * 3); nor.set(lg > .5 ? N.map(x => x / lg) : plate, i * 9 + s * 3); col.set(S.col.slice(a + s * 3, a + s * 3 + 3).map(lin), i * 9 + s * 3); }
        });
        const attributes = { POSITION: acc(pos, "VEC3", 3, 34962, true), NORMAL: acc(nor, "VEC3", 3, 34962), COLOR_0: acc(col, "VEC3", 3, 34962) };
        if (genre > 1) {
          const uv = new Float32Array(faces.length * 6), n = genre - 2;
          faces.forEach((f, i) => { for (let s = 0; s < 3; s++) { uv[i * 6 + s * 2] = (S.uv[f * 6 + s * 2] - 2) * 4 - n % 4; uv[i * 6 + s * 2 + 1] = S.uv[f * 6 + s * 2 + 1] * 4 - Math.floor(n / 4); col.fill(1, i * 9, i * 9 + 9); } });
          attributes.TEXCOORD_0 = acc(uv, "VEC2", 2, 34962);
        }
        return { attributes, material: matiere(genre) };
      }).filter(Boolean);
      const vu = noms.get(p.nom) || 0; noms.set(p.nom, vu + 1);
      const nom = vu ? p.nom + "_" + (vu + 1) : p.nom, w = trs(monde(p, 0));
      J.meshes.push({ name: nom, primitives: prims });
      const n = J.nodes.push({ name: nom, mesh: J.meshes.length - 1, translation: w.t, rotation: w.r, scale: w.s }) - 1;
      J.nodes[0].children.push(n);
      return n;
    });
    if (q.duree) {
      const N = Math.round(q.duree * 24) + 1, temps = Float32Array.from({ length: N }, (_, i) => i / (N - 1) * q.duree), anim = { name: "boucle", samplers: [], channels: [] }, entree = acc(temps, "SCALAR", 1, 0, true);
      q.parties.forEach((p, k) => {
        if (!p.place || noeuds[k] === null) return;
        const T = new Float32Array(N * 3), R = new Float32Array(N * 4), E = new Float32Array(N * 3); let avant = null;
        temps.forEach((t, i) => { const w = trs(monde(p, Math.min(t, q.duree - 1e-4))); if (avant && w.r.reduce((a, x, j) => a + x * avant[j], 0) < 0) w.r = w.r.map(x => -x); avant = w.r; T.set(w.t, i * 3); R.set(w.r, i * 4); E.set(w.s, i * 3); });
        [["translation", T, "VEC3", 3], ["rotation", R, "VEC4", 4], ["scale", E, "VEC3", 3]].forEach(([path, tab, type, d]) => anim.channels.push({ sampler: anim.samplers.push({ input: entree, output: acc(tab, type, d), interpolation: "LINEAR" }) - 1, target: { node: noeuds[k], path } }));
      });
      if (anim.channels.length) J.animations.push(anim);
    }
    if (!J.animations.length) delete J.animations;
    J.buffers[0].byteLength = taille;
    const texte = new TextEncoder().encode(JSON.stringify(J)), blanc = (4 - texte.length % 4) % 4, total = 28 + texte.length + blanc + taille, out = new Uint8Array(total), V = new DataView(out.buffer);
    [0x46546C67, 2, total, texte.length + blanc, 0x4E4F534A].forEach((v, i) => V.setUint32(i * 4, v, true));
    out.set(texte, 20); out.fill(32, 20 + texte.length, 20 + texte.length + blanc);
    let o = 20 + texte.length + blanc; V.setUint32(o, taille, true); V.setUint32(o + 4, 0x004E4942, true); o += 8;
    for (const m of morceaux) { out.set(m, o); o += m.byteLength; }
    return out;
  }

  /* une archive .zip sans compression, pour tout emporter d'un coup */
  const CRC = Uint32Array.from({ length: 256 }, (_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; return c >>> 0; });
  const crc = d => { let c = ~0; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ c >>> 8; return ~c >>> 0; };
  function zip(fichiers) {
    const parts = [], index = []; let pos = 0;
    const entete = (taille, champs) => { const b = new Uint8Array(taille), v = new DataView(b.buffer); let o = 0; for (const [n, val] of champs) { n === 2 ? v.setUint16(o, val, true) : v.setUint32(o, val, true); o += n; } return b; };
    for (const [nom, data] of fichiers) {
      const n = new TextEncoder().encode(nom), c = crc(data), commun = [[2, 20], [2, 0x800], [2, 0], [2, 0], [2, 0x21], [4, c], [4, data.length], [4, data.length], [2, n.length], [2, 0]];
      parts.push(entete(30, [[4, 0x04034B50], ...commun]), n, data);
      index.push(entete(46, [[4, 0x02014B50], [2, 20], ...commun, [2, 0], [2, 0], [2, 0], [4, 0], [4, pos]]), n);
      pos += 30 + n.length + data.length;
    }
    const taille = index.reduce((a, b) => a + b.length, 0);
    return new Blob([...parts, ...index, entete(22, [[4, 0x06054B50], [2, 0], [2, 0], [2, fichiers.length], [2, fichiers.length], [4, taille], [4, pos], [2, 0]])], { type: "application/zip" });
  }

  /* l'établi et ses petites pièces, pour les autres jeux (le supermarché) : leurs objets rejoignent OBJETS avec leur propre préfixe */
  const atelier = { meubles, C, GAIS, cles, pose, OBJETS, dalle, pieds4, succulente, mug, coeur, coussin, guirlande, tapisRond };
  return { CATALOG, batir, figurine, glb, zip, OS_MAX, ECRANS, pret, atelier };
})();
