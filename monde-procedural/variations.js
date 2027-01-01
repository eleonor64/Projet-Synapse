/* ════ Variations par graine, communes à tous les générateurs ════
   Sans toucher aux générateurs : proportions, saison du feuillage, houppes déplacées ou ajoutées,
   nature de la roche et petits détails au pied. La même graine redonne toujours le même objet.
   Sur la carte (sansMotte), seules les proportions changent : la saison et le sol viennent du biome. */
window.Variations = (() => {
  const TAU = Math.PI * 2;
  const entre = (r, a, b) => a + r() * (b - a);
  const choix = (r, a) => a[Math.floor(r() * a.length)];

  /* [largeur mini, maxi, hauteur mini, maxi] */
  const PROPORTIONS = {
    arbres: [.86, 1.16, .8, 1.24], buissons: [.84, 1.2, .78, 1.28], pierres: [.86, 1.18, .76, 1.3],
    batiments: [.95, 1.06, .93, 1.09], mobilier: [.92, 1.08, .92, 1.1], diorama: [1, 1, 1, 1]
  };
  /* saisons : [nom, feuillage, reflet] ; null garde les couleurs de l'essence */
  const SAISONS = {
    feuillu: [["été"], ["été"], ["printemps", "#5FA85E", "#F0FCA8"], ["automne", "#C8642E", "#FFD070"], ["automne rouge", "#9E3438", "#F28A4A"], ["automne doré", "#B88A24", "#FFE784"], ["givre", "#6E92A0", "#F6FAFF"]],
    persistant: [["été"], ["été"], ["tendre", "#5E9A5A", "#DCEC8E"], ["bleuté", "#3E7078", "#B6E0DA"], ["givre", "#4E747E", "#F6FAFF"]],
    cerisier: [["en fleurs"], ["en fleurs"], ["fleurs blanches", "#C9C4D6", "#FFFFFF"], ["fleurs vives", "#C84A84", "#FFC4DE"], ["feuilles d'été", "#4C8A5C", "#CDE890"], ["automne", "#B8482E", "#FFB060"]],
    fleuri: [[""]]
  };
  const saisonDe = (id, cat, r) => {
    if ((cat !== "arbres" && cat !== "buissons") || id.startsWith("aurore_")) return null;
    const famille = id === "arbre_cerisier" ? "cerisier"
      : /sapin|pin_|olivier|palmier|lavande|haie/.test(id) ? "persistant" : "feuillu";
    return choix(r, SAISONS[famille]);
  };
  const ROCHES = [null, null, ["grès", ["#D2A06E", "#C4885C", "#E0B988"]], ["basalte", ["#6A6A7C", "#585A6C", "#7C788A"]],
    ["calcaire", ["#E4DED0", "#D6D2C6", "#EEE8DA"]], ["granite rose", ["#C99E9A", "#B88C8E", "#DAB4AC"]], ["ardoise", ["#788A9C", "#687A8E", "#8C9CAC"]]];

  /* ── détails posés au pied ── */
  const champignons = (m, r, x, z) => {
    const c = choix(r, ["#D8584A", "#E8A24C", "#B98A6E", "#8E78C0"]);
    for (let i = 0; i < 3; i++) {
      const dx = x + (i - 1) * .09 + entre(r, -.02, .02), dz = z + (i & 1) * .07, h = entre(r, .08, .17);
      m.peint("#F2E8D6", "uni", { net: 1 }).membre([[dx, 0, dz, .022], [dx, h, dz, .018]], 5);
      m.peint(c, "uni", { net: 1 }).boule(dx, h + .012, dz, .062, .038, .062, 7);
    }
  };
  const fleurs = (m, r, x, z) => {
    const c = choix(r, ["#FAF9F6", "#F27BA8", "#F5DF4D", "#8FA8F0", "#F69868"]);
    for (let i = 0; i < 5; i++) {
      const dx = x + entre(r, -.16, .16), dz = z + entre(r, -.12, .12);
      m.peint(c, "uni", { net: 1 }).boule(dx, .075, dz, .045, .024, .045, 5);
      m.peint("#F5B93C", "uni", { net: 1 }).boule(dx, .096, dz, .018, .014, .018, 5);
      m.peint("#5E9A6E", "uni").membre([[dx, 0, dz, .01], [dx, .07, dz, .008]], 4);
    }
  };
  const cailloux = (m, r, x, z) => {
    const c = choix(r, ["#D8D2C6", "#B4ADA6", "#A9AEBE"]);
    for (let i = 0; i < 3; i++) { const t = entre(r, .045, .1); m.peint(c, "pierre").boule(x + entre(r, -.14, .14), t * .35, z + entre(r, -.1, .1), t, t * .65, t * .85, 6); }
  };
  const souche = (m, r, x, z) => {
    const h = entre(r, .14, .24);
    m.peint("#8A6658", "ecorce").membre([[x, -.03, z, .14], [x, h * .4, z, .11], [x, h, z, .1]], 8);
    m.peint("#D8B48C", "bois").boule(x, h, z, .095, .012, .095, 8);
  };
  const rondin = (m, r, x, z) => m.dans({ x, y: .07, z, ry: r() * TAU }, q => {
    q.peint("#86624E", "ecorce").membre([[-.24, 0, 0, .075], [.24, 0, 0, .065]], 7);
    [-.25, .25].forEach(k => q.peint("#D8B48C", "bois").boule(k, 0, 0, .012, .062, .062, 7));
  });
  const feuillesMortes = (m, r, x, z, c) => {
    for (let i = 0; i < 9; i++) m.peint(c, "uni", { net: 1 }).boule(x + entre(r, -.32, .32), .045, z + entre(r, -.22, .22), .045, .008, .03, 5);
  };
  const banc = (m, r, x, z) => m.dans({ x, z, ry: x > 0 ? -1.2 : 1.2 }, q => {
    q.peint("#9A6E52", "bois", { e: 2 }).boite(0, .15, 0, .46, .045, .17).boite(0, .27, -.085, .46, .1, .035);
    [-1, 1].forEach(s => q.boite(s * .18, 0, 0, .05, .16, .14));
  });
  const cloture = (m, r, x, z) => {
    for (let i = 0; i < 5; i++) {
      const zz = z - .4 + i * .2;
      m.peint("#B08A68", "bois", { e: 2 }).boite(x, 0, zz, .055, .3 + (i & 1) * .03, .055);
      if (i < 4) m.boite(x, .1, zz + .1, .025, .045, .2).boite(x, .21, zz + .1, .025, .045, .2);
    }
  };
  /* places libres sur la motte, devant et sur les côtés */
  const PLACES = { nature: [[-.72, .5], [.74, .46], [.2, .82], [-.34, .78], [.84, -.06], [-.86, .02]], maison: [[-1.3, .55], [1.34, .5], [-.85, 1.02], [.9, 1.0]] };

  function details(m, r, cat, saison) {
    const maison = cat === "batiments";
    const libres = [...PLACES[maison ? "maison" : "nature"]];
    const lots = maison ? [fleurs, cailloux, banc, cloture, champignons] : [champignons, fleurs, cailloux, souche, rondin, fleurs];
    const n = maison ? Math.floor(r() * 3) : 1 + Math.floor(r() * 3);
    for (let i = 0; i < n && libres.length; i++) {
      const [x, z] = libres.splice(Math.floor(r() * libres.length), 1)[0];
      choix(r, lots)(m, r, x, z);
    }
    if (saison && /automne/.test(saison[0])) feuillesMortes(m, r, entre(r, -.3, .3), .55, saison[1]);
  }

  /* construit l'objet dans m ; renvoie en deux mots ce que la graine a choisi */
  function construit(m, item, cat, seed) {
    const r = DS.hasard((seed | 0) * 977 + item.id.length * 131 + item.id.charCodeAt(item.id.length - 1));
    const libre = !m._sansMotte, notes = [], id = item.id;
    const [l0, l1, h0, h1] = PROPORTIONS[cat] || PROPORTIONS.diorama;
    const sx = entre(r, l0, l1), sy = entre(r, h0, h1);
    const saison = libre ? saisonDe(item.id, cat, r) : null;
    if (saison && saison[0]) notes.push(saison[0]);

    if (cat === "arbres" || cat === "buissons") {
      const houppe = m.houppe.bind(m), plantureux = entre(r, .84, 1.2), satellites = entre(r, 0, .55);
      m.houppe = (x, y, z, rx, ry, rz, o) => {
        const p = { ...o };
        if (saison && saison[1]) { p.c = saison[1]; p.haut = saison[2]; }
        const k = plantureux * entre(r, .88, 1.14), j = .22;
        x += entre(r, -j, j) * rx; y += entre(r, -.12, .16) * ry; z += entre(r, -j, j) * rz;
        houppe(x, y, z, rx * k, ry * k, rz * k, p);
        if (r() < satellites) {
          const a = r() * TAU, s = entre(r, .42, .62);
          houppe(x + Math.cos(a) * rx * .95, y + entre(r, -.2, .5) * ry, z + Math.sin(a) * rz * .95, rx * s, ry * s, rz * s, { ...p, n: Math.round((p.n || 22) * .5), g: (p.g || 1) + 13 });
        }
        return m;
      };
      /* les cartes posées hors des houppes (aiguilles, lianes, palmes) : teinte propre à la graine, givre en hiver */
      const carte = m.carte.bind(m), givre = saison && saison[0] === "givre";
      const teinte = libre ? choix(r, [[1, 1, 1], [1.18, 1.12, .7], [.82, 1, 1.18], [1.12, 1.16, 1], [.8, .86, .82]]) : [1, 1, 1];
      m.carte = (c, n, s, o) => {
        const avant = m.c;
        m.c = givre && r() < .42 ? [.96, .98, 1] : avant.map((v, i) => Math.min(1, v * teinte[i]));
        carte(c, n, s, o); m.c = avant; return m;
      };
    }

    /* la roche : une seule nature par objet, des blocs de tailles différentes */
    const bloc = window.Roches && Roches.bloc;
    let roche = null;
    if (bloc && cat === "pierres") {
      roche = libre ? choix(r, ROCHES) : null;
      if (roche) notes.push(roche[0]);
      const neige = libre && r() < .12;
      if (neige) notes.push("enneigé");
      Roches.bloc = (q, x, y, z, rx, h, rz, rr, o = {}) => {
        const p = { ...o };
        if (roche) p.col = choix(r, roche[1]);
        if (neige && p.mousse !== undefined) p.mousse = "#EEF2FA";
        /* les assemblages (menhirs, cairns) gardent leurs appuis : seuls les blocs posés au sol grossissent */
        const k = y < .02 ? entre(r, .78, 1.24) : 1;
        bloc(q, x, y, z, rx * k, h * (y < .02 && h < 1 ? entre(r, .8, 1.25) : 1), rz * k, rr, p);
      };
    }

    try {
      m.dans({ sx, sy, sz: sx }, q => {
        item.fn(q, seed);
        if (bloc && cat === "pierres" && libre) {
          const n = Math.floor(r() * 5);
          for (let i = 0; i < n; i++) {
            const a = entre(r, -1.9, 1.9), d = entre(r, .72, .95), t = entre(r, .07, .18);
            Roches.bloc(q, Math.sin(a) * d, 0, Math.cos(a) * d, t, t * entre(r, .7, 1.3), t * .85, r, { col: "#ABA8B6" });
          }
        }
        /* une fois sur deux ou presque, un jeune plant du même arbre pousse à côté */
        if (libre && cat === "arbres" && item.id !== "arbre_saule" && r() < .45) {
          const cote = r() < .5 ? -1 : 1;
          q.dans({ x: cote * entre(r, .62, .8), z: entre(r, -.15, .45), s: entre(r, .3, .46), ry: r() * TAU }, p => {
            p._sansMotte = true; item.fn(p, seed + 5); p._sansMotte = false;
          });
        }
        if (libre && cat !== "diorama" && cat !== "mobilier" && !(id.startsWith("aurore_") && cat !== "arbres" && cat !== "pierres")) details(q, r, cat, saison);
      });
    } finally {
      if (bloc) Roches.bloc = bloc;
      delete m.houppe; delete m.carte;
    }
    return notes.join(" · ");
  }

  return { construit };
})();
