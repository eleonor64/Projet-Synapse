/* ════ L'atelier 3D commun (v0.9.83) : volumes à bords arrondis, usure des arêtes, ombre portée, reflets d'un studio inventé ════
   Sert au lecteur de cassettes (98-lecteur.js) et au carnet de l'onglet Cours (98a-carnet.js). Tout est calculé ici, rien n'est téléchargé. */
const Atelier3D = (() => {
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lin = (a, b, t) => clamp((t - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
const doux = (a, b, t) => { const u = lin(a, b, t); return u * u * u * (u * (u * 6 - 15) + 10); }, mi = (a, b, t) => { const u = lin(a, b, t); return u * u * (3 - 2 * u); };
const Q = { ax(x, y, z, a) { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; },
  mul: (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]],
  rot(q, v) { const [x, y, z, w] = q, a = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * a[0] + y * a[2] - z * a[1], v[1] + w * a[1] + z * a[0] - x * a[2], v[2] + w * a[2] + x * a[1] - y * a[0]]; },
  slerp(a, b, t) { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; if (d < 0) { b = b.map(v => -v); d = -d; } if (d > .9995) { const r = a.map((v, i) => mix(v, b[i], t)), l = Math.hypot(...r); return r.map(v => v / l); } const o = Math.acos(d), s = Math.sin(o); return a.map((v, i) => (Math.sin((1 - t) * o) * v + Math.sin(t * o) * b[i]) / s); } };
const eul = (rx = 0, ry = 0, rz = 0) => Q.mul(Q.mul(Q.ax(0, 1, 0, ry), Q.ax(1, 0, 0, rx)), Q.ax(0, 0, 1, rz)), po = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => ({ p: [x, y, z], q: eul(rx, ry, rz), s });
const comb = (a, b) => { const v = Q.rot(a.q, b.p); return { p: [0, 1, 2].map(i => a.p[i] + a.s * v[i]), q: Q.mul(a.q, b.q), s: a.s * b.s }; };
const entre = (a, b, t) => ({ p: a.p.map((v, i) => mix(v, b.p[i], t)), q: Q.slerp(a.q, b.q, t), s: mix(a.s, b.s, t) });
const mat = ({ p, q: [x, y, z, w], s }) => new Float32Array([(1 - 2 * (y * y + z * z)) * s, 2 * (x * y + z * w) * s, 2 * (x * z - y * w) * s, 0, 2 * (x * y - z * w) * s, (1 - 2 * (x * x + z * z)) * s, 2 * (y * z + x * w) * s, 0, 2 * (x * z + y * w) * s, 2 * (y * z - x * w) * s, (1 - 2 * (x * x + y * y)) * s, 0, p[0], p[1], p[2], 1]);
const mul4 = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, crx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const hex = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);


/* ── Fabrique de volumes : position, normale, image, arête (pour l'usure) ── */
class Geo {
  constructor() { this.d = []; this.pile = [po()]; }
  dans(p, f) { this.pile.push(comb(this.pile[this.pile.length - 1], p)); f(this); this.pile.pop(); return this; }
  v(p, n, u = [0, 0], e = 0) { const P = this.pile[this.pile.length - 1], a = comb(P, { p, q: [0, 0, 0, 1], s: 1 }).p, b = Q.rot(P.q, n); this.d.push(a[0], a[1], a[2], b[0], b[1], b[2], u[0], u[1], e); }
  quad(a, b, c, d) { [a, b, c, a, c, d].forEach(x => this.v(...x)); return this; }
  /* pavé centré, arêtes arrondies de r */
  pave(x, y, z, l, h, p, r = .03, n = 3) {
    const H = [l / 2, h / 2, p / 2]; r = Math.max(.001, Math.min(r, ...H)); const S = H.map(v => { const a = []; for (let i = 0; i <= n; i++) a.push(-v + r * i / n); return [...a, ...a.map(q => -q).reverse()]; }), C = [x, y, z];
    for (let k = 0; k < 3; k++) for (const s of [1, -1]) { const u = (k + 1) % 3, w = (k + 2) % 3, V = (i, j) => { const q = [0, 0, 0]; q[k] = s * H[k]; q[u] = S[u][i]; q[w] = S[w][j]; const c = q.map((t, m) => clamp(t, -H[m] + r, H[m] - r)), n0 = nrm(q.map((t, m) => t - c[m])); return [c.map((t, m) => t + n0[m] * r + C[m]), n0, [q[u] / H[u] / 2 + .5, q[w] / H[w] / 2 + .5], clamp((1 - Math.max(...n0.map(Math.abs))) / .27)]; };
      for (let i = 0; i < S[u].length - 1; i++) for (let j = 0; j < S[w].length - 1; j++) { const a = V(i, j), b = V(i + 1, j), c = V(i + 1, j + 1), d = V(i, j + 1); s > 0 ? this.quad(a, b, c, d) : this.quad(a, d, c, b); } }
    return this; }
  /* solide tourné autour de y : [[rayon, hauteur], …] de bas en haut */
  tour(x, y, z, prof, seg = 32, rx = 0, rz = 0) { return this.dans(po(x, y, z, rx, 0, rz), () => { const R = Math.max(...prof.map(q => q[0])) || 1; for (let j = 0; j < prof.length - 1; j++) { const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], n = nrm([y1 - y0, r0 - r1, 0]), biais = Math.abs(n[0]) > .2 && Math.abs(n[1]) > .2 ? 1 : 0; if (r0 === r1 && y0 === y1) continue;
    for (let i = 0; i < seg; i++) { const P = (r, h, a) => [[r * Math.cos(a), h, r * Math.sin(a)], [n[0] * Math.cos(a), n[1], n[0] * Math.sin(a)], [r / R * Math.cos(a) * .5 + .5, .5 - r / R * Math.sin(a) * .5], biais], a = i / seg * TAU, b = (i + 1) / seg * TAU; this.quad(P(r0, y0, a), P(r1, y1, a), P(r1, y1, b), P(r0, y0, b)); } } }); }
  /* disque ou bouton face à nous : axe z */
  bouton(x, y, z, r, h, b = .02, seg = 32) { return this.tour(x, y, z, [[r, 0], [r, h - b], [r - b * .3, h - b * .3], [r - b, h], [0, h]], seg, Math.PI / 2); }
  /* étiquette, écran : une image posée face à nous ; b : bombé */
  image(x, y, z, l, h, { b = 0, rx = 0, ry = 0, rz = 0, n = b ? 14 : 1 } = {}) { return this.dans(po(x, y, z, rx, ry, rz), () => { const V = (i, j) => { const u = i / n, v = j / n, X = u * 2 - 1, Y = v * 2 - 1; return [[X * l / 2, Y * h / 2, b * (1 - X * X) * (1 - Y * Y)], nrm([b * 2 * X * (1 - Y * Y) / (l / 2), b * 2 * Y * (1 - X * X) / (h / 2), 1]), [u, v], 0]; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) this.quad(V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)); }); }
}

