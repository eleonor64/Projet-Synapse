/* essai 5 : proportions mesurées sur des modèles DS (demi-largeur w = .8, menton à -1.06) ; peinture à 32 pixels par unité, peau en dégradé de tons */
window.TacoTete = (() => {
const { Piece, T, mel, rvb } = Encre, { at } = EncreTete, K = 32, W = 144, H = 72, CX = 72;
/* la joue rentre doucement de la tempe jusqu'à la hauteur du nez, jamais de bosse sur le côté : le volume de la pommette est vers l'avant, dans la facette entre le bas des yeux et le nez */
/* colonnes : milieu, mi-joue, bord, côté, arrière, nuque. Les arêtes sont celles tracées par-dessus l'essai 5 :
   de face, pommette → angle de mâchoire → pointe du menton, deux segments droits ; de profil, une droite du nez au menton, puis la mâchoire jusqu'à son angle et l'oreille */
const M = [
 [[0,.9,.3],[.24,.9,.27],[.42,.87,.14],[.5,.86,-.12],[.36,.87,-.45],[0,.87,-.6]],
 [[0,.5,.8],[.42,.5,.72],[.815,.5,.37],[.87,.46,-.12],[.66,.46,-.68],[0,.46,-.92]],
 [[0,-.1,.805],[.42,-.1,.74],[.795,-.1,.385],[.86,-.1,-.14],[.68,-.1,-.7],[0,-.1,-.95]],
 [[0,-.38,.8],[.42,-.38,.74],[.777,-.38,.4],[.795,-.3,-.15],[.7,-.24,-.5],[0,-.3,-.9]],
 [[0,-.53,.89],[.4,-.55,.765],[.75,-.57,.45],[.75,-.47,-.1],[.69,-.3,-.4],[0,-.33,-.85]],
 [[0,-.66,.82],[.35,-.68,.7],[.672,-.7,.465],[.685,-.62,-.03],[.67,-.36,-.3],[0,-.36,-.78]],
 [[0,-.84,.72],[.3,-.85,.61],[.58,-.86,.46],[.595,-.83,.05],[.65,-.42,-.2],[0,-.4,-.7]],
 [[0,-1.08,.58],[.29,-.97,.52],[.58,-.86,.46],[.595,-.83,.05],[.64,-.44,-.18],[0,-.42,-.66]],
 [[0,-.94,.24],[.2,-.88,.2],[.4,-.81,.16],[.45,-.72,-.06],[.44,-.46,-.2],[0,-.44,-.5]]];
/* œil droit, du nez vers la tempe */
const OEIL = [
 "...lllllll...",
 ".............",
 "....KKKKKK...",
 "..KKKKKKKKKK.",
 ".KKkkkkkkkKKk",
 ".KaaaaaakGGKK",
 ".Ka..aaaaGWK.",
 ".ka..ppaaWWKk",
 ".kaappppbWWK.",
 ".kbappppbWWK.",
 ".kbbbppbbWWk.",
 "..bccbbccWk..",
 "..kccccccWk..",
 "....ssssss...",
], CLOS = ["", "", "", "", "", "", "", "", "KK.........K.", ".KK......KKKk", "..KKKKKKKKK..", "....KKKKK....", "", ""], RIEUR = ["", "", "", "", "", "", "....KKKKK....", "..KKKKKKKKK..", ".KKk.....kKK.", "KK.........KK", "", "", "", ""];
const SOURCIL = ["....BBBBBB...", ".BBBBeeeeBBB.", "BBe........Be"];
const OREILLE = ["..RRRR..", ".RhhhhR.", "RhhrrhhR", "RhrRRrhR", "RhrRrrhR", "RhhrRrhR", ".RhrRhhR", ".RhRrhR.", ".RhhhhR.", "..RhhR..", "..RhR...", "...R...."];
function peinture(k, humeur) { const P = k.peau, [r, v, b] = rvb(P), cl = Math.min(1, (r + v + b) / 600), c = k.iris, brun = mel(mel(k.poil, "#3A1C14", .55), "#1C0E12", .45);
  const clair = mel(P, mel("#D9834E", "#FFF4E2", Math.max(0, cl * 1.6 - .6)), .22 + .24 * cl), somb = mel(P, mel("#7A2418", "#C8502E", cl), .42), N = 8, tons = Array.from({ length: N }, (_, i) => i < 3 ? mel(clair, P, i / 2.5) : mel(P, somb, (i - 2) / (N - 3)));
  const pal = { K: brun, k: mel(brun, P, .3), l: mel(P, brun, .32), B: mel(k.poil, "#2A1414", .42), e: mel(mel(k.poil, "#2A1414", .42), P, .4), W: "#FFFDF6", G: mel("#FFFDF6", brun, .3), a: mel(c, "#140C1E", .66), p: mel(c, "#100818", .84), b: c, c: mel(c, "#FFFFFF", .38), s: mel(P, brun, .36), ".": 0, R: mel(somb, "#7A2A20", .3), h: tons[2], r: tons[6] };
  return T(W, H, o => { o.tout((i, j) => { const x = Math.abs(i - 71.5), X = x / 28, y = (j - 43) / (j < 43 ? 36 : 27), d = Math.sqrt(X * X * 1.02 + y * y * .82), joue = j > 45 && j < 50 && x > 10 && x < 20 && !((j === 46 || j === 49) && (x < 13 || x > 18)); let n = d < .4 ? 0 : (d - .4) / .62 * N; const t = x > 29 ? N - 1 : Math.max(0, Math.min(N - 1, Math.floor(n))); const q = tons[t]; return joue ? mel(q, tons[0], .4) : q; });
    const pose = (L, X, Y) => L.forEach((l, j) => [...l].forEach((q, i) => { if (!pal[q]) return; o.p(CX + X + i, Y + j, pal[q]); o.p(CX - 1 - X - i, Y + j, pal[q]); }));
    pose(SOURCIL, 8, humeur === "rieurs" ? 26 : 27); pose(humeur === "ouverts" ? OEIL : humeur === "clos" ? CLOS : RIEUR, 8, 31); pose(OREILLE, 37, 31);
    if (humeur === "ouverts") [1, -1].forEach(s => { const X = s > 0 ? CX + 11 : CX - 13; o.r(X, 37, 2, 2, "#FFFFFF"); });
    /* nez : un reflet, une ombre de deux pixels ; bouche : un trait court */
    o.r(CX - 1, 49, 2, 3, tons[0]); o.r(CX - 1, 53, 2, 1, tons[6]); const lv = mel(P, "#7A2620", .62), l2 = mel(P, "#A84A38", .4);
    if (humeur === "rieurs") { o.r(CX - 4, 57, 8, 1, lv); o.r(CX - 3, 58, 6, 2, mel("#8A2430", P, .1)); o.r(CX - 2, 60, 4, 1, "#E88A8A"); } else { o.r(CX - 3, 58, 6, 1, lv); o.p(CX - 4, 57, l2); o.p(CX + 3, 57, l2); o.r(CX - 2, 60, 4, 1, tons[4]); } }); }
function tete(id, k, dessus, nue) { const p = new Piece(peinture(k, window.HUM || "ouverts"), { doux: 1, os: "tete", drap: 1 }), der = M.length - 2, V = y => Math.min(.99, ((.95 - y) * K + 2) / H), Q = j => M[Math.min(j, der)];
  const F = (j, c, s) => { const [x, y, z] = M[j][c], m = Q(j)[c]; return [at(s * x, y, z), [(CX + s * m[0] * 1.08 * K) / W, V(m[1])]]; }, US = [0, 0, 29.5, 46, 58, 71], G = (j, c, s) => { const [x, y, z] = M[j][c]; return [at(s * x, y, z), [(CX + s * US[c]) / W, V(Q(j)[c][1])]]; };
  for (let j = 0; j < M.length - 1; j++) [-1, 1].forEach(s => [0, 1, 2, 3, 4].forEach(i => { const f = i < 2 ? F : G, a = f(j, i, s), b = f(j + 1, i, s), c = f(j + 1, i + 1, s), d = f(j, i + 1, s); s > 0 ? p.tri(a, b, c).tri(a, c, d) : p.tri(a, c, b).tri(a, d, c); }));
  p.deux = 1; p.humeurs = h => peinture(k, h); return p; }
return { tete, peinture };
})();
EncreTete.tete = TacoTete.tete;
/* coupe d'essai : une coque de grands plans, ouverte au-dessus de l'oreille, et une frange découpée en mèches */
const uniS = c => Encre.T(4, 4, o => o.tout(() => c));
EncreTete.COIFFES.proto = (L, c) => { const { Piece, T, mel } = Encre, { at } = EncreTete, om = mel(c, "#1A1026", .5), cl = mel(c, "#FFE8D0", .11);
  /* cheveux peints en mèches : chaque mèche a sa largeur et son ton, claire en haut, sombre aux pointes et entre deux mèches */
  const R7 = Encre.rampe([mel(c, "#1A0E22", .55), mel(c, "#1A0E22", .22), c, mel(c, "#FFE9C8", .3)], 8), B = []; for (let i = 0, n = 0; i < 160; n++) { const l = 4 + Math.floor(Encre.has(n + 3) * 5); for (let q = 0; q < l && i < 160; q++, i++) B[i] = [q / l, n]; }
  const tex = T(160, 88, o => o.tout((i, j) => { const [q, n] = B[i], h = Encre.has(n * 7 + 1), y = j / 88, br = Math.max(0, 1 - Math.abs(y - .27 - h * .05) / (.07 + h * .05)), t = .6 - y * .5 + br * .42 * (q > .15 && q < .75 ? 1 : .3) + (h - .5) * .14 - (q < .17 ? .2 : 0) - (y < .1 ? .12 : 0); return R7[Math.max(0, Math.min(7, Math.floor(t * 8)))]; }));
  const p = new Piece(tex, { poil: 1, os: "tete", deux: 1 }), uv = q => [.5 + Math.atan2(q[0], q[2]) / 6.2832, Math.min(.99, Math.max(.01, (1.3 - q[1]) / 2.75))];
  const t = (a, b, d) => { const n = [0, 1, 2].map(k => [a, b, d].reduce((s, q) => s + q[k], 0) / 3), e = [0, 1, 2].map(k => b[k] - a[k]), f = [0, 1, 2].map(k => d[k] - a[k]), x = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; if (x[0] * n[0] + x[1] * (n[1] * .3) + x[2] * n[2] < 0) [b, d] = [d, b]; const U = [a, b, d].map(uv); if (n[2] < 0) U.forEach(u => { if (n[0] >= 0 && u[0] < .5 - 1e-3) u[0] += 1; if (n[0] < 0 && u[0] > .5) u[0] -= 1; if (Math.abs(u[0] - .5) < 1e-3) u[0] = n[0] >= 0 ? 1 : 0; }); p.tri([at(...a), U[0]], [at(...b), U[1]], [at(...d), U[2]]); }, q = (a, b, d, e) => { t(a, b, d); t(a, d, e); };
  [-1, 1].forEach(s => { const m = P => P.map(([x, y, z]) => [s * x, y, z]);
    const [C, A0, A1, A2, A3, A4] = m([[0,1.27,-.1],[0,1.12,.62],[.52,1.08,.5],[.84,1.0,-.08],[.6,1.02,-.78],[0,1.05,-.98]]), [R0, R1, R2, R3] = m([[0,.72,1.02],[.42,.7,.96],[.82,.62,.7],[1.0,.5,.3]]);
    const B = m([[1.06,.42,-.02],[.88,.36,-.86],[0,.36,-1.18]]), D = m([[1.08,-.55,-.04],[.92,-.6,-.84],[0,-.6,-1.16]]), E = m([[.98,-1.32,.14],[.78,-1.04,-.66],[0,-1.0,-.92]]);
    t(C, A0, A1); t(C, A1, A2); t(C, A2, A3); t(C, A3, A4); q(A0, R0, R1, A1); q(A1, R1, R2, A2); t(A2, R2, R3);
    t(A2, R3, B[0]); q(A2, B[0], B[1], A3); q(A3, B[1], B[2], A4); q(B[0], D[0], D[1], B[1]); q(B[1], D[1], D[2], B[2]); q(D[0], E[0], E[1], D[1]); q(D[1], E[1], E[2], D[2]);
    /* mèche de tempe, pointue, jusqu'à la joue */
    const [k1, k2, k3] = m([[.74,.0,.8],[1.0,-.02,.42],[.88,-.62,.5]]); q(R2, k1, k2, R3); t(k1, k3, k2); });
  /* sous la mèche, une épaisseur de cheveux ferme le haut de l'ouverture : il ne reste que l'oreille */
  const f = new Piece(uniS(om), { poil: 1, os: "tete", deux: 1 }); [-1, 1].forEach(s => { const P = [[.95,.5,.3],[1.03,.47,-.06],[.95,-.02,-.08],[.9,-.1,.34]].map(([x, y, z]) => [at(s * x, y, z), [.5, .5]]); s > 0 ? f.tri(P[0], P[2], P[1]).tri(P[0], P[3], P[2]) : f.tri(P[0], P[1], P[2]).tri(P[0], P[2], P[3]); }); L.push(f);
  /* frange : [racine gauche, racine droite, pointe gauche, pointe droite, hauteur] */
  const Z = x => { const a = Math.abs(x); return a < .42 ? 1.02 - a * .14 : .96 - (a - .42) * .65; }, r = x => [x, .72 - Math.max(0, Math.abs(x) - .4) * .22, Z(x)];
  /* chaque mèche tient à la racine et ne se sépare que vers le bas : [gauche, droite, haut de la fente à gauche, à droite, pointe g, pointe d, hauteur] */
  [[-.84,-.44,.56,.4,-.74,-.56,.2],[-.44,.02,.4,.56,-.41,-.08,.16],[.02,.3,.56,.38,.07,.2,.24],[.3,.84,.38,.56,.32,.68,.17]].forEach(([a, b, fa, fb, e, f, y]) => { const u = [a, fa, Z(a) + .01], w = [b, fb, Z(b) + .01]; q(r(a), u, w, r(b)); q(u, [e, y + .04, Z(e) + .02], [f, y - .03, Z(f) + .02], w); });
  L.push(p); };

EncreTete.COIFFES.nu = () => {};
