/* ════ Attitudes et gestes (v0.9.50) : le personnage prend la pose ════
   Une pose dit où vont les mains et les pieds ; épaules, coudes, hanches et genoux se plient d'eux-mêmes pour les y amener.
   G, D : mains gauche et droite · cG, cD : vers où pointe le coude · pG, pD : décalage des pieds · x, y : bassin (y < 0 : genoux pliés)
   bz, by : bassin incliné, tourné · rx, ry, rz : buste · tx, ty, tz : tête · saut, tour, roue : tout le corps · mine : 1 yeux clos, 2 rire, 3 clin d'œil.
   « Gauche » est le côté -x, à gauche de l'image. Tout est une fonction du temps : rien à retenir. */
const EncreGestes = (() => {
const { norm, sub, add, mul, os, fois } = Encre, S = Math.sin, C = Math.cos, PI = Math.PI, doux = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, bat = (t, k = 1) => Math.abs(S(t * k)), aller = (t, k) => S(t * k), bosse = (a, b, x) => x <= a || x >= b ? 0 : S(PI * (x - a) / (b - a));
const base = () => ({ G: [-.47, 1.62, .32], D: [.47, 1.6, .28], cG: [-.3, 0, -1], cD: [.3, 0, -1], pG: [-.01, 0, .05], pD: [.01, 0, -.02], x: 0, y: 0, bz: 0, by: 0, rx: 0, ry: 0, rz: 0, tx: 0, ty: 0, tz: 0, saut: 0, tour: 0, roue: 0, ox: 0, oz: 0, mine: 0 });
const mele = (a, b, w) => { for (const k in b) { if (k === "mine") { if (w > .5) a.mine = b.mine; } else if (Array.isArray(b[k])) a[k] = a[k].map((v, i) => v + (b[k][i] - v) * w); else a[k] += (b[k] - a[k]) * w; } return a; };
/* ── attitudes : ce qu'il fait quand on ne lui demande rien ── */
const HANCHES = { G: [-.47, 1.66, .2], D: [.47, 1.66, .2], cG: [-1, 0, -.15], cD: [1, 0, -.15] };
const ATTITUDES = {
  naturel: t => ({ x: .02 * S(t * .7), bz: .015 * S(t * .7) }),
  appui: t => ({ x: .07, bz: -.07, rz: .1, tz: -.05, pG: [-.05, 0, .1], G: [-.6, 1.52, .16], D: HANCHES.D, cD: HANCHES.cD }),
  hanches: () => ({ ...HANCHES }),
  heros: t => ({ ...HANCHES, rx: -.09, tx: -.08, pG: [-.12, 0, 0], pD: [.12, 0, 0], y: -.02 + .01 * S(t * 1.9) }),
  croises: () => ({ G: [.17, 1.9, .5], D: [-.17, 2.02, .56], cG: [-1, -.5, .2], cD: [1, -.5, .2], rx: -.04, tz: .04 }),
  poches: t => ({ G: [-.46, 1.58, .26], D: [.46, 1.58, .26], cG: [-.8, 0, -.8], cD: [.8, 0, -.8], rx: .03, x: .03 * S(t * .8), bz: .03 * S(t * .8) }),
  derriere: () => ({ G: [-.12, 1.55, -.46], D: [.12, 1.6, -.46], cG: [-1, 0, -.4], cD: [1, 0, -.4], rx: -.05 }),
  penseur: t => ({ D: [.16, 2.44, .56], cD: [.4, -1, .1], G: [.12, 1.84, .5], cG: [-1, -.3, .1], tx: .08, tz: .1, ty: .12 + .06 * S(t * .5) }),
  timide: t => ({ G: [-.06, 1.6, .5], D: [.08, 1.62, .52], cG: [-1, -.2, -.3], cD: [1, -.2, -.3], pG: [.05, 0, 0], pD: [-.05, 0, .02], tx: .09, tz: .1 * S(t * .6), x: .04 * S(t * .9), by: .08 * S(t * .9) }),
  frileux: t => ({ G: [.3, 2.06, .44], D: [-.3, 2.12, .48], cG: [-.7, -.8, .2], cD: [.7, -.8, .2], y: -.05, rx: .1, tx: .06, x: .012 * S(t * 38), rz: .01 * S(t * 41) }),
  rythme: t => ({ y: -.05 - .035 * C(t * 5), tx: .1 * S(t * 5), pD: [.04, Math.max(0, S(t * 5)) * .07, .08], G: [-.5, 1.66, .3], D: [.5, 1.66 + .03 * S(t * 5), .3], x: .03 * S(t * 2.5), bz: .04 * S(t * 2.5) }),
  danse: t => { const a = S(t * 4.6), b = C(t * 9.2); return { x: .12 * a, bz: -.09 * a, rz: .12 * a, by: .2 * a, y: -.08 - .05 * b, G: [-.62, 1.95 + .22 * a, .36], D: [.62, 1.95 - .22 * a, .36], tz: -.1 * a, pG: [-.06, Math.max(0, a) * .09, 0], pD: [.06, Math.max(0, -a) * .09, 0] }; },
  boxe: t => ({ G: [-.2, 2.12, .66 + .05 * S(t * 6)], D: [.24, 2.06, .56], cG: [-.7, -1, 0], cD: [.7, -1, 0], y: -.1 - .04 * bat(t, 5), x: .05 * S(t * 2.4), by: .3, ty: -.2, pG: [-.06, 0, .12], pD: [.08, 0, -.12], rx: .07 }),
  statue: t => ({ x: .09, bz: -.1, rz: .13, ty: .3, tz: .06, G: [-.52, 2.12, .44], cG: [-.7, -1, -.1], D: [.58, 1.48, .02], pG: [-.1, 0, -.14], by: -.06 + .004 * S(t) }), // appui sur une jambe, comme le Doryphore
  orateur: t => ({ D: [.86, 2.76 + .03 * S(t * 1.2), .42], cD: [.6, -.7, -.3], x: .06, bz: -.06, rz: .06, ty: .22, tx: -.06, pG: [-.08, 0, -.1] }), // bras levé, comme l'Auguste de Prima Porta
  pharaon: () => ({ G: [.2, 2.2, .46], D: [-.2, 2.28, .5], cG: [-1, -.6, .2], cD: [1, -.6, .2], rx: -.03, tx: -.02 }),
  profil: t => ({ by: .75, ry: -.75, ty: 1.1, G: [-.95, 2.3, .1], cG: [0, -1, 0], D: [.95, 1.85, .1], cD: [0, 1, 0], pG: [0, 0, .1], pD: [0, 0, -.1], y: .008 * S(t * 2) }),
  garde: () => ({ G: [-.46, 1.48, .02], D: [.46, 1.48, .02], rx: -.05, tx: -.04 }),
  levite: t => ({ saut: .3 + .07 * S(t * 1.5), G: [-.78, 1.74 + .05 * S(t * 1.5 + 1), .34], D: [.78, 1.74 + .05 * S(t * 1.5 + 1), .34], cG: [-.6, -1, -.2], cD: [.6, -1, -.2], pG: [.05, -.07, -.05], pD: [-.05, -.1, .05], tx: -.05, mine: S(t * .4) > .3 ? 1 : 0 }),
  dormeur: t => { const s = .5 + .5 * S(t * 1.1); return { tx: .2 + .12 * s, tz: .14, rx: .05 + .03 * s, y: -.03 * s, mine: 1, G: [-.5, 1.48, .14], D: [.5, 1.48, .14] }; },
  chat: t => ({ G: [-.34, 2.2 + .05 * S(t * 2.2), .54], D: [.34, 2.06 - .05 * S(t * 2.2), .56], cG: [-1, -.8, 0], cD: [1, -.8, 0], tz: .12 * S(t * 1.1), x: .04 * S(t * 1.1), pG: [.04, 0, 0] })
};
/* ── gestes : s = secondes depuis le début ; duree ; vue = l'instant photographié ── */
const g = (duree, vue, f, o = {}) => ({ duree, vue, f, ...o }), LEVES = (a = 0) => ({ G: [-1 + a * .6, 3.06 + a, .22], D: [1 + a * .6, 3.06 - a, .22], cG: [-1, -.4, -.2], cD: [1, -.4, -.2] }), biais = (v, d, s) => ({ tour: v * doux(0, .26, s) * (1 - doux(d - .34, d, s)), ty: -v * .45 }); /* de trois quarts : une foulée ne se voit pas de face */
const saute = (s, a, b, h = .4) => ({ saut: h * bosse(a, b, s), y: -.16 * (bosse(a - .18, a + .03, s) + bosse(b - .03, b + .2, s)) });
const GESTES = {
  salut: g(1.3, .5, s => ({ G: [-.8 + .1 * S(s * 15), 2.92, .3], cG: [-1, -.5, 0], tz: -.09, rz: .05, x: .03 })),
  rire: g(1.3, .5, s => ({ G: [-.16, 1.86, .52], D: [.2, 1.8, .52], cG: [-1, 0, 0], cD: [1, 0, 0], tx: -.16 + .03 * S(s * 24), rx: -.05 + .03 * S(s * 24), y: -.03 * bat(s, 12), mine: 2 })),
  saut: g(1.1, .42, s => ({ ...(s > .12 && s < .7 ? LEVES() : {}), ...saute(s, .16, .62), pG: [0, .1 * bosse(.16, .62, s), -.1 * bosse(.16, .62, s)], mine: s > .2 ? 2 : 0 })),
  victoire: g(1.7, .6, s => ({ ...LEVES(.06 * S(s * 14)), rx: -.08, tx: -.12, y: -.05 * bat(s, 7), pG: [-.1, 0, 0], pD: [.1, 0, 0], mine: 2 })),
  applaudit: g(1.6, .42, s => { const e = .09 + .13 * (.5 + .5 * S(s * 22)); return { G: [-e, 2.12, .62], D: [e, 2.12, .62], cG: [-1, -.6, 0], cD: [1, -.6, 0], y: -.02 * bat(s, 11), mine: 2 }; }),
  reverence: g(1.7, .75, s => { const k = bosse(0, 1.7, s) ** .5; return { rx: .62 * k, tx: .22 * k, D: [.1, 1.95, .56], cD: [1, -.2, .1], G: [-.9, 1.9, -.2], cG: [-.6, -.6, -.4], pG: [.06, 0, -.24 * k], y: -.07 * k, mine: s > .4 && s < 1.2 ? 1 : 0 }; }),
  toupie: g(1.1, .3, s => ({ tour: -4 * PI * doux(.1, .85, s), G: [-.86, 2.1, .1], D: [.86, 2.1, .1], cG: [0, -1, 0], cD: [0, -1, 0], saut: .1 * bosse(.1, .85, s), pG: [.1, .16 * bosse(.1, .85, s), 0], mine: s > .85 ? 2 : 0 }), { net: 1 }),
  salto: g(1.15, .5, s => ({ ...saute(s, .2, .78, .95), roue: -2 * PI * doux(.24, .74, s), G: [-.3, s < .22 ? 2.9 : 1.6, .5], D: [.3, s < .22 ? 2.9 : 1.6, .5], pG: [0, .4 * bosse(.24, .74, s), .2 * bosse(.24, .74, s)], pD: [0, .4 * bosse(.24, .74, s), .2 * bosse(.24, .74, s)], mine: s > .8 ? 2 : 0 }), { net: 1 }),
  marche: g(2, .4, s => { const a = S(s * 8), b = C(s * 8); return { ...biais(.85, 2, s), pG: [0, Math.max(0, b) * .18, a * .36], pD: [0, Math.max(0, -b) * .18, -a * .36], G: [-.54, 1.58, -a * .34], D: [.54, 1.58, a * .34], by: .1 * a, ry: -.2 * a, y: -.03 - .03 * C(s * 16), rx: .05 }; }),
  course: g(1.6, .34, s => { const a = S(s * 14), b = C(s * 14); return { ...biais(.95, 1.6, s), pG: [0, Math.max(0, b) * .4, a * .46], pD: [0, Math.max(0, -b) * .4, -a * .46], G: [-.46, 1.9 - a * .18, .1 - a * .5], D: [.46, 1.9 + a * .18, .1 + a * .5], ry: -.3 * a, rx: .2, y: -.07 - .05 * C(s * 28) }; }),
  disco: g(2, .3, s => { const h = S(s * 7) > 0; return { D: h ? [.86, 3, .2] : [-.3, 1.5, .5], cD: h ? [1, 0, 0] : [1, -.2, 0], G: HANCHES.G, cG: HANCHES.cG, x: h ? -.08 : .09, bz: h ? .1 : -.1, rz: h ? -.1 : .1, y: -.05, ty: h ? .3 : -.2 }; }),
  balance: g(2, .24, s => { const a = Math.sign(S(s * 9)) * Math.min(1, bat(s, 9) * 2.4); return { G: [-.4 + a * .36, 1.6, a * .4], D: [.4 + a * .36, 1.6, -a * .4], x: -a * .13, bz: a * .13, by: -a * .2, y: -.07, mine: 0 }; }),
  egyptien: g(2.2, .5, s => { const h = S(s * 6) > 0; return { by: .7, ry: -.7, ty: .9, G: [-1, h ? 2.55 : 1.9, 0], cG: [0, h ? -1 : 1, 0], D: [1, h ? 1.9 : 2.55, 0], cD: [0, h ? 1 : -1, 0], x: .1 * S(s * 6), pG: [0, h ? .05 : 0, .12], pD: [0, h ? 0 : .05, -.12] }; }),
  robot: g(2.2, .4, s => { const k = Math.floor(s * 4) % 4, q = [[[-.42, 1.96, .52], [.44, 1.5, .1]], [[-.42, 1.96, .52], [.42, 1.96, .52]], [[-.46, 2.7, .3], [.42, 1.96, .52]], [[-.46, 2.7, .3], [.44, 1.5, .1]]][k]; return { G: q[0], D: q[1], cG: [-1, -.2, -.4], cD: [1, -.2, -.4], ty: [-.4, .1, .5, 0][k], ry: [.14, -.14, .14, -.14][k], y: k % 2 ? -.05 : 0 }; }, { net: 1 }),
  poing: g(1.1, .36, s => { const k = bosse(.22, .56, s), p = bosse(0, .3, s); return { ...biais(-.75, 1.1, s), D: [.3 - .16 * k, 2.12, .4 + .5 * k - .2 * p], cD: [1, -.4, -.3], G: [-.2, 2.1, .52], cG: [-.7, -1, 0], ry: -.5 * k + .3 * p, by: -.2 * k, y: -.09, pG: [-.05, 0, .14 * k], pD: [.05, 0, -.14], rx: .1 * k }; }),
  pied: g(1.2, .44, s => { const k = bosse(.24, .7, s), p = bosse(0, .3, s); return { ...biais(-1.05, 1.2, s), pD: [.02, .55 * k + .1 * p, .7 * k - .3 * p], rx: -.2 * k + .1 * p, G: [-.7, 2, .3 * k], D: [.74, 1.9, -.3 * k], y: -.05, x: -.08 }; }),
  etire: g(2.2, 1, s => { const k = doux(.1, .6, s); return { G: [-.14, 3.12 * k + 2 * (1 - k), -.02], D: [.14, 3.12 * k + 2 * (1 - k), -.02], cG: [-1, .2, 0], cD: [1, .2, 0], rx: -.1 * k, tx: -.16 * k, rz: .13 * S((s - .6) * 3) * k, y: .02 * k, mine: 1 }; }),
  baille: g(2, .9, s => ({ D: [.08, 2.62, .66], cD: [1, -.8, .1], tx: -.14 * bosse(0, 1.7, s), rx: -.06 * bosse(0, 1.7, s), mine: 1 })),
  clin: g(1.1, .5, () => ({ G: [-.5, 2.5, .5], cG: [-.7, -1, 0], tz: .14, rz: -.05, x: .05, bz: -.05, mine: 3 })),
  montre: g(1.5, .6, s => ({ G: [-.94, 2.5 + .03 * S(s * 12), .3], cG: [0, -1, 0], ty: -.5, ry: -.16, D: HANCHES.D, cD: HANCHES.cD })),
  eureka: g(1.5, .5, s => ({ G: [-.42, 3.14, .24], cG: [-1, 0, 0], ...saute(s, .1, .4, .2), tx: -.14, mine: 2, D: HANCHES.D, cD: HANCHES.cD })),
  coeur: g(1.6, .7, s => ({ G: [-.1, 2.14, .6 + .05 * S(s * 10)], D: [.1, 2.14, .6 + .05 * S(s * 10)], cG: [-1, .1, 0], cD: [1, .1, 0], tz: .13 * S(s * 5), x: .05 * S(s * 5), mine: 2 })),
  magie: g(1.9, .9, s => { const k = doux(.5, .9, s); return { G: [-.2 - .6 * k, 1.9 + .8 * k, .6 - .3 * k], D: [.2 + .6 * k, 1.9 + .8 * k, .6 - .3 * k], cG: [-1, -.6, 0], cD: [1, -.6, 0], saut: .16 * bosse(.6, 1.7, s), rx: .08 - .16 * k, tx: .1 - .2 * k, mine: k > .5 ? 0 : 1 }; }),
  twist: g(2, .28, s => { const a = S(s * 11); return { by: .55 * a, ry: -.9 * a, y: -.16 + .07 * S(s * 3), G: [-.6 + .1 * a, 1.94, .4 + .16 * a], D: [.6 + .1 * a, 1.94, .4 - .16 * a], cG: [-1, -.4, -.3], cD: [1, -.4, -.3], x: .05 * a, mine: 2 }; })
};
/* petites manies, jouées seules quand il attend */
const MANIES = [g(1.6, 0, s => ({ ty: .55 * S(s * 3.9), tx: -.04 })), g(1.5, 0, s => ({ pD: [0, .07 * bat(s, 9), .1], tx: .04 })), g(1.8, 0, s => ({ x: .08 * S(s * 3.5), bz: -.07 * S(s * 3.5), rz: .07 * S(s * 3.5) })), g(1.5, 0, s => ({ G: [-.3, 2.66, .5 + .03 * S(s * 16)], cG: [-1, -.6, 0], tz: -.12 })), GESTES.etire, g(1.2, 0, s => ({ y: -.05 * bosse(0, 1.2, s), tz: .2 * bosse(0, 1.2, s) }))];
/* ── du geste aux os ── */
const vers = d => { const c = -d[1], v = [-d[2], 0, d[0]]; if (c < -.999) return [-1, 0, 0, 0, -1, 0, 0, 0, 1]; const k = 1 / (1 + c), [x, y, z] = v; return [c + k * x * x, k * x * y + z, k * x * z - y, k * x * y - z, c + k * y * y, k * y * z + x, k * x * z + y, k * y * z - x, c + k * z * z]; }; // plus courte rotation qui mène « vers le bas » à d
const membre = (d, p0, p1, e = 1, L = 1) => { const m = vers(d), q = [m[0] * e, m[1] * e, m[2] * e, 0, m[3] * L, m[4] * L, m[5] * L, 0, m[6] * e, m[7] * e, m[8] * e, 0]; for (let l = 0; l < 3; l++) q.push(p1[l] - (q[l] * p0[0] + q[4 + l] * p0[1] + q[8 + l] * p0[2])); return [...q, 1]; };
/* deux os de longueurs a et b, de h vers but ; le pli part du côté « cote ». r0, r1 : articulations au repos */
function plie(h, but, a, b, cote, r0, r1, e, L) { const D = sub(but, h), l = Math.hypot(...D) || 1e-3, n = mul(D, 1 / l), d = Math.max(Math.abs(a - b) + .02, Math.min((a + b) * .9995, l)), u = (a * a - b * b + d * d) / 2 / d, v = Math.sqrt(Math.max(0, a * a - u * u)), k = cote[0] * n[0] + cote[1] * n[1] + cote[2] * n[2], p = norm(sub(cote, mul(n, k))), c = add(h, add(mul(n, u), mul(p, v))), f = add(h, mul(n, d)); return [membre(mul(sub(c, h), 1 / a), r0, h, e, L), membre(mul(sub(f, c), 1 / b), r1, c, e, L), f]; }
const pt = (m, p) => [0, 1, 2].map(l => m[l] * p[0] + m[4 + l] * p[1] + m[8 + l] * p[2] + m[12 + l]);
/* P : pose ; o = { car (carrure), haut (stature), q (écrasement), objet (0, 1 main, 2 mains), resp } */
function squelette(P, { car = 0, haut = 1, q = 0, objet = 0, resp = 0, regard = 0 } = {}) {
  const R = os({ off: [0, P.saut, 0], ry: P.tour, sc: [1 + q * .5, 1 - q, 1 + q * .5] }), R2 = P.roue ? fois(R, os({ piv: [0, 1.7, 0], rx: P.roue })) : R, B = fois(R2, os({ off: [P.x, P.y, 0], piv: [0, 1.2, 0], ry: P.by, rz: P.bz })), C0 = fois(B, os({ off: [0, 1.45 * (haut - 1), 0], piv: [0, 1.45, 0], rx: P.rx, ry: P.ry, rz: P.rz })), h = os({ sc: [1, haut * (1 + .006 * resp), 1] }), t = os({ piv: [0, 1.45, 0], sc: [1 + .012 * resp, haut * (1 + .006 * resp), 1 + .02 * resp] }), T = fois(C0, t);
  const K = { corps: T, corps2: fois(B, h), tete: fois(C0, os({ off: [0, 1.13 * (haut - 1) + EncreCorps.COU, 0], piv: [0, 2.58, 0], ry: P.ty + regard, rx: P.tx, rz: P.tz })) }, e = 1 + Math.max(0, car) * .9;
  [["G", -1], ["D", 1]].forEach(([n, s]) => { const m = [...P[n]]; if (!objet || (objet === 1 && n === "G")) m[0] += s * .4 * car * Math.min(1, Math.abs(m[0]) * 2.2); const [a, b, f] = plie([s * EncreCorps.EPAULE * (1 + car), 2.42, 0], m, .44, .51, P["c" + n], [s * EncreCorps.EPAULE, 2.42, 0], [s * EncreCorps.EPAULE, 1.98, 0], e); K["bras" + n] = fois(T, a); K["bras" + n + "2"] = fois(T, b); P["m" + n] = f;
    const H = pt(K.corps2, [s * .18, 1.24, 0]), l = 1.24 * haut, /* la jambe raccourcit autant que le corps : genou tendu au repos */ c = pt(R2, [s * .18 + P["p" + n][0], P["p" + n][1], P["p" + n][2]]), dv = pt(R2, [s * .12, 0, 1]), z = pt(R2, [0, 0, 0]), [i, j] = plie(H, c, l * .5, l * .5, sub(dv, z), [s * .18, 1.24, 0], [s * .18, .62, 0], 1, haut); const v = os({ piv: [s * .18, 0, 0], ry: P.tour + P.by * .6 }); K["jambe" + n] = fois(i, v); K["jambe" + n + "2"] = fois(j, v); });
  const o = objet === 2 ? [.3, 1.86, .56] : EncreTenues.PAUME; K.objet = fois(T, os({ off: sub(P.mD, o), piv: o, rx: P.ox, rz: P.oz, sc: [1, 1 / haut, 1] })); return K;
}
/* mains posées sur ce qu'il tient */
const TENIR = [{}, { D: [.68, 1.95, .54], cD: [.7, -.6, -.6] }, { G: [-.27, 1.86, .56], D: [.3, 1.86, .56], cG: [-1, -.2, -.5], cD: [1, -.2, -.5] }];
/* la pose complète : attitude, puis ce qu'il tient, puis le geste en cours (w : sa force) */
function compose(att, objet, t, ge, s) {
  const P = mele(base(), (ATTITUDES[att] || ATTITUDES.naturel)(t), 1); mele(P, TENIR[objet], 1);
  if (ge) { const w = Math.min(doux(0, .14, s), 1 - doux(ge.duree - .22, ge.duree, s)), f = ge.f(s); if (objet === 2 && !(f.D && f.D[1] > 2.6)) { delete f.D; delete f.cD; delete f.G; delete f.cG; } ["saut", "tour", "roue"].forEach(k => { if (k in f) { P[k] += f[k]; delete f[k]; } }); mele(P, f, w); } return P;
}
return { ATTITUDES, GESTES, MANIES, base, mele, squelette, compose, doux };
})();
