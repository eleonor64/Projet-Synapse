/* ════ Monde Procédural V4 — Générateurs d'Architecture & Nature Stylisés ════
   Audit 3D appliqué à 100% :
   - TEXTURE_2D_ARRAY (world-scale UVs + mipmaps propres, zéro étirement)
   - Rochers taillés par plans avec vrai Edge-Highlight géométrique (réf 16)
   - Galets lissés (normales douces), Cristaux purs (shader cristal flag=4), Falaise en strates sculptRock
   - Buissons denses (réf 13), Fleurs peintes en cards (zéro LEGO), Fougères pennées + Roseaux + Lotus (réf 12)
   - Arbres en Foliage Cards tangentes + rubans courbés continus (Sapin pointu, Palmier continu, Saule en cascade)
   - Architecture enrichie : chevrons, faîtières 3D, cheminées fuselées, château crénelé + escalier, coupoles nervurées */
window.MondeGenerateurs = (() => {
  const { Builder, mat4, rng } = MondeMoteur;
  const TAU = Math.PI * 2;
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const range = (r, a, b) => a + r() * (b - a);

  /* ── Helpers architecturaux riches ── */

  function addWindow(B, M, w, h, frameCol, o = {}) {
    /* Vitre sombre chaleureuse en profondeur (façon réf 02 & 06) au lieu d'un bloc néon jaune plat */
    const glass = o.glass || "#38464A";
    const glow = o.glow || false;
    const shutter = o.shutter || null;
    B.box(M, w + 0.14, h + 0.14, 0.10, frameCol, { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, -h/2 - 0.08, 0.07])), w + 0.24, 0.08, 0.18, o.sillCol || frameCol, { mat: o.sillMat || "stone" });
    B.box(mat4.mul(M, mat4.trs([0, 0, 0.02])), w, h, 0.05, glass, { mat: glow ? "emissive" : "flat", jitter: 0.01 });
    /* Reflet chaud subtil dans le bas de la vitre */
    if (!glow) B.box(mat4.mul(M, mat4.trs([0, -h*0.22, 0.048])), w*0.86, h*0.36, 0.02, "#6E6650", { mat: "flat", jitter: 0 });
    B.box(mat4.mul(M, mat4.trs([0, 0, 0.06])), 0.045, h, 0.04, frameCol, { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, 0, 0.06])), w, 0.045, 0.04, frameCol, { mat: "wood" });
    if (shutter) {
      for (const s of [-1, 1]) {
        const sw = w * 0.46;
        const sM = mat4.mul(M, mat4.trs([s*(w/2 + sw/2 + 0.04), 0, 0.09], 0, -s * 0.28, 0));
        B.box(sM, sw, h + 0.02, 0.045, shutter, { mat: "wood" });
        /* Lamelles persiennes 3D sur les volets (façon réf 02 !) */
        if (B.lod === 0) {
          for (let k = -2; k <= 2; k++) {
            B.box(mat4.mul(sM, mat4.trs([0, k * (h * 0.16), 0.026])), sw * 0.82, 0.032, 0.02, shutter, { mat: "flat" });
          }
        }
      }
    }
    if (o.flowers && B.lod < 2) {
      const fM = mat4.mul(M, mat4.trs([0, -h/2 - 0.16, 0.14]));
      B.box(fM, w + 0.10, 0.14, 0.16, "#8A5638", { mat: "wood" });
      B.umbrellaDome(mat4.mul(fM, mat4.trs([0, 0.04, 0.04])), w * 0.56, 0.22, 4, "leaf_bush", "#285C32", "#78C452");
      B.umbrellaDome(mat4.mul(fM, mat4.trs([0, 0.07, 0.05], 0, 0.5, 0)), w * 0.52, 0.22, 4, "leaf_flower", o.flowers, "#FFFFFF");
    }
  }

  /* Toit 2 pans avec VRAIES TUILES ROMAINES 3D BOMBÉES (façon réf 02-maison-mediterraneenne-tuiles.jpg !) */
  function addTiledRoof3D(B, M, w, roofH, d, roofCol, trimCol, gableCol, gableMat, seed = 1, o = {}) {
    const r = rng(seed);
    B.prism(M, w, roofH, d, roofCol, { mat: "roof_tile", sideCol: gableCol, sideMat: gableMat, noBottom: true });
    const halfW = w / 2, slopeLen = Math.hypot(halfW, roofH) + 0.22;
    const slopeAng = Math.atan2(roofH, halfW);
    const tileCols = [roofCol, "#DC6E42", "#C45434", "#E27B48"];

    for (const s of [-1, 1]) {
      const px = s * (halfW * 0.5 + 0.04), py = roofH * 0.5 + 0.04;
      B.box(mat4.mul(M, mat4.trs([px, py, 0], 0, 0, -s * slopeAng)), slopeLen, 0.11, d + 0.26, roofCol, { mat: "roof_tile", tileScale: 1.15 });
      for (const sz of [-1, 1]) {
        B.box(mat4.mul(M, mat4.trs([px, py - 0.04, sz * (d/2 + 0.14)], 0, 0, -s * slopeAng)), slopeLen + 0.04, 0.15, 0.08, trimCol, { mat: "wood" });
      }
      /* Rangées de vraies tuiles romaines 3D bombées (cylindres qui se chevauchent le long de la pente !) */
      if (B.lod < 2) {
        const nZ = Math.max(5, Math.round((d + 0.22) / 0.34));
        const nRow = B.lod === 0 ? 4 : 2;
        const stepZ = (d + 0.18) / nZ;
        const segLen = slopeLen / nRow;
        for (let iz = 0; iz < nZ; iz++) {
          const z = -(d + 0.18)/2 + (iz + 0.5) * stepZ;
          for (let ir = 0; ir < nRow; ir++) {
            const t = (ir + 0.5) / nRow;
            const tx = s * (t * (halfW + 0.14));
            const ty = (1 - t) * roofH + 0.11 + (ir % 2 ? 0.012 : 0);
            const tc = pick(r, tileCols);
            const tM = mat4.mul(M, mat4.trs([tx, ty, z], 0, 0, -s * (slopeAng + Math.PI/2) + (r()-0.5)*0.05));
            B.cyl(mat4.mul(tM, mat4.trs([0, -segLen*0.52, 0])), 0.085, 0.105, segLen * 1.06, 5, tc, { mat: "flat", capBot: false });
          }
        }
      }
    }
    /* Rangée de tuiles faîtières 3D arrondies */
    const nRidge = Math.max(5, Math.round((d + 0.24) / 0.36));
    for (let i = 0; i < nRidge; i++) {
      const rz = -(d + 0.20)/2 + (i + 0.5) * ((d + 0.20) / nRidge);
      B.cyl(mat4.mul(M, mat4.trs([0, roofH + 0.13, rz - 0.16], Math.PI/2, 0, 0)), 0.11, 0.125, 0.35, 6, pick(r, tileCols), { mat: "flat" });
    }
    if (o.dormer) {
      const dSide = o.dormerSide || 1;
      const dM = mat4.mul(M, mat4.trs([dSide * halfW * 0.44, roofH * 0.46, 0], 0, dSide * Math.PI/2, 0));
      B.box(dM, 0.72, 0.64, 0.68, gableCol, { mat: gableMat });
      B.prism(mat4.mul(dM, mat4.trs([0, 0.32, 0])), 0.92, 0.44, 0.84, roofCol, { mat: "roof_tile", sideCol: gableCol, sideMat: gableMat, noBottom: true });
      addWindow(B, mat4.mul(dM, mat4.trs([0, 0.02, 0.34])), 0.36, 0.38, trimCol, { glow: true, glass: "#FFE296" });
    }
  }

  /* Toit 2 pans avec planches de rive, tuiles faîtières 3D, chevrons saillants & lucarne */
  function addPitchedRoof(B, M, w, roofH, d, roofCol, roofMat, trimCol, gableCol, gableMat, o = {}) {
    B.prism(M, w, roofH, d, roofCol, { mat: roofMat, sideCol: gableCol, sideMat: gableMat, noBottom: true });
    const halfW = w / 2, slopeLen = Math.hypot(halfW, roofH) + 0.24;
    const slopeAng = Math.atan2(roofH, halfW);
    for (const s of [-1, 1]) {
      const px = s * (halfW * 0.5 + 0.05), py = roofH * 0.5 + 0.05;
      B.box(mat4.mul(M, mat4.trs([px, py, 0], 0, 0, -s * slopeAng)), slopeLen, 0.13, d + 0.28, roofCol, { mat: roofMat, tileScale: 1.25 });
      for (const sz of [-1, 1]) {
        B.box(mat4.mul(M, mat4.trs([px, py - 0.04, sz * (d/2 + 0.15)], 0, 0, -s * slopeAng)), slopeLen + 0.04, 0.16, 0.08, trimCol, { mat: "wood" });
      }
      /* Chevrons saillants sous les débords de toit */
      if (B.lod === 0) {
        const nR = Math.max(3, Math.round(d / 0.65));
        for (let i = 0; i < nR; i++) {
          const rz = -d/2 + 0.22 + (i / (nR - 1)) * (d - 0.44);
          B.box(mat4.mul(M, mat4.trs([s * (halfW + 0.06), -0.06, rz], 0, 0, -s * slopeAng)), 0.36, 0.08, 0.07, trimCol, { mat: "wood" });
        }
      }
    }
    /* Poutre faîtière + tuiles faîtières arrondies en 3D */
    B.box(mat4.mul(M, mat4.trs([0, roofH + 0.07, 0])), 0.18, 0.16, d + 0.44, trimCol, { mat: "wood" });
    if (B.lod < 2) {
      B.cyl(mat4.mul(M, mat4.trs([0, roofH + 0.14, -(d + 0.30)/2], Math.PI/2, 0, 0)), 0.10, 0.10, d + 0.30, 6, roofCol, { mat: roofMat });
    }
    if (o.dormer) {
      const dSide = o.dormerSide || 1;
      const dM = mat4.mul(M, mat4.trs([dSide * halfW * 0.44, roofH * 0.46, 0], 0, dSide * Math.PI/2, 0));
      B.box(dM, 0.72, 0.64, 0.68, gableCol, { mat: gableMat });
      B.prism(mat4.mul(dM, mat4.trs([0, 0.32, 0])), 0.92, 0.44, 0.84, roofCol, { mat: roofMat, sideCol: gableCol, sideMat: gableMat, noBottom: true });
      addWindow(B, mat4.mul(dM, mat4.trs([0, 0.02, 0.34])), 0.36, 0.38, trimCol);
    }
  }

  /* Cheminée en pierre fuselée (base large qui s'affine en montant, façon réf 01) */
  function addChimney(B, M, h, stoneCol = "#96928A") {
    B.cyl(M, 0.24, 0.42, h * 0.68, 4, stoneCol, { mat: "stone", phase: Math.PI/4 });
    B.cyl(mat4.mul(M, mat4.trs([0, h * 0.68, 0])), 0.22, 0.24, h * 0.32, 4, stoneCol, { mat: "stone", phase: Math.PI/4 });
    B.box(mat4.mul(M, mat4.trs([0, h + 0.05, 0])), 0.56, 0.14, 0.56, "#6E6A64", { mat: "stone" });
  }

  function addBarrel(B, M, scale = 1) {
    const Ms = mat4.mul(M, mat4.trs([0, 0, 0], 0, 0, 0, [scale, scale, scale]));
    B.lathe(Ms, [[0,0.17],[0.12,0.22],[0.26,0.24],[0.40,0.22],[0.52,0.17]], 8, "#9C6A42", { mat: "wood" });
    B.cyl(mat4.mul(Ms, mat4.trs([0, 0.12, 0])), 0.23, 0.23, 0.04, 8, "#4A4C52", { mat: "flat" });
    B.cyl(mat4.mul(Ms, mat4.trs([0, 0.37, 0])), 0.23, 0.23, 0.04, 8, "#4A4C52", { mat: "flat" });
    B.cyl(mat4.mul(Ms, mat4.trs([0, 0.50, 0])), 0.16, 0.16, 0.02, 8, "#7E5232", { mat: "wood" });
  }

  function addCrate(B, M, sz = 0.46) {
    B.box(mat4.mul(M, mat4.trs([0, sz/2, 0])), sz, sz, sz, "#B88450", { mat: "wood", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, sz/2, 0])), sz + 0.04, 0.07, sz + 0.04, "#7E5432", { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, 0.05, 0])), sz + 0.04, 0.07, sz + 0.04, "#7E5432", { mat: "wood", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, sz - 0.05, 0])), sz + 0.04, 0.07, sz + 0.04, "#7E5432", { mat: "wood" });
  }

  /* Lierre 3D multicouche (2 cards décalées + petite touffe volume) */
  function addWallVines(B, M, w, h, colBot = "#2E6434", colTop = "#74BA50") {
    B.card(mat4.mul(M, mat4.trs([0, h/2, 0.04])), w, h, "leaf_vine", colBot, colTop, Builder.xform([0, h/2, -0.5], M));
    if (B.lod < 2) {
      B.card(mat4.mul(M, mat4.trs([0.08, h*0.46, 0.10], 0.06, 0.12, 0)), w * 0.85, h * 0.82, "leaf_vine", colBot, colTop, Builder.xform([0, h/2, -0.5], M));
      B.foliageCluster(mat4.mul(M, mat4.trs([0, h * 0.88, 0.08])), 0.24, "leaf_bush", colBot, colTop, Math.round(w*100 + h*37), 5);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. BÂTIMENTS (6 types — architecture hand-painted + reliefs 3D + props)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 1A. Maison en bois */
  function maison_bois(B, M, seed) {
    const r = rng(seed);
    const w = range(r, 2.7, 3.2), d = range(r, 2.3, 2.8), h = range(r, 1.85, 2.2), roofH = range(r, 1.35, 1.65);
    const wall = pick(r, ["#EFE6D2", "#EADBC2", "#E6DEC8"]);
    const beam = pick(r, ["#68442C", "#5A3B28", "#744C30"]);
    const stone = "#9A968E";
    const roof = pick(r, ["#C65C40", "#729848", "#B2523A"]);
    const roofMat = roof === "#729848" ? "roof_slate" : "roof_tile";
    const shutter = pick(r, ["#4E7E62", "#4A6E86", "#964E3E"]);

    B.box(mat4.mul(M, mat4.trs([0, 0.26, 0])), w + 0.18, 0.52, d + 0.18, stone, { mat: "stone", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, 0.52 + h/2, 0])), w, h, d, wall, { mat: "plaster", noBottom: true });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx*(w/2), 0.52 + h/2, sz*(d/2)])), 0.18, h + 0.04, 0.18, beam, { mat: "wood" });
    }
    B.box(mat4.mul(M, mat4.trs([0, 0.52 + h, 0])), w + 0.18, 0.16, d + 0.18, beam, { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, 0.52 + h * 0.48, 0])), w + 0.08, 0.11, d + 0.08, beam, { mat: "wood" });
    for (const sx of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx*(w/2 - 0.34), 0.52 + h * 0.74, d/2 + 0.02], 0, 0, sx * 0.58)), 0.10, 0.75, 0.08, beam, { mat: "wood" });
    }
    if (roofMat === "roof_tile") {
      addTiledRoof3D(B, mat4.mul(M, mat4.trs([0, 0.52 + h + 0.04, 0])), w + 0.32, roofH, d + 0.30, roof, beam, wall, "plaster", seed + 5, { dormer: true, dormerSide: 1 });
    } else {
      addPitchedRoof(B, mat4.mul(M, mat4.trs([0, 0.52 + h + 0.04, 0])), w + 0.32, roofH, d + 0.30, roof, roofMat, beam, wall, "plaster", { dormer: true, dormerSide: 1 });
    }
    /* Porche d'entrée */
    B.box(mat4.mul(M, mat4.trs([0, 0.14, d/2 + 0.32])), 1.12, 0.28, 0.56, stone, { mat: "stone", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, 0.96, d/2 + 0.04])), 0.70, 1.24, 0.10, "#7E5032", { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, 0.96, d/2 + 0.02])), 0.86, 1.36, 0.08, beam, { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0.20, 0.94, d/2 + 0.11])), 0.08, 0.08, 0.06, "#F0C44C", { mat: "flat" });
    B.box(mat4.mul(M, mat4.trs([0, 1.72, d/2 + 0.36], 0.35, 0, 0)), 1.26, 0.10, 0.68, roof, { mat: roofMat });
    for (const sx of [-1, 1]) B.box(mat4.mul(M, mat4.trs([sx*0.52, 0.95, d/2 + 0.54])), 0.10, 1.36, 0.10, beam, { mat: "wood" });
    for (const sx of [-1, 1]) {
      addWindow(B, mat4.mul(M, mat4.trs([sx * (w * 0.31), 1.44, d/2 + 0.02])), 0.44, 0.52, beam, { shutter, flowers: "#FF84A8" });
      addWindow(B, mat4.mul(M, mat4.trs([sx * (w/2 + 0.02), 1.44, 0], 0, sx * Math.PI/2, 0)), 0.52, 0.54, beam, { shutter });
    }
    /* Cheminée pierre fuselée (façon réf 01) */
    addChimney(B, mat4.mul(M, mat4.trs([-w * 0.5 - 0.16, 0, -d * 0.18])), 0.52 + h + roofH + 0.25, stone);
    if (B.lod < 2) {
      addBarrel(B, mat4.mul(M, mat4.trs([w/2 + 0.28, 0, d/2 - 0.25])), 0.95);
      addBarrel(B, mat4.mul(M, mat4.trs([w/2 + 0.32, 0, d/2 - 0.72])), 0.85);
      addCrate(B, mat4.mul(M, mat4.trs([-w/2 + 0.32, 0, d/2 + 0.38], 0, 0.25, 0)), 0.48);
    }
    addWallVines(B, mat4.mul(M, mat4.trs([w * 0.22, 0.55, d/2 + 0.05])), 0.95, 1.65);
    addWallVines(B, mat4.mul(M, mat4.trs([w/2 + 0.06, 0.60, 0.35], 0, Math.PI/2, 0)), 1.0, 1.55);
  }

  /* 1B. Maison en pierre */
  function maison_pierre(B, M, seed) {
    const r = rng(seed);
    const w = range(r, 2.8, 3.3), d = range(r, 2.4, 2.9), h = range(r, 2.2, 2.6), roofH = range(r, 1.35, 1.65);
    const wall = pick(r, ["#BEB6A8", "#B0B4B8", "#C4B8A4"]);
    const quoin = "#7E7A72", roof = pick(r, ["#4C5E74", "#5C6874", "#465868"]), wood = "#66442C";
    const shutter = pick(r, ["#4E7E60", "#764E44", "#4E6A88"]);

    B.box(mat4.mul(M, mat4.trs([0, 0.22, 0])), w + 0.16, 0.44, d + 0.16, quoin, { mat: "stone", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, h/2 + 0.22, 0])), w, h, d, wall, { mat: "stone", noBottom: true });
    const steps = Math.floor(h / 0.36);
    for (let i = 0; i < steps; i++) {
      const y = 0.42 + i * 0.36, bx = (i % 2 ? 0.30 : 0.18), bz = (i % 2 ? 0.18 : 0.30);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        B.box(mat4.mul(M, mat4.trs([sx*(w/2 - bx/2 + 0.06), y, sz*(d/2 - bz/2 + 0.06)])), bx, 0.30, bz, quoin, { mat: "stone" });
      }
    }
    addPitchedRoof(B, mat4.mul(M, mat4.trs([0, h + 0.22, 0])), w + 0.28, roofH, d + 0.28, roof, "roof_slate", wood, wall, "stone", { dormer: true, dormerSide: -1 });
    const s = r() > 0.5 ? 1 : -1;
    B.box(mat4.mul(M, mat4.trs([s*(w/2 + 0.58), 0.78, -0.10])), 1.20, 1.56, d * 0.72, wall, { mat: "stone", noBottom: true });
    addPitchedRoof(B, mat4.mul(M, mat4.trs([s*(w/2 + 0.58), 1.56, -0.10], 0, Math.PI/2, 0)), d * 0.76, 0.68, 1.28, roof, "roof_slate", wood, wall, "stone");
    B.box(mat4.mul(M, mat4.trs([0, 0.14, d/2 + 0.28])), 1.04, 0.28, 0.48, quoin, { mat: "stone", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, 0.94, d/2 + 0.04])), 0.78, 1.32, 0.12, quoin, { mat: "stone" });
    B.box(mat4.mul(M, mat4.trs([0, 0.92, d/2 + 0.07])), 0.62, 1.18, 0.08, wood, { mat: "wood" });
    for (const sx of [-1, 1]) {
      addWindow(B, mat4.mul(M, mat4.trs([sx * w * 0.30, 1.25, d/2 + 0.02])), 0.44, 0.50, wood, { shutter, flowers: "#FFCA58" });
      addWindow(B, mat4.mul(M, mat4.trs([sx * w * 0.24, 2.02, d/2 + 0.02])), 0.40, 0.44, wood, { shutter });
    }
    addChimney(B, mat4.mul(M, mat4.trs([-s * w * 0.24, h + 0.2, -d * 0.22])), roofH + 0.75, quoin);
    addWallVines(B, mat4.mul(M, mat4.trs([-s*(w/2 + 0.05), 0.40, 0.20], 0, -s*Math.PI/2, 0)), 1.15, 1.75);
    B.foliageCluster(mat4.mul(M, mat4.trs([s*(w/2 + 0.55), 0.42, d/2 + 0.10])), 0.44, "leaf_bush", "#2A5A32", "#72C050", seed + 9, 8);
  }

  /* 1C. Villa en marbre méditerranéenne (réf 02) */
  function maison_marbre(B, M, seed) {
    const r = rng(seed);
    const w = range(r, 3.1, 3.6), d = range(r, 2.5, 3.0), h = range(r, 2.1, 2.5);
    const marble = "#F8F2E6", trim = "#E6D8C0", terracotta = pick(r, ["#DA6844", "#CC5C3E", "#E47850"]);
    const shutter = pick(r, ["#46869C", "#56906E", "#6A82A0"]);

    B.box(mat4.mul(M, mat4.trs([0, 0.14, 0])), w + 0.52, 0.28, d + 0.76, trim, { mat: "marble", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, 0.34, 0])), w + 0.26, 0.14, d + 0.46, marble, { mat: "marble", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, 0.41 + h/2, -0.14])), w, h, d - 0.28, marble, { mat: "marble", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, 0.41 + h + 0.08, -0.14])), w + 0.24, 0.16, d - 0.02, trim, { mat: "marble" });
    addTiledRoof3D(B, mat4.mul(M, mat4.trs([0, 0.41 + h + 0.16, -0.14])), w + 0.24, 1.05, d - 0.02, terracotta, "#C8B89E", marble, "marble", seed + 12);
    const ts = r() > 0.5 ? 1 : -1;
    B.box(mat4.mul(M, mat4.trs([ts*(w*0.28), 0.41 + h + 0.58, -0.35])), 1.28, 1.16, 1.28, marble, { mat: "marble" });
    B.cyl(mat4.mul(M, mat4.trs([ts*(w*0.28), 0.41 + h + 1.16, -0.35])), 0.02, 1.04, 0.68, 4, terracotta, { mat: "roof_tile", phase: Math.PI/4 });
    addWindow(B, mat4.mul(M, mat4.trs([ts*(w*0.28), 0.41 + h + 0.58, -0.35 + 0.65])), 0.40, 0.48, "#7E5E3E", { shutter });
    for (let i = 0; i < 4; i++) {
      const cx = -w/2 + 0.22 + (i / 3) * (w - 0.44);
      B.cyl(mat4.mul(M, mat4.trs([cx, 0.41, d/2 + 0.10])), 0.11, 0.13, h - 0.08, 10, marble, { mat: "marble" });
      B.box(mat4.mul(M, mat4.trs([cx, 0.41 + h - 0.04, d/2 + 0.10])), 0.30, 0.10, 0.30, trim, { mat: "marble" });
    }
    B.box(mat4.mul(M, mat4.trs([0, 0.41 + h + 0.04, d/2 + 0.10])), w + 0.24, 0.16, 0.34, trim, { mat: "marble" });
    B.box(mat4.mul(M, mat4.trs([0, 1.08, d/2 - 0.26])), 0.78, 1.34, 0.10, "#6E4A2E", { mat: "wood" });
    for (const sx of [-1, 1]) {
      addWindow(B, mat4.mul(M, mat4.trs([sx * w * 0.32, 1.48, d/2 - 0.26])), 0.44, 0.56, "#7E5C3E", { shutter, flowers: "#FF70A2" });
    }
    /* Bougainvillier grimpant */
    B.foliageCluster(mat4.mul(M, mat4.trs([-ts*(w/2 - 0.10), 0.41 + h - 0.15, d/2 + 0.12])), 0.52, "leaf_sakura", "#C63870", "#FF92BE", seed + 17, 10);
    addWallVines(B, mat4.mul(M, mat4.trs([-ts*(w/2 - 0.10), 0.70, d/2 + 0.18])), 0.68, 1.50, "#2E6A3C", "#68B458");
  }

    /* 1D. Château fort (refonte fidèle à réf 06-chateau-lowpoly-bleu.jpg :
       cours intérieures avec toits bleus entrecroisés, donjon carré à 4 échauguettes + toit pyramidal + lucarnes,
       4 tours rondes crénelées, porte voûtée en retrait + escalier 6 marches avec balustrades) */
  function chateau(B, M, seed) {
    const r = rng(seed);
    const W = 4.4, D = 4.0, wallH = 1.75;
    const stone = pick(r, ["#DFD9CE", "#D8D4CA", "#E2DCD2"]);
    const trimStone = "#EFECE4";
    const darkStone = "#A6A096";
    const roof = pick(r, ["#4C709C", "#426490", "#5478A4"]);
    const banner = pick(r, ["#DE4646", "#E8AC38", "#3B7ED8"]);

    /* Socle rocheux taillé en gradins (sculptRock) */
    B.sculptRock(mat4.mul(M, mat4.trs([0, 0, 0])), W * 0.84, 0.68, D * 0.86, "#9A9288", seed, 14);
    B.sculptRock(mat4.mul(M, mat4.trs([-W*0.44, 0, D*0.36], 0, 0.6, 0)), 1.4, 0.56, 1.3, "#8C847C", seed + 3, 10);
    B.sculptRock(mat4.mul(M, mat4.trs([W*0.46, 0, -D*0.32], 0, 1.2, 0)), 1.3, 0.54, 1.2, "#A29A90", seed + 6, 10);
    const M0 = mat4.mul(M, mat4.trs([0, 0.52, 0]));

    /* Enceinte extérieure + chemin de ronde + créneaux blancs contrastés */
    B.box(mat4.mul(M0, mat4.trs([0, wallH/2, 0])), W, wallH, D, stone, { mat: "stone", noBottom: true });
    B.box(mat4.mul(M0, mat4.trs([0, wallH + 0.06, 0])), W + 0.16, 0.12, D + 0.16, trimStone, { mat: "stone" });
    for (let x = -W/2 + 0.28; x <= W/2 - 0.28; x += 0.52) {
      if (Math.abs(x) > 0.72) B.box(mat4.mul(M0, mat4.trs([x, wallH + 0.22, D/2 + 0.02])), 0.26, 0.24, 0.18, trimStone, { mat: "stone" });
      B.box(mat4.mul(M0, mat4.trs([x, wallH + 0.22, -D/2 - 0.02])), 0.26, 0.24, 0.18, trimStone, { mat: "stone" });
    }
    for (let z = -D/2 + 0.28; z <= D/2 - 0.28; z += 0.52) {
      B.box(mat4.mul(M0, mat4.trs([W/2 + 0.02, wallH + 0.22, z])), 0.18, 0.24, 0.26, trimStone, { mat: "stone" });
      B.box(mat4.mul(M0, mat4.trs([-W/2 - 0.02, wallH + 0.22, z])), 0.18, 0.24, 0.26, trimStone, { mat: "stone" });
    }

    /* Salles intérieures de la cour (2 ailes à toits ardoise bleue entrecroisés, comme réf 06 !) */
    B.box(mat4.mul(M0, mat4.trs([0, 1.45, 0.15])), W - 0.72, 1.75, 1.45, stone, { mat: "stone", noBottom: true });
    addPitchedRoof(B, mat4.mul(M0, mat4.trs([0, 2.32, 0.15], 0, Math.PI/2, 0)), 1.55, 0.92, W - 0.56, roof, "roof_slate", "#3A5270", stone, "stone");
    B.box(mat4.mul(M0, mat4.trs([0, 1.58, 0.48])), 1.45, 1.95, 1.95, trimStone, { mat: "stone", noBottom: true });
    addPitchedRoof(B, mat4.mul(M0, mat4.trs([0, 2.55, 0.48])), 1.62, 0.88, 2.08, roof, "roof_slate", "#3A5270", trimStone, "stone");
    /* Petites fenêtres lumineuses chaudes sur les ailes de la cour */
    for (const fx of [-1.25, -0.78, 0.78, 1.25]) {
      addWindow(B, mat4.mul(M0, mat4.trs([fx, 1.78, 0.88])), 0.22, 0.34, "#4A443E", { glow: true, glass: "#FFD47A" });
    }

    /* 4 Tours d'angle rondes à mâchicoulis & couronne de créneaux blancs + toits coniques ardoise */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const th = wallH + 1.05 + (sz < 0 ? 0.38 : 0);
      const tM = mat4.mul(M0, mat4.trs([sx * (W/2 + 0.08), 0, sz * (D/2 + 0.08)]));
      B.cyl(tM, 0.58, 0.64, th, 10, stone, { mat: "stone" });
      B.cyl(mat4.mul(tM, mat4.trs([0, th - 0.18, 0])), 0.72, 0.60, 0.20, 10, trimStone, { mat: "stone" });
      if (B.lod < 2) {
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * TAU;
          B.box(mat4.mul(tM, mat4.trs([Math.cos(a)*0.64, th + 0.12, Math.sin(a)*0.64], 0, -a, 0)), 0.15, 0.24, 0.22, trimStone, { mat: "stone" });
        }
      }
      B.cyl(mat4.mul(tM, mat4.trs([0, th + 0.12, 0])), 0.02, 0.68, 1.38, 10, roof, { mat: "roof_slate" });
      B.cyl(mat4.mul(tM, mat4.trs([0, th + 1.46, 0])), 0.02, 0.02, 0.50, 5, "#604834", { mat: "wood" });
      B.box(mat4.mul(tM, mat4.trs([0.20, th + 1.82, 0])), 0.40, 0.18, 0.03, banner, { mat: "flat" });
    }

    /* Grand Donjon carré en fond de cour : encorbellement crénelé + 4 mini-tourelles d'angle + toit pyramidal bleu + lucarnes (EXACT réf 06 !) */
    const kW = 1.92, kD = 1.92, kH = 4.15, kz = -0.82;
    const kM = mat4.mul(M0, mat4.trs([0, 0, kz]));
    B.box(mat4.mul(kM, mat4.trs([0, kH/2, 0])), kW, kH, kD, stone, { mat: "stone", noBottom: true });
    B.box(mat4.mul(kM, mat4.trs([0, kH + 0.12, 0])), kW + 0.28, 0.24, kD + 0.28, trimStone, { mat: "stone" });
    /* Toit pyramidal bleu ardoise du donjon + lucarnes */
    B.cyl(mat4.mul(kM, mat4.trs([0, kH + 0.24, 0])), 0.02, 1.48, 1.75, 4, roof, { mat: "roof_slate", phase: Math.PI/4 });
    /* 4 mini-tourelles d'angle (échauguettes) aux 4 coins du donjon */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const eM = mat4.mul(kM, mat4.trs([sx * (kW/2 + 0.08), kH - 0.18, sz * (kD/2 + 0.08)]));
      B.cyl(eM, 0.24, 0.20, 0.56, 8, trimStone, { mat: "stone" });
      B.cyl(mat4.mul(eM, mat4.trs([0, 0.56, 0])), 0.015, 0.30, 0.68, 8, roof, { mat: "roof_slate" });
    }
    /* Lucarne en façade du toit du donjon */
    B.box(mat4.mul(kM, mat4.trs([0, kH + 0.68, 0.56])), 0.48, 0.46, 0.48, trimStone, { mat: "stone" });
    B.prism(mat4.mul(kM, mat4.trs([0, kH + 0.91, 0.56])), 0.60, 0.32, 0.56, roof, { mat: "roof_slate", noBottom: true });
    addWindow(B, mat4.mul(kM, mat4.trs([0, kH + 0.66, 0.80])), 0.20, 0.26, "#4A443E", { glow: true, glass: "#FFD47A" });
    /* Fenêtres fines du donjon */
    for (const sx of [-0.46, 0.46]) {
      addWindow(B, mat4.mul(kM, mat4.trs([sx, kH - 0.68, kD/2 + 0.01])), 0.22, 0.38, "#4A443E", { glow: true, glass: "#FFD47A" });
    }

    /* Porte d'entrée voûtée en retrait + escalier 6 marches avec balustrades latérales (réf 06 !) */
    B.box(mat4.mul(M0, mat4.trs([0, 0.95, D/2 + 0.18])), 1.48, 1.90, 0.48, trimStone, { mat: "stone", noBottom: true });
    B.box(mat4.mul(M0, mat4.trs([0, 0.58, D/2 + 0.41])), 0.78, 1.12, 0.08, "#2C2420", { mat: "flat" });
    for (let s = 0; s < 6; s++) {
      B.box(mat4.mul(M, mat4.trs([0, 0.05 + s * 0.09, D/2 + 1.56 - s * 0.21])), 1.06, 0.10, 0.24, trimStone, { mat: "stone", noBottom: true });
    }
    /* Balustrades en pierre encadrant l'escalier */
    for (const sx of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx * 0.60, 0.34, D/2 + 1.00], 0.38, 0, 0)), 0.14, 0.34, 1.38, trimStone, { mat: "stone" });
    }
    /* Petits arbres low-poly stylisés autour du socle rocheux (réf 06 !) */
    for (const [tx, tz, rad] of [[-W/2-0.68, D/2-0.1, 0.44], [W/2+0.68, D/2-0.2, 0.48], [W/2+0.58, -D/2+0.35, 0.42], [-W/2-0.52, -D/2+0.5, 0.38]]) {
      B.cyl(mat4.mul(M, mat4.trs([tx, 0, tz])), 0.05, 0.08, 0.48, 6, "#6A4C36", { mat: "bark" });
      B.umbrellaDome(mat4.mul(M, mat4.trs([tx, 0.45, tz])), rad, rad * 0.85, 6, "leaf_oak", "#2C6234", "#78C652");
      B.umbrellaDome(mat4.mul(M, mat4.trs([tx, 0.68, tz], 0, 0.5, 0)), rad * 0.72, rad * 0.65, 6, "leaf_oak", "#3C7A3C", "#94DA5E");
    }
  }

  /* 1E. Palais royal (coupoles lisses turquoise + nervures dorées en relief) */
  function palais(B, M, seed) {
    const r = rng(seed);
    const W = 5.4, D = 2.9, H = 2.45;
    const marble = "#F8F2E6", cream = "#E6D6B8", gold = "#F2C64C";
    const domeCol = pick(r, ["#3E8E9E", "#4A78AC", "#745EA0"]);

    B.box(mat4.mul(M, mat4.trs([0, 0.24, 0])), W + 0.54, 0.48, D + 0.54, cream, { mat: "marble", noBottom: true });
    for (let s = 0; s < 3; s++) {
      B.box(mat4.mul(M, mat4.trs([0, 0.08 + s * 0.14, D/2 + 0.34 + (2-s)*0.24])), 2.35 - s*0.16, 0.14, 0.30, marble, { mat: "marble", noBottom: true });
    }
    B.box(mat4.mul(M, mat4.trs([0, 0.48 + H/2, 0])), W, H, D, marble, { mat: "marble", noBottom: true });
    for (const sx of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx * (W/2 - 0.65), 0.48 + H/2 + 0.12, 0.24])), 1.38, H + 0.24, D + 0.34, marble, { mat: "marble", noBottom: true });
      B.box(mat4.mul(M, mat4.trs([sx * (W/2 - 0.65), 0.48 + H + 0.30, 0.24])), 1.54, 0.16, D + 0.50, cream, { mat: "marble" });
      B.lathe(mat4.mul(M, mat4.trs([sx * (W/2 - 0.65), 0.48 + H + 0.38, 0.24])),
        [[0,0.62],[0.24,0.60],[0.52,0.44],[0.74,0.18],[0.86,0.02]], 12, domeCol, { mat: "flat" });
      B.cyl(mat4.mul(M, mat4.trs([sx * (W/2 - 0.65), 0.48 + H + 1.22, 0.24])), 0.015, 0.045, 0.38, 6, gold, { mat: "flat" });
    }
    B.box(mat4.mul(M, mat4.trs([0, 0.48 + H + 0.08, 0])), W + 0.24, 0.16, D + 0.24, gold, { mat: "flat" });

    /* Grande coupole centrale lisse + 8 nervures dorées en relief */
    B.cyl(mat4.mul(M, mat4.trs([0, 0.48 + H + 0.16, 0])), 1.08, 1.14, 0.72, 14, marble, { mat: "marble" });
    B.lathe(mat4.mul(M, mat4.trs([0, 0.48 + H + 0.88, 0])),
      [[0,1.12],[0.38,1.08],[0.82,0.84],[1.18,0.44],[1.42,0.14],[1.56,0.02]], 16, domeCol, { mat: "flat" });
    if (B.lod < 2) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        B.tube(mat4.mul(M, mat4.trs([0, 0.48 + H + 0.88, 0], 0, a, 0)),
          [[0,0,1.13,0.035],[0,0.40,1.08,0.032],[0,0.84,0.84,0.028],[0,1.20,0.44,0.024],[0,1.54,0.03,0.02]], 4, gold, { mat: "flat" });
      }
    }
    B.cyl(mat4.mul(M, mat4.trs([0, 0.48 + H + 2.40, 0])), 0.16, 0.20, 0.28, 8, gold, { mat: "flat" });
    B.cyl(mat4.mul(M, mat4.trs([0, 0.48 + H + 2.68, 0])), 0.01, 0.05, 0.44, 6, gold, { mat: "flat" });

    for (let i = 0; i < 4; i++) {
      const cx = -0.92 + i * 0.613;
      B.cyl(mat4.mul(M, mat4.trs([cx, 0.48, D/2 + 0.34])), 0.11, 0.13, H - 0.12, 10, marble, { mat: "marble" });
      B.box(mat4.mul(M, mat4.trs([cx, 0.48 + H - 0.08, D/2 + 0.34])), 0.28, 0.10, 0.28, gold, { mat: "flat" });
    }
    B.prism(mat4.mul(M, mat4.trs([0, 0.48 + H + 0.06, D/2 + 0.26])), 2.48, 0.72, 0.56, cream, { mat: "marble", noBottom: true });
    for (const fx of [-2.05, -1.22, 1.22, 2.05]) {
      const zf = Math.abs(fx) > 1.6 ? D/2 + 0.41 : D/2 + 0.02;
      addWindow(B, mat4.mul(M, mat4.trs([fx, 1.28, zf])), 0.44, 0.64, gold);
      addWindow(B, mat4.mul(M, mat4.trs([fx, 2.22, zf])), 0.42, 0.56, gold);
    }
    B.box(mat4.mul(M, mat4.trs([0, 1.22, D/2 + 0.02])), 0.92, 1.48, 0.10, "#5E3A24", { mat: "wood" });
    for (const sx of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx * 1.48, 0.22, D/2 + 0.86])), 0.42, 0.44, 0.42, cream, { mat: "marble", noBottom: true });
      B.foliageCluster(mat4.mul(M, mat4.trs([sx * 1.48, 0.78, D/2 + 0.86])), 0.42, "leaf_bush", "#2A5E34", "#72C254", seed + sx*13, 8);
    }
  }

  /* 1F. Temple antique */
  function temple(B, M, seed) {
    const r = rng(seed);
    const W = 3.7, D = 5.0, colH = 2.45;
    const marble = "#F8F2E6", warm = "#E6DAC4";
    const roof = pick(r, ["#CC6442", "#D6724A", "#AE543A"]);
    const frieze = pick(r, ["#3C6C98", "#A4423A", "#3E7A6C"]);

    for (let s = 0; s < 3; s++) {
      B.box(mat4.mul(M, mat4.trs([0, 0.10 + s*0.18, 0])), W + 0.72 - s*0.24, 0.18, D + 0.72 - s*0.24, s % 2 ? warm : marble, { mat: "marble", noBottom: true });
    }
    const baseY = 0.54;
    B.box(mat4.mul(M, mat4.trs([0, baseY + colH/2, -0.15])), W - 1.38, colH - 0.08, D - 1.72, warm, { mat: "marble", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, baseY + 0.96, (D - 1.72)/2 - 0.12])), 0.92, 1.88, 0.10, "#8C6238", { mat: "wood" });
    B.box(mat4.mul(M, mat4.trs([0, baseY + 0.96, (D - 1.72)/2 - 0.07])), 0.76, 1.72, 0.06, "#C49448", { mat: "flat" });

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
    B.box(mat4.mul(M, mat4.trs([0, baseY + colH + 0.20, 0])), W + 0.14, 0.22, D + 0.14, marble, { mat: "marble" });
    B.box(mat4.mul(M, mat4.trs([0, baseY + colH + 0.38, 0])), W + 0.06, 0.16, D + 0.06, frieze, { mat: "stone" });
    addPitchedRoof(B, mat4.mul(M, mat4.trs([0, baseY + colH + 0.46, 0])), W + 0.32, 1.02, D + 0.34, roof, "roof_tile", "#E4D4B4", marble, "marble");
    for (const sz of [-1, 1]) {
      B.ico(mat4.mul(M, mat4.trs([0, baseY + colH + 1.62, sz * (D/2 + 0.24)])), 0.16, "#F0C248", { subdiv: 0 });
    }
    for (const sx of [-1, 1]) {
      const bM = mat4.mul(M, mat4.trs([sx * 1.15, 0, D/2 + 0.62]));
      B.cyl(bM, 0.16, 0.22, 0.68, 8, "#6E645C", { mat: "stone" });
      B.cyl(mat4.mul(bM, mat4.trs([0, 0.66, 0])), 0.28, 0.14, 0.18, 8, "#504A46", { mat: "flat" });
      B.ico(mat4.mul(bM, mat4.trs([0, 0.92, 0])), 0.18, "#FF9E38", { subdiv: 0, scale: [0.85, 1.45, 0.85], o: { mat: "emissive" } });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ARBRES (6 essences — Foliage Cards tangentes + rubans courbés continus)
     ═══════════════════════════════════════════════════════════════════════ */

  function addBarkTrunk(B, M, r, h, rBot, rTop, barkCol, lean = 0.22) {
    const lx = range(r, -lean, lean), lz = range(r, -lean, lean);
    B.tube(M, [
      [0, 0, 0, rBot * 1.35],
      [lx * 0.25, h * 0.30, lz * 0.25, rBot * 0.92],
      [lx * 0.65, h * 0.68, lz * 0.65, (rBot + rTop) * 0.52],
      [lx, h, lz, rTop]
    ], 7, barkCol, { mat: "bark" });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + range(r, -0.35, 0.35), rr = rBot * 2.15;
      B.tube(M, [
        [Math.cos(a) * rBot * 0.45, 0.28, Math.sin(a) * rBot * 0.45, rBot * 0.44],
        [Math.cos(a) * rr * 0.65, 0.10, Math.sin(a) * rr * 0.65, rBot * 0.26],
        [Math.cos(a) * rr, 0.0, Math.sin(a) * rr, rBot * 0.10]
      ], 5, barkCol, { mat: "bark" });
    }
    return [lx, h, lz];
  }

  /* 2A. Chêne feuillu (coussins-parapluies arrondis superposés + feuilles tangentes en bordure, réf 14 !) */
  function arbre_chene(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 1.9, 2.3), bark = pick(r, ["#6E4E38", "#5E4432", "#78583E"]);
    const colBot = pick(r, ["#245434", "#2A5C36", "#305E32"]);
    const colMid = pick(r, ["#5AA848", "#62B04C", "#6AB044"]);
    const colTop = pick(r, ["#A0E464", "#AAE86A", "#B4E25E"]);

    const top = addBarkTrunk(B, M, r, h, 0.28, 0.15, bark, 0.16);
    const ctr = Builder.xform([top[0], h + 0.85, top[2]], M);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + range(r, -0.3, 0.3);
      const dist = range(r, 0.72, 0.98), by = h + range(r, 0.15, 0.45);
      const bx = top[0] + Math.cos(a) * dist, bz = top[2] + Math.sin(a) * dist;
      B.tube(M, [[top[0], h * 0.82, top[2], 0.11], [bx, by + 0.25, bz, 0.05]], 5, bark, { mat: "bark" });
      B.umbrellaDome(mat4.mul(M, mat4.trs([bx, by, bz], range(r,-0.22,0.22), a, range(r,-0.22,0.22))), range(r, 1.10, 1.32), 0.56, 6, "leaf_oak", colBot, colMid, ctr);
    }
    B.umbrellaDome(mat4.mul(M, mat4.trs([top[0], h + 0.36, top[2]], 0, 0.3, 0)), 1.68, 0.76, 6, "leaf_oak", colBot, colMid, ctr);
    B.umbrellaDome(mat4.mul(M, mat4.trs([top[0], h + 0.82, top[2]], 0, 0.85, 0)), 1.44, 0.68, 6, "leaf_oak", colMid, colTop, ctr);
    B.umbrellaDome(mat4.mul(M, mat4.trs([top[0], h + 1.24, top[2]], 0, 1.4, 0)), 1.02, 0.52, 6, "leaf_oak", colMid, colTop, ctr);
  }

  /* 2B. Sapin conifère (silhouette conique dense continue, jupes larges, flèche pointue, ZERO pompon !) */
  function arbre_sapin(B, M, seed) {
    const r = rng(seed);
    const totalH = range(r, 4.4, 5.1), tiers = 7;
    const bark = "#5C402C";
    const colBot = pick(r, ["#1B4634", "#184232", "#224E36"]);
    const colTop = pick(r, ["#4C9662", "#58A26A", "#468E68"]);

    B.cyl(M, 0.04, 0.25, totalH * 0.94, 7, bark, { mat: "bark" });
    for (let t = 0; t < tiers; t++) {
      const f = t / (tiers - 1);
      const y = 0.82 + f * (totalH - 1.25);
      const rad = (1.72 * (1 - f * 0.82)) * range(r, 0.94, 1.06);
      const nCards = Math.max(5, Math.round(11 - f * 5));
      const ctr = Builder.xform([0, y + 0.15, 0], M);
      for (let i = 0; i < nCards; i++) {
        const a = (i / nCards) * TAU + t * 0.58 + range(r, -0.14, 0.14);
        const cx = Math.cos(a) * rad * 0.42, cz = Math.sin(a) * rad * 0.42;
        /* Incline vers le bas en bas, vers le haut à la cime pour un profil sapin pointu ! */
        const tilt = 0.72 - f * 0.52;
        const Mc = mat4.mul(M, mat4.trs([cx, y, cz], 0, -a + Math.PI/2, 0));
        B.card(mat4.mul(Mc, mat4.trs([0, 0, 0], tilt, 0, 0)), rad * 1.38, rad * 1.22, "leaf_pine", colBot, colTop, ctr);
      }
    }
    /* Flèche sommitale pointue (3 cards verticales croisées, parfaitement reliées !) */
    const tipCtr = Builder.xform([0, totalH - 0.35, 0], M);
    for (let i = 0; i < 3; i++) {
      B.card(mat4.mul(M, mat4.trs([0, totalH - 0.24, 0], 0, (i / 3) * Math.PI, 0)), 0.56, 0.92, "leaf_pine", colBot, colTop, tipCtr);
    }
  }

  /* 2C. Cerisier Sakura */
  function arbre_cerisier(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 1.95, 2.35), bark = "#4C343A";
    const colBot = "#D86A94", colTop = "#FFE8F2";

    const top = addBarkTrunk(B, M, r, h, 0.22, 0.13, bark, 0.34);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + range(r, -0.35, 0.35);
      const dist = range(r, 0.90, 1.38), by = h + range(r, 0.28, 0.82);
      const bx = top[0] + Math.cos(a) * dist, bz = top[2] + Math.sin(a) * dist;
      B.tube(M, [[top[0], h * 0.82, top[2], 0.10], [bx, by, bz, 0.045]], 5, bark, { mat: "bark" });
      B.foliageCluster(mat4.mul(M, mat4.trs([bx, by + 0.18, bz])), range(r, 0.86, 1.08), "leaf_sakura", colBot, colTop, seed + i * 23, 12);
    }
    B.foliageCluster(mat4.mul(M, mat4.trs([top[0], h + 0.98, top[2]])), 1.14, "leaf_sakura", colBot, colTop, seed + 77, 14);
    if (B.lod < 2) {
      for (let i = 0; i < 14; i++) {
        const a = r() * TAU, d = range(r, 0.45, 1.75);
        B.box(mat4.mul(M, mat4.trs([Math.cos(a)*d, 0.02, Math.sin(a)*d], 0, r()*TAU, 0)), 0.14, 0.02, 0.10, i%2 ? "#FFB6D0" : "#FFE0EC", { mat: "flat", noBottom: true });
      }
    }
  }

  /* 2D. Palmier tropical (tronc à anneaux horizontaux + 9 palmes en ruban courbé continu 4 segments !) */
  function arbre_palmier(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 3.6, 4.3), curve = range(r, 0.72, 1.12), dir = r() * TAU;
    const dx = Math.cos(dir), dz = Math.sin(dir);
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, bend = Math.sin(t * Math.PI * 0.68) * curve;
      pts.push([dx * bend, t * h, dz * bend, 0.25 - t * 0.12]);
    }
    B.tube(M, pts, 7, "#96724C", { mat: "bark" });
    /* Anneaux horizontaux du tronc de palmier */
    if (B.lod < 2) {
      for (let i = 1; i < 8; i++) {
        const p = pts[i];
        B.cyl(mat4.mul(M, mat4.trs([p[0], p[1], p[2]])), p[3]*1.16, p[3]*1.04, 0.12, 7, "#7C5A38", { mat: "bark" });
      }
    }
    const top = pts[pts.length - 1];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.4;
      B.ico(mat4.mul(M, mat4.trs([top[0] + Math.cos(a)*0.18, top[1] - 0.14, top[2] + Math.sin(a)*0.18])), 0.14, "#684426", { subdiv: 1, smooth: true, o: { mat: "bark" } });
    }
    /* 9 palmes continues courbées (bentCard 4 segments = 1 seul ruban sans coupure !) */
    const ctr = Builder.xform([top[0], top[1] - 0.2, top[2]], M);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + range(r, -0.15, 0.15);
      const len = range(r, 1.75, 2.25), lift = range(r, 0.48, 0.78), droop = range(r, 0.45, 0.85);
      const Mf = mat4.mul(M, mat4.trs([top[0], top[1] + 0.06, top[2]], 0, -a + Math.PI/2, 0));
      B.bentCard(Mf, 0.96, [
        [0.0,            0.0,        0.55],
        [lift * 0.85,    len * 0.34, 1.00],
        [lift * 0.65,    len * 0.70, 0.92],
        [lift*0.2-droop, len * 1.02, 0.45]
      ], "leaf_palm", "#2A6632", "#88D45C", ctr);
    }
  }

  /* 2E. Saule pleureur (palette unifiée + rideaux de lianes courbés en cascade façon réf 15 !) */
  function arbre_saule(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 2.35, 2.75), bark = "#5E5244";
    const colBot = "#386E42", colTop = "#92D46E";

    const top = addBarkTrunk(B, M, r, h, 0.30, 0.16, bark, 0.22);
    /* Couronne supérieure en feuilles fines leaf_bush (même échelle que les lianes !) */
    B.foliageCluster(mat4.mul(M, mat4.trs([top[0], h + 0.74, top[2]])), 1.38, "leaf_bush", colBot, colTop, seed + 11, 16);
    /* 16 cascades de lianes courbées (bentCard : sortent de la couronne en arc puis tombent) */
    const ctr = Builder.xform([top[0], h + 0.5, top[2]], M);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + range(r, -0.10, 0.10);
      const rad = range(r, 0.68, 1.05), vh = range(r, 1.85, 2.45);
      const Mv = mat4.mul(M, mat4.trs([top[0], h + 0.85, top[2]], 0, -a + Math.PI/2, 0));
      B.bentCard(Mv, range(r, 0.76, 1.02), [
        [0.0,         rad * 0.65, 0.75],
        [-0.25,       rad * 1.18, 1.00],
        [-vh * 0.55,  rad * 1.36, 0.96],
        [-vh,         rad * 1.24, 0.72]
      ], "leaf_vine", colBot, colTop, ctr);
    }
  }

  /* 2F. Bouleau doré */
  function arbre_bouleau(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 3.1, 3.7), bark = "#F2EEE6";
    const colBot = "#7EA234", colTop = "#F6DE5E";

    const top = addBarkTrunk(B, M, r, h, 0.16, 0.08, bark, 0.18);
    for (let i = 0; i < 8; i++) {
      const t = 0.14 + i * 0.105;
      B.cyl(mat4.mul(M, mat4.trs([top[0]*t*0.65, t*h, top[2]*t*0.65])), 0.165 - t*0.075, 0.168 - t*0.075, 0.07, 7, "#3A3634", { mat: "flat" });
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + range(r, -0.3, 0.3), t = 0.58 + (i / 5) * 0.42, dist = range(r, 0.45, 0.82);
      B.foliageCluster(mat4.mul(M, mat4.trs([top[0]*0.8 + Math.cos(a)*dist, h*t + 0.35, top[2]*0.8 + Math.sin(a)*dist])), range(r, 0.68, 0.88), "leaf_oak", colBot, colTop, seed + i*31, 10);
    }
    B.foliageCluster(mat4.mul(M, mat4.trs([top[0], h + 0.68, top[2]])), 0.94, "leaf_oak", colBot, colTop, seed + 88, 12);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. BUISSONS & PLANTES (5 types — réfs 12 & 13 : feuilles ovales, fleurs peintes, fougères, roseaux, lotus !)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 3A. Buisson sauvage (coussins bombés arrondis imbriqués façon réf 13, zéro pointe !) */
  function buisson_rond(B, M, seed) {
    const r = rng(seed);
    const colBot = pick(r, ["#22522C", "#285A32", "#1E4C30"]);
    const colMid = pick(r, ["#4E9A44", "#58A448", "#48964A"]);
    const colTop = pick(r, ["#8CD458", "#98DC62", "#84CE5C"]);
    const ctr = Builder.xform([0, 0.35, 0], M);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + r() * 0.4;
      B.umbrellaDome(mat4.mul(M, mat4.trs([Math.cos(a)*0.34, 0.02, Math.sin(a)*0.34], Math.sin(a)*0.18, a, -Math.cos(a)*0.18)), 0.80, 0.44, 6, "leaf_bush", colBot, colMid, ctr);
    }
    B.umbrellaDome(mat4.mul(M, mat4.trs([0, 0.14, 0], 0, 0.25, 0)), 1.02, 0.56, 6, "leaf_bush", colBot, colMid, ctr);
    B.umbrellaDome(mat4.mul(M, mat4.trs([0, 0.38, 0], 0, 0.92, 0)), 0.76, 0.44, 6, "leaf_bush", colMid, colTop, ctr);
  }

  /* 3B. Buisson à baies (coussins arrondis réf 13 + petites grappes de baies lisses) */
  function buisson_baies(B, M, seed) {
    const r = rng(seed);
    const berry = pick(r, ["#E83C4C", "#4A6EE8", "#F48E30"]);
    const ctr = Builder.xform([0, 0.35, 0], M);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.3;
      B.umbrellaDome(mat4.mul(M, mat4.trs([Math.cos(a)*0.30, 0.02, Math.sin(a)*0.30], 0, a, 0)), 0.82, 0.44, 6, "leaf_bush", "#204C2C", "#4E9844", ctr);
    }
    B.umbrellaDome(mat4.mul(M, mat4.trs([0, 0.16, 0], 0, 0.52, 0)), 0.98, 0.54, 6, "leaf_bush", "#2E6A36", "#7EC652", ctr);
    B.umbrellaDome(mat4.mul(M, mat4.trs([0, 0.38, 0], 0, 1.15, 0)), 0.70, 0.42, 6, "leaf_bush", "#4A9442", "#94DA5E", ctr);
    const nG = B.lod >= 2 ? 5 : 10;
    for (let i = 0; i < nG; i++) {
      const a = (i / nG) * TAU + range(r, -0.2, 0.2), h = range(r, 0.26, 0.68), rad = (1.0 - h * 0.58) * 0.86;
      const bx = Math.cos(a) * rad, bz = Math.sin(a) * rad;
      for (let k = 0; k < 3; k++) {
        const ka = (k / 3) * TAU;
        B.ico(mat4.mul(M, mat4.trs([bx + Math.cos(ka)*0.048, h + (k===0?0.035:-0.015), bz + Math.sin(ka)*0.048])), 0.042, berry, { subdiv: 0, smooth: true, noise: 0.02 });
      }
    }
  }

  /* 3C. Buisson fleuri (coussins bombés + fleurs peintes superposées, réf 13 !) */
  function buisson_fleurs(B, M, seed) {
    const r = rng(seed);
    const pal = pick(r, [["#F06498","#FFC0D8"], ["#5898F8","#B8DCFF"], ["#F68448","#FFD284"]]);
    const ctr = Builder.xform([0, 0.35, 0], M);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.2;
      B.umbrellaDome(mat4.mul(M, mat4.trs([Math.cos(a)*0.30, 0.02, Math.sin(a)*0.30], 0, a, 0)), 0.84, 0.44, 6, "leaf_bush", "#225430", "#529C46", ctr);
    }
    B.umbrellaDome(mat4.mul(M, mat4.trs([0, 0.16, 0], 0, 0.48, 0)), 1.00, 0.54, 6, "leaf_bush", "#306E38", "#84CC56", ctr);
    B.umbrellaDome(mat4.mul(M, mat4.trs([0, 0.38, 0], 0, 1.02, 0)), 0.72, 0.42, 6, "leaf_bush", "#4A9644", "#9CE062", ctr);
    B.umbrellaDome(mat4.mul(M, mat4.trs([0, 0.20, 0], 0, 0.78, 0)), 1.03, 0.58, 6, "leaf_flower", pal[0], pal[1], ctr);
    B.umbrellaDome(mat4.mul(M, mat4.trs([0, 0.42, 0], 0, 1.45, 0)), 0.76, 0.46, 6, "leaf_flower", pal[0], pal[1], ctr);
  }

  /* 3D. Haie taillée de jardin */
  function buisson_haie(B, M, seed) {
    const r = rng(seed);
    const len = range(r, 2.2, 2.8);
    B.box(mat4.mul(M, mat4.trs([0, 0.12, 0])), len + 0.18, 0.24, 0.92, "#9E988E", { mat: "stone", noBottom: true });
    B.box(mat4.mul(M, mat4.trs([0, 0.66, 0])), len - 0.12, 0.78, 0.62, "#2E6236", { mat: "leaf_bush", noBottom: true });
    for (let i = 0; i < 5; i++) {
      const x = -len/2 + 0.34 + (i / 4) * (len - 0.68);
      B.foliageCluster(mat4.mul(M, mat4.trs([x, 0.68, 0])), 0.58, "leaf_bush", "#245630", "#78C452", seed + i*17, 10);
    }
  }

  /* 3E. Fougère, Roseaux à massette & Lotus sculpté (façon réf 12-plantes-lotus-roseaux-fougere.jpg !) */
  function buisson_fougere(B, M, seed) {
    const r = rng(seed);
    const ctr = Builder.xform([0, 0.45, 0], M);
    /* 10 vraies frondes de fougères pennées courbées en arc (bentCard 3 segments) */
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + range(r, -0.15, 0.15);
      const len = range(r, 0.85, 1.25), h = range(r, 0.58, 0.86);
      const Mf = mat4.mul(M, mat4.trs([0, 0.04, 0], 0, -a + Math.PI/2, 0));
      B.bentCard(Mf, 0.62, [
        [0.0,     0.05,       0.55],
        [h * 0.7, len * 0.38, 1.00],
        [h * 0.9, len * 0.75, 0.82],
        [h * 0.5, len * 1.05, 0.35]
      ], "leaf_fern", "#265E34", "#8AD25A", ctr);
    }
    /* 4 Roseaux fins avec massette brune veloutée en haut (réf 12 !) */
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.5 + range(r, -0.2, 0.2), d = range(r, 0.16, 0.32), rh = range(r, 1.15, 1.55);
      const Mr = mat4.mul(M, mat4.trs([Math.cos(a)*d, 0, Math.sin(a)*d], range(r,-0.12,0.12), 0, range(r,-0.12,0.12)));
      B.cyl(Mr, 0.022, 0.032, rh, 6, "#5C8E46", { mat: "flat" });
      B.cyl(mat4.mul(Mr, mat4.trs([0, rh * 0.74, 0])), 0.052, 0.052, 0.26, 7, "#6E4228", { mat: "bark" });
    }
    /* 2 Fleurs de Lotus sculptées en couronnes de pétales courbés (fini les cailloux roses !) */
    for (let f = 0; f < 2; f++) {
      const lx = f === 0 ? 0.24 : -0.22, lz = f === 0 ? 0.26 : 0.18, ly = 0.16 + f * 0.06;
      const Ml = mat4.mul(M, mat4.trs([lx, ly, lz]));
      B.ico(Ml, 0.065, "#FFD858", { subdiv: 0 });
      for (let ring = 0; ring < 2; ring++) {
        const np = ring === 0 ? 6 : 5, tilt = ring === 0 ? 0.85 : 0.45, sc = ring === 0 ? 0.18 : 0.14;
        const pCol = ring === 0 ? "#FF8CB4" : "#FFD4E4";
        for (let p = 0; p < np; p++) {
          const pa = (p / np) * TAU + ring * 0.32;
          const Mp = mat4.mul(Ml, mat4.trs([Math.cos(pa)*0.06, 0, Math.sin(pa)*0.06], 0, -pa + Math.PI/2, 0));
          B.box(mat4.mul(Mp, mat4.trs([0, sc*0.45, sc*0.35], tilt, 0, 0)), sc*0.58, sc, 0.025, pCol, { mat: "flat" });
        }
      }
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. PIERRES & ROCHERS (5 types — vrai Edge-Highlight géométrique, galets lisses, cristaux purs !)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 4A. Rocher moussu (monolithe incliné calcaire/granit à arêtes blanches nettes façon réf 16) */
  function pierre_mousse(B, M, seed) {
    const r = rng(seed);
    const col = pick(r, ["#A4A6A8", "#ACA8A0", "#9EA4AA"]);
    B.sculptRock(mat4.mul(M, mat4.trs([0, 0, 0], 0.08, r()*TAU, -0.10)), 1.08, 1.72, 0.84, col, seed, 13);
    B.sculptRock(mat4.mul(M, mat4.trs([0.82, 0, 0.36], 0.12, r()*TAU, 0.14)), 0.72, 0.94, 0.64, "#929498", seed + 7, 11);
    B.sculptRock(mat4.mul(M, mat4.trs([-0.74, 0, -0.28], -0.06, r()*TAU, 0.12)), 0.58, 0.66, 0.52, "#B0ACA6", seed + 13, 10);
    B.umbrellaDome(mat4.mul(M, mat4.trs([0.08, 1.30, 0.06])), 0.56, 0.22, 6, "leaf_bush", "#346A34", "#8CD258");
    if (B.lod < 2) B.card(mat4.mul(M, mat4.trs([0.52, 0.36, 0.80], 0.30, 0.4, 0)), 0.56, 0.64, "leaf_fern", "#2E6434", "#7CC654");
  }

  /* 4B. Galets de rivière (vraies pierres lisses & polies à normales douces !) */
  function pierre_galets(B, M, seed) {
    const r = rng(seed);
    const cols = ["#A29E96", "#8A9098", "#B6AEA2", "#7E868E"];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + range(r, -0.25, 0.25), d = i === 0 ? 0 : range(r, 0.46, 0.96);
      const sx = i === 0 ? 0.92 : range(r, 0.34, 0.58), sy = sx * range(r, 0.44, 0.58), sz = sx * range(r, 0.76, 1.0);
      B.ico(mat4.mul(M, mat4.trs([Math.cos(a)*d, sy * 0.58, Math.sin(a)*d], 0, r()*TAU, 0)), 1.0, cols[i % cols.length],
        { subdiv: 1, scale: [sx, sy, sz], noise: 0.06, seed: seed + i*5, smooth: true, o: { mat: "rock" } });
    }
    if (B.lod < 2) B.card(mat4.mul(M, mat4.trs([-0.68, 0.36, 0.35], 0.15, 0.7, 0)), 0.58, 0.78, "leaf_fern", "#2A6036", "#7AC456");
  }

  /* 4C. Menhir runique (monolithe asymétrique sculptRock + runes propres en relief sans Z-fighting !) */
  function pierre_menhir(B, M, seed) {
    const r = rng(seed);
    const runeCol = pick(r, ["#5CE8FF", "#C288FF", "#74FFB0"]);
    B.sculptRock(mat4.mul(M, mat4.trs([0, 0, 0], 0.03, 0.2, -0.04)), 0.76, 3.05, 0.52, "#7C808A", seed, 14);
    /* Runes géométriques (chevrons & losanges lumineux bien décalés sur la face avant) */
    for (let i = 0; i < 3; i++) {
      const ry = 0.85 + i * 0.55, rz = 0.52 - i * 0.05;
      B.box(mat4.mul(M, mat4.trs([-0.08, ry, rz], 0, 0, 0.55)), 0.22, 0.055, 0.04, runeCol, { mat: "emissive" });
      B.box(mat4.mul(M, mat4.trs([ 0.08, ry, rz], 0, 0,-0.55)), 0.22, 0.055, 0.04, runeCol, { mat: "emissive" });
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.4;
      B.sculptRock(mat4.mul(M, mat4.trs([Math.cos(a)*1.08, 0, Math.sin(a)*1.08], 0, a, 0)), 0.34, 0.42, 0.28, "#8A8E96", seed + i*9, 9);
    }
    B.foliageCluster(mat4.mul(M, mat4.trs([-0.46, 0.26, 0.44])), 0.38, "leaf_bush", "#2A5A32", "#74C052", seed + 44, 7);
  }

  /* 4D. Amas de cristaux (shader cristal pur flag=4 + dégradé sommet-base sans texture roche !) */
  function pierre_cristal(B, M, seed) {
    const r = rng(seed);
    const pal = pick(r, [["#1B8CB8","#9AF6FF"], ["#6A34B8","#E8C4FF"], ["#1E9E6C","#B0FFE0"], ["#B82E64","#FFC0D8"]]);
    B.sculptRock(mat4.mul(M, mat4.trs([0, 0, 0])), 1.18, 0.62, 1.08, "#4A4E5A", seed, 12);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + range(r, -0.25, 0.25);
      const dist = i === 0 ? 0 : range(r, 0.28, 0.68);
      const ch = i === 0 ? range(r, 1.85, 2.35) : range(r, 0.85, 1.60);
      const cr = i === 0 ? 0.28 : range(r, 0.14, 0.23);
      const tilt = i === 0 ? 0.07 : range(r, 0.22, 0.54);
      const Mc = mat4.mul(M, mat4.trs([Math.cos(a)*dist, 0.28, Math.sin(a)*dist], Math.sin(a)*tilt, a, -Math.cos(a)*tilt));
      B.cyl(Mc, cr * 0.86, cr, ch * 0.72, 6, pal[0], { mat: "crystal", colBot: pal[0], colTop: pal[1] });
      B.cyl(mat4.mul(Mc, mat4.trs([0, ch * 0.72, 0])), 0.01, cr * 0.86, ch * 0.34, 6, pal[1], { mat: "crystal", colBot: pal[1], colTop: "#FFFFFF" });
    }
  }

  /* 4E. Falaise stratifiée (6 dalles sculptRock asymétriques en gradins naturels, fini les pots de fleurs !) */
  function pierre_falaise(B, M, seed) {
    const r = rng(seed);
    const strata = [
      [0.0,  0.00, 0.0,  1.45, 0.82, 1.10, "#C48458"],
      [-0.22,0.52, 0.12, 1.18, 0.76, 0.92, "#B4744C"],
      [0.28, 0.44,-0.16, 0.95, 0.66, 0.84, "#D29668"],
      [-0.14,1.02,-0.08, 0.96, 0.72, 0.78, "#CC8E60"],
      [0.16, 1.48, 0.06, 0.72, 0.62, 0.62, "#A66A44"],
      [0.88, 0.00, 0.58, 0.52, 0.46, 0.48, "#B87C52"]
    ];
    strata.forEach(([x, y, z, rx, ry, rz, col], idx) => {
      B.sculptRock(mat4.mul(M, mat4.trs([x, y, z], 0, idx * 0.7 + r()*0.4, 0)), rx, ry, rz, col, seed + idx * 11, 11);
    });
    B.foliageCluster(mat4.mul(M, mat4.trs([0.82, 0.32, 0.62])), 0.38, "leaf_bush", "#4A6C34", "#98B852", seed + 19, 7);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. DIORAMA COMPLET (socle rocheux sculpté + herbe peinte + village V4)
     ═══════════════════════════════════════════════════════════════════════ */
  function diorama_village(B, M, seed) {
    const r = rng(seed);
    /* Base rocheuse organique multi-blocs sculptRock */
    B.sculptRock(mat4.mul(M, mat4.trs([0, -1.05, 0])), 5.5, 1.25, 5.2, "#867868", seed + 201, 14);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.3;
      B.sculptRock(mat4.mul(M, mat4.trs([Math.cos(a)*3.5, -0.88, Math.sin(a)*3.3], 0, a, 0)), 2.1, 0.95, 1.9, "#7A6E60", seed + 210 + i*7, 10);
    }
    /* Dessus herbeux avec texture grass dédiée (zéro crépi !) + bordure en relief */
    B.cyl(mat4.mul(M, mat4.trs([0, -0.06, 0])), 5.45, 5.28, 0.20, 14, "#74B854", { mat: "grass", tileScale: 2.2 });
    /* Chemin pavé */
    for (let i = 0; i < 5; i++) {
      B.cyl(mat4.mul(M, mat4.trs([range(r, -0.18, 0.18), 0.13, 1.85 + i * 0.64])), 0.36, 0.40, 0.05, 6, "#B8B0A4", { mat: "stone" });
    }
    const bld = pick(r, [maison_bois, maison_pierre, maison_marbre]);
    bld(B, mat4.mul(M, mat4.trs([0, 0.14, -0.35], 0, range(r, -0.15, 0.15), 0)), seed + 1);
    const trees = [arbre_chene, arbre_sapin, arbre_cerisier, arbre_bouleau];
    pick(r, trees)(B, mat4.mul(M, mat4.trs([-3.25, 0.14, -1.65], 0, r()*TAU, 0, [0.85,0.85,0.85])), seed + 11);
    pick(r, trees)(B, mat4.mul(M, mat4.trs([3.35, 0.14, -1.10], 0, r()*TAU, 0, [0.80,0.80,0.80])), seed + 22);
    pick(r, trees)(B, mat4.mul(M, mat4.trs([-2.75, 0.14, 2.30], 0, r()*TAU, 0, [0.74,0.74,0.74])), seed + 33);
    buisson_fleurs(B, mat4.mul(M, mat4.trs([2.25, 0.14, 1.85], 0, r()*TAU, 0, [0.85,0.85,0.85])), seed + 44);
    buisson_fougere(B, mat4.mul(M, mat4.trs([-1.95, 0.14, 1.50], 0, r()*TAU, 0, [0.85,0.85,0.85])), seed + 55);
    pierre_mousse(B, mat4.mul(M, mat4.trs([3.20, 0.14, 2.45], 0, r()*TAU, 0, [0.75,0.75,0.75])), seed + 66);
    pierre_galets(B, mat4.mul(M, mat4.trs([-3.55, 0.14, 0.45], 0, r()*TAU, 0, [0.70,0.70,0.70])), seed + 77);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     CATALOGUE COMPLET (Auto-framing caméra géré automatiquement par moteur.js V4)
     ═══════════════════════════════════════════════════════════════════════ */
  const CATALOG = {
    batiments: {
      nom: "Bâtiments",
      items: [
        { id: "maison_bois",   nom: "Maison en bois",   fn: maison_bois },
        { id: "maison_pierre", nom: "Maison en pierre", fn: maison_pierre },
        { id: "maison_marbre", nom: "Villa en marbre",  fn: maison_marbre },
        { id: "chateau",       nom: "Château fort",     fn: chateau },
        { id: "palais",        nom: "Palais royal",     fn: palais },
        { id: "temple",        nom: "Temple antique",   fn: temple }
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

  function generate(item, seed, lod = 0) {
    const B = new Builder(lod);
    item.fn(B, mat4.id(), seed);
    return B;
  }

  return { CATALOG, generate };
})();
