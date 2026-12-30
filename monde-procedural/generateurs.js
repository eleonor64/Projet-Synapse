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

  /* 1C. Villa méditerranéenne (textures pierre/crépi authentiques, 3 plans par graine, colonnade, belvédère, auvent, amphores) */
  function maison_marbre(m, seed) {
    const r = DS.hasard(seed);
    const plan = Math.abs(seed) % 3;
    const w = rng(r, 1.85, 2.25), d = rng(r, 1.45, 1.75), h = rng(r, 1.18, 1.44);
    const mur = pick(r, ["#EFE5D4", "#EAD7BE", "#E8DFCE", "#F0DFC8"]);
    const murTex = pick(r, ["taille", "blocs"]);
    const pierre = pick(r, ["#D8CCB8", "#CFC4B2", "#DED3C0"]);
    const tuile = pick(r, ["#D4684C", "#C45B42", "#DE7A54", "#B85644"]);
    const volet = pick(r, ["#488496", "#548C6C", "#667DA0", "#9E5A4C"]);

    motte(m, w * .98, d * 1.06, { c: "#B8D48C", herbes: 6 });
    fondation(m, w + .36, d + .48, "#B8AE9E");
    /* Podium en pierre taillée (blocs texturés, jamais plastique) */
    m.peint(pierre, "blocs", { e: 2.0 }).boite(0, -.02, 0, w + .34, .18, d + .46);
    m.peint("#E4DACE", "blocs", { e: 2.2 }).boite(0, .16, 0, w + .18, .10, d + .30);
    m.peint(pierre, "blocs", { e: 2.2 }).boite(0, -.02, d / 2 + .32, .78, .12, .24);
    /* Corps principal en pierre/crépi chaud + chaînages d'angle */
    m.peint(mur, murTex, { e: 1.8 }).boite(0, .26, -.08, w, h, d - .18);
    m.peint(pierre, "blocs", { e: 2.2 });
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => m.boite(sx * (w / 2 - .04), .26, -.08 + sz * ((d - .18) / 2 - .04), .16, h, .16)));
    m.peint(pierre, "blocs", { e: 2.0 }).boite(0, .26 + h, -.08, w + .16, .10, d - .02);
    toit2Pans(m, .26 + h + .10, w + .10, rng(r, .58, .74), d - .02, tuile, "tuile", mur, murTex, "#9A7A60");

    const ts = r() > .5 ? 1 : -1;
    if (plan === 0) {
      /* Plan 0 : Tour belvédère latérale + pergola bougainvillier */
      m.peint(mur, "blocs", { e: 2.0 }).boite(ts * w * .30, .26 + h, -.20, .82, .80, .82);
      m.peint(pierre, "pierre").boite(ts * w * .30, .26 + h + .78, -.20, .90, .08, .90);
      m.peint(tuile, "tuile", { e: 1.6 }).loft([[.26 + h + .86, .70, .70, ts * w * .30, -.20], [.26 + h + 1.32, 0, 0, ts * w * .30, -.20]], 4, { ph: Math.PI / 4, vif: 1 });
      fenetre(m, ts * w * .30, .26 + h + .42, -.20 + .42, 0, .26, .30, "#7C5E48", { volet });
    } else if (plan === 1) {
      /* Plan 1 : Aile latérale en L avec toit perpendiculaire + terrasse */
      m.dans({ x: ts * (w / 2 + .36), y: 0, z: -.08, ry: Math.PI / 2 }, q => {
        q.peint(pierre, "blocs", { e: 2.0 }).boite(0, -.02, 0, d * .74, .28, .78);
        q.peint(mur, murTex, { e: 1.8 }).boite(0, .26, 0, d * .70, h * .76, .74);
        toit2Pans(q, .26 + h * .76, d * .72, .44, .76, tuile, "tuile", mur, murTex, "#9A7A60");
      });
    } else {
      /* Plan 2 : Étage attique en retrait à colonnade haute (loggia panoramique) */
      m.peint(mur, "blocs", { e: 2.0 }).boite(0, .26 + h + .10, -.16, w * .62, .56, d * .54);
      toit2Pans(m, .26 + h + .66, w * .66, .38, d * .58, tuile, "tuile", mur, "blocs", "#9A7A60");
      fenetre(m, 0, .26 + h + .38, -.16 + d * .27 + .02, 0, .34, .28, "#7C5E48", { volet });
    }
    /* Colonnade dorique en façade + auvent rayé + amphores + bougainvillier */
    for (let i = 0; i < 4; i++) dorique(m, -w / 2 + .14 + (i / 3) * (w - .28), d / 2 + .06, h, .078, .26, 10, 2);
    m.peint(pierre, "blocs", { e: 2.0 }).boite(0, .26 + h, d / 2 + .06, w + .16, .10, .22);
    m.dans({ x: -ts * (w / 2 + .24), y: .98, z: -.06, rz: ts * .36 }, q => q.peint(volet, "rayures", { e: 2.2 }).boite(0, 0, 0, .54, .05, .86));
    m.peint("#7A5238", "bois").boite(0, .26, d / 2 - .16, .48, .80, .06);
    [-1, 1].forEach(sx => fenetre(m, sx * w * .32, .84, d / 2 - .16, 0, .26, .34, "#7C5E48", { volet, fleurs: K.rose }));
    [-1, 1].forEach(sx => m.peint("#C66A4A", "taille").dans({ x: sx * .48, y: .26, z: d / 2 + .14 }, q => q.tour([[.05, 0], [.10, .12], [.08, .24], [.04, .30], [.06, .34]], 8)));
    m.houppe(-ts * (w / 2 - .06), .26 + h - .04, d / 2 + .08, .34, .28, .30, { c: "#C44678", haut: "#FFA8CA", f: "lierre", n: 28, t: .85 });
    m.peint("#5E9A6E", "lierre", { net: 1 }).carte([-ts * (w / 2 - .06), .75, d / 2 + .14], [0, .1, 1], .38, { h: .74 });
  }

  /* 1D. Château fort (3 archétypes par graine : Forteresse carrée / Citadelle à donjon cylindrique / Château Renaissance) */
  function chateau(m, seed) {
    const r = DS.hasard(seed);
    const arch = Math.abs(seed) % 3;
    const P = pick(r, ["#DFD8CC", "#D2D0CE", "#E4D9C6", "#CCC8C4"]), C = "#B4AEA8";
    const toitC = pick(r, ["#526088", "#465E84", "#685878", "#9E5244"]);
    const drapeau = pick(r, [K.jaune, K.rouge, "#4E88D4", "#54A478"]);
    const W = rng(r, 2.25, 2.68), D = rng(r, 1.95, 2.35), wallH = rng(r, .96, 1.24);

    if (m._sansMotte) {
      fondation(m, W + .32, D + .32, "#928C86");
    } else {
      m.peint("#A58C8C", "pierre").loft([[-.52, 1.45, 1.35], [-.18, 2.25, 2.10]], 16, { tours: 6 });
      m.peint(K.ciel, "eau").loft([[-.20, 2.30, 2.15], [-.08, 2.32, 2.17], [-.07, 0, 0]], 16, { plan: 1 });
    }
    /* Remparts & créneaux */
    m.peint(P, "blocs", { e: 2.2 }).boite(0, -.10, 0, W, wallH, D);
    m.peint(C, "blocs", { e: 2.2 }).boite(0, wallH - .10, 0, W + .12, .08, D + .12);
    m.peint(P, "pierre");
    for (let x = -W / 2 + .22; x <= W / 2 - .22; x += .28) {
      if (Math.abs(x) > .34) m.boite(x, wallH - .02, D / 2 + .02, .14, .14, .10);
      m.boite(x, wallH - .02, -D / 2 - .02, .14, .14, .10);
    }
    for (let z = -D / 2 + .22; z <= D / 2 - .22; z += .28) {
      m.boite(W / 2 + .02, wallH - .02, z, .10, .14, .14).boite(-W / 2 - .02, wallH - .02, z, .10, .14, .14);
    }

    const addTower = (tx, tz, tr, th, conical = true, seg = 12) => {
      m.peint(P, "blocs", { e: 2.4 }).loft([[-.12, tr * 1.16, tr * 1.16, tx, tz], [.20, tr, tr, tx, tz], [th, tr, tr, tx, tz]], seg, { tours: 4 });
      m.peint(C, "pierre").loft([[th - .02, tr, tr, tx, tz], [th + .10, tr * 1.16, tr * 1.16, tx, tz]], seg, { ferme: 0 });
      m.peint(P, "blocs", { e: 2.4 }).loft([[th + .10, tr * 1.18, tr * 1.18, tx, tz], [th + .24, tr * 1.18, tr * 1.18, tx, tz]], seg, { tours: 4 });
      tourne(10, (s, k, a) => m.peint(P, "pierre").dans({ x: tx + s * tr * 1.1, y: th + .24, z: tz + k * tr * 1.1, ry: a }, q => q.boite(0, 0, 0, .12, .12, .08)));
      if (conical) {
        m.peint(toitC, "tuile", { e: 1.8 }).loft([[th + .24, tr * 1.02, tr * 1.02, tx, tz], [th + .68, tr * .48, tr * .48, tx, tz], [th + 1.10, 0, 0, tx, tz]], seg, { tours: 4 });
        m.peint(K.bois).membre([[tx, th + 1.06, tz, .018], [tx, th + 1.44, tz, .014]], 5);
        m.peint(drapeau, "uni", { vent: .35 }).plaque([[tx + .01, th + 1.20], [tx + .34, th + 1.25], [tx + .26, th + 1.32], [tx + .34, th + 1.39], [tx + .01, th + 1.42]], tz - .01, tz + .01);
      } else {
        m.peint(K.bois).membre([[tx, th + .24, tz, .02], [tx, th + .92, tz, .015]], 5);
        m.peint(drapeau, "uni", { vent: .35 }).plaque([[tx + .01, th + .62], [tx + .36, th + .68], [tx + .28, th + .76], [tx + .36, th + .84], [tx + .01, th + .88]], tz - .01, tz + .01);
      }
      m.peint(K.nuit); [[-.4, .75], [.35, .95]].forEach(([a, y]) => m.dans({ x: tx, y, z: tz, ry: a }, q => q.boite(0, 0, tr + .01, .06, .22, .03)));
    };

    if (arch === 0) {
      /* Archétype 0 : Forteresse carrée classique à 4 tours + Donjon carré à 4 échauguettes */
      [-1, 1].forEach(sx => [-1, 1].forEach(sz => addTower(sx * (W / 2 + .05), sz * (D / 2 + .05), .36, wallH + .42 + (sz < 0 ? .24 : 0), true, 12)));
      m.peint(P, "blocs", { e: 2.2 }).boite(0, .20, .06, W - .44, .95, .82);
      m.dans({ x: 0, y: 0, z: .06, ry: Math.PI / 2 }, q => toit2Pans(q, 1.15, .86, .52, W - .36, toitC, "tuile", P, "blocs", "#4A5474"));
      const kW = rng(r, 1.0, 1.22), kH = rng(r, 2.05, 2.45), kz = -.48;
      m.peint(P, "blocs", { e: 2.2 }).boite(0, .10, kz, kW, kH, kW);
      m.peint(C, "blocs", { e: 2.2 }).boite(0, .10 + kH, kz, kW + .16, .14, kW + .16);
      m.peint(toitC, "tuile", { e: 1.6 }).loft([[.24 + kH, kW * .78, kW * .78, 0, kz], [.24 + kH + .98, 0, 0, 0, kz]], 4, { ph: Math.PI / 4, vif: 1, tours: 4 });
      [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
        const ex = sx * (kW / 2 + .04), ez = kz + sz * (kW / 2 + .04);
        m.peint(P, "blocs", { e: 2.6 }).loft([[kH - .12, .11, .11, ex, ez], [kH + .28, .15, .15, ex, ez]], 8, { tours: 2 });
        m.peint(toitC, "tuile", { e: 2 }).loft([[kH + .28, .19, .19, ex, ez], [kH + .66, 0, 0, ex, ez]], 8);
      }));
      fenetre(m, 0, kH - .24, kz + kW / 2 + .02, 0, .20, .28, "#4A4448");
    } else if (arch === 1) {
      /* Archétype 1 : Citadelle asymétrique (énorme donjon cylindrique crénelé + barbacane jumelle devant) */
      const side = r() > .5 ? 1 : -1;
      addTower(side * .48, -.42, .64, wallH + 1.55, false, 14);
      addTower(-side * (W / 2 + .04), -D / 2, .38, wallH + .68, true, 10);
      [-1, 1].forEach(sx => addTower(sx * .56, D / 2 + .18, .28, wallH + .45, true, 10));
      m.peint(P, "blocs", { e: 2.2 }).boite(-side * .42, .15, -.15, 1.15, 1.25, 1.15);
      toit2Pans(m, 1.40, 1.18, .62, 1.18, toitC, "tuile", P, "blocs", "#4A5474", { lucarne: 1 });
    } else {
      /* Archétype 2 : Château-Palais Renaissance (haut logis central à lucarnes + 2 tours octogonales) */
      [-1, 1].forEach(sx => addTower(sx * (W / 2 + .08), D / 2 - .12, .42, wallH + .78, true, 8));
      m.peint(P, "blocs", { e: 2.0 }).boite(0, .12, -.24, W - .20, 1.58, 1.12);
      toit2Pans(m, 1.70, W - .14, .88, 1.16, toitC, "tuile", P, "blocs", "#4A5474", { lucarne: 1 });
      [-.68, 0, .68].forEach(fx => {
        fenetre(m, fx, .72, .34, 0, .24, .32, "#544844");
        fenetre(m, fx, 1.28, .34, 0, .24, .32, "#544844");
      });
    }

    /* Porte voûtée + pont-levis bois & chaînes */
    m.peint(C, "pierre").plaque([[-.28, -.08], [.28, -.08], [.28, .44], [.14, .64], [0, .72], [-.14, .64], [-.28, .44]], D / 2, D / 2 + .06);
    m.peint(K.nuit).plaque([[-.20, -.08], [.20, -.08], [.20, .42], [.10, .56], [0, .62], [-.10, .56], [-.20, .42]], D / 2 + .02, D / 2 + .08);
    m.peint(K.bois, "bois", { e: 2 }).boite(0, -.08, D / 2 + .56, .42, .06, 1.05);
    m.peint(K.nuit);
    [-1, 1].forEach(s => m.membre([[s * .18, -.02, D / 2 + 1.02, .013], [s * .19, .50, D / 2 + .08, .013]], 4));
  }

  /* 1E. Palais royal (textures pierre taillée/blocs riches + 3 archétypes par graine : 3 Coupoles / Renaissance Pavillons / Palais à Campaniles) */
  function palais(m, seed) {
    const r = DS.hasard(seed);
    const arch = Math.abs(seed) % 3;
    const W = rng(r, 2.75, 3.25), D = rng(r, 1.50, 1.82), H = rng(r, 1.25, 1.52);
    const mur = pick(r, ["#EFE6D8", "#EAE0CE", "#F2E4D4", "#E6DFD6"]);
    const trim = pick(r, ["#DCD0BC", "#D4C6B0", "#E0D4C2"]);
    const coupole = pick(r, ["#3E869A", "#4C72A4", "#765C9E", "#528E76", "#B85C4C"]);

    motte(m, 2.20, 1.60, { c: "#B2D28A", herbes: 6 });
    fondation(m, W + .36, D + .36, "#B6AEA2");
    m.peint(trim, "blocs", { e: 2.0 }).boite(0, -.02, 0, W + .32, .26, D + .32);
    for (let s = 0; s < 3; s++) m.peint(mur, "blocs", { e: 2.2 }).boite(0, -.02 + s * .08, D / 2 + .18 + (2 - s) * .13, 1.30 - s * .08, .08, .16);
    /* Corps principal en pierre taillée (blocs, zéro plastique plat !) */
    m.peint(mur, "blocs", { e: 2.0 }).boite(0, .24, 0, W, H, D);
    m.peint(K.or, "metal").boite(0, .24 + H, 0, W + .14, .09, D + .14);

    if (arch === 0) {
      /* Archétype 0 : Palais à 3 Coupoles nervurées */
      [-1, 1].forEach(sx => {
        const ax = sx * (W / 2 - .36);
        m.peint(mur, "blocs", { e: 2.0 }).boite(ax, .24, .12, .78, H + .14, D + .18);
        m.peint(trim, "pierre").boite(ax, .24 + H + .14, .12, .86, .09, D + .26);
        m.peint(coupole, "tuile", { e: 1.6 }).loft([[.24 + H + .23, .38, .38, ax, .12], [.24 + H + .44, .36, .36, ax, .12], [.24 + H + .66, .22, .22, ax, .12], [.24 + H + .78, 0, 0, ax, .12]], 14, { tours: 4 });
        m.peint(K.or, "metal").tour([[.03, .24 + H + .76], [.01, .24 + H + 1.02]], 6);
      });
      m.peint(mur, "cannelure").tour([[.64, .24 + H + .09], [.62, .24 + H + .50]], 16, { tours: 5 });
      m.peint(coupole, "tuile", { e: 1.5 }).tour([[.64, .24 + H + .50], [.62, .24 + H + .76], [.46, .24 + H + 1.04], [.22, .24 + H + 1.24], [0, .24 + H + 1.38]], 16, { tours: 5 });
      m.peint(K.or, "metal").tour([[.11, .24 + H + 1.36], [.10, .24 + H + 1.52], [.03, .24 + H + 1.56], [.01, .24 + H + 1.84]], 8);
    } else if (arch === 1) {
      /* Archétype 1 : Palais Renaissance à 2 Hauts Pavillons Mansardés */
      [-1, 1].forEach(sx => {
        const ax = sx * (W / 2 - .34);
        m.peint(mur, "blocs", { e: 2.0 }).boite(ax, .24, .18, .86, H + .32, D + .28);
        m.peint(coupole, "tuile", { e: 1.8 }).loft([[.24 + H + .32, .74, .78, ax, .18], [.24 + H + .96, .34, .38, ax, .18], [.24 + H + 1.12, 0, 0, ax, .18]], 4, { ph: Math.PI / 4, vif: 1, tours: 4 });
        m.peint(K.or, "metal").boite(ax, .24 + H + 1.10, .18, .08, .28, .08);
      });
      toit2Pans(m, .24 + H + .09, W - 1.2, .56, D + .08, coupole, "tuile", mur, "blocs", trim, { lucarne: 1 });
    } else {
      /* Archétype 2 : Palais Vénitien / Oriental (coupole bulbeuse dorée + 2 hauts campaniles d'angle) */
      [-1, 1].forEach(sx => {
        const ax = sx * (W / 2 + .06), az = -.22;
        m.peint(mur, "blocs", { e: 2.2 }).boite(ax, .24, az, .44, H + 1.15, .44);
        m.peint(trim, "pierre").boite(ax, .24 + H + 1.14, az, .54, .09, .54);
        m.peint(coupole, "tuile", { e: 1.8 }).loft([[.24 + H + 1.23, .30, .30, ax, az], [.24 + H + 1.82, 0, 0, ax, az]], 8, { vif: 1 });
        m.peint(K.or, "metal").boule(ax, .24 + H + 1.86, az, .05);
      });
      m.peint(K.or, "metal").tour([[.58, .24 + H + .10], [.74, .24 + H + .46], [.64, .24 + H + .86], [.28, .24 + H + 1.22], [0, .24 + H + 1.56]], 16);
    }

    /* Portique 4 colonnes cannelées + fronton carmin + fenêtres + topiaires */
    for (let i = 0; i < 4; i++) dorique(m, -.52 + i * .346, D / 2 + .18, H - .04, .068, .24, 10, 2);
    m.peint("#B8505E", "taille").plaque([[-.68, .24 + H + .04], [.68, .24 + H + .04], [0, .24 + H + .42]], D / 2 - .06, D / 2 + .26);
    m.peint(K.or, "metal").boule(0, .24 + H + .48, D / 2 + .26, .07, .09, .05, 8);
    [-1.12, -.68, .68, 1.12].forEach(fx => {
      const zf = Math.abs(fx) > .9 ? D / 2 + .22 : D / 2 + .02;
      fenetre(m, fx, .72, zf, 0, .24, .34, K.or);
      fenetre(m, fx, 1.22, zf, 0, .22, .30, K.or);
    });
    m.peint("#6E4A36", "bois").boite(0, .24, D / 2 + .02, .48, .82, .06);
    [-1, 1].forEach(sx => {
      m.peint(trim, "blocs", { e: 2.4 }).boite(sx * .82, -.02, D / 2 + .46, .24, .26, .24);
      m.houppe(sx * .82, .42, D / 2 + .46, .22, .22, .22, { c: "#4C8A62", haut: "#C6E294", n: 20, t: .8 });
    });
  }

  /* 1F. Temple antique (3 archétypes par graine : Périptère classique / Tholos circulaire / Sanctuaire en ruines !) */
  function temple(m, seed) {
    const r = DS.hasard(seed);
    const arch = Math.abs(seed) % 3;
    const frise = pick(r, ["#5E86BA", "#A44C52", "#4A8876", "#8A6AA4"]);
    const toitC = pick(r, ["#C66852", "#8474AC", "#D07450", "#5A7696"]);
    const pierre = pick(r, ["#E6DFD2", "#DDD6C8", "#EAE2D4"]);

    if (arch === 1) {
      /* Archétype 1 : THOLOS CIRCULAIRE (sanctuaire rond à 12 colonnes doriques + toit conique tuiles + fleuron or) */
      motte(m, 1.95, 1.95, { herbes: 6 });
      fondation(m, 3.10, 3.10, "#BEB6AA");
      m.peint(pierre, "blocs", { e: 1.8 });
      [[1.55, -.02], [1.42, .08], [1.30, .18]].forEach(([rad, y]) => m.tour([[rad, y], [rad, y + .11]], 20, { vif: 1, tours: 6 }));
      m.peint("#D6CEC4", "blocs", { e: 1.8 }).tour([[.78, .28], [.78, 1.56]], 16, { tours: 4 });
      m.peint(K.nuit).boite(0, .28, .76, .36, .84, .06);
      m.peint(K.or, "metal").boite(0, .28, .79, .28, .76, .03);
      tourne(12, (s, k) => dorique(m, s * 1.12, k * 1.12, 1.32, .10, .28, 10, 3), .5);
      m.peint(pierre, "taille").tour([[.96, 1.60], [1.24, 1.60], [1.24, 1.74]], 20, { vif: 1 });
      m.peint("#F4EFE6", "blocs").tour([[1.22, 1.74], [1.22, 1.88]], 20, { vif: 1 });
      m.peint(frise); tourne(20, (s, k, a) => m.dans({ x: s * 1.22, y: 1.74, z: k * 1.22, ry: a }, q => q.boite(0, 0, .01, .08, .14, .03)));
      m.peint(pierre, "taille").tour([[1.24, 1.88], [1.38, 1.92], [1.38, 1.98]], 20, { vif: 1 });
      m.peint(toitC, "tuile", { e: 1.4 }).tour([[1.42, 1.98], [.76, 2.38], [.10, 2.72]], 20, { tours: 6 });
      m.peint(K.or, "metal").tour([[.10, 2.70], [.14, 2.78], [.06, 2.86], [.10, 2.96], [0, 3.12]], 10);
      [-1, 1].forEach(sx => m.dans({ x: sx * .82, y: 0, z: 1.56 }, q => {
        q.peint("#7E7874", "pierre").tour([[.12, -.02], [.08, .38], [.15, .48]], 8);
        q.peint("#FFAC42", "lueur").boule(0, .58, 0, .09, .15, .09, 6);
      }));
      return;
    }

    /* Archétype 0 (Périptère complet) & Archétype 2 (Sanctuaire antique partiellement en ruines avec lierre !) */
    const ruine = arch === 2;
    const colsX = r() > .5 ? 4 : 5, colsZ = r() > .5 ? 6 : 7;
    const tw = colsX === 5 ? 2.85 : 2.55, td = colsZ === 7 ? 4.05 : 3.65;
    motte(m, tw * .78, td * .70, { herbes: 6 });
    fondation(m, tw + .14, td + .14, "#C0B8AC");
    m.peint(pierre, "blocs", { e: 1.8 });
    [[tw, td, -.02], [tw - .16, td - .16, .08], [tw - .32, td - .32, .18]].forEach(([l, p, y]) => m.boite(0, y, 0, l, .10, p));
    m.peint("#D6CEC4", "blocs", { e: 1.8 }).boite(0, .28, 0, tw * .50, ruine ? .82 : 1.12, td * .62);
    m.peint(K.nuit).boite(0, .28, td * .31 + .01, .42, .76, .04);
    m.peint(K.or, "metal").boite(0, .28, td * .31 + .03, .34, .68, .03);

    const hx = tw * .38, hz = td * .42;
    for (let i = 0; i < colsX; i++) [-hz, hz].forEach(z => {
      const ch = (ruine && z < 0 && i % 2 === 1) ? rng(r, .48, .85) : 1.14;
      dorique(m, -hx + (i / (colsX - 1)) * (hx * 2), z, ch, .105, .28, 12, 3);
    });
    for (let i = 1; i < colsZ - 1; i++) [-hx, hx].forEach(x => {
      const z = -hz + (i / (colsZ - 1)) * (hz * 2);
      const ch = (ruine && z < 0 && i > 2) ? rng(r, .45, .88) : 1.14;
      dorique(m, x, z, ch, .105, .28, 12, 3);
    });

    const roofLen = ruine ? td * .56 : td * .94;
    const roofZ = ruine ? td * .18 : 0;
    m.dans({ x: 0, y: 0, z: roofZ }, q => {
      q.peint(pierre, "blocs", { e: 2.0 }).boite(0, 1.42, 0, tw * .88, .13, roofLen);
      q.peint("#F2ECE2", "taille").boite(0, 1.55, 0, tw * .85, .15, roofLen - .04);
      q.peint(frise);
      for (let i = 0; i < 9; i++) [-1, 1].forEach(s => q.boite(-tw * .38 + (i / 8) * tw * .76, 1.55, s * (roofLen / 2), .09, .15, .04));
      q.peint(pierre, "taille").boite(0, 1.70, 0, tw * .96, .06, roofLen + .16);
      toit2Pans(q, 1.76, tw * .90, .58, roofLen + .06, toitC, "tuile", "#B8505E", "taille", pierre);
      q.peint(pierre, "taille");
      [[0, .28, .16], [-.30, .19, .10], [.30, .19, .10], [-.56, .12, .08], [.56, .12, .08]].forEach(([x, h, w]) => {
        q.loft([[1.76, w * .5, .04, x, roofLen / 2 + .04], [1.76 + h * .7, w * .4, .04, x, roofLen / 2 + .04], [1.76 + h * .8, w * .2, .03, x, roofLen / 2 + .04]], 6)
         .boule(x, 1.76 + h, roofLen / 2 + .04, w * .26, w * .30, .04, 6);
      });
      q.peint(K.or, "metal").boule(0, 2.48, roofLen / 2 + .18, .09, .12, .06, 8);
    });
    if (ruine) {
      /* Lierre grimpant sur les colonnes brisées */
      m.peint("#5E9A6E", "lierre", { net: 1 });
      [[-hx, .78, -hz * .5], [hx, .64, -hz * .7], [0, .62, -hz]].forEach(([x, y, z], i) => m.carte([x, y, z], [0, .2, 1], .54, { spin: i * 1.2, o: [x * .5, y - .3, z * .5] }));
    }
    [-1, 1].forEach(sx => m.dans({ x: sx * .76, y: 0, z: td / 2 + .18 }, q => {
      q.peint("#7E7874", "pierre").tour([[.12, -.02], [.08, .38], [.15, .48]], 8);
      q.peint("#FFAC42", "lueur").boule(0, .58, 0, .09, .15, .09, 6);
    }));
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

  /* 1I. Moulin à vent (tour tronconique pierre/crépi, calotte bois orientée, 4 grandes ailes entoilées & sacs de blé) */
  function moulin(m, seed) {
    const r = DS.hasard(seed);
    const mur = pick(r, ["#EFE6D6", "#E6DDD0", "#F2E4CE"]);
    const toitC = pick(r, ["#785444", "#5E6A92", "#B85C4C"]);
    const toile = pick(r, ["#FAF6EE", "#F4E2C6", "#E8EEF4"]);
    const spin = rng(r, 0, TAU);

    motte(m, 1.42, 1.38, { c: "#B4D286", herbes: 7 });
    fondation(m, 1.65, 1.65, "#9A9288");
    /* Soubassement en pierre + fût tronconique */
    m.peint("#BFB6AA", "blocs", { e: 2.2 }).loft([[-.04, .76, .76], [.48, .72, .72]], 14, { tours: 3 });
    m.peint(mur, "blocs", { e: 1.8 }).loft([[.46, .71, .71], [1.45, .58, .58], [2.22, .48, .48]], 14, { tours: 5 });
    /* Passerelle bois circulaire à mi-hauteur */
    m.peint("#7C5844", "bois").loft([[.92, .88, .88], [.98, .88, .88]], 14);
    tourne(8, (s, k) => m.peint("#684838", "bois").boite(s * .82, .98, k * .82, .05, .24, .05));
    m.peint("#7C5844", "bois").loft([[1.19, .86, .86], [1.23, .86, .86]], 14, { ferme: 0 });
    /* Calotte supérieure coiffée en bardeaux */
    m.peint(toitC, "tuile", { e: 1.8 }).loft([[2.20, .54, .54], [2.56, .42, .42], [2.88, .16, .16], [2.98, 0, 0]], 14, { tours: 4 });
    /* Arbre moteur + 4 grandes ailes en bois & voiles */
    m.peint("#5A3E30", "bois").dans({ x: 0, y: 2.34, z: .54, rx: Math.PI / 2 }, q => q.tour([[.09, -.25], [.08, .26]], 8));
    m.dans({ x: 0, y: 2.34, z: .76, rz: spin }, q => {
      for (let i = 0; i < 4; i++) {
        q.dans({ rz: i * Math.PI / 2 }, a => {
          a.peint("#684838", "bois").boite(0, .82, 0, .07, 1.56, .06);
          for (let b = 0; b < 5; b++) a.boite(.14, .36 + b * .27, 0, .30, .035, .035);
          a.peint(toile, "papier").boite(.16, .90, -.015, .26, 1.12, .02);
        });
      }
      q.peint(K.or, "metal").boule(0, 0, .05, .08);
    });
    /* Porte, lucarnes & sacs de farine au pied */
    m.peint("#684838", "bois").boite(0, -.02, .73, .34, .54, .06);
    fenetre(m, 0, 1.58, .61, 0, .22, .26, "#684838");
    [[-.56, .56], [-.40, .66]].forEach(([sx, sz], i) => {
      m.peint("#E6DAC4", "papier").boule(sx, .13, sz, .14, .16, .12, 8);
      m.peint("#A6644C", "uni").boule(sx, .27, sz, .06, .035, .06, 6);
    });
    tonneau(m, .64, -.01, .42, .85);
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

  /* 2G. Pin parasol méditerranéen (fût élancé ramifié + large couronne plate étagée) */
  function arbre_pin_parasol(m, seed) {
    const r = DS.hasard(seed);
    const h = rng(r, 1.75, 2.05);
    motte(m, 1.08, 1.08, { c: "#B2CC80", herbes: 5 });
    m.peint("#8E624E", "ecorce", { e: 1.25 })
      .membre([[0, -.06, 0, .24], [rng(r, -.06, .06), .58, 0, .16], [rng(r, -.08, .08), 1.28, .04, .13], [0, h, 0, .10]], 8)
      .membre([[0, h * .76, 0, .09], [.58, h + .14, .18, .05]], 6)
      .membre([[0, h * .78, 0, .09], [-.56, h + .12, -.14, .05]], 6)
      .membre([[0, h * .80, 0, .08], [.12, h + .16, -.52, .05]], 6);
    const O = { c: "#3B7A58", haut: "#A8D67E", f: "aiguilles", t: .72 };
    m.houppe(0, h + .34, 0, 1.06, .34, .98, { ...O, n: 58, g: seed })
      .houppe(-.58, h + .22, .16, .58, .24, .54, { ...O, n: 30, g: seed + 2 })
      .houppe(.60, h + .24, -.12, .58, .24, .54, { ...O, n: 30, g: seed + 3 })
      .houppe(.04, h + .54, -.04, .68, .24, .64, { ...O, n: 34, g: seed + 4 });
    caillou(m, -.52, .44, .10);
  }

  /* 2H. Olivier centenaire (tronc noueux torsadé + feuillage vert-argenté + muret de pierres sèches) */
  function arbre_olivier(m, seed) {
    const r = DS.hasard(seed);
    const h = rng(r, 1.05, 1.28);
    motte(m, 1.10, 1.06, { c: "#BDD086", herbes: 5 });
    m.peint("#7C6C60", "ecorce", { e: 1.35 })
      .membre([[-.08, -.05, 0, .30], [.10, .28, .05, .21], [-.06, .64, -.04, .16], [.04, h, 0, .12]], 8)
      .membre([[.06, .58, .02, .11], [.52, h + .05, .16, .06]], 6)
      .membre([[-.04, .62, -.02, .10], [-.48, h + .02, -.12, .06]], 6);
    const O = { c: "#5E8E6E", haut: "#D8E8B4", f: "olivier", t: .76 };
    m.houppe(0, h + .34, 0, .66, .42, .62, { ...O, n: 46, g: seed })
      .houppe(.52, h + .18, .16, .44, .30, .42, { ...O, n: 28, g: seed + 2 })
      .houppe(-.50, h + .16, -.12, .44, .30, .42, { ...O, n: 28, g: seed + 3 });
    /* Petit muret bas en pierres sèches */
    for (let i = 0; i < 4; i++) caillou(m, -.42 + i * .22, .62 - (i % 2) * .05, .11, "#CFC8BC");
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

  /* 3F. Lavande de Provence (touffes aromatiques violettes en épis + pierres calcaires) */
  function buisson_lavande(m, seed) {
    const r = DS.hasard(seed);
    const col = pick(r, [["#7A5EC8", "#C8B4FF"], ["#8E58C2", "#E0B8FF"], ["#6468C8", "#B6C2FF"]]);
    motte(m, .96, .92, { c: "#B8CE84", herbes: 5 });
    const O = { c: "#56886C", haut: "#A8CCA8", f: "olivier", t: .85, vent: .2 };
    [[-.24, .10], [.26, .06], [0, -.20]].forEach(([bx, bz], k) => {
      m.houppe(bx, .20, bz, .32, .20, .30, { ...O, n: 22, g: seed + k * 5 });
      tourne(7, (s, c, a, i) => {
        const rad = .10 + (i % 3) * .07, eh = .46 + (i % 2) * .12;
        m.peint("#5E8E68", "uni").membre([[bx + s * .05, .12, bz + c * .05, .016], [bx + s * rad, eh, bz + c * rad, .012]], 5);
        m.peint(col[0], "poil", { haut: col[1] }).boule(bx + s * rad, eh + .04, bz + c * rad, .042, .11, .042, 6);
      }, k * .4);
    });
    caillou(m, .52, .38, .10, "#E2DAD0");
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
    motte(m, 1.08, .98, { herbes: 5 });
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
    /* Petits champignons rouges bien placés au pied */
    [[.24, .58, 1], [.38, .66, .75]].forEach(([x, z, s]) => m.dans({ x, y: .02, z }, q => {
      q.peint("#EFE8DC", "uni").tour([[.03 * s, 0], [.022 * s, .11 * s]], 6);
      q.peint("#D4544C", "uni").tour([[.08 * s, .10 * s], [.06 * s, .16 * s], [0, .18 * s]], 7);
    }));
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
    motte(m, 1.02, .96, { c: "#6A7282", t: "pierre", sol: "#444654", herbes: 2 });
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

  /* 4F. Arche rocheuse naturelle (pont géologique facetté + crête herbeuse & lierre suspendu) */
  function pierre_arche(m, seed) {
    const r = DS.hasard(seed);
    const cols = pick(r, [["#8E8880", "#D8D2C6"], ["#7E8896", "#CFD6E0"], ["#B08064", "#E6BE9E"]]);
    motte(m, 1.38, .96, { herbes: 5 });
    [-1, 1].forEach(s => {
      blocRoche(m, s * .76, 0, 0, .44, 0, .38, 1.28, cols[0], cols[1], 5, s * .6);
      blocRoche(m, s * .46, .78, 0, .38, 0, .34, .66, cols[0], cols[1], 5, s * 1.1);
    });
    m.dans({ x: 0, y: 1.14, z: 0, rz: rng(r, -.05, .05) }, q => {
      q.peint(cols[0], "falaise", { haut: cols[1] }).boite(0, 0, 0, 1.18, .34, .56, { r: .08 });
      q.peint("#6FAE5E", "herbe", { haut: "#BCE088" }).boite(0, .32, 0, 1.06, .08, .48, { r: .04 });
    });
    m.peint("#629E5E", "lierre", { net: 1 }).carte([-.16, 1.02, .30], [0, -.2, 1], .46, { o: [0, 1.2, 0] });
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. MOBILIER & PROPS DE VILLAGE (inspirés des planches ref objet !)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 5A. Bibliothèque sylvestre courbe & Grimoires (inspirée de la réf low-poly bookshelf !) */
  function prop_bibliotheque(m, seed) {
    const r = DS.hasard(seed);
    const bois = pick(r, ["#7C5238", "#684430", "#8A5E40"]);
    const fond = "#4E3222";
    motte(m, .98, .86, { c: "#CFC4B0", t: "pierre", sol: "#8E8276", herbes: 0 });
    /* Montants courbes organiques en S + fond + corniche */
    const wave = [[-.52, 0], [-.58, .48], [-.48, .98], [-.56, 1.48], [-.50, 1.88]];
    [-1, 1].forEach(s => {
      for (let i = 0; i < 4; i++) {
        const y0 = wave[i][1], y1 = wave[i + 1][1];
        const x0 = s * Math.abs(wave[i][0]), x1 = s * Math.abs(wave[i + 1][0]);
        m.peint(bois, "bois", { e: 1.4 }).loft([[y0, .07, .24, x0, 0], [y1, .07, .24, x1, 0]], 4, { ph: Math.PI / 4, vif: 1 });
      }
      /* Pieds sculptés */
      m.peint(bois, "bois").boite(s * .48, -.02, .16, .12, .12, .12).boite(s * .48, -.02, -.16, .12, .12, .12);
    });
    m.peint(fond, "bois", { e: 1.6 }).boite(0, .08, -.18, 1.02, 1.78, .06);
    m.peint(bois, "bois", { e: 1.4 }).boite(0, 1.84, 0, 1.14, .10, .52, { r: .03 });
    [0.08, 0.54, 1.02, 1.46].forEach(sy => m.peint(bois, "bois").boite(0, sy, 0, 1.02, .06, .46));
    /* Grimoires colorés droits & penchés + parchemin scellé */
    const bookCols = ["#B83E44", "#36689E", "#468858", "#784898", "#C88A38", "#388884"];
    [0.60, 1.08, 1.52].forEach((sy, row) => {
      let bx = -.40;
      for (let b = 0; b < 6; b++) {
        if (r() < .22) { bx += .12; continue; }
        const bw = rng(r, .065, .095), bh = rng(r, .26, .35), tilt = (b === 5 && row !== 1) ? -.28 : 0;
        const bc = pick(r, bookCols);
        m.dans({ x: bx + bw / 2, y: sy + bh / 2, z: .02, rz: tilt }, q => {
          q.peint(bc, "papier").boite(0, -bh / 2, 0, bw, bh, .28);
          q.peint(K.or, "metal").boite(0, 0, .142, bw * .8, .03, .01);
        });
        bx += bw + .018;
        if (bx > .36) break;
      }
    });
    /* Parchemin roulé à sceau rouge sur l'étagère basse + grimoire au sol */
    m.dans({ x: .04, y: .18, z: .06, rz: Math.PI / 2 }, q => {
      q.peint("#F2E6CE", "papier").tour([[.05, -.18], [.05, .18]], 8);
      q.peint("#C83838", "uni").tour([[.058, -.03], [.058, .03]], 8);
    });
    m.dans({ x: .42, y: .03, z: .42, ry: .45 }, q => {
      q.peint("#3A785E", "papier").boite(0, 0, 0, .26, .07, .32);
      q.peint(K.or, "metal").boite(0, .038, 0, .14, .015, .18);
    });
  }

  /* 5B. Étal de marché (auvent rayé, comptoir bois, caisses de fruits & lanterne chaude) */
  function prop_etal(m, seed) {
    const r = DS.hasard(seed);
    const toile = pick(r, ["#C84C48", "#3E789E", "#528E64", "#84589E"]);
    motte(m, 1.25, 1.05, { herbes: 4 });
    /* Comptoir bois & 4 poteaux */
    m.peint("#8A5E42", "bois", { e: 1.8 }).boite(0, -.02, 0, 1.62, .72, .76);
    m.peint("#A67856", "bois").boite(0, .70, .04, 1.74, .08, .88);
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => m.peint("#6E4A34", "bois").boite(sx * .76, .70, sz * .34, .08, 1.06, .08)));
    /* Auvent incliné rayé + lambrequin avant */
    m.dans({ x: 0, y: 1.72, z: .04, rx: .22 }, q => {
      q.peint(toile, "rayures", { e: 2.2 }).boite(0, 0, 0, 1.88, .07, 1.12);
      q.peint("#FAF4E8", "papier").boite(0, -.09, .54, 1.86, .12, .04);
    });
    /* Paniers de fruits colorés sur l'étal + lanterne suspendue */
    [[-.48, "#D84840"], [0, "#EE9A38"], [.48, "#82B848"]].forEach(([px, fc]) => {
      m.peint("#B8885C", "bois").boite(px, .78, .06, .42, .12, .48);
      for (let i = 0; i < 5; i++) m.peint(fc, "uni").boule(px + ((i % 3) - 1) * .10, .92, .06 + (i > 2 ? .09 : -.07), .065, .06, .065, 6);
    });
    m.peint("#FFE28A", "lueur").boite(.72, 1.38, .38, .12, .16, .12);
    tonneau(m, -.98, -.01, .16, .82);
  }

  /* 5C. Fontaine & Puits de village (bassin octogonal pierre, eau vive, colonne à vasque ou toit de puits) */
  function prop_fontaine(m, seed) {
    const r = DS.hasard(seed);
    const isWell = Math.abs(seed) % 2 === 1;
    motte(m, 1.28, 1.28, { c: "#CFC8BC", t: "blocs", sol: "#8E8880", herbes: 4 });
    m.peint("#D6CFC4", "blocs", { e: 2.0 }).tour([[1.02, -.02], [1.02, .42], [.86, .42], [.86, .08]], 10, { vif: 1 });
    m.peint("#48A8C8", "eau", { haut: "#B8F2FF" }).tour([[.88, .32], [0, .34]], 10, { plan: 1 });
    if (isWell) {
      [-1, 1].forEach(s => m.peint("#6E4A36", "bois").boite(s * .82, .40, 0, .10, 1.08, .10));
      m.peint("#5A3C2C", "bois").dans({ x: 0, y: 1.18, z: 0, rz: Math.PI / 2 }, q => q.tour([[.07, -.82], [.07, .82]], 8));
      toit2Pans(m, 1.44, 1.92, .62, 1.06, pick(r, ["#C66852", "#5E6A92"]), "tuile", "#EFE6D8", "bois", "#6E4A36");
      m.peint("#8A5E42", "bois").tour([[.14, .68], [.16, .92]], 8);
    } else {
      m.peint("#EAE4DA", "cannelure").tour([[.26, .30], [.18, .98], [.48, 1.08], [.48, 1.16]], 10);
      m.peint("#58B8D8", "eau").tour([[.44, 1.14], [.08, 1.46], [0, 1.54]], 10);
    }
    fleur(m, .98, .05, .44, K.rose, 1.1);
  }

  /* 5D. Coffre au trésor bardé de fer & Butin */
  function prop_coffre(m, seed) {
    const r = DS.hasard(seed);
    const bois = pick(r, ["#885436", "#6E422C", "#9A623E"]);
    const gem = pick(r, ["#48E2FF", "#FF5E98", "#6EFFA8"]);
    motte(m, 1.05, .95, { herbes: 4 });
    /* Corps du coffre + couvercle bombé + cerclages fer & serrure or */
    m.peint(bois, "bois", { e: 1.8 }).boite(-.06, -.02, 0, 1.08, .54, .72);
    m.dans({ x: -.06, y: .52, z: 0, rz: Math.PI / 2 }, q => {
      q.peint(bois, "bois", { e: 1.8 }).tour([[.36, -.54], [.36, .54]], 10);
      [-.42, 0, .42].forEach(bx => q.peint("#3E404C", "metal").tour([[.38, bx - .04], [.38, bx + .04]], 10, { ferme: 0 }));
    });
    [-.48, -.06, .36].forEach(bx => m.peint("#3E404C", "metal").boite(bx, -.02, 0, .08, .55, .76));
    m.peint(K.or, "metal").boite(-.06, .40, .38, .18, .22, .06);
    /* Bourse, lingots & cristal lumineux à côté */
    m.peint(K.or, "metal").boite(.62, -.01, .22, .22, .08, .12).boite(.60, .07, .22, .20, .08, .11);
    m.peint(gem, "lueur").loft([[0, .10, .10, .58, -.16], [.34, .08, .08, .58, -.16], [.48, 0, 0, .58, -.16]], 6, { vif: 1 });
  }

  /* 5E. Réverbère en fer forgé & Banc de square */
  function prop_lampadaire(m, seed) {
    const r = DS.hasard(seed);
    const banc = pick(r, ["#527E66", "#8A563E", "#4E6886"]);
    motte(m, 1.15, 1.0, { herbes: 5 });
    /* Lampadaire à crosse & lanterne chaude */
    m.peint("#383A46", "metal")
      .tour([[.16, -.02], [.13, .24], [.07, .36], [.055, 2.05]], 8)
      .membre([[-.52, 2.02, 0, .045], [-.26, 2.28, 0, .038], [.02, 2.22, 0, .032]], 6);
    m.peint("#FFE494", "lueur").boite(.02, 1.94, 0, .20, .26, .20);
    m.peint("#383A46", "metal").loft([[2.20, .16, .16, .02, 0], [2.36, 0, 0, .02, 0]], 4, { ph: Math.PI / 4, vif: 1 });
    /* Banc en bois & fonte au pied */
    m.dans({ x: .14, y: 0, z: .10 }, q => {
      [-1, 1].forEach(s => q.peint("#383A46", "metal").boite(s * .48, -.02, 0, .07, .36, .42).boite(s * .48, .32, -.17, .07, .42, .07));
      q.peint(banc, "bois").boite(0, .32, .02, 1.14, .06, .38).boite(0, .54, -.16, 1.14, .26, .06);
    });
    m.houppe(-.72, .22, -.24, .28, .24, .26, { c: "#4C8A62", haut: "#C6E294", n: 22, t: .85 });
    fleur(m, -.64, .42, -.08, K.rose, 1.1);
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

  /* 6B. Diorama Sanctuaire & Sakura (tholos/ruines + cerisier en fleurs + cristaux + fontaine) */
  function diorama_sanctuaire(m, seed) {
    const r = DS.hasard(seed);
    motte(m, 3.35, 3.15, { c: "#A4CE88", herbes: 12 });
    m.dans({ x: -.25, y: .03, z: -.45, s: .82 }, q => { q._sansMotte = true; temple(q, (seed | 0) * 3 + 1); });
    m.dans({ x: 1.95, y: .03, z: -.55, s: .84, ry: r() * TAU }, q => { q._sansMotte = true; arbre_cerisier(q, seed + 7); });
    m.dans({ x: -2.02, y: .03, z: .85, s: .76, ry: r() * TAU }, q => { q._sansMotte = true; pierre_menhir(q, seed + 13); });
    m.dans({ x: 1.55, y: .03, z: 1.45, s: .72, ry: r() * TAU }, q => { q._sansMotte = true; pierre_cristal(q, seed + 19); });
    m.dans({ x: -.42, y: .03, z: 1.72, s: .78, ry: r() * TAU }, q => { q._sansMotte = true; buisson_lavande(q, seed + 29); });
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
        { id: "maison_bois",   nom: "Maison en bois",      fn: maison_bois },
        { id: "maison_pierre", nom: "Maison en pierre",    fn: maison_pierre },
        { id: "maison_marbre", nom: "Villa en marbre",     fn: maison_marbre },
        { id: "moulin",        nom: "Moulin à vent",       fn: moulin },
        { id: "chateau",       nom: "Château fort",        fn: chateau },
        { id: "palais",        nom: "Palais royal",        fn: palais },
        { id: "temple",        nom: "Temple antique",      fn: temple },
        { id: "cathedrale",    nom: "Cathédrale gothique", fn: cathedrale },
        { id: "phare",         nom: "Phare portuaire",     fn: phare }
      ]
    },
    arbres: {
      nom: "Arbres",
      items: [
        { id: "arbre_chene",       nom: "Chêne feuillu",    fn: arbre_chene },
        { id: "arbre_sapin",       nom: "Sapin conifère",   fn: arbre_sapin },
        { id: "arbre_cerisier",    nom: "Cerisier Sakura",  fn: arbre_cerisier },
        { id: "arbre_pin_parasol", nom: "Pin parasol",      fn: arbre_pin_parasol },
        { id: "arbre_olivier",     nom: "Olivier noueux",   fn: arbre_olivier },
        { id: "arbre_palmier",     nom: "Palmier tropical", fn: arbre_palmier },
        { id: "arbre_saule",       nom: "Saule pleureur",   fn: arbre_saule },
        { id: "arbre_bouleau",     nom: "Bouleau doré",     fn: arbre_bouleau }
      ]
    },
    buissons: {
      nom: "Buissons",
      items: [
        { id: "buisson_rond",    nom: "Buisson sauvage",  fn: buisson_rond },
        { id: "buisson_baies",   nom: "Buisson à baies",  fn: buisson_baies },
        { id: "buisson_fleurs",  nom: "Buisson fleuri",   fn: buisson_fleurs },
        { id: "buisson_lavande", nom: "Lavande de Provence", fn: buisson_lavande },
        { id: "buisson_haie",    nom: "Haie taillée",     fn: buisson_haie },
        { id: "buisson_fougere", nom: "Fougère & Roseau", fn: buisson_fougere }
      ]
    },
    pierres: {
      nom: "Pierres & Rochers",
      items: [
        { id: "pierre_mousse",  nom: "Rocher moussu",     fn: pierre_mousse },
        { id: "pierre_galets",  nom: "Galets de rivière", fn: pierre_galets },
        { id: "pierre_arche",   nom: "Arche rocheuse",    fn: pierre_arche },
        { id: "pierre_menhir",  nom: "Menhir runique",    fn: pierre_menhir },
        { id: "pierre_cristal", nom: "Amas de cristaux",  fn: pierre_cristal },
        { id: "pierre_falaise", nom: "Falaise stratifiée",fn: pierre_falaise }
      ]
    },
    mobilier: {
      nom: "Mobilier & Props",
      items: [
        { id: "prop_bibliotheque", nom: "Bibliothèque & Grimoires", fn: prop_bibliotheque },
        { id: "prop_etal",         nom: "Étal de marché",           fn: prop_etal },
        { id: "prop_fontaine",     nom: "Fontaine & Puits",         fn: prop_fontaine },
        { id: "prop_coffre",       nom: "Coffre au trésor",         fn: prop_coffre },
        { id: "prop_lampadaire",   nom: "Réverbère & Banc",         fn: prop_lampadaire }
      ]
    },
    diorama: {
      nom: "Dioramas",
      items: [
        { id: "diorama_village",    nom: "Îlot Village Complet",  fn: diorama_village },
        { id: "diorama_sanctuaire", nom: "Sanctuaire & Sakura",   fn: diorama_sanctuaire }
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
