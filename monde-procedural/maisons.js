/* ════ Maisons trapues ════
   D'après ref-objet/01 à 05 : toit épais qui déborde, tuiles posées une à une, colombages larges,
   cheminée en pierres empilées, volets, jardinières, mousse, auvents et petits objets au pied.
   Partagé par le Studio Assets et la Carte 3D. Façade tournée vers +z, posée en y = 0. */
window.Maisons = (() => {
  const TAU = Math.PI * 2;

  /* un style par région : les couleurs vont par listes, la graine choisit */
  const STYLES = {
    bocage: { mur: ["#F0E4CC", "#EBD9BC", "#E9E3D2"], toit: ["#B85A48", "#C4704A", "#8E5466"], bois: ["#7A5444", "#8C6650"], volet: ["#4F7F6A", "#557A9C", "#A85648"], pierre: "#C9C0B2", pente: 1.05, colombage: 1, mousse: .14, fleur: ["#F27BA8", "#F5DF4D", "#FAF9F6"] },
    med: { mur: ["#F2D29A", "#F6E3C4", "#EDBB86", "#F4EBDD"], toit: ["#C8623C", "#D07A48", "#B8543A"], bois: ["#8A6248"], volet: ["#4C7C60", "#3F7FA6", "#6A9A78"], pierre: "#D8CCB6", pente: .62, colombage: 0, mousse: 0, fleur: ["#F27BA8", "#D9484F", "#C97ADB"] },
    sakura: { mur: ["#F6EEE2", "#EFE4D8"], toit: ["#5C6488", "#4E5A72", "#6E5A80"], bois: ["#94433C", "#6E4A42"], volet: ["#A2473F", "#6E5A80"], pierre: "#C4BEBC", pente: .72, colombage: 1, mousse: .15, releve: .14, fleur: ["#FFB7D2", "#FAF9F6"] },
    alpin: { mur: ["#E8DCC8", "#D9C9B0"], toit: ["#6C5A62", "#7A4A44", "#55627A"], bois: ["#70503E", "#805C46"], volet: ["#A64C44", "#4A6E62"], pierre: "#B9B7BA", pente: .68, colombage: 1, mousse: 0, neige: 1, fleur: ["#E2545A", "#FAF9F6"] },
    gothique: { mur: ["#C9C0C8", "#B8B2BE", "#D4C8C0"], toit: ["#4C4A6C", "#3E5266", "#5A3F5E"], bois: ["#4E3A42", "#5C4448"], volet: ["#7A3A4A", "#3E5A62"], pierre: "#A7A2AE", pente: 1.35, colombage: 1, mousse: .12, fleur: ["#B98AE0", "#E06A78"] }
  };

  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const nuance = (c, k) => "#" + hx(c).map(v => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0")).join("");
  const pick = (r, a) => a[Math.floor(r() * a.length)];

  /* ── petits objets ── */
  const tonneau = (m, x, y, z, s = 1) => m.dans({ x, y, z, s }, q => {
    q.peint("#A06C4C", "bois", { e: 1.6 }).tour([[.13, 0], [.18, .11], [.195, .22], [.18, .33], [.13, .44]], 9);
    q.peint("#55525E", "metal").tour([[.19, .09], [.192, .13]], 9, { ferme: 0 }).tour([[.192, .31], [.19, .35]], 9, { ferme: 0 });
  });
  const caisse = (m, x, y, z, s = .32, ry = .25) => m.dans({ x, y, z, ry }, q => {
    q.peint("#C0925E", "bois", { e: 2 }).boite(0, 0, 0, s, s, s);
    q.peint("#7E5A44", "bois").boite(0, -.005, 0, s + .03, .05, s + .03).boite(0, s - .045, 0, s + .03, .05, s + .03);
  });
  const pot = (m, x, y, z, c, s = 1) => m.dans({ x, y, z, s }, q => {
    q.peint("#C06F4C", "uni").tour([[.07, 0], [.11, .13], [.12, .16]], 7);
    q.peint("#5C9660", "frondaison", { net: 1 }).boule(0, .22, 0, .12, .09, .12, 6);
    q.peint(c, "uni", { net: 1 });
    for (let i = 0; i < 4; i++) q.boule(Math.sin(i * 1.7) * .08, .27 + (i % 2) * .03, Math.cos(i * 1.7) * .08, .032, .028, .032, 5);
  });
  const buches = (m, x, z, ry = 0) => m.dans({ x, z, ry }, q => {
    [[-.13, .07], [0, .07], [.13, .07], [-.065, .18], [.065, .18], [0, .29]].forEach(([a, b]) => {
      q.peint("#8A6450", "ecorce").dans({ x: a, y: b, rx: Math.PI / 2 }, v => v.tour([[.062, -.19], [.062, .19]], 7));
      q.peint("#D9B488", "uni").boule(a, b, .19, .045, .045, .012, 7);
    });
  });
  const lierre = (m, x, y, z, n, s = .5, r = DS.hasard(7)) => {
    m.peint("#5E9A5E", "lierre", { net: 1 });
    for (let i = 0; i < 4; i++) m.carte([x + (r() - .5) * s * .5, y + i * s * .42, z + i * .004], [n[0] + (r() - .5) * .3, .15, n[2] + (r() - .5) * .3], s * (1.05 - i * .14), { spin: r() * TAU, o: [x - n[0], y, z - n[2]] });
  };

  /* fenêtre : vitre en retrait dans un encadrement, linteau, appui ; volets ouverts et jardinière au choix.
     Avec volets, elle occupe w/2 + .03 + .42 w de part et d'autre de son centre : à vérifier près d'une porte. */
  const fenetre = (m, st, x, y, z, ry, { w = .3, h = .34, bois, volet, fleur, rond } = {}) => m.dans({ x, y, z, ry }, q => {
    const bas = -h / 2;
    q.peint("#FFD98A", "lueur").boite(0, bas, .012, w, h, .02);
    q.peint(bois, "bois", { e: 2 });
    [-1, 1].forEach(s => q.boite(s * (w / 2 + .02), bas - .02, .035, .045, h + .04, .07));
    q.boite(0, h / 2, .035, w + .085, .045, .07).boite(0, bas - .035, .035, w + .085, .035, .07);
    q.boite(0, bas, .03, .022, h, .014).boite(0, h * .12, .03, w, .022, .014);
    if (rond) q.boite(0, h / 2 + .045, .045, w * .7, .05, .07);
    q.peint(st.pierre, "pierre").boite(0, bas - .085, .055, w + .12, .05, .12);
    if (volet) [-1, 1].forEach(s => q.dans({ x: s * (w / 2 + .03), z: .06, ry: s * -.2 }, v => {
      v.peint(volet, "bois", { e: 2.4 }).boite(s * w * .21, bas - .015, 0, w * .4, h + .03, .028);
      v.peint(nuance(volet, .68), "uni");
      [-.28, .24].forEach(k => v.boite(s * w * .21, h * k, .018, w * .4, .028, .01));
    }));
    if (fleur) {
      q.peint("#8E5A3E", "bois").boite(0, bas - .18, .1, w + .08, .085, .11);
      q.peint("#5C9660", "frondaison", { net: 1 });
      for (let i = -2; i <= 2; i++) q.boule(i * w * .22, bas - .08, .1, .06, .045, .055, 5);
      q.peint(fleur, "uni", { net: 1 });
      for (let i = -2; i <= 2; i++) q.boule(i * w * .22 + .02, bas - .048 + (i & 1) * .018, .132, .03, .027, .03, 5);
    }
  });

  const porte = (m, st, x, y, z, { bois, volet, ry = 0 }) => m.dans({ x, y, z, ry }, q => {
    q.peint(st.pierre, "pierre").boite(0, 0, .18, .72, .09, .34).boite(0, -.08, .34, .86, .09, .26);
    q.peint(bois, "bois", { e: 2 }).boite(0, .09, .01, .54, .7, .08);
    q.peint(volet, "bois", { e: 2 }).boite(0, .09, .045, .4, .62, .05);
    q.peint(nuance(volet, .72), "uni").boite(0, .22, .072, .4, .04, .012).boite(0, .52, .072, .4, .04, .012);
    q.peint("#F2D46B", "metal").boule(.12, .39, .085, .035);
  });

  /* toit à deux pans, faîtage selon z : lambris, puis rangs de tuiles qui se recouvrent */
  const toit = (m, st, r, { y, w, d, h, col, bois, pignon, ov = .26, ovz = .2 }) => {
    const hw = w / 2, th = Math.atan2(h, hw), ex = hw + ov, L = ex / Math.cos(th), D = d + ovz * 2, releve = st.releve || 0;
    m.plancher = .72;
    m.peint(pignon, "papier").plaque([[-hw, y - .02], [hw, y - .02], [0, y + h - .02]], -d / 2 + .03, d / 2 - .03);
    m.plancher = 0;
    const rang = Math.max(3, Math.round(L / .2)), lr = L / rang, nb = Math.max(3, Math.round(D / .21)), lt = D / nb;
    [0, Math.PI].forEach(ry => m.dans({ y: y + h, ry }, c => c.dans({ rz: -th }, q => {
      q.peint(nuance(col, .58), "uni").boite(L / 2, -.075, 0, L + .02, .07, D - .04);
      for (let i = 0; i < rang; i++) {
        const s = L - (i + .5) * lr, dec = (i % 2) * lt / 2, leve = i === 0 ? releve : i === 1 ? releve * .35 : 0;
        for (let j = -1; j <= nb; j++) {
          let z0 = -D / 2 + j * lt + dec, z1 = z0 + lt - .018;
          z0 = Math.max(z0, -D / 2); z1 = Math.min(z1, D / 2);
          if (z1 - z0 < .05) continue;
          const moussu = r() < st.mousse * (i < 2 ? .9 : .25), neige = st.neige && (i > 1 || r() < .25);
          q.peint(neige ? "#F4F7FF" : moussu ? nuance("#8C9452", .9 + r() * .2) : nuance(col, .88 + r() * .26), "uni")
            .dans({ x: s, y: .012 + leve + (neige ? .03 : 0), z: (z0 + z1) / 2, rz: .1 + leve * 2.2 }, t => t.boite(0, 0, 0, lr * 1.3, neige ? .085 : .048 + r() * .014, z1 - z0));
        }
      }
      /* planches de rive */
      q.peint(bois, "bois", { e: 2 }).boite(L / 2, -.085, D / 2, L + .05, .14, .075).boite(L / 2, -.085, -D / 2, L + .05, .14, .075);
    })));
    /* faîtière : tuiles rondes ou bourrelet de neige */
    const n = Math.round(D / .24);
    for (let i = 0; i < n; i++) {
      m.peint(st.neige ? "#F4F7FF" : nuance(col, .8 + (i % 2) * .18), "uni").dans({ y: y + h + .045, z: -D / 2 + (i + .5) * D / n, rx: Math.PI / 2 }, q => q.tour([[.085, -D / n * .52], [.07, D / n * .52]], 7));
    }
    [-1, 1].forEach(s => m.peint(bois, "bois").boite(0, y + h - .02, s * (D / 2 + .01), .12, .2, .1));
  };

  const cheminee = (m, st, r, x, y0, z, haut) => {
    const n = Math.round(haut / .13);
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? .28 : .31;
      m.peint(nuance(st.pierre, .84 + r() * .22), "pierre").dans({ x: x + (r() - .5) * .02, y: y0 + i * haut / n, z: z + (r() - .5) * .02, ry: (r() - .5) * .16 }, q => q.boite(0, 0, 0, s, haut / n - .012, s, { r: .008 }));
    }
    m.peint(nuance(st.pierre, .7), "pierre").boite(x, y0 + haut, z, .4, .08, .4, { r: .02 });
    m.peint("#B8624A", "uni").dans({ x, y: y0 + haut + .08, z }, q => q.tour([[.08, 0], [.065, .14], [.085, .17]], 7));
    m.fumee = [x, y0 + haut + .3, z];
  };

  /* colombages d'une façade de largeur w, à la profondeur z */
  const colombages = (m, bois, w, y, h, z, ry) => m.dans({ ry }, q => {
    q.peint(bois, "bois", { e: 2 });
    [-w / 2, -w / 6, w / 6, w / 2].forEach(x => q.boite(x, y, z, .075, h, .05));
    [-1, 1].forEach(s => q.dans({ x: s * w * .333, y: y + h / 2, z, rz: s * Math.atan2(w / 3, h) }, v => v.boite(0, -h * .56, 0, .06, h * 1.12, .045)));
  });

  const auvent = (m, x, y, z, w, a, b) => m.dans({ x, y, z }, q => {
    const n = Math.round(w / .14);
    for (let i = 0; i < n; i++) {
      const c = i % 2 ? a : b, xx = -w / 2 + (i + .5) * w / n;
      q.peint(c, "toile").dans({ x: xx, rx: .42 }, t => t.boite(0, 0, .2, w / n + .002, .035, .42));
      q.peint(c, "toile").boite(xx, -.23, .385, w / n - .012, .09, .03);
    }
    [-1, 1].forEach(s => q.peint("#6E5040", "bois").boite(s * (w / 2 - .02), -y, .36, .055, y - .14, .055));
  });

  /* ── la maison ── type : chaumiere, haute, longue, echoppe ── */
  function maison(m, seed, style = "bocage", type) {
    const r = DS.hasard(seed * 31 + 5), st = STYLES[style] || STYLES.bocage;
    type = type || ["chaumiere", "haute", "longue", "echoppe"][Math.floor(r() * 4)];
    const mur = pick(r, st.mur), bois = pick(r, st.bois), col = pick(r, st.toit), volet = pick(r, st.volet), fl = pick(r, st.fleur);
    const haute = type === "haute", longue = type === "longue";
    const w = longue ? 2.15 : haute ? 1.35 : 1.6, d = longue ? 1.3 : haute ? 1.35 : 1.45;
    const h1 = longue ? 1 : .82, h2 = type === "chaumiere" || longue ? 0 : haute ? 1.02 : .72, h = h1 + h2;
    const rh = (longue ? d : w) / 2 * st.pente * (longue ? 1.15 : 1.08);
    const pierreRdc = style === "gothique" || (style === "alpin") || (h2 && r() < .45);

    /* soubassement en gros moellons */
    m.peint(nuance(st.pierre, .82), "blocs", { e: 2 }).boite(0, -.3, 0, w + .16, .46, d + .16, { r: .03 });
    for (let i = 0; i < 12; i++) {
      const face = i % 4, t = (r() - .5) * (face < 2 ? w : d);
      m.peint(nuance(st.pierre, .9 + r() * .2), "pierre").boite(face < 2 ? t : (face === 2 ? -1 : 1) * (w / 2 + .09), -.02 + r() * .06, face < 2 ? (face ? -1 : 1) * (d / 2 + .09) : t, .2 + r() * .1, .1 + r() * .05, .2, { r: .03 });
    }
    /* murs : ils gardent leur couleur sous l'avancée du toit */
    m.plancher = .72;
    m.peint(pierreRdc ? st.pierre : mur, pierreRdc ? "blocs" : "papier", { e: pierreRdc ? 1.8 : 1 }).boite(0, .14, 0, w, h1, d);
    const ow = h2 ? w + .14 : w, od = h2 ? d + .14 : d;
    if (h2) {
      m.peint(mur, "papier").boite(0, .14 + h1, 0, ow, h2, od);
      m.peint(bois, "bois", { e: 2 }).boite(0, .14 + h1 - .06, 0, ow + .05, .11, od + .05);
      for (let i = -2; i <= 2; i++) [-1, 1].forEach(s => m.boite(i * ow * .22, .14 + h1 - .17, s * (d / 2 + .04), .09, .12, .11));
    }
    m.plancher = 0;
    /* poteaux d'angle et sablière */
    m.peint(bois, "bois", { e: 2 });
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
      if (!pierreRdc) m.boite(sx * w / 2, .14, sz * d / 2, .11, h1, .11);
      if (h2) m.boite(sx * ow / 2, .14 + h1, sz * od / 2, .11, h2, .11);
    }));
    m.boite(0, .14 + h - .07, 0, ow + .06, .09, od + .06);
    if (st.colombage) {
      const y = h2 ? .14 + h1 + .02 : .14, hh = (h2 || h1) - .08, ww = ow;
      [Math.PI / 2, -Math.PI / 2].forEach(ry => colombages(m, bois, od, y, hh, ww / 2 + .005, ry));
      colombages(m, bois, ow, y, hh, od / 2 + .005, Math.PI);
    }

    if (longue) m.dans({ ry: Math.PI / 2 }, q => toit(q, st, r, { y: .14 + h, w: od, d: ow, h: rh, col, bois, pignon: mur, ov: .16, ovz: .16 }));
    else toit(m, st, r, { y: .14 + h, w: ow, d: od, h: rh, col, bois, pignon: mur });

    /* porte et fenêtres sur les quatre faces */
    const px = longue ? -w * .22 : type === "echoppe" ? -w * .24 : 0;
    porte(m, st, px, .08, d / 2, { bois, volet });
    const F = { bois, volet, rond: !st.colombage };
    if (type === "echoppe") {
      fenetre(m, st, w * .2, .62, d / 2, 0, { w: .52, h: .36, bois, rond: true });
      auvent(m, w * .2, 1.02, d / 2, .82, pick(r, ["#C8504A", "#4C7FA0", "#5E9A6E"]), "#F6EFE0");
      m.peint("#A87650", "bois").boite(w * .2, .14, d / 2 + .24, .68, .22, .26);
      for (let i = 0; i < 9; i++) m.peint(pick(r, ["#E0624A", "#F0B440", "#8FB84C", "#B86AA0"]), "uni").boule(w * .2 - .26 + (i % 5) * .13, .4 + (i > 4 ? .05 : 0), d / 2 + .2 + (i > 4 ? .08 : 0), .058, .052, .058, 6);
    } else if (!longue) {
      [-1, 1].forEach(s => fenetre(m, st, s * (haute ? .45 : .52), .64, d / 2, 0, { ...F, w: haute ? .2 : .22, h: .3, volet: haute ? null : volet, fleur: s > 0 ? fl : null }));
    } else {
      [.1, .34].forEach(k => fenetre(m, st, w * k, .64, d / 2, 0, { ...F, w: .24, h: .3, fleur: fl }));
    }
    if (h2) [-1, 1].forEach(s => fenetre(m, st, s * ow * .24, .14 + h1 + h2 * (haute ? .62 : .5), od / 2, 0, { ...F, w: .24, h: .32, fleur: fl }));
    [-1, 1].forEach(s => {
      fenetre(m, st, s * w / 2, .66, 0, s * Math.PI / 2, { ...F, fleur: r() < .5 ? fl : null });
      if (h2) fenetre(m, st, s * ow / 2, .14 + h1 + h2 * .5, 0, s * Math.PI / 2, F);
    });
    fenetre(m, st, 0, h2 ? .14 + h1 + h2 * .5 : .66, -od / 2, Math.PI, F);
    if (!longue) fenetre(m, st, 0, .14 + h + rh * .34, od / 2 - .02, 0, { w: .18, h: .2, bois });
    else {
      /* lucarne sur le long pan */
      m.plancher = .72;
      m.peint(mur, "papier").boite(w * .18, .14 + h + rh * .08, d * .3, .42, .36, .3);
      m.plancher = 0;
      m.dans({ x: w * .18, z: d * .3, ry: 0 }, q => toit(q, st, r, { y: .14 + h + rh * .08 + .36, w: .42, d: .34, h: .2, col, bois, pignon: mur, ov: .07, ovz: .06 }));
      fenetre(m, st, w * .18, .14 + h + rh * .08 + .2, d * .3 + .16, 0, { w: .2, h: .2, bois });
    }

    /* cheminée le long d'un pignon */
    const cs = r() < .5 ? -1 : 1;
    cheminee(m, st, r, cs * w * .34, .14 + h + rh * .12, -d * .2, rh * (longue ? 1.05 : .95) + .18);

    /* objets au pied, mousse, lierre */
    const c2 = -cs;
    if (r() < .75) tonneau(m, c2 * (w / 2 + .24), 0, d * .28, .9);
    if (r() < .55) caisse(m, c2 * (w / 2 + .25), 0, -.12, .3, r());
    if (r() < .55) buches(m, -c2 * (w / 2 + .24), -d * .16, Math.PI / 2);
    pot(m, px + .44, 0, d / 2 + .26, fl);
    if (r() < .6) pot(m, px - .42, 0, d / 2 + .2, pick(r, st.fleur), .75);
    if (r() < .5 && style !== "alpin") lierre(m, c2 * w * .46, .22, d / 2 + .045, [0, 0, 1], .46, r);
    m.emprise = [Math.max(ow + .52, w + .9), od + .7];
    return m;
  }

  return { STYLES, maison, toit, fenetre, porte, cheminee, tonneau, caisse, pot, buches, lierre, auvent, nuance };
})();
