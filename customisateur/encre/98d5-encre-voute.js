/* ════ La voûte et ses pierres, en relief (v0.9.73) ════
   Cinq voussoirs sur deux piliers, un cintre de bois tant qu'elle n'est pas finie. Rangs : 0 et 1 les pieds, 2 et 3 les reins, 4 la clé. */
const EncreVoute = (() => {
const { T, Piece, ton, has, os, rend, pose, COTES } = Encre, { uni } = EncreTete, RAD = Math.PI / 180, PIERRE = "#D8D3C8";
const taille = (c, d = .1) => T(48, 16, t => t.tout((i, j) => { const b = Math.floor(i / 16), g = has(i * 5.1 + j * 9.7 + b); return ton(c, (b === 2 ? -.16 : 0) + (g > .9 ? -d : g < .07 ? d * 1.4 : 0)); }));
/* un voussoir : secteur de a à b degrés, de r0 à r1, épais de d */
function voussoir(tex, a, b, r0, r1, d, n = 3, o = {}) {
  const p = new Piece(tex, { dur: 1, ...o }), P = (r, u, z) => { const w = (a + (b - a) * u) * RAD; return [r * Math.cos(w), r * Math.sin(w), z]; }, q = (A, B, C, D, k) => p.tri([A, [k / 3, 1]], [B, [k / 3, 0]], [C, [(k + 1) / 3, 0]]).tri([A, [k / 3, 1]], [C, [(k + 1) / 3, 0]], [D, [(k + 1) / 3, 1]]), z = d / 2;
  for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n; q(P(r0, u, z), P(r1, u, z), P(r1, v, z), P(r0, v, z), 0); q(P(r0, v, -z), P(r1, v, -z), P(r1, u, -z), P(r0, u, -z), 1); q(P(r1, u, z), P(r1, u, -z), P(r1, v, -z), P(r1, v, z), 2); q(P(r0, u, -z), P(r0, u, z), P(r0, v, z), P(r0, v, -z), 2); }
  q(P(r0, 0, -z), P(r1, 0, -z), P(r1, 0, z), P(r0, 0, z), 2); q(P(r0, 1, z), P(r1, 1, z), P(r1, 1, -z), P(r0, 1, -z), 2); return p;
}
const ANGLES = [[145, 179], [1, 35], [109, 143], [37, 71], [73, 107]];
/* photographie d'une liste de pièces, cadrée au plus juste ; l × h en pixels ; brut : rend le canevas au lieu de l'image */
function photo(L, l, h, { yaw = .3, pitch = .14, bord = 0, k = l / 150, squelette = {}, marge = 1.1, boite, brut } = {}) {
  const b = boite || (() => { const c = [9, -9, 9, -9], C = Math.cos(yaw), Z = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); L.forEach(p => { const d = p.donnees(); for (let i = 0; i < d.length; i += 8) { const x = d[i] * C - d[i + 2] * Z, y = d[i + 1] * cp - (d[i] * Z + d[i + 2] * C) * sp; c[0] = Math.min(c[0], x); c[1] = Math.max(c[1], x); c[2] = Math.min(c[2], y); c[3] = Math.max(c[3], y); } }); return c; })();
  const H = Math.max(b[3] - b[2], (b[1] - b[0]) * h / l) * marge, cv = document.createElement("canvas"); cv.width = l; cv.height = h; if (!rend(L, { yaw, pitch, cx: (b[0] + b[1]) / 2, cy: (b[2] + b[3]) / 2 / Math.cos(pitch), H }, l, h, { squelette, ep: .9, k, bord })) return ""; pose(cv.getContext("2d"), l, h); L.forEach(Encre.oublie); return brut ? cv : cv.toDataURL("image/png");
}
/* où finit chaque pierre quand on en retire une : la clé au sol entre les piliers, les reins penchés vers le vide, ou assis sur le pilier si leur pied manque */
const tombee = (i, vide) => { const g = i % 2 ? 1 : -1; return i === 4 ? { off: [vide % 2 ? .12 : -.12, -2, .5], rz: vide % 2 ? .42 : -.42 } : i < 2 ? { off: [g * .04, 0, 0], rz: g * .03 } : vide === i - 2 ? { off: [g * .5, -.68, .1], rz: g * .5 } : { off: [g * -.03, .05, .12], rz: g * .14 }; };
/* couleurs : cinq teintes, "" si la pierre manque ; pale : montrer en gris celles qui manquent ; cintre : l'échafaudage ; vide : rang d'une pierre retirée */
function arche(couleurs, { pale = 1, cintre = 0, vide = -1, l = 192, h = 144 } = {}) {
  const L = [], K = {}, D = .62; COTES.forEach(s => L.push(new Piece(taille(PIERRE)).boite([s * 1.36, -.42, 0], [.78, .84, D * 1.06]), new Piece(taille(ton(PIERRE, -.12))).boite([s * 1.36, -.92, 0], [.98, .18, D * 1.4]), new Piece(taille(ton(PIERRE, .2))).boite([s * 1.36, -.04, 0], [.9, .1, D * 1.2])));
  ANGLES.forEach(([a, b], i) => { if (i === vide || (!couleurs[i] && !pale)) return; const p = voussoir(taille(couleurs[i] || "#EFEBE2", couleurs[i] ? .1 : .04), a, b, 1, i === 4 ? 1.98 : 1.76, i === 4 ? D * 1.16 : D, 3, { os: "v" + i }), m = (a + b) / 2 * RAD; K["v" + i] = vide < 0 ? os({ off: [0, .04, 0] }) : os({ piv: [1.4 * Math.cos(m), 1.4 * Math.sin(m), 0], ...tombee(i, vide) }); L.push(p); });
  if (cintre) { const bois = T(48, 16, t => t.tout((i, j) => j % 5 === 0 ? "#7E5C40" : (i + j * 3) % 11 === 0 ? "#B28A62" : "#A27B55")); L.push(voussoir(bois, 0, 180, .82, .95, D * .9, 9), new Piece(bois).boite([0, -.02, 0], [1.86, .12, D * .8]), ...[-.52, 0, .52].map(x => new Piece(bois).boite([x, (x ? .28 : .4) - .02, 0], [.1, x ? .62 : .84, .12])), ...COTES.map(s => new Piece(bois).boite([s * .7, -.5, 0], [.12, 1, .14]))); }
  return photo(L, l, h, { squelette: K, k: Math.min(l / 170, 2.3), boite: [-2.12, 2.12, -1.34, 2.06], marge: 1.02 });
}
/* une matière grenée, 256 × 256 */
const grain = (c, f = .06) => { const k = document.createElement("canvas"); k.width = k.height = 256; const x = k.getContext("2d"); x.fillStyle = c; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { x.fillStyle = ton(c, has(i) > .5 ? -f : f * 1.5); x.fillRect(has(i + 3) * 256, has(i + 700) * 256, 2 + has(i) * 4, 1.5 + has(i + 9) * 2); } return k; };
/* un bloc taillé : un contour, une épaisseur, une arête abattue ; la face reçoit son dessin sans déformation. d : épaisseur, c : chanfrein, irr : face irrégulière */
function bloc(pts, face, cote, { d = 1, c = .1, irr = 0 } = {}) {
  const A = document.createElement("canvas"); A.width = 512; A.height = 256; const x = A.getContext("2d"); x.drawImage(face, 0, 0, 256, 256); x.drawImage(cote, 256, 0, 256, 256); x.fillStyle = "rgba(255,255,255,.34)"; x.fillRect(440, 0, 72, 256); /* la dernière bande, plus claire, habille les arêtes */
  const p = new Piece(A, { dur: 1 }), X = pts.map(q => q[0]), Y = pts.map(q => q[1]), x0 = Math.min(...X), y0 = Math.min(...Y), t = Math.max(Math.max(...X) - x0, Math.max(...Y) - y0), mx = (x0 + Math.max(...X)) / 2, my = (y0 + Math.max(...Y)) / 2, N = pts.length, av = d / 2;
  const rentre = pts.map(([a, b]) => { const l = Math.hypot(a - mx, b - my) || 1; return [a + (mx - a) / l * c * 1.3, b + (my - b) / l * c * 1.3]; }), uv = ([a, b]) => [.004 + .492 * ((a - mx) / t + .5), .5 - (b - my) / t], z = i => av + (irr ? (has(i * 7.3 + 2) - .5) * irr : 0);
  const quad = (a, b, e, f, l) => p.tri([a, [.51 + l, .95]], [b, [.6 + l, .95]], [e, [.6 + l, .05]]).tri([a, [.51 + l, .95]], [e, [.6 + l, .05]], [f, [.51 + l, .05]]);
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = pts[i], b = pts[j], a1 = rentre[i], b1 = rentre[j];
    p.tri([[mx, my, av], uv([mx, my])], [[...a1, z(i)], uv(a1)], [[...b1, z(j)], uv(b1)]).tri([[mx, my, -av], [.7, .5]], [[...b1, -av], [.75, .2]], [[...a1, -av], [.65, .2]]);
    quad([...a, av - c], [...b, av - c], [...b1, z(j)], [...a1, z(i)], .36); quad([...a, -av + c], [...b, -av + c], [...b, av - c], [...a, av - c], (i % 3) * .1); quad([...a1, -av], [...b1, -av], [...b, -av + c], [...a, -av + c], .1); }
  return p;
}
/* la pierre qu'on vient de gagner (v0.9.74) : un éclat brut, sa force gravée sur la face, fendu si l'on avait mal compris */
const ECLAT = [[1.1, -.5], [.98, .3], [.34, 1.12], [-.34, .98], [-.98, .3], [-.86, -.62], [-.3, -.8], [.62, -.92]];
function pierre(couleur, trace, felee) {
  const face = grain(couleur), x = face.getContext("2d"), d = new Path2D(trace); x.lineCap = x.lineJoin = "round"; x.save(); x.translate(79, 83); x.scale(4.1, 4.1); x.lineWidth = 1.9; x.translate(.45, .55); x.strokeStyle = ton(couleur, .6); x.stroke(d); x.translate(-.45, -.55); x.strokeStyle = ton(couleur, -.62); x.stroke(d); x.restore();
  if (felee) [[2, ton(couleur, .5)], [0, "#14262A"]].forEach(([e, c]) => { x.strokeStyle = c; x.lineWidth = 6; x.beginPath(); [[84, 0], [70, 44], [88, 74], [58, 112], [78, 150], [54, 190], [66, 256]].forEach(([a, b], i) => i ? x.lineTo(a + e, b) : x.moveTo(a + e, b)); x.stroke(); });
  return photo([bloc(ECLAT, face, grain(ton(couleur, -.16)), { d: 1.3, c: .2, irr: .3 })], 300, 300, { yaw: -.5, pitch: .46, k: 1.76 });
}
/* la loupe : « à examiner » */
function loupe() {
  const bois = T(48, 16, t => t.tout((i, j) => (i + j * 3) % 11 === 0 ? "#A9693F" : j % 6 === 0 ? "#6E3F2B" : "#8A5238")), fil = taille("#E3C45A", .14), verre = T(48, 48, t => t.tout((i, j) => Math.abs(i + j - 34) < 4 || Math.abs(i + j - 45) < 2 ? "#FFFFFF" : ton("#BFE3E6", (j - 24) / 160)));
  return photo([voussoir(verre, 0, 360, .02, .78, .1, 20), voussoir(fil, 0, 360, .76, .98, .26, 20), new Piece(fil).boite([.82, -.82, 0], [.4, .24, .24], { rz: -Math.PI / 4 }), new Piece(bois).boite([1.38, -1.38, 0], [1.3, .3, .3], { rz: -Math.PI / 4 })], 150, 150, { yaw: -.35, pitch: .2, k: 1.5 });
}
return { arche, pierre, loupe, photo, bloc, grain, voussoir, taille };
})();
