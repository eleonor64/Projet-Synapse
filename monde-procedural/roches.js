/* ════ Rochers taillés ════
   D'après ref-objet/16 : un bloc qu'on entaille par des plans, puis dont on abat chaque arête
   d'un fin biseau clair. La mousse se pose sur les faces tournées vers le ciel. */
window.Roches = (() => {
  const { V } = DS;
  const { nuance } = Maisons;

  /* un polyèdre convexe est une liste de faces ; on le coupe par le plan n·p = d (on garde n·p ≤ d) */
  function coupe(faces, n, d) {
    const bords = [], out = [];
    for (const f of faces) {
      const p = [];
      for (let i = 0; i < f.p.length; i++) {
        const a = f.p[i], b = f.p[(i + 1) % f.p.length], da = V.dot(n, a) - d, db = V.dot(n, b) - d;
        if (da <= 1e-7) p.push(a);
        if ((da < -1e-7 && db > 1e-7) || (da > 1e-7 && db < -1e-7)) {
          const t = da / (da - db), q = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t);
          p.push(q); bords.push(q);
        } else if (Math.abs(da) <= 1e-7) bords.push(a);
      }
      if (p.length > 2) out.push({ p, n: f.n, biseau: f.biseau });
    }
    const u = [];
    bords.forEach(q => { if (!u.some(w => Math.hypot(...V.sub(w, q)) < 1e-5)) u.push(q); });
    if (u.length > 2) {
      const c = [0, 1, 2].map(k => u.reduce((s, q) => s + q[k], 0) / u.length);
      const x = V.norm(V.sub(u[0], c)), y = V.cross(n, x);
      u.sort((a, b) => Math.atan2(V.dot(V.sub(a, c), y), V.dot(V.sub(a, c), x)) - Math.atan2(V.dot(V.sub(b, c), y), V.dot(V.sub(b, c), x)));
      out.push({ p: u, n });
    }
    return out;
  }

  function forme(r, { entailles = 9, biseau = .055 } = {}) {
    const C = k => [k & 1 ? 1 : -1, k & 2 ? 1 : -1, k & 4 ? 1 : -1];
    let f = [[[1, 3, 7, 5], [1, 0, 0]], [[0, 4, 6, 2], [-1, 0, 0]], [[2, 6, 7, 3], [0, 1, 0]], [[0, 1, 5, 4], [0, -1, 0]], [[4, 5, 7, 6], [0, 0, 1]], [[0, 2, 3, 1], [0, 0, -1]]]
      .map(([ids, n]) => ({ p: ids.map(C), n }));
    for (let i = 0; i < entailles; i++) {
      const a = (i + r() * .7) * 2.39996, y = i < 3 ? .45 + r() * .5 : -.25 + r() * .9, w = Math.sqrt(1 - y * y);
      f = coupe(f, [w * Math.cos(a), y, w * Math.sin(a)], 1.02 + r() * .22);
    }
    if (biseau) {
      const vus = new Map();
      f.forEach((face, i) => face.p.forEach((a, k) => {
        const b = face.p[(k + 1) % face.p.length], cle = [a, b].map(q => q.map(v => Math.round(v * 1000)).join()).sort().join("|");
        if (!vus.has(cle)) vus.set(cle, { a, faces: [] });
        vus.get(cle).faces.push(i);
      }));
      const aretes = [...vus.values()].filter(e => e.faces.length === 2).map(e => ({ a: e.a, n1: f[e.faces[0]].n, n2: f[e.faces[1]].n }));
      for (const e of aretes) {
        if (V.dot(e.n1, e.n2) > .94) continue;
        const n = V.norm([0, 1, 2].map(k => e.n1[k] + e.n2[k]));
        const avant = f.length;
        f = coupe(f, n, V.dot(n, e.a) - biseau);
        if (f.length >= avant) f[f.length - 1].biseau = 1;
      }
    }
    return f;
  }

  /* pose un rocher : centre du pied (x, y, z), demi-largeurs et hauteur */
  function bloc(m, x, y, z, rx, h, rz, r, { col = "#A9A6B4", mousse = null, ry = r() * 6.28, rzz = 0, mat = "marbre", biseau } = {}) {
    const f = forme(r, { biseau });
    let bas = 1e9, haut = -1e9;
    f.forEach(s => s.p.forEach(p => { bas = Math.min(bas, p[1]); haut = Math.max(haut, p[1]); }));
    bas = Math.max(bas, -.82);
    m.dans({ x, y, z, ry, rz: rzz }, q => {
      for (const s of f) {
        const vert = mousse && s.n[1] > .72;
        const teinte = vert ? nuance(mousse, s.biseau ? 1.22 : .95 + r() * .1) : nuance(col, s.biseau ? 1.2 : .84 + .2 * Math.max(0, s.n[1]) + r() * .1);
        q.peint(teinte, vert ? "herbe" : mat, { e: vert ? 1.3 : .9 });
        const P = s.p.map(p => [p[0] * rx * .88, (Math.max(p[1], bas) - bas) / (haut - bas) * h, p[2] * rz * .88]);
        for (let i = 1; i < P.length - 1; i++) q.tri(P[0], P[i], P[i + 1]);
      }
    });
  }

  return { bloc, forme };
})();
