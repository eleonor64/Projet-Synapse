/* ════ Le lecteur de cassettes (v0.9.82) : toucher la pochette du milieu, à l'accueil, ouvre le cours ════
   La cassette sort de sa pochette, entre dans la façade, et la page du cours glisse par la droite (choix du 24 décembre : geste A, lecteur 2, passage « Glisse »).
   Règles : la barre ne bouge jamais, deux textes ne se croisent jamais, aucun flou, un toucher ouvre tout de suite.
   Le moteur 3D est dans 97b-atelier-3d.js. Atelier d'essai : docs/propositions-lecteur. */
const Lecteur = (() => {
const { TAU, clamp, lin, mix, doux, mi, Q, eul, po, comb, entre, mat, mul4, nrm, crx, hex, Geo, scene, nuitIci } = Atelier3D;

/* ── Les objets. C : le cours en main ── */
let C = { nom: "", code: "", chiffres: "--", c: "#6667AB", clair: "#C9C9E6" };
const toileDe = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); return c; };
const SANS = "'Avenir Next Condensed','Avenir Next',sans-serif", MONO = "Menlo,monospace";
/* Un objet : des nœuds qui bougent, chacun avec ses volumes par matière */
const corps = () => { const N = []; return { N, noeud(pose) { const n = { pose, g: new Map() }; N.push(n); return m => { let g = n.g.get(m); if (!g) n.g.set(m, g = new Geo()); return g; }; } }; };
/* chiffres à sept bâtons, dessinés */
const BATONS = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg", "-": "g", " ": "" };
function chiffres(x, s, X, Y, h, on, off) { const w = h * .52, e = h * .1; [...s].forEach((ch, i) => { const q = X + i * w * 1.42, seg = { a: [q + e, Y, w - 2 * e, e], g: [q + e, Y + h / 2 - e / 2, w - 2 * e, e], d: [q + e, Y + h - e, w - 2 * e, e], f: [q, Y + e, e, h / 2 - e * 1.4], b: [q + w - e, Y + e, e, h / 2 - e * 1.4], e: [q, Y + h / 2 + e * .4, e, h / 2 - e * 1.4], c: [q + w - e, Y + h / 2 + e * .4, e, h / 2 - e * 1.4] }; for (const k in seg) { x.fillStyle = (BATONS[ch] || "").includes(k) ? on : off; x.beginPath(); x.roundRect(...seg[k], e * .3); x.fill(); } }); }
/* L'afficheur : éteint, puis le numéro et le nom du cours */
function afficheur(w, h) {
  const cv = toileDe(w, h, () => {}), x = cv.getContext("2d"); let avant = "";
  cv.oublie = () => { avant = ""; };
  cv.maj = st => { const k = Math.round(Math.max(0, st.allume) * 20), s = k + "|" + Math.floor(st.joue * .6) % 4; if (s === avant) return; avant = s; cv.neuf = true; const on = st.allume > .3;
    x.globalAlpha = 1; x.fillStyle = "#08070B"; x.fillRect(0, 0, w, h); chiffres(x, on ? C.chiffres : "--", h * .2, h * .2, h * .6, C.clair, "rgba(255,255,255,.045)"); x.globalAlpha = on ? lin(.3, .8, st.allume) : 0; x.fillStyle = C.clair; x.font = `700 ${h * .3}px ${SANS}`; x.textBaseline = "middle"; x.fillText(C.nom.toUpperCase(), h * 1.42, h * .37, w - h * 1.55);
    for (let i = 0; i < 12; i++) { x.globalAlpha = on ? i <= 4 ? .95 : .14 : .05; x.fillRect(h * 1.42 + i * h * .15, h * .62, h * .1, h * .14); } x.globalAlpha = 1; };
  cv.maj({ allume: 0, joue: 0 }); return cv;
}
/* la pierre du semestre, sertie sur chaque lecteur : c'est elle qui s'allume */
function gemme(f, mP, mS, x, y, z, r = .1, rx = 0) { const D = po(x, y, z, rx); f(mS).dans(D, g => g.tour(0, 0, 0, [[r * 1.42, 0], [r * 1.42, .035], [r * 1.3, .05], [r * 1.08, .05], [r * 1.02, .02]], 32, Math.PI / 2)); f(mP).dans(D, g => { const P = (R, h, i) => [R * Math.cos(i / 8 * TAU), R * Math.sin(i / 8 * TAU), h], T = (a, b, c) => { const n = nrm(crx(b.map((v, i) => v - a[i]), c.map((v, i) => v - a[i]))); [a, b, c].forEach(p => g.v(p, n)); }; for (let i = 0; i < 8; i++) { const a = P(r, .02, i), b = P(r, .02, i + 1), c = P(r * .62, .075, i + .5), d = P(r * .62, .075, i - .5); T(a, b, c); T(a, c, d); T([0, 0, .08], d, c); } }); }
const pierreDe = st => ({ c: "#B9A6E8", r: .06, e: () => .1 + st().allume * .55 });

