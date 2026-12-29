/* ════ Le carnet de l'onglet Cours (v0.9.83) : un répertoire en volume, à la couleur du cours ════
   Choix de l'utilisateur le 24 décembre : le répertoire (modèle 5, tel quel) ; la page se tourne par le coin pour la séance d'à côté, on feuillette pour aller plus loin.
   Une page = un titre, une idée, cinq lignes au plus : jamais de texte coupé, jamais de défilement dedans.
   Le plan de la page est exactement celui de l'écran : le texte HTML posé dessus reste droit et net ; l'épaisseur se voit parce que l'œil est décalé.
   Une seule image 3D par page ouverte, recopiée à plat : rien ne tourne ensuite. Atelier d'essai : docs/propositions-carnet. */
const Carnet = (() => {
const { TAU, clamp, mix, po, mat, nrm, crx, Geo, scene, nuitIci } = Atelier3D, E = escapeHtml;
const OEIL = [4.6, -4.4], LUMIERES = [{ L: [-.62, .8, 1.25], lum: [.72, .7, .67], eB: [.3, .29, .3], eM: [.46, .455, .46], eH: [.6, .605, .63], eS: [1.7, 1.66, 1.6], eR: [.6, .6, .66] }, { L: [-.62, .8, 1.2], lum: [1, .95, .94], eB: [.07, .065, .08], eM: [.2, .19, .22], eH: [.34, .325, .38], eS: [1.7, 1.6, 1.62], eR: [1, .9, 1.1] }];
const mele = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, "0")).join("");
const lum = c => [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0), ENCRE = "#17212B", noirSur = c => (lum(c) + .05) / .0645, blancSur = c => 1.05 / (lum(c) + .05), encreSur = c => noirSur(c) > blancSur(c) ? ENCRE : "#FFFFFF", lisible = c => Math.max(noirSur(c), blancSur(c));

/* ── Les volumes ── */
/* plaque aux coins arrondis : R = [haut-gauche, haut-droite, bas-droite, bas-gauche] ; z = dessus */
function plaque(G, x0, y0, x1, y1, z, ep, R = 0, b = .012) {
  const r = Array.isArray(R) ? R : [R, R, R, R], P = [], C = [[x0, y1, 1, -1, r[0], Math.PI], [x1, y1, -1, -1, r[1], Math.PI / 2], [x1, y0, -1, 1, r[2], 0], [x0, y0, 1, 1, r[3], -Math.PI / 2]], k = Math.SQRT1_2;
  b = Math.min(b, ep * .49); C.forEach(([x, y, sx, sy, q, a0]) => { q = Math.max(q, b + .002); const n = q > .03 ? 8 : 2; for (let i = 0; i <= n; i++) { const a = a0 - i / n * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); P.push([x + sx * q + c * q, y + sy * q + s * q, c, s]); } });
  const pt = (p, d, zz, n, e) => { const x = p[0] - p[2] * d, y = p[1] - p[3] * d; return [[x, y, zz], n, [(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)], e]; }, m = v => [v[2] * k, v[3] * k, k], n = v => [v[2], v[3], 0], haut = [0, 0, 1];
  P.forEach((p, i) => { const q = P[(i + 1) % P.length]; G.quad(pt(p, 0, z - ep, n(p), 0), pt(q, 0, z - ep, n(q), 0), pt(q, 0, z - b, n(q), .6), pt(p, 0, z - b, n(p), .6)).quad(pt(p, 0, z - b, m(p), 1), pt(q, 0, z - b, m(q), 1), pt(q, b, z, m(q), 1), pt(p, b, z, m(p), 1)); [pt(p, b, z, haut, 0), pt(q, b, z, haut, 0), [[(x0 + x1) / 2, (y0 + y1) / 2, z], haut, [.5, .5], 0]].forEach(v => G.v(...v)); });
}
/* rouleau de toile le long d'une droite : le dos du carnet */
function rouleau(G, a, b, r, seg = 24) { const t = nrm(a.map((v, i) => b[i] - v)), n = nrm(crx([1, 0, 0], t)), c = crx(t, n), V = (p, u, j) => { const w = j / seg * TAU, d = [0, 1, 2].map(k => n[k] * Math.cos(w) + c[k] * Math.sin(w)); return [p.map((v, k) => v + d[k] * r), d, [u, j / seg], 0]; }; for (let j = 0; j < seg; j++) G.quad(V(a, 0, j), V(b, 1, j), V(b, 1, j + 1), V(a, 0, j + 1)); }

