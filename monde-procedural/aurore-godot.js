/* ════ -aurore- : export .glb pour Godot ════
   Un nœud nommé par partie (meubles, pièces mobiles), les textures du moteur, les couleurs et l'ombre des creux dans
   les sommets, et l'animation en boucle. Le contour dessiné par le studio n'est pas exporté. */
(() => {
  const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;

  /* la texture d'une matière, à la clarté vue à l'écran */
  function png(i) {
    const T = DS.T, src = DS.textures().subarray(i * T * T * 4, (i + 1) * T * T * 4), cv = document.createElement("canvas"); cv.width = cv.height = T;
    const im = new ImageData(T, T); let troue = false;
    for (let k = 0; k < src.length; k += 4) { for (let c = 0; c < 3; c++) im.data[k + c] = Math.min(255, src[k + c] * 1.7); im.data[k + 3] = src[k + 3] > 127 ? 255 : 0; if (src[k + 3] <= 127) troue = true; }
    cv.getContext("2d").putImageData(im, 0, 0);
    const b = atob(cv.toDataURL("image/png").split(",")[1]);
    return { troue, octets: Uint8Array.from(b, c => c.charCodeAt(0)) };
  }

  /* une matrice de place → translation, quaternion, échelle */
  function trs(M) {
    const e = [0, 4, 8].map(i => Math.max(1e-4, Math.hypot(M[i], M[i + 1], M[i + 2])));
    const [a, b, c] = [0, 1, 2].map(j => [0, 1, 2].map(i => M[j * 4 + i] / e[j]));  // colonnes
    const m00 = a[0], m11 = b[1], m22 = c[2], tr = m00 + m11 + m22; let q;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(b[2] - c[1]) / s, (c[0] - a[2]) / s, (a[1] - b[0]) / s, s / 4]; }
    else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; q = [s / 4, (b[0] + a[1]) / s, (c[0] + a[2]) / s, (b[2] - c[1]) / s]; }
    else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; q = [(b[0] + a[1]) / s, s / 4, (c[1] + b[2]) / s, (c[0] - a[2]) / s]; }
    else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; q = [(c[0] + a[2]) / s, (c[1] + b[2]) / s, s / 4, (a[1] - b[0]) / s]; }
    const l = Math.hypot(...q) || 1;
    return { t: [M[12], M[13], M[14]], r: q.map(v => v / l), s: e };
  }

  Aurore.glb = (mod, nom = "aurore") => {
    const J = { asset: { version: "2.0", generator: "Studio Assets -aurore-" }, extensionsUsed: ["KHR_materials_unlit"], scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], materials: [], textures: [], images: [], samplers: [{ magFilter: 9728, minFilter: 9986, wrapS: 10497, wrapT: 10497 }], accessors: [], bufferViews: [], buffers: [{}] };
    const morceaux = []; let taille = 0;
    const vue = (octets, cible) => { const v = { buffer: 0, byteOffset: taille, byteLength: octets.byteLength, ...(cible ? { target: cible } : {}) }; morceaux.push(octets); taille += octets.byteLength; const reste = (4 - taille % 4) % 4; if (reste) { morceaux.push(new Uint8Array(reste)); taille += reste; } return J.bufferViews.push(v) - 1; };
    const accesseur = (tab, type, n, cible, bornes) => {
      const o = { bufferView: vue(new Uint8Array(tab.buffer), cible), componentType: 5126, count: tab.length / n, type };
      if (bornes) { o.min = Array(n).fill(Infinity); o.max = Array(n).fill(-Infinity); for (let i = 0; i < tab.length; i++) { const k = i % n; if (tab[i] < o.min[k]) o.min[k] = tab[i]; if (tab[i] > o.max[k]) o.max[k] = tab[i]; } }
      return J.accessors.push(o) - 1;
    };
    const matieres = new Map();
    const matiere = i => {
      if (matieres.has(i)) return matieres.get(i);
      const { troue, octets } = png(i), t = J.textures.push({ sampler: 0, source: J.images.push({ bufferView: vue(octets), mimeType: "image/png", name: DS.TEX[i] }) - 1 }) - 1;
      const m = { name: DS.TEX[i], pbrMetallicRoughness: { baseColorTexture: { index: t }, metallicFactor: 0, roughnessFactor: 1 }, ...(troue ? { alphaMode: "MASK", alphaCutoff: .5 } : {}), ...(DS.TEX[i] === "lueur" ? { extensions: { KHR_materials_unlit: {} } } : {}) };
      matieres.set(i, J.materials.push(m) - 1); return J.materials.length - 1;
    };
    const maillage = (m, n) => {
      const d = m.d, par = new Map();
      for (let i = 0; i < m.n; i += 3) { const x = Math.max(0, Math.round(d[i * 16 + 14])); if (!par.has(x)) par.set(x, []); par.get(x).push(i, i + 1, i + 2); }
      const primitives = [...par].map(([x, ids]) => {
        const P = new Float32Array(ids.length * 3), N = new Float32Array(ids.length * 3), C = new Float32Array(ids.length * 3), U = new Float32Array(ids.length * 2);
        ids.forEach((v, k) => { const o = v * 16; for (let c = 0; c < 3; c++) { P[k * 3 + c] = d[o + c]; N[k * 3 + c] = d[o + 3 + c]; C[k * 3 + c] = lin(Math.max(0, Math.min(1, d[o + 9 + c]))); } U[k * 2] = d[o + 12]; U[k * 2 + 1] = d[o + 13]; });
        return { attributes: { POSITION: accesseur(P, "VEC3", 3, 34962, true), NORMAL: accesseur(N, "VEC3", 3, 34962), TEXCOORD_0: accesseur(U, "VEC2", 2, 34962), COLOR_0: accesseur(C, "VEC3", 3, 34962) }, material: matiere(x) };
      });
      return J.meshes.push({ name: n, primitives }) - 1;
    };
    const noeud = o => J.nodes.push(o) - 1, racine = J.scenes[0].nodes, noms = {};
    if (mod.n) racine.push(noeud({ name: nom, mesh: maillage(mod, nom) }));
    const anim = { name: "boucle", samplers: [], channels: [] };
    for (const p of mod.parties || []) {
      noms[p.nom] = (noms[p.nom] || 0) + 1;
      const n = noms[p.nom] > 1 ? `${p.nom}_${noms[p.nom]}` : p.nom;
      /* la place d'origine (matrice), puis le mouvement */
      const B = trs(p.base), P0 = trs(DS.V.mul(p.base, DS.V.pose(p.place(0))));
      const enfant = noeud({ name: n, mesh: maillage(p.m, n) });
      if (!p.duree) { Object.assign(J.nodes[enfant], { translation: P0.t, rotation: P0.r, scale: P0.s }); racine.push(enfant); continue; }
      racine.push(noeud({ name: n + "_repere", translation: B.t, rotation: B.r, scale: B.s, children: [enfant] }));
      const N = Math.round(p.duree * 24) + 1, temps = new Float32Array(N), T = new Float32Array(N * 3), R = new Float32Array(N * 4), S = new Float32Array(N * 3);
      let avant = null;
      for (let i = 0; i < N; i++) {
        temps[i] = i / (N - 1) * p.duree;
        const k = trs(DS.V.pose(p.place(i === N - 1 ? p.duree - 1e-4 : temps[i])));
        if (avant && k.r.reduce((a, v, j) => a + v * avant[j], 0) < 0) k.r = k.r.map(v => -v);
        avant = k.r; T.set(k.t, i * 3); R.set(k.r, i * 4); S.set(k.s, i * 3);
      }
      Object.assign(J.nodes[enfant], { translation: [...T.slice(0, 3)], rotation: [...R.slice(0, 4)], scale: [...S.slice(0, 3)] });
      const entree = accesseur(temps, "SCALAR", 1, 0, true);
      [["translation", T, "VEC3", 3], ["rotation", R, "VEC4", 4], ["scale", S, "VEC3", 3]].forEach(([chemin, tab, type, k]) => {
        anim.channels.push({ sampler: anim.samplers.push({ input: entree, output: accesseur(tab, type, k), interpolation: "LINEAR" }) - 1, target: { node: enfant, path: chemin } });
      });
    }
    if (anim.channels.length) J.animations = [anim];
    J.buffers[0].byteLength = taille;
    const texte = new TextEncoder().encode(JSON.stringify(J));
    const blanc = (4 - texte.length % 4) % 4, total = 12 + 8 + texte.length + blanc + 8 + taille, out = new Uint8Array(total), V = new DataView(out.buffer);
    [0x46546C67, 2, total, texte.length + blanc, 0x4E4F534A].forEach((v, i) => V.setUint32(i * 4, v, true));
    out.set(texte, 20); out.fill(32, 20 + texte.length, 20 + texte.length + blanc);
    let o = 20 + texte.length + blanc; V.setUint32(o, taille, true); V.setUint32(o + 4, 0x004E4942, true); o += 8;
    for (const m of morceaux) { out.set(m, o); o += m.byteLength; }
    return out;
  };
})();
