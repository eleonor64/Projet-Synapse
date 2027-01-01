/* ════ Figurines ════
   Proportions et pièces relevées sur reference/ref-video-01.mp4 : énormes baskets à boucle,
   chaussettes en accordéon, jambes fines, petit buste, grosse tête sous un grand bonnet. */
window.ChibiPieces = (() => {
  const { Sculpteur, M, nuance } = ChibiMoteur;
  const TAU = Math.PI * 2, BLANC = "#F4EEE4", CARRES = ["#F6B8CC", "#A8E0BC", "#FBE890", "#A8C8F4", "#F6BC88"];
  /* os du squelette */
  const CORPS = 0, TETE = 1, BRAS = [2, 4], AVANT = [3, 5], TORSE = 6;
  const Y_TETE = 2.94, EPAULE = 2.43, L1 = .4, L2 = .36, H = .14;   /* hauteur par défaut du haut du corps (cfg.corps la remplace) */

  /* ═══ Visage peint : x de -0,56 à 0,56 et y de -0,56 à 0,56 autour du centre de la tête ═══ */
  function peindre(expr, cfg) {
    const c = document.createElement("canvas"); c.width = c.height = 512;
    const g = c.getContext("2d"), K = 512 / 1.12, X = x => 256 + x * K, Y = y => 256 - y * K;
    const encre = "#241718", peau = cfg.skin, iris = cfg.eyeCol || "#77744C", homme = cfg.genre === "homme";
    g.lineCap = g.lineJoin = "round";
    const trait = (pts, l, col = encre) => { g.strokeStyle = col; g.lineWidth = l; g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke(); };
    const forme = (col, pts) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.closePath(); g.fill(); };
    const disque = (x, y, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
    /* joues */
    for (const s of [-1, 1]) {
      const x = X(s * .33), y = Y(-.22), r = g.createRadialGradient(x, y, 2, x, y, 46);
      r.addColorStop(0, homme ? "rgba(232,104,112,.07)" : "rgba(232,104,112,.18)"); r.addColorStop(1, "rgba(232,104,112,0)");
      disque(x, y, 46, 46, r);
    }
    for (const s of [-1, 1]) {
      const cx = X(s * .26), cy = Y(-.09);
      const p = (dx, dy) => [cx + dx * s * 1.38, cy + dy * 1.94];   /* dx positif : vers l'extérieur */
      const ferme = expr === "clin" && s > 0;               /* le clin d'oeil : un seul des deux */
      const ouvert = ["blase", "kawaii", "mi_clos", "fache", "triste", "etoile", "coeur", "chat", "clin"].includes(expr);
      if (ouvert && !ferme) {
        const grand = ["kawaii", "etoile", "coeur", "triste"].includes(expr), haut = grand ? -20 : cfg.humeur === "timide" ? -8 : cfg.humeur === "craneuse" ? 18 : expr === "mi_clos" ? 27 : 9;
        /* sourcils froncés ou tombants : la paupière penche, le bas de l'oeil ne bouge pas */
        const pente = expr === "fache" ? -.34 : expr === "triste" ? .26 : cfg.humeur === "timide" ? .14 : cfg.humeur === "craneuse" ? -.15 : 0;
        const pl = (dx, dy) => p(dx, dy + (dy < haut + 20 ? pente * dx : 0));
        if (!grand && !homme) forme("rgba(228,130,56,.62)", [p(-52, haut + 4), p(-18, haut - 40), p(14, haut - 48), p(46, haut - 36), p(68, haut + 4)]);
        const blanc = [pl(-52, haut + 10), pl(-20, haut), pl(32, haut - 2), pl(56, haut + 6), p(54, 24), p(40, 42), p(18, 54), p(-8, 56), p(-30, 48), p(-46, 30)];
        g.save(); forme("#FBF4EC", blanc); g.clip();
        const ix = grand ? cx + 5 * s : cx + 16;   /* regard de cote, les deux iris du meme cote */
        disque(ix, cy + 14, grand ? 55 : 50, grand ? 58 : 64, nuance(iris, grand ? .46 : .66));
        disque(ix, cy + 32, 40, 37, nuance(iris, grand ? .78 : .98));
        disque(ix, cy + 51, 27, 12, nuance(iris, grand ? 1.18 : 1.3));
        if (expr === "etoile" || expr === "coeur") {
          const forme2 = expr === "etoile" ? Array.from({ length: 10 }, (_, i) => { const t = i / 10 * TAU, k = i % 2 ? 13 : 32; return [ix + Math.sin(t) * k, cy + 18 - Math.cos(t) * k * 1.15]; })
            : Array.from({ length: 24 }, (_, i) => { const t = i / 24 * TAU; return [ix + 30 * Math.sin(t) ** 3, cy + 16 - 2.4 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
          forme(expr === "etoile" ? "#FFE27A" : "#FF6F92", forme2);
        } else if (expr === "chat") { disque(ix, cy + 26, 34, 40, nuance(iris, 1.45)); disque(ix, cy + 24, 8, 36, "#140C0C"); }
        else disque(ix, cy + 22, 15, 20, grand ? "#140C0C" : nuance(iris, .48));
        forme("rgba(60,30,30,.28)", [p(-60, haut - 6), p(60, haut - 6), p(60, haut + 14), p(-60, haut + 16)]);
        if (grand) disque(cx - 17, cy - 8, 14, 14, "#EDE6D8");
        if (grand) disque(cx + 16, cy + 26, 6, 6, "#FFFFFF");
        g.restore();
        /* paupière épaisse, pointe vers l'extérieur et trois cils dessous */
        forme(encre, [pl(-55, haut + 5), pl(-38, haut - 2), pl(42, haut - 3), pl(60, haut + 1), pl(56, haut + 14), pl(44, haut + 7), pl(-38, haut + 7), pl(-52, haut + 11)]);
        if (!grand) trait([pl(-42, haut - 6), pl(0, haut - 9), pl(46, haut - 6)], 4, "rgba(110,50,40,.45)");
        if (expr === "triste") { forme("#BEE4FF", [p(36, 62), p(50, 86), p(47, 98), p(36, 102), p(25, 98), p(22, 86)]); disque(...p(31, 90), 6, 8, "#FFFFFF"); }
        trait([pl(57, haut + 9), p(55, Math.max(24, haut + 11)), p(40, 43), p(18, 55)], 7);
        if (!homme) {
          for (const [x, y, dx, dy] of [[19, 60, 0, 9], [36, 51, 2, 9], [52, 39, 4, 8]]) trait([p(x, y), p(x + dx, y + dy)], 9);
          trait([p(-30, 52), p(10, 59)], 4, "rgba(36,23,24,.45)");
        }
      } else if (ferme || expr === "joyeux") {                /* ^^ : deux arcs vers le haut */
        g.strokeStyle = encre; g.lineWidth = 17; g.beginPath(); g.moveTo(...p(-46, 38)); g.quadraticCurveTo(...p(4, -24), ...p(54, 34)); g.stroke();
        trait([p(54, 34), p(68, 30)], 9);
      } else if (expr === "spirale") {
        disque(cx, cy + 12, 70, 74, "#FFFDF8");
        trait(Array.from({ length: 60 }, (_, i) => { const t = i * .27, r = 3 + i * 1.13; return [cx + Math.cos(t) * r * s, cy + 12 + Math.sin(t) * r * 1.05]; }), 12);
      } else if (expr === "larmes") {                          /* paupières qui retombent, une grosse larme au coin */
        g.strokeStyle = encre; g.lineWidth = 17; g.beginPath(); g.moveTo(...p(-48, 8)); g.quadraticCurveTo(...p(6, 22), ...p(58, 40)); g.stroke();
        trait([p(22, 28), p(30, 44)], 9); trait([p(44, 35), p(58, 47)], 9);
        const goutte = (x, y, r) => { g.fillStyle = "#6FC4F4"; g.beginPath(); g.moveTo(...p(x, y)); g.quadraticCurveTo(...p(x + r * 1.5, y + r * 2.6), ...p(x, y + r * 3)); g.quadraticCurveTo(...p(x - r * 1.5, y + r * 2.6), ...p(x, y)); g.fill(); disque(...p(x - r * .35, y + r * 2.1), r * .36, r * .5, "#FFFFFF"); };
        goutte(38, 46, 22); goutte(-30, 30, 13);
      } else if (expr === "clos" || expr === "cligne") {
        /* une bande de fard, puis un seul arc épais avec ses trois cils */
        g.strokeStyle = "rgba(228,130,56,.55)"; g.lineWidth = 15; g.beginPath(); g.moveTo(...p(-46, 2)); g.quadraticCurveTo(...p(2, 34), ...p(58, 0)); g.stroke();
        g.strokeStyle = encre; g.lineWidth = 18; g.beginPath(); g.moveTo(...p(-48, 14)); g.quadraticCurveTo(...p(4, 58), ...p(60, 12)); g.stroke();
        if (!homme) for (const [x, y, dx, dy] of [[14, 35, 5, 13], [34, 30, 11, 11], [52, 19, 14, 6]]) trait([p(x, y), p(x + dx, y + dy)], 10);
      } else if (expr === "surpris") {
        disque(cx, cy + 4, 74, 77, encre);
        disque(cx, cy + 4, 55, 58, "#FFFDF8");
      } else {                                                /* > < */
        trait([p(40, -17), p(-34, 6), p(40, 30)], 23);
        for (const k of [0, 1, 2]) trait([p(10 + k * 15, 65), p(17 + k * 15, 53)], 6, "rgba(206,66,70,.6)");
      }
    }
    if (true) for (const s of [-1, 1]) {
      /* sourcils de la teinte des cheveux : épais chez les garçons ; l'humeur les hausse */
      const x = X(s * .26), y = Y(-.09), d = expr === "fache" ? 14 : expr === "triste" || expr === "larmes" ? -14 : 0;
      const [dedans, dehors] = { timide: [-14, 0], craneuse: s > 0 ? [-14, -14] : [4, 0], reveuse: [-6, -10], pile: [-12, -12] }[cfg.humeur] || [0, 0];
      trait([[x - s * 58, y - 78 + d + dedans], [x + s * 6, y - 96 + (dedans + dehors) / 2], [x + s * 66, y - 80 - d * .5 + dehors]], homme ? 21 : 14, nuance(cfg.hairCol || "#5A4038", .6));
    }
    trait([[X(-.008), Y(-.215)], [X(.012), Y(-.228)]], 7, "rgba(96,40,30,.3)");
    const my = Y(-.305);
    const ech = { timide: 1.2, craneuse: 1.5, reveuse: 1.3, pile: 1.7 }[cfg.humeur] || 1.05;
    g.save(); g.translate(256, my); g.scale(ech, ech); g.translate(-256, -my);
    /* la bouche suit l'expression, sauf si la tenue en choisit une (le temps d'un geste, celle du geste l'emporte) */
    const AUTO = { clos: "vague", xd: "vague", xd_open: "crie", surpris: "o", kawaii: "sourire", joyeux: "rire", etoile: "rire", coeur: "chat", larmes: "vague", spirale: "vague", clin: "langue", fache: "moue" };
    const vu = expr === "cligne" ? cfg.expr || "blase" : expr, bouche = (vu === (cfg.expr || "blase") && cfg.bouche) || AUTO[vu] || "trait";
    const levre = "#4A1C18", rouge = "#D8686C";
    const courbe = (a, b, cpt, l = 7, col = encre) => { g.strokeStyle = col; g.lineWidth = l; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...cpt, ...b); g.stroke(); };
    const demi = (col, x, y, rx, ry) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI); g.closePath(); g.fill(); };
    if (bouche === "vague") trait([[212, my + 6], [227, my - 8], [242, my + 8], [256, my - 8], [270, my + 8], [285, my - 8], [300, my + 6]], 9, "#3C1412");
    else if (bouche === "crie") { disque(256, my + 6, 19, 17, encre); disque(256, my + 13, 11, 7, rouge); }
    else if (bouche === "o") { disque(256, my + 4, 23, 13, "#3C1412"); disque(256, my + 9, 13, 5, "#A84A48"); }
    else if (bouche === "sourire") trait([[238, my - 2], [248, my + 8], [264, my + 8], [276, my - 2]], 7);
    else if (bouche === "rire") { demi(encre, 256, my - 6, 30, 30); g.save(); g.beginPath(); g.ellipse(256, my - 6, 30, 30, 0, 0, Math.PI); g.clip(); disque(256, my - 6, 30, 7, "#FFFDF8"); disque(256, my + 24, 18, 12, rouge); g.restore(); }
    else if (bouche === "chat") { courbe([230, my - 2], [256, my], [242, my + 16]); courbe([256, my], [282, my - 2], [270, my + 16]); }
    else if (bouche === "langue") {   /* la langue tirée d'un côté, cernée */
      demi(encre, 270, my + 2, 23, 34); demi("#F0566C", 270, my + 2, 18, 28); trait([[270, my + 6], [270, my + 22]], 4, "#A8283C");
      courbe([224, my - 4], [292, my - 2], [256, my + 13], 9);
    }
    else if (bouche === "moue") courbe([240, my + 8], [272, my + 8], [256, my - 10], 8, levre);
    else if (bouche === "croc") {   /* un grand croc qui dépasse sous la lèvre, cerné */
      courbe([216, my - 2], [298, my - 6], [256, my + 14], 9, levre);
      forme(encre, [[263, my + 1], [297, my - 5], [283, my + 31]]);
      forme("#FFFDF8", [[269, my + 4], [290, my + 1], [282, my + 22]]);
    }
    else if (bouche === "petite") {
      const ovale = (rx, ry) => Array.from({ length: 10 }, (_, i) => { const t = i / 10 * TAU; return [256 + Math.cos(t) * rx, my + 3 + Math.sin(t) * ry]; });
      forme(encre, ovale(19, 15)); forme("#9A3438", ovale(12, 9));
    }
    else trait([[230, my + 4], [244, my - 2], [268, my - 2], [282, my + 4]], 11, levre);
    g.restore();
    return c;
  }

  /* ═══ Jambes, chaussettes et baskets (une fois par côté, fixées au corps) ═══ */
  /* la basket est modelée dans Blender (blender/chaussure.py) : chaque triangle porte un rôle et une valeur */
  function chaussure(q, cfg, s) {
    const semelle = cfg.shoeBot, dessus = cfg.shoeMain, langue = cfg.shoeTongue;
    const C = { dessus: nuance(dessus, .9), col: nuance(dessus, .8), semelle, flanc: cfg.shoeSide || nuance(semelle, .8), lisere: cfg.sansLisere ? nuance(semelle, .82) : cfg.band || cfg.shoeSole,
      languette: nuance(langue, 1.08), creux: nuance(langue, .78), blanc: "#FFFFFF", boucle: "#FFFFFF", lacet: cfg.lacet || cfg.topAcc || dessus };
    q.grain = .12;
    const plaque = (z, y) => y > .5 ? z - (y - .5) * .29 - Math.min(1, (y - .5) * 5) * Math.max(0, z - .2) * .4 : z;
    for (const [r, t, ...v] of globalThis.CHIBI_CHAUSSURE) {
      /* la languette et la boucle penchent vers l'intérieur, la boucle est décalée vers l'extérieur */
      if (r === "languette" || r === "creux" || r === "boucle") for (let i = 0; i < 9; i += 3) v[i] += -s * .15 * (v[i + 1] - .55) + s * (r === "boucle" ? .055 : .04);
      /* plaquée contre la cheville : plus elle monte, plus elle recule vers la jambe, et son épaisseur est écrasée */
      if (r === "languette" || r === "creux" || r === "boucle") for (let i = 2; i < 9; i += 3) v[i] = plaque(v[i], v[i - 1]);
      if (r === "lacet") continue;
      const blanc = r === "blanc" || r === "boucle";
      const cz = (v[2] + v[5] + v[8]) / 3, cy = (v[1] + v[4] + v[7]) / 3, cx = (v[0] + v[3] + v[6]) / 3;
      const tache = (r === "dessus" || r === "col") && cz < .16 && cz > -.08 && Math.abs(cx) > .14 && cy > .5 + .11 * Math.sin(23 * cx + 9 * cz) + .08 * Math.sin(37 * cz - 19 * cx);
      q.tri(v.slice(0, 3), v.slice(3, 6), v.slice(6, 9), nuance(tache && cfg.sock ? cfg.sock : C[r], t), { uni: blanc || r === "lacet" || r === "semelle" || r === "flanc" ? 1 : 0, vif: blanc ? 1 : 0 });
    }
    /* deux croisillons sous la boucle */
    for (let k = 0; k < 2; k++) {
      const z = .4 + k * .062, y = .576 - k * .04;
      for (const m of [-1, 1]) q.tube([[m * -.17, y - .04, z - .02, .019], [0, y + .004 * m, z + .036, .019], [m * .17, y + .045, z - .02, .019]], 5, C.lacet, { o: { uni: 1 } });
    }
    /* patte plate : du pied de la languette vers l'arrière, rivet blanc */
    q.tube([[s * .17, .74, .13, .06, .3], [s * .215, .69, .07, .065, .22], [s * .22, .64, .02, .065, .22]], 6, C.col);
    q.boule(s * .232, .65, .02, .022, .022, .022, BLANC, { n: 7, m: 4 });
    q.grain = 1;
  }
  /* les autres chaussures, sculptées dans le même repère que la basket (semelle à y = 0, pointe vers +z) */
  function soulier(q, cfg, s) {
    const c = cfg.shoeMain, sem = cfg.shoeSole, bas = cfg.shoeBot, acc = cfg.shoeTongue, u = { o: { uni: 1 } }, type = cfg.chaussure;
    const dalle = (y0, y1, rx, rz, z, col, k = .7) => q.tour([[y1, rx - .025, rz - .025, z], [y1 - .03, rx, rz, z], [y0 + .03, rx, rz, z], [y0, rx - .03, rz - .03, z]], 14, col, { carre: k, bouts: [1, 1] });
    const dessus = (profil, col) => q.tour(profil, 14, col, { carre: .85, bouts: [1, 1] });
    q.grain = .12;
    if (type === "plateforme") {
      /* trois strates franches, dessus nettement en retrait, bride à boucle */
      dalle(0, .11, .27, .385, .07, bas, .8); dalle(.11, .21, .245, .35, .07, sem, .8); dalle(.21, .33, .265, .378, .07, nuance(bas, .82), .8);
      dessus([[.56, .13, .13, -.03], [.5, .19, .22, .04], [.42, .215, .29, .07], [.33, .22, .3, .07]], c);
      if (!pantalon(cfg)) {   /* sous un pantalon, la bride et la boucle le perçaient */
      q.tube([[-.215, .42, .17, .045, .45], [-.12, .57, .17, .05, .45], [0, .6, .17, .05, .45], [.12, .57, .17, .05, .45], [.215, .42, .17, .045, .45]], 6, acc, u);
      q.boite(s * .17, .54, .2, .095, .095, .05, cfg.boutons || "#F8D870", { uni: 1 });
      q.tube([[-.08, .53, -.07, .03], [0, .62, -.08, .035], [.08, .53, -.07, .03]], 5, nuance(c, .85), u);
      }
    } else if (type === "bottine") {
      dalle(0, .09, .235, .34, .07, bas); dalle(.09, .13, .228, .33, .07, sem);
      dessus([[.35, .17, .2, 0], [.29, .21, .3, .06], [.2, .22, .34, .08], [.12, .215, .32, .07]], c);
      q.tour([[.74, .165, .165], [.52, .15, .155], [.32, .17, .2, .01]], 12, c);
      q.tour([[.8, .19, .19], [.71, .188, .188]], 12, acc, { bouts: [0, 0] });
      for (let k = 0; k < 3; k++) { const y = .36 + k * .11, z = .205 - k * .025; q.tube([[-.075, y, z - .025, .017], [0, y + .045, z, .017], [.075, y + .09, z - .03, .017]], 5, cfg.lacet || sem, u).tube([[.075, y, z - .025, .017], [0, y + .045, z + .004, .017], [-.075, y + .09, z - .03, .017]], 5, cfg.lacet || sem, u); }
    } else if (type === "bulle") {
      /* grosse basket à semelle en bulles, deux scratchs et une étoile */
      const etoile = (x, y, z, r, col, face) => {
        const P = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU, d = i % 2 ? r * .45 : r; return face ? [x + Math.sin(a) * d, y + Math.cos(a) * d, z] : [x, y + Math.cos(a) * d, z + Math.sin(a) * d]; });
        for (let i = 0; i < 10; i++) q.tri([x, y, z], P[i], P[(i + 1) % 10], col, { uni: 1 }).tri([x, y, z], P[(i + 1) % 10], P[i], col, { uni: 1 });
      };
      /* semelle haute avec trois bulles d'air en demi-sphères, dessus lisse, une étoile */
      dalle(.03, .2, .255, .36, .07, bas, .8); dalle(0, .035, .24, .345, .07, nuance(bas, .75), .8);
      for (const m of [-1, 1]) for (let k = 0; k < 3; k++) q.boule(m * .232, .112, -.17 + k * .21, .055, .07, .098, "#E8F8FF", { n: 10, m: 7 }).boule(m * .284, .138, -.14 + k * .21, .008, .018, .03, "#FFFFFF", { n: 5, m: 3 });
      dalle(.2, .235, .25, .355, .07, sem, .8);
      dessus([[.52, .15, .15, -.06], [.45, .22, .25, .02], [.34, .24, .32, .07], [.23, .235, .33, .07]], c);
      q.tour([[.34, .15, .11, .31], [.23, .19, .16, .3]], 12, acc, { bouts: [1, 0] });
      q.tube([[-.19, .36, .15, .05, .4], [-.1, .52, .17, .055, .4], [.1, .52, .17, .055, .4], [.19, .36, .15, .05, .4]], 6, acc, u);
      etoile(0, .52, .235, .1, cfg.boutons || "#F8D860", true);
    } else if (type === "neige") {
      /* botte matelassée : des bourrelets empilés et un cordon */
      dalle(0, .1, .25, .35, .07, bas);
      dessus([[.33, .17, .22, .02], [.27, .225, .31, .07], [.18, .245, .35, .08], [.1, .23, .33, .07]], c);
      for (const [y, r, col] of [[.4, .255, c], [.57, .24, nuance(c, .9)]]) q.tour([[y + .075, r - .04, r - .04], [y + .02, r, r], [y - .03, r, r], [y - .075, r - .04, r - .04]], 12, col, { bouts: [0, 0] });
      q.tour([[.78, .21, .21], [.72, .27, .27], [.64, .23, .23]], 11, sem, { bouts: [1, 0] });
      q.tube([[-.1, .73, .17, .018], [0, .7, .2, .018], [.1, .73, .17, .018]], 5, acc, u);
      for (const m of [-1, 1]) { q.tube([[m * .03, .7, .2, .014], [m * .07, .58, .22, .014]], 4, acc, u); q.boule(m * .075, .555, .225, .032, .045, .032, acc, { n: 7, m: 4 }); }
    } else if (type === "boucles") {
      /* botte à sangles, semelle crantée */
      dalle(.05, .15, .245, .355, .07, bas);
      for (let i = 0; i < 5; i++) for (const m of [-1, 1]) q.boite(m * .2, .03, -.19 + i * .13, .09, .06, .07, nuance(bas, .75), { uni: 1 });
      dalle(.15, .18, .25, .36, .07, sem);
      dessus([[.38, .17, .2, 0], [.31, .22, .31, .06], [.24, .235, .35, .08], [.17, .23, .33, .07]], c);
      q.tour([[.78, .175, .175], [.52, .16, .165], [.34, .175, .2, .01]], 12, c);
      q.tour([[.83, .19, .19], [.76, .188, .188]], 12, nuance(c, .82), { bouts: [0, 0] });
      for (const [y, r] of [[.66, .182], [.47, .18]]) {
        q.tour([[y + .035, r, r + .005], [y - .035, r + .004, r + .01]], 12, acc, { bouts: [0, 0] });
        q.boite(s * r * .7, y, r * .75, .085, .1, .05, cfg.boutons || "#C8CCD4", { uni: 1 }).boite(s * r * .72, y, r * .78 + .022, .035, .045, .02, nuance(acc, .6), { uni: 1 });
      }
      q.tube([[-.19, .27, .24, .03], [0, .36, .29, .03], [.19, .27, .24, .03]], 6, acc, u);
    } else if (type === "ailes") {
      /* montante avec une petite aile sur le côté */
      dalle(0, .11, .235, .34, .07, sem, .8);
      dessus([[.38, .17, .2, 0], [.3, .215, .31, .06], [.2, .23, .35, .08], [.11, .22, .33, .07]], c);
      q.tour([[.62, .16, .165], [.46, .15, .16], [.33, .175, .2, .01]], 12, c);
      q.tour([[.67, .18, .18], [.6, .178, .178]], 12, acc, { bouts: [0, 0] });
      q.tour([[.2, .235, .33, .08], [.12, .24, .355, .075]], 14, bas, { bouts: [0, 0] });
      /* aile : trois plumes rondes étagées, racine commune sous un médaillon */
      [[.36, .2, .09], [.29, .08, .08], [.2, -.03, .066]].forEach(([l, dy, r], k) => {
        const y = .42 - k * .055;
        q.tube([[s * .19, y, .05, r * .5, .4], [s * (.245 + k * .004), y + dy * .55, .05 - l * .55, r, .35], [s * .25, y + dy * .9, .05 - l * .9, r * .75, .35], [s * .25, y + dy, .05 - l, .008, .35]], 6, k === 1 ? "#E4ECF8" : cfg.cuff && cfg.cuff !== cfg.shoeMain ? "#FFFFFF" : "#F4F4F4", u);
      });
      q.boule(s * .215, .39, .07, .04, .075, .075, cfg.boutons || "#F8D870", { n: 8, m: 4 });
      for (let k = 0; k < 2; k++) q.tube([[-.09, .33 + k * .1, .24 - k * .04, .02], [0, .37 + k * .1, .27 - k * .05, .02], [.09, .33 + k * .1, .24 - k * .04, .02]], 5, cfg.lacet || bas, u);
    } else {                                                  /* chausson : gros, rond et duveteux */
      q.grain = .3;
      dalle(0, .07, .28, .38, .08, bas, .85);
      q.boule(0, .19, .11, .31, .2, .37, c, { n: 13, m: 8 });
      q.tour([[.44, .17, .17, -.04], [.36, .23, .23, -.03], [.28, .2, .2, -.02]], 12, sem, { bouts: [0, 0] });
      for (const m of [-1, 1]) { q.boule(m * .1, .3, .39, .045, .05, .03, "#3E2C2A", { n: 8, m: 5 }); q.boule(m * .19, .33, .22, .09, .09, .06, c, { n: 9, m: 5 }); q.boule(m * .18, .23, .42, .05, .032, .025, "#F2A0A8", { n: 7, m: 4 }); }
      q.boule(0, .21, .47, .05, .04, .035, acc, { n: 8, m: 5 });
    }
    q.grain = 1;
  }
  /* haut de chaussette : réglages ajustés en boucle sur la vidéo (globalThis.REV les remplace pendant l'ajustement) */
  const REV = { tk: 1.0919, tface: 1.1128, tcote: 0.9166, tbord: 1.0057, bascule: 20.4893, y0: 0.9863, h1: 0.0078, h2: 0.0605, h3: 0.167, r0: 0.1575, r1: 0.2469, r2: 0.2929, r3: 0.2791, bord: 0.0332, dx: 0.0013, tilt: 0.0288, lift: 0.0419, ventre: -0.0197, devant: 1.0378, derriere: 0.8159, a0: -68.2641, a1: -45.3493, a2: 35.5483, a3: 70.6465, a4: 117.7215, a5: 142, a6: 168.2826, a7: 193.2766, l0: 0.034, l1: 0.03, f0y: 0.9669, f0r: 0.236, f0x: 0.0767, f1y: 0.8764, f1r: 0.3194, f1x: 0.1047, f2y: 0.8311, f2r: 0.3469, fph: 0.2651, finc: 0.0117, fch: 0.0242, ty: 0 };
  /* axe de la jambe : une droite de la hanche à la cheville, partagée par la peau et la chaussette */
  const axe = y => .31 + (1.1 - y) * .065;
  function chaussette(q, cfg, s, h, av) {
    const c = cfg.sock, k = cfg.cuff || nuance(c, 1.3), N = 8;
    /* un anneau : hauteur, rayon, décalage des facettes, inclinaison, déport vers l'extérieur,
       affaissement du côté extérieur, froissé. Peu profond devant (la languette passe devant). */
    const hasard = (i, j) => (Math.imul(i * 31 + j * 17 + 3 + (s > 0 ? 11 : 0) + c.charCodeAt(2), 2654435761) >>> 24) / 255 - .5;
    const anneau = ([y, r, ph = 0, inc = 0, dx = 0, chute = 0, froisse = 0], devant = .7, i = 0) => Array.from({ length: N }, (_, j) => {
      const t = (j + .5 + ph) / N * TAU, av0 = Math.cos(t), dehors = s * Math.sin(t);
      const rr = r * (1 + froisse * .13 * hasard(i, j)) * (1 + chute * ((globalThis.REV || REV).rk ?? .6) * Math.max(0, dehors));
      return [s * (axe(y) + dx) + Math.sin(t) * rr, y + h + Math.sin(t + 1.3 * s) * inc - chute * Math.max(0, dehors + .25) + froisse * .034 * hasard(j, i + 5), av - .09 + (av0 > 0 ? av0 * rr * devant : y < .65 ? -Math.pow(-av0, .25) * (y < .45 ? .24 : Math.max(rr * .98, .31)) : av0 * rr * .95)];
    });
    /* chaque facette a sa teinte, comme peinte à la main */
    const peint = (i, j) => (Math.imul(i * 7 + j * 13 + 5 + (s > 0 ? 3 : 0), 2654435761) >>> 29) / 7;
    q.grain = .25;
    /* quatre boudins empilés, de largeur constante, séparés par des sillons nets */
    const R = globalThis.REV || REV;
    const boudins = [[.955, .845, .74, .29], [.725, .61, .5, .31], [.485, .38, .28, .29]];
    const plis = [[.99, .24, 0, 0, .035], ...boudins.flatMap(([haut, mi, bas, r], n) => [[haut, r * .86], [(haut + bas) / 2, r * 1.06], [bas, r * .86]].map(([y, rr]) => [y, rr, n % 2 ? -.07 : .07, n % 2 ? -.008 : .008, .035, 0, .25]))];
    const ton = [1.12, 1.03, .95, .82];
    q.peau(plis.map((p, i) => anneau(p, .7, i)), (i, j) => nuance(c, ton[j % 4]), { bouts: [0, 0] });
    /* le revers : un bol penché, plus haut dehors, au bas rentré. Facettes inégales comme sur la vidéo :
       un grand pan devant puis un pan de côté. Angles comptés depuis la face, positifs vers l'autre jambe. */
    const coins = [R.a0, R.a1, R.a2, R.a3, R.a4, R.a5, R.a6, R.a7].map(a => -s * a * TAU / 360).sort((a, b) => a - b);
    const bol = ([y, r], k) => coins.map(t => [s * (axe(y) + R.dx) + Math.sin(t) * r, y + h + R.tilt * s * Math.sin(t) + (k > 2 ? R.lift * Math.max(0, Math.cos(t)) : R.ventre * Math.max(0, Math.cos(t))), av - .09 + Math.cos(t) * r * (Math.cos(t) > 0 ? R.devant : R.derriere)]);
    const valeur = [.74, .9, 1, 1.14, .55];
    q.peau([[R.y0, R.r0], [R.y0 + R.h1, R.r1], [R.y0 + R.h2, R.r2], [R.y0 + R.h3, R.r3], [R.y0 + R.h3 + .012, R.r3 - R.bord], [R.y0 + .09, .125]].map(bol), (i, j) => {
      const a = -s * Math.atan2(Math.sin(coins[i]) + Math.sin(coins[(i + 1) % 8]), Math.cos(coins[i]) + Math.cos(coins[(i + 1) % 8])) * 360 / TAU;
      const pan = j === 1 || j === 2 ? (a > R.bascule && a < 140 ? R.tcote : a <= R.bascule && a > -75 ? R.tface : R.tbord) : 1;
      return nuance(k, R.tk * valeur[j] * pan);
    }, { bouts: [0, 0] });
    q.grain = 1;
  }
  /* un cœur enroulé sur la cuisse : chaque point suit le cylindre de la jambe */
  /* décalque en coeur, enroulé sur la jambe : cx, cz = axe de la jambe, R = son rayon à cette hauteur */
  function coeur(q, x, y, cx, cz, R) {
    const pose = (a, b) => { const px = x + a * .68, dx = px - cx; return [px, y + b * .68, cz + Math.sqrt(Math.max(R * R * .2, R * R - dx * dx)) + .005]; };
    const P = [[0, -.11], [.06, -.055], [.11, .01], [.105, .075], [.055, .105], [0, .062], [-.055, .105], [-.105, .075], [-.11, .01], [-.06, -.055]];
    P.forEach(([a, b], i) => {
      const [c, d] = P[(i + 1) % P.length], u = pose(a, b), v = pose(c, d), m = pose(a / 2, b / 2), n = pose(c / 2, d / 2), o = pose(0, 0), col = "#F6C4C8", k = { uni: 1 };
      q.tri(o, m, n, col, k).tri(m, u, v, col, k).tri(m, v, n, col, k);
    });
  }
  /* autres habillages de jambe, à la place de la chaussette en accordéon */
  function habille(q, cfg, s, h, av) {
    const x = y => s * (axe(y) + .012), petit = !!cfg.chaussure;
    const gaine = (pts, col, n = 12) => q.tube(pts.map(([y, r, dx = 0, z = 0]) => [x(y) + s * dx, y + h, z + (y < 1.3 ? av : av * .55), r]), n, col);
    if (cfg.bottom === "evase") {
      const c = cfg.botCol, b = petit ? .26 : .6;
      q.grain = .2;
      gaine([[1.98, .17, -.06], [1.55, .15], [1.12, .122], [b + .3, .18], [b, .3, .02]], c);
      /* le liseré suit le bord du pantalon, cote pour cote */
      q.tube([[1.9, .17, -.056], [1.55, .15, 0], [1.12, .122, 0], [b + .3, .18, 0], [b, .3, .02]].map(([y, r, dx]) => [x(y) + s * (dx + r * .97), y + h, y < 1.3 ? av : av * .55, .016]), 4, cfg.topAcc, { o: { uni: 1 } });
      gaine([[b + .07, .275, .02], [b - .01, .31, .02]], cfg.shortRev || nuance(c, 1.2));
    } else if (cfg.bottom === "baggy") {
      /* baggy : très ample, fourche basse, le tissu s'entasse en gros plis sur la chaussure */
      const c = cfg.botCol, b = petit ? .3 : .6, P = [[2.01, .185, -.07], [1.9, .26, -.065], [1.74, .285, -.045], [1.4, .27, .01], [1.05, .285, .03], [b + .36, .325, .04], [b + .27, .27, .04], [b + .18, .335, .04], [b + .1, .33, .05], [b + .02, .355, .05], [b - .04, .31, .05]];
      q.grain = .25;
      gaine(P, (a2, j) => nuance(c, j % 3 === 0 ? .9 : 1.04), 10);
      gaine([[1.46, .268, .012], [1.38, .272, .012]], cfg.shortRev || nuance(c, 1.18));
    } else if (cfg.bottom === "large" || cfg.bottom === "cargo") {
      const c = cfg.botCol;
      q.grain = .2;
      const b = petit ? .34 : .66;
      gaine([[1.98, .17, -.06], [1.55, .2, -.01], [1.15, .19, .03], [b + .22, .19, .04], [b + .15, .235, .04], [b + .09, .2, .04], [b + .04, .235, .04], [b, .21, .04]], c);
      gaine([[b + .07, .228, .04], [b, .232, .04]], cfg.shortRev || nuance(c, 1.2));
      if (cfg.bottom === "cargo") {   /* poches à soufflet sur le côté de la cuisse */
        q.boite(x(1.22) + s * .2, 1.22 + h, av + .06, .09, .26, .2, nuance(c, 1.1), { uni: 1 });
        q.boite(x(1.33) + s * .215, 1.33 + h, av + .06, .09, .07, .22, cfg.shortRev || nuance(c, .82), { uni: 1 });
      }
    } else if (cfg.cuissardes) {
      /* cuissardes moulantes : elles suivent la jambe, s'arrêtent à mi-cuisse et se resserrent à la cheville */
      const c = cfg.cuissardes, bord = cfg.cuff || nuance(c, 1.3), sangle = cfg.beltCol || nuance(c, .6);
      q.grain = .15;
      /* même ligne brisée que la peau : hanche, mi-cuisse, genou, cheville */
      const P = [[1.94, .19], [1.5, axe(1.5) + .0534], [1.05, axe(1.05) + .0817], [.22, axe(.22)]];
      const dx = y => { let i = 0; while (i < 2 && y < P[i + 1][0]) i++; return P[i][1] + (P[i + 1][1] - P[i][1]) * (P[i][0] - y) / (P[i][0] - P[i + 1][0]) - axe(y) - .012; };
      /* grosses bottes jusqu'en haut de la jambe, plis au genou et à la cheville */
      gaine([[1.72, .19], [1.4, .2], [1.18, .24], [1.08, .19], [.96, .27], [.65, .31], [.48, .23], [.36, .3], [.22, .26]].map(([y, r]) => [y, r, dx(y)]), c);
      gaine([[1.84, .22], [1.68, .235]].map(([y, r]) => [y, r, dx(y)]), bord);
      for (const [y, r] of [[.48, .245]]) {
        gaine([[y + .045, r, dx(y)], [y - .045, r, dx(y)]], sangle);
        q.boite(x(y) + s * (dx(y) + r - .01), y + h, (y < 1.3 ? av : av * .55) + r * .45, .06, .1, .04, cfg.boutons || "#F8D870", { uni: 1 });
      }
    } else if (cfg.botte) {
      const c = cfg.botte;
      q.grain = .15;
      gaine(petit ? [[1.36, .155], [1.0, .135], [.6, .12], [.24, .13]] : [[1.36, .17], [1.1, .155], [.86, .19, .04], [.68, .235, .08]], c);
      gaine([[1.43, .19], [1.33, .19]], cfg.cuff || nuance(c, 1.25));
      if (cfg.lacees) {
        const ray = y => y > 1 ? .135 + (y - 1) * .055 : .12 + (y - .6) * .038, devant = y => (y < 1.3 ? av : av * .55) + ray(y) + .004;
        for (let i = 0; i < 4; i++) for (const m of [-1, 1]) { const y0 = 1.24 - i * .14, y1 = y0 - .12; q.tube([[x(y0) - m * .06, y0 + h, devant(y0), .012], [x(y1) + m * .06, y1 + h, devant(y1), .012]], 4, cfg.lacees, { o: { uni: 1 } }); }
      }
      gaine(petit ? [[.98, .14], [.9, .14]] : [[.98, .188, .02], [.9, .2, .03]], nuance(c, .68));
      if (!petit) q.boite(x(.94) + s * .03, .94 + h, av + .2, .09, .085, .03, cfg.shoeTongue, { uni: 1 }).boite(x(.94) + s * .03, .94 + h, av + .218, .04, .038, .012, nuance(c, .6), { uni: 1 });
    } else if (cfg.chaussettes === "jambieres") {
      /* grosses jambières tombantes, rayées ; cfg.sock2 les dépareille */
      const col = s > 0 && cfg.sock2 ? cfg.sock2 : cfg.sock, k = cfg.cuff || "#2E2C34", P = [[1.02, .13], [.94, .175], [.83, .162], [.72, .2], [.61, .18], [.5, .22], [.39, .2], [.28, .23], [.2, .19]];
      q.grain = .25;
      for (let i = 0; i < P.length - 1; i++) gaine([P[i], P[i + 1]], i % 2 ? k : col);
    } else if (["bottine", "neige", "boucles"].includes(cfg.chaussure) && !cfg.bas) {
      /* tige montante : une chaussette courte serait entièrement dedans et ne ferait que la transpercer */
    } else if (cfg.chaussettes === "tombantes" || (cfg.chaussettes === "depareillees" && s > 0)) {
      /* chaussette qui tombe : des plis irréguliers et deux liserés en haut */
      const c = cfg.sock, k = cfg.cuff || cfg.topAcc;
      q.grain = .2;
      gaine([[1.06, .128], [.96, .126]], c);
      gaine([[.96, .131], [.925, .131]], k); gaine([[.925, .127], [.9, .127]], c); gaine([[.9, .131], [.865, .131]], k);
      gaine([[.865, .128], [.79, .162, .012], [.74, .13], [.66, .175, -.012], [.6, .142], [.52, .182, .01], [.46, .15], [.38, .175], [.22, .14]], c);
      if (cfg.chaussettes === "depareillees") for (const [y, a2] of [[.8, .3], [.66, -.6], [.66, 1], [.52, 0]]) q.boule(x(y) + Math.sin(a2) * .168, y + h, av + Math.cos(a2) * .168, .032, .032, .02, k, { n: 6, m: 4 });
    } else if (cfg.chaussettes === "depareillees" && !cfg.bas) {
      /* la jumelle rayée : mêmes volumes que l'autre, revers fermé sur la peau */
      const c = cfg.sock, k = cfg.cuff || cfg.topAcc;
      q.grain = .2;
      gaine([[1.07, .112], [1.05, .132], [.97, .13]], c);
      const P = [[.97, .129], [.88, .142], [.79, .16], [.7, .162], [.61, .152], [.52, .16], [.43, .15], [.34, .165], [.22, .14]];
      for (let i = 0; i < P.length - 1; i++) gaine([P[i], P[i + 1]], i % 2 ? c : k);
    } else {
      /* bas montants, ou socquette quand il n'y a qu'une petite chaussure */
      const raye = cfg.chaussettes === "depareillees", c = cfg.bas || cfg.sock, haut = cfg.bas || raye ? 1.56 : .68, n = petit ? Math.round((haut - .16) / .1) : 9, r = y => petit ? .118 : .114 + Math.max(0, 1 - y) * .16;
      q.grain = .1;
      for (let i = 0; i < n; i++) { const y0 = haut - i * .1, y1 = y0 - .1; gaine([[y0, r(y0)], [y1, r(y1)]], (cfg.basRaye || raye) && i % 2 ? cfg.basRaye || cfg.cuff || cfg.topAcc : c); }
      gaine([[haut + .03, .124], [haut - .03, .122]], cfg.bas || raye ? nuance(c, .85) : cfg.cuff || nuance(c, 1.25));
    }
    q.grain = 1;
  }
  const pantalon = cfg => cfg.bottom === "baggy" || cfg.bottom === "large" || cfg.bottom === "cargo" || cfg.bottom === "evase";
  /* short et bermuda : le bassin est sur le torse, les jambes du vêtement suivent la hanche */
  const short = cfg => cfg.top !== "robe" && cfg.top !== "manteau" && cfg.top !== "chasuble" && cfg.top !== "patchwork" && !["bretelles", "bal", "armure", "blouson"].includes(cfg.top) && !pantalon(cfg) && !cfg.cuissardes && !["volants", "jupe"].includes(cfg.bottom);
  const jambeX = y => .25 + (1 - Math.min(1, (y - .9) / 1.0)) * .17;
  function cou(q, cfg) {
    const c = cfg.couCol || cfg.topAcc, acc = cfg.couAcc;
    if (cfg.veste) {
      /* long manteau ouvert : les deux pans tombent de chaque côté, le devant reste libre */
      const v = cfg.veste, doublure = nuance(v, .74), bord = cfg.vesteBord || cfg.topAcc;
      const R = [[2.54, .25, .19, 34], [2.36, .4, .3, 28], [2.0, .42, .33, 32], [1.72, .48, .39, 40], [1.46, .54, .44, 46]];
      const pt = ([y, rx, rz, o], k, plus = 0) => { const a = (o + (360 - 2 * o) * k / 10) * Math.PI / 180; return [Math.sin(a) * (rx + plus), y, Math.cos(a) * (rz + plus) - .02]; };
      q.grain = .15;
      for (let j = 0; j < R.length - 1; j++) for (let k = 0; k < 10; k++) {
        const A = pt(R[j], k), B = pt(R[j], k + 1), C = pt(R[j + 1], k + 1), D = pt(R[j + 1], k), col = j === R.length - 2 ? bord : k % 3 === 1 ? nuance(v, .93) : v;
        q.tri(A, D, C, col).tri(A, C, B, col).tri(A, C, D, doublure).tri(A, B, C, doublure);
      }
      for (const k of [0, 10]) for (let j = 0; j < R.length - 1; j++) { const A = pt(R[j], k, .012), B = pt(R[j + 1], k, .012), d = k ? -.05 : .05; q.quad(A, B, [B[0] + d, B[1], B[2] + .01], [A[0] + d, A[1], A[2] + .01], bord, { uni: 1 }).quad(A, [A[0] + d, A[1], A[2] + .01], [B[0] + d, B[1], B[2] + .01], B, bord, { uni: 1 }); }
    }
    if (cfg.veste) for (const m of [-1, 1]) {   /* revers triangulaires */
      const col = cfg.vesteBord || cfg.topAcc, A = [m * .13, 2.54, .2], B = [m * .36, 2.34, .3], C = [m * .21, 2.08, .34];
      q.tri(A, B, C, col, { uni: 1 }).tri(A, C, B, col, { uni: 1 });
    }
    if (cfg.noeuds) for (const [x, y, z, t] of [[0, 2.38, cfg.cou === "pelerine" ? .43 : .31, 1.35]]) {
      for (const s of [-1, 1]) {
        const A = [x, y, z], B = [x + s * .17 * t, y + .08 * t, z - .01], C = [x + s * .17 * t, y - .07 * t, z - .01], D = [x + s * .1 * t, y - .22 * t, z];
        const E = [x + s * .02, y - .16 * t, z], S = [x + s * .11 * t, y + .005, z + .09];
        for (const [a, b, d, k] of [[A, B, S, 1.18], [B, C, S, .8], [C, A, S, 1], [A, D, E, .9]]) q.tri(a, b, d, nuance(cfg.noeuds, k), { uni: 1 }).tri(a, d, b, nuance(cfg.noeuds, k), { uni: 1 });
      }
      q.boule(x, y, z + .012, .04 * t, .045 * t, .03, cfg.noeuds, { n: 6, m: 3 });
    }
    if (cfg.cou === "marin") {
      q.grain = .1;
      const gros = cfg.top === "hoodie" || cfg.top === "manteau" ? 1.4 : 1.08, raie = cfg.couAcc || "#FFFFFF";
      const t = (A, B, C, col) => q.tri(A, B, C, col, { uni: 1 }).tri(A, C, B, col, { uni: 1 });
      const quad = (A, B, C, D, col) => { t(A, B, C, col); t(A, C, D, col); };
      for (const m of [-1, 1]) {
        const cou = [m * .11, 2.56, -.13 * gros], epaule = [m * .42, 2.46, .01], avant = [m * .24, 2.5, .19 * gros], bout = [m * .38, 2.38, .2 * gros], pointe = [0, 2.14, .25 * gros];
        const coin = [m * .46, 2.12, -.27 * gros], milieu = [0, 2.12, -.27 * gros];
        quad(cou, [0, 2.56, -.14 * gros], milieu, coin, c); t(cou, coin, epaule, c);
        t(cou, epaule, avant, c); t(avant, epaule, bout, c); t(avant, bout, pointe, c);
        for (const y of [2.17, 2.24]) quad([m * .45, y + .022, -.275 * gros], [0, y + .022, -.275 * gros], [0, y, -.276 * gros], [m * .45, y, -.276 * gros], raie);
        quad(bout, pointe, [0, 2.18, .257 * gros], [m * .34, 2.39, .207 * gros], raie);
        t([0, 2.16, .275 * gros], [m * .15, 1.88, .28 * gros], [m * .02, 1.94, .29 * gros], acc || "#C4484C");
      }
      q.boule(0, 2.16, .275 * gros, .085, .07, .055, acc || "#C4484C", { n: 7, m: 4 });
    } else if (cfg.cou === "pelerine") {
      q.grain = .25;
      const n = 16, rang = (y, rx, rz, dent, pli = 0) => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * TAU, k = i % 2 ? 1 - pli : 1 + pli; return [Math.sin(a) * rx * k, y - (i % 2 ? dent : 0), Math.cos(a) * rz * k - .02]; });
      const devant = i => i === n - 1;   /* la fente de devant */
      q.peau([rang(2.57, .22, .19, 0), rang(2.4, .42, .34, 0, .05), rang(2.18, .5, .41, .07, .08)], (i, j) => devant(i) ? null : i % 2 ? nuance(c, .86) : c, { bouts: [0, 0] });
      q.peau([rang(2.21, .505, .415, .07, .08), rang(2.15, .515, .425, .07, .08)], i => devant(i) ? null : acc || nuance(c, .7), { bouts: [0, 0] });
      for (const s of [-1, 1]) for (const [A, B, C] of [[[0, 2.52, .21], [s * .25, 2.5, .22], [s * .09, 2.34, .34]]]) q.tri(A, B, C, acc || nuance(c, .7), { uni: 1 }).tri(A, C, B, acc || nuance(c, .7), { uni: 1 });
      q.boule(0, 2.44, .31, .05, .05, .035, "#F4CC58", { n: 7, m: 4 });
    } else if (cfg.cou === "echarpe") {
      q.grain = .35;
      q.tube(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * TAU; return [Math.sin(a) * .29, 2.47 + Math.sin(a + .6) * .025, Math.cos(a) * .26 - .02, .095]; }), 8, c);
      for (const [x, z, bas, l] of [[.13, .3, 1.86, .1], [-.07, .33, 2.08, .09]]) {
        lame(q, [[x * .6, 2.46 - Y_TETE, z - .03, l * .8, .05], [x, 2.26 - Y_TETE, z + .06, l, .035], [x * 1.25, bas - Y_TETE, z + .08, l * 1.15, .025]], c);
        if (acc) for (let y = 2.3; y > bas + .04; y -= .14) q.boule(x * (1 + (2.3 - y) * .4), y, z + .1, .032, .032, .016, acc, { n: 7, m: 4 });
      }
      if (acc) for (const a of [-1.1, -.45, .45, 1.1]) q.boule(Math.sin(a) * .37, 2.49, Math.cos(a) * .34 - .02, .034, .034, .02, acc, { n: 7, m: 4 });
    } else if (cfg.cou === "collier") {
      q.grain = .1;
      const gros = cfg.top === "hoodie" || cfg.top === "manteau" ? 1.35 : 1;
      for (let i = 0; i <= 10; i++) { const u = i / 5 - 1; q.boule(u * .26, 2.56 - (1 - u * u) * .22, (.2 + (1 - u * u) * .07) * gros, .038, .038, .038, c, { n: 6, m: 4 }); }
      q.boule(0, 2.27, .285 * gros, .08, .095, .035, acc || "#E8C050", { n: 8, m: 5 });
    } else if (cfg.cou === "montant") {
      q.grain = .2;
      const n = 16, rang = (y, rx, rz) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [Math.sin(a) * rx, y, Math.cos(a) * rz]; });
      q.peau([rang(2.37, .3, .26), rang(2.44, .39, .35), rang(2.5, .32, .28)], i => i % 2 ? nuance(c, .88) : c, { bouts: [0, 0] });
      q.peau([rang(2.49, .32, .28), rang(2.56, .4, .36), rang(2.61, .34, .3)], i => i % 2 ? nuance(acc || c, .82) : acc || nuance(c, 1.15), { bouts: [0, 0] });
    }
    q.grain = 1;
  }
  /* Assise, chaque jambe est ajustée à la hanche pour que sa chaussure touche le sol, quels que soient la chaussure
     et le gabarit : on la monte, on mesure le point le plus bas, on la refait un peu plus haut ou plus bas. */
  function jambes(q, cfg, pose, H) {
    const sol = 1.8 + H - (pose.hanche ?? .6), tables = [q.pos, q.col, q.uv, q.os, q.nor];
    for (const s of [-1, 1]) {
      const tailles = tables.map(t => t.length), appuis = (q.appuis ||= []).length;
      for (let essai = 0, corr = 0; ; essai++) {
        const ecartSol = jambe(q, cfg, pose, H, s, corr) - sol;
        if (!pose.assis || essai === 4 || Math.abs(ecartSol) < .012) break;
        corr -= ecartSol / 1.6;
        tables.forEach((t, i) => t.length = tailles[i]); q.appuis.length = appuis;
      }
    }
  }
  /* monte une jambe et rend la hauteur du dessous de sa chaussure */
  function jambe(q, cfg, pose, H, s, corr) {
    const C = cfg.carrure || 1;
      /* [écart, avancée, pointe du pied, ouverture de hanche] */
      const [ecart = 0, depart = 0, pied = 0, ouvre = 0, pli = 0] = pose.jambes?.[s < 0 ? 0 : 1] || [], avance = depart + corr, hanche = [s * .22, 1.8 + H, 0], avant0 = q.mat;
      const hanches = M.chaine(M.t(...hanche), M.ry(s * ouvre), M.rz(s * (pose.assis || pose.bas > 0 || ecart < 0 ? ecart * .35 : ecart * .3)), M.rx(-avance), M.t(-hanche[0], -hanche[1], 0));
      const h = pose.levee === s ? .3 : 0, av = h ? .28 : 0;
      /* la jambe s'évase vers le bas : on écarte tout ce qui l'habille de son axe, sans toucher à la chaussure.
         Les vêtements déjà larges ne prennent qu'une partie de l'élargissement. */
      const part = pantalon(cfg) ? .35 : cfg.cuissardes ? 0 : cfg.botte ? .5 : 1;
      const PROFIL = [[1.9, 1.08], [1.5, 1.32], [1.05, 1.52], [.65, 1.72], [.4, 1.55], [.22, 1.18]];
      const gras = y => { let k = 0; while (k < PROFIL.length - 2 && y < PROFIL[k + 1][0]) k++; const [y0, f0] = PROFIL[k], [y1, f1] = PROFIL[k + 1]; return 1 + (f0 + (f1 - f0) * Math.max(0, Math.min(1, (y0 - y) / (y0 - y1))) - 1) * part; };
      const elargi = p => { const f = gras(p[1] - h), cx = s * axe(p[1] - h), cz = av * Math.max(0, Math.min(1, (1.94 - p[1]) / .9)); return [cx + (p[0] - cx) * f, p[1], cz + (p[2] - cz) * f]; };
      /* plier : le genou, pour la jambe et tout ce qui l'habille (tibia entier). pied : la chaussure d'un seul bloc, au bout du tibia. */
      let plier = p => p, tibia = p => p, pose_pied = p => p;
      if (pli || Math.abs(avance) > .5) {
        const tourne = ([x, y, z], a, y0, z0) => { const c = Math.cos(a), n = Math.sin(a); return [x, y0 + (y - y0) * c - (z - z0) * n, z0 + (y - y0) * n + (z - z0) * c]; };
        const genou = p => tourne(p, pli * Math.max(0, Math.min(1, (1.2 - p[1]) / .14)), 1.11, 0);
        const cheville = tourne([0, .4, 0], pli, 1.11, 0);
        /* la semelle cherche à rester à plat, mais une cheville ne plie pas plus que ça */
        const plat = avance - pli - Math.max(-.5, Math.min(.5, avance - pli)), flexion = Math.max(-.3, Math.min(.3, plat));
        /* sous la cheville, la jambe et la tige des bottes tournent avec le pied */
        plier = p => p[1] < .5 ? tourne(genou(p), flexion * Math.min(1, (.5 - p[1]) / .1), cheville[1], cheville[2]) : genou(p);
        /* genou très plié : la chaussette glisse un peu vers le pied, sinon son revers bâille à côté de la jambe */
        const glisse = 1 - Math.min(.5, Math.abs(pli) * .4);
        tibia = p => tourne(p[1] > .75 ? [p[0], .75 + (p[1] - .75) * glisse, p[2]] : p, pli, 1.11, 0);
        pose_pied = p => tourne(tourne(p, pli, 1.11, 0), flexion, cheville[1], cheville[2]);
      }
      q.plie = p => M.point(hanches, plier(elargi(p)));
      if (cfg.bottom !== "evase") q.tube([[s * .185, 1.8 + H, 0, .1 * C], [s * (axe(1.5) + (globalThis.REV || REV).l1), 1.5, av * .55, .103 * C], [s * (axe(1.05) + (globalThis.REV || REV).l0), 1.05 + h, av, .092 * C], ...(cfg.chaussure ? [[s * axe(.22), .22 + h, av, .08 * C]] : [])], 10, cfg.skin, { o: { lisse: 1 } });
      if (s === 1 && cfg.genre !== "homme" && !pantalon(cfg) && !cfg.cuissardes && !cfg.botte && !cfg.bas) coeur(q, axe(1.47) + .035, 1.47 + h * .6, axe(1.5) + (globalThis.REV || REV).l1, av * .55, .104 * C);
      if (short(cfg)) {
        const b = cfg.botCol, long2 = cfg.bottom === "bermuda", o = (cfg.ourlet ?? (long2 ? 1.18 : 1.6)) + H, dx = long2 ? .05 : 0, r = long2 ? -.035 : 0, large = cfg.top === "hoodie" ? .76 : .85;
        const court = q.plie; q.plie = p => M.point(hanches, plier(p));
        q.tube([[s * .15, 1.85 + H, 0, .21], [s * (.28 * large + dx), o, av * .12, .19 + r]], 10, b);
        q.tube([[s * (.265 * large + dx), o + .1, av * .1, .215 + r], [s * (.295 * large + dx), o - .04, av * .14, .22 + r]], 10, cfg.shortRev || nuance(b, 1.2));
        q.plie = court;
      }
      /* une chaussette tient au tibia d'un bloc, revers compris ; ce qui monte au-dessus du genou plie avec lui */
      const long = pantalon(cfg) || cfg.cuissardes || cfg.botte || cfg.bas, large = q.plie;
      if (cfg.chaussettes || cfg.chaussure || long) {
        if (!long) q.plie = p => M.point(hanches, tibia(elargi(p)));
        habille(q, cfg, s, h, av);
      } else { q.plie = p => M.point(hanches, tibia(p)); chaussette(q, cfg, s, h, av); }
      q.plie = large;
      q.plie = p => M.point(hanches, pose_pied(p));
      (q.appuis ||= []).push(q.plie([s * axe(.22), .22 + h, av]));
      const avantPied = q.pos.length;
      q.dans(M.chaine(M.t(s * (axe(.22) + .012), h, av), M.ry(s * (.11 + pied)), cfg.chaussure ? M.s(1.25 * (pose.pieds || 1), 1.14 * (pose.pieds || 1), 1.22 * (pose.pieds || 1)) : M.s(1.02 * (pose.pieds || 1), 1.01 * (pose.pieds || 1), 1.04 * (pose.pieds || 1))), b => (cfg.chaussure ? soulier : chaussure)(b, cfg, s));
      q.mat = avant0; q.plie = null;
      let bas = Infinity;
      for (let i = avantPied + 1; i < q.pos.length; i += 3) bas = Math.min(bas, q.pos[i]);
      return bas;
  }

  /* ═══ Mannequin : un tronc lisse, sans détail, aux vraies épaules ═══
     Il porte les hauts sans manches et sert seul à régler les attaches (?mannequin). */
  function torseNu(q, col) {
    q.tour([[2.6, .11, .1], [2.53, .2, .13], [2.46, .3, .15], [2.38, .265, .17], [2.24, .225, .16], [2.1, .22, .16], [1.98, .28, .2], [1.86, .34, .24], [1.78, .3, .22]], 16, col, { o: { lisse: 1 } });
  }

  /* ═══ Hauts à forte silhouette : chasuble à bretelles, robe de bal, poncho, blouson, combinaison, armure ═══ */
  const LONGS = ["bretelles", "bal", "armure", "blouson"];
  function hautsNeufs(q, cfg) {
    const haut = cfg.top, c = cfg.topCol, a = cfg.topAcc, k = cfg.beltCol || "#2E2630", u = { o: { uni: 1 } };
    const rang = (n, y, rx, rz, f = () => 1) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, m = f(i, t); return [Math.sin(t) * rx * m, y, Math.cos(t) * rz * m]; });
    const nappe = (n, R, col, f) => q.peau(R.map(([y, rx, rz, pli = 0]) => rang(n, y, rx, rz, i => (i % 4 < 2 ? 1 : 1 - pli) * (f ? f(i) : 1))), col, { bouts: [0, 0], o: { uni: 1 } });
    torseNu(q, cfg.skin);
    q.grain = .1;
    if (haut === "bretelles") {
      nappe(20, [[2.6, .15, .13], [2.5, .3, .21], [2.3, .28, .21], [2.05, .3, .23], [1.86, .36, .28]], i => i % 3 ? a : nuance(a, .8));
      nappe(24, [[2.06, .315, .245], [1.9, .4, .32, .03], [1.68, .49, .39, .05], [1.46, .57, .46, .07]], () => c);
      for (const [y0, y1] of [[1.6, 1.565], [1.52, 1.485]]) { const r = y => .49 + (1.68 - y) * .36; q.peau([rang(24, y0, r(y0) + .008, r(y0) * .8 + .006, i => i % 4 < 2 ? 1 : .94), rang(24, y1, r(y1) + .008, r(y1) * .8 + .006, i => i % 4 < 2 ? 1 : .94)], BLANC, { bouts: [0, 0], o: { uni: 1 } }); }
      q.plaque([[-.17, 2.31, .255], [.17, 2.31, .255], [.22, 2.04, .265], [-.22, 2.04, .265]], c);
      for (const m of [-1, 1]) {
        q.tube([[m * .15, 2.28, .26, .04, .5], [m * .19, 2.48, .22, .04, .5], [m * .2, 2.57, .06, .04, .5], [m * .17, 2.4, -.22, .04, .5], [m * .14, 2.08, -.25, .04, .5]], 6, c, u);
        q.boule(m * .15, 2.28, .29, .042, .042, .022, cfg.hatAcc || "#D2554F", { n: 8, m: 4 });
        q.plaque([[m * .015, 2.57, .19], [m * .19, 2.57, .18], [m * .17, 2.44, .262], [m * .04, 2.46, .262]], BLANC);
        q.tri([0, 2.47, .28], [m * .13, 2.53, .27], [m * .12, 2.43, .28], k, u).tri([0, 2.47, .28], [m * .12, 2.43, .28], [m * .13, 2.53, .27], k, u);
      }
      q.boule(0, 2.47, .285, .035, .035, .025, k, { n: 7, m: 4 });
    } else if (haut === "bal") {
      const o = cfg.ourlet ?? 1.22, raie = i => i % 2 ? c : a;
      nappe(20, [[2.6, .15, .13], [2.5, .3, .21], [2.3, .26, .2], [2.08, .24, .19]], raie);
      nappe(32, [[2.1, .25, .2], [1.92, .46, .38, .04], [1.66, .66, .55, .08], [1.42, .8, .68, .1], [o, .86, .74, .12]], raie);
      nappe(32, [[o + .01, .855, .735, .12], [o - .09, .84, .72, .14]], () => BLANC);
      nappe(32, [[1.5, .772, .652, .095], [1.44, .802, .682, .1]], () => k);
      q.tour([[2.13, .252, .202], [2.05, .285, .228]], 14, k, { bouts: [0, 0] });
      q.peau([rang(16, 2.6, .17, .15), rang(16, 2.47, .34, .25, i => i % 2 ? 1 : .8)], k, { bouts: [0, 0], o: { uni: 1 } });
      for (const y of [2.36, 2.24]) for (const m of [-1, 1]) q.tri([0, y, .232], [m * .12, y + .06, .228], [m * .075, y - .03, .232], k, u).tri([0, y, .232], [m * .075, y - .03, .232], [m * .12, y + .06, .228], k, u);
    } else if (haut === "poncho") {
      /* une grande toile raide, pointue sur les côtés, barrée d'un zigzag */
      const n = 24, pointe = (y, rx, rz, d) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [Math.sin(t) * rx, y - d * Math.abs(Math.sin(t)), Math.cos(t) * rz]; });
      const R = [pointe(2.64, .18, .16, 0), pointe(2.46, .44, .31, .02), pointe(2.22, .6, .42, .06), pointe(2.04, .69, .48, .1), pointe(1.86, .78, .55, .16), pointe(1.72, .84, .6, .2)];
      q.peau(R, (i, j) => { const z = i % 6 < 3 ? i % 3 : 2 - i % 3; return j === (z > 0 ? 2 : 3) ? a : c; }, { bouts: [0, 0], o: { uni: 1 } });
      q.peau([R[5], R[5].map(([x, y, z]) => [x * 1.01, y - .05, z * 1.01])], nuance(c, .7), { bouts: [0, 0], o: { uni: 1 } });
      for (const m of [-1, 1]) q.tube([[m * .12, 2.42, .33, .022], [m * .14, 2.05, .5, .022], [m * .15, 1.55, .58, .022]], 5, k, u);
      q.boite(-.17, 2.18, .47, .14, .1, .02, BLANC, { uni: 1 });
    } else if (haut === "blouson") {
      /* longue chemise rayée, cravate, et blouson court ouvert par-dessus */
      nappe(28, [[2.56, .2, .16], [2.3, .3, .23], [1.95, .38, .3], [1.6, .46, .37, .02], [1.28, .52, .43, .03]], i => i % 2 ? a : nuance(a, .86));
      q.tube([[0, 2.52, .21, .035, .35], [0, 2.3, .272, .055, .25], [0, 1.98, .34, .085, .2], [0, 1.82, .372, .008, .2]], 6, k, u);
      const R = [[2.62, .19, .17], [2.5, .4, .28], [2.3, .45, .33], [2.08, .48, .37], [2.02, .44, .34]].map(r => rang(20, ...r));
      q.peau(R, (i, j) => (i === 0 || i === 19) ? null : j === 3 ? nuance(c, .76) : c, { bouts: [0, 0], o: { uni: 1 } });
      for (const m of [-1, 1]) q.boite(m * .27, 2.2, .3, .17, .04, .03, nuance(c, .78), { uni: 1 });
    } else if (haut === "combinaison") {
      q.tour([[2.6, .16, .14], [2.5, .32, .22], [2.3, .34, .24], [2.08, .31, .23], [1.95, .34, .26]], 14, c, { bouts: [0, 0] });
      q.tour([[2.68, .17, .15], [2.55, .24, .2]], 12, BLANC, { bouts: [0, 0] });
      q.tour([[2.07, .325, .245], [1.99, .35, .268]], 14, k, { bouts: [0, 0] });
      q.boite(0, 2.03, .265, .1, .09, .03, "#C8C4BC", { uni: 1 });
      for (const m of [-1, 1]) q.boite(m * .15, 2.3, .245, .14, .12, .03, nuance(c, .82), { uni: 1 }).boite(m * .15, 2.355, .262, .15, .035, .02, nuance(c, .68), { uni: 1 });
      q.tube([[-.22, 2.54, .14, .032, .5], [0, 2.3, .27, .032, .5], [.24, 2.05, .26, .032, .5]], 5, k, u);
    } else {
      /* armure : plastron bombé, épaulières, tassettes en trois étages */
      q.tour([[2.6, .17, .15], [2.5, .34, .25], [2.34, .37, .29], [2.16, .28, .23]], 10, c, { bouts: [0, 0] });
      q.tour([[2.17, .25, .2], [2.04, .27, .21]], 10, k, { bouts: [0, 0] });
      for (const [y, r] of [[2.07, .34], [1.9, .41], [1.73, .48]]) q.tour([[y, r - .07, (r - .07) * .8], [y - .2, r + .03, (r + .03) * .8], [y - .22, r, r * .8]], 10, c, { bouts: [0, 0] });
      q.boite(0, 2.36, .29, .055, .19, .03, BLANC, { uni: 1 }).boite(0, 2.39, .292, .15, .055, .03, BLANC, { uni: 1 });
      for (const m of [-1, 1]) q.boule(m * .37, 2.48, 0, .17, .13, .17, c, { n: 10, m: 6 });
    }
    q.grain = .25;
  }

  /* ═══ Buste, bas et dos ═══ */
  function buste(q, cfg, pose) {
    const haut = cfg.top, c = cfg.topCol, a = cfg.topAcc, b = cfg.botCol;
    q.grain = .25;
    if (haut !== "robe" && haut !== "manteau" && haut !== "chasuble" && haut !== "patchwork" && !LONGS.includes(haut)) {
      if (cfg.bottom === "volants") {
        /* deux étages de volants qui ondulent, ourlet clair */
        const n = 22, o = cfg.ourlet ?? 1.5, r = (y, rx, rz, pli) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, k = i % 2 ? 1 - pli : 1 + pli * .4; return [Math.sin(t) * rx * k, y + (i % 2 ? .035 : 0) * (pli > .05 ? 1 : 0), Math.cos(t) * rz * k]; });
        q.grain = .12;
        for (const [haut2, bas2, r0, r1] of [[1.86, o, .36, .64], [1.99, 1.7, .29, .52]]) {
          q.peau([r(haut2, r0, r0 * .77, 0), r(bas2, r1, r1 * .82, .14)], i => nuance(b, i % 2 ? .84 : 1.06), { bouts: [1, 0], o: { uni: 1 } });
          q.peau([r(bas2 + .005, r1 + .004, r1 * .82 + .004, .14), r(bas2 - .045, r1 + .02, r1 * .82 + .016, .14)], cfg.shortRev || nuance(b, 1.35), { bouts: [0, 0], o: { uni: 1 } });
        }
        q.grain = .25;
      } else if (pantalon(cfg)) {
        q.tour(cfg.bottom === "baggy" ? [[2.02, .298, .228], [1.9, .378, .286], [1.75, .382, .272], [1.64, .31, .21]]
          : [[2.02, .295, .222], [1.9, .36, .27], [1.74, .37, .27], [1.62, .3, .22], ...(cfg.bottom === "large" || cfg.bottom === "evase" ? [[1.52, .22, .18]] : [])], 12, b, { bouts: [0, 1] });
        if (cfg.bottom === "large" || cfg.bottom === "cargo") for (const m of [-1, 1]) q.boite(m * .27, 1.8, .25, .13, .12, .03, cfg.shortRev || nuance(b, 1.25), { uni: 1 });
      } else if (cfg.bottom === "jupe") {
        const n = 18, o = cfg.ourlet ?? 1.6, r = (y, rx, rz, pli) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, k = i % 2 ? 1 - pli : 1; return [Math.sin(t) * rx * k, y, Math.cos(t) * rz * k]; });
        q.grain = .1;
        const assise = pose.assis ? p => p.map(v => v[2] > 0 ? [v[0], v[1] + (1.98 - v[1]) * .55 * Math.min(1, v[2] / .3), v[2] * 1.45] : v) : p => p;
        q.peau([r(1.98, .29, .22, 0), assise(r(1.84, .39, .31, .07)), assise(r(o, .55, .45, .11))], i => nuance(b, i % 2 ? .86 : 1.06), { bouts: [1, 0], o: { uni: 1 } });
        q.peau([assise(r(o + .01, .551, .451, .11)), assise(r(o - .02, .558, .457, .11))], nuance(b, .92), { bouts: [0, 0], o: { uni: 1 } });
        q.grain = .25;
      } else {
        q.tour([[1.98, .29, .22], [1.86, .38, .28], [1.74, .39, .28]], 12, b);
      }
      q.tour([[2.04, .292, .218], [1.95, .3, .225]], 12, cfg.beltCol || a, { bouts: [0, 0] });
      for (const [x, y, l, h] of [[0, 2.055, .22, .04], [0, 1.935, .22, .04], [-.09, 1.995, .042, .12], [.09, 1.995, .042, .12]]) q.boite(x, y, .232, l, h, .03, BLANC, { uni: 1 });
      q.boite(-.03, 1.995, .236, .07, .03, .025, BLANC, { uni: 1 });
      for (const x of [-.18, .18]) q.boite(x, 1.995, .188, .04, .13, .04, nuance(cfg.beltCol || a, .78), { uni: 1 });
    }
    if (haut === "chasuble") {
      /* le pull sombre dessous, la chasuble évasée par-dessus, carreaux en trois tons */
      torseNu(q, cfg.skin);
      q.tour([[2.6, .15, .13], [2.5, .31, .21], [2.34, .33, .23], [2.1, .29, .22], [1.9, .33, .25]], 14, a, { bouts: [0, 0] });
      const n = 24, tons = [nuance(c, 1.32), c, nuance(c, .82)], o = cfg.ourlet && cfg.ourlet < 1.4 ? cfg.ourlet : 1.28;
      const rang = (y, rx, rz, pli) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, k = i % 4 < 2 ? 1 : 1 - pli; return [Math.sin(t) * rx * k, y, Math.cos(t) * rz * k]; });
      const R = [rang(2.34, .345, .245, 0), rang(2.16, .31, .238, 0), rang(1.98, .34, .265, 0), rang(1.82, .42, .33, .04), rang(1.64, .5, .4, .07), rang(1.46, .58, .47, .09), rang(o, .66, .54, .1)];
      q.grain = .08;
      q.peau(R, (i, j) => tons[(i % 2) + (j % 2)], { bouts: [0, 0], o: { uni: 1 } });
      q.peau([rang(o + .005, .663, .543, .1), rang(o - .07, .69, .565, .12)], "#F6F1EA", { bouts: [0, 0], o: { uni: 1 } });
      for (const s of [-1, 1]) {
        q.tube([[s * .22, 2.32, .25, .035], [s * .26, 2.54, .17, .035], [s * .25, 2.6, -.04, .035], [s * .18, 2.34, -.24, .035]], 5, c);
        q.plaque([[s * .02, 2.6, .17], [s * .24, 2.56, .2], [s * .2, 2.4, .275], [s * .05, 2.46, .265]], "#F6F1EA");
      }
      q.boule(0, 2.44, .28, .05, .06, .04, cfg.beltCol || "#C4544C", { n: 7, m: 4 });
      q.grain = .25;
    }
    if (haut === "patchwork") {
      /* grande robe-pull à carrés : elle est teinte case par case à la fin (voir PATCH) */
      torseNu(q, cfg.skin);
      const n = 24, rang = ([y, rx, rz]) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [Math.sin(t) * rx, y, Math.cos(t) * rz]; });
      const R = [[2.6, .16, .14], [2.5, .32, .22], [2.36, .34, .24], [2.19, .33, .25], [2.02, .36, .28], [1.85, .4, .31], [1.68, .45, .35], [1.51, .5, .4], [1.34, .54, .43]];
      q.grain = .08;
      q.peau(R.map(rang), (i, j) => CARRES[(Math.floor(i / 2) + 2 * j) % 5], { bouts: [0, 0], o: { uni: 1 } });
      q.peau([rang([1.35, .545, .435]), rang([1.28, .55, .44])], "#F6F1EA", { bouts: [0, 0], o: { uni: 1 } });
      q.tour([[2.64, .15, .13], [2.57, .19, .16]], 14, "#F6F1EA", { bouts: [0, 0] });
      q.grain = .25;
    }
    if (haut === "tshirt") {
      /* t-shirt droit qui retombe sur la ceinture, encolure côtelée et motif */
      q.tour([[2.6, .14, .125], [2.5, .29, .2], [2.38, .32, .22], [2.2, .285, .22], [2.04, .31, .24], [1.95, .35, .265]], 14, c, { bouts: [1, 0] });
      q.tour([[1.98, .355, .27], [1.93, .365, .278]], 14, nuance(c, .82), { bouts: [0, 0] });
      q.tour([[2.6, .155, .14], [2.54, .18, .155]], 12, a, { bouts: [0, 0] });
      q.boite(0, 2.24, .235, .17, .17, .02, a, { uni: 1 }).boite(0, 2.24, .247, .08, .08, .012, BLANC, { uni: 1 });
    }
    else if (["cape", "oversize"].includes(haut)) {
      torseNu(q, cfg.skin);
      const R = { cape: [[2.58, .16, .14], [2.48, .33, .23], [2.25, .42, .32], [1.95, .55, .43], [1.66, .68, .54]],
        oversize: [[2.58, .19, .16], [2.5, .46, .28], [2.4, .58, .33], [2.1, .61, .35], [1.76, .63, .38], [1.56, .64, .4]] }[haut];
      q.grain = .12;
      const avant = q.mat, [y, rx, rz] = R[R.length - 1];
      if (haut === "oversize") q.mat = M.mul(avant, M.s(.8, 1, .84));
      q.tour(R, 12, c, { bouts: [0, 0] });
      q.tour([[y, rx, rz], [y - .04, rx - .03, rz - .03]], 12, nuance(c, .72), { bouts: [0, 0] });
      if (haut === "oversize") { q.tour([[1.62, .655, .415], [1.46, .6, .385]], 12, a, { bouts: [0, 0] }); q.boite(0, 1.86, .4, .5, .24, .04, nuance(c, .8), { uni: 1 }); }
      if (haut === "cape") { q.tour([[2.56, .24, .22], [2.38, .47, .37]], 12, a, { bouts: [0, 0] }); q.boule(0, 2.36, .38, .07, .07, .04, nuance(a, .6), { n: 8, m: 4 }); }
      if (haut !== "cape") q.tour([[2.64, .16, .14], [2.56, .2, .17]], 12, a, { bouts: [0, 0] });
      q.mat = avant;
    }
    else if (haut === "crop") {
      torseNu(q, cfg.skin);
      q.tour([[2.56, .135, .125], [2.47, .24, .18], [2.38, .283, .19], [2.30, .262, .205], [2.21, .238, .188]], 16, c, { bouts: [0, 0] });
      q.tour([[2.25, .248, .196], [2.20, .248, .196]], 16, nuance(c, .8), { bouts: [0, 0] });
      if (!cfg.sansManches) for (const s of [-1, 1]) q.tri([0, 2.5, .15], [s * .17, 2.52, .12], [s * .11, 2.39, .225], nuance(c, .62));
      else q.tour([[2.62, .13, .12], [2.52, .15, .135]], 12, nuance(c, .8), { bouts: [0, 0] });
      q.boite(.08, 2.385, .222, .12, .07, .048, a).boite(0, 2.33, .22, .165, .13, .05, a).boite(0, 2.335, .248, .045, .045, .01, nuance(a, .5)).boite(0, 2.43, .212, .075, .05, .04, nuance(a, .7));
      for (const s of [-1, 1]) q.tube([[s * .12, 2.56, .11, .012], [s * .03, 2.43, .215, .012]], 4, nuance(a, .7), { o: { uni: 1 } });
    } else if (haut === "hoodie") q.dans(M.s(.83, 1, .88), q => {   /* près du corps : à pleine largeur il faisait une boîte */
      q.grain = .08;
      q.tour([[2.56, .15, .13], [2.48, .32, .22], [2.28, .35, .255], [1.96, .418, .308], [1.87, .41, .3]], 12, c);
      q.tour([[1.96, .432, .322], [1.84, .416, .308]], 12, nuance(c, .86), { bouts: [0, 0] });
      q.tour([[2.64, .22, .19, -.04], [2.52, .32, .25, -.05]], 11, nuance(c, 1.08), { bouts: [0, 0] });
      q.boule(0, 2.42, -.22, .24, .2, .13, c, { n: 9, m: 5 });
      if (cfg.empiece) {
        const rangs = [[2.47, -.25, -.02], [2.36, -.29, .05], [2.24, -.33, .13], [2.12, -.37, -.02], [2.0, -.39, -.16]].map(([y, xa, xb]) => {
          const u = (2.28 - y) / .32, rx = Math.max(.31, .35 + .068 * u), rz = Math.max(.225, .255 + .053 * u);
          return [0, .33, .66, 1].map(k => { const x = xa + (xb - xa) * k; return [x, y, rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)) + .018]; });
        });
        for (let j = 0; j < rangs.length - 1; j++) for (let i = 0; i < 3; i++) q.quad(rangs[j][i], rangs[j + 1][i], rangs[j + 1][i + 1], rangs[j][i + 1], cfg.empiece);
      }
      /* poche ventrale à rabat, épousant la courbure, et cordons */
      const pc = cfg.pocheCol || nuance(c, cfg.pocheK ?? 1.09);
      /* la poche suit le ventre : z pris sur la section du sweat à cette hauteur */
      const Po = (cfg.salopette || cfg.rayures ? [] : [[2.22, .23], [2.06, .34], [1.95, .34]]).map(([y, l]) => {
        const u = (2.28 - y) / .32, rx = .35 + .068 * u, rz = .255 + .053 * u;
        return [-1, -.5, 0, .5, 1].map(k => [k * l, y, rz * Math.sqrt(1 - (k * l / rx) ** 2) + .024]);
      });
      if (Po.length) for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) q.quad(Po[j][i], Po[j + 1][i], Po[j + 1][i + 1], Po[j][i + 1], pc);
      const bord = Po.length ? [...Po[0], Po[1][4], ...[...Po[2]].reverse(), Po[1][0]] : [];
      bord.forEach((p, i) => { const n2 = bord[(i + 1) % bord.length]; q.quad(p, [p[0], p[1], p[2] - .035], [n2[0], n2[1], n2[2] - .035], n2, nuance(c, .64)); });
      if (Po.length) q.boite(0, 2.06, .33, .24, .05, .025, nuance(pc, .8), { uni: 1 });
      /* section du sweat à la hauteur y, pour ce qui se pose dessus */
      const sect = y => { const u = (2.28 - y) / .32; return [.35 + .068 * u, .255 + .053 * u]; };
      if (cfg.rayures) for (const y of [2.31, 2.1]) q.tour([y, y - .09].map(h => { const [rx, rz] = sect(h); return [h, rx + .008, rz + .008]; }), 12, cfg.rayures, { bouts: [0, 0] });
      if (cfg.salopette) {
        const B = [[2.32, .19], [2.14, .22], [1.96, .27]].map(([y, l]) => { const [rx, rz] = sect(y); return [-1, -.5, 0, .5, 1].map(k => [k * l, y, rz * Math.sqrt(1 - (k * l / rx) ** 2) + .022]); });
        for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) q.quad(B[j][i], B[j + 1][i], B[j + 1][i + 1], B[j][i + 1], cfg.salopette);
        q.tour([[1.975, .425, .315], [1.86, .425, .316]], 12, cfg.salopette, { bouts: [0, 0] });
        for (const s of [-1, 1]) {
          q.tube([[s * .16, 2.3, .275, .032], [s * .18, 2.46, .235, .032], [s * .2, 2.56, .12, .03]], 6, cfg.salopette, { o: { uni: 1 } });
          q.boule(s * .15, 2.27, .285, .038, .038, .022, cfg.topAcc, { n: 8, m: 4 });
          q.tube([[s * .2, 2.56, .02, .03], [s * .13, 2.44, -.25, .032], [-s * .04, 2.24, -.3, .032], [-s * .17, 1.97, -.315, .032]], 6, cfg.salopette, { o: { uni: 1 } });
        }
      }
      for (const s of [-1, 1]) q.tube([[s * .075, 2.54, .15, .02], [s * .085, 2.38, .262, .018], [s * .09, 2.28, .27, .026]], 5, a, { o: { uni: 1 } });
      q.grain = .25;
    });
    else if (haut === "patchwork" || haut === "chasuble") { /* dessinés plus haut */ }
    else if (["bretelles", "bal", "poncho", "blouson", "combinaison", "armure"].includes(haut)) hautsNeufs(q, cfg);
    else if (haut === "manteau") {
      /* manteau long et évasé, croisé, à col rabattu */
      const o = cfg.ourlet ?? 1.32;
      const R = [[2.56, .15, .13], [2.47, .31, .21], [2.2, .31, .23], [1.96, .34, .255], [1.68, .46, .36], [o, .6, .48]];
      const sect = y => { for (let i = 1; i < R.length; i++) if (y >= R[i][0]) { const [y0, x0, z0] = R[i - 1], [y1, x1, z1] = R[i], k = (y - y1) / (y0 - y1); return [x1 + (x0 - x1) * k, z1 + (z0 - z1) * k]; } return [R[R.length - 1][1], R[R.length - 1][2]]; };
      const sur = (x, y, plus = .012) => { const [rx, rz] = sect(y); return [x, y, rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)) + plus]; };
      q.grain = .12;
      q.tour(R, 16, c, { bouts: [1, 0] });
      q.tour([[o + .07, sect(o + .07)[0] + .012, sect(o + .07)[1] + .012], [o - .01, .612, .492]], 16, a, { bouts: [0, 0] });
      q.tube([2.3, 2.1, 1.9, 1.7, 1.5, o + .06].map(y => [...sur(.015, y, .006), .012]), 5, nuance(c, .68), { o: { uni: 1 } });
      for (const y of [2.3, 2.12, 1.82, 1.62]) for (const s of [-1, 1]) q.boule(...sur(s * .11, y, .022), .036, .036, .022, cfg.boutons || a, { n: 8, m: 4 });
      q.tour([[2.02, sect(2.02)[0] + .015, sect(2.02)[1] + .015], [1.94, sect(1.94)[0] + .015, sect(1.94)[1] + .015]], 16, cfg.beltCol || nuance(c, .7), { bouts: [0, 0] });
      q.boite(0, 1.98, sect(1.98)[1] + .035, .12, .1, .025, cfg.boutons || a, { uni: 1 });
      for (const s of [-1, 1]) { const A = [s * .03, 2.5, .2], B = [s * .2, 2.54, .15], C = [s * .24, 2.36, .24], D = [s * .06, 2.3, .27]; for (const [p, q2, r] of [[A, B, C], [A, C, D]]) q.tri(p, q2, r, cfg.col || a, { uni: 1 }).tri(p, r, q2, cfg.col || a, { uni: 1 }); }
      q.grain = .25;
    } else {
      const o = cfg.ourlet ?? 1.6, jc = cfg.jupeCol || c, simple = !cfg.ourlet && !cfg.pepins && !cfg.marin;
      q.tour([[2.55, .13, .115], [2.47, .26, .175], [2.25, .24, .18], [2.05, .28, .21]], 14, c, { bouts: [1, 0] });
      if (simple) {
        const n = 18, rang = (y, rx, rz, pli) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, k = i % 3 === 0 ? 1 - pli : 1 + pli * .3; return [Math.sin(t) * rx * k, y, Math.cos(t) * rz * k]; });
        q.grain = .12;
        q.peau([rang(2.05, .281, .211, 0), rang(1.86, .43, .34, .08), rang(1.54, .66, .53, .14)], i => nuance(jc, i % 3 === 0 ? .82 : 1.03), { bouts: [0, 0] });
        q.peau([rang(1.6, .632, .507, .132), rang(1.52, .675, .543, .142)], cfg.topAcc, { bouts: [0, 0] });
        q.tour([[2.11, .288, .218], [2.0, .31, .235]], 14, cfg.beltCol || cfg.topAcc, { bouts: [0, 0] });
        q.grain = .25;
      } else q.peau([[2.05, .281, .211, 1], [1.82, .4, .31, .88], [o, .56, .44, .88]].map(([y, rx, rz, k]) => Array.from({ length: 14 }, (_, i) => {
        const t = i / 14 * TAU, f = i === 1 || i === 13 ? k : 1;
        return [Math.sin(t) * rx * f, y, Math.cos(t) * rz * f];
      })), (i, j) => i === 1 || i === 13 ? nuance(jc, .88) : i === 2 || i === 11 ? nuance(jc, .9) : jc, { bouts: [0, 0] });
      if (!simple) q.tour([[o + .085, .535, .418], [o - .015, .575, .45]], 14, nuance(jc, .78), { bouts: [0, 0] });
      for (const s of cfg.marin ? [] : [-1, 1]) {
        const bas = cfg.pepins ? .075 : 0, col = cfg.pepins ? "#6E9A5C" : "#F2EEE8";
        const L = [[.004, 2.515, .192], [.035, 2.47 - bas * .6, .22], [.1, 2.445 - bas, .232], [.19, 2.46, .212], [.2, 2.49, .188], [.1, 2.535, .17]].map(([x, y, z]) => [s * x, y, z]);
        const m = [s * .095, 2.495, .222];
        L.forEach((p, i) => { const n2 = L[(i + 1) % L.length]; s > 0 ? q.tri(m, p, n2, col, { uni: 1 }) : q.tri(m, n2, p, col, { uni: 1 }); });
      }
      if (cfg.pepins) {
        for (const [y, rx, rz, n, d] of [[1.92, .352, .27, 10, 0], [1.73, .475, .374, 12, .5]]) for (let i = 0; i < n; i++) {
          const t = (i + d) / n * TAU;
          q.boule(Math.sin(t) * (rx + .004), y, Math.cos(t) * (rz + .004), .03, .045, .018, cfg.pepins, { n: 6, m: 4, o: { uni: 1 } });
        }
      }
      if (cfg.pepins) q.tour([[o + .04, .56, .445], [o - .035, .6, .48]], 14, cfg.topAcc, { bouts: [0, 0] });
      if (cfg.marin) {
        const blanc = "#F4F0E8", lisere = "#384A70", u = { o: { uni: 1 } };
        for (const s of [-1, 1]) {
          q.tube([[s * .165, 2.52, .19, .042, .3], [s * .09, 2.42, .212, .04, .3], [0, 2.32, .228, .02, .4]], 6, blanc, u);
          q.tube([[s * .2, 2.51, .188, .008], [s * .12, 2.4, .222, .008], [s * .012, 2.29, .238, .008]], 4, lisere, u);
          q.tube([[0, 2.31, .236, .016], [s * .04, 2.22, .245, .022, .4]], 5, "#D2554F", u);
        }
        q.boule(0, 2.31, .238, .04, .035, .025, "#D2554F", { n: 8, m: 5 });
        const P = [[-.21, 2.54, -.19], [.21, 2.54, -.19], [.21, 2.3, -.228], [-.21, 2.3, -.228]];
        q.quad(P[0], P[3], P[2], P[1], blanc, { uni: 1 }).quad(...P, blanc, { uni: 1 });
        q.tube([[-.19, 2.52, -.2, .009], [-.19, 2.32, -.232, .009], [.19, 2.32, -.232, .009], [.19, 2.52, -.2, .009]], 4, lisere, u);
        q.tour([[o + .06, .56, .44], [o + .03, .568, .447]], 14, blanc, { bouts: [0, 0] });
      }
    }
    q.tube([[0, 2.42, -.02, .125], [0, 2.8, 0, .12]], 10, cfg.skin);

    q.grain = 1;

    /* dans le dos */
    const avantDos = q.mat, avantPlie = q.plie;
    if (cfg.back) q.plie = horsDuCorps(q, cfg.back === "cape" ? .09 : .035);
    if (["cape", "oversize"].includes(cfg.top)) q.mat = M.chaine(q.mat, M.t(0, 0, -.15));
    if (["parasol", "filet", "baluchon"].includes(cfg.back)) {
      const sangle = "#6A4430", u = { o: { uni: 1 } };
      q.tube([[-.22, 2.56, .06, .05, .35], [-.06, 2.36, .27, .05, .35], [.15, 2.12, .29, .05, .35], [.34, 1.92, .22, .05, .35], [.42, 1.82, 0, .05, .35], [.3, 1.95, -.27, .05, .35], [0, 2.3, -.31, .05, .35], [-.22, 2.56, -.06, .05, .35]], 6, sangle, u);
      q.boule(.02, 2.25, .31, .055, .06, .03, cfg.boutons || "#F0C050", { n: 7, m: 4 });
    }
    if (cfg.back === "sac") {
      /* gros sac à dos : il déborde de chaque côté, bretelles visibles devant */
      const c = cfg.dosCol || cfg.hatMain || cfg.topAcc, a = cfg.dosAcc || cfg.hatAcc || cfg.beltCol || nuance(c, 1.3), u = { o: { uni: 1 } };
      q.grain = .15;
      q.tour([[2.48, .3, .13, -.4], [2.36, .5, .23, -.47], [1.72, .54, .26, -.5], [1.48, .47, .21, -.47], [1.42, .3, .12, -.44]], 10, c, { carre: .65, bouts: [1, 1] });
      q.tour([[2.46, .44, .22, -.49], [2.3, .55, .28, -.5], [2.1, .56, .29, -.5]], 10, nuance(c, 1.14), { carre: .65, bouts: [1, 0] });
      q.tour([[1.92, .36, .08, -.76], [1.58, .36, .08, -.76]], 8, a, { carre: .65, bouts: [1, 1] });
      for (const m of [-1, 1]) {
        q.tour([[1.98, .13, .14, -.46, m * .6], [1.52, .14, .15, -.46, m * .6]], 8, a, { carre: .65, bouts: [1, 1] });
        q.tube([[m * .24, 2.44, -.24, .04], [m * .25, 2.5, .04, .04], [m * .23, 2.4, .23, .042], [m * .25, 2.05, .27, .042], [m * .33, 1.85, .05, .036], [m * .42, 1.65, -.3, .03]], 5, nuance(c, .8), u);
        q.boite(m * .24, 2.22, .285, .085, .07, .035, cfg.boutons || "#F8D870", { uni: 1 });
      }
      q.tube([[.64, 2.04, -.4, .012], [.72, 1.8, -.34, .012]], 4, "#5A4038", u);
      q.boule(.74, 1.7, -.33, .1, .11, .08, cfg.boutons || "#F8D870", { n: 7, m: 4 });
    } else if (cfg.back === "cape") {
      /* cape à grands plis, bord ondulé, doublure d'une autre teinte, fermoir devant */
      const c = cfg.dosCol || cfg.hatMain, dedans = cfg.dosAcc || cfg.hatAcc || nuance(c, .7), N = 10;
      const rang = (y, l, z, pli, onde = 0) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N * 2 - 1, k = i % 2 ? 1 : -1; return [u * l, y + (i % 2) * onde, z + k * pli + u * u * (l * .35)]; });
      const R = [rang(2.5, .25, -.22, .01), rang(2.1, .55, -.42, .06), rang(1.5, .82, -.58, .11), rang(.9, .98, -.72, .14, .13)];
      q.grain = .12;
      for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < N; i++) {
        const A = R[j][i], B = R[j + 1][i], C = R[j + 1][i + 1], D = R[j][i + 1], col = i % 2 ? c : nuance(c, .86);
        q.tri(A, B, C, col).tri(A, C, D, col).tri(A, C, B, dedans).tri(A, D, C, dedans);
      }
      for (let i = 0; i < N; i++) { const A = R[3][i], B = R[3][i + 1], h = p => [p[0], p[1] + .09, p[2] - .012]; q.quad(A, B, h(B), h(A), cfg.topAcc || dedans, { uni: 1 }).quad(A, h(A), h(B), B, cfg.topAcc || dedans, { uni: 1 }); }
      for (const m of [-1, 1]) { q.tube([[m * .24, 2.47, -.2, .07], [m * .27, 2.49, .08, .07], [m * .08, 2.44, .24, .05]], 6, nuance(c, 1.12), { o: { uni: 1 } }); }
      q.boule(0, 2.42, .27, .075, .075, .045, cfg.boutons || "#F8D870", { n: 8, m: 4 });
    } else if (cfg.back === "ailes") {
      /* deux ailes : un bras d'os relevé, trois rangs de plumes arrondies */
      const c = cfg.hatMain || "#F4F0E8", a = cfg.hatAcc || nuance(c, 1.15), u = { o: { uni: 1 } };
      q.grain = .1;
      for (const s of [-1, 1]) {
        const os = [[.14, 2.22], [.55, 2.62], [.95, 2.8], [1.28, 2.72]], P = ([x, y], z) => [s * x, y, z];
        q.tube(os.map((p, i) => [...P(p, -.36 - i * .05), .075 - i * .016]), 6, a, u);
        const plume = (x, y, z, dx, dy, r, col) => q.tube([[...P([x, y], z), r * .85, .3], [...P([x + dx * .55, y + dy * .55], z - .015), r * 1.45, .22], [...P([x + dx * .9, y + dy * .9], z - .02), r * 1.05, .22], [...P([x + dx, y + dy], z - .02), .012, .3]], 6, col, u);
        [[.3, 2.35, .02, -.52, .1], [.48, 2.5, .12, -.66, .11], [.68, 2.62, .24, -.76, .12], [.9, 2.7, .38, -.76, .12], [1.08, 2.72, .52, -.62, .11], [1.24, 2.7, .54, -.34, .095]].forEach(([x, y, dx, dy, r], i) => plume(x, y, -.43 - (i % 2) * .025, dx, dy, r, i % 2 ? nuance(c, .9) : c));
        [[.34, 2.4, .04, -.3, .1], [.6, 2.56, .14, -.34, .11], [.88, 2.68, .24, -.34, .11], [1.12, 2.7, .32, -.22, .09]].forEach(([x, y, dx, dy, r]) => plume(x, y, -.33, dx, dy, r, nuance(a, 1.05)));
      }
    } else if (cfg.back === "noeud") {
      const r = cfg.noeudCol || "#FFF4EC", u = { o: { uni: 1 } };
      for (const s of [-1, 1]) {
        q.tube([[0, 2.06, -.33, .045, .5], [s * .25, 2.17, -.4, .15, .35], [s * .47, 2.18, -.38, .11, .3]], 7, r, u);
        q.tube([[s * .04, 2.02, -.34, .05, .4], [s * .16, 1.76, -.47, .075, .3], [s * .24, 1.52, -.52, .09, .25]], 6, nuance(r, .9), u);
      }
      q.boule(0, 2.06, -.36, .1, .1, .08, nuance(r, .85), { n: 9, m: 5 });
    } else if (cfg.back === "bouee") {
      const pt = i => { const a = i / 16 * TAU; return [Math.sin(a) * .36, 2.08 + Math.cos(a) * .36, -.42, .11]; };
      for (let k = 0; k < 8; k++) q.tube([pt(2 * k), pt(2 * k + 1), pt(2 * k + 2)], 8, k % 2 ? "#F4F0E8" : "#D2554F", { o: { uni: 1 } });
    } else if (cfg.back === "bambou") {
      const A = [-.52, 1.55, -.4], B = [.58, 2.75, -.42], at = k => A.map((v, i) => v + (B[i] - v) * k);
      for (let k = 0; k < 4; k++) q.tube([[...at(k / 4), .085], [...at((k + .9) / 4), .075]], 8, k % 2 ? "#8DB872" : "#7FA468");
      for (const k of [.25, .5, .75]) q.tube([[...at(k - .02), .1], [...at(k + .02), .1]], 8, "#5C7C50");
      for (const [dx, dy] of [[.3, .06], [.16, .26], [-.06, .28]]) q.tube([[...B, .02, .3], [B[0] + dx * .5, B[1] + dy * .5, B[2], .085, .2], [B[0] + dx, B[1] + dy, B[2], .004, .2]], 6, "#8DB872");
    } else if (cfg.back === "queue_dino") {
      /* grosse queue qui part sur le côté et se relève, cinq plaques dorsales */
      q.tube([[0, 1.9, -.24, .24], [.26, 1.52, -.62, .22], [.7, 1.24, -.82, .17], [1.14, 1.24, -.86, .1], [1.48, 1.56, -.84, .008]], 10, cfg.hatMain);
      for (const [x, y, z, h] of [[.08, 1.92, -.56, .17], [.36, 1.68, -.74, .17], [.68, 1.4, -.86, .15], [1.0, 1.32, -.9, .13], [1.26, 1.4, -.9, .1]]) q.tube([[x, y - .06, z + .03, h * .6, .4], [x + h * .25, y + h, z - h * .3, .004, .3]], 6, cfg.hatAcc, { o: { uni: 1 } });
    } else if (cfg.back === "queue_requin") {
      /* pédoncule épais qui part sur le côté et nageoire en croissant */
      const c = cfg.hatMain, u = { o: { uni: 1 } };
      q.tube([[0, 1.86, -.22, .2], [.34, 1.5, -.52, .17], [.66, 1.36, -.6, .11], [.9, 1.42, -.6, .075]], 9, c);
      q.tube([[.06, 1.74, -.18, .12], [.38, 1.4, -.46, .11], [.68, 1.29, -.54, .065]], 7, cfg.hatAcc || "#F4F4F4", u);
      const lame = (P, e, col) => { const D = P.map(([x, y, z]) => [x, y, z - e]), C = P[0], C2 = D[0]; for (let i = 1; i < P.length - 1; i++) q.tri(C, P[i], P[i + 1], col, { uni: 1 }).tri(C2, D[i + 1], D[i], col, { uni: 1 }); P.forEach((p, i) => { const n = P[(i + 1) % P.length], m = D[(i + 1) % P.length]; q.tri(p, D[i], m, nuance(col, .8), { uni: 1 }).tri(p, m, n, nuance(col, .8), { uni: 1 }); }); };
      const z = -.56;
      lame([[.86, 1.44, z], [.98, 1.52, z], [1.12, 1.82, z], [1.36, 2.12, z], [1.34, 1.72, z], [1.18, 1.44, z]], .08, c);
      lame([[.86, 1.44, z], [1.18, 1.44, z], [1.28, 1.14, z], [1.3, .82, z], [1.1, 1.06, z], [.96, 1.32, z]], .08, nuance(c, .92));
    } else if (cfg.back === "ailes_chauve") {
      for (const s of [-1, 1]) {
        const R = [s * .14, 2.2, -.34], C = [s * .86, 2.72, -.46], P = [[1.72, 2.6], [1.42, 2.04], [1.34, 1.6], [1.0, 1.8], [.74, 1.38], [.52, 1.78], [.16, 1.72]].map(([x, y]) => [s * x, y, -.48]);
        const face = (A, B, D, col) => q.tri(A, B, D, col, { uni: 1 }).tri(A, D, B, col, { uni: 1 });
        face(R, C, P[0], cfg.hatMain);
        for (let i = 0; i < P.length - 1; i++) face(R, P[i], P[i + 1], i % 2 ? nuance(cfg.hatMain, .86) : cfg.hatMain);
        q.tube([[...R, .055], [...C, .045], [...P[0], .012]], 6, nuance(cfg.hatMain, .7), { o: { uni: 1 } });
        for (const k of [2, 4]) q.tube([[...C, .03], [...P[k], .008]], 5, nuance(cfg.hatMain, .7), { o: { uni: 1 } });
      }
    } else if (cfg.back === "queue_licorne") {
      /* cinq mèches qui montent d'un nœud puis retombent en fontaine */
      ["#F8D870", "#F4A8B8", "#9CD4C4", "#9CC4F0", "#C4A4E4"].forEach((col, i) => {
        const d = (i - 2) * .11, z = (i % 2) * .09;
        q.tube([[0, 1.84, -.24, .07], [.28 + d * .4, 2.08 + d * .5, -.52 - z, .13], [.66 + d * .7, 2.0 + d * .8, -.62 - z, .15], [.94 + d, 1.52 + d * .6, -.6 - z, .11], [.9 + d * 1.5, 1.02 + d * .5, -.52 - z, .008]], 6, col);
      });
      q.boule(.07, 1.86, -.3, .13, .13, .13, "#FFF6FA", { n: 8, m: 5 });
    } else if (cfg.back === "sacoche") {
      const cuir = cfg.sacCol || "#8A5A3C";
      q.tube([[-.22, 2.56, .08, .058, .35], [-.04, 2.34, .29, .058, .35], [.22, 2.08, .31, .058, .35], [.5, 1.82, .22, .058, .35], [.64, 1.66, .06, .058, .35]], 6, cuir, { o: { uni: 1 } });
      q.tube([[-.22, 2.56, .04, .058, .35], [-.02, 2.32, -.29, .058, .35], [.28, 2.04, -.33, .058, .35], [.62, 1.68, -.06, .058, .35]], 6, cuir, { o: { uni: 1 } });
      q.dans(M.chaine(M.t(.72, 1.5, .02), M.s(1.4, 1.3, 1.35), M.t(-.66, -1.55, -.02)), w => {
        w.tour([[1.72, .15, .19, .02, .66], [1.6, .17, .22, .02, .68], [1.38, .16, .21, .02, .68], [1.34, .1, .15, .02, .68]], 10, cuir, { carre: .6 });
        w.tour([[1.74, .165, .205, .02, .665], [1.56, .185, .235, .02, .682]], 10, nuance(cuir, 1.22), { carre: .6, bouts: [1, 0] });
        w.boite(.87, 1.56, .02, .03, .09, .08, cfg.boutons || "#F0C050", { uni: 1 });
      });
    } else if (cfg.back === "parasol") {
      /* ombrelle bombée et opaque, bord festonné, manche posé sur l'épaule */
      const c = cfg.dosCol || cfg.hatAcc, a = cfg.dosAcc || cfg.topCol, C = [.66, 3.3, -.86], n = 10, u = { o: { uni: 1 } };
      q.grain = .1;
      const pt = (i, r, z) => { const t = i / n * TAU; return [C[0] + Math.sin(t) * r, C[1] + Math.cos(t) * r, C[2] + z]; };
      const sommet = [C[0], C[1], C[2] - .3];
      for (let i = 0; i < n; i++) {
        const col = i % 2 ? c : nuance(c, 1.16), A = pt(i, .5, -.18), B = pt(i + 1, .5, -.18), D = pt(i, .8, .06), E = pt(i + 1, .8, .06), M2 = pt(i + .5, .72, .02);
        q.tri(sommet, A, B, col, { uni: 1 }).tri(A, D, M2, col, { uni: 1 }).tri(A, M2, B, col, { uni: 1 }).tri(B, M2, E, col, { uni: 1 });
        const p = v => [v[0], v[1], v[2] + .025], dessous = nuance(col, .7);
        q.tri(p(sommet), p(B), p(A), dessous, { uni: 1 }).tri(p(A), p(M2), p(D), dessous, { uni: 1 }).tri(p(A), p(B), p(M2), dessous, { uni: 1 }).tri(p(B), p(E), p(M2), dessous, { uni: 1 });
        q.tube([[...D, .016], [...M2, .016], [...E, .016]], 4, a, u);
      }
      q.boule(C[0], C[1], C[2] - .34, .08, .08, .07, a, { n: 8, m: 5 });
      q.tube([[C[0], C[1], C[2] + .05, .036], [.14, 2.4, -.46, .036], [-.06, 1.85, -.3, .038]], 7, "#8A5A3C", u);
    } else if (cfg.back === "planche") {
      /* vraie planche plate : nez relevés, grip sombre, quatre grosses roues qui dépassent */
      const c = cfg.dosCol || cfg.hatMain, a = cfg.dosAcc || cfg.hatAcc, u = { o: { uni: 1 } }, A = [-.62, 1.0, -.6], B = [.72, 2.62, -.8];
      const d = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(...d), w = [d[1] / L, -d[0] / L];
      q.grain = .1;
      const R = [[0, .1, .14], [.07, .23, .03], [.14, .26, 0], [.5, .24, 0], [.86, .26, 0], [.93, .23, .03], [1, .1, .14]];
      const pt = ([k, l, z], m, plus = 0) => [A[0] + d[0] * k + w[0] * l * m, A[1] + d[1] * k + w[1] * l * m, A[2] + (B[2] - A[2]) * k - z + plus];
      const quad = (P, Q, S, T, col) => q.tri(P, Q, S, col, { uni: 1 }).tri(P, S, T, col, { uni: 1 }).tri(P, S, Q, col, { uni: 1 }).tri(P, T, S, col, { uni: 1 });
      for (let i = 0; i < R.length - 1; i++) {
        quad(pt(R[i], -1), pt(R[i], 1), pt(R[i + 1], 1), pt(R[i + 1], -1), i === 2 || i === 3 ? "#34323A" : a);
        quad(pt(R[i], -1, .07), pt(R[i], 1, .07), pt(R[i + 1], 1, .07), pt(R[i + 1], -1, .07), c);
        for (const m of [-1, 1]) quad(pt(R[i], m), pt(R[i + 1], m), pt(R[i + 1], m, .07), pt(R[i], m, .07), nuance(c, .75));
      }
      for (const k of [.18, .82]) for (const m of [-1, 1]) {
        const p = pt([k, .29, 0], m, -.09), p2 = pt([k, .4, 0], m, -.09);
        q.tube([[...p, .11], [...p2, .11]], 9, "#F4EEE0", u);
        q.tube([[...pt([k, 0, 0], 1, -.07), .035], [...p, .035]], 5, "#8A8C98", u);
      }
    } else if (cfg.back === "filet") {
      const u = { o: { uni: 1 } }, C = [1.02, 3.72, -.9], r = .46, bord = i => { const t = i / 14 * TAU; return [C[0] + Math.sin(t) * r, C[1] + Math.cos(t) * r, C[2]]; };
      q.tube([[-.4, 1.35, -.4, .036], [.72, 3.3, -.88, .034]], 7, "#B88A58", u);
      for (let i = 0; i < 14; i++) q.tube([[...bord(i), .04], [...bord(i + 1), .04]], 6, cfg.dosCol || "#E0A43C", u);
      const fond = [C[0] + .5, C[1] - .2, C[2] - .45];
      for (let i = 0; i < 14; i += 2) q.tube([[...bord(i), .012], [(bord(i)[0] + fond[0]) / 2 + .08, (bord(i)[1] + fond[1]) / 2 - .08, (bord(i)[2] + fond[2]) / 2, .012], [...fond, .012]], 4, "#F4F0E4", u);
      for (const k of [.35, .68]) for (let i = 0; i < 14; i += 2) { const m = p => p.map((v, j) => v + (fond[j] - v) * k); q.tube([[...m(bord(i)), .008], [...m(bord(i + 2)), .008]], 4, "#F4F0E4", u); }
    } else if (cfg.back === "baluchon") {
      const c = cfg.dosCol || "#D9565E", u = { o: { uni: 1 } };
      /* le bâton passe derrière l'épaule, loin du menton ; le gros balluchon noué est à son bout */
      q.tube([[-.52, 1.5, -.26, .055], [.05, 2.2, -.38, .058], [.62, 2.72, -.48, .056], [1.06, 2.98, -.58, .052]], 7, "#8A5A3C", u);
      q.grain = .2;
      q.tour([[2.96, .08, .08, -.6, 1.08], [2.8, .24, .22, -.6, 1.12], [2.54, .46, .4, -.6, 1.16], [2.26, .44, .38, -.6, 1.16], [2.08, .24, .22, -.6, 1.14]], 9, (i, j) => j % 2 ? c : nuance(c, .88), { bouts: [1, 1] });
      for (const m of [-1, 1]) q.tube([[1.08, 3.0, -.6, .1, .5], [1.08 + m * .22, 3.24, -.58, .13, .3], [1.08 + m * .4, 3.2, -.58, .012, .3]], 6, nuance(c, .82));
      for (const [dx, dy] of [[-.2, .08], [.18, -.06], [0, -.2], [.22, .2]]) q.boule(1.15 + dx, 2.46 + dy, -.22, .065, .065, .03, "#FFF4E4", { n: 7, m: 4 });
    } else if (cfg.back === "queue_rayee") {
      /* longue queue annelée qui descend et se relève en crochet */
      const P = [[0, 1.84, -.24], [.12, 1.35, -.48], [.36, .9, -.56], [.66, .62, -.5], [.94, .68, -.4], [1.06, .96, -.34], [1.0, 1.2, -.32]];
      for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 2; j++) {
        const pt = t => [0, 1, 2].map(d => P[i][d] + (P[i + 1][d] - P[i][d]) * t);
        q.tube([[...pt(j / 2), .11], [...pt((j + 1) / 2), .11]], 8, j ? cfg.hatAcc : cfg.hatMain);
      }
      q.boule(...P[6], .11, .11, .11, cfg.hatMain, { n: 8, m: 5 });
    } else if (cfg.back === "queue_renard") {
      /* fuseau en S, très gros au milieu, qui sort sur le côté, bout blanc */
      const c = cfg.hatMain;
      q.tube([[0, 1.84, -.22, .09], [.32, 1.5, -.48, .19], [.68, 1.44, -.58, .29], [.98, 1.7, -.58, .3], [1.08, 2.04, -.56, .22]], 8, c);
      q.tube([[1.075, 2.01, -.562, .228], [1.04, 2.34, -.54, .14], [.9, 2.56, -.52, .01]], 8, "#FFFBF2");
      /* touffes en dents de scie sur le dos de la queue */
      for (const [x, y, dx, dy, r, col] of [[.56, 1.2, .02, -.2, .1, c], [.92, 1.42, .18, -.17, .12, c], [1.22, 1.72, .22, -.04, .12, c], [1.28, 2.04, .17, .1, .11, c], [1.2, 2.24, .15, .14, .09, "#FFFBF2"]])
        q.tube([[x - dx * .4, y - dy * .4, -.58, r], [x + dx, y + dy, -.57, .004]], 5, col, { o: { uni: 1 } });
    }
    q.mat = avantDos; q.plie = avantPlie;
  }

  /* Le contour du corps habillé, tranche par tranche et secteur par secteur.
     Renvoie une fonction qui repousse dehors tout point qui tomberait dedans. */
  function horsDuCorps(q, marge) {
    const H = .07, N = 32, env = new Map(), cle = (j, i) => j * N + (i % N + N) % N;
    const secteur = (x, z) => Math.floor(Math.atan2(x, z) / TAU * N);
    for (let t = 0; t < q.pos.length; t += 9) {
      if (q.os[t / 3] !== CORPS && q.os[t / 3] !== TORSE) continue;
      for (let a = 0; a <= 6; a++) for (let b = 0; a + b <= 6; b++) {
        const p = [0, 1, 2].map(k => q.pos[t + k] + (q.pos[t + 3 + k] - q.pos[t + k]) * a / 6 + (q.pos[t + 6 + k] - q.pos[t + k]) * b / 6);
        if (p[2] > .45) continue;
        const r = Math.hypot(p[0], p[2]), c = cle(Math.floor(p[1] / H), secteur(p[0], p[2]));
        if (r > (env.get(c) || 0)) env.set(c, r);
      }
    }
    return ([x, y, z]) => {
      const r = Math.hypot(x, z) || 1e-6, j = Math.floor(y / H), i = secteur(x, z);
      let R = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) R = Math.max(R, env.get(cle(j + dj, i + di)) || 0);
      if (!R || r >= R + marge) return [x, y, z];
      const k = (R + marge) / r;
      return [x * k, y, z * k];
    };
  }

  /* ═══ Bras et mains : sculptés autour de l'épaule puis du coude, pendants ═══ */
  function main(q, cfg, s) {
    const y = -L2, c = cfg.handCol, k = cfg.patte || (cfg.hands === "moufles" ? 1.2 : cfg.hands === "doigts" ? 1.45 : 1.3);
    q.dans(M.chaine(M.t(0, y, 0), M.s(k, k, k), M.t(0, -y, 0)), q => {
      /* un doigt : deux phalanges légèrement repliées */
      const doigt = (x, y0, r, long, col) => q.tube([[x, y0, .01, r], [x * 1.12, y0 - long * .55, .025, r * .95], [x * 1.16, y0 - long, .06, r * .6]], 6, col, { o: { uni: 0 } });
      if (cfg.hands === "moufles" && cfg.pads) {
        /* patte de chat : revers épais, paume ronde, quatre orteils et coussinets */
        /* le long du corps : paume tournée vers la cuisse, les coussinets se devinent de face */
        q.dans(M.chaine(M.ry(-s * 1.15), M.t(0, y, 0), M.s(.94, 1.01, .95), M.t(0, -y, 0)), m => {
          m.tour([[y + .045, .12], [y + .025, .162], [y - .055, .165], [y - .075, .13]], 12, cfg.revers || "#EEE8E2");
          m.tour([[y - .05, .13], [y - .14, .21, .17], [y - .25, .235, .18], [y - .34, .2, .15], [y - .38, .1, .08]], 11, c);
          for (const [x, dy] of [[-.15, -.34], [-.052, -.39], [.052, -.39], [.15, -.34]]) m.boule(x, y + dy, .05, .068, .075, .095, c, { n: 8, m: 5 });
          m.grain = .1;
          m.boule(0, y - .23, .18, .1, .08, .025, cfg.pads, { n: 9, m: 4 });
          for (const [x, dy] of [[-.14, -.33], [-.05, -.385], [.05, -.385], [.14, -.33]]) m.boule(x, y + dy, .14, .041, .046, .024, cfg.pads, { n: 7, m: 4 });
          m.grain = 1;
        });
      } else if (cfg.hands === "moufles" && cfg.moufle === "douce") {
        /* moufle en goutte, revers crème */
        q.grain = .1;
        q.tour([[y + .045, .125], [y - .055, .125]], 12, "#F2EEE4");
        q.grain = .3;
        q.dans(M.chaine(M.t(0, y, 0), M.s(.66, 1.08, .82), M.t(0, -y, 0)), m => {
          m.tour([[y - .05, .1], [y - .15, .165, .14], [y - .27, .18, .145], [y - .36, .16, .125], [y - .4, .11, .09]], 11, c);
          m.tube([[-s * .08, y - .1, .08, .08], [-s * .12, y - .2, .13, .07], [-s * .13, y - .27, .13, .03]], 8, nuance(c, 1.08));
        });
      } else if (cfg.hands === "moufles") {
        q.etoffe = .034;
        /* grosse moufle : poignet étroit à bouton, paume énorme et bosselée, pouce en masse */
        const q0 = q.mat; q.mat = M.chaine(q0, M.t(0, y, 0), M.rz(-s * .55), M.s(...(cfg.mouf || [.82, 1.05, .9])), M.t(0, -y, 0));
        q.grain = .3;
        q.tour([[y + .05, .085], [y - .06, .115], [y - .16, .2, .17], [y - .31, .28, .235], [y - .43, .255, .215], [y - .51, .15, .13], [y - .54, .05, .05]], 11, c);
        q.tube([[-s * .11, y - .11, .1, .11], [-s * .18, y - .2, .13, .095], [-s * .18, y - .29, .14, .05]], 9, nuance(c, 1.1));
        q.tour([[y + .035, .13], [y - .06, .145]], 11, nuance(c, .9), { bouts: [0, 0] });
        /* trois bosses de jointures au bout */
        for (const [x, dy] of [[-.12, -.45], [.02, -.47], [.15, -.43]]) q.boule(s * x * 1.15, y + dy * .97, .025, .06, .055, .075, c, { n: 9, m: 5 });
        if (cfg.lobes) for (const x of [-.11, .11]) q.boule(x, y - .46, .03, .1, .09, .13, c, { n: 9, m: 5 });
        q.grain = .2;
        q.boule(0, y - .012, .14, .045, .045, .04, cfg.cuff || "#8FB4DC", { n: 8, m: 5 });
        q.grain = 1;
        q.mat = q0;
        q.etoffe = 0;
      } else if (cfg.hands === "doigts") {
        /* main à cinq doigts, paume vers la cuisse et pouce devant ; quelques facettes par doigt */
        const peau = cfg.skin, L = { o: { lisse: 1 } };
        /* main levée du coucou : la paume reste face à nous */
        q.dans(M.ry(cfg.pose === "coucou" && s === 1 ? 0 : -s * 1.2), m => {
          m.tour([[y + .02, .055, .045], [y - .045, .062, .043], [y - .09, .096, .04], [y - .155, .098, .034]], 8, peau, L);
          [[.073, .12, .012], [.025, .14, 0], [-.024, .128, -.008], [-.07, .098, -.012]].forEach(([x, long, plie]) => {
            const x0 = s * x, y0 = y - .145;
            m.tube([[x0, y0, 0, .025], [x0 * 1.14, y0 - long * .55, .014 + plie, .022], [x0 * 1.22, y0 - long, .045 + plie * 2, .015]], 5, peau, L);
          });
          /* le pouce naît dans la paume : une base charnue qui part du poignet, puis il s'affine */
          m.tube([[s * .022, y - .035, 0, .036], [s * .068, y - .085, .008, .05], [s * .112, y - .128, .022, .033], [s * .138, y - .188, .046, .016]], 6, peau, L);
        });
      } else {
        const peau = cfg.skin, L = { o: { lisse: 1 } };
        q.tour([[y + .02, .055, .045], [y - .06, .095, .055], [y - .13, .09, .05], [y - .18, .07, .04], [y - .21, .035, .025]], 8, peau, L);
        q.tube([[-s * .06, y - .04, .02, .038], [-s * .115, y - .09, .045, .032], [-s * .12, y - .13, .055, .012]], 6, peau, L);
      }
    });
  }
  function objet(q, cfg) {
    const c = cfg.objetCol || cfg.hatMain, a = cfg.objetAcc || cfg.hatAcc || "#F8D870", bois = "#8A5A3C", u = { o: { uni: 1 } }, o = cfg.objet;
    q.grain = .12;
    const etoile = (x, y, z, r, col) => { const P = Array.from({ length: 10 }, (_, i) => { const t = i / 10 * TAU, k = i % 2 ? r * .45 : r; return [x + Math.sin(t) * k, y + Math.cos(t) * k, z]; }); for (const d of [.07, -.07]) P.forEach((p, i) => { const n = P[(i + 1) % 10]; d > 0 ? q.tri([x, y, z + d], n, p, col, { uni: 1 }) : q.tri([x, y, z + d], p, n, col, { uni: 1 }); }); };
    if (o === "ballon") {
      q.tube([[0, -.05, 0, .009], [.34, .4, .02, .009], [.66, .9, .02, .009], [.8, 1.42, 0, .009]], 5, "#6A5A60", u);
      q.boule(.88, 1.86, 0, .42, .48, .42, c, { n: 14, m: 10 });
      q.tube([[.8, 1.38, 0, .07], [.81, 1.44, 0, .02]], 8, nuance(c, .85));
      q.boule(.72, 2.04, .34, .07, .1, .04, nuance(c, 1.35), { n: 8, m: 5 });
    } else if (o === "sac") {
      for (const z of [-.08, .08]) q.tube([[-.13, -.2, z, .018], [-.07, -.01, z * .4, .018], [.07, -.01, z * .4, .018], [.13, -.2, z, .018]], 5, a, u);
      q.tour([[-.18, .24, .09], [-.23, .27, .12], [-.44, .28, .125], [-.49, .25, .1]], 8, c, { carre: .6, bouts: [1, 1] });
      for (const x of [-.13, .13]) q.boite(x, -.335, .13, .045, .3, .012, a, { uni: 1 });
    } else if (o === "telephone") {
      q.boite(0, .13, .05, .25, .44, .09, c, { uni: 1 }).boite(0, .18, .1, .19, .24, .012, "#BCE8F0", { uni: 1 });
      for (let i = 0; i < 3; i++) q.boite(-.06 + i * .06, -.01, .1, .038, .045, .012, a, { uni: 1 });
      q.tube([[.1, -.06, .05, .012], [.2, -.2, .06, .012]], 4, a, u);
      q.boule(.22, -.26, .06, .07, .075, .05, a, { n: 7, m: 4 });
    } else if (o === "fleur") {
      q.tube([[-.02, -.22, 0, .028], [0, .3, 0, .028], [.08, .82, .02, .026], [.2, 1.2, .04, .024]], 7, "#6E9A5C", u);
      q.tube([[.02, .38, 0, .012, .3], [.24, .52, .02, .1, .25], [.42, .5, .02, .006, .2]], 7, "#7EAC6C", u);
      for (let k = 0; k < 10; k++) { const w = k / 10 * TAU; q.tube([[.2 + Math.cos(w) * .08, 1.2 + Math.sin(w) * .08, .05, .05, .4], [.2 + Math.cos(w) * .3, 1.2 + Math.sin(w) * .3, .05, .1, .3], [.2 + Math.cos(w) * .5, 1.2 + Math.sin(w) * .5, .03, .006, .3]], 6, k % 2 ? c : nuance(c, 1.15), u); }
      q.boule(.2, 1.2, .09, .19, .19, .1, a, { n: 12, m: 7 });
    } else if (o === "baton") {
      q.tube([[-.03, -.4, 0, .032], [.16, 1.05, 0, .028]], 7, a, u);
      etoile(.2, 1.34, 0, .36, c);
      q.tube([[.14, .98, 0, .02, .4], [.34, .84, .02, .07, .3], [.4, .56, .02, .008, .3]], 6, nuance(c, 1.15), u);
    } else if (o === "lanterne") {
      q.tube([[-.06, -.06, 0, .025], [.2, .2, .06, .022], [.48, .4, .12, .02]], 6, bois, u);
      q.tube([[.48, .4, .12, .008], [.48, .2, .12, .008]], 4, "#5A4038", u);
      q.tour([[.2, .06, .06, .12, .48], [.15, .15, .15, .12, .48], [.1, .13, .13, .12, .48]], 8, c);
      q.tour([[.1, .14, .14, .12, .48], [-.06, .2, .2, .12, .48], [-.22, .14, .14, .12, .48]], 8, "#FFE8A0", { o: { uni: 1 } });
      q.tour([[-.22, .15, .15, .12, .48], [-.28, .1, .1, .12, .48], [-.34, .02, .02, .12, .48]], 8, c);
    } else if (o === "peluche") {
      /* un petit lapin tenu contre la hanche */
      q.boule(.14, -.02, .1, .18, .2, .15, c, { n: 11, m: 7 });
      q.boule(.14, .27, .12, .17, .16, .15, c, { n: 11, m: 7 });
      for (const m of [-1, 1]) { q.tube([[.14 + m * .08, .38, .1, .05, .5], [.14 + m * .14, .57, .09, .07, .35], [.14 + m * .17, .72, .08, .008, .3]], 7, c); q.boule(.14 + m * .065, .28, .265, .022, .028, .015, "#3E2C2A", { n: 6, m: 4 }); q.boule(.14 + m * .1, -.2, .17, .075, .06, .09, c, { n: 8, m: 5 }); }
      q.boule(.14, .22, .275, .028, .02, .018, "#F2A0A8", { n: 6, m: 4 });
    }
    q.grain = 1;
  }
  function bras(S, cfg, pose) {
    const manche = cfg.veste || cfg.mancheCol || (cfg.top === "chasuble" || cfg.top === "bretelles" || cfg.top === "armure" ? cfg.topAcc : cfg.top === "patchwork" ? CARRES[0] : null) || (cfg.top === "oversize" ? nuance(cfg.topCol, .76) : cfg.topCol);
    [-1, 1].forEach((s, k) => {
      const large = ["hoodie", "manteau", "blouson", "combinaison"].includes(cfg.top) || !!cfg.manches || !!cfg.veste;
      const M4 = { oversize: [.11, .15, .17, .1], chasuble: [.08, .082, .072, .062], patchwork: [.085, .09, .1, .072], bretelles: [.105, .1, .125, .13], bal: [.14, .12, .07, .065], armure: [.07, .072, .13, .12] }[cfg.top];
      S.surOs(BRAS[k], q => {
        q.grain = large ? .08 : .25;
        if (M4) q.tube([[0, .08, 0, .05], [0, .02, 0, M4[0]], [0, -L1 * .55, 0, M4[1]], [0, -L1 - .03, 0, M4[1]]], 10, manche);
        else if (large) q.tube([[0, .08, 0, .045], [0, .045, 0, .088], [0, -.04, 0, .104], [0, -L1 * .55, 0, .092], [0, -L1 - .01, 0, .09]], 12, manche);
        else {
          q.boule(0, -.01, 0, .078, .078, .078, cfg.skin, { n: 10, m: 6 });
          q.tube([[0, 0, 0, .072], [0, -L1 * .55, 0, .062], [0, -L1 - .02, 0, .052]], 10, cfg.skin, { o: { lisse: 1 } });
          if (!cfg.sansManches) q.tube([[0, .05, 0, .076], [0, -.05, 0, .096], [0, -.14, 0, .072]], 10, manche);
        }
      });
      S.surOs(AVANT[k], q => {
        q.grain = large ? .08 : .25;
        if (cfg.manches === "ballon") {
          q.boule(0, 0, 0, .09, .09, .09, manche, { n: 12, m: 6 });
          q.tube([[0, 0, 0, .09], [0, -L2 * .35, 0, .16], [0, -L2 * .68, 0, .178], [0, -L2 + .05, 0, .075]], 12, manche);
          q.tube([[0, -L2 + .07, 0, .082], [0, -L2 - .05, 0, .08]], 9, cfg.topAcc);
        } else if (cfg.manches === "cloche") {
          q.boule(0, 0, 0, .09, .09, .09, manche, { n: 12, m: 6 });
          q.tube([[0, 0, 0, .09], [0, -L2 * .55, 0, .13], [0, -L2 - .02, -.03, .22, .7]], 12, manche);
          q.tube([[0, -L2 + .03, -.027, .216, .7], [0, -L2 - .05, -.035, .235, .7]], 12, cfg.topAcc);
        } else if (M4) {
          const T = [[.02, M4[1]], [-L2 * .3, (M4[1] + M4[2]) / 2], [-L2 * .6, M4[2]], [-L2 - .02, M4[2] * .9]];
          if (cfg.top === "patchwork") for (let i = 0; i < 3; i++) q.tube([[0, T[i][0], 0, T[i][1]], [0, T[i + 1][0], 0, T[i + 1][1]]], 10, CARRES[(2 * i + (s > 0 ? 3 : 1)) % 5]);
          else q.tube([[0, .02, 0, M4[1]], [0, -L2 * .6, 0, M4[2]], [0, -L2 - .02, 0, M4[2] * .9]], 10, manche);
          q.tube([[0, -L2 + .04, 0, M4[3] * 1.15], [0, -L2 - .05, 0, M4[3]]], 9, cfg.top === "bretelles" ? BLANC : cfg.top === "bal" ? cfg.beltCol : cfg.top === "armure" ? cfg.topCol : cfg.topAcc);
        } else if (large) {
          q.boule(0, 0, 0, .09, .09, .09, manche, { n: 12, m: 6 });
          q.tube([[0, 0, 0, .09], [0, -L2 * .72, 0, .106], [0, -L2 - .01, 0, .096]], 12, manche);
          q.tube([[0, -L2 + .06, 0, .11], [0, -L2 - .04, 0, .098]], 9, cfg.topAcc);
        } else q.tube([[0, .02, 0, .058], [0, -L2 * .35, 0, .062], [0, -L2 - .04, 0, .045]], 10, cfg.skin, { o: { lisse: 1 } });
        q.grain = 1;
        main(q, cfg, s);
        /* l'objet reste d'aplomb quand le bras est au repos, et suit ses gestes */
        if (cfg.objet && s === 1) {
          /* on défait la rotation de l'épaule et du coude ; assis, les grands objets sont couchés */
          const long = ["baton", "fleur"].includes(cfg.objet), penche = cfg.objet === "baton" || cfg.objet === "fleur" ? -.5 : 0;
          const [e, av2, pli, dedans] = pose.d, aplomb = cfg.objet === "telephone" ? M.chaine(M.rz(-s * .36), M.rx(.18)) : M.chaine(M.rx(pli), M.rz(s * dedans), M.rx(av2), M.rz(-s * e), M.rz(pose.assis && long ? -s * 1.45 : penche * s));
          q.dans(M.chaine(M.t(0, -L2 - .13, .04), aplomb), w => objet(w, cfg));
        }
      });
    });
  }

  /* ═══ Tête ═══ */
  function oreilles(q, cfg) {
    const c = cfg.skin, creux = nuance(c, .84), nom = [...(cfg.nom || "")].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const genre = cfg.oreilles || (nom % 2 ? "rondes" : "pointues");
    /* contour [x, y] du haut de l'attache jusqu'au bas : un triangle fin, à bout vif ou arrondi */
    const contour = genre === "rondes"
      ? [[.5, .04], [.63, .06], [.74, .045], [.8, -.01], [.8, -.08], [.745, -.135], [.63, -.19], [.5, -.26]]
      : [[.5, .03], [.68, .065], [.88, .055], [.66, -.18], [.5, -.26]];
    for (const s of [-1, 1]) {
      if (genre !== "pointues" && ["long", "raide"].includes(cfg.hair)) continue;
      if (genre === "petites") { q.boule(s * .6, Y_TETE - .09, .02, .085, .11, .06, c, { n: 8, m: 5 }); q.boule(s * .625, Y_TETE - .09, .07, .04, .06, .02, creux, { n: 6, m: 4 }); continue; }
      if (genre === "rondes") {
        /* pavillon rond, tourné vers l'avant : bourrelet et creux rosé */
        const rose = nuance(c, .78);
        q.dans(M.chaine(M.t(s * .66, Y_TETE - .08, -.01), M.ry(s * -.35)), w => {
          w.boule(0, 0, 0, .14, .15, .05, c, { n: 10, m: 6 });
          w.tube(Array.from({ length: 10 }, (_, i) => { const a = (i / 9 * 1.5 - .75) * Math.PI; return [s * Math.cos(a) * .115, Math.sin(a) * .125, .035, .034]; }), 6, c);
          w.boule(s * .015, -.01, .04, .075, .085, .025, rose, { n: 8, m: 5 });
        });
        continue;
      }
      const P = ([x, y], z) => [s * x, Y_TETE + y, z - (x - .5) * .12];
      /* chaque face est posée deux fois, dans les deux sens : visible de partout */
      const t = (a, b, d, col) => q.tri(a, b, d, col, { uni: 1 }).tri(a, d, b, col, { uni: 1 });
      const milieu = [.63, -.07];
      for (let k = 0; k < contour.length - 1; k++) {
        const a = contour[k], b = contour[k + 1];
        t(P(a, .01), P(b, .01), P(milieu, .05), k && k < contour.length - 2 ? creux : c);
        t(P(a, .01), P(b, .01), P(milieu, -.06), c);
      }
    }
  }
  function crane(q, cfg) {
    /* tête en boule, comme la figurine DS d'Agora : joues pleines, bas en courbe, deux petites oreilles */
    const R = [[.47, .22, .2], [.41, .39, .35], [.29, .5, .44], [.14, .552, .475], [-.01, .57, .485], [-.14, .565, .485], [-.25, .525, .462], [-.3, .46, .415], [-.36, .36, .345], [-.4, .22, .22], [-.42, .08, .09]];
    q.grain = 0;
    q.tour(R.map(([y, x, z, dz = 0]) => [Y_TETE + y, x, z, dz]), 24, cfg.skin, { o: { lisse: 1 } });
    if (!CAPUCHES.includes(cfg.hat)) oreilles(q, cfg);
    q.grain = 1;
  }

  /* une mèche : ruban épais et anguleux qui finit en pointe ; points [x, y, z, demi-largeur] relatifs à la tête */
  const meche = (q, pts, col, aplat = .55) => q.tube(pts.map(([x, y, z, r]) => [x, Y_TETE + y, z, r, aplat]), 5, col);

  /* une lame : volume plein à section en losange le long d'une épine [x, y, z, demi-largeur, demi-épaisseur] */
  function lame(q, pts, col, dos = nuance(col, .84)) {
    const rangs = pts.map(([x, y, z, l, e], i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = -(b[1] - a[1]) / d, v = (b[0] - a[0]) / d, Y = Y_TETE + y;
      return [[x, Y, z + e], [x + u * l, Y + v * l, z], [x, Y, z - e], [x - u * l, Y - v * l, z]];
    });
    q.peau(rangs, i => (i === 1 || i === 2 ? dos : col), { bouts: [1, 1] });
  }

  /* une coque autour de la tête, entre les angles a0 et a1 (0 = face), au bord bas découpé */
  function coque(q, bords, rangs, col, ep = .045) {
    const f = v => Math.sign(v) * Math.pow(Math.abs(v), .8);
    const pt = ([deg, bas], [y, rx, rz], retrait) => {
      const t = deg * Math.PI / 180;
      return [f(Math.sin(t)) * (rx - retrait), Y_TETE + (y === null ? bas : y), f(Math.cos(t)) * (rz - retrait) - .02];
    };
    for (let j = 0; j < rangs.length - 1; j++) for (let i = 0; i < bords.length - 1; i++) {
      const A = pt(bords[i], rangs[j], 0), B = pt(bords[i + 1], rangs[j], 0), C = pt(bords[i + 1], rangs[j + 1], 0), D = pt(bords[i], rangs[j + 1], 0);
      const teinte = (i + j) % 4 === 1 ? nuance(col, 1.07) : col;
      if ((i + j) % 2) q.tri(A, B, C, teinte).tri(A, C, D, teinte); else q.tri(A, B, D, teinte).tri(B, C, D, teinte);
    }
  }

  /* une mèche sculptée : volume bombé et effilé le long d'une courbe de Bézier (4 points relatifs à la tête).
     La face tournée vers le crâne, et la pointe si l'on veut, prennent une autre couleur. */
  function boucle3d(q, P, large, epais, col, dessous, pointe) {
    const N = 5, K = 5;
    large *= 1.12; epais *= 1.3;
    const bez = (u, k) => { const v = 1 - u; return v * v * v * P[0][k] + 3 * v * v * u * P[1][k] + 3 * v * u * u * P[2][k] + u * u * u * P[3][k]; };
    const unit = a => { const d = Math.hypot(...a) || 1; return a.map(x => x / d); };
    const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const anneaux = Array.from({ length: N }, (_, i) => {
      const u = i / (N - 1), p = [bez(u, 0), bez(u, 1), bez(u, 2)];
      const t = unit([0, 1, 2].map(k => bez(Math.min(1, u + .02), k) - bez(Math.max(0, u - .02), k)));
      const dehors = [p[0], p[1] * .5, p[2]], proj = dehors[0] * t[0] + dehors[1] * t[1] + dehors[2] * t[2];
      const n = unit(dehors.map((x, k) => x - t[k] * proj)), b = croix(t, n);
      const r = Math.max(.03, Math.pow(Math.max(0, Math.sin(Math.PI * (.3 + .7 * u))), .6));
      return Array.from({ length: K }, (_, j) => {
        const a = j / K * TAU, w = Math.cos(a) * large * r, h = Math.sin(a) * epais * r * (Math.sin(a) < 0 ? .55 : 1);
        return [p[0] + b[0] * w + n[0] * h, Y_TETE + p[1] + b[1] * w + n[1] * h, p[2] + b[2] * w + n[2] * h];
      });
    });
    q.peau(anneaux, (a1, a2) => { const j = a1, i = a2; return (pointe && i >= N - 2 ? pointe : Math.sin((j + .5) / K * TAU) < -.3 ? dessous : col); }, { bouts: [0, 0] });
  }
  /* un ruban bombé qui suit f(u) = { p, n (vers l'extérieur), l (demi-largeur), e (demi-épaisseur) } : la brique des boucles */
  function ruban(q, N, f, col, dos = nuance(col, .82)) {
    const unit = a => { const d = Math.hypot(...a) || 1; return a.map(x => x / d); };
    const rangs = Array.from({ length: N + 1 }, (_, i) => {
      const u = i / N, { p, n, l, e } = f(u), a = f(Math.max(0, u - .01)).p, b = f(Math.min(1, u + .01)).p;
      const t = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), k = n[0] * t[0] + n[1] * t[1] + n[2] * t[2];
      const o = unit(n.map((x, j) => x - t[j] * k)), w = [o[1] * t[2] - o[2] * t[1], o[2] * t[0] - o[0] * t[2], o[0] * t[1] - o[1] * t[0]];
      return [[o, e], [w, l], [o, -e * .7], [w, -l]].map(([d, r]) => [p[0] + d[0] * r, Y_TETE + p[1] + d[1] * r, p[2] + d[2] * r]);
    });
    q.peau(rangs, i => (i === 1 || i === 2 ? dos : col), { bouts: [1, 1] });
  }
  /* une boucle : le ruban s'enroule en tire-bouchon autour de l'axe a → b */
  function boucle(q, a, b, rayon, tours, ep, col, phase = 0) {
    const axe = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], d = Math.hypot(...axe) || 1, t = axe.map(x => x / d);
    const ref = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let u = [t[1] * ref[2] - t[2] * ref[1], t[2] * ref[0] - t[0] * ref[2], t[0] * ref[1] - t[1] * ref[0]];
    const m = Math.hypot(...u); u = u.map(x => x / m);
    const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
    ruban(q, Math.ceil(tours * 4.6), s => {
      const th = phase + s * tours * TAU, n = u.map((x, k) => x * Math.cos(th) + v[k] * Math.sin(th)), r = rayon * (1 - .3 * s), g = s > .75 ? 1 - (s - .75) * 3.4 : 1;
      return { p: a.map((x, k) => x + axe[k] * s + n[k] * r), n, l: ep * g, e: ep * .6 * g };
    }, col);
  }
  /* une mèche ondulée : elle tombe du crâne en serpentant, de l'angle deg (0 = face) */
  function onde(q, deg, bas, large, col, phase, ecart = .62) {
    const an = deg * Math.PI / 180, n = [Math.sin(an), 0, Math.cos(an)], w = [Math.cos(an), 0, -Math.sin(an)];
    ruban(q, 11, u => {
      const y = .64 + (bas - .64) * u, r = .08 + (ecart - .08) * Math.sqrt(Math.min(1, u * 2.6)) + .06 * u, th = phase + u * Math.PI * 4, amp = .12 * Math.min(1, u * 2.5);
      const lat = Math.sin(th) * amp, rad = r + Math.cos(th) * amp * .6, g = u > .8 ? 1 - (u - .8) * 4.6 : .55 + .45 * Math.min(1, u * 3);
      return { p: [n[0] * rad + w[0] * lat, y, n[2] * rad * .9 + w[2] * lat - .04], n, l: large * g, e: .07 * g };
    }, col);
  }
  /* le casque : des mèches soudées au sommet, chacune avec une arête au milieu et une pointe au bout.
     Une mèche = [angle (0 = face), largeur en degrés, hauteur de la pointe, dérive de la pointe en degrés] */
  const CASQUE = ["queue_bouclee", "puffs", "dessus_boucle", "bol","plongeant","rideaux","meche_folle","queue_basse","queue_cote","tresse_cote","couronne", "couettes", "carre", "tresses", "macarons", "queue", "long", "raide", "court", "chignon", "bulbes", "chou", "wolf", "ebouriffe"];
  const FRANGES = {
    raie: [[-47, 30, -.02, -12], [-23, 34, .2, -16], [2, 20, .34, -6], [23, 34, .2, 16], [47, 30, -.02, 12]],
    droite: [[-48, 30, .08, 0], [-24, 30, .17, 0], [0, 30, .14, 0], [24, 30, .17, 0], [48, 30, .08, 0]],
    balayee: [[-48, 30, .04, 4], [-30, 36, .24, 20], [-4, 40, .13, 26], [26, 34, .2, 22], [50, 26, .02, 6]],
    micro: [[-48, 26, .04, 0], [-24, 28, .3, 0], [0, 28, .33, 0], [24, 28, .3, 0], [48, 26, .04, 0]],
    degage: [[-52, 30, -.06, -6], [-22, 40, .36, -22], [22, 40, .36, 22], [52, 30, -.06, 6]],
    oeil: [[-48, 28, .04, -4], [-30, 30, .22, 12], [-6, 46, -.02, 32], [30, 36, .18, 16], [52, 24, .02, 4]],
  };
  const FRONTS = {
    queue_bouclee: [[-50, 32, .1, -10], [-22, 36, .38, -20], [22, 36, .38, 20], [50, 32, .1, 10]],
    puffs: [[-50, 32, .12, -8], [-22, 36, .36, -18], [22, 36, .36, 18], [50, 32, .12, 8]],
    dessus_boucle: [[-48, 34, .36, 0], [-16, 36, .4, 0], [16, 36, .4, 0], [48, 34, .36, 0]],
    bol: [[-54, 34, .1, 0], [-27, 32, .12, 0], [0, 32, .13, 0], [27, 32, .12, 0], [54, 34, .1, 0]],
    plongeant: [[-46, 32, -.2, -6], [-24, 36, .2, 26], [4, 40, .18, 30], [34, 32, .16, 20], [54, 24, -.04, 4]],
    rideaux: [[-52, 30, -.14, -8], [-28, 40, .1, -28], [28, 40, .1, 28], [52, 30, -.14, 8]],
  };
  const NUQUES = {
    queue_bouclee: { bas: -.26, dent: .04, evase: -.06 }, puffs: { bas: -.26, dent: .04, evase: -.06 }, dessus_boucle: { bas: -.06, dent: .03, evase: -.1 },
    bol: { bas: -.06, dent: .01, evase: .05, rentre: .12, gonfle: .04 }, plongeant: { bas: -.5, dent: .03, evase: .06, rentre: .16, gonfle: .03, biais: .7 },
    rideaux: { bas: -.24, dent: .08, evase: -.02, gonfle: .02 },
    meche_folle: { bas: -.26, dent: .12, evase: .02, rebique: .1 },
    court: { bas: -.3, dent: .07, evase: -.02, gonfle: .025 }, carre: { bas: -.5, dent: .03, evase: .24, rentre: .22, gonfle: .03 }, raide: { bas: -1.15, dent: .14, evase: .12 },
    long: { bas: -.55, dent: .1, evase: .06 }, wolf: { bas: -.5, dent: .24, evase: .02, rebique: .2, haut: .05 }, ebouriffe: { bas: -.34, dent: .14, evase: .1, rebique: .22, haut: .04 },
  };
  function casque(q, cfg, col) {
    const st = cfg.hair, N = NUQUES[st] || { bas: -.28, dent: .08, evase: -.04 }, clair = nuance(col, 1.06), ombre = nuance(col, .93), dos = nuance(col, .82);
    const HAUT = .685 + (N.haut || 0), MILIEU = .08, R = HAUT - MILIEU;
    const pose = ([a0, w, bas0, derive], i, devant) => {
      /* grand front : les mèches du devant s'arrêtent plus haut (pas celles des tempes ni de l'oeil caché) */
      const bas = devant && bas0 > .18 && bas0 < .36 ? bas0 - .04 : bas0;
      const phi = bas >= MILIEU ? Math.acos(Math.min(1, (bas - MILIEU) / R)) : Math.PI / 2, arc = R * phi * 1.1, long = arc + Math.max(0, MILIEU - bas);
      const rang = u => {
        const d = u * long, surArc = d <= arc, ph = surArc ? d / arc * phi : phi;
        const y = surArc ? MILIEU + R * Math.cos(ph) : MILIEU - (d - arc);
        const descente = surArc ? 0 : (d - arc) / Math.max(.001, long - arc);
        const k = surArc ? Math.max(.07, Math.sin(ph)) : 1 + N.evase * Math.sin(Math.PI / 2 * descente) - (devant ? 0 : (N.rentre || 0) * descente ** 3);
        /* franges droites et carré : bout émoussé ; ailleurs la mèche finit en pointe */
        const mousse = st === "carre" || st === "bol" || st === "plongeant" || (devant && (cfg.frange === "droite" || cfg.frange === "micro")) ? .45 : .02;
        const pointe = u < .58 ? 1 : Math.max(mousse, 1 - ((u - .58) / .42) ** 1.4), demi = w / 2 * 1.06 * pointe;
        const sort = devant ? 0 : (N.rebique || 0) * Math.max(0, u - .62) ** 2 / .14;
        const a = a0 + derive * u * u, gonfle = .052 * Math.sin(Math.PI * Math.min(1, u * .9)) + .006;
        const pt = (deg, e0, dy = 0) => { const t = deg * Math.PI / 180, extra = e0 + (devant ? 0 : (N.gonfle || 0) * Math.sin(Math.PI * u)); return [Math.sin(t) * (.622 * k + extra + sort), Y_TETE + y + dy, Math.cos(t) * (.552 * k + extra + sort) - .03]; };
        /* les bords de la pointe remontent : entre deux mèches, la découpe se voit */
        const leve = u > .58 ? N.dent * (u - .58) : 0;
        return [pt(a, gonfle), pt(a + demi, 0, leve), pt(a, -.045), pt(a - demi, 0, leve)];
      };
      const teinte = [col, clair, col, ombre][i % 4];
      q.peau([0, .16, .34, .54, .72, .87, 1].map(rang), j => (j === 1 || j === 2 ? dos : teinte), { bouts: [0, 1] });
    };
    ((FRONTS[st] ? null : FRANGES[cfg.frange]) || FRONTS[st] || FRANGES[st === "carre" || st === "raide" || st === "macarons" || st === "couronne" ? "droite" : st === "wolf" || st === "ebouriffe" ? "oeil" : st === "court" || st === "chou" ? "balayee" : "raie"]).forEach((m, i) => pose(m, i, true));
    /* une frange fournie : des mèches fines glissées entre les grosses, jusqu'aux sourcils (sauf fronts dégagés) */
    if (cfg.frange !== "degage" && cfg.frange !== "micro" && !["herisse", "queue_bouclee", "puffs", "dessus_boucle"].includes(st))
      [[-37, 30, .08, -6], [-13, 30, .03, 8], [12, 30, .12, -6], [36, 30, .06, 8]].forEach((m, i) => pose(m, i + 1, true));
    [72, 100, 128, 154, 180, 206, 232, 260, 288].forEach((a, i) => pose([a, 31, N.bas + (N.biais || 0) * Math.max(0, -Math.cos(a * Math.PI / 180) * .5 + .5 - .25) - (N.biais || 0) * Math.max(0, Math.cos(a * Math.PI / 180)) - (i % 2) * N.dent - (st === "raide" || st === "long" ? .12 * (1 - Math.abs(a - 180) / 110) : 0), 0], i + 1, false));
  }
  /* une queue en goutte : cinq mèches autour d'un même axe, gonflées au milieu, réunies en pointes */
  function goutte(q, P, taille, col) {
    const axe = u => [0, 1, 2].map(k => (1 - u) ** 3 * P[0][k] + 3 * (1 - u) ** 2 * u * P[1][k] + 3 * (1 - u) * u * u * P[2][k] + u ** 3 * P[3][k]);
    for (let j = 0; j < 5; j++) ruban(q, 8, u => {
      const th = j * TAU / 5, g = (.04 + Math.sin(Math.PI * Math.min(1, .1 + u * .86)) ** .9) * taille, a = axe(u), n = [Math.cos(th), Math.sin(th) * .6, Math.sin(th) * .8];
      const bout = u > .8 ? 1 - (u - .8) * 4.7 : 1, ecart = .2 * g * (j % 2 ? 1 : .8);
      return { p: [a[0] + n[0] * ecart, a[1] + n[1] * ecart, a[2] + n[2] * ecart], n, l: .26 * g * bout, e: .15 * g * bout };
    }, j % 2 ? col : nuance(col, .93));
  }
  const SCULPTEES = ["ebouriffe", "anneaux", "plumes"];
  const COURTES = ["plumeau", "boucles_pixie", "carre_boucle", "puffs", "dessus_boucle", "bol", "rideaux", "meche_folle", "court", "pics", "chignon", "bouclettes", "mediterraneen", "wolf", "afro", "nattes_collees", "vagues"];
  const PROPOSEES = ["plumeau", "boucles_pixie", "carre_boucle", "mi_long_boucle", "queue_bouclee", "puffs", "dessus_boucle"];
  const BOUCLEES = [...PROPOSEES, "bouclettes", "mediterraneen", "afro", "nattes_collees", "pics", "ebouriffe", "plumes", "anneaux", "vagues"];
  const SANS_FRANGE = [...PROPOSEES, "bouclettes", "mediterraneen", "wolf", "afro", "nattes_collees", "vagues", "rouleaux"];
  /* mélange de deux teintes #RRGGBB : pour le cuir chevelu rasé */
  const melange = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, "0")).join("");

  /* les pointes glissent vers le violet ; tête nue, deux petits reflets blancs posés sur la mèche du dessus */
  function teindre(q, cfg, debut) {
    const P = q.pos, C = q.col;
    for (let i = debut; i < P.length; i += 3) {
      const k = Math.max(0, Math.min(1, (Y_TETE + .05 - P[i + 1]) / .65));
      C[i] *= 1 - .17 * k; C[i + 1] *= 1 - .25 * k; C[i + 2] *= 1 - .02 * k;
    }
    if (cfg.hat && cfg.hat !== "rien") return;
    const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], point = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const moins = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], unite = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
    const O = [0, Y_TETE, 0], fin = P.length;
    /* le point des cheveux le plus en dehors dans une direction donnée (repère du modèle) */
    const surface = d => {
      let loin = 0;
      for (let i = debut; i < fin; i += 9) {
        const a = P.slice(i, i + 3), e = moins(P.slice(i + 3, i + 6), a), f = moins(P.slice(i + 6, i + 9), a), h = croix(d, f), det = point(e, h);
        if (Math.abs(det) < 1e-7) continue;
        const s = moins(O, a), u = point(s, h) / det, g = croix(s, e), v = point(d, g) / det, t = point(f, g) / det;
        if (u >= 0 && v >= 0 && u + v <= 1 && t > loin) loin = t;
      }
      return loin;
    };
    for (const [dir, r] of [[[-.46, .72, .52], .05], [[-.3, .76, .58], .024]]) {
      const d = unite(dir), t = surface(d);
      if (!t) continue;
      const c = O.map((v, k) => v + d[k] * (t + .03)), x = unite(croix([0, 1, 0], d)), y = croix(d, x);
      const bord = Array.from({ length: 10 }, (_, j) => { const a = j / 10 * TAU; return c.map((v, k) => v + x[k] * Math.cos(a) * r + y[k] * Math.sin(a) * r * .8); });
      const avant = q.mat, plie = q.plie; q.mat = M.id(); q.plie = null;
      bord.forEach((p, j) => q.tri(c, p, bord[(j + 1) % 10], "#FFFFFF", { uni: 1, vif: 1 }));
      q.mat = avant; q.plie = plie;
    }
  }
  function cheveux(q, cfg) {
    const tri = q.tri;
    if (cfg.hairTip && !SCULPTEES.includes(cfg.hair)) {
      const teintes = new Map([1, .85, 1.1, .8, .82, 1.07, 1.08].map(k => [k === 1 ? cfg.hairCol : nuance(cfg.hairCol, k), k === 1 ? cfg.hairTip : nuance(cfg.hairTip, k)]));
      q.tri = function (a, b, c, col, o) {
        const x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3 - Y_TETE, z = (a[2] + b[2] + c[2]) / 3;
        const bord = -.22 + .2 * Math.abs(Math.sin(Math.atan2(x, z) * 4.5));
        return tri.call(this, a, b, c, y < bord ? teintes.get(col) || col : col, o);
      };
    }
    const P = Object.getPrototypeOf(q);
    q.boule = (x, y, z, rx, ry, rz, col) => {
      const grosse = rx >= .17, n = grosse ? 8 : 4, m = grosse ? 4 : 3;
      return P.tour.call(q, Array.from({ length: m + 1 }, (_, k) => { const a = k / m * Math.PI, r = Math.max(.03, Math.sin(a)) * (grosse ? 1 : 1.08); return [y + Math.cos(a) * ry, rx * r, rz * r, z, x]; }), n, col, { bouts: [0, 0] });
    };
    const finesse = q.detail; q.detail = 1;   /* cheveux : 1000 triangles au plus */
    const debut = q.pos.length;
    coiffure(q, cfg);
    teindre(q, cfg, debut);
    q.detail = finesse;
    delete q.boule;
    q.tri = tri;
  }

  function coiffure(q, cfg) {
    const c = cfg.hairCol, f = nuance(c, .85), clair = nuance(c, 1.1), st = cfg.hair, lien = cfg.beltCol || "#C4544C";
    /* calotte : un bol ouvert sur le visage */
    const n = 12, anneau = (y, rx, rz) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [Math.sin(a) * rx, Y_TETE + y, Math.cos(a) * rz - .02]; });
    q.grain = .7;
    const court = COURTES.includes(st), racine = c;
    const nue = !cfg.hat || cfg.hat === "rien";
    const lisse_ = CASQUE.includes(st);
    const dessus = lisse_ ? [anneau(.65, .05, .05), anneau(.61, .24, .21), anneau(.51, .41, .36), anneau(.38, .52, .46)] : nue ? [anneau(.7, .05, .05), anneau(.65, .3, .27), anneau(.54, .47, .42), anneau(.38, .565, .51)] : [anneau(.55, .14, .13), anneau(.5, .38, .35), anneau(.36, .53, .48)];
    q.peau([...dessus, anneau(.17, .585, .52), anneau(-.06, .578, .515), anneau(-.2, lisse_ ? .55 : .575, lisse_ ? .49 : .515), anneau(court ? -.2 : -.33, court ? .565 : .53, court ? .51 : .48)], (i, j) => {
      const k = j - (dessus.length - 3);
      if (court && k >= 3 && Math.cos((i + .5) / n * TAU) > .15) return null;
      const devant = Math.cos((i + .5) / n * TAU);
      /* devant, la calotte s'arrête haut : plus bas elle dessinait une frange carrée à plat sur le front */
      if (k >= 2 && devant > .6) return null;
      if (k >= 3 && devant > .4) return null;
      return c;
    }, { bouts: [1, 0] });
    /* frange : quelques grosses mèches en toit, une face claire et une face sombre, la peau en V entre elles */
    const FRANGE = {
      lapin: [[-22, 10, -8, -.1], [-55, -25, -48, -.12], [18, 40, 34, .08], [40, 62, 58, -.12]],
      chat: [[-20, 18, 2, -.12], [-52, -18, -42, .02], [16, 50, 36, .04]],
      beret: [[-55, -10, -40, 0], [-25, 15, -22, .06], [0, 35, 4, .1], [28, 58, 46, .02]],
      ours: [[-50, -20, -44, -.02], [-24, 2, -6, -.08], [-4, 20, 14, .06], [18, 52, 40, 0]],
      pompon: [[-45, -8, -30, -.02], [-16, 16, -2, -.1], [12, 45, 30, .04]],
      champignon: [[-52, -16, -40, -.04], [-20, 16, -4, -.14], [14, 50, 34, 0]],
    };
    const pf = (deg, y, d) => { const a = deg * Math.PI / 180, k = 1 - Math.max(0, y - .17) * .35; return [Math.sin(a) * (.575 * k + d), Y_TETE + y, Math.cos(a) * (.505 * k + d) - .02]; };
    /* la lisière du front est haute et arrondie : ce qui descend sur le front, ce sont des mèches en volume */
    if (!lisse_) coque(q, [[-74, .0], [-50, .3], [-25, .39], [0, .42], [25, .39], [50, .3], [74, .0]], nue ? [[.64, .3, .25], [.52, .48, .42], [.38, .565, .5], [null, .575, .51]] : [[.52, .4, .36], [.4, .53, .47], [null, .565, .5]], racine, .06);
    /* sans chapeau, six franges : [bord gauche, bord droit, pointe, hauteur de la pointe] */
    const AUTRES = { droite: [[-56, -20, -38, .17], [-20, 20, 0, .16], [20, 56, 38, .17]], balayee: [[-52, 6, 34, .02], [2, 34, 52, .1]],
      micro: [[-42, -12, -28, .3], [-12, 16, 2, .32], [16, 44, 30, .3]], degage: [[-58, -40, -54, -.02], [40, 58, 54, -.02]], oeil: [[-50, -16, -38, .12], [-8, 40, 30, -.22]] };
    for (const [g, dr, ap, bas] of lisse_ || SCULPTEES.includes(st) || SANS_FRANGE.includes(st) ? [] : (cfg.frange && AUTRES[cfg.frange]) || FRANGE[cfg.hat] || FRANGE.chat) {
      /* chaque mèche est un volume en pointe : large à la racine, bombé, effilé */
      const rel = ([x, y, z]) => [x, y - Y_TETE, z], large = Math.max(.08, Math.min(.2, (dr - g) * .0043));
      const A = rel(pf((g + dr) / 2, .5, 0)), B = rel(pf((g + dr) / 2 * .6 + ap * .4, .5 + (bas - .5) * .55, .075)), C = rel(pf(ap, bas, .05));
      lame(q, [[...A, large, .05], [...B, large * .78, .065], [...C, .004, .004]], (g + dr) % 4 ? c : clair, f);
    }

    /* les coupes sans frange ont aussi leur lisière en relief : petites boucles ou mèches rejetées en arrière */
    if (SANS_FRANGE.includes(st) && !lisse_ && !PROPOSEES.includes(st)) {
      const rondes = ["bouclettes", "mediterraneen", "afro"].includes(st);
      [-58, -36, -12, 12, 36, 58].forEach((deg, i) => {
        const y = .4 - (deg / 58) ** 2 * .14, p = pf(deg, y + (rondes ? 0 : .04), rondes ? .02 : .05);
        if (rondes) { const a = pf(deg - 6, y + .1, .03), b = pf(deg + 6, y - .08, .1); boucle(q, [a[0], a[1] - Y_TETE, a[2]], [b[0], b[1] - Y_TETE, b[2]], .065, 1.4, .052, i % 2 ? f : i % 4 ? c : clair, i); }
        else { const a = pf(deg - 8, y - .03, .02), m = pf(deg + 5, y + .13, .07), b = pf(deg + 22, y + .2, .01); lame(q, [[a[0], a[1] - Y_TETE, a[2], .03, .02], [m[0], m[1] - Y_TETE, m[2], .11, .06], [b[0], b[1] - Y_TETE, b[2], .004, .004]], i % 2 ? c : clair, f); }
      });
    }

    for (const s of [-1, 1]) {
      /* longues mèches fines devant les oreilles : la signature de la référence */
      if (cfg.meches === "courtes") {
        /* mèches épaisses en trois pointes inégales */
        for (const [dx, bas, l] of [[-.04, -.68, .09], [.07, -.5, .07]]) lame(q, [[s * .5, .24, .15, .085, .05], [s * (.555 + dx * .5), -.14, .17, l * .85, .045], [s * (.53 + dx), bas, .2, .004, .004]], c);
      } else if (!PROPOSEES.includes(st) && !["carre", "plongeant", "queue_cote"].includes(st) && !court && !SCULPTEES.includes(st)) lame(q, [[s * .5, .28, .15, .08, .05], [s * .555, -.08, .17, .068, .045], [s * .56, -.52, .19, .052, .035], [s * .54, -.76, .19, .004, .004]], c);

      if (st === "couettes") {
        /* attache à deux bagues */
        q.boule(s * .64, Y_TETE + .06, .02, .13, .115, .13, lien, { n: 9, m: 5 });
        q.dans(M.chaine(M.t(s * .67, Y_TETE - .08, .01), M.rz(s * .22)), b => b.tour([[.06, .12], [-.06, .145]], 10, "#E0A030"));
        if (cfg.boucle) {
          /* anglaises : des boules de cheveux qui retrecissent, silhouette ronde */
          [[.68, -.24, .14], [.77, -.46, .19], [.86, -.72, .23], [.9, -1.0, .21], [.85, -1.23, .15], [.76, -1.38, .09]].forEach(([x, y, r], k) => q.boule(s * x, Y_TETE + y, -.07, r, r * .95, r * .8, k % 2 ? nuance(c, 1.08) : c, { n: 11, m: 7 }));
        } else {
        lame(q, [[s * .63, .02, -.08, .085, .08], [s * .7, -.34, -.06, .11, .1], [s * .79, -.78, -.05, .2, .12], [s * .86, -1.09, -.07, .28, .1], [s * .88, -1.26, -.07, .21, .07]], c, f);
        for (const [x0, y0, x1, y1, l, col] of [[.92, -.82, 1.2, -.96, .09, c], [.74, -.86, .5, -1.06, .08, f], [.96, -1.07, 1.3, -1.42, .12, clair], [.93, -1.17, 1.07, -1.66, .13, f], [.85, -1.21, .85, -1.74, .13, c], [.78, -1.11, .58, -1.48, .11, f]])
          lame(q, [[s * x0, y0, -.07, l, .065], [s * (x0 + x1) / 2, (y0 + y1) / 2, -.07, l * .52, .038], [s * x1, y1, -.07, .004, .004]], col, f);
        }
      } else if (st === "macarons") {
        const r = (cfg.macaronR || .18) * 1.45;
        const nu2 = !cfg.hat || cfg.hat === "rien", mx = nu2 ? .56 : cfg.macaronX || .73, my2 = nu2 ? .58 : cfg.macaronY ?? -.14;
        q.boule(s * mx, Y_TETE + my2, -.1, r * .97, r, r * .97, c, { n: 11, m: 7 });
        /* l'enroulement en relief sur la face visible */
        q.tube(Array.from({ length: 12 }, (_, i) => { const a = i / 11 * TAU * 1.6, d = r * .78 * (1 - i / 14); return [s * mx + Math.cos(a) * d, Y_TETE + my2 + Math.sin(a) * d, -.1 + Math.sqrt(Math.max(.01, r * r - d * d)), .035]; }), 4, nuance(c, 1.2));
        for (const x of [.1, .3]) lame(q, [[s * x, -.04, -.46, .14, .06], [s * x * 1.15, -.3, -.46, .1, .05], [s * x * 1.3, -.52 + x * .3, -.42, .004, .004]], nuance(c, .82));
      } else if (st === "tresses") {
        q.tour([[Y_TETE + .16, .1, .1, .06, s * .49], [Y_TETE + .06, .11, .11, .08, s * .5]], 9, cfg.topCol);
        for (let k = 0; k < 4; k++) {
          const y = -.09 - k * .2, x = s * (.5 + k * .008), t = 1 - k * .04;
          for (const [cote, dy] of [[-1, 0], [1, -.1]]) q.dans(M.chaine(M.t(x + cote * .04, Y_TETE + y + dy, .18), M.rz(cote * .6)), b => b.boule(0, 0, 0, .085 * t, .15 * t, .09 * t, cote < 0 ? c : f, { n: 8, m: 5 }));
        }
        q.tour([[Y_TETE - .84, .1, .1, .18, s * .53], [Y_TETE - .93, .1, .1, .18, s * .53]], 9, cfg.topCol);
        for (const [dx, b] of [[-.09, -1.13], [0, -1.18], [.09, -1.12]]) lame(q, [[s * .53, -.91, .18, .06, .045], [s * (.53 + dx * .6), -1.02, .18, .055, .035], [s * (.53 + dx), b, .18, .004, .004]], c);
      }
    }
    if (["bouclettes", "mediterraneen", "chignon", "court", "pics", "afro", "nattes_collees", "bulbes", "chou", "rouleaux"].includes(st) && !lisse_)
      coque(q, Array.from({ length: 11 }, (_, i) => [90 + i * 18, i % 2 ? -.28 : -.34]), [[.2, .55, .5], [.02, .585, .525], [null, .55, .52]], c, .04);
    if (["anneaux", "plumes"].includes(st)) coque(q, Array.from({ length: 11 }, (_, i) => [80 + i * 20, i % 2 ? -.3 : -.4]), [[.3, .5, .46], [.06, .6, .54], [null, .55, .53]], c, .05);
    if (lisse_) casque(q, cfg, c);
    if (SCULPTEES.includes(st) && !lisse_) {
      q.grain = .8;
      const dessous = cfg.hairTip || nuance(c, .76), pointe = cfg.hairTip;
      /* frange : trois grosses mèches qui partent du sommet */
      boucle3d(q, [[-.08, .56, .04], [-.4, .6, .42], [-.56, .36, .52], [-.5, .1, .54]], .17, .085, c, dessous, pointe);
      boucle3d(q, [[.02, .58, .08], [.18, .58, .5], [.08, .36, .64], [-.08, .16, .6]], .17, .09, clair, dessous, pointe);
      boucle3d(q, [[.1, .56, .02], [.46, .58, .38], [.58, .34, .5], [.44, .12, .58]], .16, .08, c, dessous, pointe);
      /* deux longues mèches qui encadrent le visage */
      for (const x of [-1, 1]) boucle3d(q, [[x * .44, .36, .2], [x * .68, .1, .34], [x * .54, -.24, .36], [x * .72, -.5, .3]], .11, .075, c, dessous, pointe);
    }
    if (nue && !lisse_ && !BOUCLEES.includes(st)) {
      /* l'épi : cinq grandes mèches effilées, claires et sombres en alternance, donnent le sens des cheveux */
      const pointe = cfg.hairTip, sous = cfg.hairTip || nuance(c, .78);
      [[[.04, .66, -.06], [-.18, .73, .18], [-.46, .52, .36], [-.6, .2, .36], .14, clair],
       [[.05, .67, -.04], [.14, .74, .26], [.38, .58, .46], [.5, .28, .48], .15, c],
       [[.02, .67, -.08], [.36, .74, -.1], [.6, .46, -.1], [.64, .04, -.04], .14, f],
       [[0, .65, -.1], [-.36, .72, -.16], [-.6, .44, -.16], [-.64, .02, -.1], .14, c],
       [[0, .67, -.12], [.05, .73, -.4], [0, .44, -.62], [-.05, .04, -.6], .18, f]].forEach(([p0, p1, p2, p3, l, col]) => boucle3d(q, [p0, p1, p2, p3], l, .045, col, sous, pointe));
    }
    /* un point à la surface du crâne : angle compté depuis la face, hauteur, écart */
    const crane_ = (deg, y, plus = 0) => { const a = deg * Math.PI / 180, k = y > .15 ? Math.sqrt(Math.max(.06, 1 - ((y - .15) / .48) ** 2)) : 1; return [Math.sin(a) * (.58 * k + plus), y, Math.cos(a) * (.52 * k + plus) - .02]; };
    const abs = ([x, y, z], r) => [x, Y_TETE + y, z, r];
    if (st === "mediterraneen") {
      /* des cordons qui partent du sommet et retombent tout autour ; ceux de devant restent sur les tempes */
      const angles = [62, 100, 142, 180, 218, 260, 298];
      angles.forEach((deg, i) => {
        const bas = -.5 - (i % 3) * .09 - (Math.abs(deg - 180) < 70 ? .14 : 0), col = i % 3 === 0 ? f : i % 3 === 1 ? c : clair;
        const ligne = [crane_(deg * .4 + 108, .6, -.16), crane_(deg, .5, .05), crane_(deg, .18, .1), crane_(deg, -.16, .1), crane_(deg, bas, .08)];
        /* anglaises souples : une hélice qui descend */
        const h = [.54, .34, .16, 0, -.14, -.3, bas - .04];
        q.tube(h.map((y, k) => { const p = crane_(deg + Math.sin(k * 2.4 + i) * 9, y, .08 + Math.cos(k * 2.4 + i) * .06); return abs(p, [.13, .19, .16, .19, .17, .18, .14][k]); }), 4, col);
      });
      for (const [x, y, z, r] of [[-.3, .5, .34, .2], [.06, .6, .3, .21], [.36, .48, .3, .19], [0, .62, -.1, .26], [-.32, .52, -.22, .22], [.32, .52, -.22, .22]]) q.boule(x, Y_TETE + y, z, r, r * .8, r, c, { n: 7, m: 4 });
    }
    if (st === "afro") {
      /* un volume rond hérissé de ressorts serrés */
      q.boule(0, Y_TETE + .5, -.16, .76, .61, .6, f, { n: 10, m: 6 });
      [[90, 1, 0], [58, 6, 20], [22, 10, 0], [-14, 10, 18], [-44, 5, 0]].forEach(([lat, nb, dec], j) => {
        for (let i = 0; i < nb; i++) {
          const lo = (dec + i * 360 / nb) * Math.PI / 180, la = lat * Math.PI / 180, d = [Math.sin(lo) * Math.cos(la), Math.sin(la), Math.cos(lo) * Math.cos(la)];
          if (d[2] > .45 && d[1] < .3) continue;   /* rien devant les yeux */
          const en = k => [d[0] * .76 * k, .5 + d[1] * .61 * k, -.16 + d[2] * .6 * k];
          boucle(q, en(.88), en(1.2), .13, 1.35, .125, [c, clair, c][(i + j) % 3], i + j * 2);
        }
      });
    }
    if (st === "nattes_collees") {
      /* des rangs serrés du front à la nuque, finis par de petites nattes */
      [-.4, -.24, -.08, .08, .24, .4].forEach((x, i) => {
        const k = Math.sqrt(1 - (x / .62) ** 2), P = [[.3, .54], [.54, .34], [.64, 0], [.53, -.34], [.2, -.53], [-.18, -.52]].map(([y, z]) => [x, Y_TETE + y * (y > 0 ? .4 + .6 * k : 1), z * k - .02, .05]);
        q.tube(P, 4, (a2, j) => nuance(c, j % 2 ? 1.18 : .9));
        q.tube([[x * .9, Y_TETE - .18, -.5 * k, .045], [x * 1.1, Y_TETE - .42, -.54 * k, .04], [x * 1.25, Y_TETE - .66, -.5 * k, .012]], 4, i % 2 ? f : c);
        q.boule(x * 1.15, Y_TETE - .5, -.535 * k, .05, .05, .05, lien, { n: 6, m: 3 });
      });
    }
    /* une grosse masse : un boudin épais qui suit sa ligne, [x, y sous le sommet de la tête, z, rayon] */
    const lisse = P => P.flatMap((p, i) => { if (i === P.length - 1) return [p]; const a = P[i - 1] || p, b = P[i + 1], d = P[i + 2] || b; return [p, p.map((v, k) => (-a[k] + 9 * v + 9 * b[k] - d[k]) / 16)]; });
    const masse = (P, col, n = 7) => q.tube(lisse(P).map(([x, y, z, r]) => [x, Y_TETE + y, z, r]), n, (a2, j) => nuance(col, j % 2 ? .92 : 1.05));
    if (st === "vagues") {
      /* une cascade de mèches qui serpentent, décalées d'une demi-onde l'une sur l'autre */
      [[66, -1.25], [94, -1.45], [122, -1.15], [150, -1.4], [180, -1.25], [210, -1.4], [238, -1.15], [266, -1.45], [294, -1.25]]
        .forEach(([deg, bas], i) => onde(q, deg, bas, .17, [c, clair, c, f][i % 4], i % 2 ? Math.PI * .7 : 0, .6 + (i % 2) * .08));
    }
    if (st === "bulbes") {
      /* deux énormes torsades : trois mèches enroulées qui gonflent puis se recourbent */
      for (const s2 of [-1, 1]) {
        const P = [[s2 * .34, .42, -.06], [s2 * .98, .36, -.08], [s2 * .72, -.7, 0], [s2 * 1.28, -.8, .1]];
        const axe = (u, k) => (1 - u) ** 3 * P[0][k] + 3 * (1 - u) ** 2 * u * P[1][k] + 3 * (1 - u) * u * u * P[2][k] + u ** 3 * P[3][k];
        for (let j = 0; j < 3; j++) ruban(q, 12, u => {
          const th = j * TAU / 3 + s2 * u * TAU * .9, gros = .03 + .24 * Math.sin(Math.PI * Math.min(1, u * .96)) ** .8, n = [Math.cos(th) * .85, Math.cos(th) * .25 * s2, Math.sin(th)];
          return { p: [0, 1, 2].map(k => axe(u, k) + n[k] * gros * .6), n, l: gros * .68 + .004, e: gros * .38 + .004 };
        }, [c, clair, f][j]);
        q.boule(s2 * .6, Y_TETE + .3, -.04, .15, .12, .15, lien, { n: 7, m: 4 });
      }
      [140, 180, 220].forEach((deg, i) => onde(q, deg, -.7, .19, i === 1 ? c : f, i, .55));
    }
    if (st === "chou") {
      /* chignon géant : des mèches qui tournent en spirale jusqu'au sommet */
      q.boule(.04, Y_TETE + .74, -.14, .44, .33, .4, f, { n: 10, m: 6 });
      for (let j = 0; j < 7; j++) ruban(q, 9, u => {
        const la = -.75 + u * 2.25, lo = j * TAU / 7 + u * 2.3, n = [Math.sin(lo) * Math.cos(la), Math.sin(la), Math.cos(lo) * Math.cos(la)], g = Math.sin(Math.PI * (.12 + .84 * u));
        return { p: [.04 + n[0] * .48, .74 + n[1] * .37, -.14 + n[2] * .43], n, l: .17 * g, e: .075 * g };
      }, [c, clair, c, f][j % 4]);
      q.tour([[Y_TETE + .55, .36, .34, -.12], [Y_TETE + .46, .38, .36, -.1]], 10, lien);
      for (const s2 of [-1, 1]) boucle(q, [s2 * .6, .2, .16], [s2 * .68, -.9, .26], .11, 2.6, .085, c, s2);
      [140, 180, 220].forEach((deg, i) => onde(q, deg, -.5, .19, i === 1 ? c : f, i, .54));
    }
    if (st === "rouleaux") {
      /* anglaises géantes : de gros tire-bouchons de chaque côté et dans le dos */
      for (const s2 of [-1, 1]) {
        boucle(q, [s2 * .58, .34, .06], [s2 * .84, -.95, .1], .18, 2.7, .12, c, s2);
        boucle(q, [s2 * .5, .34, -.3], [s2 * .62, -1.1, -.34], .17, 2.7, .115, clair, s2 * 2);
      }
      boucle(q, [0, .36, -.48], [0, -1.05, -.58], .17, 2.7, .12, f, 1);
    }
    if (st === "pics") {
      /* des épis courts dressés en éventail */
      [[0, .56, .22, 0, .92, .34], [-.24, .52, .18, -.5, .84, .28], [.24, .52, .18, .5, .84, .28], [-.42, .4, .02, -.82, .58, .06], [.42, .4, .02, .82, .58, .06], [0, .54, -.16, .02, .9, -.34], [-.26, .46, -.3, -.5, .7, -.58], [.26, .46, -.3, .5, .7, -.58], [0, .3, -.46, 0, .42, -.82]]
        .forEach(([x, y, z, X2, Y2, Z2], i) => lame(q, [[x * .7, y - .14, z * .7, .15, .08], [x, y, z, .12, .06], [X2, Y2, Z2, .004, .004]], i % 2 ? f : c));
    }
    if (st === "chignon") {
      q.boule(0, Y_TETE + .86, -.22, .3, .27, .3, c, { n: 11, m: 7 });
      q.tour([[Y_TETE + .68, .18, .18, -.18], [Y_TETE + .6, .2, .2, -.17]], 10, lien);
    }
    if (st === "bouclettes") {
      /* toison de courtes boucles en tire-bouchon, plantées en couronnes sur le crâne */
      const sur = (deg, y, d) => { const an = deg * Math.PI / 180, k = y > .15 ? Math.sqrt(Math.max(.05, 1 - ((y - .15) / .56) ** 2)) : 1; return [Math.sin(an) * (.57 * k + d), y, Math.cos(an) * (.52 * k + d) - .03]; };
      [[0, .66, [20, 140, 260], .22], [0, .54, [-30, 30, 90, 150, 210, 270], .2], [0, .36, [72, 108, 144, 180, 216, 252, 288], .22], [0, .12, [108, 144, 180, 216, 252], .24]]
        .forEach(([, y, angles, long], j) => angles.forEach((deg, i) => boucle(q, sur(deg, y + .08, .05), sur(deg + 14, y - long, .2), .105, 1.25, .105, [c, clair, f][(i + j) % 3], i * 2 + j)));
    }
    if (st === "anneaux" || st === "plumes") {
      /* la nuque : cinq grosses mèches du sommet jusqu'au cou */
      [120, 180, 240].forEach((deg, i) => {
        const a = deg * Math.PI / 180, x = Math.sin(a), z = Math.cos(a);
        boucle3d(q, [[x * .12, .54, z * .12], [x * .72, .46, z * .66], [x * .74, -.06, z * .66], [x * .6, i % 2 ? -.42 : -.5, z * .58]], .28, .09, i % 2 ? f : c, cfg.hairTip || nuance(c, .76), cfg.hairTip);
      });
    }
    for (const s of [-1, 1]) {
      if (st === "anneaux") {
        /* deux mèches nouées en boucle sur les côtés */
        q.tube(Array.from({ length: 11 }, (_, i) => { const a = i / 10 * TAU; return [s * (.77 + Math.cos(a) * .21), Y_TETE - .01 + Math.sin(a) * .26, -.05, .1 - .03 * Math.cos(a)]; }), 6, c);
        q.boule(s * .6, Y_TETE + .02, -.04, .12, .11, .12, lien, { n: 10, m: 6 });
        boucle3d(q, [[s * .62, -.08, -.04], [s * .84, -.3, 0], [s * .64, -.54, .02], [s * .9, -.72, .04]], .12, .08, c, cfg.hairTip || f, cfg.hairTip);
      } else if (st === "plumes") {
        /* couettes hautes : quatre grosses mèches en gerbe */
        q.boule(s * .58, Y_TETE + .24, -.06, .14, .13, .14, lien, { n: 10, m: 6 });
        [[[.94, .56], [1.18, .32], [1.14, -.04]], [[.94, .32], [1.14, .02], [1.02, -.32]], [[.86, .1], [1.0, -.24], [.86, -.54]]].forEach(([p1, p2, p3], k) =>
          boucle3d(q, [[s * .56, .24, -.08], [s * p1[0], p1[1], -.1], [s * p2[0], p2[1], -.08 + k * .04], [s * p3[0], p3[1], -.04 + k * .05]], [.32, .3, .25][k], [.16, .14, .12][k], k % 2 ? f : c, cfg.hairTip || nuance(c, .76), cfg.hairTip));
      }
    }
    /* épi rebelle, pour les têtes nues */
    if (cfg.epi && (!cfg.hat || cfg.hat === "rien")) {
      boucle3d(q, [[0, .5, .04], [-.16, .82, .08], [.1, .96, .1], [.24, .8, .12]], .075, .045, c, cfg.hairTip || f, cfg.hairTip);
    }
    q.grain = 1;
    if (st === "queue") {
      q.tour([[Y_TETE + .52, .18, .18, -.4], [Y_TETE + .38, .19, .19, -.47]], 8, lien);
      goutte(q, [[0, .5, -.46], [0, 1.12, -1.14], [0, .5, -1.5], [0, -.82, -1.02]], 1, c);
    }
    if (st === "queue_basse") {
      q.tour([[Y_TETE - .08, .15, .15, -.56], [Y_TETE - .2, .15, .15, -.58]], 8, lien);
      goutte(q, [[0, -.1, -.56], [0, -.24, -.92], [0, -.7, -.8], [0, -1.26, -.6]], .85, c);
    }
    if (st === "queue_cote") {
      q.boule(.6, Y_TETE + .12, -.2, .14, .14, .14, lien);
      goutte(q, [[.62, .14, -.2], [1.12, .34, -.18], [1.12, -.4, -.02], [.86, -1.0, .1]], .82, c);
    }
    if (st === "tresse_cote") {
      /* une grosse tresse ramenée sur l'épaule : des grains alternés qui s'amincissent */
      const P = [[-.46, -.06, -.34], [-.72, -.3, -.04], [-.52, -.62, .34], [-.4, -1.16, .4]];
      const axe = (u, k) => (1 - u) ** 3 * P[0][k] + 3 * (1 - u) ** 2 * u * P[1][k] + 3 * (1 - u) * u * u * P[2][k] + u ** 3 * P[3][k];
      for (let i = 0; i < 12; i++) {
        const u = i / 12, g = 1.25 - u * .55, cote = i % 2 ? 1 : -1;
        q.dans(M.chaine(M.t(axe(u, 0) + cote * .06 * g, Y_TETE + axe(u, 1), axe(u, 2)), M.rz(cote * .7)), b => b.boule(0, 0, 0, .12 * g, .18 * g, .12 * g, i % 2 ? c : f));
      }
      q.boule(axe(1, 0), Y_TETE + axe(1, 1), axe(1, 2), .075, .06, .075, lien);
      goutte(q, [[axe(1, 0), -1.18, .4], [-.4, -1.3, .42], [-.38, -1.42, .42], [-.34, -1.56, .4]], .4, c);
    }
    if (st === "couronne") {
      /* une natte qui fait le tour de la tête, et les longueurs libres derrière */
      for (let i = 0; i < 22; i++) {
        const a = i / 22 * TAU, x = Math.sin(a) * .6, z = Math.cos(a) * .53 - .03, y = .38 + (z > 0 ? z * .14 : z * .3);
        q.dans(M.chaine(M.t(x, Y_TETE + y, z), M.ry(a), M.rz(i % 2 ? 1 : -1)), b => b.boule(0, 0, 0, .1, .17, .11, i % 2 ? nuance(c, 1.1) : f));
      }
      [140, 180, 220].forEach((deg, i) => onde(q, deg, -.85, .19, i === 1 ? c : f, i, .55));
    }
    if (PROPOSEES.includes(st)) {
      const T = [c, clair, f];
      /* un point autour du crâne : angle depuis la face, hauteur, écart */
      const sur = (deg, y, d) => { const an = deg * Math.PI / 180, k = y > .1 ? Math.sqrt(Math.max(.04, 1 - ((y - .1) / .6) ** 2)) : 1; return [Math.sin(an) * (.58 * k + d), y, Math.cos(an) * (.52 * k + d) - .03]; };
      /* une couronne de boucles : de la hauteur y, chacune descend de « long » en s'écartant et en tournant de « biais » degrés */
      const rang = (angles, y, long, o, biais, rayon, tours, ep, j = 0) => angles.forEach((deg, i) => boucle(q, sur(deg, y, .02), sur(deg + biais, y - long, o), rayon, tours, ep, T[(i + j) % 3], i * 2 + j));
      const tour = (n, a0 = 0) => Array.from({ length: n }, (_, i) => a0 + i * 360 / n), arc = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
      if (st === "plumeau") {   /* de grosses mèches en virgule, superposées du sommet vers les joues */
        const P = (a, b, d, e, l, col) => boucle3d(q, [a, b, d, e], l, .1, col, nuance(c, .84), cfg.hairTip);
        for (const [x, x2, y, col] of [[-.3, -.66, .04, c], [-.16, -.46, .16, clair], [-.02, -.2, .1, c], [.12, .04, .15, clair], [.24, .3, .08, c], [.38, .52, .17, clair], [.52, .68, .0, c]])
          P([x * .25, .68, -.04], [x * .7, .78, .34], [x2 * 1.05, .58, .6], [x2, y, .52], .17, col);
        for (const s2 of [-1, 1]) {
          P([s2 * .36, .56, .14], [s2 * .74, .36, .28], [s2 * .6, -.02, .34], [s2 * .42, -.2, .42], .12, c);
          P([s2 * .44, .56, -.06], [s2 * .82, .36, .02], [s2 * .62, -.08, .04], [s2 * .92, -.2, .08], .17, f);
          P([s2 * .36, .58, -.22], [s2 * .78, .46, -.34], [s2 * .6, -.04, -.38], [s2 * .84, -.34, -.34], .19, c);
          P([s2 * .18, .6, -.3], [s2 * .42, .4, -.72], [s2 * .26, -.14, -.62], [s2 * .5, -.44, -.52], .2, clair);
        }
        P([0, .62, -.3], [0, .42, -.78], [0, -.12, -.66], [0, -.46, -.56], .2, f);
        boucle3d(q, [[0, .7, -.08], [-.04, 1.08, -.06], [.16, 1.16, .14], [.34, .96, .24]], .08, .045, clair);
      }
      if (st === "boucles_pixie") {   /* court, grandes boucles souples couchées sur le côté */
        rang(tour(4, 20), .68, .12, .16, 70, .1, 1.1, .11);
        rang(tour(7), .52, .2, .14, 40, .1, 1.2, .11, 1);
        rang(arc(80, 280, 7), .26, .3, .1, 24, .085, 1.3, .095, 2);
        rang([-34, -6, 22], .52, .22, .12, 34, .075, 1.3, .085);
      }
      if (st === "carre_boucle") {   /* boule de boucles jusqu'au menton */
        rang(tour(6, 10), .66, .26, .18, 20, .11, 1.3, .115);
        rang(arc(64, 296, 9), .44, .5, .2, 6, .12, 1.7, .11, 1);
        rang(arc(82, 278, 7), .12, .52, .14, -4, .11, 1.7, .1, 2);
        rang([-40, -13, 14, 41], .52, .2, .11, 14, .072, 1.4, .072);
      }
      if (st === "mi_long_boucle") {   /* de longues anglaises souples sur les épaules */
        rang(tour(5, 30), .66, .22, .12, 30, .1, 1.1, .11);
        rang(arc(68, 292, 9), .42, 1.25, .16, 0, .1, 3, .095, 1);
        rang(arc(110, 250, 5), .18, 1.05, .06, 0, .09, 2.6, .095, 2);
        rang([-46, -20, 20, 46], .54, .24, .1, -16, .065, 1.4, .075);
      }
      if (st === "queue_bouclee") {   /* tout attaché haut, une gerbe de boucles */
        rang([-48, -20, 8, 36], .54, .22, .1, 20, .065, 1.4, .072);
        rang([-78, 78], .3, .65, .14, 0, .07, 2.4, .06);
        q.tour([[Y_TETE + .74, .18, .18, -.34], [Y_TETE + .62, .2, .2, -.4]], 10, lien);
        [[-.62, .5, -.55], [-.34, 1.12, -.4], [.2, 1.2, -.46], [.62, .62, -.6], [-.4, .1, -.92], [.36, .02, -.94], [0, -.25, -1.0], [0, .82, -.98], [-.18, .5, -1.08], [.24, .45, -1.05]]
          .forEach((b, i) => boucle(q, [b[0] * .15, .7, -.38], b, .12, 2, .115, T[i % 3], i * 1.7));
      }
      if (st === "puffs") {   /* deux pompons de cheveux crépus, la raie au milieu */
        for (const s2 of [-1, 1]) {
          const o = [s2 * .56, .68, -.1];
          q.boule(o[0], Y_TETE + o[1], o[2], .26, .25, .24, f, { n: 9, m: 5 });
          for (let i = 0; i < 16; i++) {
            const h = 1 - 2 * (i + .5) / 16, r = Math.sqrt(1 - h * h), a = i * 2.4, d = [r * Math.cos(a), h, r * Math.sin(a)];
            boucle(q, o.map((v, k) => v + d[k] * .2), o.map((v, k) => v + d[k] * .43), .085, 1.25, .085, T[i % 3], i);
          }
          boucle(q, sur(s2 * 62, .36, .02), sur(s2 * 70, -.26, .1), .055, 2.2, .045, c, s2);
        }
      }
      if (st === "dessus_boucle") {   /* côtés courts, une masse de boucles qui retombe sur le front */
        rang(tour(5, 36), .7, .02, .24, 60, .11, 1.3, .115);
        rang(arc(-70, 70, 6), .62, .24, .2, 22, .095, 1.5, .1, 1);
        rang(arc(100, 260, 5), .56, .14, .14, 20, .09, 1.3, .1, 2);
      }
    }
    if (st === "meche_folle") {
      boucle3d(q, [[0, .62, -.02], [-.02, 1.02, .02], [.18, 1.12, .2], [.36, .9, .3]], .07, .04, clair);
    }
    if (st === "long") for (const [x, l] of [[-.42, -1.15], [-.14, -1.32], [.16, -1.24], [.42, -1.08]]) meche(q, [[x * .8, .2, -.4, .17], [x * 1.3, -.35, -.5, .2], [x * 1.15, -.8, -.44, .15], [x * 1.4, l, -.4, .006]], Math.abs(x) > .3 ? c : f, .45);
  }

  /* ═══ Couvre-chefs : gros, posés bas sur le front ═══ */
  /* pose de chaque chapeau, ajustée sur la vidéo (globalThis.CHAP la remplace pendant l'ajustement) */
  /* poses ajustées par recherche automatique sur la silhouette de la vidéo (5 angles) */
  const CHAPEAUX = {
    lapin: { sx: 0.97, sy: 1.014, rz: -0.064, rx: 0.072, ry: -0.048, tx: 0.036 },
    chat: { sx: 1.05, rz: 0.208, rx: 0.018, ry: 0.072, ty: -0.036 },
    beret: { sx: 0.97, sy: 1.042, rz: -0.016, ry: -0.042, tx: -0.036, ty: -0.05 },
    ours: { sy: 1.05, rz: 0.072, rx: -0.022, ry: 0.018, tx: 0.024, ty: -0.084 },
    pompon: { sx: 1.03, sy: 1.04, rz: 0.126, ry: 0.03, tx: 0.05, ty: -0.02 },
    champignon: { sx: 0.97, sy: 1.042, rz: 0.014, rx: -0.112, ry: -0.274, tx: 0.036, ty: -0.1 },
  };
  /* règle : aucun cheveu ne dépasse d'un couvre-chef. Au-dessus du bord, la coiffure est ramenée
     près du crâne ; en dessous, elle reste libre. Serre-tête, cornes, couronne et casque audio se
     posent sur les cheveux ; la bulle d'astronaute les garde tous à l'intérieur. */
  /* pour les accessoires : hauteur et demi-largeur que la coiffure ne franchit pas */
  const CAPUCHES = ["capuchon", "aviateur", "heaume"];
  const POSES_DESSUS = { ruban: [.6, .8], cornes: [.56, .8], couronne: [.5, .75], casque: [.64, .64] };
  function sousChapeau(q, cfg) {
    if (!cfg.hat || cfg.hat === "rien" || cfg.hat === "antennes") return null;
    const O = M.point(q.mat, [0, Y_TETE, 0]);
    if (POSES_DESSUS[cfg.hat]) {
      const [haut, large] = POSES_DESSUS[cfg.hat];
      return p => {
        const x = p[0] - O[0], y = p[1] - O[1], z = p[2] - O[2];
        if (y < -.05) return p;
        return [O[0] + Math.max(-large, Math.min(large, x)), O[1] + Math.min(y, haut), O[2] + Math.max(-large, Math.min(large, z))];
      };
    }
    const angle = (x, z) => (Math.atan2(x, z) / TAU + 1) % 1;
    const B = (q.bordure || []).map(p => [angle(p[0] - O[0], p[2] - O[2]), p[1] - O[1]]).sort((a, b) => a[0] - b[0]);
    const bord = a => {
      if (!B.length) return .2;
      let i = B.findIndex(v => v[0] > a); if (i < 0) i = 0;
      const [a1, y1] = B[i], [a0, y0] = B[(i + B.length - 1) % B.length], l = (a1 - a0 + 1) % 1 || 1;
      return y0 + (y1 - y0) * ((a - a0 + 1) % 1) / l;
    };
    const capuche = CAPUCHES.includes(cfg.hat);
    return p => {
      const x = p[0] - O[0], y = p[1] - O[1], z = p[2] - O[2] + .02, marge = y - bord(angle(x, z)) + .12;
      if (marge <= 0) return p;
      /* transition sur une petite bande sous le bord, pour que les mèches y rentrent en pente */
      const serre = Math.min(1, marge / .12), k = Math.hypot(x / .545, z / .49), f = k > 1 ? 1 + (1 / k - 1) * serre : 1;
      return [O[0] + x * f, O[1] + Math.min(y, capuche ? Math.max(.46, bord(angle(x, z)) + .14) : .46), O[2] - .02 + z * f];
    };
  }
  function chapeau(q, cfg) {
    const P = (globalThis.CHAP || CHAPEAUX)[cfg.hat] || {}, avant = q.mat, pivot = Y_TETE + .55;
    q.mat = M.chaine(avant, M.t(P.tx || 0, pivot + (P.ty || 0), 0), M.rz(P.rz || 0), M.ry(P.ry || 0), M.rx(P.rx || 0), M.s(P.sx || 1, P.sy || 1, P.sx || 1), M.t(0, -pivot, 0));
    q.etoffe = .022;
    forme(q, cfg, P);
    q.etoffe = 0;
    q.mat = avant;
  }
  /* ---------- base commune : un bonnet en étoffe que chaque chapeau habille ---------- */
  const lisse = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  /* ligne du bas selon l'angle : devant, sur les côtés, derrière */
  const ourletArche = (av, cote, arr) => t => { const k = Math.cos(t); return k > 0 ? cote + (av - cote) * lisse((k - .1) / .75) : cote + (arr - cote) * lisse(-k); };
  const ourletPente = (av, cote, arr) => t => { const k = Math.cos(t); return cote + (k > 0 ? (av - cote) * k : (arr - cote) * -k); };
  /* bord défini par des points [angle en degrés depuis la face, hauteur], symétrique */
  const ourletPoints = pts => t => {
    const a = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) * 360 / TAU;
    for (let i = 1; i < pts.length; i++) if (a <= pts[i][0]) { const [a0, y0] = pts[i - 1], [a1, y1] = pts[i]; return y0 + (y1 - y0) * lisse((a - a0) / (a1 - a0)); }
    return pts[pts.length - 1][1];
  };
  function bonnet(q, o) {
    const Y = Y_TETE, n = 16, P = o.profil, HAUT = P[0][0], cz = o.cz ?? -.04, rz = o.rz ?? 1;
    const revers = o.revers === false ? null : o.revers ?? { h: .12, ep: .035, bandes: [[.12, o.couleur]] };
    const hr = revers ? revers.h : 0;
    const ray = y => { for (let i = 1; i < P.length; i++) if (y >= P[i][0]) { const [y0, r0] = P[i - 1], [y1, r1] = P[i]; return r1 + (r0 - r1) * Math.min(1, (y - y1) / (y0 - y1)); } return P[P.length - 1][1]; };
    /* un bonnet serre la tête à son bord ; le sac ne déborde qu'au-dessus, puis le sommet bascule en arrière */
    const surf = (t, y, plus = 0) => {
      const arr = Math.max(0, -Math.cos(t)), v = y - (o.bas(t) + hr), u = Math.max(0, Math.min(1, y / HAUT));
      const tete = 1 / Math.hypot(Math.sin(t) / .6, Math.cos(t) / (.57 * (1 / rz)));
      const libre = ray(y), large = lisse(v / .11);
      let r = tete + (libre - tete) * (libre < tete ? lisse((y - .45) / .3) : large);
      r += arr * (o.sac ?? .11) * lisse(v / .07) * (1 - lisse((v - .25) / .45));
      const y1 = .12 + .14 * Math.abs(Math.sin(t));
      r += arr * (o.plis ?? .038) * (Math.exp(-(((y - y1 - .08) / .045) ** 2)) - Math.exp(-(((y - y1) / .045) ** 2)));
      if (o.quartiers) r *= 1 + o.quartiers * (Math.abs(Math.sin(4 * t)) - .6) * lisse(v / .1);
      if (o.coins) r *= 1 + o.coins * Math.exp(-(((u - .75) / .15) ** 2)) * Math.sin(t) ** 4;
      r += plus;
      let yy = y, z = Math.cos(t) * r * rz;
      const a = (o.bascule ?? .3) * lisse((u - .45) / .55) * lisse(v / .22), yp = .4, zp = -.12, dy = yy - yp, dz = z - zp;
      z = zp + dz * Math.cos(a) - dy * Math.sin(a);
      yy = yp + dy * Math.cos(a) + dz * Math.sin(a);
      return [Math.sin(t) * r, Y + yy, z + cz];
    };
    if (!q.bordure) q.bordure = Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return M.point(q.mat, surf(t, o.bas(t))); });
    const anneau = f => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, [y, plus] = f(o.bas(t), i); return surf(t, y, plus); });
    const etages = [], teintes = [];   /* du bas vers le haut : anneaux, puis couleur de l'intervalle sous chacun */
    const pose = (f, col) => { etages.push(anneau(f)); teintes.push(col); };
    const dedans = o.dedans || nuance(o.couleur, .66);
    pose(b => [b + .2, -.09], null); pose(b => [b + .03, -.045], dedans);
    let h = 0;
    if (revers) {
      /* revers lisse et bombé, un sillon entre deux bandes, une gorge avant le sac */
      const { h: H, ep, bandes } = revers;
      pose(b => [b - .006, ep * .35], dedans);
      const bombe = y => ep * (.62 + .53 * Math.sqrt(Math.max(0, Math.sin(Math.PI * (.04 + .92 * y / H)))));
      const coupes = [...new Set([0, H * .14, H * .5, H * .86, H, ...bandes.map(b => b[0]), ...(o.creux ? [o.creux] : [])])].sort((a, b) => a - b);
      for (const y of coupes) pose(b => [b + y + .004, y === o.creux ? ep * .7 : bombe(y)], y ? (bandes.find(b => y <= b[0] + 1e-6) || bandes[bandes.length - 1])[1] : dedans);
      const dernier = bandes[bandes.length - 1][1];
      pose(b => [b + H + .002, ep * .3], dernier);
      pose(b => [b + H + .016, .004], o.couleur);
      h = H + .016;
    } else pose(b => [b, .012], dedans);
    const bas = h;
    for (const k of o.rangs || [.14, .34, .56, .78, .95]) pose(b => [b + bas + (HAUT - b - bas) * k, 0], o.calotte ? o.calotte(k) : o.couleur);
    if (o.nuque) for (let i = 0; i < n; i++) {
      const P2 = [[i, -.09], [i + 1, -.09], [i + 1, .004], [i, .004]].map(([k, d]) => { const t = k / n * TAU; return surf(t, o.bas(t) + d, .02); });
      if (Math.cos((i + .5) / n * TAU) < .3) q.quad(...P2, o.nuque);
    }
    const rangs = [...etages].reverse(), cols = teintes.slice(1).reverse(), g0 = q.grain;
    q.grain = o.grain ?? .35;
    q.peau(rangs, (i, j) => { const c = cols[j]; return typeof c === "function" ? c(i / n * TAU) : c; }, { bouts: [1, 0] });
    q.grain = g0;
    /* point de l'étoffe et applique cousue qui en épouse la courbure */
    const applique = (t0, y0, lu, ly, ep, col, seg = 9) => {
      const tour = (k, d) => Array.from({ length: seg }, (_, i) => { const w = i / seg * TAU, y = y0 + Math.cos(w) * ly * k; return surf(t0 + Math.sin(w) * lu * k / Math.max(.3, ray(y0)), y, d); });
      q.peau([tour(.08, ep), tour(.6, ep * .92), tour(.9, ep * .6), tour(1, .004)], () => col, { bouts: [1, 0] });
    };
    return { surf, ray, applique, HAUT, sommet: (dy = 0, dz = 0) => { const p = surf(Math.PI, HAUT - .02); return [0, p[1] + dy, (p[2] + surf(0, HAUT - .02)[2]) / 2 + dz]; } };
  }
  const PROFIL = [[1.08, .02], [1.05, .22], [.97, .43], [.83, .59], [.64, .69], [.45, .73], [.28, .73], [.1, .71], [-.08, .68], [-.2, .66]];

  const ETROIT = PROFIL.map(([y, r]) => [y, r * .89]);
  function forme(q, cfg, P) {
    q.grain = .9;
    const c = cfg.hatMain, a = cfg.hatAcc, H = cfg.hat, Y = Y_TETE;
    const dome = (col, k = 1) => q.tour([[1.02, .14, .13], [.95, .36, .32], [.82, .53, .48], [.6, .65, .57], [.36, .68, .6], [.2, .66, .59]].map(([y, x, z]) => [Y + y * k + (1 - k) * .2, x, z, -.02]), 16, col, { carre: .9, bouts: [1, 1] });
    const bord = (col, y = .24, x = .705, z = .63, h = .1) => q.tour([[Y + y + h, x - .03, z - .03, -.02], [Y + y + h * .6, x, z, -.02], [Y + y - h * .6, x, z, -.02], [Y + y - h, x - .06, z - .06, -.02]], 18, col, { carre: .9 });
    /* bonnet qui descend sur les tempes et s'ouvre en arche sur le visage */
    const capuche = col => {
      const n = 28, rangs = [[1.05, .2], [.97, .46], [.82, .65], [.6, .76], [.36, .81], [.13, .815], [-.08, .76], [-.14, .7]];
      const rayon = y => { for (let i = 1; i < rangs.length; i++) if (y >= rangs[i][0]) { const [y0, r0] = rangs[i - 1], [y1, r1] = rangs[i]; return r1 + (r0 - r1) * Math.min(1, (y - y1) / (y0 - y1)); } return rangs[rangs.length - 1][1]; };
      const seuil = a => { const u = Math.max(0, Math.min(1, (Math.cos(a) + .25) / .8)); return -.07 + .71 * u * u * (3 - 2 * u); };
      const pt = (i, y, plus = 0) => { const a = i / n * TAU, yy = Math.max(y, seuil(a)), r = rayon(yy) + plus; return [Math.sin(a) * r, Y + yy, Math.cos(a) * r * .9 - .03]; };
      q.peau(rangs.map(([y]) => Array.from({ length: n }, (_, i) => pt(i, y))), () => col, { bouts: [1, 0] });
      if (CAPUCHES.includes(H)) q.bordure = Array.from({ length: n }, (_, i) => M.point(q.mat, pt(i, -.14)));
    };
    const croix = (x, y, z, s) => { q.grain = .12; q.boule(x, y, z, s, s, s * .58, BLANC, { n: 10, m: 6 }); for (const r of [.14, .14 + Math.PI / 2]) q.dans(M.chaine(M.t(x, y, z + s * .6), M.rz(r)), b => b.boite(0, 0, 0, s * 1.75, s * .38, .07, "#6A4A40")); q.grain = .9; };
    const yeux = (y, z, e = .23) => { for (const s of [-1, 1]) q.boule(s * e, Y + y, z, .08, .085, .055, "#3E2C2A", { n: 8, m: 5 }); };
    const oreille = (x, y, l, larg, inclin, ext, int) => q.dans(M.chaine(M.t(x, Y + y, -.04), M.rz(inclin)), b => {
      const g0 = b.grain; b.grain = .6;
      b.tube([[0, -.1, 0, larg * .34, .5], [0, l * .18, 0, larg * .52, .3], [0, l * .42, 0, larg * .95, .2], [0, l * .65, 0, larg * 1.08, .18], [0, l * .85, 0, larg * .95, .19], [0, l * .97, 0, larg * .62, .22], [0, l * 1.02, 0, larg * .24, .22]], 12, ext);
      b.tube([[0, l * .27, larg * .18, larg * .34, .2], [0, l * .65, larg * .18, larg * .94, .14], [0, l * .94, larg * .17, larg * .36, .2]], 11, nuance(ext, 1.14));
      b.tube([[0, l * .34, larg * .24, larg * .26, .2], [0, l * .65, larg * .24, larg * .82, .13], [0, l * .89, larg * .22, larg * .26, .2]], 11, int);
      b.grain = g0;
    });
    /* les bonnets basculent en arrière : le front se dégage, la calotte s'affaisse */
    const incline = (a, f) => q.dans(M.chaine(M.t(0, Y + .3, 0), M.rx(a), M.t(0, -Y - .3, 0)), f);
    if (H === "lapin") {
      /* une patte de tissu descend devant chaque oreille */
      const b = bonnet(q, { profil: [[1.05, .03], [.98, .27], [.86, .49], [.71, .63], [.51, .71], [.28, .72], [.08, .68], [-.12, .63]], couleur: c, revers: false, sac: .12, plis: 0, bascule: .22,
        bas: ourletPoints([[0, .38], [40, .34], [66, -.16], [95, .04], [130, -.04], [180, -.1]]) });
      for (const [x, z, l, incl, bascule] of [[-.05, 0, .95, .68, 0], [.07, -.1, 1, -.52, -.4]])
        q.dans(M.chaine(M.t(x * .9, Y + .93, -.1 + z), M.rx(bascule), M.ry(x < 0 ? .4 : .15), M.t(0, -Y - .68, .04), M.s(1, 1, 1.6), M.t(0, 0, -.04 / 1.6 + .04)), () => oreille(x * 0, .68, l, .3, incl, nuance(c, 1.08), "#74A0B0"));
      /* les deux yeux cousus : galettes bombées tournées selon l'étoffe */
      for (const [t, y] of [[-.64, .52], [.64, .62]]) {
        const p = b.surf(t, y, .02);
        q.dans(M.chaine(M.t(p[0], p[1], p[2]), M.ry(t * .9)), w => {
          w.grain = .12;
          w.boule(0, 0, 0, .3, .3, .11, BLANC, { n: 10, m: 6 });
          for (const r of [.14, .14 + Math.PI / 2]) w.dans(M.rz(r), v => v.boite(0, 0, .115, .52, .11, .08, "#6A4A40"));
          w.grain = .9;
        });
      }
    } else if (H === "chat") {
      const b = bonnet(q, {
        profil: [[1.08, .03], [1.04, .36], [.94, .5], [.78, .59], [.6, .62], [.1, .62], [-.2, .61]], bas: ourletPente(.27, .07, -.16), couleur: c, sac: .03, bascule: .14, coins: .09,
        revers: { h: .34, ep: .085, bandes: [[.08, "#C9505A"], [.25, "#EFD9CF"], [.31, "#C24A57"], [.34, "#F4E4DA"]] },
      });
      for (const s of [-1, 1]) q.dans(M.chaine(M.t(s * .38, Y + .98, -.24), M.rz(-s * .55 - .14), M.s(.95, .95, .95)), w => {
        w.tube([[0, -.16, 0, .27, .46], [0, .04, 0, .24, .48], [0, .22, 0, .15, .52], [0, .38, 0, .035, .8]], 8, c);
        w.tri([-.15, .02, .135], [.15, .02, .135], [0, .3, .075], "#C9606A");
      });
    } else if (H === "ours") {
      const b = bonnet(q, {
        profil: [[1.18, .03], [1.14, .46], [1.02, .71], [.82, .87], [.55, .93], [.28, .91], [.08, .85], [-.12, .78]],
        bas: ourletArche(.34, .02, -.1), couleur: c, cz: -.08, rz: 1.1, sac: .08, plis: .01, bascule: .18, grain: .2,
        revers: { h: .09, ep: .015, bandes: [[.09, nuance(c, .93)]] }, dedans: nuance(c, .85),
      });
      for (const s of [-1, 1]) q.dans(M.chaine(M.t(s * .6, Y + (s < 0 ? 1.0 : 1.14), -.08), M.rz(-s * .42), M.s(1.08, 1.08, 1.08)), w => {
        w.boule(0, .03, 0, .28, .27, .16, c, { n: 11, m: 6 });
        w.boule(0, .045, .11, .18, .17, .07, nuance(c, .9), { n: 10, m: 4 });
      });
      q.grain = .15;
      for (const s of [-1, 1]) b.applique(s * .44, .8, .055, .055, .07, "#4A302C", 9);
      b.applique(0, .63, .3, .16, .15, a, 14);
      b.applique(0, .7, .075, .05, .2, "#4A302C", 10);
      q.grain = .9;
    } else if (H === "pompon") {
      const beige = "#D9B48C", tache = k => t => Math.sin(3 * t + 9 * k) + Math.sin(5 * t - 13 * k) > 1.15 ? "#E6D3B4" : c;
      const b = bonnet(q, {
        profil: [[1.08, .03], [1.03, .36], [.9, .55], [.72, .65], [.54, .69], [.3, .68], [-.1, .62]], bas: ourletPente(.27, .07, -.12), couleur: c, sac: .03, plis: .015, bascule: .3,
        revers: { h: .3, ep: .095, bandes: [[.16, "#F2EADC"], [.22, beige], [.3, "#F2EADC"]] }, creux: .19, calotte: tache,
      });
      q.boule(...b.sommet(.26, -.04), .27, .255, .27, nuance(c, 1.04), { n: 9, m: 6 });
    } else if (H === "renard") {
      const avant = q.mat;
      if (H === "ours") q.mat = M.chaine(avant, M.t(0, Y + .3, 0), M.s(1.02, 1.04, 1.02), M.t(0, -Y - .32, 0));
      capuche(c);
      q.boule(0, Y + .5, 0, .72, .46, .66, c, { n: 14, m: 7 });
      for (const s of [-1, 1]) {
        if (H === "ours") { q.boule(s * .62, Y + .96, -.06, .27, .27, .15, c, { n: 11, m: 6 }); q.boule(s * .62, Y + .955, .08, .135, .135, .05, nuance(c, .82), { n: 9, m: 4 }); }
        else oreille(s * .42, .82, .72, .2, -s * .4, c, a);
      }
      q.grain = .1;
      for (const s of [-1, 1]) q.boule(s * .3, Y + .66, .655, .052, .062, .04, "#4A302C", { n: 8, m: 5 });
      q.boule(0, Y + .5, .655, .27, .185, .12, a, { n: 14, m: 7 });
      q.boule(0, Y + .555, .765, .07, .048, .035, "#4A302C", { n: 10, m: 6 });
      q.grain = .9;
      q.mat = avant;
    } else if (H === "capuchon") {
      /* capuchon souple : il descend sur les joues, se ferme sous le menton et dresse deux oreilles */
      const n = 28, R = [[1.05, .06], [.98, .42], [.84, .63], [.62, .75], [.36, .79], [.1, .78], [-.16, .74], [-.38, .64], [-.52, .5]];
      const rayon = y => { for (let i = 1; i < R.length; i++) if (y >= R[i][0]) { const [y0, r0] = R[i - 1], [y1, r1] = R[i]; return r1 + (r0 - r1) * Math.min(1, (y - y1) / (y0 - y1)); } return R[R.length - 1][1]; };
      const seuil = t => { const u = lisse((Math.cos(t) - .1) / .6); return -.52 + 1.16 * u; };
      const pt = (i, y) => { const t = i / n * TAU, yy = Math.max(y, seuil(t)), r = rayon(yy); return [Math.sin(t) * r, Y + yy, Math.cos(t) * r * .9 - .03]; };
      q.peau(R.map(([y]) => Array.from({ length: n }, (_, i) => pt(i, y))), () => c, { bouts: [1, 0] });
      q.bordure = Array.from({ length: n }, (_, i) => M.point(q.mat, pt(i, -.52)));
      q.tube(Array.from({ length: n + 1 }, (_, i) => [...pt(i % n, -.52), .035]), 5, nuance(c, .84));
      for (const m of [-1, 1]) q.dans(M.chaine(M.t(m * .46, Y + .82, -.06), M.rz(-m * .5)), b => {
        b.tour([[-.1, .24, .12], [.14, .17, .09], [.44, .008, .008]], 4, c);
        b.tri([-.11, .02, .115], [.11, .02, .115], [0, .3, .07], a, { uni: 1 });
      });
      q.tour([[Y - .45, .48, .42, -.03], [Y - .6, .36, .3, .01], [Y - .7, .3, .25]], 16, nuance(c, .9), { bouts: [0, 0] });
      for (const y of [-.52, -.63]) q.boule(.07, Y + y, .42, .045, .045, .025, "#2E2630", { n: 7, m: 4 });
    } else if (H === "aviateur") {
      capuche(c);
      for (const m of [-1, 1]) {
        q.tube([[m * .72, Y + .18, 0, .17, .35], [m * .74, Y - .12, .04, .14, .3], [m * .7, Y - .42, .08, .05, .4]], 8, nuance(c, .86));
        q.dans(M.chaine(M.t(m * .22, Y + .86, .42), M.ry(m * .35), M.rx(-.65)), b => {
          const r = (k, z) => Array.from({ length: 10 }, (_, i) => { const t = i / 10 * TAU; return [Math.sin(t) * k * 1.15, Math.cos(t) * k, z]; });
          b.peau([r(.18, 0), r(.18, .09), r(.12, .11)], "#8C8890", { bouts: [1, 0] });
          b.peau([r(.12, .11), r(.005, .14)], a, { bouts: [0, 0] });
        });
      }
      q.tube([[-.68, Y + .58, .2, .04], [-.4, Y + .82, .46, .04], [0, Y + .87, .52, .04], [.4, Y + .82, .46, .04], [.68, Y + .58, .2, .04]], 6, "#3A2E2A");
    } else if (H === "heaume") {
      capuche(c);
      /* la visière relevée et ses fentes, deux oreilles d'acier, les rivets en croix */
      q.dans(M.chaine(M.t(0, Y + .74, .44), M.rx(-.5)), b => {
        b.tube([[-.46, 0, -.06, .15, .35], [-.22, 0, .16, .17, .35], [.22, 0, .16, .17, .35], [.46, 0, -.06, .15, .35]], 8, nuance(c, 1.12));
        for (let i = -2; i <= 2; i++) b.boite(i * .13, .0, .235 - Math.abs(i) * .03, .045, .19, .02, "#3A3440", { uni: 1 });
      });
      for (const m of [-1, 1]) {
        q.dans(M.chaine(M.t(m * .5, Y + .8, -.08), M.rz(-m * .55)), b => b.tour([[-.1, .2, .14], [.16, .13, .09], [.46, .008, .008]], 6, c));
        q.boule(m * .76, Y + .22, .06, .09, .17, .17, nuance(c, 1.14), { n: 10, m: 6 });
        q.boite(m * .85, Y + .22, .06, .025, .18, .05, BLANC, { uni: 1 }).boite(m * .85, Y + .22, .06, .025, .05, .18, BLANC, { uni: 1 });
      }
    } else if (H === "antennes") {
      for (const m of [-1, 1]) {
        q.tube([[m * .24, Y + .6, 0, .028], [m * .36, Y + .96, .02, .025], [m * .46, Y + 1.16, .02, .022]], 5, c);
        q.boule(m * .48, Y + 1.24, .02, .13, .13, .13, a, { n: 10, m: 7 });
      }
    } else if (H === "beret") {
      const haut = cfg.hatHaut || nuance(c, 1.14), bas = cfg.hatBot || nuance(c, .84);
      /* limite des deux jaunes en marches : .50 devant, .60 sur les côtés, .52 derrière */
      const limite = u => { const t = Math.round(u * 4 / Math.PI) * Math.PI / 4; return .56 + .05 * Math.cos(t) + .18 * Math.max(0, -Math.sin(t) - .4); };
      const R = [.06, .14, .24, .34, .46, .58, .68, .8, .91, .975];
      /* porté de travers : plus bas à gauche de l'image */
      q.dans(M.chaine(M.t(0, Y + .45, 0), M.rz(.23), M.s(1.02, 1.04, 1.02), M.t(0, -Y - .4, 0)), q => {
      const b = bonnet(q, {
        profil: [[1, .03], [.96, .38], [.85, .62], [.7, .74], [.55, .74], [.45, .68], [.36, .63], [-.1, .62]],
        bas: ourletPente(.34, 0, -.02),
        revers: false, nuque: "#E9DCC0", sac: .06, plis: .02, bascule: .14, couleur: haut, dedans: nuance(bas, .75), rangs: R,
        calotte: k => t => .16 + (1.0 - .16) * (k - .06) < limite(t) ? bas : haut,
      });
      const p = b.sommet();
      q.tube([[p[0], p[1] - .02, p[2], .04], [p[0] + .04, p[1] + .2, p[2], .04]], 7, cfg.hatHaut || nuance(c, 1.14));
      });
    } else if (H === "champignon") {
      /* cloche penchée, bord évasé, dessous clair */
      q.dans(M.chaine(M.t(0, Y + .44, -.04), M.rz(.16), M.rx(-.09), M.s(.87, 1.05, .87), M.t(0, -Y - .6, .04)), q => {
        const T = (pr, col, b = [1, 1]) => q.tour(pr.map(([y, x]) => [Y + y, x, x * .93, -.03]), 18, col, { bouts: b });
        q.grain = .2;
        T([[1.46, .1], [1.42, .46], [1.3, .75], [1.08, .97], [.8, 1.1], [.48, 1.16]], c);
        T([[.52, 1.15], [.45, 1.19], [.35, 1.15], [.31, 1.07]], "#7A5DAA", [0, 0]);
        T([[.33, 1.08], [.45, .66], [.46, .4]], nuance(a, .9), [0, 0]);
        /* pois drapés sur la cloche : chaque sommet suit le profil, ils ne peuvent plus être coupés */
        const profil = [[1.46, .1], [1.42, .46], [1.3, .75], [1.08, .97], [.8, 1.1], [.48, 1.16]];
        const rayon = y => { for (let i = 1; i < profil.length; i++) if (y >= profil[i][0]) { const [y0, r0] = profil[i - 1], [y1, r1] = profil[i]; return r1 + (r0 - r1) * clampY((y - y1) / (y0 - y1)); } return 1.03; };
        const clampY = v => Math.max(0, Math.min(1, v));
        const sur = (t, y) => { const r = rayon(y) + .01; return [Math.sin(t) * r, Y + y + .012, Math.cos(t) * r * .93 - .03]; };
        q.grain = 0;
        for (const [t, y, r] of [[-.16, .9, .21], [.85, .84, .17], [-1.1, .76, .19], [.6, 1.22, .15], [-2.0, 1.1, .17], [1.95, .8, .18], [3.0, 1.12, .18], [3.9, .74, .17]]) {
          const c0 = sur(t, y), bord = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, yy = y + Math.sin(a) * r * .85; return sur(t + Math.cos(a) * r / rayon(y), yy); });
          const haut = p => { const k = 1 + .03 / Math.max(.2, Math.hypot(p[0], p[2] + .03)); return [p[0] * k, p[1] + .045, (p[2] + .03) * k - .03]; }, c1 = haut(c0), H9 = bord.map(haut);
          c1[1] += .012;
          H9.forEach((p, i) => { const n2 = (i + 1) % 9; q.tri(c1, p, H9[n2], a, { uni: 1 }).quad(p, bord[i], bord[n2], H9[n2], nuance(a, .88), { uni: 1 }); });
        }
        q.grain = .9;
      });
    } else if (H === "grenouille") {
      const b = bonnet(q, { profil: [[.86, .03], [.83, .52], [.7, .78], [.48, .83], [.24, .76], [-.1, .62]], bas: ourletPente(.3, .06, -.1), couleur: c, grain: .2, sac: .14, bascule: .2, revers: { h: .1, ep: .04, bandes: [[.1, nuance(c, .88)]] } });
      for (const s of [-1, 1]) q.dans(M.t(s * .39, Y + .96, .12), w => {
        w.grain = .15;
        w.boule(0, 0, 0, .25, .25, .21, c, { n: 11, m: 7 });
        w.boule(0, .02, .15, .17, .17, .09, BLANC, { n: 10, m: 6 });
        w.boule(-s * .02, .02, .235, .075, .09, .04, "#3E2C2A", { n: 8, m: 5 });
      });
      q.grain = .15;
      for (const s of [-1, 1]) b.applique(s * .62, .6, .09, .065, .03, "#F2A0A8", 9);
      q.tube([-.45, -.22, 0, .22, .45].map(t => [...b.surf(t, .47 + t * t * .5, .025), .02]), 5, "#3E5A34", { o: { uni: 1 } });
    } else if (H === "marin") {
      q.dans(M.chaine(M.t(0, Y + .45, 0), M.rz(-.16), M.t(0, -Y - .45, 0)), q => {
        bonnet(q, {
          profil: [[.84, .08], [.82, .52], [.74, .78], [.62, .85], [.5, .8], [.42, .69], [.24, .67], [.08, .65], [-.1, .6]],
          bas: ourletPente(.34, .12, .02), couleur: c, grain: .15, recul: .14, poche: .1, pocheY: .55, rangs: [.06, .14, .24, .34, .46, .58, .68, .8, .91, .975],
          revers: { h: .13, ep: .04, bandes: [[.13, a]] },
        });
        q.grain = .5;
        q.boule(0, Y + .93, -.1, .15, .13, .15, "#D2554F", { n: 9, m: 6 });
        q.grain = .2;
        for (const s of [-1, 1]) q.tube([[s * .1, Y + .36, -.68, .04, .3], [s * .2, Y + .05, -.8, .08, .25], [s * .3, Y - .35, -.78, .09, .2]], 6, a, { o: { uni: 1 } });
      });
    } else if (H === "dino") {
      const b = bonnet(q, { profil: [[1.05, .03], [1, .36], [.9, .56], [.66, .68], [.4, .68], [.1, .64], [-.2, .62]], bas: ourletPente(.33, -.02, -.2), couleur: c, grain: .2, sac: .06, bascule: .12, revers: { h: .11, ep: .04, bandes: [[.11, nuance(c, .82)]] } });
      q.grain = .1;
      /* rangée de dents sur le front */
      for (let i = -3; i <= 3; i++) { const t = i * .22, g = b.surf(t - .09, .41, .08), d = b.surf(t + .09, .41, .08), p = b.surf(t, .25, .09); q.tri(g, p, d, "#FFFCF2", { uni: 1 }).tri(g, d, p, "#FFFCF2", { uni: 1 }); }
      for (const s of [-1, 1]) { b.applique(s * .55, .76, .13, .13, .07, "#FFFCF2", 11); b.applique(s * .53, .75, .065, .075, .1, "#3E3038", 8); }
      /* crête du front à la nuque */
      [[0, .98, .15], [Math.PI, 1.0, .21], [Math.PI, .78, .2], [Math.PI, .52, .17], [Math.PI, .28, .13]].forEach(([t, y, h]) => {
        const p = b.surf(t, y), dir = t ? -1 : 1;
        q.tube([[0, p[1] - .02, p[2], h * .75, .3], [0, p[1] + h * .7, p[2] + dir * h * .8, h * .35, .3], [0, p[1] + h * 1.15, p[2] + dir * h * 1.25, .006, .3]], 7, a, { o: { uni: 1 } });
      });
    } else if (H === "meduse") {
      const b = bonnet(q, { profil: [[1.08, .03], [1.02, .48], [.86, .78], [.62, .93], [.42, .95], [.3, .8], [.2, .64], [-.1, .62]], bas: ourletPente(.34, .16, .12), couleur: c, grain: .15, sac: 0, bascule: .08, revers: false });
      /* festons autour du bord, puis filaments qui ondulent sur les côtés et derrière */
      for (let i = 0; i < 16; i++) { const t = i / 16 * TAU; if (Math.cos(t) > .75) continue; const p = b.surf(t, .43, 0); q.boule(p[0], p[1], p[2], .115, .085, .115, nuance(c, 1.12), { n: 9, m: 5 }); }
      for (let i = 0; i < 9; i++) {
        const t = (70 + i * 27.5) * Math.PI / 180, x = Math.sin(t) * .82, z = Math.cos(t) * .74 - .06, long = i % 2 ? 1.5 : 1.1, col = i % 2 ? nuance(c, 1.16) : a;
        q.tube(Array.from({ length: 7 }, (_, k) => { const u = k / 6, o = Math.sin(u * 9 + i) * .07; return [x * (1 + u * .12) + Math.cos(t) * o, Y + .36 - u * long, z * (1 + u * .1) - Math.sin(t) * o, .062 * (1 - u * .8)]; }), 7, col, { o: { uni: 1 } });
      }
      q.grain = .1;
      for (const [t, y] of [[-.7, .82], [.15, .96], [.9, .78], [2.4, .86], [-2.3, .7], [3.14, .98]]) b.applique(t, y, .09, .08, .025, a, 10);
    } else if (H === "requin") {
      const ventre = "#F2EEE6";
      const b = bonnet(q, { profil: [[1.04, .03], [.98, .38], [.86, .6], [.64, .7], [.4, .7], [.1, .64], [-.2, .62]], bas: ourletPente(.33, -.04, -.18), couleur: c, grain: .2, sac: .08, bascule: .1, revers: { h: .13, ep: .05, bandes: [[.13, ventre]] } });
      q.grain = .1;
      for (let i = -3; i <= 3; i++) { const t = i * .23, g = b.surf(t - .085, .4, .09), d = b.surf(t + .085, .4, .09), p = b.surf(t, .25, .1); q.tri(g, p, d, "#FFFFFF", { uni: 1 }).tri(g, d, p, "#FFFFFF", { uni: 1 }); }
      for (const s of [-1, 1]) { b.applique(s * 1.0, .72, .085, .095, .05, "#FFFCF2", 10); b.applique(s * 1.0, .72, .045, .055, .08, "#2E2A36", 8); }
      /* grand aileron et nageoires latérales */
      q.tube([[0, Y + .92, -.04, .34, .2], [0, Y + 1.28, -.18, .21, .2], [0, Y + 1.58, -.4, .07, .22], [0, Y + 1.68, -.54, .004, .2]], 8, c);
      for (const s of [-1, 1]) q.tube([[s * .6, Y + .5, -.08, .2, .25], [s * .86, Y + .36, -.18, .12, .25], [s * 1.06, Y + .18, -.28, .004, .25]], 8, nuance(c, .9));
    } else if (H === "mouton") {
      const b = bonnet(q, { profil: [[1.02, .03], [.97, .36], [.84, .56], [.62, .65], [.4, .66], [.1, .63], [-.2, .61]], bas: ourletPente(.33, 0, -.16), couleur: c, grain: .2, sac: .08, bascule: .08, revers: false });
      /* toison : de grosses boules inégales, fondues, plus fortes en couronne */
      const laine = (t, y, r) => { const p = b.surf(t, y, r * .2); q.boule(p[0], p[1], p[2], r, r * .9, r, nuance(c, 1 + (((t * 7 + y * 13) % 1) - .5) * .08), { n: 9, m: 5 }); };
      [[0, .52, .19], [.75, .5, .16], [-.75, .5, .16], [1.55, .52, .19], [-1.55, .52, .19], [2.45, .48, .2], [-2.45, .48, .2], [3.14, .52, .18], [.5, .88, .2], [-1.0, .86, .17], [2.0, .9, .21], [-2.4, .92, .18], [.1, 1.06, .16]].forEach(a2 => laine(...a2));
      /* cornes en spirale tournées vers l'avant et oreilles en gouttes */
      for (const s of [-1, 1]) {
        q.tube(Array.from({ length: 13 }, (_, k) => { const u = k / 12, w = u * 7.4, r = .25 * (1 - u * .62); return [s * (.72 + Math.sin(w) * r * .55 + u * .1), Y + .6 + Math.cos(w) * r, .14 - Math.sin(w) * r * .6 + u * .08, .105 * (1 - u * .72)]; }), 7, (i, j) => j % 2 ? a : nuance(a, .84));
        q.tube([[s * .66, Y + .26, .14, .07, .55], [s * .86, Y + .14, .18, .14, .5], [s * .98, Y - .06, .18, .1, .5], [s * 1.02, Y - .17, .18, .012, .5]], 7, nuance(c, .96));
        q.tube([[s * .74, Y + .2, .215, .03, .4], [s * .89, Y + .07, .25, .08, .3], [s * .97, Y - .08, .235, .008, .3]], 6, "#E8B8A8", { o: { uni: 1 } });
      }
    } else if (H === "chauve") {
      const b = bonnet(q, { profil: [[1.04, .03], [.98, .38], [.85, .57], [.63, .68], [.4, .68], [.1, .63], [-.2, .61]], bas: ourletPoints([[0, .24], [14, .36], [40, .27], [80, -.04], [180, -.14]]), couleur: c, grain: .2, sac: .06, bascule: .08, revers: { h: .09, ep: .035, bandes: [[.09, nuance(c, .84)]] } });
      /* grandes oreilles pointues */
      for (const s of [-1, 1]) {
        q.tube([[s * .42, Y + .82, -.02, .25, .32], [s * .68, Y + 1.18, -.05, .19, .25], [s * .92, Y + 1.62, -.08, .006, .2]], 7, c);
        q.tube([[s * .46, Y + .9, .06, .13, .2], [s * .66, Y + 1.18, .02, .09, .18], [s * .84, Y + 1.46, -.03, .004, .15]], 6, a, { o: { uni: 1 } });
      }
      q.grain = .1;
      for (const s of [-1, 1]) {
        b.applique(s * .5, .68, .11, .1, .05, "#F8DE6A", 10); b.applique(s * .48, .675, .03, .075, .08, "#2E2A36", 8);
        const g = b.surf(s * .16, .38, .08), d = b.surf(s * .3, .36, .08), p = b.surf(s * .23, .23, .1); q.tri(g, p, d, "#FFFCF2", { uni: 1 }).tri(g, d, p, "#FFFCF2", { uni: 1 });
      }
    } else if (H === "cerf") {
      const b = bonnet(q, { profil: [[1.03, .03], [.97, .37], [.84, .57], [.62, .67], [.4, .67], [.1, .63], [-.2, .61]], bas: ourletPente(.3, -.02, -.16), couleur: c, grain: .2, sac: .1, bascule: .12 });
      /* bois ramifiés et oreilles couchées */
      for (const s of [-1, 1]) {
        const u = { o: { uni: 1 } };
        q.tube([[s * .26, Y + .92, -.06, .085], [s * .48, Y + 1.26, -.08, .072], [s * .74, Y + 1.46, -.08, .06], [s * .86, Y + 1.78, -.08, .012]], 7, a, u);
        q.tube([[s * .48, Y + 1.26, -.08, .055], [s * .36, Y + 1.54, -.08, .04], [s * .38, Y + 1.74, -.08, .008]], 6, a, u);
        q.tube([[s * .74, Y + 1.46, -.08, .05], [s * 1.02, Y + 1.5, -.08, .038], [s * 1.16, Y + 1.66, -.08, .008]], 6, a, u);
        q.tube([[s * .6, Y + .56, -.02, .09, .4], [s * .88, Y + .6, -.02, .14, .3], [s * 1.13, Y + .52, -.02, .01, .3]], 8, c);
        q.tube([[s * .7, Y + .57, .04, .04, .3], [s * .88, Y + .59, .04, .075, .2], [s * 1.04, Y + .54, .02, .006, .2]], 6, "#F2B8B0", u);
      }
      q.grain = .1;
      b.applique(0, .46, .2, .13, .06, "#FFF4E4", 12); b.applique(0, .53, .075, .055, .11, "#3E3038", 9);
      for (const [t, y] of [[-.75, .82], [.55, .9], [1.3, .66], [-1.5, .7], [2.7, .88], [-2.5, .6], [3.14, .62]]) b.applique(t, y, .07, .06, .025, "#FFF4E4", 9);
    } else if (H === "licorne") {
      const b = bonnet(q, { profil: [[1.05, .03], [.99, .38], [.86, .58], [.63, .69], [.4, .69], [.1, .64], [-.2, .62]], bas: ourletPente(.32, -.02, -.18), couleur: c, grain: .15, sac: .08, bascule: .1 });
      /* corne torsadée, oreilles et crinière arc-en-ciel */
      q.tube(Array.from({ length: 9 }, (_, k) => [0, Y + .96 + k * .11, .12 + k * .028, .15 * (1 - k / 8.4) + (k % 2) * .018]), 8, (i, j) => j % 2 ? "#F8D870" : "#FFEFB0", { o: { uni: 1 } });
      for (const s of [-1, 1]) {
        q.tube([[s * .42, Y + .86, -.06, .14, .35], [s * .56, Y + 1.08, -.06, .09, .3], [s * .66, Y + 1.3, -.06, .006, .25]], 7, c);
        q.tube([[s * .45, Y + .93, .0, .07, .2], [s * .61, Y + 1.19, -.02, .004, .15]], 6, a, { o: { uni: 1 } });
        b.applique(s * .68, .52, .09, .06, .03, "#F2A0C0", 9);
        b.applique(s * .45, .66, .08, .03, .03, "#6A5A80", 8);
      }
      const crin = [a, "#F8D870", "#9CD4C4", "#9CB4E8", "#C4A4E4"];
      for (let i = 0; i < 12; i++) {
        const y = 1.02 - i * .11, z = -.12 - Math.sin(i / 11 * 2.4) * .68 - (i > 7 ? .06 : 0), s = i % 2 ? 1 : -1;
        q.boule(s * .06, Y + y, z, .17, .15, .17, crin[i % 5], { n: 9, m: 6 });
      }
    } else if (H === "koala") {
      const b = bonnet(q, { profil: [[1.02, .03], [.97, .38], [.84, .59], [.62, .68], [.4, .68], [.1, .64], [-.2, .62]], bas: ourletPente(.33, 0, -.16), couleur: c, grain: .2, sac: .08, bascule: .08 });
      /* très grandes oreilles rondes et duveteuses */
      for (const s of [-1, 1]) {
        q.boule(s * .82, Y + .48, -.08, .36, .36, .18, c, { n: 13, m: 8 });
        q.boule(s * .84, Y + .47, .06, .22, .22, .09, a, { n: 11, m: 7 });
        for (let k = 0; k < 7; k++) { const w = k / 7 * TAU; q.boule(s * .84 + Math.sin(w) * .19, Y + .47 + Math.cos(w) * .19, .11, .085, .085, .06, "#FFF8F0", { n: 7, m: 4 }); }
      }
      q.grain = .1;
      b.applique(0, .58, .14, .2, .09, "#4A4250", 12);
      for (const s of [-1, 1]) { b.applique(s * .5, .66, .065, .075, .05, "#2E2A36", 9); b.applique(s * .66, .5, .09, .06, .03, "#F2A0A8", 9); }
    } else if (H === "seau") {
      q.grain = .15;
      q.tour([[1.04, .1, .09], [1.0, .48, .44], [.8, .6, .55], [.5, .66, .61]].map(([y, x, z]) => [Y + y, x, z, -.04]), 16, c);
      q.tour([[.52, .66, .61], [.34, .93, .86], [.29, .92, .85], [.46, .62, .57]].map(([y, x, z]) => [Y + y, x, z, -.04]), 18, (i, j) => j === 2 ? a : c, { bouts: [0, 0] });
      q.tour([[Y + .64, .645, .595, -.04], [Y + .53, .668, .618, -.04]], 16, a, { bouts: [0, 0] });
      q.boule(0, Y + 1.08, -.04, .07, .05, .07, a, { n: 8, m: 4 });
    } else if (H === "ruban") {
      /* serre-tête et très gros nœud posé de biais */
      q.grain = .15;
      q.tube([[-.6, Y + .12, .06, .05, .5], [-.52, Y + .44, .1, .055, .5], [-.28, Y + .58, .12, .055, .5], [0, Y + .62, .13, .055, .5], [.28, Y + .58, .12, .055, .5], [.52, Y + .44, .1, .055, .5], [.6, Y + .12, .06, .05, .5]], 7, c);
      q.dans(M.chaine(M.t(.18, Y + .66, .04), M.rz(-.2)), w => {
        for (const s of [-1, 1]) {
          w.tube([[0, .04, 0, .07], [s * .3, .3, 0, .11], [s * .66, .36, -.02, .13], [s * .84, .14, -.02, .13], [s * .68, -.08, 0, .12], [s * .34, -.1, .02, .1], [0, -.02, .02, .07]], 7, c);
          w.tube([[s * .14, .06, .03, .06, .4], [s * .44, .15, .03, .16, .25], [s * .7, .14, .01, .08, .25]], 6, nuance(c, .74), { o: { uni: 1 } });
          w.tube([[s * .06, -.02, .04, .06, .35], [s * .26, -.22, .1, .12, .3], [s * .3, -.44, .12, .1, .25]], 7, nuance(c, .9));
        }
        w.boule(0, .02, .04, .15, .16, .13, a, { n: 10, m: 6 });
      });
    } else if (H === "cornes") {
      /* deux cornes plantées dans les cheveux, courbées vers l'arrière, annelées */
      for (const s of [-1, 1]) {
        const P = [[s * .32, Y + .38, .16, .16], [s * .5, Y + .72, .12, .125], [s * .64, Y + .96, -.04, .09], [s * .68, Y + 1.06, -.26, .055], [s * .62, Y + 1.04, -.46, .004]];
        q.tube(P, 7, (i, j) => j > 2 ? a : c);
        for (const k of [1, 2, 3]) { const [x, y, z, r] = P[k], [x0, y0, z0] = P[k - 1]; q.tube([[x - (x - x0) * .12, y - (y - y0) * .12, z - (z - z0) * .12, r * 1.24], [x, y, z, r * 1.2]], 7, nuance(c, 1.3)); }
      }
    } else if (H === "sorciere") {
      q.tour([[Y + .34, .62, .56, -.03], [Y + .27, 1.1, 1.0, -.03], [Y + .2, 1.08, .98, -.03], [Y + .24, .6, .54, -.03]], 18, c, { bouts: [0, 0] });
      q.tube([[0, Y + .3, -.03, .66, .9], [.02, Y + .7, -.05, .42, .9], [.08, Y + 1.14, -.1, .25], [.22, Y + 1.46, -.16, .13], [.52, Y + 1.5, -.18, .008]], 11, c);
      q.tour([[Y + .52, .63, .57, -.04], [Y + .34, .71, .645, -.035]], 16, a, { bouts: [0, 0] });
      if (cfg.fleur) {
        for (let k = 0; k < 6; k++) { const w = k / 6 * TAU; q.boule(-.36 + Math.sin(w) * .17, Y + .48 + Math.cos(w) * .17, .58, .12, .12, .06, cfg.fleur, { n: 9, m: 5 }); }
        q.boule(-.36, Y + .48, .64, .09, .09, .06, "#F8D870", { n: 9, m: 5 });
      } else q.boite(0, Y + .43, .635, .17, .17, .05, nuance(a, 1.2));
    } else if (H === "casque") {
      /* arceau qui passe au-dessus des mèches, deux grosses coques à coussinet */
      q.tube([[-.72, Y + .06, 0, .065], [-.7, Y + .45, 0, .065], [-.42, Y + .7, 0, .075], [0, Y + .76, 0, .075], [.42, Y + .7, 0, .075], [.7, Y + .45, 0, .065], [.72, Y + .06, 0, .065]], 7, c);
      for (const s of [-1, 1]) q.dans(M.chaine(M.t(s * .72, Y - .06, 0), M.rz(Math.PI / 2)), b => { b.tour([[.08, .27], [-.08, .27]], 12, nuance(c, .8)); b.tour([[s < 0 ? .22 : -.08, .21], [s < 0 ? .08 : -.22, .26]], 12, c); b.tour([[s < 0 ? .25 : -.21, .12], [s < 0 ? .21 : -.25, .13]], 10, a); });
    }
  }

  /* ═══ Poses : [écart, avancée, pli du coude, rabat] par bras, angles en radians ═══ */
  const POSES = {
    a:         { g: [.23, .02, .14, 0], d: [.22, .05, .18, .02], penche: .04, gestes: [[null], [null, [1.0, .5, 1.2, .1], null], ["xd", [.7, .55, 1.3, .35], [.7, .55, 1.3, .35]], ["clos"], ["surpris", [1.1, .3, .5, 0], [1.1, .3, .5, 0]]] },
    coucou:    { g: [.3, .05, .2, 0], d: [2, .1, .1, -.5], penche: -.1, dx: .04, jambes: [[.08, .02, .1], [-.02, 0, 0]], tete: [.1, -.03, .14], gestes: [[null], [null, null, [2, .15, .5, .3]], [null], [null, null, [2, .15, .5, .3]]] },
    timide:    { g: [.1, .3, .3, 1], d: [.3, .9, 1.2, 2.2], penche: .03, courbe: .06, jambes: [[-.035, .02, -.55], [-.035, -.02, -.55]], tete: [-.16, .24, -.12], gestes: [[null], ["clos"], [null]] },
    dynamique: { g: [1.35, .35, .5, -.3], d: [.7, -.4, .8, 0], penche: .1, levee: -1 },
    joyeux:    { g: [2.0, .6, .3, -.35], d: [2.0, .6, .3, -.35], saut: .28, jambes: [[.1, 0, .2], [.04, -.15, .2, 0, 1.6]], tete: [0, -.08, .08], gestes: [["joyeux"]] },
    course:    { g: [.35, -1.0, 1.5, 0], d: [.35, 1.0, 1.6, 0], penche: .03, courbe: .3, bas: .1, tourne: .75, pieds: .85, jambes: [[.02, .9, 0, 0, .9], [.02, -.7, .3, 0, 1.85]], tete: [-.55, -.24, 0], gestes: [["joyeux"], [null]] },
    hanche:    { g: [.9, -.1, .2, 1.6], d: [.14, .05, .2, 0], penche: -.17, dx: .16, jambes: [[-.02, 0, 0], [.24, .08, .45]], tete: [.12, -.02, .2], gestes: [[null], ["clos"], [null]] },
    /* jambes : [écart, avancée, pointe, ouverture] pour la gauche puis la droite */
    repos:     { g: [.3, .05, .2, 0], d: [.5, -.08, .35, .1], penche: -.07, dx: .05, jambes: [[.15, .12, .25], [-.02, 0, 0]], tete: [.1, 0, .06] },
    fiere:     { g: [.6, -.2, .3, 1.1], d: [.6, -.2, .3, 1.1], penche: 0, courbe: -.14, jambes: [[.34, 0, .25], [.34, 0, .25]], tete: [0, -.18, 0] },
    pudique:   { g: [.4, 0, .4, .3], d: [.6, .7, 2.4, 1.1], penche: -.1, dx: .06, jambes: [[.04, 0, -.2], [-.04, .1, -.45]], tete: [-.3, .1, -.2], gestes: [[null], ["clos"], [null]] },
    marche:    { g: [.22, -.62, .2, 0], d: [.22, .62, .35, 0], penche: .02,  tourne: .4, jambes: [[.02, .52, 0], [.02, -.43, 0, 0, .25]], tete: [-.2, 0, 0] },
    assise:    { g: [.5, .35, .5, .2], d: [.5, .35, .5, .2], penche: .03, assis: 1, hanche: .52, pieds: .82, jambes: [[0, 1.73, .1, .28], [0, 1.73, .1, .28]], tete: [0, .04, .07] },
    detendue:  { g: [1.05, -.7, .1, .1], d: [1.05, -.7, .1, .1], penche: -.03, courbe: -.42, assis: 1, hanche: .55, pieds: .82, jambes: [[-.06, 1.72, .1, -.55, .1], [-.02, 1.92, .1, -.75, .45]], tete: [-.16, .22, -.14] },
    offrande:  { g: [.3, .8, .7, .3], d: [.3, .8, .7, .3], penche: 0, tourne: .35, jambes: [[.03, .06, .2], [-.01, -.04, 0]], tete: [-.2, .02, .1], gestes: [[null], ["clos"], [null]] },
    tete_mains: { g: [1.6, .1, 0, -1.4], d: [1.6, .1, 0, -1.4], penche: -.06, jambes: [[.1, 0, .15], [-.02, .08, -.1]], tete: [.1, -.05, .12], gestes: [[null], ["clos"]] },
    penchee:   { g: [.9, -.1, .2, 1.6], d: [.9, -.1, .2, 1.6], penche: .04, courbe: .42, jambes: [[.17, 0, .15], [.17, 0, .15]], tete: [.05, -.38, .14], gestes: [[null], ["clin"]] },
    coup:      { g: [1.35, .1, .2, 0], d: [.9, -.35, .5, 0], penche: -.09, jambes: [[-.01, 0, 0], [.1, .95, .2, .1]], tete: [-.08, -.05, -.08], gestes: [["joyeux"], [null]] },
    flamant:   { g: [.2, -.4, .2, 0], d: [1.3, .2, .2, 0], penche: .02, tourne: .35, jambes: [[-.01, 0, 0], [0, 1.45, .2, 0, 1.9]], tete: [-.2, 0, .14], gestes: [[null], ["clos"]] },
    sage:      { g: [.4, -.6, 0, 1.1], d: [.4, -.6, 0, 1.1], penche: -.02, jambes: [[-.04, 0, -.11], [-.04, 0, -.11]], tete: [0, .02, .09], gestes: [[null], ["clos"], [null]] },
    telephone: { g: [.9, -.1, .2, 1.6], d: [.9, .6, 2.4, 1.1], penche: -.05, jambes: [[.06, .05, .2], [-.01, 0, 0]], tete: [-.1, 0, -.13], gestes: [[null], ["clos"], [null]] },
    sac:       { g: [.2, .3, .3, .8], d: [.2, .3, .3, .8], penche: .02, jambes: [[-.02, 0, -.3], [-.02, .1, -.3]], tete: [-.08, .08, .1], gestes: [[null], ["clos"], [null]] },
    reverence: { g: [.85, .1, .15, .2], d: [.85, .1, .15, .2], penche: -.04, jambes: [[-.03, .05, .15], [-.07, -.22, .35]], tete: [.06, .05, .16], gestes: [[null], ["clos"], [null]] },
    victoire:  { g: [1.9, .6, .35, -.35], d: [1.9, .6, .35, -.35], penche: -.07, dx: .03, jambes: [[.16, .05, .2], [.02, -.05, 0]], tete: [.05, -.06, .1], gestes: [[null], ["joyeux"], [null]] },
    curieuse:  { g: [.4, -.6, 0, 1.1], d: [.4, -.6, 0, 1.1], penche: .02, courbe: .58, tourne: .45, jambes: [[.02, 0, 0], [.02, -.08, .25, 0, 1.25]], tete: [-.3, -.34, .36], gestes: [[null], ["clos"], [null]] }
  };

  const doux = x => x * x * (3 - 2 * x);
  const mele = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

  function mannequin(q, cfg, H) {
    q.dans(M.t(0, H, 0), b => { torseNu(b, cfg.skin); b.tube([[0, 2.42, -.02, .125], [0, 2.8, 0, .12]], 10, cfg.skin); });
    for (const s of [-1, 1]) {
      q.tube([[s * .19, 1.85 + H, 0, .13], [s * .26, 1.3, 0, .1], [s * .34, .2, 0, .085]], 12, cfg.skin, { o: { lisse: 1 } });
      q.boule(s * .36, .12, .1, .17, .12, .28, cfg.skin, { n: 12, m: 6 });
    }
  }

  function figurine(source) {
    /* peau plus claire et plus pêche, sur une copie : les préréglages restent intacts */
    const n = parseInt(source.skin.slice(1), 16), teint = [[n >> 16 & 255, 1.04, 9], [n >> 8 & 255, 1.13, 14], [n & 255, 1.17, 10]];
    const cfg = { ...source, skin: "#" + teint.map(([v, m, d]) => Math.min(255, Math.round(v * m + d)).toString(16).padStart(2, "0")).join("") };
    const nu = cfg.mannequin || /[?&]mannequin\b/.test(location.search);
    if (nu) Object.assign(cfg, { skin: "#B9B6B2", top: "nu", sansManches: true, hands: "nues", handCol: "#B9B6B2", pose: "a" });
    const P = POSES[cfg.pose] || POSES.a;
    const S = new Sculpteur();
    S.detail = .62;   /* budget : 3 à 4000 triangles par figurine, 1000 au plus pour les cheveux */
    S.peauCol = cfg.skin;
    const HC = cfg.corps ?? H;
    const assis = P.assis ? 1.8 + HC - (P.hanche ?? .6) : P.bas > 0 ? P.bas + HC : P.bas || 0;
    let piedsPoses = [];
    S.surOs(CORPS, q => { if (nu) { mannequin(q, cfg, HC); return; } q.etoffe = .008; jambes(q, cfg, P, HC); piedsPoses = q.appuis || []; q.appuis = null; q.etoffe = 0; });
    if (!nu) S.surOs(TORSE, q => { q.etoffe = .008; q.dans(M.chaine(M.t(0, HC, 0), M.s(cfg.top === "hoodie" ? .76 : .85, 1, .92)), b => { buste(b, cfg, P); if (cfg.cou || cfg.veste || cfg.noeuds) cou(b, cfg); }); q.etoffe = 0; });
    bras(S, cfg, P);
    S.surOs(TETE, q => {
      if (nu) { crane(q, cfg); return; }
      if (cfg.vitrine) { crane(q, cfg); if (cfg.hat && cfg.hat !== "rien") { const d = q.detail; q.detail = .5; chapeau(q, cfg); q.detail = d; } return; }
      q.visage = { x0: -.56, x1: .56, y0: Y_TETE - .56, y1: Y_TETE + .56, z: .24 };
      q.eclat = 1.04;
      crane(q, cfg);
      q.visage = null; q.eclat = 1;
      if (cfg.barrette === "etoile" && (!cfg.hat || cfg.hat === "rien")) for (const [x, y, z, r] of [[-.43, .3, .62, .11], [.47, .16, .6, .075]]) {
        const P = Array.from({ length: 10 }, (_, i) => { const t = i / 10 * TAU, k = i % 2 ? r * .45 : r; return [x + Math.sin(t) * k, Y_TETE + y + Math.cos(t) * k, z]; });
        P.forEach((p, i) => q.tri([x, Y_TETE + y, z + .04], P[(i + 1) % 10], p, "#FFF8D8", { uni: 1 }));
      }
      /* le chapeau d'abord : les cheveux ont besoin de connaître son bord */
      q.bordure = null;
      if (cfg.hat && cfg.hat !== "rien") { const d = q.detail; q.detail = .5; chapeau(q, cfg); q.detail = d; }
      /* assise, les longues mèches s'arrêtent sur le sol au lieu de passer dessous */
      const coiffe = sousChapeau(q, cfg), plancher = p => p[1] < assis + .03 ? [p[0], assis + .03, p[2]] : p;
      q.plie = assis > 0 ? p => plancher(coiffe ? coiffe(p) : p) : coiffe;
      cheveux(q, cfg);
      q.plie = null;
      if (cfg.lunettes) {
        const z = !cfg.hat || cfg.hat === "rien" || CAPUCHES.includes(cfg.hat) ? .56 : .72, Y = Y_TETE + .22;
        q.grain = .1;
        const avantL = q.mat;
        q.mat = M.chaine(avantL, M.t(0, Y, z - .04), M.rx(-.3), M.t(0, -Y, -z));
        for (const s of [-1, 1]) {
          const verre = (r, dz) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [s * .19 + Math.cos(a) * r * 1.15, Y + Math.sin(a) * r, z + dz - s * Math.cos(a) * .02]; });
          q.peau([verre(.135, 0), verre(.135, .05), verre(.095, .06)], cfg.lunettes, { bouts: [1, 0] });
          q.peau([verre(.095, .06), verre(.001, .075)], "#3A1E2A", { bouts: [0, 0] });
          q.tube([[s * .33, Y, z - .02, .028], [s * .52, Y, z - .2, .024], [s * .585, Y - .05, .08, .022], [s * .59, Y - .22, -.08, .018]], 5, cfg.lunettes);
        }
        q.tube([[-.07, Y + .02, z + .03, .022], [0, Y + .06, z + .04, .022], [.07, Y + .02, z + .03, .022]], 5, cfg.lunettes);
        q.mat = avantL;
      }
      q.grain = 1;
    });

    /* gestes : on tient chaque attitude, avec un passage d'un quart de seconde */
    const graine = [...(cfg.nom || "")].reduce((a, c) => a + c.charCodeAt(0), 0);
    /* caractère : la timidité (0 assurée, 1 très timide) règle le souffle, le regard et le port de tête */
    const tim = cfg.timidite ?? .2 + (graine % 7) * .1, taille = cfg.taille || 1, carrure = (cfg.carrure || 1) * (cfg.genre === "homme" ? 1.1 : 1);
    const gestes = P.gestes || [[null], [null, mele(P.g, [.4, .05, .3, 0], .22), mele(P.d, [.4, .05, .3, 0], .22)], ["clos"]];
    const cote = (k, i) => { const x = gestes[i]; return (k ? x[2] : x[1]) || (k ? P.d : P.g); };
    const ouverts = !["xd", "xd_open", "clos", "joyeux", "surpris", "larmes", "spirale"].includes(cfg.expr);

    function anime(t) {
      const duree = 1.9 + tim * 1.5, u = t ? Math.max(0, t + graine % 7) : 0, pas = Math.floor(u / duree), i = pas % gestes.length, avant = (pas + gestes.length - 1) % gestes.length;
      const m = pas ? doux(Math.min(1, (u - pas * duree) / (.24 + tim * .2))) : 1;
      const saut = P.saut ? (t ? Math.abs(Math.sin(t * 3.4)) * P.saut : P.saut * .6) : 0;
      /* souffle : ample et lent chez l'assurée, court et rapide chez la timide */
      const souffle = t ? Math.sin(t * (1.6 + tim * 1.9) + graine) : 0, ample = .022 - tim * .01, secousse = t && m < 1 ? Math.sin(m * Math.PI) * .05 * (1 - tim * .6) : 0;
      const rebond = souffle * ample * .7;
      const sol = M.chaine(M.s(taille, taille, taille), M.ry(P.tourne || 0), M.t(0, saut - assis, P.assis ? -.8 : 0));
      /* le milieu du bassin reste verrouillé à la jonction des jambes : le buste penche autour de ce point, il ne glisse pas de côté */
      const taillePivot = 1.8 + HC, corps = M.chaine(sol, M.t(0, taillePivot, 0), M.rz((P.penche || 0) * .4 + (t ? Math.sin(t * 1.3) * .014 * (1 - tim * .5) : 0)), M.s(1 + secousse * .5, 1 - secousse, 1 + secousse * .5), M.t(0, -taillePivot, 0));
      const buste0 = M.chaine(corps, M.t(0, 1.85 + HC, 0), M.rx(P.courbe || 0), M.t(0, -1.85 - HC, 0));
      /* les jambes ne s'écrasent pas : le corps ne fait que se balancer */
      const os = [sol];
      os[TORSE] = M.chaine(buste0, M.s(carrure * (1 + souffle * ample * .6), 1 + souffle * ample * .25, carrure * (1 + souffle * ample)));
      /* regard : la timide jette des coups d'oeil de côté et baisse le nez, l'assurée balaie lentement */
      const cycle = t ? (t + graine % 11) % (3.2 + (1 - tim) * 2.5) : 0, coup = tim > .55 && t ? doux(Math.min(1, Math.max(0, cycle - 1.2) / .25)) - doux(Math.min(1, Math.max(0, cycle - 2.4) / .25)) : 0;
      const yeux = (P.tete?.[0] || 0) + coup * (graine % 2 ? .3 : -.3) + (t && tim <= .55 ? Math.sin(t * .45 + graine) * .2 * (1 - tim) : 0);
      const port = (P.tete?.[1] || 0) + (tim - .45) * .2 + coup * .08 + (t ? Math.sin(t * .7) * .025 : 0);
      const R = globalThis.TETE_ROT || [0, 0, 0];   /* réglé seulement par le calage sur la vidéo */
      os[TETE] = M.chaine(buste0, M.t(0, HC, 0), M.t(0, 2.55 + rebond, 0), M.ry(R[0] + yeux), M.rx(R[1] + port), M.rz(R[2] + (P.tete?.[2] || 0) + (P.penche || 0) + (graine % 2 ? .09 : -.09) * (.5 + tim) + (t ? Math.sin(t * .9) * .04 : 0)), M.t(0, -2.55, 0));
      [-1, 1].forEach((s, k) => {
        const a = mele(cote(k, avant), cote(k, i), m);
        const gros = cfg.hands === "moufles" && !cfg.pads && cfg.moufle !== "douce";
        /* la timide serre les bras, l'assurée les ouvre */
        const ecart = a[0] + (gros ? .28 : 0) + (gros && cfg.top === "manteau" ? .2 : 0) + (cfg.top === "cape" ? .21 : 0) + (k === 1 && cfg.objet === "sac" && (!short(cfg) || cfg.veste) ? .24 : 0) + (cfg.back === "sac" ? .16 : k === 1 && cfg.back === "sacoche" ? .36 : 0) + (.45 - tim) * .16 + souffle * ample * 1.6;
        os[BRAS[k]] = M.chaine(buste0, M.t(s * .235 * carrure, EPAULE + HC + rebond, 0), M.rz(s * ecart), M.rx(-a[1]), M.s(carrure, 1, carrure));
        /* bras bas et moufles : les coudes restent ouverts, sinon les deux mains se rejoignent sous le bassin */
        const coude = cfg.hands === "moufles" && a[2] < .6 && a[3] > .45 ? .45 + (a[3] - .45) * .2 : a[3];
        os[AVANT[k]] = M.chaine(os[BRAS[k]], M.t(0, -L1, 0), M.rz(-s * coude), M.rx(-(gros && a[3] > 1.8 ? a[2] * .45 : a[2])));
      });
      const e = gestes[i][0];
      let expr = (t && e) || cfg.expr || "blase";
      /* clignement, plus fréquent quand on est timide */
      if (t && !e && ouverts && (t + graine % 13) % (4.6 - tim * 2.2) < .13) expr = "cligne";
      return { os, saut: saut / .3, expr };
    }

    const pose0 = M.chaine(M.s(taille, taille, taille), M.ry(P.tourne || 0), M.t(0, -assis, P.assis ? -.8 : 0));
    const appuis = (piedsPoses.length ? piedsPoses : [[-.4, 0, 0], [.4, 0, 0]]).map(p => { const r = M.point(pose0, p); return [r[0], r[2]]; });
    const bassin = M.point(pose0, [0, 1.8 + HC, 0]);
    if (P.assis) {   /* la tête penche : on relève, dans son repère, ce qui passerait encore sous le sol */
      const m = anime(0).os[TETE];
      for (let i = 0; i < S.os.length; i++) {
        if (S.os[i] !== TETE) continue;
        const y = m[1] * S.pos[i * 3] + m[5] * S.pos[i * 3 + 1] + m[9] * S.pos[i * 3 + 2] + m[13];
        if (y < .01) { const k = (.01 - y) / (m[1] * m[1] + m[5] * m[5] + m[9] * m[9]); S.pos[i * 3] += k * m[1]; S.pos[i * 3 + 1] += k * m[5]; S.pos[i * 3 + 2] += k * m[9]; }
      }
    }
    S.adoucir();
    return { cfg, sculpture: S, anime, corps: HC, visage: e => peindre(e, cfg), pieds: appuis.flat(), assise: [bassin[0], bassin[2], P.assis ? 1 : 0] };
  }

  const PRESETS = [
    { nom: "Réglisse", eyeCol: "#6A4A3C", bouche: "petite", hands: "doigts", bottom: "short", corps: .1, chaussure: "", shoeSole: "#F6F1EA", shoeBot: "#F6F1EA", shoeSide: "#E8E0DC", shoeTongue: "#F6F1EA", lacet: "#FFFFFF", skin: "#F6D4CC", expr: "mi_clos", eyeCol: "#8A2838", hat: "beret", hair: "tresses", hairCol: "#444650", hatMain: "#2E2A32", hatAcc: "#2E2A32", top: "bretelles", topCol: "#2E2A32", topAcc: "#F2807C", beltCol: "#221E26", botCol: "#2E2A32", handCol: "#F6D4CC", pose: "sage", timidite: .5, botte: "#33262A", lacees: "#C4443C", cuff: "#241C20", shoeMain: "#33262A", sock: "#6A3444", bas: "#6A3444", basRaye: "#48232F", chaussure: "bottine" },
    { nom: "Opérette", eyeCol: "#6A4A3C", bouche: "petite", hands: "doigts", bottom: "short", corps: .1, chaussure: "", shoeSole: "#F6F1EA", shoeBot: "#F6F1EA", shoeSide: "#E8E0DC", shoeTongue: "#F6F1EA", lacet: "#FFFFFF", skin: "#FBD8C0", expr: "clos", hat: "ruban", hair: "anneaux", hairCol: "#D8848C", hatMain: "#D8848C", hatAcc: "#F2B0B8", top: "bal", topCol: "#6A6488", topAcc: "#8C84A8", beltCol: "#332E48", botCol: "#6A6488", handCol: "#FBD8C0", pose: "reverence", timidite: .2, botte: "#7A7480", cuff: "#A8A0AC", shoeMain: "#7A7480", sock: "#332E48", bas: "#332E48", basRaye: "#5A5478", chaussure: "bottine" },
    { nom: "Chauvette", eyeCol: "#6A4A3C", bouche: "petite", hands: "doigts", bottom: "short", corps: .1, chaussure: "", shoeSole: "#F6F1EA", shoeBot: "#F6F1EA", shoeSide: "#E8E0DC", shoeTongue: "#F6F1EA", lacet: "#FFFFFF", skin: "#E8F0D8", expr: "chat", eyeCol: "#E8A030", bouche: "croc", hat: "chat", hair: "raide", hairCol: "#2C2830", hatMain: "#2C2830", hatAcc: "#C4643C", top: "bal", topCol: "#8CB4B4", topAcc: "#D8D8C0", beltCol: "#242028", botCol: "#8CB4B4", handCol: "#E8F0D8", pose: "reverence", timidite: .35, botte: "#2C2830", lacees: "#C8C4CC", shoeMain: "#2C2830", sock: "#2C2830", chaussure: "bottine" },
    { nom: "Cravate", eyeCol: "#6A4A3C", bouche: "petite", hands: "doigts", bottom: "short", corps: .1, chaussure: "", shoeSole: "#F6F1EA", shoeBot: "#F6F1EA", shoeSide: "#E8E0DC", shoeTongue: "#F6F1EA", lacet: "#FFFFFF", skin: "#F2DCD0", expr: "blase", eyeCol: "#3A3440", hat: "capuchon", hair: "carre", hairCol: "#27242C", hatMain: "#9C9AA0", hatAcc: "#C8C4C8", lunettes: "#C8A878", top: "blouson", topCol: "#A04C58", topAcc: "#EEEAE2", beltCol: "#2A2C44", bottom: "baggy", botCol: "#5C6078", handCol: "#F2DCD0", pose: "coucou", timidite: .45, shoeMain: "#2C2A30", sock: "#2C2A30" },
    { nom: "Bourrasque", eyeCol: "#6A4A3C", bouche: "petite", hands: "doigts", bottom: "short", corps: .1, chaussure: "", shoeSole: "#F6F1EA", shoeBot: "#F6F1EA", shoeSide: "#E8E0DC", shoeTongue: "#F6F1EA", lacet: "#FFFFFF", skin: "#F6DCCC", expr: "blase", eyeCol: "#4A5468", hat: "capuchon", hair: "raide", hairCol: "#2A2830", hatMain: "#7C94A8", hatAcc: "#D2554F", top: "poncho", topCol: "#7C94A8", topAcc: "#C4CCD4", beltCol: "#2E2C34", botCol: "#2E2C34", handCol: "#7C94A8", pose: "a", timidite: .8, shoeMain: "#7C94A8", chaussure: "neige", sock: "#2E2C34", cuff: "#A8BCC8" },
    { nom: "Escadrille", eyeCol: "#6A4A3C", bouche: "petite", hands: "doigts", bottom: "short", corps: .1, chaussure: "", shoeSole: "#F6F1EA", shoeBot: "#F6F1EA", shoeSide: "#E8E0DC", shoeTongue: "#F6F1EA", lacet: "#FFFFFF", skin: "#F6CCAC", expr: "joyeux", eyeCol: "#4A7A4A", hat: "aviateur", hair: "tresses", hairCol: "#E8C468", hatMain: "#8A6450", hatAcc: "#A8D0E0", top: "combinaison", topCol: "#A07C66", topAcc: "#6A4C3C", beltCol: "#33282A", bottom: "cargo", botCol: "#A07C66", handCol: "#6A4C3C", back: "sac", pose: "marche", timidite: .1, botte: "#33282A", cuff: "#4A3A3A", shoeMain: "#33282A", sock: "#33282A", chaussure: "bottine" },
    { nom: "Paladine", eyeCol: "#6A4A3C", bouche: "petite", hands: "doigts", bottom: "short", corps: .1, chaussure: "", shoeSole: "#F6F1EA", shoeBot: "#F6F1EA", shoeSide: "#E8E0DC", shoeTongue: "#F6F1EA", lacet: "#FFFFFF", skin: "#FBD8C0", expr: "kawaii", eyeCol: "#7A5A34", hat: "heaume", hair: "ebouriffe", hairCol: "#F2D478", hatMain: "#C4C8D2", hatAcc: "#F6F1EA", top: "armure", topCol: "#C4C8D2", topAcc: "#3A363E", beltCol: "#3A363E", botCol: "#C4C8D2", handCol: "#C4C8D2", back: "planche", pose: "a", timidite: .5, botte: "#C4C8D2", cuff: "#E0E2EA", shoeMain: "#C4C8D2", shoeSole: "#8C909C", sock: "#3A363E", bas: "#A8ACB8", chaussure: "bottine" },
    { nom: "Martienne", eyeCol: "#6A4A3C", bouche: "petite", hands: "doigts", bottom: "short", corps: .1, chaussure: "", shoeSole: "#F6F1EA", shoeBot: "#F6F1EA", shoeSide: "#E8E0DC", shoeTongue: "#F6F1EA", lacet: "#FFFFFF", skin: "#FBE0CC", expr: "kawaii", eyeCol: "#5C7840", bouche: "rire", hat: "antennes", hair: "couettes", hairCol: "#8C9C5C", hatMain: "#48603C", hatAcc: "#9CB860", top: "tshirt", topCol: "#74589C", topAcc: "#2E2A34", beltCol: "#2E2A34", bottom: "jupe", botCol: "#34506C", handCol: "#FBE0CC", back: "queue_rayee", pose: "coucou", timidite: .2, chaussettes: "jambieres", sock: "#98B848", sock2: "#D870B8", cuff: "#2E2C34", chaussure: "chausson", shoeMain: "#2C2830", shoeSole: "#8C888C" },
    {
      nom: "Tournesol", skin: "#FBD8C0", expr: "mi_clos", eyeCol: "#A87888", bouche: "petite", hat: "rien", corps: .1,
      hair: "plumeau", hairCol: "#8CB4C4", barrette: "etoile", hatMain: "#8CB4C4", hatAcc: "#F6F1EA", top: "patchwork", topCol: "#BEE8CC", topAcc: "#F6F1EA", beltCol: "#F6F1EA",
      bottom: "short", botCol: "#F9C8D8", hands: "doigts", handCol: "#FBD8C0", pose: "repos", timidite: .6,
      chaussure: "", shoeMain: "#F29AB8", shoeSole: "#F6F1EA", shoeBot: "#F6F1EA", shoeSide: "#F9C8D8", shoeTongue: "#F6F1EA", sock: "#F6F1EA", cuff: "#F6F1EA", lacet: "#FFFFFF"
    },
    {
      nom: "Vichy Lune", skin: "#F0C6A8", expr: "mi_clos", eyeCol: "#6A4A3C", bouche: "petite", hat: "rien", corps: .1,
      hair: "plumeau", hairCol: "#E8E4F4", hatMain: "#8FA8D8", hatAcc: "#F6F1EA", hatBot: "#3C3648", top: "chasuble", topCol: "#8FA8D8", topAcc: "#3C3648", beltCol: "#C4544C",
      bottom: "short", botCol: "#3C3648", hands: "doigts", handCol: "#F0C6A8", pose: "repos", timidite: .6,
      chaussure: "bottine", shoeMain: "#F4F2EE", shoeSole: "#E4DED4", shoeBot: "#F4F2EE", shoeSide: "#DCD6E4", shoeTongue: "#F4F2EE", sock: "#F4F2EE", cuff: "#F4F2EE", lacet: "#DCD6E4"
    },
    {
      nom: "Lapin Street", skin: "#D49B80", expr: "blase", eyeCol: "#77744C",
      hat: "lapin", corps: .24, ourlet: 1.57, hatMain: "#90ADAF", hatAcc: "#EFE6D6",
      hair: "couettes", hairCol: "#FFC54C",
      top: "crop", sansManches: true, topCol: "#3F4F4E", topAcc: "#D46846", bottom: "short", botCol: "#91B2DF", beltCol: "#A64D47",
      hands: "moufles", handCol: "#7C9181", patte: 1.5, mouf: [.84, .84, .9], pose: "a", timidite: .45,
      shoeMain: "#FFA841", shoeSole: "#EAE0CC", band: "#C4544C", lacet: "#C4544C", shoeBot: "#A4B49D", shoeSide: "#86A595", shoeTongue: "#E69A47", sock: "#557B82", cuff: "#698BBD"
    },
    {
      nom: "Chaton >_<", skin: "#CC957A", expr: "blase", eyeCol: "#77744C",
      corps: .09, ourlet: 1.55, hat: "chat", pocheCol: "#FFF6EA", empiece: "#F6EBDD", hatMain: "#C49897", hatAcc: "#F4CCC2", hatBot: "#D25862",
      hair: "carre", hairCol: "#586378",
      top: "hoodie", topCol: "#CDB1A1", topAcc: "#EFE4D6", bottom: "short", botCol: "#778397", beltCol: "#8A90A4",
      hands: "moufles", handCol: "#8C8BA3", lacet: "#8878B0", pose: "a", timidite: .45,
      shoeMain: "#FFFFFE", shoeSole: "#8D87B8", shoeBot: "#8885B3", shoeSide: "#9897B8", shoeTongue: "#E2DCCA", sock: "#9B95B2", pads: "#E8AFC0", patte: 1.12, cuff: "#707687"
    },
    {
      nom: "Béret Soleil", skin: "#FFC6AA", expr: "blase", eyeCol: "#72745A", corps: .44, sansLisere: true, lacet: "#628CB4",
      hat: "beret", hatMain: "#E4A844", hatBot: "#D48D35", hatHaut: "#D4B169", hatAcc: "#F0CC78",
      hair: "tresses", hairCol: "#EAE7D3",
      top: "robe", topCol: "#7390AC", topAcc: "#C9D4DC", bottom: "short", botCol: "#6A87AC",
      hands: "doigts", handCol: "#EBB698", pose: "a", timidite: .45,
      shoeMain: "#7CAECF", shoeSole: "#D8CCB8", shoeBot: "#C0B09A", shoeSide: "#9F8676", shoeTongue: "#7BA3C7", sock: "#977568", cuff: "#BFB399"
    },
    {
      nom: "Ourson Rose", skin: "#E4A78F", expr: "blase", eyeCol: "#72745A", corps: .01, ourlet: 1.49,
      hat: "ours", hatMain: "#7EA081", hatAcc: "#B0B2A9",
      hair: "macarons", hairCol: "#D78F94", macaronR: 0.228, macaronY: -.32, macaronX: .8,
      top: "crop", sansManches: true, topCol: "#A24A4E", topAcc: "#CBA244", bottom: "jupe", botCol: "#F7E2AE", beltCol: "#E5C45B",
      hands: "moufles", handCol: "#A35252", pose: "a", timidite: .45,
      shoeMain: "#E37468", shoeSole: "#DDB85A", shoeBot: "#FFFFFF", shoeSide: "#E6E0D2", shoeTongue: "#CD6760", sock: "#CEB99D", cuff: "#97867A"
    },
    {
      nom: "Neige O_O", skin: "#8E5845", expr: "clos", eyeCol: "#77744C",
      corps: .36, ourlet: 1.56, lacet: "#E0A040", hat: "pompon", pocheK: .95, shortRev: "#F2EEE4", hatMain: "#E8E1CE", hatAcc: "#D8C4A0",
      hair: "macarons", hairCol: "#8F523E", macaronR: 0.19, macaronY: -.18, meches: "courtes",
      top: "hoodie", topCol: "#789481", topAcc: "#D8E0D4", bottom: "short", botCol: "#D5D1B5", beltCol: "#C4B094",
      hands: "moufles", handCol: "#577379", moufle: "douce", patte: 1.28, pose: "a", timidite: .45,
      shoeMain: "#5C81A6", shoeSole: "#D29A47", shoeBot: "#94B5B0", shoeSide: "#769798", shoeTongue: "#5B7B92", sock: "#628692", cuff: "#CFBFA3"
    },
    {
      nom: "Champi Menthe", skin: "#D3937B", expr: "blase", eyeCol: "#77744C",
      corps: .19, ourlet: 1.55, jupeCol: "#FFC4B5", lacet: "#E88070", hat: "champignon", hatMain: "#8D88B7", patte: 1.6, hatAcc: "#CDC8D7",
      hair: "carre", hairCol: "#76C19E",
      top: "robe", topCol: "#D6766E", topAcc: "#F0E8DC", bottom: "short", botCol: "#C85A50",
      hands: "moufles", handCol: "#555480", mouf: [.82, .84, .9], lobes: 1, pose: "a", timidite: .45, back: "rien",
      shoeMain: "#FFE160", shoeSole: "#DE9486", shoeBot: "#6A6990", shoeSide: "#7C7FA4", shoeTongue: "#EECE69", sock: "#6F6C92", cuff: "#8A8AB3"
    },
    {
      nom: "Rainette", chaussure: "chausson", back: "sac", hatAcc: "#F2CA5A", skin: "#EAB89C", expr: "blase", eyeCol: "#5E7048", corps: .2, ourlet: 1.56,
      hat: "grenouille", hatMain: "#8DB872", hair: "carre", hairCol: "#C9784C",
      top: "hoodie", topCol: "#EFE6D0", topAcc: "#F2CA5A", salopette: "#6F9460", bottom: "short", botCol: "#6F9460", beltCol: "#5C7C50", shortRev: "#8DB872",
      hands: "moufles", moufle: "douce", handCol: "#8DB872", patte: 1.28, pose: "repos", timidite: 0.4, taille: 0.97, carrure: 1,
      shoeMain: "#F2CA5A", shoeSole: "#F4EEE0", shoeBot: "#A8B890", shoeSide: "#6F9460", shoeTongue: "#F0C050", sock: "#7FA468", cuff: "#EFE6D0", lacet: "#6F9460"
    },
    {
      nom: "Fraisinette", boucle: 1, back: "noeud", pepins: "#F8DE8A", skin: "#EDBA9C", expr: "coeur", eyeCol: "#8C4838", corps: .12,
      hat: "champignon", hatMain: "#D9565E", hatAcc: "#6E9A5C", hair: "couettes", hairCol: "#7A4A48",
      top: "robe", topCol: "#D9565E", jupeCol: "#D9565E", topAcc: "#FFF4EC", bottom: "short", botCol: "#E8737A",
      hands: "doigts", handCol: "#EDBA9C", pose: "pudique", timidite: 0.85, taille: 0.95, carrure: 0.95,
      shoeMain: "#D9565E", shoeSole: "#F8EFE4", shoeBot: "#C8A0A0", shoeSide: "#B04850", shoeTongue: "#F4A6A8", sock: "#F4E4DC", cuff: "#E8737A", lacet: "#FFF4EC"
    },
    {
      nom: "Petit Mousse", marin: true, skin: "#E4AC90", expr: "blase", eyeCol: "#3A5478", corps: .4,
      hat: "marin", hatMain: "#F4F0E8", hatAcc: "#384A70", hair: "tresses", hairCol: "#D89A58",
      back: "bouee", top: "robe", topCol: "#46608C", jupeCol: "#46608C", topAcc: "#F4F0E8", bottom: "short", botCol: "#46608C",
      hands: "doigts", handCol: "#E4AC90", pose: "fiere", timidite: 0.15, taille: 0.94, carrure: 1.08,
      shoeMain: "#D2554F", shoeSole: "#F4F0E8", shoeBot: "#8890A8", shoeSide: "#384A70", shoeTongue: "#E87870", sock: "#E8E4DC", cuff: "#46608C", lacet: "#F4F0E8"
    },
    {
      nom: "Panda Brume", back: "bambou", skin: "#EAC0A2", expr: "blase", eyeCol: "#4A424E", corps: .08, ourlet: 1.55,
      hat: "koala", hatMain: "#EFEAE2", hatAcc: "#433A48", hair: "carre", hairCol: "#4A4254",
      top: "hoodie", topCol: "#EFEAE2", mancheCol: "#433A48", pocheCol: "#433A48", topAcc: "#433A48", bottom: "short", botCol: "#433A48", beltCol: "#EFEAE2", shortRev: "#EFEAE2",
      hands: "moufles", handCol: "#433A48", pads: "#E8AFC0", patte: 1.12, cuff: "#EFEAE2", revers: "#EFEAE2", pose: "assise", timidite: 0.6, taille: 1, carrure: 1.05,
      shoeMain: "#EFEAE2", shoeSole: "#6A6072", shoeBot: "#B0ACB8", shoeSide: "#8A8494", shoeTongue: "#D8D2CC", sock: "#5A5064", lacet: "#433A48"
    },
    {
      nom: "Sorcière Étoile", skin: "#EDBA9C", expr: "kawaii", eyeCol: "#6E52A8",
      hat: "sorciere", hatMain: "#4A446E", hatAcc: "#F2CA5A",
      hair: "long", hairCol: "#E8A6C4",
      top: "robe", topCol: "#5C5488", topAcc: "#F4D478", bottom: "jupe", botCol: "#4A446E",
      hands: "doigts", handCol: "#EDBA9C", pose: "coucou", back: "cape",
      shoeMain: "#61588E", shoeSole: "#F0EAE0", shoeBot: "#3A3458", shoeTongue: "#F2CA5A", sock: "#C6B6E4"
    },
    {
      nom: "Cyber Beat", skin: "#EAC0A2", expr: "blase", eyeCol: "#32A8B8",
      hat: "casque", hatMain: "#384258", hatAcc: "#52E2D8",
      hair: "queue", hairCol: "#3A4E74",
      top: "hoodie", topCol: "#445472", topAcc: "#52E2D8", bottom: "short", botCol: "#2E384C", beltCol: "#52E2D8",
      hands: "moufles", handCol: "#384258", pose: "dynamique", back: "sac",
      shoeMain: "#55E6E1", shoeSole: "#ECEAE6", shoeBot: "#344058", shoeTongue: "#F6D458", sock: "#3A4864"
    },
    {
      nom: "Fée Royale", chaussure: "chausson", skin: "#EBB698", expr: "etoile", eyeCol: "#D87A96",
      hat: "ruban", hatMain: "#F4CC58", hatAcc: "#EC6E94",
      hair: "couettes", hairCol: "#F6E2A2",
      top: "robe", topCol: "#F4B4CC", topAcc: "#FFF8F0", bottom: "jupe", botCol: "#F4B4CC",
      hands: "doigts", handCol: "#EBB698", pose: "joyeux", back: "rien",
      shoeMain: "#FFB0CF", shoeSole: "#FFF8F2", shoeBot: "#C67E9A", shoeTongue: "#F4CC58", sock: "#F8DCE6"
    },
    {
      nom: "Kitsune Renard", skin: "#E8B294", expr: "chat", eyeCol: "#8C4838",
      hat: "renard", hatMain: "#E07850", hatAcc: "#FAF4EA",
      hair: "carre", hairCol: "#362C3A",
      top: "robe", topCol: "#FAF2E6", topAcc: "#D85848", collar: true, bottom: "jupe", botCol: "#D85848",
      hands: "moufles", handCol: "#E07850", pose: "timide", back: "queue_renard",
      shoeMain: "#F86755", shoeSole: "#FAF4EA", shoeBot: "#5E4648", shoeTongue: "#FAF4EA", sock: "#FAF2E6"
    },
    {
      nom: "Astro Pastel", skin: "#EAC0A2", expr: "surpris", eyeCol: "#3A5478",
      hat: "casque", hatMain: "#DCE8F4", hatAcc: "#8AA8CC",
      hair: "macarons", hairCol: "#7CA2D4", macaronR: 0.19,
      top: "hoodie", topCol: "#EAEFF6", topAcc: "#6E92C4", bottom: "short", botCol: "#7898C4", beltCol: "#FF86A8",
      hands: "moufles", handCol: "#7898C4", pose: "coucou", back: "sac",
      shoeMain: "#8CB0E1", shoeSole: "#F8FAFC", shoeBot: "#485E84", shoeTongue: "#FF98B4", sock: "#DCE8F4"
    },
    {
      nom: "Diablotin Lilas", skin: "#E9B092", expr: "xd", eyeCol: "#6A4C8C",
      hat: "cornes", hatMain: "#645888", hatAcc: "#F6D8E8",
      hair: "couettes", hairCol: "#E4B2D8",
      top: "crop", topCol: "#524874", topAcc: "#F49EB8", bottom: "jupe", botCol: "#8C7CB4", beltCol: "#F49EB8",
      hands: "moufles", handCol: "#645888", pose: "course", back: "rien",
      shoeMain: "#75679E", shoeSole: "#F4EEF8", shoeBot: "#42385E", shoeTongue: "#F6D8E8", sock: "#C8BCE4"
    },
    {
      nom: "Dino Menthe", chaussure: "chausson", skin: "#E4AC90", expr: "xd_open", eyeCol: "#5E7048", corps: 0.3, hat: "dino", hatMain: "#76AE84", hatAcc: "#F0A04C", back: "queue_dino", hair: "carre", hairCol: "#5A4048", top: "hoodie", topCol: "#76AE84", empiece: "#F4E8C8", topAcc: "#F4E8C8", bottom: "short", botCol: "#5E8C6C", beltCol: "#F0A04C", shortRev: "#F4E8C8", hands: "moufles", moufle: "douce", handCol: "#76AE84", patte: 1.25, pose: "coup", timidite: 0.1, taille: 0.97, carrure: 1.05, shoeMain: "#F0A04C", shoeSole: "#F4EEE0", shoeBot: "#A8B890", shoeSide: "#5E8C6C", shoeTongue: "#F4B868", sock: "#5E8C6C", cuff: "#F4E8C8", lacet: "#5E8C6C"
    },
    {
      nom: "Méduse Lune", objetCol: "#F2B4D4", objet: "ballon", chaussure: "chausson", skin: "#EAC0A2", expr: "clos", eyeCol: "#6E52A8", corps: 0.06, hat: "meduse", hatMain: "#B9A6E0", hatAcc: "#F2B4D4", hair: "long", hairCol: "#7CA2D4", top: "robe", topCol: "#B9A6E0", jupeCol: "#D4C6EE", topAcc: "#FFF6FA", bottom: "short", botCol: "#B9A6E0", hands: "doigts", handCol: "#EAC0A2", pose: "pudique", timidite: 0.75, taille: 1.04, carrure: 0.92, shoeMain: "#F2B4D4", shoeSole: "#FFF6FA", shoeBot: "#B9A6E0", shoeSide: "#9C86C8", shoeTongue: "#FFD4E8", sock: "#D4C6EE", cuff: "#F2B4D4", lacet: "#FFF6FA"
    },
    {
      nom: "Requin Marée", bouche: "croc", skin: "#C99272", expr: "fache", eyeCol: "#3A5478", corps: 0.38, hat: "requin", hatMain: "#6E8CB4", back: "queue_requin", hair: "carre", hairCol: "#3E3048", top: "hoodie", topCol: "#6E8CB4", empiece: "#F2EEE6", topAcc: "#F2EEE6", bottom: "short", botCol: "#3E4C70", beltCol: "#F2EEE6", shortRev: "#F2EEE6", hands: "moufles", handCol: "#6E8CB4", pose: "fiere", timidite: 0.05, taille: 1.05, carrure: 1.12, shoeMain: "#3E4C70", shoeSole: "#F2EEE6", shoeBot: "#8890A8", shoeSide: "#6E8CB4", shoeTongue: "#8CA8CC", sock: "#F2EEE6", cuff: "#6E8CB4", lacet: "#F2EEE6"
    },
    {
      nom: "Mouton Nuage", chaussure: "chausson", back: "filet", skin: "#BC8264", expr: "clos", eyeCol: "#4A3830", corps: 0.42, hat: "mouton", hatMain: "#F4EFE4", hatAcc: "#C8A878", hair: "carre", hairCol: "#7A4A48", top: "hoodie", topCol: "#F4EFE4", pocheCol: "#E8B8A8", topAcc: "#E8B8A8", bottom: "short", botCol: "#6E5878", beltCol: "#E8B8A8", shortRev: "#F4EFE4", hands: "moufles", handCol: "#6E5878", pads: "#E8B8A8", patte: 1.1, pose: "assise", timidite: 0.7, taille: 0.95, carrure: 1.1, shoeMain: "#E8B8A8", shoeSole: "#F4EFE4", shoeBot: "#A89098", shoeSide: "#6E5878", shoeTongue: "#F4D4C8", sock: "#F4EFE4", cuff: "#6E5878", lacet: "#6E5878"
    },
    {
      nom: "Chauve Minuit", bouche: "croc", chaussure: "plateforme", skin: "#EAC0A2", expr: "blase", eyeCol: "#8C3850", corps: 0.08, hat: "chauve", hatMain: "#584A72", hatAcc: "#E8909C", back: "ailes_chauve", hair: "carre", hairCol: "#D8D0E4", top: "robe", topCol: "#453A58", jupeCol: "#453A58", topAcc: "#E8909C", bottom: "short", botCol: "#453A58", hands: "moufles", handCol: "#584A72", pose: "repos", timidite: 0.35, taille: 1.02, carrure: 0.9, shoeMain: "#453A58", shoeSole: "#E8E0F0", shoeBot: "#8880A0", shoeSide: "#342C44", shoeTongue: "#7A6C98", sock: "#E8909C", cuff: "#453A58", lacet: "#E8909C"
    },
    {
      nom: "Cerf Noisette", bouche: "chat", back: "baluchon", chaussure: "bottine", skin: "#BC8264", expr: "kawaii", eyeCol: "#5A3C28", corps: 0.24, hat: "cerf", hatMain: "#B47A4E", hatAcc: "#E8D4B0", hair: "tresses", hairCol: "#5A3424", top: "hoodie", topCol: "#B47A4E", empiece: "#FFF4E4", topAcc: "#FFF4E4", bottom: "short", botCol: "#5E6E48", beltCol: "#E8D4B0", shortRev: "#FFF4E4", hands: "moufles", handCol: "#8C5C3C", pose: "curieuse", timidite: 0.8, taille: 1.05, carrure: 0.95, shoeMain: "#8C5C3C", shoeSole: "#F4EEE0", shoeBot: "#B8A088", shoeSide: "#5E6E48", shoeTongue: "#B47A4E", sock: "#E8D4B0", cuff: "#5E6E48", lacet: "#F4EEE0"
    },
    {
      nom: "Licorne Dragée", objetAcc: "#C4A4E4", objetCol: "#F8D870", objet: "baton", chaussure: "chausson", skin: "#EDBA9C", expr: "clos", eyeCol: "#7A5CA8", corps: 0.14, hat: "licorne", hatMain: "#F8F2F4", hatAcc: "#F2A8C8", back: "queue_licorne", hair: "long", hairCol: "#F2A8C8", top: "hoodie", topCol: "#F8F2F4", pocheCol: "#C4A4E4", topAcc: "#C4A4E4", bottom: "short", botCol: "#9CB4E8", beltCol: "#F8D870", shortRev: "#F8F2F4", hands: "moufles", handCol: "#C4A4E4", pose: "repos", timidite: 0.5, taille: 1, carrure: 0.95, shoeMain: "#F2A8C8", shoeSole: "#FFF8F8", shoeBot: "#C4A4E4", shoeSide: "#9CD4C4", shoeTongue: "#FFD0E4", sock: "#F8F2F4", cuff: "#9CB4E8", lacet: "#C4A4E4"
    },
    {
      nom: "Koala Brume", objetCol: "#F8F2EE", objet: "peluche", chaussure: "chausson", skin: "#AD7A60", expr: "clos", eyeCol: "#4A3830", corps: 0.4, hat: "koala", hatMain: "#9CA4B0", hatAcc: "#F2B8B8", hair: "carre", hairCol: "#3E3048", top: "hoodie", topCol: "#9CA4B0", empiece: "#F4F0EA", topAcc: "#F4F0EA", bottom: "short", botCol: "#6E8C6C", beltCol: "#F4F0EA", shortRev: "#F4F0EA", hands: "moufles", handCol: "#9CA4B0", pads: "#F2B8B8", patte: 1.12, pose: "assise", timidite: 0.65, taille: 0.94, carrure: 1.1, shoeMain: "#6E8C6C", shoeSole: "#F4F0EA", shoeBot: "#A8B0B8", shoeSide: "#58705A", shoeTongue: "#8CA888", sock: "#F4F0EA", cuff: "#9CA4B0", lacet: "#F4F0EA"
    },
    {
      nom: "Facteur Comète", bouche: "petite", objet: "lanterne", chaussure: "bottine", skin: "#BC8264", expr: "mi_clos", eyeCol: "#3A5478", corps: 0.22, hat: "seau", hatMain: "#3E5476", hatAcc: "#E0A43C", back: "sacoche", hair: "carre", hairCol: "#B8603C", top: "manteau", topCol: "#E0A43C", topAcc: "#3E5476", boutons: "#FFF0C8", beltCol: "#3E5476", col: "#FFF4E4", bottom: "short", botCol: "#3E5476", botte: "#6A4434", hands: "moufles", handCol: "#6A4434", pose: "marche", timidite: 0.3, taille: 1.03, carrure: 1, shoeMain: "#6A4434", shoeSole: "#F4E4C4", shoeBot: "#A8846C", shoeSide: "#4A3028", shoeTongue: "#E0A43C", sock: "#3E5476", cuff: "#E0A43C", lacet: "#F4E4C4"
    },
    {
      nom: "Lanterne Prune", bouche: "sourire", dosAcc: "#F0B050", dosCol: "#C4546C", back: "parasol", chaussure: "plateforme", skin: "#EDBA9C", expr: "clos", eyeCol: "#8C3850", corps: 0.1, hat: "ruban", hatMain: "#2E8C8C", hatAcc: "#F0B050", hair: "raide", hairCol: "#CFC4E0", top: "crop", topCol: "#F6EEDC", topAcc: "#C4546C", manches: "cloche", bottom: "volants", botCol: "#8A3E66", shortRev: "#F0B050", beltCol: "#C4546C", bas: "#F6EEDC", hands: "doigts", handCol: "#EDBA9C", pose: "repos", timidite: 0.55, taille: 1.06, carrure: 0.9, shoeMain: "#8A3E66", shoeSole: "#F6EEDC", shoeBot: "#C8A8B8", shoeSide: "#5E2848", shoeTongue: "#C4546C", sock: "#F6EEDC", cuff: "#8A3E66", lacet: "#F0B050"
    },
    {
      nom: "Skate Sorbet", dosAcc: "#FFF4D8", dosCol: "#F08A9C", skin: "#D89C80", expr: "clin", eyeCol: "#4E6848", corps: 0.2, hat: "casque", hatMain: "#F08A9C", hatAcc: "#8CD4C4", back: "planche", hair: "queue", hairCol: "#E87858", top: "hoodie", topCol: "#8CD4C4", empiece: "#FFF4D8", topAcc: "#FFF4D8", bottom: "large", botCol: "#5C74A8", shortRev: "#A8C0E0", beltCol: "#F08A9C", hands: "doigts", handCol: "#D89C80", pose: "fiere", timidite: 0.2, taille: 1.02, carrure: 1, shoeMain: "#F08A9C", shoeSole: "#FFF8F0", shoeBot: "#8CD4C4", shoeSide: "#C8607C", shoeTongue: "#FFF4D8", sock: "#FFF4D8", cuff: "#8CD4C4", lacet: "#FFF8F0"
    },
    {
      nom: "Averse Corail", objetAcc: "#3E8C94", objetCol: "#F8D870", objet: "fleur", chaussure: "bottine", skin: "#AD7A60", expr: "joyeux", eyeCol: "#3E5A6C", corps: 0.18, hat: "seau", hatMain: "#E8685C", hatAcc: "#F8D870", hair: "tresses", hairCol: "#2E3448", top: "manteau", topCol: "#E8685C", topAcc: "#F8D870", boutons: "#FFF4D8", beltCol: "#C4483C", manches: "ballon", bottom: "short", botCol: "#3E6C7C", botte: "#3E8C94", hands: "doigts", handCol: "#AD7A60", pose: "marche", timidite: 0.25, taille: 0.96, carrure: 1, shoeMain: "#3E8C94", shoeSole: "#F4EEE0", shoeBot: "#88B0B4", shoeSide: "#2C6870", shoeTongue: "#F8D870", sock: "#3E8C94", cuff: "#F8D870", lacet: "#F4EEE0"
    },
    {
      nom: "Herboriste Sauge", objetAcc: "#8A5A3C", objetCol: "#F2C24A", objet: "fleur", chaussure: "chausson", skin: "#EAC0A2", expr: "mi_clos", eyeCol: "#6E7C3C", corps: 0.14, hat: "sorciere", hatMain: "#6E8C6C", hatAcc: "#C8A060", fleur: "#F4F0E4", back: "cape", hair: "long", hairCol: "#9E5238", top: "robe", topCol: "#D8C8A0", jupeCol: "#A87C50", topAcc: "#6E8C6C", manches: "ballon", mancheCol: "#F4EEDC", bottom: "short", botCol: "#6E8C6C", bas: "#5A4A60", basRaye: "#E8DCC0", hands: "doigts", handCol: "#EAC0A2", pose: "curieuse", timidite: 0.6, taille: 1, carrure: 0.95, shoeMain: "#5A4038", shoeSole: "#E8DCC0", shoeBot: "#A89478", shoeSide: "#3E2C28", shoeTongue: "#C8A060", sock: "#5A4A60", cuff: "#6E8C6C", lacet: "#E8DCC0"
    },
    {
      nom: "Vent Salé", skin: "#C08A6C", expr: "kawaii", eyeCol: "#8A5A30", bouche: "rire", corps: 0.24, hat: "rien", hair: "ebouriffe", hairCol: "#3E6C74", hairTip: "#F0DDB4", epi: 1, cou: "echarpe", couCol: "#F2E6C8", couAcc: "#D8A838", top: "crop", topCol: "#FFF6E8", topAcc: "#D8A838", bottom: "evase", botCol: "#8A6A50", beltCol: "#C4663C", back: "sac", hands: "doigts", handCol: "#C08A6C", chaussure: "bottine", pose: "victoire", timidite: 0.1, taille: 1.03, carrure: 1, shoeBot: "#A8846C", shoeSide: "#5A4034", shoeTongue: "#D8A838", sock: "#F2E6C8", cuff: "#C4663C", lacet: "#F2E6C8", shoeMain: "#6A4A38", shoeSole: "#F4E4C4"
    },
    {
      nom: "Tigrée Minuit", skin: "#D8AC94", expr: "chat", eyeCol: "#7C9A48", corps: 0.22, hat: "casque", hatMain: "#3C3E48", hatAcc: "#6CB4E0", hair: "plumes", hairCol: "#4A4C56", hairTip: "#C8C6CC", cou: "montant", couCol: "#34363E", couAcc: "#8A8C98", top: "manteau", topCol: "#40424C", topAcc: "#C8C6CC", boutons: "#6CB4E0", beltCol: "#6CB4E0", col: "#C8C6CC", bottom: "short", botCol: "#34363E", botte: "#2E3038", hands: "moufles", handCol: "#2E3038", pose: "fiere", timidite: 0.35, taille: 1.04, carrure: 0.95, shoeBot: "#6A6C78", shoeSide: "#222430", shoeTongue: "#6CB4E0", sock: "#34363E", cuff: "#6CB4E0", lacet: "#C8C6CC", shoeMain: "#3C3E48", shoeSole: "#C8C6CC"
    },
    {
      nom: "Anis Étoilé", skin: "#E0A890", expr: "joyeux", eyeCol: "#B0603C", corps: 0.2, hat: "rien", hair: "anneaux", hairCol: "#8CC480", hairTip: "#FFF0C0", epi: 1, cou: "collier", couCol: "#6A4A80", couAcc: "#F4C84C", top: "hoodie", topCol: "#F4C84C", empiece: "#FFF6E0", topAcc: "#6A4A80", bottom: "evase", botCol: "#6A4A80", shortRev: "#F4C84C", beltCol: "#E87868", hands: "moufles", moufle: "douce", handCol: "#8CC480", pose: "curieuse", timidite: 0.55, taille: 0.96, carrure: 1, chaussure: "plateforme", shoeBot: "#FFF6E0", shoeSide: "#4A3060", shoeTongue: "#F4C84C", sock: "#FFF6E0", cuff: "#E87868", lacet: "#FFF6E0", shoeMain: "#E87868", shoeSole: "#FFF6E0"
    },
    {
      nom: "Cacao Clochette", skin: "#C8927A", expr: "kawaii", eyeCol: "#8A4C30", bouche: "petite", corps: 0.24, hat: "cornes", hatMain: "#6A4638", hatAcc: "#F4E4C8", hair: "bulbes", hairCol: "#5A3C34", hairTip: "#E8C8A0", cou: "pelerine", couCol: "#F2E6D0", couAcc: "#6A4638", noeuds: "#C4544C", top: "robe", topCol: "#8A5C44", topAcc: "#F2E6D0", jupeCol: "#8A5C44", bottom: "jupe", botCol: "#8A5C44", beltCol: "#C4544C", manches: "cloche", botte: "#F2E6D0", hands: "doigts", handCol: "#C8927A", chaussure: "plateforme", pose: "pudique", timidite: 0.7, taille: 0.96, carrure: 1, shoeMain: "#5A3C34", shoeSole: "#F2E6D0", shoeBot: "#8A5C44", shoeSide: "#3E2A24", shoeTongue: "#C4544C", sock: "#F2E6D0", cuff: "#C4544C", lacet: "#F2E6D0"
    },
    {
      nom: "Nacre Corail", skin: "#E2AC96", expr: "surpris", eyeCol: "#C4483C", corps: 0.22, hat: "rien", hair: "vagues", hairCol: "#F2ECD8", hairTip: "#F09AA0", veste: "#F4EEE0", vesteBord: "#E0604C", cou: "montant", couCol: "#F4EEE0", couAcc: "#E0604C", top: "crop", topCol: "#F4EEE0", topAcc: "#E0604C", bottom: "short", botCol: "#D8D0C4", beltCol: "#E0604C", hands: "doigts", handCol: "#E2AC96", chaussure: "plateforme", objet: "peluche", objetCol: "#8A9488", objetAcc: "#E0604C", pose: "offrande", timidite: 0.55, taille: 1.02, carrure: 0.95, shoeMain: "#F4EEE0", shoeSole: "#E0604C", shoeBot: "#F4EEE0", shoeSide: "#B8ACA0", shoeTongue: "#3A3640", sock: "#F4EEE0", cuff: "#E0604C", lacet: "#3A3640"
    },
    {
      nom: "Rouille Turbo", skin: "#C8845C", expr: "blase", eyeCol: "#8468A0", bouche: "petite", corps: 0.2, hat: "rien", oreilles: "rondes", hair: "ebouriffe", hairCol: "#D8482C", lunettes: "#F4F2EE", top: "hoodie", topCol: "#E06A2C", empiece: "#5C80AC", pocheCol: "#6C7C3C", topAcc: "#5C80AC", bottom: "short", botCol: "#2C2C34", beltCol: "#6C7C3C", hands: "doigts", handCol: "#C8845C", chaussure: "plateforme", pose: "assise", timidite: 0.15, taille: 0.98, carrure: 1.05, shoeMain: "#F4F2EE", shoeSole: "#E0503C", shoeBot: "#F4F2EE", shoeSide: "#B8C0D0", shoeTongue: "#F4F2EE", sock: "#F4F2EE", cuff: "#E0503C", lacet: "#B8C0D0"
    },
    {
      nom: "Bitume Violette", skin: "#E49C84", expr: "mi_clos", eyeCol: "#7458B0", corps: 0.22, hat: "rien", hair: "chou", hairCol: "#6C68A0", hairTip: "#C8D0C0", top: "hoodie", topCol: "#2E2C38", pocheCol: "#3E3C4C", topAcc: "#6C68A0", bottom: "short", botCol: "#2E2C38", beltCol: "#6C68A0", bas: "#2A2830", basRaye: "#4A3844", hands: "moufles", handCol: "#24222C", chaussure: "bottine", pose: "assise", timidite: 0.3, taille: 1.04, carrure: 0.95, shoeMain: "#2A2830", shoeSole: "#A4B84C", shoeBot: "#4A4854", shoeSide: "#18161C", shoeTongue: "#E07030", sock: "#2A2830", cuff: "#4A4854", lacet: "#8A8894"
    },
    {
      nom: "Ondée Tachetée", skin: "#E8A48C", expr: "fache", eyeCol: "#2C8C98", bouche: "petite", corps: 0.2, hat: "casque", hatMain: "#ECEAE4", hatAcc: "#3A3A44", hair: "rouleaux", hairCol: "#F4BC30", hairTip: "#A8DCD4", top: "robe", topCol: "#F4F2EC", topAcc: "#2E2C34", jupeCol: "#2E2C34", bottom: "short", botCol: "#2E2C34", beltCol: "#F4BC30", hands: "doigts", handCol: "#E8A48C", chaussure: "plateforme", objet: "fleur", objetCol: "#6C7488", objetAcc: "#D8886C", pose: "detendue", timidite: 0.25, taille: 0.98, carrure: 1, shoeMain: "#ECEAE4", shoeSole: "#E0604C", shoeBot: "#F4F2EC", shoeSide: "#B8B4AC", shoeTongue: "#F4F2EC", sock: "#F4F2EC", cuff: "#E0604C", lacet: "#B8B4AC"
    },
    {
      nom: "Comète Vinyle", skin: "#C99272", expr: "clin", eyeCol: "#3A5478", bouche: "langue", corps: 0.3, hat: "rien", oreilles: "pointues", hair: "plumes", hairCol: "#E6A0AA", hairTip: "#BCD4EC", epi: 1, top: "hoodie", topCol: "#BCD4EC", empiece: "#FFF6EA", topAcc: "#E79AAC", bottom: "short", botCol: "#433A54", beltCol: "#E79AAC", cuissardes: "#433A54", cuff: "#E79AAC", boutons: "#F8E0A0", hands: "moufles", handCol: "#433A54", pose: "fiere", timidite: 0.1, taille: 1.03, carrure: 0.98, shoeMain: "#433A54", shoeSole: "#F8D8E0", shoeBot: "#E79AAC", shoeSide: "#2E2838", shoeTongue: "#433A54", sock: "#433A54", lacet: "#F8D8E0"
    },
    {
      nom: "Bulle Pêche", skin: "#E8A98E", expr: "joyeux", eyeCol: "#3C7C74", bouche: "petite", corps: 0.24, hat: "rien", oreilles: "pointues", hair: "couettes", hairCol: "#F4B89C", hairTip: "#FFF0D8", top: "hoodie", topCol: "#FFF0E4", topAcc: "#F08C78", bottom: "short", botCol: "#7C9CC4", beltCol: "#F4C858", hands: "doigts", handCol: "#E8A98E", chaussure: "bulle", chaussettes: "depareillees", pose: "coucou", timidite: 0.15, taille: 1.0, carrure: 1, shoeMain: "#FFF4EC", shoeSole: "#F4C858", shoeBot: "#F09C88", shoeSide: "#C86C68", shoeTongue: "#7C9CC4", sock: "#FFF4EC", cuff: "#7C9CC4", lacet: "#F08C78"
    },
    {
      nom: "Givre Prune", skin: "#C8907A", expr: "mi_clos", eyeCol: "#5C4A90", bouche: "petite", corps: 0.28, hat: "rien", oreilles: "rondes", hair: "carre", hairCol: "#5C3C68", hairTip: "#C8A8E0", top: "hoodie", topCol: "#8C6CA8", topAcc: "#E8E0F4", bottom: "short", botCol: "#3C3450", beltCol: "#E8E0F4", hands: "doigts", handCol: "#C8907A", chaussure: "neige", chaussettes: "tombantes", pose: "timide", timidite: 0.75, taille: 0.97, carrure: 1, shoeMain: "#ECE8F4", shoeSole: "#B89CD8", shoeBot: "#5C4478", shoeSide: "#3C2C54", shoeTongue: "#8C6CA8", sock: "#ECE8F4", cuff: "#8C6CA8", lacet: "#5C4478"
    },
    {
      nom: "Boulon Kiwi", skin: "#A87058", expr: "fache", eyeCol: "#4C6C2C", bouche: "petite", corps: 0.2, hat: "rien", oreilles: "pointues", hair: "nattes_collees", hairCol: "#2E2C38", hairTip: "#A8D048", top: "crop", topCol: "#3C3C44", topAcc: "#A8D048", bottom: "short", botCol: "#2E2C38", beltCol: "#A8D048", hands: "doigts", handCol: "#A87058", chaussure: "boucles", chaussettes: "tombantes", pose: "hanche", timidite: 0.1, taille: 1.03, carrure: 1, shoeMain: "#3C3A44", shoeSole: "#A8D048", shoeBot: "#24222A", shoeSide: "#18161C", shoeTongue: "#6C6874", sock: "#E8E4DC", cuff: "#A8D048", lacet: "#A8D048"
    },
    {
      nom: "Plume Azur", skin: "#E4B098", expr: "clin", eyeCol: "#2C6CB0", bouche: "petite", corps: 0.22, hat: "rien", oreilles: "rondes", hair: "queue", hairCol: "#7CB4E0", hairTip: "#F4F4FC", top: "robe", topCol: "#F4F4FC", topAcc: "#5C8CD0", bottom: "short", botCol: "#F4F4FC", beltCol: "#F0C860", hands: "doigts", handCol: "#E4B098", chaussure: "ailes", chaussettes: "depareillees", pose: "victoire", timidite: 0.3, taille: 0.98, carrure: 1, shoeMain: "#5C8CD0", shoeSole: "#F4F4FC", shoeBot: "#3C5C98", shoeSide: "#2C447C", shoeTongue: "#F0C860", sock: "#F4F4FC", cuff: "#F0C860", lacet: "#F4F4FC"
    },
    {
      nom: "Marée Écolière", skin: "#E8B49C", expr: "kawaii", eyeCol: "#3C5C8C", bouche: "petite", corps: 0.22, hat: "rien", oreilles: "rondes", hair: "carre", hairCol: "#3A3048", epi: 1, cou: "marin", couCol: "#3C6088", couAcc: "#F4F2EC", top: "crop", topCol: "#F4F2EC", topAcc: "#3C6088", bottom: "jupe", botCol: "#3C6088", beltCol: "#2C4468", bas: "#F4F2EC", hands: "doigts", handCol: "#E8B49C", chaussure: "chausson", objet: "sac", objetCol: "#2C4468", objetAcc: "#D8D4CC", pose: "sac", timidite: 0.65, taille: 0.98, carrure: 0.95, shoeMain: "#2E2630", shoeSole: "#4A4450", shoeBot: "#6C6874", shoeSide: "#1C1820", shoeTongue: "#3C6088", sock: "#F4F2EC", cuff: "#F4F2EC", lacet: "#C4A870"
    },
    {
      nom: "Ficelle Cacao", skin: "#C4906C", expr: "mi_clos", eyeCol: "#6C4430", bouche: "moue", corps: 0.24, hat: "rien", oreilles: "pointues", hair: "afro", hairCol: "#3E2C2C", hairTip: "#8C4C3C", cou: "collier", couCol: "#C8CCD4", couAcc: "#F4F2EC", top: "crop", sansManches: true, topCol: "#A87C60", topAcc: "#E8D8C0", bottom: "jupe", botCol: "#48444C", beltCol: "#A87C60", hands: "doigts", handCol: "#C4906C", chaussure: "plateforme", objet: "telephone", objetCol: "#C8CCD4", objetAcc: "#6C6874", pose: "telephone", timidite: 0.2, taille: 1.04, carrure: 0.95, shoeMain: "#2E2A30", shoeSole: "#C8CCD4", shoeBot: "#4A4450", shoeSide: "#1C1820", shoeTongue: "#E8D8C0", sock: "#F4F2EC", cuff: "#A87C60", lacet: "#C8CCD4"
    },
    {
      nom: "Lierre Moqueur", skin: "#EAB8A0", expr: "blase", eyeCol: "#5C7C3C", bouche: "langue", corps: 0.26, hat: "rien", oreilles: "rondes", hair: "wolf", hairCol: "#A8442C", top: "crop", topCol: "#C8E4E0", topAcc: "#A4B45C", mancheCol: "#A4B45C", bottom: "baggy", botCol: "#6C5C58", beltCol: "#74804C", shortRev: "#A8D4CC", hands: "doigts", handCol: "#EAB8A0", chaussure: "plateforme", pose: "sage", timidite: 0.15, taille: 1.02, carrure: 1, shoeMain: "#2E2A30", shoeSole: "#4A4450", shoeBot: "#3C3840", shoeSide: "#1C1820", shoeTongue: "#6C6874", sock: "#3C3840", cuff: "#A4B45C", lacet: "#A4B45C"
    },
    {
      nom: "Basile Bitume", genre: "homme", skin: "#E2AC90", expr: "blase", eyeCol: "#4C6474", corps: 0.24, hat: "rien", oreilles: "pointues", hair: "pics", hairCol: "#3A3440", hairTip: "#E8604C", top: "hoodie", topCol: "#48505C", topAcc: "#E8604C", bottom: "baggy", botCol: "#74745C", beltCol: "#E8604C", hands: "moufles", handCol: "#2E2C34", chaussure: "bulle", pose: "sage", timidite: 0.15, taille: 1.05, carrure: 1.05, shoeMain: "#48505C", shoeSole: "#E8E4DC", shoeBot: "#E8604C", shoeSide: "#2E2C34", shoeTongue: "#74745C", sock: "#E8E4DC", cuff: "#E8604C", lacet: "#E8E4DC"
    },
    {
      nom: "Noé Lagune", genre: "homme", skin: "#C88C68", expr: "joyeux", eyeCol: "#3C6C60", corps: 0.26, hat: "rien", oreilles: "rondes", hair: "raide", hairCol: "#4A3028", top: "tshirt", topCol: "#F4EEE0", topAcc: "#3C8C94", bottom: "bermuda", botCol: "#3C8C94", beltCol: "#F0B848", hands: "doigts", handCol: "#C88C68", chaussure: "plateforme", chaussettes: "tombantes", back: "sac", dosCol: "#F0B848", dosAcc: "#3C8C94", pose: "coucou", timidite: 0.2, taille: 1.02, carrure: 1, shoeMain: "#F4EEE0", shoeSole: "#3C8C94", shoeBot: "#F0B848", shoeSide: "#2C5C64", shoeTongue: "#F0B848", sock: "#F4EEE0", cuff: "#3C8C94", lacet: "#3C8C94"
    },
    {
      nom: "Sacha Brume", genre: "homme", skin: "#E8BCA4", expr: "mi_clos", eyeCol: "#6C5C98", corps: 0.22, hat: "rien", oreilles: "pointues", hair: "wolf", hairCol: "#C8C4D8", top: "tshirt", topCol: "#2E2C38", topAcc: "#C8C4D8", veste: "#8C84A8", vesteBord: "#C8C4D8", bottom: "baggy", botCol: "#3C3848", beltCol: "#8C84A8", hands: "doigts", handCol: "#E8BCA4", chaussure: "boucles", pose: "hanche", timidite: 0.5, taille: 1.06, carrure: 0.98, shoeMain: "#2E2C38", shoeSole: "#8C84A8", shoeBot: "#4A4658", shoeSide: "#18161C", shoeTongue: "#C8C4D8", sock: "#C8C4D8", cuff: "#8C84A8", lacet: "#C8C4D8"
    },
    {
      nom: "Milo Rouille", genre: "homme", skin: "#D89C74", expr: "clin", eyeCol: "#7C5430", corps: 0.3, hat: "seau", hatMain: "#C4684C", hatAcc: "#F4E8D0", oreilles: "rondes", hair: "mediterraneen", hairCol: "#8C5430", top: "tshirt", topCol: "#E0A850", topAcc: "#5C7C6C", bottom: "cargo", botCol: "#5C7C6C", beltCol: "#C4684C", hands: "doigts", handCol: "#D89C74", chaussure: "bottine", pose: "sage", timidite: 0.55, taille: 0.97, carrure: 1.08, shoeMain: "#8C5438", shoeSole: "#F4E8D0", shoeBot: "#5C4A40", shoeSide: "#3E2C28", shoeTongue: "#E0A850", sock: "#F4E8D0", cuff: "#C4684C", lacet: "#F4E8D0"
    },
    {
      nom: "Aurel Cendre", genre: "homme", skin: "#A87054", expr: "fache", eyeCol: "#A87C30", corps: 0.2, hat: "rien", oreilles: "pointues", hair: "bouclettes", hairCol: "#241C20", top: "manteau", topCol: "#3C4A44", topAcc: "#C8A050", bottom: "large", botCol: "#2E2C30", beltCol: "#C8A050", hands: "moufles", handCol: "#2E2C30", chaussure: "boucles", pose: "fiere", timidite: 0.1, taille: 1.08, carrure: 1.05, shoeMain: "#2E2C30", shoeSole: "#C8A050", shoeBot: "#3C4A44", shoeSide: "#18161C", shoeTongue: "#6C6458", sock: "#C8A050", cuff: "#C8A050", lacet: "#C8A050"
    },
    {
      nom: "Téo Menthe", genre: "homme", skin: "#EAC0A4", expr: "kawaii", eyeCol: "#3C7C5C", corps: 0.18, hat: "grenouille", hatMain: "#7CB890", hatAcc: "#F4F0E0", oreilles: "rondes", hair: "court", hairCol: "#C89860", top: "hoodie", topCol: "#A8D8C0", topAcc: "#F4F0E0", bottom: "bermuda", botCol: "#5C6C94", beltCol: "#7CB890", hands: "doigts", handCol: "#EAC0A4", chaussure: "neige", pose: "timide", timidite: 0.85, taille: 0.94, carrure: 0.95, shoeMain: "#F4F0E0", shoeSole: "#7CB890", shoeBot: "#5C6C94", shoeSide: "#3C4C74", shoeTongue: "#A8D8C0", sock: "#F4F0E0", cuff: "#7CB890", lacet: "#5C6C94"
    }
  ];

  const OPTIONS = {
    hat: [["lapin","Lapin"],["chat","Chat"],["beret","Béret"],["ours","Ourson"],["pompon","Pompon"],["champignon","Champi"],["grenouille","Grenouille"],["marin","Marin"],["dino","Dino"],["chauve","Chauve-souris"],["cerf","Cerf"],["licorne","Licorne"],["koala","Koala"],["seau","Bob"],["ruban","Grand nœud"],["meduse","Méduse"],["requin","Requin"],["mouton","Mouton"],["renard","Kitsune"],["cornes","Cornes"],["sorciere","Sorcière"],["casque","Casque"],["capuchon","Capuchon à oreilles"],["aviateur","Aviateur"],["heaume","Heaume"],["antennes","Antennes"],["rien","Aucun"]],
    hair: [["couettes","Couettes"],["carre","Carré"],["tresses","Tresses"],["macarons","Macarons"],["queue","Queue haute"],["long","Long ondulé"],["raide","Long raide"],["ebouriffe","Ébouriffé"],["anneaux","Boucles nouées"],["plumes","Couettes en plumes"],["court","Court"],["pics","En pics"],["chignon","Chignon"],["bouclettes","Bouclettes"],["mediterraneen","Boucles méditerranéennes"],["wolf","Wolf cut"],["afro","Afro"],["nattes_collees","Nattes collées"],["vagues","Grandes vagues"],["bulbes","Bulbes"],["chou","Chou géant"],["rouleaux","Gros rouleaux"],["bol","Coupe au bol"],["plongeant","Carré plongeant"],["rideaux","Rideaux"],["meche_folle","Mèche folle"],["queue_basse","Queue basse"],["queue_cote","Queue de côté"],["tresse_cote","Tresse sur l'épaule"],["couronne","Couronne tressée"],["boucles_pixie","Boucles courtes"],["carre_boucle","Carré bouclé"],["mi_long_boucle","Mi-long bouclé"],["queue_bouclee","Queue bouclée"],["puffs","Deux puffs"],["dessus_boucle","Dessus bouclé"],["plumeau","Plumeau"]],
    genre: [["","Femme"],["homme","Homme"]],
    expr: [["blase","Blasé"],["xd",">_<"],["xd_open",">_< Ouvert"],["clos","Paisible"],["surpris","O_O"],["kawaii","Brillant"],["mi_clos","Mi-clos"],["fache","Fâché"],["triste","Larme"],["larmes","T_T"],["joyeux","^^"],["clin","Clin d'oeil"],["etoile","Étoiles"],["coeur","Coeurs"],["chat","Pupilles de chat"],["spirale","Spirales"]],
    bouche: [["","Selon les yeux"],["trait","Moue plate"],["petite","Petite"],["sourire","Sourire"],["rire","Grand rire"],["chat",":3"],["langue","Langue"],["moue","Boudeuse"],["o","O"],["vague","Vague"],["crie","Cri"],["croc","Crocs"]],
    top: [["crop","Crop-top"],["hoodie","Hoodie"],["robe","Robe trapèze"],["manteau","Manteau long"],["tshirt","T-shirt"],["cape","Cape"],["oversize","Sweat oversize"],["patchwork","Robe patchwork"],["chasuble","Chasuble vichy"],["bretelles","Robe à bretelles"],["bal","Robe de bal"],["poncho","Poncho"],["blouson","Blouson et chemise"],["combinaison","Combinaison"],["armure","Armure"]],
    bottom: [["short","Mini-short"],["jupe","Mini-jupe"],["volants","Jupe à volants"],["large","Pantalon large"],["evase","Pantalon évasé"],["bermuda","Bermuda"],["cargo","Cargo"],["baggy","Baggy"]],
    cou: [["","Rien"],["echarpe","Écharpe"],["collier","Collier"],["montant","Col montant"],["pelerine","Pèlerine"],["marin","Col marin"]],
    oreilles: [["pointues","Pointues"],["rondes","Arrondies"],["petites","Petites"]],
    cuissardes: [["","Sans"],["#2E2C34","Noires"],["#F4F2EE","Blanches"],["#C4484C","Rouges"],["#6C5C98","Violettes"]],
    lunettes: [["","Sans"],["#F4F2EE","Blanches"],["#3A3640","Noires"]],
    epi: [["","Sans"],[1,"Avec"]],
    chaussure: [["","Baskets"],["plateforme","Plateformes"],["bottine","Bottines"],["chausson","Chaussons"],["bulle","Semelle bulle"],["neige","Bottes de neige"],["boucles","Bottes à boucles"],["ailes","Montantes ailées"]],
    chaussettes: [["","Accordéon"],["tombantes","Tombantes"],["depareillees","Dépareillées"],["jambieres","Jambières rayées"]],
    objet: [["","Rien"],["ballon","Ballon"],["fleur","Fleur géante"],["baton","Bâton étoilé"],["lanterne","Lanterne"],["peluche","Peluche"],["sac","Sac"],["telephone","Téléphone"]],
    hands: [["moufles","Moufles"],["nues","Mains fines"],["doigts","Mains à doigts"]],
    back: [["rien","Aucun"],["ailes","Ailes"],["sac","Sac à dos"],["cape","Cape"],["queue_renard","Queue Kitsune"],["queue_dino","Queue Dino"],["ailes_chauve","Ailes de chauve-souris"],["queue_licorne","Queue Licorne"],["sacoche","Sacoche"],["parasol","Ombrelle"],["planche","Planche de skate"],["filet","Filet à papillons"],["baluchon","Baluchon"],["queue_requin","Queue Requin"],["queue_rayee","Queue annelée"]],
    pose: [["a","A-stance"],["coucou","Coucou"],["timide","Timide"],["dynamique","Dynamique"],["joyeux","Saut"],["course","En course"],["hanche","Main sur la hanche"],["repos","Appuyée"],["fiere","Mains aux hanches"],["pudique","Pieds en dedans"],["marche","En marche"],["assise","Assise"],["curieuse","Curieuse"],["victoire","Bras en l'air"],["detendue","Détendue"],["offrande","Mains jointes"],["tete_mains","Mains sur la tête"],["penchee","Penchée"],["coup","Coup de pied"],["flamant","Pied levé"],["sage","Mains dans le dos"],["telephone","Au téléphone"],["sac","Sac à la main"],["reverence","Révérence"]],
    timidite: [[.1,"Assurée"],[.45,"Tranquille"],[.85,"Timide"]],
    taille: [[.94,"Petite"],[1,"Moyenne"],[1.06,"Grande"]],
    carrure: [[.9,"Fine"],[1,"Moyenne"],[1.12,"Costaude"]]
  };

  const PALETTES = [
    ["#9DBBC4","#F6CA54","#F09C3C","#82A8C8","#5E7E80"],
    ["#EE989E","#566888","#A69AC2","#E6E2DC","#8E84A4"],
    ["#E8BA52","#F2ECE4","#76A0C4","#C4A888","#82A2BC"],
    ["#7AA27E","#F296B2","#D86A6A","#EAD284","#AA4E5A"],
    ["#8A7EB8","#70C6A0","#F4B49E","#E8C658","#6A6894"],
    ["#ECE6DC","#A46444","#789E90","#628CAE","#CEBC9C"],
    ["#F29A7E","#4E6482","#78B8B0","#F2D478","#645878"]
  ];
  const SKINS = ["#EBB698", "#E8B294", "#EAC0A2", "#C99272", "#BC8264"];

  function randomConfig() {
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const pal = pick(PALETTES);
    return {
      nom: "Aléatoire",
      skin: pick(SKINS),
      expr: pick(OPTIONS.expr)[0],
      eyeCol: "#4A424E",
      hat: pick(OPTIONS.hat.filter(h => h[0] !== "rien"))[0],
      hatMain: pal[0], hatAcc: "#F0EAE0",
      hair: pick(OPTIONS.hair)[0],
      hairCol: pal[1],
      top: pick(OPTIONS.top)[0],
      topCol: pal[2], topAcc: pal[1],
      bottom: pick(OPTIONS.bottom)[0],
      botCol: pal[3], beltCol: pal[0],
      hands: pick(OPTIONS.hands)[0],
      handCol: pal[4],
      back: pick(OPTIONS.back)[0],
      pose: pick(OPTIONS.pose)[0],
      shoeMain: pal[2], shoeSole: "#EAE6DE", shoeBot: pal[4], shoeTongue: pal[1], sock: pal[3]
    };
  }



  return { figurine, PRESETS, OPTIONS, randomConfig, SKINS };
})();
