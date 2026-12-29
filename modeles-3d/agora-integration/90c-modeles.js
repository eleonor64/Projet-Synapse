/* ════ Les modèles 3D (v0.9.75, v0.9.76) : ceux que l'utilisateur a validés, façon console de poche ════
   Le moteur et les modèles vivent dans assets/modeles/ et n'arrivent que si un écran en montre un.
   photo() : une image fixe, faite une fois. schema() : la même, avec traits et légendes. ouvre() : le modèle en grand, qu'on tourne. */
const Modeles = (() => {
const TOUS = new Map(MODELES.map(([id, nom, fam, o]) => [id, { id, nom, fam, ...o }])), album = new Map(), faits = new Map(), textes = {};
/* ── Chargement ── */
const script = f => textes[f] || (textes[f] = new Promise((ok, ko) => { const s = document.createElement("script"); s.src = `assets/modeles/${MODELES_FICHIERS[f]}`; s.onload = ok; s.onerror = () => { delete textes[f]; s.remove(); ko(Error(f)); }; document.head.append(s); }));
const toile = {}, besoin = async f => { await script("ds"); if (f.st) await script("statues"); if (f.im) { await script("oeuvres"); await (toile[f.im] || (toile[f.im] = DS.images({ [f.im]: DS_IMAGES[f.im] }))); } };
const bati = f => { let m = faits.get(f.id); if (!m) { m = DS.modele(DS_MODELES.find(x => x.id === f.id).f); faits.set(f.id, m); if (faits.size > 8) faits.delete(faits.keys().next().value); } return m; };
const plat = f => !!f.im, vueDe = (f, o = {}) => ({ yaw: o.yaw === undefined ? f.y === undefined ? .55 : f.y : o.yaw, pitch: o.pitch === undefined ? f.p === undefined ? .2 : f.p : o.pitch });
/* ── L'atelier : une seule vue hors écran pour toutes les images, rangée dès qu'on n'en a plus besoin ── */
let atelier = null, prises = 0, repos = 0, occupe = false;
const ferme = () => { if (atelier) { atelier.fin(); atelier.cv.remove(); atelier = null; } };
const large = (f, m) => f.fam === "Schémas" ? Math.max(m.max[0] - m.min[0], m.max[2] - m.min[2]) / 2 / (m.max[1] - m.min[1]) > .3 : ["temple", "galate_mourant"].includes(f.id);
function tire(f, o) {
  if (atelier && prises >= 30) ferme(); const c0 = 240;
  if (!atelier) { const c = document.createElement("canvas"); c.style.cssText = `position:fixed;left:-2000px;top:0;width:${c0}px;height:${c0}px`; c.setAttribute("aria-hidden", "true"); document.body.append(c); atelier = DS.vue(c, { grain: 1, trait: 1.4, fixe: true, nuit: false }); prises = 0; if (!atelier) { c.remove(); throw Error("3D"); } }
  prises++; const g = o.leg ? 2.6 : 1.4, m = bati(f), L = !!o.leg && large(f, m); atelier.regle({ grain: g, trait: plat(f) ? 2 : o.leg ? 1.6 : 1.4, place: o.leg ? (L ? [.94, .64] : [.5, .9]) : [.92, .9] });
  const e = { ...vueDe(f, o), zoom: o.zoom || 1 }; Object.assign(atelier.etat, e); Object.assign(atelier.but, e); atelier.charge(m); if (o.vise) { [atelier.etat, atelier.but].forEach(x => Object.assign(x, { cx: o.vise[0], cy: o.vise[1], cz: o.vise[2] })); }
  atelier.rendu(); const r = { src: atelier.cv.toDataURL("image/webp", .9) };
  if (o.leg) { r.pts = o.leg.map(l => typeof l[1] === "string" ? atelier.ancre(m, l[1]) || atelier.ecran(...m.reperes[l[1]]) : atelier.ecran(...l[1])).map(p => [p[0], p[1]]); r.large = L; r.haut = 1; r.bas = 0; [0, 1].forEach(i => [0, 1].forEach(j => [0, 1].forEach(k => { const y = atelier.ecran([m.min, m.max][i][0], [m.min, m.max][j][1], [m.min, m.max][k][2])[1]; r.haut = Math.min(r.haut, y); r.bas = Math.max(r.bas, y); }))); }
  clearTimeout(repos); repos = setTimeout(ferme, 5000); return r;
}
/* les images attendues : d'abord celles qu'on voit, une par passage pour ne jamais figer l'écran */
const pose = (i, r) => { i.src = r.src; i.removeAttribute("data-modele"); const s = i.closest(".s3"); if (s) legendes(s, r); };
async function suite() {
  if (occupe) return; occupe = true;
  try { for (;;) {
    while (document.documentElement.classList.contains("glisse") || document.querySelector(".cn-tourne")) await new Promise(k => setTimeout(k, 60)); // v0.9.82 : les modèles attendent que la page ait fini de glisser, ou de tourner (v0.9.83)
    const l = [...document.querySelectorAll("img[data-modele]")]; if (!l.length) break; const vu = x => { const b = x.getBoundingClientRect(); return b.width && b.bottom > -200 && b.top < innerHeight + 200; }, i = l.find(vu); if (!i) break;
    const cle = i.dataset.modele, [id, d] = cle.split("|"), f = TOUS.get(id); let r = album.get(cle);
    if (!r) { try { await besoin(f); r = tire(f, d ? SCHEMAS3D[d] : {}); album.set(cle, r); } catch (e) { r = null; } }
    document.querySelectorAll("img[data-modele]").forEach(x => { if (x.dataset.modele !== cle) return; if (r) pose(x, r); else { x.removeAttribute("data-modele"); x.classList.add("m3-sans"); const s = x.closest(".s3"); if (s) s.classList.add("s3-sans"); } });
    await new Promise(k => setTimeout(k, 0));
  } } finally { occupe = false; }
}
let prevu = 0; const lance = () => { if (!prevu) prevu = setTimeout(() => { prevu = 0; suite(); }, 30); };
addEventListener("scroll", lance, { passive: true, capture: true });
const img = (id, cls = "", alt = "", d = "") => { const cle = d ? `${id}|${d}` : id, r = album.get(cle); lance(); return `<img class="m3 ${cls}" ${r ? `src="${r.src}"` : `data-modele="${cle}"`} alt="${escapeHtml(alt)}" draggable="false">`; };
/* ── Schéma : l'image fixe, un trait par légende. Étroit : légendes de chaque côté ; large : au-dessus et au-dessous ── */
function legendes(s, r) {
  const o = SCHEMAS3D[s.dataset.s3], z = s.querySelector(".s3-l"); if (!z || !o) return; const d = findDiagram(s.dataset.s3), L = o.leg.map((l, i) => ({ l, i, p: r.pts[i] })); let t = "", v = "";
  const trait = (x, y, p) => { v += `<line x1="${x}" y1="${y}" x2="${p[0] * 100}" y2="${p[1] * 100}"/>`; t += `<i class="s3-p" style="left:${p[0] * 100}%;top:${p[1] * 100}%"></i>`; };
  const mot = ({ l, i }, css) => `<button type="button" class="s3-m" data-s3-pin="${l[0]}" style="${css}">${escapeHtml(l[3] || d.annotations[l[0]].label).replace(/ ([:?!])/g, "\u00a0$1")}</button>`;
  if (r.large) { L.sort((a, b) => a.p[1] - b.p[1]); const m = Math.ceil(L.length / 2); [[L.slice(0, m), Math.max(15, r.haut * 100 - 5), -1], [L.slice(m), Math.min(85, r.bas * 100 + 5), 1]].forEach(([l, y, sens]) => l.sort((a, b) => a.p[0] - b.p[0]).forEach((x, k) => { const X = (k + .5) / l.length * 100; trait(X, y, x.p); t += mot(x, `left:${X}%;top:${y}%;width:${Math.min(46, 96 / l.length)}%;transform:translate(-50%,${sens < 0 ? "-100%" : "0"});text-align:center`); })); }
  else [-1, 1].forEach(k => { const l = L.filter(x => x.l[2] === k).sort((a, b) => a.p[1] - b.p[1]), n = l.length, pas = Math.min(23, 88 / Math.max(1, n)); let bas = -99; const Y = l.map(x => bas = Math.max(bas + pas, Math.max(8, x.p[1] * 100))); for (let i = n - 1, h = 93; i >= 0; i--, h -= pas) Y[i] = Math.min(Y[i], h); l.forEach((x, i) => { const g = k < 0; trait(g ? 28 : 72, Y[i], x.p); t += mot(x, `top:${Y[i]}%;transform:translateY(-50%);width:27%;${g ? "left:0;text-align:left" : "right:0;text-align:right"}`); }); });
  z.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${v}</svg>${t}`;
}
const schema = (d, legende = true) => { const o = SCHEMAS3D[d.id], r = album.get(`${o.id}|${d.id}`); if (r && legende) setTimeout(() => document.querySelectorAll(`.s3[data-s3="${d.id}"]`).forEach(s => { if (!s.querySelector(".s3-m")) legendes(s, r); }), 0); return `<div class="s3" data-s3="${d.id}">${img(o.id, "s3-im", legende ? d.titre.replace(/^\d+\.\s*/, "") : "Modèle en 3D, à reconnaître", d.id)}${legende ? `<div class="s3-l"></div>` : ""}</div>`; };
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-s3-pin]"); if (!b) return; const s = b.closest(".s3"), d = findDiagram(s.dataset.s3), a = d.annotations[+b.dataset.s3Pin], fig = b.closest("figure"), p = fig && fig.querySelector(".svg-annotation-panel"); s.querySelectorAll(".s3-m").forEach(x => x.setAttribute("aria-pressed", x === b)); if (p) p.innerHTML = `<strong>${escapeHtml(a.label)} :</strong> ${escapeHtml(a.desc)}`; playTone("tic"); });
/* ── En grand : on tourne du doigt, on rapproche à deux doigts ── */
let ferme3 = null;
function ouvre(id) {
  const f = TOUS.get(id); if (!f) return null; if (ferme3) ferme3(); const retour = document.activeElement, ov = document.createElement("div"), n = notice(f); let vue = null, fini = false;
  ov.className = "m3v"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "m3v-t");
  ov.innerHTML = `<button type="button" class="vol-x m3v-x" aria-label="Fermer">${svgIcon("close")}</button><div class="m3v-s"><canvas tabindex="0" role="img" aria-label="${escapeHtml(f.nom)}, en 3D. Glisse pour tourner, écarte deux doigts pour rapprocher."></canvas><p class="m3v-a" role="status"></p></div><div class="m3v-d"><h2 id="m3v-t">${titreHtml(f.nom.replace(/ \(torse\)$/, ""))}</h2>${n.sous ? `<p class="m3v-de">${escapeHtml(n.sous)}</p>` : ""}${n.txt ? `<p>${escapeHtml(n.txt)}</p>` : ""}${n.src ? `<small>${escapeHtml(n.src)}</small>` : ""}</div>`;
  document.body.append(ov); document.documentElement.classList.add("vol-lock"); const verrou = document.querySelector(".cle"), x = ov.querySelector(".m3v-x"), cv = ov.querySelector("canvas"), dit = ov.querySelector(".m3v-a"), fermer = () => { if (fini) return; fini = true; ferme3 = null; if (vue) vue.fin(); ov.remove(); if (!verrou || !verrou.isConnected) document.documentElement.classList.remove("vol-lock"); document.removeEventListener("keydown", touche, true); if (retour && retour.isConnected && retour.focus) retour.focus({ preventScroll: true }); };
  const touche = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return fermer(); } if (e.key === "Tab") { e.preventDefault(); e.stopPropagation(); (document.activeElement === x ? cv : x).focus(); } };
  document.addEventListener("keydown", touche, true); x.addEventListener("click", fermer); x.focus(); ferme3 = fermer; const attend = setTimeout(() => { dit.textContent = "J'installe le modèle…"; }, 350);
  besoin(f).then(() => { clearTimeout(attend); if (fini) return; dit.textContent = ""; const p = plat(f), v = vueDe(f); vue = DS.vue(cv, { grain: Math.min(2, devicePixelRatio || 1) * (p ? 1 : .8), trait: p ? 2 : 1.4, place: [.9, .88], tourne: p ? 0 : .35, etat: { ...v, yaw: v.yaw - (motionOK() ? .7 : 0) } }); if (!vue) throw Error("3D"); if (p) cv.style.imageRendering = "auto"; vue.charge(bati(f)); vue.va({ yaw: v.yaw }); }).catch(() => { clearTimeout(attend); if (!fini) dit.textContent = "Ce modèle ne peut pas s'afficher sur cet appareil."; });
  if (motionOK()) ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); playTone("feuille"); return { ov, fermer, vue: () => vue };
}
/* Ce qu'on sait d'un modèle : l'auteur d'une œuvre, la fiche de cours d'une relique, la note de carnet du reste */
const notice = f => { const s = [f.id, ...(f.sc || "").split(" ")].map(x => MODELES_SOURCES[x]).filter(Boolean), it = f.fam === "Reliques" && TOUTES_RELIQUES().find(x => pourRelique(x.id) === f.id), k = f.fam === "Schémas" && Object.keys(SCHEMAS3D).find(x => SCHEMAS3D[x].id === f.id); return { sous: ["Reliques", "Schémas"].includes(f.fam) ? "" : f.de || "", txt: it ? it.ficheCours : k ? findDiagram(k).legende : CARNET[f.id] || "", src: s.length ? s.map(x => `${x[0]}. Scan de ${x[1]}, ${x[2]}, simplifié et repeint.`).join(" ").replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»") : f.im ? "Photographie de l'œuvre entière, cadre imaginé." : "" }; };
const TOUTES_RELIQUES = () => [ITEMS_DATA, NANTES_DATA.items, EGYPTE_DATA.items, NUMERIQUE_DATA.items, ROME_DATA.items, HMA_DATA.items, XIX_DATA.items].filter(Boolean).flat();
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-m3]"); if (b) { e.preventDefault(); if (!b.dataset.m3.startsWith("rel-")) trouve(b.dataset.m3); /* une relique se gagne */ ouvre(b.dataset.m3); } });
/* ── À quel modèle correspond une œuvre, une relique ── */
const OEUVRES3D = { oe_artemision: "artemision", oe_parthenos: "parthenos", oe_diadumene: "diadumene", oe_sauroctone: "sauroctone", oe_galates: "galates", oe_galate_mourant: "galate_mourant", oe_doryphore: "doryphore", ro39: "david" };
const pourOeuvre = id => OEUVRES3D[id] || ["tab-" + id, "ms-" + id].find(x => TOUS.has(x)) || null;
/* trois reliques sont un modèle déjà là ; « -2 » : un modèle refait après un premier refus */
const RELIQUES3D = { it_page_tapis: "ms-mo30", it_khephren_faucon: "khephren", it_colonne_dorique: "colonne-dorique", it_acanthe_corinthienne: "chapiteau-corinthien" };
const pourRelique = id => { const x = "rel-" + String(id).replace(/^it_/, ""); return RELIQUES3D[id] || [x, x + "-2"].find(y => TOUS.has(y)) || null; };
const relique = (it, cls = "") => { const x = pourRelique(it.id); return x ? `<button type="button" class="m3-r ${cls}" data-m3="${x}" aria-label="Regarder ${escapeHtml(it.nom)} en 3D">${img(x)}</button>` : `<span class="m3-r m3-e ${cls}" aria-hidden="true">${it.icone}</span>`; };
/* ── Le cabinet : ce qu'on a croisé, rien d'autre ── */
const cabinet = () => isPlainObject(appState.cabinet) ? appState.cabinet : (appState.cabinet = {});
const trouve = id => { if (!TOUS.has(id) || TOUS.get(id).fam === "Schémas" /* une maquette se consulte, elle ne se collectionne pas */ || cabinet()[id]) return false; cabinet()[id] = todayKey(); saveState(); return true; };
const trouves = () => { const c = cabinet(); return Object.keys(c).filter(id => TOUS.has(id)); };
/* un lieu ou une bête pour une salle : toujours les mêmes pour la même salle, de préférence jamais vus */
const LIEUX = [...TOUS.values()].filter(f => ["Décor", "Arbres", "Objets", "Architecture"].includes(f.fam) || ["rocher", "colonne-brisee", "colonne-dorique", "colonne-ionique", "chapiteau-corinthien"].includes(f.id)).map(f => f.id).filter(x => !["ele-feu_camp", "ele-barque", "ele-portail"].includes(x)), BETES = [...TOUS.values()].filter(f => f.fam === "Animaux").map(f => f.id);
const croise = l => { const c = cabinet(), n = l.filter(x => !c[x]); return shuffled(n.length ? n : l)[0]; };
const vignette = id => `<button type="button" class="m3-v" data-m3="${id}">${img(id)}<span>${escapeHtml(TOUS.get(id).nom.replace(/ \(torse\)$/, ""))}</span></button>`;
const SALLES = [["Bêtes croisées", ["Animaux"]], ["Lieux et choses", ["Décor", "Objets", "Arbres", "Pierres", "Architecture"]], ["Reliques", ["Reliques"]], ["Œuvres approchées", ["Statues", "Tableaux", "Manuscrits"]]];
function ouvreCabinet() { const l = trouves().reverse(); openModal("Ton cabinet", SALLES.map(([nom, fams]) => { const x = l.filter(id => fams.includes(TOUS.get(id).fam)); return x.length ? `<h3 class="m3-h">${nom}</h3><div class="m3-g">${x.map(vignette).join("")}</div>` : ""; }).join("")); lance(); }
const etagere = () => { const l = trouves().reverse(); return l.length ? `<section class="m3-et" aria-label="Ton cabinet"><div class="m3-g">${l.slice(0, 3).map(vignette).join("")}</div>${l.length > 3 ? `<button type="button" class="btn btn-block" data-m3-cab>Ouvrir le cabinet (${l.length} objets)</button>` : ""}</section>` : ""; };
document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-m3-cab]")) ouvreCabinet(); });
return { TOUS, img, schema, ouvre, besoin, moteur: () => script("ds"), bati: id => bati(typeof id === "string" ? TOUS.get(id) : id), pourOeuvre, pourRelique, relique, trouve, trouves, croise, LIEUX, BETES, etagere, ouvreCabinet, vignette, notice, album, lance, reliques: TOUTES_RELIQUES };
})();
