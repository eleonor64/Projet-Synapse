/* ════ Monde Procédural — Générateurs d'Architecture & Nature Low-Poly ════
   - Bâtiments : Maison bois, Maison pierre, Villa marbre, Château fort, Palais royal, Temple antique
   - Arbres (6 types de feuilles) : Chêne, Sapin, Cerisier, Palmier, Saule pleureur, Bouleau
   - Buissons (5 types) : Rond, Baies, Fleuri, Haie taillée, Fougère
   - Pierres (5 types) : Rocher moussu, Galets, Menhir runique, Cristaux, Falaise stratifiée
   - Diorama complet : Scène générée combinant architecture + nature */
window.MondeGenerateurs = (() => {
  const { Builder, mat4, rng } = MondeMoteur;
  const TAU = Math.PI * 2;
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const range = (r, a, b) => a + r() * (b - a);

  /* Helper fenêtres & portes */
  function addWindow(B, M, w, h, frameCol, glassCol = "#F8DC88") {
    B.box(M, w + 0.10, h + 0.10, 0.08, frameCol);
    B.box(mat4.mul(M, mat4.trs([0, 0, 0.02])), w, h, 0.07, glassCol, { jitter: 0.01 });
    B.box(mat4.mul(M, mat4.trs([0, 0, 0.04])), 0.04, h, 0.05, frameCol);
    B.box(mat4.mul(M, mat4.trs([0, 0, 0.04])), w, 0.04, 0.05, frameCol);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     1. BÂTIMENTS (6 types)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 1A. Maison en bois (colombages, soubassement pierre, toit pentu, cheminée) */
  function maison_bois(B, M, seed) {
    const r = rng(seed);
    const w = range(r, 2.5, 3.2), d = range(r, 2.2, 2.9), h = range(r, 1.7, 2.2), roofH = range(r, 1.2, 1.65);
    const wood = pick(r, ["#B88254", "#C48E5E", "#A67448"]);
    const beam = "#5E3C26", stone = "#8C8A88", roof = pick(r, ["#9C4A38", "#7E4838", "#5A6B5C"]);

    /* Soubassement pierre */
    B.box(mat4.mul(M, mat4.trs([0, 0.22, 0])), w + 0.14, 0.44, d + 0.14, stone);
    /* Corps bois */
    B.box(mat4.mul(M, mat4.trs([0, 0.44 + h/2, 0])), w, h, d, wood);
    /* Poteaux d'angle & poutres colombages */
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx*(w/2), 0.44 + h/2, sz*(d/2)])), 0.16, h + 0.04, 0.16, beam);
    }
    B.box(mat4.mul(M, mat4.trs([0, 0.44 + h, 0])), w + 0.14, 0.14, d + 0.14, beam);
    /* Toit 2 pans débordant */
    B.prism(mat4.mul(M, mat4.trs([0, 0.44 + h + 0.02, 0])), w + 0.52, roofH, d + 0.48, roof);
    /* Porte bois + auvent + marche */
    B.box(mat4.mul(M, mat4.trs([0, 0.12, d/2 + 0.22])), 0.90, 0.24, 0.36, stone);
    B.box(mat4.mul(M, mat4.trs([0, 0.88, d/2 + 0.03])), 0.64, 1.12, 0.08, beam);
    B.box(mat4.mul(M, mat4.trs([0.18, 0.86, d/2 + 0.08])), 0.07, 0.07, 0.06, "#E4B848");
    /* Fenêtres lumineuses */
    for (const sx of [-1, 1]) {
      addWindow(B, mat4.mul(M, mat4.trs([sx * (w * 0.30), 1.32, d/2 + 0.02])), 0.46, 0.50, beam);
      addWindow(B, mat4.mul(M, mat4.trs([sx * (w/2 + 0.02), 1.32, 0], 0, sx * Math.PI/2, 0)), 0.52, 0.50, beam);
    }
    /* Cheminée pierre */
    const cx = (r() > 0.5 ? 1 : -1) * w * 0.28;
    B.box(mat4.mul(M, mat4.trs([cx, 0.44 + h + roofH * 0.65, -d * 0.22])), 0.42, 1.15, 0.42, stone);
    B.box(mat4.mul(M, mat4.trs([cx, 0.44 + h + roofH * 0.65 + 0.62, -d * 0.22])), 0.52, 0.12, 0.52, "#6E6C6A");
  }

  /* 1B. Maison en pierre (murs massifs, chaînages d'angle, annexe optionnelle, toit ardoise) */
  function maison_pierre(B, M, seed) {
    const r = rng(seed);
    const w = range(r, 2.7, 3.4), d = range(r, 2.3, 2.9), h = range(r, 2.1, 2.7), roofH = range(r, 1.25, 1.6);
    const wall = pick(r, ["#9C9890", "#8E9296", "#A89E8E"]);
    const quoin = "#76736E", roof = pick(r, ["#4E5868", "#5E4C48", "#3E4A5C"]), wood = "#68442C";

    B.box(mat4.mul(M, mat4.trs([0, h/2, 0])), w, h, d, wall);
    /* Chaînages d'angle en blocs de pierre alternés */
    const steps = Math.floor(h / 0.36);
    for (let i = 0; i < steps; i++) {
      const y = 0.20 + i * 0.36, bx = (i % 2 ? 0.28 : 0.18), bz = (i % 2 ? 0.18 : 0.28);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        B.box(mat4.mul(M, mat4.trs([sx*(w/2 - bx/2 + 0.05), y, sz*(d/2 - bz/2 + 0.05)])), bx, 0.30, bz, quoin);
      }
    }
    B.prism(mat4.mul(M, mat4.trs([0, h, 0])), w + 0.44, roofH, d + 0.44, roof);
    /* Annexe latérale aléatoire */
    if (r() > 0.35) {
      const s = r() > 0.5 ? 1 : -1;
      B.box(mat4.mul(M, mat4.trs([s*(w/2 + 0.55), 0.72, -0.15])), 1.15, 1.44, d * 0.72, wall);
      B.prism(mat4.mul(M, mat4.trs([s*(w/2 + 0.55), 1.44, -0.15], 0, Math.PI/2, 0)), d * 0.80, 0.65, 1.30, roof);
    }
    /* Porte cintrée + fenêtres à volets */
    B.box(mat4.mul(M, mat4.trs([0, 0.62, d/2 + 0.03])), 0.70, 1.24, 0.10, wood);
    B.box(mat4.mul(M, mat4.trs([0, 1.28, d/2 + 0.04])), 0.86, 0.14, 0.12, quoin);
    for (const sx of [-1, 1]) {
      addWindow(B, mat4.mul(M, mat4.trs([sx * w * 0.30, h * 0.68, d/2 + 0.02])), 0.44, 0.54, quoin);
      B.box(mat4.mul(M, mat4.trs([sx * w * 0.30 - 0.32, h * 0.68, d/2 + 0.04])), 0.14, 0.56, 0.05, "#4A6252");
      B.box(mat4.mul(M, mat4.trs([sx * w * 0.30 + 0.32, h * 0.68, d/2 + 0.04])), 0.14, 0.56, 0.05, "#4A6252");
    }
    B.box(mat4.mul(M, mat4.trs([-w*0.26, h + roofH*0.55, -d*0.2])), 0.44, 1.25, 0.44, quoin);
  }

  /* 1C. Villa en marbre (marches, colonnes, corniche sculptée, toit terre cuite) */
  function maison_marbre(B, M, seed) {
    const r = rng(seed);
    const w = range(r, 3.2, 3.9), d = range(r, 2.6, 3.2), h = range(r, 1.9, 2.3);
    const marble = "#F2EDE4", trim = "#DDD4C4", terra = pick(r, ["#C86A4A", "#B85C42", "#D47A54"]);

    /* Socle 2 marches */
    B.box(mat4.mul(M, mat4.trs([0, 0.12, 0.25])), w + 0.5, 0.24, d + 0.9, trim);
    B.box(mat4.mul(M, mat4.trs([0, 0.32, 0.15])), w + 0.2, 0.20, d + 0.5, marble);
    /* Corps marbre */
    B.box(mat4.mul(M, mat4.trs([0, 0.42 + h/2, -0.1])), w, h, d - 0.2, marble);
    /* Colonnade de façade */
    const nCol = 4;
    for (let i = 0; i < nCol; i++) {
      const x = -w/2 + 0.28 + (i / (nCol - 1)) * (w - 0.56);
      B.cyl(mat4.mul(M, mat4.trs([x, 0.42, d/2 + 0.22])), 0.11, 0.13, h, 8, marble);
      B.box(mat4.mul(M, mat4.trs([x, 0.42 + h - 0.06, d/2 + 0.22])), 0.30, 0.12, 0.30, trim);
    }
    /* Corniche & toit méditerranéen bas */
    B.box(mat4.mul(M, mat4.trs([0, 0.42 + h + 0.12, 0.08])), w + 0.38, 0.24, d + 0.72, trim);
    B.prism(mat4.mul(M, mat4.trs([0, 0.42 + h + 0.24, 0.08])), w + 0.54, 0.85, d + 0.82, terra);
    /* Porte double & fenêtres */
    B.box(mat4.mul(M, mat4.trs([0, 1.06, d/2 - 0.18])), 0.82, 1.28, 0.08, "#5A3C2C");
    for (const sx of [-1, 1]) {
      addWindow(B, mat4.mul(M, mat4.trs([sx * w * 0.32, 1.38, d/2 - 0.18])), 0.44, 0.62, trim, "#8CC4DE");
    }
  }

  /* 1D. Château fort (donjon crénelé, 4 tours d'angle à toits coniques + fanions, herse) */
  function chateau(B, M, seed) {
    const r = rng(seed);
    const w = range(r, 3.6, 4.3), d = range(r, 3.4, 4.0), wallH = range(r, 2.0, 2.5);
    const stone = pick(r, ["#969490", "#8A8E94", "#A29A8C"]), dark = "#6A6866";
    const roof = pick(r, ["#3C4D6E", "#6E343C", "#3A5A52"]), flag = pick(r, ["#D84448", "#E4B844", "#4478C8"]);

    /* Enceinte crénelée */
    B.box(mat4.mul(M, mat4.trs([0, wallH/2, 0])), w, wallH, d, stone);
    /* Donjon central plus haut */
    const kh = wallH + range(r, 1.6, 2.2);
    B.box(mat4.mul(M, mat4.trs([0, kh/2, -0.25])), w * 0.50, kh, d * 0.48, stone);
    B.prism(mat4.mul(M, mat4.trs([0, kh, -0.25])), w * 0.56, 1.15, d * 0.54, roof);
    /* 4 Tours d'angle avec toits coniques & fanions */
    const tH = wallH + range(r, 0.9, 1.4);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const tx = sx * (w/2 + 0.05), tz = sz * (d/2 + 0.05);
      B.cyl(mat4.mul(M, mat4.trs([tx, 0, tz])), 0.54, 0.60, tH, 10, stone);
      B.cyl(mat4.mul(M, mat4.trs([tx, tH - 0.10, tz])), 0.64, 0.64, 0.22, 10, dark);
      B.cyl(mat4.mul(M, mat4.trs([tx, tH + 0.10, tz])), 0.02, 0.72, 1.35, 10, roof);
      /* Mât & fanion */
      B.cyl(mat4.mul(M, mat4.trs([tx, tH + 1.40, tz])), 0.025, 0.025, 0.55, 5, dark);
      B.box(mat4.mul(M, mat4.trs([tx + 0.18, tH + 1.82, tz])), 0.36, 0.18, 0.03, flag);
    }
    /* Créneaux sur la courtine avant */
    for (let i = -2; i <= 2; i++) {
      B.box(mat4.mul(M, mat4.trs([i * 0.52, wallH + 0.16, d/2 - 0.06])), 0.26, 0.32, 0.24, stone);
    }
    /* Grande porte herse + pont-levis */
    B.box(mat4.mul(M, mat4.trs([0, 0.78, d/2 + 0.04])), 1.15, 1.56, 0.18, dark);
    B.box(mat4.mul(M, mat4.trs([0, 0.72, d/2 + 0.10])), 0.92, 1.42, 0.12, "#4A3222");
    B.box(mat4.mul(M, mat4.trs([0, 0.06, d/2 + 0.55])), 1.10, 0.12, 0.95, "#6E4A30");
  }

  /* 1E. Palais royal (corps symétrique + 2 ailes, colonnade, grande coupole dorée/turquoise) */
  function palais(B, M, seed) {
    const r = rng(seed);
    const body = pick(r, ["#F4ECE0", "#F2E6D8", "#EAECE8"]), trim = "#D8C8AE";
    const dome = pick(r, ["#E4B844", "#489CA0", "#4A6698"]), gold = "#E6BC48";

    /* Grand parvis + escalier monumental */
    B.box(mat4.mul(M, mat4.trs([0, 0.18, 0])), 5.8, 0.36, 3.6, trim);
    B.box(mat4.mul(M, mat4.trs([0, 0.10, 1.95])), 2.0, 0.20, 0.70, body);
    /* Corps central + 2 ailes symétriques */
    B.box(mat4.mul(M, mat4.trs([0, 1.56, -0.1])), 2.5, 2.4, 2.4, body);
    for (const sx of [-1, 1]) {
      B.box(mat4.mul(M, mat4.trs([sx * 2.05, 1.24, 0.05])), 1.75, 1.76, 2.0, body);
      B.box(mat4.mul(M, mat4.trs([sx * 2.05, 2.18, 0.05])), 1.88, 0.16, 2.14, trim);
      /* Dômes latéraux */
      B.lathe(mat4.mul(M, mat4.trs([sx * 2.05, 2.26, 0.05])), [[0.78,0.04],[0.62,0.34],[0.34,0.54],[0.0,0.58]], 12, dome);
      B.cyl(mat4.mul(M, mat4.trs([sx * 2.05, 3.04, 0.05])), 0.02, 0.05, 0.35, 6, gold);
      /* Fenêtres d'ailes */
      addWindow(B, mat4.mul(M, mat4.trs([sx * 2.05, 1.32, 1.07])), 0.56, 0.84, gold, "#88C4E0");
    }
    /* Colonnade centrale */
    for (let i = -2; i <= 2; i++) {
      B.cyl(mat4.mul(M, mat4.trs([i * 0.48, 0.36, 1.22])), 0.09, 0.10, 2.36, 8, body);
    }
    B.box(mat4.mul(M, mat4.trs([0, 2.82, 0.05])), 2.74, 0.22, 2.66, trim);
    B.prism(mat4.mul(M, mat4.trs([0, 2.93, 1.18])), 2.40, 0.62, 0.32, trim);
    /* Grande coupole centrale */
    B.cyl(mat4.mul(M, mat4.trs([0, 2.92, -0.1])), 0.92, 0.96, 0.52, 14, body);
    B.lathe(mat4.mul(M, mat4.trs([0, 3.44, -0.1])), [[1.18,0.06],[0.96,0.48],[0.54,0.86],[0.0,0.92]], 14, dome);
    B.cyl(mat4.mul(M, mat4.trs([0, 4.62, -0.1])), 0.02, 0.07, 0.55, 6, gold);
    /* Grande porte royale */
    B.box(mat4.mul(M, mat4.trs([0, 1.08, 1.12])), 0.90, 1.44, 0.10, "#5A3828");
  }

  /* 1F. Temple antique (stylobate 3 marches, péristyle de colonnes, frise, fronton triangulaire) */
  function temple(B, M, seed) {
    const r = rng(seed);
    const marble = pick(r, ["#F4EFE6", "#EFE6D6", "#EAE4D8"]);
    const trim = "#D8CEBC", frieze = pick(r, ["#38588A", "#9E3638", "#346A56"]), roof = "#C66E4C";
    const w = 3.8, d = 4.6, colH = 2.35;

    /* Stylobate 3 marches */
    B.box(mat4.mul(M, mat4.trs([0, 0.10, 0])), w + 0.85, 0.20, d + 0.85, trim);
    B.box(mat4.mul(M, mat4.trs([0, 0.28, 0])), w + 0.45, 0.18, d + 0.45, marble);
    B.box(mat4.mul(M, mat4.trs([0, 0.46, 0])), w + 0.12, 0.18, d + 0.12, trim);

    /* Cella intérieure */
    B.box(mat4.mul(M, mat4.trs([0, 0.55 + colH/2, 0])), w * 0.56, colH, d * 0.60, "#E4DCCE");
    B.box(mat4.mul(M, mat4.trs([0, 0.55 + 0.78, d * 0.30 + 0.04])), 0.84, 1.56, 0.10, "#4E3424");

    /* Péristyle de colonnes cannelées (4 devant/derrière + côtés) */
    const colsX = [-1.62, -0.54, 0.54, 1.62], colsZ = [-2.02, -0.68, 0.68, 2.02];
    for (const x of colsX) for (const z of colsZ) {
      if (Math.abs(x) < 1.0 && Math.abs(z) < 1.5) continue;
      B.cyl(mat4.mul(M, mat4.trs([x, 0.55, z])), 0.135, 0.165, colH, 10, marble);
      B.box(mat4.mul(M, mat4.trs([x, 0.55 + colH - 0.06, z])), 0.36, 0.12, 0.36, trim);
    }
    /* Entablement + frise colorée + grand fronton */
    const ey = 0.55 + colH;
    B.box(mat4.mul(M, mat4.trs([0, ey + 0.14, 0])), w + 0.18, 0.28, d + 0.18, marble);
    B.box(mat4.mul(M, mat4.trs([0, ey + 0.36, 0])), w + 0.10, 0.18, d + 0.10, frieze);
    B.box(mat4.mul(M, mat4.trs([0, ey + 0.50, 0])), w + 0.30, 0.12, d + 0.30, trim);
    B.prism(mat4.mul(M, mat4.trs([0, ey + 0.56, 0])), w + 0.36, 0.96, d + 0.36, roof);
    /* Tympan marbre devant */
    B.prism(mat4.mul(M, mat4.trs([0, ey + 0.56, d/2 + 0.15])), w - 0.08, 0.78, 0.08, marble);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     2. ARBRES (6 types × 6 styles de feuillages distincts !)
     ═══════════════════════════════════════════════════════════════════════ */

  /* 2A. Chêne (tronc robuste + branches + grappes lobées denses vert forêt) */
  function arbre_chene(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 2.0, 2.6), bark = "#6A4832";
    const greens = ["#4E8A48", "#3E7840", "#649E52"];
    B.cyl(M, 0.24, 0.42, h, 8, bark);
    /* Racines apparentes */
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + r() * 0.5;
      B.tube(M, [[Math.cos(a)*0.22, 0.35, Math.sin(a)*0.22, 0.16], [Math.cos(a)*0.56, 0.04, Math.sin(a)*0.56, 0.08]], 5, bark);
    }
    /* Couronne en 7 grappes de feuilles lobées */
    const clusters = [[0, h + 1.15, 0, 1.15]];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + r() * 0.4, rad = range(r, 0.75, 1.15);
      const bx = Math.cos(a)*rad, bz = Math.sin(a)*rad, by = h + range(r, 0.35, 0.85);
      B.tube(M, [[0, h * 0.75, 0, 0.16], [bx * 0.7, by - 0.2, bz * 0.7, 0.10]], 5, bark);
      clusters.push([bx, by, bz, range(r, 0.72, 0.96)]);
    }
    clusters.forEach(([x, y, z, cr], i) => {
      B.ico(mat4.mul(M, mat4.trs([x, y, z])), cr, greens[i % greens.length], { subdiv: 1, scale: [1.1, 0.85, 1.1], noise: 0.14, seed: seed + i * 7 });
    });
  }

  /* 2B. Sapin / Conifère (tronc droit + 5 étages de cônes d'aiguilles dentelés) */
  function arbre_sapin(B, M, seed) {
    const r = rng(seed);
    const tiers = 5, baseH = range(r, 0.6, 0.9);
    const col1 = pick(r, ["#2E6446", "#285840", "#366E50"]), col2 = "#3E7A56";
    B.cyl(M, 0.12, 0.26, baseH + 2.8, 7, "#5C3C2A");
    for (let i = 0; i < tiers; i++) {
      const y = baseH + i * 0.72;
      const rad = 1.48 * Math.pow(0.76, i), h = 1.38 * Math.pow(0.88, i);
      B.cyl(mat4.mul(M, mat4.trs([0, y, 0])), 0.02, rad, h, 7, i % 2 ? col2 : col1, { phase: i * 0.45 });
    }
  }

  /* 2C. Cerisier Sakura (tronc sombre sinueux + nuages de pétales roses & blancs) */
  function arbre_cerisier(B, M, seed) {
    const r = rng(seed);
    const bark = "#4E3634", pinks = ["#F4A8C0", "#F8C2D4", "#E88CA8", "#FCE2EC"];
    const lean = range(r, -0.35, 0.35);
    B.tube(M, [[0,0,0,0.34], [lean*0.5, 1.0, 0.08, 0.24], [lean, 2.0, -0.05, 0.18]], 7, bark);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + r() * 0.5, rad = range(r, 0.85, 1.35);
      const bx = lean + Math.cos(a)*rad, bz = Math.sin(a)*rad, by = range(r, 2.2, 3.1);
      B.tube(M, [[lean, 1.85, 0, 0.14], [bx*0.75, by - 0.25, bz*0.75, 0.08]], 5, bark);
      B.ico(mat4.mul(M, mat4.trs([bx, by, bz])), range(r, 0.68, 0.96), pinks[i % pinks.length], { subdiv: 1, scale: [1.22, 0.72, 1.15], noise: 0.15, seed: seed + i * 11 });
    }
    B.ico(mat4.mul(M, mat4.trs([lean, 3.15, 0])), 0.98, "#F8C6D8", { subdiv: 1, scale: [1.25, 0.72, 1.2], noise: 0.12, seed: seed + 99 });
  }

  /* 2D. Palmier (tronc annelé courbé + 8 longues palmes arquées + noix de coco) */
  function arbre_palmier(B, M, seed) {
    const r = rng(seed);
    const curve = range(r, 0.65, 1.15), topY = range(r, 3.4, 4.1);
    const pts = [];
    for (let i = 0; i <= 7; i++) {
      const t = i / 7;
      pts.push([Math.sin(t * 1.45) * curve, t * topY, Math.sin(t * 2.2) * 0.22, 0.24 * (1 - t * 0.42)]);
    }
    B.tube(M, pts, 7, "#9C7854");
    const top = pts[pts.length - 1];
    /* Noix de coco */
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      B.ico(mat4.mul(M, mat4.trs([top[0] + Math.cos(a)*0.22, top[1] - 0.16, top[2] + Math.sin(a)*0.22])), 0.15, "#5E3C24", { subdiv: 0 });
    }
    /* 8 longues palmes arquées en étoile */
    const nPalms = 8;
    for (let i = 0; i < nPalms; i++) {
      const a = (i / nPalms) * TAU + r() * 0.25, len = range(r, 1.65, 2.15);
      const col = i % 2 ? "#5A9C48" : "#4A883E";
      const pPts = [];
      for (let k = 0; k <= 5; k++) {
        const u = k / 5;
        const d = u * len, dy = Math.sin(u * Math.PI * 0.72) * 0.52 - u * u * 0.78;
        pPts.push([top[0] + Math.cos(a)*d, top[1] + dy, top[2] + Math.sin(a)*d, 0.28 * Math.sin(u * Math.PI + 0.2) + 0.03, 0.045]);
      }
      B.tube(M, pPts, 4, col);
    }
  }

  /* 2E. Saule pleureur (couronne large + longs rideaux de feuilles tombantes) */
  function arbre_saule(B, M, seed) {
    const r = rng(seed);
    const bark = "#604838", leaf = "#76A454", leaf2 = "#5E8C44";
    B.cyl(M, 0.28, 0.46, 2.1, 8, bark);
    B.ico(mat4.mul(M, mat4.trs([0, 2.85, 0])), 1.38, leaf, { subdiv: 1, scale: [1.22, 0.80, 1.22], noise: 0.12, seed });
    /* 12 longues lianes/rideaux tombants autour de la couronne */
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + r() * 0.2, rad = range(r, 1.10, 1.55), hDrop = range(r, 1.6, 2.3);
      const x = Math.cos(a)*rad, z = Math.sin(a)*rad;
      B.tube(M, [
        [x*0.75, 2.75, z*0.75, 0.16],
        [x, 2.15, z, 0.18],
        [x*1.04, 2.75 - hDrop, z*1.04, 0.06]
      ], 5, i % 2 ? leaf : leaf2);
    }
  }

  /* 2F. Bouleau (tronc blanc élancé tacheté noir + feuillage léger doré/vert tendre) */
  function arbre_bouleau(B, M, seed) {
    const r = rng(seed);
    const h = range(r, 2.6, 3.3), col = pick(r, ["#D8B848", "#8EC058", "#E4C254"]);
    B.cyl(M, 0.12, 0.20, h, 8, "#ECE8E0");
    /* Taches d'écorce noire caractéristiques du bouleau */
    for (let i = 0; i < 6; i++) {
      const y = 0.4 + i * 0.42, a = r() * TAU;
      B.box(mat4.mul(M, mat4.trs([Math.cos(a)*0.15, y, Math.sin(a)*0.15], 0, -a, 0)), 0.16, 0.07, 0.06, "#2E2C30");
    }
    /* Grappes de feuilles aériennes */
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + r() * 0.4, rad = range(r, 0.35, 0.88), y = h - 0.5 + range(r, 0.2, 1.4);
      B.ico(mat4.mul(M, mat4.trs([Math.cos(a)*rad, y, Math.sin(a)*rad])), range(r, 0.48, 0.72), i % 2 ? col : "#A6CC62", { subdiv: 1, noise: 0.14, seed: seed + i * 5 });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     3. BUISSONS (5 types)
     ═══════════════════════════════════════════════════════════════════════ */
  function buisson_rond(B, M, seed) {
    const r = rng(seed), greens = ["#4E8E48", "#5CA052", "#3E7A3E"];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU, rad = i === 0 ? 0 : range(r, 0.38, 0.62);
      const y = i === 0 ? 0.62 : range(r, 0.38, 0.56);
      B.ico(mat4.mul(M, mat4.trs([Math.cos(a)*rad, y, Math.sin(a)*rad])), i === 0 ? 0.72 : range(r, 0.45, 0.58), greens[i % 3], { subdiv: 1, scale: [1.05, 0.86, 1.05], noise: 0.14, seed: seed + i * 9 });
    }
  }

  function buisson_baies(B, M, seed) {
    const r = rng(seed), berry = pick(r, ["#E03A4A", "#4A68D0", "#E87A30"]);
    buisson_rond(B, M, seed);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU + r() * 0.25, phi = range(r, 0.12, 1.05), rad = range(r, 0.90, 1.10);
      B.ico(mat4.mul(M, mat4.trs([Math.cos(a)*Math.cos(phi)*rad, 0.44 + Math.sin(phi)*0.72, Math.sin(a)*Math.cos(phi)*rad])), 0.095, berry, { subdiv: 0 });
    }
  }

  function buisson_fleurs(B, M, seed) {
    const r = rng(seed), fl = pick(r, ["#F698B8", "#F8DC68", "#F8F4EC", "#C29CF0"]);
    buisson_rond(B, M, seed + 3);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU + r() * 0.25, phi = range(r, 0.18, 1.12), rad = range(r, 0.90, 1.12);
      const fx = Math.cos(a)*Math.cos(phi)*rad, fy = 0.46 + Math.sin(phi)*0.72, fz = Math.sin(a)*Math.cos(phi)*rad;
      B.ico(mat4.mul(M, mat4.trs([fx, fy, fz])), 0.145, fl, { subdiv: 0, scale: [1.2, 0.65, 1.2] });
      B.ico(mat4.mul(M, mat4.trs([fx, fy + 0.06, fz])), 0.06, "#F6CE48", { subdiv: 0 });
    }
  }

  function buisson_haie(B, M, seed) {
    const r = rng(seed), col = pick(r, ["#3E7842", "#4C884A", "#346A3C"]);
    const len = range(r, 2.2, 3.0), h = range(r, 0.95, 1.25);
    B.box(mat4.mul(M, mat4.trs([0, h/2, 0])), len, h, 0.85, col);
    for (let i = 0; i < 7; i++) {
      const x = -len/2 + 0.25 + (i / 6) * (len - 0.5);
      B.ico(mat4.mul(M, mat4.trs([x, h * 0.82, range(r, -0.18, 0.18)])), range(r, 0.36, 0.48), i % 2 ? col : "#569650", { subdiv: 1, noise: 0.12, seed: seed + i });
    }
  }

  function buisson_fougere(B, M, seed) {
    const r = rng(seed), n = 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + r() * 0.2, len = range(r, 0.95, 1.35);
      const col = i % 2 ? "#4E9448" : "#62A852";
      const pts = [];
      for (let k = 0; k <= 4; k++) {
        const u = k / 4;
        pts.push([Math.cos(a)*u*len, 0.08 + Math.sin(u*Math.PI*0.75)*0.68 - u*u*0.25, Math.sin(a)*u*len, 0.20*Math.sin(u*Math.PI + 0.25), 0.035]);
      }
      B.tube(M, pts, 4, col);
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     4. PIERRES & ROCHERS (5 types)
     ═══════════════════════════════════════════════════════════════════════ */
  function pierre_mousse(B, M, seed) {
    const r = rng(seed), rock = pick(r, ["#8C8A88", "#7E8288", "#969086"]);
    B.ico(mat4.mul(M, mat4.trs([0, 0.58, 0])), 0.96, rock, { subdiv: 1, scale: [1.25, 0.78, 1.05], noise: 0.22, seed });
    B.ico(mat4.mul(M, mat4.trs([0.82, 0.32, 0.34])), 0.52, "#7A7876", { subdiv: 1, scale: [1.1, 0.72, 0.95], noise: 0.20, seed: seed + 5 });
    /* Calotte de mousse verte posée sur le dessus */
    B.ico(mat4.mul(M, mat4.trs([-0.08, 1.02, 0.05])), 0.68, "#5C984A", { subdiv: 1, scale: [1.15, 0.36, 0.98], noise: 0.14, seed: seed + 13 });
  }

  function pierre_galets(B, M, seed) {
    const r = rng(seed), cols = ["#A8A49E", "#8E9094", "#BEB6AA", "#7E8288"];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU, rad = i < 2 ? 0 : range(r, 0.55, 0.95);
      const y = i === 1 ? 0.54 : (i === 0 ? 0.24 : 0.20);
      const sr = i === 0 ? 0.64 : (i === 1 ? 0.42 : range(r, 0.28, 0.46));
      B.ico(mat4.mul(M, mat4.trs([Math.cos(a)*rad, y, Math.sin(a)*rad])), sr, cols[i % 4], { subdiv: 2, scale: [1.28, 0.46, 1.12], noise: 0.06, seed: seed + i });
    }
  }

  function pierre_menhir(B, M, seed) {
    const r = rng(seed), rock = "#868890", rune = pick(r, ["#68E4F0", "#C888F8", "#F4D068"]);
    B.cyl(M, 0.24, 0.62, range(r, 2.4, 3.0), 6, rock);
    /* Rune lumineuse gravée devant */
    B.box(mat4.mul(M, mat4.trs([0, 1.35, 0.42], -0.14, 0, 0)), 0.12, 0.68, 0.08, rune, { jitter: 0 });
    B.box(mat4.mul(M, mat4.trs([0, 1.48, 0.40], -0.14, 0, 0.6)), 0.34, 0.09, 0.08, rune, { jitter: 0 });
    for (const s of [-1, 1]) {
      B.ico(mat4.mul(M, mat4.trs([s * 0.78, 0.28, 0.22])), 0.42, "#74767E", { subdiv: 1, scale: [1.1, 0.75, 1.0], noise: 0.22, seed: seed + s });
    }
  }

  function pierre_cristal(B, M, seed) {
    const r = rng(seed), col = pick(r, ["#5CE0E8", "#B478F0", "#68E8A8", "#F488B8"]);
    B.ico(mat4.mul(M, mat4.trs([0, 0.32, 0])), 0.85, "#5A5C68", { subdiv: 1, scale: [1.25, 0.55, 1.15], noise: 0.20, seed });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + r() * 0.3, tilt = i === 0 ? 0.06 : range(r, 0.25, 0.55);
      const h = i === 0 ? 2.1 : range(r, 1.0, 1.65), rad = i === 0 ? 0.34 : range(r, 0.18, 0.28);
      const Mc = mat4.mul(M, mat4.trs([Math.cos(a)*(i===0?0:0.42), 0.30, Math.sin(a)*(i===0?0:0.42)], Math.sin(a)*tilt, 0, -Math.cos(a)*tilt));
      B.cyl(Mc, rad * 0.82, rad, h * 0.72, 6, col);
      B.cyl(mat4.mul(Mc, mat4.trs([0, h * 0.72, 0])), 0.01, rad * 0.82, h * 0.36, 6, col);
    }
  }

  function pierre_falaise(B, M, seed) {
    const r = rng(seed), cols = ["#B48864", "#9E7454", "#C89C74"];
    for (let i = 0; i < 4; i++) {
      const y = i * 0.44, s = 1.0 - i * 0.16;
      B.cyl(mat4.mul(M, mat4.trs([range(r, -0.15, 0.15), y, range(r, -0.15, 0.15)])), 1.15 * s, 1.28 * s, 0.46, 7, cols[i % 3], { phase: i * 0.35 });
    }
  }

  /* ═══════════════════════════════════════════════════════════════════════
     5. BONUS : DIORAMA COMPLET (Île + Bâtiment + Arbres + Buissons + Pierres)
     ═══════════════════════════════════════════════════════════════════════ */
  function diorama(B, M, seed) {
    const r = rng(seed);
    /* Socle île verte + bord rocheux */
    B.cyl(mat4.mul(M, mat4.trs([0, -0.35, 0])), 5.8, 5.2, 0.36, 14, "#72A856");
    B.cyl(mat4.mul(M, mat4.trs([0, -1.05, 0])), 5.2, 3.6, 0.72, 12, "#8A7A68");

    const bld = pick(r, [maison_bois, maison_pierre, maison_marbre, chateau, palais, temple]);
    bld(B, mat4.mul(M, mat4.trs([-0.6, 0, -0.4], 0, 0.15, 0, [0.85, 0.85, 0.85])), seed + 1);

    const trees = [arbre_chene, arbre_sapin, arbre_cerisier, arbre_palmier, arbre_saule, arbre_bouleau];
    const tPos = [[3.1, 0, -1.6], [-3.4, 0, 1.2], [2.4, 0, 2.4]];
    tPos.forEach(([x, y, z], i) => {
      pick(r, trees)(B, mat4.mul(M, mat4.trs([x, y, z], 0, r() * TAU, 0, [0.78, 0.78, 0.78])), seed + 20 + i * 7);
    });

    const bushes = [buisson_rond, buisson_baies, buisson_fleurs, buisson_fougere];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.6, rad = range(r, 2.8, 4.1);
      pick(r, bushes)(B, mat4.mul(M, mat4.trs([Math.cos(a)*rad, 0, Math.sin(a)*rad], 0, r()*TAU, 0, [0.72, 0.72, 0.72])), seed + 50 + i * 5);
    }

    const rocks = [pierre_mousse, pierre_galets, pierre_menhir, pierre_cristal];
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 1.2, rad = range(r, 3.0, 4.4);
      pick(r, rocks)(B, mat4.mul(M, mat4.trs([Math.cos(a)*rad, 0, Math.sin(a)*rad], 0, r()*TAU, 0, [0.68, 0.68, 0.68])), seed + 80 + i * 5);
    }
  }

  /* ── Catalogue complet ── */
  const CATALOG = {
    batiments: {
      nom: "Bâtiments",
      items: [
        { id: "maison_bois",   nom: "Maison en bois",   fn: maison_bois,   cam: { dist: 9.2,  targetY: 1.6 } },
        { id: "maison_pierre", nom: "Maison en pierre", fn: maison_pierre, cam: { dist: 9.8,  targetY: 1.7 } },
        { id: "maison_marbre", nom: "Villa en marbre",  fn: maison_marbre, cam: { dist: 10.2, targetY: 1.6 } },
        { id: "chateau",       nom: "Château fort",     fn: chateau,       cam: { dist: 12.8, targetY: 2.3 } },
        { id: "palais",        nom: "Palais royal",     fn: palais,        cam: { dist: 13.8, targetY: 2.3 } },
        { id: "temple",        nom: "Temple antique",   fn: temple,        cam: { dist: 12.2, targetY: 2.0 } }
      ]
    },
    arbres: {
      nom: "Arbres",
      items: [
        { id: "arbre_chene",    nom: "Chêne",          fn: arbre_chene,    cam: { dist: 9.2, targetY: 2.0 } },
        { id: "arbre_sapin",    nom: "Sapin",          fn: arbre_sapin,    cam: { dist: 9.8, targetY: 2.2 } },
        { id: "arbre_cerisier", nom: "Cerisier",       fn: arbre_cerisier, cam: { dist: 9.4, targetY: 2.1 } },
        { id: "arbre_palmier",  nom: "Palmier",        fn: arbre_palmier,  cam: { dist: 10.4, targetY: 2.3 } },
        { id: "arbre_saule",    nom: "Saule pleureur", fn: arbre_saule,    cam: { dist: 9.6, targetY: 2.0 } },
        { id: "arbre_bouleau",  nom: "Bouleau",        fn: arbre_bouleau,  cam: { dist: 9.8, targetY: 2.2 } }
      ]
    },
    buissons: {
      nom: "Buissons",
      items: [
        { id: "buisson_rond",    nom: "Buisson rond",   fn: buisson_rond,    cam: { dist: 5.2, targetY: 0.65 } },
        { id: "buisson_baies",   nom: "Buisson baies",  fn: buisson_baies,   cam: { dist: 5.2, targetY: 0.65 } },
        { id: "buisson_fleurs",  nom: "Buisson fleuri", fn: buisson_fleurs,  cam: { dist: 5.2, targetY: 0.65 } },
        { id: "buisson_haie",    nom: "Haie taillée",   fn: buisson_haie,    cam: { dist: 6.4, targetY: 0.70 } },
        { id: "buisson_fougere", nom: "Fougère",        fn: buisson_fougere, cam: { dist: 5.4, targetY: 0.55 } }
      ]
    },
    pierres: {
      nom: "Pierres",
      items: [
        { id: "pierre_mousse",  nom: "Rocher moussu",     fn: pierre_mousse,  cam: { dist: 5.6, targetY: 0.65 } },
        { id: "pierre_galets",  nom: "Galets empilés",    fn: pierre_galets,  cam: { dist: 5.2, targetY: 0.45 } },
        { id: "pierre_menhir",  nom: "Menhir runique",    fn: pierre_menhir,  cam: { dist: 7.4, targetY: 1.35 } },
        { id: "pierre_cristal", nom: "Amas de cristaux",  fn: pierre_cristal, cam: { dist: 6.4, targetY: 1.15 } },
        { id: "pierre_falaise", nom: "Falaise stratifiée",fn: pierre_falaise, cam: { dist: 6.4, targetY: 0.90 } }
      ]
    },
    diorama: {
      nom: "Diorama",
      items: [
        { id: "diorama", nom: "Île complète", fn: diorama, cam: { dist: 19.5, targetY: 1.8 } }
      ]
    }
  };

  function generate(item, seed) {
    const B = new Builder();
    item.fn(B, mat4.id(), seed);
    return B;
  }

  return { CATALOG, generate };
})();
