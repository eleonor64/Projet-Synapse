/* ════ Le médaillier (v0.9.74) : rencontres et succès, frappés en relief dans un tiroir ════
   Un portrait ou un objet déjà modelé devient le relief d'un disque de métal ; la médaille se photographie une fois (Photos).
   Rien n'est annoncé : une place vide ne dit pas ce qui manque. */
const Medailles = (() => {
const { has, Piece } = Encre, { uni } = EncreTete, METAUX = [["#5B5F70", "#C9CEDB", "#FFFFFF"], ["#6E5410", "#E2C25A", "#FFF6CF"], ["#4A3340", "#B98E92", "#FBE6E2"]];
/* ── Ce que montre chaque succès ── */
const main = id => () => Perso.vignette("main", id, {}, 200, 1), figure = t => () => Perso.vignette("tenue", "", t, 260, 1), buste = t => () => Perso.vignette("gens", "", t, 200, 1);
/* un outil long et fin se couche en travers du disque et le remplit */
const couche = (id, a = .75) => () => {
  const s = Perso.vignette("main", id, {}, 200, 1); if (!s) return ""; const c = document.createElement("canvas"); c.width = c.height = 300; const x = c.getContext("2d", { willReadFrequently: true }); x.translate(150, 150); x.rotate(a); x.drawImage(s, -100, -100);
  const d = x.getImageData(0, 0, 300, 300).data; let g = 300, r = 0, h = 300, b = 0; for (let j = 0; j < 300; j++) for (let i = 0; i < 300; i++) if (d[(j * 300 + i) * 4 + 3] > 90) { g = Math.min(g, i); r = Math.max(r, i); h = Math.min(h, j); b = Math.max(b, j); } const l = Math.max(r - g, b - h) + 6; if (r < g) return "";
  const o = document.createElement("canvas"); o.width = o.height = 200; o.getContext("2d").drawImage(c, (g + r - l) / 2, (h + b - l) / 2, l, l, 0, 0, 200, 200); return o;
};
const pose = (L, o = {}) => EncreVoute.photo(L, 200, 200, { yaw: .4, pitch: .16, k: 1.6, brut: 1, ...o }), coiffe = (id, pitch = .16) => () => pose(Perso.pieces({ tete: id, corps: "long" }).filter(p => p.groupe === "tete"), { pitch });
/* un tesson à méandre */
function tesson() {
  const f = EncreVoute.grain("#3A3644", .1), x = f.getContext("2d"); x.strokeStyle = "#EFE7D6"; x.lineWidth = 10; x.lineCap = "square"; [40, 212].forEach(y => { x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); });
  for (let i = 0; i < 4; i++) { x.save(); x.translate(18 + i * 62, 84); x.beginPath(); [[0, 88], [0, 0], [46, 0], [46, 62], [20, 62], [20, 28]].forEach(([a, b], j) => j ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); x.restore(); }
  return pose([EncreVoute.bloc([[1, -.5], [.8, .5], [.28, .82], [-.16, .52], [-.9, .74], [-1, -.1], [-.42, -.88], [.3, -.62]], f, EncreVoute.grain("#94786B"), { d: .34, c: .05 })], { yaw: -.35, pitch: .3 });
}
/* trois colonnes, trois chapiteaux : dorique, ionique, corinthien */
function ordres() {
  const p = new Piece(uni("#E6E2DA", .12), { dur: 1 }), fut = (x, r) => p.tour([[x, 1, 0, r * .84, r * .84], [x, -1.1, 0, r, r]], 12), plat = (x, y, l, h) => p.boite([x, y, 0], [l, h, l]);
  [-1, 0, 1].forEach(x => { fut(x, .25); plat(x, -1.18, .68, .16); }); p.tour([[-1, 1.18, 0, .36, .36], [-1, 1, 0, .22, .22]], 12, { haut: 1 }); plat(-1, 1.26, .78, .16);
  [-1, 1].forEach(s => p.boule([s * .27, 1.1, .12], .16, 8, [1, 1, .7])); p.boite([0, 1.14, 0], [.56, .14, .4]); plat(0, 1.27, .7, .1);
  p.tour([[1, 1.36, 0, .4, .4], [1, 1.2, 0, .27, .27], [1, 1.12, 0, .34, .34], [1, .96, 0, .22, .22]], 8, { haut: 1 }); plat(1, 1.42, .74, .1); return pose([p], { yaw: .22 });
}
/* une pile de drachmes, une posée contre */
function pile() { const L = [], tas = (x, z, n, g) => { for (let i = 0; i < n; i++) { const a = x + (has(i * 3 + g) - .5) * .2, y = i * .26 - .8; L.push(new Piece(uni(i % 2 ? "#5E5230" : "#FFF3C4", .1), { dur: 1 }).tour([[a, y + .26, z, .56, .56], [a, y, z, .56, .56]], 18, { haut: 1, bas: 1 })); } }; tas(-.6, 0, 7, 1); tas(.62, .1, 4, 5); return pose(L, { pitch: .42, yaw: .1 }); }
const SUCCES = {
  suc_streak10: couche("torche"), suc_kouros: figure({ corps: "perle", habit: "gpagne", bord: "#FFFFFF", pose: "garde", carrure: "athlete" }), suc_parthenon: main("maquette"), suc_box5: main("colonne"), suc_forge: couche("marteau", .5), suc_runwin: coiffe("couronne"), suc_days3: main("glampe"),
  suc_100q: main("codex"), suc_first: tesson, suc_25q: main("gbourse"), suc_250q: main("gjarre"), suc_500q: couche("grouleau"), suc_streak5: couche("gciseau"), suc_streak20: coiffe("corinthien"), suc_days7: main("amphore"), suc_days14: coiffe("laurier", .95),
  suc_seen_half: coiffe("petase", .3), suc_seen_all: couche("gcle"), suc_box3_50: couche("truelle"), suc_seance80: main("livre"), suc_archaique: buste({ corps: "perle", regard: "rieur", habit: "peplos" }), suc_classique: main("compas"), suc_hellenistique: main("buste"),
  suc_ordres: ordres, suc_korai: figure({ corps: "long", habit: "peplos", pose: "garde", carrure: "fine" }), suc_run1: couche("gpioche", .5), suc_run3: main("bouclierrond"), suc_xp1000: pile };
/* ── La frappe : la lumière du modèle devient une hauteur, éclairée d'en haut à gauche ── */
function frappe(ims, [sombre, moyen, clair]) {
  const N = 256, k = document.createElement("canvas"); k.width = k.height = N; const x = k.getContext("2d", { willReadFrequently: true });
  if (ims.length > 1) { x.drawImage(ims[1], 96, 44, 150, 150); x.drawImage(ims[0], 14, 54, 156, 156); } else x.drawImage(ims[0], 50, 48, 156, 156);
  const s = x.getImageData(0, 0, N, N).data, h = new Float32Array(N * N); for (let i = 0; i < N * N; i++) h[i] = s[i * 4 + 3] > 90 ? .42 + .58 * (s[i * 4] * .3 + s[i * 4 + 1] * .59 + s[i * 4 + 2] * .11) / 255 : 0;
  const f = document.createElement("canvas"); f.width = f.height = N; const y = f.getContext("2d"), O = y.createImageData(N, N), C = [sombre, moyen, clair].map(c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16))), g = (p, q) => h[Math.min(N - 1, Math.max(0, q)) * N + Math.min(N - 1, Math.max(0, p))];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const n = j * N + i, r = Math.hypot(i - 128, j - 128); let v = .5 - (g(i + 2, j + 2) - g(i - 2, j - 2)) * .75 + (h[n] ? (h[n] - .72) * .5 + .06 : 0);
    if (r > 112) v = .74 - (i + j - 256) / 900; else if (r > 107) v = .16; else if (!h[n] && r > 98 && Math.floor(Math.atan2(j - 128, i - 128) * 9.55) % 2) v = .72; /* listel, creux, grènetis */
    v = Math.max(0, Math.min(1, v)); const [A, B, t] = v < .5 ? [C[0], C[1], v * 2] : [C[1], C[2], v * 2 - 1]; for (let q = 0; q < 3; q++) O.data[n * 4 + q] = A[q] + (B[q] - A[q]) * t; O.data[n * 4 + 3] = 255;
  }
  y.putImageData(O, 0, 0); const P = []; for (let i = 0; i < 36; i++) P.push([Math.cos(i / 18 * Math.PI), Math.sin(i / 18 * Math.PI)]);
  return EncreVoute.photo([EncreVoute.bloc(P, f, EncreVoute.grain(moyen, .05), { d: .2, c: .035 })], 240, 240, { yaw: -.22, pitch: .26, k: 1.7 });
}
const prise = (ims, metal) => ims.every(Boolean) ? frappe(ims, METAUX[metal]) : "";
/* une médaille garde toujours son métal, quel que soit l'ordre où on la gagne */
const succes = (id, cls = "") => Photos.img("medaille:" + id, () => prise([SUCCES[id]()], [2, 0, 1][Math.max(0, SUCCESS_DEFS.findIndex(s => s.id === id)) % 3]), cls);
const renc = (r, cls = "") => Photos.img("medaille:" + r.id, () => prise([r.a, r.b].map(p => Perso.vignette("gens", "", ClePortrait.tenue(p[1]), 200, 1)), CLE_RENC.indexOf(r) % 2), cls);
/* ── Le tiroir ── */
const nomRenc = r => `${cleT(r.a[0])} et ${cleT(cleBas(r.b[0]))}`, lue = r => !!cleEtat().renc[r.id];
const cartel = id => { const r = CLE_RENC.find(x => x.id === id), s = !r && SUCCESS_DEFS.find(x => x.id === id); return r ? `<div><b>${nomRenc(r)}</b><span>${cleT(r.t)}</span></div><button type="button" class="btn${lue(r) ? "" : " btn-primary"}" data-cle-renc="${r.id}">${lue(r) ? "Relire" : "Lire"}</button>` : s ? `<div><b>${escapeHtml(s.titre)}</b><span>${escapeHtml(s.desc)}</span></div>` : ""; };
function tiroir(rencs, sucs) {
  const pris = (rencs.find(r => !lue(r)) || sucs[sucs.length - 1] || rencs[0] || {}).id, vides = (n, m) => "<i></i>".repeat((m - n % m) % m), b = (id, nom, img, neuf) => `<button type="button" class="${neuf ? "neuf" : ""}" data-md="${id}" aria-pressed="${id === pris}" aria-label="${nom}">${img}</button>`;
  return `<div class="md"><div class="md-t">${rencs.length ? `<div class="md-g md-r">${rencs.map(r => b(r.id, nomRenc(r) + (lue(r) ? "" : ", à lire"), renc(r), !lue(r))).join("")}${vides(rencs.length, 6)}</div>` : ""}${sucs.length ? `<div class="md-g">${sucs.map(s => b(s.id, escapeHtml(s.titre), succes(s.id))).join("")}${vides(sucs.length, 8)}</div>` : ""}</div><div class="md-c" role="status">${cartel(pris)}</div></div>`;
}
/* on touche une médaille : elle se soulève, fait un tour, et son cartel vient dessous */
function branche(z) {
  if (!z) return; z.addEventListener("click", e => { const b = e.target.closest("[data-md]"); if (!b) return; z.querySelectorAll("[data-md]").forEach(x => x.setAttribute("aria-pressed", x === b)); z.querySelector(".md-c").innerHTML = cartel(b.dataset.md); playTone("click"); triggerHaptic("tic"); const i = b.firstElementChild; if (motionOK() && i.animate) i.animate([{ transform: "none" }, { transform: "translateY(-10px) rotateY(180deg) scale(1.12)", offset: .5 }, { transform: "translateY(-5px) rotateY(360deg) scale(1.08)" }], { duration: 380, easing: "cubic-bezier(.3,1.1,.5,1)" }); });
}
/* une rencontre vient d'être lue : la pastille part, sans refaire la page */
function maj() { const z = document.querySelector(".md"); if (!z) return; z.querySelectorAll(".neuf").forEach(b => { const r = CLE_RENC.find(x => x.id === b.dataset.md); if (r && lue(r)) { b.classList.remove("neuf"); b.setAttribute("aria-label", nomRenc(r)); } }); const p = z.querySelector('[aria-pressed="true"]'); if (p) z.querySelector(".md-c").innerHTML = cartel(p.dataset.md); }
return { SUCCES, succes, renc, tiroir, branche, maj };
})();