/* la couleur suit le cours : claire au début, pleine à la fin ; la séance ouverte porte la couleur entière. Le code reste toujours lisible. */
function ton(c, i, N, ouverte, nuit) { if (ouverte) { const v = mele(c, "#FFFFFF", .06); return nuit && lisible(v) >= 4.6 ? v : c; } let t = (nuit ? .34 : .2) + .42 * (N > 1 ? i / (N - 1) : 0), q; do { q = mele(nuit ? "#1f1c24" : "#F2ECE2", c, t); t -= .03; } while (t > .05 && lisible(q) < 4.8); return q; }
/* g : la page, en pixels du cadre { L, H, T (épaisseur), x0, x1, y0, y1 } ; l'index est taillé en escalier dans les pages */
function volumes(g, c, sel, N, nuit) {
  const O = new Map(), X = x => (x - g.L / 2) / 100, Y = y => (g.H / 2 - y) / 100, f = m => { let q = O.get(m); if (!q) O.set(m, q = new Geo()); return q; }, pl = (m, x0, y0, x1, y1, z, ep, R, b) => plaque(f(m), X(x0), Y(y1), X(x1), Y(y0), z, ep, R, b), { x0, x1, y0, y1, T } = g;
  const papier = nuit ? "#26232B" : "#F6F1E6", toile = { c: nuit ? mele(c, "#000000", .18) : c, k: "#F1E9E4", r: .85, g: 2, u: .75 }, dos = { c: "#242128", k: "#8c8790", r: .85, g: 2, u: .7 }, acier = { c: nuit ? "#7d7b84" : "#A3A2A6", r: .36, m: 1, g: 1 };
  pl(toile, 5, y0 - 7, x1 + 41, y1 + 8, -T - .012, .06, .03, .016); pl(dos, 3, y0 - 8, 28, y1 + 9, -T - .002, .075, .03, .02); rouleau(f(dos), [X(17), Y(y0 - 7), -T + .03], [X(17), Y(y1 + 8), -T + .03], .13);
  [y0 - 8, y1 - 6].forEach(y => pl(acier, x1 + 27, y, x1 + 42, y + 15, -T - .003, .07, .03, .012)); pl({ c: nuit ? "#5a5560" : "#E4DCCB", r: .95, g: 6 }, x0 + 1, y0 + 1, x1 + 37, y1 + 1, -T + .02, .03, 0, .004);
  const h = (y1 - y0) / N, onglets = []; for (let i = 0; i < N; i++) { const z = -.02 - (T - .05) * (i + 1) / N, s = i === sel, q = ton(c, i, N, s, nuit); pl({ c: s ? papier : mele(papier, q, .92), r: .92, g: 4 }, x1 - 30, y0, x1 + 37, y0 + h * (i + 1), z, (T - .05) / N * .9, [0, i ? 0 : .04, .05, 0], .004); if (s) pl({ c: q, r: .8, g: 4 }, x1 - 20, y0 + h * i + 1, x1 + 37, y0 + h * (i + 1) - .5, -.004, .012, [0, .05, .05, 0], .004); onglets.push({ y: y0 + h * i, h, z: s ? -.004 : z, c: q }); }
  pl({ c: papier, r: .95, g: 4 }, x0, y0, x1, y1, 0, .014, 0, .004); return { O, onglets };
}

