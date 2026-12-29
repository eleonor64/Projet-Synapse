/* ════ Monde Procédural — Moteur WebGL2 Low-Poly Flat-Shaded + Shadow Map + Export OBJ ════ */
window.MondeMoteur = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* PRNG déterministe par graine (mulberry32) */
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

  class Builder {
    constructor() { this.pos = []; this.col = []; }
    static xform(p, M) {
      return [
        M[0]*p[0] + M[4]*p[1] + M[8]*p[2] + M[12],
        M[1]*p[0] + M[5]*p[1] + M[9]*p[2] + M[13],
        M[2]*p[0] + M[6]*p[1] + M[10]*p[2] + M[14]
      ];
    }
    tri(a, b, c, colorHex, o = {}) {
      const base = Array.isArray(colorHex) ? colorHex : hexToRgb(colorHex);
      const cx = (a[0]+b[0]+c[0])/3, cy = (a[1]+b[1]+c[1])/3, cz = (a[2]+b[2]+c[2])/3;
      const jitter = o.jitter ?? 0.032;
      const h = (hash3(Math.round(cx*24), Math.round(cy*24), Math.round(cz*24)) - 0.5) * 2 * jitter;
      const ao = o.ao ? o.ao(cx, cy, cz) : 0;
      const r = clamp(base[0] + h + ao, 0, 1), g = clamp(base[1] + h*0.95 + ao, 0, 1), bl = clamp(base[2] + h*0.9 + ao*0.8, 0, 1);
      this.pos.push(a[0],a[1],a[2], b[0],b[1],b[2], c[0],c[1],c[2]);
      this.col.push(r,g,bl, r,g,bl, r,g,bl);
    }
    quad(a, b, c, d, colorHex, o = {}) {
      this.tri(a, b, c, colorHex, o);
      this.tri(a, c, d, colorHex, o);
    }
    box(M, sx, sy, sz, colorHex, o = {}) {
      const x = sx/2, y = sy/2, z = sz/2;
      const v = [[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[-x,-y,-z],[-x,y,-z],[x,y,-z],[x,-y,-z]].map(p => Builder.xform(p, M));
      this.quad(v[0],v[1],v[2],v[3],colorHex,o);
      this.quad(v[4],v[5],v[6],v[7],colorHex,o);
      this.quad(v[3],v[2],v[6],v[5],colorHex,o);
      this.quad(v[0],v[4],v[7],v[1],colorHex,o);
      this.quad(v[1],v[7],v[6],v[2],colorHex,o);
      this.quad(v[4],v[0],v[3],v[5],colorHex,o);
    }
    /* Prisme triangulaire (toit 2 pans, fronton antique) */
    prism(M, w, h, d, colorHex, o = {}) {
      const x = w/2, z = d/2;
      const f0 = Builder.xform([-x,0,z],M), f1 = Builder.xform([x,0,z],M), f2 = Builder.xform([0,h,z],M);
      const b0 = Builder.xform([-x,0,-z],M), b1 = Builder.xform([x,0,-z],M), b2 = Builder.xform([0,h,-z],M);
      this.tri(f0,f1,f2,colorHex,o);
      this.tri(b1,b0,b2,colorHex,o);
      this.quad(f1,b1,b2,f2,colorHex,o);
      this.quad(b0,f0,f2,b2,colorHex,o);
      this.quad(b0,b1,f1,f0,colorHex,o);
    }
    /* Cylindre / Cône / Pyramide */
    cyl(M, rTop, rBot, h, segs, colorHex, o = {}) {
      const y0 = 0, y1 = h, r0 = [], r1 = [];
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * TAU + (o.phase || 0);
        r0.push(Builder.xform([Math.cos(a)*rBot, y0, Math.sin(a)*rBot], M));
        r1.push(Builder.xform([Math.cos(a)*rTop, y1, Math.sin(a)*rTop], M));
      }
      const cBot = Builder.xform([0, y0, 0], M), cTop = Builder.xform([0, y1, 0], M);
      for (let i = 0; i < segs; i++) {
        const ni = (i + 1) % segs;
        if (rTop > 0.002) this.quad(r0[i], r0[ni], r1[ni], r1[i], colorHex, o);
        else this.tri(r0[i], r0[ni], cTop, colorHex, o);
        if (rTop > 0.002 && o.capTop !== false) this.tri(cTop, r1[ni], r1[i], colorHex, o);
        if (rBot > 0.002 && o.capBot !== false) this.tri(cBot, r0[i], r0[ni], colorHex, o);
      }
    }
    /* Révolution (dômes, coupoles, troncs) */
    lathe(M, pts, segs, colorFn, o = {}) {
      const rings = pts.map(p => {
        const y = p[0], rx = p[1], rz = p[2] ?? p[1];
        const ring = [];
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
          this.quad(rings[j][i], rings[j+1][i], rings[j+1][ni], rings[j][ni], c, o);
        }
      }
    }
    /* Icosphère organique (feuillages, buissons, rochers) */
    ico(M, r, colorHex, { subdiv = 1, scale = [1,1,1], noise = 0.08, seed = 1, o = {} } = {}) {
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
        const n = noise ? 1 + (hash3(v[0]*8 + seed, v[1]*8 + seed*1.7, v[2]*8) - 0.5) * 2 * noise : 1;
        return Builder.xform([v[0]*r*scale[0]*n, v[1]*r*scale[1]*n, v[2]*r*scale[2]*n], M);
      });
      for (const [a,b,c] of faces) this.tri(pts[a], pts[b], pts[c], colorHex, o);
    }
    /* Tube le long d'une courbe 3D (troncs courbés, branches, palmes) */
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
          this.quad(rings[j][i], rings[j][ni], rings[j+1][ni], rings[j+1][i], colorHex, o);
        }
      }
      const lp = pts[pts.length-1], lr = rings[rings.length-1], c = Builder.xform([lp[0],lp[1],lp[2]], M);
      for (let i = 0; i < segs; i++) this.tri(c, lr[i], lr[(i+1)%segs], colorHex, o);
    }

    /* Export Wavefront .OBJ avec couleurs de sommets */
    toOBJ(name = "synapse_asset") {
      const lines = [`# Synapse Monde Procedural - ${name}`, `o ${name}`];
      const n = this.pos.length / 3;
      for (let i = 0; i < n; i++) {
        lines.push(`v ${this.pos[i*3].toFixed(4)} ${this.pos[i*3+1].toFixed(4)} ${this.pos[i*3+2].toFixed(4)} ${this.col[i*3].toFixed(3)} ${this.col[i*3+1].toFixed(3)} ${this.col[i*3+2].toFixed(3)}`);
      }
      for (let i = 0; i < n; i += 3) lines.push(`f ${i+1} ${i+2} ${i+3}`);
      return lines.join("\n");
    }
  }

  /* ── Shaders WebGL2 ── */
  const SH_DV = `#version 300 es
  layout(location=0) in vec3 aPos;
  uniform mat4 uLightVP;
  void main(){ gl_Position = uLightVP * vec4(aPos, 1.0); }`;
  const SH_DF = `#version 300 es
  precision mediump float; void main(){}`;

  const SH_MV = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aCol;
  uniform mat4 uVP;
  uniform mat4 uLightVP;
  out vec3 vPos; out vec3 vCol; out vec4 vLP;
  void main(){
    vPos = aPos; vCol = aCol;
    vLP = uLightVP * vec4(aPos, 1.0);
    gl_Position = uVP * vec4(aPos, 1.0);
  }`;

  const SH_MF = `#version 300 es
  precision highp float;
  in vec3 vPos; in vec3 vCol; in vec4 vLP;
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
    vec3 N = normalize(cross(dFdx(vPos), dFdy(vPos)));
    vec3 L = normalize(uLightDir);
    vec3 V = normalize(uCamPos - vPos);
    float diff = smoothstep(-0.35, 0.85, dot(N, L));
    float sh = shadow(vLP);
    float lit = diff * mix(0.62, 1.0, sh);
    vec3 hemi = mix(vec3(0.84, 0.84, 0.92), vec3(1.03, 1.02, 1.02), N.y*0.5 + 0.5);
    vec3 col = vCol * mix(uShdCol, uKeyCol, lit) * hemi;
    float rim = pow(1.0 - max(0.0, dot(N, V)), 3.2) * max(0.0, N.y*0.5 + 0.5);
    col += uKeyCol * rim * 0.08;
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
  uniform sampler2D uShadow;
  uniform vec3 uFloorCol;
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
    jour:   { bg: [0.965, 0.960, 0.945], key: [1.06, 1.03, 0.98], shd: [0.76, 0.78, 0.89], flr: [0.46, 0.48, 0.65], dir: [-0.55, 1.0, 0.48] },
    golden: { bg: [0.980, 0.935, 0.885], key: [1.14, 0.96, 0.78], shd: [0.68, 0.64, 0.82], flr: [0.54, 0.42, 0.58], dir: [-0.85, 0.58, 0.42] },
    nuit:   { bg: [0.110, 0.125, 0.195], key: [0.80, 0.88, 1.12], shd: [0.34, 0.38, 0.56], flr: [0.05, 0.06, 0.14], dir: [ 0.62, 0.95, 0.45] }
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
    const bPos = gl.createBuffer(), bCol = gl.createBuffer();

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
        e.preventDefault();
        dist = clamp(dist * (1 + Math.sign(e.deltaY) * 0.08), 2.5, 28);
        if (opts.static) draw();
      }, { passive: false });
    }

    function setMesh(builder, cam) {
      curBuilder = builder;
      count = builder.pos.length / 3;
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(builder.pos), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, bCol);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(builder.col), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      if (cam) { dist = cam.dist ?? dist; targetY = cam.targetY ?? targetY; }
      draw();
    }

    function draw() {
      const A = AMBIANCES[amb] || AMBIANCES.jour;
      const ext = Math.max(4.5, dist * 0.58);
      const lvp = mat4.mul(
        mat4.ortho(-ext, ext, -ext, ext, 0.5, 42),
        mat4.lookAt([A.dir[0]*16, A.dir[1]*16, A.dir[2]*16], [0, targetY*0.6, 0], [0, 1, 0])
      );

      gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo);
      gl.viewport(0, 0, 1024, 1024);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pDepth);
      gl.uniformMatrix4fv(gl.getUniformLocation(pDepth, "uLightVP"), false, lvp);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, count);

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
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shTex);
      gl.uniform1i(gl.getUniformLocation(pMain, "uShadow"), 0);
      gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, count);
    }

    let animId = 0;
    if (!opts.static) {
      const loop = () => { if (autoSpin) yaw += 0.005; draw(); animId = requestAnimationFrame(loop); };
      animId = requestAnimationFrame(loop);
    }

    return {
      setMesh,
      setAmbiance(a) { amb = a; draw(); },
      setAutoSpin(v) { autoSpin = v; },
      getBuilder: () => curBuilder,
      destroy() { cancelAnimationFrame(animId); }
    };
  }

  return { Builder, mat4, rng, mount };
})();
