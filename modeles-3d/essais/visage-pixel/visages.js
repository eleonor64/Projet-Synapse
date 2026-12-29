/* Visages : une même tête, plusieurs modèles. Chaque modèle = huit points de contour + des yeux, sourcils, nez, bouche dessinés au pixel (demi-visage, du nez vers la tempe) + une façon d'ombrer.
   Unités : la demi-largeur à la tempe vaut .8 ; 32 pixels par unité. Peinture en miroir. */
window.Visages = (() => {
const { Piece, T, mel, rvb } = Encre, { at } = EncreTete, K = 32, W = 144, H = 90, CX = 72, ligne = y => Math.round((.95 - y) * K + 2);
const BASE = { t: [.815,.5,.37], o: [.795,-.1,.385], u: [.777,-.38,.4], n: [.75,-.57,.45], a: [.672,-.7,.465], m: [.58,-.86,.46], ch: [-1.08,.58], ny: -.53, nz: .89, or: .8,
  peau: { cx: 0, cy: 41, rx: 28, ry: 36, rb: 27, plat: .4, tons: 8, fort: .42 } };
const CLOS = ["KK.........K.", ".KK......KKKk", "..KKKKKKKKK..", "....KKKKK...."], RIEUR = ["....KKKKK....", "..KKKKKKKKK..", ".KKk.....kKK.", "KK.........KK"];
const OREILLE = ["rrrRRRRRRrrr", "rrRhhhhhhRRr", "rRhhrrrrrhhR", "rhhrRRRRRrhR", "hhrRrrrrRRhR", "hrRrhhhrrRhR", "hrRhhrRhrRhR", "hrrhhRRhrRhR", "hhrhrRrhrRhR", "hhrRrRhrRrhR", "rhhrRrhrRhhR", "rrhhrrrRrhR.", "rrrhhhhrhR..", "rrrrhhhhR...", "rrrrrRRR...."];
const MODELES = {};
function maille(d) { const { t, o, u, n, a, m, ch, ny, nz } = d, L = (p, q, k) => p + (q - p) * k, ca = Math.min(.45, (ny - (a[1] + .04)) / (ny - ch[0])), cm = Math.max(ca + .15, Math.min(.75, (ny - (m[1] + .02)) / (ny - ch[0])));
  const C = k => [0, L(ny, ch[0], k), L(nz, ch[1], k)], mi = (c, e, f) => [e[0] * .52, L(c[1], e[1], .5), L(c[2], e[2], .5) + f], c5 = C(ca), c6 = C(cm);
  return [
  [[0,.9,.3],[.24,.9,.27],[.42,.87,.14],[.5,.88,-.12],[.36,.87,-.45],[0,.87,-.6]],
  [[0,t[1],d.fz||.8],[.42,t[1],.69],t,[t[0]+.03,.46,-.12],[.66,.46,-.68],[0,.46,-.92]],
  [[0,o[1],d.oz||.79],[.42,o[1],.69],o,[o[0]+.035,-.1,-.14],[.68,-.1,-.7],[0,-.1,-.95]],
  [[0,u[1],d.uz||.775],[.42,u[1],.68],u,[u[0]+.03,-.3,-.15],[.7,-.24,-.5],[0,-.3,-.9]],
  [[0,ny,nz],[.4,L(ny,n[1],.5),.72],n,[n[0]+.01,L(n[1],-.47,.6),-.1],[.69,-.3,-.4],[0,-.33,-.85]],
  [c5,mi(c5,a,.05),a,[a[0]+.02,Math.max(a[1]+.08,-.66),-.03],[.67,-.36,-.3],[0,-.36,-.78]],
  [c6,mi(c6,m,.03),m,[m[0]+.06,m[1]+.05,.05],[.65,-.42,-.2],[0,-.4,-.7]],
  [[0,...ch],[m[0]*.5,L(ch[0],m[1],.5),L(ch[1],m[2],.5)],m,[m[0]+.06,m[1]+.05,.05],[.64,-.44,-.18],[0,-.42,-.66]],
  [[0,ch[0]+.14,.24],[.2,ch[0]+.18,.2],[Math.min(.4,m[0]*.8),Math.min(-.7,m[1]+.06),.16],[.45,-.72,-.06],[.44,-.46,-.2],[0,-.44,-.5]]]; }
function peinture(d, k, humeur) { const P = k.peau, [r, v, b] = rvb(P), cl = Math.min(1, (r + v + b) / 600), c = k.iris, s = d.peau, brun = d.cil || mel(mel(k.poil, "#3A1C14", .55), "#1C0E12", .45), sou = k.sourcil || mel(k.poil, "#2A1414", .42);
  const clair = mel(P, mel("#D9834E", s.lum || "#FFF4E2", Math.max(0, cl * 1.6 - .6)), (s.eclat || .24) * (.5 + .9 * cl)), somb = mel(P, mel("#7A2418", s.omb || "#C8502E", cl), s.fort), N = s.tons, tons = Array.from({ length: N }, (_, i) => { const q = i / (N - 1); return q < .3 ? mel(clair, P, q / .3) : mel(P, somb, (q - .3) / .7); });
  const pal = { K: brun, k: mel(brun, P, .3), l: mel(P, "#8A3A10", .42), g: "#D5D6D4", B: sou, e: mel(sou, P, .45), W: d.blanc || "#FFFDF6", H: "#FFFFFF", G: mel(d.blanc || "#FFFDF6", brun, .5), a: mel(c, "#140C1E", .55), x: mel(c, "#0A1020", .72), p: mel(c, "#100818", .84), b: c, c: mel(c, "#FFFFFF", .38), s: mel(P, brun, .36), S: tons[0], R: d.pliO ? mel(P, "#5A3418", d.pliO) : mel(somb, "#5A2A18", .42), h: tons[Math.min(2, N - 1)], r: tons[N - 2 > 0 ? N - 2 : 1], u: mel(P, "#C8693F", .62), v: mel(c, "#3A1C10", .78), w: mel(sou, P, .3), q: k.levre || mel(P, "#4A2410", .66), m: k.levre || mel(P, "#6E3018", .56), n: k.levre || mel(P, "#A84A38", .4), d: mel(P, somb, .8) };
  const yc = ligne(d.ch[0]), pente = (yc - ligne(d.m[1])) / (d.m[0] * 1.08 * K); return T(W, H, o => { const fond = (i, j) => { const x = Math.abs(i - 71.5) - s.cx, y = (j - s.cy) / (j < s.cy ? s.ry : s.rb), X = Math.max(0, x) / s.rx, q = Math.sqrt(X * X + y * y * .82) - (s.pen || 0) * (j - 40) / 40; if (s.bas && x < 28) { const l = yc - x * pente - s.bas; if (j >= l && j > yc - 16) return mel(P, somb, j >= l + 1.6 ? 1 : .6); } if (x > 30 || j > 74) return tons[N - 1]; if (s.frange && j < s.frange) return j < s.frange - 1 ? mel(P, mel(s.omb || "#C8502E", "#8A6A6A", .5), .36) : mel(P, somb, 1.6); return tons[Math.max(0, Math.min(N - 1, q < s.plat ? 0 : Math.floor((q - s.plat) / (1.02 - s.plat) * N)))]; }; o.tout(fond);
    const pose = (L, X, Y) => L.forEach((l, j) => [...l].forEach((q, i) => { if (!pal[q]) return; o.p(CX + X + i, Y + j, pal[q]); o.p(CX - 1 - X - i, Y + j, pal[q]); }));
    /* une tache de lumière couchée, entre le bas des yeux et la bouche */
    const sol = (i, j) => { const c0 = fond(i, j); if (!s.tache) return c0; const [tx, ty, tc, tf] = s.tache, q = Math.hypot((Math.abs(i - 71.5) - .5) / tx, (j - s.tcy) / ty); return q < 1 && j < 74 ? mel(c0, tc, Math.min(1, Math.ceil((1 - q) * 5) / 4) * tf) : c0; };
    if (s.tache) o.tout(sol);
    /* formes en courbes, réduites à la taille du pixel : les bords prennent des tons intermédiaires. x en pixels depuis le milieu du visage, y depuis le bas de l'œil (vers le haut : négatif).
       e ellipse, p polygone, t trait d'épaisseur variable ; le dernier argument (facultatif) est le numéro de la forme qui sert de découpe */
    const trace = (formes, y0) => { const E = 6, X1 = 30, Y1 = 36, dans = (f, x, y) => { const g = f[1]; if (f[0] === "e") return ((x - g[0]) / g[2]) ** 2 + ((y - g[1]) / g[3]) ** 2 <= 1;
        if (f[0] === "p") { let k = 0; for (let i = 0, j = g.length - 1; i < g.length; j = i++) if (g[i][1] > y !== g[j][1] > y && x < (g[j][0] - g[i][0]) * (y - g[i][1]) / (g[j][1] - g[i][1]) + g[i][0]) k ^= 1; return k; }
        for (let i = 1; i < g.length; i++) { const [ax, ay, aw] = g[i - 1], [bx, by, bw] = g[i], l = (bx - ax) ** 2 + (by - ay) ** 2, u = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l)); if (Math.hypot(x - ax - u * (bx - ax), y - ay - u * (by - ay)) <= (aw + (bw - aw) * u) / 2) return 1; } return 0; };
      for (let j = -Y1; j < 18; j++) for (let i = 0; i < X1; i++) { const n = {}; let vide = 0; for (let v = 0; v < E; v++) for (let u = 0; u < E; u++) { const x = i + (u + .5) / E, y = j + (v + .5) / E; let c = 0; formes.forEach(f => { if (dans(f, x, y) && (f[3] === undefined || dans(formes[f[3]], x, y))) c = f[2]; }); if (c) n[c] = (n[c] || 0) + 1; else vide++; }
        if (vide === E * E) continue; const S0 = rvb(sol(CX + i, y0 + j)), m = [0, 1, 2].map(q => (Object.keys(n).reduce((t, c) => t + rvb(pal[c] || c)[q] * n[c], 0) + S0[q] * vide) / (E * E)), h = "#" + m.map(q => Math.round(q / 6) * 6).map(q => Math.min(255, q).toString(16).padStart(2, "0")).join(""); o.p(CX + i, y0 + j, h); o.p(CX - 1 - i, y0 + j, h); } };
    /* un liseré de peau plus sombre autour des yeux et des sourcils : le trait se fond au lieu d'être découpé */
    const halo = (L, X, Y) => { const f = d.halo || mel(P, somb, .62), g = (i, j) => (L[j] || "")[i] && L[j][i] !== "." ? 1 : 0; for (let j = -1; j <= L.length; j++) for (let i = -1; i < 19; i++) if (!g(i, j) && (g(i - 1, j) || g(i + 1, j) || g(i, j - 1) || g(i, j + 1)) && CX + X + i > CX) { o.p(CX + X + i, Y + j, f); o.p(CX - 1 - X - i, Y + j, f); } };
    const bas = ligne(d.u[1]) + (d.yo || 0), oe = d.oeil, X = d.xo, larg = 13; if (humeur !== "ouverts") trace(d.vs, bas + 2);
    if (humeur === "ouverts") trace([...d.vs, ...d.vo.map(f => f.length > 3 ? [f[0], f[1], f[2], f[3] + d.vs.length] : f)], bas + 1); /* ensemble : sinon le bord de l'œil efface le sourcil qui le touche */ else pose(humeur === "clos" ? CLOS : RIEUR, X + Math.round((oe[2].length - larg) / 2), bas - 5);
    if (humeur === "ouverts" && d.refl) { const [rx, ry, rw, rh] = d.refl; o.r(CX + rx, bas + 1 + ry, rw, rh, "#FFFFFF"); o.r(CX - 2 * Math.round(d.cx) + rx, bas + 1 + ry, rw, rh, "#FFFFFF"); }
    if (d.joue) pose(d.joue, X, bas + 2); trace(d.vn, bas + 1); const yb = d.yb;
    if (humeur === "rieurs") { o.r(CX - 4, yb - 1, 8, 1, pal.m); o.r(CX - 3, yb, 6, 2, mel("#8A2430", P, .1)); o.r(CX - 2, yb + 2, 4, 1, "#E88A8A"); } else trace(d.vb, bas + 1);
    pose(d.oreille || OREILLE, 56, 75); }); }
