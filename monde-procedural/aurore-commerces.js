/* ════ -aurore- : les deux bâtiments à jouer — le supermarché et le cybercafé ════
   La coque est celle des maisons du générateur (tuiles, enduit, colombages) ; dedans, les meubles des deux jeux,
   repris tels quels de chibi-toy et réduits à l'échelle du générateur. On entre par la porte et on circule.
   Noms pour Godot : « -col » crée la collision à l'import ; les portes sont des nœuds à part, sans collision. */
(() => {
  const { ajoute, partie, cles, nuance, barre } = Aurore;
  const K = .2;   // un chibi mesure 4 unités chez lui, .8 ici
  const H = 1.3, PORTE = .5, LINTEAU = 1.02;

  /* un objet chibi (ou un aménagement) posé dans le modèle : ses triangles, ses couleurs, et ses nœuds */
  const cuits = new Map();
  function importer(m, id, { x = 0, y = 0, z = 0, ry = 0, s = 1 } = {}) {
    if (!cuits.has(id)) cuits.set(id, ChibiCafe.batir(id, { plat: true }));
    const q = cuits.get(id), S = q.S, listes = q.parties.map(() => []);
    for (let f = 0; f < S.os.length / 3; f++) listes[S.os[f * 3]].push(f);
    const dessine = faces => b => {
      for (const lueur of [false, true]) {
        b.peint("#FFFFFF", lueur ? "lueur" : "uni"); b.g++;
        for (const f of faces) { if (q.lueurs.has(f) !== lueur) continue; b.c = [S.col[f * 9], S.col[f * 9 + 1], S.col[f * 9 + 2]]; b.tri(...[0, 1, 2].map(i => [S.pos[f * 9 + i * 3], S.pos[f * 9 + i * 3 + 1], S.pos[f * 9 + i * 3 + 2]]), null, null, null, 1); }
      }
    };
    m.dans({ x, y, z, ry, s: K * s }, d => q.parties.forEach((p, k) => {
      if (!listes[k].length) return;
      if (!k) return dessine(listes[k])(d);
      d.m.push(DS.V.mul(d.m[d.m.length - 1], p.base));
      partie(d, p.nom, dessine(listes[k]), p.place ? { place: p.place, duree: q.duree } : {});
      d.m.pop();
    }));
  }

  /* une porte : elle glisse (le magasin) ou pivote (l'arrière-salle) */
  const glisse = (ouvert) => cles([[0, { x: 0 }], [.8, { x: 0 }], [1.6, { x: ouvert }], [2.8, { x: ouvert }], [3.6, { x: 0 }], [4, { x: 0 }]]);
  const portes = (m, z, cadre, vantail) => {
    m.peint(cadre, "bois", { e: 2 }); [-1, 1].forEach(s => m.boite(s * (PORTE + .04), 0, z, .08, LINTEAU, .17)); m.boite(0, LINTEAU - .04, z, PORTE * 2 + .16, .08, .18);
    [-1, 1].forEach(s => m.dans({ x: s * PORTE / 2, z: z + .02 }, d => partie(d, s < 0 ? "porte_gauche" : "porte_droite", q => {
      q.peint(vantail, "bois", { e: 2 }); [-1, 1].forEach(a => q.boite(a * (PORTE / 2 - .03), 0, 0, .05, LINTEAU - .05, .035));
      [0, .3, LINTEAU - .1].forEach(y => q.boite(0, y, 0, PORTE - .06, .05, .035)); q.boite(0, .05, 0, PORTE - .08, .25, .02);
      q.peint("#E8C878", "metal").boite(-s * (PORTE / 2 - .1), .45, .025, .02, .2, .025);
    }, { place: glisse(s * (PORTE - .04)), duree: 4 })));
  };

  /* la coque : dalle, murs à colombages, devanture vitrée, toit de tuiles à deux pans */
  function coque(m, r, { X, Z, st, mur, bois, toit, soubassement, sol, auvent, coupe }) {
    const w = X * 2, d = Z * 2, e = .12;
    partie(m, "sol-col", q => {
      q.peint(soubassement, "moellons", { e: 1.5 }).boite(0, -.24, 0, w + .18, .2, d + .18);
      const n = Math.round(w / .4), p = Math.round(d / .4);
      for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) q.peint(sol[(i + j) % 2], sol[2], { e: 2 }).boite(-X + (i + .5) * w / n, -.04, -Z + (j + .5) * d / p, w / n - .006, .04, d / p - .006);
      q.peint(soubassement, "pierre", { e: 2 }).boite(0, -.24, Z + .2, PORTE * 2 + .4, .12, .26).boite(0, -.12, Z + .13, PORTE * 2 + .24, .1, .14);
    });
    partie(m, "murs-col", q => {
      const hAv = coupe ? .32 : H;
      q.plancher = .8;
      q.peint(mur, st.tex, { e: 1.15 }).boite(0, 0, -Z, w, H, e).boite(-X, 0, 0, e, H, d).boite(X, 0, 0, e, H, d);
      [-1, 1].forEach(s => {
        const a = PORTE + .08, b = X - .14, c = (a + b) / 2, l = b - a;
        q.peint(mur, st.tex, { e: 1.15 }).boite(s * c, 0, Z, l, .24, e).boite(s * (X - .07), 0, Z, .14, hAv, e + .02);
        q.peint(bois, "bois", { e: 2 }).boite(s * c, .24, Z + .02, l + .06, .06, .17);
        if (coupe) return;
        q.peint(mur, st.tex, { e: 1.15 }).boite(s * c, LINTEAU, Z, l + .02, H - LINTEAU, e);
        q.peint(bois, "bois", { e: 2 });
        const n = Math.round(l / .26); for (let i = 0; i <= n; i++) q.boite(s * (a + i * l / n), .3, Z, i % 3 ? .035 : .07, LINTEAU - .3, i % 3 ? .04 : .1);
        q.boite(s * c, .8, Z, l, .035, .05).boite(s * c, LINTEAU - .02, Z + .02, l + .04, .07, .17);
      });
      if (!coupe) q.peint(mur, st.tex, { e: 1.15 }).boite(0, LINTEAU, Z, PORTE * 2 + .18, H - LINTEAU, e);
      /* colombages : poteaux d'angle, poteaux de travée et sablière */
      q.peint(bois, "bois", { e: 2 });
      [-1, 1].forEach(a => [-1, 1].forEach(b => q.boite(a * X, 0, b * Z, .18, b > 0 ? hAv : H, .18)));
      [-1, 1].forEach(a => { for (let z = -Z + d / 4; z < Z - .1; z += d / 4) q.boite(a * (X + .06), 0, z, .04, H, .09); q.boite(a * X, H - .08, 0, .17, .09, d + .06); q.boite(a * (X + .06), .42, 0, .04, .06, d); });
      for (let x = -X + w / 5; x < X - .1; x += w / 5) q.boite(x, 0, -Z - .06, .09, H, .04);
      q.boite(0, H - .08, -Z, w + .06, .09, .17).boite(0, .42, -Z - .06, w, .06, .04);
      if (!coupe) q.boite(0, H - .08, Z, w + .06, .09, .17);
      q.plancher = 0;
    });
    if (coupe) return;
    const haut = Math.min(1.25, X * .5);
    partie(m, "toit-col", q => Maisons.toit(q, st, r, { y: H, w, d, h: haut, col: toit, bois, pignon: mur, ov: .24, ovz: .22 }));
    [-1, 1].forEach(s => Maisons.auvent(m, s * (PORTE + .08 + X - .14) / 2, LINTEAU + .16, Z + .04, X - PORTE - .3, auvent, "#F8F0E0"));
  }

  const lanternes = (m, z, c) => [-1, 1].forEach(s => { barre(m.peint("#55505C", "metal"), [s * (PORTE + .18), .92, z + .07], [s * (PORTE + .18), .92, z + .2], .012); m.peint("#55505C", "metal").boite(s * (PORTE + .18), .9, z + .2, .09, .025, .09); m.peint(c, "lueur").boite(s * (PORTE + .18), .79, z + .2, .065, .11, .065); });

  function supermarche(m, seed, coupe) {
    const r = DS.hasard(seed), base = Maisons.STYLES.bocage, X = 2.6, Z = 2.0;
    const mur = ["#F0E2C8", "#EBD9CC", "#DDE6D4"][Math.abs(seed) % 3], toit = ["#B8604E", "#5E8C72", "#C4784C"][Math.abs(seed) % 3], bois = "#8A6450", vert = "#6E9C86";
    coque(m, r, { X, Z, st: { ...base, tex: "crepi", mousse: .04 }, mur, bois, toit, soubassement: "#B4A8A8", sol: ["#F4EDE2", "#E0D6CC", "carreau"], auvent: vert, coupe });
    importer(m, "amenagement_supermarche", {});
    /* la réserve : son sol brut, ses cloisons et sa porte */
    const R = 1.4;
    m.peint("#BCB2B2", "uni").boite((R + X) / 2, .001, -1.2, X - R - .16, .006, 1.5);
    partie(m, "cloisons-col", q => { q.peint(mur, "papier").boite(R, 0, -1.6, .08, 1.0, .8).boite(R, 0, -.5, .08, 1.0, .2).boite((R + X) / 2, 0, -.4, X - R, 1.0, .08); q.peint(bois, "bois", { e: 2 }).boite(R, 1.0, -1.2, .1, .06, 1.64).boite((R + X) / 2, 1.0, -.4, X - R, .06, .1); });
    m.dans({ x: R, z: -.9, ry: Math.PI / 2 }, d => partie(d, "porte_reserve", q => { q.peint("#C2B8C0", "metal").boite(.3, 0, 0, .58, .94, .04); q.peint("#BCE0F0", "verre").boite(.3, .58, .025, .22, .22, .006); }, { place: cles([[0, { x: -.3, ry: 0 }], [.8, { x: -.3, ry: 0 }], [1.6, { x: -.3, ry: -1.5 }], [2.8, { x: -.3, ry: -1.5 }], [3.6, { x: -.3, ry: 0 }], [4, { x: -.3, ry: 0 }]]), duree: 4 }));
    portes(m, Z, vert, "#8CBCA4");
    if (!coupe) {
      importer(m, "sm_enseigne", { y: H + .2, z: Z + .25, s: 1.35 });
      lanternes(m, Z, "#FFE3A0");
      [["sm_pancarte_open", -PORTE - .45, .5, 1.1]].forEach(([id, x, y, s]) => importer(m, id, { x, y, z: Z + .1, s }));
    }
    /* devant la vitrine : les cagettes et les fleurs */
    for (const [x, n] of [[-2.0, 0], [-1.5, 1], [-1.0, 2]]) { m.peint("#C0925E", "bois", { e: 2 }).boite(x, -.24, Z + .34, .4, .14, .28); for (let i = 0; i < 12; i++) m.peint(nuance(["#E0584C", "#F4A848", "#A8C858"][n], .9 + r() * .2), "uni").boule(x - .13 + (i % 4) * .087, -.08, Z + .26 + (i / 4 | 0) * .08, .045, .04, .045, 7); }
    [1.1, 2.1].forEach(x => { m.peint("#C06F4C", "uni").dans({ x, y: -.24, z: Z + .32 }, q => q.tour([[.1, 0], [.14, .2]], 10)); m.peint("#78A868", "feuillage", { e: 2 }).boule(x, .06, Z + .32, .17, .16, .17, 10); });
    m.emprise = [X * 2 + 1.1, Z * 2 + 1.4];
  }

  function cybercafe(m, seed, coupe) {
    const r = DS.hasard(seed), base = Maisons.STYLES.gothique, X = 2.4, Z = 1.8;
    const mur = ["#9C86AC", "#8288AC", "#A87E98"][Math.abs(seed) % 3], toit = ["#5C4E78", "#48587C", "#6C4664"][Math.abs(seed) % 3], bois = "#5E4A62";
    coque(m, r, { X, Z, st: { ...base, tex: "moellons", tuile: "pointe", mousse: .02 }, mur, bois, toit, soubassement: "#8C8498", sol: ["#B08C74", "#A4826C", "bois"], auvent: "#7C68A0", coupe });
    importer(m, "amenagement_cybercafe", {});
    /* l'arrière-salle cachée et sa porte dérobée */
    const R = 1.3;
    partie(m, "cloisons-col", q => { q.peint("#8C769C", "papier").boite(R, 0, -1.48, .08, 1.0, .64).boite(R, 0, -.5, .08, 1.0, .2).boite((R + X) / 2, 0, -.4, X - R, 1.0, .08); q.peint(bois, "bois", { e: 2 }).boite(R, 1.0, -1.1, .1, .06, 1.48).boite((R + X) / 2, 1.0, -.4, X - R, .06, .1); });
    m.dans({ x: R, z: -.88, ry: Math.PI / 2 }, d => partie(d, "porte_secrete", q => { q.peint("#7C6890", "bois", { e: 2 }).boite(.28, 0, 0, .54, .98, .05); q.peint("#E8C878", "metal").boite(.46, .45, .035, .03, .03, .02); }, { place: cles([[0, { x: -.28, ry: 0 }], [.8, { x: -.28, ry: 0 }], [1.6, { x: -.28, ry: -1.5 }], [2.8, { x: -.28, ry: -1.5 }], [3.6, { x: -.28, ry: 0 }], [4, { x: -.28, ry: 0 }]]), duree: 4 }));
    portes(m, Z, "#5FA8A4", "#A0CCC4");
    /* les néons, au mur du fond et en façade */
    m.peint("#F0A8D0", "lueur").boite(0, H - .14, -Z + .075, X * 2 - .3, .025, .015);
    m.peint("#A0E0E0", "lueur"); [-1, 1].forEach(s => m.boite(s * (X - .075), H - .14, 0, .015, .025, Z * 2 - .3));
    if (!coupe) {
      importer(m, "enseigne", { y: H + .18, z: Z + .25, s: 1.6 });
      [-1, 1].forEach(s => { m.peint(s < 0 ? "#F0A8D0" : "#A0E0E0", "lueur").boite(s * (PORTE + .08 + X - .14) / 2, LINTEAU + .24, Z + .1, X - PORTE - .3, .03, .02).boite(s * (X + .1), .1, Z + .1, .025, H - .2, .025); [.95, 1.7].forEach(x => importer(m, "ecran_plat", { x: s * x, y: .3, z: Z - .18, s: 1.1 })); });
      lanternes(m, Z, "#C8F0F0");
    }
    [-2.0, 2.0].forEach(x => { m.peint("#6C5A80", "uni").boite(x, -.24, Z + .32, .3, .24, .26); m.peint("#78A868", "feuillage", { e: 2 }).boule(x, .1, Z + .32, .16, .18, .16, 10); });
    m.emprise = [X * 2 + 1.1, Z * 2 + 1.4];
  }

  ajoute("commerces_jeux", "Bâtiments à jouer -aurore-", [
    ["supermarche_jouable", "Supermarché", (m, s) => supermarche(m, s, false)], ["supermarche_coupe", "Supermarché en coupe", (m, s) => supermarche(m, s, true)],
    ["cybercafe_jouable", "Cybercafé", (m, s) => cybercafe(m, s, false)], ["cybercafe_coupe", "Cybercafé en coupe", (m, s) => cybercafe(m, s, true)],
  ]);
})();
