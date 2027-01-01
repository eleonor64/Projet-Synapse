/* ════ Chibi-Toy : moteur des figurines ════
   D'après reference/ref-video-01.mp4 : facettes nuancées comme à la gouache, lumière douce,
   ombre portée lavande, visage peint sur une texture, squelette simple pour les gestes.
   WebGL2 seul, aucune dépendance. */
window.ChibiMoteur = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const nuance = (h, k) => "#" + hex(h).map(v => clamp(Math.round(v * k * 255), 0, 255).toString(16).padStart(2, "0")).join("");
  const hasard = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(...a) || 1));

  /* ── Matrices 4×4 ── */
  const M = {
    id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    t: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
    s: (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
    rx: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    ry: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
    rz: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    chaine: (...m) => m.reduce(M.mul),
    point: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]],
    persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; },
    ortho(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; },
    vise(oeil, cible) { const z = norm(sub(oeil, cible)), x = norm(cross([0, 1, 0], z)), y = cross(z, x), d = a => -(a[0] * oeil[0] + a[1] * oeil[1] + a[2] * oeil[2]); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1]; }
  };

  /* ── Sculpture : des triangles, chacun avec sa nuance ── */
  class Sculpteur {
    constructor() { this.pos = []; this.col = []; this.uv = []; this.os = []; this.nor = []; this.k = 0; this.mat = M.id(); this.grain = 1; this.visage = null; }
    dans(m, f) { const a = this.mat; this.mat = M.mul(a, m); f(this); this.mat = a; return this; }
    surOs(k, f) { const a = this.k, b = this.mat; this.k = k; this.mat = M.id(); f(this); this.k = a; this.mat = b; return this; }

    tri(a, b, c, couleur, { uni = 0, deg = null, vif = 0 } = {}) {
      let P = [a, b, c].map(p => M.point(this.mat, p));
      if (this.plie) P = P.map(this.plie);
      if (this.plafond != null) P = P.map(p => [p[0], Math.min(p[1], this.plafond), p[2]]);
      /* étoffe : plis mous et bord ondulé. Le décalage ne dépend que de la position, donc aucune fente */
      const E = couleur === this.peauCol ? 0 : this.etoffe;
      if (E) P = P.map(([x, y, z]) => {
        const r = Math.hypot(x, z) || 1, pli = Math.sin(6.3 * x + 4.1 * y + 1.3) * Math.sin(5.2 * z - 6.4 * y + .4) + .65 * Math.sin(17 * y + 2.4 * Math.sin(3.6 * x + 2.9 * z)) * Math.sin(4.3 * x - 3.7 * z + 2);
        const d = 1 + E * pli * Math.min(1, r * 2.5) / r;
        return [x * d, y + E * .75 * Math.sin(7.1 * x + 1.7) * Math.sin(6.2 * z + .6), z * d];
      });
      /* sommets légèrement bousculés : même point, même décalage, donc aucune fente */
      const amp = uni ? 0 : .008 * this.grain;
      const g1 = Math.min(1, this.grain);
      P = P.map(p => { const q = p.map(v => Math.round(v * 400)); return [p[0] + (hasard(q[0], q[1], q[2]) - .5) * amp * 2, p[1] + (hasard(q[1], q[2], q[0]) - .5) * amp * 2, p[2] + (hasard(q[2], q[0], q[1]) - .5) * amp * 2]; });
      /* aplats : une seule couleur par pièce, le volume vient de la lumière et pas de taches */
      const brut = hex(couleur), y = brut[0] * .3 + brut[1] * .59 + brut[2] * .11, k = vif ? 1.04 : 1 - Math.max(0, y - .68) * .3;
      const rgb = brut.map(v => clamp(v * (this.eclat || 1) * k, 0, 1));
      [a, b, c].forEach((source, i) => {
        const p = P[i], d = deg ? .955 + .08 * clamp((source[1] - deg[0]) / (deg[1] - deg[0] || 1), 0, 1) : 1;
        this.pos.push(...p); this.col.push(...rgb.map(v => Math.min(1, v * d))); this.os.push(this.k); this.nor.push(0, 0, 0);
        const v = this.visage;
        if (v && (P[0][2] + P[1][2] + P[2][2]) / 3 > v.z) this.uv.push((p[0] - v.x0) / (v.x1 - v.x0), (v.y1 - p[1]) / (v.y1 - v.y0));
        else this.uv.push(-1, -1);
      });
      return this;
    }
    /* normale moyenne aux sommets partagés : la peau ne montre pas ses facettes */
    lisser(debut) {
      const P = this.pos, somme = new Map(), cle = i => [0, 1, 2].map(k => Math.round(P[i * 3 + k] * 500)).join(), fin = P.length / 3;
      for (let i = debut; i < fin; i += 3) {
        const [a, b, c] = [0, 1, 2].map(k => P.slice((i + k) * 3, (i + k) * 3 + 3)), nf = cross(sub(b, a), sub(c, a));
        for (let k = 0; k < 3; k++) { const q = cle(i + k); somme.set(q, add(somme.get(q) || [0, 0, 0], nf)); }
      }
      for (let i = debut; i < fin; i++) { const nf = norm(somme.get(cle(i))); for (let k = 0; k < 3; k++) this.nor[i * 3 + k] = nf[k]; }
    }
    /* ombrage d'un seul tenant : les facettes voisines à moins de 55° partagent leur normale, les vraies arêtes restent vives */
    adoucir() {
      const P = this.pos, N = this.nor, n = P.length / 3, faces = new Map(), face = [];
      const cle = i => this.os[i] + ":" + Math.round(P[i * 3] * 250) + "," + Math.round(P[i * 3 + 1] * 250) + "," + Math.round(P[i * 3 + 2] * 250);
      for (let i = 0; i < n; i += 3) {
        const [a, b, c] = [0, 1, 2].map(k => P.slice((i + k) * 3, (i + k) * 3 + 3)), v = cross(sub(b, a), sub(c, a));
        face.push([v, norm(v)]);
        for (let k = 0; k < 3; k++) { const q = cle(i + k); (faces.get(q) || faces.set(q, []).get(q)).push(i / 3); }
      }
      for (let i = 0; i < n; i++) {
        if (N[i * 3] || N[i * 3 + 1] || N[i * 3 + 2]) continue;
        const u = face[i / 3 | 0][1]; let s = [0, 0, 0];
        for (const f of faces.get(cle(i))) { const [v, w] = face[f]; if (u[0] * w[0] + u[1] * w[1] + u[2] * w[2] > .57) s = add(s, v); }
        const m = norm(s); N[i * 3] = m[0]; N[i * 3 + 1] = m[1]; N[i * 3 + 2] = m[2];
      }
      return this;
    }
    quad(a, b, c, d, col, o) { return this.tri(a, b, c, col, o).tri(a, c, d, col, o); }
    /* polygone plat, visible des deux côtés */
    plaque(pts, col, o) { for (let i = 1; i < pts.length - 1; i++) this.tri(pts[0], pts[i], pts[i + 1], col, o); return this; }

    /* bandes entre des anneaux de même taille */
    peau(anneaux, col, { bouts = [1, 1], o } = {}) {
      const n = anneaux[0].length, c = typeof col === "function" ? col : () => col, debut = this.pos.length / 3, lisse = o?.lisse;
      if (lisse) o = { ...o, uni: 1 };
      if (!o?.uni) { const ys = anneaux.flat().map(p => p[1]), bas = Math.min(...ys), haut = Math.max(...ys); if (haut - bas > .08) o = { ...o, deg: [bas, haut] }; }
      for (let j = 0; j < anneaux.length - 1; j++) for (let i = 0; i < n; i++) {
        const a = anneaux[j][i], b = anneaux[j][(i + 1) % n], d = anneaux[j + 1][i], e = anneaux[j + 1][(i + 1) % n], k = c(i, j);
        if (!k) continue;
        if (hasard(i, j, n) > .5) this.tri(a, d, b, k, o).tri(b, d, e, k, o); else this.tri(a, d, e, k, o).tri(a, e, b, k, o);
      }
      [0, anneaux.length - 1].forEach((j, f) => {
        if (!bouts[f]) return;
        const r = anneaux[j], m = mul(r.reduce(add), 1 / n), k = c(0, Math.max(0, j - 1));
        for (let i = 0; i < n; i++) f ? this.tri(m, r[(i + 1) % n], r[i], k, o) : this.tri(m, r[i], r[(i + 1) % n], k, o);
      });
      if (lisse) this.lisser(debut);
      return this;
    }
    /* révolution autour de y : profil [y, rx, rz, dz, dx] de haut en bas ; `carre` aplatit les flancs */
    /* moins de côtés quand `detail` baisse, pour tenir le budget de triangles */
    cotes(n) { return this.detail < 1 ? Math.max(Math.min(n, 5), Math.round(n * this.detail)) : n; }
    tour(profil, n, col, { carre = 1, phase = 0, bouts, o } = {}) {
      n = this.cotes(n);
      const f = v => Math.sign(v) * Math.pow(Math.abs(v), carre);
      return this.peau(profil.map(([y, rx, rz = rx, dz = 0, dx = 0]) => Array.from({ length: n }, (_, i) => {
        const a = i / n * TAU + phase;
        return [dx + f(Math.sin(a)) * rx, y, dz + f(Math.cos(a)) * rz];
      })), col, { bouts, o });
    }
    /* tube le long de points [x, y, z, rayon, aplat] */
    tube(pts, n, col, { bouts, o } = {}) {
      n = this.cotes(n);
      let u = null;
      return this.peau(pts.map((p, i) => {
        const t = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]));
        u = norm(u ? sub(u, mul(t, u[0] * t[0] + u[1] * t[1] + u[2] * t[2])) : cross(Math.abs(t[2]) > .9 ? [1, 0, 0] : [0, 0, 1], t));
        const v = cross(t, u);
        return Array.from({ length: n }, (_, k) => { const a = k / n * TAU; return add(p, add(mul(u, Math.cos(a) * p[3]), mul(v, Math.sin(a) * p[3] * (p[4] ?? 1)))); });
      }), col, { bouts, o });
    }
    boule(x, y, z, rx, ry, rz, col, { n = 9, m = 6, o } = {}) {
      if (this.detail < 1) {
        /* les petites boules (pois, boutons, boucles de laine) se contentent de peu de facettes */
        const g = Math.max(rx, ry, rz);
        if (g < .06) return this.tour([[y + ry, .004, .004, z, x], [y, rx * 1.15, rz * 1.15, z, x], [y - ry, .004, .004, z, x]], 4, col, { bouts: [0, 0], o });
        if (g < .1) { n = 5; m = 3; } else {
          /* les grosses boules (pompons, oreilles) doivent rester rondes */
          const d = this.detail; this.detail = 1;
          this.boule(x, y, z, rx, ry, rz, col, { n: Math.min(n, 8), m: Math.min(m, 4), o });
          this.detail = d; return this;
        }
      }
      return this.tour(Array.from({ length: m + 1 }, (_, j) => { const a = j / m * Math.PI, s = Math.max(.02, Math.sin(a)); return [y + Math.cos(a) * ry, rx * s, rz * s, z, x]; }), n, col, { bouts: [1, 1], o });
    }
    boite(x, y, z, l, h, p, col, o) {
      const a = l / 2, b = h / 2, c = p / 2, S = [[-a, -b, c], [a, -b, c], [a, b, c], [-a, b, c], [-a, -b, -c], [a, -b, -c], [a, b, -c], [-a, b, -c]].map(s => add(s, [x, y, z]));
      for (const [i, j, k, l2] of [[0, 1, 2, 3], [5, 4, 7, 6], [3, 2, 6, 7], [4, 5, 1, 0], [1, 5, 6, 2], [4, 0, 3, 7]]) this.quad(S[i], S[j], S[k], S[l2], col, o);
      return this;
    }
  }

  /* ── Shaders ── */
  /* aJ : la part de chaque sommet qui suit la jambe droite (os 7) ou gauche (os 8), pour les animations ; nulle sinon */
  const SQUELETTE = `uniform mat4 uOs[48]; layout(location=5) in vec2 aJ; mat4 os(float k){ return uOs[int(k)] * (1. - aJ.x - aJ.y) + uOs[7] * aJ.x + uOs[8] * aJ.y; }`;
  const VS = `#version 300 es
  layout(location=0) in vec3 aPos; layout(location=1) in vec3 aCol; layout(location=2) in vec2 aUv; layout(location=3) in float aOs; layout(location=4) in vec3 aNor;
  uniform mat4 uVP, uLum; ${SQUELETTE}
  out vec3 vPos, vObj, vCol, vNor; out vec2 vUv; out vec4 vLum;
  void main(){ mat4 A = os(aOs); vec4 p = A * vec4(aPos, 1.); vPos = p.xyz; vObj = aPos + aOs * 3.1; vNor = mat3(A) * aNor; vCol = aCol; vUv = aUv; vLum = uLum * p; gl_Position = uVP * p; }`;
  const OMBRE = `
  float ombre(vec4 l, float biais, float rayon){
    vec3 p = l.xyz / l.w * .5 + .5;
    if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1. || p.z > 1.) return 1.;
    float s = 0.;
    for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) s += texture(uCarte, vec3(p.xy + vec2(x, y) * rayon, p.z - biais));
    return s / 25.;
  }`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 vPos, vObj, vCol, vNor; in vec2 vUv; in vec4 vLum;
  uniform sampler2D uVisage; uniform sampler2DShadow uCarte; uniform vec3 uSoleil, uTeinte; uniform float uOmbre, uDoux;
  out vec4 c;
  ${OMBRE}
  void main(){
    float lisse = step(.25, dot(vNor, vNor));
    vec3 n = normalize(lisse > .5 ? vNor : cross(dFdx(vPos), dFdy(vPos)));
    float d = dot(n, uSoleil);
    float o = ombre(vLum, .004, .0011);
    /* dessin animé : un clair, une ombre, un passage court entre les deux */
    /* sur le visage, pas d'ombre portée : les taches des mèches passaient pour de la peinture */
    float l = smoothstep(mix(-.06, -.3, uDoux), mix(.22, .55, uDoux), d) * (vUv.x >= 0. ? 1. : smoothstep(.2, .65, o));
    if (vUv.x >= 2.) { c = vec4(texture(uVisage, vUv - vec2(2., 0.)).rgb, 1.); return; }
    vec3 teinte = vCol;
    float peint = 0.;
    if (vUv.x >= 0.) { vec4 f = texture(uVisage, vUv); teinte = mix(teinte, f.rgb, f.a); peint = f.a; }
    /* l'ombre reste colorée : rosée sur la peau, lavande ailleurs */
    float peau = step(vCol.b * 1.08, vCol.g) * step(vCol.g * 1.08, vCol.r) * step(.45, vCol.r);
    vec3 fonce = mix(mix(vec3(.80, .74, .91), vec3(.84, .755, .79), uDoux), vec3(.93, .79, .82), peau);
    vec3 lum = mix(fonce, vec3(1.035, 1.015, 1.), l);
    lum *= mix(vec3(.95, .91, .97), vec3(1.015), n.y * .5 + .5);
    /* la lumière est posée par-dessus des couleurs à plat : à uOmbre = 0 il ne reste que la couleur */
    lum = mix(vec3(1.), lum, uOmbre) * uTeinte;
    vec3 r = teinte * mix(lum, vec3(1.), peint * .35);
    r = mix(vec3(dot(r, vec3(.3, .59, .11))), r, mix(1.06, 1.1, uDoux));
    r = r * mix(.93, .945, uDoux) + mix(vec3(.068, .062, .074), vec3(.042, .036, .034), uDoux);
    c = vec4(min(r, vec3(.985, .975, .97)), 1.);
  }`;
  const VS_OMBRE = `#version 300 es
  layout(location=0) in vec3 aPos; layout(location=3) in float aOs;
  uniform mat4 uLum; ${SQUELETTE}
  void main(){ gl_Position = uLum * os(aOs) * vec4(aPos, 1.); }`;
  const FS_OMBRE = `#version 300 es
  precision mediump float; void main(){}`;
  const VS_SOL = `#version 300 es
  layout(location=0) in vec3 aPos; uniform mat4 uVP, uLum; out vec3 vPos; out vec4 vLum;
  void main(){ vPos = aPos; vLum = uLum * vec4(aPos, 1.); gl_Position = uVP * vec4(aPos, 1.); }`;
  const FS_SOL = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 vPos; in vec4 vLum; uniform sampler2DShadow uCarte; uniform vec4 uPieds; uniform vec3 uAssise; uniform float uSaut, uDoux; out vec4 c;
  ${OMBRE}
  void main(){
    float portee = (1. - ombre(vLum, .002, .0009)) * .5 * smoothstep(2.2, 1.3, length(vPos.xz));
    float a = length((vPos.xz - uPieds.xy) / vec2(.6, .66)), b = length((vPos.xz - uPieds.zw) / vec2(.6, .66)), d = length((vPos.xz - uAssise.xy) / vec2(.8, .7));
    float contact = max(max(smoothstep(1.15, .55, a), smoothstep(1.15, .55, b)), smoothstep(1.15, .55, d) * uAssise.z) * .3 * (1. - uSaut);
    float al = max(portee, contact);
    al *= mix(1., .8, uDoux);
    c = vec4(mix(vec3(.56, .53, .76), vec3(.70, .58, .56), uDoux) * al, al);
  }`;

  /* lumière : direction (degrés autour de la figurine, hauteur), teinte, force des ombres (0 = aplats purs) */
  const LUMIERE = { direction: -53, hauteur: 43, teinte: "#FFFFFF", ombres: 1 };
  function eclairage(o) {
    const l = { ...LUMIERE, ...o }, a = l.direction * Math.PI / 180, e = clamp(l.hauteur, 5, 85) * Math.PI / 180;
    const soleil = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
    return { ...l, soleil, rgb: hex(l.teinte), vp: M.mul(M.ortho(-3.4, 3.4, -3.6, 3.6, 1, 20), M.vise(add(mul(soleil, 9), [0, 2, 0]), [0, 2, 0])) };
  }

  function programme(gl, vs, fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
      gl.attachShader(p, o);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    return { p, u: n => u[n] ?? (u[n] = gl.getUniformLocation(p, n)) };
  }

  function mount(canvas, opts = {}) {
    /* par défaut des chibis ; les animaux fournissent leur propre fabrique */
    const fabrique = opts.fabrique || (c => c.animation && window.ChibiAnim ? ChibiAnim.figurine(c) : ChibiPieces.figurine(c));
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!gl) return null;
    const P = programme(gl, VS, FS), PO = programme(gl, VS_OMBRE, FS_OMBRE), PS = programme(gl, VS_SOL, FS_SOL);

    const carte = gl.createTexture();
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, carte);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, carte, 0);
    gl.drawBuffers([gl.NONE]);

    const vao = gl.createVertexArray(), tampons = [0, 1, 2, 3, 4, 5].map(() => gl.createBuffer()), textures = new Map();
    gl.bindVertexArray(vao);
    tampons.forEach((b, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, [3, 3, 2, 1, 3, 2][i], gl.FLOAT, false, 0, 0); });
    const sol = gl.createVertexArray();
    gl.bindVertexArray(sol);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-5, 0, -5, -5, 0, 5, 5, 0, 5, -5, 0, -5, 5, 0, 5, 5, 0, -5]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

    let cfg = { ...opts.config }, fig, n = 0, yaw = opts.yaw ?? 0, pitch = opts.pitch ?? .13, zoom = 1, tourne = 0;
    let saisie = null, visible = true, anim = 0, avant = 0, t0 = performance.now();
    const fige = !!opts.static;

    function monte() {
      fig = fabrique(cfg);
      const S = fig.sculpture;
      n = S.pos.length / 3;
      gl.bindVertexArray(vao);
      [S.pos, S.col, S.uv, S.os, S.nor, S.jambe || new Float32Array(n * 2)].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, tampons[i]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); });
      textures.forEach(t => gl.deleteTexture(t)); textures.clear();
    }
    function visage(expr) {
      let t = textures.get(expr);
      gl.activeTexture(gl.TEXTURE0);
      if (!t) {
        t = gl.createTexture(); textures.set(expr, t);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fig.visage(expr));
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      gl.bindTexture(gl.TEXTURE_2D, t);
    }

    let lum = eclairage(opts.lumiere);
    function rendu(t) {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const L = Math.round((canvas.clientWidth || 300) * dpr), H = Math.round((canvas.clientHeight || 340) * dpr);
      if (canvas.width !== L || canvas.height !== H) { canvas.width = L; canvas.height = H; }
      const etat = fig.anime(fige ? 0 : t);
      const os = new Float32Array(768);
      etat.os.forEach((m, i) => os.set(m, i * 16));

      gl.enable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, 2048, 2048);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(PO.p);
      gl.uniformMatrix4fv(PO.u("uLum"), false, lum.vp);
      gl.uniformMatrix4fv(PO.u("uOs"), false, os);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, n);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, L, H);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      /* cadrage : toute la figurine, chapeau compris */
      const asp = L / H, fov = .36, haut = (opts.cadrage ?? 5.95) / zoom, dist = haut / 2 / Math.tan(fov / 2) / Math.min(1, asp / .78);
      const cible = [0, fig.visee ?? opts.visee ?? 2.69, 0];
      const oeil = add(cible, mul([Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)], dist));
      const vp = M.mul(M.persp(fov, asp, .5, 80), M.vise(oeil, cible));
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, carte);

      gl.useProgram(PS.p);
      gl.uniformMatrix4fv(PS.u("uVP"), false, vp);
      gl.uniformMatrix4fv(PS.u("uLum"), false, lum.vp);
      gl.uniform1i(PS.u("uCarte"), 1);
      gl.uniform4fv(PS.u("uPieds"), fig.pieds); gl.uniform3fv(PS.u("uAssise"), fig.assise); gl.uniform1f(PS.u("uSaut"), etat.saut); gl.uniform1f(PS.u("uDoux"), fig.doux ? 1 : 0);
      gl.depthMask(false);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(sol);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.disable(gl.BLEND); gl.depthMask(true);

      gl.useProgram(P.p);
      gl.uniformMatrix4fv(P.u("uVP"), false, vp);
      gl.uniformMatrix4fv(P.u("uLum"), false, lum.vp);
      gl.uniformMatrix4fv(P.u("uOs"), false, os);
      gl.uniform3fv(P.u("uSoleil"), lum.soleil); gl.uniform3fv(P.u("uTeinte"), lum.rgb); gl.uniform1f(P.u("uOmbre"), lum.ombres); gl.uniform1f(P.u("uDoux"), fig.doux ? 1 : 0);
      gl.uniform1i(P.u("uVisage"), 0);
      gl.uniform1i(P.u("uCarte"), 1);
      visage(etat.expr);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, n);
    }

    function boucle(maintenant) {
      anim = 0;
      const dt = Math.min(.05, (maintenant - avant) / 1000 || 0);
      avant = maintenant;
      if (tourne && !saisie) yaw += dt * tourne;
      rendu((maintenant - t0) / 1000);
      if (visible && !fige) anim = requestAnimationFrame(boucle);
    }
    const relance = () => { if (!anim) anim = requestAnimationFrame(boucle); };

    if (opts.interactive !== false) {
      canvas.style.touchAction = "pan-y";
      canvas.addEventListener("pointerdown", e => { saisie = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener("pointermove", e => {
        if (!saisie) return;
        yaw -= (e.clientX - saisie[0]) * .012;
        pitch = clamp(pitch + (e.clientY - saisie[1]) * .007, -.1, .7);
        saisie = [e.clientX, e.clientY];
        relance();
      });
      for (const ev of ["pointerup", "pointercancel"]) canvas.addEventListener(ev, () => { saisie = null; });
      canvas.addEventListener("wheel", e => {
        if (!opts.allowZoom) return;
        e.preventDefault();
        zoom = clamp(zoom * (e.deltaY > 0 ? .93 : 1.075), .7, 2);
        relance();
      }, { passive: false });
    }
    const veille = new IntersectionObserver(v => { visible = v[v.length - 1].isIntersecting; if (visible) relance(); });
    veille.observe(canvas);
    const taille = new ResizeObserver(() => relance());
    taille.observe(canvas);
    monte();
    rendu(0);
    relance();

    return {
      setConfig(c) { cfg = { ...c }; monte(); relance(); },
      setYaw(y) { yaw = y; relance(); },
      setLumiere(o) { lum = eclairage({ ...lum, ...o }); relance(); },
      setSpin(v) { tourne = v ? .7 : 0; relance(); },
      renderNow(t) { rendu(t ?? (performance.now() - t0) / 1000); },
      destroy() { cancelAnimationFrame(anim); veille.disconnect(); taille.disconnect(); }
    };
  }

  /* export Wavefront : maillage posé, couleurs aux sommets, visage en texture (.mtl + .png) */
  function versOBJ(cfg, nom = "chibi") {
    const fig = ChibiPieces.figurine(cfg), S = fig.sculpture, os = fig.anime(0).os;
    const f = v => v.toFixed(4), l = [`# Synapse Chibi-Toy - ${nom}`, `mtllib ${nom}.mtl`, `o ${nom}`];
    const n = S.pos.length / 3;
    for (let i = 0; i < n; i++) l.push(`v ${M.point(os[S.os[i]], S.pos.slice(i * 3, i * 3 + 3)).map(f).join(" ")} ${S.col.slice(i * 3, i * 3 + 3).map(f).join(" ")}`);
    for (let i = 0; i < n; i++) l.push(S.uv[i * 2] < 0 ? "vt 0.0100 0.9900" : `vt ${f(S.uv[i * 2])} ${f(1 - S.uv[i * 2 + 1])}`);
    let mat = "";
    for (let i = 0; i < n; i += 3) {
      const m = S.uv[i * 2] < 0 ? "corps" : "visage";
      if (m !== mat) { mat = m; l.push(`usemtl ${m}`); }
      l.push(`f ${i + 1}/${i + 1} ${i + 2}/${i + 2} ${i + 3}/${i + 3}`);
    }
    return { obj: l.join("\n"), mtl: `newmtl corps\nKd 1 1 1\nnewmtl visage\nKd 1 1 1\nmap_Kd ${nom}_visage.png\n`, visage: fig.visage(fig.cfg.expr) };
  }

  return { mount, versOBJ, Sculpteur, M, nuance, hex };
})();
