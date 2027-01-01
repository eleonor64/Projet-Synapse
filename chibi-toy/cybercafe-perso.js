/* ════ -aurore cybercafe- : les gens du café ════
   Des figurines chibi habillées pour leur rôle, leur outil accroché à l'os qui le porte. */
window.ChibiRoles = (() => {
  const { Sculpteur, M } = ChibiMoteur, PI = Math.PI;
  const TETE = 1, AVANT_D = 3, TORSE = 6, DECOR = 9;

  const base = (graine, plus) => ({ ...ChibiMix.tirage("cyber" + graine), back: "rien", objet: "", cuissardes: "", lunettes: "", hands: "doigts", cou: "", veste: "", noeuds: "", boutons: "", chaussettes: "", manches: "", ...plus });
  const ROLES = {
    gerant:     { nom: "Gérant (le joueur)", anim: "repos", cfg: () => base("gerant", { hat: "rien", hair: "court", genre: "homme", top: "hoodie", topCol: "#A0C2BC", topAcc: "#F6F1EA", bottom: "cargo", botCol: "#B4A3A6", expr: "clin" }) },
    client_1:   { nom: "Client au poste", anim: "joue", poste: 1, cfg: () => base("c1", { hat: "casque", hatMain: "#8F7D89", hatAcc: "#F2C9D2", expr: "blase" }) },
    client_2:   { nom: "Cliente au poste pro", anim: "joue", poste: 2, cfg: () => base("c2", { hat: "chat", expr: "kawaii" }) },
    client_3:   { nom: "Client débutant", anim: "joue", poste: 0, cfg: () => base("c3", { hat: "grenouille", expr: "surpris" }) },
    client_4:   { nom: "Client qui arrive", anim: "marche", cfg: () => base("c4", {}) },
    client_5:   { nom: "Client mécontent", anim: "colere", cfg: () => base("c5", { expr: "fache" }) },
    client_6:   { nom: "Cliente ravie", anim: "joie", cfg: () => base("c6", {}) },
    technicien: { nom: "Technicien", anim: "repos", outil: "tournevis", tete: "casquette", teinte: "#EDC09A", cfg: () => base("tech", { hat: "rien", hair: "queue", top: "combinaison", topCol: "#EDC09A", topAcc: "#8F7D89", botCol: "#EDC09A", lunettes: "#3A3640", expr: "mi_clos" }) },
    menage:     { nom: "Agent de nettoyage", anim: "balaie", outil: "balai", cfg: () => base("menage", { hat: "ruban", hatMain: "#C8DFCD", hair: "chignon", top: "bretelles", topCol: "#C8DFCD", topAcc: "#F6F1EA", expr: "joyeux" }) },
    cuisinier:  { nom: "Chef cuisinier", anim: "repos", tete: "toque", cfg: () => base("chef", { hat: "rien", hair: "court", genre: "homme", top: "tshirt", topCol: "#F6F1EA", topAcc: "#D99A97", bottom: "large", botCol: "#8F7D89", boutons: "#D99A97", expr: "joyeux" }) },
    videur:     { nom: "Videur", anim: "repos", cfg: () => base("videur", { hat: "rien", hair: "court", hairCol: "#5C4C50", genre: "homme", top: "tshirt", topCol: "#8B7987", topAcc: "#F2DCA4", bottom: "large", botCol: "#877684", lunettes: "#3A3640", expr: "blase", carrure: 1.3, taille: 1.08 }) },
    livreur:    { nom: "Livreur", anim: "porte", outil: "colis", tete: "casquette", teinte: "#A0C2BC", cfg: () => base("livreur", { hat: "rien", top: "tshirt", topCol: "#A0C2BC", topAcc: "#F6F1EA", bottom: "bermuda", botCol: "#B4A3A6", expr: "joyeux" }) },
    facteur:    { nom: "Facteur à vélo", anim: "pedale", outil: "sacoche", tete: "casquette", teinte: "#F2DCA4", cfg: () => base("facteur", { hat: "rien", hair: "court", hairCol: "#8A6450", genre: "homme", top: "tshirt", topCol: "#8FAAD0", topAcc: "#F2DCA4", boutons: "#F2DCA4", bottom: "bermuda", botCol: "#7C88AC", expr: "joyeux" }) },
    voleur:     { nom: "Voleur en fuite", anim: "course", outil: "clavier", cfg: () => base("voleur", { hat: "capuchon", hatMain: "#8F7D89", hatAcc: "#B4A3A6", top: "hoodie", topCol: "#8F7D89", topAcc: "#B4A3A6", bottom: "baggy", botCol: "#877684", expr: "surpris" }) },
    voyou:      { nom: "Voyou tagueur", anim: "repos", outil: "spray", tete: "casquette", teinte: "#B9A8C8", cfg: () => base("voyou", { hat: "rien", hair: "pics", genre: "homme", top: "oversize", topCol: "#B9A8C8", topAcc: "#F2C9D2", bottom: "baggy", expr: "fache" }) },
    videur_batte: { nom: "Riposte à la batte", anim: "frappe", outil: "batte", cfg: () => base("batte", { hat: "rien", hair: "ebouriffe", genre: "homme", top: "tshirt", topCol: "#E6A99C", topAcc: "#F6F1EA", bottom: "cargo", expr: "fache" }) },
    policier:   { nom: "Police en descente", anim: "marche", tete: "kepi", cfg: () => base("police", { hat: "rien", hair: "queue_basse", top: "tshirt", topCol: "#93A9C8", topAcc: "#F2DCA4", boutons: "#F2DCA4", bottom: "large", botCol: "#877684", expr: "blase" }) },
  };

  /* des volumes posés directement sur un os */
  function sur(os, f) {
    const S = new Sculpteur(); S.grain = .3; S.k = os;
    const pose = (x, y, z, rx = 0, ry = 0, rz = 0) => M.chaine(M.t(x, y, z), M.ry(ry), M.rx(rx), M.rz(rz));
    const cyl = (y0, y1, r0, r1, col, n = 10) => S.tour([[y1, .001, .001], [y1 - .001, r1, r1], [y0 + .001, r0, r0], [y0, .001, .001]], n, col, { o: { uni: 1 } });
    const bloc = (x, y, z, l, h, p, col) => S.boite(x, y + h / 2, z, l, h, p, col, { uni: 1 });
    f({ S, a: (p, g) => S.dans(pose(...p), g), cyl, bloc });
    return S;
  }

  /* accroche les outils (et le poste de travail) à la figurine ; vrai s'il y a un décor */
  function equipe(fig, cfg) {
    const R = ROLES[cfg.role], ajouts = [];
    if (!R) return false;
    const main = [0, -.36, 0];
    if (R.outil === "tournevis") ajouts.push(sur(AVANT_D, ({ a, cyl }) => a([...main, PI / 2], () => { cyl(-.08, .14, .055, .055, "#F2DCA4"); cyl(.14, .42, .024, .024, "#B9BCCB"); })));
    if (R.outil === "spray") ajouts.push(sur(AVANT_D, ({ a, cyl }) => a([...main, .2], () => { cyl(-.1, .26, .11, .11, "#F2C9D2"); cyl(.26, .33, .05, .05, "#C9C6D2"); })));
    if (R.outil === "batte") ajouts.push(sur(AVANT_D, ({ a, cyl }) => a([...main, PI / 2], () => { cyl(-.22, .25, .045, .045, "#8F7D89"); cyl(.25, 1.15, .045, .12, "#E3BE94"); })));
    if (R.outil === "balai") ajouts.push(sur(AVANT_D, ({ a, cyl, bloc }) => a([...main, .75], () => { cyl(-1.75, .45, .038, .038, "#E3BE94"); bloc(0, -1.88, 0, .6, .13, .2, "#E6A99C"); for (let i = 0; i < 9; i++) bloc(-.24 + i * .06, -2.12, 0, .045, .25, .1, "#F2DCA4"); })));
    if (R.outil === "clavier") ajouts.push(sur(AVANT_D, ({ a, bloc }) => a([...main, .3, 0, .3], () => { bloc(0, -.03, 0, .85, .07, .34, "#8F7D89"); for (let i = 0; i < 8; i++) bloc(-.35 + i * .1, .035, 0, .07, .035, .24, ["#F29BB2", "#F2DCA4", "#C8DFCD", "#7EA9E0"][i % 4]); })));
    if (R.outil === "colis") ajouts.push(sur(TORSE, ({ bloc }) => { const y = 1.62 + fig.corps; bloc(0, y, .82, .95, .68, .62, "#D3A676"); bloc(0, y + .675, .82, .17, .02, .63, "#E4BE8E"); bloc(-.2, y + .14, 1.135, .34, .2, .012, "#F6F1EA"); }));
    if (R.outil === "sacoche") ajouts.push(sur(TORSE, ({ a, bloc }) => { const y = 1.5 + fig.corps; bloc(-.72, y, .16, .26, .5, .56, "#C08A5C"); bloc(-.855, y + .28, .16, .03, .24, .58, "#A87450"); bloc(-.875, y + .34, .16, .012, .11, .18, "#F6F1EA"); a([-.04, y + .72, .5, 0, 0, -.9], () => bloc(0, -.04, 0, 1.25, .09, .05, "#A87450")); }));
    /* tablier et gilet, ajustés au buste (demi-largeur .36, devant et dos à .3) : ils vont des hanches aux épaules */
    const hanches = 1.76 + fig.corps, epaules = 2.5, buste = epaules - hanches;
    if (R.habit === "tablier") ajouts.push(sur(TORSE, ({ bloc }) => { const c = R.teinte; bloc(0, hanches - .58, .315, .66, .62, .035, c); bloc(0, hanches, .318, .72, .07, .045, c); bloc(0, hanches + .07, .3, .4, buste - .17, .03, c); for (const s of [-1, 1]) bloc(s * .17, epaules - .12, .29, .06, .16, .03, c); bloc(0, hanches - .36, .337, .34, .2, .012, "#F6F1EA"); bloc(-.1, epaules - .24, .322, .13, .08, .012, "#F2DCA4"); }));
    if (R.habit === "gilet") ajouts.push(sur(TORSE, ({ bloc }) => { const c = R.teinte; for (const s of [-1, 1]) { bloc(s * .24, hanches, .305, .2, buste, .035, c); bloc(s * .26, epaules - .02, 0, .17, .045, .64, c); bloc(s * .24, hanches + .14, .326, .205, .07, .012, "#F6F1EA"); } bloc(0, hanches, -.305, .68, buste, .035, c); bloc(0, hanches + .14, -.326, .69, .07, .012, "#F6F1EA"); }));
    const tenu = { carte: ({ bloc }) => { bloc(0, -.04, .05, .34, .03, .22, "#7EA9E0"); bloc(-.07, -.008, .05, .09, .012, .07, "#F2DCA4"); }, billets: ({ bloc }) => { for (let i = 0; i < 3; i++) bloc(i * .03, -.05 + i * .025, .07 - i * .02, .46, .018, .25, ["#A8D0A0", "#F2C9D2", "#B4D4EC"][i]); }, produit: ({ bloc }) => { bloc(0, -.22, .04, .3, .44, .18, "#F2B66C"); bloc(0, -.08, .135, .2, .14, .012, "#F6F1EA"); }, douchette: ({ bloc }) => { bloc(0, -.12, 0, .12, .3, .14, "#8F7D89"); bloc(0, .12, .1, .16, .16, .34, "#8F7D89"); bloc(0, .15, .275, .1, .09, .012, "#F29BB2"); } }[R.main];
    if (tenu) ajouts.push(sur(AVANT_D, g => g.a([0, -.36, 0], () => tenu(g))));
    if (R.tete) ajouts.push(sur(TETE, ({ S, cyl, bloc }) => {
      const y = 3.36;
      if (R.tete === "toque") { cyl(y, y + .34, .4, .4, "#F6F1EA", 12); S.boule(0, y + .5, 0, .52, .3, .52, "#F6F1EA", { n: 12, m: 7 }); }
      else {
        const col = R.tete === "kepi" ? "#93A9C8" : R.teinte;
        S.tour([[y + .36, .08, .08], [y + .3, .4, .4], [y + .12, .52, .52], [y - .02, .54, .54]], 12, col, { bouts: [1, 0], o: { uni: 1 } });
        bloc(0, y - .03, .62, .56, .06, .36, col);
        if (R.tete === "kepi") { cyl(y + .02, y + .13, .555, .555, "#8F7D89", 12); S.boule(0, y + .16, .53, .09, .1, .04, "#F2DCA4"); }
      }
    }));
    if (R.poste !== undefined && window.ChibiCafe) {
      /* le poste complet, devant la figurine : la chaise est sous elle */
      const q = ChibiCafe.batir(["poste_debutant", "poste_gamer", "poste_pro"][R.poste], { plat: true }), P = q.S;
      const ou = M.chaine(M.t(0, 0, 1.0), M.ry(PI)), S = new Sculpteur();
      for (let i = 0; i < P.os.length; i++) {
        const m = M.mul(ou, q.parties[P.os[i]].place ? M.mul(q.parties[P.os[i]].base, M.id()) : q.parties[P.os[i]].base);
        const p = M.point(m, P.pos.slice(i * 3, i * 3 + 3)), n = [0, 1, 2].map(j => m[j] * P.nor[i * 3] + m[4 + j] * P.nor[i * 3 + 1] + m[8 + j] * P.nor[i * 3 + 2]), l = Math.hypot(...n) || 1;
        S.pos.push(...p); S.col.push(...P.col.slice(i * 3, i * 3 + 3)); S.nor.push(...n.map(v => v / l)); S.uv.push(-1, -1); S.os.push(DECOR);
      }
      ajouts.push(S);
    }
    const F = fig.sculpture, jambe = Array.from(F.jambe);
    for (const S of ajouts) {
      if (S.os[0] !== DECOR) S.adoucir();
      for (const k of ["pos", "col", "nor", "uv", "os"]) for (const v of S[k]) F[k].push(v);
      for (let i = 0; i < S.os.length; i++) jambe.push(0, 0);
    }
    F.jambe = new Float32Array(jambe);
    return R.poste !== undefined;
  }

  const config = id => ({ ...ROLES[id].cfg(), nom: ROLES[id].nom, role: id, animation: ROLES[id].anim });
  return { ROLES, equipe, config };
})();
