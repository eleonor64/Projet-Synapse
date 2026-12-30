/* ═══════════════════════════════════════════════════════════════════════════
   Synapse — Moteur Monde Procédural WebGL2 V2.2 (Post-Audit Round 2)
   - Shadow Map Orthographique 2048×2048 (Terrain + Assets DS, PCF 9-tap / 4-tap)
   - Ciel procédural Ghibli avec nuages cumulus stylisés (rendu à z=0.9999)
   - Falaises facettées anguleuses (normale perturbée + crête d'herbe nette + overhang AO)
   - Pont 3D raccordé aux berges (deckY adaptatif + rampes pavées + culées dégagées)
   - 16-20 Rochers en 2 passes dédiées (pieds de falaise & berges) avant buissons
   - Herbe veloutée (13 000 touffes basses/fines + patchs de fleurs sauvages lisibles)
   - Vie de village : Fontaine/Puits, Bancs, Caisses/Tonneaux, Lanternes, Ponton & Barque,
     et Particules GPU (pétales sakura / pollen doré)
   ═══════════════════════════════════════════════════════════════════════════ */
window.CarteMoteur = (() => {
  const HALF = 24;
  const GRID = 96;
  const SDF_RES = 256;
  const WATER_Y = 0.0;

  const BIOMES = {
    med: {
      nom: "Méditerranéen",
      grassA: [0.56, 0.78, 0.38], grassB: [0.35, 0.60, 0.34], highGrass: [0.68, 0.80, 0.42],
      sand: [0.93, 0.88, 0.72], wetSand: [0.66, 0.58, 0.44],
      cliffA: [0.83, 0.77, 0.66], cliffB: [0.54, 0.49, 0.44],
      road: [0.83, 0.76, 0.62], roadEdge: [0.74, 0.65, 0.48], roadMortar: [0.56, 0.49, 0.41],
      waterDeep: [0.10, 0.35, 0.55], waterMid: [0.16, 0.52, 0.68],
      waterShallow: [0.28, 0.70, 0.74], waterCoast: [0.48, 0.82, 0.78],
      flowerA: [1.0, 0.97, 0.82], flowerB: [0.99, 0.80, 0.24],
      particleCol: [1.0, 0.94, 0.68],
      skyTop: [0.40, 0.69, 0.92], skyHor: [0.86, 0.94, 0.98], cloudBase: [0.73, 0.82, 0.93],
      fog: [0.85, 0.93, 0.97],
      monument: "temple", houses: ["maison_marbre", "maison_marbre", "maison_pierre"],
      trees: ["arbre_pin_parasol", "arbre_olivier", "arbre_chene", "arbre_pin_parasol"],
      coastTrees: ["arbre_palmier", "arbre_pin_parasol", "arbre_olivier"],
      bushes: ["buisson_lavande", "buisson_fleurs", "buisson_rond"],
      rocks: ["pierre_mousse", "pierre_arche", "pierre_galets"]
    },
    bocage: {
      nom: "Bocage Français",
      grassA: [0.46, 0.71, 0.34], grassB: [0.28, 0.53, 0.30], highGrass: [0.58, 0.74, 0.38],
      sand: [0.88, 0.83, 0.68], wetSand: [0.60, 0.55, 0.43],
      cliffA: [0.62, 0.62, 0.62], cliffB: [0.39, 0.40, 0.45],
      road: [0.75, 0.68, 0.56], roadEdge: [0.64, 0.56, 0.43], roadMortar: [0.48, 0.44, 0.38],
      waterDeep: [0.10, 0.31, 0.50], waterMid: [0.16, 0.47, 0.63],
      waterShallow: [0.27, 0.64, 0.70], waterCoast: [0.45, 0.78, 0.76],
      flowerA: [0.99, 0.98, 0.88], flowerB: [0.98, 0.84, 0.32],
      particleCol: [0.98, 0.96, 0.76],
      skyTop: [0.38, 0.65, 0.88], skyHor: [0.83, 0.91, 0.96], cloudBase: [0.70, 0.79, 0.90],
      fog: [0.82, 0.90, 0.96],
      monument: "chateau", houses: ["maison_bois", "maison_pierre", "maison_bois", "moulin"],
      trees: ["arbre_chene", "arbre_chene", "arbre_saule", "arbre_bouleau"],
      coastTrees: ["arbre_saule", "arbre_chene"],
      bushes: ["buisson_rond", "buisson_lavande", "buisson_baies", "buisson_fleurs"],
      rocks: ["pierre_mousse", "pierre_menhir", "pierre_galets"]
    },
    sakura: {
      nom: "Île Sakura",
      grassA: [0.56, 0.77, 0.43], grassB: [0.36, 0.61, 0.38], highGrass: [0.69, 0.81, 0.49],
      sand: [0.93, 0.88, 0.77], wetSand: [0.67, 0.61, 0.52],
      cliffA: [0.69, 0.65, 0.64], cliffB: [0.44, 0.41, 0.46],
      road: [0.83, 0.78, 0.71], roadEdge: [0.73, 0.66, 0.58], roadMortar: [0.56, 0.52, 0.50],
      waterDeep: [0.13, 0.33, 0.56], waterMid: [0.21, 0.49, 0.70],
      waterShallow: [0.33, 0.68, 0.78], waterCoast: [0.54, 0.82, 0.84],
      flowerA: [1.0, 0.72, 0.86], flowerB: [1.0, 0.94, 0.97],
      particleCol: [1.0, 0.76, 0.88],
      skyTop: [0.58, 0.64, 0.88], skyHor: [0.93, 0.89, 0.95], cloudBase: [0.80, 0.76, 0.89],
      fog: [0.91, 0.88, 0.94],
      monument: "palais", houses: ["maison_bois", "maison_bois", "maison_marbre"],
      trees: ["arbre_cerisier", "arbre_cerisier", "arbre_cerisier", "arbre_saule"],
      coastTrees: ["arbre_cerisier", "arbre_saule"],
      bushes: ["buisson_fleurs", "buisson_rond", "buisson_baies"],
      rocks: ["pierre_mousse", "pierre_arche", "pierre_cristal"]
    },
    alpin: {
      nom: "Montagne Alpine",
      grassA: [0.42, 0.65, 0.36], grassB: [0.26, 0.48, 0.30], highGrass: [0.55, 0.69, 0.42],
      sand: [0.82, 0.79, 0.73], wetSand: [0.56, 0.53, 0.48],
      cliffA: [0.56, 0.60, 0.67], cliffB: [0.34, 0.37, 0.46],
      road: [0.71, 0.68, 0.63], roadEdge: [0.60, 0.57, 0.51], roadMortar: [0.46, 0.45, 0.44],
      waterDeep: [0.09, 0.27, 0.46], waterMid: [0.15, 0.43, 0.59],
      waterShallow: [0.26, 0.59, 0.70], waterCoast: [0.46, 0.76, 0.80],
      flowerA: [0.98, 0.98, 1.0], flowerB: [0.72, 0.85, 1.0],
      particleCol: [0.95, 0.98, 1.0],
      skyTop: [0.34, 0.58, 0.84], skyHor: [0.82, 0.89, 0.95], cloudBase: [0.68, 0.76, 0.88],
      fog: [0.82, 0.89, 0.95],
      monument: "chateau", houses: ["maison_pierre", "maison_bois", "maison_pierre"],
      trees: ["arbre_sapin", "arbre_sapin", "arbre_sapin", "arbre_bouleau"],
      coastTrees: ["arbre_sapin", "arbre_bouleau"],
      bushes: ["buisson_baies", "buisson_rond"],
      rocks: ["pierre_falaise", "pierre_mousse", "pierre_menhir"]
    },
    gothique: {
      nom: "Port Gothique",
      grassA: [0.38, 0.62, 0.38], grassB: [0.24, 0.44, 0.32], highGrass: [0.50, 0.66, 0.42],
      sand: [0.80, 0.78, 0.72], wetSand: [0.52, 0.50, 0.48],
      cliffA: [0.54, 0.56, 0.64], cliffB: [0.32, 0.34, 0.44],
      road: [0.68, 0.66, 0.64], roadEdge: [0.56, 0.54, 0.52], roadMortar: [0.42, 0.41, 0.44],
      waterDeep: [0.08, 0.24, 0.42], waterMid: [0.14, 0.39, 0.56],
      waterShallow: [0.24, 0.55, 0.66], waterCoast: [0.44, 0.72, 0.76],
      flowerA: [0.90, 0.86, 1.0], flowerB: [0.76, 0.70, 0.98],
      particleCol: [0.88, 0.92, 1.0],
      skyTop: [0.32, 0.50, 0.76], skyHor: [0.78, 0.84, 0.92], cloudBase: [0.62, 0.68, 0.82],
      fog: [0.78, 0.84, 0.92],
      monument: "cathedrale", houses: ["maison_pierre", "maison_bois", "maison_pierre", "moulin"],
      trees: ["arbre_sapin", "arbre_chene", "arbre_saule", "arbre_bouleau"],
      coastTrees: ["arbre_saule", "arbre_sapin"],
      bushes: ["buisson_lavande", "buisson_baies", "buisson_rond"],
      rocks: ["pierre_menhir", "pierre_arche", "pierre_falaise"]
    }
  };

  const AMBIANCES = {
    jour: {
      clair: [1.14, 1.07, 0.94], sombre: [0.44, 0.50, 0.74],
      shadowTint: [0.46, 0.52, 0.76], fogTint: [1.0, 1.0, 1.0], fogDist: 50, skyMul: [1, 1, 1]
    },
    golden: {
      clair: [1.24, 0.94, 0.70], sombre: [0.42, 0.35, 0.60],
      shadowTint: [0.44, 0.36, 0.62], fogTint: [1.08, 0.86, 0.72], fogDist: 44, skyMul: [1.12, 0.84, 0.68]
    },
    nuit: {
      clair: [0.76, 0.84, 1.08], sombre: [0.20, 0.24, 0.44],
      shadowTint: [0.32, 0.36, 0.56], fogTint: [0.22, 0.26, 0.42], fogDist: 40, skyMul: [0.18, 0.22, 0.38]
    }
  };

  /* ── PRNG & Bruits déterministes ── */
  function mulberry32(seed) {
    let a = (seed | 0) + 0x6D2B79F5;
    return () => {
      a = Math.imul(a ^ (a >>> 15), a | 1);
      a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
      return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
    };
  }
  const hash2 = (x, y, s) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  function noise2(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s);
    const c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
    return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
  }
  function fbm(x, y, s, oct = 4) {
    let v = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < oct; i++) {
      v += amp * noise2(x * freq, y * freq, s + i * 97);
      norm += amp; amp *= 0.5; freq *= 2.02;
    }
    return v / norm;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smoothstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };

  function orthoMat(l, r, b, t, n, f) {
    return new Float32Array([
      2 / (r - l), 0, 0, 0,
      0, 2 / (t - b), 0, 0,
      0, 0, -2 / (f - n), 0,
      -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1
    ]);
  }

  /* ── Exact 2D Euclidean Distance Transform (Felzenszwalb & Huttenlocher, O(N)) ── */
  function edt1d(f, n, d, v, z) {
    let k = 0;
    v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      }
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      const dq = q - v[k];
      d[q] = dq * dq + f[v[k]];
    }
  }
  function computeEDT(mask, w, h) {
    const INF = 1e12;
    const grid = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) grid[i] = mask[i] ? 0 : INF;
    const f = new Float32Array(Math.max(w, h));
    const d = new Float32Array(Math.max(w, h));
    const v = new Int32Array(Math.max(w, h));
    const z = new Float32Array(Math.max(w, h) + 1);
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
      edt1d(f, h, d, v, z);
      for (let y = 0; y < h; y++) grid[y * w + x] = d[y];
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) f[x] = grid[y * w + x];
      edt1d(f, w, d, v, z);
      for (let x = 0; x < w; x++) grid[y * w + x] = Math.sqrt(d[x]);
    }
    return grid;
  }

  /* ── A* Pathfinding pénalisé par la pente ── */
  function aStarPath(H, N, startIdx, goalIdx, riverMask) {
    const total = N * N;
    const gScore = new Float32Array(total).fill(1e9);
    const fScore = new Float32Array(total).fill(1e9);
    const cameFrom = new Int32Array(total).fill(-1);
    const closed = new Uint8Array(total);
    const heap = [startIdx];
    const gx = goalIdx % N, gz = (goalIdx / N) | 0;
    const heur = idx => Math.hypot((idx % N) - gx, ((idx / N) | 0) - gz);
    gScore[startIdx] = 0;
    fScore[startIdx] = heur(startIdx);

    const push = idx => {
      heap.push(idx);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (fScore[heap[p]] <= fScore[heap[i]]) break;
        const tmp = heap[p]; heap[p] = heap[i]; heap[i] = tmp; i = p;
      }
    };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let i = 0;
        while (true) {
          let l = i * 2 + 1, r = l + 1, m = i;
          if (l < heap.length && fScore[heap[l]] < fScore[heap[m]]) m = l;
          if (r < heap.length && fScore[heap[r]] < fScore[heap[m]]) m = r;
          if (m === i) break;
          const tmp = heap[m]; heap[m] = heap[i]; heap[i] = tmp; i = m;
        }
      }
      return top;
    };

    const dirs = [[-1,0,1],[1,0,1],[0,-1,1],[0,1,1],[-1,-1,1.414],[1,-1,1.414],[-1,1,1.414],[1,1,1.414]];
    let bestIdx = startIdx, bestH = heur(startIdx);
    while (heap.length) {
      const cur = pop();
      if (cur === goalIdx) { bestIdx = cur; break; }
      if (closed[cur]) continue;
      closed[cur] = 1;
      const cx = cur % N, cz = (cur / N) | 0;
      const ch = H[cur];
      const hCur = heur(cur);
      if (hCur < bestH) { bestH = hCur; bestIdx = cur; }
      for (const [dx, dz, dist] of dirs) {
        const nx = cx + dx, nz = cz + dz;
        if (nx < 3 || nz < 3 || nx >= N - 3 || nz >= N - 3) continue;
        const ni = nz * N + nx;
        if (closed[ni]) continue;
        const nh = H[ni];
        if (nh < -0.60 && riverMask[ni] < 0.2) continue;
        const dh = Math.abs(nh - ch);
        let cost = dist * (1 + 26 * Math.pow(dh, 2.2));
        if (nh < WATER_Y + 0.08) cost += riverMask[ni] > 0.2 ? 2.2 : 35.0;
        const tent = gScore[cur] + cost;
        if (tent < gScore[ni]) {
          cameFrom[ni] = cur; gScore[ni] = tent; fScore[ni] = tent + heur(ni) * 1.15; push(ni);
        }
      }
    }
    const path = [];
    let c = bestIdx;
    while (c !== -1) { path.push([c % N, (c / N) | 0]); c = cameFrom[c]; }
    path.reverse();
    return path;
  }

  function catmullRomSpline(pts, sub = 4) {
    if (pts.length < 3) return pts;
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i];
      const p2 = pts[Math.min(pts.length - 1, i + 1)], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < sub; k++) {
        const t = k / sub, t2 = t * t, t3 = t2 * t;
        const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const z = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([x, z]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  /* ── Générateurs DS dédiés au monde : Pont, Fontaine/Puits, Lanterne, Banc, Caisses, Ponton+Barque ── */
  function buildBridgeMod(span, width, biomeKey) {
    const m = new DS.Mod();
    const half = span / 2;
    const segs = Math.max(8, Math.round(span * 2.6));
    const railCol = biomeKey === "sakura" ? "#B8423E" : "#8F694E";
    const postCol = biomeKey === "sakura" ? "#8E2E2B" : "#6F4E3A";
    [-1, 1].forEach(s => {
      m.peint("#C6BEB2", "blocs", { e: 1.5 }).boite(0, -1.3, s * (half + 0.30), width + 0.42, 1.50, 0.82);
      m.peint("#A69E94", "pierre").boite(0, 0.16, s * (half + 0.30), width + 0.52, 0.14, 0.90);
    });
    for (let i = 0; i < segs; i++) {
      const t0 = i / segs, t1 = (i + 1) / segs, tm = (t0 + t1) * 0.5;
      const z0 = -half + t0 * span, z1 = -half + t1 * span, zm = (z0 + z1) * 0.5;
      const arch = Math.sin(tm * Math.PI) * 0.42;
      const dz = (z1 - z0) * 0.94;
      m.peint(i % 2 ? "#A0785C" : "#8C674E", "bois", { e: 1.6 }).boite(0, arch + 0.10, zm, width, 0.12, dz);
      [-0.36, 0.36].forEach(k => m.peint("#6E4E3A", "bois").boite(k * width, arch - 0.04, zm, 0.12, 0.14, (z1 - z0) + 0.05));
      [-1, 1].forEach(side => {
        const x = side * (width * 0.48);
        if (i % 2 === 0 || i === segs - 1) {
          m.peint(postCol, "bois").boite(x, arch + 0.18, zm, 0.11, 0.56, 0.11);
          if (i === 0 || i === segs - 1) {
            m.peint("#F8DC88", "lueur").boite(x, arch + 0.74, zm, 0.14, 0.14, 0.14);
            m.peint(postCol, "bois").boite(x, arch + 0.88, zm, 0.20, 0.06, 0.20);
          }
        }
        m.peint(railCol, "bois").boite(x, arch + 0.58, zm, 0.09, 0.08, (z1 - z0) + 0.06);
        m.peint(railCol, "bois").boite(x, arch + 0.36, zm, 0.06, 0.06, (z1 - z0) + 0.04);
      });
    }
    if (span > 2.4) {
      [-0.26, 0.26].forEach(k => {
        const z = k * span;
        [-1, 1].forEach(side => m.peint("#6A5040", "bois").boite(side * (width * 0.40), -1.35, z, 0.18, 1.75, 0.18));
      });
    }
    m.fini();
    return m;
  }

  function buildPlazaFocalMod(biomeKey) {
    const m = new DS.Mod();
    if (biomeKey === "med" || biomeKey === "sakura") {
      m.peint("#DDD6C8", "blocs", { e: 1.5 }).tour([[1.08, -0.25], [1.05, 0.0], [1.02, 0.34], [0.90, 0.36], [0.85, 0.14]], 10);
      m.peint("#55B6C4", "onde", { e: 1.5 }).tour([[0.84, 0.26], [0.0, 0.26]], 10);
      m.peint("#E8E2D6", "marbre").tour([[0.26, 0.14], [0.18, 0.65], [0.48, 0.92], [0.54, 1.02], [0.42, 1.02], [0.14, 0.92], [0.10, 1.38], [0.0, 1.52]], 10);
      m.peint("#9CE4EA", "lueur").boule(0, 1.50, 0, 0.10, 0.16, 0.10, 6);
    } else {
      m.peint("#C6BEB2", "blocs", { e: 1.8 }).tour([[0.76, -0.25], [0.74, 0.0], [0.72, 0.68], [0.54, 0.68], [0.52, 0.22]], 10);
      m.peint("#346C84", "onde").tour([[0.50, 0.32], [0.0, 0.32]], 8);
      [-0.58, 0.58].forEach(x => m.peint("#7A5844", "bois").boite(x, 0.64, 0, 0.12, 1.05, 0.12));
      m.peint("#8F6950", "bois").boite(0, 1.24, 0, 1.24, 0.08, 0.08);
      m.peint("#B85C46", "tuile", { e: 1.6 });
      m.quad([-0.90, 1.58, 0.62], [0.90, 1.58, 0.62], [0.90, 2.04, 0], [-0.90, 2.04, 0]);
      m.quad([0.90, 1.58, -0.62], [-0.90, 1.58, -0.62], [-0.90, 2.04, 0], [0.90, 2.04, 0]);
    }
    m.fini();
    return m;
  }

  function buildLanternMod(biomeKey) {
    const m = new DS.Mod();
    if (biomeKey === "sakura") {
      m.peint("#B6B0AA", "pierre").boite(0, -0.2, 0, 0.38, 0.32, 0.38).boite(0, 0.12, 0, 0.16, 0.68, 0.16).boite(0, 0.80, 0, 0.34, 0.08, 0.34);
      m.peint("#FFE394", "lueur").boite(0, 0.88, 0, 0.22, 0.22, 0.22);
      m.peint("#9A9490", "pierre").boite(0, 1.10, 0, 0.44, 0.12, 0.44, { r: 0.14 });
    } else {
      m.peint("#6E5242", "bois").boite(0, -0.2, 0, 0.14, 1.55, 0.14);
      m.peint("#44424E", "metal").boite(0.18, 1.24, 0, 0.38, 0.07, 0.07);
      m.peint("#FFE394", "lueur").boite(0.32, 0.96, 0, 0.20, 0.24, 0.20);
      m.peint("#44424E", "metal").boite(0.32, 1.20, 0, 0.28, 0.06, 0.28, { r: 0.08 });
    }
    m.fini();
    return m;
  }

  function buildBenchMod(biomeKey) {
    const m = new DS.Mod();
    const legCol = biomeKey === "med" ? "#DDD6C8" : "#6E5242";
    const seatCol = biomeKey === "med" ? "#E6DFD2" : "#9A7458";
    const mat = biomeKey === "med" ? "marbre" : "bois";
    [-0.42, 0.42].forEach(x => m.peint(legCol, mat).boite(x, -0.1, 0, 0.14, 0.42, 0.34));
    m.peint(seatCol, mat, { e: 1.5 }).boite(0, 0.30, 0, 1.12, 0.09, 0.38);
    if (biomeKey !== "med") {
      m.peint(seatCol, "bois").boite(0, 0.54, -0.15, 1.12, 0.18, 0.06);
      [-0.42, 0.42].forEach(x => m.peint(legCol, "bois").boite(x, 0.34, -0.15, 0.08, 0.36, 0.08));
    }
    m.fini();
    return m;
  }

  function buildPropsClusterMod() {
    const m = new DS.Mod();
    // 1 caisse + 2 tonneaux groupés contre un mur
    m.peint("#B8885C", "bois", { e: 2 }).boite(-0.24, -0.05, 0, 0.42, 0.44, 0.42);
    m.peint("#7E5B42", "bois").boite(-0.24, 0.36, 0, 0.46, 0.06, 0.46);
    m.peint("#9A6A4E", "bois", { e: 1.8 }).dans({ x: 0.28, y: -0.05, z: 0.12 }, q => {
      q.tour([[0.15, 0], [0.20, 0.16], [0.21, 0.28], [0.19, 0.40], [0.15, 0.52]], 9);
      q.peint("#4E4C58", "metal").tour([[0.208, 0.14], [0.208, 0.18]], 9, { ferme: 0 }).tour([[0.208, 0.36], [0.208, 0.40]], 9, { ferme: 0 });
    });
    m.fini();
    return m;
  }

  function buildPierBoatMod() {
    const m = new DS.Mod();
    // Ponton en bois sur pilotis s'avançant sur l'eau
    for (let i = 0; i < 6; i++) {
      const z = i * 0.34;
      m.peint(i % 2 ? "#9C7558" : "#8A654C", "bois", { e: 1.6 }).boite(0, 0.18, z, 1.05, 0.08, 0.28);
    }
    [0.2, 1.5].forEach(z => [-0.44, 0.44].forEach(x => m.peint("#6A4E3C", "bois").boite(x, -0.85, z, 0.13, 1.25, 0.13)));
    // Barque amarrée à côté du ponton
    m.dans({ x: 1.15, y: 0.0, z: 1.15, ry: 0.35 }, q => {
      q.peint("#A46848", "bois", { e: 1.8 }).boite(0, -0.04, 0, 0.68, 0.26, 1.45, { r: -0.08, rz: -0.14 });
      q.peint("#7A4E36", "bois").boite(0, 0.14, 0, 0.54, 0.05, 0.22);
      q.peint("#D8C8AE", "bois").boite(0.18, 0.20, 0.10, 0.06, 0.05, 1.15);
    });
    m.fini();
    return m;
  }

  /* Étal de marché à auvent rayé (inspiré du Market de gothic-world) */
  function buildMarketStallMod(col = "#C85448") {
    const m = new DS.Mod();
    m.peint("#8E6548", "bois", { e: 1.8 }).boite(0, 0, 0, 1.28, 0.48, 0.62);
    [-0.58, 0.58].forEach(x => [-0.26, 0.26].forEach(z => m.peint("#6E4E38", "bois").boite(x, 0.46, z, 0.07, 0.72, 0.07)));
    m.dans({ x: 0, y: 1.16, z: 0.04, rx: 0.22 }, q => q.peint(col, "rayures", { e: 2.2 }).boite(0, 0, 0, 1.44, 0.06, 0.84));
    // Petits paniers de fruits/pains sur l'étal
    [[-0.36, "#E6B84C"], [0.0, "#D8584A"], [0.36, "#74B85E"]].forEach(([x, c]) => {
      m.peint("#B88C5E", "bois").boite(x, 0.48, 0.04, 0.28, 0.10, 0.26);
      m.peint(c, "uni").boule(x, 0.60, 0.04, 0.11, 0.08, 0.10, 6);
    });
    m.fini();
    return m;
  }

  /* Petit habitant animé DS (échelle humaine ~0.68 unité sur la carte, inspiré des folk_* de gothic-world) */
  function buildVillagerMod(tunicCol = "#5278A8", hatCol = "#D8B468") {
    const m = new DS.Mod();
    // Bottes & jambes
    [-0.07, 0.07].forEach(x => m.peint("#4E4246", "uni").boite(x, 0, 0, 0.08, 0.20, 0.08));
    // Tunique / manteau évasé
    m.peint(tunicCol, "tissu").loft([[0.16, 0.15, 0.13], [0.46, 0.11, 0.10]], 8);
    // Tête + chapeau
    m.peint("#F6DEC6", "uni").boule(0, 0.56, 0, 0.11, 0.11, 0.11, 8);
    m.peint(hatCol, "uni").loft([[0.61, 0.16, 0.16], [0.65, 0.13, 0.13], [0.74, 0.05, 0.05]], 8);
    m.fini();
    return m;
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     Génération complète d'un Monde (V2.2 : Pont aligné, 16-20 Rochers, Bancs, Ponton, Pétales)
     ═══════════════════════════════════════════════════════════════════════════ */
  function generateWorld(seed, biomeKey) {
    const B = BIOMES[biomeKey] || BIOMES.med;
    const rng = mulberry32(seed * 7919 + 31);
    const N = GRID;
    const H = new Float32Array(N * N);
    const riverMask = new Float32Array(N * N);
    const roadMask = new Float32Array(N * N);
    const aoMask = new Float32Array(N * N).fill(1.0);

    const idxToWorld = (ix, iz) => [-HALF + (ix / (N - 1)) * HALF * 2, -HALF + (iz / (N - 1)) * HALF * 2];
    const worldToIdx = (x, z) => [
      clamp(Math.round(((x + HALF) / (HALF * 2)) * (N - 1)), 0, N - 1),
      clamp(Math.round(((z + HALF) / (HALF * 2)) * (N - 1)), 0, N - 1)
    ];

    const rot = rng() * Math.PI * 2;
    const cosR = Math.cos(rot), sinR = Math.sin(rot);
    const riverPhase = rng() * 10;
    const archIdx = Math.abs(seed) % 5;
    const ARCH_NAMES = ["Vallée Fluviale", "Archipel", "Baie en Croissant", "Acropole Centrale", "Presqu'île"];
    const archName = ARCH_NAMES[archIdx];

    // 1. Hauteur de base selon 5 archétypes topologiques VRAIMENT différents par graine !
    for (let iz = 0; iz < N; iz++) {
      for (let ix = 0; ix < N; ix++) {
        const [wx, wz] = idxToWorld(ix, iz);
        const rx = wx * cosR - wz * sinR;
        const rz = wx * sinR + wz * cosR;
        const warp = (fbm(wx * 0.085, wz * 0.085, seed + 11, 3) - 0.5) * 0.36;
        const nMacro = fbm(wx * 0.065, wz * 0.065, seed + 23, 4);
        const nDetail = fbm(wx * 0.20, wz * 0.20, seed + 47, 3) - 0.5;
        let h = -1.35;

        if (archIdx === 0) {
          // 0. Vallée Fluviale : grande île coupée par une rivière sinueuse
          const rNorm = Math.hypot(wx, wz) / (HALF * 0.86);
          const mask = 1.0 - smoothstep(0.58, 1.08, rNorm + warp);
          const hill = Math.exp(-((rx + 9.2) ** 2 + (rz + 1.5) ** 2) / 58.0) * 2.1;
          const ridge = Math.exp(-((rx - 10.5) ** 2 + (rz + 8.5) ** 2) / 46.0) * 1.3;
          h = -1.25 + mask * (2.35 + nMacro * 1.75 + hill + ridge) + nDetail * 0.26 * mask;
          const rc = -0.4 + Math.sin(rz * 0.14 + riverPhase) * 2.4;
          const sd = rx - rc, dr = Math.abs(sd);
          const bs = sd > 0 ? 5.2 : 4.4, cw = 1.30 + smoothstep(-10, 12, rz) * 0.40;
          if (dr < bs) {
            const vt = 1.0 - smoothstep(cw * 0.6, bs, dr);
            const bt = 1.0 - smoothstep(cw * 0.55, cw * 1.45, dr);
            riverMask[iz * N + ix] = bt;
            h = h * (1 - vt * 0.72) + 0.42 * (vt * 0.72);
            h = h * (1 - bt) + (-0.45) * bt;
          }
        } else if (archIdx === 1) {
          // 1. Archipel : 2 îlots distincts séparés par un détroit turquoise franchi par un pont
          const dA = Math.hypot(rx + 8.8, rz + 1.0) / 11.2;
          const dB = Math.hypot(rx - 8.2, rz - 1.2) / 12.2;
          const maskA = 1.0 - smoothstep(0.54, 1.04, dA + warp * 0.8);
          const maskB = 1.0 - smoothstep(0.56, 1.05, dB + warp * 0.8);
          const mask = Math.max(maskA, maskB);
          h = -1.35 + maskA * (2.65 + nMacro * 1.65) + maskB * (2.10 + nMacro * 1.35) + nDetail * 0.24 * mask;
          // Détroit marin entre les 2 îlots
          const strait = Math.abs(rx - Math.sin(rz * 0.12 + riverPhase) * 1.5);
          if (strait < 3.6) {
            const bt = 1.0 - smoothstep(1.1, 3.5, strait);
            riverMask[iz * N + ix] = bt;
            h = h * (1 - bt) + (-0.52) * bt;
          }
        } else if (archIdx === 2) {
          // 2. Baie en Croissant : lagon abrité creusé au sud-est, cap élevé au nord-ouest
          const rNorm = Math.hypot(wx, wz) / (HALF * 0.88);
          const mask = 1.0 - smoothstep(0.60, 1.08, rNorm + warp);
          const bay = Math.exp(-((rx - 4.0) ** 2 + (rz - 7.5) ** 2) / 48.0) * 3.4;
          const cape = Math.exp(-((rx + 7.5) ** 2 + (rz + 6.5) ** 2) / 56.0) * 2.25;
          h = -1.25 + mask * (2.40 + nMacro * 1.70 + cape) + nDetail * 0.25 * mask - bay;
          if (bay > 1.2) riverMask[iz * N + ix] = clamp((bay - 1.2) / 1.5, 0, 1);
        } else if (archIdx === 3) {
          // 3. Acropole Centrale : grand plateau central majestueux entouré de terrasses basses
          const rNorm = Math.hypot(wx, wz) / (HALF * 0.86);
          const mask = 1.0 - smoothstep(0.58, 1.08, rNorm + warp);
          const acrop = Math.exp(-(rx * rx + rz * rz) / 46.0) * 2.45;
          h = -1.25 + mask * (1.85 + nMacro * 1.15 + acrop) + nDetail * 0.22 * mask;
          // Petit ruisseau côtier sur un flanc
          const rc = 6.2 + Math.sin(rz * 0.16 + riverPhase) * 1.8;
          const dr = Math.abs(rx - rc);
          if (dr < 3.6 && rz > -6) {
            const bt = 1.0 - smoothstep(0.75, 2.2, dr);
            riverMask[iz * N + ix] = bt;
            h = h * (1 - bt) + (-0.38) * bt;
          }
        } else {
          // 4. Presqu'île & Cap : île allongée avec cap fortifié à l'ouest et village côtier à l'est
          const rNorm = Math.hypot(rx * 0.78, rz * 1.18) / (HALF * 0.82);
          const mask = 1.0 - smoothstep(0.55, 1.06, rNorm + warp);
          const cape = Math.exp(-((rx + 10.0) ** 2 + rz * rz) / 54.0) * 2.35;
          h = -1.28 + mask * (2.25 + nMacro * 1.55 + cape) + nDetail * 0.24 * mask;
          const rc = -1.0 + Math.sin(rz * 0.18 + riverPhase) * 1.5;
          const dr = Math.abs(rx - rc);
          if (dr < 3.8) {
            const bt = 1.0 - smoothstep(0.85, 2.4, dr);
            riverMask[iz * N + ix] = bt;
            h = h * (1 - bt) + (-0.42) * bt;
          }
        }
        H[iz * N + ix] = h;
      }
    }

    const sampleH = (wx, wz) => {
      const fx = clamp(((wx + HALF) / (HALF * 2)) * (N - 1), 0, N - 1.001);
      const fz = clamp(((wz + HALF) / (HALF * 2)) * (N - 1), 0, N - 1.001);
      const x0 = fx | 0, z0 = fz | 0, tx = fx - x0, tz = fz - z0;
      const h00 = H[z0 * N + x0], h10 = H[z0 * N + x0 + 1];
      const h01 = H[(z0 + 1) * N + x0], h11 = H[(z0 + 1) * N + x0 + 1];
      return (h00 + (h10 - h00) * tx) * (1 - tz) + (h01 + (h11 - h01) * tx) * tz;
    };

    const sampleNormal = (wx, wz) => {
      const e = 0.45;
      const dx = sampleH(wx + e, wz) - sampleH(wx - e, wz);
      const dz = sampleH(wx, wz + e) - sampleH(wx, wz - e);
      const l = Math.hypot(dx, 2 * e, dz) || 1;
      return [-dx / l, (2 * e) / l, -dz / l];
    };

    const flattenDisk = (cx, cz, innerR, outerR, targetY, roadVal = 0, aoInner = 0, aoOuter = 0, aoStrength = 0) => {
      const maxR = Math.max(outerR, aoOuter) + 1;
      const [ix0, iz0] = worldToIdx(cx - maxR, cz - maxR);
      const [ix1, iz1] = worldToIdx(cx + maxR, cz + maxR);
      for (let iz = iz0; iz <= iz1; iz++) {
        for (let ix = ix0; ix <= ix1; ix++) {
          const [wx, wz] = idxToWorld(ix, iz);
          const d = Math.hypot(wx - cx, wz - cz);
          const i = iz * N + ix;
          if (outerR > 0 && d < outerR) {
            const t = 1.0 - smoothstep(innerR, outerR, d);
            H[i] = H[i] * (1 - t) + targetY * t;
            if (roadVal > 0) roadMask[i] = Math.max(roadMask[i], t * roadVal);
          }
          if (aoStrength > 0 && d < aoOuter) {
            const ta = 1.0 - smoothstep(aoInner, aoOuter, d);
            aoMask[i] = Math.min(aoMask[i], 1.0 - ta * aoStrength);
          }
        }
      }
    };

    // 2. Monument & Place du village avec VALIDATION ZÉRO-VIDE sur les 8 points du périmètre !
    const toWorldRot = (rx, rz) => [rx * cosR + rz * sinR, -rx * sinR + rz * cosR];
    const minPerimeterH = (wx, wz, rad) => {
      let mh = sampleH(wx, wz);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        mh = Math.min(mh, sampleH(wx + Math.cos(a) * rad, wz + Math.sin(a) * rad));
      }
      return mh;
    };

    const landmarkAnchors = [[-9.2, -1.5], [-8.8, -1.0], [-7.5, -6.5], [0.0, 0.0], [-9.8, 0.0]];
    const plazaAnchors    = [[ 7.5,  1.8], [ 8.2,  1.2], [ 8.5, -3.5], [-8.2, 6.2], [ 7.5, 0.5]];
    const [laX, laZ] = landmarkAnchors[archIdx];
    const [paX, paZ] = plazaAnchors[archIdx];

    let landmarkPos = toWorldRot(laX, laZ);
    let bestLScore = -999;
    for (let dx = -4.2; dx <= 4.2; dx += 0.9) for (let dz = -4.2; dz <= 4.2; dz += 0.9) {
      const [wx, wz] = toWorldRot(laX + dx, laZ + dz);
      if (Math.hypot(wx, wz) > 15.5) continue;
      const h = sampleH(wx, wz);
      const pm = minPerimeterH(wx, wz, 3.8);
      // Pénalise massivement tout bord de falaise ou rivière sous l'empreinte du temple !
      const score = h + pm * 2.4 + (pm > 0.75 ? 6.0 : -12.0);
      if (score > bestLScore) { bestLScore = score; landmarkPos = [wx, wz]; }
    }
    const landmarkY = clamp(sampleH(landmarkPos[0], landmarkPos[1]), 1.35, 3.2);

    let plazaPos = toWorldRot(paX, paZ);
    let bestPScore = -999;
    for (let dx = -4.0; dx <= 4.0; dx += 0.9) for (let dz = -4.0; dz <= 4.0; dz += 0.9) {
      const [wx, wz] = toWorldRot(paX + dx, paZ + dz);
      if (Math.hypot(wx, wz) > 14.5 || Math.hypot(wx - landmarkPos[0], wz - landmarkPos[1]) < 9.5) continue;
      const h = sampleH(wx, wz);
      const pm = minPerimeterH(wx, wz, 3.0);
      const n = sampleNormal(wx, wz);
      const score = (h > 0.65 && h < 2.1 ? 4 : -6) + pm * 2.0 + n[1] * 4 - Math.abs(h - 1.15) * 1.5;
      if (score > bestPScore) { bestPScore = score; plazaPos = [wx, wz]; }
    }
    const plazaY = clamp(sampleH(plazaPos[0], plazaPos[1]), 0.80, 1.85);

    // 3. Terrassement DOUX du monument & de la place AVANT la route (élimine tout cratère/falaise artificielle à côté du temple !)
    flattenDisk(landmarkPos[0], landmarkPos[1], 3.9, 8.6, landmarkY, 0.82, 2.2, 4.4, 0.40);
    flattenDisk(plazaPos[0], plazaPos[1], 2.6, 6.2, plazaY, 0.90, 0.7, 1.8, 0.28);

    // 4. Route A* + Pont 3D raccordé aux berges
    const [sx, sz] = worldToIdx(plazaPos[0], plazaPos[1]);
    const [gx, gz] = worldToIdx(landmarkPos[0], landmarkPos[1]);
    const rawPath = aStarPath(H, N, sz * N + sx, gz * N + gx, riverMask);
    const sparse = rawPath.filter((_, i) => i === 0 || i === rawPath.length - 1 || i % 3 === 0)
      .map(([ix, iz]) => idxToWorld(ix, iz));
    const roadSpline = catmullRomSpline(sparse, 4);

    let bridge = null;
    const waterIndices = [];
    for (let i = 0; i < roadSpline.length; i++) {
      const [wx, wz] = roadSpline[i];
      if (sampleH(wx, wz) < WATER_Y + 0.16) waterIndices.push(i);
    }
    if (waterIndices.length >= 2) {
      const i0 = Math.max(0, waterIndices[0] - 2);
      const i1 = Math.min(roadSpline.length - 1, waterIndices[waterIndices.length - 1] + 2);
      const p0 = roadSpline[i0], p1 = roadSpline[i1];
      const span = clamp(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), 2.8, 6.2);
      const cx = (p0[0] + p1[0]) * 0.5, cz = (p0[1] + p1[1]) * 0.5;
      const ry = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
      const h0 = sampleH(p0[0], p0[1]), h1 = sampleH(p1[0], p1[1]);
      const deckY = clamp((h0 + h1) * 0.5 - 0.04, WATER_Y + 0.38, WATER_Y + 0.95);
      bridge = { x: cx, y: deckY, z: cz, ry, span, width: 1.45, p0, p1 };
    }

    if (bridge) {
      const dirX = Math.sin(bridge.ry), dirZ = Math.cos(bridge.ry);
      for (const [pt, sign] of [[bridge.p0, -1], [bridge.p1, 1]]) {
        const bankH = sampleH(pt[0] + dirX * sign * 2.8, pt[1] + dirZ * sign * 2.8);
        for (let step = 0; step < 4; step++) {
          const t = step / 3;
          const rx = pt[0] + dirX * sign * (step * 0.95);
          const rz = pt[1] + dirZ * sign * (step * 0.95);
          const targetY = (bridge.y + 0.14) * (1 - t) + Math.max(bridge.y + 0.14, bankH) * t;
          flattenDisk(rx, rz, 0.95, 2.45, targetY, 0.92, 0.2, 0.8, 0.12);
        }
      }
    }

    // Peint une rampe pavée continue et lissée le long de la route A* (zéro marche abrupte entre village et acropole !)
    const rawRoadH = roadSpline.map(([wx, wz]) => sampleH(wx, wz));
    const smoothRoadH = rawRoadH.map((_, i) => {
      let sum = 0, cnt = 0;
      for (let k = -6; k <= 6; k++) {
        const j = clamp(i + k, 0, rawRoadH.length - 1);
        sum += rawRoadH[j]; cnt++;
      }
      return sum / cnt;
    });
    for (let i = 2; i < roadSpline.length - 2; i++) {
      const [wx, wz] = roadSpline[i];
      if (Math.hypot(wx - landmarkPos[0], wz - landmarkPos[1]) < 3.1) continue;
      if (Math.hypot(wx - plazaPos[0], wz - plazaPos[1]) < 2.1) continue;
      if (bridge && Math.hypot(wx - bridge.x, wz - bridge.z) < bridge.span * 0.48) continue;
      const hTarget = smoothRoadH[i];
      if (hTarget < WATER_Y + 0.08) continue;
      flattenDisk(wx, wz, 0.85, 2.85, hTarget, 0.90, 0, 0, 0);
    }

    const occupied = [
      { x: landmarkPos[0], z: landmarkPos[1], r: 4.6 },
      { x: plazaPos[0], z: plazaPos[1], r: 2.5 }
    ];
    if (bridge) {
      // Exclut le centre ET les deux culées p0/p1 pour ne jamais avoir d'arbre collé au pont !
      occupied.push(
        { x: bridge.x, z: bridge.z, r: bridge.span * 0.64 },
        { x: bridge.p0[0], z: bridge.p0[1], r: 2.45 },
        { x: bridge.p1[0], z: bridge.p1[1], r: 2.45 }
      );
    }

    const isNearRoad = (x, z, minD) => {
      for (let i = 0; i < roadSpline.length; i += 2) {
        if (Math.hypot(x - roadSpline[i][0], z - roadSpline[i][1]) < minD) return true;
      }
      return false;
    };
    const isOccupied = (x, z, r) => occupied.some(o => Math.hypot(x - o.x, z - o.z) < o.r + r);

    const assets = [];
    // En Bocage / Alpin, alterne Château fort & Cathédrale gothique selon la graine !
    const monId = (biomeKey === "bocage" && seed % 2 === 0) ? "cathedrale" : B.monument;
    assets.push({
      kind: "monument", id: monId, x: landmarkPos[0], y: landmarkY - 0.06, z: landmarkPos[1],
      ry: Math.atan2(plazaPos[0] - landmarkPos[0], plazaPos[1] - landmarkPos[1]), s: 1.12, seed: seed + 101
    });

    // 6-7 maisons de village
    const houses = [];
    for (let i = 0; i < 7; i++) {
      const baseAng = (i / 7) * Math.PI * 2 + rng() * 0.35;
      let placed = false;
      for (let tries = 0; tries < 24 && !placed; tries++) {
        const ang = baseAng + tries * 0.24;
        const dist = 3.9 + rng() * 4.4;
        const hx = plazaPos[0] + Math.cos(ang) * dist;
        const hz = plazaPos[1] + Math.sin(ang) * dist;
        if (Math.hypot(hx, hz) > HALF * 0.74) continue;
        const hh = sampleH(hx, hz);
        const hn = sampleNormal(hx, hz);
        if (hh < 0.55 || hh > 2.4 || hn[1] < 0.84) continue;
        if (sampleH(hx + 1.8, hz) < 0.30 || sampleH(hx - 1.8, hz) < 0.30 || sampleH(hx, hz + 1.8) < 0.30 || sampleH(hx, hz - 1.8) < 0.30) continue;
        if (isOccupied(hx, hz, 2.25) || isNearRoad(hx, hz, 1.95)) continue;
        flattenDisk(hx, hz, 1.45, 4.10, hh, 0.38, 0.90, 2.10, 0.36);
        const faceAng = Math.atan2(plazaPos[0] - hx, plazaPos[1] - hz) + (rng() - 0.5) * 0.38;
        const hObj = {
          kind: "house", id: B.houses[houses.length % B.houses.length],
          x: hx, y: hh - 0.08, z: hz, ry: faceAng, s: 0.88 + rng() * 0.14, seed: seed + 200 + i * 17
        };
        assets.push(hObj); houses.push(hObj);
        occupied.push({ x: hx, z: hz, r: 2.35 });
        placed = true;
      }
    }

    // Phare côtier sur un cap rocheux surplombant la mer (Méditerranéen, Port Gothique, Bocage)
    if (biomeKey === "med" || biomeKey === "gothique" || biomeKey === "bocage") {
      for (let tries = 0; tries < 60; tries++) {
        const a = rng() * Math.PI * 2, rad = HALF * (0.52 + rng() * 0.24);
        const lx = Math.cos(a) * rad, lz = Math.sin(a) * rad;
        const lh = sampleH(lx, lz);
        if (lh < 0.35 || lh > 1.75) continue;
        if (isOccupied(lx, lz, 2.6) || isNearRoad(lx, lz, 2.2)) continue;
        const seaOut = sampleH(lx + Math.cos(a) * 3.4, lz + Math.sin(a) * 3.4);
        if (seaOut < -0.25 && minPerimeterH(lx, lz, 1.3) > 0.12) {
          flattenDisk(lx, lz, 1.35, 3.60, lh, 0.32, 0.8, 1.9, 0.34);
          assets.push({ kind: "house", id: "phare", x: lx, y: lh - 0.06, z: lz, ry: a, s: 0.92, seed: seed + 299 });
          occupied.push({ x: lx, z: lz, r: 2.6 });
          break;
        }
      }
    }

    // Bancs autour de la fontaine/puits sur la place (P2)
    const benches = [];
    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + 0.4;
      const bx = plazaPos[0] + Math.cos(ang) * 2.05;
      const bz = plazaPos[1] + Math.sin(ang) * 2.05;
      if (!isNearRoad(bx, bz, 0.85)) {
        benches.push({ x: bx, y: sampleH(bx, bz) - 0.02, z: bz, ry: Math.atan2(plazaPos[0] - bx, plazaPos[1] - bz) });
      }
    }

    // Jardinières + Caisses/Tonneaux près des maisons (P2)
    const propClusters = [];
    houses.forEach((hObj, idx) => {
      const side = idx % 2 ? 1 : -1;
      const hx = hObj.x + Math.cos(hObj.ry) * 1.48 * side;
      const hz = hObj.z - Math.sin(hObj.ry) * 1.48 * side;
      const hh = sampleH(hx, hz);
      if (hh > 0.45 && !isNearRoad(hx, hz, 1.1)) {
        if (idx % 2 === 0) {
          assets.push({ kind: "prop", id: "buisson_haie", x: hx, y: hh - 0.04, z: hz, ry: hObj.ry, s: 0.56, seed: seed + 600 + idx });
        } else {
          propClusters.push({ x: hx, y: hh - 0.03, z: hz, ry: hObj.ry });
        }
        occupied.push({ x: hx, z: hz, r: 0.8 });
      }
    });

    // Lanternes le long de la route A*
    const lanterns = [];
    for (let i = 6; i < roadSpline.length - 5; i += 9) {
      const p0 = roadSpline[i], p1 = roadSpline[Math.min(roadSpline.length - 1, i + 1)];
      if (bridge && Math.hypot(p0[0] - bridge.x, p0[1] - bridge.z) < bridge.span * 0.72) continue;
      const dx = p1[0] - p0[0], dz = p1[1] - p0[1];
      const len = Math.hypot(dx, dz) || 1;
      const side = (i % 18 === 6) ? 1 : -1;
      const lx = p0[0] + (-dz / len) * 1.15 * side;
      const lz = p0[1] + (dx / len) * 1.15 * side;
      const lh = sampleH(lx, lz);
      if (lh > 0.25 && !isOccupied(lx, lz, 0.7)) {
        lanterns.push({ x: lx, y: lh - 0.03, z: lz, ry: Math.atan2(dx, dz) + (side > 0 ? Math.PI : 0) });
        occupied.push({ x: lx, z: lz, r: 0.65 });
      }
    }

    // Petit Ponton & Barque amarrée + 1-2 Étals de marché sur la place + 6 Villageois animés !
    const marketStalls = [];
    for (let i = 0; i < 2; i++) {
      const ang = i * 2.5 + 1.1;
      const mx = plazaPos[0] + Math.cos(ang) * 3.05;
      const mz = plazaPos[1] + Math.sin(ang) * 3.05;
      const mh = sampleH(mx, mz);
      if (mh > 0.55 && !isOccupied(mx, mz, 1.0) && !isNearRoad(mx, mz, 1.0)) {
        marketStalls.push({ x: mx, y: mh - 0.02, z: mz, ry: Math.atan2(plazaPos[0] - mx, plazaPos[1] - mz), col: i === 0 ? "#C85448" : "#4E82A8" });
        occupied.push({ x: mx, z: mz, r: 1.1 });
      }
    }

    // 6 Villageois animés le long de la route A* (avec hauteur précalculée)
    const road3D = roadSpline.map(([wx, wz]) => {
      let wy = sampleH(wx, wz);
      if (bridge && Math.hypot(wx - bridge.x, wz - bridge.z) < bridge.span * 0.54) {
        wy = bridge.y + 0.34;
      }
      return [wx, wy, wz];
    });
    const villagerCols = [["#C85648","#E6C874"],["#4E7AA8","#F2ECE0"],["#589464","#D4A862"],["#8A62A4","#F0DCE4"],["#D48844","#5E4A42"],["#4A8A8E","#F2E4B8"]];
    const villagers = villagerCols.map(([tunic, hat], i) => ({
      tunic, hat, phase: i / villagerCols.length, speed: 0.028 + (i % 3) * 0.008, dir: i % 2 ? 1 : -1
    }));

    let pier = null;
    for (let tries = 0; tries < 90 && !pier; tries++) {
      const px = (rng() * 2 - 1) * HALF * 0.82;
      const pz = (rng() * 2 - 1) * HALF * 0.82;
      const ph = sampleH(px, pz);
      if (ph < 0.06 || ph > 0.28) continue;
      if (isOccupied(px, pz, 2.2) || isNearRoad(px, pz, 2.2)) continue;
      // Cherche la direction vers l'eau la plus proche
      let bestAng = null;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        if (sampleH(px + Math.sin(a) * 2.2, pz + Math.cos(a) * 2.2) < -0.15) { bestAng = a; break; }
      }
      if (bestAng !== null) {
        pier = { x: px, y: WATER_Y, z: pz, ry: bestAng };
        occupied.push({ x: px, z: pz, r: 2.4 });
      }
    }

    // 5. Dispersion écologique STRICTE : Arbres → ROCHERS (2 passes!) → Buissons → Roseaux
    const scatter = (count, minR, filterFn, buildFn) => {
      let placed = 0;
      for (let tries = 0; tries < count * 30 && placed < count; tries++) {
        const x = (rng() * 2 - 1) * HALF * 0.86;
        const z = (rng() * 2 - 1) * HALF * 0.86;
        const h = sampleH(x, z);
        const n = sampleNormal(x, z);
        if (!filterFn(x, z, h, n)) continue;
        if (isOccupied(x, z, minR) || isNearRoad(x, z, 1.55)) continue;
        buildFn(x, z, h, n, placed);
        occupied.push({ x, z, r: minR });
        placed++;
      }
    };

    // Bosquets forestiers denses (44 arbres)
    scatter(44, 1.48, (x, z, h, n) => {
      const grove = fbm(x * 0.10, z * 0.10, seed + 83, 3);
      return h > 0.26 && n[1] > 0.78 && grove > 0.34;
    }, (x, z, h, n, i) => {
      const id = h < 0.60 ? B.coastTrees[i % B.coastTrees.length] : B.trees[i % B.trees.length];
      flattenDisk(x, z, 0, 0, h, 0, 0.25, 1.25, 0.38);
      assets.push({ kind: "tree", id, x, y: h - 0.08, z, ry: rng() * Math.PI * 2, s: 0.78 + rng() * 0.48, seed: seed + 300 + i * 23 });
    });

    // ROCHERS Passe A : pieds de falaise & lisières de pentes (AVANT buissons → garanti 14-20 rochers!)
    scatter(10, 0.95, (x, z, h, n) => h > 0.15 && n[1] > 0.56 && n[1] < 0.93, (x, z, h, n, i) => {
      const id = B.rocks[i % B.rocks.length];
      flattenDisk(x, z, 0, 0, h, 0, 0.45, 1.35, 0.42);
      assets.push({ kind: "rock", id, x, y: h - 0.22, z, ry: rng() * Math.PI * 2, s: 0.80 + rng() * 0.55, seed: seed + 500 + i * 13 });
    });
    // ROCHERS Passe B : galets & rochers côtiers / berges de rivière
    scatter(10, 0.85, (x, z, h, n) => h > -0.04 && h < 0.50 && n[1] > 0.68, (x, z, h, n, i) => {
      const id = B.rocks[(i + 1) % B.rocks.length];
      flattenDisk(x, z, 0, 0, h, 0, 0.35, 1.15, 0.38);
      assets.push({ kind: "rock", id, x, y: h - 0.15, z, ry: rng() * Math.PI * 2, s: 0.62 + rng() * 0.48, seed: seed + 550 + i * 17 });
    });

    // Buissons sauvages en lisière
    scatter(30, 0.95, (x, z, h, n) => h > 0.28 && n[1] > 0.78, (x, z, h, n, i) => {
      const id = B.bushes[i % B.bushes.length];
      assets.push({ kind: "bush", id, x, y: h - 0.06, z, ry: rng() * Math.PI * 2, s: 0.62 + rng() * 0.36, seed: seed + 400 + i * 19 });
    });

    // Roseaux strictement au bord de l'eau
    scatter(16, 0.75, (x, z, h, n) => h > 0.03 && h < 0.30 && n[1] > 0.80, (x, z, h, n, i) => {
      assets.push({ kind: "reed", id: "buisson_fougere", x, y: h - 0.05, z, ry: rng() * Math.PI * 2, s: 0.62 + rng() * 0.26, seed: seed + 700 + i * 11 });
    });

    // 6. Texture SDF 256×256
    const landBin = new Uint8Array(SDF_RES * SDF_RES);
    const waterBin = new Uint8Array(SDF_RES * SDF_RES);
    for (let y = 0; y < SDF_RES; y++) {
      for (let x = 0; x < SDF_RES; x++) {
        const wx = -HALF + (x / (SDF_RES - 1)) * HALF * 2;
        const wz = -HALF + (y / (SDF_RES - 1)) * HALF * 2;
        const isLand = sampleH(wx, wz) > WATER_Y;
        landBin[y * SDF_RES + x] = isLand ? 1 : 0;
        waterBin[y * SDF_RES + x] = isLand ? 0 : 1;
      }
    }
    const waterDist = computeEDT(landBin, SDF_RES, SDF_RES);
    const landDist = computeEDT(waterBin, SDF_RES, SDF_RES);

    const sdfRGBA = new Uint8Array(SDF_RES * SDF_RES * 4);
    const sampleGrid = (arr, wx, wz) => {
      const fx = clamp(((wx + HALF) / (HALF * 2)) * (N - 1), 0, N - 1.001);
      const fz = clamp(((wz + HALF) / (HALF * 2)) * (N - 1), 0, N - 1.001);
      const x0 = fx | 0, z0 = fz | 0, tx = fx - x0, tz = fz - z0;
      const v00 = arr[z0 * N + x0], v10 = arr[z0 * N + x0 + 1];
      const v01 = arr[(z0 + 1) * N + x0], v11 = arr[(z0 + 1) * N + x0 + 1];
      return (v00 + (v10 - v00) * tx) * (1 - tz) + (v01 + (v11 - v01) * tx) * tz;
    };

    for (let y = 0; y < SDF_RES; y++) {
      for (let x = 0; x < SDF_RES; x++) {
        const wx = -HALF + (x / (SDF_RES - 1)) * HALF * 2;
        const wz = -HALF + (y / (SDF_RES - 1)) * HALF * 2;
        const i = y * SDF_RES + x;
        sdfRGBA[i * 4]     = Math.round(clamp(waterDist[i] / 38.0, 0, 1) * 255);
        sdfRGBA[i * 4 + 1] = Math.round(clamp(landDist[i] / 22.0, 0, 1) * 255);
        sdfRGBA[i * 4 + 2] = Math.round(clamp(sampleGrid(roadMask, wx, wz), 0, 1) * 255);
        sdfRGBA[i * 4 + 3] = Math.round(clamp(sampleGrid(aoMask, wx, wz), 0.30, 1) * 255);
      }
    }

    // 7. Maillage Terrain 96×96
    const verts = new Float32Array(N * N * 8);
    for (let iz = 0; iz < N; iz++) {
      for (let ix = 0; ix < N; ix++) {
        const [wx, wz] = idxToWorld(ix, iz);
        const wy = H[iz * N + ix];
        const [nx, ny, nz] = sampleNormal(wx, wz);
        const o = (iz * N + ix) * 8;
        verts[o] = wx; verts[o + 1] = wy; verts[o + 2] = wz;
        verts[o + 3] = nx; verts[o + 4] = ny; verts[o + 5] = nz;
        verts[o + 6] = ix / (N - 1); verts[o + 7] = iz / (N - 1);
      }
    }
    const indices = new Uint32Array((N - 1) * (N - 1) * 6);
    let p = 0;
    for (let iz = 0; iz < N - 1; iz++) {
      for (let ix = 0; ix < N - 1; ix++) {
        const a = iz * N + ix, b = a + 1, c = a + N, d = c + 1;
        indices[p++] = a; indices[p++] = c; indices[p++] = b;
        indices[p++] = b; indices[p++] = c; indices[p++] = d;
      }
    }

    // 8. 13 000 Touffes d'herbe veloutées (basses/fines + patchs de fleurs sauvages lisibles, P1.1)
    const MAX_GRASS = 13000;
    const grassTmp = new Float32Array(MAX_GRASS * 8);
    let grassCount = 0;
    for (let k = 0; k < MAX_GRASS * 2.5 && grassCount < MAX_GRASS; k++) {
      const gx2 = (rng() * 2 - 1) * HALF * 0.88;
      const gz2 = (rng() * 2 - 1) * HALF * 0.88;
      const gh = sampleH(gx2, gz2);
      if (gh < 0.30) continue;
      const gn = sampleNormal(gx2, gz2);
      if (gn[1] < 0.85) continue;
      const rm = sampleGrid(roadMask, gx2, gz2);
      if (rm > 0.22) continue;
      const patch = fbm(gx2 * 0.22, gz2 * 0.22, seed + 191, 2);
      if (patch < 0.34 && rm < 0.10) continue;
      let insideBldg = false;
      for (let a = 0; a < assets.length; a++) {
        const as = assets[a];
        if ((as.kind === "house" || as.kind === "monument") && Math.hypot(gx2 - as.x, gz2 - as.z) < (as.kind === "monument" ? 2.8 : 1.55)) {
          insideBldg = true; break;
        }
      }
      if (insideBldg) continue;
      const flowerPatch = fbm(gx2 * 0.34, gz2 * 0.34, seed + 257, 2);
      const isFlower = flowerPatch > 0.56 && rng() < 0.42;
      const o = grassCount * 8;
      grassTmp[o] = gx2; grassTmp[o + 1] = gh - 0.02; grassTmp[o + 2] = gz2;
      grassTmp[o + 3] = 0.15 + rng() * 0.16;   // hauteur veloutée 0.15–0.31 m !
      grassTmp[o + 4] = rng() * Math.PI * 2;
      grassTmp[o + 5] = 0.16 + rng() * 0.28;
      grassTmp[o + 6] = isFlower ? (0.87 + rng() * 0.13) : rng() * 0.80;
      grassTmp[o + 7] = rng() * 6.28;
      grassCount++;
    }
    const grassData = grassTmp.subarray(0, grassCount * 8);

    // 9. 90 Particules ambiantes localisées sur l'île (jamais en neige sur l'océan !)
    const PART_COUNT = 90;
    const partData = new Float32Array(PART_COUNT * 4);
    for (let i = 0; i < PART_COUNT; i++) {
      const ang = rng() * Math.PI * 2, rad = Math.sqrt(rng()) * 13.5;
      partData[i * 4]     = Math.cos(ang) * rad;
      partData[i * 4 + 1] = 1.4 + rng() * 5.2;
      partData[i * 4 + 2] = Math.sin(ang) * rad;
      partData[i * 4 + 3] = rng() * 6.28;
    }

    return {
      seed, biomeKey, biome: B, archName, H, verts, indices, sdfRGBA,
      plazaPos, plazaY, landmarkPos, landmarkY, bridge, lanterns, benches, propClusters, marketStalls, road3D, villagers, pier, assets,
      grassData, grassCount, partData, partCount: PART_COUNT,
      stats: {
        houses: houses.length,
        trees: assets.filter(a => a.kind === "tree").length,
        bushes: assets.filter(a => a.kind === "bush" || a.kind === "reed").length,
        rocks: assets.filter(a => a.kind === "rock").length,
        grass: grassCount,
        hasBridge: !!bridge
      }
    };
  }

  /* ═══════════════════════════════════════════════════════════════════════════
     Shaders WebGL2 GLSL ES 3.00 (Ciel Nuages, Shadow Map, FBO, Terrain, Eau, Herbe, Particules)
     ═══════════════════════════════════════════════════════════════════════════ */
  const QUAD_VS = `#version 300 es
  const vec2 P[3] = vec2[3](vec2(-1.,-1.), vec2(3.,-1.), vec2(-1.,3.));
  out vec2 vUv;
  void main(){ gl_Position = vec4(P[gl_VertexID], 0.9999, 1.); vUv = P[gl_VertexID] * .5 + .5; }`;

  /* ── Ciel Procédural Ghibli avec Nuages Cumulus stylisés (P1.3) ── */
  const SKY_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  uniform vec3 uSkyTop, uSkyHor, uCloudBase;
  uniform float uYaw, uPitch, uTime;
  out vec4 fragColor;

  float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1.,0.)), f.x), mix(h21(i + vec2(0.,1.)), h21(i + vec2(1.,1.)), f.x), f.y);
  }
  float fbmC(vec2 p) {
    float v = 0., a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * vnoise(p); p *= 2.04; a *= 0.5; }
    return v;
  }

  void main() {
    float elev = clamp((vUv.y - 0.35) * 1.55, 0.0, 1.0);
    vec3 sky = mix(uSkyHor, uSkyTop, pow(elev, 0.75));

    // Couronne de nuages cumulus Ghibli bien visible juste au-dessus de l'horizon (vUv.y = 0.62..0.99)
    float cloudBand = smoothstep(0.60, 0.76, vUv.y) * (1.0 - smoothstep(0.95, 1.02, vUv.y));
    vec2 cuv = vec2(vUv.x * 3.8 + uYaw * 0.75 + uTime * 0.010, (vUv.y - 0.65) * 6.5);
    float n1 = fbmC(cuv);
    float n2 = fbmC(cuv * 2.1 + vec2(3.7, 1.9));
    float cMask = smoothstep(0.45, 0.57, n1 * 0.72 + n2 * 0.28) * cloudBand * step(0.01, uSkyTop.b + uSkyHor.b);
    float shade = smoothstep(0.40, 0.66, n1 + (vUv.y - 0.72) * 0.8);
    vec3 cloudCol = mix(uCloudBase, vec3(0.99, 0.98, 0.95), shade);
    sky = mix(sky, cloudCol, cMask * 0.92);
    fragColor = vec4(sky, 1.0);
  }`;

  const SHADOW_VS = `#version 300 es
  layout(location=0) in vec3 aPos;
  uniform mat4 uLightVP, uModel;
  void main() { gl_Position = uLightVP * uModel * vec4(aPos, 1.0); }`;
  const SHADOW_FS = `#version 300 es
  precision lowp float;
  void main() {}`;

  /* ── FBO Procedural Texture Baker (0: Herbe Gouache, 1: Falaises Facettées/Stratifiées, 2: Pavés) ── */
  const BAKE_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  uniform int uMode;
  out vec4 fragColor;

  vec2 hash22(vec2 p, float per) {
    p = mod(p, per);
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453);
  }
  float vnoise(vec2 uv, float per) {
    vec2 p = uv * per, i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    float a = hash22(i, per).x, b = hash22(i + vec2(1.,0.), per).x;
    float c = hash22(i + vec2(0.,1.), per).x, d = hash22(i + vec2(1.,1.), per).x;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float fbmT(vec2 uv, float per) {
    float v = 0., a = .5;
    for (int i = 0; i < 4; i++) { v += a * vnoise(uv, per); per *= 2.; a *= .5; }
    return v;
  }
  vec3 voronoiExact(vec2 uv, float per) {
    vec2 x = uv * per, n = floor(x), f = fract(x);
    vec2 mg, mr; float md = 8.0, cid = 0.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g, per);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) { md = d; mr = r; mg = g; cid = o.x; }
    }
    float edge = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 o = hash22(n + g, per);
      vec2 r = g + o - f;
      if (dot(mr - r, mr - r) > 0.0001) edge = min(edge, dot(0.5 * (mr + r), normalize(r - mr)));
    }
    return vec3(edge, cid, sqrt(md));
  }
  float pigmentWash(vec2 uv, float per) {
    float n = fbmT(uv, per);
    float rim = smoothstep(0.38, 0.56, n) * (1.0 - smoothstep(0.56, 0.72, n));
    return n + rim * 0.24;
  }

  void main() {
    if (uMode == 0) {
      float w1 = pigmentWash(vUv, 6.0);
      float w2 = fbmT(vUv * vec2(1.0, 2.0) + vec2(0.12 * w1, 0.0), 12.0);
      vec3 vor = voronoiExact(vUv + 0.04 * vec2(w1, w2), 10.0);
      float dab = smoothstep(0.08, 0.45, vor.x) * 0.14 + (vor.y - 0.5) * 0.12;
      float val = clamp(0.86 + (w1 - 0.5) * 0.26 + (w2 - 0.5) * 0.16 + dab, 0.58, 1.18);
      float warm = clamp(0.5 + (w1 - w2) * 0.8, 0.0, 1.0);
      fragColor = vec4(val, warm, w2, 1.0);
    } else if (uMode == 1) {
      // Falaises facettées anguleuses + strates géologiques nettes (P0.3)
      float warp = fbmT(vUv, 4.0) * 0.09;
      vec3 vor = voronoiExact(vec2(vUv.x, vUv.y * 0.72) + warp * 0.45, 4.0);
      float crack = smoothstep(0.015, 0.065, vor.x);
      float sy = vUv.y + warp * 0.8;
      float bandFrac = fract(sy * 4.5);
      float ledge = smoothstep(0.0, 0.12, bandFrac);
      float edgeHi = smoothstep(0.86, 0.96, bandFrac) * (1.0 - smoothstep(0.96, 1.0, bandFrac)) + (1.0 - smoothstep(0.06, 0.14, vor.x)) * 0.35;
      float facet = 0.74 + vor.y * 0.38;
      float val = clamp(facet * (0.64 + 0.36 * crack) * (0.82 + 0.18 * ledge), 0.40, 1.22);
      fragColor = vec4(val, clamp(edgeHi, 0.0, 1.0), vor.y, 1.0);
    } else {
      vec3 vor = voronoiExact(vUv + fbmT(vUv, 8.0) * 0.022, 10.0);
      float mortar = smoothstep(0.055, 0.115, vor.x);
      float grain = fbmT(vUv, 16.0);
      float stoneVal = (0.84 + vor.y * 0.26) * (0.92 + 0.16 * grain);
      fragColor = vec4(stoneVal, mortar, vor.y, 1.0);
    }
  }`;

  /* ── Terrain Sculpté Shader : Hex Tiling + Falaises Facettées + Crête Herbe Nette + PCF 9-tap ── */
  const TERRAIN_VS = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aNorm;
  layout(location=2) in vec2 aUv;
  uniform mat4 uVP, uLightVP;
  out vec3 vWorldPos, vNorm;
  out vec2 vMapUv;
  out vec4 vShadowPos;
  void main() {
    vWorldPos = aPos;
    vNorm = normalize(aNorm);
    vMapUv = aUv;
    vShadowPos = uLightVP * vec4(aPos + vNorm * 0.07, 1.0);
    gl_Position = uVP * vec4(aPos, 1.0);
  }`;

  const TERRAIN_FS = `#version 300 es
  precision highp float;
  in vec3 vWorldPos, vNorm;
  in vec2 vMapUv;
  in vec4 vShadowPos;
  uniform sampler2D uTexGrass, uTexCliff, uTexRoad, uSdfTex, uShadowMap;
  uniform vec3 uEye, uSunDir, uClair, uSombre, uShadowTint, uFogColor;
  uniform vec3 uGrassA, uGrassB, uHighGrass, uSand, uWetSand, uCliffA, uCliffB, uRoad, uRoadEdge, uRoadMortar;
  uniform float uTime, uFogDist, uDither;
  out vec4 fragColor;

  vec2 hash2h(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
  vec4 sampleHexTiled(sampler2D samp, vec2 uv) {
    const mat2 gridToSkew = mat2(1.0, 0.0, -0.57735027, 1.15470054);
    vec2 p = gridToSkew * (uv * 3.464101615);
    vec2 i = floor(p), f = fract(p);
    vec3 w; vec2 v1, v2, v3;
    if (f.x > f.y) { v1 = i; v2 = i + vec2(1., 0.); v3 = i + vec2(1., 1.); w = vec3(1. - f.x, f.x - f.y, f.y); }
    else           { v1 = i; v2 = i + vec2(0., 1.); v3 = i + vec2(1., 1.); w = vec3(1. - f.y, f.y - f.x, f.x); }
    vec2 dx = dFdx(uv), dy = dFdy(uv);
    vec4 s1 = textureGrad(samp, uv + hash2h(v1), dx, dy);
    vec4 s2 = textureGrad(samp, uv + hash2h(v2), dx, dy);
    vec4 s3 = textureGrad(samp, uv + hash2h(v3), dx, dy);
    w = pow(w, vec3(4.0));
    w /= (w.x + w.y + w.z);
    return s1 * w.x + s2 * w.y + s3 * w.z;
  }

  float bayer4(vec2 p) {
    ivec2 i = ivec2(p) & 3;
    int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
    return (float(m[i.y * 4 + i.x]) + 0.5) / 16.0 - 0.5;
  }
  float macroNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    float a = hash2h(i).x, b = hash2h(i + vec2(1.,0.)).x;
    float c = hash2h(i + vec2(0.,1.)).x, d = hash2h(i + vec2(1.,1.)).x;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  // PCF 9-tap (3×3) sur Shadow Map 2048² (P1.2)
  float sampleShadow9(vec4 sp) {
    vec3 proj = sp.xyz / sp.w * 0.5 + 0.5;
    if (proj.x < 0.01 || proj.x > 0.99 || proj.y < 0.01 || proj.y > 0.99 || proj.z > 0.995) return 1.0;
    float bias = 0.0018;
    vec2 texel = vec2(1.0 / 2048.0);
    float s = 0.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        float d = texture(uShadowMap, proj.xy + vec2(float(x), float(y)) * texel * 1.25).r;
        s += (proj.z - bias <= d) ? 1.0 : 0.0;
      }
    }
    return s / 9.0;
  }

  void main() {
    vec3 N = normalize(vNorm);
    vec4 sdf = texture(uSdfTex, vMapUv);
    float landDist = sdf.g;
    float roadMask = sdf.b;
    float contactAO = sdf.a;

    vec2 uvGrass = vWorldPos.xz * 0.12;
    vec2 uvRoad  = vWorldPos.xz * 0.30;
    vec4 gTex = sampleHexTiled(uTexGrass, uvGrass);
    vec4 rTex = sampleHexTiled(uTexRoad, uvRoad);

    // Triplanar falaises facettées + perturbation normale anguleuse (P0.3)
    vec3 blendW = pow(abs(N), vec3(4.0));
    blendW /= (blendW.x + blendW.y + blendW.z + 0.001);
    vec4 cX = texture(uTexCliff, vWorldPos.zy * vec2(0.15, 0.20));
    vec4 cZ = texture(uTexCliff, vWorldPos.xy * vec2(0.15, 0.20));
    vec4 cTex = cX * (blendW.x / (blendW.x + blendW.z + 0.001)) + cZ * (blendW.z / (blendW.x + blendW.z + 0.001));

    float mVar = macroNoise(vWorldPos.xz * 0.13) * 0.65 + macroNoise(vWorldPos.xz * 0.31) * 0.35;
    vec3 grassCol = mix(uGrassB, uGrassA, smoothstep(0.28, 0.72, mVar));
    grassCol = mix(grassCol, uHighGrass, smoothstep(1.25, 3.0, vWorldPos.y) * 0.55);
    grassCol *= gTex.r * mix(vec3(0.95, 1.0, 1.04), vec3(1.06, 1.02, 0.93), gTex.g);

    float sandFactor = 1.0 - smoothstep(0.12, 0.44, vWorldPos.y);
    float wavePhase = 0.5 + 0.5 * sin(uTime * 1.9 - 0.8);
    float wetBand = (1.0 - smoothstep(0.0, 0.14 + 0.05 * wavePhase, landDist)) * smoothstep(-0.3, 0.05, vWorldPos.y + 0.25);
    vec3 sandCol = mix(uSand, uWetSand, wetBand * 0.85) * (0.92 + 0.14 * gTex.b);

    vec3 col = mix(grassCol, sandCol, sandFactor);

    // Route & Place pavée nette (coupée proprement sur les falaises verticales, préservée sur les rampes douces)
    float edgeNoise = (macroNoise(vWorldPos.xz * 1.45) - 0.5) * 0.22;
    float rVal = roadMask + edgeNoise;
    float roadSlopeOk = smoothstep(0.60, 0.73, N.y);
    float dirtRim = smoothstep(0.22, 0.36, rVal) * smoothstep(0.04, 0.20, vWorldPos.y) * roadSlopeOk;
    float cobbleBlend = smoothstep(0.38, 0.54, rVal) * smoothstep(0.04, 0.20, vWorldPos.y) * roadSlopeOk;
    vec3 cobbleCol = mix(uRoadMortar, uRoad * rTex.r, rTex.g);
    col = mix(col, uRoadEdge * (0.90 + 0.18 * gTex.b), dirtRim * 0.85);
    col = mix(col, cobbleCol, cobbleBlend);

    // Crête d'herbe nette (« turf lip ») + préserve la montée pavée vers le monument
    float cliffNoise = (macroNoise(vWorldPos.xz * 0.90) - 0.5) * 0.07;
    float flatness = smoothstep(0.75, 0.82, N.y + cliffNoise);
    float keepRoad = max(flatness, cobbleBlend * smoothstep(0.62, 0.74, N.y));
    float overhangAO = 1.0 - 0.26 * smoothstep(0.64, 0.75, N.y + cliffNoise) * (1.0 - keepRoad);
    vec3 cliffCol = (mix(uCliffB, uCliffA, smoothstep(0.18, 0.85, cTex.b)) * cTex.r + vec3(0.14, 0.12, 0.10) * cTex.g) * overhangAO;
    col = mix(cliffCol, col, keepRoad);

    // Normale facettée sur les pentes rocheuses pour accrocher la lumière sèchement
    vec3 cliffBump = normalize(vec3((cX.r - 0.82) * 1.5, (cTex.b - 0.5) * 0.9, (cZ.r - 0.82) * 1.5));
    vec3 Nlit = normalize(mix(normalize(N + cliffBump * 0.55), N, keepRoad));

    float ndl = dot(Nlit, normalize(uSunDir)) * 0.5 + 0.5;
    float toonBand = mix(smoothstep(0.18, 0.90, ndl), floor(ndl * 4.0 + 0.5) / 4.0, 0.30);
    float light = toonBand * 0.82 + max(0.0, Nlit.y) * 0.18;
    float shadow = sampleShadow9(vShadowPos);
    float subDark = smoothstep(-1.3, 0.05, vWorldPos.y);

    col *= mix(uSombre, uClair, light) * mix(0.58, 1.0, subDark);
    col *= mix(uShadowTint, vec3(1.0), shadow);
    col *= mix(vec3(0.56, 0.55, 0.70), vec3(1.0), contactAO);

    float camDist = length(uEye - vWorldPos);
    float fogF = smoothstep(uFogDist * 0.80, uFogDist * 2.05, camDist);
    col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));

    if (uDither > 0.01) {
      col = floor(clamp(col, 0.0, 1.0) * 31.0 + 0.5 + bayer4(gl_FragCoord.xy) * uDither) / 31.0;
    }
    fragColor = vec4(col, 1.0);
  }`;

  /* ── Eau Stylisée SDF Exact (Crêtes Wind Waker fines + AO de berge + Écume EDT) ── */
  const WATER_VS = `#version 300 es
  layout(location=0) in vec2 aXZ;
  uniform mat4 uVP;
  uniform float uWaterY;
  out vec3 vWorldPos;
  void main() {
    vWorldPos = vec3(aXZ.x, uWaterY, aXZ.y);
    gl_Position = uVP * vec4(vWorldPos, 1.0);
  }`;

  const WATER_FS = `#version 300 es
  precision highp float;
  in vec3 vWorldPos;
  uniform sampler2D uSdfTex;
  uniform vec3 uEye, uSunDir, uFogColor;
  uniform vec3 uDeep, uMid, uShallow, uCoast;
  uniform float uTime, uHalf, uFogDist, uDither;
  out vec4 fragColor;

  vec2 hash2w(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    float a = hash2w(i).x, b = hash2w(i + vec2(1.,0.)).x;
    float c = hash2w(i + vec2(0.,1.)).x, d = hash2w(i + vec2(1.,1.)).x;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  float voronoiCaustic(vec2 p) {
    vec2 n = floor(p), f = fract(p);
    float d1 = 8.0, d2 = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash2w(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
    }
    return smoothstep(0.16, 0.02, sqrt(d2) - sqrt(d1));
  }
  float bayer4(vec2 p) {
    ivec2 i = ivec2(p) & 3;
    int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
    return (float(m[i.y * 4 + i.x]) + 0.5) / 16.0 - 0.5;
  }

  void main() {
    vec2 mapUv = (vWorldPos.xz + uHalf) / (uHalf * 2.0);
    float inBounds = step(0.005, mapUv.x) * step(mapUv.x, 0.995) * step(0.005, mapUv.y) * step(mapUv.y, 0.995);
    float rawD = inBounds > 0.5 ? texture(uSdfTex, clamp(mapUv, 0.0, 1.0)).r : 1.0;

    float wobble = (vnoise(vWorldPos.xz * 0.45 + uTime * 0.25) - 0.5) * 0.026;
    float d = clamp(rawD + wobble * (1.0 - smoothstep(0.45, 0.85, rawD)), 0.0, 1.0);

    vec3 col = uDeep;
    col = mix(col, uMid, smoothstep(0.75, 0.36, d));
    col = mix(col, uShallow, smoothstep(0.38, 0.14, d));
    col = mix(col, uCoast, smoothstep(0.14, 0.025, d));

    // AO de berge sur l'eau (ancre les falaises dans la rivière, P1.3)
    col *= mix(0.78, 1.0, smoothstep(0.0, 0.08, d));

    // Caustiques Voronoi animées
    float c1 = voronoiCaustic(vWorldPos.xz * 0.62 + vec2(uTime * 0.22, uTime * 0.16));
    float c2 = voronoiCaustic(vWorldPos.xz * 0.76 - vec2(uTime * 0.15, -uTime * 0.20));
    float caust = (c1 * 0.55 + c2 * 0.45) * smoothstep(0.42, 0.04, d);
    col += vec3(0.11, 0.15, 0.14) * caust;

    // Anneaux concentriques de vagues côtières EDT
    float waveT = mod(d * 32.0 + uTime * 2.0, 6.2);
    float waveBand = (1.0 - smoothstep(0.0, 0.90, waveT)) * smoothstep(0.55, 0.06, d) * smoothstep(0.02, 0.07, d);
    col = mix(col, vec3(0.92, 0.97, 0.99), waveBand * 0.56);

    // Crêtes de vagues fines style Wind Waker sur le large (P1.3)
    float openSea = smoothstep(0.32, 0.72, d);
    float crest = smoothstep(0.79, 0.87, vnoise(vWorldPos.xz * vec2(0.34, 0.76) + vec2(uTime * 0.24, 0.0)));
    col = mix(col, uMid * 1.38 + vec3(0.12), crest * openSea * 0.52);

    // Écume pulsante sur berges & côte
    float foamPulse = 0.046 + 0.014 * sin(uTime * 2.2 + vWorldPos.x * 0.5 + vWorldPos.z * 0.4);
    float foamEdge = (1.0 - smoothstep(foamPulse * 0.50, foamPulse, d)) * step(0.001, rawD + 0.01);
    col = mix(col, vec3(0.96, 0.99, 1.0), foamEdge * 0.92);

    vec3 V = normalize(uEye - vWorldPos);
    vec3 H = normalize(V + normalize(uSunDir));
    float rip = vnoise(vWorldPos.xz * 1.15 + vec2(uTime * 0.35, -uTime * 0.22));
    float spec = smoothstep(0.95, 0.992, dot(normalize(vec3((rip - 0.5) * 0.22, 1.0, (rip - 0.5) * 0.22)), H));
    col += vec3(0.96, 0.96, 0.88) * spec * 0.38;

    float alpha = mix(0.74, 0.95, smoothstep(0.02, 0.22, d));
    alpha = max(alpha, foamEdge * 0.95);

    float camDist = length(uEye - vWorldPos);
    float fogF = smoothstep(uFogDist * 0.78, uFogDist * 1.98, camDist);
    col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));
    alpha = mix(alpha, 1.0, clamp(fogF, 0.0, 1.0));

    if (uDither > 0.01) {
      col = floor(clamp(col, 0.0, 1.0) * 31.0 + 0.5 + bayer4(gl_FragCoord.xy) * uDither) / 31.0;
    }
    fragColor = vec4(col, alpha);
  }`;

  /* ── Herbe Veloutée en Touffes (basses/fines + corolles de fleurs + PCF 4-tap, P1.1 & P1.2) ── */
  const GRASS_VS = `#version 300 es
  layout(location=0) in vec4 aBlade;
  layout(location=1) in vec4 aInstA;
  layout(location=2) in vec4 aInstB;
  uniform mat4 uVP, uLightVP;
  uniform vec3 uEye;
  uniform float uTime, uHalf;
  out float vT, vColVar;
  out vec3 vWorldPos, vNorm;
  out vec2 vMapUv;
  out vec4 vShadowPos;

  void main() {
    vec3 basePos = aInstA.xyz;
    float camDist = length(uEye - basePos);
    float distFade = 1.0 - smoothstep(36.0, 58.0, camDist);
    float h = aInstA.w * distFade;
    float t = aBlade.y;
    float width = (1.0 - t * 0.78) * 0.095 * distFade;
    // Élargit légèrement le bout en corolle de fleur quand c'est une fleur sauvage !
    if (aInstB.z > 0.86 && t > 0.52) width *= 1.65;

    float ang = aInstB.x + aBlade.z;
    float wind = sin(uTime * 2.1 + basePos.x * 0.42 + basePos.z * 0.36 + aInstB.w) * 0.13;
    float bend = (aInstB.y + wind) * t * t;

    float c = cos(ang), s = sin(ang);
    vec3 local = vec3(aBlade.x * width, t * h, aBlade.w * 0.06 + bend * h * 1.35);
    vec3 world = basePos + vec3(local.x * c - local.z * s, local.y, local.x * s + local.z * c);

    vT = t;
    vColVar = aInstB.z;
    vWorldPos = world;
    vMapUv = (basePos.xz + uHalf) / (uHalf * 2.0);
    vNorm = normalize(vec3(-s * 0.35, 0.94, c * 0.35));
    vShadowPos = uLightVP * vec4(basePos + vec3(0.0, 0.10, 0.0), 1.0);
    gl_Position = uVP * vec4(world, 1.0);
  }`;

  const GRASS_FS = `#version 300 es
  precision highp float;
  in float vT, vColVar;
  in vec3 vWorldPos, vNorm;
  in vec2 vMapUv;
  in vec4 vShadowPos;
  uniform sampler2D uSdfTex, uShadowMap;
  uniform vec3 uEye, uSunDir, uClair, uSombre, uShadowTint, uFogColor, uGrassA, uGrassB, uHighGrass, uFlowerA, uFlowerB;
  uniform float uFogDist;
  out vec4 fragColor;

  vec2 hash2g(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
  float macroNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    float a = hash2g(i).x, b = hash2g(i + vec2(1.,0.)).x;
    float c = hash2g(i + vec2(0.,1.)).x, d = hash2g(i + vec2(1.,1.)).x;
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    float contactAO = texture(uSdfTex, clamp(vMapUv, 0.0, 1.0)).a;
    float mVar = macroNoise(vWorldPos.xz * 0.13) * 0.65 + macroNoise(vWorldPos.xz * 0.31) * 0.35;
    vec3 groundCol = mix(uGrassB, uGrassA, smoothstep(0.28, 0.72, mVar));
    groundCol = mix(groundCol, uHighGrass, smoothstep(1.25, 3.0, vWorldPos.y) * 0.55);

    vec3 tipCol = mix(groundCol * 1.16, uHighGrass * 1.14, 0.45);
    if (vColVar > 0.86 && vT > 0.54) {
      vec3 fl = vColVar > 0.93 ? uFlowerA : uFlowerB;
      tipCol = mix(tipCol, fl, smoothstep(0.54, 0.76, vT));
    }
    vec3 col = mix(groundCol * 0.94, tipCol, smoothstep(0.0, 0.90, vT));

    vec3 L = normalize(uSunDir);
    float ndl = abs(dot(normalize(vNorm), L)) * 0.55 + 0.45;
    float light = mix(0.62, 1.08, ndl) * mix(0.82, 1.08, vT);
    col *= mix(uSombre, uClair, clamp(light, 0.0, 1.0));

    // PCF 4-tap sur l'herbe (P1.2)
    vec3 proj = vShadowPos.xyz / vShadowPos.w * 0.5 + 0.5;
    float shadow = 1.0;
    if (proj.x > 0.01 && proj.x < 0.99 && proj.y > 0.01 && proj.y < 0.99 && proj.z < 0.995) {
      vec2 t = vec2(1.0 / 2048.0) * 1.3;
      float s = 0.0;
      s += (proj.z - 0.0024 <= texture(uShadowMap, proj.xy + vec2(-t.x, -t.y)).r) ? 1.0 : 0.0;
      s += (proj.z - 0.0024 <= texture(uShadowMap, proj.xy + vec2( t.x, -t.y)).r) ? 1.0 : 0.0;
      s += (proj.z - 0.0024 <= texture(uShadowMap, proj.xy + vec2(-t.x,  t.y)).r) ? 1.0 : 0.0;
      s += (proj.z - 0.0024 <= texture(uShadowMap, proj.xy + vec2( t.x,  t.y)).r) ? 1.0 : 0.0;
      shadow = s * 0.25;
    }
    col *= mix(uShadowTint, vec3(1.0), shadow);
    col *= mix(vec3(0.56, 0.55, 0.70), vec3(1.0), contactAO);

    float camDist = length(uEye - vWorldPos);
    float fogF = smoothstep(uFogDist * 0.80, uFogDist * 2.05, camDist);
    col = mix(col, uFogColor, clamp(fogF, 0.0, 1.0));
    fragColor = vec4(col, 1.0);
  }`;

  /* ── Particules Ambiantes GPU calibrées (fines, douces, zéro boule bokeh près de la caméra) ── */
  const PART_VS = `#version 300 es
  layout(location=0) in vec2 aCorner;
  layout(location=1) in vec4 aPart;
  uniform mat4 uVP;
  uniform vec3 uEye, uRight, uUp;
  uniform float uTime;
  out vec2 vUv;
  out float vFade;
  void main() {
    float ph = aPart.w;
    float y = mod(aPart.y - uTime * 0.30 + ph, 5.2) + 0.9;
    vec3 pos = vec3(
      aPart.x + sin(uTime * 0.7 + ph) * 1.2,
      y,
      aPart.z + cos(uTime * 0.6 + ph * 1.3) * 1.2
    );
    float camDist = length(uEye - pos);
    // Atténue les particules trop proches de la caméra + taille fine constante
    vFade = smoothstep(5.5, 11.5, camDist) * (1.0 - smoothstep(32.0, 46.0, camDist));
    float sz = (0.042 + 0.014 * sin(ph * 3.0)) * clamp(camDist / 22.0, 0.45, 1.15);
    vec3 world = pos + uRight * aCorner.x * sz + uUp * aCorner.y * sz;
    vUv = aCorner * 0.5 + 0.5;
    gl_Position = uVP * vec4(world, 1.0);
  }`;
  const PART_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  in float vFade;
  uniform vec3 uPartCol;
  uniform float uPartAlpha;
  out vec4 fragColor;
  void main() {
    float d = length(vUv - 0.5);
    if (d > 0.48 || vFade < 0.02) discard;
    fragColor = vec4(uPartCol, smoothstep(0.48, 0.14, d) * uPartAlpha * vFade);
  }`;

  /* ── Post-Process CRT Phosphor Dot-Matrix + Soft Bloom (style crt-ui-reference.mp4, fond noir) ── */
  const CRT_VS = `#version 300 es
  const vec2 P[3] = vec2[3](vec2(-1.,-1.), vec2(3.,-1.), vec2(-1.,3.));
  out vec2 vUv;
  void main() { gl_Position = vec4(P[gl_VertexID], 0.0, 1.0); vUv = P[gl_VertexID] * 0.5 + 0.5; }`;

  const CRT_FS = `#version 300 es
  precision highp float;
  in vec2 vUv;
  uniform sampler2D uScreen;
  uniform vec2 uRes;
  out vec4 fragColor;

  void main() {
    float cell = 5.0; // Taille d'un point phosphore CRT (grille nette + halo)
    vec2 px = vUv * uRes;
    vec2 cellIdx = floor(px / cell);
    vec2 cellCenter = (cellIdx + 0.5) * cell / uRes;
    vec2 local = fract(px / cell) - 0.5; // [-0.5 .. +0.5]

    // Échantillon de la cellule + léger boost saturation phosphore
    vec3 col = texture(uScreen, cellCenter).rgb;
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(lum), col, 1.28) * 1.12;

    // Masque phosphore en point arrondi + micro-grille subpixel RGB (comme la ref CRT)
    float r = length(local * vec2(1.05, 1.05));
    float dotMask = smoothstep(0.49, 0.24, r);
    // Subtile séparation triade RGB à l'intérieur du point phosphore
    vec3 triad = vec3(
      0.86 + 0.22 * smoothstep(0.32, 0.0, abs(local.x + 0.16)),
      0.88 + 0.20 * smoothstep(0.32, 0.0, abs(local.x)),
      0.86 + 0.22 * smoothstep(0.32, 0.0, abs(local.x - 0.16))
    );
    vec3 phosphor = col * triad * dotMask;

    // Bloom doux lumineux (9 taps autour de la cellule, recrée le halo néon sur fond noir)
    vec2 stepUv = (cell * 1.45) / uRes;
    vec3 bloom = vec3(0.0);
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec3 s = texture(uScreen, cellCenter + vec2(float(x), float(y)) * stepUv).rgb;
        float w = (x == 0 && y == 0) ? 0.26 : (abs(x) + abs(y) == 1 ? 0.12 : 0.065);
        bloom += s * w;
      }
    }
    float bLum = dot(bloom, vec3(0.299, 0.587, 0.114));
    bloom = mix(vec3(bLum), bloom, 1.35) * smoothstep(0.04, 0.55, bLum);

    // Léger vignettage CRT sur fond noir pur
    vec2 vc = vUv - 0.5;
    float vig = 1.0 - dot(vc, vc) * 0.55;
    vec3 outCol = (phosphor * 1.08 + bloom * 0.42) * vig;
    fragColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
  }`;

  /* ═══════════════════════════════════════════════════════════════════════════
     Renderer WebGL2 V2.2
     ═══════════════════════════════════════════════════════════════════════════ */
  function createRenderer(gl) {
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error("Shader error: " + gl.getShaderInfoLog(sh));
      return sh;
    };
    const link = (vs, fs) => {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("Link error: " + gl.getProgramInfoLog(p));
      const locs = {};
      return { p, u: n => (n in locs ? locs[n] : (locs[n] = gl.getUniformLocation(p, n))) };
    };

    const progSky = link(QUAD_VS, SKY_FS);
    const progBake = link(QUAD_VS, BAKE_FS);
    const progShadow = link(SHADOW_VS, SHADOW_FS);
    const progTerrain = link(TERRAIN_VS, TERRAIN_FS);
    const progWater = link(WATER_VS, WATER_FS);
    const progGrass = link(GRASS_VS, GRASS_FS);
    const progPart = link(PART_VS, PART_FS);
    const progCrt = link(CRT_VS, CRT_FS);

    const screenTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, screenTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const bakeTile = mode => {
      const S = 256;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.viewport(0, 0, S, S);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
      gl.useProgram(progBake.p);
      gl.uniform1i(progBake.u("uMode"), mode);
      gl.bindVertexArray(null);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(fbo);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.generateMipmap(gl.TEXTURE_2D);
      return tex;
    };
    const texGrass = bakeTile(0);
    const texCliff = bakeTile(1);
    const texRoad = bakeTile(2);

    // Shadow Map 2048×2048 (P1.2)
    const SH_RES = 2048;
    const shadowTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SH_RES, SH_RES, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const shadowFbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const shadowVaoCache = new WeakMap();
    const getShadowVao = mod => {
      let v = shadowVaoCache.get(mod);
      if (v) return v;
      v = gl.createVertexArray();
      gl.bindVertexArray(v);
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, mod.d, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 64, 0);
      shadowVaoCache.set(mod, v);
      return v;
    };

    const waterVao = gl.createVertexArray();
    gl.bindVertexArray(waterVao);
    const waterBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, waterBuf);
    const W = 160;
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-W,-W, W,-W, W,W, -W,-W, W,W, -W,W]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const tuftData = [];
    for (const [ang, rad] of [[0.0, 0.0], [2.094, 0.8], [4.188, 0.8]]) {
      const tris = [
        [-0.50, 0.00], [0.50, 0.00], [-0.34, 0.48],
        [ 0.50, 0.00], [0.34, 0.48], [-0.34, 0.48],
        [-0.34, 0.48], [0.34, 0.48], [ 0.00, 1.00]
      ];
      for (const [bx, by] of tris) tuftData.push(bx, by, ang, rad);
    }
    const tuftVertCount = tuftData.length / 4;
    const tuftBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tuftBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tuftData), gl.STATIC_DRAW);

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, 1,1, -1,-1, 1,1, -1,1]), gl.STATIC_DRAW);

    let terrainVao = null, terrainVbo = null, terrainIbo = null, terrainIdxCount = 0;
    let sdfTex = null;
    let grassVao = null, grassInstBuf = null, grassCount = 0;
    let partVao = null, partInstBuf = null, partCount = 0;
    const ID4 = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);

    function uploadWorld(world) {
      if (!terrainVao) {
        terrainVao = gl.createVertexArray();
        terrainVbo = gl.createBuffer();
        terrainIbo = gl.createBuffer();
      }
      gl.bindVertexArray(terrainVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, terrainVbo);
      gl.bufferData(gl.ARRAY_BUFFER, world.verts, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, terrainIbo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, world.indices, gl.STATIC_DRAW);
      terrainIdxCount = world.indices.length;

      if (!sdfTex) sdfTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, sdfTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, SDF_RES, SDF_RES, 0, gl.RGBA, gl.UNSIGNED_BYTE, world.sdfRGBA);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      if (!grassVao) { grassVao = gl.createVertexArray(); grassInstBuf = gl.createBuffer(); }
      gl.bindVertexArray(grassVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, tuftBuf);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, grassInstBuf);
      gl.bufferData(gl.ARRAY_BUFFER, world.grassData, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
      gl.vertexAttribDivisor(2, 1);
      grassCount = world.grassCount;

      if (!partVao) { partVao = gl.createVertexArray(); partInstBuf = gl.createBuffer(); }
      gl.bindVertexArray(partVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, partInstBuf);
      gl.bufferData(gl.ARRAY_BUFFER, world.partData, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(1, 1);
      partCount = world.partCount;
      gl.bindVertexArray(null);
    }

    function render(world, cam, opts, dsPieces) {
      if (!terrainVao || !sdfTex) return;
      const B = world.biome;
      const A = AMBIANCES[opts.ambiance] || AMBIANCES.jour;
      const isCrt = !!opts.crt;
      // En mode CRT fond noir : le brouillard fond doucement vers le noir pur (#000) !
      const fogColor = isCrt ? [0.0, 0.0, 0.0] : [B.fog[0] * A.fogTint[0], B.fog[1] * A.fogTint[1], B.fog[2] * A.fogTint[2]];
      const fogDist = isCrt ? 46.0 : A.fogDist;

      // 0. Passe Shadow Map 2048² (Assets DS + Terrain auto-ombré !)
      const sunPos = [cam.sun[0] * 38, cam.sun[1] * 38, cam.sun[2] * 38];
      const lightVP = DS.V.mul(orthoMat(-24, 24, -24, 24, 4, 82), DS.V.look(sunPos, [0, 0.5, 0]));
      const prevVp = gl.getParameter(gl.VIEWPORT);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo);
      gl.viewport(0, 0, SH_RES, SH_RES);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(progShadow.p);
      gl.uniformMatrix4fv(progShadow.u("uLightVP"), false, lightVP);

      // Terrain dans la Shadow Map (FRONT culling pour éviter l'acné tout en ombrant les gorges!)
      gl.cullFace(gl.FRONT);
      gl.uniformMatrix4fv(progShadow.u("uModel"), false, ID4);
      gl.bindVertexArray(terrainVao);
      gl.drawElements(gl.TRIANGLES, terrainIdxCount, gl.UNSIGNED_INT, 0);

      // Assets DS dans la Shadow Map
      gl.cullFace(gl.BACK);
      if (dsPieces) {
        for (let i = 0; i < dsPieces.length; i++) {
          const pc = dsPieces[i];
          if (!pc.m || !pc.m.d) continue;
          const pose = pc.pose ? pc.pose(null, cam.t) : {};
          gl.uniformMatrix4fv(progShadow.u("uModel"), false, pose.W || DS.V.pose(pose));
          gl.bindVertexArray(getShadowVao(pc.m));
          gl.drawArrays(gl.TRIANGLES, 0, pc.m.n);
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(prevVp[0], prevVp[1], prevVp[2], prevVp[3]);

      // 1. Terrain sculpté
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.disable(gl.BLEND);

      gl.useProgram(progTerrain.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texGrass);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texCliff);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, texRoad);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, sdfTex);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, shadowTex);
      gl.uniform1i(progTerrain.u("uTexGrass"), 0);
      gl.uniform1i(progTerrain.u("uTexCliff"), 1);
      gl.uniform1i(progTerrain.u("uTexRoad"), 2);
      gl.uniform1i(progTerrain.u("uSdfTex"), 3);
      gl.uniform1i(progTerrain.u("uShadowMap"), 4);
      gl.uniformMatrix4fv(progTerrain.u("uVP"), false, cam.VP);
      gl.uniformMatrix4fv(progTerrain.u("uLightVP"), false, lightVP);
      gl.uniform3fv(progTerrain.u("uEye"), cam.eye);
      gl.uniform3fv(progTerrain.u("uSunDir"), cam.sun);
      gl.uniform3fv(progTerrain.u("uClair"), A.clair);
      gl.uniform3fv(progTerrain.u("uSombre"), A.sombre);
      gl.uniform3fv(progTerrain.u("uShadowTint"), A.shadowTint);
      gl.uniform3fv(progTerrain.u("uFogColor"), fogColor);
      gl.uniform3fv(progTerrain.u("uGrassA"), B.grassA);
      gl.uniform3fv(progTerrain.u("uGrassB"), B.grassB);
      gl.uniform3fv(progTerrain.u("uHighGrass"), B.highGrass);
      gl.uniform3fv(progTerrain.u("uSand"), B.sand);
      gl.uniform3fv(progTerrain.u("uWetSand"), B.wetSand);
      gl.uniform3fv(progTerrain.u("uCliffA"), B.cliffA);
      gl.uniform3fv(progTerrain.u("uCliffB"), B.cliffB);
      gl.uniform3fv(progTerrain.u("uRoad"), B.road);
      gl.uniform3fv(progTerrain.u("uRoadEdge"), B.roadEdge);
      gl.uniform3fv(progTerrain.u("uRoadMortar"), B.roadMortar);
      gl.uniform1f(progTerrain.u("uTime"), cam.t);
      gl.uniform1f(progTerrain.u("uFogDist"), fogDist);
      gl.uniform1f(progTerrain.u("uDither"), opts.dither ? 0.35 : 0.0);
      gl.bindVertexArray(terrainVao);
      gl.drawElements(gl.TRIANGLES, terrainIdxCount, gl.UNSIGNED_INT, 0);

      // 2. Touffes d'herbe veloutées + Fleurs sauvages
      if (opts.grass && grassCount > 0) {
        gl.disable(gl.CULL_FACE);
        gl.useProgram(progGrass.p);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sdfTex);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shadowTex);
        gl.uniform1i(progGrass.u("uSdfTex"), 0);
        gl.uniform1i(progGrass.u("uShadowMap"), 1);
        gl.uniformMatrix4fv(progGrass.u("uVP"), false, cam.VP);
        gl.uniformMatrix4fv(progGrass.u("uLightVP"), false, lightVP);
        gl.uniform3fv(progGrass.u("uEye"), cam.eye);
        gl.uniform3fv(progGrass.u("uSunDir"), cam.sun);
        gl.uniform3fv(progGrass.u("uClair"), A.clair);
        gl.uniform3fv(progGrass.u("uSombre"), A.sombre);
        gl.uniform3fv(progGrass.u("uShadowTint"), A.shadowTint);
        gl.uniform3fv(progGrass.u("uFogColor"), fogColor);
        gl.uniform3fv(progGrass.u("uGrassA"), B.grassA);
        gl.uniform3fv(progGrass.u("uGrassB"), B.grassB);
        gl.uniform3fv(progGrass.u("uHighGrass"), B.highGrass);
        gl.uniform3fv(progGrass.u("uFlowerA"), B.flowerA);
        gl.uniform3fv(progGrass.u("uFlowerB"), B.flowerB);
        gl.uniform1f(progGrass.u("uTime"), cam.t);
        gl.uniform1f(progGrass.u("uHalf"), HALF);
        gl.uniform1f(progGrass.u("uFogDist"), fogDist);
        gl.bindVertexArray(grassVao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, tuftVertCount, grassCount);
      }

      // 3. Ciel procédural Ghibli (en mode CRT : fond noir pur #000000 !)
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.depthMask(false);
      gl.useProgram(progSky.p);
      if (isCrt) {
        gl.uniform3f(progSky.u("uSkyTop"), 0.0, 0.0, 0.0);
        gl.uniform3f(progSky.u("uSkyHor"), 0.0, 0.0, 0.0);
        gl.uniform3f(progSky.u("uCloudBase"), 0.0, 0.0, 0.0);
        gl.uniform1f(progSky.u("uYaw"), 0.0);
        gl.uniform1f(progSky.u("uPitch"), 0.0);
        gl.uniform1f(progSky.u("uTime"), 0.0);
      } else {
        gl.uniform3f(progSky.u("uSkyTop"), B.skyTop[0] * A.skyMul[0], B.skyTop[1] * A.skyMul[1], B.skyTop[2] * A.skyMul[2]);
        gl.uniform3f(progSky.u("uSkyHor"), B.skyHor[0] * A.skyMul[0], B.skyHor[1] * A.skyMul[1], B.skyHor[2] * A.skyMul[2]);
        gl.uniform3f(progSky.u("uCloudBase"), B.cloudBase[0] * A.skyMul[0], B.cloudBase[1] * A.skyMul[1], B.cloudBase[2] * A.skyMul[2]);
        gl.uniform1f(progSky.u("uYaw"), cam.yaw || 0);
        gl.uniform1f(progSky.u("uPitch"), cam.pitch || 0.5);
        gl.uniform1f(progSky.u("uTime"), cam.t);
      }
      gl.bindVertexArray(null);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 4. Eau stylisée SDF
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(progWater.p);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sdfTex);
      gl.uniform1i(progWater.u("uSdfTex"), 0);
      gl.uniformMatrix4fv(progWater.u("uVP"), false, cam.VP);
      gl.uniform1f(progWater.u("uWaterY"), WATER_Y);
      gl.uniform3fv(progWater.u("uEye"), cam.eye);
      gl.uniform3fv(progWater.u("uSunDir"), cam.sun);
      gl.uniform3fv(progWater.u("uFogColor"), fogColor);
      gl.uniform3fv(progWater.u("uDeep"), B.waterDeep);
      gl.uniform3fv(progWater.u("uMid"), B.waterMid);
      gl.uniform3fv(progWater.u("uShallow"), B.waterShallow);
      gl.uniform3fv(progWater.u("uCoast"), B.waterCoast);
      gl.uniform1f(progWater.u("uTime"), cam.t);
      gl.uniform1f(progWater.u("uHalf"), HALF);
      gl.uniform1f(progWater.u("uFogDist"), fogDist);
      gl.uniform1f(progWater.u("uDither"), opts.dither ? 0.35 : 0.0);
      gl.bindVertexArray(waterVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // 5. Particules ambiantes (pétales sakura / pollen doré subtil)
      if (partCount > 0) {
        gl.useProgram(progPart.p);
        gl.uniformMatrix4fv(progPart.u("uVP"), false, cam.VP);
        gl.uniform3fv(progPart.u("uEye"), cam.eye);
        gl.uniform3fv(progPart.u("uRight"), cam.right);
        gl.uniform3fv(progPart.u("uUp"), cam.up);
        gl.uniform3fv(progPart.u("uPartCol"), B.particleCol);
        gl.uniform1f(progPart.u("uPartAlpha"), world.biomeKey === "sakura" ? 0.78 : 0.42);
        gl.uniform1f(progPart.u("uTime"), cam.t);
        gl.bindVertexArray(partVao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, partCount);
      }

      // 6. Passe Post-Process CRT Phosphor Dot-Matrix + Bloom (mode CRT fond noir)
      if (isCrt) {
        const vp = gl.getParameter(gl.VIEWPORT);
        const w = vp[2], h = vp[3];
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        gl.disable(gl.CULL_FACE);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, screenTex);
        gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, w, h, 0);
        gl.useProgram(progCrt.p);
        gl.uniform1i(progCrt.u("uScreen"), 0);
        gl.uniform2f(progCrt.u("uRes"), w, h);
        gl.bindVertexArray(null);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.enable(gl.DEPTH_TEST);
      }

      gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE);
      gl.bindVertexArray(null);
    }

    return { uploadWorld, render };
  }

  function drawMinimap(cv, world) {
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    const img = ctx.createImageData(W, H);
    const B = world.biome;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const sx = Math.floor((x / W) * SDF_RES);
        const sy = Math.floor((y / H) * SDF_RES);
        const o = (sy * SDF_RES + sx) * 4;
        const wd = world.sdfRGBA[o] / 255;
        const rm = world.sdfRGBA[o + 2] / 255;
        const ao = world.sdfRGBA[o + 3] / 255;
        let r, g, b;
        if (wd > 0.004) {
          const t = clamp(wd * 2.2, 0, 1);
          r = B.waterCoast[0] * (1 - t) + B.waterDeep[0] * t;
          g = B.waterCoast[1] * (1 - t) + B.waterDeep[1] * t;
          b = B.waterCoast[2] * (1 - t) + B.waterDeep[2] * t;
        } else if (rm > 0.34) {
          r = B.road[0]; g = B.road[1]; b = B.road[2];
        } else {
          r = B.grassA[0] * ao; g = B.grassA[1] * ao; b = B.grassA[2] * ao;
        }
        const i = (y * W + x) * 4;
        img.data[i] = clamp(r * 255, 0, 255);
        img.data[i + 1] = clamp(g * 255, 0, 255);
        img.data[i + 2] = clamp(b * 255, 0, 255);
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const dot = (wx, wz, col, rad) => {
      const px = ((wx + HALF) / (HALF * 2)) * W, py = ((wz + HALF) / (HALF * 2)) * H;
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#222"; ctx.lineWidth = 1; ctx.stroke();
    };
    dot(world.landmarkPos[0], world.landmarkPos[1], "#F5D24D", 4.5);
    dot(world.plazaPos[0], world.plazaPos[1], "#E46A52", 4);
    if (world.bridge) dot(world.bridge.x, world.bridge.z, "#FFFFFF", 3.5);
  }

  return {
    BIOMES, AMBIANCES, HALF, generateWorld,
    buildBridgeMod, buildPlazaFocalMod, buildLanternMod, buildBenchMod, buildPropsClusterMod, buildPierBoatMod, buildMarketStallMod, buildVillagerMod,
    createRenderer, drawMinimap
  };
})();
