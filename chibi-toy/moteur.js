/* ════ Chibi-Toy — Moteur WebGL2 Low-Poly Flat-Shaded + Shadow Map Lavande ════
   100 % autonome (zéro dépendance), rendu figurine vinyle / argile facettée sans contour noir,
   ombres portées douces teintées lavande, visage 2D Canvas haute netteté. */
window.ChibiMoteur = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ── Couleurs & bruit déterministe par facette ── */
  function hexToRgb(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function mixRgb(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function hash3(x, y, z) {
    const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  /* ── Matrices 4×4 (col-major WebGL) ── */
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
        xx, yx, zx, 0,
        xy, yy, zy, 0,
        xz, yz, zz, 0,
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

  /* ── Constructeur de maillage procédural (non-indexé pour flat-shading + couleur par facette) ── */
  class Builder {
    constructor() {
      this.pos = [];
      this.col = [];
      this.uv = [];
      this.mode = []; /* 0 = vertex color flat, 1 = face texture overlay */
    }
    tri(a, b, c, colorHex, o = {}) {
      const base = Array.isArray(colorHex) ? colorHex : hexToRgb(colorHex);
      const cx = (a[0]+b[0]+c[0])/3, cy = (a[1]+b[1]+c[1])/3, cz = (a[2]+b[2]+c[2])/3;
      const jitter = o.jitter ?? 0.042;
      const h = (hash3(Math.round(cx*32), Math.round(cy*32), Math.round(cz*32)) - 0.5) * 2 * jitter;
      const ao = o.ao ? o.ao(cx, cy, cz) : 0;
      const rgb = [
        clamp(base[0] + h + ao, 0, 1),
        clamp(base[1] + h * 0.94 + ao, 0, 1),
        clamp(base[2] + h * 0.88 + ao * 0.75, 0, 1)
      ];
      const u = o.uv || [[0,0],[0,0],[0,0]], m = o.tex ? 1 : 0;
      for (let i = 0; i < 3; i++) {
        const p = i === 0 ? a : i === 1 ? b : c;
        this.pos.push(p[0], p[1], p[2]);
        this.col.push(rgb[0], rgb[1], rgb[2]);
        this.uv.push(u[i][0], u[i][1]);
        this.mode.push(m);
      }
    }
    quad(a, b, c, d, colorHex, o = {}) {
      const u = o.uv;
      this.tri(a, b, c, colorHex, u ? { ...o, uv: [u[0], u[1], u[2]] } : o);
      this.tri(a, c, d, colorHex, u ? { ...o, uv: [u[0], u[2], u[3]] } : o);
    }

    /* Transformation affine d'un point */
    static xform(p, M) {
      return [
        M[0]*p[0] + M[4]*p[1] + M[8]*p[2] + M[12],
        M[1]*p[0] + M[5]*p[1] + M[9]*p[2] + M[13],
        M[2]*p[0] + M[6]*p[1] + M[10]*p[2] + M[14]
      ];
    }

    /* 1. Icosphère facettée (subdiv 0 = 20 tris, 1 = 80 tris, 2 = 320 tris) */
    ico(M, r, colorHex, { subdiv = 1, scale = [1,1,1], noise = 0, o = {} } = {}) {
      const t = (1 + Math.sqrt(5)) / 2;
      let verts = [
        [-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],
        [0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],
        [t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]
      ].map(v => { const l = Math.hypot(...v); return [v[0]/l, v[1]/l, v[2]/l]; });
      let faces = [
        [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
        [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
        [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
        [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]
      ];
      for (let s = 0; s < subdiv; s++) {
        const cache = new Map(), nf = [];
        const mid = (i, j) => {
          const k = i < j ? `${i}_${j}` : `${j}_${i}`;
          if (cache.has(k)) return cache.get(k);
          const a = verts[i], b = verts[j];
          let x = (a[0]+b[0])/2, y = (a[1]+b[1])/2, z = (a[2]+b[2])/2;
          const l = Math.hypot(x, y, z) || 1;
          const idx = verts.length;
          verts.push([x/l, y/l, z/l]);
          cache.set(k, idx);
          return idx;
        };
        for (const [a, b, c] of faces) {
          const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
          nf.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca]);
        }
        faces = nf;
      }
      const pts = verts.map(v => {
        const n = noise ? 1 + (hash3(v[0]*10, v[1]*10, v[2]*10) - 0.5) * 2 * noise : 1;
        return Builder.xform([v[0]*r*scale[0]*n, v[1]*r*scale[1]*n, v[2]*r*scale[2]*n], M);
      });
      for (const [a, b, c] of faces) this.tri(pts[a], pts[b], pts[c], colorHex, o);
    }

    /* 2. Révolution basse résolution : pts = [[y, rx, rz, zOff?], ...] du haut vers le bas */
    lathe(M, pts, segs, colorFn, { capTop = true, capBot = true, o = {}, phase = 0 } = {}) {
      const rings = pts.map(p => {
        const y = p[0], rx = p[1], rz = p[2] ?? p[1], zo = p[3] || 0, xo = p[4] || 0;
        const ring = [];
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * TAU + phase;
          ring.push(Builder.xform([xo + Math.sin(a) * rx, y, zo + Math.cos(a) * rz], M));
        }
        return ring;
      });
      for (let j = 0; j < rings.length - 1; j++) {
        const r0 = rings[j], r1 = rings[j+1];
        for (let i = 0; i < segs; i++) {
          const ni = (i + 1) % segs;
          const col = typeof colorFn === "function" ? colorFn(i, j, segs, rings.length - 1) : colorFn;
          this.quad(r0[i], r1[i], r1[ni], r0[ni], col, o);
        }
      }
      if (capTop && pts[0][1] > 0.002) {
        const c = Builder.xform([pts[0][4] || 0, pts[0][0], pts[0][3] || 0], M);
        const col = typeof colorFn === "function" ? colorFn(0, 0, segs, rings.length - 1) : colorFn;
        for (let i = 0; i < segs; i++) this.tri(c, rings[0][i], rings[0][(i+1)%segs], col, o);
      }
      if (capBot && pts[pts.length-1][1] > 0.002) {
        const lp = pts[pts.length-1], lr = rings[rings.length-1];
        const c = Builder.xform([lp[4] || 0, lp[0], lp[3] || 0], M);
        const col = typeof colorFn === "function" ? colorFn(0, rings.length - 2, segs, rings.length - 1) : colorFn;
        for (let i = 0; i < segs; i++) this.tri(c, lr[(i+1)%segs], lr[i], col, o);
      }
    }

    /* 3. Tube le long d'une courbe 3D : pts = [[x, y, z, rx, rz?], ...] */
    tube(M, pts, segs, colorFn, { capTop = true, capBot = true, o = {} } = {}) {
      const rings = pts.map((p, idx) => {
        const prev = pts[Math.max(0, idx - 1)], next = pts[Math.min(pts.length - 1, idx + 1)];
        let tx = next[0] - prev[0], ty = next[1] - prev[1], tz = next[2] - prev[2];
        const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        /* Repère tangent stable */
        const ref = Math.abs(tz) < 0.85 ? [0, 0, 1] : [1, 0, 0];
        let nx = ty*ref[2] - tz*ref[1], ny = tz*ref[0] - tx*ref[2], nz = tx*ref[1] - ty*ref[0];
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const bx = ty*nz - tz*ny, by = tz*nx - tx*nz, bz = tx*ny - ty*nx;
        const rx = p[3], rz = p[4] ?? rx;
        const ring = [];
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * TAU, ca = Math.cos(a), sa = Math.sin(a);
          const lx = p[0] + nx*ca*rx + bx*sa*rz;
          const ly = p[1] + ny*ca*rx + by*sa*rz;
          const lz = p[2] + nz*ca*rx + bz*sa*rz;
          ring.push(Builder.xform([lx, ly, lz], M));
        }
        return ring;
      });
      for (let j = 0; j < rings.length - 1; j++) {
        const r0 = rings[j], r1 = rings[j+1];
        for (let i = 0; i < segs; i++) {
          const ni = (i + 1) % segs;
          const col = typeof colorFn === "function" ? colorFn(i, j, segs, rings.length - 1) : colorFn;
          this.quad(r0[i], r0[ni], r1[ni], r1[i], col, o);
        }
      }
      if (capTop && pts[0][3] > 0.002) {
        const c = Builder.xform([pts[0][0], pts[0][1], pts[0][2]], M);
        const col = typeof colorFn === "function" ? colorFn(0, 0, segs, rings.length - 1) : colorFn;
        for (let i = 0; i < segs; i++) this.tri(c, rings[0][(i+1)%segs], rings[0][i], col, o);
      }
      if (capBot && pts[pts.length-1][3] > 0.002) {
        const lp = pts[pts.length-1], lr = rings[rings.length-1];
        const c = Builder.xform([lp[0], lp[1], lp[2]], M);
        const col = typeof colorFn === "function" ? colorFn(0, rings.length - 2, segs, rings.length - 1) : colorFn;
        for (let i = 0; i < segs; i++) this.tri(c, lr[i], lr[(i+1)%segs], col, o);
      }
    }

    /* 4. Boîte biseautée / chunky (parfaite pour sneakers, boucles, croix) */
    box(M, sx, sy, sz, colorHex, o = {}) {
      const x = sx/2, y = sy/2, z = sz/2;
      const v = [
        [-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],
        [-x,-y,-z],[-x,y,-z],[x,y,-z],[x,-y,-z]
      ].map(p => Builder.xform(p, M));
      this.quad(v[0], v[1], v[2], v[3], colorHex, o); /* devant */
      this.quad(v[4], v[5], v[6], v[7], colorHex, o); /* dos */
      this.quad(v[3], v[2], v[6], v[5], colorHex, o); /* haut */
      this.quad(v[0], v[4], v[7], v[1], colorHex, o); /* bas */
      this.quad(v[1], v[7], v[6], v[2], colorHex, o); /* droite */
      this.quad(v[4], v[0], v[3], v[5], colorHex, o); /* gauche */
    }

    /* 5. Patch visage avant légèrement aplati (zéro distorsion sur les yeux, 100% propre) */
    facePatch(M, rx, ry, rz, skinHex) {
      const cols = 14, rows = 12;
      const grid = [];
      for (let r = 0; r <= rows; r++) {
        const v = r / rows;
        const phi = (v - 0.50) * 1.18;
        const chinTaper = phi > 0.08 ? 1.0 - Math.pow((phi - 0.08) / 0.72, 2) * 0.24 : 1.0;
        const row = [];
        for (let c = 0; c <= cols; c++) {
          const u = c / cols;
          const th = (u - 0.5) * 1.44;
          const x = Math.sin(th) * Math.cos(phi) * rx * chinTaper;
          const y = -Math.sin(phi) * ry;
          /* Face avant subtilement aplatie (cos^0.85) pour que les yeux 2D restent droits et nets */
          const z = Math.pow(Math.max(0.01, Math.cos(th) * Math.cos(phi)), 0.85) * rz;
          row.push({ p: Builder.xform([x, y, z], M), uv: [u, v] });
        }
        grid.push(row);
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const a = grid[r][c], b = grid[r+1][c], d = grid[r+1][c+1], e = grid[r][c+1];
          this.quad(a.p, b.p, d.p, e.p, skinHex, { jitter: 0, tex: 1, uv: [a.uv, b.uv, d.uv, e.uv] });
        }
      }
    }
  }

  /* ── Shaders WebGL2 ── */
  const SH_DEPTH_V = `#version 300 es
  layout(location=0) in vec3 aPos;
  uniform mat4 uLightVP;
  void main(){ gl_Position = uLightVP * vec4(aPos, 1.0); }`;
  const SH_DEPTH_F = `#version 300 es
  precision mediump float;
  void main(){}`;

  const SH_MAIN_V = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aCol;
  layout(location=2) in vec2 aUv;
  layout(location=3) in float aMode;
  uniform mat4 uVP;
  uniform mat4 uLightVP;
  out vec3 vPos;
  out vec3 vCol;
  out vec2 vUv;
  out float vMode;
  out vec4 vLightPos;
  void main(){
    vPos = aPos;
    vCol = aCol;
    vUv = aUv;
    vMode = aMode;
    vLightPos = uLightVP * vec4(aPos, 1.0);
    gl_Position = uVP * vec4(aPos, 1.0);
  }`;

  const SH_MAIN_F = `#version 300 es
  precision highp float;
  in vec3 vPos;
  in vec3 vCol;
  in vec2 vUv;
  in float vMode;
  in vec4 vLightPos;
  uniform sampler2D uFace;
  uniform sampler2D uShadow;
  uniform vec3 uCamPos;
  uniform vec3 uLightDir;
  out vec4 outCol;

  float shadowFactor(vec4 lp) {
    vec3 proj = lp.xyz / lp.w * 0.5 + 0.5;
    if (proj.x < 0.0 || proj.x > 1.0 || proj.y < 0.0 || proj.y > 1.0 || proj.z > 1.0) return 1.0;
    float bias = 0.004;
    float s = 0.0;
    vec2 ts = vec2(1.0 / 1024.0);
    for (int x = -1; x <= 1; x++) {
      for (int y = -1; y <= 1; y++) {
        float d = texture(uShadow, proj.xy + vec2(x, y) * ts).r;
        s += (proj.z - bias > d) ? 0.0 : 1.0;
      }
    }
    return s / 9.0;
  }

  void main(){
    vec3 base = vCol;
    if (vMode > 0.5) {
      vec4 f = texture(uFace, vUv);
      base = mix(base, f.rgb, f.a);
    }

    /* Normale facettée franche (vrai rendu low-poly sculpté façon référence Blender) */
    vec3 N = normalize(cross(dFdx(vPos), dFdy(vPos)));
    vec3 L = normalize(uLightDir);
    vec3 V = normalize(uCamPos - vPos);

    float ndl = dot(N, L);
    float diff = smoothstep(-0.35, 0.88, ndl);
    float sh = shadowFactor(vLightPos);
    float lit = diff * mix(0.62, 1.0, sh);

    /* Vrai contraste chaud (soleil crème) vs ombre douce lavande + rebond sol pêche chaud (zéro menton gris !) */
    vec3 shadowTint = vec3(0.68, 0.65, 0.80);
    vec3 keyTint = vec3(1.10, 1.05, 0.98);
    vec3 hemi = mix(vec3(0.95, 0.87, 0.85), vec3(1.05, 1.03, 1.00), N.y * 0.5 + 0.5);

    vec3 col = base * mix(shadowTint, keyTint, lit) * hemi;
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(lum), col, 1.12);

    /* Spéculaire doux + léger rim-light pastel */
    vec3 H = normalize(L + V);
    float spec = pow(max(0.0, dot(N, H)), 16.0) * 0.05 * sh;
    col += vec3(1.0, 0.98, 0.94) * spec;

    float rim = pow(1.0 - max(0.0, dot(N, V)), 3.0) * max(0.0, N.y * 0.5 + 0.5);
    col += vec3(0.98, 0.97, 1.0) * rim * 0.08;

    /* Visage 2D : chaud, pêche et lumineux jusqu'au menton, avec douce ombre de frange en haut */
    if (vMode > 0.5) {
      float softDiff = smoothstep(-0.55, 0.85, ndl) * mix(0.84, 1.0, sh);
      vec3 faceLit = base * mix(vec3(0.97, 0.90, 0.88), vec3(1.04, 1.02, 0.99), softDiff);
      col = mix(col, faceLit, 0.96);
    }

    outCol = vec4(clamp(col, 0.0, 1.0), 1.0);
  }`;

  const SH_FLOOR_V = `#version 300 es
  layout(location=0) in vec3 aPos;
  uniform mat4 uVP;
  uniform mat4 uLightVP;
  out vec3 vPos;
  out vec4 vLightPos;
  void main(){
    vPos = aPos;
    vLightPos = uLightVP * vec4(aPos, 1.0);
    gl_Position = uVP * vec4(aPos, 1.0);
  }`;

  const SH_FLOOR_F = `#version 300 es
  precision highp float;
  in vec3 vPos;
  in vec4 vLightPos;
  uniform sampler2D uShadow;
  out vec4 outCol;
  void main(){
    vec3 proj = vLightPos.xyz / vLightPos.w * 0.5 + 0.5;
    float s = 1.0;
    if (proj.x >= 0.0 && proj.x <= 1.0 && proj.y >= 0.0 && proj.y <= 1.0 && proj.z <= 1.0) {
      float acc = 0.0;
      vec2 ts = vec2(1.0 / 1024.0);
      for (int x = -2; x <= 2; x++) {
        for (int y = -2; y <= 2; y++) {
          float d = texture(uShadow, proj.xy + vec2(x, y) * ts).r;
          acc += (proj.z - 0.003 > d) ? 0.0 : 1.0;
        }
      }
      s = acc / 25.0;
    }
    /* Ombre portée lavande douce + ombre de contact sous les 2 semelles */
    float fade = smoothstep(3.4, 0.8, length(vPos.xz));
    float castAlpha = (1.0 - s) * 0.28 * fade;
    float dL = length((vPos.xz - vec2(-0.44, 0.08)) / vec2(0.38, 0.48));
    float dR = length((vPos.xz - vec2( 0.44, 0.08)) / vec2(0.38, 0.48));
    float contact = max(smoothstep(1.20, 0.42, dL), smoothstep(1.20, 0.42, dR)) * 0.28;
    float alpha = clamp(castAlpha + contact, 0.0, 0.46);
    outCol = vec4(0.54, 0.51, 0.70, alpha);
  }`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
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

  /* ── Scène WebGL2 autonome par canvas ── */
  function mount(canvas, buildFn, opts = {}) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: true });
    if (!gl) return null;

    const pDepth = link(gl, SH_DEPTH_V, SH_DEPTH_F);
    const pMain  = link(gl, SH_MAIN_V, SH_MAIN_F);
    const pFloor = link(gl, SH_FLOOR_V, SH_FLOOR_F);

    /* Shadow map FBO 1024×1024 */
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
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    /* Texture visage 2D */
    const faceTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, faceTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    /* Sol */
    const floorVao = gl.createVertexArray();
    gl.bindVertexArray(floorVao);
    const floorBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, floorBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-5,0,-5, -5,0,5, 5,0,5, -5,0,-5, 5,0,5, 5,0,-5]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    /* Mesh perso */
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const bPos = gl.createBuffer(), bCol = gl.createBuffer(), bUv = gl.createBuffer(), bMode = gl.createBuffer();
    let vertCount = 0;

    function upload(builder, faceCanvas) {
      vertCount = builder.pos.length / 3;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(builder.pos), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bCol);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(builder.col), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bUv);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(builder.uv), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, bMode);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(builder.mode), gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 0, 0);

      if (faceCanvas) {
        gl.bindTexture(gl.TEXTURE_2D, faceTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, faceCanvas);
      }
    }

    const lightDir = [-0.45, 1.0, 0.52];
    const lightVP = mat4.mul(
      mat4.ortho(-2.6, 2.6, -2.6, 2.6, 0.5, 14.0),
      mat4.lookAt([-2.2, 5.4, 2.5], [0, 1.4, 0], [0, 1, 0])
    );

    let yaw = opts.yaw ?? 0.08, pitch = opts.pitch ?? 0.06, dist = opts.dist ?? 8.25;
    let crtMode = !!opts.crt, spinSpeed = opts.spin ? 0.45 : 0;
    let dragging = false, lx = 0, ly = 0, lastNow = performance.now();
    let curConfig = opts.config || {};
    let t0 = performance.now(), animId = 0;

    if (opts.interactive !== false) {
      canvas.addEventListener("pointerdown", e => { dragging = true; lx = e.clientX; ly = e.clientY; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener("pointermove", e => {
        if (!dragging) return;
        yaw += (e.clientX - lx) * 0.012;
        pitch = clamp(pitch + (e.clientY - ly) * 0.008, -0.35, 0.55);
        lx = e.clientX; ly = e.clientY;
      });
      canvas.addEventListener("pointerup", () => { dragging = false; });
      canvas.addEventListener("wheel", e => {
        if (!opts.allowZoom) return;
        e.preventDefault();
        dist = clamp(dist * (e.deltaY > 0 ? 1.07 : 0.93), 4.6, 11.5);
      }, { passive: false });
    }

    function render(now) {
      const dt = Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      if (spinSpeed && !dragging && !opts.static) yaw += dt * spinSpeed;
      const time = (now - t0) * 0.001;
      const { builder, faceCanvas } = buildFn(curConfig, opts.static ? 0 : time);
      upload(builder, faceCanvas);

      /* Passe 1 : Shadow Map */
      gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo);
      gl.viewport(0, 0, 1024, 1024);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pDepth);
      gl.uniformMatrix4fv(gl.getUniformLocation(pDepth, "uLightVP"), false, lightVP);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, vertCount);

      /* Passe 2 : Scène principale */
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (crtMode) gl.clearColor(0.031, 0.035, 0.052, 1.0);
      else gl.clearColor(0.980, 0.973, 0.957, 1.0); /* #FAF8F4 studio crème */
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const asp = canvas.width / canvas.height;
      const camPos = [Math.sin(yaw) * Math.cos(pitch) * dist, 1.78 + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist];
      const vp = mat4.mul(mat4.persp(0.50, asp, 0.2, 40), mat4.lookAt(camPos, [0, 1.72, 0], [0, 1, 0]));

      /* Sol + ombre portée lavande */
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(pFloor);
      gl.uniformMatrix4fv(gl.getUniformLocation(pFloor, "uVP"), false, vp);
      gl.uniformMatrix4fv(gl.getUniformLocation(pFloor, "uLightVP"), false, lightVP);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shTex);
      gl.uniform1i(gl.getUniformLocation(pFloor, "uShadow"), 0);
      gl.bindVertexArray(floorVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.depthMask(true);
      gl.disable(gl.BLEND);

      /* Figurine */
      gl.useProgram(pMain);
      gl.uniformMatrix4fv(gl.getUniformLocation(pMain, "uVP"), false, vp);
      gl.uniformMatrix4fv(gl.getUniformLocation(pMain, "uLightVP"), false, lightVP);
      gl.uniform3fv(gl.getUniformLocation(pMain, "uCamPos"), camPos);
      gl.uniform3fv(gl.getUniformLocation(pMain, "uLightDir"), lightDir);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, faceTex);
      gl.uniform1i(gl.getUniformLocation(pMain, "uFace"), 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shTex);
      gl.uniform1i(gl.getUniformLocation(pMain, "uShadow"), 1);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, vertCount);

      if (!opts.static) animId = requestAnimationFrame(render);
    }

    render(t0);
    return {
      setConfig(cfg) { curConfig = { ...curConfig, ...cfg }; if (opts.static) render(performance.now()); },
      setYaw(y) { yaw = y; if (opts.static) render(performance.now()); },
      setCrt(v) { crtMode = !!v; if (opts.static) render(performance.now()); },
      setSpin(v) { spinSpeed = v ? 0.45 : 0; },
      renderNow() { render(performance.now()); },
      destroy() { cancelAnimationFrame(animId); }
    };
  }

  /* Export Wavefront .OBJ avec couleurs de sommets et normales plates par facette */
  function builderToOBJ(builder, name = "chibi_toy") {
    const pos = builder.pos, col = builder.col, uv = builder.uv;
    const n = pos.length / 3;
    const lines = [`# Synapse Chibi-Toy 3D - ${name}`, `o ${name}`];
    for (let i = 0; i < n; i++) {
      const o = i * 3;
      lines.push(`v ${pos[o].toFixed(4)} ${pos[o+1].toFixed(4)} ${pos[o+2].toFixed(4)} ${col[o].toFixed(3)} ${col[o+1].toFixed(3)} ${col[o+2].toFixed(3)}`);
    }
    for (let i = 0; i < n; i++) {
      const o = i * 2;
      lines.push(`vt ${uv[o].toFixed(4)} ${(1 - uv[o+1]).toFixed(4)}`);
    }
    for (let i = 0; i < n; i += 3) {
      const ax = pos[i*3], ay = pos[i*3+1], az = pos[i*3+2];
      const ux = pos[i*3+3] - ax, uy = pos[i*3+4] - ay, uz = pos[i*3+5] - az;
      const vx = pos[i*3+6] - ax, vy = pos[i*3+7] - ay, vz = pos[i*3+8] - az;
      let nx = uy*vz - uz*vy, ny = uz*vx - ux*vz, nz = ux*vy - uy*vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      const f = (i / 3) + 1;
      lines.push(`vn ${nx.toFixed(4)} ${ny.toFixed(4)} ${nz.toFixed(4)}`);
      lines.push(`f ${i+1}/${i+1}/${f} ${i+2}/${i+2}/${f} ${i+3}/${i+3}/${f}`);
    }
    return lines.join("\n");
  }

  return { Builder, mat4, mount, builderToOBJ, hexToRgb, mixRgb };
})();
