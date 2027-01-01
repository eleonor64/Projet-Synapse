/* ════ -aurore- : meubles, intérieurs, nouvelles maisons et boutiques ════ */
(() => {
  const { TAU, pick, rng, nuance, ajoute, sol, paves, barre } = Aurore;
  const BOIS = ["#A87850", "#C89C6C", "#8A6050", "#E0C8A4", "#F0E8DC"];
  const TISSU = ["#C8606C", "#5C8CB4", "#6CA888", "#E0A850", "#9C7CB8", "#E89CAC", "#48607C"];

  /* ── les meubles : posés en (0, 0, 0), la face vers +z ── */
  const pieds = (m, c, w, d, h, e = .04) => { m.peint(c, "bois", { e: 2 }); [-1, 1].forEach(a => [-1, 1].forEach(b => m.boite(a * (w / 2 - e), 0, b * (d / 2 - e), e * 1.4, h, e * 1.4))); };
  const livres = (m, r, x, y, z, long) => { for (let u = 0; u < long - .04;) { const e = rng(r, .025, .05), h = rng(r, .12, .18); m.peint(pick(r, TISSU), "uni").boite(x + u + e / 2, y, z, e * .86, h, .13); u += e; } };
  const plante = (m, r, x, y, z, k = 1) => m.dans({ x, y, z, s: k }, q => {
    q.peint(pick(r, ["#C06F4C", "#F0E8DC", "#5C8CB4"]), "uni").tour([[.07, 0], [.1, .14], [.11, .16]], 9);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, h = .22 + (i % 3) * .08; q.peint("#5C9660", "uni").membre([[0, .14, 0, .008], [Math.sin(a) * .06, h, Math.cos(a) * .06, .006]], 4); q.peint(i % 2 ? "#6CAC68" : "#4C8C5C", "uni").boule(Math.sin(a) * .09, h + .02, Math.cos(a) * .09, .065, .022, .045, 6); }
  });
  const tapis = (m, r, x, z, w, d) => { const c = pick(r, TISSU); m.peint(c, "toile", { e: 2 }).boite(x, .002, z, w, .014, d); m.peint("#F8EEDC", "toile", { e: 2 }).boite(x, .004, z, w * .82, .014, d * .78); m.peint(nuance(c, 1.15), "toile", { e: 2 }).boite(x, .006, z, w * .6, .014, d * .52); };
  const lampe = (m, r, x, y, z, h = .9) => { m.peint("#6C6070", "metal").dans({ x, y, z }, q => q.tour([[.09, 0], [.02, .03], [.016, h]], 8)); m.peint(pick(r, ["#FFE9A8", "#FFD8B0", "#FFF4D0"]), "lueur").dans({ x, y: y + h - .04, z }, q => q.tour([[.14, 0], [.08, .18]], 10)); };
  const lit = (m, r, c = pick(r, TISSU), bois = pick(r, BOIS)) => {
    pieds(m, bois, .64, .98, .14);
    m.peint(bois, "bois", { e: 2 }).boite(0, .1, 0, .66, .1, 1.0).boite(0, .1, -.5, .72, .52, .06).boite(0, .1, .5, .7, .26, .05);
    m.peint("#F8F4EC", "toile", { e: 2 }).boite(0, .2, 0, .6, .11, .94, { r: .015 });
    m.peint(c, "toile", { e: 1.6 }).boite(0, .24, .14, .645, .09, .66, { r: .012 });
    m.peint(nuance(c, 1.24), "toile").boite(0, .325, -.16, .65, .024, .13);
    m.peint("#FFFFFF", "uni").boule(0, .34, -.34, .2, .06, .11, 9);
  };
  const chevet = (m, r, bois = pick(r, BOIS)) => { pieds(m, bois, .28, .24, .08, .025); m.peint(bois, "bois", { e: 2 }).boite(0, .07, 0, .28, .24, .24); m.peint("#E8D090", "metal").boule(0, .2, .125, .018, .018, .012, 6); lampe(m, r, 0, .31, 0, .26); };
  const canape = (m, r, c = pick(r, TISSU)) => {
    pieds(m, "#7C5444", .96, .46, .07);
    m.peint(c, "toile", { e: 1.8 }).boite(0, .06, 0, .98, .15, .48).boite(0, .2, -.19, .98, .34, .13, { r: .02, rz: .01 });
    [-1, 1].forEach(s => { m.peint(nuance(c, .9), "toile").boite(s * .47, .19, .02, .13, .18, .46, { r: .015 }); m.peint(nuance(c, 1.12), "toile").boite(s * .2, .21, .045, .39, .09, .36, { r: .025 }).boite(s * .2, .29, -.11, .36, .2, .09, { r: .03 }); });
    m.peint(pick(r, TISSU), "toile", { e: 3 }).dans({ x: -.3, y: .38, z: -.02, rz: .35 }, q => q.boite(0, -.08, 0, .17, .16, .07, { r: .02 }));
  };
  const fauteuil = (m, r, c = pick(r, TISSU)) => {
    pieds(m, "#7C5444", .52, .46, .08);
    m.peint(c, "toile", { e: 1.8 }).boite(0, .07, 0, .54, .15, .48).boite(0, .2, -.19, .5, .42, .13, { r: .05 });
    [-1, 1].forEach(s => m.peint(nuance(c, .9), "toile").boite(s * .23, .2, .02, .11, .18, .46, { r: .015 }));
    m.peint(nuance(c, 1.14), "toile").boite(0, .22, .04, .35, .08, .36, { r: .03 });
  };
  const chaise = (m, r, bois = pick(r, BOIS)) => { pieds(m, bois, .25, .25, .22, .02); m.peint(bois, "bois", { e: 2 }).boite(0, .21, 0, .27, .04, .27); [-1, 1].forEach(s => m.boite(s * .11, .25, -.115, .035, .3, .035)); m.boite(0, .46, -.115, .26, .09, .03).boite(0, .36, -.115, .24, .035, .022); };
  const table = (m, r, w = .66, d = .46, bois = pick(r, BOIS)) => {
    pieds(m, bois, w, d, .36, .03); m.peint(bois, "bois", { e: 2 }).boite(0, .36, 0, w + .04, .05, d + .04);
    m.peint("#F8F4EC", "uni"); [-.18, .18].forEach(x => m.dans({ x, y: .41, z: .06 }, q => q.tour([[.05, 0], [.085, .016]], 10)));
    m.peint(pick(r, TISSU), "uni").dans({ y: .41, z: -.06 }, q => q.tour([[.035, 0], [.06, .07], [.03, .12]], 9));
    for (let i = 0; i < 4; i++) { const a = i * 1.7; m.peint(pick(r, ["#F27BA8", "#F5DF4D", "#F8F4EC"]), "uni").boule(Math.sin(a) * .05, .56 + (i % 2) * .03, -.06 + Math.cos(a) * .04, .035, .03, .035, 6); }
  };
  const table_basse = (m, r, bois = pick(r, BOIS)) => { pieds(m, bois, .52, .32, .15, .025); m.peint(bois, "bois", { e: 2 }).boite(0, .15, 0, .56, .04, .36); livres(m, r, -.2, .19, 0, .16); m.peint(pick(r, TISSU), "uni").dans({ x: .13, y: .19 }, q => q.tour([[.035, 0], [.04, .07]], 9)); };
  const bibliotheque = (m, r, bois = pick(r, BOIS)) => {
    m.peint(bois, "bois", { e: 2 }).boite(0, 0, -.1, .62, 1.06, .03); [-1, 1].forEach(s => m.boite(s * .31, 0, 0, .04, 1.08, .24));
    for (let j = 0; j < 4; j++) { m.peint(bois, "bois", { e: 2 }).boite(0, .04 + j * .33, 0, .62, .035, .23); if (j < 3) { if (r() < .35) { livres(m, r, -.28, .075 + j * .33, -.01, .3); plante(m, r, .16, .075 + j * .33, 0, .55); } else livres(m, r, -.28, .075 + j * .33, -.01, .56); } }
    plante(m, r, .14, 1.07, 0, .6);
  };
  const armoire = (m, r, bois = pick(r, BOIS)) => {
    pieds(m, bois, .66, .34, .08); m.peint(bois, "bois", { e: 2 }).boite(0, .07, 0, .66, .98, .34).boite(0, 1.05, 0, .74, .07, .4);
    m.peint(nuance(bois, 1.14), "bois", { e: 2 }); [-1, 1].forEach(s => m.boite(s * .16, .13, .175, .29, .86, .02));
    m.peint("#E8D090", "metal"); [-1, 1].forEach(s => m.boule(s * .04, .58, .195, .018, .045, .018, 6));
  };
  const commode = (m, r, bois = pick(r, BOIS)) => { pieds(m, bois, .6, .3, .07); m.peint(bois, "bois", { e: 2 }).boite(0, .06, 0, .6, .44, .3).boite(0, .5, 0, .65, .04, .34); for (let j = 0; j < 3; j++) { m.peint(nuance(bois, 1.15), "bois").boite(0, .09 + j * .135, .155, .54, .115, .014); m.peint("#E8D090", "metal").boule(0, .148 + j * .135, .17, .022, .016, .012, 6); } plante(m, r, .18, .54, 0, .55); m.peint("#E8D090", "metal").dans({ x: -.14, y: .68, z: -.08 }, q => Aurore.anneau(q, 0, 0, 0, .11, .018, 14, 4)); m.peint("#BCE0F0", "verre").boule(-.14, .68, -.085, .1, .1, .008, 12); };
  const cuisine = (m, r, c = pick(r, ["#8CB4A4", "#E8B4A4", "#94A8CC", "#F0E0B0", "#F0ECE4"])) => {
    m.peint("#6C5C68", "uni").boite(0, 0, -.02, 1.26, .05, .36); m.peint(c, "bois", { e: 2 }).boite(0, .05, 0, 1.3, .38, .4); m.peint("#E8E0D4", "marbre").boite(0, .43, .01, 1.34, .045, .44);
    for (let i = -2; i <= 1; i++) { const x = i * .31 + .16; m.peint(nuance(c, 1.15), "uni").boite(x, .09, .205, .27, .3, .012); m.peint("#C8CCD8", "metal").boite(x, .34, .218, .11, .018, .012); }
    m.peint("#2C2834", "uni").boite(-.4, .475, 0, .34, .012, .3); m.peint("#E0603C", "lueur"); [-.48, -.32].forEach(x => m.dans({ x, y: .488 }, q => q.tour([[.055, 0], [.045, .004]], 10)));
    m.peint("#C8484C", "metal").dans({ x: -.48, y: .49 }, q => q.tour([[.07, 0], [.08, .08], [.02, .11]], 10));
    m.peint("#C8CCD8", "metal").boite(.3, .475, 0, .3, .012, .26); m.peint("#7C8494", "metal").boite(.3, .476, 0, .24, .014, .2); barre(m.peint("#C8CCD8", "metal"), [.3, .48, -.14], [.3, .62, -.13], .016); barre(m, [.3, .62, -.13], [.3, .6, -.02], .014);
    m.peint("#F8F4EC", "carreau", { e: 3 }).boite(0, .48, -.2, 1.3, .34, .025);
    m.peint(c, "bois", { e: 2 }).boite(.34, .86, -.1, .58, .34, .2); m.peint("#BCE0F0", "verre"); [.2, .48].forEach(x => m.boite(x, .9, .005, .22, .26, .012));
    m.peint("#C89C6C", "bois").boite(-.34, .9, -.14, .54, .03, .14); for (let i = 0; i < 4; i++) m.peint(pick(r, TISSU), "verre").dans({ x: -.54 + i * .13, y: .93, z: -.14 }, q => q.tour([[.038, 0], [.04, .09], [.028, .11]], 9));
  };
  const frigo = (m, r, c = pick(r, ["#F4F0E8", "#8CD0C4", "#F4B4C0", "#D8484C"])) => { m.peint("#6C5C68", "uni").boite(0, 0, 0, .38, .04, .34); m.peint(c, "metal").boite(0, .04, 0, .42, .94, .38, { r: .012 }); m.peint(nuance(c, .7), "uni").boite(0, .62, .188, .4, .012, .01); m.peint("#C8CCD8", "metal").boite(.14, .68, .2, .03, .2, .025).boite(.14, .36, .2, .03, .2, .025); for (let i = 0; i < 3; i++) m.peint(pick(r, TISSU), "uni").boite(-.1 + i * .06, .76 + (i % 2) * .07, .195, .045, .045, .01); };
  const bureau = (m, r, bois = pick(r, BOIS)) => { pieds(m, bois, .7, .36, .36, .025); m.peint(bois, "bois", { e: 2 }).boite(0, .36, 0, .74, .04, .4).boite(.22, .14, 0, .24, .22, .36); m.peint("#2C2834", "metal").boite(-.08, .4, -.08, .16, .02, .1).boite(-.08, .4, -.1, .03, .12, .02).boite(-.08, .5, -.1, .34, .22, .025); m.peint("#9CD8F0", "lueur").boite(-.08, .515, -.085, .31, .19, .006); m.peint("#E8E4EC", "uni").boite(-.1, .4, .08, .24, .016, .09); m.peint(pick(r, TISSU), "uni").dans({ x: .26, y: .4, z: .05 }, q => q.tour([[.03, 0], [.034, .07]], 9)); lampe(m, r, .28, .4, -.11, .24); };
  const baignoire = (m, r) => {
    m.peint("#E8D090", "metal"); [-1, 1].forEach(a => [-1, 1].forEach(b => m.boule(a * .32, .05, b * .16, .04, .055, .04, 7)));
    m.peint("#F8F8FC", "uni").loft([[.08, .38, .2], [.2, .46, .25], [.36, .49, .27], [.39, .44, .22], [.3, .4, .19]], 16, { ferme: 0 });
    m.peint("#A4E0EC", "eau").loft([[.31, .405, .192], [.312, 0, 0]], 16, { plan: 1 });
    m.peint("#FFFFFF", "uni"); for (let i = 0; i < 14; i++) m.boule(rng(r, -.32, .34), .33 + r() * .03, rng(r, -.13, .13), rng(r, .04, .08), .04, .05, 7);
    m.peint("#F8D040", "uni").boule(.2, .39, .08, .055, .045, .045, 8).boule(.23, .45, .08, .033, .033, .033, 7); m.peint("#F08830", "uni").boule(.265, .445, .08, .02, .012, .016, 5);
    barre(m.peint("#E8D090", "metal"), [-.44, .36, 0], [-.44, .56, 0], .018); barre(m, [-.44, .56, 0], [-.34, .54, 0], .016);
  };
  const lavabo = (m, r) => { const c = pick(r, BOIS); m.peint(c, "bois", { e: 2 }).boite(0, 0, 0, .44, .36, .28); m.peint("#F8F8FC", "uni").boite(0, .36, .01, .5, .07, .32, { r: -.012 }); barre(m.peint("#C8CCD8", "metal"), [0, .43, -.1], [0, .54, -.08], .014); barre(m, [0, .54, -.08], [0, .52, -.01], .012); m.peint(c, "bois").boite(0, .6, -.14, .36, .46, .025); m.peint("#BCE0F0", "verre").boite(0, .63, -.125, .3, .4, .012); m.peint(pick(r, TISSU), "verre").dans({ x: .16, y: .43, z: .05 }, q => q.tour([[.028, 0], [.03, .07], [.01, .1]], 8)); };
  const toilettes = m => { m.peint("#F8F8FC", "uni").tour([[.08, 0], [.07, .12], [.12, .22], [.125, .25]], 12).boite(0, .14, -.16, .26, .34, .1).boite(0, .48, -.16, .28, .035, .12); m.boule(0, .26, .01, .125, .02, .14, 12); m.peint("#C8CCD8", "metal").boule(.06, .525, -.16, .02, .012, .02, 6); };
  const cheminee_salon = (m, r) => {
    const c = pick(r, ["#B8624A", "#ABA398", "#D8CCB6"]);
    m.peint(c, "brique", { e: 2.4 }).boite(-.29, 0, 0, .18, .5, .28).boite(.29, 0, 0, .18, .5, .28).boite(0, .34, 0, .42, .16, .28).boite(0, .54, -.04, .4, .7, .2);
    m.peint("#2C2428", "uni").boite(0, 0, -.1, .42, .34, .04);
    m.peint("#A87850", "bois", { e: 2 }).boite(0, .5, .02, .86, .05, .36); m.peint(c, "pierre").boite(0, 0, .2, .8, .03, .16);
    m.peint("#6E5040", "ecorce"); barre(m, [-.16, .06, .02], [.16, .06, .06], .035); barre(m, [-.14, .06, .08], [.14, .07, -.02], .032);
    [["#F06030", .22, 0], ["#F8A030", .17, -.07], ["#FFE060", .12, .05]].forEach(([k, h, x]) => m.peint(k, "lueur").loft([[.08, .06, .04, x, .03], [.08 + h * .4, .045, .03, x + .01, .03], [.08 + h, 0, 0, x - .01, .03]], 6, { vif: 1 }));
    plante(m, r, -.3, .55, .04, .55); m.peint("#E8D090", "metal").boite(.24, .55, .04, .12, .15, .02); m.peint("#9CC8E4", "uni").boite(.24, .565, .052, .09, .12, .006);
  };

  /* un meuble seul sur son petit socle */
  const seul = (f, w, d = w * .8) => (m, seed) => { const r = DS.hasard(seed); sol(m, w, d, { c: "#E4D8C4", t: "bois", bord: "#A8907C" }); f(m, r); m.emprise = [w * 1.8, d * 1.8]; };
  ajoute("meubles", "Meubles -aurore-", [
    ["lit", "Lit douillet", seul(lit, .72)], ["canape", "Canapé", seul(canape, .72, .52)], ["fauteuil", "Fauteuil", seul(fauteuil, .48)], ["chaise", "Chaise", seul(chaise, .3)],
    ["table", "Table dressée", seul((m, r) => { table(m, r); [-1, 1].forEach(s => m.dans({ x: s * .48, ry: -s * Math.PI / 2 }, q => chaise(q, r))); }, .82, .52)],
    ["table_basse", "Table basse", seul(table_basse, .45, .36)], ["bibliotheque", "Bibliothèque garnie", seul(bibliotheque, .5, .36)], ["armoire", "Armoire", seul(armoire, .52, .4)],
    ["commode", "Commode et miroir", seul(commode, .48, .36)], ["chevet", "Chevet et lampe", seul(chevet, .3)], ["bureau", "Bureau", seul((m, r) => { bureau(m, r); m.dans({ x: -.08, z: .34, ry: Math.PI }, q => chaise(q, r)); }, .56, .52)],
    ["cuisine", "Cuisine équipée", seul(cuisine, .88, .45)], ["frigo", "Réfrigérateur", seul(frigo, .38)], ["baignoire", "Baignoire mousseuse", seul(baignoire, .66, .46)],
    ["lavabo", "Lavabo et miroir", seul(lavabo, .42)], ["cheminee", "Cheminée de salon", seul(cheminee_salon, .6, .45)],
    ["lampadaire", "Lampadaire et plante", seul((m, r) => { lampe(m, r, -.1, 0, 0, .95); plante(m, r, .18, 0, .06, 1.2); }, .42)]
  ]);

  /* ── les intérieurs : une pièce ouverte, deux murs ── */
  const pose = (m, f, x, z, ry, r, ...a) => m.dans({ x, z, ry }, q => f(q, r, ...a));
  function piece(m, r, { w = 4.4, d = 3.6, sol_ = "bois", solC } = {}) {
    const mur = pick(r, ["#F0E4CC", "#E4C8C0", "#C8D8D0", "#D4D0E4", "#F4D8A8", "#E8E0D4"]), h = 1.4;
    m.peint("#7C6470", "pierre").boite(-.05, -.2, -.05, w + .2, .14, d + .2);
    m.peint(solC || pick(r, ["#C89C6C", "#B08058", "#D8B88C"]), sol_, { e: 2.2 }).boite(0, -.08, 0, w, .08, d);
    m.plancher = .8;
    m.peint(mur, "papier").boite(0, -.08, -d / 2 - .05, w + .2, h + .08, .1).boite(-w / 2 - .05, -.08, 0, .1, h + .08, d);
    m.peint(nuance(mur, .78), "bois", { e: 2 }).boite(0, 0, -d / 2 + .008, w, .09, .016).boite(-w / 2 + .008, 0, 0, .016, .09, d);
    m.peint("#8A6A5C", "bois").boite(0, h, -d / 2 - .05, w + .22, .06, .13).boite(-w / 2 - .05, h, 0, .13, .06, d + .02);
    m.plancher = 0;
    return { mur, w, d, h };
  }
  const fenetre_mur = (m, r, x, y, z, ry) => m.dans({ x, y, z, ry }, q => {
    const c = pick(r, TISSU);
    q.peint("#F8F4EC", "bois").boite(0, -.04, .01, .52, .52, .03); q.peint("#A8DCF4", "lueur").boite(0, 0, .03, .44, .44, .008);
    q.peint("#F8F4EC", "bois").boite(0, 0, .04, .025, .44, .012).boite(0, .21, .04, .44, .025, .012).boite(0, -.07, .06, .58, .035, .1);
    barre(q.peint("#8A6A5C", "bois"), [-.36, .53, .07], [.36, .53, .07], .014);
    [-1, 1].forEach(s => q.peint(c, "tissu", { e: 2 }).boite(s * .29, -.1, .06, .12, .63, .03, { r: s * .012 }));
    plante(q, r, .13, -.035, .07, .38);
  });
  const cadre_mur = (m, r, x, y, z, ry, w = .22, h = .17) => m.dans({ x, y, z, ry }, q => { q.peint(pick(r, BOIS), "bois").boite(0, 0, .012, w, h, .02); q.peint("#BCDCF0", "uni").boite(0, .02, .025, w - .05, h - .04, .006); q.peint("#6CA878", "uni").boite(0, .02, .03, w - .05, h * .28, .004); q.peint("#F8D050", "uni").boule(w * .18, h * .66, .032, .025, .025, .004, 8); });

  /* Des pièces deux fois plus larges qu'il ne faudrait : les meubles longent les murs, le milieu reste libre
     pour s'y promener. Elles n'ont pas à tenir dans les maisons vues du dehors. */
  function salon(m, seed) {
    const r = DS.hasard(seed), P = piece(m, r, { w: 5, d: 4.2 }), z = -P.d / 2, x = -P.w / 2;
    tapis(m, r, -.5, -.35, 2.2, 1.6);
    pose(m, canape, -.55, -.9, 0, r); pose(m, table_basse, -.5, -.3, 0, r); pose(m, fauteuil, .55, -.35, -1.2, r); pose(m, fauteuil, -1.55, -.35, 1.2, r);
    pose(m, cheminee_salon, x + .15, -.4, Math.PI / 2, r); pose(m, bibliotheque, 1.15, z + .15, 0, r); pose(m, bibliotheque, 1.75, z + .15, 0, r); pose(m, commode, x + .18, .9, Math.PI / 2, r);
    /* un coin repas, à l'écart du passage */
    const bois = pick(r, BOIS); pose(m, table, 1.55, .85, 0, r, .62, .44, bois); [-1, 1].forEach(s => pose(m, chaise, 1.55 + s * .48, .85, -s * Math.PI / 2, r, bois));
    fenetre_mur(m, r, -.55, .68, z, 0); fenetre_mur(m, r, x, .68, -1.35, Math.PI / 2); cadre_mur(m, r, x, .9, .35, Math.PI / 2, .26, .2); cadre_mur(m, r, .35, .88, z, 0, .3, .2);
    lampe(m, r, x + .25, 0, z + .28, .95); plante(m, r, 2.2, 0, z + .3, 1.4); plante(m, r, x + .22, 0, 1.75, 1.3); plante(m, r, 2.2, 0, 1.75, .9);
    m.emprise = [5.2, 4.4];
  }
  function chambre(m, seed) {
    const r = DS.hasard(seed), P = piece(m, r, { w: 4.6, d: 3.8 }), z = -P.d / 2, x = -P.w / 2, bois = pick(r, BOIS), c = pick(r, TISSU);
    tapis(m, r, -.7, -.35, 1.7, 1.25);
    pose(m, lit, -.75, z + .54, 0, r, c, bois); pose(m, chevet, -1.32, z + .18, 0, r, bois); pose(m, chevet, -.18, z + .18, 0, r, bois);
    pose(m, armoire, .85, z + .2, 0, r, bois); pose(m, commode, 1.55, z + .18, 0, r, bois);
    pose(m, bureau, x + .22, .6, Math.PI / 2, r, bois); pose(m, chaise, x + .56, .6, -Math.PI / 2, r, bois); pose(m, bibliotheque, x + .16, -.55, Math.PI / 2, r);
    /* le coin lecture */
    tapis(m, r, 1.35, .75, 1.1, .85); pose(m, fauteuil, 1.6, .7, -1.9, r); lampe(m, r, 2.05, 0, .35, .95);
    fenetre_mur(m, r, x, .68, -1.15, Math.PI / 2); fenetre_mur(m, r, 0.25, .68, z, 0); cadre_mur(m, r, -.75, .92, z, 0, .36, .22); cadre_mur(m, r, x, .9, .05, Math.PI / 2, .22, .18);
    for (let i = 0; i < 4; i++) m.peint(pick(r, TISSU), "uni").boule(.7 + r() * .35, .055, 1.25 + r() * .25, .055, .055, .055, 8);
    plante(m, r, x + .22, 0, 1.55, 1.3); plante(m, r, 2.05, 0, z + .25, 1.1);
    m.emprise = [4.8, 4];
  }
  function salle_cuisine(m, seed) {
    const r = DS.hasard(seed), P = piece(m, r, { w: 4.6, d: 3.8, sol_: "carreau", solC: pick(r, ["#E8D8C0", "#C8D4DC", "#E4B8A4"]) }), z = -P.d / 2, x = -P.w / 2;
    pose(m, cuisine, -1.4, z + .22, 0, r); pose(m, cuisine, -.45, z + .22, 0, r); pose(m, frigo, .35, z + .2, 0, r); pose(m, cuisine, x + .22, -.85, Math.PI / 2, r);
    const bois = pick(r, BOIS);
    tapis(m, r, .5, .45, 1.7, 1.2); pose(m, table, .5, .45, 0, r, 1.0, .56, bois);
    [-1, 1].forEach(s => { pose(m, chaise, .5 + s * .68, .45, -s * Math.PI / 2, r, bois); pose(m, chaise, .5 + s * .24, -.02, 0, r, bois); pose(m, chaise, .5 + s * .24, .93, Math.PI, r, bois); });
    pose(m, commode, 1.5, z + .18, 0, r, bois);
    fenetre_mur(m, r, x, .68, .15, Math.PI / 2); fenetre_mur(m, r, 1.05, .68, z, 0); cadre_mur(m, r, x, .95, 1.1, Math.PI / 2);
    m.peint("#8A6A5C", "bois").boite(x + .09, .56, 1.1, .16, .03, .42); for (let i = 0; i < 3; i++) plante(m, r, x + .09, .59, .96 + i * .14, .42);
    plante(m, r, 2.05, 0, z + .25, 1.3); plante(m, r, x + .22, 0, 1.6, 1.1);
    m.emprise = [4.8, 4];
  }
  function salle_de_bain(m, seed) {
    const r = DS.hasard(seed), P = piece(m, r, { w: 3.6, d: 3, sol_: "mosaique", solC: pick(r, ["#C8E0E4", "#E8D4D8", "#D8E4CC"]) }), z = -P.d / 2, x = -P.w / 2;
    pose(m, baignoire, -1.05, z + .32, 0, r); pose(m, lavabo, .35, z + .16, 0, r); pose(m, lavabo, .95, z + .16, 0, r); pose(m, toilettes, x + .24, .55, Math.PI / 2, r);
    tapis(m, r, -.9, -.55, .9, .5); tapis(m, r, .65, -.8, .8, .4);
    pose(m, commode, 1.6, .15, -Math.PI / 2, r, pick(r, BOIS));
    fenetre_mur(m, r, -1.05, .74, z, 0); fenetre_mur(m, r, x, .74, -.35, Math.PI / 2); plante(m, r, 1.55, 0, 1.15, 1.4); plante(m, r, x + .22, 0, 1.2, 1);
    m.peint("#C8CCD8", "metal"); barre(m, [x + .03, .62, .9], [x + .03, .62, 1.22], .012); m.peint(pick(r, TISSU), "toile", { e: 3 }).boite(x + .055, .34, 1.06, .03, .29, .22);
    for (let i = 0; i < 3; i++) m.peint(pick(r, TISSU), "toile").boite(1.55, .03 + i * .055, -.75, .2, .05, .16);
    m.emprise = [3.8, 3.2];
  }
  Aurore.meubles = { piece, cadre_mur, fenetre_mur, lit, chevet, canape, fauteuil, chaise, table, table_basse, bibliotheque, armoire, commode, cuisine, frigo, bureau, baignoire, lavabo, toilettes, cheminee_salon, plante, tapis, lampe, livres, fenetre_mur, cadre_mur, pose, BOIS, TISSU };

  ajoute("interieurs", "Intérieurs -aurore-", [["salon", "Salon au coin du feu", salon], ["chambre", "Chambre", chambre], ["cuisine_piece", "Cuisine et repas", salle_cuisine], ["bain", "Salle de bain", salle_de_bain]]);

  /* ── nouvelles maisons ── */
  Object.assign(Maisons.STYLES, {
    nordique: { tex: "planches", tuile: "pointe", mur: ["#A8443C", "#3C6478", "#D89C3C", "#54705C"], toit: ["#4C4854", "#5C5058"], bois: ["#F0E8DC"], volet: ["#F0E8DC", "#2C3C4C"], pierre: "#B9B7BA", pente: .95, colombage: 0, mousse: .1, fleur: ["#FAF9F6", "#F5DF4D"] },
    pastel: { tex: "crepi", tuile: "ronde", mur: ["#F4C4CC", "#C4E0D4", "#F8E4A8", "#CCD0F0", "#F4D4B8"], toit: ["#8C6C98", "#6C88A8", "#C87C84", "#6C9C8C"], bois: ["#F8F0E4", "#9C7468"], volet: ["#8CB4C8", "#E89CAC", "#9CC08C"], pierre: "#D8CCD0", pente: .9, colombage: 0, mousse: 0, fleur: ["#F27BA8", "#B98AE0", "#F5DF4D"] }
  });
  const STYLES = ["bocage", "nordique", "pastel", "med", "sakura", "gothique"];
  const base = (m, r, rx = 1.9, rz = 1.6) => sol(m, rx, rz);
  const buisson = (m, x, z, k, g) => m.houppe(x, k * .7, z, k, k * .8, k, { c: "#4C8A5C", haut: "#C4E488", f: "feuillage", t: .5, n: 22, g });

  function maison_tourelle(m, seed) {
    const r = DS.hasard(seed), s = pick(r, STYLES), st = Maisons.STYLES[s];
    base(m, r, 2.0, 1.65);
    m.dans({ x: -.28 }, q => Maisons.maison(q, seed, s, "haute"));
    const x = .68, z = .28, toit = pick(r, st.toit);
    m.peint(st.pierre, "blocs", { e: 1.8 }).loft([[-.1, .5, .5, x, z], [.2, .46, .46, x, z], [1.9, .43, .43, x, z]], 10);
    m.peint(pick(r, st.mur), "papier").loft([[1.9, .48, .48, x, z], [2.45, .48, .48, x, z]], 10);
    m.peint(pick(r, st.bois), "bois").loft([[1.84, .5, .5, x, z], [1.96, .5, .5, x, z]], 10);
    m.peint(toit, "tuile", { e: 1.6 }).loft([[2.4, .64, .64, x, z], [2.85, .36, .36, x, z], [3.45, 0, 0, x, z]], 10);
    barre(m.peint("#6C6070", "metal"), [x, 3.4, z], [x, 3.75, z], .016); m.peint(pick(r, TISSU), "uni").tri([x, 3.75, z], [x, 3.58, z], [x + .32, 3.66, z]).tri([x, 3.75, z], [x + .32, 3.66, z], [x, 3.58, z]);
    for (const [y, a] of [[.75, .5], [1.5, .8], [2.14, .1]]) Maisons.fenetre(m, st, x + Math.sin(a) * (y > 1.9 ? .48 : .43), y, z + Math.cos(a) * (y > 1.9 ? .48 : .43), a, { w: .16, h: .24, bois: pick(r, st.bois), rond: true });
    buisson(m, 1.4, .6, .26, seed); m.emprise = [2.8, 2.4];
  }
  function maison_en_L(m, seed) {
    const r = DS.hasard(seed), s = pick(r, STYLES);
    base(m, r, 2.35, 2.05);
    m.dans({ x: -.35, z: -.55 }, q => Maisons.maison(q, seed, s, "longue"));
    m.dans({ x: .78, z: .5, ry: -Math.PI / 2, s: .82 }, q => Maisons.maison(q, seed + 1, s, "chaumiere"));
    for (let i = 0; i < 9; i++) m.peint("#CFC8BE", "pierre").boite(-.8 + (r() - .5) * .14, .02, .35 + i * .16, .26, .03, .13);
    m.peint("#B08A68", "bois", { e: 2 }); for (let i = 0; i < 8; i++) m.boite(-1.95 + i * .13, 0, 1.15, .05, .3, .05); m.boite(-1.5, .2, 1.15, .96, .04, .025).boite(-1.5, .08, 1.15, .96, .04, .025);
    buisson(m, -1.6, .6, .24, seed); m.emprise = [3.8, 3.2];
  }
  function maison_pilotis(m, seed) {
    const r = DS.hasard(seed), s = pick(r, STYLES), h = .78;
    Aurore.mer(m, 2.1, 1.9);
    m.peint("#7C5C4C", "ecorce"); [-1, -.34, .34, 1].forEach(x => [-1, 0, 1].forEach(z => barre(m, [x, -.15, z * .92], [x, h, z * .92], .065, 7)));
    m.peint("#B08A68", "bois", { e: 2.4 }).boite(0, h, 0, 2.3, .1, 2.15);
    m.dans({ y: h + .1, z: -.22, s: .88 }, q => { q._sansMotte = false; Maisons.maison(q, seed, s, "chaumiere"); });
    m.peint("#8A6450", "bois", { e: 2 }); for (let i = -5; i <= 5; i++) { if (Math.abs(i) > 1) m.boite(i * .22, h + .1, 1.03, .045, .3, .045); m.boite(-1.11, h + .1, i * .19, .045, .3, .045).boite(1.11, h + .1, i * .19, .045, .3, .045); }
    [-1, 1].forEach(a => m.boite(a * .77, h + .38, 1.03, .68, .04, .05).boite(a * 1.11, h + .38, 0, .05, .04, 2.1));
    for (let i = 0; i < 6; i++) m.boite(0, h - .06 - i * .13, 1.14 + i * .13, .44, .045, .14);
    /* un canot amarré au pied de l'escalier */
    m.dans({ x: 1.0, y: .04, z: 1.4, ry: .4 }, q => { q.peint("#F0B030", "bois", { e: 2 }).loft([[-.02, .26, .1], [.16, .42, .19]], 10, { ferme: 0 }); q.peint("#D8A878", "bois").loft([[.08, .34, .15], [.082, 0, 0]], 10, { plan: 1 }); q.peint("#F8F4EC", "uni").loft([[.15, .43, .2], [.19, .43, .2]], 10, { ferme: 0 }); barre(q.peint("#8A6050", "bois"), [-.2, .2, -.24], [.25, .17, .26], .018); });
    m.emprise = [3.2, 3];
  }
  function maison_veranda(m, seed) {
    const r = DS.hasard(seed), s = pick(r, ["nordique", "pastel", "med", "bocage"]), st = Maisons.STYLES[s], bois = pick(r, st.bois);
    base(m, r, 2.0, 1.8);
    m.dans({ z: -.3 }, q => Maisons.maison(q, seed, s, "haute"));
    const z = .74;
    m.peint("#B08A68", "bois", { e: 2.4 }).boite(0, -.02, z - .03, 1.9, .11, .8);
    m.peint(bois, "bois", { e: 2 }); [-.88, -.34, .34, .88].forEach(x => m.boite(x, .09, z + .3, .07, .92, .07)); m.boite(0, .98, z + .3, 1.86, .07, .09);
    [-1, 1].forEach(a => { m.boite(a * .61, .36, z + .3, .54, .04, .045); for (let i = 1; i < 4; i++) m.boite(a * (.34 + i * .135), .09, z + .3, .025, .28, .025); });
    m.peint(pick(r, st.toit), "tuile", { e: 2 }).dans({ y: 1.16, z: z - .02, rx: .3 }, q => q.boite(0, -.03, 0, 2.06, .06, .86));
    m.dans({ x: -.55, z: z - .05 }, q => { fauteuil(q, r); });
    plante(m, r, .66, .09, z + .1, 1.1); plante(m, r, .4, .09, z + .16, .7);
    buisson(m, -1.35, .7, .28, seed); buisson(m, 1.38, .55, .22, seed + 1); m.emprise = [2.6, 2.8];
  }
  ajoute("batiments", "Bâtiments", [["tourelle", "Maison à tourelle", maison_tourelle], ["en_l", "Ferme en L", maison_en_L], ["pilotis", "Maison sur pilotis", maison_pilotis], ["veranda", "Maison à véranda", maison_veranda],
    ["nordique", "Maison nordique", (m, seed) => { base(m, DS.hasard(seed)); Maisons.maison(m, seed, "nordique", ["chaumiere", "haute", "longue"][Math.abs(seed) % 3]); }],
    ["pastel", "Maison pastel", (m, seed) => { base(m, DS.hasard(seed)); Maisons.maison(m, seed, "pastel", ["haute", "chaumiere", "echoppe"][Math.abs(seed) % 3]); }]]);

  /* ── les boutiques : une façade large à grande vitrine, une enseigne qui dit le métier ── */
  const ciseaux = (m, c) => { m.peint(c, "metal"); [-1, 1].forEach(s => { barre(m, [s * .07, -.06, 0], [-s * .09, .13, 0], .018); Aurore.anneau(m, s * .095, -.1, 0, .042, .015, 10, 4); }); };
  const tshirt = (m, c) => { m.peint(c, "toile", { e: 3 }).plaque([[-.08, -.14], [.08, -.14], [.08, .09], [-.08, .09]], -.015, .015).plaque([[-.17, .04], [-.08, .01], [-.08, .11], [-.13, .14]], -.015, .015).plaque([[.08, .01], [.17, .04], [.13, .14], [.08, .11]], -.015, .015); };
  const picto_chaise = (m, c) => { m.peint(c, "bois"); m.boite(-.07, -.14, 0, .03, .28, .03).boite(.07, -.14, 0, .03, .14, .03).boite(0, -.02, 0, .18, .035, .05).boite(-.07, .06, 0, .03, .08, .03); };
  function boutique(m, seed, metier) {
    /* chaque métier part d'un autre style : à graine égale, les trois boutiques diffèrent */
    const r = DS.hasard(seed), k = ["coiffeur", "vetements", "meubles"].indexOf(metier), s = ["bocage", "pastel", "med", "sakura", "nordique"][(Math.abs(seed) + k * 2) % 5], st = Maisons.STYLES[s];
    const mur = pick(r, st.mur), bois = pick(r, st.bois), toit = pick(r, st.toit), c = pick(r, TISSU);
    const grand = metier === "meubles", w = grand ? 2.7 : 2.0, d = 1.3, h = grand ? 1.78 : 1.62, z = d / 2;
    if (!m._sansMotte) paves(m, grand ? 2.25 : 1.85, 1.65);
    m.peint(nuance(st.pierre, .84), "blocs", { e: 2 }).boite(0, -.2, 0, w + .12, .34, d + .12);
    m.plancher = .72;
    m.peint(mur, { coiffeur: "crepi", vetements: "planches", meubles: "moellons" }[metier], { e: 1.15 }).boite(0, .14, 0, w, h, d);
    m.plancher = 0;
    m.peint(bois, "bois", { e: 2 }); [-1, 1].forEach(a => [-1, 1].forEach(b => m.boite(a * w / 2, .14, b * z, .1, h, .1))); m.boite(0, .14 + h - .06, 0, w + .08, .09, d + .08).boite(0, 1.1, 0, w + .05, .08, d + .05);
    /* pas de toit à deux pentes : une terrasse, une corniche, et un fronton qui porte l'enseigne — on reconnaît un commerce de loin */
    const H = .14 + h, clair = "#F8F0E0";
    m.peint(clair, "crepi", { e: 2 }).boite(0, H, 0, w + .14, .07, d + .14);
    m.peint(toit, "uni").boite(0, H + .07, 0, w + .24, .08, d + .24);
    m.peint(nuance(toit, .66), "uni").boite(0, H + .15, 0, w - .06, .015, d - .06);
    m.peint(toit, "uni"); [-1, 1].forEach(a => { m.boite(a * w / 2, H + .15, 0, .1, .14, d); m.peint(clair, "uni").boite(a * w / 2, H + .29, 0, .14, .04, d + .04); m.peint(toit, "uni"); }); m.boite(0, H + .15, -z, w, .14, .1);
    /* le devant : des tuiles en écaille sur une petite pente */
    for (let i = 0; i < 2; i++) { const n = Math.round((w + .3) / .18), l = (w + .3) / n; for (let j = 0; j < n; j++) m.peint(nuance(toit, .9 + r() * .22), "uni", { net: 1 }).dans({ x: -(w + .3) / 2 + (j + .5) * l + (i ? l / 2 : 0), y: H + .14 - i * .085, z: z + .08 + i * .075, rx: .85 }, q => { if (i && j === n - 1) return; q.boite(0, -.012, -.04, l - .014, .024, .09).tour([[l / 2 - .007, -.012], [l / 2 - .007, .012]], 10); }); }
    const R = grand ? .6 : .5, arc = (R_, y0) => Array.from({ length: 13 }, (_, i) => [Math.cos(i / 12 * Math.PI) * R_, y0 + Math.sin(i / 12 * Math.PI) * R_ * .92]);
    m.peint(toit, "uni").plaque(arc(R + .07, H + .18), z - .2, z - .06);
    m.peint(mur, "crepi", { e: 1.6 }).plaque(arc(R - .02, H + .2), z - .075, z - .045);
    m.peint("#F8D878", "lueur"); for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI; m.boule(Math.cos(a) * (R + .02), H + .19 + Math.sin(a) * (R + .02) * .92, z - .035, .03, .03, .03, 7); }
    /* la porte d'un côté, la vitrine éclairée de l'autre */
    const px = -w / 2 + .38, vx = .3, vw = w - .95;
    Maisons.porte(m, st, px, .08, z, { bois, volet: c });
    m.peint("#FFE9B8", "lueur").boite(vx, .3, z + .004, vw, .66, .012);
    m.peint(bois, "bois", { e: 2 }).boite(vx, .24, z + .06, vw + .1, .07, .14).boite(vx, .96, z + .03, vw + .1, .06, .08);
    const n = grand ? 4 : 3; for (let i = 0; i <= n; i++) m.boite(vx - vw / 2 + i * vw / n, .3, z + .025, .04, .66, .05);
    Maisons.auvent(m, vx, 1.22, z, vw + .18, c, "#F8F0E0");
    /* fenêtres de l'étage et des côtés */
    for (const x of grand ? [-.85, .85] : [-.6, .6]) Maisons.fenetre(m, st, x, 1.52, z, 0, { w: .22, h: .28, bois, fleur: pick(r, st.fleur) });
    [-1, 1].forEach(a => { Maisons.fenetre(m, st, a * w / 2, .68, 0, a * Math.PI / 2, { w: .24, h: .3, bois }); Maisons.fenetre(m, st, a * w / 2, 1.46, 0, a * Math.PI / 2, { w: .22, h: .26, bois }); });
    /* l'enseigne : un grand panneau rond au-dessus de l'auvent, et son double en potence */
    const embleme = metier === "coiffeur" ? ciseaux : metier === "vetements" ? tshirt : picto_chaise;
    const panneau = (q, k) => { q.peint(bois, "bois", { e: 2 }).dans({ rx: Math.PI / 2 }, v => v.tour([[.22 * k, -.025], [.22 * k, .025]], 16)); q.peint("#F8F0E0", "uni").dans({ z: .03, rx: Math.PI / 2 }, v => v.tour([[.18 * k, -.008], [.18 * k, .008]], 16)); q.dans({ z: .055, s: k * .95 }, v => embleme(v, metier === "coiffeur" ? "#55505C" : c)); };
    m.dans({ x: 0, y: H + .18 + R * .43, z: z - .02 }, q => panneau(q, grand ? 2 : 1.65));
    Maisons.fenetre(m, st, 0, 1.52, z, 0, { w: .2, h: .28, bois, fleur: pick(r, st.fleur) });
    barre(m.peint("#55505C", "metal"), [w / 2, 1.5, z], [w / 2, 1.5, z + .42], .016);
    m.dans({ x: w / 2, y: 1.26, z: z + .3, ry: Math.PI / 2 }, q => panneau(q, .85));

    if (metier === "coiffeur") {
      /* l'enseigne tournante du barbier */
      const x = px + .4;
      m.peint("#F8F4EC", "uni").dans({ x, z: z + .14 }, q => q.tour([[.075, .36], [.075, .92]], 12));
      for (let i = 0; i < 26; i++) { const t = i / 26, a = t * TAU * 3; [["#D8484C", 0], ["#3C6CB4", Math.PI]].forEach(([k, ph]) => m.peint(k, "uni").boule(x + Math.sin(a + ph) * .072, .38 + t * .52, z + .14 + Math.cos(a + ph) * .072, .025, .02, .025, 5)); }
      m.peint("#E8D090", "metal").dans({ x, z: z + .14 }, q => q.tour([[.1, .3], [.1, .37]], 12).tour([[.1, .91], [.08, .98], [0, 1.02]], 12));
      /* le fauteuil de coiffeur et le miroir, devant */
      m.dans({ x: .85, z: z + .55, ry: -.5 }, q => { q.peint("#C8CCD8", "metal").tour([[.14, 0], [.04, .04], [.035, .22]], 10); q.peint("#C8484C", "uni").boite(0, .2, 0, .28, .09, .28, { r: .02 }).boite(0, .28, -.13, .26, .34, .07, { r: .02 }).boite(0, .64, -.13, .14, .09, .07); q.peint("#C8CCD8", "metal"); [-1, 1].forEach(a => q.boite(a * .16, .34, 0, .035, .035, .24)); q.boite(0, .08, .19, .2, .02, .09); });
      for (let i = 0; i < 3; i++) m.peint(pick(r, TISSU), "verre").dans({ x: .05 + i * .14, y: .31, z: z + .08 }, q => q.tour([[.032, 0], [.035, .09], [.014, .12]], 8));
    } else if (metier === "vetements") {
      /* des mannequins habillés comme les chibis : deux en vitrine, trois sur le trottoir */
      [vx - vw * .3, vx + vw * .18].forEach((x, n) => Aurore.mannequin(m, seed * 11 + n, x, .31, z + .09, 0, .46));
      [[.32, .6, -.15], [.78, .66, .1], [1.24, .58, -.3]].forEach(([x, dz, ry], n) => { m.peint("#E8E0D4", "marbre").dans({ x, z: z + dz }, q => q.tour([[.14, 0], [.14, .05], [0, .052]], 14)); Aurore.mannequin(m, seed * 11 + n + 2, x, .05, z + dz, ry, .66); });
    } else {
      /* l'exposition sur le trottoir */
      m.dans({ x: .35, z: z + .52, s: .8 }, q => canape(q, r)); m.dans({ x: 1.15, z: z + .34, ry: -.6, s: .8 }, q => commode(q, r)); m.dans({ x: -.55, z: z + .6, ry: .35, s: .8 }, q => fauteuil(q, r));
      lampe(m, r, -.18, .02, z + .36, .66); plante(m, r, 1.36, 0, z + .62, 1);
      for (const [x, k] of [[vx - .62, fauteuil], [vx + .1, chevet], [vx + .68, chaise]]) m.dans({ x, y: .3, z: z + .09, s: .5 }, q => k(q, r));
    }
    plante(m, r, -w / 2 - .16, 0, z + .1, 1.2);
    m.emprise = [w + .9, d + 1.6];
  }
  ajoute("boutiques", "Boutiques -aurore-", [["coiffeur", "Salon de coiffure", (m, s) => boutique(m, s, "coiffeur")], ["vetements", "Boutique de vêtements", (m, s) => boutique(m, s, "vetements")], ["magasin_meubles", "Magasin de meubles", (m, s) => boutique(m, s, "meubles")]]);
})();