const BRUIT = `float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.23));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+3.)*.29+n3(p*4.3+7.)*.16;}`;
const SOMMET = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 u; layout(location=3) in float e;
uniform mat4 V, W; out vec3 vP, vN, vO; out vec2 vU; out float vE;
void main(){ vec4 w = W * vec4(p, 1.); vP = w.xyz; vN = mat3(W) * n; vO = p; vU = u; vE = e; gl_Position = V * w; }`;
/* toile : les matières et la lumière du carnet de l'onglet Cours (toile tissée, papier franc) ; sans elle, le lecteur de cassettes */
const MATIERE = toile => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec3 vP, vN, vO; in vec2 vU; in float vE; out vec4 o;
uniform vec3 C, K, O, L, lum, eB, eM, eH, eS, eR; uniform float R, M, U, A, E, T, nuit; uniform int G; uniform sampler2D tx, oS, pr; uniform mat4 Lm; uniform vec2 px, nf;
${BRUIT}
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float zl(float z){ return nf.x * nf.y / (nf.y - z * (nf.y - nf.x)); }
vec3 env(vec3 d, float r){ vec3 c = mix(eB, eM, smoothstep(-.7, .12, d.y)); c = mix(c, eH, smoothstep(-.05, .85, d.y)); float s = .05 + r * .75;
  vec3 z = normalize(vec3(-.5, .72, .62)), x = normalize(cross(vec3(0, 1, 0), z)), y = cross(z, x); vec2 q = vec2(dot(d, x), dot(d, y)); float f = max(0., dot(d, z));
  float b = (1. - smoothstep(.46 - s, .46 + s, abs(q.x))) * (1. - smoothstep(.2 - s, .2 + s, abs(q.y))) * smoothstep(0., .3, f); c += eS * b * mix(1., .3, r);
  float t = (1. - smoothstep(.07 - s * .6, .07 + s * .6, abs(d.x - .8))) * (1. - smoothstep(.7 - s, .7 + s, abs(d.y - .1))); return c + eR * t * mix(1., .28, r); }
void main(){
  vec3 n = normalize(vN), v = normalize(O - vP); if (${toile ? "dot(n, v) < 0." : "!gl_FrontFacing"}) n = -n; vec3 alb = C; float r = R, m = M, al = A; vec4 t = vec4(0);
  if (G == 9) { vec2 q = abs(vU - .5) * 2.; float d = (1. - smoothstep(.35, 1., q.x)) * (1. - smoothstep(.35, 1., q.y)); o = vec4(vec3(.05, .03, .08) * d * A, d * A); return; }
  vec3 g = vO;
  float us = 0.; ${toile ? "" : "if (G == 3) { vec4 z = texture(tx, vec2(.5 - g.y / 1.08, g.x / 1.86 + .5)); us = z.a * smoothstep(.1, .122, abs(g.z)); alb = mix(alb, pow(z.rgb, vec3(2.2)), us * .15); }"}
  if (T > .5 && G != 3) { t = texture(tx, vU); alb = mix(alb, pow(t.rgb, vec3(2.2)), t.a); }
  if (G == 0 || G == 3) { vec3 q = g * 46.; n = normalize(n + (vec3(n3(q), n3(q + 9.), n3(q + 21.)) - .5) * .05 * (1. - M) * smoothstep(.12, .42, R)); r += (fb(g * 5.) - .5) * .16 * smoothstep(.1, .3, R); r = mix(r, .85, us * .7); }
  else if (G == 1) { float s = n3(vec3(g.x * 1.6, g.y * 130., g.z * 130.)) * .6 + n3(vec3(g.x * 5., g.y * 260., g.z * 260.)) * .4; alb *= .86 + .26 * s; r += (s - .5) * .24; n = normalize(n + vec3(0., (s - .5) * .1, 0.)); }
  ${toile ? `else if (G == 2) { vec2 q = g.xy * 34., id = floor(q), f = fract(q) - .5; float ch = mod(id.x + id.y, 2.), h = ch < .5 ? cos(f.x * 3.1) * (.7 + .3 * cos(f.y * 3.1)) : cos(f.y * 3.1) * (.7 + .3 * cos(f.x * 3.1)); h *= .78 + .44 * n3(vec3(id * .73, 1.)); alb *= .62 + .5 * h; n = normalize(n + vec3(ch < .5 ? f.x : 0., ch < .5 ? 0. : f.y, 0.) * .55); }
  else if (G == 6) { float s = n3(vec3(g.x * 1.3 + 5., g.y * 1.3, g.z * 190.)); alb *= .62 + .5 * s; }` : ""}
  else if (G == 4) { alb *= .93 + .12 * fb(g * 30.); }
  if (G != 5 && U > 0.) { float b = fb(g * 6.) * .62 + n3(g * 42.) * .38, w = U * smoothstep(.52, .8, vE * .44 + b * 1.05 - .34); alb = mix(alb, K, w * .8); r = mix(r, .5, w * .6);
    float ray = smoothstep(.83, .9, n3(vec3(g.x * 3. + g.y * 2., g.y * 60. - g.x * 20., g.z * 40.))) * smoothstep(.45, .7, fb(g * 1.7 + 4.)); alb = mix(alb, mix(alb, K, .5), ray * U * .5); float po = max(0., n.y) * smoothstep(.4, .75, fb(g * 3.)) * U; alb = mix(alb, vec3(.42, .4, .38), po * .05); r += po * .06; }
  r = clamp(r, .06, 1.);
  /* ombre portée */ vec4 l = Lm * vec4(vP + normalize(vN) * .02, 1.); l.xyz = l.xyz * .5 + .5; float sh = 0., an = ign(gl_FragCoord.xy) * 6.2832; if (all(greaterThan(l.xyz, vec3(0.))) && all(lessThan(l.xyz, vec3(1.)))) { for (int i = 0; i < 12; i++) { float k = float(i) + .5, a = an + k * 2.39996, d = sqrt(k / 12.) * ${toile ? ".0045" : ".0135"}; sh += step(l.z - ${toile ? ".0034" : ".0028"}, texture(oS, l.xy + vec2(cos(a), sin(a)) * d).r); } sh /= 12.; } else sh = 1.;
  /* creux */ float zc = zl(gl_FragCoord.z), ao = 0., rp = .34 / zc * px.x * 1.9; for (int i = 0; i < 12; i++) { float k = float(i) + .5, a = an + k * 2.39996; vec2 q = (gl_FragCoord.xy + vec2(cos(a), sin(a)) * sqrt(k / 12.) * rp) / px; float d = zc - zl(texture(pr, q).r); ao += smoothstep(.015, .09, d) * (1. - smoothstep(.35, .8, d)); } ao = 1. - ao / 12.; ao = mix(1., ao, .95); ao *= ao;
  if (G == 8) { float f = 1. - smoothstep(.45, 1., length((vU - .5) * 2.)), s = clamp((1. - sh) * .62 + (1. - ao) * .75, 0., 1.) * f * A; o = vec4(mix(vec3(.1, .07, .14), vec3(0.), nuit) * s, s); return; }
  float nl = max(0., dot(n, L)), nv = max(.02, dot(n, v)); vec3 f0 = mix(vec3(.04), alb, m), h = normalize(L + v); float nh = max(0., dot(n, h)), a2 = r * r * r * r + .0004, D = a2 / (3.1416 * pow(nh * nh * (a2 - 1.) + 1., 2.)), vis = .25 / mix(nv * nl * 1.6 + .08, 1., .15);
  vec3 F = f0 + (1. - f0) * pow(1. - max(0., dot(h, v)), 5.), Fe = f0 + (max(vec3(1. - r), f0) - f0) * pow(1. - nv, 5.) * .8; vec3 amb = mix(mix(eB, eM, .6), eH, n.y * .5 + .5) + eS * .1 * max(0., dot(n, normalize(vec3(-.5, .7, .6))));
  vec3 c = alb * (1. - m) * (lum * nl * sh + amb * ao) + (min(D * vis, 6.) * F * lum * nl * sh); vec3 sp = env(reflect(-v, n), r) * Fe * mix(ao, 1., .25) * mix(1., 1.65, m); c += sp;
  if (E > 0.) c += alb * E;
  ${toile ? "c = mix(c, 1. - .2 * exp(-(c - .8) / .2), step(.8, c));" : "c *= mix(1.02, 1.12, nuit); c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14);"} c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); c += (ign(gl_FragCoord.xy + 5.) - .5) * .014; o = vec4(c * al, al); }`;
