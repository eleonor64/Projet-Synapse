/* ════ Volumes 3D (v0.8.10) — moteur maison : WebGL2 seul, aucune bibliothèque, rien à télécharger ════
   Passe 1 : ombre portée. Passe 2 : lumière, numéro de pièce, profondeur, normale. Passe 3 : tirage (trame légère + trait d'encre).
   L'image n'est recalculée que si quelque chose bouge. */
const Vol3D = (() => {
const V = {
  sub: (a, b) => a.map((v, i) => v - b[i]), cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm: a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); },
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; },
  look(e, t, up) { const z = V.norm(V.sub(e, t)), x = V.norm(V.cross(up, z)), y = V.cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]); },
  persp(f, a, n, r) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); },
  ortho(s, n, r) { return new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (r - n), 0, 0, 0, -(r + n) / (r - n), 1]); }
};
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

/* Fabrique de volumes : position, normale, cannelure (−1 = lisse) */
class Forme {
  constructor() { this.d = []; }
  tri(a, b, c, na, nb, nc, k) { const n = na ? null : V.norm(V.cross(V.sub(b, a), V.sub(c, a))); [[a, na], [b, nb], [c, nc]].forEach(([p, m], i) => this.d.push(...p, ...(m || n), k ? k[i] : -1)); return this; }
  quad(a, b, c, d, k) { const n = k && V.norm(V.cross(V.sub(b, a), V.sub(c, a))); return this.tri(a, b, c, n, n, n, k).tri(a, c, d, n, n, n, k); }
  /* Boîte à fruit : base (x0..x1, z0..z1) en y0, resserrée de « r » en y1 */
  boite(x0, x1, y0, y1, z0, z1, r = 0) {
    const A = [x0, y0, z0], B = [x1, y0, z0], C = [x1, y0, z1], D = [x0, y0, z1], E = [x0 + r, y1, z0 + r], F = [x1 - r, y1, z0 + r], G = [x1 - r, y1, z1 - r], H = [x0 + r, y1, z1 - r];
    return this.quad(D, C, G, H).quad(B, A, E, F).quad(C, B, F, G).quad(A, D, H, E).quad(H, G, F, E).quad(A, B, C, D);
  }
  /* Tige ronde entre deux points quelconques */
  tige(a, b, r, seg = 8) { const w = V.norm(V.sub(b, a)), u = V.norm(V.cross(Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0], w)), v = V.cross(w, u), P = (c, t) => c.map((x, i) => x + r * (Math.cos(t) * u[i] + Math.sin(t) * v[i])); for (let i = 0; i < seg; i++) { const s = i / seg * 2 * Math.PI, t = (i + 1) / seg * 2 * Math.PI; this.quad(P(a, s), P(a, t), P(b, t), P(b, s)).tri(b, P(b, s), P(b, t)).tri(a, P(a, t), P(a, s)); } return this; }
  /* Volume de révolution : profil [[rayon, y], …] */
  tour(x, z, profil, seg = 20, cannelures = 0) {
    for (let j = 0; j < profil.length - 1; j++) {
      const [r0, y0] = profil[j], [r1, y1] = profil[j + 1], sl = (r0 - r1) / ((y1 - y0) || 1e-6);
      for (let i = 0; i < seg; i++) {
        const a = i / seg * 2 * Math.PI, b = (i + 1) / seg * 2 * Math.PI, p = (r, t, y) => [x + r * Math.cos(t), y, z + r * Math.sin(t)], n = t => V.norm([Math.cos(t), sl, Math.sin(t)]);
        const k0 = cannelures ? i / seg * cannelures : -1, k1 = cannelures ? (i + 1) / seg * cannelures : -1;
        if (r0 > 0) this.tri(p(r0, a, y0), p(r1, b, y1), p(r0, b, y0), n(a), n(b), n(b), [k0, k1, k1]);
        if (r1 > 0) this.tri(p(r0, a, y0), p(r1, a, y1), p(r1, b, y1), n(a), n(a), n(b), [k0, k0, k1]);
      }
    }
    return this;
  }
  dorique(x, z, y, h, r, haut = .777) {
    const c = h * .041, s = h - 2 * c, e = [[0, y + .04], [r, y + .04]]; // fond fermé : la coupe se lit en plein
    for (let i = 0; i <= 5; i++) { const t = i / 5; e.push([r * (1 - (1 - haut) * t + .018 * Math.sin(Math.PI * t)), y + s * t]); } // léger renflement : l'entasis
    this.tour(x, z, e, 20, 20).tour(x, z, [[r * haut, y + s], [r * 1.03, y + s + c]], 20);
    const a = r * 1.06; return this.boite(x - a, x + a, y + s + c, y + h, z - a, z + a);
  }
  /* Anneau rectangulaire : axes ±X, ±Z, largeur w */
  anneau(X, Z, y0, y1, w) { const h = w / 2; return this.boite(-X - h, X + h, y0, y1, Z - h, Z + h).boite(-X - h, X + h, y0, y1, -Z - h, -Z + h).boite(X - h, X + h, y0, y1, -Z + h, Z - h).boite(-X - h, -X + h, y0, y1, -Z + h, Z - h); }
}

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in float k;
uniform mat4 M, S; uniform vec3 off, sc, gr; uniform vec2 rot, rz, rx; out vec3 vp, vn, vs; out float vk, vd, vg; // vg : place dans le dégradé de la pièce (v0.9.30)
void main(){ mat3 Y = mat3(rot.x, 0, -rot.y, 0, 1, 0, rot.y, 0, rot.x); mat3 Z = mat3(rz.x, rz.y, 0, -rz.y, rz.x, 0, 0, 0, 1); mat3 X = mat3(1, 0, 0, 0, rx.x, rx.y, 0, -rx.y, rx.x); vec3 q = Y * (X * (Z * (p * sc))) + off; vp = q; vn = Y * (X * (Z * (n / max(sc, vec3(.001))))); vk = k; vg = p.x * gr.x + p.y * gr.y + gr.z; vec4 s = S * vec4(q, 1.); vs = s.xyz * .5 + .5; gl_Position = M * vec4(q, 1.); vd = gl_Position.w; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2D;
in vec3 vp, vn, vs; in float vk, vd, vg; uniform sampler2D sh; uniform vec3 L; uniform float id, far, clipY, quart, pass, sol, ombre; uniform vec3 amb;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){
  if (vp.y > clipY) discard;
  if (quart > .5 && vp.x > 0. && vp.z > 0.) discard;
  if (pass < .5) { o0 = vec4(1.); return; }
  vec3 n = normalize(vn); float lam = max(dot(n, L), 0.), s = 0.;
  vec2 sp = vs.xy * 2048. - .5, sf = fract(sp); ivec2 si = ivec2(floor(sp)); // comparaison faite ici : sous WebKit, celle du matériel (sampler2DShadow) peut tout mettre à l'ombre
  for (int i = 0; i < 16; i++) { ivec2 c = ivec2(i % 4 - 1, i / 4 - 1); vec2 w = vec2(c.x < 0 ? 1. - sf.x : c.x > 1 ? sf.x : 1., c.y < 0 ? 1. - sf.y : c.y > 1 ? sf.y : 1.); s += w.x * w.y * step(vs.z - .0022, texelFetch(sh, clamp(si + c, ivec2(0), ivec2(2047)), 0).r); }
  s /= 9.; if (vs.z > 1. || any(lessThan(vs.xy, vec2(0.))) || any(greaterThan(vs.xy, vec2(1.)))) s = 1.;
  s = mix(1., s, ombre);
  float t = sol > .5 ? mix(.45, 1., s) : amb.x + amb.y * n.y + amb.z * lam * s;
  if (vk >= 0.) { float w = fwidth(vk), f = abs(fract(vk) - .5) * 2.; t *= mix(1., .62, smoothstep(.55, 1., f) * (1. - smoothstep(.25, .8, w))); }
  if (vk < -1.5) t = 1.; // face de coupe : aplat sans trame
  if (!gl_FrontFacing) { t = .12; n = vec3(0., 1., 0.); }
  float d = clamp(vd / far, 0., .999) * 255.;
  o0 = vec4(clamp(t, 0., 1.), id / 255., floor(d) / 255., fract(d)); o1 = vec4(n * .5 + .5, clamp(vg, 0., 1.));
}`;
const VQ = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0., 1.); }`;
const FQ = `#version 300 es
precision highp float; uniform sampler2D a, b; uniform vec3 fond[40], encre[40], papier, trait, ciel; uniform float aCiel; uniform float soude[40], px, trame, sel, flash, encrage, pli, vide, degId; uniform vec4 deg[4]; out vec4 o;
float D(vec4 t){ return (t.z * 255. + t.w) / 255.; }
float h(vec2 p){ return fract(sin(dot(floor(p), vec2(12.99, 78.23))) * 43758.5); }
void main(){
  ivec2 c = ivec2(gl_FragCoord.xy), m = textureSize(a, 0) - 1; vec4 t = texelFetch(a, c, 0); vec3 n = texelFetch(b, c, 0).xyz * 2. - 1.;
  int id = int(t.y * 255. + .5), w = int(max(1., px * .5)); float d = D(t), e = 0., arete = 0.;
  ivec2 q[2] = ivec2[2](ivec2(w, 0), ivec2(0, w));
  for (int i = 0; i < 2; i++) {
    vec4 u = texelFetch(a, clamp(c + q[i], ivec2(0), m), 0), v = texelFetch(a, clamp(c - q[i], ivec2(0), m), 0);
    int iu = max(1, int(u.y * 255. + .5)), iv = max(1, int(v.y * 255. + .5)), ic = max(1, id);
    if ((iu != ic && (soude[iu] < .5 || soude[iu] != soude[ic])) || (iv != ic && (soude[iv] < .5 || soude[iv] != soude[ic]))) e = 1.;
    if (id > 1) { if (abs(D(u) + D(v) - 2. * d) > .012 * d) e = 1.;
      vec3 nu = texelFetch(b, clamp(c + q[i], ivec2(0), m), 0).xyz * 2. - 1., nv = texelFetch(b, clamp(c - q[i], ivec2(0), m), 0).xyz * 2. - 1.; if (dot(nu, nv) < .6) e = max(e, .75); if (iu == id && iv == id && dot(normalize(nu), normalize(nv)) < .998) arete = 1.; }
  }
  vec3 col = papier; float k = 0.;
  if (id == 0 && aCiel > .5) { float s = smoothstep(.1, 1., float(c.y) / float(m.y)); vec2 g = mat2(.866, .5, -.5, .866) * gl_FragCoord.xy / px * .9; float pat = .5 + .25 * (cos(g.x) + cos(g.y)); col = mix(papier, ciel, mix(s, smoothstep(pat - .1, pat + .1, s), .22)); } // v0.9.30 : un ciel, trame légère
  if (id > 0) {
    float cov = clamp((1. - t.x) * 1.08, 0., 1.); vec2 g = mat2(.866, .5, -.5, .866) * gl_FragCoord.xy / px * 1.75;
    float pat = .5 + .25 * (cos(g.x) + cos(g.y)); k = mix(cov * .74, smoothstep(pat - .2, pat + .2, cov) * smoothstep(.02, .12, cov), trame);
    vec3 F = id == 1 ? papier : fond[id], E = encre[id];
    if (id > 1 && abs(degId - float(id)) < .5) { float g = texelFetch(b, c, 0).w; F = deg[0].rgb; for (int i = 1; i < 4; i++) F = mix(F, deg[i].rgb, clamp((g - deg[i - 1].w) / max(.001, deg[i].w - deg[i - 1].w), 0., 1.)); E = mix(F, trait, .62); } // v0.9.30 : pièce en dégradé
    col = mix(F, E, k);
    if (id > 1 && sel > 1.5) { if (abs(sel - float(id)) < .5) col = mix(vec3(.98, .87, .22), vec3(.55, .4, .06), k); else { float gr = dot(col, vec3(.3, .59, .11)); col = mix(col, vec3(gr) * vec3(.96, .97, 1.), .72); } }
    if (id > 1 && abs(flash - float(id)) < .5) col = mix(col, mix(vec3(.86, .25, .38), encre[id], k), .85);
  }
  if (pli > 0. && id > 1) col = mix(col, min(vec3(1.), col * 1.12 + .06), arete * pli); // v0.9.30 : pli du papier, plus clair que la facette
  col += (h(gl_FragCoord.xy / max(1., px * .75)) - .5) * .022;
  o = vide > .5 && id == 0 ? vec4(0.) : vec4(mix(col, trait, e * (id == 1 ? .0 : encrage)), 1.);
}`;