function tete(d, k) { const M = d.M || (d.M = maille(d)), p = new Piece(peinture(d, k, window.HUM || "ouverts"), { doux: 1, os: "tete", drap: 1 }), der = M.length - 2, V = y => Math.min(74 / H, ((.95 - y) * K + 2) / H), Q = j => M[Math.min(j, der)];
  const F = (j, c, s) => { const [x, y, z] = M[j][c], m = Q(j)[c]; return [at(s * x, y, z), [(CX + s * m[0] * 1.08 * K) / W, V(m[1])]]; }, US = [0, 0, 29.5, 46, 58, 71], G = (j, c, s) => { const [x, y, z] = M[j][c], m = Q(j)[c]; return [at(s * x, y, z), [(CX + s * (c === 2 ? Math.min(29.5, m[0] * 1.08 * K + .5) : US[c])) / W, V(m[1])]]; };
  const o0 = d => d.o[0] + .02, quad = (a, b, c, e, s) => s > 0 ? p.tri(a, b, c).tri(a, c, e) : p.tri(a, c, b).tri(a, e, c);
  for (let j = 0; j < M.length - 1; j++) [-1, 1].forEach(s => [0, 1, 2, 3, 4].forEach(i => { const f = i < 2 ? F : G; quad(f(j, i, s), f(j + 1, i, s), f(j + 1, i + 1, s), f(j, i + 1, s), s); }));
  if (d.or) [-1, 1].forEach(s => { const e = d.or, R = d.or * 1.0, P5 = [[.0,.02,0],[.17,.13,-.1],[.27,.06,-.2],[.27,-.12,-.24],[.17 - (d.oi || 0) * .5,-.36,-.17],[.04 - (d.oi || 0),-.42,-.05 + (d.oi || 0) * .8]], q = ([x, y, z]) => [at(s * (o0(d) - .02 + (d.ox || 0) + x * e), -.12 + (d.oy || 0) + (y + .14) * R, z * e - .03 + (d.ozz || 0)), [(CX + s * (56.3 + x / .27 * 11.4)) / W, (75.3 + (.13 - y) / .55 * 14.4) / H]], v = P5.map(q); for (let i = 1; i < 5; i++) s > 0 ? p.tri(v[0], v[i + 1], v[i]) : p.tri(v[0], v[i], v[i + 1]); });
  p.deux = 1; p.humeurs = h => peinture(d, k, h); return p; }
const ajoute = (id, d) => MODELES[id] = { ...BASE, ...d, peau: { ...BASE.peau, ...(d.peau || {}) } };
return { MODELES, ajoute, tete, peinture };
})();