/* ── L'image : un seul contexte 3D, monté à l'avance, recopié à plat dans la page (s'il se perd, la page reste) ── */
const B = 26; let atelier = null, panne = false;
function prepare() { if (atelier || panne) return atelier; try { const cv = document.createElement("canvas"), s = scene(cv, { oeil: OEIL, lumieres: LUMIERES, toile: true }); if (!s) { panne = true; return null; } cv.addEventListener("webglcontextlost", () => { atelier = null; }); atelier = { cv, s }; } catch (e) { panne = true; } return atelier; }
const cadreDe = c => { const L = c.clientWidth, H = c.clientHeight; return { L, H, T: .26, x0: 30, x1: L - 65, y0: 8, y1: H - 23 }; };
function peindre(g, c, sel, N, nuit, sortie) {
  const v = volumes(g, c, sel, N, nuit), h = g.H + 2 * B, D = h / 200 / Math.tan(14 * Math.PI / 180), A = prepare(); let image = false;
  if (A) try { A.s.taille(g.L, h, Math.min(3, devicePixelRatio || 1)); const W = mat(po()), pieces = [...v.O].map(([m, q]) => ({ m, g: q, W })); pieces.push({ m: { c: "#000000", g: 8, voile: 1 }, g: new Geo().image(.06, -.05, -g.T - .075, g.L / 100, (g.H + 70) / 100), W, a: nuit ? .9 : .62 });
    A.s.rendu({ pieces, nuit, vise: [0, 0, 0], rayon: Math.hypot(g.L, g.H) / 200 + .3 }); A.s.oublie(); if (sortie) { sortie.width = A.cv.width; sortie.height = A.cv.height; sortie.getContext("2d").drawImage(A.cv, 0, 0); sortie.style.cssText = `left:0;top:${-B}px;width:${g.L}px;height:${h}px`; } image = !A.s.gl.isContextLost(); } catch (e) { image = false; }
  /* où tombe, à l'écran, un point du volume */
  const ecran = (x, y, z) => { const X = (x - g.L / 2) / 100, Y = (g.H / 2 - y) / 100, q = D / (D - z); return [g.L / 2 + (X - OEIL[0] * z / D) * q * 100, g.H / 2 - (Y - OEIL[1] * z / D) * q * 100]; };
  return { onglets: v.onglets, ecran, image };
}
/* le grain du cours : il part du coin et s'efface sur toute la page, sans bord. Chaque point est très pâle ; seule leur densité baisse. */
const grains = new Map();
function grain(l, h, c, nuit) {
  const cle = [l | 0, h | 0, c, nuit].join(); if (grains.has(cle)) return grains.get(cle); const p = Math.min(2, devicePixelRatio || 1), cv = document.createElement("canvas"), W = cv.width = Math.round(l * p), H = cv.height = Math.round(h * p), x = cv.getContext("2d"), im = x.createImageData(W, H), d = new Uint32Array(im.data.buffer), n = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), v = ((nuit ? 52 : 27) << 24 | n[2] << 16 | n[1] << 8 | n[0]) >>> 0; let s = 7;
  for (let j = 0; j < H; j++) { const b = (j / H * 1.25) ** 2; for (let i = 0; i < W; i++) { const u = (1 - i / W) * .92, r = u * u + b; if (r >= 1) continue; s = (s * 16807) % 2147483647; const q = Math.sqrt(r); if (s / 2147483647 < (1 - r * (3 - 2 * q)) ** 1.7 * .5) d[j * W + i] = v; } }
  x.putImageData(im, 0, 0); if (grains.size > 7) grains.delete(grains.keys().next().value); grains.set(cle, cv); return cv;
}
const copie = (k, p = 1, cls = k.className) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(k.width * p)); c.height = Math.max(1, Math.round(k.height * p)); c.className = cls; c.getContext("2d").drawImage(k, 0, 0, c.width, c.height); return c; };

