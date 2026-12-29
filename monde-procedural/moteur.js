/* ════ Monde Procédural V2 — Moteur WebGL2 Hand-Painted + Foliage Cards Alpha-Cutout ════
   - Atlas procédural 1024×1024 (16 matériaux peints : bois, pierre, crépi, marbre, tuiles, ardoise,
     roche edge-highlight, écorce, + 7 foliage cards alpha-cutout : chêne, sapin, sakura, palme, buisson, liane, fougère)
   - Ombres portées 1024×1024 avec support alpha-cutout (vraies ombres de feuilles au sol !)
   - Normales sphériques douces sur les feuillages (zéro face noire) + export .OBJ */
window.MondeMoteur = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function rng(seed = 1) {
    let a = (seed | 0) + 0x6D2B79F5;
    return () => {
      a = Math.imul(a ^ (a >>> 15), a | 1);
      a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
      return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hexToRgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function hash3(x, y, z) {
    const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  const mat4 = {
    id: () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]),
    mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++)
        for (let r = 0; r < 4; r++)
          o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3];
      return o;
    },
    persp(fov, asp, n, f) {
      const t = 1 / Math.tan(fov / 2), o = new Float32Array(16);
      o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = (2 * f * n) / (n - f);
      return o;
    },
    ortho(l, r, b, t, n, f) {
      const o = new Float32Array(16);
      o[0] = 2/(r-l); o[5] = 2/(t-b); o[10] = -2/(f-n);
      o[12] = -(r+l)/(r-l); o[13] = -(t+b)/(t-b); o[14] = -(f+n)/(f-n); o[15] = 1;
      return o;
    },
    lookAt(e, c, u) {
      let zx = e[0]-c[0], zy = e[1]-c[1], zz = e[2]-c[2];
      let l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
      let xx = u[1]*zz - u[2]*zy, xy = u[2]*zx - u[0]*zz, xz = u[0]*zy - u[1]*zx;
      l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
      const yx = zy*xz - zz*xy, yy = zz*xx - zx*xz, yz = zx*xy - zy*xx;
      return new Float32Array([
        xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
        -(xx*e[0]+xy*e[1]+xz*e[2]), -(yx*e[0]+yy*e[1]+yz*e[2]), -(zx*e[0]+zy*e[1]+zz*e[2]), 1
      ]);
    },
    trs(t = [0,0,0], rx = 0, ry = 0, rz = 0, s = [1,1,1]) {
      const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
      const r00 = cy*cz, r01 = sx*sy*cz - cx*sz, r02 = cx*sy*cz + sx*sz;
      const r10 = cy*sz, r11 = sx*sy*sz + cx*cz, r12 = cx*sy*sz - sx*cz;
      const r20 = -sy,   r21 = sx*cy,            r22 = cx*cy;
      return new Float32Array([
        r00*s[0], r10*s[0], r20*s[0], 0,
        r01*s[1], r11*s[1], r21*s[1], 0,
        r02*s[2], r12*s[2], r22*s[2], 0,
        t[0], t[1], t[2], 1
      ]);
    }
  };

  /* ═══════════════════════════════════════════════════════════════════════
     ATLAS DE MATÉRIAUX HAND-PAINTED (4×4 = 16 tuiles de 256×256 -> 1024×1024)
     ═══════════════════════════════════════════════════════════════════════ */
  const MATS = {
    wood:       [0, 0, 0], stone:      [1, 0, 0], plaster:    [2, 0, 0], marble:     [3, 0, 0],
    roof_tile:  [0, 1, 0], roof_slate: [1, 1, 0], rock:       [2, 1, 2], bark:       [3, 1, 0],
    leaf_oak:   [0, 2, 1], leaf_pine:  [1, 2, 1], leaf_sakura:[2, 2, 1], leaf_palm:  [3, 2, 1],
    leaf_bush:  [0, 3, 1], leaf_vine:  [1, 3, 1], leaf_fern:  [2, 3, 1], flat:       [3, 3, 0],
    emissive:   [3, 3, 3]
  };

  let atlasCanvas = null;
  function getAtlas() {
    if (atlasCanvas) return atlasCanvas;
    const cv = document.createElement("canvas");
    cv.width = 1024; cv.height = 1024;
    const g = cv.getContext("2d");
    g.clearRect(0, 0, 1024, 1024);

    const tile = (tx, ty, draw) => {
      g.save();
      g.beginPath(); g.rect(tx*256, ty*256, 256, 256); g.clip();
      g.translate(tx*256, ty*256);
      draw(g, rng(tx * 31 + ty * 97 + 13));
      g.restore();
    };

    /* (0,0) Bois veiné peint à la main (planches horizontales + nœuds + rainures) */
    tile(0, 0, (c, r) => {
      c.fillStyle = "#D4C6B4"; c.fillRect(0, 0, 256, 256);
      for (let row = 0; row < 4; row++) {
        const y0 = row * 64, lum = 205 + Math.floor((r() - 0.5) * 28);
        c.fillStyle = `rgb(${lum},${lum - 10},${lum - 22})`;
        c.fillRect(0, y0, 256, 62);
        /* Veines sinueuses hand-painted */
        for (let k = 0; k < 7; k++) {
          const yy = y0 + 6 + k * 8;
          c.strokeStyle = k % 2 ? "rgba(90,62,40,0.22)" : "rgba(255,245,230,0.18)";
          c.lineWidth = 2.5;
          c.beginPath(); c.moveTo(0, yy);
          c.bezierCurveTo(85, yy + (r()-0.5)*10, 170, yy + (r()-0.5)*10, 256, yy);
          c.stroke();
        }
        /* Joint sombre entre planches + liseré clair */
        c.fillStyle = "rgba(65,42,26,0.55)"; c.fillRect(0, y0 + 61, 256, 3);
        c.fillStyle = "rgba(255,248,235,0.25)"; c.fillRect(0, y0 + 2, 256, 2);
      }
    });

    /* (1,0) Pierre taillée irrégulière (blocs nuancés + joints sombres + bords clairs) */
    tile(1, 0, (c, r) => {
      c.fillStyle = "#767270"; c.fillRect(0, 0, 256, 256);
      const rows = 5, rh = 256 / rows;
      for (let j = 0; j < rows; j++) {
        let x = (j % 2) ? -28 : 0;
        while (x < 256) {
          const bw = 54 + r() * 42;
          const v = 188 + Math.floor((r() - 0.5) * 44);
          c.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
          c.beginPath(); c.roundRect(x + 3, j * rh + 3, bw - 6, rh - 6, 7); c.fill();
          /* Edge highlight clair en haut à gauche + ombre en bas */
          c.strokeStyle = "rgba(255,252,245,0.34)"; c.lineWidth = 2.5;
          c.beginPath(); c.moveTo(x + 7, j * rh + 6); c.lineTo(x + bw - 8, j * rh + 6); c.stroke();
          c.strokeStyle = "rgba(45,40,48,0.28)"; c.lineWidth = 2.5;
          c.beginPath(); c.moveTo(x + 7, (j+1)*rh - 5); c.lineTo(x + bw - 8, (j+1)*rh - 5); c.stroke();
          x += bw;
        }
      }
    });

    /* (2,0) Crépi chaud vieilli + quelques briques apparentes + AO bas */
    tile(2, 0, (c, r) => {
      const gr = c.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, "#EFEAE0"); gr.addColorStop(0.8, "#E2D8C8"); gr.addColorStop(1, "#C4B6A4");
      c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 40; i++) {
        c.fillStyle = i % 2 ? "rgba(180,155,130,0.10)" : "rgba(255,252,245,0.12)";
        c.beginPath(); c.arc(r()*256, r()*256, 12 + r()*28, 0, TAU); c.fill();
      }
      /* Quelques briques sous le crépi (détail hand-painted réf 10) */
      for (let b = 0; b < 5; b++) {
        const bx = 24 + r()*180, by = 140 + r()*85;
        c.fillStyle = "rgba(175,112,84,0.45)";
        c.fillRect(bx, by, 32, 13);
        c.fillRect(bx + 18, by + 16, 28, 13);
      }
    });

    /* (3,0) Marbre ivoire veiné + dalles subtiles */
    tile(3, 0, (c, r) => {
      c.fillStyle = "#F4F0E8"; c.fillRect(0, 0, 256, 256);
      for (let k = 0; k < 10; k++) {
        c.strokeStyle = "rgba(150,142,135,0.18)"; c.lineWidth = 2 + r()*3;
        c.beginPath(); c.moveTo(0, r()*256);
        c.bezierCurveTo(80, r()*256, 180, r()*256, 256, r()*256);
        c.stroke();
      }
      c.strokeStyle = "rgba(130,120,110,0.22)"; c.lineWidth = 2;
      c.strokeRect(1, 1, 126, 126); c.strokeRect(129, 1, 126, 126);
      c.strokeRect(1, 129, 126, 126); c.strokeRect(129, 129, 126, 126);
    });

    /* (0,1) Tuiles rondes / bardeaux peints en relief (façon réf 02 & 03) */
    tile(0, 1, (c, r) => {
      c.fillStyle = "#B8A69A"; c.fillRect(0, 0, 256, 256);
      const rows = 6, cols = 6, rh = 256 / rows, cw = 256 / cols;
      for (let j = 0; j < rows; j++) {
        for (let i = -1; i <= cols; i++) {
          const x = i * cw + (j % 2) * (cw * 0.5), y = j * rh;
          const v = 206 + Math.floor((r() - 0.5) * 34);
          c.fillStyle = `rgb(${v},${v - 8},${v - 14})`;
          c.beginPath(); c.roundRect(x + 2, y + 1, cw - 4, rh + 6, [4, 4, 14, 14]); c.fill();
          c.strokeStyle = "rgba(65,38,32,0.48)"; c.lineWidth = 3; c.stroke();
          /* Reflet clair sur le bombé de la tuile */
          c.fillStyle = "rgba(255,248,236,0.26)";
          c.fillRect(x + 8, y + 6, cw * 0.35, rh * 0.55);
        }
      }
    });

    /* (1,1) Ardoises en écailles (façon château réf 06) */
    tile(1, 1, (c, r) => {
      c.fillStyle = "#A2A8B4"; c.fillRect(0, 0, 256, 256);
      const rows = 7, cols = 6, rh = 256 / rows, cw = 256 / cols;
      for (let j = 0; j < rows; j++) {
        for (let i = -1; i <= cols; i++) {
          const x = i * cw + (j % 2) * (cw * 0.5), y = j * rh;
          const v = 196 + Math.floor((r() - 0.5) * 38);
          c.fillStyle = `rgb(${v - 4},${v},${v + 8})`;
          c.fillRect(x + 2, y + 2, cw - 4, rh - 3);
          c.fillStyle = "rgba(255,255,255,0.24)"; c.fillRect(x + 3, y + 3, cw - 6, 3);
          c.fillStyle = "rgba(28,32,48,0.42)"; c.fillRect(x + 2, y + rh - 3, cw - 4, 3);
        }
      }
    });

    /* (2,1) Roche stylisée avec fissures & edge highlight (façon réf 16) */
    tile(2, 1, (c, r) => {
      c.fillStyle = "#CFCBC4"; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 18; i++) {
        c.fillStyle = i % 2 ? "rgba(255,252,248,0.16)" : "rgba(80,78,86,0.14)";
        c.beginPath(); c.moveTo(r()*256, r()*256); c.lineTo(r()*256, r()*256); c.lineTo(r()*256, r()*256); c.closePath(); c.fill();
      }
      /* Fissures fines sombres + liseré clair à côté */
      for (let k = 0; k < 6; k++) {
        const x0 = r()*256, y0 = r()*256, x1 = x0 + (r()-0.5)*110, y1 = y0 + (r()-0.5)*110;
        c.strokeStyle = "rgba(55,52,60,0.42)"; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x0, y0); c.lineTo((x0+x1)/2 + 8, (y0+y1)/2 - 6); c.lineTo(x1, y1); c.stroke();
        c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x0 + 2, y0 + 2); c.lineTo((x0+x1)/2 + 10, (y0+y1)/2 - 4); c.lineTo(x1 + 2, y1 + 2); c.stroke();
      }
    });

    /* (3,1) Écorce d'arbre striée verticale */
    tile(3, 1, (c, r) => {
      c.fillStyle = "#C6B8A8"; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 28; i++) {
        const x = i * 9.5 + (r()-0.5)*4;
        c.strokeStyle = i % 2 ? "rgba(65,45,32,0.42)" : "rgba(255,244,230,0.22)";
        c.lineWidth = 3 + r()*3;
        c.beginPath(); c.moveTo(x, 0);
        c.bezierCurveTo(x + (r()-0.5)*14, 85, x + (r()-0.5)*14, 170, x, 256);
        c.stroke();
      }
    });

    /* Helper feuille peinte (ovale pointu avec nervure) */
    const drawLeaf = (c, x, y, rx, ry, ang, col, vein) => {
      c.save(); c.translate(x, y); c.rotate(ang);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(0, -ry);
      c.quadraticCurveTo(rx, -ry * 0.2, 0, ry);
      c.quadraticCurveTo(-rx, -ry * 0.2, 0, -ry);
      c.fill();
      if (vein) {
        c.strokeStyle = vein; c.lineWidth = 2;
        c.beginPath(); c.moveTo(0, -ry * 0.65); c.lineTo(0, ry * 0.75); c.stroke();
      }
      c.restore();
    };

    /* (0,2) FOLIAGE CARD CHÊNE / FEUILLU (grappe dense de feuilles lobées alpha-cutout, réf 14) */
    tile(0, 2, (c, r) => {
      const shades = ["#B8C4B0", "#D0DCC4", "#E6F0D8", "#9EB09A", "#F2F8E4"];
      for (let i = 0; i < 58; i++) {
        const a = r() * TAU, rad = Math.pow(r(), 0.65) * 86;
        const x = 128 + Math.cos(a) * rad, y = 128 + Math.sin(a) * rad;
        const col = rad > 55 ? shades[2 + (i % 3) % 3] : shades[i % 4];
        drawLeaf(c, x, y, 16 + r()*12, 26 + r()*14, a + Math.PI/2 + (r()-0.5)*0.6, col, "rgba(255,255,255,0.22)");
      }
    });

    /* (1,2) FOLIAGE CARD SAPIN (rameaux d'aiguilles dentelés alpha-cutout) */
    tile(1, 2, (c, r) => {
      for (let i = 0; i < 42; i++) {
        const a = (i / 42) * TAU + (r()-0.5)*0.15;
        const rad = 28 + r() * 76;
        const x = 128 + Math.cos(a) * rad * 0.75, y = 128 + Math.sin(a) * rad * 0.75;
        const col = rad > 62 ? "#E4F0E6" : (i % 2 ? "#C2D4C6" : "#A2B8A8");
        drawLeaf(c, x, y, 8 + r()*5, 34 + r()*18, a + Math.PI/2, col, "rgba(255,255,255,0.2)");
      }
      /* Centre dense */
      for (let i = 0; i < 16; i++) {
        const a = r() * TAU;
        drawLeaf(c, 128 + Math.cos(a)*20, 128 + Math.sin(a)*20, 14, 24, a, "#B4C6B8");
      }
    });

    /* (2,2) FOLIAGE CARD CERISIER SAKURA (grappe de fleurs & pétales 5 lobes alpha-cutout) */
    tile(2, 2, (c, r) => {
      for (let i = 0; i < 36; i++) {
        const a = r() * TAU, rad = Math.pow(r(), 0.6) * 86;
        const fx = 128 + Math.cos(a)*rad, fy = 128 + Math.sin(a)*rad;
        const sz = 14 + r()*11;
        const col = rad > 54 ? "#FFFFFF" : (i % 2 ? "#F2DCE4" : "#E0C0CE");
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * TAU + a;
          drawLeaf(c, fx + Math.cos(pa)*sz*0.55, fy + Math.sin(pa)*sz*0.55, sz*0.42, sz*0.62, pa + Math.PI/2, col);
        }
        c.fillStyle = "#FFE89A";
        c.beginPath(); c.arc(fx, fy, sz*0.24, 0, TAU); c.fill();
      }
    });

    /* (3,2) FOLIAGE CARD PALME TROPICALE (longue palme découpée en folioles, du bas vers le haut) */
    tile(3, 2, (c, r) => {
      /* Nervure centrale */
      c.strokeStyle = "#D4E4BC"; c.lineWidth = 7;
      c.beginPath(); c.moveTo(128, 250); c.lineTo(128, 18); c.stroke();
      for (let i = 0; i < 14; i++) {
        const t = i / 13, y = 232 - t * 204;
        const len = Math.sin(t * Math.PI * 0.88 + 0.12) * 102 + 18;
        for (const s of [-1, 1]) {
          const col = t > 0.65 ? "#EEF6DC" : (i % 2 ? "#D4E4C4" : "#BDD2B0");
          drawLeaf(c, 128 + s * len * 0.48, y - 10, 10, len * 0.56, s * (1.12 - t * 0.35), col, "rgba(255,255,255,0.22)");
        }
      }
    });

    /* (0,3) FOLIAGE CARD BUISSON (feuilles pointues serrées rayonnantes, façon réf 13 !) */
    tile(0, 3, (c, r) => {
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * TAU + (r()-0.5)*0.25, rad = Math.pow(r(), 0.65) * 88;
        const x = 128 + Math.cos(a)*rad, y = 128 + Math.sin(a)*rad;
        const col = rad > 58 ? "#EDF4DA" : (i % 2 ? "#CBE0BC" : "#A6BE9C");
        drawLeaf(c, x, y, 11 + r()*6, 26 + r()*12, a + Math.PI/2, col, "rgba(255,255,255,0.25)");
      }
    });

    /* (1,3) FOLIAGE CARD LIANES / SAULE / LIERRE (façon Slime Rancher 2 réf 15 !) */
    tile(1, 3, (c, r) => {
      for (let s = 0; s < 5; s++) {
        const x = 36 + s * 46 + (r()-0.5)*10;
        const h = 165 + r() * 82;
        c.strokeStyle = "#B8C8A8"; c.lineWidth = 4;
        c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + (r()-0.5)*16, h*0.5, x + (r()-0.5)*12, h); c.stroke();
        for (let y = 12; y < h; y += 16) {
          const side = ((y / 16) | 0) % 2 ? 1 : -1;
          const col = y > h * 0.65 ? "#EFF6DC" : (y % 32 ? "#D4E4C4" : "#B6CAAA");
          drawLeaf(c, x + side * 12, y, 10 + r()*5, 16 + r()*6, side * 0.65, col);
        }
      }
    });

    /* (2,3) FOLIAGE CARD FOUGÈRE / ROSEAU / HERBE (du bas vers le haut, façon réf 12) */
    tile(2, 3, (c, r) => {
      for (let k = -2; k <= 2; k++) {
        const bx = 128 + k * 24, tx = 128 + k * 48, ty = 18 + Math.abs(k) * 26;
        c.fillStyle = k % 2 ? "#E4F0D2" : "#C4DAB8";
        c.beginPath();
        c.moveTo(bx - 12, 254);
        c.quadraticCurveTo((bx+tx)/2 - 14, 130, tx, ty);
        c.quadraticCurveTo((bx+tx)/2 + 14, 130, bx + 12, 254);
        c.closePath(); c.fill();
        c.strokeStyle = "rgba(255,255,255,0.28)"; c.lineWidth = 2;
        c.beginPath(); c.moveTo(bx, 250); c.lineTo(tx, ty + 14); c.stroke();
      }
    });

    /* (3,3) Blanc pur (pour surfaces unies teintées, vitres, or, cristaux) */
    tile(3, 3, c => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 256, 256); });

    atlasCanvas = cv;
    return cv;
  }

  /* ═══════════════════════════════════════════════════════════════════════
     BUILDER GÉOMÉTRIQUE AVEC UVs ATLAS + NORMALES DOUCES OU FACETTÉES
     ═══════════════════════════════════════════════════════════════════════ */
  class Builder {
    constructor(lod = 0) {
      this.lod = lod | 0; /* 0 = Haute (100%), 1 = Moyenne (~50%), 2 = Légère (~25%) */
      this.pos = []; this.col = []; this.uv = []; this.norm = []; this.flag = [];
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
      const [tx, ty, fl] = mat;
      const flag = o.flag ?? fl;
      const base = Array.isArray(colorHex) ? colorHex : hexToRgb(colorHex);
      const cx = (a[0]+b[0]+c[0])/3, cy = (a[1]+b[1]+c[1])/3, cz = (a[2]+b[2]+c[2])/3;
      const jitter = o.jitter ?? (flag === 1 ? 0.025 : 0.022);
      const h = (hash3(Math.round(cx*24), Math.round(cy*24), Math.round(cz*24)) - 0.5) * 2 * jitter;
      const ao = o.ao ? o.ao(cx, cy, cz) : 0;
      const r = clamp(base[0]+h+ao, 0, 1), g = clamp(base[1]+h*0.95+ao, 0, 1), bl = clamp(base[2]+h*0.9+ao*0.8, 0, 1);

      const fn = o.norm || Builder.faceNormal(a, b, c);
      const u = o.uv || [[0,0],[1,0],[1,1]];
      const pad = 0.018;
      const mapUv = ([uu, vv]) => [
        (tx + clamp(uu, 0, 1) * (1 - pad*2) + pad) * 0.25,
        (ty + clamp(vv, 0, 1) * (1 - pad*2) + pad) * 0.25
      ];
      const pts = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const p = pts[i], n = Array.isArray(fn[0]) ? fn[i] : fn, [mu, mv] = mapUv(u[i]);
        const ci = o.vCol ? o.vCol[i] : [r, g, bl];
        this.pos.push(p[0], p[1], p[2]);
        this.col.push(ci[0], ci[1], ci[2]);
        this.uv.push(mu, mv);
        this.norm.push(n[0], n[1], n[2]);
        this.flag.push(flag);
      }
    }

    quad(a, b, c, d, colorHex, o = {}) {
      const u = o.uv || [[0,1],[1,1],[1,0],[0,0]];
      const vc = o.vCol;
      const n = o.norm;
      this.tri(a, b, c, colorHex, { ...o, uv: [u[0], u[1], u[2]], vCol: vc ? [vc[0], vc[1], vc[2]] : undefined, norm: Array.isArray(n && n[0]) ? [n[0], n[1], n[2]] : n });
      this.tri(a, c, d, colorHex, { ...o, uv: [u[0], u[2], u[3]], vCol: vc ? [vc[0], vc[2], vc[3]] : undefined, norm: Array.isArray(n && n[0]) ? [n[0], n[2], n[3]] : n });
    }

    box(M, sx, sy, sz, colorHex, o = {}) {
      const x = sx/2, y = sy/2, z = sz/2;
      const v = [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[-x,-y,-z],[-x,y,-z],[x,y,-z],[x,-y,-z]].map(p => Builder.xform(p, M));
      this.quad(v[0],v[1],v[2],v[3],colorHex,o);
      this.quad(v[4],v[5],v[6],v[7],colorHex,o);
      this.quad(v[3],v[2],v[6],v[5],colorHex,o);
      if (!o.noBottom) this.quad(v[0],v[4],v[7],v[1],colorHex,o);
      this.quad(v[1],v[7],v[6],v[2],colorHex,o);
      this.quad(v[4],v[0],v[3],v[5],colorHex,o);
    }

    prism(M, w, h, d, colorHex, o = {}) {
      const x = w/2, z = d/2;
      const f0 = Builder.xform([-x,0,z],M), f1 = Builder.xform([x,0,z],M), f2 = Builder.xform([0,h,z],M);
      const b0 = Builder.xform([-x,0,-z],M), b1 = Builder.xform([x,0,-z],M), b2 = Builder.xform([0,h,-z],M);
      const sideMat = o.sideMat || o.mat;
      this.tri(f0,f1,f2, o.sideCol || colorHex, { ...o, mat: sideMat, uv: [[0,1],[1,1],[0.5,0]] });
      this.tri(b1,b0,b2, o.sideCol || colorHex, { ...o, mat: sideMat, uv: [[0,1],[1,1],[0.5,0]] });
      this.quad(f1,b1,b2,f2,colorHex,o);
      this.quad(b0,f0,f2,b2,colorHex,o);
      if (!o.noBottom) this.quad(b0,b1,f1,f0,colorHex,o);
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
      for (let i = 0; i < segs; i++) {
        const ni = (i + 1) % segs, u0 = (i / segs), u1 = ((i+1) / segs);
        if (rTop > 0.002) this.quad(r0[i], r0[ni], r1[ni], r1[i], colorHex, { ...o, uv: [[u0,1],[u1,1],[u1,0],[u0,0]] });
        else this.tri(r0[i], r0[ni], cTop, colorHex, { ...o, uv: [[u0,1],[u1,1],[0.5,0]] });
        if (rTop > 0.002 && o.capTop !== false) this.tri(cTop, r1[ni], r1[i], colorHex, o);
        if (rBot > 0.002 && o.capBot !== false) this.tri(cBot, r0[i], r0[ni], colorHex, o);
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

    ico(M, r, colorHex, { subdiv = 1, scale = [1,1,1], noise = 0.10, seed = 1, o = {} } = {}) {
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
      for (const [a,b,c] of faces) {
        this.tri(pts[a], pts[b], pts[c], colorHex, { ...o, uv: [[0.1,0.1],[0.9,0.2],[0.5,0.9]] });
      }
    }

    tube(M, pts, segs, colorHex, o = {}) {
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

    /* ── FOLIAGE CARD (quad alpha-cutout double-face avec normales douces sphériques !) ── */
    card(M, w, h, mat, colBot, colTop = colBot, center = [0, 0, 0]) {
      const hw = w / 2, hh = h / 2;
      const p0 = Builder.xform([-hw, -hh, 0], M), p1 = Builder.xform([hw, -hh, 0], M);
      const p2 = Builder.xform([hw, hh, 0], M),   p3 = Builder.xform([-hw, hh, 0], M);
      const c0 = hexToRgb(colBot), c1 = hexToRgb(colTop);
      /* Normale radiale depuis le centre du feuillage (donne un volume ultra-doux sans face noire !) */
      const radN = p => {
        let nx = p[0] - center[0], ny = (p[1] - center[1]) * 0.9 + 0.45, nz = p[2] - center[2];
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

    /* ── ROCHER SCULPTÉ PAR PLANS DE COUPE (arêtes franches type Dual Contouring / Voronoï, réf 16 !) ── */
    sculptRock(M, rx, ry, rz, colorHex, seed = 1, nPlanes = 14) {
      const r = rng(seed);
      const count = this.lod === 0 ? nPlanes : (this.lod === 1 ? Math.max(8, Math.round(nPlanes * 0.7)) : 7);
      /* On part d'un cube englobant [-1,1]^3 et on taille des plans orientés nets */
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
        /* Reconstruire la nouvelle facette plane créée par la coupe */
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
            unique.sort((p, q) => {
              const ap = Math.atan2(dot([p[0]-c[0],p[1]-c[1],p[2]-c[2]], v), dot([p[0]-c[0],p[1]-c[1],p[2]-c[2]], u));
              const aq = Math.atan2(dot([q[0]-c[0],q[1]-c[1],q[2]-c[2]], v), dot([q[0]-c[0],q[1]-c[1],q[2]-c[2]], u));
              return ap - aq;
            });
            /* S'assurer que le winding pointe vers n */
            const fn = Builder.faceNormal(unique[0], unique[1], unique[2]);
            if (dot(fn, n) < 0) unique.reverse();
            nextFaces.push(unique);
          }
        }
        faces = nextFaces;
      };

      /* Base plate pour ancrer le rocher au sol + plans de taille biseautés */
      clipByPlane([0, -1, 0], 0.72);
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) / count;
        const phi = Math.acos(1 - 1.75 * u);
        const th = i * 2.39996 + (r() - 0.5) * 0.45;
        let nx = Math.sin(phi) * Math.cos(th), ny = Math.cos(phi), nz = Math.sin(phi) * Math.sin(th);
        const l = Math.hypot(nx, ny, nz) || 1;
        nx /= l; ny /= l; nz /= l;
        const d = 0.66 + r() * 0.28;
        clipByPlane([nx, ny, nz], d);
      }

      /* Triangulation propre de chaque facette plane avec UVs proportionnels */
      for (const poly of faces) {
        const pts = poly.map(p => Builder.xform([p[0]*rx, (p[1] + 0.72)*ry*0.58, p[2]*rz], M));
        for (let i = 1; i < pts.length - 1; i++) {
          this.tri(pts[0], pts[i], pts[i+1], colorHex, { mat: "rock", uv: [[0.1,0.1],[0.9,0.2],[0.5,0.9]] });
        }
      }
    }

    /* ── DÔME-PARAPLUIE DE FOLIAGE CARDS (exactement comme les wireframes réf 13 & 14 !) ── */
    foliageCluster(M, radius, mat, colBot, colTop, seed = 1, count = 14) {
      if (this.lod === 1) count = Math.max(5, Math.round(count * 0.62));
      if (this.lod >= 2) count = Math.max(3, Math.round(count * 0.36));
      const r = rng(seed);
      const ctr = Builder.xform([0, 0, 0], M);
      for (let i = 0; i < count; i++) {
        /* Distribution Fibonacci sur sphère pour couvrir 360° sans trou */
        const u = (i + 0.5) / count;
        const phi = Math.acos(1 - 1.72 * u);
        const th = i * 2.39996 + r() * 0.4;
        const d = radius * (0.42 + r() * 0.40);
        const ox = Math.sin(phi) * Math.cos(th) * d;
        const oy = Math.cos(phi) * d * 0.78;
        const oz = Math.sin(phi) * Math.sin(th) * d;
        const sz = radius * (1.05 + r() * 0.42) * (this.lod >= 2 ? 1.18 : 1.0);
        const Mc = mat4.mul(M, mat4.trs([ox, oy, oz], (r()-0.5)*1.1, th + Math.PI/2, (r()-0.5)*0.9));
        const cB = oy < 0 ? colBot : colTop;
        this.card(Mc, sz, sz, mat, cB, colTop, ctr);
      }
    }

    /* ── AUDIT TOPOLOGIQUE & BUDGET LOW-POLY (Section 2 & 4 du rapport) ── */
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
        const area2 = Math.hypot(uy*vz - uz*vy, uz*vx - ux*vz, ux*vy - uy*vx);
        if (area2 < 1e-6) degen++;
      }
      const budgets = { batiments: 4000, arbres: 1500, buissons: 600, pierres: 500, diorama: 8000 };
      const budget = budgets[cat] || 2000;
      return {
        tris, budget, okBudget: tris <= budget, drawCalls: 1, degen, nans,
        size: tris ? [+(maxX-minX).toFixed(2), +(maxY-minY).toFixed(2), +(maxZ-minZ).toFixed(2)] : [0,0,0]
      };
    }

    /* ── EXPORT .OBJ COMPLET (Positions + Couleurs + UVs Atlas + Normales) ── */
    toOBJ(name = "synapse_asset") {
      const lines = [`# Synapse Monde Procedural V3 - ${name}`, `o ${name}`];
      const n = this.pos.length / 3;
      for (let i = 0; i < n; i++)
        lines.push(`v ${this.pos[i*3].toFixed(4)} ${this.pos[i*3+1].toFixed(4)} ${this.pos[i*3+2].toFixed(4)} ${this.col[i*3].toFixed(3)} ${this.col[i*3+1].toFixed(3)} ${this.col[i*3+2].toFixed(3)}`);
      for (let i = 0; i < n; i++)
        lines.push(`vt ${this.uv[i*2].toFixed(4)} ${(1 - this.uv[i*2+1]).toFixed(4)}`);
      for (let i = 0; i < n; i++)
        lines.push(`vn ${this.norm[i*3].toFixed(4)} ${this.norm[i*3+1].toFixed(4)} ${this.norm[i*3+2].toFixed(4)}`);
      for (let i = 0; i < n; i += 3)
        lines.push(`f ${i+1}/${i+1}/${i+1} ${i+2}/${i+2}/${i+2} ${i+3}/${i+3}/${i+3}`);
      return lines.join("\n");
    }
  }

  /* ── Shaders WebGL2 (avec alpha-cutout dans la Shadow Map + rendu principal !) ── */
  const SH_DV = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=2) in vec2 aUv;
  layout(location=4) in float aFlag;
  uniform mat4 uLightVP;
  out vec2 vUv; out float vFlag;
  void main(){ vUv = aUv; vFlag = aFlag; gl_Position = uLightVP * vec4(aPos, 1.0); }`;
  const SH_DF = `#version 300 es
  precision mediump float;
  in vec2 vUv; in float vFlag;
  uniform sampler2D uAtlas;
  void main(){ if (vFlag > 0.5 && vFlag < 1.5 && texture(uAtlas, vUv).a < 0.42) discard; }`;

  const SH_MV = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aCol;
  layout(location=2) in vec2 aUv;
  layout(location=3) in vec3 aNorm;
  layout(location=4) in float aFlag;
  uniform mat4 uVP; uniform mat4 uLightVP;
  out vec3 vPos; out vec3 vCol; out vec2 vUv; out vec3 vNorm; out float vFlag; out vec4 vLP;
  void main(){
    vPos = aPos; vCol = aCol; vUv = aUv; vNorm = aNorm; vFlag = aFlag;
    vLP = uLightVP * vec4(aPos, 1.0);
    gl_Position = uVP * vec4(aPos, 1.0);
  }`;

  const SH_MF = `#version 300 es
  precision highp float;
  in vec3 vPos; in vec3 vCol; in vec2 vUv; in vec3 vNorm; in float vFlag; in vec4 vLP;
  uniform sampler2D uAtlas;
  uniform sampler2D uShadow;
  uniform vec3 uLightDir;
  uniform vec3 uKeyCol;
  uniform vec3 uShdCol;
  uniform vec3 uCamPos;
  out vec4 outCol;

  float shadow(vec4 lp){
    vec3 p = lp.xyz / lp.w * 0.5 + 0.5;
    if (p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.) return 1.0;
    float s = 0.0, ts = 1.0/1024.0;
    for (int x=-1;x<=1;x++) for (int y=-1;y<=1;y++)
      s += (p.z - 0.004 > texture(uShadow, p.xy + vec2(x,y)*ts).r) ? 0.0 : 1.0;
    return s / 9.0;
  }

  void main(){
    vec4 tex = texture(uAtlas, vUv);
    if (vFlag > 0.5 && vFlag < 1.5 && tex.a < 0.42) discard;

    vec3 base = vCol * tex.rgb;
    if (vFlag > 2.5) { /* Emissif doux (fenêtres, runes, cristaux) */
      outCol = vec4(clamp(base * 1.15, 0.0, 1.0), 1.0);
      return;
    }

    vec3 L = normalize(uLightDir);
    vec3 V = normalize(uCamPos - vPos);
    /* Normales douces sphériques sur les foliage cards, flat net sur l'architecture */
    vec3 N = (vFlag > 0.5 && vFlag < 1.5) ? normalize(vNorm) : normalize(cross(dFdx(vPos), dFdy(vPos)));

    float ndl = dot(N, L);
    float diff = (vFlag > 0.5 && vFlag < 1.5) ? smoothstep(-0.55, 0.85, ndl) : smoothstep(-0.32, 0.82, ndl);
    float sh = shadow(vLP);
    float lit = diff * mix(vFlag > 0.5 && vFlag < 1.5 ? 0.72 : 0.62, 1.0, sh);

    vec3 hemi = mix(vec3(0.86, 0.86, 0.93), vec3(1.04, 1.03, 1.02), N.y*0.5 + 0.5);
    vec3 col = base * mix(uShdCol, uKeyCol, lit) * hemi;

    /* Edge-highlight stylisé sur les rochers (flag == 2, façon réf 16) */
    if (vFlag > 1.5 && vFlag < 2.5) {
      float edge = pow(1.0 - max(0.0, abs(dot(N, V))), 2.6);
      col += vec3(0.96, 0.95, 0.92) * edge * 0.24 * max(0.3, N.y + 0.5);
    } else {
      float rim = pow(1.0 - max(0.0, abs(dot(N, V))), 3.4) * max(0.0, N.y*0.5 + 0.5);
      col += uKeyCol * rim * 0.09;
    }

    outCol = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  const SH_FV = `#version 300 es
  layout(location=0) in vec3 aPos;
  uniform mat4 uVP; uniform mat4 uLightVP;
  out vec3 vPos; out vec4 vLP;
  void main(){ vPos = aPos; vLP = uLightVP * vec4(aPos, 1.0); gl_Position = uVP * vec4(aPos, 1.0); }`;
  const SH_FF = `#version 300 es
  precision highp float;
  in vec3 vPos; in vec4 vLP;
  uniform sampler2D uShadow; uniform vec3 uFloorCol;
  out vec4 outCol;
  void main(){
    vec3 p = vLP.xyz / vLP.w * 0.5 + 0.5;
    float s = 1.0;
    if (p.x>=0.&&p.x<=1.&&p.y>=0.&&p.y<=1.&&p.z<=1.) {
      float acc = 0.0, ts = 1.0/1024.0;
      for (int x=-2;x<=2;x++) for (int y=-2;y<=2;y++)
        acc += (p.z - 0.003 > texture(uShadow, p.xy + vec2(x,y)*ts).r) ? 0.0 : 1.0;
      s = acc / 25.0;
    }
    float fade = smoothstep(14.0, 4.0, length(vPos.xz));
    outCol = vec4(uFloorCol, (1.0 - s) * 0.34 * fade);
  }`;

  const AMBIANCES = {
    jour:   { bg: [0.962, 0.954, 0.936], key: [1.08, 1.04, 0.97], shd: [0.76, 0.78, 0.89], flr: [0.46, 0.48, 0.65], dir: [-0.55, 1.0, 0.50] },
    golden: { bg: [0.978, 0.932, 0.882], key: [1.16, 0.96, 0.76], shd: [0.68, 0.64, 0.82], flr: [0.54, 0.42, 0.58], dir: [-0.85, 0.58, 0.42] },
    nuit:   { bg: [0.105, 0.120, 0.190], key: [0.82, 0.90, 1.14], shd: [0.34, 0.38, 0.56], flr: [0.05, 0.06, 0.14], dir: [ 0.62, 0.95, 0.45] }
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

    /* Upload de l'atlas hand-painted 1024×1024 */
    const atlasTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, atlasTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, getAtlas());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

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
    const bPos = gl.createBuffer(), bCol = gl.createBuffer(), bUv = gl.createBuffer(), bNorm = gl.createBuffer(), bFlag = gl.createBuffer();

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
        e.preventDefault(); dist = clamp(dist * (1 + Math.sign(e.deltaY) * 0.08), 2.5, 28);
        if (opts.static) draw();
      }, { passive: false });
    }

    function setMesh(builder, cam) {
      curBuilder = builder;
      count = builder.pos.length / 3;
      gl.bindVertexArray(vao);
      const bind = (buf, idx, data, size) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(idx);
        gl.vertexAttribPointer(idx, size, gl.FLOAT, false, 0, 0);
      };
      bind(bPos, 0, builder.pos, 3);
      bind(bCol, 1, builder.col, 3);
      bind(bUv,  2, builder.uv,  2);
      bind(bNorm,3, builder.norm,3);
      bind(bFlag,4, builder.flag,1);
      if (cam) {
        dist = cam.dist ?? dist;
        targetY = cam.targetY ?? (cam.target ? cam.target[1] : targetY);
      }
      draw();
    }

    function draw() {
      const A = AMBIANCES[amb] || AMBIANCES.jour;
      const ext = Math.max(4.5, dist * 0.58);
      const lvp = mat4.mul(
        mat4.ortho(-ext, ext, -ext, ext, 0.5, 42),
        mat4.lookAt([A.dir[0]*16, A.dir[1]*16, A.dir[2]*16], [0, targetY*0.6, 0], [0, 1, 0])
      );

      /* Passe 1 : Shadow Map avec alpha-cutout ! */
      gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo);
      gl.viewport(0, 0, 1024, 1024);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pDepth);
      gl.uniformMatrix4fv(gl.getUniformLocation(pDepth, "uLightVP"), false, lvp);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.uniform1i(gl.getUniformLocation(pDepth, "uAtlas"), 0);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, count);

      /* Passe 2 : Scène principale */
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(A.bg[0], A.bg[1], A.bg[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const asp = canvas.width / canvas.height;
      const camPos = [Math.sin(yaw)*Math.cos(pitch)*dist, targetY + Math.sin(pitch)*dist, Math.cos(yaw)*Math.cos(pitch)*dist];
      const vp = mat4.mul(mat4.persp(0.54, asp, 0.2, 90), mat4.lookAt(camPos, [0, targetY, 0], [0, 1, 0]));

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
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.uniform1i(gl.getUniformLocation(pMain, "uAtlas"), 0);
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

  return { Builder, mat4, rng, mount, MATS, getAtlasDataURL: () => getAtlas().toDataURL("image/png") };
})();
