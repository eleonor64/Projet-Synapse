/* ════ Chibi-Toy V9 — Architecture Zéro-Clipping & Haute Précision Anime ════
   Hiérarchie stricte des couches sur la tête :
     1. Tête (R = 0.44) + Visage 512×512 (R = 0.446)
     2. Coque de cheveux + frange en rubans courbes (R = 0.485, s'arrête AU-DESSUS des yeux !)
     3. Chapeau chunky (R = 0.545+, emboîte proprement AU-DESSUS de la frange, zéro traversée !)
   Aucune collision bras/cheveux, membres fins & élégants, sneakers haute définition. */
window.ChibiPieces = (() => {
  const { Builder, mat4 } = ChibiMoteur;

  /* ── Visages 2D Canvas 512×512 haute netteté (zéro pixelisation, dessin anime propre) ── */
  const faceCache = new Map();
  function makeFace(expr, eyeCol = "#8A6E40") {
    const key = expr + "_" + eyeCol;
    if (faceCache.has(key)) return faceCache.get(key);
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 512;
    const g = cv.getContext("2d");
    g.clearRect(0, 0, 512, 512);

    /* Blush rose pêche doux sous les yeux (très anime) */
    for (const cx of [108, 404]) {
      const gr = g.createRadialGradient(cx, 336, 8, cx, 336, 68);
      gr.addColorStop(0, "rgba(244, 134, 148, 0.55)");
      gr.addColorStop(1, "rgba(244, 134, 148, 0)");
      g.fillStyle = gr;
      g.beginPath(); g.arc(cx, 336, 68, 0, Math.PI * 2); g.fill();
    }

    g.lineCap = "round"; g.lineJoin = "round";

    if (expr === "blase") {
      /* Grands yeux demi-clos anime (+35 % plus grands, plus bas & plus écartés comme la réf !) */
      for (const s of [-1, 1]) {
        const cx = 256 + s * 124, cy = 324;
        g.save();
        g.fillStyle = "#FFFDFC";
        g.beginPath();
        g.moveTo(cx - 78, cy - 22);
        g.lineTo(cx + 78, cy - 22);
        g.quadraticCurveTo(cx + 80, cy + 72, cx, cy + 76);
        g.quadraticCurveTo(cx - 80, cy + 72, cx - 78, cy - 22);
        g.closePath();
        g.fill();
        g.clip();

        const ig = g.createLinearGradient(cx, cy - 18, cx, cy + 72);
        ig.addColorStop(0, "#241E22");
        ig.addColorStop(0.45, eyeCol);
        ig.addColorStop(1, "#ECD8AE");
        g.fillStyle = ig;
        g.beginPath(); g.ellipse(cx, cy + 20, 54, 56, 0, 0, Math.PI * 2); g.fill();

        g.fillStyle = "#1E1922";
        g.beginPath(); g.ellipse(cx, cy + 22, 24, 26, 0, 0, Math.PI * 2); g.fill();

        g.fillStyle = "#FFFFFF";
        g.beginPath(); g.arc(cx - 22, cy + 6, 17, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + 20, cy + 44, 8, 0, Math.PI * 2); g.fill();
        g.restore();

        g.fillStyle = "#2A222C";
        g.beginPath();
        g.moveTo(cx - 88, cy - 36);
        g.lineTo(cx + 88, cy - 36);
        g.lineTo(cx + 82, cy - 4);
        g.lineTo(cx - 82, cy - 4);
        g.closePath();
        g.fill();

        g.strokeStyle = "rgba(60, 48, 58, 0.55)";
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(cx - 56, cy + 74);
        g.quadraticCurveTo(cx, cy + 80, cx + 56, cy + 74);
        g.stroke();
      }
      g.strokeStyle = "#5A4046"; g.lineWidth = 8;
      g.beginPath(); g.moveTo(234, 424); g.quadraticCurveTo(256, 418, 278, 424); g.stroke();

    } else if (expr === "xd" || expr === "xd_open") {
      /* Chevrons >_< grands, écartés et bien épais (1.5×) */
      g.strokeStyle = "#2C222E"; g.lineWidth = 28;
      g.beginPath(); g.moveTo(64, 276); g.lineTo(190, 326); g.lineTo(64, 376); g.stroke();
      g.beginPath(); g.moveTo(448, 276); g.lineTo(322, 326); g.lineTo(448, 376); g.stroke();
      if (expr === "xd_open") {
        g.fillStyle = "#F06A7E";
        g.strokeStyle = "#48242C"; g.lineWidth = 9;
        g.beginPath();
        g.moveTo(212, 404);
        g.quadraticCurveTo(256, 394, 300, 404);
        g.quadraticCurveTo(256, 460, 212, 404);
        g.fill(); g.stroke();
      } else {
        g.strokeStyle = "#5E424A"; g.lineWidth = 10;
        g.beginPath();
        g.moveTo(222, 418);
        g.quadraticCurveTo(239, 408, 256, 418);
        g.quadraticCurveTo(273, 408, 290, 418);
        g.stroke();
      }

    } else if (expr === "clos") {
      /* Yeux fermés paisibles plus larges & plus bas */
      g.strokeStyle = "#42323A"; g.lineWidth = 16;
      for (const s of [-1, 1]) {
        const cx = 256 + s * 124;
        g.beginPath();
        g.moveTo(cx - 66, 318);
        g.quadraticCurveTo(cx, 372, cx + 66, 318);
        g.stroke();
        g.lineWidth = 9;
        g.beginPath();
        g.moveTo(cx + s * 62, 328);
        g.lineTo(cx + s * 78, 316);
        g.stroke();
        g.lineWidth = 16;
      }
      g.lineWidth = 9;
      g.beginPath(); g.arc(256, 414, 15, 0.2, Math.PI - 0.2); g.stroke();

    } else if (expr === "surpris") {
      /* Grands yeux ronds blancs O_O bien écartés */
      for (const s of [-1, 1]) {
        const cx = 256 + s * 124, cy = 326;
        g.fillStyle = "#FFFFFF";
        g.strokeStyle = "#36201E"; g.lineWidth = 15;
        g.beginPath(); g.arc(cx, cy, 66, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      g.fillStyle = "#3A2226";
      g.beginPath(); g.arc(256, 422, 16, 0, Math.PI * 2); g.fill();

    } else {
      /* Grands yeux kawaii brillants */
      for (const s of [-1, 1]) {
        const cx = 256 + s * 124, cy = 322;
        g.fillStyle = "#261E2C";
        g.beginPath(); g.ellipse(cx, cy, 58, 70, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = eyeCol;
        g.beginPath(); g.ellipse(cx, cy + 10, 42, 50, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#FFFFFF";
        g.beginPath(); g.arc(cx - 18, cy - 20, 18, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(cx + 16, cy + 20, 9, 0, Math.PI * 2); g.fill();
      }
      g.strokeStyle = "#48343E"; g.lineWidth = 10;
      g.beginPath(); g.arc(256, 418, 18, 0.2, Math.PI - 0.2); g.stroke();
    }

    faceCache.set(key, cv);
    return cv;
  }

  /* ── Helper : Ruban de frange courbe qui suit la surface du crâne (R = 0.485, ZERO CLIPPING !) ── */
  function hairStrand(B, Mhead, th0, th1, yTop, yBot, rTop, rBot, colorHex) {
    /* Construit une mèche plate triangulaire/trapézoïdale incurvée autour de la tête (épaisseur 0.032) */
    const midTh = (th0 + th1) * 0.5;
    const pt = (th, y, r) => Builder.xform([Math.sin(th) * r, y, Math.cos(th) * r], Mhead);
    const aO = pt(th0, yTop, rTop), bO = pt(th1, yTop, rTop), cO = pt(midTh, yBot, rBot);
    const aI = pt(th0, yTop, rTop - 0.032), bI = pt(th1, yTop, rTop - 0.032), cI = pt(midTh, yBot, rBot - 0.025);
    /* Face avant + épaisseur latérale + face arrière */
    B.tri(aO, cO, bO, colorHex);
    B.tri(aI, bI, cI, colorHex);
    B.quad(aO, aI, cI, cO, colorHex);
    B.quad(bO, cO, cI, bI, colorHex);
  }

  /* ── Sneakers MASSIVES A-stance (yaw 11°, vraie boucle carrée creuse blanche □) ── */
  function buildSneaker(B, side, cfg, Mleg) {
    const x0 = side * 0.31, y0 = 0.0;
    const baseM = mat4.mul(Mleg, mat4.trs([x0, y0, 0.06], 0, side * 0.19, 0, [1.08, 1.16, 1.18]));
    const cMain = cfg.shoeMain, cSole = cfg.shoeSole || "#EFECE4", cBot = cfg.shoeBot || cMain, cTongue = cfg.shoeTongue || "#F2C864", cSock = cfg.sock || "#8AA8C0";

    B.lathe(mat4.mul(baseM, mat4.trs([0, 0, 0.05])), [
      [0.18, 0.28, 0.40], [0.10, 0.29, 0.41], [0.05, 0.28, 0.39], [0.005, 0.26, 0.36]
    ], 10, (i, j) => j < 2 ? cSole : cBot, { o: { ao: (x, y) => y < 0.06 ? -0.10 : 0 } });

    B.lathe(mat4.mul(baseM, mat4.trs([0, 0, 0.02])), [
      [0.52, 0.18, 0.22], [0.36, 0.24, 0.30], [0.18, 0.27, 0.37]
    ], 10, cMain);

    B.ico(mat4.mul(baseM, mat4.trs([0, 0.24, 0.24])), 0.21, cMain, { subdiv: 1, scale: [1.18, 0.74, 0.94] });

    for (const s2 of [-1, 1]) {
      B.box(mat4.mul(baseM, mat4.trs([s2 * 0.23, 0.28, 0.04], 0, 0, s2 * -0.14)), 0.055, 0.17, 0.28, cSole);
    }

    B.box(mat4.mul(baseM, mat4.trs([0, 0.49, 0.18], 0.30, 0, 0)), 0.24, 0.30, 0.10, cTongue);

    /* VRAIE boucle carrée creuse blanche □ bien avancée & contrastée face caméra ! */
    const Mb = mat4.mul(baseM, mat4.trs([0, 0.35, 0.345], 0.20, 0, 0));
    B.box(mat4.mul(Mb, mat4.trs([0,  0.092, 0])), 0.26, 0.062, 0.058, "#FFFFFF", { jitter: 0 });
    B.box(mat4.mul(Mb, mat4.trs([0, -0.092, 0])), 0.26, 0.062, 0.058, "#FFFFFF", { jitter: 0 });
    B.box(mat4.mul(Mb, mat4.trs([-0.10, 0, 0])), 0.062, 0.185, 0.058, "#FFFFFF", { jitter: 0 });
    B.box(mat4.mul(Mb, mat4.trs([ 0.10, 0, 0])), 0.062, 0.185, 0.058, "#FFFFFF", { jitter: 0 });
    B.box(mat4.mul(baseM, mat4.trs([0, 0.18, 0.39], 0.46, 0, 0)), 0.22, 0.09, 0.055, "#FFFFFF", { jitter: 0 });

    /* Revers de chaussette plus fin & plus haut (-20 % diamètre) */
    B.lathe(mat4.mul(baseM, mat4.trs([0, 0, -0.02])), [
      [0.74, 0.12, 0.13], [0.64, 0.18, 0.19], [0.54, 0.19, 0.20], [0.48, 0.16, 0.18]
    ], 10, cSock, { o: { ao: (x, y) => y < 0.52 ? -0.10 : 0 } });
  }

  /* ── Chapeaux couche externe (R >= 0.55, posés AU-DESSUS de la frange, ZERO CLIPPING !) ── */
  function buildHat(B, Mhead, cfg) {
    const hat = cfg.hat, c1 = cfg.hatMain, c2 = cfg.hatAcc || "#F4EFE6";
    if (hat === "rien") return;

    if (hat === "lapin") {
      /* Bonnet lapin low-poly + 2 PATCHES BLANCS derrière les croix brunes (signature réf!) + longues oreilles */
      B.ico(mat4.mul(Mhead, mat4.trs([0, 0.32, -0.02])), 0.58, c1, { subdiv: 1, scale: [1.06, 0.78, 1.04], noise: 0.025 });
      B.lathe(mat4.mul(Mhead, mat4.trs([0, 0.17, -0.01])), [
        [0.16, 0.56, 0.54], [0.05, 0.59, 0.56], [-0.02, 0.54, 0.52]
      ], 10, c1);
      for (const s of [-1, 1]) {
        B.ico(mat4.mul(Mhead, mat4.trs([s * 0.42, 0.84, -0.04], -0.05, 0, s * -0.32)), 0.28, c1, { subdiv: 1, scale: [0.88, 1.48, 0.54], noise: 0.03 });
        const Mp = mat4.mul(Mhead, mat4.trs([s * 0.30, 0.26, 0.51], 0, s * 0.36, 0));
        B.ico(Mp, 0.19, "#F6F2EA", { subdiv: 1, scale: [1.05, 1.05, 0.28], o: { jitter: 0.01 } });
        const Mc = mat4.mul(Mhead, mat4.trs([s * 0.31, 0.26, 0.555], 0, s * 0.36, 0));
        B.box(Mc, 0.25, 0.085, 0.05, c2);
        B.box(Mc, 0.085, 0.25, 0.05, c2);
      }
    } else if (hat === "chat") {
      const c3 = cfg.hatBot || "#DF747E";
      B.lathe(mat4.mul(Mhead, mat4.trs([0, 0.17, -0.02])), [
        [0.60, 0.28, 0.26], [0.46, 0.50, 0.48], [0.28, 0.58, 0.55], [0.12, 0.60, 0.57], [-0.02, 0.54, 0.52]
      ], 10, (i, j) => j === 2 ? c2 : (j === 3 ? c3 : c1));
      for (const s of [-1, 1]) {
        B.tube(Mhead, [
          [s * 0.30, 0.54, 0.00, 0.21, 0.14],
          [s * 0.40, 0.84, 0.02, 0.12, 0.08],
          [s * 0.44, 0.96, 0.03, 0.03, 0.03]
        ], 5, c1);
      }
    } else if (hat === "beret") {
      const Mb = mat4.mul(Mhead, mat4.trs([-0.06, 0.40, -0.02], -0.10, 0.06, 0.18));
      B.ico(Mb, 0.58, c1, { subdiv: 1, scale: [1.18, 0.66, 1.12], noise: 0.03 });
      B.lathe(mat4.mul(Mhead, mat4.trs([0, 0.17, -0.01])), [
        [0.14, 0.54, 0.52], [0.00, 0.52, 0.50]
      ], 10, c1);
      B.tube(Mb, [[0, 0.34, 0, 0.038], [0.04, 0.52, 0, 0.020]], 5, c1);
    } else if (hat === "ours") {
      B.ico(mat4.mul(Mhead, mat4.trs([0, 0.34, -0.02])), 0.57, c1, { subdiv: 1, scale: [1.04, 0.88, 1.02], noise: 0.025 });
      for (const s of [-1, 1]) {
        B.ico(mat4.mul(Mhead, mat4.trs([s * 0.44, 0.74, -0.02])), 0.22, c1, { subdiv: 1, noise: 0.02 });
        B.ico(mat4.mul(Mhead, mat4.trs([s * 0.24, 0.44, 0.54])), 0.046, "#342624", { subdiv: 0 });
      }
      B.ico(mat4.mul(Mhead, mat4.trs([0, 0.38, 0.56])), 0.145, c2, { subdiv: 1, scale: [1.22, 0.90, 0.45] });
      B.ico(mat4.mul(Mhead, mat4.trs([0, 0.40, 0.62])), 0.048, "#4E3A34", { subdiv: 0, scale: [1.2, 0.82, 0.7] });
    } else if (hat === "pompon") {
      B.lathe(mat4.mul(Mhead, mat4.trs([0, 0.17, -0.02])), [
        [0.58, 0.22, 0.22], [0.42, 0.49, 0.47], [0.24, 0.57, 0.55], [0.10, 0.60, 0.57], [-0.02, 0.54, 0.52]
      ], 10, (i, j) => j >= 2 ? c2 : c1);
      B.ico(mat4.mul(Mhead, mat4.trs([0, 0.82, -0.02])), 0.23, c1, { subdiv: 1, noise: 0.06 });
    } else if (hat === "champignon") {
      const Mc = mat4.mul(Mhead, mat4.trs([-0.03, 0.32, -0.01], -0.05, 0, 0.14));
      B.lathe(Mc, [
        [0.86, 0.18, 0.18],
        [0.72, 0.52, 0.50],
        [0.46, 0.74, 0.71],
        [0.14, 0.78, 0.74],
        [-0.08, 0.70, 0.68],
        [-0.18, 0.52, 0.50]
      ], 11, (i, j) => j === 4 ? c2 : c1);
      const spots = [
        [ 0.00, 0.56, 0.63, -0.58,  0.00, 0.19],
        [-0.50, 0.26, 0.54, -0.25, -0.68, 0.17],
        [ 0.50, 0.26, 0.54, -0.25,  0.68, 0.17],
        [-0.26, 0.64, -0.34, -0.82, -0.45, 0.15],
        [ 0.26, 0.62, -0.36, -0.78,  0.48, 0.15]
      ];
      for (const [sx, sy, sz, rx, ry, sr] of spots) {
        B.ico(mat4.mul(Mc, mat4.trs([sx, sy, sz], rx, ry, 0)), sr, c2, { subdiv: 1, scale: [1.0, 0.96, 0.26], o: { jitter: 0.01 } });
      }
    } else if (hat === "sorciere") {
      /* Chapeau de sorcière pointu à large bord + ruban doré + pointe recourbée */
      const Mw = mat4.mul(Mhead, mat4.trs([0, 0.24, -0.02], -0.08, 0, 0.06));
      B.lathe(Mw, [[0.06, 0.88, 0.84], [0.00, 0.94, 0.90], [-0.05, 0.86, 0.82]], 16, c1);
      B.tube(Mw, [
        [0, 0.02, 0, 0.50, 0.48], [0, 0.16, 0, 0.46, 0.44],
        [0.04, 0.48, -0.04, 0.30, 0.28], [0.14, 0.82, -0.10, 0.14, 0.13], [0.28, 1.06, -0.16, 0.03, 0.03]
      ], 12, c1);
      B.lathe(Mw, [[0.18, 0.47, 0.45], [0.06, 0.50, 0.48]], 14, c2);
      B.box(mat4.mul(Mw, mat4.trs([0, 0.12, 0.48])), 0.16, 0.14, 0.06, "#F4CF58");
    } else if (hat === "couronne") {
      /* Couronne royale dorée à 6 pointes & gemmes */
      const Mk = mat4.mul(Mhead, mat4.trs([0, 0.28, -0.01], -0.06, 0, 0));
      B.lathe(Mk, [[0.22, 0.42, 0.40], [0.00, 0.38, 0.36]], 12, c1);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const px = Math.sin(a) * 0.39, pz = Math.cos(a) * 0.37;
        B.tube(Mk, [[px, 0.18, pz, 0.08], [px * 1.06, 0.44, pz * 1.06, 0.02]], 5, c1);
        B.ico(mat4.mul(Mk, mat4.trs([px * 1.06, 0.46, pz * 1.06])), 0.048, c2, { subdiv: 0 });
      }
      B.ico(mat4.mul(Mk, mat4.trs([0, 0.12, 0.41])), 0.065, c2, { subdiv: 0, scale: [0.9, 1.2, 0.6] });
    } else if (hat === "casque") {
      /* Casque audio cyber chunky avec arceau & écouteurs lumineux */
      const Ma = mat4.mul(Mhead, mat4.trs([0, 0.04, 0.00]));
      const arch = [];
      for (let i = 0; i <= 10; i++) {
        const t = -1 + (i / 10) * 2, ang = t * Math.PI * 0.46;
        arch.push([Math.sin(ang) * 0.56, Math.cos(ang) * 0.56 + 0.02, 0.00, 0.075, 0.09]);
      }
      B.tube(Ma, arch, 8, c1);
      for (const s of [-1, 1]) {
        B.ico(mat4.mul(Ma, mat4.trs([s * 0.55, 0.02, 0.02])), 0.19, c1, { subdiv: 1, scale: [0.55, 1.15, 1.08] });
        B.ico(mat4.mul(Ma, mat4.trs([s * 0.62, 0.02, 0.02])), 0.12, c2, { subdiv: 1, scale: [0.35, 0.92, 0.92] });
      }
    } else if (hat === "renard") {
      /* Bonnet Kitsune facetté + grandes oreilles pointues bicolores + marquages blancs */
      B.ico(mat4.mul(Mhead, mat4.trs([0, 0.30, -0.02])), 0.57, c1, { subdiv: 1, scale: [1.05, 0.76, 1.03], noise: 0.025 });
      B.lathe(mat4.mul(Mhead, mat4.trs([0, 0.16, -0.01])), [[0.14, 0.56, 0.54], [0.00, 0.58, 0.55]], 10, c2);
      for (const s of [-1, 1]) {
        const Me = mat4.mul(Mhead, mat4.trs([s * 0.40, 0.58, 0.02], -0.05, 0, s * -0.34));
        B.tube(Me, [[0, 0, 0, 0.22, 0.12], [0, 0.26, 0, 0.15, 0.09], [0, 0.50, 0, 0.02, 0.02]], 4, c1);
        B.tube(Me, [[0, 0.24, 0.03, 0.12, 0.07], [0, 0.51, 0.01, 0.022, 0.02]], 4, c2);
        B.ico(mat4.mul(Mhead, mat4.trs([s * 0.20, 0.30, 0.52])), 0.07, c2, { subdiv: 0, scale: [1.1, 0.7, 0.4] });
      }
    } else if (hat === "astro") {
      /* Casque d'astronaute low-poly pastel avec visière panoramique & antenne */
      B.ico(mat4.mul(Mhead, mat4.trs([0, 0.28, -0.02])), 0.62, c1, { subdiv: 1, scale: [1.06, 0.88, 1.05], noise: 0.015 });
      B.lathe(mat4.mul(Mhead, mat4.trs([0, 0.16, 0.04])), [[0.24, 0.58, 0.54], [0.04, 0.60, 0.56]], 10, "#2E354E");
      B.box(mat4.mul(Mhead, mat4.trs([-0.18, 0.32, 0.58], 0, -0.28, 0.15)), 0.14, 0.055, 0.03, "#FFFFFF", { jitter: 0 });
      B.tube(Mhead, [[0, 0.78, -0.02, 0.035], [0, 1.04, -0.02, 0.025]], 5, c2);
      B.ico(mat4.mul(Mhead, mat4.trs([0, 1.08, -0.02])), 0.085, "#FF7A9E", { subdiv: 0 });
    } else if (hat === "cornes") {
      /* Bonnet diablotin pastel à petites cornes courbées facettées */
      B.ico(mat4.mul(Mhead, mat4.trs([0, 0.28, -0.02])), 0.56, c1, { subdiv: 1, scale: [1.05, 0.75, 1.03], noise: 0.025 });
      for (const s of [-1, 1]) {
        B.tube(Mhead, [
          [s * 0.32, 0.50, 0.06, 0.12],
          [s * 0.48, 0.74, 0.08, 0.08],
          [s * 0.42, 0.96, 0.12, 0.02]
        ], 5, c2);
      }
    }
  }

  /* ── Coque de cheveux + Frange en rubans courbes (R = 0.485 : JAMAIS DANS LES YEUX NI DANS LE BONNET !) ── */
  function buildHair(B, Mhead, cfg, time) {
    const style = cfg.hair, c = cfg.hairCol;
    const sway = Math.sin(time * 2.1) * 0.03;

    /* 1. Coque arrière & côtés du crâne (légèrement plus large que la tête R=0.45, sous le chapeau R=0.55) */
    B.ico(mat4.mul(Mhead, mat4.trs([0, 0.05, -0.06])), 0.485, c, { subdiv: 2, scale: [1.05, 0.96, 1.02] });

    /* 2. Bandeau continu de frange (zéro fente de peau en haut du front) + 7 pointes courbes */
    B.lathe(Mhead, [[0.28, 0.495, 0.478], [0.16, 0.506, 0.495]], 16, c, { capTop: false, capBot: false });
    const bangs = [
      [-0.82, -0.44, 0.20, -0.24, 0.502, 0.478], /* mèche latérale gauche (sidelock) */
      [-0.52, -0.22, 0.20,  0.04, 0.508, 0.496],
      [-0.30, -0.02, 0.20,  0.06, 0.512, 0.502],
      [-0.12,  0.12, 0.20,  0.04, 0.514, 0.504], /* mèche centrale */
      [ 0.02,  0.30, 0.20,  0.06, 0.512, 0.502],
      [ 0.22,  0.52, 0.20,  0.04, 0.508, 0.496],
      [ 0.44,  0.82, 0.20, -0.24, 0.502, 0.478]  /* mèche latérale droite (sidelock) */
    ];
    for (const [t0, t1, yt, yb, rt, rb] of bangs) {
      hairStrand(B, Mhead, t0, t1, yt, yb, rt, rb, c);
    }

    /* 3. Coiffures arrière / côtés (positions garanties SANS collision avec les bras/chignons) */
    if (style === "couettes") {
      /* Gauche : 3 mèches effilées en éventail vers l'extérieur (derrière le bras gauche) */
      B.tube(Mhead, [[-0.46, 0.06, -0.08, 0.13, 0.11], [-0.74 + sway, -0.34, -0.14, 0.17, 0.12], [-1.06 + sway * 1.5, -0.84, -0.16, 0.15, 0.10], [-1.24 + sway * 1.8, -1.04, -0.16, 0.025, 0.025]], 6, c);
      B.tube(Mhead, [[-0.48, 0.02, -0.02, 0.10, 0.08], [-0.68 + sway, -0.44, -0.08, 0.12, 0.09], [-0.88 + sway * 1.3, -0.88, -0.10, 0.02, 0.02]], 5, c);
      B.tube(Mhead, [[-0.44, 0.00, -0.16, 0.10, 0.08], [-0.84 + sway, -0.48, -0.20, 0.11, 0.08], [-1.10 + sway * 1.4, -0.76, -0.22, 0.02, 0.02]], 5, c);
      /* Droite : ramenée près de l'épaule (derrière le bras droit levé -> ZÉRO COLLISION !) */
      B.tube(Mhead, [[0.44, 0.06, -0.06, 0.13, 0.11], [0.50 + sway, -0.34, -0.04, 0.16, 0.12], [0.52 + sway * 1.3, -0.82, -0.04, 0.14, 0.10], [0.48 + sway * 1.5, -1.02, -0.04, 0.025, 0.025]], 6, c);
      B.tube(Mhead, [[0.46, 0.02, 0.00, 0.09, 0.08], [0.44 + sway, -0.42, 0.02, 0.11, 0.08], [0.40 + sway, -0.74, 0.02, 0.02, 0.02]], 5, c);
    } else if (style === "tresses") {
      for (const s of [-1, 1]) {
        for (let k = 0; k < 6; k++) {
          const wave = Math.sin(k * 1.1) * 0.022;
          const x = s * (0.44 + wave - k * 0.012) + sway * k * 0.12;
          const y = 0.00 - k * 0.14;
          const z = 0.08 + k * 0.024;
          B.ico(mat4.mul(Mhead, mat4.trs([x, y, z])), 0.108 - k * 0.006, c, { subdiv: 0, scale: [1.0, 1.14, 0.90] });
        }
      }
    } else if (style === "macarons") {
      /* Chignons placés proprement sur les côtés-arrière (z=-0.08) + 2 fines mèches encadrant les joues */
      const mr = cfg.macaronR || 0.22;
      for (const s of [-1, 1]) {
        B.ico(mat4.mul(Mhead, mat4.trs([s * 0.58, -0.10, -0.08])), mr, c, { subdiv: 2, noise: 0.025 });
        B.tube(Mhead, [
          [s * 0.44,  0.08, 0.14, 0.055, 0.045],
          [s * 0.47, -0.14, 0.16, 0.052, 0.042],
          [s * 0.44, -0.36, 0.15, 0.018, 0.018]
        ], 5, c);
      }
    } else if (style === "carre") {
      for (const s of [-1, 1]) {
        B.tube(Mhead, [
          [s * 0.46, 0.10, -0.02, 0.11, 0.14],
          [s * 0.49, -0.18, -0.02, 0.13, 0.16],
          [s * 0.42, -0.34, 0.02, 0.055, 0.085]
        ], 6, c);
      }
    } else if (style === "queue") {
      /* Queue de cheval haute dynamique dans le dos */
      B.ico(mat4.mul(Mhead, mat4.trs([0, 0.16, -0.52])), 0.11, cfg.hatAcc || "#F2ECE0", { subdiv: 1 });
      B.tube(Mhead, [
        [0, 0.16, -0.52, 0.13, 0.12],
        [sway * 1.4, -0.12, -0.68, 0.20, 0.16],
        [sway * 2.2, -0.56, -0.74, 0.18, 0.14],
        [sway * 2.8, -0.98, -0.68, 0.03, 0.03]
      ], 7, c);
    } else if (style === "long") {
      /* Cheveux longs ondulés tombant dans le dos (3 nappes fluides) */
      for (const ox of [-0.26, 0, 0.26]) {
        B.tube(Mhead, [
          [ox, 0.06, -0.38, 0.18, 0.12],
          [ox * 1.15 + sway, -0.36, -0.44, 0.21, 0.13],
          [ox * 1.25 + sway * 1.6, -0.86, -0.46, 0.19, 0.11],
          [ox * 1.2 + sway * 2.0, -1.16, -0.42, 0.04, 0.03]
        ], 6, c);
      }
    }
  }

  /* ── Accessoire dorsal procédural (Ailes, Sac à dos, Cape) ── */
  function buildBackAcc(B, Mbust, cfg, time) {
    const back = cfg.back || "rien";
    const c1 = cfg.hatMain || "#8A7EB8", c2 = cfg.hatAcc || "#F4EFE6";
    const flap = Math.sin(time * 3.0) * 0.12;
    if (back === "ailes") {
      for (const s of [-1, 1]) {
        const Mw = mat4.mul(Mbust, mat4.trs([s * 0.14, 0.36, -0.22], 0.12, s * (-0.35 + flap), s * 0.22));
        B.ico(mat4.mul(Mw, mat4.trs([s * 0.32, 0.16, 0])), 0.28, c2, { subdiv: 1, scale: [1.55, 0.72, 0.18] });
        B.ico(mat4.mul(Mw, mat4.trs([s * 0.26, -0.10, 0.01])), 0.20, c1, { subdiv: 1, scale: [1.35, 0.60, 0.16] });
      }
    } else if (back === "sac") {
      const Ms = mat4.mul(Mbust, mat4.trs([0, 0.30, -0.28]));
      B.ico(Ms, 0.28, c1, { subdiv: 1, scale: [1.05, 1.18, 0.68] });
      B.box(mat4.mul(Ms, mat4.trs([0, -0.08, -0.16])), 0.32, 0.20, 0.10, c2);
      B.box(mat4.mul(Ms, mat4.trs([0, 0.04, -0.20])), 0.10, 0.08, 0.06, "#F4CF58");
    } else if (back === "cape") {
      const sway = Math.sin(time * 2.2) * 0.06;
      B.lathe(mat4.mul(Mbust, mat4.trs([0, 0.56, -0.16], 0.22 + sway, 0, 0)), [
        [0.00, 0.26, 0.10], [-0.32, 0.44, 0.14], [-0.74, 0.60, 0.18]
      ], 10, c1, { capTop: false, capBot: false });
      B.ico(mat4.mul(Mbust, mat4.trs([0, 0.56, 0.16])), 0.075, "#F4CF58", { subdiv: 0 });
    } else if (back === "queue_renard") {
      const wag = Math.sin(time * 2.8) * 0.10;
      const Mt = mat4.mul(Mbust, mat4.trs([0, 0.02, -0.18], 0, wag, 0));
      B.tube(Mt, [[0, 0, 0, 0.10], [0.16, 0.12, -0.34, 0.22], [0.24, 0.34, -0.58, 0.19]], 7, c1);
      B.tube(Mt, [[0.24, 0.34, -0.58, 0.19], [0.28, 0.54, -0.72, 0.03]], 7, c2);
    }
  }

  /* ── Assemblage complet ── */
  function buildCharacter(cfg, time = 0) {
    const B = new Builder();
    const skin = cfg.skin || "#FAE0C8";
    const breath = Math.sin(time * 2.4) * 0.018;
    const Mroot = mat4.trs([0, 0, 0]);
    const Mbust = mat4.trs([0, 1.40 + breath, 0]);
    const Mhead = mat4.trs([0, 2.18 + breath * 1.4, 0.02], Math.sin(time * 1.4) * 0.02, Math.sin(time * 0.9) * 0.03, 0);

    /* 1. Jambes PLUS LONGUES en A-stance léger (+18 % écartement) + cœur rose net sur le genou */
    for (const s of [-1, 1]) {
      B.tube(Mroot, [
        [s * 0.145, 1.42, 0.00, 0.098, 0.095],
        [s * 0.225, 1.06, 0.015, 0.086, 0.084],
        [s * 0.305, 0.68, 0.025, 0.080, 0.078]
      ], 8, skin, { o: { ao: (x, y) => y > 1.30 ? -0.07 : (y < 0.78 ? -0.06 : 0) } });
      if (s === 1) {
        B.box(mat4.trs([0.225, 1.02, 0.102], 0, 0, 0.78), 0.052, 0.052, 0.014, "#F69EB2", { jitter: 0 });
      }
      buildSneaker(B, s, cfg, Mroot);
    }

    /* 2. Torse minuscule & délicat + petit cou fin avec AO sous le menton */
    B.lathe(Mbust, [
      [0.48, 0.084, 0.080],
      [0.37, 0.180, 0.135],
      [0.16, 0.140, 0.120],
      [-0.04, 0.210, 0.160]
    ], 8, skin, { o: { ao: (x, y) => y > 1.54 ? -0.14 : 0 } });

    if (cfg.top === "robe") {
      B.lathe(Mbust, [
        [0.40, 0.180, 0.145],
        [0.18, 0.225, 0.185],
        [-0.06, 0.36, 0.29],
        [-0.28, 0.46, 0.37]
      ], 10, cfg.topCol, { o: { ao: (x, y) => y < 0.96 ? -0.08 : 0 } });
      if (cfg.collar) {
        B.lathe(Mbust, [[0.42, 0.155, 0.130], [0.35, 0.205, 0.168]], 10, cfg.topAcc || "#FAF8F4");
      }
    } else {
      if (cfg.bottom === "jupe") {
        B.lathe(Mbust, [
          [0.08, 0.195, 0.165], [-0.08, 0.30, 0.24], [-0.24, 0.38, 0.31]
        ], 10, cfg.botCol, { o: { ao: (x, y) => y < 0.98 ? -0.08 : 0 } });
      } else {
        B.lathe(Mbust, [[0.08, 0.205, 0.165], [-0.10, 0.24, 0.195]], 10, cfg.botCol);
        for (const s of [-1, 1]) {
          B.tube(Mbust, [[s * 0.145, -0.02, 0.00, 0.132], [s * 0.178, -0.22, 0.008, 0.142]], 8, cfg.botCol);
        }
      }
      B.lathe(Mbust, [[0.10, 0.22, 0.175], [0.02, 0.225, 0.18]], 10, cfg.beltCol || "#D88278");
      B.box(mat4.mul(Mbust, mat4.trs([0, 0.06, 0.195])), 0.13, 0.095, 0.045, "#FAF8F4");

      if (cfg.top === "hoodie") {
        B.lathe(Mbust, [[0.42, 0.225, 0.185], [0.24, 0.265, 0.225], [0.08, 0.255, 0.215]], 10, cfg.topCol);
        B.ico(mat4.mul(Mbust, mat4.trs([0, 0.40, -0.18])), 0.18, cfg.topCol, { subdiv: 1, scale: [1.2, 0.85, 0.8] });
        for (const s of [-1, 1]) B.box(mat4.mul(Mbust, mat4.trs([s * 0.06, 0.30, 0.22])), 0.028, 0.13, 0.025, "#FAF8F4");
      } else {
        B.lathe(Mbust, [[0.40, 0.205, 0.165], [0.26, 0.195, 0.165], [0.15, 0.185, 0.155]], 9, cfg.topCol);
        B.box(mat4.mul(Mbust, mat4.trs([0, 0.27, 0.175])), 0.12, 0.08, 0.04, cfg.topAcc || "#E08860");
      }
    }

    /* 3. Bras fins articulés (zéro collision avec couettes/cheveux !) */
    const pose = cfg.pose || "a";
    const armCol = cfg.top === "hoodie" ? cfg.topCol : skin;
    for (const s of [-1, 1]) {
      let pts;
      if (pose === "coucou" && s === 1) {
        /* Bras droit bien avancé & écarté (z=0.28 devant la couette droite -> ZÉRO COLLISION !) */
        pts = [[0.18, 0.36, 0.02, 0.058], [0.48, 0.36, 0.14, 0.054], [0.76, 0.56, 0.26, 0.050]];
      } else if (pose === "coucou" && s === -1) {
        pts = [[-0.18, 0.36, 0.02, 0.058], [-0.36, 0.14, 0.10, 0.054], [-0.46, -0.16, 0.18, 0.050]];
      } else if (pose === "timide") {
        pts = s === -1
          ? [[-0.18, 0.36, 0.02, 0.058], [-0.34, 0.22, 0.16, 0.054], [-0.20, 0.32, 0.32, 0.050]]
          : [[ 0.18, 0.36, 0.02, 0.058], [ 0.34, 0.16, 0.16, 0.054], [ 0.20, 0.22, 0.34, 0.050]];
      } else if (pose === "dynamique") {
        pts = [[s * 0.18, 0.36, 0.02, 0.058], [s * 0.44, 0.22, 0.08, 0.054], [s * 0.28, 0.10, 0.20, 0.050]];
      } else if (pose === "joyeux") {
        pts = [[s * 0.18, 0.36, 0.02, 0.058], [s * 0.40, 0.24, 0.14, 0.054], [s * 0.44, 0.26, 0.32, 0.050]];
      } else {
        const spread = cfg.hands === "moufles" ? 0.66 : 0.56;
        pts = [[s * 0.18, 0.36, 0.02, 0.058], [s * (spread * 0.72), 0.12, 0.06, 0.054], [s * spread, -0.15, 0.12, 0.050]];
      }
      B.tube(Mbust, pts, 6, armCol);
      const end = pts[pts.length - 1];
      if (cfg.hands === "moufles") {
        const mr = pose === "timide" ? 0.175 : 0.235;
        const scY = pose === "a" ? 1.38 : 1.26;
        B.ico(mat4.mul(Mbust, mat4.trs([end[0], end[1], end[2]])), mr, cfg.handCol || cfg.hatMain, { subdiv: 1, scale: [0.94, scY, 0.88], noise: 0.04 });
        B.ico(mat4.mul(Mbust, mat4.trs([end[0] - s * mr * 0.76, end[1] + mr * 0.28, end[2] + 0.08])), mr * 0.48, cfg.handCol || cfg.hatMain, { subdiv: 0, scale: [0.85, 1.22, 0.85] });
      } else if (cfg.hands === "gants") {
        B.ico(mat4.mul(Mbust, mat4.trs([end[0], end[1], end[2]])), 0.145, cfg.handCol || cfg.hatMain, { subdiv: 1, scale: [0.94, 1.24, 0.88], noise: 0.035 });
        B.ico(mat4.mul(Mbust, mat4.trs([end[0] - s * 0.10, end[1] + 0.05, end[2] + 0.05])), 0.062, cfg.handCol || cfg.hatMain, { subdiv: 0 });
      } else {
        B.ico(mat4.mul(Mbust, mat4.trs([end[0], end[1], end[2]])), 0.066, skin, { subdiv: 1, scale: [0.85, 1.30, 0.68] });
      }
    }

    /* 4. Accessoire dos + Tête anime chibi */
    buildBackAcc(B, Mbust, cfg, time);
    B.lathe(Mhead, [
      [0.41, 0.18, 0.17],
      [0.31, 0.42, 0.39],
      [0.08, 0.47, 0.43],
      [-0.16, 0.45, 0.41],
      [-0.31, 0.34, 0.31],
      [-0.40, 0.17, 0.16]
    ], 14, skin, { o: { jitter: 0.006 } });
    B.facePatch(Mhead, 0.476, 0.424, 0.440, skin);
    buildHair(B, Mhead, cfg, time);
    buildHat(B, Mhead, cfg);

    return { builder: B, faceCanvas: makeFace(cfg.expr || "blase", cfg.eyeCol || "#8A6E40") };
  }

  /* ── 6 Presets calibrés sur la référence ── */
  const PRESETS = [
    {
      nom: "Lapin Street", skin: "#F8DEC6", expr: "blase", eyeCol: "#9A7A42",
      hat: "lapin", hatMain: "#9DBBC4", hatAcc: "#72584A",
      hair: "couettes", hairCol: "#F6CA54",
      top: "crop", topCol: "#445256", topAcc: "#EC8850", bottom: "short", botCol: "#82A8C8", beltCol: "#D87868",
      hands: "moufles", handCol: "#5E7E80", pose: "coucou",
      shoeMain: "#F09C3C", shoeSole: "#EAECE6", shoeBot: "#6C988E", shoeTongue: "#F4C85E", sock: "#82A8C2"
    },
    {
      nom: "Chaton >_<", skin: "#F7DCC4", expr: "xd", eyeCol: "#3E3444",
      hat: "chat", hatMain: "#EE989E", hatAcc: "#F5EFE8", hatBot: "#DF747E",
      hair: "carre", hairCol: "#566888",
      top: "crop", topCol: "#96A2B8", topAcc: "#E88E94", bottom: "short", botCol: "#7E8AA4", beltCol: "#B8A4C8",
      hands: "moufles", handCol: "#8E84A4", pose: "timide",
      shoeMain: "#E6E2DC", shoeSole: "#A69AC2", shoeBot: "#887CA8", shoeTongue: "#E2C6D2", sock: "#988EB2"
    },
    {
      nom: "Béret Soleil", skin: "#F9E0CA", expr: "clos", eyeCol: "#483C44",
      hat: "beret", hatMain: "#E8BA52", hatAcc: "#F4EEE2",
      hair: "tresses", hairCol: "#F2ECE4",
      top: "robe", topCol: "#82A2BC", topAcc: "#F4EEE2", bottom: "short", botCol: "#82A2BC",
      hands: "nues", handCol: "#F9E0CA", pose: "a",
      shoeMain: "#76A0C4", shoeSole: "#E8E2DA", shoeBot: "#B49078", shoeTongue: "#ECE4D4", sock: "#C4A888"
    },
    {
      nom: "Ourson Rose", skin: "#F9DEC8", expr: "xd", eyeCol: "#443440",
      hat: "ours", hatMain: "#7AA27E", hatAcc: "#EEE2CE",
      hair: "macarons", hairCol: "#F296B2", macaronR: 0.22,
      top: "crop", topCol: "#AA4E5A", topAcc: "#F0C860", bottom: "jupe", botCol: "#E6D49C", beltCol: "#D4A060",
      hands: "nues", handCol: "#F9DEC8", pose: "dynamique",
      shoeMain: "#D86A6A", shoeSole: "#EEE6DC", shoeBot: "#8A6E68", shoeTongue: "#EFE4D4", sock: "#C8A498"
    },
    {
      nom: "Neige O_O", skin: "#BC8264", expr: "surpris", eyeCol: "#2E2226",
      hat: "pompon", hatMain: "#ECE6DC", hatAcc: "#CEBC9C",
      hair: "macarons", hairCol: "#A46444", macaronR: 0.19,
      top: "hoodie", topCol: "#789E90", topAcc: "#F0EAE0", bottom: "short", botCol: "#E4DCCE", beltCol: "#C4B094",
      hands: "gants", handCol: "#688E84", pose: "joyeux",
      shoeMain: "#628CAE", shoeSole: "#E8E2DA", shoeBot: "#6C8C7E", shoeTongue: "#E6C468", sock: "#98B8C8"
    },
    {
      nom: "Champi Menthe", skin: "#F8DEC6", expr: "blase", eyeCol: "#584E70",
      hat: "champignon", hatMain: "#8A7EB8", hatAcc: "#F2ECE0",
      hair: "carre", hairCol: "#70C6A0",
      top: "robe", topCol: "#F4B49E", topAcc: "#FAF6EE", collar: true, bottom: "short", botCol: "#F4B49E",
      hands: "moufles", handCol: "#6A6894", pose: "a", back: "rien",
      shoeMain: "#E8C658", shoeSole: "#E8E4DA", shoeBot: "#7E78A4", shoeTongue: "#9E94C4", sock: "#9E94C4"
    },
    {
      nom: "Sorcière Étoile", skin: "#F9E2CE", expr: "kawaii", eyeCol: "#6E52A8",
      hat: "sorciere", hatMain: "#4A446E", hatAcc: "#F2CA5A",
      hair: "long", hairCol: "#E8A6C4",
      top: "robe", topCol: "#5C5488", topAcc: "#F4D478", bottom: "jupe", botCol: "#4A446E",
      hands: "nues", handCol: "#F9E2CE", pose: "coucou", back: "cape",
      shoeMain: "#524A7A", shoeSole: "#F0EAE0", shoeBot: "#3A3458", shoeTongue: "#F2CA5A", sock: "#C6B6E4"
    },
    {
      nom: "Cyber Beat", skin: "#EAC0A2", expr: "blase", eyeCol: "#32A8B8",
      hat: "casque", hatMain: "#384258", hatAcc: "#52E2D8",
      hair: "queue", hairCol: "#3A4E74",
      top: "hoodie", topCol: "#445472", topAcc: "#52E2D8", bottom: "short", botCol: "#2E384C", beltCol: "#52E2D8",
      hands: "gants", handCol: "#384258", pose: "dynamique", back: "sac",
      shoeMain: "#48C8C4", shoeSole: "#ECEAE6", shoeBot: "#344058", shoeTongue: "#F6D458", sock: "#3A4864"
    },
    {
      nom: "Fée Royale", skin: "#F9E0CA", expr: "kawaii", eyeCol: "#D87A96",
      hat: "couronne", hatMain: "#F4CC58", hatAcc: "#EC6E94",
      hair: "couettes", hairCol: "#F6E2A2",
      top: "robe", topCol: "#F4B4CC", topAcc: "#FFF8F0", bottom: "jupe", botCol: "#F4B4CC",
      hands: "nues", handCol: "#F9E0CA", pose: "joyeux", back: "ailes",
      shoeMain: "#F098B4", shoeSole: "#FFF8F2", shoeBot: "#C67E9A", shoeTongue: "#F4CC58", sock: "#F8DCE6"
    },
    {
      nom: "Kitsune Renard", skin: "#F8DEC6", expr: "clos", eyeCol: "#8C4838",
      hat: "renard", hatMain: "#E07850", hatAcc: "#FAF4EA",
      hair: "carre", hairCol: "#362C3A",
      top: "robe", topCol: "#FAF2E6", topAcc: "#D85848", collar: true, bottom: "jupe", botCol: "#D85848",
      hands: "moufles", handCol: "#E07850", pose: "timide", back: "queue_renard",
      shoeMain: "#D85848", shoeSole: "#FAF4EA", shoeBot: "#5E4648", shoeTongue: "#FAF4EA", sock: "#FAF2E6"
    },
    {
      nom: "Astro Pastel", skin: "#EAC0A2", expr: "surpris", eyeCol: "#3A5478",
      hat: "astro", hatMain: "#DCE8F4", hatAcc: "#8AA8CC",
      hair: "macarons", hairCol: "#7CA2D4", macaronR: 0.19,
      top: "hoodie", topCol: "#EAEFF6", topAcc: "#6E92C4", bottom: "short", botCol: "#7898C4", beltCol: "#FF86A8",
      hands: "gants", handCol: "#7898C4", pose: "coucou", back: "sac",
      shoeMain: "#7898C4", shoeSole: "#F8FAFC", shoeBot: "#485E84", shoeTongue: "#FF98B4", sock: "#DCE8F4"
    },
    {
      nom: "Diablotin Lilas", skin: "#F9DEC8", expr: "xd", eyeCol: "#6A4C8C",
      hat: "cornes", hatMain: "#645888", hatAcc: "#F6D8E8",
      hair: "couettes", hairCol: "#E4B2D8",
      top: "crop", topCol: "#524874", topAcc: "#F49EB8", bottom: "jupe", botCol: "#8C7CB4", beltCol: "#F49EB8",
      hands: "moufles", handCol: "#645888", pose: "dynamique", back: "ailes",
      shoeMain: "#645888", shoeSole: "#F4EEF8", shoeBot: "#42385E", shoeTongue: "#F6D8E8", sock: "#C8BCE4"
    }
  ];

  const OPTIONS = {
    hat: [["lapin","Lapin"],["chat","Chat"],["beret","Béret"],["ours","Ourson"],["pompon","Pompon"],["champignon","Champi"],["renard","Kitsune"],["astro","Astronaute"],["cornes","Cornes"],["sorciere","Sorcière"],["couronne","Couronne"],["casque","Casque"],["rien","Aucun"]],
    hair: [["couettes","Couettes"],["carre","Carré"],["tresses","Tresses"],["macarons","Macarons"],["queue","Queue haute"],["long","Long ondulé"]],
    expr: [["blase","Blasé"],["xd",">_<"],["xd_open",">_< Ouvert"],["clos","Paisible"],["surpris","O_O"],["kawaii","Brillant"]],
    top: [["crop","Crop-top"],["hoodie","Hoodie"],["robe","Robe trapèze"]],
    bottom: [["short","Mini-short"],["jupe","Mini-jupe"]],
    hands: [["moufles","Moufles"],["gants","Gants"],["nues","Mains fines"]],
    back: [["rien","Aucun"],["ailes","Ailes"],["sac","Sac à dos"],["cape","Cape"],["queue_renard","Queue Kitsune"]],
    pose: [["a","A-stance"],["coucou","Coucou"],["timide","Timide"],["dynamique","Dynamique"],["joyeux","Joyeux"]]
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
  const SKINS = ["#F9E0CA", "#F8DEC6", "#EAC0A2", "#C99272", "#BC8264"];

  function randomConfig() {
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const pal = pick(PALETTES);
    return {
      nom: "Aléatoire",
      skin: pick(SKINS),
      expr: pick(OPTIONS.expr)[0],
      eyeCol: "#4A424E",
      hat: pick(OPTIONS.hat.slice(0, 12))[0],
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

  return { buildCharacter, PRESETS, OPTIONS, randomConfig, SKINS };
})();