/* ── Le texte : juste ce qu'il faut ── */
/* une séance ajoutée par l'utilisateur n'a pas de phrase écrite à la main : la première phrase claire de sa fiche */
function phrase(f) {
  const t = String(f.essentiel || "").replace(/\*/g, "").trim(), l = []; let d = 0, p = 0, g = 0; if (!t) return "";
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === "(") p++; else if (c === ")") p--; else if (c === "«") g++; else if (c === "»") g--; if (p > 0 || g > 0) continue; const mot = t.slice(d, i + 1).split(/[\s'’(]/).pop(); if (/[.?!]/.test(c) && (i === t.length - 1 || /^\s+[A-ZÀ-ÝŒ«]/.test(t.slice(i + 1))) && !/^(s|v|av|ap|J|C|J\.-C|St|n|p|[A-Z])\.$/.test(mot)) { l.push(t.slice(d, i + 1).trim()); d = i + 1; } }
  if (d < t.length) l.push(t.slice(d).trim()); const q = l.find(x => x.length >= 30 && x.length <= 150) || l.slice().sort((a, b) => Math.abs(a.length - 100) - Math.abs(b.length - 100))[0]; return q.length <= 190 ? q : q.slice(0, 170).replace(/\s+\S*$/, "") + "…";
}
const idee = f => ((IDEES[activeCourse] || {})[f.id]) || phrase(f), codeDe = f => seanceCode(f.id).replace(/-.*/, ""), dates = f => { const m = String(f.periode || "").match(/\(([^)]*\d[^)]*)\)/); return m ? m[1] : f.periode || ""; };
/* un intitulé trop long s'arrête à ses deux-points : deux lignes au plus */
const parties = f => f.sections.map(s => { const t = s.titre.replace(/^\d+\.\s*/, ""); return (t.length > 50 ? t.replace(/\s*:\s.*$/, "") : t).replace(/\s*\([^)]*\)$/, ""); }), jolie = t => E(t.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/'/g, "’"));
function html(f) {
  const p = parties(f), t = p.length > 5 ? 4 : p.length, m = seanceMastery(f.id).pct, i = COURS.indexOf(f);
  return `<section class="cn${FRISE_PERIODES[activeCourse] && FRISES[activeCourse] ? "" : " cn-haut"}" aria-label="Carnet des séances"><div class="cn-pg" role="tabpanel" aria-label="${E(f.code)}"><div class="cn-tx"><p class="cn-sur"><b>${E(codeDe(f))}</b><span>${E(dates(f))}</span></p><h2>${jolie(f.titre)}</h2>${f.horsEval ? '<p class="cn-hors">Hors évaluation</p>' : ""}<p class="cn-idee">${jolie(idee(f))}</p>
    <ol class="cn-plan">${p.slice(0, t).map((x, j) => `<li><button type="button" data-partie="${j}"><b>${j + 1}</b><span>${jolie(x)}</span></button></li>`).join("")}${p.length > t ? `<li><button type="button" data-partie="${t}" class="cn-reste"><b aria-hidden="true">+</b><span>${p.length - t} autres parties</span></button></li>` : ""}</ol>
    <p class="cn-etat"><i role="progressbar" aria-valuenow="${m}" aria-valuemin="0" aria-valuemax="100" aria-label="Maîtrise de la séance" style="--p:${m}%"></i><span>${m ? m + " % su, " : ""}${E(seanceNote(f.id))}</span></p></div></div>
    <div class="cn-ogs" role="tablist" aria-label="Séances" aria-orientation="vertical">${COURS.map((c, j) => { const x = codeDe(c); return `<button type="button" class="cn-og${x.length > 3 ? " cn-lg" : ""}" role="tab" aria-selected="${j === i}" tabindex="${j === i ? 0 : -1}" aria-label="Séance ${E(c.code)}" data-seance="${c.id}"><span>${E(x)}</span></button>`; }).join("")}</div></section>`;
}
/* sous le carnet : une seule rangée à regarder */
function suite(f) {
  const v = [], w = OEUVRES_COMMENTAIRE.filter(o => o.seance === f.id), vus = new Set(), m3 = (id, nom) => { if (!vus.has(id)) { vus.add(id); v.push(`<button type="button" class="cn-vu" data-m3="${id}">${Modeles.img(id)}<span>${E(nom)}</span><small>en 3D</small></button>`); } };
  w.forEach(o => { const m = Modeles.pourOeuvre(o.id); if (m) m3(m, o.titre.replace(/\s*\(.*\)$/, "")); }); Object.entries(MONUMENTS3D).filter(([s]) => f.sujets.includes(s)).flatMap(([, m]) => m).forEach(m => m3(m, Modeles.TOUS.get(m).nom.replace(/ \(torse\)$/, "")));
  [...new Set([...w.flatMap(o => photosForWork(o.id)), ...PHOTOS.filter(p => !p.works.length && p.sujets.some(x => f.sujets.includes(x)))])].forEach(p => v.push(`<figure class="cn-vu${p.plan ? " is-plan" : ""}"><img decoding="async" src="${p.src}" alt="${E(p.leg)}" loading="lazy" data-zoom="1"><figcaption>${E(p.leg)}${p.credit ? `<span class="photo-credit">${E(p.credit)}</span>` : ""}</figcaption></figure>`));
  SVG_DIAGRAMS.filter(d => f.sujets.includes(d.sujet)).forEach(d => { const s = SCHEMAS3D[d.id]; v.push(`<button type="button" class="cn-vu" data-schema="${d.id}">${s ? Modeles.img(s.id) : `<span class="cn-svg">${d.render()}</span>`}<span>${E(d.titre.replace(/^\d+\.\s*/, ""))}</span><small>schéma</small></button>`); });
  return v.length ? `<h2 class="cn-voir">À regarder <small>${v.length}</small></h2><div class="cn-rang">${v.join("")}</div>` : "";
}

/* ── Poser le carnet dans la page ── */
let ici = null;
function habille(c, f) {
  const g = cadreDe(c), nuit = nuitIci(), k = Lecteur.coursDe(currentDisk()).c, pg = c.querySelector(".cn-pg"), i = COURS.indexOf(f); if (!g.L || !g.H) return; let cv = c.querySelector(".cn-vol"); if (!cv) { cv = document.createElement("canvas"); cv.className = "cn-vol"; cv.setAttribute("aria-hidden", "true"); c.prepend(cv); }
  const o = peindre(g, k, i, COURS.length, nuit, cv); c.classList.toggle("cn-plat", !o.image); /* sans 3D : les mêmes formes, à plat */ pg.style.cssText = `left:${g.x0}px;top:${g.y0}px;width:${g.x1 - g.x0}px;height:${g.y1 - g.y0}px`;
  Object.entries({ "--enc": nuit ? "#F1ECE2" : ENCRE, "--doux": nuit ? "#ABA5AE" : "#5d5a63", "--c": nuit ? mele(k, "#FFFFFF", .5) : k, "--cf": k, "--cfe": encreSur(k), "--pap": nuit ? "#26232B" : "#F6F1E6" }).forEach(([a, b]) => c.style.setProperty(a, b));
  const gr = copie(grain(g.x1 - g.x0, g.y1 - g.y0, nuit ? mele(k, "#FFFFFF", .15) : k, nuit), 1, "cn-grain"), vieux = pg.querySelector(".cn-grain"); vieux ? vieux.replaceWith(gr) : pg.prepend(gr);
  c.querySelectorAll(".cn-og").forEach((b, j) => { const t = o.onglets[j], a = o.ecran(g.x1, t.y, t.z), e = o.ecran(g.x1 + 37, t.y + t.h, t.z); b.style.cssText = `left:${g.x1}px;top:${a[1] - 1.5}px;width:${Math.max(44, e[0] - g.x1)}px;height:${e[1] - a[1] + 3}px;color:${encreSur(t.c)};--og:${t.c}`; b.firstChild.style.width = e[0] - g.x1 + "px"; });
  /* tout doit tenir : on resserre par paliers, jamais de texte coupé au milieu */
  for (let s = 1; s < 7; s++) pg.classList.remove("s" + s); const h2 = pg.querySelector("h2"), t = pg.querySelector(".cn-tx"); pg.querySelectorAll(".cn-plan li").forEach(x => x.classList.toggle("cn-3", x.querySelector("span").offsetHeight > 44)); if (h2.offsetHeight > 3.4 * parseFloat(getComputedStyle(h2).lineHeight)) pg.classList.add("s1"); for (let s = 1; s < 7 && t.scrollHeight > t.clientHeight + 1; s++) pg.classList.add("s" + s);
  ici = { c, f, g, cv, nuit, taille: g.L + "x" + g.H };
}
function pose(main, f) {
  const c = main.querySelector(".cn"), i = COURS.indexOf(f); habille(c, f);
  if (!rodee && motionOK() && !/[?&]test=1/.test(location.search)) setTimeout(() => repete(c), 700);
  const aller = (id, clavier) => { const a = COURS.findIndex(x => x.id === id); if (a < 0) return; if (a !== i) { const v = photo(), y = scrollY; selectedSeanceId = id; renderCours(main); iconize(main); scrollTo(0, y); plie(main.querySelector(".cn"), v, a > i, Math.abs(a - i)); } /* cadre de focus au clavier seulement */ const t = main.querySelector(`.cn-og[data-seance="${id}"]`); if (t && clavier) t.focus(); };
  let q0 = null, glissee = 0; c.addEventListener("click", e => {
    if (performance.now() - glissee < 350) { e.preventDefault(); return; } const x = e.target.closest("[data-seance],[data-partie]"); if (!x) return; if (x.dataset.seance) return aller(x.dataset.seance, e.detail === 0);
    const p = x.dataset.partie; coursMode = "lecture"; renderCours(main); iconize(main); const s = document.getElementById("rd-s" + p); scrollTo(0, !s || p === "0" ? 0 : s.getBoundingClientRect().top + scrollY - 70); });
  c.querySelector(".cn-ogs").addEventListener("keydown", e => { const k = { ArrowDown: 1, ArrowUp: -1 }[e.key], j = COURS.findIndex(x => x.id === (e.target.dataset || {}).seance); if (!k || j < 0) return; e.preventDefault(); aller(COURS[(j + k + COURS.length) % COURS.length].id, true); });
  /* au doigt : balayer la page passe à la séance d'à côté */
  c.addEventListener("pointerdown", e => { q0 = [e.clientX, e.clientY]; }); c.addEventListener("pointercancel", () => { q0 = null; });
  c.addEventListener("pointerup", e => { if (!q0) return; const u = e.clientX - q0[0], v = e.clientY - q0[1]; q0 = null; if (Math.abs(u) > 50 && Math.abs(u) > 1.6 * Math.abs(v)) { glissee = performance.now(); const s = COURS[i + (u < 0 ? 1 : -1)]; if (s) aller(s.id); } });
  main.querySelectorAll("[data-schema]").forEach(b => b.addEventListener("click", () => { const s = SVG_DIAGRAMS.find(z => z.id === b.dataset.schema); openModal("Schéma", renderSvgCard(s, 0), () => bindSvgInteractions(document.getElementById("modal-root"))); }));
}

/* ── La page tourne : une vraie feuille, qui se plie le long d'une ligne courant de la tranche vers la reliure ; on voit son dos, l'encre au travers, son ombre ──
   Tout est en `transform` : le navigateur ne redessine rien pendant le mouvement. */
const boite = (css, ...f) => { const e = document.createElement("div"); e.style.cssText = css; e.append(...f); return e; };
function papier({ g, cv }, p) { const e = cv.width / g.L, w = g.x1 - g.x0, h = g.y1 - g.y0, k = document.createElement("canvas"); k.width = Math.round(w * (p || e)); k.height = Math.round(h * (p || e)); k.className = "cn-pap"; k.getContext("2d").drawImage(cv, g.x0 * e, (g.y0 + B) * e, w * e, h * e, 0, 0, k.width, k.height); return k; }
/* la page ouverte, détachée : recto net ; dos et feuilles blanches en petit, le papier est uni */
function photo() { const pg = ici.c.querySelector(".cn-pg"), nu = () => { const v = document.createElement("div"); v.className = "cn-pg"; v.append(papier(ici, 1), copie(ici.c.querySelector(".cn-grain"), .5)); return v; }, recto = nu(), verso = nu(), t = pg.querySelector(".cn-tx").cloneNode(true); t.querySelectorAll("[id]").forEach(x => x.removeAttribute("id")); recto.firstChild.replaceWith(papier(ici)); recto.children[1].replaceWith(copie(ici.c.querySelector(".cn-grain"))); verso.append(t.cloneNode(true)); recto.append(t); recto.className = verso.className = pg.className; return { recto, verso, vierge: () => ({ recto: nu(), verso: nu() })}; }
function feuille(pg, { recto, verso: dos }, { penche, duree, attente, retour, z, nuit }) {
  const w = pg.offsetWidth, h = pg.offsetHeight, S = Math.ceil(Math.hypot(w, h)) + 20, page = `left:0;top:0;width:${w}px;height:${h}px;`, lu = `rgba(255,255,255,${nuit ? .12 : .5})`, om = nuit ? .62 : .46, N = 30, K = [[], [], [], [], []], v = q => `rgba(28,20,36,${om * q})`; recto.style.cssText = page; dos.style.cssText = page; const t = dos.querySelector(".cn-tx"); if (t) t.style.opacity = ".07"; dos.querySelector(".cn-grain").style.opacity = ".5";
  const modele = boite(`z-index:2;position:absolute;left:0;top:${-S}px;width:${w}px;height:${2 * S}px;transform-origin:0 50%;background:linear-gradient(90deg,${v(1)},${v(.5)} 7%,${v(.2)} 15%,${lu} 27%,${v(.06)} 46%,${v(.24)} 74%,${v(.5)})`);
  const envers = boite(`position:absolute;left:${S}px;top:${S}px;width:${w}px;height:${h}px;overflow:hidden;transform-origin:0 0;box-shadow:0 2px 5px rgba(0,0,0,.45),0 1px 2px rgba(0,0,0,.4)`, dos, modele), endroit = boite(`position:absolute;left:${S}px;top:${S}px;width:${w}px;height:${h}px;transform-origin:0 0`, recto), coupe = boite(`position:absolute;left:${-S}px;top:${-S}px;width:${S}px;height:${2 * S}px;overflow:hidden;transform-origin:100% 50%`, endroit, envers);
  const ombre = boite(`position:absolute;left:0;top:${-S}px;width:${Math.round(w * .3)}px;height:${2 * S}px;transform-origin:0 50%;background:linear-gradient(90deg,rgba(20,14,28,${nuit ? .55 : .34}),rgba(20,14,28,${nuit ? .2 : .1}) 38%,transparent)`), sc = boite(`left:${pg.offsetLeft}px;top:${pg.offsetTop}px;width:${w}px;height:${h}px;z-index:${z}`, boite("position:absolute;inset:0;overflow:hidden", ombre), coupe); sc.className = "cn-tourne"; sc.setAttribute("aria-hidden", "true"); sc.inert = true;
  for (let i = 0; i <= N; i++) { const q = retour ? 1 - i / N : i / N, e = .55 * q * q * (3 - 2 * q) + .45 * (1 - (1 - q) ** 2), r = 1 - e, u = clamp((r - .3) / .62);
    /* a : inclinaison du pli (jamais il ne décolle la feuille de la reliure) ; k : largeur visible du dos ; haut : ce qui dépasse en haut */
    const pli = x => { const d = r * (w * Math.cos(x) + h * Math.sin(x)), a = Math.min(x, Math.asin(Math.min(1, .96 * d / h))), sort = Math.max(1, w * Math.cos(a) + h * Math.sin(a) - d), k = Math.max(.001, Math.min(.66, .92 * d / sort)); return { d, a, sort, k, haut: (1 + k) * Math.max(0, w * Math.cos(a) - d) * Math.sin(a) }; };
    let bas = 0, fort = penche * u * u * (3 - 2 * u); if (pli(fort).haut > 13) { for (let m = 0; m < 24; m++) { const x = (bas + fort) / 2; if (pli(x).haut > 13) fort = x; else bas = x; } fort = bas; } /* la feuille reste dans le cadre : 13 px au plus */
    const { d, a, sort, k } = pli(fort), R = `rotate(${a}rad)`, I = `rotate(${-a}rad)`, D = `translateX(${d}px)`; [{ transform: `${R} ${D}` }, { transform: `translateX(${-d}px) ${I}` }, { transform: `translateX(${d * k}px) scaleX(${-k}) ${I}` }, { transform: `${R} ${D} scaleX(${sort / w + .02})` }, { transform: `${R} ${D} scaleX(${.25 + .75 * Math.sin(Math.PI * Math.min(1, e))})`, opacity: Math.min(1, r * 7, e * 9) }].forEach((x, j) => K[j].push(x)); }
  pg.parentNode.append(sc); return Promise.all([coupe, endroit, envers, modele, ombre].map((e, i) => e.animate(K[i], { duration: duree, delay: attente, fill: "both", easing: "linear" }).finished)).catch(() => {}).then(() => { if (!retour) sc.remove(); return sc; });
}
/* v : l'ancienne page ; la séance d'à côté : une feuille, prise par le coin ; plus loin : on feuillette, quatre feuilles au plus */
async function plie(c, v, suivant, loin) {
  if (!motionOK() || !c || document.hidden) return; const pg = c.querySelector(".cn-pg"), coin = loin < 2, l = [], n = coin ? 1 : Math.min(4, loin + 1), o = { penche: coin ? .8 : .1, duree: coin ? 390 : 290, nuit: ici.nuit, retour: !suivant }, joue = (f, i, z) => feuille(pg, f, { ...o, attente: i * 36, z });
  if (suivant) { l.push(v); while (l.length < n) l.push(v.vierge()); await Promise.all(l.map((f, i) => joue(f, i, 9 - i))); return; }
  const neuf = photo(), sous = v.recto.cloneNode(false); sous.append(...v.recto.childNodes); sous.className += " cn-sous"; sous.inert = true; sous.style.cssText = pg.style.cssText; pg.after(sous); while (l.length < n - 1) l.push(v.vierge()); l.push(neuf); (await Promise.all(l.map((f, i) => joue(f, i, 3 + i)))).forEach(x => x.remove()); sous.remove();
}

/* une fois, page posée et doigt levé : la feuille tourne sans se voir, pour que le premier vrai tour ne coûte rien */
let rodee = false;
async function repete(c) {
  if (rodee || !c.isConnected || document.hidden || c.querySelector(".cn-tourne")) return; if (document.documentElement.classList.contains("glisse")) return void setTimeout(() => repete(c), 300);
  rodee = true; const pg = c.querySelector(".cn-pg"), f = feuille(pg, photo(), { penche: .8, duree: 60, attente: 0, z: 0, nuit: ici.nuit }); c.lastElementChild.style.opacity = ".004"; await f;
}

/* À l'accueil, au repos : la 3D se monte et le grain se prépare ; la page Cours s'ouvre sans attendre */
function chauffe() { try { const k = currentDisk(); if (k) peindre({ L: Math.min(innerWidth, 620), H: 440, T: .26, x0: 30, x1: Math.min(innerWidth, 620) - 65, y0: 8, y1: 417 }, Lecteur.coursDe(k).c, 0, 8, nuitIci(), document.createElement("canvas")); } catch (e) {} }
/* l'écran tourne, la nuit tombe : on repeint le carnet ouvert, sans toucher au reste de la page */
let rz = 0; const refait = () => { clearTimeout(rz); rz = setTimeout(() => { if (ici && ici.c.isConnected && (ici.nuit !== nuitIci() || ici.taille !== ici.c.clientWidth + "x" + ici.c.clientHeight)) habille(ici.c, ici.f); }, 120); };
addEventListener("resize", refait); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", refait); new MutationObserver(refait).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
return { html, pose, suite, idee, phrase, ton, encreSur, lisible, chauffe, refait };
})();