/* lumières : papier du jour, lampe du soir */
const LUM = [{ L: [-.62, .9, .5], lum: [1.5, 1.44, 1.36], eB: [.2, .19, .2], eM: [.36, .355, .36], eH: [.5, .51, .55], eS: [1.7, 1.66, 1.6], eR: [.6, .6, .72], nuit: 0 }, { L: [-.62, .85, .55], lum: [1.75, 1.6, 1.55], eB: [.055, .05, .066], eM: [.17, .16, .19], eH: [.32, .305, .36], eS: [2.5, 2.35, 2.35], eR: [1.7, 1.45, 1.9], nuit: 1 }];

/* ── La scène : objets seuls, sur fond transparent ── */
/* oeil : décalage de l'œil (objectif à décentrement) ; le plan z = 0 reste alors exactement celui de l'écran */
function scene(cv, { oeil = [0, 0], lumieres = LUM, toile = false } = {}) {
  const gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null;
  let D = 17, W = 2, H = 2, large = 390, haut = 844, NF = [6, 40], fP = null; const NO = 2048, t0 = 1 / Math.tan(14 * Math.PI / 180);
  const prog = (a, b) => { const P = gl.createProgram(); [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]].forEach(([k, s]) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(P, x); }); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P) || "nuanceur"); const m = {}; return { P, u: n => n in m ? m[n] : m[n] = gl.getUniformLocation(P, n) }; };
  const pM = prog(SOMMET, MATIERE(toile)), pO = prog(SOMMET, `#version 300 es\nprecision highp float; void main(){}`), tex = new Map(), buf = new Map();
  const prof = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, w, h }; };
  const fO = prof(NO, NO);
  const taille = (l, h, dpr) => { const w = Math.round(l * dpr), k = Math.round(h * dpr); if (w === W && k === H) return; large = l; haut = h; W = cv.width = w; H = cv.height = k; D = h / 200 * t0; NF = [D * .35, D * 2.4]; if (fP) { gl.deleteTexture(fP.t); gl.deleteFramebuffer(fP.f); } fP = prof(Math.max(1, W >> 1), Math.max(1, H >> 1)); };
  const image = (i, vivante) => { let t = tex.get(i); if (!t || vivante) { if (!t) tex.set(i, t = gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); } else gl.bindTexture(gl.TEXTURE_2D, t); };
  const vao = g => { let b = buf.get(g); if (!b) { b = { v: gl.createVertexArray(), b: gl.createBuffer() }; buf.set(g, b); gl.bindVertexArray(b.v); gl.bindBuffer(gl.ARRAY_BUFFER, b.b); [[3, 0], [3, 12], [2, 24], [1, 32]].forEach(([n, d], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, d); }); const d = new Float32Array(g.d); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); b.n = d.length / 9; g.d = null; } gl.bindVertexArray(b.v); return b.n; };
  /* pieces : [{ g : volume, m : matière, W : matrice }] ; vise, rayon : la zone où l'ombre est calculée */
  function rendu({ pieces, nuit, vise, rayon }) {
    const lu = lumieres[nuit], L = nrm(lu.L), z = L, x = nrm(crx([0, 1, 0], z)), y = crx(z, x), k = 1 / rayon, dt = a => -(a[0] * vise[0] + a[1] * vise[1] + a[2] * vise[2]) * k, Lm = new Float32Array([x[0] * k, y[0] * k, -z[0] * k * .6, 0, x[1] * k, y[1] * k, -z[1] * k * .6, 0, x[2] * k, y[2] * k, -z[2] * k * .6, 0, dt(x), dt(y), -dt(z) * .6, 1]);
    const [n, f] = NF, V = mul4(new Float32Array([t0 * haut / large, 0, 0, 0, 0, t0, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]), new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, -oeil[0] / D, -oeil[1] / D, 1, 0, 0, 0, -D, 1]));
    const op = pieces.filter(p => !p.m.voile), tr = pieces.filter(p => p.m.voile), u = pM.u;
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.useProgram(pO.P);
    [[fO, Lm], [fP, V]].forEach(([q, m]) => { gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.viewport(0, 0, q.w, q.h); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(pO.u("V"), false, m); op.forEach(p => { if (p.m.masque) return; gl.uniformMatrix4fv(pO.u("W"), false, p.W); gl.drawArrays(gl.TRIANGLES, 0, vao(p.g)); }); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pM.P); gl.uniformMatrix4fv(u("V"), false, V); gl.uniformMatrix4fv(u("Lm"), false, Lm); gl.uniform3f(u("O"), oeil[0], oeil[1], D); gl.uniform3f(u("L"), ...L); ["lum", "eB", "eM", "eH", "eS", "eR"].forEach(q => gl.uniform3f(u(q), ...lu[q])); gl.uniform1f(u("nuit"), nuit); gl.uniform2f(u("px"), W, H); gl.uniform2f(u("nf"), ...NF); [["tx", 0], ["oS", 1], ["pr", 2]].forEach(([q, i]) => gl.uniform1i(u(q), i)); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fO.t); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, fP.t); gl.activeTexture(gl.TEXTURE0);
    const un = p => { const m = p.m, val = q => typeof q === "function" ? q() : q; if (m.vu !== m.c) { m.rgb = hex(m.c); m.vu = m.c; } gl.uniform3f(u("C"), ...m.rgb); gl.uniform3f(u("K"), ...(m.krgb || (m.krgb = hex(m.k || "#8d8a86")))); gl.uniform1f(u("R"), m.r === undefined ? .5 : m.r); gl.uniform1f(u("M"), m.m || 0); gl.uniform1f(u("U"), m.u || 0); gl.uniform1f(u("A"), p.a === undefined ? 1 : p.a); gl.uniform1f(u("E"), val(m.e) || 0); gl.uniform1i(u("G"), m.g || 0); gl.uniform1f(u("T"), m.t ? 1 : 0); if (m.t) { image(m.t, m.t.neuf); m.t.neuf = false; } gl.uniformMatrix4fv(u("W"), false, p.W); gl.drawArrays(gl.TRIANGLES, 0, vao(p.g)); };
    gl.colorMask(false, false, false, false); op.forEach(p => p.m.masque && un(p)); gl.colorMask(true, true, true, true); /* la pochette de la page : invisible ici, elle cache ce qui est dedans */
    op.forEach(p => p.m.masque || un(p)); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); tr.forEach(un); gl.depthMask(true);
  }
  const oublie = () => { buf.forEach(b => { gl.deleteBuffer(b.b); gl.deleteVertexArray(b.v); }); buf.clear(); };
  return { gl, rendu, taille, oublie, get D() { return D; } };
}
/* 1 si l'écran est sombre */
const nuitIci = () => { const th = document.documentElement.dataset.theme; return (th ? th === "dark" : matchMedia("(prefers-color-scheme: dark)").matches) ? 1 : 0; };

return { TAU, clamp, lin, mix, doux, mi, Q, eul, po, comb, entre, mat, mul4, nrm, crx, hex, Geo, scene, nuitIci };
})();