/* ── L'étiquette, relue sur la cassette de la page : même papier, même écriture, même usure (v0.9.85). Couchée ici, debout là-bas. ── */
function peintEtiquette(x, el, W, H) {
  const cs = getComputedStyle, e = W / el.offsetHeight, l = el.offsetWidth, k7 = el.parentElement, u = k7.querySelector(":scope>.po-us"); x.save(); x.scale(e, H / l); x.save(); x.translate(0, l); x.rotate(-Math.PI / 2); x.drawImage(k7Papier(), 0, 0, l, W / e); x.restore(); x.fillStyle = cs(k7.querySelector(".k7-c")).backgroundColor; x.fillRect(0, 0, W / e, parseFloat(cs(el).borderRightWidth) || 0);
  el.querySelectorAll("b").forEach(n => { const c = cs(n), t = c.textTransform === "uppercase" ? n.textContent.toUpperCase() : n.textContent; x.fillStyle = c.color; x.textBaseline = "alphabetic"; x.font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; x.textAlign = "center"; x.fillText(t, el.offsetHeight / 2, l / 2 + 7, el.offsetHeight - 8); });
  x.restore();
  if (u && u.naturalWidth) { /* le morceau d'usure qui tombe sur l'étiquette */ const q = u.naturalWidth / k7.offsetWidth, L = el.offsetHeight; x.save(); x.globalAlpha = +cs(u).opacity || .42; x.translate(W, 0); x.rotate(Math.PI / 2); if (u.classList.contains("inv")) { x.translate(H, 0); x.scale(-1, 1); } const X = el.offsetLeft; x.drawImage(u, (u.classList.contains("inv") ? k7.offsetWidth - X - l : X) * q, el.offsetTop * q, l * q, L * q, 0, 0, H, W); x.restore(); }
}

