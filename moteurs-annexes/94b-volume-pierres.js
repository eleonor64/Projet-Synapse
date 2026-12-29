/* ════ Volumes 3D : les pierres des semestres (v0.8.10) ════ La pierre vivante (accueil, écrin) et sa photo, pour les petites tailles (v0.9.73 : plus de pierre dessinée à plat). */
const VolPierres = (() => {
const { V, Forme, hex, programme, calme, boucle, gestes } = Vol3D;
function taillePierre(o) {
  const f = new Forme(), n = o.length, m = [0, 1].map(k => o.reduce((a, p) => a + p[k] / n, 0)), g = [];
  o.forEach((p, i) => { const q = o[(i + 1) % n]; [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]].forEach((v, k) => { const s = k ? 1.05 : 1; g.push([(v[0] - m[0]) / 50 * s, (m[1] - v[1]) / 50 * s]); }); });
  const N = g.length, an = (s, z, d) => g.map((p, i) => { const a = d ? g[(i + 1) % N] : p; return [(p[0] + a[0]) / 2 * s, (p[1] + a[1]) / 2 * s, z]; }), t = (a, b, c) => { const k = V.cross(V.sub(b, a), V.sub(c, a)), cg = a.map((v, i) => (v + b[i] + c[i]) / 3); V.dot(k, cg) < 0 ? f.tri(a, c, b) : f.tri(a, b, c); };
  const T = an(.56, .4, 0), C = an(.84, .24, 1), A = an(1, .05, 0), B = an(1, -.05, 0), K = an(.58, -.42, 1), cul = [0, 0, -.86], centre = [0, 0, .4];
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; t(centre, T[i], T[j]); t(T[i], T[j], C[i]); t(T[j], C[i], C[j]); t(C[i], A[i], A[j]); t(C[i], C[j], A[j]); t(A[i], A[j], B[i]); t(A[j], B[i], B[j]); t(B[i], B[j], K[i]); t(B[j], K[i], K[j]); t(K[i], K[j], cul); }
  return f;
}
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform mat3 R; uniform float asp; out vec3 vn; flat out float f; void main(){ vec3 q = R * p; vn = R * n; f = float(gl_VertexID / 3); gl_Position = vec4(q.xy * .82 / vec2(max(asp, 1.), max(1. / asp, 1.)), -q.z * .3, 1. - q.z * .16); }`;
const FS = `#version 300 es
precision highp float; in vec3 vn; flat in float f; uniform vec3 c[5]; uniform float dos; out vec4 o;
vec3 env(vec3 r){ float a = (r.x * 2.1 + r.y * 1.7 + r.z * 1.3 + 4.) * 1.6; int k = int(mod(floor(a), 5.)); return mix(c[k], c[(k + 2) % 5], smoothstep(.6, 1., fract(a)) * .5); }
void main(){ vec3 n = normalize(vn), v = vec3(0, 0, -1); if (dos > .5) n = -n; vec3 L = normalize(vec3(-.45, .65, .62)); float fr = pow(1. - abs(n.z), 3.);
  vec3 a = env(refract(v, n, .62) * 1.6 + .13 * f), b = env(refract(v, n, .58) * 1.6 + .13 * f), q = vec3(a.r, mix(a.g, b.g, .5), b.b); q *= .62 + .5 * max(dot(n, L), 0.); q = mix(q, env(reflect(v, n)), .25 + .4 * fr);
  float s = pow(max(dot(reflect(v, n), L), 0.), 26.); q = pow(q, vec3(1.35)) * 1.5 + s * .9 + fr * .15; o = dos > .5 ? vec4(q * .82, 1.) : vec4(q * .62, .62) + vec4(vec3(s), s) * .5; }`;
/* o.libre : on peut la faire tourner ; o.duree : tourne un court instant puis se pose (accueil) */
const regle = (gl, d, vao, buf) => { gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); [0, 1].forEach(k => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 28, k * 12); }); return d.length / 7; };
const teintesDe = g => [0, 1, 2, 4, 5].flatMap(i => hex(g.f[i]));
function trace(gl, pr, vao, nb, g, w, h, rx, ry) {
  const a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), s = Math.sin(rx); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(pr.p); gl.uniformMatrix3fv(pr.u("R"), false, [a, s * b, -c * b, 0, c, s, b, -s * a, c * a]); gl.uniform1f(pr.u("asp"), w / h); gl.uniform3fv(pr.u("c"), teintesDe(g)); gl.bindVertexArray(vao); gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  [[gl.FRONT, 1], [gl.BACK, 0]].forEach(([f, k]) => { gl.cullFace(f); gl.uniform1f(pr.u("dos"), k); gl.drawArrays(gl.TRIANGLES, 0, nb); });
}
/* une photo de la pierre ; le petit atelier sert à toutes et se ferme tout seul */
let labo = null;
function photo(g, t = 200) {
  if (!labo) { const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" }); if (!gl) return ""; labo = { cv, gl, pr: programme(gl, VS, FS), vao: gl.createVertexArray(), buf: gl.createBuffer() }; }
  const { cv, gl, pr, vao, buf } = labo; clearTimeout(labo.fin); labo.fin = setTimeout(() => { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); labo = null; }, 1500);
  cv.width = cv.height = t; trace(gl, pr, vao, regle(gl, new Float32Array(taillePierre(g.o).d), vao, buf), g, t, t, -.35, .5); return gl.isContextLost() ? "" : cv.toDataURL("image/png");
}
function monte(cv, g, o = {}) {
  const gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" }); if (!gl) return null;
  let pr, vao, buf, nb = 0, cur = g, rx = -.35, ry = .5, vx = 0, vy = 0, reste = calme() ? 0 : o.duree || 0;
  const charge = x => { cur = x; nb = regle(gl, new Float32Array(taillePierre(x.o).d), vao, buf); };
  const init = () => { pr = programme(gl, VS, FS); vao = gl.createVertexArray(); buf = gl.createBuffer(); charge(cur); }; init();
  const dem = boucle(cv, gl, dt => {
    if (gl.isContextLost()) return false; const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth * d | 0, h = cv.clientHeight * d | 0; if (!w || !h) return false; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    let vif = !calme(); if (o.duree) { vif = vif && reste > 0; if (vif) { reste -= dt; ry += dt * 5.2 * Math.max(0, Math.min(1, reste / .7)); } } else if (vif) { ry += (vx + .22) * dt; rx += vy * dt + (-.35 - rx) * dt * .5; vx *= Math.exp(-dt * 2.2); vy *= Math.exp(-dt * 2.2); }
    trace(gl, pr, vao, nb, cur, w, h, rx, ry);
    if (!cv.dataset.pret) { cv.dataset.pret = "1"; if (o.pret) o.pret(); } return vif; });
  if (o.libre) gestes(cv, (dx, dy) => { ry += dx * .01; rx += dy * .01; vx = dx * .5; vy = dy * .5; dem(); });
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); if (o.perdu) o.perdu(); }); cv.addEventListener("webglcontextrestored", () => { init(); dem(); });
  return { charge(x) { charge(x); dem(); } };
}
/* Accueil : un tour, puis repos. Montée après coup, pour ne pas retarder l'affichage ni ouvrir un contexte à chaque passage. */
function accueil(socle, g) {
  setTimeout(() => { if (!socle || !socle.isConnected || document.hidden) return; const cv = document.createElement("canvas"); cv.className = "gem-vol"; cv.setAttribute("aria-hidden", "true"); socle.appendChild(cv); const m = monte(cv, g, { duree: 1.5, pret: () => socle.classList.add("gem-3d"), perdu: () => { socle.classList.remove("gem-3d"); cv.remove(); } }); if (!m) cv.remove(); }, 350);
}
return { taillePierre, photo, monte, accueil };
})();
