/* ════ Monde Procédural — Moteur WebGL2 V4 (TEXTURE_2D_ARRAY + Edge-Highlight Géométrique + SSS + Auto-Framing) ════
   - 18 couches 256×256 en TEXTURE_2D_ARRAY avec REPEAT natif + Mipmaps propres (zéro bleed, zéro scintillement !)
   - UVs world-scale automatiques sur box/prism + projection planaire locale sur sculptRock (zéro étirement !)
   - Vrai Edge-Highlight géométrique sur les rochers (attribut aEdge = 0 au centre de facette, 1 sur les arêtes physiques !)
   - Éclairage Ghibli/Zelda : AO de contact au sol, SSS backlit sur les feuillages, shader cristal (flag=4), Shadow Map alpha-cutout
   - Auto-framing caméra basé sur la Bounding Box réelle (aucun modèle coupé !)
   - LOD 0/1/2 + Audit topologique + Export .OBJ (v/vt/vn) + Atlas .PNG */
window.MondeMoteur = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function hexToRgb(h) {
    const n = parseInt(h.replace("#", ""), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function hash3(x, y, z) {
    let n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  /* ── Matrices 4×4 (column-major WebGL) ── */
  const mat4 = {
    id: () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++)
        o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
      return o;
    },
    persp(fov, asp, n, f) {
      const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f);
      return new Float32Array([t/asp,0,0,0, 0,t,0,0, 0,0,(f+n)*nf,-1, 0,0,2*f*n*nf,0]);
    },
    ortho(l, r, b, t, n, f) {
      return new Float32Array([
        2/(r-l),0,0,0, 0,2/(t-b),0,0, 0,0,-2/(f-n),0,
        -(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1
      ]);
    },
    lookAt(eye, tgt, up) {
      let zx = eye[0]-tgt[0], zy = eye[1]-tgt[1], zz = eye[2]-tgt[2];
      let l = Math.hypot(zx, zy, zz) || 1; zx/=l; zy/=l; zz/=l;
      let xx = up[1]*zz - up[2]*zy, xy = up[2]*zx - up[0]*zz, xz = up[0]*zy - up[1]*zx;
      l = Math.hypot(xx, xy, xz) || 1; xx/=l; xy/=l; xz/=l;
      const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
      return new Float32Array([
        xx,yx,zx,0, xy,yy,zy,0, xz,yz,zz,0,
        -(xx*eye[0]+xy*eye[1]+xz*eye[2]),
        -(yx*eye[0]+yy*eye[1]+yz*eye[2]),
        -(zx*eye[0]+zy*eye[1]+zz*eye[2]), 1
      ]);
    },
    trs(t = [0,0,0], rx = 0, ry = 0, rz = 0, s = [1,1,1]) {
      const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
      const r00 = cy*cz, r01 = cz*sx*sy - cx*sz, r02 = cx*cz*sy + sx*sz;
      const r10 = cy*sz, r11 = cx*cz + sx*sy*sz, r12 = cx*sy*sz - cz*sx;
      const r20 = -sy,   r21 = cy*sx,            r22 = cx*cy;
      return new Float32Array([
        r00*s[0], r10*s[0], r20*s[0], 0,
        r01*s[1], r11*s[1], r21*s[1], 0,
        r02*s[2], r12*s[2], r22*s[2], 0,
        t[0], t[1], t[2], 1
      ]);
    }
  };

  /* ═══════════════════════════════════════════════════════════════════════
     18 COUCHES DE MATÉRIAUX HAND-PAINTED (256×256 chacune → TEXTURE_2D_ARRAY)
     [layerIndex, flag]
     flag: 0=solide, 1=foliage alpha-cutout+SSS, 2=rock edge-highlight, 3=emissive, 4=crystal
     ═══════════════════════════════════════════════════════════════════════ */
  const MATS = {
    wood:       [0,  0], stone:      [1,  0], plaster:    [2,  0], marble:     [3,  0],
    roof_tile:  [4,  0], roof_slate: [5,  0], rock:       [6,  2], bark:       [7,  0],
    leaf_oak:   [8,  1], leaf_pine:  [9,  1], leaf_sakura:[10, 1], leaf_palm:  [11, 1],
    leaf_bush:  [12, 1], leaf_vine:  [13, 1], leaf_fern:  [14, 1], flat:       [15, 0],
    emissive:   [15, 3], crystal:    [15, 4], leaf_flower:[16, 1], grass:      [17, 0]
  };
  const NUM_LAYERS = 18;
  let layerCanvases = null;

  function drawLeaf(c, x, y, rx, ry, ang, col, hi = null) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, -ry);
    c.quadraticCurveTo(rx, -ry * 0.25, 0, ry);
    c.quadraticCurveTo(-rx, -ry * 0.25, 0, -ry);
    c.fill();
    if (hi) {
      c.strokeStyle = hi; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(0, ry * 0.65); c.lineTo(0, -ry * 0.72); c.stroke();
    }
    c.restore();
  }

  function getLayers() {
    if (layerCanvases) return layerCanvases;
    layerCanvases = [];
    const makeLayer = (idx, draw) => {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const c = cv.getContext("2d");
      c.clearRect(0, 0, 256, 256);
      draw(c, rng(idx * 97 + 19));
      layerCanvases[idx] = cv;
    };

    /* 0 : Bois veiné peint à la main (répétable proprement) */
    makeLayer(0, (c, r) => {
      c.fillStyle = "#D4C6B4"; c.fillRect(0, 0, 256, 256);
      for (let row = 0; row < 4; row++) {
        const y0 = row * 64, lum = 205 + Math.floor((r() - 0.5) * 26);
        c.fillStyle = `rgb(${lum},${lum - 10},${lum - 20})`;
        c.fillRect(0, y0, 256, 62);
        for (let k = 0; k < 7; k++) {
          const yy = y0 + 6 + k * 8;
          c.strokeStyle = k % 2 ? "rgba(85,58,36,0.22)" : "rgba(255,246,232,0.18)";
          c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(0, yy);
          c.bezierCurveTo(85, yy + (r()-0.5)*7, 170, yy + (r()-0.5)*7, 256, yy);
          c.stroke();
        }
        c.fillStyle = "rgba(55,35,20,0.42)"; c.fillRect(0, y0 + 61, 256, 3);
        c.fillStyle = "rgba(255,248,235,0.22)"; c.fillRect(0, y0, 256, 2);
      }
    });

    /* 1 : Pierres appareillées (maçonnerie hand-painted biseautée) */
    makeLayer(1, (c, r) => {
      c.fillStyle = "#8C8880"; c.fillRect(0, 0, 256, 256);
      const rows = 6, rh = 256 / rows;
      for (let j = 0; j < rows; j++) {
        const cols = 4, cw = 256 / cols, off = (j % 2) * (cw * 0.5);
        for (let i = -1; i <= cols; i++) {
          const x = i * cw + off + 3, y = j * rh + 3, w = cw - 6, h = rh - 6;
          const v = 192 + Math.floor((r() - 0.5) * 44);
          c.fillStyle = `rgb(${v},${v - 2},${v - 7})`;
          c.beginPath(); c.roundRect(x, y, w, h, 5); c.fill();
          c.fillStyle = "rgba(255,252,245,0.32)"; c.fillRect(x + 3, y + 2, w - 6, 4);
          c.fillStyle = "rgba(45,42,40,0.25)"; c.fillRect(x + 3, y + h - 4, w - 6, 4);
        }
      }
    });

    /* 2 : Crépi chaud peint à la main + petites taches de briques subtiles */
    makeLayer(2, (c, r) => {
      c.fillStyle = "#EDE6D8"; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 48; i++) {
        const x = r() * 256, y = r() * 256, rad = 16 + r() * 38;
        const g2 = c.createRadialGradient(x, y, 2, x, y, rad);
        g2.addColorStop(0, r() > 0.5 ? "rgba(182,164,136,0.16)" : "rgba(255,252,246,0.18)");
        g2.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g2; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      for (let b = 0; b < 5; b++) {
        const bx = 28 + (b % 3) * 68 + r() * 14, by = 52 + Math.floor(b / 3) * 86 + r() * 14;
        c.fillStyle = "rgba(168,128,104,0.26)";
        c.fillRect(bx, by, 26, 11); c.fillRect(bx + 14, by + 13, 24, 11);
      }
    });

    /* 3 : Marbre crème organique (propre, SANS croix artificielle, veines ultra-douces !) */
    makeLayer(3, (c, r) => {
      c.fillStyle = "#F5F0E6"; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 24; i++) {
        const x = r() * 256, y = r() * 256, rad = 24 + r() * 44;
        const g2 = c.createRadialGradient(x, y, 2, x, y, rad);
        g2.addColorStop(0, "rgba(222,212,196,0.18)");
        g2.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g2; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      for (let i = 0; i < 7; i++) {
        c.strokeStyle = `rgba(176,166,152,${0.08 + r()*0.07})`;
        c.lineWidth = 1.2 + r() * 2.2;
        c.beginPath();
        const y0 = r() * 256;
        c.moveTo(0, y0);
        c.bezierCurveTo(80, y0 + (r()-0.5)*70, 175, y0 + (r()-0.5)*70, 256, y0 + (r()-0.5)*40);
        c.stroke();
      }
    });

    /* 4 : Tuiles romaines bombées (fort contraste relief + ombre portée sous chaque rangée, réf 02) */
    makeLayer(4, (c, r) => {
      c.fillStyle = "#7E6458"; c.fillRect(0, 0, 256, 256);
      const rows = 6, cols = 6, rh = 256 / rows, cw = 256 / cols;
      for (let j = 0; j < rows; j++) {
        const off = (j % 2) * (cw * 0.5);
        for (let i = -1; i <= cols; i++) {
          const x = i * cw + off, y = j * rh;
          const v = 210 + Math.floor((r() - 0.5) * 34);
          /* Ombre portée sous la tuile */
          c.fillStyle = "rgba(42,20,14,0.48)";
          c.beginPath(); c.roundRect(x + 2, y + 6, cw - 3, rh - 1, [3, 3, 12, 12]); c.fill();
          /* Corps bombé dégradé gauche-droite */
          const g2 = c.createLinearGradient(x, y, x + cw, y);
          g2.addColorStop(0.0, `rgb(${v-32},${v-36},${v-40})`);
          g2.addColorStop(0.45, `rgb(${Math.min(255,v+18)},${Math.min(255,v+12)},${Math.min(255,v+6)})`);
          g2.addColorStop(1.0, `rgb(${v-42},${v-46},${v-50})`);
          c.fillStyle = g2;
          c.beginPath(); c.roundRect(x + 2, y + 1, cw - 4, rh - 4, [3, 3, 12, 12]); c.fill();
          /* Liseré brillant supérieur */
          c.fillStyle = "rgba(255,244,226,0.34)";
          c.fillRect(x + 7, y + 4, cw - 14, 3);
        }
      }
    });

    /* 5 : Ardoises / Bardeaux stylisés */
    makeLayer(5, (c, r) => {
      c.fillStyle = "#8A92A0"; c.fillRect(0, 0, 256, 256);
      const rows = 6, cols = 5, rh = 256 / rows, cw = 256 / cols;
      for (let j = 0; j < rows; j++) {
        const off = (j % 2) * (cw * 0.5);
        for (let i = -1; i <= cols; i++) {
          const x = i * cw + off + 2, y = j * rh + 2, w = cw - 4, h = rh - 4;
          const v = 186 + Math.floor((r() - 0.5) * 44);
          c.fillStyle = `rgb(${v - 6},${v},${v + 12})`;
          c.fillRect(x, y, w, h);
          c.fillStyle = "rgba(255,255,255,0.26)"; c.fillRect(x + 2, y + 1, w - 4, 3);
          c.fillStyle = "rgba(20,26,38,0.42)"; c.fillRect(x, y + h - 4, w, 4);
        }
      }
    });

    /* 6 : Roche stylisée (surface mate ultra-propre façon réf 16 : zéro tache boueuse !) */
    makeLayer(6, (c, r) => {
      c.fillStyle = "#D4D2CE"; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 36; i++) {
        const x = r() * 256, y = r() * 256, rad = 18 + r() * 42;
        const g2 = c.createRadialGradient(x, y, 2, x, y, rad);
        g2.addColorStop(0, r() > 0.5 ? "rgba(255,254,250,0.12)" : "rgba(130,128,124,0.10)");
        g2.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g2; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
    });

    /* 7 : Écorce d'arbre striée verticale (avec anneaux subtils) */
    makeLayer(7, (c, r) => {
      c.fillStyle = "#BAA896"; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 24; i++) {
        const x = i * 11 + (r() - 0.5) * 4;
        c.strokeStyle = i % 2 ? "rgba(62,40,26,0.34)" : "rgba(246,232,214,0.24)";
        c.lineWidth = 3 + r() * 3;
        c.beginPath(); c.moveTo(x, 0);
        c.bezierCurveTo(x + (r()-0.5)*10, 85, x + (r()-0.5)*10, 170, x, 256);
        c.stroke();
      }
    });

    /* 8 : FOLIAGE UMBRELLA CHÊNE (rosette dense pour dômes-parapluies, réf 14 !) */
    makeLayer(8, (c, r) => {
      /* Disque central plein pour zéro trou au sommet du parapluie + couronne de feuilles dentelées */
      const g2 = c.createRadialGradient(128, 128, 10, 128, 128, 96);
      g2.addColorStop(0, "#E2EED2"); g2.addColorStop(0.65, "#C8DCB4"); g2.addColorStop(1, "rgba(160,185,145,0)");
      c.fillStyle = g2; c.beginPath(); c.arc(128, 128, 86, 0, TAU); c.fill();
      for (let i = 0; i < 110; i++) {
        const a = (i / 110) * TAU + (r()-0.5)*0.25, rad = 26 + Math.pow(r(), 0.72) * 76;
        const x = 128 + Math.cos(a) * rad, y = 128 + Math.sin(a) * rad;
        const col = rad > 66 ? "#F4FAE6" : (rad > 42 ? "#D8E8C8" : "#AEC4A2");
        drawLeaf(c, x, y, 16 + r()*9, 24 + r()*11, a + Math.PI/2 + (r()-0.5)*0.4, col, "rgba(255,255,255,0.22)");
      }
    });

    /* 9 : FOLIAGE CARD SAPIN (rameaux d'aiguilles denses et épais anti-aliasing) */
    makeLayer(9, (c, r) => {
      for (let i = 0; i < 52; i++) {
        const a = (i / 52) * TAU + (r()-0.5)*0.14;
        const rad = 22 + r() * 76;
        const x = 128 + Math.cos(a) * rad * 0.78, y = 128 + Math.sin(a) * rad * 0.78;
        const col = rad > 58 ? "#E6F2E8" : (i % 2 ? "#BED4C4" : "#96B09E");
        drawLeaf(c, x, y, 10 + r()*5, 32 + r()*16, a + Math.PI/2, col, "rgba(255,255,255,0.18)");
      }
      for (let i = 0; i < 20; i++) {
        const a = r() * TAU;
        drawLeaf(c, 128 + Math.cos(a)*24, 128 + Math.sin(a)*24, 16, 26, a, "#A8BEA8");
      }
    });

    /* 10 : FOLIAGE CARD CERISIER SAKURA (grappe dense de fleurs 5 pétales) */
    makeLayer(10, (c, r) => {
      for (let i = 0; i < 42; i++) {
        const a = r() * TAU, rad = Math.pow(r(), 0.58) * 86;
        const fx = 128 + Math.cos(a)*rad, fy = 128 + Math.sin(a)*rad;
        const sz = 14 + r()*11;
        const col = rad > 54 ? "#FFFFFF" : (i % 2 ? "#F2DCE4" : "#DEC0CE");
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * TAU + a;
          drawLeaf(c, fx + Math.cos(pa)*sz*0.55, fy + Math.sin(pa)*sz*0.55, sz*0.44, sz*0.64, pa + Math.PI/2, col);
        }
        c.fillStyle = "#FFE89A";
        c.beginPath(); c.arc(fx, fy, sz*0.24, 0, TAU); c.fill();
      }
    });

    /* 11 : FOLIAGE CARD PALME TROPICALE (folioles plus charnues = zéro scintillement !) */
    makeLayer(11, (c, r) => {
      c.strokeStyle = "#D4E4BC"; c.lineWidth = 9;
      c.beginPath(); c.moveTo(128, 252); c.lineTo(128, 16); c.stroke();
      for (let i = 0; i < 12; i++) {
        const t = i / 11, y = 232 - t * 204;
        const len = Math.sin(t * Math.PI * 0.88 + 0.12) * 104 + 22;
        for (const s of [-1, 1]) {
          const col = t > 0.62 ? "#EFF7DC" : (i % 2 ? "#D4E6C4" : "#B8D0AC");
          drawLeaf(c, 128 + s * len * 0.48, y - 10, 14, len * 0.56, s * (1.08 - t * 0.34), col, "rgba(255,255,255,0.22)");
        }
      }
    });

    /* 12 : FOLIAGE PYRAMIDE BUISSON (rosette ultra-dense de 120 petites feuilles pointues/ovales, réf 13 !) */
    makeLayer(12, (c, r) => {
      const g2 = c.createRadialGradient(128, 128, 8, 128, 128, 88);
      g2.addColorStop(0, "#BDD4A8"); g2.addColorStop(0.7, "#A4C090"); g2.addColorStop(1, "rgba(120,150,100,0)");
      c.fillStyle = g2; c.beginPath(); c.arc(128, 128, 80, 0, TAU); c.fill();
      for (let i = 0; i < 120; i++) {
        const a = (i / 120) * TAU + (r()-0.5)*0.22, rad = 18 + Math.pow(r(), 0.68) * 82;
        const x = 128 + Math.cos(a)*rad, y = 128 + Math.sin(a)*rad;
        const col = rad > 64 ? "#F2FADE" : (rad > 38 ? "#D0E4BE" : "#9EB892");
        drawLeaf(c, x, y, 11 + r()*5, 20 + r()*8, a + Math.PI/2, col, "rgba(255,255,255,0.24)");
      }
    });

    /* 13 : FOLIAGE CARD LIANES / SAULE / LIERRE (façon Slime Rancher 2 réf 15) */
    makeLayer(13, (c, r) => {
      for (let s = 0; s < 5; s++) {
        const x = 36 + s * 46 + (r()-0.5)*10;
        const h = 170 + r() * 78;
        c.strokeStyle = "#B8C8A8"; c.lineWidth = 5;
        c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + (r()-0.5)*16, h*0.5, x + (r()-0.5)*12, h); c.stroke();
        for (let y = 10; y < h; y += 14) {
          const side = ((y / 14) | 0) % 2 ? 1 : -1;
          const col = y > h * 0.65 ? "#F2F8DE" : (y % 28 ? "#D4E6C4" : "#B2C8A6");
          drawLeaf(c, x + side * 12, y, 11 + r()*5, 16 + r()*6, side * 0.65, col);
        }
      }
    });

    /* 14 : FOLIAGE CARD FOUGÈRE PENNÉE (vraie fronde de fougère avec axe + paires de folioles, réf 12 !) */
    makeLayer(14, (c, r) => {
      c.strokeStyle = "#C6DCAC"; c.lineWidth = 6;
      c.beginPath(); c.moveTo(128, 254); c.quadraticCurveTo(132, 130, 128, 12); c.stroke();
      for (let i = 0; i < 13; i++) {
        const t = i / 12, y = 236 - t * 212;
        const len = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92 + 0.14) * 98 + 14;
        for (const s of [-1, 1]) {
          const col = t > 0.65 ? "#EFF8DC" : (i % 2 ? "#D0E4BE" : "#B0CA9E");
          drawLeaf(c, 128 + s * len * 0.48, y - 6, 11 - t*3, len * 0.54, s * (1.18 - t * 0.36), col, "rgba(255,255,255,0.22)");
        }
      }
    });

    /* 15 : Blanc pur (surfaces unies teintées, vitres, or, cristaux) */
    makeLayer(15, c => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 256, 256); });

    /* 16 : FOLIAGE PYRAMIDE FLEURS (petites fleurs 5 pétales délicates réparties sur la pyramide, réf 13 !) */
    makeLayer(16, (c, r) => {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU + (r()-0.5)*0.4, rad = 22 + Math.pow(r(), 0.65) * 68;
        const fx = 128 + Math.cos(a)*rad, fy = 128 + Math.sin(a)*rad;
        const sz = 11 + r()*6;
        const col = i % 3 === 0 ? "#FFFFFF" : (i % 3 === 1 ? "#F6EAEF" : "#E8D4DE");
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * TAU + a;
          drawLeaf(c, fx + Math.cos(pa)*sz*0.56, fy + Math.sin(pa)*sz*0.56, sz*0.42, sz*0.58, pa + Math.PI/2, col);
        }
        c.fillStyle = "#FFD44C";
        c.beginPath(); c.arc(fx, fy, sz*0.26, 0, TAU); c.fill();
      }
    });

    /* 17 : Herbe peinte stylisée pour le socle du Diorama (zéro tache de crépi !) */
    makeLayer(17, (c, r) => {
      c.fillStyle = "#CDE0B8"; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 60; i++) {
        const x = r() * 256, y = r() * 256, rad = 14 + r() * 32;
        const g2 = c.createRadialGradient(x, y, 2, x, y, rad);
        g2.addColorStop(0, r() > 0.5 ? "rgba(242,250,214,0.22)" : "rgba(110,148,92,0.18)");
        g2.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = g2; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }
      for (let i = 0; i < 120; i++) {
        const x = r() * 256, y = r() * 256;
        c.strokeStyle = i % 2 ? "rgba(245,252,220,0.30)" : "rgba(92,130,78,0.24)";
        c.lineWidth = 2;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r()-0.5)*8, y - 8 - r()*8); c.stroke();
      }
    });

    return layerCanvases;
  }

  /* Génère une planche 4×5 exportable en PNG (pour Blender / Godot / UE5) */
  function getAtlasDataURL() {
    const layers = getLayers();
    const cv = document.createElement("canvas");
    cv.width = 1024; cv.height = 1280;
    const g = cv.getContext("2d");
    layers.forEach((l, i) => g.drawImage(l, (i % 4) * 256, Math.floor(i / 4) * 256));
    return cv.toDataURL("image/png");
  }

  /* ═══════════════════════════════════════════════════════════════════════
     BUILDER GÉOMÉTRIQUE V4 (UVs world-scale, aLayer, aEdge, bentCard, sculptRock)
     ═══════════════════════════════════════════════════════════════════════ */
  class Builder {
    constructor(lod = 0) {
      this.lod = lod | 0;
      this.pos = []; this.col = []; this.uv = []; this.norm = [];
      this.flag = []; this.layer = []; this.edge = [];
    }
    static xform(p, M) {
      return [
        M[0]*p[0] + M[4]*p[1] + M[8]*p[2] + M[12],
        M[1]*p[0] + M[5]*p[1] + M[9]*p[2] + M[13],
        M[2]*p[0] + M[6]*p[1] + M[10]*p[2] + M[14]
      ];
    }
    static faceNormal(a, b, c) {
      const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
      const vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
      let nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      return [nx/l, ny/l, nz/l];
    }

    tri(a, b, c, colorHex, o = {}) {
      const mat = MATS[o.mat || "flat"] || MATS.flat;
      const [layerIdx, fl] = mat;
      const flag = o.flag ?? fl;
      const base = Array.isArray(colorHex) ? colorHex : hexToRgb(colorHex);
      const cx = (a[0]+b[0]+c[0])/3, cy = (a[1]+b[1]+c[1])/3, cz = (a[2]+b[2]+c[2])/3;
      const jitter = o.jitter ?? (flag === 1 ? 0.025 : 0.018);
      const h = (hash3(Math.round(cx*24), Math.round(cy*24), Math.round(cz*24)) - 0.5) * 2 * jitter;
      const r = clamp(base[0]+h, 0, 1), g = clamp(base[1]+h*0.95, 0, 1), bl = clamp(base[2]+h*0.9, 0, 1);

      const fn = o.norm || Builder.faceNormal(a, b, c);
      const u = o.uv || [[0,0],[1,0],[1,1]];
      const ed = o.edge || [0, 0, 0];
      const pts = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const p = pts[i], n = Array.isArray(fn[0]) ? fn[i] : fn;
        const ci = o.vCol ? o.vCol[i] : [r, g, bl];
        this.pos.push(p[0], p[1], p[2]);
        this.col.push(ci[0], ci[1], ci[2]);
        this.uv.push(u[i][0], u[i][1]);
        this.norm.push(n[0], n[1], n[2]);
        this.flag.push(flag);
        this.layer.push(layerIdx);
        this.edge.push(ed[i]);
      }
    }

    quad(a, b, c, d, colorHex, o = {}) {
      const u = o.uv || [[0,1],[1,1],[1,0],[0,0]];
      const vc = o.vCol, n = o.norm, ed = o.edge;
      this.tri(a, b, c, colorHex, { ...o, uv: [u[0], u[1], u[2]], vCol: vc ? [vc[0], vc[1], vc[2]] : undefined, norm: Array.isArray(n && n[0]) ? [n[0], n[1], n[2]] : n, edge: ed ? [ed[0], ed[1], ed[2]] : undefined });
      this.tri(a, c, d, colorHex, { ...o, uv: [u[0], u[2], u[3]], vCol: vc ? [vc[0], vc[2], vc[3]] : undefined, norm: Array.isArray(n && n[0]) ? [n[0], n[2], n[3]] : n, edge: ed ? [ed[0], ed[2], ed[3]] : undefined });
    }

    /* Boîte avec UVs WORLD-SCALE automatiques (fini les briques géantes ou microscopiques !) */
    box(M, sx, sy, sz, colorHex, o = {}) {
      const x = sx/2, y = sy/2, z = sz/2;
      const v = [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[-x,-y,-z],[-x,y,-z],[x,y,-z],[x,-y,-z]].map(p => Builder.xform(p, M));
      const ts = o.tileScale || 1.45;
      const uv = (w, h) => o.fitUv ? [[0,1],[1,1],[1,0],[0,0]] : [[0, h/ts], [w/ts, h/ts], [w/ts, 0], [0, 0]];
      this.quad(v[0],v[1],v[2],v[3],colorHex,{ ...o, uv: uv(sx, sy) });
      this.quad(v[4],v[5],v[6],v[7],colorHex,{ ...o, uv: uv(sx, sy) });
      this.quad(v[3],v[2],v[6],v[5],colorHex,{ ...o, uv: uv(sx, sz) });
      if (!o.noBottom) this.quad(v[0],v[4],v[7],v[1],colorHex,{ ...o, uv: uv(sx, sz) });
      this.quad(v[1],v[7],v[6],v[2],colorHex,{ ...o, uv: uv(sz, sy) });
      this.quad(v[4],v[0],v[3],v[5],colorHex,{ ...o, uv: uv(sz, sy) });
    }

    prism(M, w, h, d, colorHex, o = {}) {
      const x = w/2, z = d/2, ts = o.tileScale || 1.45;
      const f0 = Builder.xform([-x,0,z],M), f1 = Builder.xform([x,0,z],M), f2 = Builder.xform([0,h,z],M);
      const b0 = Builder.xform([-x,0,-z],M), b1 = Builder.xform([x,0,-z],M), b2 = Builder.xform([0,h,-z],M);
      const sideMat = o.sideMat || o.mat, slope = Math.hypot(x, h);
      this.tri(f0,f1,f2, o.sideCol || colorHex, { ...o, mat: sideMat, uv: [[0,h/ts],[w/ts,h/ts],[w*0.5/ts,0]] });
      this.tri(b1,b0,b2, o.sideCol || colorHex, { ...o, mat: sideMat, uv: [[0,h/ts],[w/ts,h/ts],[w*0.5/ts,0]] });
      this.quad(f1,b1,b2,f2,colorHex,{ ...o, uv: [[0,slope/ts],[d/ts,slope/ts],[d/ts,0],[0,0]] });
      this.quad(b0,f0,f2,b2,colorHex,{ ...o, uv: [[0,slope/ts],[d/ts,slope/ts],[d/ts,0],[0,0]] });
      if (!o.noBottom) this.quad(b0,b1,f1,f0,colorHex,{ ...o, uv: [[0,d/ts],[w/ts,d/ts],[w/ts,0],[0,0]] });
    }

    cyl(M, rTop, rBot, h, segs, colorHex, o = {}) {
      if (this.lod === 1 && segs > 6) segs = Math.max(6, Math.round(segs * 0.7));
      if (this.lod >= 2 && segs > 5) segs = Math.max(5, Math.round(segs * 0.5));
      const y0 = 0, y1 = h, r0 = [], r1 = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * TAU + (o.phase || 0);
        r0.push(Builder.xform([Math.cos(a)*rBot, y0, Math.sin(a)*rBot], M));
        r1.push(Builder.xform([Math.cos(a)*rTop, y1, Math.sin(a)*rTop], M));
      }
      const cBot = Builder.xform([0, y0, 0], M), cTop = Builder.xform([0, y1, 0], M);
      const circ = Math.max(1, Math.round((TAU * Math.max(rBot, rTop)) / (o.tileScale || 1.45)));
      const vRep = Math.max(0.5, h / (o.tileScale || 1.45));
      const c0 = o.colBot ? hexToRgb(o.colBot) : null, c1 = o.colTop ? hexToRgb(o.colTop) : null;
      for (let i = 0; i < segs; i++) {
        const ni = (i + 1) % segs, u0 = (i / segs) * circ, u1 = ((i+1) / segs) * circ;
        const vcQ = (c0 && c1) ? [c0, c0, c1, c1] : undefined;
        const vcT = (c0 && c1) ? [c0, c0, c1] : undefined;
        if (rTop > 0.002) this.quad(r0[i], r0[ni], r1[ni], r1[i], colorHex, { ...o, vCol: vcQ, uv: [[u0,vRep],[u1,vRep],[u1,0],[u0,0]] });
        else this.tri(r0[i], r0[ni], cTop, colorHex, { ...o, vCol: vcT, uv: [[u0,vRep],[u1,vRep],[(u0+u1)*0.5,0]] });
        if (rTop > 0.002 && o.capTop !== false) this.tri(cTop, r1[ni], r1[i], o.colTop || colorHex, o);
        if (rBot > 0.002 && o.capBot !== false) this.tri(cBot, r0[i], r0[ni], o.colBot || colorHex, o);
      }
    }

    lathe(M, pts, segs, colorFn, o = {}) {
      if (this.lod === 1 && segs > 6) segs = Math.max(6, Math.round(segs * 0.7));
      if (this.lod >= 2 && segs > 5) segs = Math.max(5, Math.round(segs * 0.5));
      const rings = pts.map(p => {
        const y = p[0], rx = p[1], rz = p[2] ?? p[1], ring = [];
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * TAU;
          ring.push(Builder.xform([Math.sin(a)*rx, y, Math.cos(a)*rz], M));
        }
        return ring;
      });
      for (let j = 0; j < rings.length - 1; j++) {
        for (let i = 0; i < segs; i++) {
          const ni = (i + 1) % segs;
          const c = typeof colorFn === "function" ? colorFn(i, j) : colorFn;
          this.quad(rings[j][i], rings[j+1][i], rings[j+1][ni], rings[j][ni], c, { ...o, uv: [[i/segs, j/rings.length],[i/segs,(j+1)/rings.length],[(i+1)/segs,(j+1)/rings.length],[(i+1)/segs,j/rings.length]] });
        }
      }
    }

    ico(M, r, colorHex, { subdiv = 1, scale = [1,1,1], noise = 0.10, seed = 1, smooth = false, o = {} } = {}) {
      if (this.lod === 1 && subdiv > 0) subdiv = Math.max(0, subdiv - 1);
      if (this.lod >= 2) subdiv = 0;
      const t = (1 + Math.sqrt(5)) / 2;
      let verts = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]]
        .map(v => { const l = Math.hypot(...v); return [v[0]/l, v[1]/l, v[2]/l]; });
      let faces = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
      for (let s = 0; s < subdiv; s++) {
        const cache = new Map(), nf = [];
        const mid = (i, j) => {
          const k = i < j ? `${i}_${j}` : `${j}_${i}`;
          if (cache.has(k)) return cache.get(k);
          const a = verts[i], b = verts[j];
          let x = (a[0]+b[0])/2, y = (a[1]+b[1])/2, z = (a[2]+b[2])/2, l = Math.hypot(x,y,z)||1;
          const idx = verts.length; verts.push([x/l, y/l, z/l]); cache.set(k, idx); return idx;
        };
        for (const [a,b,c] of faces) { const ab=mid(a,b), bc=mid(b,c), ca=mid(c,a); nf.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca]); }
        faces = nf;
      }
      const pts = verts.map(v => {
        const n = noise ? 1 + (hash3(v[0]*7 + seed, v[1]*7 + seed*1.7, v[2]*7) - 0.5) * 2 * noise : 1;
        return Builder.xform([v[0]*r*scale[0]*n, v[1]*r*scale[1]*n, v[2]*r*scale[2]*n], M);
      });
      const ctr = Builder.xform([0, 0, 0], M);
      const smN = p => { let dx=p[0]-ctr[0], dy=p[1]-ctr[1], dz=p[2]-ctr[2], l=Math.hypot(dx,dy,dz)||1; return [dx/l,dy/l,dz/l]; };
      for (const [a,b,c] of faces) {
        const norm = smooth ? [smN(pts[a]), smN(pts[b]), smN(pts[c])] : undefined;
        this.tri(pts[a], pts[b], pts[c], colorHex, { ...o, norm, uv: [[0.1,0.1],[0.9,0.2],[0.5,0.9]] });
      }
    }

    tube(M, pts, segs, colorHex, o = {}) {
      if (this.lod >= 2 && segs > 5) segs = 5;
      const rings = pts.map((p, idx) => {
        const prev = pts[Math.max(0, idx-1)], next = pts[Math.min(pts.length-1, idx+1)];
        let tx = next[0]-prev[0], ty = next[1]-prev[1], tz = next[2]-prev[2], tl = Math.hypot(tx,ty,tz)||1;
        tx /= tl; ty /= tl; tz /= tl;
        const ref = Math.abs(tz) < 0.85 ? [0,0,1] : [1,0,0];
        let nx = ty*ref[2]-tz*ref[1], ny = tz*ref[0]-tx*ref[2], nz = tx*ref[1]-ty*ref[0], nl = Math.hypot(nx,ny,nz)||1;
        nx /= nl; ny /= nl; nz /= nl;
        const bx = ty*nz-tz*ny, by = tz*nx-tx*nz, bz = tx*ny-ty*nx;
        const rx = p[3], rz = p[4] ?? rx, ring = [];
        for (let i = 0; i < segs; i++) {
          const a = (i/segs)*TAU, ca = Math.cos(a), sa = Math.sin(a);
          ring.push(Builder.xform([p[0]+nx*ca*rx+bx*sa*rz, p[1]+ny*ca*rx+by*sa*rz, p[2]+nz*ca*rx+bz*sa*rz], M));
        }
        return ring;
      });
      for (let j = 0; j < rings.length - 1; j++) {
        for (let i = 0; i < segs; i++) {
          const ni = (i + 1) % segs;
          this.quad(rings[j][i], rings[j][ni], rings[j+1][ni], rings[j+1][i], colorHex, { ...o, uv: [[i/segs, j/rings.length],[(i+1)/segs,j/rings.length],[(i+1)/segs,(j+1)/rings.length],[i/segs,(j+1)/rings.length]] });
        }
      }
      const lp = pts[pts.length-1], lr = rings[rings.length-1], c = Builder.xform([lp[0],lp[1],lp[2]], M);
      for (let i = 0; i < segs; i++) this.tri(c, lr[i], lr[(i+1)%segs], colorHex, o);
    }

    /* ── ROCHER SCULPTÉ PAR PLANS + VRAI EDGE-HIGHLIGHT GÉOMÉTRIQUE + UVs PLANAIRES (réf 16 !) ── */
    sculptRock(M, rx, ry, rz, colorHex, seed = 1, nPlanes = 14) {
      const r = rng(seed);
      const count = this.lod === 0 ? nPlanes : (this.lod === 1 ? Math.max(8, Math.round(nPlanes * 0.7)) : 7);
      let faces = [
        [[-1,-1, 1],[ 1,-1, 1],[ 1, 1, 1],[-1, 1, 1]],
        [[ 1,-1,-1],[-1,-1,-1],[-1, 1,-1],[ 1, 1,-1]],
        [[-1, 1, 1],[ 1, 1, 1],[ 1, 1,-1],[-1, 1,-1]],
        [[-1,-1,-1],[ 1,-1,-1],[ 1,-1, 1],[-1,-1, 1]],
        [[ 1,-1, 1],[ 1,-1,-1],[ 1, 1,-1],[ 1, 1, 1]],
        [[-1,-1,-1],[-1,-1, 1],[-1, 1, 1],[-1, 1,-1]]
      ];
      const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
      const clipByPlane = (n, d) => {
        const nextFaces = [], capPts = [];
        for (const poly of faces) {
          const out = [];
          for (let i = 0; i < poly.length; i++) {
            const a = poly[i], b = poly[(i + 1) % poly.length];
            const da = dot(a, n) - d, db = dot(b, n) - d;
            if (da <= 0) out.push(a);
            if ((da <= 0) !== (db <= 0)) {
              const t = da / (da - db);
              const p = [a[0] + (b[0]-a[0])*t, a[1] + (b[1]-a[1])*t, a[2] + (b[2]-a[2])*t];
              out.push(p); capPts.push(p);
            }
          }
          if (out.length >= 3) nextFaces.push(out);
        }
        if (capPts.length >= 3) {
          const c = [0, 0, 0];
          for (const p of capPts) { c[0]+=p[0]; c[1]+=p[1]; c[2]+=p[2]; }
          c[0]/=capPts.length; c[1]/=capPts.length; c[2]/=capPts.length;
          const ref = Math.abs(n[1]) < 0.9 ? [0,1,0] : [1,0,0];
          let u = [n[1]*ref[2]-n[2]*ref[1], n[2]*ref[0]-n[0]*ref[2], n[0]*ref[1]-n[1]*ref[0]];
          const ul = Math.hypot(...u) || 1; u = [u[0]/ul, u[1]/ul, u[2]/ul];
          const v = [n[1]*u[2]-n[2]*u[1], n[2]*u[0]-n[0]*u[2], n[0]*u[1]-n[1]*u[0]];
          const unique = [];
          for (const p of capPts) {
            if (!unique.some(q => Math.hypot(p[0]-q[0], p[1]-q[1], p[2]-q[2]) < 1e-4)) unique.push(p);
          }
          if (unique.length >= 3) {
            unique.sort((p, q) =>
              Math.atan2(dot([p[0]-c[0],p[1]-c[1],p[2]-c[2]], v), dot([p[0]-c[0],p[1]-c[1],p[2]-c[2]], u)) -
              Math.atan2(dot([q[0]-c[0],q[1]-c[1],q[2]-c[2]], v), dot([q[0]-c[0],q[1]-c[1],q[2]-c[2]], u))
            );
            if (dot(Builder.faceNormal(unique[0], unique[1], unique[2]), n) < 0) unique.reverse();
            nextFaces.push(unique);
          }
        }
        faces = nextFaces;
      };

      clipByPlane([0, -1, 0], 0.72);
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) / count;
        const phi = Math.acos(1 - 1.75 * u);
        const th = i * 2.39996 + (r() - 0.5) * 0.45;
        let nx = Math.sin(phi) * Math.cos(th), ny = Math.cos(phi), nz = Math.sin(phi) * Math.sin(th);
        const l = Math.hypot(nx, ny, nz) || 1;
        clipByPlane([nx/l, ny/l, nz/l], 0.66 + r() * 0.28);
      }

      /* Triangulation depuis le centroïde de chaque facette : aEdge=0 au centre, 1 sur toutes les arêtes réelles ! */
      for (const poly of faces) {
        const pts = poly.map(p => Builder.xform([p[0]*rx, (p[1] + 0.72)*ry*0.58, p[2]*rz], M));
        const ctr = [0, 0, 0];
        for (const p of pts) { ctr[0]+=p[0]; ctr[1]+=p[1]; ctr[2]+=p[2]; }
        ctr[0]/=pts.length; ctr[1]/=pts.length; ctr[2]/=pts.length;
        /* Repère tangent local de la facette pour UVs planaires continus (zéro couture de triangulation !) */
        const n = Builder.faceNormal(pts[0], pts[1], pts[2]);
        const ref = Math.abs(n[1]) < 0.9 ? [0,1,0] : [1,0,0];
        let uAxis = [n[1]*ref[2]-n[2]*ref[1], n[2]*ref[0]-n[0]*ref[2], n[0]*ref[1]-n[1]*ref[0]];
        const ul = Math.hypot(...uAxis) || 1; uAxis = [uAxis[0]/ul, uAxis[1]/ul, uAxis[2]/ul];
        const vAxis = [n[1]*uAxis[2]-n[2]*uAxis[1], n[2]*uAxis[0]-n[0]*uAxis[2], n[0]*uAxis[1]-n[1]*uAxis[0]];
        const proj = p => [dot([p[0]-ctr[0], p[1]-ctr[1], p[2]-ctr[2]], uAxis) * 0.65 + 0.5, dot([p[0]-ctr[0], p[1]-ctr[1], p[2]-ctr[2]], vAxis) * 0.65 + 0.5];
        const uvC = [0.5, 0.5];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          this.tri(ctr, a, b, colorHex, { mat: "rock", uv: [uvC, proj(a), proj(b)], edge: [0.0, 1.0, 1.0], norm: n });
        }
      }
    }

    /* ── FOLIAGE CARD (quad alpha-cutout double-face + normales sphériques douces) ── */
    card(M, w, h, mat, colBot, colTop = colBot, center = [0, 0, 0]) {
      const hw = w / 2, hh = h / 2;
      const p0 = Builder.xform([-hw, -hh, 0], M), p1 = Builder.xform([hw, -hh, 0], M);
      const p2 = Builder.xform([hw, hh, 0], M),   p3 = Builder.xform([-hw, hh, 0], M);
      const c0 = hexToRgb(colBot), c1 = hexToRgb(colTop);
      const radN = p => {
        let nx = p[0] - center[0], ny = (p[1] - center[1]) * 0.85 + 0.48, nz = p[2] - center[2];
        const l = Math.hypot(nx, ny, nz) || 1;
        return [nx/l, ny/l, nz/l];
      };
      this.quad(p0, p1, p2, p3, colTop, {
        mat, flag: 1,
        vCol: [c0, c0, c1, c1],
        norm: [radN(p0), radN(p1), radN(p2), radN(p3)],
        uv: [[0,1],[1,1],[1,0],[0,0]]
      });
    }

    /* ── RUBAN COURBÉ CONTINU (palmes, fougères, lianes de saule : zéro coupure entre segments !) ── */
    bentCard(M, w, pts, mat, colBot, colTop, center = [0, 0, 0]) {
      const c0 = hexToRgb(colBot), c1 = hexToRgb(colTop);
      const lerpC = t => [c0[0]+(c1[0]-c0[0])*t, c0[1]+(c1[1]-c0[1])*t, c0[2]+(c1[2]-c0[2])*t];
      const radN = p => {
        let nx = p[0] - center[0], ny = (p[1] - center[1]) * 0.8 + 0.55, nz = p[2] - center[2];
        const l = Math.hypot(nx, ny, nz) || 1;
        return [nx/l, ny/l, nz/l];
      };
      const rows = pts.map(([y, z, ws = 1]) => [
        Builder.xform([-w * 0.5 * ws, y, z], M),
        Builder.xform([ w * 0.5 * ws, y, z], M)
      ]);
      const segs = rows.length - 1;
      for (let i = 0; i < segs; i++) {
        const t0 = i / segs, t1 = (i + 1) / segs;
        const [l0, r0] = rows[i], [l1, r1] = rows[i + 1];
        const vc0 = lerpC(t0), vc1 = lerpC(t1);
        this.quad(l0, r0, r1, l1, colTop, {
          mat, flag: 1,
          vCol: [vc0, vc0, vc1, vc1],
          norm: [radN(l0), radN(r0), radN(r1), radN(l1)],
          uv: [[0, 1 - t0], [1, 1 - t0], [1, 1 - t1], [0, 1 - t1]]
        });
      }
    }

    /* ── DÔME-COUSSIN FOLIAGE ARRONDIE À 2 ANNEAUX (zéro pointe de tipi ! volume rond + bords feuillus réf 13-14) ── */
    umbrellaDome(M, radius, height, segs, mat, colBot, colTop, center = null) {
      const c0 = hexToRgb(colBot), c1 = hexToRgb(colTop);
      const cMid = [c0[0]*0.35 + c1[0]*0.65, c0[1]*0.35 + c1[1]*0.65, c0[2]*0.35 + c1[2]*0.65];
      const ctr = center || Builder.xform([0, -height * 0.25, 0], M);
      const apex = Builder.xform([0, height, 0], M);
      const radN = p => {
        let nx = p[0] - ctr[0], ny = (p[1] - ctr[1]) * 0.85 + 0.55, nz = p[2] - ctr[2];
        const l = Math.hypot(nx, ny, nz) || 1;
        return [nx/l, ny/l, nz/l];
      };
      const rMid = [], rOut = [], uvMid = [], uvOut = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * TAU;
        /* Anneau d'épaule arrondi à 56% du rayon et 82% de la hauteur -> forme de coussin bombé, JAMAIS un cône pointu ! */
        rMid.push(Builder.xform([Math.cos(a) * radius * 0.56, height * 0.82, Math.sin(a) * radius * 0.56], M));
        rOut.push(Builder.xform([Math.cos(a) * radius, 0, Math.sin(a) * radius], M));
        uvMid.push([0.5 + Math.cos(a) * 0.27, 0.5 + Math.sin(a) * 0.27]);
        uvOut.push([0.5 + Math.cos(a) * 0.49, 0.5 + Math.sin(a) * 0.49]);
      }
      const nA = radN(apex);
      for (let i = 0; i < segs; i++) {
        const ni = (i + 1) % segs;
        this.tri(apex, rMid[ni], rMid[i], colTop, {
          mat, flag: 1, vCol: [c1, cMid, cMid],
          norm: [nA, radN(rMid[ni]), radN(rMid[i])],
          uv: [[0.5, 0.5], uvMid[ni], uvMid[i]]
        });
        this.quad(rMid[i], rMid[ni], rOut[ni], rOut[i], colBot, {
          mat, flag: 1, vCol: [cMid, cMid, c0, c0],
          norm: [radN(rMid[i]), radN(rMid[ni]), radN(rOut[ni]), radN(rOut[i])],
          uv: [uvMid[i], uvMid[ni], uvOut[ni], uvOut[i]]
        });
      }
    }

    /* ── DÔME-PARAPLUIE DE FOLIAGE CARDS ORIENTÉES TANGENTES À LA SPHÈRE (réf 13 & 14 !) ── */
    foliageCluster(M, radius, mat, colBot, colTop, seed = 1, count = 14) {
      if (this.lod === 1) count = Math.max(5, Math.round(count * 0.62));
      if (this.lod >= 2) count = Math.max(3, Math.round(count * 0.38));
      const r = rng(seed);
      const ctr = Builder.xform([0, 0, 0], M);
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) / count;
        const phi = Math.acos(1 - 1.65 * u);
        const th = i * 2.39996 + (r() - 0.5) * 0.32;
        const d = radius * (0.48 + r() * 0.34);
        const ox = Math.sin(phi) * Math.cos(th) * d;
        const oy = Math.cos(phi) * d * 0.78;
        const oz = Math.sin(phi) * Math.sin(th) * d;
        const sz = radius * (1.12 + r() * 0.35) * (this.lod >= 2 ? 1.18 : 1.0);
        /* Orientation tangente à la sphère (face vers l'extérieur = zéro tranche plate coupante !) */
        const yaw = Math.atan2(ox, oz);
        const pitch = -(Math.PI / 2 - phi) * 0.78 + (r() - 0.5) * 0.25;
        const Mc = mat4.mul(M, mat4.trs([ox, oy, oz], pitch, yaw, (r() - 0.5) * 0.55));
        const cB = oy < 0.05 * radius ? colBot : colTop;
        this.card(Mc, sz, sz, mat, cB, colTop, ctr);
      }
    }

    audit(cat = "batiments") {
      const tris = (this.pos.length / 9) | 0;
      let degen = 0, nans = 0;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (let i = 0; i < this.pos.length; i += 9) {
        const ax = this.pos[i], ay = this.pos[i+1], az = this.pos[i+2];
        const bx = this.pos[i+3], by = this.pos[i+4], bz = this.pos[i+5];
        const cx = this.pos[i+6], cy = this.pos[i+7], cz = this.pos[i+8];
        if (!Number.isFinite(ax+ay+az+bx+by+bz+cx+cy+cz)) { nans++; continue; }
        minX = Math.min(minX, ax, bx, cx); maxX = Math.max(maxX, ax, bx, cx);
        minY = Math.min(minY, ay, by, cy); maxY = Math.max(maxY, ay, by, cy);
        minZ = Math.min(minZ, az, bz, cz); maxZ = Math.max(maxZ, az, bz, cz);
        const ux = bx-ax, uy = by-ay, uz = bz-az, vx = cx-ax, vy = cy-ay, vz = cz-az;
        if (Math.hypot(uy*vz - uz*vy, uz*vx - ux*vz, ux*vy - uy*vx) < 1e-6) degen++;
      }
      const budgets = { batiments: 4000, arbres: 1500, buissons: 600, pierres: 500, diorama: 8000 };
      const budget = budgets[cat] || 2000;
      return {
        tris, budget, okBudget: tris <= budget, drawCalls: 1, degen, nans,
        bounds: { minX, maxX, minY, maxY, minZ, maxZ },
        size: tris ? [+(maxX-minX).toFixed(2), +(maxY-minY).toFixed(2), +(maxZ-minZ).toFixed(2)] : [0,0,0]
      };
    }

    toOBJ(name = "synapse_asset") {
      const lines = [`# Synapse Monde Procedural V4 - ${name}`, `o ${name}`];
      const n = this.pos.length / 3;
      for (let i = 0; i < n; i++)
        lines.push(`v ${this.pos[i*3].toFixed(4)} ${this.pos[i*3+1].toFixed(4)} ${this.pos[i*3+2].toFixed(4)} ${this.col[i*3].toFixed(3)} ${this.col[i*3+1].toFixed(3)} ${this.col[i*3+2].toFixed(3)}`);
      for (let i = 0; i < n; i++) {
        const l = this.layer[i], tx = l % 4, ty = Math.floor(l / 4);
        const u = (tx + (this.uv[i*2] % 1 + 1) % 1) * 0.25;
        const v = 1 - (ty + (this.uv[i*2+1] % 1 + 1) % 1) * 0.20;
        lines.push(`vt ${u.toFixed(4)} ${v.toFixed(4)}`);
      }
      for (let i = 0; i < n; i++)
        lines.push(`vn ${this.norm[i*3].toFixed(4)} ${this.norm[i*3+1].toFixed(4)} ${this.norm[i*3+2].toFixed(4)}`);
      for (let i = 0; i < n; i += 3)
        lines.push(`f ${i+1}/${i+1}/${i+1} ${i+2}/${i+2}/${i+2} ${i+3}/${i+3}/${i+3}`);
      return lines.join("\n");
    }
  }

  /* ── Shaders WebGL2 avec sampler2DArray + Edge-Highlight géométrique + AO + SSS + Cristal ── */
  const SH_DV = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=2) in vec2 aUv;
  layout(location=4) in float aFlag;
  layout(location=5) in float aLayer;
  uniform mat4 uLightVP;
  out vec2 vUv; out float vFlag; out float vLayer;
  void main(){ vUv = aUv; vFlag = aFlag; vLayer = aLayer; gl_Position = uLightVP * vec4(aPos, 1.0); }`;
  const SH_DF = `#version 300 es
  precision mediump float;
  precision mediump sampler2DArray;
  in vec2 vUv; in float vFlag; in float vLayer;
  uniform sampler2DArray uTex;
  void main(){ if (vFlag > 0.5 && vFlag < 1.5 && texture(uTex, vec3(vUv, vLayer)).a < 0.40) discard; }`;

  const SH_MV = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aCol;
  layout(location=2) in vec2 aUv;
  layout(location=3) in vec3 aNorm;
  layout(location=4) in float aFlag;
  layout(location=5) in float aLayer;
  layout(location=6) in float aEdge;
  uniform mat4 uVP; uniform mat4 uLightVP;
  out vec3 vPos; out vec3 vCol; out vec2 vUv; out vec3 vNorm; out float vFlag; out float vLayer; out float vEdge; out vec4 vLP;
  void main(){
    vPos = aPos; vCol = aCol; vUv = aUv; vNorm = aNorm; vFlag = aFlag; vLayer = aLayer; vEdge = aEdge;
    vLP = uLightVP * vec4(aPos, 1.0);
    gl_Position = uVP * vec4(aPos, 1.0);
  }`;

  const SH_MF = `#version 300 es
  precision highp float;
  precision highp sampler2DArray;
  in vec3 vPos; in vec3 vCol; in vec2 vUv; in vec3 vNorm; in float vFlag; in float vLayer; in float vEdge; in vec4 vLP;
  uniform sampler2DArray uTex;
  uniform sampler2D uShadow;
  uniform vec3 uLightDir;
  uniform vec3 uKeyCol;
  uniform vec3 uShdCol;
  uniform vec3 uCamPos;
  out vec4 outCol;

  float shadow(vec4 lp){
    vec3 p = lp.xyz / lp.w * 0.5 + 0.5;
    if (p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.) return 1.0;
    float s = 0.0, px = 1.0 / 1024.0;
    for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++){
      s += (p.z - 0.0028 > texture(uShadow, p.xy + vec2(x,y)*px).r) ? 0.44 : 1.0;
    }
    return s / 9.0;
  }

  void main(){
    vec4 tex = texture(uTex, vec3(vUv, vLayer));
    if (vFlag > 0.5 && vFlag < 1.5 && tex.a < 0.38) discard;

    /* Fenêtres & flammes lumineuses (emissive) */
    if (vFlag > 2.5 && vFlag < 3.5) {
      outCol = vec4(vCol * 1.18, 1.0);
      return;
    }

    vec3 L = normalize(uLightDir);
    vec3 V = normalize(uCamPos - vPos);
    vec3 N = normalize(vNorm);
    float sh = shadow(vLP);
    vec3 albedo = vCol * tex.rgb;

    /* AO de contact douce près du sol (y = 0 -> 0.72) */
    float groundAO = mix(0.76, 1.0, smoothstep(-0.05, 0.72, vPos.y));

    if (vFlag > 0.5 && vFlag < 1.5) {
      /* Feuillage doux + SSS backlit chaud façon Ghibli/Zelda ! */
      float ndl = dot(N, L) * 0.5 + 0.5;
      float band = smoothstep(0.24, 0.78, ndl);
      float sss = pow(max(0.0, dot(-V, L)), 2.5) * 0.24 * sh;
      vec3 light = mix(uShdCol * 1.05, uKeyCol, band * (0.42 + 0.58 * sh));
      vec3 c = albedo * light * mix(0.86, 1.0, groundAO) + vec3(0.42, 0.50, 0.16) * sss;
      outCol = vec4(pow(clamp(c, 0.0, 1.0), vec3(0.95)), 1.0);
      return;
    }

    if (vFlag > 3.5) {
      /* Cristal facetté lumineux avec spéculaire + rim translucide (zéro texture roche !) */
      float ndl = max(dot(N, L), 0.0);
      vec3 H = normalize(L + V);
      float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.55;
      float rim = pow(1.0 - abs(dot(N, V)), 2.2) * 0.36;
      vec3 light = mix(uShdCol * 0.92, uKeyCol * 1.12, smoothstep(0.10, 0.72, ndl) * (0.5 + 0.5 * sh));
      vec3 c = vCol * light + vec3(0.85, 0.98, 1.0) * (spec + rim);
      outCol = vec4(pow(clamp(c, 0.0, 1.0), vec3(0.93)), 1.0);
      return;
    }

    /* Solides & Rochers */
    float ndl = max(dot(N, L), 0.0);
    float band = smoothstep(0.08, 0.62, ndl);
    float hemi = mix(0.80, 1.05, N.y * 0.5 + 0.5);
    vec3 light = mix(uShdCol, uKeyCol, band * (0.34 + 0.66 * sh)) * hemi * groundAO;

    if (vFlag > 1.5 && vFlag < 2.5) {
      /* Vrai Edge-Highlight géométrique FIN et NET le long des arêtes physiques entre facettes (réf 16 !) */
      float ridge = smoothstep(0.90, 0.992, vEdge) * (0.42 + 0.24 * max(0.0, N.y + 0.35));
      albedo = mix(albedo, min(vec3(1.0), albedo * 1.48 + vec3(0.16, 0.15, 0.14)), ridge);
    }

    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.4) * 0.12;
    vec3 c = albedo * light + uKeyCol * rim;
    outCol = vec4(pow(clamp(c, 0.0, 1.0), vec3(0.95)), 1.0);
  }`;

  const SH_FV = `#version 300 es
  layout(location=0) in vec3 aPos;
  uniform mat4 uVP; uniform mat4 uLightVP;
  out vec3 vW; out vec4 vLP;
  void main(){ vW = aPos; vLP = uLightVP * vec4(aPos, 1.0); gl_Position = uVP * vec4(aPos, 1.0); }`;
  const SH_FF = `#version 300 es
  precision highp float;
  in vec3 vW; in vec4 vLP;
  uniform sampler2D uShadow; uniform vec3 uFloorCol;
  out vec4 outCol;
  void main(){
    float d = length(vW.xz);
    float a = smoothstep(14.0, 3.2, d);
    vec3 p = vLP.xyz / vLP.w * 0.5 + 0.5;
    float sh = 1.0;
    if (p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.&&p.z<1.){
      float s = 0.0, px = 1.0/1024.0;
      for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++)
        s += (p.z - 0.0022 > texture(uShadow, p.xy + vec2(x,y)*px).r) ? 0.0 : 1.0;
      sh = s / 9.0;
    }
    vec3 shCol = vec3(0.76, 0.78, 0.87);
    vec3 c = mix(shCol, uFloorCol, 0.20 + 0.80 * sh);
    outCol = vec4(c, a * (0.28 + 0.72 * (1.0 - sh)));
  }`;

  const AMBIANCES = {
    jour:   { bg: [0.96, 0.955, 0.935], flr: [0.95, 0.945, 0.925], key: [1.14, 1.06, 0.95], shd: [0.60, 0.64, 0.79], dir: [0.58, 0.80, 0.44] },
    golden: { bg: [0.98, 0.92, 0.86],   flr: [0.96, 0.89, 0.82],   key: [1.22, 0.95, 0.72], shd: [0.58, 0.52, 0.74], dir: [0.85, 0.42, 0.34] },
    nuit:   { bg: [0.14, 0.16, 0.24],   flr: [0.18, 0.21, 0.30],   key: [0.76, 0.88, 1.18], shd: [0.24, 0.28, 0.44], dir: [-0.46, 0.76, 0.48] }
  };

  function compile(gl, type, src) {
    const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  function link(gl, vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  function mount(canvas, opts = {}) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    const pDepth = link(gl, SH_DV, SH_DF), pMain = link(gl, SH_MV, SH_MF), pFloor = link(gl, SH_FV, SH_FF);

    /* Upload des 18 couches 256×256 en TEXTURE_2D_ARRAY avec REPEAT + Mipmaps propres ! */
    const layers = getLayers();
    const texArr = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, texArr);
    gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA, 256, 256, NUM_LAYERS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (let i = 0; i < NUM_LAYERS; i++) {
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, 256, 256, 1, gl.RGBA, gl.UNSIGNED_BYTE, layers[i]);
    }
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);

    const shTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, shTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 1024, 1024, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const shFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const fVao = gl.createVertexArray(); gl.bindVertexArray(fVao);
    const fBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-18,0,-18,-18,0,18,18,0,18,-18,0,-18,18,0,18,18,0,-18]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const bPos = gl.createBuffer(), bCol = gl.createBuffer(), bUv = gl.createBuffer(), bNorm = gl.createBuffer();
    const bFlag = gl.createBuffer(), bLayer = gl.createBuffer(), bEdge = gl.createBuffer();

    let count = 0, curBuilder = null, amb = opts.ambiance || "jour";
    let yaw = opts.yaw ?? 0.62, pitch = opts.pitch ?? 0.34, dist = opts.dist ?? 10.5, targetY = opts.targetY ?? 1.8;
    let dragging = false, lx = 0, ly = 0, autoSpin = !!opts.autoSpin;

    if (opts.interactive !== false) {
      canvas.addEventListener("pointerdown", e => { dragging = true; autoSpin = false; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener("pointermove", e => {
        if (!dragging) return;
        yaw += (e.clientX - lx) * 0.011;
        pitch = clamp(pitch + (e.clientY - ly) * 0.008, 0.05, 1.18);
        lx = e.clientX; ly = e.clientY;
        if (opts.static) draw();
      });
      canvas.addEventListener("pointerup", () => { dragging = false; });
      canvas.addEventListener("wheel", e => {
        e.preventDefault(); dist = clamp(dist * (1 + Math.sign(e.deltaY) * 0.08), 2.2, 34);
        if (opts.static) draw();
      }, { passive: false });
    }

    function setMesh(builder) {
      curBuilder = builder;
      count = builder.pos.length / 3;
      gl.bindVertexArray(vao);
      const bind = (buf, idx, data, size) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(idx);
        gl.vertexAttribPointer(idx, size, gl.FLOAT, false, 0, 0);
      };
      bind(bPos,   0, builder.pos,   3);
      bind(bCol,   1, builder.col,   3);
      bind(bUv,    2, builder.uv,    2);
      bind(bNorm,  3, builder.norm,  3);
      bind(bFlag,  4, builder.flag,  1);
      bind(bLayer, 5, builder.layer, 1);
      bind(bEdge,  6, builder.edge,  1);

      /* Auto-framing caméra exact basé sur la Bounding Box réelle (zéro modèle coupé !) */
      const { bounds } = builder.audit();
      if (Number.isFinite(bounds.minY)) {
        const cy = (bounds.minY + bounds.maxY) * 0.5;
        const rx = (bounds.maxX - bounds.minX) * 0.5;
        const ry = (bounds.maxY - bounds.minY) * 0.5;
        const rz = (bounds.maxZ - bounds.minZ) * 0.5;
        const rad = Math.max(0.6, Math.hypot(rx, ry, rz));
        targetY = cy;
        dist = (rad / Math.sin(0.54 * 0.5)) * 1.12;
      }
      draw();
    }

    function draw() {
      const A = AMBIANCES[amb] || AMBIANCES.jour;
      const ext = Math.max(4.5, dist * 0.58);
      const lvp = mat4.mul(
        mat4.ortho(-ext, ext, -ext, ext, 0.5, 48),
        mat4.lookAt([A.dir[0]*18, A.dir[1]*18, A.dir[2]*18], [0, targetY*0.6, 0], [0, 1, 0])
      );

      /* Passe 1 : Shadow Map avec alpha-cutout */
      gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo);
      gl.viewport(0, 0, 1024, 1024);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pDepth);
      gl.uniformMatrix4fv(gl.getUniformLocation(pDepth, "uLightVP"), false, lvp);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, texArr);
      gl.uniform1i(gl.getUniformLocation(pDepth, "uTex"), 0);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, count);

      /* Passe 2 : Scène principale */
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(A.bg[0], A.bg[1], A.bg[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const asp = canvas.width / canvas.height;
      const camPos = [Math.sin(yaw)*Math.cos(pitch)*dist, targetY + Math.sin(pitch)*dist, Math.cos(yaw)*Math.cos(pitch)*dist];
      const vp = mat4.mul(mat4.persp(0.54, asp, 0.2, 110), mat4.lookAt(camPos, [0, targetY, 0], [0, 1, 0]));

      /* Sol + ombre portée */
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.useProgram(pFloor);
      gl.uniformMatrix4fv(gl.getUniformLocation(pFloor, "uVP"), false, vp);
      gl.uniformMatrix4fv(gl.getUniformLocation(pFloor, "uLightVP"), false, lvp);
      gl.uniform3fv(gl.getUniformLocation(pFloor, "uFloorCol"), A.flr);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shTex);
      gl.uniform1i(gl.getUniformLocation(pFloor, "uShadow"), 0);
      gl.bindVertexArray(fVao); gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.depthMask(true); gl.disable(gl.BLEND);

      /* Mesh principal */
      gl.useProgram(pMain);
      gl.uniformMatrix4fv(gl.getUniformLocation(pMain, "uVP"), false, vp);
      gl.uniformMatrix4fv(gl.getUniformLocation(pMain, "uLightVP"), false, lvp);
      gl.uniform3fv(gl.getUniformLocation(pMain, "uLightDir"), A.dir);
      gl.uniform3fv(gl.getUniformLocation(pMain, "uKeyCol"), A.key);
      gl.uniform3fv(gl.getUniformLocation(pMain, "uShdCol"), A.shd);
      gl.uniform3fv(gl.getUniformLocation(pMain, "uCamPos"), camPos);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, texArr);
      gl.uniform1i(gl.getUniformLocation(pMain, "uTex"), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shTex);
      gl.uniform1i(gl.getUniformLocation(pMain, "uShadow"), 1);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, count);
    }

    let animId = 0;
    if (!opts.static) {
      const loop = () => { if (autoSpin) yaw += 0.005; draw(); animId = requestAnimationFrame(loop); };
      animId = requestAnimationFrame(loop);
    }

    return {
      setMesh, setAmbiance(a) { amb = a; draw(); }, setAutoSpin(v) { autoSpin = v; },
      getBuilder: () => curBuilder, destroy() { cancelAnimationFrame(animId); }
    };
  }

  return { Builder, mat4, rng, mount, MATS, getAtlasDataURL };
})();