function programme(gl, vs, fs) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
  gl.linkProgram(p); const u = {};
  return { p, u: n => n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)) };
}
const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Boucle commune : ne dessine que visible et seulement si l'état change ; tout est libéré dès que le canevas quitte la page */
const vivants = new Map();
function balaie() { vivants.forEach((fin, cv) => { if (!cv.isConnected) { vivants.delete(cv); fin(); } }); }
let gardien = null;
function boucle(cv, gl, image) {
  let vu = false, prevu = false, dernier = 0, mort = false;
  const tour = t => { prevu = false; if (mort || !vu || document.hidden) return; const dt = Math.min(.05, (t - dernier) / 1000 || .016); dernier = t; if (image(dt)) demande(); };
  const demande = () => { if (!prevu && !mort) { prevu = true; requestAnimationFrame(tour); } };
  const io = new IntersectionObserver(e => { vu = e[e.length - 1].isIntersecting; if (vu) demande(); }, { rootMargin: "80px" }); io.observe(cv);
  const ro = new ResizeObserver(demande), mo = new MutationObserver(demande), mq = matchMedia("(prefers-color-scheme: dark)"); ro.observe(cv);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); mq.addEventListener("change", demande); document.addEventListener("visibilitychange", demande);
  if (!gardien) { gardien = new MutationObserver(balaie); gardien.observe(document.body, { childList: true, subtree: true }); }
  vivants.set(cv, () => { mort = true; io.disconnect(); ro.disconnect(); mo.disconnect(); mq.removeEventListener("change", demande); document.removeEventListener("visibilitychange", demande); const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); });
  return demande;
}
/* Glisser tourne, deux doigts ou la molette rapprochent, un toucher bref désigne une partie */
function gestes(cv, tourne, touche, zoome) {
  const p = new Map(); let bouge = 0, ecart = 0;
  const dist = () => { const [a, b] = [...p.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  cv.addEventListener("pointerdown", e => { if (!p.size) bouge = 0; p.set(e.pointerId, [e.clientX, e.clientY]); if (p.size === 2) { ecart = dist(); bouge = 99; } try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
  cv.addEventListener("pointermove", e => { const q = p.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; bouge += Math.abs(dx) + Math.abs(dy); p.set(e.pointerId, [e.clientX, e.clientY]);
    if (p.size === 2) { const d = dist(); if (zoome && ecart) zoome(ecart / (d || 1)); ecart = d; } else tourne(dx, dy); });
  const fin = e => { if (e.type === "pointerup" && p.size === 1 && p.has(e.pointerId) && bouge < 8 && touche) { const r = cv.getBoundingClientRect(); touche((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); } p.delete(e.pointerId); };
  cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", fin);
  if (zoome) cv.addEventListener("wheel", e => { e.preventDefault(); zoome(e.deltaY > 0 ? 1.08 : 1 / 1.08); }, { passive: false });
  cv.addEventListener("keydown", e => { const k = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key]; if (k) { e.preventDefault(); tourne(...k); } else if (zoome && (e.key === "+" || e.key === "-")) zoome(e.key === "-" ? 1.15 : 1 / 1.15); });
}

/* Une maquette : pieces = [{nom, forme, fond, encre, pose(etat) → {off, sc, cache}}], id de pièce = rang + 2 */
function maquette(cv, o) {
  const gl = cv.getContext("webgl2", { antialias: false, powerPreference: "low-power" }); if (!gl) return null;
  const R = o.rayon, etat = { ...o.etat }, but = { ...o.etat }; let G, sel = -1, flash = -1, trame = o.trame === undefined ? .3 : o.trame, dernieres = 0; const encrage = o.encrage === undefined ? .6 : o.encrage, amb = o.amb || [.3, .1, .72];
  const init = () => {
    G = { m: programme(gl, VS, FS), q: programme(gl, VQ, FQ), w: 0, h: 0, vide: gl.createVertexArray() };
    const sol = new Forme(), s = R * 6; sol.quad([-s, o.sol, s], [s, o.sol, s], [s, o.sol, -s], [-s, o.sol, -s]);
    G.pieces = [{ forme: sol, sol: 1 }, ...o.pieces].map(p => { const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, p.forme.d instanceof Float32Array ? p.forme.d : new Float32Array(p.forme.d), gl.STATIC_DRAW); [[3, 0], [3, 12], [1, 24]].forEach(([n, d], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, d); }); return { p, vao, b, n: p.forme.d.length / 7 }; });
    G.st = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, G.st); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
    G.sf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, G.sf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, G.st, 0); gl.drawBuffers([gl.NONE]);
    G.f = gl.createFramebuffer();
  };
  const taille = () => {
    const d = Math.max(o.fin ? 2 : 1.5, Math.min(o.fin || 2, (devicePixelRatio || 1) * (o.fin ? 1.5 : 1))), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return false; if (w === G.w && h === G.h) return true;
    cv.width = G.w = w; cv.height = G.h = h; G.px = d; (G.t || []).forEach(t => gl.deleteTexture(t)); if (G.z) gl.deleteRenderbuffer(G.z);
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.f); G.t = [0, 1].map(i => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); return t; });
    G.z = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, G.z); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, G.z); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); return true;
  };
  const dessine = () => {
    const t0 = performance.now(), { m, q } = G, e = etat, cp = Math.cos(e.pitch), fov = e.fov, asp = G.w / G.h, dist = e.dist * (e.zoom || 1) * Math.max(1, (o.large || 1.52 - .3 * (e.ecl || 0)) / asp) * (.62 / Math.tan(fov / 2)) * .5;
    const tx = e.tx || 0, tz = e.tz || 0, cible = [tx, e.cy, tz], oeil = [tx + Math.sin(e.yaw) * cp * dist, e.cy + Math.sin(e.pitch) * dist, tz + Math.cos(e.yaw) * cp * dist], far = dist + R * 5;
    const M = V.mul(V.persp(fov, asp, Math.max(.5, dist - R * 3), far + R * 4), V.look(oeil, cible, [0, 1, 0])), L = V.norm(o.lumiere || [.36, .72, .6]);
    const S = V.mul(V.ortho(R * 1.55, 1, R * 8), V.look(L.map((v, i) => v * R * 4 + cible[i]), cible, [0, 1, 0]));
    const passe = (mat, ombre) => { gl.uniformMatrix4fv(m.u("M"), false, mat); gl.uniform1f(m.u("pass"), ombre ? 0 : 1);
      G.pieces.forEach(({ p, vao, n }, i) => { if ((ombre && (p.sol || p.dessus)) || (p.sol && e.plat > .5)) return; const z = p.pose ? p.pose(e) : {}; if (z.cache || !n) return; if (!ombre) gl.depthFunc(p.dessus ? gl.ALWAYS : gl.LESS); gl.uniform2f(m.u("rot"), Math.cos(z.ry || 0), Math.sin(z.ry || 0)); gl.uniform2f(m.u("rz"), Math.cos(z.rz || 0), Math.sin(z.rz || 0)); gl.uniform2f(m.u("rx"), Math.cos(z.rx || 0), Math.sin(z.rx || 0)); gl.uniform3fv(m.u("off"), z.off || [0, 0, 0]); gl.uniform3fv(m.u("sc"), z.sc || [1, 1, 1]); gl.uniform3fv(m.u("gr"), p.deg ? p.deg.axe : [0, 0, 1]); gl.uniform1f(m.u("id"), i + 1); gl.uniform1f(m.u("sol"), p.sol ? 1 : 0); gl.uniform1f(m.u("clipY"), p.sol ? 1e6 : e.clip); gl.uniform1f(m.u("quart"), e.quart > .5 && !p.entier ? 1 : 0); gl.bindVertexArray(vao); gl.drawArrays(gl.TRIANGLES, 0, n); }); gl.depthFunc(gl.LESS); };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.useProgram(m.p); gl.uniformMatrix4fv(m.u("S"), false, S); gl.uniform3fv(m.u("L"), L); gl.uniform3fv(m.u("amb"), amb); gl.uniform1f(m.u("far"), far); gl.uniform1i(m.u("sh"), 2); gl.uniform1f(m.u("ombre"), e.ombre === undefined ? 1 : e.ombre);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, G.sf); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT); passe(S, true);
    gl.bindTexture(gl.TEXTURE_2D, G.st); gl.bindFramebuffer(gl.FRAMEBUFFER, G.f); gl.viewport(0, 0, G.w, G.h); gl.clearColor(1, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (o.recto) gl.enable(gl.CULL_FACE); passe(M, false); gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST); gl.useProgram(q.p); G.t.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.uniform1i(q.u("a"), 0); gl.uniform1i(q.u("b"), 1);
    const c = couleurs(), f = new Float32Array(120), en = new Float32Array(120), so = new Float32Array(40); /* 38 pièces au plus */ en.set(c.ombre, 3); o.pieces.forEach((p, i) => { f.set(hex(p.fond), (i + 2) * 3); en.set(hex(p.encre), (i + 2) * 3); so[i + 2] = p.soude || 0; });
    const id = o.pieces.findIndex(p => p.deg), dg = new Float32Array(16); if (id >= 0) { const l = o.pieces[id].deg.tons; [0, 1, 2, 3].forEach(i => { const [t, p] = l[Math.min(i, l.length - 1)]; dg.set([...hex(t), p], i * 4); }); } gl.uniform1f(q.u("degId"), id + 2 > 1.5 ? id + 2 : -9); gl.uniform4fv(q.u("deg"), dg); // une seule pièce en dégradé par maquette, quatre tons au plus
    gl.uniform3fv(q.u("fond"), f); gl.uniform3fv(q.u("encre"), en); gl.uniform3fv(q.u("papier"), o.page ? hexCss("--bg") || c.papier : c.papier); gl.uniform3fv(q.u("trait"), hex("#14262A")); gl.uniform1f(q.u("aCiel"), o.ciel ? 1 : 0); if (o.ciel) gl.uniform3fv(q.u("ciel"), hex(o.ciel[sombre() ? 1 : 0])); gl.uniform1f(q.u("px"), G.px); gl.uniform1f(q.u("trame"), trame); gl.uniform1f(q.u("encrage"), encrage); gl.uniform1f(q.u("pli"), o.pli || 0); gl.uniform1f(q.u("vide"), o.vide ? 1 : 0); gl.uniform1fv(q.u("soude"), so); gl.uniform1f(q.u("sel"), sel + 2); gl.uniform1f(q.u("flash"), flash < 0 ? -9 : flash + 2);
    gl.bindVertexArray(G.vide); gl.drawArrays(gl.TRIANGLES, 0, 3); dernieres = performance.now() - t0; G.M = M; if (o.apres) o.apres(api);
  };
  init();
  const demande = boucle(cv, gl, dt => {
    if (gl.isContextLost() || !taille()) return false; let vif = false; const k = calme() ? 1 : 1 - Math.exp(-dt * 8);
    for (const n in but) { const d = but[n] - etat[n]; if (Math.abs(d) > 1e-4 * (1 + Math.abs(but[n]))) { etat[n] += d * k; vif = true; } else etat[n] = but[n]; }
    if (o.vie && !calme() && o.vie(etat, dt)) vif = true; /* v0.9.30 : un personnage respire même quand on ne le touche pas */
    dessine(); return vif;
  });
  cv.addEventListener("webglcontextlost", e => e.preventDefault()); cv.addEventListener("webglcontextrestored", () => { init(); demande(); });
  const api = {
    va(x) { Object.assign(but, x); demande(); }, but, etat, demande, choisir(i) { sel = i; demande(); }, faux(i) { flash = i; demande(); setTimeout(() => { flash = -1; demande(); }, 700); }, trame(v) { trame = v; demande(); }, rendu() { if (taille()) dessine(); }, quandTouche: null, ms: () => dernieres,
    /* v0.9.30 : change la forme d'une pièce sans refaire la maquette */
    recharge(i, forme) { o.pieces[i].forme = forme; const g = G.pieces[i + 1]; gl.bindVertexArray(g.vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(forme.d), gl.STATIC_DRAW); [[3, 0], [3, 12], [1, 24]].forEach(([n, d], k) => gl.vertexAttribPointer(k, n, gl.FLOAT, false, 28, d)); gl.deleteBuffer(g.b); g.b = b; g.n = forme.d.length / 7; demande(); }, pieces: o.pieces,
    /* v0.9.20 : où tombe un point de la maquette sur le canevas (0..1 depuis le coin haut gauche) ; null avant le premier tirage */
    ecran(x, y, z) { const M = G.M; if (!M) return null; const w = M[3] * x + M[7] * y + M[11] * z + M[15]; return w <= 0 ? null : [(M[0] * x + M[4] * y + M[8] * z + M[12]) / w * .5 + .5, .5 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / w * .5, w]; },
    piece(x, y) { gl.bindFramebuffer(gl.FRAMEBUFFER, G.f); gl.readBuffer(gl.COLOR_ATTACHMENT0); const b = new Uint8Array(4); gl.readPixels(Math.floor(x * G.w), Math.floor(y * G.h), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); return b[1] - 2; }
  };
  gestes(cv, (dx, dy) => { if (o.glisse && o.glisse(dx, dy, api)) return demande(); but.yaw -= dx * .008; but.pitch = Math.max(o.bas === undefined ? .04 : o.bas, Math.min(1.5, but.pitch + dy * .006)); demande(); },
    (x, y) => api.quandTouche && api.quandTouche(api.piece(x, y)), k => { but.zoom = Math.max(.35, Math.min(1.6, (but.zoom || 1) * k)); etat.zoom = etat.zoom || 1; demande(); });
  return api;
}
function sombre() { const t = document.documentElement.dataset.theme; return t === "dark" || t === "light" ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches; }
/* fond de la page elle-même, pour une maquette posée sans cadre */
function hexCss(v) { const h = getComputedStyle(document.documentElement).getPropertyValue(v).trim(); return /^#[0-9a-f]{6}$/i.test(h) ? hex(h) : null; }
function couleurs() { return sombre() ? { papier: hex("#17191B"), ombre: hex("#050607") } : { papier: hex("#F0EEE9"), ombre: hex("#8C93B8") }; }
return { V, Forme, hex, programme, calme, boucle, gestes, maquette, VQ, vivants, balaie };
})();