/* ── La cassette : 1,86 × 1,08 × 0,26 ; titre droit quand elle est couchée, chant de couleur en bas (à droite dans la pochette) ── */
function cassette() {
  const { N, noeud } = corps(); const f = noeud(() => null);
  const coque = { c: "#1C1B21", k: "#77757E", r: .46, u: .75, g: 3, t: toileDe(342, 594, () => {}) }, relief = { c: "#2A2930", k: "#84828B", r: .4, u: .6 }, vitre = { c: "#101014", r: .16, g: 7, t: toileDe(1100, 330, (x, w, h) => { x.fillStyle = "#0A090D"; x.fillRect(0, 0, w, h); [[w * .23, 232], [w * .77, 150]].forEach(([X, R]) => { for (let r = R; r > 92; r -= 2) { x.fillStyle = `hsl(16 ${14 + (r * 7 % 5)}% ${9 + (r * 13 % 7) * .7}%)`; x.beginPath(); x.arc(X, h / 2, r, 0, TAU); x.fill(); } const g = x.createConicGradient(.6, X, h / 2); [0, .5].forEach(k => { g.addColorStop(k, "rgba(255,240,230,0)"); g.addColorStop(k + .08, "rgba(255,240,230,.2)"); g.addColorStop(k + .17, "rgba(255,240,230,0)"); }); g.addColorStop(1, "rgba(255,240,230,0)"); x.fillStyle = g; x.beginPath(); x.arc(X, h / 2, R, 0, TAU); x.fill(); x.fillStyle = "#0A090D"; x.beginPath(); x.arc(X, h / 2, 92, 0, TAU); x.fill(); }); }) };
  const papier = (x, W, H, d) => { x.fillStyle = "#EFEADD"; x.fillRect(0, 0, W, H); d(x, W, H); for (let i = 0; i < 1500; i++) { x.fillStyle = i % 3 ? "rgba(90,70,50,.05)" : "rgba(255,255,255,.14)"; x.fillRect(Math.sin(i * 91.7) * 43758 % 1 * W + (i % 2 ? 0 : W / 2) | 0, Math.abs(Math.sin(i * 47.3) * 12543 % 1) * H | 0, 2 + i % 3, 1); } };
  const ecrit = (x, w, h) => { x.fillStyle = C.c; x.fillRect(0, 0, w, 34); x.fillStyle = "#1a1820"; x.textBaseline = "middle"; x.font = `700 128px ${SANS}`; x.textAlign = "center"; x.fillText(C.nom, w / 2, h * .6, w - 80); x.textAlign = "left"; };
  const etiq = { c: "#EFEADD", r: .8, g: 4, k: "#FFFFFF", t: toileDe(1040, 210, () => {}) };
  const chant = { c: "#6667AB", r: .55, k: "#F4DDED", u: .8 }, moyeu = { c: "#E9E6DD", r: .4, u: .3 }, vis = { c: "#8E8C92", r: .35, m: 1 };
  f(coque).pave(0, .06, 0, 1.86, .96, .26, .035).pave(0, -.44, 0, 1.86, .2, .245, .03); f(chant).pave(0, -.47, 0, 1.845, .135, .252, .02).image(0, -.5415, 0, 1.8, .235, { rx: Math.PI / 2 }); /* le dessous : la couleur seule, sans texte */
  const g = f(relief); for (let i = 0; i < 3; i++) g.pave(0, -.365 + i * .028, 0, 1.87, .014, .272, .006); g.pave(0, .5, 0, 1.8, .05, .272, .01); [-1, 1].forEach(s => { g.pave(s * .87, .12, 0, .05, .5, .274, .01); [0, 1].forEach(j => f(vis).bouton(s * .81, .46 - j * .7, .125, .028, .01, .004, 12)); g.pave(s * .815, .1, 0, .012, .4, .27, .004); });
  [1, -1].forEach(s => { const o = { ry: s > 0 ? 0 : Math.PI }; f(relief).dans(po(0, 0, 0, 0, o.ry), q => { q.pave(0, .365, .13, 1.5, .02, .02, .006).pave(0, -.075, .13, 1.5, .02, .02, .006); [-1, 1].forEach(k => q.pave(k * .74, .145, .13, .02, .46, .02, .006)); }); f(vitre).image(0, .145, s * .1312, 1.46, .43, o); f(etiq).image(s * -.27, -.21, s * .1318, 1.04, .21, o); });
  [-.394, .394].forEach((X, i) => { const h = noeud(st => po(X, .145, 0, 0, 0, -st.joue * (i ? 1.25 : .85))); [1, -1].forEach(s => { h(moyeu).dans(po(0, 0, s * .1316, 0, s > 0 ? 0 : Math.PI), q => { q.tour(0, 0, 0, [[.112, 0], [.112, .008], [.104, .012], [.062, .012], [.058, 0]], 32, Math.PI / 2); for (let k = 0; k < 6; k++) q.dans(po(0, 0, 0, 0, 0, k / 6 * TAU), z => z.pave(.05, 0, .004, .026, .018, .014, .003)); }); }); });
  const neuve = (m, d) => { const t = m.t, x = t.getContext("2d"); x.clearRect(0, 0, t.width, t.height); d(x, t.width, t.height); t.neuf = true; };
  /* une image d'ailleurs (page ouverte comme un simple fichier) ne peut pas entrer dans la scène : on repart d'une toile propre et de l'étiquette en papier */
  const essaie = (m, d, sinon) => { try { neuve(m, d); m.t.getContext("2d").getImageData(0, 0, 1, 1); } catch (e) { m.t = toileDe(m.t.width, m.t.height, () => {}); neuve(m, sinon); } };
  return { N, chant, etiq, coque, regle() { const g = C.el && C.el.querySelector(".k7-e"), u = C.el && C.el.querySelector(".k7>.po-us");
    essaie(etiq, (x, w, h) => { if (!g) return papier(x, w, h, ecrit); peintEtiquette(x, g, w, h); /* la lumière de la scène blanchit le papier : on l'assombrit d'autant, pour qu'il garde le crème et le grain de la page */ x.globalCompositeOperation = "multiply"; x.fillStyle = "#CBC2AC"; x.fillRect(0, 0, w, h); x.globalCompositeOperation = "source-over"; }, (x, w, h) => papier(x, w, h, ecrit)); essaie(coque, (x, w, h) => { if (!u || !u.naturalWidth) return; if (u.classList.contains("inv")) { x.translate(w, 0); x.scale(-1, 1); } x.drawImage(u, 0, 0, w, h); x.setTransform(1, 0, 0, 1, 0, 0); }, () => {}); chant.c = C.c; } };
}
/* ── Le lecteur : une façade en métal brossé, la fente avale la cassette à plat, le volet se rabat ; coque claire le jour, sombre le soir ── */
function facade(nuit) {
  const { N, noeud } = corps(); let S = { entre: 0, ferme: 0, allume: 0, joue: 0 }; const f = noeud(() => null), aff = afficheur(640, 190), zF = 1.2;
  const capot = nuit ? { c: "#2C2A33", k: "#7E7A86", r: .46, u: .6 } : { c: "#BDB8AF", k: "#F2EFE8", r: .42, m: .55, u: .6 }, face = nuit ? { c: "#66626E", r: .33, m: 1, g: 1, u: .35 } : { c: "#D2CEC6", r: .3, m: 1, g: 1, u: .35 }, noir = { c: "#0F0E13", r: .1, u: .25 }, bout = nuit ? { c: "#6A6672", r: .28, m: 1, g: 1 } : { c: "#E4E1DB", r: .24, m: 1, g: 1 }, puits = { c: "#040305", r: 1 }, volet = nuit ? { c: "#2A2830", r: .3, m: 1, g: 1 } : { c: "#B4B0A8", r: .3, m: 1, g: 1 }, pierre = pierreDe(() => S);
  f(capot).pave(0, .62, -.06, 4.3, 1.04, 2.46, .06, 4); f(face).pave(0, .62, 1.13, 4.3, 1.04, .14, .05, 4); f({ c: "#0E0D11", r: .9 }).pave(0, .07, 0, 4.1, .1, 2.3, .02); [-1.7, 1.7].forEach(X => [-.8, .9].forEach(Z => f({ c: "#17161A", r: .8 }).tour(X, 0, Z, [[.16, 0], [.18, .03], [.18, .1]], 24)));
  for (let i = 0; i < 16; i++) f({ c: "#060508", r: 1 }).pave(-1.1 + i * .15, 1.1395, -.35, .06, .004, 1.2, .001);
  /* fente */ const X = -.86, Y = .8; f(puits).image(X, Y, zF + .003, 2.06, .4); f(noir).pave(X, Y + .225, zF, 2.2, .05, .07, .02).pave(X, Y - .225, zF, 2.2, .05, .07, .02).pave(X - 1.075, Y, zF, .05, .5, .07, .02).pave(X + 1.075, Y, zF, .05, .5, .07, .02);
  const v = noeud(st => { const ouvre = mi(-.02, .12, st.entre) * (1 - mi(.1, .8, st.ferme)); return po(X, Y + .195, zF + .01, ouvre * 1.45); }); v(volet).pave(0, -.195, .012, 2.04, .385, .022, .008); v({ ...volet, t: toileDe(1000, 190, (x, w, h) => { x.fillStyle = nuit ? "rgba(255,255,255,.5)" : "rgba(30,28,36,.55)"; x.fillRect(w * .46, h * .8, w * .08, 5); }) }).image(0, -.195, .0245, 2, .36);
  /* afficheur, boutons, molette */ const touche = { c: "#6667AB", k: "#F0E4EE", r: .35, u: .4 }; f(noir).pave(1.22, .8, zF, 1.5, .5, .04, .03); f({ c: "#08070B", r: .14, g: 7, t: aff, e: () => .25 + S.allume * 1.5 }).image(1.2, .8, zF + .022, 1.36, .4);
  [0, 1, 2, 3, 4].forEach(i => f(bout).pave(-1.78 + i * .44, .33, zF + .02, .36, .13, .07, .03)); f(touche).pave(-1.78 + 5 * .44, .33, zF + .02, .36, .13, .07, .03);
  const mol = noeud(st => po(1.62, .33, zF, 0, 0, -st.allume * 1.6)); mol(bout).tour(0, 0, 0, [[.165, 0], [.165, .1], [.15, .12], [.06, .11], [0, .11]], 40, Math.PI / 2); mol(noir).pave(.1, 0, .115, .05, .02, .01, .004); gemme(f, pierre, bout, 1.17, .33, zF, .08);
  f({ ...face, t: toileDe(1400, 120, (x, w, h) => { x.fillStyle = nuit ? "rgba(255,255,255,.7)" : "rgba(30,28,36,.75)"; x.textBaseline = "middle"; x.font = `600 46px ${SANS}`; x.letterSpacing = "10px"; x.fillText("AGORA", 60, h / 2); }) }).image(X, .5, zF + .001, 2.1, .13);
  return { N, touche, sol: [4.6, 2.9, 0], regle() { touche.c = C.c; aff.oublie(); }, maj(st) { S = st; aff.maj(st); }, prise: st => po(X, Y, zF + .5 + (1 - st.entre) * 1.05 - st.entre * .62 - st.ferme * .5, -Math.PI / 2), z: -4.5, yaw: .14, pitch: .24 };
}
const pieces = (o, P, st) => o.N.flatMap(n => { const l = n.pose(st), W = mat(l ? comb(P, l) : P); return [...n.g].map(([m, g]) => ({ m, g, W })); });
const SOL = { c: "#000000", g: 8, voile: 1 }, solG = new Geo().image(0, 0, 0, 9, 7, { rx: -Math.PI / 2 }), OMB = { c: "#000000", g: 9, voile: 1 }, ombG = new Geo().image(0, 0, 0, 1, 1);

