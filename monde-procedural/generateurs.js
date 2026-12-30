/* ════ Monde Procédural — 22 Générateurs sur Moteur DS (qualité Galerie Claude) ════
   Utilise nativement DS.Mod (moteur.js) :
   - 48 textures 64×64 pixel-art peintes (chaleur claire / ombre violette, NEAREST)
   - Ambient Occlusion 3D cuite par lancer de rayons dans les sommets (ombres())
   - Contour encre colorée soudé + tramage Bayer 4×4
   - Houppes volumétriques (cœur sombre + 30-60 cartes feuillage) + Mottes diorama + Brins d'herbe + Fleurs
   - 100 % procédural par graine (seed) : Bâtiments (6), Arbres (6), Buissons (5), Pierres (5), Diorama (1) */
window.MondeGenerateurs = (() => {
  const TAU = Math.PI * 2;
  const K = {
    pierre: "#D8D2C6", ombre: "#A9A5AE", marbre: "#EFEBE3", encre: "#2B2A33", nuit: "#34333F",
    bois: "#8A6A62", bois2: "#B79A8C", vert: "#5E9A6E", vertC: "#A6CF8C", vertF: "#2F6B5B",
    ciel: "#85CED1", peri: "#6667AB", rose: "#F27BA8", jaune: "#F5DF4D", rouge: "#B84C4C",
    tuile: "#C86A54", ardoise: "#5E6A92", papier: "#FAF9F6", or: "#EBD27A", sable: "#EFE3C6"
  };

  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const rng = (r, a, b) => a + r() * (b - a);
  const tourne = (n, f, d = 0) => {
    for (let i = 0; i < n; i++) { const a = (i + d) / n * TAU; f(Math.sin(a), Math.cos(a), a, i); }
  };

  /* ── Helpers organiques DS (identiques à la galerie Claude) ── */
  const brins = (m, x, z, s = 1, c = "#7FB873", y = 0) => {
    m.peint(c, "brins", { vent: .5, net: 1 });
    [0, 1.05, 2.1].forEach(a => m.carte([x, y, z], [Math.sin(a + x), 0, Math.cos(a + x)], .48 * s, { h: .34 * s, bas: 1, o: [x, y - .5, z] }));
  };

  const motte = (m, rx = 1.05, rz = rx, { c = K.vertC, t = "herbe", sol = "#A58C8C", herbes = 5 } = {}) => {
    if (m._sansMotte) return;
    m.peint(sol, "pierre").loft([[-.46, rx * .36, rz * .36], [-.30, rx * .70, rz * .68], [-.10, rx * .94, rz * .94]], 14, { tours: 4 });
    m.peint(c, t).loft([[-.13, rx * .96, rz * .96], [-.06, rx * 1.03, rz * 1.03], [-.01, rx * .97, rz * .97], [.015, rx * .74, rz * .74], [.03, rx * .46, rz * .46], [.038, 0, 0]], 14, { plan: 1 });
    tourne(herbes, (s, k, a, i) => brins(m, s * rx * (.80 - (i % 2) * .12), k * rz * (.80 - (i % 2) * .12), .68 + (i % 3) * .15, c === K.sable ? "#98B872" : "#7FB873"), .37);
  };

  /* Fondation maçonnée profonde en mode carte (empêche TOUT bâtiment de flotter sur une pente/falaise !) */
  const fondation = (m, w, d, col = "#ABA398") => {
    if (!m._sansMotte) return;
    m.peint(col, "blocs", { e: 1.8 }).boite(0, -1.45, 0, w + .24, 1.48, d + .24, { r: .09 });
  };

  const caillou = (m, x, z, s = .1, c = K.pierre) =>
    m.peint(c, "pierre").loft([[-.02, s, s * .8, x, z], [s * .5, s * .9, s * .74, x, z], [s * .95, s * .4, s * .3, x + s * .1, z], [s, 0, 0, x + s * .1, z]], 6, { vif: 1 });

  const fleur = (m, x, y, z, c, s = 1) => {
    m.peint(c, "uni", { net: 1 });
    tourne(5, (a, b) => m.boule(x + a * .045 * s, y, z + b * .045 * s, .032 * s, .018 * s, .032 * s, 5));
    m.peint(K.jaune, "uni", { net: 1 }).boule(x, y + .014 * s, z, .022 * s, .018 * s, .022 * s, 5);
  };

  const dorique = (m, x, z, h, r, y0 = 0, seg = 10, nb = 3) => {
    m.peint(K.marbre, "cannelure");
    const S = [];
    for (let i = 0; i <= nb; i++) {
      const t = i / nb, k = r * (1 - .20 * t) + .025 * r * Math.sin(Math.PI * t);
      S.push([y0 + h * .89 * t, k, k, x, z]);
    }
    m.loft(S, seg, { tours: seg > 10 ? 4 : 2, ferme: 0 });
    m.peint(K.marbre, "marbre").loft([[y0 + h * .885, r * .82, r * .82, x, z], [y0 + h * .925, r * 1.06, r * 1.06, x, z], [y0 + h * .955, r * 1.2, r * 1.2, x, z]], seg, { ferme: 0 }).boite(x, y0 + h * .95, z, r * 2.5, h * .05, r * 2.5);
  };

  /* Fenêtre DS : encadrement bois, vitre teintée/lueur, volets ouverts & jardinière */
  const fenetre = (m, x, y, z, ry, w, h, cadre, { volet = null, lueur = true, fleurs = null } = {}) => {
    m.dans({ x, y, z, ry }, q => {
      q.peint(cadre, "bois").boite(0, -h / 2 - .04, 0, w + .09, h + .08, .06);
      q.peint(cadre, "pierre").boite(0, -h / 2 - .08, .04, w + .14, .05, .10);
      q.peint(lueur ? "#F8DC88" : "#445464", lueur ? "lueur" : "verre").boite(0, -h / 2, .02, w, h, .03);
      q.peint(cadre, "bois").boite(0, -h / 2, .04, .03, h, .03).boite(0, -.015, .04, w, .03, .03);
      if (volet) {
        [-1, 1].forEach(s => q.dans({ x: s * (w / 2 + w * .23 + .03), y: 0, z: .05, ry: -s * .32 }, v => {
          v.peint(volet, "bois").boite(0, -h / 2, 0, w * .46, h, .03);
        }));
      }
      if (fleurs) {
        q.peint("#8E5A3E", "bois").boite(0, -h / 2 - .14, .08, w + .08, .08, .09);
        q.peint("#5E9A6E", "lierre", { net: 1 }).carte([0, -h / 2 - .04, .10], [0, .3, 1], w * .95, { h: .24 });
        [-1, 0, 1].forEach(i => fleur(q, i * w * .28, -h / 2 - .03, .13, fleurs, .85));
      }
    });
  };

  /* Toit 2 pans DS avec pignons, planches de rive, poutre faîtière & lucarne optionnelle */
  const toit2Pans = (m, y0, w, roofH, d, toitCol, toitTex, pignonCol, pignonTex, boisCol, { lucarne = 0 } = {}) => {
    const hw = w / 2, hd = d / 2;
    /* Pignons avant/arrière */
    m.peint(pignonCol, pignonTex, { e: 1.5 }).plaque([[-hw, y0], [hw, y0], [0, y0 + roofH]], -hd + .02, hd - .02);
    /* Deux pans de toiture débordants */
    const ov = .18, ox = hw + ov, oy = y0 - ov * (roofH / hw), oz = hd + .18;
    const slope = Math.hypot(ox, y0 + roofH - oy);
    m.peint(toitCol, toitTex, { e: 1.5 });
    const u = [[0, 0], [oz * 1.6, 0], [oz * 1.6, slope * 1.3], [0, slope * 1.3]];
    m.quad([ox, oy, oz], [ox, oy, -oz], [0, y0 + roofH + .04, -oz], [0, y0 + roofH + .04, oz], u);
    m.quad([-ox, oy, -oz], [-ox, oy, oz], [0, y0 + roofH + .04, oz], [0, y0 + roofH + .04, -oz], u);
    /* Épaisseur / planches de rive avant & arrière */
    m.peint(boisCol, "bois");
    [-1, 1].forEach(s => {
      const z0 = s * oz - .04, z1 = s * oz + .04;
      m.plaque([[-ox - .03, oy - .04], [-ox + .03, oy - .04], [0, y0 + roofH + .01], [0, y0 + roofH + .09], [-ox - .03, oy + .04]], z0, z1);
      m.plaque([[ox - .03, oy - .04], [ox + .03, oy - .04], [ox + .03, oy + .04], [0, y0 + roofH + .09], [0, y0 + roofH + .01]], z0, z1);
    });
    m.boite(0, y0 + roofH + .03, 0, .09, .09, oz * 2 + .12);
    if (lucarne) {
      const s = lucarne;
      m.dans({ x: s * hw * .44, y: y0 + roofH * .38, z: 0, ry: s * Math.PI / 2 }, q => {
        q.peint(pignonCol, pignonTex).boite(0, 0, 0, .44, .40, .48);
        toit2Pans(q, .40, .46, .28, .50, toitCol, toitTex, pignonCol, pignonTex, boisCol);
        fenetre(q, 0, .20, .24, 0, .22, .24, boisCol);
      });
    }
  };

  /* Tonneau & Caisse DS */
  const tonneau = (m, x, y, z, s = 1) => m.dans({ x, y, z, s }, q => {
    q.peint("#9A6A4E", "bois", { e: 1.8 }).tour([[.13, 0], [.17, .12], [.18, .22], [.17, .32], [.13, .42]], 10);
    q.peint("#4E4C58", "metal").tour([[.178, .10], [.178, .13]], 10, { ferme: 0 }).tour([[.178, .29], [.178, .32]], 10, { ferme: 0 });
  });
  const caisse = (m, x, y, z, s = .34, ry = .2) => m.dans({ x, y, z, ry }, q => {
    q.peint("#B8885C", "bois", { e: 2 }).boite(0, 0, 0, s, s, s);
    q.peint(K.bois, "bois").boite(0, 0, 0, s + .03, .05, s + .03).boite(0, s - .05, 0, s + .03, .05, s + .03);
  });

  /* ═══════════════════════════════════════════════════════════════════════
     1. BÂTIMENTS (6 types procéduraux, qualité Galerie DS)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 1A. Maison en bois (encorbellement médiéval, colombages en croix, enseigne suspendue, lucarne, bûches & tonneaux) */
  function maison_bois(m, seed) {
    const r = DS.hasard(seed);
    const w = rng(r, 1.55, 1.85), d = rng(r, 1.30, 1.55), h1 = rng(r, .64, .74), h2 = rng(r, .58, .72), roofH = rng(r, .82, 1.02);
    const h = h1 + h2;
    const mur = pick(r, ["#EFE6D6", "#EADAC4", "#E6DFCE", "#F2E4CC"]);
    const bois = pick(r, ["#785444", "#68483A", "#86604E"]);
    const toitC = pick(r, ["#C66852", "#6E9860", "#B45C4C", "#5E6A92"]);
    const volet = pick(r, ["#528466", "#547696", "#A45448"]);
    const ensCol = pick(r, [K.or, "#D46A52", "#5A84A8"]);

    motte(m, w * .95, d * 1.0, { herbes: 7 });
    fondation(m, w + .10, d + .10);
    /* Rez-de-chaussée pierre + colombages */
    m.peint(K.pierre, "blocs", { e: 2.2 }).boite(0, -.02, 0, w + .08, .28, d + .08);
    m.peint(mur, "papier").boite(0, .26, 0, w, h1, d);
    /* Étage en encorbellement (jettied upper floor!) + corbeaux sculptés */
    const ow = w + .18, od = d + .16;
    m.peint(mur, "papier").boite(0, .26 + h1, 0, ow, h2, od);
    m.peint(bois, "bois");
    [-1, 0, 1].forEach(i => [-1, 1].forEach(sz => m.boite(i * w * .38, .26 + h1 - .10, sz * (d / 2 + .04), .09, .14, .12)));
    /* Colombages rez-de-chaussée & étage + croix de Saint-André */
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
      m.boite(sx * w / 2, .26, sz * d / 2, .10, h1, .10);
      m.boite(sx * ow / 2, .26 + h1, sz * od / 2, .11, h2 + .02, .11);
    }));
    m.boite(0, .26 + h1 - .04, 0, ow + .08, .09, od + .08);
    m.boite(0, .26 + h - .05, 0, ow + .08, .09, od + .08);
    [-1, 1].forEach(sx => {
      m.dans({ x: sx * (ow / 2 - .24), y: .26 + h1 + h2 * .50, z: od / 2 + .02, rz: sx * .58 }, q => q.boite(0, 0, 0, .06, h2 * .86, .05));
      m.dans({ x: sx * (ow / 2 - .24), y: .26 + h1 + h2 * .50, z: od / 2 + .02, rz: -sx * .58 }, q => q.boite(0, 0, 0, .05, h2 * .74, .04));
    });

    toit2Pans(m, .26 + h, ow, roofH, od, toitC, "tuile", mur, "papier", bois, { lucarne: r() > .5 ? 1 : -1 });
    /* Aile latérale en L avec toit perpendiculaire (brise la silhouette boîte !) */
    const ws = r() > .5 ? 1 : -1;
    m.dans({ x: ws * (w / 2 + .34), y: 0, z: -.10, ry: Math.PI / 2 }, q => {
      q.peint(K.pierre, "blocs", { e: 2.2 }).boite(0, -.02, 0, d * .68, .24, .72);
      q.peint(mur, "papier").boite(0, .22, 0, d * .64, h1 + .12, .68);
      q.peint(bois, "bois").boite(0, .22 + h1 + .08, 0, d * .68, .07, .72);
      toit2Pans(q, .22 + h1 + .12, d * .66, .46, .70, toitC, "tuile", mur, "papier", bois);
    });
    /* Porche pierre + porte voûtée bois + auvent tuiles */
    m.peint(K.pierre, "blocs", { e: 2.2 }).boite(0, -.02, d / 2 + .22, .68, .18, .38);
    m.peint(bois, "bois").boite(0, .16, d / 2 + .02, .50, .74, .06);
    m.peint("#9A6A4E", "bois").boite(0, .16, d / 2 + .04, .38, .66, .05);
    m.peint(K.or, "metal").boule(.12, .46, d / 2 + .08, .036);
    m.dans({ x: 0, y: .94, z: d / 2 + .24, rx: .34 }, q => q.peint(toitC, "tuile", { e: 2 }).boite(0, 0, 0, .78, .06, .44));
    [-1, 1].forEach(sx => m.peint(bois, "bois").boite(sx * .32, .16, d / 2 + .36, .06, .74, .06));

    /* Fenêtres sur 2 niveaux avec jardinières */
    [-1, 1].forEach(sx => {
      fenetre(m, sx * w * .31, .60, d / 2 + .02, 0, .26, .28, bois, { volet, fleurs: K.rose });
      fenetre(m, sx * ow * .27, .26 + h1 + h2 * .52, od / 2 + .02, 0, .28, .30, bois, { volet });
      fenetre(m, sx * (ow / 2 + .02), .26 + h1 + h2 * .52, 0, sx * Math.PI / 2, .32, .32, bois, { volet });
    });
    /* Enseigne d'artisan suspendue en fer forgé */
    m.peint("#44424E", "metal").boite(ow / 2 + .18, .26 + h1 + .10, d / 2 - .12, .38, .04, .04);
    m.peint(ensCol, "bois").boite(ow / 2 + .24, .26 + h1 - .14, d / 2 - .12, .26, .22, .04);

    /* Cheminée pierre avec mitron */
    m.peint("#BDB6AC", "blocs", { e: 2.4 }).boite(-ow / 2 - .10, -.02, -d * .16, .30, .26 + h + roofH + .16, .34, { r: .04 });
    m.peint("#8E8884", "pierre").boite(-ow / 2 - .10, .26 + h + roofH + .14, -d * .16, .38, .08, .40);
    /* Lierre + tonneaux + caisse + tas de bûches */
    m.peint("#5E9A6E", "lierre", { net: 1 });
    [[w * .22, .50, d / 2 + .05], [ow * .28, .98, od / 2 + .05], [ow / 2 + .05, .82, .20]].forEach(([x, y, z], i) =>
      m.carte([x, y, z], i < 2 ? [0, .15, 1] : [1, .15, 0], .44, { spin: i * 1.1, o: [x * .5, y - .2, z * .5] })
    );
    tonneau(m, w / 2 + .24, -.01, d / 2 - .14, .88);
    caisse(m, -w / 2 + .18, -.01, d / 2 + .30, .30, .24);
    /* Petit tas de bûches contre le mur gauche */
    for (let k = 0; k < 3; k++) m.peint("#845E48", "ecorce").dans({ x: -w / 2 - .14, y: .07 + (k === 2 ? .10 : 0), z: .25 + (k % 2) * .12, rx: Math.PI / 2 }, q => q.tour([[.06, -.16], [.06, .16]], 6));
    caillou(m, -w / 2 - .28, d / 2 + .18, .09);
    fleur(m, w / 2 + .34, .04, d / 2 + .22, K.rose, 1.0);
  }

  /* 1B. Maison en pierre (chaînages d'angle, tourelle d'escalier conique, contreforts, annexe, lanterne) */
  function maison_pierre(m, seed) {
    const r = DS.hasard(seed);
    const w = rng(r, 1.62, 1.92), d = rng(r, 1.38, 1.62), h = rng(r, 1.28, 1.50), roofH = rng(r, .82, .98);
    const mur = pick(r, ["#CFC8BE", "#C4C6CA", "#D8CEBE"]);
    const quoin = "#9E9894", toitC = pick(r, ["#5E6A92", "#52627E", "#6E5E68"]), bois = "#6E4E40";
    const volet = pick(r, ["#528468", "#8A5452", "#547292"]);

    motte(m, w * 1.0, d * 1.0, { herbes: 7 });
    fondation(m, w + .18, d + .18, "#8E8A86");
    m.peint(mur, "blocs", { e: 2.0 }).boite(0, -.02, 0, w, h, d);
    /* Chaînages d'angle & contreforts pierre */
    m.peint(quoin, "pierre");
    for (let i = 0; i < 6; i++) {
      const y = .04 + i * (h / 6.2), bx = i % 2 ? .18 : .11, bz = i % 2 ? .11 : .18;
      [-1, 1].forEach(sx => [-1, 1].forEach(sz => m.boite(sx * (w / 2 - bx / 2 + .03), y, sz * (d / 2 - bz / 2 + .03), bx, .17, bz)));
    }
    toit2Pans(m, h - .02, w, roofH, d, toitC, "tuile", mur, "blocs", bois, { lucarne: -1 });
    /* Tourelle d'escalier ronde avec toit conique en ardoise ! */
    const s = r() > .5 ? 1 : -1;
    const tx = -s * (w / 2 - .04), tz = d / 2 - .06, tr = .34, th = h + .34;
    m.peint(mur, "blocs", { e: 2.2 }).loft([[-.06, tr * 1.12, tr * 1.12, tx, tz], [.22, tr, tr, tx, tz], [th, tr, tr, tx, tz]], 12, { tours: 3 });
    m.peint(quoin, "pierre").loft([[th - .02, tr * 1.08, tr * 1.08, tx, tz], [th + .08, tr * 1.12, tr * 1.12, tx, tz]], 12);
    m.peint(toitC, "tuile", { e: 1.8 }).loft([[th + .08, tr * 1.24, tr * 1.24, tx, tz], [th + .52, tr * .55, tr * .55, tx, tz], [th + .92, 0, 0, tx, tz]], 12, { tours: 4 });
    m.peint(K.or, "metal").boule(tx, th + .95, tz, .045);
    m.peint(K.nuit).boite(tx, h * .62, tz + tr + .01, .08, .24, .03);
    /* Annexe latérale opposée */
    m.peint(mur, "blocs", { e: 2.0 }).boite(s * (w / 2 + .34), -.02, -.08, .70, .86, d * .70);
    m.dans({ x: s * (w / 2 + .34), y: 0, z: -.08, ry: Math.PI / 2 }, q => toit2Pans(q, .84, d * .70, .42, .70, toitC, "tuile", mur, "blocs", bois));
    /* Porte voûtée + lanterne murale + fenêtres 2 étages */
    m.peint(quoin, "blocs", { e: 2.4 }).boite(0, -.02, d / 2 + .16, .64, .16, .30);
    m.peint(quoin, "pierre").plaque([[-.26, .12], [.26, .12], [.26, .66], [.14, .82], [0, .88], [-.14, .82], [-.26, .66]], d / 2, d / 2 + .06);
    m.peint(bois, "bois").plaque([[-.18, .12], [.18, .12], [.18, .62], [.10, .74], [0, .79], [-.10, .74], [-.18, .62]], d / 2 + .02, d / 2 + .08);
    m.peint("#FFE394", "lueur").boite(.34, .76, d / 2 + .10, .10, .14, .10);
    [-1, 1].forEach(sx => {
      if (sx !== -s) fenetre(m, sx * w * .30, .62, d / 2 + .02, 0, .26, .30, bois, { volet, fleurs: K.jaune });
      fenetre(m, sx * w * .24, 1.12, d / 2 + .02, 0, .24, .26, bois, { volet });
    });
    m.peint(quoin, "blocs", { e: 2.4 }).boite(s * w * .24, h + .1, -d * .18, .26, roofH + .45, .26, { r: .03 });
    m.houppe(s * (w / 2 + .36), .26, d / 2 + .05, .30, .24, .28, { c: "#4C8A62", haut: "#C6E294", n: 24, t: .85 });
    caillou(m, -s * w * .45, d / 2 + .32, .09);
  }

  /* 1C. Villa en marbre méditerranéenne (podium à balustrade, colonnade cannelée, belvédère, auvent rayé, amphores, bougainvillier) */
  function maison_marbre(m, seed) {
    const r = DS.hasard(seed);
    const w = rng(r, 1.88, 2.18), d = rng(r, 1.48, 1.72), h = rng(r, 1.22, 1.42);
    const marbre = K.marbre, creme = "#E4D8C6", tuile = pick(r, ["#D86E52", "#CC6046", "#E27C5A"]);
    const volet = pick(r, ["#4E8B9E", "#5A9472", "#6A82A4"]);

    motte(m, w * .95, d * 1.04, { c: "#B8D48C", herbes: 6 });
    fondation(m, w + .32, d + .46, "#C4B8A8");
    /* Podium 2 degrés + petit escalier d'entrée */
    m.peint(creme, "blocs", { e: 2 }).boite(0, -.02, 0, w + .32, .16, d + .46);
    m.peint(marbre, "marbre").boite(0, .14, 0, w + .18, .10, d + .30);
    m.peint(marbre, "marbre").boite(0, -.02, d / 2 + .32, .74, .12, .22);
    m.peint(marbre, "marbre").boite(0, .24, -.08, w, h, d - .18);
    m.peint(creme, "marbre").boite(0, .24 + h, -.08, w + .16, .10, d - .02);
    toit2Pans(m, .24 + h + .10, w + .10, .66, d - .02, tuile, "tuile", marbre, "marbre", "#C6B6A0");
    /* Tour belvédère avec balustrade & toit 4 pans */
    const ts = r() > .5 ? 1 : -1;
    m.peint(marbre, "marbre").boite(ts * w * .28, .24 + h, -.20, .80, .78, .80);
    m.peint(creme, "marbre").boite(ts * w * .28, .24 + h + .76, -.20, .88, .08, .88);
    m.peint(tuile, "tuile", { e: 1.6 }).loft([[.24 + h + .84, .68, .68, ts * w * .28, -.20], [.24 + h + 1.28, 0, 0, ts * w * .28, -.20]], 4, { ph: Math.PI / 4, vif: 1 });
    m.peint(K.or, "metal").boule(ts * w * .28, .24 + h + 1.32, -.20, .05);
    fenetre(m, ts * w * .28, .24 + h + .42, -.20 + .41, 0, .26, .30, "#8A6A52", { volet });
    /* Colonnade dorique en façade + frise ocre + auvent rayé latéral */
    for (let i = 0; i < 4; i++) dorique(m, -w / 2 + .14 + (i / 3) * (w - .28), d / 2 + .06, h, .078, .24, 10, 2);
    m.peint(creme, "marbre").boite(0, .24 + h, d / 2 + .06, w + .16, .10, .22);
    m.dans({ x: -ts * (w / 2 + .24), y: .98, z: -.06, rz: ts * .36 }, q => q.peint(volet, "rayures", { e: 2.2 }).boite(0, 0, 0, .54, .05, .86));
    m.peint("#7A5238", "bois").boite(0, .24, d / 2 - .16, .48, .80, .06);
    [-1, 1].forEach(sx => fenetre(m, sx * w * .32, .82, d / 2 - .16, 0, .26, .34, "#8A6A52", { volet, fleurs: K.rose }));
    /* Amphores en terre cuite sur les marches + bougainvillier fleuri */
    [-1, 1].forEach(sx => m.peint("#C66A4A", "uni").dans({ x: sx * .48, y: .24, z: d / 2 + .14 }, q => q.tour([[.05, 0], [.10, .12], [.08, .24], [.04, .30], [.06, .34]], 8)));
    m.houppe(-ts * (w / 2 - .06), .24 + h - .04, d / 2 + .08, .34, .28, .30, { c: "#C44678", haut: "#FFA8CA", f: "lierre", n: 28, t: .85 });
    m.peint("#5E9A6E", "lierre", { net: 1 }).carte([-ts * (w / 2 - .06), .75, d / 2 + .14], [0, .1, 1], .38, { h: .74 });
  }

  /* 1D. Château fort (sans douve flottante sur carte ! Fondation rocheuse profonde + 4 tours machicoulis + donjon à 4 échauguettes) */
  function chateau(m, seed) {
    const r = DS.hasard(seed);
    const P = pick(r, ["#E4DED4", "#DCD8D0", "#E8E0D4"]), C = "#CFC8C4";
    const toitC = pick(r, ["#5E6A92", "#4E6892", "#6872A0"]);
    const drapeau = pick(r, [K.jaune, K.rouge, "#5A90D6"]);

    if (m._sansMotte) {
      fondation(m, 2.75, 2.45, "#9A9490");
    } else {
      m.peint("#A58C8C", "pierre").loft([[-.52, 1.45, 1.35], [-.18, 2.25, 2.10]], 16, { tours: 6 });
      m.peint(K.ciel, "eau").loft([[-.20, 2.30, 2.15], [-.08, 2.32, 2.17], [-.07, 0, 0]], 16, { plan: 1 });
    }
    const W = 2.45, D = 2.15, wallH = 1.08;
    m.peint(P, "blocs", { e: 2.2 }).boite(0, -.10, 0, W, wallH, D);
    m.peint(C, "blocs", { e: 2.2 }).boite(0, wallH - .10, 0, W + .12, .08, D + .12);
    m.peint(P);
    for (let x = -W / 2 + .22; x <= W / 2 - .22; x += .28) {
      if (Math.abs(x) > .34) m.boite(x, wallH - .02, D / 2 + .02, .14, .14, .10);
      m.boite(x, wallH - .02, -D / 2 - .02, .14, .14, .10);
    }
    for (let z = -D / 2 + .22; z <= D / 2 - .22; z += .28) {
      m.boite(W / 2 + .02, wallH - .02, z, .10, .14, .14).boite(-W / 2 - .02, wallH - .02, z, .10, .14, .14);
    }
    m.peint(P, "blocs", { e: 2.2 }).boite(0, .20, .06, W - .44, .95, .82);
    m.dans({ x: 0, y: 0, z: .06, ry: Math.PI / 2 }, q => toit2Pans(q, 1.15, .86, .52, W - .36, toitC, "tuile", P, "blocs", "#4A5474"));
    m.peint(P, "blocs", { e: 2.2 }).boite(0, .26, .24, .82, 1.04, 1.08);
    toit2Pans(m, 1.30, .86, .48, 1.12, toitC, "tuile", P, "blocs", "#4A5474");

    [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
      const tx = sx * (W / 2 + .05), tz = sz * (D / 2 + .05), tr = .36, th = wallH + .44 + (sz < 0 ? .22 : 0);
      m.peint(P, "blocs", { e: 2.4 }).loft([[-.12, tr * 1.16, tr * 1.16, tx, tz], [.20, tr, tr, tx, tz], [th, tr, tr, tx, tz]], 14, { tours: 4 });
      m.peint(C).loft([[th - .02, tr, tr, tx, tz], [th + .10, tr * 1.16, tr * 1.16, tx, tz]], 14, { ferme: 0 });
      tourne(12, (s, k) => m.peint(P).boite(tx + s * tr * 1.06, th + .02, tz + k * tr * 1.06, .06, .10, .06));
      m.peint(P, "blocs", { e: 2.4 }).loft([[th + .10, tr * 1.18, tr * 1.18, tx, tz], [th + .24, tr * 1.18, tr * 1.18, tx, tz]], 14, { tours: 4 });
      tourne(10, (s, k, a) => m.peint(P).dans({ x: tx + s * tr * 1.1, y: th + .24, z: tz + k * tr * 1.1, ry: a }, q => q.boite(0, 0, 0, .12, .12, .08)));
      m.peint(toitC, "tuile", { e: 1.8 }).loft([[th + .24, tr * .98, tr * .98, tx, tz], [th + .66, tr * .48, tr * .48, tx, tz], [th + 1.06, 0, 0, tx, tz]], 12, { tours: 4 });
      m.peint(K.nuit); [[-.4, .75], [.35, .95]].forEach(([a, y]) => m.dans({ x: tx, y, z: tz, ry: a }, q => q.boite(0, 0, tr + .01, .06, .22, .03)));
      m.peint(K.bois).membre([[tx, th + 1.02, tz, .018], [tx, th + 1.40, tz, .014]], 5);
      m.peint(drapeau, "uni", { vent: .35 }).plaque([[tx + .01, th + 1.16], [tx + .32, th + 1.21], [tx + .25, th + 1.28], [tx + .32, th + 1.35], [tx + .01, th + 1.38]], tz - .01, tz + .01);
    }));

    const kW = 1.08, kH = 2.18, kz = -.48;
    m.peint(P, "blocs", { e: 2.2 }).boite(0, .10, kz, kW, kH, kW);
    m.peint(C, "blocs", { e: 2.2 }).boite(0, .10 + kH, kz, kW + .16, .14, kW + .16);
    m.peint(toitC, "tuile", { e: 1.6 }).loft([[.24 + kH, .84, .84, 0, kz], [.24 + kH + .96, 0, 0, 0, kz]], 4, { ph: Math.PI / 4, vif: 1, tours: 4 });
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
      const ex = sx * (kW / 2 + .04), ez = kz + sz * (kW / 2 + .04);
      m.peint(P, "blocs", { e: 2.6 }).loft([[kH - .12, .11, .11, ex, ez], [kH + .28, .15, .15, ex, ez]], 8, { tours: 2 });
      m.peint(toitC, "tuile", { e: 2 }).loft([[kH + .28, .19, .19, ex, ez], [kH + .66, 0, 0, ex, ez]], 8);
    }));
    fenetre(m, 0, kH - .24, kz + kW / 2 + .02, 0, .20, .28, "#4A4448");

    m.peint(C).plaque([[-.28, -.08], [.28, -.08], [.28, .44], [.14, .64], [0, .72], [-.14, .64], [-.28, .44]], D / 2, D / 2 + .06);
    m.peint(K.nuit).plaque([[-.20, -.08], [.20, -.08], [.20, .42], [.10, .56], [0, .62], [-.10, .56], [-.20, .42]], D / 2 + .02, D / 2 + .08);
    m.peint(K.bois, "bois", { e: 2 }).boite(0, -.08, D / 2 + .56, .42, .06, 1.05);
    m.peint(K.nuit);
    [-1, 1].forEach(s => m.membre([[s * .18, -.02, D / 2 + 1.02, .013], [s * .19, .50, D / 2 + .08, .013]], 4));
  }

  /* 1E. Palais royal (fondation profonde, façade marbre, coupoles turquoise nervurées or, grand escalier, topiaires) */
  function palais(m, seed) {
    const r = DS.hasard(seed);
    const W = 2.9, D = 1.6, H = 1.35;
    const coupole = pick(r, ["#488EA0", "#547AA8", "#7C64A4"]);

    motte(m, 2.15, 1.55, { c: "#B2D28A", herbes: 6 });
    fondation(m, W + .34, D + .34, "#C6BEB2");
    m.peint("#E6DAC6", "blocs", { e: 2 }).boite(0, -.02, 0, W + .32, .26, D + .32);
    for (let s = 0; s < 3; s++) m.peint(K.marbre, "marbre").boite(0, -.02 + s * .08, D / 2 + .18 + (2 - s) * .13, 1.25 - s * .08, .08, .16);
    m.peint(K.marbre, "marbre").boite(0, .24, 0, W, H, D);
    [-1, 1].forEach(sx => {
      const ax = sx * (W / 2 - .36);
      m.peint(K.marbre, "marbre").boite(ax, .24, .12, .76, H + .14, D + .18);
      m.peint("#E6DAC6", "marbre").boite(ax, .24 + H + .14, .12, .84, .09, D + .26);
      m.peint(coupole, "tuile", { e: 1.6 }).loft([[.24 + H + .23, .36, .36, ax, .12], [.24 + H + .42, .34, .34, ax, .12], [.24 + H + .62, .22, .22, ax, .12], [.24 + H + .74, 0, 0, ax, .12]], 14, { tours: 4 });
      m.peint(K.or, "metal").tour([[.03, .24 + H + .72], [.01, .24 + H + .96]], 6);
    });
    m.peint(K.or, "metal").boite(0, .24 + H, 0, W + .14, .09, D + .14);
    m.peint(K.marbre, "cannelure").tour([[.62, .24 + H + .09], [.60, .24 + H + .48]], 16, { tours: 5 });
    m.peint(coupole, "tuile", { e: 1.5 }).tour([[.62, .24 + H + .48], [.60, .24 + H + .72], [.46, .24 + H + .98], [.22, .24 + H + 1.20], [0, .24 + H + 1.32]], 16, { tours: 5 });
    m.peint(K.or, "metal").tour([[.11, .24 + H + 1.30], [.10, .24 + H + 1.46], [.03, .24 + H + 1.50], [.01, .24 + H + 1.78]], 8);
    for (let i = 0; i < 4; i++) dorique(m, -.50 + i * .333, D / 2 + .18, H - .04, .065, .24, 10, 2);
    m.peint("#B8505E", "uni").plaque([[-.66, .24 + H + .04], [.66, .24 + H + .04], [0, .24 + H + .42]], D / 2 - .06, D / 2 + .26);
    m.peint(K.or, "metal").boule(0, .24 + H + .48, D / 2 + .26, .07, .09, .05, 8);
    [-1.12, -.68, .68, 1.12].forEach(fx => {
      const zf = Math.abs(fx) > .9 ? D / 2 + .22 : D / 2 + .02;
      fenetre(m, fx, .72, zf, 0, .24, .34, K.or);
      fenetre(m, fx, 1.22, zf, 0, .22, .30, K.or);
    });
    m.peint("#6E4A36", "bois").boite(0, .24, D / 2 + .02, .48, .82, .06);
    [-1, 1].forEach(sx => {
      m.peint("#E6DAC6", "blocs", { e: 2.4 }).boite(sx * .82, -.02, D / 2 + .46, .24, .26, .24);
      m.houppe(sx * .82, .42, D / 2 + .46, .22, .22, .22, { c: "#4C8A62", haut: "#C6E294", n: 20, t: .8 });
    });
  }

  /* 1F. Temple antique polychrome (niveau Galerie Claude : fondation profonde, péristyle 4×6, triglyphes bleus, 5 statues au fronton, acrotères or, 2 braseros) */
  function temple(m, seed) {
    const r = DS.hasard(seed);
    const frise = pick(r, ["#6E93C4", "#A44C52", "#4E8A78"]);
    const toitC = pick(r, ["#C66852", "#8C7DB4", "#D07450"]);

    motte(m, 1.95, 2.55, { herbes: 6 });
    fondation(m, 2.65, 3.75, "#C8C0B4");
    m.peint("#E6E0D5", "blocs", { e: 1.8 });
    [[2.55, 3.65, -.02], [2.40, 3.50, .08], [2.25, 3.35, .18]].forEach(([l, p, y]) => m.boite(0, y, 0, l, .10, p));
    m.peint("#D8D0C8", "blocs", { e: 1.8 }).boite(0, .28, 0, 1.28, 1.12, 2.28);
    m.peint(K.nuit).boite(0, .28, 1.15, .42, .80, .04);
    m.peint(K.or, "metal").boite(0, .28, 1.17, .34, .72, .03);
    for (let i = 0; i < 4; i++) [-1.52, 1.52].forEach(z => dorique(m, -.94 + i * .626, z, 1.14, .11, .28, 12, 3));
    for (let i = 1; i < 6; i++) [-.94, .94].forEach(x => dorique(m, x, -1.52 + i * .506, 1.14, .11, .28, 12, 3));
    m.peint(K.marbre, "marbre").boite(0, 1.42, 0, 2.22, .13, 3.34);
    m.peint("#F4EFE6").boite(0, 1.55, 0, 2.18, .15, 3.30);
    m.peint(frise);
    for (let i = 0; i < 9; i++) [-1, 1].forEach(s => m.boite(-.96 + i * .24, 1.55, s * 1.66, .09, .15, .04));
    for (let i = 0; i < 13; i++) [-1, 1].forEach(s => m.boite(s * 1.10, 1.55, -1.50 + i * .25, .04, .15, .09));
    m.peint(K.marbre, "marbre").boite(0, 1.70, 0, 2.42, .06, 3.58);
    toit2Pans(m, 1.76, 2.26, .58, 3.44, toitC, "tuile", "#B8505E", "uni", K.marbre);
    /* 5 statues sculptées en relief dans les 2 frontons (comme le Temple DS de Claude !) */
    m.peint(K.marbre);
    [[0, .28, .16], [-.30, .19, .10], [.30, .19, .10], [-.56, .12, .08], [.56, .12, .08]].forEach(([x, h, w]) => [1, -1].forEach(s => {
      m.loft([[1.76, w * .5, .04, x, s * 1.73], [1.76 + h * .7, w * .4, .04, x, s * 1.73], [1.76 + h * .8, w * .2, .03, x, s * 1.73]], 6)
       .boule(x, 1.76 + h, s * 1.73, w * .26, w * .30, .04, 6);
    }));
    /* 3 Acrotères dorés sur chaque pignon + 2 braseros enflammés */
    m.peint(K.or, "metal");
    [-1, 1].forEach(s => {
      m.boule(0, 2.48, s * 1.88, .09, .12, .06, 8);
      [-1, 1].forEach(e => m.boule(e * 1.24, 1.86, s * 1.88, .06, .08, .05, 6));
    });
    [-1, 1].forEach(sx => {
      m.dans({ x: sx * .74, y: 0, z: 2.02 }, q => {
        q.peint("#7E7874", "pierre").tour([[.12, -.02], [.08, .38], [.15, .48]], 8);
        q.peint("#FFAC42", "lueur").boule(0, .58, 0, .09, .15, .09, 6);
      });
    });
  }

  /* 1G. Cathédrale Gothique (inspirée de gothic-world : rosace lumineuse, 2 flèches, arcs-boutants, 3 portails ogivaux) */
  function cathedrale(m, seed) {
    const r = DS.hasard(seed);
    const P = pick(r, ["#DFD9CE", "#D4D2D6", "#E4DDD0"]), C = "#B8B2AE";
    const toitC = pick(r, ["#485478", "#3E4C68", "#585272"]);
    const vitrail = pick(r, ["#68B8F2", "#E46A92", "#F2C654"]);

    motte(m, 2.35, 2.75, { herbes: 6 });
    fondation(m, 2.75, 3.65, "#9C9692");
    /* Parvis à 3 marches */
    m.peint(C, "blocs", { e: 2 }).boite(0, -.02, .12, 2.68, .18, 3.55);
    m.peint(P, "blocs", { e: 2 }).boite(0, .14, 1.88, 1.48, .10, .38);
    /* Nef centrale + transept */
    m.peint(P, "blocs", { e: 2.2 }).boite(0, .16, -.10, 1.38, 1.56, 2.85);
    m.peint(P, "blocs", { e: 2.2 }).boite(0, .16, -.22, 2.32, 1.28, .88);
    /* Toits pentus en ardoise + flèche de croisée dorée */
    toit2Pans(m, 1.72, 1.44, .76, 2.90, toitC, "tuile", P, "blocs", "#3C445E");
    m.dans({ x: 0, y: 0, z: -.22, ry: Math.PI / 2 }, q => toit2Pans(q, 1.44, .92, .56, 2.36, toitC, "tuile", P, "blocs", "#3C445E"));
    m.peint(toitC, "metal").loft([[2.35, .14, .14, 0, -.22], [3.35, 0, 0, 0, -.22]], 6, { vif: 1 });
    m.peint(K.or, "metal").boule(0, 3.38, -.22, .055);
    /* 2 Tours de façade avec clochetons, pinacles & hautes flèches aiguës */
    [-1, 1].forEach(sx => {
      const tx = sx * .76, tz = 1.18;
      m.peint(P, "blocs", { e: 2.2 }).boite(tx, .16, tz, .68, 2.24, .68);
      m.peint(C, "pierre").boite(tx, 1.28, tz, .74, .08, .74).boite(tx, 2.36, tz, .76, .10, .76);
      m.peint(K.nuit).boite(tx, 1.62, tz + .35, .20, .44, .04).boite(tx, 1.62, tz - .35, .20, .44, .04);
      m.peint(toitC, "tuile", { e: 1.8 }).loft([[2.46, .42, .42, tx, tz], [3.15, .18, .18, tx, tz], [3.75, 0, 0, tx, tz]], 8, { vif: 1, tours: 4 });
      m.peint(K.or, "metal").boule(tx, 3.78, tz, .05);
      /* 4 pinacles d'angle */
      [-1, 1].forEach(ax => [-1, 1].forEach(az => m.peint(P, "pierre").loft([[2.44, .07, .07, tx + ax * .30, tz + az * .30], [2.78, 0, 0, tx + ax * .30, tz + az * .30]], 4, { vif: 1 })));
    });
    /* 3 Portails gothiques ogivaux + Grande Rosace vitrail lumineuse ! */
    [0, -.76, .76].forEach((px, i) => {
      const pw = i === 0 ? .32 : .20, ph = i === 0 ? .76 : .52;
      m.peint(C, "pierre").plaque([[-pw - .06, .16], [pw + .06, .16], [pw + .06, .16 + ph * .7], [0, .16 + ph + .18], [-pw - .06, .16 + ph * .7]], 1.48, 1.56);
      m.peint(K.nuit).plaque([[-pw, .16], [pw, .16], [pw, .16 + ph * .66], [0, .16 + ph + .08], [-pw, .16 + ph * .66]], 1.52, 1.58);
    });
    m.dans({ x: 0, y: 1.46, z: 1.50, rx: Math.PI / 2 }, q => {
      q.peint(C, "pierre").tour([[.38, -.04], [.38, .05]], 14);
      q.peint(vitrail, "lueur").tour([[.30, .02], [.30, .06], [0, .06]], 12);
    });
    /* Arcs-boutants (flying buttresses) le long de la nef */
    [-1, 1].forEach(sx => {
      [-.85, .30].forEach(bz => {
        m.peint(P, "blocs", { e: 2.4 }).boite(sx * 1.06, .16, bz, .22, 1.24, .22);
        m.peint(P, "pierre").loft([[1.40, .11, .11, sx * 1.06, bz], [1.66, 0, 0, sx * 1.06, bz]], 4, { vif: 1 });
        m.peint(C, "pierre").dans({ x: sx * .86, y: 1.24, z: bz, rz: sx * .58 }, q => q.boite(0, 0, 0, .52, .12, .14));
      });
    });
  }

  /* 1H. Phare portuaire & Maison du Gardien (inspiré du Harbor de gothic-world) */
  function phare(m, seed) {
    const r = DS.hasard(seed);
    const bande = pick(r, ["#C84C44", "#3E6E94", "#D47A42"]);
    const toitC = pick(r, ["#C66852", "#4E6888"]);

    motte(m, 1.45, 1.35, { c: "#B8CE88", herbes: 5 });
    fondation(m, 1.85, 1.65, "#8E8A86");
    /* Tour conique rayée du phare */
    const segs = 5;
    for (let i = 0; i < segs; i++) {
      const y0 = -.02 + i * .52, y1 = y0 + .52;
      const r0 = .54 - i * .042, r1 = .54 - (i + 1) * .042;
      m.peint(i % 2 ? bande : "#F4EFE6", "blocs", { e: 2 }).loft([[y0, r0, r0, -.28, 0], [y1, r1, r1, -.28, 0]], 12, { tours: 4 });
    }
    /* Galerie en encorbellement + garde-corps + lanterne lumineuse + dôme cuivre */
    const topY = -.02 + segs * .52;
    m.peint("#CFC8BE", "pierre").loft([[topY - .04, .34, .34, -.28, 0], [topY + .10, .48, .48, -.28, 0], [topY + .18, .48, .48, -.28, 0]], 12);
    m.peint("#3E424E", "metal").loft([[topY + .28, .46, .46, -.28, 0], [topY + .33, .46, .46, -.28, 0]], 12, { ferme: 0 });
    m.peint("#FFF0A0", "lueur").loft([[topY + .18, .28, .28, -.28, 0], [topY + .64, .28, .28, -.28, 0]], 10);
    tourne(6, (s, k) => m.peint("#3E424E", "metal").boite(-.28 + s * .30, topY + .18, k * .30, .04, .48, .04));
    m.peint("#528E80", "metal").loft([[topY + .64, .34, .34, -.28, 0], [topY + .88, .18, .18, -.28, 0], [topY + 1.06, 0, 0, -.28, 0]], 10);
    m.peint(K.or, "metal").boule(-.28, topY + 1.09, 0, .05);
    /* Maisonnette du gardien accolée */
    m.peint("#F2ECE2", "papier").boite(.46, -.02, .06, 1.05, .86, .96);
    m.dans({ x: .46, y: 0, z: .06 }, q => toit2Pans(q, .84, 1.08, .54, 1.00, toitC, "tuile", "#F2ECE2", "papier", "#6E4E3E"));
    fenetre(m, .46, .44, .56, 0, .28, .32, "#6E4E3E", { volet: bande });
    m.peint("#6E4E3E", "bois").boite(-.28, -.02, .52, .30, .58, .08);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ARBRES (6 essences — tronc membre + houppes DS cœur sombre + cartes 64×64)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 2A. Chêne feuillu (style Grand arbre rond DS) */
  function arbre_chene(m, seed) {
    const r = DS.hasard(seed);
    const h = rng(r, 1.15, 1.38), bark = pick(r, [K.bois, "#7C5E54", "#927064"]);
    const c = pick(r, ["#4C8A62", "#46865A", "#568C58"]), haut = pick(r, ["#D3E892", "#DCF09A", "#C8E68E"]);

    motte(m, 1.12, 1.12, { herbes: 6 });
    m.peint(bark, "ecorce", { e: 1.15 })
      .membre([[0, -.06, 0, .34], [rng(r,-.06,.06), .22, rng(r,-.06,.06), .21], [rng(r,-.08,.08), .68, rng(r,-.08,.08), .17], [0, h, 0, .14]], 9)
      .membre([[.02, h * .64, 0, .11], [.36, h * .92, .12, .08], [.54, h * 1.12, .14, .05]], 7)
      .membre([[0, h * .70, 0, .10], [-.32, h * .96, .14, .07], [-.50, h * 1.12, .20, .05]], 7);
    tourne(5, (s, k) => m.membre([[s * .42, -.02, k * .42, .05], [s * .20, .08, k * .20, .09], [0, .28, 0, .10]], 5), .3);

    const O = { c, haut, f: "feuillage", t: .74 };
    m.houppe(0, h + .52, 0, .74, .58, .70, { ...O, n: 56, g: seed })
      .houppe(-.56, h + .28, .20, .48, .38, .44, { ...O, n: 36, g: seed + 2 })
      .houppe(.58, h + .32, .14, .48, .38, .44, { ...O, n: 36, g: seed + 3 })
      .houppe(.08, h + .96, -.04, .52, .38, .46, { ...O, n: 40, g: seed + 4 })
      .houppe(.02, h + .22, .52, .38, .28, .34, { ...O, n: 26, g: seed + 5 });
    fleur(m, .66, .06, .42, K.papier); fleur(m, .50, .06, .60, K.rose, .85); caillou(m, -.64, .46, .09);
  }

  /* 2B. Sapin conifère (style Cyprès/Sapin DS : cône sombre intérieur + 12 étages d'aiguilles denses) */
  function arbre_sapin(m, seed) {
    const r = DS.hasard(seed);
    const totalH = rng(r, 2.85, 3.25);
    motte(m, .95, .95, { c: "#8BB87E", herbes: 5 });
    m.peint(K.bois, "ecorce").membre([[0, -.05, 0, .18], [0, .25, 0, .13], [0, .60, 0, .11]], 8);
    /* Cône sombre intérieur pour zéro trou */
    m.peint("#1E4C46").tour([[0, .42], [.58, .55], [.48, 1.15], [.36, 1.80], [.20, 2.45], [.06, totalH - .18], [0, totalH]], 9);
    const tiers = 12;
    for (let j = 0; j < tiers; j++) {
      const t = j / (tiers - 1), y = .52 + t * (totalH - .68);
      const rad = (.72 * (1 - t * .86) + .06), n = j > 9 ? 4 : Math.max(5, Math.round(10 - t * 4));
      tourne(n, (s, k) => {
        const q = Math.min(1, t * .72 + r() * .28);
        m.peint("#2C6A5C", "aiguilles", { vent: .22 });
        m.c = [.16, .38, .35].map((v, z) => v + ([.52, .78, .48][z] - v) * q);
        m.carte([s * rad, y, k * rad], [s, .45, k], .66 - t * .32, { h: .64 - t * .28, o: [0, y - .15, 0], spin: (r() - .5) * .6 });
      }, j % 2 * .5);
    }
    caillou(m, .52, .34, .09);
  }

  /* 2C. Cerisier Sakura (tronc sombre sinueux + houppes roses fleurs + pétales au sol) */
  function arbre_cerisier(m, seed) {
    const r = DS.hasard(seed);
    const h = rng(r, 1.18, 1.40);
    motte(m, 1.08, 1.08, { c: "#9CC884", herbes: 5 });
    m.peint("#5A424E", "ecorce", { e: 1.2 })
      .membre([[-.12, -.05, 0, .26], [.02, .30, .04, .18], [.12, .72, -.02, .14], [.04, h, 0, .10]], 9)
      .membre([[.06, h * .65, 0, .09], [.48, h * 1.05, .14, .05]], 7)
      .membre([[.02, h * .72, 0, .08], [-.44, h * 1.02, .18, .05]], 7);
    const O = { c: "#DF78A2", haut: "#FFEAF2", f: "feuillage", t: .76 };
    m.houppe(0, h + .48, 0, .70, .48, .66, { ...O, n: 52, g: seed })
      .houppe(-.54, h + .26, .22, .48, .34, .44, { ...O, n: 34, g: seed + 2 })
      .houppe(.56, h + .30, .10, .46, .34, .42, { ...O, n: 34, g: seed + 3 })
      .houppe(.06, h + .86, -.06, .48, .34, .44, { ...O, n: 36, g: seed + 4 });
    for (let i = 0; i < 8; i++) {
      const a = r() * TAU, d = rng(r, .35, .86);
      fleur(m, Math.cos(a) * d, .05, Math.sin(a) * d, i % 2 ? "#FFB6D0" : "#FFF0F6", .75);
    }
  }

  /* 2D. Palmier tropical (style exact Palmier DS : motte sable + tronc stipe courbé + 3 étages de palmes arquées) */
  function arbre_palmier(m, seed) {
    const r = DS.hasard(seed);
    const bend = rng(r, .24, .42), dir = r() * TAU, dx = Math.cos(dir), dz = Math.sin(dir);
    motte(m, .95, .95, { c: K.sable, t: "sable", sol: "#CDB9A8", herbes: 3 });
    m.peint("#B79A8C", "stipe", { e: 1.0 }).membre([
      [-dx * .16, -.05, -dz * .16, .21],
      [-dx * .10, .25, -dz * .10, .145],
      [0, .82, 0, .118],
      [dx * bend * .6, 1.42, dz * bend * .6, .105],
      [dx * bend, 1.96, dz * bend, .10],
      [dx * bend * 1.1, 2.08, dz * bend * 1.1, .12]
    ], 9);
    const O = [dx * bend * 1.1, 2.10, dz * bend * 1.1];
    const palmes = (orig, n, { L = 1.15, h = .3, w = .24, c = "#5FA36C", d = 0, bas = .75 }) =>
      tourne(n, (s, k, a, i) => {
        const l = L * (.88 + (i % 3) * .09);
        const P = [0, 1, 2, 3, 4].map(j => { const t = j / 4; return [t * l, h * Math.sin(t * 2.1) * 1.2 - bas * t * t * (.8 + (i % 2) * .3)]; });
        const S = (j, e) => { const [rad, y] = P[j], b = w * [.22, .9, 1.1, 1, .7][j] * e; return [orig[0] + s * rad + k * b, orig[1] + y - Math.abs(e) * .1, orig[2] + k * rad - s * b]; };
        m.peint(c, "palme", { vent: .5, net: 1 }); m.g++; m.nn = null;
        for (let j = 0; j < 4; j++) [[-1, 0], [0, 1]].forEach(([e, f]) => {
          const u = [[(e + 1) / 2, j / 4], [(f + 1) / 2, j / 4], [(f + 1) / 2, (j + 1) / 4], [(e + 1) / 2, (j + 1) / 4]].map(v => [.01 + v[0] * .98, .01 + v[1] * .97]);
          m.quad(S(j, e), S(j, f), S(j + 1, f), S(j + 1, e), u).quad(S(j, f), S(j, e), S(j + 1, e), S(j + 1, f), [u[1], u[0], u[3], u[2]]);
        });
      }, d);
    palmes(O, 7, { L: 1.18, h: .26, c: "#4A8E68", bas: .95 });
    palmes([O[0], O[1] + .04, O[2]], 6, { L: 1.04, h: .50, c: "#7DBB72", d: .5, bas: .55 });
    palmes([O[0], O[1] + .04, O[2]], 5, { L: .82, h: .60, c: "#A9D682", d: .3, bas: .30, w: .20 });
    m.peint("#8E5A78");
    tourne(5, (s, k) => m.boule(O[0] + s * .14, O[1] - .16, O[2] + k * .14, .072, .08, .072, 7));
    caillou(m, .50, .40, .11, "#D9CBBE");
  }

  /* 2E. Saule pleureur (tronc noueux + houppe saule + rideaux courbés de lierre/feuilles) */
  function arbre_saule(m, seed) {
    const r = DS.hasard(seed);
    const h = rng(r, 1.32, 1.54);
    motte(m, 1.12, 1.12, { c: "#92C282", herbes: 7 });
    m.peint("#7E7066", "ecorce", { e: 1.2 }).membre([[0, -.06, 0, .32], [.06, .35, .04, .22], [-.04, .85, 0, .18], [.04, h, 0, .14]], 9);
    const O = { c: "#548C68", haut: "#C6E49A", f: "olivier", t: .78 };
    m.houppe(0, h + .46, 0, .82, .52, .78, { ...O, n: 56, g: seed })
      .houppe(-.45, h + .32, .25, .44, .34, .42, { ...O, n: 28, g: seed + 2 })
      .houppe(.46, h + .30, -.18, .44, .34, .42, { ...O, n: 28, g: seed + 3 });
    /* 14 cascades de lianes autour de la couronne */
    tourne(14, (s, k, a, i) => {
      const rad = .72 + (i % 3) * .08, y0 = h + .42, len = 1.18 + (i % 2) * .22;
      m.peint(i % 2 ? "#68A672" : "#86C27C", "lierre", { vent: .55, net: 1 });
      m.carte([s * rad, y0 - len * .48, k * rad], [s, .12, k], .48, { h: len, o: [0, y0 - .3, 0], spin: (r() - .5) * .25 });
    }, .2);
  }

  /* 2F. Bouleau doré (tronc blanc à stries noires + houppes jaune-doré lumineuses) */
  function arbre_bouleau(m, seed) {
    const r = DS.hasard(seed);
    const h = rng(r, 1.85, 2.15);
    motte(m, 1.0, 1.0, { c: "#B8CE7E", herbes: 6 });
    m.peint("#F2EEE6", "ecorce", { e: 1.0 }).membre([[0, -.05, 0, .18], [.05, .55, .03, .13], [-.03, 1.25, 0, .10], [.02, h, 0, .07]], 8);
    m.peint(K.encre, "uni", { net: 1 });
    for (let i = 0; i < 6; i++) m.loft([[.26 + i * .26, .14 - i * .012, .14 - i * .012], [.31 + i * .26, .138 - i * .012, .138 - i * .012]], 8, { ferme: 0 });
    const O = { c: "#A8B844", haut: "#FBE67C", f: "olivier", t: .72 };
    m.houppe(0, h + .32, 0, .62, .48, .58, { ...O, n: 46, g: seed })
      .houppe(-.38, h - .06, .20, .42, .34, .40, { ...O, n: 28, g: seed + 2 })
      .houppe(.40, h - .12, -.16, .42, .34, .40, { ...O, n: 28, g: seed + 3 })
      .houppe(.04, h + .72, .02, .42, .34, .40, { ...O, n: 30, g: seed + 4 });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. BUISSONS & PLANTES (5 types — style Buisson DS : houppes + fleurs/baies/roseaux)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 3A. Buisson sauvage */
  function buisson_rond(m, seed) {
    const r = DS.hasard(seed);
    motte(m, .92, .92, { herbes: 6 });
    const O = { c: pick(r, ["#488C62", "#4E9266", "#3E845C"]), haut: "#C6E492", f: "feuillage", t: .88, vent: .25 };
    m.houppe(-.24, .34, .04, .44, .36, .40, { ...O, n: 36, g: seed })
      .houppe(.30, .28, .10, .36, .29, .34, { ...O, n: 28, g: seed + 2 })
      .houppe(.02, .56, -.10, .36, .30, .34, { ...O, n: 28, g: seed + 3 });
    caillou(m, -.58, .44, .08);
  }

  /* 3B. Buisson à baies */
  function buisson_baies(m, seed) {
    const r = DS.hasard(seed);
    const baie = pick(r, ["#D83E4C", "#4E68D8", "#EE8C34"]);
    motte(m, .92, .92, { herbes: 5 });
    const O = { c: "#3E825A", haut: "#B2DC86", f: "feuillage", t: .88, vent: .22 };
    m.houppe(-.22, .34, 0, .42, .34, .38, { ...O, n: 34, g: seed })
      .houppe(.30, .28, .10, .34, .28, .32, { ...O, n: 26, g: seed + 2 })
      .houppe(.02, .54, -.08, .34, .28, .32, { ...O, n: 26, g: seed + 3 });
    m.peint(baie, "uni", { net: 1 });
    [[-.48, .46, .32], [-.14, .44, .44], [.32, .48, .40], [.12, .78, .14], [-.34, .68, .10], [.54, .34, .28], [-.54, .28, .28], [.04, .26, .48]].forEach(([x, y, z]) => {
      tourne(3, (s, k) => m.boule(x + s * .045, y + (k > 0 ? .03 : 0), z + k * .045, .036, .036, .036, 5));
    });
  }

  /* 3C. Buisson fleuri (exactement le Buisson à fleurs DS avec graine aléatoire !) */
  function buisson_fleurs(m, seed) {
    const r = DS.hasard(seed);
    const pal = pick(r, [[K.rose, K.papier, "#C9A6EE"], ["#78B8F8", K.papier, K.jaune], ["#F69868", K.jaune, K.papier]]);
    motte(m, .92, .92, { herbes: 5 });
    const O = { c: "#4C8F66", haut: "#BFE08E", f: "feuillage", t: .90, vent: .2 };
    m.houppe(-.24, .32, 0, .42, .34, .38, { ...O, n: 34, g: seed })
      .houppe(.32, .26, .10, .34, .27, .32, { ...O, n: 28, g: seed + 2 })
      .houppe(.03, .54, -.10, .34, .27, .32, { ...O, n: 28, g: seed + 3 });
    [[-.5, .5, .28, 0], [-.16, .46, .46, 1], [.32, .5, .42, 0], [.14, .84, .1, 2], [-.36, .72, .06, 1], [.62, .34, .3, 1], [-.62, .26, .32, 2], [.04, .24, .52, 0], [-.05, .8, -.3, 0], [.5, .54, -.1, 2]].forEach(([x, y, z, i]) => {
      m.dans({ x, y, z, rx: 1.1 * Math.sign(z || 1) * Math.min(1, Math.abs(z) * 2.4), rz: -x * 1.2 }, q => fleur(q, 0, .02, 0, pal[i], 1.3));
    });
  }

  /* 3D. Haie taillée de jardin */
  function buisson_haie(m, seed) {
    motte(m, 1.35, .85, { herbes: 4 });
    m.peint("#D8D2C6", "blocs", { e: 2.2 }).boite(0, -.02, 0, 1.88, .18, .66);
    const O = { c: "#44865E", haut: "#B8DC8A", f: "feuillage", t: .78, vent: .15 };
    for (let i = -2; i <= 2; i++) m.houppe(i * .38, .44, 0, .30, .34, .28, { ...O, n: 24, g: seed + i * 7 });
    fleur(m, -.64, .80, .24, K.rose, 1.1); fleur(m, .58, .78, .26, K.papier, 1.1);
  }

  /* 3E. Fougère, Roseaux à massette & Lotus */
  function buisson_fougere(m, seed) {
    const r = DS.hasard(seed);
    motte(m, .95, .95, { c: "#88BE7E", herbes: 8 });
    /* Frondes courbées de fougère (palme courbée) */
    tourne(8, (s, k, a, i) => {
      const l = .74 + (i % 3) * .08;
      const P = [0, 1, 2, 3].map(j => { const t = j / 3; return [t * l, .44 * Math.sin(t * 2.2) - .24 * t * t]; });
      const S = (j, e) => { const [rad, y] = P[j], b = .18 * [.25, .95, 1, .55][j] * e; return [s * rad + k * b, .04 + y, k * rad - s * b]; };
      m.peint(i % 2 ? "#4C9460" : "#68AD6E", "palme", { vent: .45, net: 1 }); m.g++; m.nn = null;
      for (let j = 0; j < 3; j++) [[-1, 0], [0, 1]].forEach(([e, f]) => {
        const u = [[(e + 1) / 2, j / 3], [(f + 1) / 2, j / 3], [(f + 1) / 2, (j + 1) / 3], [(e + 1) / 2, (j + 1) / 3]].map(v => [.01 + v[0] * .98, .01 + v[1] * .97]);
        m.quad(S(j, e), S(j, f), S(j + 1, f), S(j + 1, e), u).quad(S(j, f), S(j, e), S(j + 1, e), S(j + 1, f), [u[1], u[0], u[3], u[2]]);
      });
    }, .2);
    /* 4 Roseaux à massette brune */
    tourne(4, (s, k, a, i) => {
      const rh = .95 + (i % 2) * .24;
      m.peint("#5E9656", "uni").membre([[s * .16, 0, k * .16, .022], [s * .22, rh, k * .22, .016]], 6);
      m.peint("#6E4432", "poil").membre([[s * .21, rh * .70, k * .21, .044], [s * .22, rh * .92, k * .22, .042]], 7);
    }, .45);
    /* 2 Lotus roses */
    fleur(m, .28, .10, .34, K.rose, 2.2);
    fleur(m, -.26, .09, .30, "#FFC2D8", 1.8);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. PIERRES & ROCHERS (5 types — VRAIES formes anguleuses facettées stylisées, zéro patate ronde !)
     ═══════════════════════════════════════════════════════════════════════ */

  /* Helper bloc rocheux anguleux biseauté (5-6 faces vives, inclinaison géologique) */
  const blocRoche = (m, x, y, z, rx, ry, rz, h, col, haut, seg = 5, ph = 0) => {
    m.dans({ x, y, z, rx: rx * .12, ry: ph, rz: rz * .10 }, q => {
      q.peint(col, "falaise", { haut, e: 1.1 }).loft([
        [-.14, rx * 1.08, rz * 1.05],
        [h * .28, rx * 1.14, rz * 1.08, rx * .06, -rz * .04],
        [h * .72, rx * .84, rz * .78, -rx * .08, rz * .05],
        [h * .94, rx * .46, rz * .40, -rx * .12, rz * .02],
        [h, 0, 0, -rx * .12, rz * .02]
      ], seg, { vif: 1, plan: 1, ph });
    });
  };

  /* 4A. Rochers facettés & mousse (3 blocs anguleux imbriqués + gradins mousse + lierre + champignons) */
  function pierre_mousse(m, seed) {
    const r = DS.hasard(seed);
    const base = pick(r, ["#8C909A", "#9A9692", "#7E8694"]);
    const clair = pick(r, ["#D8D6D0", "#E2DCD2", "#CED2D8"]);
    /* 3 masses rocheuses anguleuses imbriquées à angles vifs */
    blocRoche(m, -.12, 0, -.06, rng(r, .68, .82), 0, rng(r, .54, .66), rng(r, 1.05, 1.25), base, clair, 5, .2);
    blocRoche(m, .48, 0, .24, rng(r, .44, .54), 0, rng(r, .38, .48), rng(r, .62, .78), "#7A7E88", clair, 5, 1.1);
    blocRoche(m, -.56, 0, .34, rng(r, .32, .42), 0, rng(r, .28, .36), rng(r, .46, .58), "#9A9894", clair, 6, 2.3);
    /* Dalle de mousse anguleuse posée sur le sommet du grand bloc + lierre retombant */
    m.peint("#72AE62", "herbe", { haut: "#B6DC84" }).loft([
      [.88, .54, .44, -.16, -.04], [.98, .44, .36, -.18, -.03], [1.08, .20, .16, -.18, -.03], [1.11, 0, 0, -.18, -.03]
    ], 5, { vif: 1, plan: 1, ph: .2 });
    m.peint("#629E5E", "lierre", { net: 1 });
    [[-.36, .64, .36, .34], [.06, .56, .48, .38], [.44, .46, .46, .30]].forEach(([x, y, z, s], i) =>
      m.carte([x, y, z], [x * .8, .3, z], s * 1.2, { spin: i * 1.1, o: [x * .4, y - .2, z * .4] })
    );
    /* Petits champignons rouges au pied */
    [[.24, .58, 1], [.34, .64, .75]].forEach(([x, z, s]) => {
      m.peint("#EFE8DC", "uni").tour([[.03 * s, 0], [.022 * s, .11 * s]], 6);
      m.peint("#D4544C", "uni").tour([[.08 * s, .10 * s], [.06 * s, .16 * s], [0, .18 * s]], 7);
    });
    brins(m, -.48, .66, .75); brins(m, .72, .06, .7);
  }

  /* 4B. Cairn & Dalles de rivière (dalles plates empilées en équilibre + pierres anguleuses, fini les œufs lisses !) */
  function pierre_galets(m, seed) {
    const r = DS.hasard(seed);
    motte(m, .98, .92, { c: "#E4D8BE", t: "sable", sol: "#9C928C", herbes: 4 });
    const cols = ["#B6B2AC", "#969CA6", "#CFC8BC", "#7E8692"];
    /* Socle en grandes dalles plates facettées */
    blocRoche(m, -.18, 0, .06, .58, 0, .48, .34, cols[0], "#EAE6DE", 6, .4);
    blocRoche(m, .42, 0, -.14, .40, 0, .34, .28, cols[1], "#DCDCE2", 5, 1.4);
    blocRoche(m, .32, 0, .38, .28, 0, .24, .20, cols[2], "#EFEAE0", 5, 2.2);
    /* Petit cairn de 3 pierres plates empilées en équilibre ! */
    let cy = .30;
    [[.24, .18, .12], [.17, .14, .10], [.11, .09, .08]].forEach(([rx, rz, hh], i) => {
      m.peint(cols[(i + 1) % 4], "pierre", { haut: "#ECE8E0" }).loft([
        [cy, rx, rz, -.16, .04], [cy + hh * .5, rx * 1.06, rz * 1.05, -.16, .04], [cy + hh, rx * .76, rz * .74, -.16, .04]
      ], 6, { vif: 1, ph: i * .7 });
      cy += hh;
    });
    brins(m, -.56, .34, .85); fleur(m, .48, .06, .46, K.papier, .9);
  }

  /* 4C. Sanctuaire Mégalithique / Arche de Menhirs (trilithe sculpté + sceau runique lumineux + pierres gardiennes) */
  function pierre_menhir(m, seed) {
    const r = DS.hasard(seed);
    const rune = pick(r, ["#68EEFF", "#C898FF", "#7CFFB0"]);
    motte(m, 1.15, 1.08, { herbes: 6 });
    /* 2 menhirs dressés inclinés + linteau de pierre au-dessus (trilithe mystique !) */
    m.dans({ x: -.44, y: 0, z: 0, rz: -.08 }, q => blocRoche(q, 0, 0, 0, .30, 0, .24, 1.62, "#8C909C", "#DCDAD6", 5, .2));
    m.dans({ x: .44, y: 0, z: .04, rz: .09 }, q => blocRoche(q, 0, 0, 0, .28, 0, .22, 1.48, "#828694", "#D8D6D2", 5, 1.2));
    /* Grand linteau gravé posé en biais */
    m.dans({ x: 0, y: 1.38, z: .02, rz: -.04 }, q => {
      q.peint("#9A9CA6", "falaise", { haut: "#E2E0DC" }).boite(0, 0, 0, 1.42, .26, .44, { r: .05 });
    });
    /* Sceau runique flottant/gravé lumineux au centre de l'arche */
    m.peint(rune, "lueur").dans({ x: 0, y: .78, z: .02, rx: Math.PI / 2 }, q => q.tour([[.22, -.02], [.22, .02], [.16, .02], [.16, -.02]], 8));
    m.peint(rune, "lueur").boite(-.44, .76, .24, .06, .34, .04).boite(.44, .72, .26, .06, .30, .04);
    /* Pierre d'autel basse & lierre */
    blocRoche(m, 0, 0, .58, .34, 0, .22, .22, "#A6A4A0", "#E2DFD8", 6, .5);
    m.peint("#66A662", "lierre", { net: 1 }).carte([-.42, .52, .28], [-.4, .2, 1], .44, { o: [-.3, .3, 0] });
  }

  /* 4D. Géode & Cristaux Prismatiques sur Basalte (colonnes hexagonales sombres + 9 cristaux acérés) */
  function pierre_cristal(m, seed) {
    const r = DS.hasard(seed);
    const pal = pick(r, [["#2CA4CC", "#B8FAFF"], ["#784CC8", "#ECD0FF"], ["#2CB47E", "#C2FFE4"], ["#CC4478", "#FFC8DE"]]);
    /* Socle en colonnes basaltiques hexagonales sombres */
    blocRoche(m, 0, 0, 0, .72, 0, .64, .42, "#4A4C5C", "#7C8094", 6, .1);
    blocRoche(m, .48, 0, .22, .36, 0, .32, .28, "#3E4050", "#6E7286", 6, .9);
    blocRoche(m, -.44, 0, -.20, .34, 0, .30, .32, "#46485A", "#767A8E", 6, 1.8);
    /* 9 prismes cristallins hexagonaux acérés */
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + rng(r, -.18, .18), dist = i === 0 ? 0 : rng(r, .16, .48);
      const ch = i === 0 ? rng(r, 1.48, 1.78) : rng(r, .58, 1.22), cr = i === 0 ? .22 : rng(r, .09, .16);
      const tilt = i === 0 ? .06 : rng(r, .24, .56);
      m.dans({ x: Math.cos(a) * dist, y: .16, z: Math.sin(a) * dist, rx: Math.sin(a) * tilt, ry: a, rz: -Math.cos(a) * tilt }, q => {
        q.peint(pal[0], "verre", { haut: pal[1] }).loft([[0, cr, cr], [ch * .76, cr * .88, cr * .88], [ch, 0, 0]], 6, { vif: 1 });
      });
    }
    /* Cœur lumineux au pied des cristaux */
    m.peint(pal[1], "lueur").boule(0, .42, 0, .16, .12, .16, 6);
  }

  /* 4E. Éperon Rocheux Stratifié (crête anguleuse en gradins inclinés + arbuste accroché + lierre) */
  function pierre_falaise(m, seed) {
    const r = DS.hasard(seed);
    motte(m, 1.18, 1.02, { c: "#C6B892", t: "sable", sol: "#8E7E70", herbes: 3 });
    const cols = pick(r, [
      ["#9A9288", "#B2A89C", "#D6CEC2"],
      ["#7C8492", "#949CA8", "#C8CED6"],
      ["#B68264", "#C89474", "#E4BA98"]
    ]);
    blocRoche(m, -.12, 0, 0, .86, 0, .68, .82, cols[0], cols[2], 5, .2);
    blocRoche(m, .28, .28, -.10, .62, 0, .52, 1.18, cols[1], cols[2], 5, 1.1);
    blocRoche(m, -.36, .48, .12, .48, 0, .40, 1.08, cols[0], cols[2], 5, 2.0);
    blocRoche(m, .04, .88, -.06, .44, 0, .34, .92, cols[1], cols[2], 5, .7);
    m.houppe(.56, .34, .44, .24, .20, .22, { c: "#548C56", haut: "#C2DF86", f: "olivier", n: 20, t: .8 });
    m.peint("#629E5E", "lierre", { net: 1 }).carte([-.18, .92, .42], [0, .2, 1], .44, { o: [0, .6, 0] });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. DIORAMA COMPLET (îlot village combinant maison + arbres + buissons + pierres DS)
     ═══════════════════════════════════════════════════════════════════════ */
  function diorama_village(m, seed) {
    const r = DS.hasard(seed);
    motte(m, 3.35, 3.15, { herbes: 12 });
    /* Chemin en dalles */
    for (let i = 0; i < 5; i++) m.peint("#CFC8BE", "pierre").boite(rng(r, -.12, .12), .03, 1.05 + i * .42, .44, .05, .32);
    /* Maison centrale */
    const bld = pick(r, [maison_bois, maison_pierre, maison_marbre]);
    m.dans({ x: 0, y: .03, z: -.32, ry: rng(r, -.12, .12) }, q => bld(q, seed + 1));
    /* 3 Arbres variés autour */
    const trees = [arbre_chene, arbre_sapin, arbre_cerisier, arbre_bouleau];
    m.dans({ x: -1.95, y: .03, z: -.95, s: .78, ry: r() * TAU }, q => pick(r, trees)(q, seed + 11));
    m.dans({ x: 2.02, y: .03, z: -.62, s: .74, ry: r() * TAU }, q => pick(r, trees)(q, seed + 22));
    m.dans({ x: -1.68, y: .03, z: 1.38, s: .66, ry: r() * TAU }, q => pick(r, trees)(q, seed + 33));
    /* Buissons & rochers */
    m.dans({ x: 1.48, y: .03, z: 1.24, s: .76, ry: r() * TAU }, q => buisson_fleurs(q, seed + 44));
    m.dans({ x: 2.05, y: .03, z: 1.55, s: .68, ry: r() * TAU }, q => pierre_mousse(q, seed + 55));
  }

  /* Export .OBJ propre depuis DS.Mod */
  function modToOBJ(mod, name = "synapse_ds") {
    mod.fini();
    const d = mod.d, n = mod.n;
    const lines = [`# Synapse Monde Procedural DS - ${name}`, `o ${name}`];
    for (let i = 0; i < n; i++) {
      const o = i * 16;
      lines.push(`v ${d[o].toFixed(4)} ${d[o+1].toFixed(4)} ${d[o+2].toFixed(4)} ${d[o+9].toFixed(3)} ${d[o+10].toFixed(3)} ${d[o+11].toFixed(3)}`);
    }
    for (let i = 0; i < n; i++) {
      const o = i * 16;
      lines.push(`vt ${d[o+12].toFixed(4)} ${d[o+13].toFixed(4)}`);
    }
    for (let i = 0; i < n; i++) {
      const o = i * 16;
      lines.push(`vn ${d[o+3].toFixed(4)} ${d[o+4].toFixed(4)} ${d[o+5].toFixed(4)}`);
    }
    for (let i = 0; i < n; i += 3) lines.push(`f ${i+1}/${i+1}/${i+1} ${i+2}/${i+2}/${i+2} ${i+3}/${i+3}/${i+3}`);
    return lines.join("\n");
  }

  const CATALOG = {
    batiments: {
      nom: "Bâtiments",
      items: [
        { id: "maison_bois",   nom: "Maison en bois",   fn: maison_bois },
        { id: "maison_pierre", nom: "Maison en pierre", fn: maison_pierre },
        { id: "maison_marbre", nom: "Villa en marbre",  fn: maison_marbre },
        { id: "chateau",       nom: "Château fort",     fn: chateau },
        { id: "palais",        nom: "Palais royal",     fn: palais },
        { id: "temple",        nom: "Temple antique",   fn: temple },
        { id: "cathedrale",    nom: "Cathédrale gothique", fn: cathedrale },
        { id: "phare",         nom: "Phare portuaire",  fn: phare }
      ]
    },
    arbres: {
      nom: "Arbres",
      items: [
        { id: "arbre_chene",    nom: "Chêne feuillu",    fn: arbre_chene },
        { id: "arbre_sapin",    nom: "Sapin conifère",   fn: arbre_sapin },
        { id: "arbre_cerisier", nom: "Cerisier Sakura",  fn: arbre_cerisier },
        { id: "arbre_palmier",  nom: "Palmier tropical", fn: arbre_palmier },
        { id: "arbre_saule",    nom: "Saule pleureur",   fn: arbre_saule },
        { id: "arbre_bouleau",  nom: "Bouleau doré",     fn: arbre_bouleau }
      ]
    },
    buissons: {
      nom: "Buissons",
      items: [
        { id: "buisson_rond",    nom: "Buisson sauvage",  fn: buisson_rond },
        { id: "buisson_baies",   nom: "Buisson à baies",  fn: buisson_baies },
        { id: "buisson_fleurs",  nom: "Buisson fleuri",   fn: buisson_fleurs },
        { id: "buisson_haie",    nom: "Haie taillée",     fn: buisson_haie },
        { id: "buisson_fougere", nom: "Fougère & Roseau", fn: buisson_fougere }
      ]
    },
    pierres: {
      nom: "Pierres & Rochers",
      items: [
        { id: "pierre_mousse",  nom: "Rocher moussu",     fn: pierre_mousse },
        { id: "pierre_galets",  nom: "Galets de rivière", fn: pierre_galets },
        { id: "pierre_menhir",  nom: "Menhir runique",    fn: pierre_menhir },
        { id: "pierre_cristal", nom: "Amas de cristaux",  fn: pierre_cristal },
        { id: "pierre_falaise", nom: "Falaise stratifiée",fn: pierre_falaise }
      ]
    },
    diorama: {
      nom: "Diorama",
      items: [
        { id: "diorama_village", nom: "Îlot Village Complet", fn: diorama_village }
      ]
    }
  };

  function generate(item, seed, opts = {}) {
    const m = new DS.Mod();
    m._sansMotte = !!opts.sansMotte;
    item.fn(m, seed);
    m.fini();
    return m;
  }

  return { CATALOG, generate, modToOBJ };
})();
