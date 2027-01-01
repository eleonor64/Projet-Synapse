/* Synapse — mascottes : peluches et petites créatures, sur le même moteur que les chibis.
   ChibiMascottes.LISTE donne les modèles ; figurine({ type, teinte }) se monte avec ChibiMoteur.mount(…, { fabrique }). */
window.ChibiMascottes = (() => {
  const { Sculpteur, M, nuance } = ChibiMoteur;
  const TAU = Math.PI * 2, CORPS = 0, TETE = 1, BRAS_G = 2, BRAS_D = 4, QUEUE = 6;
  const L = { o: { lisse: 1 } }, CREME = "#FFE6A8", ENCRE = "#2A1C2A";

  /* ── petites pièces communes ── */
  const rond = (q, x, y, z, a, b, p, c, n = 10) => q.boule(x, y, z, a, b, p, c, { n, m: Math.max(4, Math.round(n / 2)), o: { lisse: 1 } });
  const PROFIL = [[1, .05], [.9, .48], [.68, .76], [.36, .94], [0, 1], [-.36, .95], [-.68, .78], [-.9, .5], [-1, .06]];
  const tete = (q, y, [rx, ry, rz], c, n = 18) => q.tour(PROFIL.map(([k, r]) => [y + k * ry, r * rx, r * rz]), n, c, { bouts: [1, 1], o: { lisse: 1 } });
  /* un visage peint devant une boule : centre y, demi-tailles */
  const poser = (q, x, y0, y1, z, f) => { q.visage = q.cadre = { x0: -x, x1: x, y0, y1, z }; f(); q.visage = null; };
  const cadre = (q, y, [rx, ry, rz], f) => poser(q, rx, y - ry, y + ry, rz * .36, f);
  function etoile(q, x, y, z, r, c, n = 5) {
    const P = Array.from({ length: n * 2 }, (_, i) => { const a = i / n * Math.PI, k = i % 2 ? r * .45 : r; return [x + Math.sin(a) * k, y + Math.cos(a) * k, z]; });
    P.forEach((p, i) => { const s = P[(i + 1) % P.length]; q.tri([x, y, z + r * .3], s, p, c).tri([x, y, z - r * .3], p, s, c); });
  }
  function jambes(q, c, pied, { x = .3, haut = .9 } = {}) {
    for (const s of [-1, 1]) { q.tube([[s * x, haut, 0, .2], [s * (x + .02), .22, .02, .17]], 8, c, L); rond(q, s * (x + .05), .16, .14, .28, .17, .36, pied, 12); }
  }
  const buste = (q, c, k = 1) => q.tour([[1.7, .3, .27], [1.44, .52, .44], [1.1, .62, .53], [.8, .57, .49], [.64, .4, .35]].map(([y, a, b]) => [y, a * k, b * k]), 14, c, { bouts: [1, 1], o: { lisse: 1 } });
  /* deux bras et leurs grosses pattes ; tenir(q) pose un objet dans la droite */
  function bras(S, manche, patte, { coussin, tenir, r = .24 } = {}) {
    for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => {
      q.tube([[s * .46, 1.48, 0, .17], [s * .8, 1.24, .06, .16], [s * .98, 1.02, .1, .15]], 8, manche, L);
      rond(q, s * 1.05, .92, .12, r, r, r, patte, 12);
      if (coussin) rond(q, s * 1.05, .9, .12 + r * .86, r * .55, r * .5, r * .22, coussin, 10);
      if (tenir && s > 0) tenir(q);
    });
  }
  /* des chaussures de sport : semelle claire, tige, trois lacets */
  function baskets(q, x, tige, semelle) {
    for (const s of [-1, 1]) {
      q.tour([[.14, .27, .38, .12, s * x], [.02, .25, .36, .12, s * x]], 12, semelle, { bouts: [1, 1] });
      q.tour([[.44, .19, .2, .02, s * x], [.26, .24, .3, .1, s * x], [.13, .26, .36, .12, s * x]], 12, tige, { bouts: [1, 0], o: { lisse: 1 } });
      for (let i = 0; i < 3; i++) q.boite(s * x, .4 - i * .06, .25 + i * .07, .24, .028, .04, "#FFF8EE", { uni: 1 });
    }
  }

  /* ── le pinceau des visages : coordonnées du monde → toile ── */
  function toile(x0, x1, y0, y1, f) {
    const t = document.createElement("canvas"); t.width = t.height = 512;
    const g = t.getContext("2d"), kx = 512 / (x1 - x0), ky = 512 / (y1 - y0), X = x => (x - x0) * kx, Y = y => (y1 - y) * ky;
    const P = {
      g, X, Y, kx, ky,
      disque(x, y, a, b, c) { g.fillStyle = c; g.beginPath(); g.ellipse(X(x), Y(y), a * kx, b * ky, 0, 0, TAU); g.fill(); },
      trait(l, c, ...p) { g.strokeStyle = c; g.lineWidth = l; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(X(p[0][0]), Y(p[0][1])); p.length === 3 ? g.quadraticCurveTo(X(p[1][0]), Y(p[1][1]), X(p[2][0]), Y(p[2][1])) : p.slice(1).forEach(q => g.lineTo(X(q[0]), Y(q[1]))); g.stroke(); },
      oeil(x, y, a, b, c = ENCRE) { P.disque(x, y, a, b, c); P.disque(x - a * .34, y + b * .36, a * .36, b * .32, "#FFF"); P.disque(x + a * .36, y - b * .42, a * .16, b * .15, "#FFF"); },
      joues(x, y, c = "rgba(236,104,140,.4)") { for (const s of [-1, 1]) P.disque(s * x, y, .18, .1, c); },
      bouche(y, k = 1, c = ENCRE) { P.trait(9, c, [-.15 * k, y], [-.075 * k, y - .11 * k], [0, y]); P.trait(9, c, [0, y], [.075 * k, y - .11 * k], [.15 * k, y]); },
    };
    f(P); return t;
  }
  const clos = (P, x, y, a) => P.trait(13, ENCRE, [x - a, y], [x, y - a * .5], [x + a, y]);

  /* ═══ les neuf ═══ */
  const MODELES = {
    calin: { nom: "Câlin", teintes: [["#B9A0E4", "#E0508C", "#4A3A5C"], ["#F2B4C6", "#C4386A", "#5C3A4A"], ["#9FD0C4", "#E0708C", "#33504C"]],
      bati(S, [c, a, f]) {
        const F = [1.18, 1, 1], HY = 2.55;
        S.surOs(CORPS, q => {
          jambes(q, c, c); for (const s of [-1, 1]) rond(q, s * .35, .16, .47, .17, .11, .06, a);
          buste(q, c);
          for (let i = 0; i < 11; i++) { const t = i / 11 * TAU, x = Math.sin(t) * .42, z = Math.cos(t) * .38; q.tube([[x, 1.68, z, .13, .4], [x * 1.45, 1.44, z * 1.5, .01]], 5, f); }
          q.boite(-.28, .94, .53, .26, .24, .05, nuance(c, 1.22), { uni: 1 }); for (const [x, y] of [[-.4, 1.04], [-.16, 1.04], [-.4, .84], [-.16, .84]]) rond(q, x, y, .565, .022, .022, .02, f, 6);
          q.tube([[0, 1.5, -.47, .016], [0, .72, -.44, .016]], 4, f); for (const y of [1.32, 1.12, .92]) q.tube([[-.08, y + .02, -.55, .014], [.08, y - .02, -.55, .014]], 4, f);
          rond(q, 0, 1.32, .58, .13, .12, .07, a); for (const s of [-1, 1]) rond(q, s * .08, 1.38, .58, .095, .095, .07, a);
        });
        bras(S, c, c, { coussin: a });
        S.surOs(QUEUE, q => { q.tube([[0, .82, -.46, .08], [.6, .36, -.9, .07], [1.2, .5, -.8, .06], [1.42, 1.0, -.6, .05]], 8, f, L); q.tube([[1.42, .98, -.6, .24, .3], [1.5, 1.36, -.52, .008]], 4, f); });
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, c));
          for (const s of [-1, 1]) {
            q.tube([[s * .62, HY + .78, 0, .16, .6], [s * 1.28, HY + .62, .02, .3, .45], [s * 1.5, HY - .15, .06, .34, .4], [s * 1.46, HY - .78, .1, .24, .4], [s * 1.42, HY - .98, .1, .04, .4]], 10, c, L);
            rond(q, s * 1.5, HY - .55, .2, .16, .3, .06, a);
          }
          for (const s of [-1, 1]) rond(q, s * .09, HY + .72, .74, .11, .11, .06, f); q.tube([[0, HY + .72, .75, .15, .35], [0, HY + .52, .8, .01]], 4, f);
        });
      },
      peint: ([c, a, f], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        const y = HY - .08;
        P.disque(-.5, y, .24, .26, "#FFF6EE"); P.disque(-.5, y, .19, .21, f);
        for (const [dx, dy] of [[-.06, .06], [.06, .06], [-.06, -.06], [.06, -.06]]) P.disque(-.5 + dx, y + dy, .028, .03, "#FFF6EE");
        P.trait(7, a, [-.56, y + .06], [-.44, y - .06]); P.trait(7, a, [-.44, y + .06], [-.56, y - .06]);
        P.oeil(.5, y, .18, .21);
        P.trait(6, f, [.02, HY + .42], [.05, HY - .55]); for (let i = 0; i < 5; i++) { const t = HY + .34 - i * .2; P.trait(6, f, [-.06, t], [.11, t - .02]); }
        P.joues(.72, y - .3); P.disque(0, HY - .52, .05, .065, ENCRE);
      }) },

    etoile: { nom: "Bonnet étoilé", teintes: [["#F1E8DA", "#403A5C", "#9A92BC"], ["#F7E3E8", "#6A3452", "#D092AE"], ["#E4EEF4", "#27486A", "#86AACA"]],
      bati(S, [c, f, r]) {
        const F = [1.14, .98, .98], HY = 2.4;
        S.surOs(CORPS, q => {
          jambes(q, c, c); for (const s of [-1, 1]) rond(q, s * .35, .16, .47, .13, .09, .05, f);
          buste(q, c);
          /* ventre recousu */
          q.tube([[0, 1.3, .545, .018], [0, .84, .585, .018]], 4, f);
          for (const y of [1.2, 1.06, .92]) q.tube([[-.08, y + .02, .57, .016], [.08, y - .02, .57, .016]], 4, f);
          /* écharpe : deux tours et deux pans rayés */
          q.tour([[1.9, .42, .38], [1.76, .62, .55], [1.64, .56, .5]], 16, f, L);
          q.tour([[1.72, .6, .53], [1.58, .66, .57], [1.46, .5, .45]], 16, r, L);
          for (let i = 0; i < 6; i++) { const h = k => [.3 + k * .05, 1.56 - k * .15, .54 + k * .035]; q.tube([[...h(i), .17, .35], [...h(i + 1), .17, .35]], 8, i % 2 ? r : f); }
          for (let i = 0; i < 6; i++) q.tube([[.24, 1.6 - i * .16, -.54 - i * .03, .16, .35], [.24, 1.44 - i * .16, -.57 - i * .03, .16, .35]], 8, i % 2 ? r : f);
        });
        /* grandes manches rayées, les petites pattes dépassent à peine */
        for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => {
          const a = [s * .42, 1.52, 0, .17], b = [s * 1.04, .98, .1, .29], m = k => a.map((v, i) => v + (b[i] - v) * k);
          for (let i = 0; i < 5; i++) q.tube([m(i / 5), m((i + 1) / 5)], 10, i % 2 ? r : f, L);
          rond(q, s * 1.11, .9, .12, .18, .18, .18, c, 10);
        });
        S.surOs(QUEUE, q => { q.tube([[0, .86, -.48, .12], [.4, .7, -.86, .1], [.66, .96, -.9, .06]], 8, c, L); rond(q, .68, 1.0, -.9, .12, .12, .12, f); });
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, c));
          /* un tricot : il enveloppe le crâne ; son bord descend en courbe du front vers la nuque */
          const n = 28, B = [[0, .5], [32, .47], [55, .3], [78, -.04], [105, -.34], [140, -.5], [180, -.54]];
          const bord = t => { const d = Math.abs(((t * 180 / Math.PI + 540) % 360) - 180), k = B.findIndex(([x]) => x >= d) || 1, [x0, y0] = B[k - 1], [x1, y1] = B[k]; return y0 + (y1 - y0) * (d - x0) / (x1 - x0); };
          /* le point du crâne à la hauteur k, gonflé de g */
          const sur = (t, k, g) => { const p = PROFIL.findIndex(([y]) => y <= k) || 1, [y0, r0] = PROFIL[p - 1], [y1, r1] = PROFIL[p], e = r0 + (r1 - r0) * (y0 - k) / (y0 - y1); return [Math.sin(t) * e * (F[0] + g), HY + k * (F[1] + g), Math.cos(t) * e * (F[2] + g)]; };
          const rang = (kf, g) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return sur(t, kf(bord(t)), g); });
          q.peau([1, .8, .55, .28, 0].map(u => rang(b => b + (1 - b) * u, .09)), f, { bouts: [1, 0], o: { lisse: 1 } });
          /* le revers côtelé, épais et souple */
          const revers = [rang(b => b + .24, .1), rang(b => b + .2, .17), rang(b => b + .03, .18), rang(b => b - .03, .09)];
          q.peau(revers, (i) => i % 2 ? r : nuance(r, .86), { bouts: [0, 0], o: { lisse: 1 } });
          /* deux oreilles dans le bonnet, des anneaux à la gauche */
          for (const s of [-1, 1]) q.tube([[s * .6, HY + .78, 0, .34, .6], [s * .86, HY + 1.2, -.02, .2, .55], [s * .98, HY + 1.4, -.02, .04, .5]], 10, f, L);
          for (const [x, y] of [[-1.02, 1.16], [-1.06, .98]]) q.tube(Array.from({ length: 11 }, (_, i) => { const t = i / 10 * TAU; return [x + Math.cos(t) * .11, HY + y + Math.sin(t) * .11, .14, .025]; }), 5, CREME);
          /* la longue pointe qui retombe */
          q.tube([[.1, HY + .9, -.3, .5], [.5, HY + 1.18, -.62, .34], [1.12, HY + .9, -.82, .22], [1.44, HY + .26, -.74, .13], [1.5, HY - .2, -.62, .07]], 12, f, L);
          rond(q, 1.51, HY - .34, -.6, .19, .19, .19, r, 12);
          etoile(q, .46, HY + .74, .95, .2, CREME); etoile(q, -.56, HY + .66, .9, .12, CREME);
          for (const [x, y, z, t] of [[-.5, .45, -1.02, .24], [.42, -.12, -1.1, .15], [-.2, -.42, -1.05, .1]]) etoile(q, x, HY + y, z, t, CREME);
        });
      },
      peint: ([c, f], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        const y = HY - .14; clos(P, -.46, y, .19); P.oeil(.46, y, .18, .21); P.joues(.72, y - .27);
        P.disque(0, HY - .48, .17, .13, "#7A2C48"); P.disque(0, HY - .55, .1, .06, "#F07C96");
        P.g.fillStyle = "#FFF"; for (const x of [-.09, .09]) { P.g.beginPath(); P.g.moveTo(P.X(x - .045), P.Y(HY - .38)); P.g.lineTo(P.X(x + .045), P.Y(HY - .38)); P.g.lineTo(P.X(x), P.Y(HY - .46)); P.g.fill(); }
        P.trait(6, f, [-.7, y + .25], [-.46, y + .33], [-.24, y + .22]);
      }) },

    astro: { nom: "Astro-chat", teintes: [["#9FE0D4", "#B79CF0", "#E8F4FA"], ["#F6B8D4", "#8FC8F4", "#FFF0F6"], ["#C8D2F8", "#F4C860", "#F2F0FF"]],
      bati(S, [c, a, h]) {
        const F = [1.24, 1, 1], HY = 2.58;
        S.surOs(CORPS, q => {
          jambes(q, c, c);
          q.tour([[1.72, .34, .3], [1.3, .56, .48], [.82, .7, .6]], 14, h, { bouts: [1, 0], o: { lisse: 1 } }); buste(q, c, .92);
          etoile(q, 0, 1.2, .62, .19, a); etoile(q, 0, 1.22, -.6, .15, a);
          for (const y of [.86]) q.tube(Array.from({ length: 19 }, (_, i) => { const t = i / 18 * TAU; return [Math.sin(t) * .69, y, Math.cos(t) * .59, .04]; }), 5, a, L);
          /* le petit compagnon et sa laisse */
          q.tube([[-1.12, .92, .16, .014], [-1.5, .55, .55, .014], [-1.88, .56, .38, .014]], 4, a);
          rond(q, -1.9, .42, .3, .36, .27, .3, h, 12);
          for (const s of [-1, 1]) { q.tube([[-1.9 + s * .2, .6, .3, .12, .4], [-1.9 + s * .28, .86, .28, .008]], 5, h); rond(q, -1.9 + s * .1, .44, .59, .045, .055, .02, ENCRE, 8); }
          for (const x of [-.22, -.07, .08, .22]) q.tube([[-1.9 + x, .26, .34, .07], [-1.9 + x * 1.25, .04, .4, .045]], 6, h, L);
          q.tube([[-1.9, .68, .3, .018], [-1.88, .9, .3, .018]], 4, a); rond(q, -1.8, .94, .3, .1, .05, .06, "#8CC870", 8);
        });
        bras(S, h, c, { r: .2 });
        S.surOs(QUEUE, q => q.tube([[0, .86, -.5, .1], [.5, .8, -.95, .09], [.82, 1.3, -.9, .07], [.72, 1.6, -.84, .02]], 8, c, L));
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, c));
          for (const s of [-1, 1]) {
            q.tube([[s * .78, HY + .6, 0, .3, .45], [s * 1.0, HY + 1.16, -.04, .008]], 4, c);
            q.tube([[s * .26, HY + .94, 0, .035], [s * .34, HY + 1.4, .02, .03], [s * .52, HY + 1.68, .04, .028]], 6, c, L);
            etoile(q, s * .56, HY + 1.84, .05, .25, a);
          }
          for (const [y, k] of [[HY - .86, .82], [HY - 1.02, .78]]) q.tube(Array.from({ length: 19 }, (_, i) => { const t = i / 18 * TAU; return [Math.sin(t) * k, y, Math.cos(t) * k, .085]; }), 6, a, L);
        });
      },
      peint: ([c], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        for (const s of [-1, 1]) {
          const x = s * .6, y = HY - .06;
          P.g.save(); P.g.translate(P.X(x), P.Y(y)); P.g.rotate(-s * .24);
          const d = P.g.createLinearGradient(0, -80, 0, 80); d.addColorStop(0, "#14102E"); d.addColorStop(1, "#5A3C9C");
          P.g.fillStyle = d; P.g.beginPath(); P.g.ellipse(0, 0, .42 * P.kx, .3 * P.ky, 0, 0, TAU); P.g.fill(); P.g.restore();
          P.disque(x - .15, y + .09, .11, .09, "#FFF"); P.disque(x + .17, y - .1, .045, .04, "#FFF");
          for (const [dx, dy] of [[.1, .08], [-.05, -.12], [.22, .03], [-.22, -.04]]) P.disque(x + dx, y + dy, .016, .017, "#CFE8FF");
        }
        P.bouche(HY - .46, .9); P.joues(.88, HY - .42);
      }) },

    fennec: { nom: "Fennec explorateur", teintes: [["#EDC182", "#FFF1DC", "#5E8C7A"], ["#E8E2EC", "#FFFFFF", "#C8506A"], ["#C99A74", "#F8E4CC", "#5670A8"]],
      bati(S, [c, h, a]) {
        const F = [1.12, .92, .96], HY = 2.34;
        S.surOs(CORPS, q => {
          jambes(q, c, "#7A5240"); buste(q, c);
          q.tour([[1.46, .555, .475], [1.1, .65, .56], [.8, .6, .52]], 14, a, { bouts: [0, 0], o: { lisse: 1 } });
          q.tour([[1.86, .38, .34], [1.68, .58, .52], [1.54, .46, .42]], 14, "#E8603C", L);
          q.tube([[.1, 1.62, .5, .16, .25], [.16, 1.28, .68, .12, .2], [.14, 1.1, .68, .008]], 6, "#E8603C");
          q.tour([[1.56, .42, .2, -.66], [1.46, .5, .26, -.7], [.94, .48, .26, -.68], [.86, .38, .2, -.64]], 10, "#A8744C", { carre: .65, bouts: [1, 1] });
          q.tour([[1.72, .56, .17, -.64], [1.58, .58, .18, -.64]], 10, "#5E8C7A", { bouts: [1, 1] });
        });
        bras(S, c, c, { r: .2, tenir: q => { q.tube([[1.1, .34, .34, .035], [1.16, 2.1, .42, .035]], 6, "#8A5A3C"); rond(q, 1.165, 2.18, .42, .1, .1, .1, a); } });
        S.surOs(QUEUE, q => { q.tube([[.1, .84, -.5, .14], [.6, .68, -1.0, .32], [1.14, 1.02, -1.02, .3]], 10, c, L); q.tube([[1.12, 1.0, -1.02, .3], [1.34, 1.34, -.94, .18], [1.46, 1.6, -.86, .01]], 10, h, L); });
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, c));
          for (const s of [-1, 1]) {
            const b = [[s * .24, HY + .82, .02], [s * .98, HY + .34, .02]], m = [[s * .74, HY + 1.6, -.04], [s * 1.74, HY + 1.08, -.04]], z = [s * 1.62, HY + 2.04, -.1];
            for (const dz of [.08, -.16]) { const p = v => [v[0], v[1], v[2] + dz]; q.tri(p(b[0]), p(m[0]), p(m[1]), c).tri(p(b[0]), p(m[1]), p(b[1]), c).tri(p(m[0]), z, p(m[1]), c).tri(p(b[0]), p(m[1]), p(m[0]), c).tri(p(b[0]), p(b[1]), p(m[1]), c).tri(p(m[0]), p(m[1]), z, c); }
            q.plaque([[s * .5, HY + .82, .13], [s * .9, HY + 1.52, .07], [s * 1.46, HY + 1.8, .01], [s * 1.5, HY + 1.12, .07], [s * .94, HY + .6, .13]], h);
          }
          /* les lunettes d'exploration remontées sur le front */
          q.tube(Array.from({ length: 19 }, (_, i) => { const t = i / 18 * TAU; return [Math.sin(t) * .96, HY + .5 + Math.cos(t) * .06, Math.cos(t) * .85, .05]; }), 5, "#6A4430");
          for (const s of [-1, 1]) { q.tube(Array.from({ length: 11 }, (_, i) => { const t = i / 10 * TAU; return [s * .34 + Math.cos(t) * .23, HY + .56 + Math.sin(t) * .2, .84, .055]; }), 6, CREME, L); rond(q, s * .34, HY + .56, .84, .19, .165, .07, "#8FD4E8", 12); }
        });
      },
      peint: ([c, h], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        P.disque(-.34, HY - .5, .52, .34, h); P.disque(.34, HY - .5, .52, .34, h);
        for (const s of [-1, 1]) P.oeil(s * .48, HY - .14, .14, .18);
        P.disque(0, HY - .38, .08, .055, ENCRE); P.bouche(HY - .47, .9); P.joues(.76, HY - .4);
      }) },

    voile: { nom: "Petit voile", teintes: [["#F2DFC0", "#E89A4C", "#5C8CB4"], ["#E6E0F4", "#8C6CC8", "#E0708C"], ["#D8F0E4", "#3C9C8C", "#E8A040"]],
      bati(S, [c, a, b]) {
        const HY = 2.5;
        S.surOs(CORPS, q => { for (const s of [-1, 1]) q.tube([[s * .3, 1.2, 0, .15], [s * .32, .4, .02, .14]], 8, "#E8A890", L); baskets(q, .34, b, c); });
        S.surOs(TETE, q => {
          const n = 24, R = [[3.72, .06], [3.6, .52], [3.34, .84], [2.9, 1.04], [2.3, 1.14], [1.7, 1.26], [1.16, 1.42]];
          const rang = ([y, r], j) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, pli = j >= 4 ? (i % 4 < 2 ? 1.09 : .93) : 1; return [Math.sin(t) * r * pli, j === 6 ? y + [0, -.18, .02, .12][i % 4] : y, Math.cos(t) * r * pli * .92]; });
          const P = R.map(rang);
          poser(q, 1.2, HY - 1, HY + 1.1, .5, () => q.peau(P, c, { bouts: [1, 0], o: { lisse: 1 } }));
          q.peau([...P].reverse().slice(0, 3).map(l => l.map(p => [p[0] * .97, p[1], p[2] * .97])), nuance(c, .7), { bouts: [0, 0] });
          for (const s of [-1, 1]) q.plaque([[0, 3.72, .06], [s * .52, 4.02, .02], [s * .56, 3.6, .1]], a);
          rond(q, 0, 3.72, .1, .13, .12, .1, a);
          q.boite(.66, 1.92, .92, .34, .3, .05, b, { uni: 1 }); for (const [x, y] of [[.53, 2.04], [.79, 2.04], [.53, 1.8], [.79, 1.8]]) rond(q, x, y, .955, .03, .03, .02, c, 6);
        });
        S.surOs(BRAS_G, q => rond(q, -1.24, 1.9, .3, .2, .17, .18, c)); S.surOs(BRAS_D, q => rond(q, 1.24, 1.9, .3, .2, .17, .18, c));
      },
      peint: () => toile(-1.2, 1.2, 1.5, 3.6, P => {
        for (const s of [-1, 1]) { P.disque(s * .4, 2.72, .2, .25, "#3A2630"); P.disque(s * .4 - .07, 2.82, .075, .085, "#FFF"); P.disque(s * .4 + .07, 2.62, .035, .038, "#FFF"); }
        P.disque(0, 2.34, .075, .1, "#3A2630"); P.joues(.72, 2.46);
      }) },

    tele: { nom: "Télé-bonhomme", teintes: [["#6CC4B4", "#F08058", "#FFF0D8"], ["#F4A4B8", "#8C6CC8", "#FFF4F8"], ["#5A6CA8", "#F4C048", "#EDEBFA"]],
      bati(S, [c, a, h]) {
        const HY = 2.48;
        S.surOs(CORPS, q => { for (const s of [-1, 1]) q.tube([[s * .36, 1.5, 0, .11], [s * .38, .42, .02, .11]], 8, nuance(c, .7), L); baskets(q, .42, a, h); });
        const main = (q, s) => { q.tube([[s * 1.16, 2.24, 0, .1], [s * 1.52, 1.98, .08, .1], [s * 1.66, 1.62, .16, .1]], 8, nuance(c, .7), L); q.tour([[1.66, .2, .2, .17, s * 1.67], [1.4, .27, .27, .2, s * 1.7]], 10, h, { bouts: [1, 0] }); rond(q, s * 1.71, 1.34, .21, .27, .24, .27, h, 12); };
        S.surOs(BRAS_G, q => main(q, -1));
        S.surOs(BRAS_D, q => { main(q, 1); q.tube([[1.72, 1.0, .46, .09], [1.9, 2.2, .52, .09]], 6, CREME); q.tube([[1.9, 2.2, .52, .09], [1.95, 2.44, .53, .01]], 6, "#C99A70"); rond(q, 1.71, .98, .46, .1, .1, .1, a); });
        S.surOs(TETE, q => {
          const bloc = (z0, z1, w, ha, col) => { const k = (w2, h2, z) => [[-w2, HY - h2, z], [w2, HY - h2, z], [w2, HY + h2, z], [-w2, HY + h2, z]], A = k(w, ha, z0), B = k(w * .92, ha * .92, z1);
            for (let i = 0; i < 4; i++) q.quad(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], col, { uni: 1 }).quad(A[i], B[i], B[(i + 1) % 4], A[(i + 1) % 4], col, { uni: 1 });
            q.quad(B[0], B[1], B[2], B[3], col, { uni: 1 }).quad(A[1], A[0], A[3], A[2], col, { uni: 1 }); };
          bloc(-.2, .74, 1.3, 1.08, c); bloc(-.2, -.86, 1.08, .88, nuance(c, .84));
          q.boite(0, HY + .12, .73, 2.06, 1.56, .1, nuance(c, .72), { uni: 1 });
          poser(q, .9, HY - .54, HY + .78, .5, () => q.quad([-.9, HY - .54, .8], [.9, HY - .54, .8], [.9, HY + .78, .8], [-.9, HY + .78, .8], "#BDE8C0", { uni: 1 }));
          for (const [x, col] of [[.3, a], [.6, CREME], [.9, h]]) rond(q, x, HY - .86, .76, .09, .09, .06, col);
          for (let i = 0; i < 3; i++) q.boite(-.86 + i * .16, HY - .86, .75, .07, .18, .03, nuance(c, .68), { uni: 1 });
          for (const s of [-1, 1]) for (let i = 0; i < 4; i++) q.boite(s * 1.26, HY + .36 - i * .2, .2, .08, .07, .56, nuance(c, .68), { uni: 1 });
          for (const s of [-1, 1]) { q.tube([[s * .2, HY + 1.05, 0, .03], [s * .62, HY + 1.66, -.05, .025]], 5, nuance(c, .6)); rond(q, s * .64, HY + 1.7, -.05, .11, .11, .11, a); }
        });
      },
      peint: (t, HY) => toile(-.9, .9, HY - .54, HY + .78, P => {
        const g = P.g; g.fillStyle = "#2F6C58"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#3D8468"; g.fillRect(0, 240, 512, 272);
        const px = (col, ligne, c = "#D8FFD0") => { g.fillStyle = c; g.fillRect(col * 32, ligne * 32, 32, 32); };
        for (const x of [3, 10]) for (const [i, j] of [[0, 7], [1, 6], [2, 7]]) px(x + i, j);
        for (const [i, j] of [[6, 10], [7, 11], [8, 11], [9, 10]]) px(i, j);
        for (const x of [1, 2, 13, 14]) px(x, 9, "#F0A0A8");
      }) },

    poire: { nom: "Poire et son ver", teintes: [["#C4D858", "#8C5A34", "#F49AAC"], ["#F6B04C", "#7A4A30", "#C8A0E8"], ["#E8707C", "#7A4A30", "#9CD89C"]],
      bati(S, [c, bois, ver]) {
        S.surOs(CORPS, q => { for (const s of [-1, 1]) q.tube([[s * .38, 1.1, 0, .11], [s * .4, .2, .02, .11]], 8, bois, L); for (const s of [-1, 1]) rond(q, s * .44, .14, .14, .27, .15, .34, bois, 12); });
        for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => { q.tube([[s * 1.1, 1.9, 0, .09], [s * 1.46, 1.62, .08, .09], [s * 1.54, 1.3, .14, .09]], 7, bois, L); rond(q, s * 1.55, 1.18, .15, .2, .2, .2, c, 12); });
        S.surOs(TETE, q => {
          poser(q, 1.4, .8, 3.2, .5, () => q.tour([[3.86, .06, .06], [3.76, .46, .44], [3.46, .68, .65], [3.1, .72, .69], [2.72, .86, .82], [2.3, 1.2, 1.12], [1.8, 1.36, 1.27], [1.34, 1.2, 1.12], [1.02, .8, .76], [.9, .08, .08]], 20, c, { bouts: [1, 1], o: { lisse: 1 } }));
          q.tube([[0, 3.8, 0, .09], [.04, 4.1, -.02, .075], [.16, 4.32, -.04, .06]], 7, bois, L);
          q.tube([[.06, 4.02, 0, .03, .3], [.42, 4.28, .02, .26, .2], [.82, 4.34, .02, .18, .2], [1.04, 4.28, .02, .008]], 8, "#6FB048", L);
          q.tube([[-.04, 4.06, 0, .02, .3], [-.32, 4.22, .02, .15, .2], [-.6, 4.18, .02, .008]], 8, "#8CC860", L);
          rond(q, -.5, 2.34, .99, .1, .17, .03, nuance(c, 1.25), 8);
          /* le ver coiffé d'un petit bonnet à hélice */
          q.tube([[-1.02, 2.3, .2, .17], [-1.46, 2.48, .3, .17], [-1.56, 2.86, .34, .165], [-1.54, 3.16, .38, .16]], 10, ver, L);
          rond(q, -1.54, 3.18, .38, .19, .18, .19, ver, 12);
          for (const s of [-1, 1]) rond(q, -1.54 + s * .07, 3.18, .565, .035, .05, .02, ENCRE, 8);
          rond(q, -1.54, 3.34, .36, .18, .1, .18, "#5C80C0", 10); q.tube([[-1.54, 3.4, .36, .018], [-1.54, 3.54, .36, .018]], 4, bois);
          for (const s of [-1, 1]) q.tube([[-1.54, 3.53, .36, .03, .3], [-1.54 + s * .26, 3.54, .36, .07, .2]], 5, CREME);
        });
      },
      peint: () => toile(-1.4, 1.4, .8, 3.2, P => {
        for (const s of [-1, 1]) P.oeil(s * .46, 1.96, .17, .21);
        P.bouche(1.66, 1.2); P.joues(.8, 1.68);
        for (const [x, y] of [[-.9, 2.3], [-.7, 2.6], [.86, 1.3], [.6, 1.14], [.94, 2.2], [-.3, 2.9], [.4, 2.75]]) P.disque(x, y, .03, .03, "rgba(120,80,30,.35)");
      }) },

    ruban: { nom: "Rubans", teintes: [["#FBF4F6", "#F49AB8", "#C8508C"], ["#F4F2FC", "#A8B4F4", "#5C60B4"], ["#FBF7EC", "#F6C45C", "#B4742C"]],
      bati(S, [c, a, f]) {
        const F = [1.14, 1.02, 1], HY = 2.5;
        S.surOs(CORPS, q => { jambes(q, c, c); for (const s of [-1, 1]) rond(q, s * .35, .12, .46, .16, .08, .06, a); buste(q, c); });
        bras(S, c, c, { r: .21, coussin: a });
        S.surOs(QUEUE, q => {
          q.tube([[0, .84, -.48, .14], [.46, .66, -.9, .17], [.96, .9, -.86, .12], [1.1, 1.24, -.76, .03]], 10, c, L);
          for (const s of [-1, 1]) q.plaque([[.96, .92, -.72], [.96 + s * .34, 1.14, -.68], [.96 + s * .36, .76, -.68]], a);
          rond(q, .96, .92, -.72, .09, .09, .08, f);
        });
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, c));
          for (const s of [-1, 1]) q.tube([[s * .82, HY + .66, -.06, .18, .6], [s * 1.34, HY + .5, -.08, .3, .4], [s * 1.5, HY - .05, -.08, .22, .35], [s * 1.46, HY - .34, -.08, .02]], 10, c, L);
          const y = HY + 1.04;
          for (const s of [-1, 1]) {
            q.tube([[0, y, .16, .07, .5], [s * .5, y + .42, .18, .3, .3], [s * .92, y + .26, .16, .3, .3], [s * .6, y - .08, .18, .2, .3], [0, y, .2, .07, .5]], 8, a, L);
            q.tube([[s * .06, y - .06, .3, .1, .25], [s * .56, HY + .74, .86, .12, .2], [s * 1.12, HY + .18, .72, .12, .2], [s * 1.24, HY - .62, .58, .14, .2], [s * 1.36, HY - .92, .54, .02]], 8, a, L);
          }
          rond(q, 0, y, .24, .16, .15, .14, f, 12);
        });
      },
      peint: ([c, a, f], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        for (const s of [-1, 1]) {
          const x = s * .48, y = HY - .14;
          P.disque(x, y, .23, .2, f); P.disque(x, y - .04, .15, .14, a); P.disque(x - .07, y + .03, .06, .06, "#FFF");
          P.g.globalCompositeOperation = "destination-out"; P.g.fillRect(P.X(x - .25), P.Y(y + .25), .5 * P.kx, .19 * P.ky); P.g.globalCompositeOperation = "source-over";
          P.trait(14, ENCRE, [x - s * .26, y + .04], [x, y + .11], [x + s * .28, y + .06]);
          P.trait(8, ENCRE, [x + s * .24, y + .07], [x + s * .36, y + .15]);
          P.trait(12, a, [s * .3, HY + .5], [s * .52, HY + .3], [s * .84, HY + .32]);
        }
        P.bouche(HY - .52, .8); P.joues(.72, HY - .42);
      }) },

    epine: { nom: "Petite épine", teintes: [["#4A4278", "#F4F0FF", "#9C86FF"], ["#6A3452", "#FFF0F4", "#FF7AA4"], ["#24606A", "#F0FFF8", "#5CE4C8"]],
      assis: 1,
      bati(S, [c, h, a]) {
        const F = [1.18, .98, 1.02], HY = 2.1, ventre = nuance(c, 1.32);
        S.surOs(CORPS, q => {
          q.tour([[1.34, .26, .24], [1.06, .42, .37], [.64, .52, .45], [.34, .44, .4]], 14, c, { bouts: [1, 1], o: { lisse: 1 } });
          rond(q, 0, .76, .26, .34, .42, .24, ventre, 12);
          etoile(q, 0, .94, .54, .17, a, 4);
          /* assis : les jambes partent vers l'avant, les semelles face à nous */
          for (const s of [-1, 1]) {
            q.tube([[s * .28, .4, .12, .2], [s * .52, .32, .5, .18], [s * .68, .34, .78, .2]], 10, c, L);
            rond(q, s * .72, .42, .9, .27, .36, .24, c, 12); rond(q, s * .72, .36, 1.12, .15, .17, .05, a);
            for (const k of [-1, 0, 1]) rond(q, s * .72 + k * .14, .62 - Math.abs(k) * .05, 1.08, .06, .065, .04, a, 8);
          }
          for (const [y, z] of [[1.06, -.4], [.72, -.48]]) q.tube([[0, y, z + .1, .16, .5], [0, y + .14, z - .3, .006]], 6, a);
        });
        for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => { q.tube([[s * .36, 1.18, 0, .14], [s * .76, .8, .1, .13], [s * .98, .34, .24, .15]], 10, c, L); rond(q, s * 1.02, .22, .28, .23, .2, .26, c, 12); rond(q, s * 1.03, .2, .52, .11, .1, .05, a); });
        S.surOs(QUEUE, q => { q.tube([[0, .42, -.36, .11], [.7, .22, -.72, .09], [1.24, .6, -.62, .055]], 8, c, L); etoile(q, 1.32, .8, -.6, .3, a, 4); });
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, c, 22));
          /* des pics à deux tons : le bout prend la couleur vive */
          const pic = (b, p, r) => { const m = b.map((v, i) => v + (p[i] - v) * .62); q.tube([[...b, r, .65], [...m, r * .4, .65]], 8, c); q.tube([[...m, r * .4, .65], [...p, .006]], 8, a); };
          for (const [deg, long, r] of [[-104, .86, .32], [-68, 1.02, .38], [-30, .98, .38], [26, 1.08, .38], [66, .94, .36], [102, .78, .3]]) {
            const t = deg * Math.PI / 180, d = [Math.sin(t), Math.cos(t)], b = [d[0] * F[0] * .76, HY + d[1] * F[1] * .76, -.08];
            pic(b, [b[0] + d[0] * long, b[1] + d[1] * long, -.14], r);
          }
          for (const [y, long, r] of [[.72, .66, .3], [.18, .74, .32], [-.38, .52, .26]]) { const z = -F[2] * Math.sqrt(1 - y * y) * .8, b = [0, HY + y * F[1], z]; pic(b, [0, b[1] + y * long * .6 + .12, z - long], r); }
        });
      },
      peint: ([c, h, a], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        for (const s of [-1, 1]) {
          const x = s * .48, y = HY - .14;
          P.disque(x, y, .32, .29, h); P.disque(x - s * .03, y - .03, .21, .23, a); P.disque(x - s * .03, y - .04, .1, .13, "#160E2A"); P.disque(x - .1, y + .07, .075, .075, "#FFF"); P.disque(x + .07, y - .13, .032, .032, "#FFF");
          P.g.globalCompositeOperation = "destination-out"; P.g.beginPath(); P.g.moveTo(P.X(x - .4), P.Y(y + .36)); P.g.lineTo(P.X(x + .4), P.Y(y + .36)); P.g.lineTo(P.X(x + .4), P.Y(y + .17 + s * .06)); P.g.lineTo(P.X(x - .4), P.Y(y + .17 - s * .06)); P.g.fill(); P.g.globalCompositeOperation = "source-over";
          P.trait(11, h, [x - .3, y + .17 - s * .045], [x + .3, y + .17 + s * .045]);
          P.disque(s * .78, y - .36, .15, .075, a);
        }
        P.trait(10, h, [-.13, HY - .6], [0, HY - .5], [.13, HY - .6]);
        P.g.fillStyle = h; P.g.beginPath(); P.g.moveTo(P.X(.02), P.Y(HY - .555)); P.g.lineTo(P.X(.11), P.Y(HY - .58)); P.g.lineTo(P.X(.065), P.Y(HY - .68)); P.g.fill();
      }) },

    corbeau: { nom: "Corbeau de bibliothèque", teintes: [["#34303F", "#B8404C", "#F0C050"], ["#2E3A5C", "#5C8C6C", "#F0C050"], ["#5A4450", "#3C7C94", "#F4D890"]],
      bati(S, [c, a, o]) {
        const F = [1.02, .94, .98], HY = 2.46;
        S.surOs(CORPS, q => {
          for (const s of [-1, 1]) { q.tube([[s * .26, .9, 0, .12], [s * .28, .16, .02, .08]], 7, o, L); for (const d of [-.16, 0, .16]) q.tube([[s * .28, .12, .04, .07], [s * .28 + d, .04, .4, .025]], 5, o); }
          buste(q, c);
          q.tour([[1.72, .34, .3], [1.44, .555, .475], [1.1, .655, .565], [.82, .6, .52]], 16, a, { bouts: [0, 0], o: { lisse: 1 } });
          q.tube([[0, 1.62, .42, .012], [0, .86, .54, .012]], 4, o); for (const y of [1.4, 1.18, .96]) rond(q, 0, y, .58, .05, .05, .03, o, 8);
          q.tour([[1.92, .4, .37], [1.76, .6, .53], [1.62, .5, .45]], 16, "#F4ECDC", L);
          q.tube([[-.2, 1.66, .5, .14, .35], [-.34, 1.3, .68, .15, .3], [-.38, 1.06, .68, .14, .25]], 7, "#F4ECDC");
        });
        /* des ailes en guise de bras, aux plumes en éventail */
        for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => {
          q.tube([[s * .48, 1.5, 0, .17], [s * .92, 1.2, .04, .2, .5]], 8, c, L);
          for (const [dx, dy, l] of [[1.5, 1.12, .12], [1.42, .82, .13], [1.18, .62, .12]]) q.tube([[s * .84, 1.24, .05, .16, .35], [s * dx * .9, dy + .06, .08, l, .3], [s * dx, dy - .08, .1, .008]], 7, c);
        });
        S.surOs(QUEUE, q => { for (const dx of [-.22, 0, .22]) q.tube([[0, .86, -.46, .18, .3], [dx * 2, .5, -1.08, .14, .25], [dx * 2.6, .34, -1.3, .008]], 6, c); });
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, c));
          q.tube([[0, HY - .2, .8, .3, .6], [0, HY - .34, 1.22, .17, .55], [0, HY - .52, 1.46, .008]], 10, o, L);
          for (const [x, h, t] of [[-.28, .42, .17], [0, .62, .2], [.3, .46, .16]]) q.tube([[x * .6, HY + .82, -.05, t, .5], [x * 1.4, HY + .86 + h, -.24, .008]], 6, c);
          for (const s of [-1, 1]) q.tube(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * TAU; return [s * .4 + Math.cos(t) * .27, HY + .06 + Math.sin(t) * .27, .96 - s * Math.cos(t) * .09, .028]; }), 5, o);
        });
      },
      peint: (t, HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => { for (const s of [-1, 1]) { P.disque(s * .4, HY + .06, .23, .24, "#FFF8E8"); P.oeil(s * .38, HY + .05, .12, .14); } P.joues(.68, HY - .28); }) },

    caisse: { nom: "Chat en carton", teintes: [["#C99A68", "#3A3040", "#F0D8A8"], ["#B4A0D0", "#2E2A4A", "#E8DCF4"], ["#8CB8A8", "#24403C", "#DCF0E4"]],
      bati(S, [c, n, r]) {
        const HY = 2.34;
        S.surOs(CORPS, q => { jambes(q, n, n, { x: .24, haut: .8 }); buste(q, n, .88); q.tour([[1.5, .5, .43], [1.1, .6, .52], [.72, .52, .46]], 14, "#C8585C", { bouts: [0, 0], o: { lisse: 1 } }); });
        bras(S, n, n, { r: .18 });
        S.surOs(QUEUE, q => q.tube([[0, .82, -.46, .11], [.6, .62, -.9, .1], [1.0, 1.0, -.86, .07], [.94, 1.34, -.8, .02]], 8, n, L));
        S.surOs(TETE, q => {
          const W = 1.1, H = .96, D = .82, y0 = HY - H, y1 = HY + H, boite = (x, y, z, w, h, d, col) => q.boite(x, y, z, w, h, d, col, { uni: 1 });
          /* la boîte : six faces, la façade ouverte d'une fente sombre */
          boite(0, y1, 0, W * 2, .08, D * 2, r); boite(0, y0, 0, W * 2, .08, D * 2, nuance(c, .8)); boite(-W, HY, 0, .08, H * 2, D * 2, c); boite(W, HY, 0, .08, H * 2, D * 2, c); boite(0, HY, -D, W * 2, H * 2, .08, nuance(c, .9));
          boite(0, HY + .62, D, W * 2, .68, .08, c); boite(0, HY - .66, D, W * 2, .6, .08, c); for (const s of [-1, 1]) boite(s * .93, HY - .04, D, .34, .68, .08, c);
          poser(q, .78, HY - .4, HY + .32, .4, () => q.quad([-.78, HY - .4, D - .06], [.78, HY - .4, D - .06], [.78, HY + .32, D - .06], [-.78, HY + .32, D - .06], n, { uni: 1 }));
          boite(0, y1 + .05, 0, .3, .03, D * 2 + .04, "#E8D8B0");
          for (const s of [-1, 1]) { boite(s * .9, y1 - .2, D + .06, .28, .07, .03, nuance(c, .7)); rond(q, s * .96, y0 + .14, D + .06, .055, .055, .03, "#8A8494", 7);
            q.tube([[s * .62, y1, -.1, .3, .45], [s * .82, y1 + .66, -.14, .008]], 4, n); q.plaque([[s * .5, y1 + .08, .05], [s * .8, y1 + .5, -.06], [s * .82, y1 + .08, .05]], "#F0A0B4"); }
          for (let i = 0; i < 3; i++) boite(-.7 + i * .16, HY - .7, D + .05, .06, .24, .02, nuance(c, .66));
        });
      },
      peint: (t, HY) => toile(-.78, .78, HY - .4, HY + .32, P => { for (const s of [-1, 1]) { P.disque(s * .34, HY - .04, .16, .19, "#FFD45C"); P.disque(s * .34, HY - .05, .05, .13, "#2A1C2A"); P.disque(s * .34 - .06, HY + .06, .04, .045, "#FFF"); } }) },

    bonbon: { nom: "Bonbon", teintes: [["#F49AB4", "#FFF1D8", "#7CC8C0"], ["#7CC4D8", "#FFF4E0", "#F4A860"], ["#B8A0E8", "#FFF0F4", "#F4D060"]],
      bati(S, [a, b, d]) {
        const F = [1.08, .96, 1], HY = 2.5, n = 24;
        S.surOs(CORPS, q => {
          jambes(q, "#FBE3D2", "#C0485C", { x: .24, haut: .7 });
          const rang = ([y, r], j) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, k = j === 3 ? (i % 2 ? 1.08 : .94) : 1; return [Math.sin(t) * r * k, y, Math.cos(t) * r * k * .9]; });
          q.peau([[1.68, .32], [1.4, .58], [1.02, .82], [.66, 1.0]].map(rang), (i) => i % 4 < 2 ? a : b, { bouts: [0, 0] });
          q.peau([[1.86, .3], [1.68, .6], [1.46, .74]].map(([y, r]) => rang([y, r], 0)), (i) => i % 4 < 2 ? d : b, { bouts: [0, 0] });
        });
        bras(S, b, "#FBE3D2", { r: .16 });
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, "#FBE3D2"));
          /* la coiffe rayée du bonbon et ses deux papillotes */
          const R = [[1.1, .05], [1, .46], [.8, .74], [.52, .94], [.24, 1.06]];
          q.peau(R.map(([k, e]) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [Math.sin(t) * e * F[0], HY + k * F[1] + .02, Math.cos(t) * e * F[2]]; })), (i) => i % 6 < 3 ? a : b, { bouts: [1, 0], o: { lisse: 1 } });
          q.tour([[HY + .34, 1.16, 1.08], [HY + .2, 1.15, 1.07]], n, d, L);
          for (const s of [-1, 1]) {
            rond(q, s * 1.22, HY + .56, 0, .17, .17, .17, d, 10);
            for (let i = 0; i < 7; i++) { const p = t => [s * 1.78, HY + .56 + Math.sin(t) * .48, Math.cos(t) * .42], A = p(i / 7 * TAU), B = p((i + 1) / 7 * TAU), m = [s * 1.3, HY + .56, 0], col = i % 2 ? a : b; q.tri(m, A, B, col).tri(m, B, A, col); }
          }
        });
      },
      peint: (t, HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => { for (const s of [-1, 1]) clos(P, s * .42, HY - .14, .17); P.joues(.66, HY - .38); P.disque(0, HY - .48, .1, .09, "#7A2C48"); P.disque(.04, HY - .53, .06, .06, "#F07C96"); }) },

    feuillu: { nom: "Esprit des feuilles", teintes: [["#B4D88C", "#5C9450", "#F0F4D8"], ["#F0C478", "#C0603C", "#FBF0D0"], ["#A8DCD0", "#3C8C84", "#EAFAF4"]],
      bati(S, [c, f, h]) {
        const F = [1.06, .96, .98], HY = 2.4;
        /* une feuille : un losange arrondi avec sa nervure */
        const feuille = (q, a, b, large, col) => { const d = b.map((v, i) => v - a[i]), m = k => a.map((v, i) => v + d[i] * k), l = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / l, d[0] / l, 0];
          q.tube([[...a, .03, .4], [...m(.3), large, .18], [...m(.65), large * .8, .18], [...b, .008]], 8, col);
          q.tube([[...m(.05), .016], [...m(.85), .012]].map(([x, y, z, r]) => [x, y, z + large * .2, r]), 3, nuance(col, 1.25)); };
        S.surOs(CORPS, q => {
          jambes(q, c, c); buste(q, c, .84);
          for (let i = 0; i < 9; i++) { const t = i / 9 * TAU, x = Math.sin(t), z = Math.cos(t); feuille(q, [x * .34, 1.74, z * .3], [x * .82, .96 + (i % 2) * .14, z * .74], .24, i % 2 ? h : nuance(h, .9)); }
        });
        for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => { q.tube([[s * .46, 1.48, 0, .11], [s * .86, 1.14, .06, .09]], 7, c, L); feuille(q, [s * .82, 1.18, .06], [s * 1.34, .6, .12], .2, f); });
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, c));
          for (const [x, y, z, col] of [[-.9, .1, .62, f], [-.5, .36, .98, nuance(f, 1.15)], [.5, .36, .98, nuance(f, 1.15)], [.9, .1, .62, f]]) feuille(q, [x * .15, HY + 1.0, z * .35], [x * 1.12, HY + y, z], .3, col);
          for (const s of [-1, 1]) { feuille(q, [s * .4, HY + .88, -.1], [s * 1.5, HY - .5, -.16], .38, f); feuille(q, [s * .2, HY + .9, -.4], [s * .86, HY - .8, -.86], .4, nuance(f, .85)); }
          feuille(q, [0, HY + .9, -.5], [0, HY - .84, -1.08], .44, f);
          q.tube([[0, HY + .96, 0, .05], [.06, HY + 1.32, 0, .04]], 5, "#8A6A40");
          feuille(q, [.06, HY + 1.3, 0], [.62, HY + 1.66, 0], .2, nuance(f, 1.2)); feuille(q, [.06, HY + 1.3, 0], [-.4, HY + 1.6, 0], .16, f);
        });
      },
      peint: ([c, f], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => { for (const s of [-1, 1]) { P.disque(s * .42, HY - .2, .2, .22, "#FFFBE8"); P.oeil(s * .42, HY - .22, .11, .15, nuance(f, .6)); } P.joues(.68, HY - .46); P.trait(9, nuance(f, .5), [-.13, HY - .5], [0, HY - .6], [.13, HY - .5]); }) },

    pot: { nom: "Pot de fleur", teintes: [["#C8744C", "#F49A4C", "#F8E0A8"], ["#6C8CC0", "#F490B0", "#E8EEFA"], ["#E8E0D4", "#B088E0", "#F4D060"]],
      bati(S, [p, f, j]) {
        const HY = 2.3;
        S.surOs(CORPS, q => {
          for (const s of [-1, 1]) { q.tube([[s * .22, .9, 0, .09], [s * .24, .2, .02, .09]], 7, "#5A4458", L); rond(q, s * .27, .13, .1, .22, .13, .3, "#8A4A40", 10); }
          q.tour([[1.72, .26, .24], [1.4, .42, .36], [1.0, .68, .6], [.62, .9, .8]], 18, j, { bouts: [0, 0], o: { lisse: 1 } });
          q.tour([[.72, .86, .76], [.6, .93, .83]], 18, nuance(j, .84), { bouts: [0, 0] });
          q.boite(0, 1.18, .58, .3, .24, .04, p, { uni: 1 });
        });
        bras(S, "#5A4458", "#5A4458", { r: .14 });
        S.surOs(TETE, q => {
          poser(q, .9, HY - .62, HY + .5, .35, () => q.tour([[HY + .5, .9, .86], [HY - .62, .62, .6]], 18, p, { bouts: [0, 1], o: { lisse: 1 } }));
          q.tour([[HY + .78, 1.04, 1.0], [HY + .5, 1.02, .98]], 18, nuance(p, 1.12), { bouts: [0, 0], o: { lisse: 1 } });
          q.tour([[HY + .72, .98, .94], [HY + .74, .06, .06]], 18, "#6A4430", { bouts: [0, 0] });
          q.tube([[0, HY + .72, 0, .07], [.1, HY + 1.2, 0, .06], [0, HY + 1.62, .04, .055]], 7, "#5C9450", L);
          for (const s of [-1, 1]) q.tube([[.07, HY + 1.08, 0, .03, .4], [s * .34, HY + 1.28, .02, .18, .2], [s * .66, HY + 1.24, .02, .008]], 7, "#74B05C", L);
          for (let i = 0; i < 8; i++) { const t = i / 8 * TAU; rond(q, Math.sin(t) * .4, HY + 1.78 + Math.cos(t) * .4, .04, .22, .22, .1, f, 10); }
          rond(q, 0, HY + 1.78, .14, .28, .28, .12, "#F8CC48", 12);
        });
      },
      peint: (t, HY) => toile(-.9, .9, HY - .62, HY + .5, P => { for (const s of [-1, 1]) P.oeil(s * .34, HY - .02, .13, .17); P.joues(.52, HY - .22); P.bouche(HY - .22, .9); }) },

    ourson: { nom: "Dans l'ours", teintes: [["#B8845C", "#F4E4C4", "#E8707C"], ["#8C9CC8", "#EEF0FA", "#F4B848"], ["#D89CB0", "#FCEEF0", "#6CB4A4"]],
      bati(S, [c, h, a]) {
        const F = [1.26, 1.1, 1.08], HY = 2.44;
        S.surOs(CORPS, q => {
          jambes(q, c, c); for (const s of [-1, 1]) rond(q, s * .35, .16, .47, .16, .1, .06, h);
          buste(q, c, 1.1);
          q.tour([[1.74, .44, .4], [1.58, .64, .56], [1.42, .52, .46]], 16, h, L);
          for (let i = 0; i < 10; i++) { const t = i / 10 * TAU; rond(q, Math.sin(t) * .55, 1.52, Math.cos(t) * .5, .15, .14, .15, h, 8); }
          q.boite(.3, .98, .55, .26, .22, .05, h, { uni: 1 }); for (const d of [-1, 1]) q.tube([[.22, .98 - d * .06, .59, .016], [.38, .98 + d * .06, .59, .016]], 4, a);
        });
        bras(S, c, c, { coussin: h, tenir: q => { q.tube([[1.08, .7, .36, .035], [1.16, 1.62, .42, .035]], 5, "#F4ECDC"); for (let i = 0; i < 4; i++) q.tube(Array.from({ length: 13 }, (_, k) => { const t = k / 12 * TAU, r = .34 - i * .085; return [1.17 + Math.cos(t) * r, 1.94 + Math.sin(t) * r, .43 + i * .012, .048]; }), 6, i % 2 ? "#FFF4F0" : a, L); } });
        S.surOs(QUEUE, q => rond(q, 0, .92, -.62, .22, .2, .18, c, 10));
        S.surOs(TETE, q => {
          const n = 24;
          /* la capuche-peluche, avec son grand trou sombre où brillent deux yeux */
          q.peau(PROFIL.map(([k, e]) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [Math.sin(t) * e * F[0], HY + k * F[1], Math.cos(t) * e * F[2]]; })), c, { bouts: [1, 1], o: { lisse: 1 } });
          /* le trou épouse la capuche, juste devant elle : rien ne la traverse */
          const devant = (x, y, d) => { const k = (y - HY) / F[1], p = PROFIL.findIndex(([v]) => v <= k) || 1, [y0, r0] = PROFIL[p - 1], [y1, r1] = PROFIL[p], e = r0 + (r1 - r0) * (y0 - k) / (y0 - y1); return [x, y, F[2] * Math.sqrt(Math.max(.05, e * e - (x / F[0]) ** 2)) + d]; };
          const ovale = (u, i, d) => { const t = i / 20 * TAU; return devant(Math.sin(t) * .74 * u, HY - .24 + Math.cos(t) * .42 * u, d); };
          poser(q, .82, HY - .86, HY + .22, .6, () => { for (let i = 0; i < 20; i++) { q.tri(devant(0, HY - .24, .07), ovale(.5, i, .07), ovale(.5, i + 1, .07), "#2C2234", { uni: 1 }); q.quad(ovale(.5, i, .07), ovale(1, i, .06), ovale(1, i + 1, .06), ovale(.5, i + 1, .07), "#2C2234", { uni: 1 }); } });
          q.tube(Array.from({ length: 21 }, (_, i) => [...ovale(1.06, i, .05), .085]), 7, h, L);
          for (const s of [-1, 1]) { rond(q, s * .94, HY + .84, -.04, .36, .36, .22, c, 12); rond(q, s * .94, HY + .84, .14, .2, .2, .09, h, 10); rond(q, s * .42, HY + .56, .96, .09, .12, .06, "#3A2A34", 8); }
          rond(q, 0, HY + .42, 1.04, .4, .22, .18, h, 14); rond(q, 0, HY + .5, 1.22, .13, .09, .07, "#3A2A34", 10);
        });
      },
      peint: (t, HY) => toile(-.82, .82, HY - .86, HY + .22, P => { for (const s of [-1, 1]) { P.disque(s * .3, HY - .28, .09, .14, "#FFF6E0"); P.disque(s * .52, HY - .5, .11, .06, "rgba(240,120,150,.55)"); } P.trait(7, "#FFF6E0", [-.08, HY - .52], [0, HY - .6], [.08, HY - .52]); }) },
  };
  /* ═══ la ménagerie : tigres, chat des steppes, croco, renard, chèvre ═══
     Même recette que les autres : très grosse tête, yeux brillants posés bas, joues roses, et un accessoire qui fait la silhouette. */
  /* une oreille plate à deux faces, avec son creux */
  function oreille(q, s, pied, bout, large, ext, int) {
    const dx = bout[0] - pied[0], dy = bout[1] - pied[1], l = Math.hypot(dx, dy), nx = -dy / l * large, ny = dx / l * large;
    const A = [s * (pied[0] + nx), pied[1] + ny], B = [s * (pied[0] - nx), pied[1] - ny], C = [s * (pied[0] + dx * .55 + nx * .85), pied[1] + dy * .55 + ny * .85], D = [s * (pied[0] + dx * .55 - nx * .85), pied[1] + dy * .55 - ny * .85], Z = [s * bout[0], bout[1]];
    const P = [A, C, Z, D, B], centre = [s * (pied[0] + dx * .45), pied[1] + dy * .45];
    for (const [z, sens] of [[pied[2] + .09, 1], [pied[2] - .11, -1]]) P.forEach((p, i) => { const n = P[(i + 1) % 5], m = [...centre, z], u = [p[0], p[1], pied[2]], v = [n[0], n[1], pied[2]]; (sens * s > 0) ? q.tri(m, v, u, ext) : q.tri(m, u, v, ext); });
    const dedans = p => [centre[0] + (p[0] - centre[0]) * .62, centre[1] + (p[1] - centre[1]) * .62, pied[2] + .105];
    P.forEach((p, i) => { const m = [...centre, pied[2] + .11], u = dedans(p), v = dedans(P[(i + 1) % 5]); s > 0 ? q.tri(m, v, u, int) : q.tri(m, u, v, int); });
  }
  /* un point de la courbe lisse (Catmull-Rom) qui passe par les points [x, y, z, rayon], k de 0 à 1 */
  function courbe(P, k) {
    const u = Math.min(.9999, Math.max(0, k)) * (P.length - 1), i = Math.floor(u), t = u - i;
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    return b.map((v, n) => .5 * (2 * v + (c[n] - a[n]) * t + (2 * a[n] - 5 * v + 4 * c[n] - d[n]) * t * t + (3 * v - a[n] - 3 * c[n] + d[n]) * t * t * t));
  }
  /* une queue d'un seul tenant ; teinte(j) donne la couleur du j-ième anneau (rayures, bout clair) ; rend le dernier point */
  function queue(q, P, teinte) {
    const N = 16, S = Array.from({ length: N + 1 }, (_, i) => courbe(P, i / N));
    q.tube(S, 11, (i, j) => teinte(j), L);
    return S[N];
  }
  /* les yeux de peluche : grands, sombres, une lueur de couleur en bas et deux reflets */
  function yeux(P, HY, iris, x = .46, a = .19, b = .235) {
    for (const s of [-1, 1]) {
      P.disque(s * x, HY - .14, a, b, ENCRE); P.disque(s * x, HY - .23, a * .74, b * .52, iris); P.disque(s * x, HY - .16, a * .5, b * .45, ENCRE);
      P.disque(s * x - a * .34, HY - .14 + b * .38, a * .36, b * .3, "#FFF"); P.disque(s * x + a * .36, HY - .14 - b * .4, a * .17, b * .15, "#FFF");
    }
  }
  const PELUCHE = [1.18, 1.04, 1.05];
  const grosseTete = (q, HY, c) => cadre(q, HY, PELUCHE, () => tete(q, HY, PELUCHE, c, 20));

  Object.assign(MODELES, {
    tigreneige: { nom: "Tigre givré", teintes: [["#F6F2EC", "#4C94B8", "#E8506C"], ["#FBE0B4", "#C8603C", "#3C9C8C"], ["#DCD4F4", "#6C50A8", "#F4B848"]],
      bati(S, [c, a, f]) {
        const HY = 2.44;
        S.surOs(CORPS, q => {
          jambes(q, c, c); buste(q, c);
          for (const s of [-1, 1]) for (const d of [-.08, .08]) q.tube([[s * .35 + d, .3, .4, .028], [s * .35 + d, .2, .5, .028], [s * .35 + d, .1, .51, .018]], 5, a);
          for (const [y, w] of [[1.14, .2], [.94, .14]]) q.tube([[-w, y + .02, .55, .012], [0, y, .6, .045], [w, y + .02, .55, .012]], 5, a);
          /* l'écharpe et ses deux pans au vent */
          q.tour([[1.68, .42, .38], [1.52, .74, .67], [1.34, .66, .6]], 16, f, { bouts: [1, 1], o: { lisse: 1 } });
          q.tube([[.28, 1.46, .6, .19, .25], [.4, 1.14, .7, .18, .2], [.42, .8, .7, .15, .18]], 6, f);
          q.tube([[-.4, 1.5, -.5, .18, .25], [-.96, 1.38, -.72, .17, .2], [-1.4, 1.58, -.78, .02, .2]], 6, f);
        });
        bras(S, c, c, { coussin: nuance(a, 1.5) });
        S.surOs(QUEUE, q => {
          const bout = queue(q, [[0, .84, -.4, .13], [.5, .56, -.86, .15], [1.08, .74, -.92, .15], [1.36, 1.2, -.78, .13], [1.38, 1.62, -.66, .1]], j => j % 5 > 2 ? a : c);
          etoile(q, bout[0], bout[1] + .22, bout[2], .36, a, 5);
        });
        S.surOs(TETE, q => {
          grosseTete(q, HY, c);
          for (const s of [-1, 1]) {
            oreille(q, s, [.74, HY + .7, -.06], [1.6, HY + 1.52], .42, c, nuance(f, 1.25));
            for (const [x, y, x2, y2] of [[1.46, 1.38, 1.9, 1.56], [1.28, 1.56, 1.34, 1.94]]) q.tube([[s * x, HY + y, -.06, .12, .45], [s * x2, HY + y2, -.06, .006]], 5, c);
            for (const [y, y2, x2] of [[-.42, -.4, 1.56], [-.64, -.8, 1.36]]) q.tube([[s * .98, HY + y, .22, .2, .45], [s * x2, HY + y2, .14, .006]], 6, c);
          }
        });
      },
      peint: ([c, a, f], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        P.trait(34, a, [0, HY + .92], [0, HY + .36]);
        for (const [y, w] of [[.76, .18], [.54, .3]]) P.trait(24, a, [-w, HY + y], [0, HY + y - .03], [w, HY + y]);
        for (const s of [-1, 1]) for (const d of [0, -.18]) P.trait(22, a, [s * 1.12, HY + .06 + d], [s * .9, HY + .02 + d], [s * .78, HY - .06 + d]);
        yeux(P, HY, "#5CC8F0"); P.disque(0, HY - .42, .065, .045, "#E8607C"); P.bouche(HY - .5, .85); P.joues(.78, HY - .44);
      }) },

    guimauve: { nom: "Tigre guimauve", teintes: [["#F8A8B8", "#E0446C", "#8CD0C4"], ["#FBC878", "#D0602C", "#A8A0E8"], ["#B8C8F4", "#5468B8", "#F8A8C0"]],
      bati(S, [c, a, f]) {
        const HY = 2.44, creme = "#FFF4E4";
        S.surOs(CORPS, q => {
          jambes(q, c, creme); buste(q, c);
          /* la salopette, ses bretelles et ses gros boutons */
          q.tour([[1.16, .635, .545], [.8, .6, .52], [.62, .42, .37]], 16, f, { bouts: [0, 1], o: { lisse: 1 } });
          for (const s of [-1, 1]) q.tube([[.3, 1.12, .52], [.34, 1.45, .46], [.24, 1.72, .26]].map(([x, y, z]) => [s * x, y, z, .065]), 6, f, L);
          q.boite(0, 1.0, .555, .4, .26, .05, nuance(f, 1.18), { uni: 1 });
          for (const s of [-1, 1]) rond(q, s * .32, 1.14, .55, .065, .065, .04, "#FFE27A", 8);
        });
        bras(S, c, creme, { coussin: nuance(a, 1.35), tenir: q => {
          q.tube([[1.08, .7, .34, .035], [1.18, 1.7, .42, .035]], 5, creme);
          for (const [x, y, z, r] of [[1.22, 2.02, .42, .3], [1.0, 1.9, .44, .2], [1.46, 1.9, .42, .21], [1.1, 2.26, .42, .21], [1.38, 2.24, .4, .2]]) rond(q, x, y, z, r, r, r * .85, nuance(a, 1.55), 10);
        } });
        S.surOs(QUEUE, q => { queue(q, [[0, .84, -.46, .13], [-.54, .5, -.92, .17], [-1.14, .7, -1.0, .18], [-1.42, 1.22, -.86, .18], [-1.34, 1.72, -.72, .2], [-1.12, 1.9, -.66, .1]], j => j > 13 ? creme : j % 5 > 2 ? a : c); });
        S.surOs(TETE, q => {
          grosseTete(q, HY, c);
          for (const s of [-1, 1]) {
            oreille(q, s, [.76, HY + .68, -.04], [1.28, HY + 1.28], .4, c, creme);
            q.tube([[s * 1.0, HY - .52, .22, .22, .45], [s * 1.44, HY - .7, .14, .006]], 6, creme);
          }
          /* une fleur piquée sur l'oreille */
          for (let i = 0; i < 5; i++) { const t = i / 5 * TAU; rond(q, -.9 + Math.sin(t) * .2, HY + .82 + Math.cos(t) * .2, .62, .15, .15, .07, "#FFF8F0", 9); }
          rond(q, -.9, HY + .82, .7, .11, .11, .07, "#FFD85C", 9);
        });
      },
      peint: ([c, a], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        P.disque(0, HY - .52, .42, .27, "#FFF4E4");
        for (const [y, w] of [[.8, .14], [.6, .26], [.38, .16]]) P.trait(22, a, [-w, HY + y], [0, HY + y - .05], [w, HY + y]);
        for (const s of [-1, 1]) for (const d of [0, -.17]) P.trait(20, a, [s * 1.14, HY + .02 + d], [s * .94, HY - .02 + d], [s * .82, HY - .08 + d]);
        yeux(P, HY, a); P.disque(0, HY - .4, .075, .05, a); P.bouche(HY - .48, .9); P.disque(0, HY - .63, .06, .05, "#F8808C"); P.joues(.76, HY - .42);
      }) },

    manul: { nom: "Gros chat des steppes", teintes: [["#8CA8E4", "#3C4C84", "#7CB464"], ["#CCB8A4", "#6C5450", "#E8884C"], ["#A4D0BC", "#34645C", "#F49A8C"]],
      bati(S, [c, a, f]) {
        const HY = 2.36, clair = nuance(c, 1.24);
        S.surOs(CORPS, q => {
          jambes(q, c, clair, { x: .34, haut: .7 });
          q.tour([[1.74, .34, .3], [1.44, .66, .58], [1.0, .8, .7], [.64, .68, .6], [.5, .4, .36]], 16, c, { bouts: [1, 1], o: { lisse: 1 } });
          rond(q, 0, 1.04, .46, .5, .52, .3, clair, 14);
          for (const [x, y] of [[-.18, 1.22], [.16, 1.2], [0, 1.0], [-.24, .84], [.24, .86]]) rond(q, x, y, .46 + .3 * Math.sqrt(Math.max(0, 1 - (x / .5) ** 2 - ((y - 1.04) / .52) ** 2)), .045, .065, .02, a, 7);
        });
        /* une grande feuille en parapluie, tenue dans la patte */
        bras(S, c, clair, { tenir: q => {
          q.tube([[1.08, .74, .24, .05], [1.5, 2.0, .16, .045], [1.5, 3.3, -.02, .04], [.9, 4.14, -.14, .03]], 6, "#5C8C4C");
          const n = 14, bord = i => { const t = i / n * TAU, k = i % 2 ? 1 : 1.12; return [.5 + Math.sin(t) * 1.3 * k, 4.02 - .34 * Math.abs(Math.sin(t)) - .06 * (i % 2), -.12 + Math.cos(t) * .86 * k]; };
          for (let i = 0; i < n; i++) { const m = [.5, 4.3, -.12], u = bord(i), v = bord(i + 1); q.tri(m, u, v, i % 2 ? f : nuance(f, 1.14)).tri(m, v, u, nuance(f, .82)); }
          q.tube([[-.7, 3.84, -.1, .03], [.5, 4.33, -.12, .035], [1.7, 3.84, -.14, .02]], 4, nuance(f, 1.3));
        } });
        S.surOs(QUEUE, q => { queue(q, [[0, .82, -.52, .2], [-.52, .5, -.94, .3], [-1.14, .62, -.98, .35], [-1.48, 1.14, -.84, .34], [-1.46, 1.68, -.7, .26], [-1.3, 1.92, -.64, .08]], j => j > 13 ? a : j % 5 > 2 ? a : c); });
        S.surOs(TETE, q => {
          grosseTete(q, HY, c);
          for (const s of [-1, 1]) {
            oreille(q, s, [.9, HY + .6, -.04], [1.36, HY + 1.0], .34, c, "#F4A0B0");
            for (const [y, y2, x2] of [[-.26, -.22, 1.62], [-.48, -.6, 1.56], [-.68, -.9, 1.3]]) q.tube([[s * .98, HY + y, .22, .21, .45], [s * x2, HY + y2, .14, .006]], 6, clair);
          }
        });
      },
      peint: ([c, a], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        P.disque(0, HY - .52, .48, .28, nuance(c, 1.24));
        for (const [x, y] of [[-.18, .66], [0, .76], [.18, .66]]) P.disque(x, HY + y, .05, .07, a);
        for (const s of [-1, 1]) { for (const d of [0, -.18]) P.trait(18, a, [s * 1.14, HY + .06 + d], [s * .92, HY + d], [s * .8, HY - .1 + d]); }
        yeux(P, HY, "#FFC84C"); P.disque(0, HY - .4, .08, .055, "#E86880"); P.bouche(HY - .48, 1);
        for (const s of [-1, 1]) { P.disque(s * .1, HY - .6, .025, .045, "#FFF"); for (const d of [-.46, -.56]) P.trait(5, a, [s * .36, HY + d], [s * .62, HY + d - .02], [s * .9, HY + d + .02]); } P.joues(.8, HY - .34);
      }) },

    croco: { nom: "Petit croco", teintes: [["#9CD060", "#FFEFC4", "#4C8C44"], ["#F8B45C", "#FFF0D4", "#C0543C"], ["#84CCD8", "#F0F8E8", "#3480A0"]],
      bati(S, [c, h, a]) {
        const HY = 2.44, coquille = "#FBF4E6", gueule = "#8C3048";
        /* une épine de la crête : un petit cône aplati */
        const epine = (q, x, y, z, dy, dz, r) => q.tube([[x, y, z, r, .55], [x, y + dy, z + dz, .006]], 5, a);
        S.surOs(CORPS, q => {
          jambes(q, c, c); buste(q, c);
          for (const s of [-1, 1]) for (const d of [-.09, .09]) rond(q, s * .35 + d, .1, .47, .045, .045, .055, h, 7);
          /* le plastron, barré de ses plaques */
          rond(q, 0, 1.17, .3, .45, .56, .32, h, 10);
          for (const [y, w] of [[1.38, .3], [1.14, .36], [.9, .28]]) q.tube([[-w, y + .03, .55, .01], [-w * .5, y, .615, .022], [0, y - .01, .635, .024], [w * .5, y, .615, .022], [w, y + .03, .55, .01]], 4, nuance(c, .92));
          for (const y of [1.5, 1.16]) epine(q, 0, y, -.48, .06, -.3, .14);
        });
        bras(S, c, c, { coussin: h, r: .22 });
        S.surOs(QUEUE, q => {
          const P = [[0, .88, -.42, .36], [.24, .5, -.94, .28], [.74, .26, -1.16, .2], [1.26, .24, -1.02, .12], [1.62, .46, -.76, .03]];
          queue(q, P, () => c);
          for (const k of [.2, .4, .6, .78]) { const [x, y, z, r] = courbe(P, k); epine(q, x, y + r * .7, z, r * .95, -.03, r * .55); }
        });
        S.surOs(TETE, q => {
          cadre(q, HY, PELUCHE, () => tete(q, HY, PELUCHE, c, 16));
          /* le long museau : la mâchoire du haut, celle du bas, et la gueule entre les deux */
          q.tube([[0, HY - .3, .55, .34, 2.4], [0, HY - .34, 1.05, .3, 2.25], [0, HY - .34, 1.46, .24, 2.35], [0, HY - .3, 1.74, .22, 2.4], [0, HY - .28, 1.88, .1, 2.8]], 10, nuance(c, 1.24), L);
          q.tube([[0, HY - .68, .5, .17, 3.6], [0, HY - .7, 1.05, .14, 3.9], [0, HY - .66, 1.5, .11, 4.2], [0, HY - .62, 1.68, .04, 5]], 8, h, L);
          q.tube([[0, HY - .56, .6, .07, 9], [0, HY - .56, 1.2, .07, 7.4], [0, HY - .54, 1.62, .05, 8]], 6, gueule, L);
          /* les petites dents qui dépassent, les narines et les joues */
          for (const s of [-1, 1]) {
            for (const [x, z, l] of [[.6, 1.04, .15], [.52, 1.36, .13], [.4, 1.68, .15]]) q.tube([[s * x, HY - .5, z, .07], [s * (x + .02), HY - .5 - l, z + .01, .006]], 5, "#FFFFFF");
            rond(q, s * .22, HY - .08, 1.7, .14, .11, .13, c, 7); rond(q, s * .23, HY - .06, 1.82, .055, .045, .03, nuance(a, .6), 7);
            rond(q, s * .93, HY - .26, .72, .09, .14, .19, "#F8909C", 7);
            /* les yeux perchés sur le dessus du crâne */
            const x = s * .56, y = HY + .5;
            rond(q, x, y + .06, .58, .44, .44, .38, c, 9);
            rond(q, x, y + .04, .9, .31, .33, .12, "#FFFFFF", 9);
            rond(q, x - s * .03, y + .02, 1.0, .21, .24, .06, ENCRE, 9);
            rond(q, x - s * .03, y - .08, 1.045, .13, .09, .03, "#8CD860", 7);
            rond(q, x - s * .11, y + .12, 1.06, .075, .08, .025, "#FFFFFF", 6);
          }
          /* un reste de coquille posé de travers, entre les yeux */
          q.dans(M.chaine(M.t(.06, HY + 1.08, -.1), M.rz(-.22), M.rx(-.2)), w => {
            w.tour([[.4, .05, .05], [.33, .28, .28], [.17, .46, .46], [0, .54, .54]], 12, coquille, { bouts: [1, 0], o: { lisse: 1 } });
            for (let i = 0; i < 10; i++) { const p = t => [Math.sin(t) * .54, 0, Math.cos(t) * .54], u = i / 10 * TAU, v = (i + 1) / 10 * TAU, m = (u + v) / 2, b = [Math.sin(m) * .58, -.2, Math.cos(m) * .58]; w.tri(p(u), b, p(v), coquille).tri(p(u), p(v), b, coquille); }
          });
          for (const [y, z, dy, dz] of [[.66, -.9, .2, -.26], [.14, -1.06, .06, -.34], [-.36, -.98, -.03, -.32]]) epine(q, 0, HY + y, z, dy, dz, .17);
        });
      },
      peint: ([c], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => { P.disque(0, HY - 2, .01, .01, c); }) },

    renard: { nom: "Renard pêcheur", teintes: [["#E87C34", "#FFF0DC", "#3C5C8C"], ["#9C94B8", "#F4F0FA", "#C4485C"], ["#F0B450", "#FFF4DC", "#3C7C6C"]],
      bati(S, [c, h, a]) {
        const HY = 2.4, cire = "#F8CC3C";
        S.surOs(CORPS, q => {
          jambes(q, c, cire); for (const s of [-1, 1]) q.tour([[.52, .22, .22, .02, s * .32], [.2, .23, .25, .06, s * .32]], 12, cire, { bouts: [0, 0], o: { lisse: 1 } });
          buste(q, c);
          /* le ciré, son col et ses boutons */
          q.tour([[1.72, .42, .39], [1.46, .6, .53], [1.1, .68, .59], [.72, .72, .63]], 16, a, { bouts: [0, 0], o: { lisse: 1 } });
          q.tour([[1.84, .34, .31], [1.7, .54, .49], [1.58, .48, .43]], 16, cire, { bouts: [1, 1], o: { lisse: 1 } });
          q.tube([[0, 1.54, .55, .012], [0, 1.1, .6, .012], [0, .76, .64, .012]], 4, nuance(a, .7));
          for (const y of [1.36, 1.12, .88]) rond(q, .12, y, .6 + (1.36 - y) * .06, .055, .055, .035, cire, 8);
        });
        bras(S, a, c, { tenir: q => {
          q.tube([[1.0, .66, .3, .05], [1.54, 2.1, .3, .035], [2.06, 3.34, .2, .02]], 6, "#8A5A3C");
          q.tube([[2.06, 3.34, .2, .007], [2.14, 2.5, .28, .007], [2.1, 1.86, .3, .007]], 3, "#F4F0E8", { o: { uni: 1 } });
          /* la prise : un petit poisson */
          rond(q, 2.1, 1.64, .3, .14, .24, .1, "#6CC4D8", 10); q.tube([[2.1, 1.46, .3, .02, .4], [2.1, 1.3, .3, .14, .3]], 5, "#4CA0B8"); rond(q, 2.08, 1.74, .39, .035, .035, .02, ENCRE, 6);
        } });
        S.surOs(QUEUE, q => { queue(q, [[0, .84, -.46, .12], [-.52, .58, -.94, .24], [-1.08, .68, -1.04, .38], [-1.48, 1.08, -.96, .4], [-1.6, 1.56, -.84, .27], [-1.52, 1.98, -.74, .02]], j => j > 11 ? h : c); });
        S.surOs(TETE, q => {
          grosseTete(q, HY, c);
          for (const s of [-1, 1]) {
            oreille(q, s, [1.0, HY + .42, -.06], [1.66, HY + 1.38], .36, c, "#5C3C40");
            for (const [y, y2, x2] of [[-.34, -.3, 1.6], [-.58, -.72, 1.42]]) q.tube([[s * .98, HY + y, .22, .21, .45], [s * x2, HY + y2, .14, .006]], 6, h);
          }
          /* le bob de pluie, entre les deux oreilles */
          q.tour([[HY + 1.4, .05], [HY + 1.34, .42], [HY + 1.12, .62], [HY + .86, .72], [HY + .8, .98], [HY + .72, 1.06]].map(([y, r]) => [y, r, r * .92, -.04]), 16, cire, { bouts: [1, 0], o: { lisse: 1 } });
          q.tour([[HY + .93, .725, .668, -.04], [HY + .85, .745, .687, -.04]], 16, a, { bouts: [0, 0] });
        });
      },
      peint: ([c, h], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        P.disque(-.4, HY - .54, .56, .36, h); P.disque(.4, HY - .54, .56, .36, h); P.disque(0, HY - .66, .5, .34, h);
        yeux(P, HY, "#E89040", .44, .17, .21); P.disque(0, HY - .4, .09, .065, ENCRE); P.bouche(HY - .5, 1); P.joues(.8, HY - .42);
      }) },

    chevre: { nom: "Chèvre à l'écharpe", teintes: [["#F6F0E8", "#C8483C", "#6C5478"], ["#E4CCB0", "#3C74A0", "#5C7050"], ["#BCB4CC", "#E8A840", "#4C4470"]],
      bati(S, [c, a, f]) {
        const HY = 2.5;
        S.surOs(CORPS, q => {
          jambes(q, c, "#7A5A50"); buste(q, c);
          /* le grand manteau évasé */
          q.tour([[1.6, .58, .5], [1.1, .7, .6], [.6, .82, .7]], 16, f, { bouts: [0, 0], o: { lisse: 1 } });
          q.tour([[.68, .81, .695], [.58, .835, .715]], 16, nuance(f, 1.35), { bouts: [0, 0] });
          q.tour([[1.9, .38, .34], [1.72, .66, .6], [1.52, .6, .52]], 16, a, { bouts: [1, 1], o: { lisse: 1 } });
          q.tube([[-.26, 1.6, .54, .2, .25], [-.34, 1.24, .7, .2, .2], [-.36, .9, .76, .19, .18]], 6, a);
          for (let i = 0; i < 4; i++) q.tube([[-.5 + i * .09, .92, .77, .026], [-.5 + i * .09, .74, .77, .008]], 4, a);
          rond(q, .22, 1.36, .66, .13, .14, .11, "#F8C848", 10); rond(q, .22, 1.24, .75, .03, .03, .02, ENCRE, 6);
        });
        bras(S, f, c, { r: .2 });
        S.surOs(QUEUE, q => { queue(q, [[0, .9, -.6, .14], [0, .92, -.86, .2], [0, 1.1, -1.04, .17], [0, 1.34, -1.06, .03]], () => c); });
        S.surOs(TETE, q => {
          grosseTete(q, HY, c);
          for (const s of [-1, 1]) {
            oreille(q, s, [1.04, HY + .22, -.04], [2.0, HY - .1], .36, c, "#F4A8A0");
            /* les cornes en colimaçon */
            const P = Array.from({ length: 12 }, (_, i) => { const t = i / 11, ang = t * 4.4, r = .36 * (1 - t * .55); return [s * (.72 + t * .16), HY + .98 + Math.cos(ang) * r, -.1 - Math.sin(ang) * r, .15 * (1 - t * .8)]; });
            q.tube(P, 7, "#D8B078", L);
          }
          /* le toupet de laine */
          for (const [x, y, z, r] of [[0, 1.06, .26, .3], [-.3, 1.0, .18, .23], [.3, 1.0, .18, .23], [-.12, 1.16, .02, .24], [.16, 1.14, -.04, .22]]) rond(q, x, HY + y, z, r, r * .9, r, nuance(c, 1.04), 10);
        });
      },
      peint: ([c], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        yeux(P, HY, "#8C84D8"); P.disque(0, HY - .4, .07, .045, "#D8707C"); P.bouche(HY - .48, .8); P.joues(.78, HY - .42);
      }) },
  });

  const LISTE = Object.entries(MODELES).map(([type, m]) => ({ type, nom: m.nom, teintes: m.teintes }));

  function figurine(cfg) {
    const m = MODELES[cfg.type] || MODELES.calin, t = m.teintes[(cfg.teinte || 0) % m.teintes.length], S = new Sculpteur();
    m.bati(S, t);
    S.adoucir();
    const K = S.cadre, HY = (K.y0 + K.y1) / 2, F = [(K.x1 - K.x0) / 2, (K.y1 - K.y0) / 2];
    const phase = Object.keys(MODELES).indexOf(cfg.type);
    function anime(u0) {
      const u = u0 ? u0 + phase : 0, s = u0 ? Math.sin(u * 2.1) : 0;
      const sol = M.chaine(M.s(1, 1 + s * .012, 1)), os = [sol];
      os[TETE] = M.chaine(sol, M.t(0, 1.6, 0), M.rz(u0 ? Math.sin(u * .8) * .045 : 0), M.t(0, -1.6, 0));
      for (const [k, c] of [[BRAS_G, -1], [BRAS_D, 1]]) os[k] = M.chaine(sol, M.t(c * .48, 1.5, 0), M.rz(c * (u0 ? Math.sin(u * 2.1 + c) * .04 : 0)), M.t(-c * .48, -1.5, 0));
      os[QUEUE] = M.chaine(sol, M.t(0, .9, -.45), M.ry(u0 ? Math.sin(u * 2.4) * .18 : 0), M.t(0, -.9, .45));
      for (const k of [3, 5, 7]) os[k] = sol;
      return { os, saut: 0, expr: "ouvert" };
    }
    return { cfg, sculpture: S, anime, visage: () => m.peint(t, HY, F), pieds: [-.34, .13, .34, .13], assise: [0, 0, m.assis || 0] };
  }

  return { figurine, LISTE };
})();