/* ── Le geste « d'un trait » : elle sort de sa pochette, tourne une fois et entre dans la foulée ── */
const POCH = [0, 0, .0873], DANS = po(.42, -.042, 0, 0, 0, Math.PI / 2 - .0559), ENTREE = .88, GLISSE = 420;
const monte = t => { const u = lin(0, .46, t); return 1 - (1 - u) ** 3 * (1 + 1.2 * u); };
const plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
/* chemin d'un seul tenant : sortie de la pochette, courbe, puis entrée tout droit ; u de 0 à 1, vitesse continue */
function chemin(o, P, dep, { axe = [.998, .06, 0], droit = .74, elan = 1, haut = 2.4, pres = 1.1, rond0 = .95 } = {}) {
  const A = comb(P, o.prise({ entre: 0, ferme: 0 })), B = comb(P, o.prise({ entre: 1, ferme: 0 })), dir = nrm(plus(A.p, B.p, -1)), plat = dir[1] < .6, F = plus(dep.p, axe, droit), c2 = plus(A.p, dir, plat ? pres * .5 : pres); if (plat) c2[1] += .9; c2[2] = Math.max(c2[2], haut);
  /* tout droit hors de la pochette, puis par-dessus elle, puis dans l'axe de la fente */ const c = [F, plus(F, axe, elan), c2, A.p], pt = u => c[0].map((_, i) => (1 - u) ** 3 * c[0][i] + 3 * (1 - u) ** 2 * u * c[1][i] + 3 * (1 - u) * u * u * c[2][i] + u ** 3 * c[3][i]), n = 60, L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(...plus(pt(i / n), pt((i - 1) / n), -1)));
  const lb = L[n], li = Math.hypot(...plus(A.p, B.p, -1)), tot = droit + lb + li;
  const la = s => { if (s <= droit) return { ...dep, p: plus(dep.p, axe, s) }; s -= droit; if (s >= lb) return entre(A, B, clamp((s - lb) / li)); let i = 1; while (L[i] < s) i++; const v = (i - 1 + (s - L[i - 1]) / (L[i] - L[i - 1] || 1)) / n; return { p: pt(v), q: Q.slerp(dep.q, A.q, mi(.06, .96, s / lb)), s: mix(dep.s, A.s, s / lb) }; };
  /* les virages sont arrondis : on prend la moyenne du chemin autour de l'endroit où elle est */
  return { part: (droit + lb) / tot, k(u, st) { const s = clamp(u) * tot, w = Math.min(rond0, s, tot - s); st.entre = clamp((s - droit - lb) / li); if (s - w >= droit + lb) return null; const N = 12; let r = la(s - w), T = 1; for (let i = 1; i <= N; i++) { const c = 1 + Math.sin(i / N * Math.PI) * 6, b = la(s - w + 2 * w * i / N); T += c; r = entre(r, b, c / T); } return r; } };
}
const geste = (a, b, t) => { const u = lin(a, b, t); return u < .5 ? 4 * u ** 3 * .94 + u * .06 : 1 - ((1 - u) ** 3 * 4 * .94 + (1 - u) * .06); };
/* Où tout se trouve à l'instant t (secondes) ; pur, donc testable. poch : la pochette de la page, pose du lecteur R */
function instant(t, f, R, poch) {
  const st = { entre: 0, ferme: 0, allume: 0, joue: 0 }, k = chemin(f, R, comb(poch, DANS)).k(geste(.03, .84, t), st); st.ferme = mi(.74, .9, t); st.allume = mi(.72, .88, t); st.joue = t > .8 ? (t - .8) * 3 : 0;
  const P = { ...R, p: [R.p[0], R.p[1] - 5.4 * (1 - monte(t)), R.p[2]] }; return { st, P, K: k || comb(P, f.prise(st)), vole: !!k };
}

