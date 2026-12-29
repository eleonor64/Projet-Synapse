/* ════ v0.9.84 — la pierre du semestre à l'accueil est un vrai cristal ════
   On voit le tableau à travers : chaque rayon entre dans la pierre, rebondit sur ses faces, puis ressort dévié et va chercher la peinture un peu à côté.
   Les trois couleurs ne dévient pas tout à fait pareil : c'est ce qui irise les arêtes.
   v0.9.85 : la pierre a du corps. Elle se teinte à mesure que la lumière la traverse, et garde la couleur du semestre ; l'écrin montre exactement la même. */
const Cristal = (() => {
const { V, hex, programme, calme, boucle, gestes } = Vol3D, LARGE = 9; // le morceau de fond où la pierre va chercher sa lumière : neuf fois sa taille
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform mat3 R; out vec3 vp; flat out vec3 vn; out vec2 s; void main(){ vec3 q = R * p; vp = p; vn = n; s = q.xy * .82; gl_Position = vec4(s, -q.z * .3, 1. - q.z * .1); s /= gl_Position.w; }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2D; in vec3 vp; flat in vec3 vn; in vec2 s; uniform mat3 R; uniform sampler2D plans, f0, f1; uniform int nb; uniform float mel; uniform vec3 c[5], corps; out vec4 o;
const vec3 L = normalize(vec3(-.5, .72, .48));
vec3 fond(vec2 x){ vec2 u = clamp(x / ${LARGE}. * .5 + .5, .01, .99); u.y = 1. - u.y; return mix(texture(f0, u).rgb, texture(f1, u).rgb, mel); }
vec3 eclatDe(vec3 d){ float a = d.x * 3.1 + d.y * 2.3 + d.z * 1.7 + 6.; int k = int(mod(floor(a), 5.)); return mix(c[k], c[(k + 2) % 5], smoothstep(.55, 1., fract(a)) * .6); }
vec3 ciel(vec3 d){ float a = d.x * 2.3 + d.y * 1.9 + 4.; int k = int(mod(floor(a), 5.)); vec3 t = mix(c[k], c[(k + 1) % 5], smoothstep(.2, .8, fract(a))); float l = max(dot(d, L), 0.); return t * (.34 + .5 * l) + vec3(1., .97, .93) * pow(l, 9.) * 1.5; }
/* suit un rayon dans la pierre (toujours bombée) : la face la plus proche devant lui, dehors si l'angle le permet, sinon il rebondit */
float chemin; vec4 trajet(vec3 p, vec3 d, float ior){ chemin = 0.; float t; vec3 m; for (int k = 0; k < 5; k++) { t = 1e3; for (int i = 0; i < nb; i++) { vec4 q = texelFetch(plans, ivec2(i, 0), 0); float e = dot(q.xyz, d); if (e > 1e-4) { float x = (q.w - dot(q.xyz, p)) / e; if (x < t && x > -.02) { t = x; m = q.xyz; } } } p += d * max(t, 0.); chemin += max(t, 0.); vec3 r = refract(d, -m, ior); if (dot(r, r) > .5) return vec4(R * r, 1.); d = reflect(d, m); } return vec4(R * d, .0); }
vec3 voit(vec3 d, vec3 p){ if (d.z < -.12) { vec2 x = s + d.xy / max(-d.z, .22) * 2.1; vec3 q = fond(x); return q * 1.15 + q * q * .55; } return ciel(d); }
void main(){ vec3 n = normalize(vn), v = transpose(R) * vec3(0, 0, -1), g = R * n; float fr = .04 + .96 * pow(1. - clamp(g.z, 0., 1.), 4.); vec3 q;
  vec3 dv; for (int k = 0; k < 3; k++) { float ior = 1.3 + .035 * float(k); vec4 r = trajet(vp, refract(v, n, 1. / ior), ior); q[k] = voit(r.xyz, vp)[k]; }
  /* le feu : un second rayon, plus dévié, qui rebondit au fond de la pierre comme dans une taille brillant ; il dessine les facettes du dedans */ dv = trajet(vp, refract(v, n, 1. / 1.75), 1.75).xyz;
  float epais = 1. - exp(-chemin * .3); vec3 eclat = c[int(mod(dot(floor(n * 5.), vec3(1., 2., 3.)) + 20., 5.))], miroir = ciel(reflect(vec3(0, 0, -1), g)); float h = pow(max(dot(reflect(-L, g), vec3(0, 0, 1)), 0.), 22.);
  /* la lumière prend la couleur de la pierre en la traversant ; le corps, lui, s'éclaire facette par facette */
  vec3 vif = pow(corps, vec3(1.7)) * 1.35; q *= mix(vec3(1.), vif * 1.7, .4 + .5 * epais); float lu = dot(q, vec3(.3, .55, .15)), lv = dot(vif, vec3(.3, .55, .15)); q = mix(q, vif / lv * min(lu, .72), .6); /* devant un ciel clair, elle garde sa couleur au lieu de prendre la sienne */ vec3 dedans = mix(vif * 1.2, eclatDe(dv), .3) * (.6 + .95 * pow(dot(dv, L) * .5 + .5, 1.6)), pate = dedans * (.72 + .5 * max(dot(g, L), 0.)) + eclat * .06;
  q = mix(q, pate, .4 + .24 * epais); q = mix(q, miroir, .05 + .6 * fr); q += h * .8; o = vec4(min(q, 1.), 1.); }`;
/* les faces de la pierre, chacune une fois : normale et distance au centre ; la distance est poussée jusqu'au point le plus loin, car certaines tailles (marquise, trillion) ont de petits creux où un rayon se perdrait */
function faces(d) { const F = []; for (let i = 0; i < d.length; i += 21) { const n = [d[i + 3], d[i + 4], d[i + 5]], w = V.dot(n, [d[i], d[i + 1], d[i + 2]]); if (!F.some(f => Math.abs(f[3] - w) < 1e-3 && V.dot(f, n) > .9999)) F.push([...n, w]); } F.forEach(f => { for (let i = 0; i < d.length; i += 7) f[3] = Math.max(f[3], f[0] * d[i] + f[1] * d[i + 1] + f[2] * d[i + 2]); }); return F; }
/* v0.9.87 : comme un photographe, on règle la pose. Devant un ciel clair (Nantes), la pierre devenait un aplat turquoise : on ramène ce qu'elle réfracte à la lumière d'atelier, plus claire d'un côté que de l'autre, et ses facettes se relisent. Un tableau sombre n'est pas touché. */
const CLARTE = 70;
function pose(t) {
  const x = t.getContext("2d"), d = x.getImageData(0, 0, 96, 96).data; let l = 0; for (let i = 0; i < d.length; i += 4) l += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; const k = CLARTE / (l / 9216); if (k >= 1) return t;
  const gris = v => { const n = Math.round(Math.min(1, v) * 255); return `rgb(${n},${n},${n})`; }, g = x.createLinearGradient(0, 0, 60, 96); g.addColorStop(0, gris(k * 1.75)); g.addColorStop(.45, gris(k * .95)); g.addColorStop(1, gris(k * .45)); x.globalCompositeOperation = "multiply"; x.fillStyle = g; x.fillRect(0, 0, 96, 96); x.globalCompositeOperation = "source-over"; return t;
}
/* Le morceau du fond qui est derrière la pierre, repris de l'image affichée (même cadrage), en petit : c'est ce qui le rend flou comme elle */
function morceau(cv, pc) {
  const r = cv.getBoundingClientRect(), l = r.width * LARGE, x0 = r.left + r.width / 2 - l / 2, y0 = r.top + r.height / 2 - l / 2, t = document.createElement("canvas"); t.width = t.height = 96; const x = t.getContext("2d"), k = 96 / l;
  if (!pc) { const g = x.createLinearGradient(0, 0, 60, 96); g.addColorStop(0, "#A79C90"); g.addColorStop(.45, "#4A4048"); g.addColorStop(1, "#1A161D"); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return t; } // pas de tableau derrière : une lumière d'atelier
  x.fillStyle = getComputedStyle(pc).getPropertyValue("--dk") || "#333"; x.fillRect(0, 0, 96, 96); const im = [...pc.querySelectorAll(":scope > .pc-im")].pop(), i = im && im.querySelector("img");
  if (i && i.naturalWidth) { const b = i.getBoundingClientRect(), e = Math.max(b.width / i.naturalWidth, b.height / i.naturalHeight), w = i.naturalWidth * e, h = i.naturalHeight * e, p = getComputedStyle(i).objectPosition.split(" ").map(parseFloat); x.imageSmoothingQuality = "high"; x.drawImage(i, (b.left + (b.width - w) * p[0] / 100 - x0) * k, (b.top + (b.height - h) * p[1] / 100 - y0) * k, w * k, h * k); }
  x.fillStyle = "rgba(8,6,12,.22)"; x.fillRect(0, 0, 96, 96); return pose(t);
}
const POSE = [-.3, .34]; // l'inclinaison au repos : la même partout
/* Le moteur, commun à l'accueil, au grand modèle de l'écrin et aux petites photos : une pierre, un fond, une inclinaison */
function moteur(gl, im) {
  const pr = programme(gl, VS, FS), vao = gl.createVertexArray(), buf = gl.createBuffer(); let nb = 0, faces_ = 0, g = null;
  const texture = (u, f) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); if (f) f(); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, u ? gl.LINEAR : gl.NEAREST)); return t; };
  const plans = texture(0), tx = [1, 2].map(u => texture(u, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)));
  gl.useProgram(pr.p); gl.uniform1i(pr.u("plans"), 0); gl.uniform1i(pr.u("f0"), 1); gl.uniform1i(pr.u("f1"), 2);
  return { get faces() { return faces_; },
    pose(u, im) { gl.activeTexture(gl.TEXTURE1 + u); gl.bindTexture(gl.TEXTURE_2D, tx[u]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); },
    charge(x) { if (g === x) return; g = x; const d = new Float32Array(VolPierres.taillePierre(g.o).d), F = faces(d); nb = d.length / 7; faces_ = F.length; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); [0, 1].forEach(k => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 28, k * 12); });
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, plans); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, F.length, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array(F.flat())); gl.useProgram(pr.p); gl.uniform1i(pr.u("nb"), F.length); gl.uniform3fv(pr.u("c"), [0, 1, 4, 5, 6].flatMap(i => hex(g.f[i]))); gl.uniform3fv(pr.u("corps"), hex(g.f[1])); },
    trace(w, h, rx, ry, mel = 0, rz = 0) { const a = Math.cos(ry), b = Math.sin(ry), c = Math.cos(rx), s = Math.sin(rx), q = Math.min(w, h), k = Math.cos(rz), l = Math.sin(rz), penche = (x, y, z) => [x * k - y * l, x * l + y * k, z]; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.viewport((w - q) / 2, (h - q) / 2, q, q); gl.useProgram(pr.p); gl.uniformMatrix3fv(pr.u("R"), false, [...penche(a, s * b, -c * b), ...penche(0, c, s), ...penche(b, -s * a, c * a)]); gl.uniform1f(pr.u("mel"), mel); gl.bindVertexArray(vao); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.drawArrays(gl.TRIANGLES, 0, nb); } };
}
const toile = cv => cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" });
/* Une photo de la pierre, pour les petites tailles ; sert à toutes et se ferme tout seul. Sans cristal possible, la photo d'avant. */
let labo = null;
function essai(g, pc, t, [rx, ry, rz = 0] = POSE) { const cv = document.createElement("canvas"); cv.width = cv.height = t; const gl = toile(cv); if (!gl) return null; const m = moteur(gl, pc instanceof HTMLCanvasElement ? pc : morceau(pc, pc)); m.charge(g); m.trace(t, t, rx, ry, 0, rz); const c = document.createElement("canvas"); c.width = c.height = t; c.getContext("2d").drawImage(cv, 0, 0); const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); return c; } // pour les tests
function photo(g, t = 200) {
  try { if (!labo) { const cv = document.createElement("canvas"), gl = toile(cv); if (!gl) return VolPierres.photo(g, t); labo = { cv, gl, m: moteur(gl, morceau(cv, null)) }; } const { cv, gl, m } = labo; clearTimeout(labo.fin); labo.fin = setTimeout(() => { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); labo = null; }, 1500);
    cv.width = cv.height = t; m.charge(g); m.trace(t, t, ...POSE); return gl.isContextLost() ? "" : cv.toDataURL("image/png"); } catch (e) { labo = null; return VolPierres.photo(g, t); }
}
/* Le grand modèle de l'écrin : on le fait tourner du doigt */
function libre(cv, g) {
  const gl = toile(cv); if (!gl) return null; let m, cur = g, [rx, ry] = POSE, vx = 0, vy = 0; const init = () => { m = moteur(gl, morceau(cv, null)); m.charge(cur); }; try { init(); } catch (e) { return null; }
  const dem = boucle(cv, gl, dt => { if (gl.isContextLost()) return false; const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth * d | 0, h = cv.clientHeight * d | 0; if (!w || !h) return false; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const vif = !calme(); if (vif) { ry += (vx + .22) * dt; rx += vy * dt + (POSE[0] - rx) * dt * .5; vx *= Math.exp(-dt * 2.2); vy *= Math.exp(-dt * 2.2); } m.trace(w, h, rx, ry); cv.dataset.pret = "1"; return vif; });
  gestes(cv, (dx, dy) => { ry += dx * .01; rx += dy * .01; vx = dx * .5; vy = dy * .5; dem(); });
  cv.addEventListener("webglcontextlost", e => e.preventDefault()); cv.addEventListener("webglcontextrestored", () => { try { init(); dem(); } catch (e) {} });
  return { charge(x) { cur = x; m.charge(x); dem(); } };
}
/* L'allure de la pierre de l'accueil, t secondes après l'arrivée : un tour vif qui part de la pose de la photo (aucun saut), puis elle continue de tourner, lentement, sans s'arrêter */
const VIF = 1.7, LENT = .26, allure = t => { const e = 1 - (1 - Math.min(1, t / VIF)) ** 3, b = Math.sin(e * Math.PI * 2); /* [bascule, tour, travers] : l'axe penche et roule, la pierre ne tourne pas comme un tourniquet */ return [POSE[0] + .34 * b + .42 * Math.sin(t * .31), POSE[1] + LENT * t + Math.PI * 2 * e, .3 * b + .46 * Math.sin(t * .23)]; };
/* rien ne tourne pendant qu'on ne la regarde pas : écran de lancement, cassette en vol, page qui glisse, fenêtre ouverte */
const occupe = () => !!document.querySelector("#splash:not(.sp-out),html.glisse,.lect3d,#modal-root>*");
function monte(cv, g, pc, o = {}) {
  const gl = toile(cv); if (!gl) return null; let m, t = 0, saute = 0, mel = 0, but = 0;
  try { m = moteur(gl, morceau(cv, pc)); m.charge(g); } catch (e) { return null; } // image d'une autre origine (page ouverte comme un simple fichier) : on garde la photo
  const dem = boucle(cv, gl, dt => {
    if (gl.isContextLost()) return false; const d = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth * d | 0, h = cv.clientHeight * d | 0; if (!w || !h) return false; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const bouge = !calme(), pret = !!cv.dataset.pret; if (pret && bouge && mel === but) { if (occupe()) return true; if (t > VIF) { saute += dt; if (saute < .03) return true; dt = saute; saute = 0; } /* lente : trente images par seconde suffisent */ }
    if (bouge && pret) t += dt; const v = Math.sign(but - mel) * dt / .32; mel = calme() || Math.abs(but - mel) <= Math.abs(v) ? but : mel + v;
    const [rx, ry, rz] = bouge ? allure(t) : [...POSE, 0]; m.trace(w, h, rx, ry, mel, rz); if (!cv.dataset.pret) { cv.dataset.pret = "1"; if (o.pret) o.pret(); } return bouge || mel !== but; });
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); if (o.perdu) o.perdu(); });
  return { faces: m.faces, get mel() { return mel; }, /* le tableau a changé derrière : la pierre passe de l'un à l'autre en même temps que lui */ fond() { if (!cv.isConnected || gl.isContextLost()) return; but = but ? 0 : 1; mel = 1 - but; try { m.pose(but, morceau(cv, pc)); } catch (e) {} dem(); } };
}
/* Accueil : posée après coup ; si le cristal ne peut pas se faire, la pierre d'avant prend sa place */
function accueil(socle, g, pc) {
  setTimeout(() => {
    if (!socle || !socle.isConnected || document.hidden) return; const i = pc.querySelector(":scope > .pc-im img"), va = () => {
      if (!socle.isConnected) return; const cv = document.createElement("canvas"); cv.className = "gem-vol"; cv.setAttribute("aria-hidden", "true"); socle.appendChild(cv);
      const m = monte(cv, g, pc, { pret: () => socle.classList.add("gem-3d", "cristal"), perdu: () => { socle.classList.remove("gem-3d", "cristal"); cv.remove(); } }); if (!m) { cv.remove(); VolPierres.accueil(socle, g); return; } pc._cristal = m; };
    i && !i.complete ? i.decode().then(va, va) : va();
  }, 150);
}
return { accueil, monte, libre, photo, essai, allure, pose, faces, morceau };
})();
