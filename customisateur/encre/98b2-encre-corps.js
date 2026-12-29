/* ════ La coupe du corps (v0.9.91) : une silhouette commune à toutes les tenues ════
   Les habits sont dessinés sur des tubes simples ; ici on leur donne un corps : un tronc en boîte presque droit, la taille haute,
   une lumière peinte. Mesuré sur des modèles DS (v0.9.95, docs/LESSONS.md). Une seule table, donc toutes les tenues suivent, cols et ceintures compris. */
const EncreCorps = (() => {
const { sub } = Encre, EPAULE = .315, COU = .07, borne = (v, a, b) => Math.max(a, Math.min(b, v));
/* [hauteur, largeur, épaisseur, avancée]. Un tronc presque droit : ni taille pincée ni poitrine, le devant avance un peu vers la ceinture */
const LIGNE = [[2.72, 1, 1, 0], [2.6, .9, 1, -.01], [2.46, .84, .94, -.012], [2.3, .89, .95, 0], [2.12, .92, .96, .01], [1.94, .92, .95, .018], [1.76, .88, .92, .02], [1.6, .86, .91, .016], [1.4, .9, .95, .006], [1.22, .99, 1, 0], [1, 1, 1, 0], [.6, 1, 1, 0]];
/* la coupe : une boîte et non un tuyau. Devant, deux plans qui se rejoignent au milieu ; flancs plats ; dos plat aux coins cassés */
const PLAT = .87, CARRE = .94, jauge = (x, z) => { x = Math.abs(x); return z > 0 ? Math.max(x, .87 * x + .41 * z, z + .3 * x) : Math.max(x, -z, (x - z) / 1.62); };
const boite = (x, z, k) => { const Z = z / PLAT, d = Math.hypot(x, Z); if (d < 1e-4) return [x, z]; const f = 1 + (CARRE / jauge(x / d, Z / d) - 1) * k; return [x * f, z * f]; };
/* la ceinture monte : buste court, bas du corps long */
const TAILLE = .24, PLANS = [2.3, 1.94, 1.6, 1.4, 1.22];
const suit = y => { if (y >= LIGNE[0][0]) return LIGNE[0]; for (let i = 1; i < LIGNE.length; i++) { const a = LIGNE[i - 1], b = LIGNE[i]; if (y >= b[0]) { const u = (y - b[0]) / (a[0] - b[0]); return b.map((v, k) => v + (a[k] - v) * u); } } return LIGNE[LIGNE.length - 1]; };
/* mollet, genou et cheville, autour de l'axe de la jambe */
const MOLLET = [[1.3, 1.02], [1.12, 1.02], [.86, .94], [.62, .87], [.46, .92], [.24, .78], [.17, 1], [0, 1]], mollet = y => { for (let i = 1; i < MOLLET.length; i++) if (y >= MOLLET[i][0]) { const [a, p] = MOLLET[i - 1], [b, q] = MOLLET[i]; return q + (p - q) * borne((y - b) / (a - b), 0, 1); } return 1; };
/* les triangles sont coupés aux hauteurs qui comptent : sans point à la taille, pas de taille */
function tranche(p, plans) {
  let F = []; for (let i = 0; i < p.v.length; i += 3) F.push(p.v.slice(i, i + 3).map(([q, u]) => [q, u]));
  plans.forEach(y => { const S = []; F.forEach(f => { const d = f.map(([q]) => q[1] - y); if (Math.max(...d) < .03 || Math.min(...d) > -.03) return S.push(f); [1, -1].forEach(s => { const o = []; f.forEach((a, i) => { const j = (i + 1) % f.length, b = f[j], A = d[i] * s, B = d[j] * s; if (A >= 0) o.push(a); if (A * B < 0) { const k = A / (A - B), m = (x, z) => x.map((v, n) => v + (z[n] - v) * k); o.push([m(a[0], b[0]), m(a[1], b[1])]); } }); if (o.length > 2) S.push(o); }); }); F = S; });
  return F;
}
function forme(p, f, plans) { const F = p.dur ? null : tranche(p, plans); if (!F) { p.v.forEach(a => { a[0] = f(a[0]); }); p.d = null; return p; } p.v = []; F.forEach(l => { const q = l.map(([a, u]) => [f(a), u]); for (let i = 2; i < q.length; i++) p.tri(q[0], q[i - 1], q[i]); }); p.d = null; return p; }
/* ── la lumière peinte ──
   Sur console, le volume est dessiné dans la texture : chaque pan du vêtement est clair en son milieu et foncé sur ses arêtes.
   On relit donc où tombe chaque pixel sur le corps, puis on le teinte par paliers ; le motif, lui, ne bouge pas. */
const DEG = Math.PI / 180, PANS = [[0, 52, .3, -.46], [90, 40, -.14, -.46], [180, 52, .2, -.42]];
const pan = (a, k = 1) => { a = Math.abs(a) / DEG; const [m, l, c, b] = PANS[a < 52 ? 0 : a < 128 ? 1 : 2], t = Math.min(1, Math.abs(a - m) / l); return c + (b * k - c) * t * t * t; };
const clarte = (o, x, y, z, jupe) => {
  if (o === "corps") return pan(Math.atan2(x, z / PLAT), y > 1.6 ? .85 : 1) - .14 * borne((y - 2.44) / .16, 0, 1) - (y < 1 ? .1 * borne((.7 - y) / .5, 0, 1) : 0) - (jupe ? .18 * borne((y - 1.36) / .18, 0, 1) * borne((1.74 - y) / .16, 0, 1) : 0);
  const s = /G/.test(o) ? -1 : 1, bras = /^bras/.test(o), X = x - s * (bras ? EPAULE : .18), d = Math.hypot(X, z) || 1, c = (X * s * (bras ? .75 : .3) + (z < 0 ? -.55 * z : z) * (bras ? .66 : .95)) / d;
  return -.15 + .3 * c - (c < 0 ? .08 : 0) - (bras ? .06 * borne((1.9 - y) / .3, 0, 1) : .26 * borne((y - .98) / .22, 0, 1));
};
function eclaire(p) {
  const c = p.tex, w = c && c.width, h = c && c.height, o = p.os || "corps"; if (!w || w * h < 24 || p.dur || !/^(corps|bras|jambe)/.test(o)) return p;
  let y0b = 9, y1b = 0; p.v.forEach(([q]) => { y0b = Math.min(y0b, q[1]); y1b = Math.max(y1b, q[1]); }); const bassin = o === "corps" && y1b < 1.55 && y0b > .95 && y0b < 1.18 ? .24 : 0; /* le haut du pantalon est dans l'ombre de la chemise */
  const S = new Float32Array(w * h), N = new Uint16Array(w * h), met = (i, j, v) => { const k = ((j % h) + h) % h * w + ((i % w) + w) % w; S[k] += v; N[k]++; };
  for (let i = 0; i < p.v.length; i += 3) {
    const [A, B, C] = [p.v[i], p.v[i + 1], p.v[i + 2]], a = [A[1][0] * w, A[1][1] * h], b = [B[1][0] * w, B[1][1] * h], e = [C[1][0] * w, C[1][1] * h], D = (b[1] - e[1]) * (a[0] - e[0]) + (e[0] - b[0]) * (a[1] - e[1]); if (Math.abs(D) < 1e-6) continue;
    const x0 = Math.floor(Math.min(a[0], b[0], e[0])), x1 = Math.ceil(Math.max(a[0], b[0], e[0])), y0 = Math.floor(Math.min(a[1], b[1], e[1])), y1 = Math.ceil(Math.max(a[1], b[1], e[1])); if ((x1 - x0) * (y1 - y0) > 4e4) continue;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const X = x + .5, Y = y + .5, u = ((b[1] - e[1]) * (X - e[0]) + (e[0] - b[0]) * (Y - e[1])) / D, v = ((e[1] - a[1]) * (X - e[0]) + (a[0] - e[0]) * (Y - e[1])) / D, t = 1 - u - v; if (u < -.12 || v < -.12 || t < -.12) continue; const q = n => A[0][n] * u + B[0][n] * v + C[0][n] * t; met(x, y, clarte(o, q(0), q(1), q(2), y0b < .95) - bassin); }
  }
  const d = document.createElement("canvas"); d.width = w; d.height = h; const g = d.getContext("2d", { willReadFrequently: true }); g.drawImage(c, 0, 0); const I = g.getImageData(0, 0, w, h), q = I.data;
  for (let k = 0; k < w * h; k++) { if (!N[k] || !q[k * 4 + 3]) continue; const v = Math.round(S[k] / N[k] / .06) * .06; const M = Math.max(q[k * 4], q[k * 4 + 1], q[k * 4 + 2]) || 1, vifs = Math.min(1, (M - Math.min(q[k * 4], q[k * 4 + 1], q[k * 4 + 2])) / M * 2.5); /* un blanc s'ombre en lilas pâle, une couleur s'ombre en se saturant */
    const F = M > 238 && vifs < .2 ? .95 : 1; for (let n = 0; n < 3; n++) { const m = q[k * 4 + n] * F; q[k * 4 + n] = v > 0 ? m + (255 - m) * v * [1, .96, .8][n] : m * (1 + v * ([.86, .92, .68][n] + [.49, .33, .17][n] * vifs)); } }
  g.putImageData(I, 0, 0); p.tex = d; return p;
}
function sculpte(p) {
  const o = p.os || "corps"; if (o === "corps") {
    /* un haut qui s'arrête sur les cuisses mangeait les jambes : son bas remonte aux hanches */
    let bas = 9, haut = 0; p.v.forEach(([q]) => { bas = Math.min(bas, q[1]); haut = Math.max(haut, q[1]); }); const r = bas > .95 && bas < 1.22 && haut > 2.2 ? .05 : 0;
    return forme(p, ([x, y, z]) => { const Y = y + r * borne((1.8 - y) / .6, 0, 1) + TAILLE * (y > 1.44 ? borne((2.4 - y) / .9, 0, 1) : borne((y - .7) / .7, 0, 1)), [, l, e, a] = suit(Y); const [X, Z] = boite(x * l, z * e, 1 - borne((Y - 2.46) / .2, 0, 1)); return [X, Y, Z + a]; }, PLANS);
  }
  if (/^bras/.test(o)) return forme(p, ([x, y, z]) => [x - (x < 0 ? -1 : 1) * (.4 - EPAULE), y, z], []); // épaulières et brassards, dessinés pour l'ancienne épaule
  if (/^jambe/.test(o)) { const X = (o === "jambeG" ? -1 : 1) * .17; return forme(p, ([x, y, z]) => { const k = mollet(y) * (1 - .3 * borne((y - 1.08) / .18, 0, 1)) /* la hanche reste sous le vêtement */, e = (o === "jambeG" ? -1 : 1) * .004 * borne((1.15 - y) / .4, 0, 1); return [X + e + (x - X) * k, y + .16 * borne((y - .9) / .3, 0, 1), z * (y < .17 ? 1 : k)]; }, [.86, .46, .24]); }
  return p;
}
/* la pièce qui fait l'épaule : la manche s'y fond au lieu d'être posée à côté */
function porteur(L) { let m = null, l = 0; L.forEach(p => { if ((p.os || "corps") !== "corps") return; let x = 0, n = 0; p.v.forEach(([q]) => { if (q[1] > 2.2 && q[1] < 2.52) { x = Math.max(x, q[0]); n = Math.min(n, q[0]); } }); const w = Math.min(x, -n); if (w >= l && w > .2) { l = w; m = p; } }); return m; }
return { EPAULE, COU, sculpte: p => eclaire(sculpte(p)), eclaire, porteur };
})();
