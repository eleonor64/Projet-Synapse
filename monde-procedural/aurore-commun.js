/* ════ -aurore- : petites pièces communes aux nouveaux modèles ════
   Les modèles s'ajoutent au catalogue de MondeGenerateurs ; leur nom porte « -aurore- ». */
window.Aurore = (() => {
  const TAU = Math.PI * 2;
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const rng = (r, a, b) => a + r() * (b - a);
  const { nuance } = Maisons;

  /* range des modèles dans une catégorie (créée au besoin) : [id, nom, fonction] */
  function ajoute(cle, nomCategorie, liste) {
    const C = MondeGenerateurs.CATALOG;
    if (!C[cle]) C[cle] = { nom: nomCategorie, items: [] };
    for (const [id, nom, fn] of liste) C[cle].items.push({ id: "aurore_" + id, nom: nom + " -aurore-", fn });
  }

  /* un disque de sol bombé (herbe, sable, pavés, eau) ; absent sur la carte */
  function sol(m, rx, rz = rx, { c = "#A6CF8C", t = "herbe", bord = "#A58C8C" } = {}) {
    if (m._sansMotte) return;
    m.peint(bord, "pierre").loft([[-.3, rx * .6, rz * .58], [-.14, rx * .93, rz * .93], [-.05, rx * .98, rz * .98]], 18, { tours: 4 });
    m.peint(c, t, { e: 1.4 }).loft([[-.06, rx, rz], [-.005, rx * .98, rz * .98], [.012, rx * .6, rz * .6], [.016, 0, 0]], 18, { plan: 1 });
  }
  const paves = (m, rx, rz) => sol(m, rx, rz, { c: "#CFC8BE", t: "dallage", bord: "#9C94A0" });
  const mer = (m, rx, rz) => sol(m, rx, rz, { c: "#6FC3CC", t: "eau", bord: "#3E7888" });

  /* un anneau debout dans le plan xy */
  const anneau = (m, x, y, z, R, r, n = 16, seg = 5) => m.membre(Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU; return [x + Math.cos(a) * R, y + Math.sin(a) * R, z, r]; }), seg);
  /* une barre entre deux points */
  const barre = (m, a, b, r, seg = 5) => m.membre([[...a, r], [...b, r]], seg);
  /* un cylindre couché, d'axe x (ax = "x") ou z */
  const rouleau = (m, x, y, z, r, long, ax = "x", seg = 10) => m.dans({ x, y, z, ...(ax === "x" ? { rz: Math.PI / 2 } : { rx: Math.PI / 2 }) }, q => q.tour([[r, -long / 2], [r, long / 2]], seg));

  /* un mannequin qui porte la tenue d'un chibi : même graine, même tenue ; h : sa hauteur, posé en (x, y, z) */
  const tenues = new Map();
  function tenue(graine) {
    if (tenues.has(graine)) return tenues.get(graine);
    const peau = "#E4DAD0", cfg = { ...ChibiMix.tirage("vitrine" + graine), vitrine: 1, skin: peau, hands: "nues", handCol: peau, pose: "a", back: "rien", objet: "", lunettes: "", timidite: .3, taille: 1 };
    const fig = ChibiPieces.figurine(cfg), S = fig.sculpture, os = fig.anime(0).os, P = [];
    for (let i = 0; i < S.pos.length / 3; i++) P.push(ChibiMoteur.M.point(os[S.os[i]], S.pos.slice(i * 3, i * 3 + 3)));
    let bas = 9, haut = -9; for (const p of P) { if (p[1] < bas) bas = p[1]; if (p[1] > haut) haut = p[1]; }
    const t = { P, col: S.col, bas, haut }; tenues.set(graine, t); return t;
  }
  function mannequin(m, graine, x, y, z, ry = 0, h = 1) {
    const { P, col, bas, haut } = tenue(graine);
    m.dans({ x, y, z, ry, s: h / (haut - bas) }, q => {
      q.peint("#FFFFFF", "uni"); q.g++;
      for (let i = 0; i < P.length; i += 3) { q.c = [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]]; q.tri(...[P[i], P[i + 1], P[i + 2]].map(p => [p[0], p[1] - bas, p[2]]), null, null, null, 1); }
    });
  }

  /* une partie détachable : « place(t) » donne sa position à l'instant t (en secondes), « duree » la boucle.
     Sans collecte, elle est simplement posée dans le modèle, comme à l'instant 0. */
  function partie(m, nom, build, { place = () => ({}), duree = 0 } = {}) {
    if (!m.parties) { const p = place(0); return p.s <= .002 ? m : m.dans(p, build); }   // cachée à l'instant 0 : on ne la dessine pas
    const p = new DS.Mod(); p.sansCreux = m.sansCreux; build(p);
    m.parties.push({ nom, m: p, base: m.m[m.m.length - 1], place, duree });
    return m;
  }
  /* des clés [instant, { x, y, z, rx, ry, rz, s }] : on glisse de l'une à l'autre */
  function cles(liste) {
    const defaut = k => k[0] === "s" ? 1 : 0, noms = [...new Set(liste.flatMap(l => Object.keys(l[1])))];
    return t => {
      let i = 0; while (i < liste.length - 2 && t >= liste[i + 1][0]) i++;
      const [a, A] = liste[i], [b, B] = liste[i + 1] || liste[i], k = Math.max(0, Math.min(1, (t - a) / (b - a || 1)));
      return Object.fromEntries(noms.map(n => { const u = n in A ? A[n] : defaut(n), v = n in B ? B[n] : defaut(n); return [n, u + (v - u) * k]; }));
    };
  }

  return { partie, cles, TAU, pick, rng, nuance, ajoute, sol, paves, mer, anneau, barre, rouleau, mannequin };
})();
