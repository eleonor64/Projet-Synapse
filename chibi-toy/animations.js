/* ════ Chibi-Toy : les animations ════
   Neuf os : racine, torse, tête, deux bras, deux avant-bras, deux jambes. Chaque mouvement est une rotation autour
   de l'articulation, ajoutée à la pose de base. La même chose sert à l'écran et à l'export .glb pour Godot. */
window.ChibiAnim = (() => {
  const { M } = ChibiMoteur, TAU = Math.PI * 2;
  /* les numéros d'os des figurines ; 7 et 8 sont les jambes. « d » : le côté droit du personnage (x négatif) */
  const RACINE = 0, TETE = 1, BRAS_D = 2, AVANT_D = 3, BRAS_G = 4, AVANT_G = 5, TORSE = 6, JAMBE_D = 7, JAMBE_G = 8;
  const OS = [["racine", RACINE, null], ["torse", TORSE, RACINE], ["tete", TETE, TORSE], ["bras_droit", BRAS_D, TORSE], ["avant_bras_droit", AVANT_D, BRAS_D], ["bras_gauche", BRAS_G, TORSE], ["avant_bras_gauche", AVANT_G, BRAS_G], ["jambe_droite", JAMBE_D, RACINE], ["jambe_gauche", JAMBE_G, RACINE]];
  const doux = x => x * x * (3 - 2 * x), entre = (t, a, b) => doux(Math.max(0, Math.min(1, (t - a) / (b - a))));

  /* Chaque animation : sa durée (s) et, à l'instant u (0 à 1 sur la boucle), les angles des articulations.
     haut : hauteur, penche : bascule du corps, torse/tete : [x, y, z], bras : [écart, avancée, coude] (d puis g), jambes : [avancée, montée] */
  const LISTE = {
    repos: { nom: "Respire", duree: 3, f: u => { const s = Math.sin(u * TAU); return { haut: s * .012, torse: [s * .015, 0, 0], tete: [Math.sin(u * TAU + 1) * .03, Math.sin(u * TAU) * .16, 0], bras: [[s * .05, 0, 0], [s * .05, 0, 0]] }; } },
    marche: { nom: "Marche", duree: 1, f: u => { const s = Math.sin(u * TAU), c = Math.abs(Math.cos(u * TAU)); return { haut: c * .07 - .04, torse: [.05, s * .09, 0], tete: [-.03, -s * .06, s * .02], bras: [[.05, s * .55, .15], [.05, -s * .55, .15]], jambes: [[-s * .42, Math.max(0, Math.cos(u * TAU)) * .1], [s * .42, Math.max(0, -Math.cos(u * TAU)) * .1]] }; } },
    course: { nom: "Course", duree: .66, f: u => { const s = Math.sin(u * TAU), c = Math.abs(Math.cos(u * TAU)); return { haut: c * .2 - .06, torse: [.24, s * .16, 0], tete: [-.18, -s * .1, 0], bras: [[.2, s * .95, 1.3], [.2, -s * .95, 1.3]], jambes: [[-s * .72 + .1, Math.max(0, Math.cos(u * TAU)) * .24], [s * .72 + .1, Math.max(0, -Math.cos(u * TAU)) * .24]] }; } },
    salut: { nom: "Salut", duree: 2.4, f: (u, occupe) => { /* la main libre : la droite si la gauche tient un objet */ const leve = entre(u, 0, .18) - entre(u, .82, 1), v = Math.sin(u * TAU * 5) * leve; const main = [1.4 * leve, 1.0 * leve, v * .6 + .7 * leve], k = occupe ? -1 : 1; return { torse: [0, 0, -.05 * leve * k], tete: [0, -.06 * leve * k, .12 * leve * k], bras: occupe ? [main, [0, 0, 0]] : [[0, 0, 0], main] }; } },
    joie: { nom: "Saut de joie", duree: 1.4, f: u => { const plie = entre(u, 0, .16) - entre(u, .16, .3), saut = u > .22 && u < .72 ? Math.sin((u - .22) / .5 * Math.PI) : 0, choc = entre(u, .7, .78) - entre(u, .78, .95), bras = entre(u, .16, .4) - entre(u, .68, .92);
      return { haut: saut * .55 - plie * .1 - choc * .09, torse: [(plie + choc) * .16, 0, 0], tete: [-saut * .2 + plie * .1, 0, 0], bras: [[1.85 * bras, .45 * bras, .45 * bras], [1.85 * bras, .45 * bras, .45 * bras]], jambes: [[saut * .18, saut * .14], [-saut * .18, saut * .14]] }; } },
    danse: { nom: "Danse", duree: 2, f: u => { const s = Math.sin(u * TAU * 2), d = Math.sin(u * TAU); return { haut: Math.abs(Math.cos(u * TAU * 2)) * .1 - .05, penche: d * .09, torse: [0, d * .35, -d * .08], tete: [0, -d * .2, s * .14], bras: [[.9 + s * .8, .4, .7], [.9 - s * .8, .4, .7]], jambes: [[0, Math.max(0, s) * .16], [0, Math.max(0, -s) * .16]] }; } },
    oui: { nom: "Dit oui", duree: 1.6, f: u => { const k = entre(u, .05, .15) - entre(u, .7, .85); return { tete: [Math.abs(Math.sin(u * TAU * 2.5)) * .28 * k, 0, 0], torse: [.03 * k, 0, 0] }; } },
    /* les gestes du cybercafé */
    joue: { nom: "Joue assis", duree: 1.6, f: u => { const s = Math.sin(u * TAU * 4), l = Math.sin(u * TAU); return { haut: -1.36, torse: [.08, 0, 0], tete: [.05 + l * .03, l * .14, 0], bras: [[.12, .9 + s * .05, .7 + s * .12], [.12, .9 - s * .05, .7 - s * .12]], jambes: [[1.28, 0], [1.28, 0]] }; } },
    balaie: { nom: "Balaie", duree: 1.4, f: u => { const s = Math.sin(u * TAU); return { torse: [.2, s * .3, 0], tete: [.12, -s * .12, 0], bras: [[-.08, .65 + s * .25, .45], [-.16, .75 - s * .2, .6]], jambes: [[-.06, 0], [.1, 0]] }; } },
    porte: { nom: "Porte un colis", duree: 1, f: u => { const s = Math.sin(u * TAU), c = Math.abs(Math.cos(u * TAU)); return { haut: c * .05 - .03, torse: [-.08, s * .05, 0], tete: [0, -s * .04, 0], bras: [[.02, 1.15, .35], [.02, 1.15, .35]], jambes: [[-s * .36, Math.max(0, Math.cos(u * TAU)) * .09], [s * .36, Math.max(0, -Math.cos(u * TAU)) * .09]] }; } },
    /* les gestes du facteur */
    pedale: { nom: "Pédale", duree: .9, f: u => { const s = Math.sin(u * TAU), c = Math.cos(u * TAU); return { haut: -.46 + Math.abs(c) * .03, torse: [.2, s * .04, 0], tete: [-.2, 0, s * .02], bras: [[.14, 1.15, .12], [.14, 1.15, .12]], jambes: [[.98 + s * .24, Math.max(0, c) * .08], [.98 - s * .24, Math.max(0, -c) * .08]] }; } },
    depose: { nom: "Dépose le colis", duree: 2, f: u => { const k = entre(u, .05, .45) - entre(u, .6, .95); return { haut: -k * .34, torse: [k * .72, 0, 0], tete: [-k * .4, 0, 0], bras: [[.04, 1.15 - k * .3, .3], [.04, 1.15 - k * .3, .3]] }; } },
    /* les gestes du supermarché */
    prend_haut: { nom: "Prend en haut", duree: 2, f: u => { const k = entre(u, .08, .4) - entre(u, .62, .92); return { haut: k * .06, torse: [-k * .08, 0, 0], tete: [-k * .22, 0, 0], bras: [[k * .15, k * 2.35, k * .2 + .1], [0, 0, 0]] }; } },
    prend_bas: { nom: "Prend en bas", duree: 2, f: u => { const k = entre(u, .08, .42) - entre(u, .6, .93); return { haut: -k * .38, torse: [k * .62, 0, 0], tete: [-k * .25, 0, 0], bras: [[k * .1, k * .75, k * .25 + .1], [0, 0, 0]], jambes: [[k * .25, 0], [-k * .2, 0]] }; } },
    pose_tapis: { nom: "Pose sur le tapis", duree: 1.8, f: u => { const k = entre(u, .05, .4) - entre(u, .58, .9); return { torse: [k * .2, -k * .25, 0], tete: [k * .15, -k * .15, 0], bras: [[.05, .35 + k * .8, .9 - k * .6], [.05, .6, .9]] }; } },
    attente: { nom: "Fait la queue", duree: 4, f: u => { const s = Math.sin(u * TAU), r = entre(u, .35, .45) - entre(u, .7, .8); return { haut: Math.sin(u * TAU * 2) * .01, penche: s * .03, torse: [0, s * .06, 0], tete: [r * .05, r * .55 + s * .05, 0], bras: [[.04, .1, .15], [.04, .1, .15]], jambes: [[0, 0], [0, Math.max(0, s) * .03]] }; } },
    paie_carte: { nom: "Paie par carte", duree: 2.6, f: u => { const k = entre(u, .05, .3) - entre(u, .75, .95), tape = Math.sin(u * TAU * 6) * (entre(u, .35, .4) - entre(u, .65, .7)); return { torse: [k * .08, 0, 0], tete: [k * .18, 0, 0], bras: [[.04, k * 1.15, k * .35 + .1 + tape * .08], [.03, .05, .1]] }; } },
    paie_billets: { nom: "Tend des billets", duree: 2.4, f: u => { const k = entre(u, .05, .35) - entre(u, .7, .95); return { torse: [k * .06, 0, 0], tete: [k * .06, 0, k * .08], bras: [[.04, k * 1.3, .12], [.08, .35 + k * .4, 1.0]] }; } },
    scanne: { nom: "Scanne un article", duree: 1.2, f: u => { const s = Math.sin(u * TAU), k = Math.max(0, s); return { torse: [.08, s * .2, 0], tete: [.18, s * .14, 0], bras: [[.06, .85 + k * .15, .6 - k * .25], [.06, .85 + Math.max(0, -s) * .2, .7 + s * .25]] }; } },
    frappe: { nom: "Coup de batte", duree: 1.3, f: u => { const arme = entre(u, 0, .35) - entre(u, .42, .52), coup = entre(u, .42, .52) - entre(u, .72, 1); return { torse: [coup * .18, arme * -.55 + coup * .6, 0], tete: [coup * .06, arme * .3 - coup * .25, 0], bras: [[.35 + arme * .9, arme * 1.9 + coup * 1.25, .9 - coup * .7 + arme * .4], [.2, coup * .5, .4]], jambes: [[coup * .22, 0], [-coup * .18, 0]] }; } },
    colere: { nom: "S'énerve", duree: 1, f: u => { const s = Math.sin(u * TAU * 3), c = Math.abs(s); return { haut: c * .06, torse: [.1, 0, s * .03], tete: [.08, s * .18, 0], bras: [[.5, .55 + s * .25, 1.9], [.5, .55 - s * .25, 1.9]] }; } },
  };

  /* la part de chaque sommet des jambes qui suit la jambe droite ou gauche : douce à la hanche et à l'entrejambe */
  function poids(fig) {
    const S = fig.sculpture, n = S.os.length, J = new Float32Array(n * 2), hanche = 1.8 + fig.corps;
    for (let i = 0; i < n; i++) {
      if (S.os[i] !== RACINE) continue;
      const x = S.pos[i * 3], y = S.pos[i * 3 + 1], w = doux(Math.max(0, Math.min(1, (hanche + .05 - y) / .55))), g = doux(Math.max(0, Math.min(1, (x + .07) / .14)));
      J[i * 2] = w * (1 - g); J[i * 2 + 1] = w * g;
    }
    return J;
  }

  /* les déplacements de chaque os à l'instant t, par rapport à la pose de base (matrices dans le monde) */
  function mouvement(base, corps, nom, t, occupe) {
    const A = LISTE[nom] || LISTE.repos, p = A.f(t / A.duree % 1, occupe);
    const pivot = { [RACINE]: M.point(base[RACINE], [0, 1.8 + corps, 0]), [TORSE]: M.point(base[RACINE], [0, 1.9 + corps, 0]), [TETE]: M.point(base[TETE], [0, 2.55, 0]),
      [BRAS_D]: M.point(base[BRAS_D], [0, 0, 0]), [BRAS_G]: M.point(base[BRAS_G], [0, 0, 0]), [AVANT_D]: M.point(base[AVANT_D], [0, 0, 0]), [AVANT_G]: M.point(base[AVANT_G], [0, 0, 0]),
      [JAMBE_D]: M.point(base[RACINE], [-.2, 1.8 + corps, 0]), [JAMBE_G]: M.point(base[RACINE], [.2, 1.8 + corps, 0]) };
    const autour = (k, R) => M.chaine(M.t(...pivot[k]), R, M.t(...pivot[k].map(v => -v)));
    const tourne = (x = 0, y = 0, z = 0) => M.chaine(M.ry(y), M.rx(x), M.rz(z));
    const D = [];
    D[RACINE] = M.chaine(M.t(0, p.haut || 0, 0), autour(RACINE, M.rz(p.penche || 0)));
    D[TORSE] = M.chaine(D[RACINE], autour(TORSE, tourne(...(p.torse || []))));
    D[TETE] = M.chaine(D[TORSE], autour(TETE, tourne(...(p.tete || []))));
    [[BRAS_D, AVANT_D, -1, 0], [BRAS_G, AVANT_G, 1, 1]].forEach(([b, a, s, i]) => {
      const [ecart, avance, coude] = (p.bras || [])[i] || [0, 0, 0];
      D[b] = M.chaine(D[TORSE], autour(b, M.chaine(M.rz(s * ecart), M.rx(-avance))));
      /* le bras levé plie son coude sur le côté, le bras bas vers l'avant */
      const cote = entre(ecart, .6, 1.5);   /* passage continu de l'un à l'autre */
      D[a] = M.chaine(D[b], autour(a, M.chaine(M.rz(s * coude * cote), M.rx(-coude * (1 - cote)))));
    });
    [[JAMBE_D, 0], [JAMBE_G, 1]].forEach(([k, i]) => { const [av, monte] = (p.jambes || [])[i] || [0, 0]; D[k] = M.chaine(D[RACINE], M.t(0, monte, 0), autour(k, M.rx(-av))); });
    return { D, pivot };
  }

  function figurine(cfg) {
    const fig = ChibiPieces.figurine({ ...cfg, pose: "a" }), repos = fig.anime(0), base = repos.os, nom = cfg.animation;
    fig.sculpture.jambe = poids(fig);
    const decor = cfg.role && window.ChibiRoles ? ChibiRoles.equipe(fig, cfg) : false;
    if (cfg.role) fig.doux = true;
    const posee = (t, n = nom) => { const { D } = mouvement(base, fig.corps, n, t, cfg.objet), os = []; for (const [, k] of OS) os[k] = M.mul(D[k], base[k === JAMBE_D || k === JAMBE_G ? RACINE : k]); if (decor) os[9] = M.id(); return os; };
    fig.anime = t => {
      const v = t % LISTE[nom].duree / LISTE[nom].duree;
      const expr = nom === "joie" && v > .2 && v < .85 ? "joyeux" : nom === "colere" ? "fache" : (t + 1.3) % 3.6 < .13 ? "cligne" : cfg.expr || "blase";
      return { os: posee(t), saut: nom === "joie" && v > .22 && v < .72 ? Math.sin((v - .22) / .5 * Math.PI) : 0, expr };
    };
    fig.posee = posee;   // pour les scènes qui enchaînent plusieurs gestes
    return fig;
  }

  /* ── export .glb : un squelette, le visage en texture, toutes les animations ── */
  const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
  function inverse(m) {   // rotation, échelle uniforme et déplacement
    const k = m[0] * m[0] + m[1] * m[1] + m[2] * m[2], R = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1].map((v, i) => i === 15 ? 1 : v / k);
    const t = M.point(R, [m[12], m[13], m[14]]); R[12] = -t[0]; R[13] = -t[1]; R[14] = -t[2]; return R;
  }
  function trs(m) {
    const e = Math.hypot(m[0], m[1], m[2]), r = (c, l) => m[c * 4 + l] / e, tr = r(0, 0) + r(1, 1) + r(2, 2); let q;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q = [(r(1, 2) - r(2, 1)) / s, (r(2, 0) - r(0, 2)) / s, (r(0, 1) - r(1, 0)) / s, s / 4]; }
    else if (r(0, 0) > r(1, 1) && r(0, 0) > r(2, 2)) { const s = Math.sqrt(1 + r(0, 0) - r(1, 1) - r(2, 2)) * 2; q = [s / 4, (r(1, 0) + r(0, 1)) / s, (r(2, 0) + r(0, 2)) / s, (r(1, 2) - r(2, 1)) / s]; }
    else if (r(1, 1) > r(2, 2)) { const s = Math.sqrt(1 + r(1, 1) - r(0, 0) - r(2, 2)) * 2; q = [(r(1, 0) + r(0, 1)) / s, s / 4, (r(2, 1) + r(1, 2)) / s, (r(2, 0) - r(0, 2)) / s]; }
    else { const s = Math.sqrt(1 + r(2, 2) - r(0, 0) - r(1, 1)) * 2; q = [(r(2, 0) + r(0, 2)) / s, (r(2, 1) + r(1, 2)) / s, s / 4, (r(0, 1) - r(1, 0)) / s]; }
    return { t: [m[12], m[13], m[14]], r: q };
  }

  function glb(cfg, nom = "chibi") {
    const fig = figurine({ ...cfg, animation: "repos" }), S = fig.sculpture, base = ChibiPieces.figurine({ ...cfg, pose: "a" }).anime(0).os, n = S.os.length;
    const J = { asset: { version: "2.0", generator: "Chibi-Toy Synapse" }, scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], skins: [], materials: [], textures: [], images: [], samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }], accessors: [], bufferViews: [], buffers: [{}], animations: [] };
    const morceaux = []; let taille = 0;
    const vue = (octets, cible) => { const v = { buffer: 0, byteOffset: taille, byteLength: octets.byteLength, ...(cible ? { target: cible } : {}) }; morceaux.push(octets); taille += octets.byteLength; const reste = (4 - taille % 4) % 4; if (reste) { morceaux.push(new Uint8Array(reste)); taille += reste; } return J.bufferViews.push(v) - 1; };
    const acc = (tab, type, k, cible, bornes) => {
      const o = { bufferView: vue(new Uint8Array(tab.buffer), cible), componentType: tab instanceof Uint8Array ? 5121 : 5126, count: tab.length / k, type };
      if (bornes) { o.min = Array(k).fill(Infinity); o.max = Array(k).fill(-Infinity); for (let i = 0; i < tab.length; i++) { o.min[i % k] = Math.min(o.min[i % k], tab[i]); o.max[i % k] = Math.max(o.max[i % k], tab[i]); } }
      return J.accessors.push(o) - 1;
    };
    /* les os : posés sur leurs articulations */
    const { pivot } = mouvement(base, fig.corps, "repos", 0), noeud = {}, indice = {};
    OS.forEach(([nomOs, k, parent], i) => {
      const p = pivot[k], q = parent === null ? [0, 0, 0] : pivot[parent];
      noeud[k] = J.nodes.push({ name: nomOs, translation: parent === null ? p : p.map((v, j) => v - q[j]) }) - 1; indice[k] = i;
      if (parent !== null) (J.nodes[noeud[parent]].children ||= []).push(noeud[k]);
    });
    const inv = new Float32Array(OS.length * 16); OS.forEach(([, k], i) => inv.set(M.t(...pivot[k].map(v => -v)), i * 16));
    J.skins.push({ joints: OS.map(([, k]) => noeud[k]), inverseBindMatrices: acc(inv, "MAT4", 16), skeleton: noeud[RACINE] });
    /* le maillage, dans sa pose de base */
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), jo = new Uint8Array(n * 4), po = new Float32Array(n * 4), corps = [], face = [];
    for (let i = 0; i < n; i++) {
      const k = S.os[i], m = base[k], p = M.point(m, S.pos.slice(i * 3, i * 3 + 3)), q = [0, 1, 2].map(j => m[j] * S.nor[i * 3] + m[4 + j] * S.nor[i * 3 + 1] + m[8 + j] * S.nor[i * 3 + 2]), l = Math.hypot(...q) || 1;
      const visage = S.uv[i * 2] >= 0; (visage ? face : corps).push(i);
      pos.set(p, i * 3); nor.set(Math.hypot(...q) > 1e-6 ? q.map(v => v / l) : [0, 1, 0], i * 3); col.set(visage ? [1, 1, 1] : S.col.slice(i * 3, i * 3 + 3).map(lin), i * 3); if (visage) uv.set([S.uv[i * 2], S.uv[i * 2 + 1]], i * 2);
      const a = S.jambe[i * 2], b = S.jambe[i * 2 + 1];
      if (a + b > 0) { jo.set([indice[k], indice[JAMBE_D], indice[JAMBE_G], 0], i * 4); po.set([Math.max(0, 1 - a - b), a, b, 0], i * 4); }
      else { jo.set([indice[k], 0, 0, 0], i * 4); po.set([1, 0, 0, 0], i * 4); }
      for (let j = 1; j < 4; j++) if (!po[i * 4 + j]) jo[i * 4 + j] = 0;
    }
    /* le visage peint, posé sur la couleur de la tête */
    const cv = document.createElement("canvas"); cv.width = cv.height = 512; const g = cv.getContext("2d"), c0 = face.length ? face[0] * 3 : 0;
    g.fillStyle = `rgb(${S.col.slice(c0, c0 + 3).map(v => Math.round(v * 255)).join()})`; g.fillRect(0, 0, 512, 512); g.drawImage(fig.visage(cfg.expr || "blase"), 0, 0, 512, 512);
    const png = Uint8Array.from(atob(cv.toDataURL("image/png").split(",")[1]), c => c.charCodeAt(0));
    J.images.push({ bufferView: vue(png), mimeType: "image/png", name: "visage" }); J.textures.push({ sampler: 0, source: 0 });
    J.materials.push({ name: "corps", pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 1 }, doubleSided: true }, { name: "visage", pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicFactor: 0, roughnessFactor: 1 } });
    const primitive = (ids, mat) => {
      const pris = (tab, k) => { const o = new tab.constructor(ids.length * k); ids.forEach((v, i) => o.set(tab.subarray(v * k, v * k + k), i * k)); return o; };
      return { attributes: { POSITION: acc(pris(pos, 3), "VEC3", 3, 34962, true), NORMAL: acc(pris(nor, 3), "VEC3", 3, 34962), COLOR_0: acc(pris(col, 3), "VEC3", 3, 34962), TEXCOORD_0: acc(pris(uv, 2), "VEC2", 2, 34962), JOINTS_0: acc(pris(jo, 4), "VEC4", 4, 34962), WEIGHTS_0: acc(pris(po, 4), "VEC4", 4, 34962) }, material: mat };
    };
    J.meshes.push({ name: nom, primitives: [corps.length && primitive(corps, 0), face.length && primitive(face, 1)].filter(Boolean) });
    J.scenes[0].nodes.push(noeud[RACINE], J.nodes.push({ name: nom, mesh: 0, skin: 0 }) - 1);
    /* les animations : la position de chaque os par rapport à son parent */
    for (const [cle, A] of Object.entries(LISTE)) {
      const N = Math.round(A.duree * 30) + 1, temps = Float32Array.from({ length: N }, (_, i) => i / (N - 1) * A.duree), anim = { name: cle, samplers: [], channels: [] };
      const images = Array.from(temps, t => { const { D } = mouvement(base, fig.corps, cle, Math.min(t, A.duree - 1e-4), cfg.objet); const monde = {}; for (const [, k] of OS) monde[k] = M.mul(D[k], M.t(...pivot[k])); return monde; });
      const entree = acc(temps, "SCALAR", 1, 0, true);
      for (const [, k, parent] of OS) {
        const T = new Float32Array(N * 3), R = new Float32Array(N * 4); let avant = null;
        images.forEach((w, i) => { const v = trs(parent === null ? w[k] : M.mul(inverse(w[parent]), w[k])); if (avant && v.r.reduce((a, x, j) => a + x * avant[j], 0) < 0) v.r = v.r.map(x => -x); avant = v.r; T.set(v.t, i * 3); R.set(v.r, i * 4); });
        [["translation", T, "VEC3", 3], ["rotation", R, "VEC4", 4]].forEach(([path, tab, type, d]) => anim.channels.push({ sampler: anim.samplers.push({ input: entree, output: acc(tab, type, d), interpolation: "LINEAR" }) - 1, target: { node: noeud[k], path } }));
      }
      J.animations.push(anim);
    }
    J.buffers[0].byteLength = taille;
    const texte = new TextEncoder().encode(JSON.stringify(J)), blanc = (4 - texte.length % 4) % 4, total = 28 + texte.length + blanc + taille, out = new Uint8Array(total), V = new DataView(out.buffer);
    [0x46546C67, 2, total, texte.length + blanc, 0x4E4F534A].forEach((v, i) => V.setUint32(i * 4, v, true));
    out.set(texte, 20); out.fill(32, 20 + texte.length, 20 + texte.length + blanc);
    let o = 20 + texte.length + blanc; V.setUint32(o, taille, true); V.setUint32(o + 4, 0x004E4942, true); o += 8;
    for (const m of morceaux) { out.set(m, o); o += m.byteLength; }
    return out;
  }

  return { LISTE, figurine, glb };
})();
