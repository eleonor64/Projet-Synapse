/* Synapse — mascottes : peluches et petites créatures, sur le même moteur que les chibis.
   ChibiMascottes.LISTE donne les neuf modèles ; figurine({ type, teinte }) se monte avec ChibiMoteur.mount(…, { fabrique }). */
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

    etoile: { nom: "Bonnet étoilé", teintes: [["#F1E8DA", "#3B3550", "#8C86A8"], ["#F7E3E8", "#6A3452", "#C98AA6"], ["#E4EEF4", "#27486A", "#7FA4C4"]],
      bati(S, [c, f, r]) {
        const F = [1.14, .98, .98], HY = 2.4;
        S.surOs(CORPS, q => {
          jambes(q, c, c); for (const s of [-1, 1]) rond(q, s * .35, .16, .47, .13, .09, .05, f);
          buste(q, c);
          q.tour([[1.84, .42, .38], [1.68, .6, .53], [1.52, .5, .45]], 14, f, L);
          for (let i = 0; i < 6; i++) q.tube([[.3 + i * .045, 1.6 - i * .15, .5 + i * .035, .16, .35], [.345 + i * .045, 1.45 - i * .15, .535 + i * .035, .16, .35]], 8, i % 2 ? r : f);
        });
        bras(S, f, c, { r: .22 });
        for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => { for (const k of [.3, .72]) rond(q, s * (.46 + .52 * k), 1.48 - .46 * k, .1 * k, .19, .08, .19, r); });
        S.surOs(QUEUE, q => q.tube([[0, .86, -.48, .12], [.4, .7, -.86, .1], [.66, .96, -.9, .03]], 8, c, L));
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, c));
          const n = 20, R = [[1.06, .5], [.86, .76], [.62, .93], [.38, 1.05]];
          q.peau(R.map(([k, e]) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [Math.sin(t) * e * F[0], HY + k * F[1], Math.cos(t) * e * F[2]]; })), f, { bouts: [0, 0], o: { lisse: 1 } });
          q.tour([[HY + .46, 1.22, 1.06], [HY + .32, 1.2, 1.04]], n, r, L);
          q.tube([[0, HY + .98, -.05, .62], [-.2, HY + 1.45, -.15, .4], [-.62, HY + 1.75, -.2, .22], [-1.15, HY + 1.62, -.1, .08]], 12, f, L);
          rond(q, -1.2, HY + 1.56, -.08, .19, .19, .19, r, 12);
          etoile(q, .42, HY + .78, .94, .2, CREME); etoile(q, -.5, HY + .62, .99, .11, CREME); etoile(q, -.18, HY + 1.38, .24, .13, CREME);
        });
      },
      peint: ([c, f], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        const y = HY - .14; clos(P, -.48, y, .18); P.oeil(.48, y, .17, .2); P.joues(.74, y - .26);
        P.disque(0, HY - .48, .17, .13, "#7A2C48"); P.disque(0, HY - .55, .1, .06, "#F07C96");
        P.g.fillStyle = "#FFF"; for (const x of [-.09, .09]) { P.g.beginPath(); P.g.moveTo(P.X(x - .045), P.Y(HY - .38)); P.g.lineTo(P.X(x + .045), P.Y(HY - .38)); P.g.lineTo(P.X(x), P.Y(HY - .46)); P.g.fill(); }
        P.trait(6, f, [-.75, y + .26], [-.5, y + .36], [-.26, y + .24]);
      }) },

    astro: { nom: "Astro-chat", teintes: [["#9FE0D4", "#B79CF0", "#E8F4FA"], ["#F6B8D4", "#8FC8F4", "#FFF0F6"], ["#C8D2F8", "#F4C860", "#F2F0FF"]],
      bati(S, [c, a, h]) {
        const F = [1.24, 1, 1], HY = 2.58;
        S.surOs(CORPS, q => {
          jambes(q, c, c);
          q.tour([[1.72, .34, .3], [1.3, .56, .48], [.82, .7, .6]], 14, h, { bouts: [1, 0], o: { lisse: 1 } }); buste(q, c, .92);
          etoile(q, 0, 1.2, .62, .19, a);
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

    epine: { nom: "Petite épine", teintes: [["#2E2A44", "#E8E4F8", "#7C6CF0"], ["#3C2436", "#FFE4EC", "#F0608C"], ["#17404A", "#DFFAF0", "#48D4C0"]],
      assis: 1,
      bati(S, [c, h, a]) {
        const F = [1.06, .9, .94], HY = 2.04;
        S.surOs(CORPS, q => {
          q.tour([[1.3, .24, .22], [1.04, .36, .32], [.62, .42, .36], [.34, .36, .32]], 12, c, { bouts: [1, 1], o: { lisse: 1 } });
          /* assis : les jambes partent vers l'avant, les semelles face à nous */
          for (const s of [-1, 1]) { q.tube([[s * .24, .36, .1, .15], [s * .5, .24, .66, .13], [s * .68, .22, 1.06, .12]], 8, c, L); rond(q, s * .72, .34, 1.18, .19, .3, .19, c, 12); rond(q, s * .72, .34, 1.355, .1, .17, .04, a); }
        });
        for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => { q.tube([[s * .32, 1.14, 0, .11], [s * .7, .74, .08, .1], [s * .94, .24, .2, .1]], 8, c, L); rond(q, s * .98, .16, .24, .17, .13, .2, c); });
        S.surOs(QUEUE, q => { q.tube([[0, .4, -.34, .07], [.7, .2, -.7, .06], [1.24, .62, -.6, .04]], 6, c, L); etoile(q, 1.3, .76, -.58, .22, a, 4); });
        S.surOs(TETE, q => {
          cadre(q, HY, F, () => tete(q, HY, F, c));
          for (const [deg, long, r] of [[-108, .9, .3], [-72, 1.1, .34], [-34, 1.02, .34], [30, 1.16, .34], [70, .96, .32], [104, .8, .28]]) {
            const t = deg * Math.PI / 180, d = [Math.sin(t), Math.cos(t)], b = [d[0] * F[0] * .78, HY + d[1] * F[1] * .78];
            q.tube([[b[0], b[1], -.08, r, .6], [b[0] + d[0] * long, b[1] + d[1] * long, -.14, .006]], 7, c);
          }
        });
      },
      peint: ([c, h, a], HY, F) => toile(-F[0], F[0], HY - F[1], HY + F[1], P => {
        for (const s of [-1, 1]) {
          const x = s * .44, y = HY - .16;
          P.disque(x, y, .27, .23, h); P.disque(x - s * .03, y - .02, .16, .18, a); P.disque(x - s * .03, y - .03, .08, .1, "#120C20"); P.disque(x - .09, y + .06, .05, .05, "#FFF");
          P.g.globalCompositeOperation = "destination-out"; P.g.beginPath(); P.g.moveTo(P.X(x - .34), P.Y(y + .3)); P.g.lineTo(P.X(x + .34), P.Y(y + .3)); P.g.lineTo(P.X(x + .34), P.Y(y + .08 + s * .09)); P.g.lineTo(P.X(x - .34), P.Y(y + .08 - s * .09)); P.g.fill(); P.g.globalCompositeOperation = "source-over";
        }
        P.trait(8, h, [-.09, HY - .58], [0, HY - .53], [.09, HY - .58]);
      }) },
  };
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
