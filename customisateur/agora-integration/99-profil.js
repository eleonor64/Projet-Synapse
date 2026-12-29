/* ════ Profil (v0.9.50) : l'éditeur du personnage, habillé avec les oboles gagnées en travaillant ════
   Rien ici ne change les cours ni les jeux : c'est une récompense, pas un avantage. */
/* ce que chaque nuancier colore ; « tissu » n'est proposé que si l'objet porté prend cette teinte */
const PROFIL_NUANCIERS = { bouche: [["peau", "PROFIL_PEAUX", "Peau"]], regard: [["iris", "PROFIL_IRIS", "Yeux"], ["peau", "PROFIL_PEAUX", "Peau"]], corps: [["poil", "PROFIL_CHEVEUX", "Cheveux"]], barbe: [["poil", "PROFIL_CHEVEUX", "Barbe"]], carrure: [["peau", "PROFIL_PEAUX", "Peau"]] }, PROFIL_TEINTABLES = Object.fromEntries(Object.entries({ habit: "petitpull cardigan jupeplissee robefleurie jogging maillot bomber teddy capeecole duffle veste90 salopettejupe plage pretresse costume manteau dandy peplos philosophe toge troubadour mailles chevalier pourpoint marquis empire hussard crinoline kimono hakama hanfu caftan boubou mage robebal ecuyer hanbok romantique tournure estampe", tete: "casquette bonnet tuque bob bandana borsalino capeline cloche turban hennin shako heaume beretpompon casquettemilitaire chapeaupaillenoeud bandeaufleur sorciere", cou: "rayee tourmaille cheche cravate noeud lavalliere noeudmarin snood rubans", dos: "sacados cape capecourte longuecape voyage bouclier", main: "tasse ballon bouclierrond parapluie eventail drapeau", visage: "bandeau" }).map(([c, l]) => [c, l.split(" ")]));
const PROFIL_COULEURS = { peau: PROFIL_PEAUX, iris: PROFIL_IRIS, poil: PROFIL_CHEVEUX, tissu: PROFIL_TISSUS }, PROFIL_TENUES = 6;
const profilArticle = (cat, id) => GARDE_ROBE[cat][1].find(x => x[0] === id), profilPossede = (c, x) => (!x[2] && !x[3]) || jeuEtat().acquis.includes(c + ":" + x[0]) || (c === "barbe" && jeuEtat().acquis.includes("visage:" + x[0]));
/* Une tenue relue d'une sauvegarde : tout ce qui est inconnu ou non acquis revient à l'objet offert */
function profilRelit(a) { const t = {}; a = isPlainObject(a) ? a : {}; if (a.barbe === undefined && (a.visage === "moustache" || a.visage === "barbe")) a = { ...a, barbe: a.visage, visage: "rien" }; /* avant la v0.9.50, la barbe était un détail du visage */ Object.keys(GARDE_ROBE).forEach(c => { const x = profilArticle(c, a[c]); t[c] = x && profilPossede(c, x) ? x[0] : GARDE_ROBE[c][1][0][0]; }); Object.entries(PROFIL_COULEURS).forEach(([k, l]) => { t[k] = Number.isInteger(a[k]) && a[k] >= 0 && a[k] < l.length ? a[k] : 0; }); return t; }
const profilTenue = () => profilRelit(jeuEtat().av), profilGardees = () => { const j = jeuEtat(); if (!Array.isArray(j.looks)) j.looks = []; j.looks = j.looks.filter(isPlainObject).slice(0, PROFIL_TENUES); return j.looks; };
/* v0.9.91 : la garde-robe a été triée. Une pièce achetée puis retirée rend ses oboles, une seule fois. */
function profilRembourse() { const j = jeuEtat(), l = j.acquis.filter(c => c in PROFIL_RETIRES); if (!l.length) return 0; const n = l.reduce((s, c) => s + PROFIL_RETIRES[c], 0); j.acquis = j.acquis.filter(c => !(c in PROFIL_RETIRES)); j.ob += n; saveState(); setTimeout(() => showToast(`${l.length > 1 ? `${l.length} pièces ont` : "Une pièce a"} quitté la garde-robe : tes ${n} oboles te sont rendues.`), 400); return n; }
/* Un exploit atteint range son objet dans la garde-robe, pour de bon. Rend les noms des nouveaux. */
function profilExploits() { profilRembourse(); const j = jeuEtat(), n = []; Object.entries(GARDE_ROBE).forEach(([c, [, l]]) => l.forEach(x => { if (x[3] && !profilPossede(c, x) && +EXPLOITS[x[3]][1]() >= EXPLOITS[x[3]][2]) { j.acquis.push(c + ":" + x[0]); n.push([c, x[0], x[1]]); } })); if (n.length) { j.neuf = (Array.isArray(j.neuf) ? j.neuf : []).concat(n.map(x => x[0] + ":" + x[1])); saveState(); } return n; }
/* au bout d'un Run ou d'une enquête : dire tout de suite ce qu'on vient de débloquer */
function profilAnnonce() { const n = profilExploits(); if (n.length) setTimeout(() => showToast(`Débloqué dans ton Profil : ${n.map(x => x[2]).join(", ")}.`), 1800); return n; }
const profilNeuf = cle => { const j = jeuEtat(); return Array.isArray(j.neuf) && j.neuf.some(x => typeof x === "string" && (!cle || x === cle || x.startsWith(cle + ":"))); };
/* ── L'écran ── */
let profilCat = "habit", profilEssai = null, profilTour = 0; // essai : [rayon, objet] essayé sans l'avoir
let profilVue = "carte"; // « carte » : le personnage et ses découvertes ; « atelier » : la garde-robe
const profilPorte = () => profilEssai ? { ...profilTenue(), [profilEssai[0]]: profilEssai[1] } : profilTenue();
function renderProfil(main) {
  if (profilVue === "carte") return profilCarte(main);
  const j = jeuEtat(); profilEssai = null; j.av = profilRelit(j.av); profilExploits();
  const tout = Object.entries(GARDE_ROBE).flatMap(([c, [, l]]) => l.filter(x => x[0] !== "rien").map(x => profilPossede(c, x)));
  main.innerHTML = `<div class="page pf">
    <button type="button" class="hc-link pf-retour" id="pf-retour">${svgIcon("arrow")}Profil</button>
    ${pageHead("Garde-robe", j.ob, `${plural(j.ob, "obole", "oboles")} <br>à dépenser`, { droite: `<span class="pf-piece" aria-hidden="true">${pieceSvg()}</span>` })}
    <section class="pf-scene" aria-label="Ton personnage"><canvas tabindex="0" role="img" aria-label="Ton personnage en 3D. Glisse pour le tourner, touche-le pour le faire réagir."></canvas><button type="button" class="pf-des" id="pf-hasard" aria-label="Habiller au hasard, avec ce que tu as">${svgIcon("dice")}</button><button type="button" class="btn btn-sm pf-avant" id="pf-avant" hidden>Remettre ma tenue</button></section>
    <div class="pf-tabs"><div class="pf-fam" role="tablist" aria-label="Garde-robe">${PROFIL_FAMILLES.map(([f, nom]) => `<button type="button" role="tab" data-pf-fam="${f}">${nom}</button>`).join("")}</div><div class="pf-cats" role="tablist" aria-label="Rayons"></div></div>
    <div id="pf-rayon" role="tabpanel"></div>
    <div class="pf-achat" id="pf-achat" role="status"></div>
    <p class="cle-aide pf-aide"><b id="pf-compte">${tout.filter(Boolean).length} pièces sur ${tout.length}</b> dans ta garde-robe. Une bonne réponse rapporte une obole, le mode du jour ${BONUS_JOUR}, un dossier plein 30, un Run gagné 50.</p>
  </div>`;
  const cv = main.querySelector(".pf-scene canvas"); let m = null; try { m = Perso.monte(cv, profilTenue()); } catch (e) {} if (!m) { cv.parentElement.innerHTML = "<p>Ton personnage a besoin de la 3D, que cet appareil n'affiche pas. Tes oboles et ta garde-robe, elles, sont bien gardées.</p>"; main.querySelector(".pf").classList.add("pf-plat"); } main._perso = m; if (m) setTimeout(() => { if (cv.isConnected) m.salue(); }, 420);
  document.getElementById("pf-retour").addEventListener("click", () => { profilVue = "carte"; navigateTo("profil"); });
  /* le dé ne fait rien perdre : la tenue d'avant le premier lancer reste à portée, jusqu'à ce qu'on choisisse soi-même une pièce */
  const avant = document.getElementById("pf-avant"); let tenueAvant = null;
  avant.addEventListener("click", () => { jeuEtat().av = JSON.parse(tenueAvant); avant.hidden = true; profilEssai = null; saveState(); if (m) m.habille(profilTenue(), "tour"); playTone("feuille"); triggerHaptic("tic"); profilRayon(main); });
  document.getElementById("pf-rayon").addEventListener("click", e => { if (e.target.closest("[data-pf],[data-pf-t]")) avant.hidden = true; });
  const des = document.getElementById("pf-hasard"); if (des) des.addEventListener("click", () => { if (avant.hidden) { tenueAvant = JSON.stringify(jeuEtat().av); avant.hidden = false; } profilHasard(); if (jusOK() && des.animate) des.animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg) scale(1.15)" }, { transform: "rotate(360deg)" }], { duration: 360, easing: "cubic-bezier(.3,1.4,.5,1)" }); if (m) m.habille(profilTenue(), "tour"); playTone("feuille"); triggerHaptic("tic"); profilRayon(main); });
  main.querySelectorAll("[data-pf-fam]").forEach(b => b.addEventListener("click", () => { const f = PROFIL_FAMILLES.find(x => x[0] === b.dataset.pfFam); profilVa(main, f[2].includes(profilCat) ? profilCat : f[2][0]); })); profilOnglets(main);
  profilRayon(main);
}
/* v0.9.70 — la carte : le personnage, son nom, deux boutons, puis ce qu'on a découvert (rien n'est annoncé à l'avance) */
function profilCarte(main) {
  const j = jeuEtat(), rang = getPlayerRank(), i = RANKS.indexOf(rang), suite = RANKS[i + 1], pct = suite ? Math.round((appState.xp - rang.xp) / (suite.xp - rang.xp) * 100) : 100; j.av = profilRelit(j.av); profilExploits(); checkAchievements();
  const renc = CLE_RENC.filter(cleRencOuverte), f = cleForcesGagnees(), forces = Object.keys(CLE_FORCES).filter(k => f[k].length), succes = appState.unlockedAchievements.map(id => SUCCESS_DEFS.find(a => a.id === id)).filter(Boolean);
  main.innerHTML = `<div class="page pf pfc">
    <div class="pfc-haut"><button type="button" class="hc-link pf-retour" data-cle-jeu="${cleEtat().jeu === "run" ? "run" : "cle"}">${svgIcon("arrow")}Jouer</button><span class="pfc-ob">${pieceSvg()}<b>${j.ob}</b><span class="sr-only"> ${plural(j.ob, "obole", "oboles")}</span></span></div>
    <section class="pfc-scene" aria-label="Ton personnage"><canvas tabindex="0" role="img" aria-label="Ton personnage en 3D. Glisse pour le tourner, touche-le pour le faire réagir."></canvas></section>
    <section class="pf-plaque" aria-label="Nom et rang"><h1 class="sr-only">Profil</h1><label><span class="sr-only">Le nom de ton personnage</span><input type="text" id="pf-nom" maxlength="18" placeholder="Donne-lui un nom" value="${escapeHtml(j.nom)}" autocomplete="off" spellcheck="false"></label>
      <p><b>${escapeHtml(rang.titre)}</b><span class="bar" role="progressbar" aria-label="Vers le rang suivant" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></span><small>${suite ? `${suite.xp - appState.xp} points avant « ${escapeHtml(suite.titre)} »` : "dernier rang atteint"}</small></p></section>
    <div class="pfc-duo"><button type="button" class="btn btn-primary" id="pf-perso">${svgIcon("scissors")}Personnaliser${profilNeuf("") ? `<i class="cle-neuf"><span class="sr-only">, du nouveau</span></i>` : ""}</button><button type="button" class="btn" id="pf-stats">${svgIcon("chart")}Statistiques</button></div>
    ${renc.length || forces.length || succes.length || Modeles.trouves().length ? `<section class="pfc-dec" aria-labelledby="pfc-h"><h2 id="pfc-h">Tes découvertes</h2>
      ${renc.length || succes.length ? Medailles.tiroir(renc, succes) : ""}
      ${forces.length ? `<div class="cle-forces">${forces.map(k => `<button type="button" data-cle-force="${k}">${clePierre(k, 0, "cle-main")}<span>${CLE_FORCES[k][0]}</span><b>${f[k].length}</b></button>`).join("")}</div>` : ""}${Modeles.etagere()}</section>` : `<p class="pfc-rien">Tes découvertes se rangeront ici.</p>`}
  </div>`;
  const cv = main.querySelector(".pfc-scene canvas"); let m = null; try { m = Perso.monte(cv, profilTenue()); } catch (e) {} if (!m) cv.parentElement.innerHTML = "<p>Ton personnage a besoin de la 3D, que cet appareil n'affiche pas. Tes oboles et ta garde-robe, elles, sont bien gardées.</p>"; main._perso = m; if (m) setTimeout(() => { if (cv.isConnected) m.salue(); }, 420); Medailles.branche(main.querySelector(".md"));
  const nom = document.getElementById("pf-nom"); nom.addEventListener("input", () => { jeuEtat().nom = nom.value.replace(/\s+/g, " ").trimStart().slice(0, 18); saveState(); }); nom.addEventListener("keydown", e => { if (e.key === "Enter") nom.blur(); });
  document.getElementById("pf-perso").addEventListener("click", () => { profilVue = "atelier"; navigateTo("profil"); }); document.getElementById("pf-stats").addEventListener("click", () => navigateTo("progres"));
}
/* les deux rangées d'onglets : la famille, puis ses rayons */
function profilOnglets(main) {
  const fam = PROFIL_FAMILLES.find(f => f[2].includes(profilCat)) || PROFIL_FAMILLES[0], z = main.querySelector(".pf-cats"); main.querySelectorAll("[data-pf-fam]").forEach(b => { const f = PROFIL_FAMILLES.find(x => x[0] === b.dataset.pfFam); b.setAttribute("aria-selected", f === fam); b.classList.toggle("pf-neuf", f !== fam && f[2].some(c => profilNeuf(c))); });
  z.hidden = fam[2].length < 2; z.innerHTML = z.hidden ? "" : fam[2].map(c => `<button type="button" role="tab" data-pf-cat="${c}" aria-selected="${c === profilCat}"${c !== profilCat && profilNeuf(c) ? ' class="pf-neuf"' : ""}>${GARDE_ROBE[c][0]}</button>`).join(""); z.querySelectorAll("[data-pf-cat]").forEach(b => b.addEventListener("click", () => profilVa(main, b.dataset.pfCat)));
}
function profilVa(main, c) {
  const m = main._perso; profilCat = c; if (profilEssai) { profilEssai = null; if (m) m.habille(profilTenue()); } profilOnglets(main); profilRayon(main); playTone("tic"); triggerHaptic("tic");
  const h = document.getElementById("pf-rayon").getBoundingClientRect().top - main.querySelector(".pf-tabs").getBoundingClientRect().bottom; if (h < 0) window.scrollBy(0, h); /* le rayon repart de son début */
}
/* mettre une pièce sur le personnage : un geste se joue, une pose se prend, le reste s'enfile */
function profilMontre(m, c, id) { if (!m) return; m.habille(profilPorte(), c === "geste" ? "" : "tour"); if (c === "geste") m.geste(id); }
/* au hasard, parmi ce qui est déjà à soi */
function profilHasard() { const a = jeuEtat().av, un = l => l[Math.floor(Math.random() * l.length)]; Object.keys(GARDE_ROBE).forEach(c => { a[c] = un(GARDE_ROBE[c][1].filter(x => profilPossede(c, x)))[0]; }); Object.entries(PROFIL_COULEURS).forEach(([k, l]) => { if (k !== "peau") a[k] = Math.floor(Math.random() * l.length); }); profilEssai = null; saveState(); }
/* le rayon ouvert : ses teintes, puis ses articles */
function profilRayon(main) {
  const j = jeuEtat(), c = profilCat, m = main._perso, r = document.getElementById("pf-rayon"); if (c === "tenues") return profilTenues(main);
  const teintes = (cle, l, nom, cache) => `<div class="pf-teintes" role="group" aria-label="${nom}"${cache ? " data-pf-tissu hidden" : ""}><small aria-hidden="true">${nom}</small>${l.map((h, i) => `<button type="button" data-pf-t="${cle}" data-i="${i}" aria-label="${nom} ${i + 1}" style="--t:${h}"><i></i></button>`).join("")}</div>`;
  r.innerHTML = `${(PROFIL_NUANCIERS[c] || []).map(([k, , nom]) => teintes(k, PROFIL_COULEURS[k], nom)).join("")}${PROFIL_TEINTABLES[c] ? teintes("tissu", PROFIL_TISSUS, "Tissu", 1) : ""}<div class="pf-grille">${GARDE_ROBE[c][1].map((x, i, l) => `${x[4] && (!i || l[i - 1][4] !== x[4]) ? `<h3 class="pf-sec">${x[4]}</h3>` : ""}<button type="button" class="pf-art${profilNeuf(c + ":" + x[0]) ? " pf-neuf" : ""}" data-pf="${x[0]}"><span class="pf-vue">${x[0] === "rien" && (c === "main" || c === "ami") ? svgIcon("close") : `<img alt="" hidden>`}</span><b>${escapeHtml(x[1])}</b></button>`).join("")}</div>`;
  if (Array.isArray(j.neuf) && j.neuf.length) { j.neuf = j.neuf.filter(x => typeof x === "string" && !x.startsWith(c + ":")); saveState(); }
  r.querySelectorAll("[data-pf-t]").forEach(b => b.addEventListener("click", () => { j.av[b.dataset.pfT] = +b.dataset.i; saveState(); if (m) m.habille(profilPorte(), "saut"); playTone("tic"); triggerHaptic("tic"); profilMaj(main); profilImages(); }));
  r.querySelectorAll("[data-pf]").forEach(b => b.addEventListener("click", () => { const x = profilArticle(c, b.dataset.pf); if (profilPossede(c, x)) { j.av[c] = x[0]; profilEssai = null; saveState(); } else profilEssai = [c, x[0]]; profilMontre(m, c, x[0]); playTone("feuille"); triggerHaptic("tic"); profilMaj(main); }));
  profilMaj(main); profilImages();
}
/* ce qui est porté, acquis ou à prendre */
function profilMaj(main) {
  const j = jeuEtat(), c = profilCat, t = profilPorte(), r = document.getElementById("pf-rayon"), m = main._perso, z = document.getElementById("pf-achat"); if (c === "tenues") { z.innerHTML = ""; return; }
  const tis = r.querySelector("[data-pf-tissu]"); if (tis) tis.hidden = !PROFIL_TEINTABLES[c].includes(t[c]);
  r.querySelectorAll("[data-pf-t]").forEach(b => b.setAttribute("aria-pressed", t[b.dataset.pfT] === +b.dataset.i));
  r.querySelectorAll("[data-pf]").forEach(b => { const x = profilArticle(c, b.dataset.pf), a = profilPossede(c, x), e = b.querySelector("em"); b.setAttribute("aria-pressed", t[c] === x[0]); b.setAttribute("aria-label", x[1] + (a ? "" : x[3] ? `, à débloquer : ${EXPLOITS[x[3]][0]}` : `, ${x[2]} oboles`)); if (a && e) e.remove(); else if (!a && !e) b.insertAdjacentHTML("beforeend", x[3] ? `<em class="pf-exploit">${svgIcon("lock")}Exploit</em>` : `<em>${pieceSvg()}${x[2]}</em>`); });
  const x = profilEssai && profilArticle(profilEssai[0], profilEssai[1]), ex = x && x[3] && EXPLOITS[x[3]];
  z.innerHTML = !x ? "" : ex ? `<p>${svgIcon("lock")}${escapeHtml(ex[0])}${ex[2] > 1 ? ` : tu en es à ${Math.min(ex[2], Math.max(0, +ex[1]() || 0))}` : ""}</p>` : j.ob >= x[2] ? `<button type="button" class="btn btn-primary btn-block" id="pf-prendre">Prendre · ${x[2]} oboles</button>` : `<p>${escapeHtml(x[1])} : il te manque ${x[2] - j.ob} ${plural(x[2] - j.ob, "obole", "oboles")}.</p>`;
  const p = document.getElementById("pf-prendre"); if (p) p.addEventListener("click", () => { if (!profilPrend(c, x[0])) return; oboles(main.querySelector(".pf-piece"), main.querySelector(`[data-pf="${x[0]}"]`), Math.min(14, Math.ceil(x[2] / 12)), i => { if (!i) bosse(main.querySelector(`[data-pf="${x[0]}"]`)); }); profilEssai = null; if (m) m.geste(c === "geste" ? x[0] : "victoire"); confettis(main.querySelector(".pf-scene")); playTone("piece"); triggerHaptic("lourd"); const g = main.querySelector(".tt h1 strong"), k = document.getElementById("pf-compte"); if (g) { g.textContent = j.ob; bosse(g); } if (k) k.textContent = k.textContent.replace(/^\d+/, v => +v + 1); profilMaj(main); });
}
/* Tenues : la tenue du moment se range entière, et se remet d'un geste */
function profilTenues(main) {
  const l = profilGardees(), m = main._perso, r = document.getElementById("pf-rayon"), n = ++profilTour, liste = l.map(profilRelit);
  r.innerHTML = `<div class="pf-grille pf-gardees">${liste.map((t, i) => `<div class="pf-garde"><button type="button" class="pf-art" data-pf-look="${i}" aria-label="Mettre la tenue ${i + 1}"><span class="pf-vue"><img alt="" hidden></span><b>Tenue ${i + 1}</b></button><button type="button" class="pf-jette" data-pf-jette="${i}" aria-label="Retirer la tenue ${i + 1}">${svgIcon("close")}</button></div>`).join("")}${l.length < PROFIL_TENUES ? `<button type="button" class="pf-art pf-plus" id="pf-garder"><span class="pf-vue">${svgIcon("plus")}</span><b>Garder la tenue portée</b></button>` : ""}</div>`;
  profilMaj(main); const g = document.getElementById("pf-garder"); if (g) g.addEventListener("click", () => { l.push(profilTenue()); saveState(); if (m) m.geste("applaudit"); playTone("piece"); triggerHaptic("tic"); profilTenues(main); });
  r.querySelectorAll("[data-pf-look]").forEach(b => b.addEventListener("click", () => { jeuEtat().av = { ...liste[+b.dataset.pfLook] }; saveState(); if (m) m.habille(profilTenue(), "tour"); playTone("feuille"); triggerHaptic("tic"); }));
  r.querySelectorAll("[data-pf-jette]").forEach(b => b.addEventListener("click", () => { l.splice(+b.dataset.pfJette, 1); saveState(); playTone("tic"); profilTenues(main); }));
  let i = 0; const suite = () => { if (n !== profilTour || !r.isConnected || i >= liste.length) return; const e = r.querySelector(`[data-pf-look="${i}"] img`), u = Perso.vignette("tenue", "x", liste[i++]); if (e && u) { e.src = u; e.hidden = false; } setTimeout(suite, 0); }; setTimeout(suite, 0);
}
/* les vignettes se dessinent une par une, celles qu'on a sous les yeux d'abord ; changer de teinte garde l'ancienne image jusqu'à la nouvelle */
let profilVoit = null;
function profilImages() {
  const n = ++profilTour, c = profilCat, t = profilTenue(), r = document.getElementById("pf-rayon"), file = []; let va = 0; if (profilVoit) profilVoit.disconnect();
  const pose = (b, u) => { const i = b.querySelector("img"); if (i && u) { i.src = u; i.hidden = false; } }, suite = () => { va = 0; if (n !== profilTour || !r.isConnected || !file.length) return; const b = file.shift(); if (b._vu) pose(b, Perso.vignette(c, b.dataset.pf, t)); else b._file = 0; if (file.length) { va = 1; setTimeout(suite, 0); } }, demande = b => { if (b._file) return; b._file = 1; file.push(b); if (!va) { va = 1; setTimeout(suite, 0); } };
  const tous = [...r.querySelectorAll("[data-pf]")].filter(b => { b._file = b._vu = 0; const u = Perso.dejaVue(c, b.dataset.pf, t); if (u) pose(b, u); return !u; });
  if (!window.IntersectionObserver) return tous.forEach(b => { b._vu = 1; demande(b); }); profilVoit = new IntersectionObserver(l => l.forEach(e => { e.target._vu = e.isIntersecting; if (e.isIntersecting) demande(e.target); }), { rootMargin: "220px 0px" }); tous.forEach(b => profilVoit.observe(b));
}
/* le portrait du personnage, là où l'on veut le voir (onglet Profil) */
function profilPortrait(img) {
  if (!img) return;
  const t = profilTenue(), u = Perso.dejaVue("portrait", "", t), pose = v => { if (v && img.isConnected) { img.src = v; img.hidden = false; } }; if (u) return pose(u);
  Perso.vignettes([["portrait", ""]], t, (_, __, v) => pose(v), () => img.isConnected);
}
/* Achat : payé une seule fois, jamais à découvert */
function profilPrend(cat, id) { const j = jeuEtat(), x = GARDE_ROBE[cat] && profilArticle(cat, id), cle = cat + ":" + id; if (!x || !x[2] || x[3] || j.acquis.includes(cle) || j.ob < x[2]) return false; j.ob -= x[2]; j.acquis.push(cle); j.av[cat] = id; saveState(); return true; }
/* Le personnage fête une série réussie. humeur : "saut" (sans faute), "rit" (série solide), sinon un simple salut. nu : posé à même la page, sans décor */
function persoFete(hote, humeur, nu) {
  if (!hote || /[?&]test=1\b/.test(location.search)) return null;
  const s = document.createElement("div"); s.className = `pf-fete${nu ? " pf-nue" : ""}`; s.innerHTML = `<canvas role="img" aria-label="Ton personnage te félicite"></canvas>`; hote.appendChild(s);
  const cv = s.firstChild; let m = null; try { m = Perso.monte(cv, profilTenue(), { nu, large: 1 }); } catch (e) {} if (!m) { s.remove(); return null; }
  const joue = g => cv.isConnected && m.geste(g);
  setTimeout(() => joue(humeur === "saut" ? "saut" : humeur ? "applaudit" : "salut"), 380); if (humeur === "saut") setTimeout(() => joue(profilTenue().geste === "salut" ? "victoire" : profilTenue().geste), 1500); /* sans faute : il saute, puis fait le geste qu'on lui a choisi */
  return m;
}
/* onglets du profil au clavier : les flèches passent d'un onglet à l'autre, Début et Fin vont aux bouts */
document.addEventListener("keydown", e => {
  const t = e.target.closest && e.target.closest('.pf-tabs [role="tab"]'), pas = { ArrowRight: 1, ArrowLeft: -1, Home: "d", End: "f" }[e.key]; if (!t || !pas || e.altKey || e.ctrlKey || e.metaKey) return;
  const z = t.closest('[role="tablist"]') || t.parentElement, l = [...z.querySelectorAll('[role="tab"]')], i = l.indexOf(t), n = pas === "d" ? 0 : pas === "f" ? l.length - 1 : (i + pas + l.length) % l.length, d = l[n].dataset, q = d.pfFam ? `[data-pf-fam="${d.pfFam}"]` : `[data-pf-cat="${d.pfCat}"]`;
  e.preventDefault(); l[n].click(); const b = document.querySelector(`.pf-tabs ${q}`); if (b) b.focus();
});