/* ── Dans l'appli ── */
let atelier = null, enCours = null, page = false;
const mele = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, "0")).join("");
/* Le cours écrit sur la cassette : son nom, son numéro, et exactement la couleur du chant de celle qu'on a touchée */
const coursDe = k => { const v = String(teinteBoitier(k)).match(/^#[0-9a-f]{6}$/i) ? teinteBoitier(k) : "#" + (String(teinteBoitier(k)).match(/\d+/g) || [102, 103, 171]).slice(0, 3).map(x => (+x).toString(16).padStart(2, "0")).join(""), code = String(k.code || ""); return { nom: nomCourt(k), code, chiffres: (code.replace(/\D/g, "") || "--").slice(0, 2), c: v, clair: mele(v, "#FFFFFF", .55) }; };
/* L'atelier 3D : monté une fois, à l'avance, puis gardé ; perdu (appli longtemps au repos), il se remonte */
function prepare() {
  if (atelier) return atelier;
  try { const cv = document.createElement("canvas"), s = scene(cv); if (!s) return null; cv.addEventListener("webglcontextlost", () => { atelier = null; }); atelier = { cv, s, k7: cassette(), faces: {} }; } catch (e) { atelier = null; } return atelier;
}
const faceDe = (A, n) => A.faces[n] || (A.faces[n] = facade(n));
const cachePoch = { c: "#000000", masque: 1 }, cacheG = new Geo().pave(0, 0, 0, 1.13, 1.965, .3, .012), solDe = new Geo().image(0, .004, 0, 5.98, 3.92, { rx: -Math.PI / 2 });
/* Le décor d'un vol : b = la pochette touchée, bas = le haut de la barre (ou le bas de l'écran) */
function plateau(k, b) {
  const A = prepare(); if (!A) return null; const W = innerWidth, H = innerHeight, r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, l = Math.min(W, 640), g = Math.max(0, Math.min(W - l, cx - l / 2)), nav = document.querySelector(".nav-bar"), n = nav && nav.getBoundingClientRect(), bas = n && n.width > W * .6 && n.height ? n.top : H;
  A.s.taille(l, H, Math.min(2, devicePixelRatio || 1)); const D = A.s.D, nuit = nuitIci(), f = faceDe(A, nuit), e = (D + .15) / D, loin = (D - f.z) / D; C = { ...coursDe(k), el: b }; A.k7.regle(); f.regle();
  const poch = { p: [(cx - g - l / 2) / 100 * e, (H / 2 - cy) / 100 * e, -.15], q: eul(...POCH), s: 1 }, R = { p: [(Math.max(l / 2, Math.min(cx - g, l / 2)) - l / 2) / 100, (H / 2 - bas + 69) / 100 * loin, f.z], q: eul(f.pitch, f.yaw), s: 1 };
  const om = (q, a) => ({ m: OMB, g: ombG, W: mat2({ p: [q.p[0] + .1 + q.p[2] * .12, q.p[1] - .14 - Math.max(0, q.p[2]) * .2, Math.min(-.4, q.p[2] - .5)], q: q.q, s: 1 }, 2.25, 1.45), a });
  return { A, cv: A.cv, gauche: g, large: l, haut: H, D, R, poch, f, image(t) { const i = instant(t, f, R, poch); f.maj(i.st); const pcs = [...(i.vole ? [{ m: cachePoch, g: cacheG, W: mat(poch) }] : []), ...pieces(f, i.P, i.st), ...pieces(A.k7, i.K, i.st), { m: SOL, g: solG, W: mat(comb(i.P, po(0, .002, 0))) }, { m: OMB, g: solDe, W: mat(i.P), a: .75 }]; if (i.vole && t > .1) pcs.push(om(i.K, (nuit ? .45 : .3) * mi(.1, .3, t) * (1 - mi(R.p[1] + 3.1, R.p[1] + 1.7, i.K.p[1])))); A.s.rendu({ pieces: pcs, nuit, vise: [R.p[0], R.p[1] + 1.9, -1.6], rayon: 4.8 }); return i; },
    /* un point de la scène, en pixels de l'écran */ ecran(p) { const q = D / (D - p[2]); return [g + l / 2 + p[0] * q * 100, H / 2 - p[1] * q * 100]; } };
}
const mat2 = (P, l, h) => { const m = mat(P); for (let i = 0; i < 3; i++) { m[i] *= l; m[i + 4] *= h; } return m; };

/* La page suivante arrive par la droite et recouvre l'ancienne ; la barre, elle, ne bouge pas. Sans cette possibilité (vieil iOS), on arrive tout de suite. */
function glisse(change) {
  const h = document.documentElement; if (!document.startViewTransition || !motionOK() || document.hidden) { change(); return null; }
  page = true; h.classList.add("glisse"); let vt = null; const passe = () => vt && vt.skipTransition(), fini = () => { page = false; h.classList.remove("glisse"); removeEventListener("pointerdown", passe, true); };
  try { vt = document.startViewTransition(() => { change(); document.querySelectorAll("#app-main .bar i").forEach(i => { i.style.animation = "none"; }); /* la page arrive finie : rien ne s'y remplit après coup */ }); } catch (e) { fini(); change(); return null; }
  addEventListener("pointerdown", passe, true); vt.ready.then(() => { const l = document.getAnimations().filter(a => a.effect && /^::view-transition/.test(a.effect.pseudoElement || "")); l.forEach(a => a.pause()); /* la première peinture de la page peut prendre 0,1 s : la glissade part après, jamais en plein milieu */ requestAnimationFrame(() => requestAnimationFrame(() => l.forEach(a => { try { if (a.playState === "paused") a.play(); } catch (e) {} }))); }).catch(() => {}); vt.finished.then(fini, fini); return vt;
}
/* k : cours ; b : sa pochette, à l'accueil ; fin : ouvrir la page (toujours appelée, une seule fois) */
function vol(k, b, fin, o = {}) {
  if (enCours) enCours(true);
  let fait = false; const finir = () => { if (!fait) { fait = true; fin(); } };
  if (!motionOK() || document.hidden || (/[?&]test=1\b/.test(location.search) && !o.force)) { finir(); return null; }
  const S = b && plateau(k, b); if (!S) { glisse(finir); return null; }
  const ov = document.createElement("div"), k7 = b.querySelector(".k7"), sel = b.closest(".sel"), dessous = []; ov.className = "lect3d"; ov.setAttribute("aria-hidden", "true"); S.cv.style.cssText = `left:${S.gauche}px;width:${S.large}px;height:${S.haut}px`; ov.append(S.cv);
  for (let x = sel && sel.parentElement.nextElementSibling; x; x = x.nextElementSibling) dessous.push(x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: "ease-out", fill: "forwards" })); // le bas de l'accueil laisse la place au lecteur
  let t = 0, avant = 0, pris = false, clos = false;
  const range = () => { ov.remove(); dessous.forEach(a => a.cancel()); if (k7) k7.style.visibility = ""; };
  /* tout: vrai = on abandonne (un autre onglet a été touché) ; sinon un toucher, on ouvre le cours sans attendre */
  const clore = tout => { if (clos) return; clos = true; enCours = null; clearTimeout(garde); if (tout !== true) finir(); range(); };
  const arrive = () => { if (clos) return; clos = true; enCours = null; clearTimeout(garde); glisse(() => { range(); finir(); }); };
  const garde = setTimeout(clore, 3000); enCours = clore; ov.addEventListener("pointerdown", e => { e.preventDefault(); clore(); });
  /* les 0,1 premières secondes, la cassette 3D se fond par-dessus celle de la page, qui disparaît ensuite */
  const montre = q => { if (k7) k7.style.visibility = q > .1 ? "hidden" : ""; return S.image(Math.min(q, ENTREE)); };
  montre(0); document.body.append(ov); S.cv.getAnimations().forEach(a => a.cancel()); S.cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90 }); playTone("vol"); triggerHaptic("tic");
  const pas = now => { if (clos) return; if (!ov.isConnected) return clore(true); if (avant) t += Math.min(.034, (now - avant) / 1000); avant = now; if (!pris && t > .74) { pris = true; playTone("disque"); triggerHaptic("lourd"); } montre(t); if (t >= ENTREE) return arrive(); requestAnimationFrame(pas); };
  requestAnimationFrame(pas); return { ov, S, clore, arrive, montre };
}
/* Monté une seconde après l'arrivée à l'accueil, avec le carnet de l'onglet Cours : le premier toucher n'attend rien */
let attente = 0; const bientot = () => { clearTimeout(attente); if (atelier || !motionOK() || /[?&]test=1\b/.test(location.search)) return; attente = setTimeout(() => { if (document.hidden || currentView !== "accueil") return; const b = document.querySelector(".sel .dq3-ici[data-hc-disk]"), k = b && COURSE_DISKS.find(x => x.id === b.dataset.hcDisk), S = k && plateau(k, b); if (S) S.image(.5); Carnet.chauffe(); }, 1200); };

return { ENTREE, GLISSE, peintEtiquette, vol, glisse, bientot, plateau, instant, coursDe, enVol: () => !!enCours, enGlisse: () => page, abandonne: () => { if (enCours) enCours(true); } };
})();
