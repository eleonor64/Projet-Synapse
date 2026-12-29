/* ════ Monde Procédural V2 — Générateurs d'Architecture & Nature Stylisés ════
   Architecture hand-painted (tuiles, ardoises, pierres, colombages, marbre, props & lianes)
   Arbres & Buissons en Foliage Cards alpha-cutout + dégradé vertical (réf 12-15)
   Rochers facettés multi-dalles avec edge-highlight + mousse (réf 16) */
window.MondeGenerateurs = (() => {
  const { Builder, mat4, rng } = MondeMoteur;
  const TAU = Math.PI * 2;
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const range = (r, a, b) => a + r() * (b - a);

  /* ── Helpers architecturaux riches ── */

  /* Fenêtre encadrée + vitre lumineuse + volets ouverts + jardinière optionnelle */
  function addWindow(B, M, w, h, frameCol, o = {}) {
    const glass = o.glass || "#FFE296";
    const shutter = o.shutter || null;
    /* Cadre bois/pierre */
    B.box(M, w + 0.14, h + 0.14, 0.10, frameCol, { mat: "wood" });
    /* Appui de fenêtre saillant */
    B.box(mat4.mul(M, mat4.trs([0, -h/2 - 0.08, 0.07])), w + 0.24, 0.08, 0.18, o.sillCol || frameCol, { mat: o.sillMat || "stone" });
    /* Vitre lumineuse (emissive) */
    B.box(mat4.mul(M, mat4.trs([0, 0, 0.03])), w, h, 0.06, glass, { mat: "emissive", jitter: 0.01 });
    /* Croisillons */
    B.box(mat4.mul(M, mat4.trs([0, 0, 0.06])), 0.045, h, 0.04, frameCol, { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, 0, 0.06])), w, 0.045, 0.04, frameCol, { mat: "wood" });
    /* Volets ouverts en angle */
    if (shutter) {
      for (const s of [-1, 1]) {
        const sw = w * 0.46;
        B.box(mat4.mul(M, mat4.trs([s*(w/2 + sw/2 + 0.04), 0, 0.09], 0, -s * 0.28, 0)), sw, h + 0.02, 0.05, shutter, { mat: "wood" });
      }
    }
    /* Jardinière fleurie sous la fenêtre */
    if (o.flowers) {
      const fM = mat4.mul(M, mat4.trs([0, -h/2 - 0.16, 0.14]));
      B.box(fM, w + 0.10, 0.14, 0.16, "#8A5638", { mat: "wood" });
      B.card(mat4.mul(fM, mat4.trs([0, 0.16, 0.02])), w * 0.95, 0.34, "leaf_bush", "#366E3A", "#78C054");
      for (let i = -1; i <= 1; i++) {
        B.ico(mat4.mul(fM, mat4.trs([i * w * 0.26, 0.17, 0.05])), 0.065, o.flowers, { subdiv: 0, noise: 0.1 });
      }
    }
  }

  /* Toit 2 pans stylisé avec planches de rive, poutre faîtière, débords & lucarne optionnelle */
  function addPitchedRoof(B, M, w, roofH, d, roofCol, roofMat, trimCol, gableCol, gableMat, o = {}) {
    /* Volume principal du toit (pignons en gableMat, pentes en roofMat) */
    B.prism(M, w, roofH, d, roofCol, { mat: roofMat, sideCol: gableCol, sideMat: gableMat });
    /* Deux pans de toiture en léger relief (débordants et épais, style réf 01-03) */
    const halfW = w / 2, slopeLen = Math.hypot(halfW, roofH) + 0.22;
    const slopeAng = Math.atan2(roofH, halfW);
    for (const s of [-1, 1]) {
      const px = s * (halfW * 0.5 + 0.05), py = roofH * 0.5 + 0.05;
      B.box(mat4.mul(M, mat4.trs([px, py, 0], 0, 0, -s * slopeAng)), slopeLen, 0.13, d + 0.26, roofCol, { mat: roofMat });
      /* Planches de rive avant/arrière */
      for (const sz of [-1, 1]) {
        B.box(mat4.mul(M, mat4.trs([px, py - 0.04, sz * (d/2 + 0.14)], 0, 0, -s * slopeAng)), slopeLen + 0.04, 0.16, 0.08, trimCol, { mat: "wood" });
      }
    }
    /* Poutre faîtière + embouts saillants */
    B.box(mat4.mul(M, mat4.trs([0, roofH + 0.08, 0])), 0.18, 0.18, d + 0.44, trimCol, { mat: "wood" });
    /* Lucarne (dormer) sur le pan avant/côté (comme réf 01 & 10) */
    if (o.dormer) {
      const dSide = o.dormerSide || 1;
      const dM = mat4.mul(M, mat4.trs([dSide * halfW * 0.44, roofH * 0.46, 0], 0, dSide * Math.PI/2, 0));
      B.box(dM, 0.72, 0.64, 0.68, gableCol, { mat: gableMat });
      B.prism(mat4.mul(dM, mat4.trs([0, 0.32, 0])), 0.92, 0.44, 0.84, roofCol, { mat: roofMat, sideCol: gableCol, sideMat: gableMat });
      addWindow(B, mat4.mul(dM, mat4.trs([0, 0.02, 0.34])), 0.36, 0.38, trimCol);
    }
  }

  /* Tonneau bois cerclé fer */
  function addBarrel(B, M, scale = 1) {
    const Ms = mat4.mul(M, mat4.trs([0, 0, 0], 0, 0, 0, [scale, scale, scale]));
    B.lathe(Ms, [[0,0.17],[0.12,0.22],[0.26,0.24],[0.40,0.22],[0.52,0.17]], 8, "#9C6A42", { mat: "wood" });
    B.cyl(mat4.mul(Ms, mat4.trs([0, 0.12, 0])), 0.23, 0.23, 0.04, 8, "#4A4C52", { mat: "flat" });
    B.cyl(mat4.mul(Ms, mat4.trs([0, 0.37, 0])), 0.23, 0.23, 0.04, 8, "#4A4C52", { mat: "flat" });
    B.cyl(mat4.mul(Ms, mat4.trs([0, 0.50, 0])), 0.16, 0.16, 0.02, 8, "#7E5232", { mat: "wood" });
  }

  /* Caisse bois à renforts */
  function addCrate(B, M, sz = 0.46) {
    B.box(mat4.mul(M, mat4.trs([0, sz/2, 0])), sz, sz, sz, "#B88450", { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, sz/2, 0])), sz + 0.04, 0.07, sz + 0.04, "#7E5432", { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, 0.05, 0])), sz + 0.04, 0.07, sz + 0.04, "#7E5432", { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, sz - 0.05, 0])), sz + 0.04, 0.07, sz + 0.04, "#7E5432", { mat: "wood" });
  }

  /* Touffe de lierre/liane grimpante sur un mur */
  function addWallVines(B, M, w, h, colBot = "#2E6434", colTop = "#74BA50") {
    B.card(mat4.mul(M, mat4.trs([0, h/2, 0.04])), w, h, "leaf_vine", colBot, colTop, Builder.xform([0, h/2, -0.5], M));
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. BÂTIMENTS (6 types — architecture hand-painted + props)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 1A. Maison en bois (cottage colombages, toit tuiles/mousse, lucarne, tonneaux, lierre) */
  function maison_bois(B, M, seed) {
    const r = rng(seed);
    const w = range(r, 2.7, 3.2), d = range(r, 2.3, 2.8), h = range(r, 1.85, 2.2), roofH = range(r, 1.35, 1.65);
    const wall = pick(r, ["#E8DEC8", "#E4D4BA", "#DDD6C4"]);
    const beam = pick(r, ["#68442C", "#5A3B28", "#744C30"]);
    const stone = "#9A968E";
    const roof = pick(r, ["#B8563E", "#729848", "#A44E3A"]);
    const roofMat = roof === "#729848" ? "roof_slate" : "roof_tile";
    const shutter = pick(r, ["#527C5A", "#4A6E82", "#8E4C3E"]);

    /* Soubassement pierre texturé */
    B.box(mat4.mul(M, mat4.trs([0, 0.26, 0])), w + 0.18, 0.52, d + 0.18, stone, { mat: "stone" });
    /* Corps crépi chaud */
    B.box(mat4.mul(M, mat4.trs([0, 0.52 + h/2, 0])), w, h, d, wall, { mat: "plaster" });
    /* Colombages : poteaux d'angle + traverses + croix de Saint-André latérales */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx*(w/2), 0.52 + h/2, sz*(d/2)])), 0.18, h + 0.04, 0.18, beam, { mat: "wood" });
    }
    B.box(mat4.mul(M, mat4.trs([0, 0.52 + h, 0])), w + 0.18, 0.16, d + 0.18, beam, { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, 0.52 + h * 0.48, 0])), w + 0.08, 0.11, d + 0.08, beam, { mat: "wood" });
    /* Jambes de force diagonales en façade */
    for (const sx of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx*(w/2 - 0.34), 0.52 + h * 0.74, d/2 + 0.02], 0, 0, sx * 0.58)), 0.10, 0.75, 0.08, beam, { mat: "wood" });
    }
    /* Toit 2 pans épais + lucarne */
    addPitchedRoof(B, mat4.mul(M, mat4.trs([0, 0.52 + h + 0.04, 0])), w + 0.32, roofH, d + 0.30, roof, roofMat, beam, wall, "plaster", { dormer: true, dormerSide: 1 });
    /* Porche d'entrée couvert + porte bois cloutée + marches pierre */
    B.box(mat4.mul(M, mat4.trs([0, 0.14, d/2 + 0.32])), 1.12, 0.28, 0.56, stone, { mat: "stone" });
    B.box(mat4.mul(M, mat4.trs([0, 0.96, d/2 + 0.04])), 0.70, 1.24, 0.10, "#7E5032", { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, 0.96, d/2 + 0.02])), 0.86, 1.36, 0.08, beam, { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0.20, 0.94, d/2 + 0.11])), 0.08, 0.08, 0.06, "#F0C44C", { mat: "flat" });
    /* Petit auvent au-dessus de la porte */
    B.box(mat4.mul(M, mat4.trs([0, 1.72, d/2 + 0.36], 0.35, 0, 0)), 1.26, 0.10, 0.68, roof, { mat: roofMat });
    for (const sx of [-1, 1]) B.box(mat4.mul(M, mat4.trs([sx*0.52, 0.95, d/2 + 0.54])), 0.10, 1.36, 0.10, beam, { mat: "wood" });
    /* Fenêtres avec volets + fleurs */
    for (const sx of [-1, 1]) {
      addWindow(B, mat4.mul(M, mat4.trs([sx * (w * 0.31), 1.44, d/2 + 0.02])), 0.44, 0.52, beam, { shutter, flowers: "#F07090" });
      addWindow(B, mat4.mul(M, mat4.trs([sx * (w/2 + 0.02), 1.44, 0], 0, sx * Math.PI/2, 0)), 0.52, 0.54, beam, { shutter });
    }
    /* Cheminée pierre adossée */
    const cx = -w * 0.5 - 0.16;
    B.box(mat4.mul(M, mat4.trs([cx, 1.45, -d * 0.18])), 0.54, 2.90, 0.62, stone, { mat: "stone" });
    B.box(mat4.mul(M, mat4.trs([cx, 3.30, -d * 0.18])), 0.42, 0.95, 0.46, stone, { mat: "stone" });
    B.box(mat4.mul(M, mat4.trs([cx, 3.82, -d * 0.18])), 0.56, 0.14, 0.60, "#726F6B", { mat: "stone" });
    /* Props de vie : tonneaux, caisse, lierre grimpant (masqués au LOD2 pour le budget low-poly) */
    if (B.lod < 2) {
      addBarrel(B, mat4.mul(M, mat4.trs([w/2 + 0.28, 0, d/2 - 0.25])), 0.95);
      addBarrel(B, mat4.mul(M, mat4.trs([w/2 + 0.32, 0, d/2 - 0.72])), 0.85);
      addCrate(B, mat4.mul(M, mat4.trs([-w/2 + 0.32, 0, d/2 + 0.38], 0, 0.25, 0)), 0.48);
    }
    addWallVines(B, mat4.mul(M, mat4.trs([w * 0.22, 0.55, d/2 + 0.05])), 0.95, 1.65);
    addWallVines(B, mat4.mul(M, mat4.trs([w/2 + 0.06, 0.60, 0.35], 0, Math.PI/2, 0)), 1.0, 1.55);
  }

  /* 1B. Maison en pierre (chaînages d'angle, annexe, toit ardoise, volets verts, fleurs) */
  function maison_pierre(B, M, seed) {
    const r = rng(seed);
    const w = range(r, 2.8, 3.3), d = range(r, 2.4, 2.9), h = range(r, 2.2, 2.6), roofH = range(r, 1.35, 1.65);
    const wall = pick(r, ["#B8B0A2", "#A8ACB0", "#C0B4A0"]);
    const quoin = "#7E7A72", roof = pick(r, ["#4C5C70", "#5C6874", "#465864"]), wood = "#66442C";
    const shutter = pick(r, ["#527C5E", "#6E4A42", "#4E6882"]);

    B.box(mat4.mul(M, mat4.trs([0, 0.22, 0])), w + 0.16, 0.44, d + 0.16, quoin, { mat: "stone" });
    B.box(mat4.mul(M, mat4.trs([0, h/2 + 0.22, 0])), w, h, d, wall, { mat: "stone" });
    /* Chaînages d'angle sculptés */
    const steps = Math.floor(h / 0.36);
    for (let i = 0; i < steps; i++) {
      const y = 0.42 + i * 0.36, bx = (i % 2 ? 0.30 : 0.18), bz = (i % 2 ? 0.18 : 0.30);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        B.box(mat4.mul(M, mat4.trs([sx*(w/2 - bx/2 + 0.06), y, sz*(d/2 - bz/2 + 0.06)])), bx, 0.30, bz, quoin, { mat: "stone" });
      }
    }
    addPitchedRoof(B, mat4.mul(M, mat4.trs([0, h + 0.22, 0])), w + 0.28, roofH, d + 0.28, roof, "roof_slate", wood, wall, "stone", { dormer: true, dormerSide: -1 });
    /* Annexe latérale en pierre */
    const s = r() > 0.5 ? 1 : -1;
    B.box(mat4.mul(M, mat4.trs([s*(w/2 + 0.58), 0.78, -0.10])), 1.20, 1.56, d * 0.72, wall, { mat: "stone" });
    addPitchedRoof(B, mat4.mul(M, mat4.trs([s*(w/2 + 0.58), 1.56, -0.10], 0, Math.PI/2, 0)), d * 0.76, 0.68, 1.28, roof, "roof_slate", wood, wall, "stone");
    /* Porte cintrée en pierre + escalier */
    B.box(mat4.mul(M, mat4.trs([0, 0.14, d/2 + 0.28])), 1.04, 0.28, 0.48, quoin, { mat: "stone" });
    B.box(mat4.mul(M, mat4.trs([0, 0.94, d/2 + 0.04])), 0.78, 1.32, 0.12, quoin, { mat: "stone" });
    B.box(mat4.mul(M, mat4.trs([0, 0.92, d/2 + 0.07])), 0.62, 1.18, 0.08, wood, { mat: "wood" });
    /* Fenêtres à 2 niveaux */
    for (const sx of [-1, 1]) {
      addWindow(B, mat4.mul(M, mat4.trs([sx * w * 0.30, 1.25, d/2 + 0.02])), 0.44, 0.50, wood, { shutter, flowers: "#F4B844" });
      addWindow(B, mat4.mul(M, mat4.trs([sx * w * 0.24, 2.02, d/2 + 0.02])), 0.40, 0.44, wood, { shutter });
    }
    /* Cheminée + lierre + buisson latéral */
    B.box(mat4.mul(M, mat4.trs([-s * w * 0.24, h + roofH * 0.72, -d * 0.22])), 0.46, 1.35, 0.46, quoin, { mat: "stone" });
    B.box(mat4.mul(M, mat4.trs([-s * w * 0.24, h + roofH * 0.72 + 0.70, -d * 0.22])), 0.58, 0.12, 0.58, "#5A5854", { mat: "stone" });
    addWallVines(B, mat4.mul(M, mat4.trs([-s*(w/2 + 0.05), 0.40, 0.20], 0, -s*Math.PI/2, 0)), 1.15, 1.75);
    B.foliageCluster(mat4.mul(M, mat4.trs([s*(w/2 + 0.55), 0.42, d/2 + 0.10])), 0.42, "leaf_bush", "#2A5A32", "#6EB84E", seed + 9, 8);
  }

  /* 1C. Villa en marbre méditerranéenne (façon réf 02 : stuc/marbre, tuiles terre cuite, colonnade, bougainvillier) */
  function maison_marbre(B, M, seed) {
    const r = rng(seed);
    const w = range(r, 3.1, 3.6), d = range(r, 2.5, 3.0), h = range(r, 2.1, 2.5);
    const marble = "#F6F0E4", trim = "#E4D8C0", terracotta = pick(r, ["#D66444", "#C85A3E", "#DF744E"]);
    const shutter = pick(r, ["#488296", "#588E6C", "#6E829C"]);

    /* Podium en marbre à 2 marches */
    B.box(mat4.mul(M, mat4.trs([0, 0.14, 0])), w + 0.52, 0.28, d + 0.76, trim, { mat: "marble" });
    B.box(mat4.mul(M, mat4.trs([0, 0.34, 0])), w + 0.26, 0.14, d + 0.46, marble, { mat: "marble" });
    /* Corps principal + étage belvédère asymétrique */
    B.box(mat4.mul(M, mat4.trs([0, 0.41 + h/2, -0.14])), w, h, d - 0.28, marble, { mat: "marble" });
    B.box(mat4.mul(M, mat4.trs([0, 0.41 + h + 0.08, -0.14])), w + 0.24, 0.16, d - 0.02, trim, { mat: "marble" });
    /* Toit tuiles méditerranéennes 2 pans doux */
    addPitchedRoof(B, mat4.mul(M, mat4.trs([0, 0.41 + h + 0.16, -0.14])), w + 0.24, 1.05, d - 0.02, terracotta, "roof_tile", "#C8B89E", marble, "marble");
    /* Tour belvédère latérale à gauche ou droite */
    const ts = r() > 0.5 ? 1 : -1;
    B.box(mat4.mul(M, mat4.trs([ts*(w*0.28), 0.41 + h + 0.58, -0.35])), 1.28, 1.16, 1.28, marble, { mat: "marble" });
    B.cyl(mat4.mul(M, mat4.trs([ts*(w*0.28), 0.41 + h + 1.16, -0.35])), 0.02, 1.02, 0.68, 4, terracotta, { mat: "roof_tile", phase: Math.PI/4 });
    addWindow(B, mat4.mul(M, mat4.trs([ts*(w*0.28), 0.41 + h + 0.58, -0.35 + 0.65])), 0.40, 0.48, "#7E5E3E", { shutter });
    /* Colonnade en façade + pergola */
    const nCol = 4;
    for (let i = 0; i < nCol; i++) {
      const cx = -w/2 + 0.22 + (i / (nCol - 1)) * (w - 0.44);
      B.cyl(mat4.mul(M, mat4.trs([cx, 0.41, d/2 + 0.10])), 0.11, 0.13, h - 0.08, 10, marble, { mat: "marble" });
      B.box(mat4.mul(M, mat4.trs([cx, 0.41 + h - 0.04, d/2 + 0.10])), 0.30, 0.10, 0.30, trim, { mat: "marble" });
    }
    B.box(mat4.mul(M, mat4.trs([0, 0.41 + h + 0.04, d/2 + 0.10])), w + 0.24, 0.16, 0.34, trim, { mat: "marble" });
    /* Porte & fenêtres à volets bleu-vert */
    B.box(mat4.mul(M, mat4.trs([0, 1.08, d/2 - 0.26])), 0.78, 1.34, 0.10, "#6E4A2E", { mat: "wood" });
    for (const sx of [-1, 1]) {
      addWindow(B, mat4.mul(M, mat4.trs([sx * w * 0.32, 1.48, d/2 - 0.26])), 0.44, 0.56, "#7E5C3E", { shutter, flowers: "#EE5A8A" });
    }
    /* Bougainvillier grimpant rose-magenta sur la colonne ! */
    B.foliageCluster(mat4.mul(M, mat4.trs([-ts*(w/2 - 0.10), 0.41 + h - 0.15, d/2 + 0.12])), 0.48, "leaf_sakura", "#B8346A", "#FF86B4", seed + 17, 10);
    addWallVines(B, mat4.mul(M, mat4.trs([-ts*(w/2 - 0.10), 0.70, d/2 + 0.18])), 0.65, 1.50, "#2E6A3C", "#68B458");
  }

  /* 1D. Château fort (inspiré de réf 06-chateau-lowpoly-bleu.jpg : donjon central, 4 tours bleues, remparts, socle rocheux, petits arbres) */
  function chateau(B, M, seed) {
    const r = rng(seed);
    const W = range(r, 4.0, 4.5), D = range(r, 3.6, 4.1), wallH = 1.95;
    const stone = pick(r, ["#C6BEB2", "#BCB8B0", "#CEC6B8"]);
    const darkStone = "#8A847C";
    const roof = pick(r, ["#486C94", "#3E5E84", "#547498"]);
    const banner = pick(r, ["#D84646", "#E4A838", "#3B7AD6"]);

    /* Socle rocheux sculpté sous la forteresse */
    B.cyl(mat4.mul(M, mat4.trs([0, 0, 0])), W * 0.74, W * 0.84, 0.52, 8, "#7C7872", { mat: "rock", phase: 0.3 });
    const M0 = mat4.mul(M, mat4.trs([0, 0.48, 0]));

    /* Remparts + chemin de ronde + créneaux */
    B.box(mat4.mul(M0, mat4.trs([0, wallH/2, 0])), W, wallH, D, stone, { mat: "stone" });
    B.box(mat4.mul(M0, mat4.trs([0, wallH + 0.06, 0])), W + 0.18, 0.12, D + 0.18, darkStone, { mat: "stone" });
    for (let x = -W/2 + 0.25; x <= W/2 - 0.25; x += 0.50) {
      B.box(mat4.mul(M0, mat4.trs([x, wallH + 0.22, D/2 + 0.02])), 0.26, 0.24, 0.18, stone, { mat: "stone" });
      B.box(mat4.mul(M0, mat4.trs([x, wallH + 0.22, -D/2 - 0.02])), 0.26, 0.24, 0.18, stone, { mat: "stone" });
    }
    for (let z = -D/2 + 0.25; z <= D/2 - 0.25; z += 0.50) {
      B.box(mat4.mul(M0, mat4.trs([W/2 + 0.02, wallH + 0.22, z])), 0.18, 0.24, 0.26, stone, { mat: "stone" });
      B.box(mat4.mul(M0, mat4.trs([-W/2 - 0.02, wallH + 0.22, z])), 0.18, 0.24, 0.26, stone, { mat: "stone" });
    }

    /* 4 Tours d'angle rondes à mâchicoulis & toits coniques ardoise bleue */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const th = wallH + 1.05 + (sz < 0 ? 0.35 : 0);
      const tM = mat4.mul(M0, mat4.trs([sx * (W/2 + 0.06), 0, sz * (D/2 + 0.06)]));
      B.cyl(tM, 0.56, 0.62, th, 10, stone, { mat: "stone" });
      B.cyl(mat4.mul(tM, mat4.trs([0, th - 0.14, 0])), 0.66, 0.60, 0.20, 10, darkStone, { mat: "stone" });
      B.cyl(mat4.mul(tM, mat4.trs([0, th + 0.04, 0])), 0.02, 0.78, 1.48, 10, roof, { mat: "roof_slate" });
      /* Étendard flottant au sommet */
      B.cyl(mat4.mul(tM, mat4.trs([0, th + 1.46, 0])), 0.02, 0.02, 0.52, 5, "#604834", { mat: "wood" });
      B.box(mat4.mul(tM, mat4.trs([0.22, th + 1.84, 0])), 0.44, 0.20, 0.03, banner, { mat: "flat" });
    }

    /* Grand Donjon central multi-niveaux avec toit ardoise bleue + lucarnes */
    const kW = W * 0.50, kD = D * 0.52, kH = 4.25;
    B.box(mat4.mul(M0, mat4.trs([0, kH/2, -0.15])), kW, kH, kD, stone, { mat: "stone" });
    addPitchedRoof(B, mat4.mul(M0, mat4.trs([0, kH, -0.15])), kW + 0.36, 1.45, kD + 0.36, roof, "roof_slate", "#3A4E66", stone, "stone", { dormer: true, dormerSide: 1 });
    /* 2 tourelles d'échauguette en encorbellement sur le donjon */
    for (const sx of [-1, 1]) {
      const eM = mat4.mul(M0, mat4.trs([sx * (kW/2 + 0.04), kH - 0.95, kD/2 - 0.15]));
      B.cyl(eM, 0.30, 0.22, 1.15, 8, stone, { mat: "stone" });
      B.cyl(mat4.mul(eM, mat4.trs([0, 1.14, 0])), 0.02, 0.38, 0.85, 8, roof, { mat: "roof_slate" });
    }
    /* Fenêtres lumineuses sur le donjon */
    for (const sx of [-0.48, 0, 0.48]) {
      addWindow(B, mat4.mul(M0, mat4.trs([sx, kH - 0.72, kD/2 - 0.14])), 0.28, 0.48, "#4A443E");
      addWindow(B, mat4.mul(M0, mat4.trs([sx, kH - 1.55, kD/2 - 0.14])), 0.26, 0.42, "#4A443E");
    }

    /* Châtelet d'entrée (porte + herse + pont de pierre) */
    B.box(mat4.mul(M0, mat4.trs([0, 1.20, D/2 + 0.28])), 1.48, 2.40, 0.64, darkStone, { mat: "stone" });
    addPitchedRoof(B, mat4.mul(M0, mat4.trs([0, 2.40, D/2 + 0.28])), 1.68, 0.68, 0.82, roof, "roof_slate", "#3A4E66", darkStone, "stone");
    B.box(mat4.mul(M0, mat4.trs([0, 0.68, D/2 + 0.59])), 0.82, 1.28, 0.10, "#4A3222", { mat: "wood" });
    /* Barreaux de herse */
    for (let x = -0.28; x <= 0.28; x += 0.14) {
      B.box(mat4.mul(M0, mat4.trs([x, 0.68, D/2 + 0.64])), 0.03, 1.22, 0.03, "#36383E", { mat: "flat" });
    }
    /* Marches d'accès */
    B.box(mat4.mul(M, mat4.trs([0, 0.22, D/2 + 0.96])), 1.15, 0.44, 0.82, darkStone, { mat: "stone" });
    /* Petits bouquets d'arbres verts autour du socle (comme réf 06 !) */
    for (const [tx, tz, rad] of [[-W/2-0.55, D/2-0.2, 0.44], [W/2+0.55, D/2-0.3, 0.48], [W/2+0.48, -D/2+0.4, 0.42]]) {
      B.cyl(mat4.mul(M, mat4.trs([tx, 0, tz])), 0.06, 0.09, 0.55, 6, "#6A4C36", { mat: "bark" });
      B.foliageCluster(mat4.mul(M, mat4.trs([tx, 0.72, tz])), rad, "leaf_oak", "#2C5E36", "#74BC54", seed + Math.round(tx*10), 8);
    }
  }

  /* 1E. Palais royal (façade marbre, coupoles turquoise & or nervurées, grand escalier, topiaires) */
  function palais(B, M, seed) {
    const r = rng(seed);
    const W = 5.4, D = 2.9, H = 2.45;
    const marble = "#F6F0E4", cream = "#E4D4B4", gold = "#F0C248";
    const domeCol = pick(r, ["#488C98", "#5078A8", "#745E9C"]);

    /* Grand socle & escalier monumental */
    B.box(mat4.mul(M, mat4.trs([0, 0.24, 0])), W + 0.54, 0.48, D + 0.54, cream, { mat: "marble" });
    for (let s = 0; s < 3; s++) {
      B.box(mat4.mul(M, mat4.trs([0, 0.08 + s * 0.14, D/2 + 0.34 + (2-s)*0.24])), 2.35 - s*0.16, 0.14, 0.30, marble, { mat: "marble" });
    }
    /* Corps principal + deux ailes saillantes */
    B.box(mat4.mul(M, mat4.trs([0, 0.48 + H/2, 0])), W, H, D, marble, { mat: "marble" });
    for (const sx of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx * (W/2 - 0.65), 0.48 + H/2 + 0.12, 0.24])), 1.38, H + 0.24, D + 0.34, marble, { mat: "marble" });
      B.box(mat4.mul(M, mat4.trs([sx * (W/2 - 0.65), 0.48 + H + 0.30, 0.24])), 1.54, 0.16, D + 0.50, cream, { mat: "marble" });
      B.lathe(mat4.mul(M, mat4.trs([sx * (W/2 - 0.65), 0.48 + H + 0.38, 0.24])),
        [[0,0.62],[0.24,0.60],[0.52,0.44],[0.74,0.18],[0.86,0.02]], 12, domeCol, { mat: "roof_slate" });
      B.cyl(mat4.mul(M, mat4.trs([sx * (W/2 - 0.65), 0.48 + H + 1.22, 0.24])), 0.015, 0.045, 0.38, 6, gold, { mat: "flat" });
    }
    /* Corniche dorée */
    B.box(mat4.mul(M, mat4.trs([0, 0.48 + H + 0.08, 0])), W + 0.24, 0.16, D + 0.24, gold, { mat: "flat" });

    /* Grande coupole centrale sur tambour fenêtré */
    B.cyl(mat4.mul(M, mat4.trs([0, 0.48 + H + 0.16, 0])), 1.08, 1.14, 0.72, 14, marble, { mat: "marble" });
    B.lathe(mat4.mul(M, mat4.trs([0, 0.48 + H + 0.88, 0])),
      [[0,1.12],[0.38,1.08],[0.82,0.84],[1.18,0.44],[1.42,0.14],[1.56,0.02]], 16, domeCol, { mat: "roof_slate" });
    /* Lanternon doré */
    B.cyl(mat4.mul(M, mat4.trs([0, 0.48 + H + 2.40, 0])), 0.16, 0.20, 0.28, 8, gold, { mat: "flat" });
    B.cyl(mat4.mul(M, mat4.trs([0, 0.48 + H + 2.68, 0])), 0.01, 0.05, 0.44, 6, gold, { mat: "flat" });

    /* Portique central à 4 colonnes + fronton sculpté */
    for (let i = 0; i < 4; i++) {
      const cx = -0.92 + i * 0.613;
      B.cyl(mat4.mul(M, mat4.trs([cx, 0.48, D/2 + 0.34])), 0.11, 0.13, H - 0.12, 10, marble, { mat: "marble" });
      B.box(mat4.mul(M, mat4.trs([cx, 0.48 + H - 0.08, D/2 + 0.34])), 0.28, 0.10, 0.28, gold, { mat: "flat" });
    }
    B.prism(mat4.mul(M, mat4.trs([0, 0.48 + H + 0.06, D/2 + 0.26])), 2.48, 0.72, 0.56, cream, { mat: "marble" });
    /* Fenêtres royales lumineuses */
    for (const fx of [-2.05, -1.22, 1.22, 2.05]) {
      const zf = Math.abs(fx) > 1.6 ? D/2 + 0.41 : D/2 + 0.02;
      addWindow(B, mat4.mul(M, mat4.trs([fx, 1.28, zf])), 0.44, 0.64, gold);
      addWindow(B, mat4.mul(M, mat4.trs([fx, 2.22, zf])), 0.42, 0.56, gold);
    }
    B.box(mat4.mul(M, mat4.trs([0, 1.22, D/2 + 0.02])), 0.92, 1.48, 0.10, "#5E3A24", { mat: "wood" });
    /* 2 Topiaires taillés flanquant l'escalier */
    for (const sx of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx * 1.48, 0.22, D/2 + 0.86])), 0.42, 0.44, 0.42, cream, { mat: "marble" });
      B.foliageCluster(mat4.mul(M, mat4.trs([sx * 1.48, 0.78, D/2 + 0.86])), 0.42, "leaf_bush", "#2A5E34", "#6EBE52", seed + sx*13, 8);
    }
  }

  /* 1F. Temple antique (stylobate marbre, péristyle complet, frise peinte, toit tuiles, braseros) */
  function temple(B, M, seed) {
    const r = rng(seed);
    const W = 3.7, D = 5.0, colH = 2.45;
    const marble = "#F6F0E4", warm = "#E4D8C2";
    const roof = pick(r, ["#C66242", "#D0704A", "#A8523A"]);
    const frieze = pick(r, ["#3C6894", "#9E3E38", "#3E7668"]);

    /* Stylobate 3 degrés */
    for (let s = 0; s < 3; s++) {
      B.box(mat4.mul(M, mat4.trs([0, 0.10 + s*0.18, 0])), W + 0.72 - s*0.24, 0.18, D + 0.72 - s*0.24, s % 2 ? warm : marble, { mat: "marble" });
    }
    const baseY = 0.54;
    /* Naos / Cella intérieure + grande porte en bronze */
    B.box(mat4.mul(M, mat4.trs([0, baseY + colH/2, -0.15])), W - 1.38, colH - 0.08, D - 1.72, warm, { mat: "marble" });
    B.box(mat4.mul(M, mat4.trs([0, baseY + 0.96, (D - 1.72)/2 - 0.12])), 0.92, 1.88, 0.10, "#8C6238", { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, baseY + 0.96, (D - 1.72)/2 - 0.07])), 0.76, 1.72, 0.06, "#C49448", { mat: "flat" });

    /* Péristyle : 4 colonnes façade/arrière, 6 sur les côtés */
    const cols = [];
    for (let i = 0; i < 4; i++) {
      const cx = -W/2 + 0.24 + (i/3)*(W - 0.48);
      cols.push([cx, D/2 - 0.24], [cx, -D/2 + 0.24]);
    }
    for (let j = 1; j < 5; j++) {
      const cz = -D/2 + 0.24 + (j/5)*(D - 0.48);
      cols.push([-W/2 + 0.24, cz], [W/2 - 0.24, cz]);
    }
    for (const [cx, cz] of cols) {
      B.cyl(mat4.mul(M, mat4.trs([cx, baseY, cz])), 0.145, 0.175, colH, 10, marble, { mat: "marble" });
      B.box(mat4.mul(M, mat4.trs([cx, baseY + colH + 0.04, cz])), 0.40, 0.10, 0.40, warm, { mat: "marble" });
      B.box(mat4.mul(M, mat4.trs([cx, baseY + 0.04, cz])), 0.40, 0.08, 0.40, warm, { mat: "marble" });
    }
    /* Architrave + Frise polychrome */
    B.box(mat4.mul(M, mat4.trs([0, baseY + colH + 0.20, 0])), W + 0.14, 0.22, D + 0.14, marble, { mat: "marble" });
    B.box(mat4.mul(M, mat4.trs([0, baseY + colH + 0.38, 0])), W + 0.06, 0.16, D + 0.06, frieze, { mat: "stone" });
    /* Toit tuiles terre cuite + frontons + acrotères dorés */
    addPitchedRoof(B, mat4.mul(M, mat4.trs([0, baseY + colH + 0.46, 0])), W + 0.32, 1.02, D + 0.34, roof, "roof_tile", "#E4D4B4", marble, "marble");
    for (const sz of [-1, 1]) {
      B.ico(mat4.mul(M, mat4.trs([0, baseY + colH + 1.62, sz * (D/2 + 0.24)])), 0.16, "#F0C248", { subdiv: 0 });
    }
    /* 2 Braseros enflammés devant le temple */
    for (const sx of [-1, 1]) {
      const bM = mat4.mul(M, mat4.trs([sx * 1.15, 0, D/2 + 0.62]));
      B.cyl(bM, 0.16, 0.22, 0.68, 8, "#6E645C", { mat: "stone" });
      B.cyl(mat4.mul(bM, mat4.trs([0, 0.66, 0])), 0.28, 0.14, 0.18, 8, "#504A46", { mat: "flat" });
      B.ico(mat4.mul(bM, mat4.trs([0, 0.92, 0])), 0.18, "#FF9E38", { subdiv: 0, scale: [0.85, 1.45, 0.85], o: { mat: "emissive" } });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ARBRES (6 essences — troncs écorce + Foliage Cards alpha-cutout réf 14-15 !)
     ═══════════════════════════════════════════════════════════════════════ */

  /* Helper tronc + racines organiques en écorce texturée */
  function addBarkTrunk(B, M, r, h, rBot, rTop, barkCol, lean = 0.22) {
    const lx = range(r, -lean, lean), lz = range(r, -lean, lean);
    B.tube(M, [
      [0, 0, 0, rBot * 1.32],
      [lx * 0.25, h * 0.30, lz * 0.25, rBot * 0.92],
      [lx * 0.65, h * 0.68, lz * 0.65, (rBot + rTop) * 0.52],
      [lx, h, lz, rTop]
    ], 7, barkCol, { mat: "bark" });
    /* 4 racines apparentes au sol */
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + range(r, -0.35, 0.35);
      const rr = rBot * 2.15;
      B.tube(M, [
        [Math.cos(a) * rBot * 0.45, 0.28, Math.sin(a) * rBot * 0.45, rBot * 0.44],
        [Math.cos(a) * rr * 0.65, 0.10, Math.sin(a) * rr * 0.65, rBot * 0.26],
        [Math.cos(a) * rr, 0.0, Math.sin(a) * rr, rBot * 0.10]
      ], 5, barkCol, { mat: "bark" });
    }
    return [lx, h, lz];
  }

  /* 2A. Chêne feuillu (façon réf 14 : tronc noueux, branches maîtresses, couronne de Foliage Cards en dômes) */
  function arbre_chene(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 2.0, 2.45), bark = pick(r, ["#6E4E38", "#5E4432", "#78583E"]);
    const colBot = pick(r, ["#285A34", "#2E6236", "#366432"]);
    const colTop = pick(r, ["#7EC856", "#88CE5C", "#94C852"]);

    const top = addBarkTrunk(B, M, r, h, 0.26, 0.15, bark, 0.18);
    /* Branches maîtresses + grappes de Foliage Cards */
    const nBr = 4 + Math.floor(r() * 2);
    for (let i = 0; i < nBr; i++) {
      const a = (i / nBr) * TAU + range(r, -0.3, 0.3);
      const dist = range(r, 0.85, 1.25), by = h + range(r, 0.35, 0.85);
      const bx = top[0] + Math.cos(a) * dist, bz = top[2] + Math.sin(a) * dist;
      B.tube(M, [[top[0], h * 0.82, top[2], 0.11], [(top[0]+bx)/2, (h+by)/2, (top[2]+bz)/2, 0.08], [bx, by, bz, 0.05]], 5, bark, { mat: "bark" });
      B.foliageCluster(mat4.mul(M, mat4.trs([bx, by + 0.22, bz])), range(r, 0.86, 1.08), "leaf_oak", colBot, colTop, seed + i * 19, 13);
    }
    /* Grand dôme sommital lumineux */
    B.foliageCluster(mat4.mul(M, mat4.trs([top[0], h + 1.08, top[2]])), 1.18, "leaf_oak", colBot, colTop, seed + 99, 16);
  }

  /* 2B. Sapin conifère (étages rayonnants de Foliage Cards d'aiguilles dentelées) */
  function arbre_sapin(B, M, seed) {
    const r = rng(seed);
    const totalH = range(r, 4.3, 5.1), tiers = 6;
    const bark = "#5C402C";
    const colBot = pick(r, ["#1E4A36", "#1A4434", "#245238"]);
    const colTop = pick(r, ["#4E9464", "#58A068", "#488E68"]);

    B.cyl(M, 0.05, 0.24, totalH * 0.92, 7, bark, { mat: "bark" });
    for (let t = 0; t < tiers; t++) {
      const f = t / (tiers - 1);
      const y = 0.95 + f * (totalH - 1.55);
      const rad = (1.42 - f * 0.96) * range(r, 0.94, 1.06);
      const nCards = Math.max(5, Math.round(10 - f * 4));
      const ctr = Builder.xform([0, y + 0.2, 0], M);
      for (let i = 0; i < nCards; i++) {
        const a = (i / nCards) * TAU + t * 0.62 + range(r, -0.15, 0.15);
        const cx = Math.cos(a) * rad * 0.48, cz = Math.sin(a) * rad * 0.48;
        const Mc = mat4.mul(M, mat4.trs([cx, y, cz], 0.55 - f * 0.18, -a + Math.PI/2, range(r, -0.2, 0.2)));
        B.card(Mc, rad * 1.32, rad * 1.15, "leaf_pine", colBot, colTop, ctr);
      }
    }
    /* Cime pointue bien reliée */
    B.foliageCluster(mat4.mul(M, mat4.trs([0, totalH - 0.52, 0])), 0.48, "leaf_pine", colBot, colTop, seed + 55, 8);
  }

  /* 2C. Cerisier Sakura (tronc sombre sinueux + nuages de fleurs 5 pétales + pétales au sol) */
  function arbre_cerisier(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 1.95, 2.35), bark = "#4C343A";
    const colBot = "#D86A94", colTop = "#FFE8F2";

    const top = addBarkTrunk(B, M, r, h, 0.22, 0.13, bark, 0.34);
    const nBr = 5;
    for (let i = 0; i < nBr; i++) {
      const a = (i / nBr) * TAU + range(r, -0.35, 0.35);
      const dist = range(r, 0.90, 1.38), by = h + range(r, 0.28, 0.82);
      const bx = top[0] + Math.cos(a) * dist, bz = top[2] + Math.sin(a) * dist;
      B.tube(M, [[top[0], h * 0.82, top[2], 0.10], [bx, by, bz, 0.045]], 5, bark, { mat: "bark" });
      B.foliageCluster(mat4.mul(M, mat4.trs([bx, by + 0.18, bz])), range(r, 0.82, 1.06), "leaf_sakura", colBot, colTop, seed + i * 23, 12);
    }
    B.foliageCluster(mat4.mul(M, mat4.trs([top[0], h + 0.98, top[2]])), 1.12, "leaf_sakura", colBot, colTop, seed + 77, 14);
    /* Pétales tombés au sol */
    for (let i = 0; i < 14; i++) {
      const a = r() * TAU, d = range(r, 0.45, 1.75);
      B.box(mat4.mul(M, mat4.trs([Math.cos(a)*d, 0.02, Math.sin(a)*d], 0, r()*TAU, 0)), 0.14, 0.02, 0.10, i%2 ? "#FFB6D0" : "#FFE0EC", { mat: "flat" });
    }
  }

  /* 2D. Palmier tropical (tronc courbé annelé + noix de coco + 9 grandes palmes découpées) */
  function arbre_palmier(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 3.6, 4.4), curve = range(r, 0.72, 1.15), dir = r() * TAU;
    const dx = Math.cos(dir), dz = Math.sin(dir);
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, bend = Math.sin(t * Math.PI * 0.68) * curve;
      pts.push([dx * bend, t * h, dz * bend, 0.24 - t * 0.12]);
    }
    B.tube(M, pts, 7, "#8E6C48", { mat: "bark" });
    const top = pts[pts.length - 1];
    /* Noix de coco */
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4;
      B.ico(mat4.mul(M, mat4.trs([top[0] + Math.cos(a)*0.18, top[1] - 0.14, top[2] + Math.sin(a)*0.18])), 0.14, "#684426", { subdiv: 1, o: { mat: "bark" } });
    }
    /* 9 grandes palmes arquées continues (2 segments qui se chevauchent sans coupure) */
    const ctr = Builder.xform([top[0], top[1] - 0.2, top[2]], M);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + range(r, -0.18, 0.18);
      const len = range(r, 1.45, 1.85), droop = range(r, 0.45, 0.72);
      /* Segment 1 (sortant du cœur) */
      const M1 = mat4.mul(M, mat4.trs([top[0] + Math.cos(a)*len*0.28, top[1] + 0.22, top[2] + Math.sin(a)*len*0.28], 0, -a + Math.PI/2, 0));
      B.card(mat4.mul(M1, mat4.trs([0, 0, 0], 1.18, 0, 0)), 0.92, len * 0.78, "leaf_palm", "#2E6A34", "#7CC654", ctr);
      /* Segment 2 (prolongeant directement le segment 1 en retombant) */
      const M2 = mat4.mul(M, mat4.trs([top[0] + Math.cos(a)*len*0.64, top[1] + 0.12 - droop*0.28, top[2] + Math.sin(a)*len*0.64], 0, -a + Math.PI/2, 0));
      B.card(mat4.mul(M2, mat4.trs([0, 0, 0], 1.88 + droop*0.25, 0, 0)), 0.86, len * 0.74, "leaf_palm", "#38783A", "#8ED25E", ctr);
    }
  }

  /* 2E. Saule pleureur (couronne dense + rideaux de lianes feuillues façon Slime Rancher 2 réf 15 !) */
  function arbre_saule(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 2.35, 2.75), bark = "#5E5244";
    const colBot = "#346A42", colTop = "#8ED068";

    const top = addBarkTrunk(B, M, r, h, 0.30, 0.16, bark, 0.24);
    /* Couronne supérieure en Foliage Cards */
    B.foliageCluster(mat4.mul(M, mat4.trs([top[0], h + 0.72, top[2]])), 1.32, "leaf_oak", colBot, colTop, seed + 11, 16);
    /* 16 rideaux de lianes retombant tout autour */
    const ctr = Builder.xform([top[0], h + 0.4, top[2]], M);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + range(r, -0.12, 0.12);
      const rad = range(r, 0.92, 1.48), vh = range(r, 1.65, 2.35);
      const vx = top[0] + Math.cos(a) * rad, vz = top[2] + Math.sin(a) * rad;
      const Mv = mat4.mul(M, mat4.trs([vx, h + 0.62 - vh/2, vz], 0, -a + Math.PI/2 + range(r, -0.35, 0.35), 0));
      B.card(Mv, range(r, 0.68, 0.96), vh, "leaf_vine", colBot, colTop, ctr);
    }
  }

  /* 2F. Bouleau doré (tronc blanc fin à stries noires + feuillage aérien jaune-vert) */
  function arbre_bouleau(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 3.1, 3.7), bark = "#F0ECE4";
    const colBot = "#7EA234", colTop = "#F4DC5C";

    const top = addBarkTrunk(B, M, r, h, 0.16, 0.08, bark, 0.18);
    /* Bandes sombres horizontales typiques du bouleau */
    for (let i = 0; i < 8; i++) {
      const t = 0.14 + i * 0.105;
      B.cyl(mat4.mul(M, mat4.trs([top[0]*t*0.65, t*h, top[2]*t*0.65])), 0.165 - t*0.075, 0.168 - t*0.075, 0.07, 7, "#3A3634", { mat: "flat" });
    }
    /* Grappes aériennes étagées */
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + range(r, -0.3, 0.3);
      const t = 0.58 + (i / 5) * 0.42;
      const dist = range(r, 0.45, 0.82);
      B.foliageCluster(mat4.mul(M, mat4.trs([top[0]*0.8 + Math.cos(a)*dist, h*t + 0.35, top[2]*0.8 + Math.sin(a)*dist])), range(r, 0.68, 0.88), "leaf_oak", colBot, colTop, seed + i*31, 10);
    }
    B.foliageCluster(mat4.mul(M, mat4.trs([top[0], h + 0.68, top[2]])), 0.92, "leaf_oak", colBot, colTop, seed + 88, 12);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. BUISSONS & PLANTES (5 types — Foliage Cards façon réf 12 & 13 !)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 3A. Buisson sauvage (dôme dense de Foliage Cards pointues réf 13) */
  function buisson_rond(B, M, seed) {
    const r = rng(seed);
    const colBot = pick(r, ["#24542E", "#2C5E34", "#1E4E32"]);
    const colTop = pick(r, ["#76C252", "#84CC5A", "#6CB854"]);
    B.foliageCluster(mat4.mul(M, mat4.trs([0, 0.52, 0])), 0.78, "leaf_bush", colBot, colTop, seed, 16);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + r();
      B.foliageCluster(mat4.mul(M, mat4.trs([Math.cos(a)*0.48, 0.36, Math.sin(a)*0.48])), 0.52, "leaf_bush", colBot, colTop, seed + 20 + i*7, 9);
    }
  }

  /* 3B. Buisson à baies (feuillage dense + grappes de baies rouges/bleues brillantes) */
  function buisson_baies(B, M, seed) {
    const r = rng(seed);
    const berry = pick(r, ["#E43E4C", "#4A6CE0", "#F09032"]);
    B.foliageCluster(mat4.mul(M, mat4.trs([0, 0.54, 0])), 0.80, "leaf_bush", "#224E2E", "#64B04A", seed, 16);
    for (let i = 0; i < 20; i++) {
      const a = r() * TAU, el = range(r, 0.15, 1.15), rad = range(r, 0.62, 0.88);
      const bx = Math.cos(a) * Math.cos(el) * rad, by = 0.48 + Math.sin(el) * rad * 0.72, bz = Math.sin(a) * Math.cos(el) * rad;
      B.ico(mat4.mul(M, mat4.trs([bx, by, bz])), range(r, 0.065, 0.095), berry, { subdiv: 0, noise: 0.05 });
    }
  }

  /* 3C. Buisson fleuri (façon réf 13 droite : feuillage vert + fleurs pastel/vives en relief) */
  function buisson_fleurs(B, M, seed) {
    const r = rng(seed);
    const pal = pick(r, [["#FF88B4","#FFC4DC","#FFE478"], ["#78B8FF","#B8DCFF","#FFF2A8"], ["#FF9868","#FFD078","#FFF0C8"]]);
    B.foliageCluster(mat4.mul(M, mat4.trs([0, 0.48, 0])), 0.78, "leaf_bush", "#2A5E36", "#78C254", seed, 15);
    /* Fleurs composées de 4 pétales + cœur doré */
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + range(r, -0.2, 0.2), el = range(r, 0.18, 1.25), rad = range(r, 0.60, 0.86);
      const fx = Math.cos(a) * Math.cos(el) * rad, fy = 0.46 + Math.sin(el) * rad * 0.74, fz = Math.sin(a) * Math.cos(el) * rad;
      const fM = mat4.mul(M, mat4.trs([fx, fy, fz], 0, a, 0));
      const c = pal[i % 2];
      for (let p = 0; p < 4; p++) {
        const pa = (p / 4) * TAU;
        B.ico(mat4.mul(fM, mat4.trs([Math.cos(pa)*0.08, Math.sin(pa)*0.08, 0])), 0.075, c, { subdiv: 0, noise: 0.06 });
      }
      B.ico(fM, 0.055, pal[2], { subdiv: 0 });
    }
  }

  /* 3D. Haie taillée de jardin (bordure pierre + feuillage dense taillé + fleurs) */
  function buisson_haie(B, M, seed) {
    const r = rng(seed);
    const len = range(r, 2.2, 2.8);
    /* Bordure pierre */
    B.box(mat4.mul(M, mat4.trs([0, 0.12, 0])), len + 0.18, 0.24, 0.92, "#9E988E", { mat: "stone" });
    /* Cœur taillé + habillage complet en Foliage Cards */
    B.box(mat4.mul(M, mat4.trs([0, 0.66, 0])), len - 0.12, 0.78, 0.62, "#2E6236", { mat: "leaf_bush" });
    const n = 5;
    for (let i = 0; i < n; i++) {
      const x = -len/2 + 0.34 + (i / (n - 1)) * (len - 0.68);
      B.foliageCluster(mat4.mul(M, mat4.trs([x, 0.68, 0])), 0.56, "leaf_bush", "#245630", "#76C052", seed + i*17, 10);
    }
  }

  /* 3E. Fougère & Roseaux fleuris (façon réf 12 : gerbe de feuilles courbées + fleurs de lotus) */
  function buisson_fougere(B, M, seed) {
    const r = rng(seed);
    const ctr = Builder.xform([0, 0.4, 0], M);
    /* 12 feuilles de fougère/herbe rayonnantes en 2 couronnes */
    for (let ring = 0; ring < 2; ring++) {
      const n = ring === 0 ? 7 : 5;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + ring * 0.45 + range(r, -0.15, 0.15);
        const tilt = ring === 0 ? range(r, 0.55, 0.85) : range(r, 0.18, 0.42);
        const h = ring === 0 ? range(r, 0.95, 1.25) : range(r, 0.75, 1.0);
        const dist = ring === 0 ? 0.36 : 0.16;
        const Mf = mat4.mul(M, mat4.trs([Math.cos(a)*dist, h*0.42, Math.sin(a)*dist], 0, -a + Math.PI/2, 0));
        B.card(mat4.mul(Mf, mat4.trs([0, 0, 0], tilt, 0, 0)), 0.72, h, "leaf_fern", "#265E34", "#86CE58", ctr);
      }
    }
    /* 2 fleurs roses/blanches au centre */
    for (let i = 0; i < 2; i++) {
      const a = r() * TAU;
      B.ico(mat4.mul(M, mat4.trs([Math.cos(a)*0.16, 0.32 + i*0.14, Math.sin(a)*0.16])), 0.14, i ? "#FFE8F0" : "#FF96B8", { subdiv: 0, scale: [1.2, 0.65, 1.2] });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. PIERRES & ROCHERS (5 types — mat:"rock" avec edge-highlight façon réf 16 !)
     ═══════════════════════════════════════════════════════════════════════ */

  /* Helper bloc rocheux sculpté par plans de coupe (arêtes franches façon Dual Contouring / réf 16) */
  function addRockSlab(B, M, rx, ry, rz, col, seed, planes = 13) {
    B.sculptRock(M, rx, ry, rz, col, seed, planes);
  }

  /* 4A. Rocher moussu (blocs de granit taillés à arêtes vives + touffes de mousse & fougère) */
  function pierre_mousse(B, M, seed) {
    const r = rng(seed);
    const col = pick(r, ["#86888C", "#8E8A82", "#7E868C"]);
    addRockSlab(B, mat4.mul(M, mat4.trs([0, 0, 0], 0.05, r()*TAU, 0.04)), 1.15, 1.38, 0.96, col, seed, 14);
    addRockSlab(B, mat4.mul(M, mat4.trs([0.84, 0, 0.42], 0.08, r()*TAU, -0.08)), 0.68, 0.84, 0.62, "#7A7E82", seed + 7, 11);
    addRockSlab(B, mat4.mul(M, mat4.trs([-0.76, 0, -0.32], -0.06, r()*TAU, 0.10)), 0.60, 0.68, 0.54, "#94908A", seed + 13, 10);
    /* Touffes de mousse & petites fougères accrochées */
    B.foliageCluster(mat4.mul(M, mat4.trs([0.05, 1.18, 0.06])), 0.52, "leaf_bush", "#366C34", "#82CA56", seed + 29, 9);
    if (B.lod < 2) B.card(mat4.mul(M, mat4.trs([0.52, 0.36, 0.84], 0.32, 0.4, 0)), 0.56, 0.64, "leaf_fern", "#2E6434", "#7CC654");
  }

  /* 4B. Galets de rivière (pierres facettées douces à budget ultra-léger + herbe aquatique) */
  function pierre_galets(B, M, seed) {
    const r = rng(seed);
    const cols = ["#9C9892", "#888C92", "#AEA69A", "#7C8288"];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + range(r, -0.3, 0.3), d = i === 0 ? 0 : range(r, 0.44, 0.96);
      const sx = i === 0 ? 0.96 : range(r, 0.36, 0.62), sy = sx * range(r, 0.62, 0.82), sz = sx * range(r, 0.76, 1.0);
      addRockSlab(B, mat4.mul(M, mat4.trs([Math.cos(a)*d, 0, Math.sin(a)*d], 0, r()*TAU, 0)), sx, sy, sz, cols[i % cols.length], seed + i*5, 14);
    }
    if (B.lod < 2) B.card(mat4.mul(M, mat4.trs([-0.68, 0.36, 0.35], 0.15, 0.7, 0)), 0.58, 0.78, "leaf_fern", "#2A6036", "#7AC456");
  }

  /* 4C. Menhir runique (monolithe facetté + runes lumineuses + cercle de pierres) */
  function pierre_menhir(B, M, seed) {
    const r = rng(seed);
    const runeCol = pick(r, ["#58E4FF", "#B884FF", "#74FFAC"]);
    B.lathe(mat4.mul(M, mat4.trs([0, 0, 0], 0.04, 0, -0.05)), [
      [0, 0.64, 0.44], [0.55, 0.70, 0.48], [1.50, 0.58, 0.38], [2.45, 0.36, 0.24], [2.95, 0.06, 0.05]
    ], 6, "#7A7E86", { mat: "rock" });
    /* Runes gravées lumineuses (emissive) */
    for (let i = 0; i < 4; i++) {
      B.box(mat4.mul(M, mat4.trs([0, 0.80 + i * 0.44, 0.45 - i * 0.06], 0, 0, (i%2?0.35:-0.35))), 0.26, 0.07, 0.05, runeCol, { mat: "emissive" });
    }
    /* Cercle de petites pierres + mousse */
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.4;
      addRockSlab(B, mat4.mul(M, mat4.trs([Math.cos(a)*1.08, 0.18, Math.sin(a)*1.08], 0, a, 0)), 0.30, 0.24, 0.26, "#888C92", seed + i*9);
    }
    B.foliageCluster(mat4.mul(M, mat4.trs([-0.42, 0.26, 0.42])), 0.36, "leaf_bush", "#2A5A32", "#72BC50", seed + 44, 7);
  }

  /* 4D. Amas de cristaux (socle rocheux sombre + prismes cristallins lumineux) */
  function pierre_cristal(B, M, seed) {
    const r = rng(seed);
    const pal = pick(r, [["#42D4F4","#98F0FF"], ["#A468F0","#DCB8FF"], ["#4CE09C","#A6FFD6"], ["#F46898","#FFB8D0"]]);
    addRockSlab(B, mat4.mul(M, mat4.trs([0, 0.28, 0])), 1.15, 0.42, 1.05, "#4E525E", seed);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + range(r, -0.25, 0.25);
      const dist = i === 0 ? 0 : range(r, 0.28, 0.68);
      const ch = i === 0 ? range(r, 1.75, 2.25) : range(r, 0.80, 1.55);
      const cr = i === 0 ? 0.28 : range(r, 0.14, 0.23);
      const tilt = i === 0 ? 0.08 : range(r, 0.22, 0.56);
      const Mc = mat4.mul(M, mat4.trs([Math.cos(a)*dist, 0.26, Math.sin(a)*dist], Math.sin(a)*tilt, a, -Math.cos(a)*tilt));
      B.cyl(Mc, cr * 0.84, cr, ch * 0.72, 6, pal[0], { mat: "rock" });
      B.cyl(mat4.mul(Mc, mat4.trs([0, ch * 0.72, 0])), 0.01, cr * 0.84, ch * 0.34, 6, pal[1], { mat: "rock" });
    }
  }

  /* 4E. Falaise stratifiée (dalles ocre-grès en gradins façon canyon + touffe sèche) */
  function pierre_falaise(B, M, seed) {
    const r = rng(seed);
    const cols = ["#C88C62", "#B87A52", "#D69E72", "#A46A46"];
    for (let i = 0; i < 4; i++) {
      const w = 2.05 - i * 0.34, d = 1.55 - i * 0.24, h = range(r, 0.44, 0.62);
      const ox = (i - 1.5) * 0.14, oz = (i % 2 ? 0.10 : -0.10);
      B.cyl(mat4.mul(M, mat4.trs([ox, i * 0.48, oz], 0, i * 0.4, 0)), w * 0.46, w * 0.54, h, 7, cols[i], { mat: "rock" });
    }
    B.foliageCluster(mat4.mul(M, mat4.trs([0.78, 0.28, 0.56])), 0.38, "leaf_bush", "#4A6C34", "#98B852", seed + 19, 7);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. DIORAMA COMPLET (scène combinant architecture V2 + nature V2)
     ═══════════════════════════════════════════════════════════════════════ */
  function diorama_village(B, M, seed) {
    const r = rng(seed);
    /* Îlot herbe + falaise rocheuse dessous */
    B.cyl(mat4.mul(M, mat4.trs([0, -0.58, 0])), 5.4, 4.4, 0.62, 12, "#8A7A68", { mat: "rock" });
    B.cyl(mat4.mul(M, mat4.trs([0, 0.0, 0])), 5.55, 5.42, 0.14, 12, "#76B454", { mat: "plaster" });
    /* Chemin pavé */
    for (let i = 0; i < 5; i++) {
      B.cyl(mat4.mul(M, mat4.trs([range(r, -0.18, 0.18), 0.13, 1.85 + i * 0.64])), 0.36, 0.40, 0.05, 6, "#B4ACA0", { mat: "stone" });
    }
    /* 1 Bâtiment central */
    const bld = pick(r, [maison_bois, maison_pierre, maison_marbre]);
    bld(B, mat4.mul(M, mat4.trs([0, 0.14, -0.35], 0, range(r, -0.15, 0.15), 0)), seed + 1);
    /* 3 Arbres variés */
    const trees = [arbre_chene, arbre_sapin, arbre_cerisier, arbre_bouleau];
    pick(r, trees)(B, mat4.mul(M, mat4.trs([-3.25, 0.14, -1.65], 0, r()*TAU, 0, [0.85,0.85,0.85])), seed + 11);
    pick(r, trees)(B, mat4.mul(M, mat4.trs([3.35, 0.14, -1.10], 0, r()*TAU, 0, [0.80,0.80,0.80])), seed + 22);
    pick(r, trees)(B, mat4.mul(M, mat4.trs([-2.75, 0.14, 2.30], 0, r()*TAU, 0, [0.74,0.74,0.74])), seed + 33);
    /* Buissons & Rochers */
    buisson_fleurs(B, mat4.mul(M, mat4.trs([2.25, 0.14, 1.85], 0, r()*TAU, 0, [0.85,0.85,0.85])), seed + 44);
    buisson_fougere(B, mat4.mul(M, mat4.trs([-1.95, 0.14, 1.50], 0, r()*TAU, 0, [0.85,0.85,0.85])), seed + 55);
    pierre_mousse(B, mat4.mul(M, mat4.trs([3.20, 0.14, 2.45], 0, r()*TAU, 0, [0.75,0.75,0.75])), seed + 66);
    pierre_galets(B, mat4.mul(M, mat4.trs([-3.55, 0.14, 0.45], 0, r()*TAU, 0, [0.70,0.70,0.70])), seed + 77);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     CATALOGUE COMPLET
     ═══════════════════════════════════════════════════════════════════════ */
  const CATALOG = {
    batiments: {
      nom: "Bâtiments",
      items: [
        { id: "maison_bois",   nom: "Maison en bois",   fn: maison_bois,   cam: { dist: 9.8,  targetY: 2.0 } },
        { id: "maison_pierre", nom: "Maison en pierre", fn: maison_pierre, cam: { dist: 10.4, targetY: 2.2 } },
        { id: "maison_marbre", nom: "Villa en marbre",  fn: maison_marbre, cam: { dist: 10.6, targetY: 2.2 } },
        { id: "chateau",       nom: "Château fort",     fn: chateau,       cam: { dist: 15.2, targetY: 3.1 } },
        { id: "palais",        nom: "Palais royal",     fn: palais,        cam: { dist: 14.2, targetY: 2.6 } },
        { id: "temple",        nom: "Temple antique",   fn: temple,        cam: { dist: 12.6, targetY: 2.2 } }
      ]
    },
    arbres: {
      nom: "Arbres",
      items: [
        { id: "arbre_chene",    nom: "Chêne feuillu",    fn: arbre_chene,    cam: { dist: 9.4,  targetY: 2.2 } },
        { id: "arbre_sapin",    nom: "Sapin conifère",   fn: arbre_sapin,    cam: { dist: 10.2, targetY: 2.4 } },
        { id: "arbre_cerisier", nom: "Cerisier Sakura",  fn: arbre_cerisier, cam: { dist: 9.4,  targetY: 2.1 } },
        { id: "arbre_palmier",  nom: "Palmier tropical", fn: arbre_palmier,  cam: { dist: 10.6, targetY: 2.4 } },
        { id: "arbre_saule",    nom: "Saule pleureur",   fn: arbre_saule,    cam: { dist: 9.8,  targetY: 2.1 } },
        { id: "arbre_bouleau",  nom: "Bouleau doré",     fn: arbre_bouleau,  cam: { dist: 9.8,  targetY: 2.3 } }
      ]
    },
    buissons: {
      nom: "Buissons",
      items: [
        { id: "buisson_rond",    nom: "Buisson sauvage",  fn: buisson_rond,    cam: { dist: 4.4, targetY: 0.55 } },
        { id: "buisson_baies",   nom: "Buisson à baies",  fn: buisson_baies,   cam: { dist: 4.4, targetY: 0.55 } },
        { id: "buisson_fleurs",  nom: "Buisson fleuri",   fn: buisson_fleurs,  cam: { dist: 4.4, targetY: 0.55 } },
        { id: "buisson_haie",    nom: "Haie taillée",     fn: buisson_haie,    cam: { dist: 5.6, targetY: 0.65 } },
        { id: "buisson_fougere", nom: "Fougère & Roseau", fn: buisson_fougere, cam: { dist: 4.4, targetY: 0.50 } }
      ]
    },
    pierres: {
      nom: "Pierres & Rochers",
      items: [
        { id: "pierre_mousse",  nom: "Rocher moussu",     fn: pierre_mousse,  cam: { dist: 5.2, targetY: 0.72 } },
        { id: "pierre_galets",  nom: "Galets de rivière", fn: pierre_galets,  cam: { dist: 4.8, targetY: 0.42 } },
        { id: "pierre_menhir",  nom: "Menhir runique",    fn: pierre_menhir,  cam: { dist: 7.2, targetY: 1.40 } },
        { id: "pierre_cristal", nom: "Amas de cristaux",  fn: pierre_cristal, cam: { dist: 6.0, targetY: 1.05 } },
        { id: "pierre_falaise", nom: "Falaise stratifiée",fn: pierre_falaise, cam: { dist: 6.4, targetY: 1.05 } }
      ]
    },
    diorama: {
      nom: "Diorama",
      items: [
        { id: "diorama_village", nom: "Îlot Village Complet", fn: diorama_village, cam: { dist: 21.0, targetY: 1.8 } }
      ]
    }
  };

  function generate(item, seed, lod = 0) {
    const B = new Builder(lod);
    item.fn(B, mat4.id(), seed);
    return B;
  }

  return { CATALOG, generate };
})();
