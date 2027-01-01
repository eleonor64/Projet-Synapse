/* ════ -aurore- : les courses, en low poly ════
   Chaque produit est un petit volume à facettes posé en (0, 0, 0) ; les mêmes servent seuls, en rayon et dans le caddie. */
(() => {
  const { TAU, pick, rng, nuance, ajoute, sol, anneau, barre, rouleau } = Aurore;
  const { BOIS, plante } = Aurore.meubles;
  const VERT = "#5CA044", BLANC = "#FAF8F2", NOIR = "#34303C", ALU = "#C4CCDA";
  const boule = (m, c, x, y, z, rx, ry = rx, rz = rx, n = 8) => m.peint(c, "uni").boule(x, y, z, rx, ry, rz, n);
  const tour = (m, c, P, n = 8, x = 0, y = 0, z = 0) => m.peint(c, "uni").dans({ x, y, z }, q => q.tour(P, n));
  const boite = (m, c, x, y, z, l, h, p, o) => m.peint(c, "uni").boite(x, y, z, l, h, p, o);
  const tige = (m, x, y, z, h = .06) => { m.peint("#7C5434", "uni").membre([[x, y, z, .012], [x + .015, y + h, z, .01]], 4); m.peint(VERT, "uni").dans({ x: x + .055, y: y + h * .7, z, rz: .4 }, q => q.boule(0, 0, 0, .055, .012, .03, 6)); };
  const disque = (m, c, x, y, z, r, e, n = 10) => tour(m, c, [[r, 0], [r, e], [0, e + .002]], n, x, y, z);
  /* une barquette filmée et son étiquette de prix */
  const barquette = (m, l = .56, p = .4, c = "#3C3848") => { boite(m, c, 0, 0, 0, l, .06, p, { r: -.012 }); boite(m, "#F4F0E8", 0, .055, 0, l - .05, .012, p - .05); };
  const etiquette = (m, x, y, z) => { boite(m, "#F8D850", x, y, z, .13, .012, .08); boite(m, NOIR, x, y + .012, z - .015, .08, .004, .012); boite(m, NOIR, x - .015, y + .012, z + .015, .05, .004, .012); };

  /* ── fruits ── */
  const pomme = (m, c = "#E4443C") => { tour(m, c, [[0, .03], [.08, 0], [.15, .07], [.16, .17], [.12, .25], [.05, .27], [0, .24]], 10); tige(m, 0, .24, 0); };
  const orange = (m, c = "#F89420") => { boule(m, c, 0, .15, 0, .155, .15, .155, 10); boule(m, "#5C8C38", 0, .3, 0, .022, .01, .022, 5); };
  const citron = m => { boule(m, "#F8DC38", 0, .11, 0, .17, .11, .115, 10); [-1, 1].forEach(s => boule(m, "#F0D028", s * .17, .11, 0, .03, .028, .028, 6)); };
  const poire = (m, c = "#C8D048") => { tour(m, c, [[0, .02], [.1, 0], [.15, .08], [.13, .17], [.07, .25], [.055, .32], [0, .35]], 10); tige(m, 0, .34, 0, .05); };
  const banane = m => { [-1, 0, 1].forEach(k => { const P = Array.from({ length: 6 }, (_, i) => { const t = i / 5, a = -1 + t * 2; return [a * .24, .05 + a * a * .11 + Math.abs(k) * .02, k * (.085 - (1 - t) * .05), .018 + Math.sin(Math.PI * (.1 + t * .8)) * .035]; }); m.peint("#F8D438", "uni").membre(P, 6); boule(m, "#6C4C24", P[5][0], P[5][1], P[5][2], .022, .022, .022, 5); }); boule(m, "#A89030", -.25, .17, 0, .04, .04, .06, 6); };
  const fraise = (m, x = 0, z = 0, s = 1) => m.dans({ x, z, s }, q => { tour(q, "#E83848", [[0, 0], [.07, .07], [.095, .14], [.07, .19], [0, .2]], 8); q.peint("#F8E078", "uni"); for (let i = 0; i < 9; i++) { const a = i * 2.39996, t = .3 + (i % 3) * .22, k = .095 * (t < .7 ? t / .7 : 1); q.boule(Math.sin(a) * k * .98, t * .2, Math.cos(a) * k * .98, .008, .01, .008, 4); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; q.peint(VERT, "uni").dans({ x: Math.sin(a) * .035, y: .2, z: Math.cos(a) * .035, ry: a }, v => v.boule(0, 0, 0, .018, .008, .045, 5)); } });
  const fraises = m => { barquette(m, .5, .36, "#E8E4DC"); [[-.15, -.08], [.01, -.09], [.16, -.07], [-.1, .08], [.08, .09]].forEach(([x, z]) => m.dans({ y: .06 }, q => fraise(q, x, z, .82))); };
  const raisin = (m, c = "#8C4CA0") => { let i = 0; [[4, .07, .06], [4, .1, .13], [5, .12, .2], [4, .09, .27], [2, .05, .31]].forEach(([n, R, y], k) => { for (let j = 0; j < n; j++) { const a = j / n * TAU + k; boule(m, nuance(c, 1 + (i++ % 3) * .1), Math.sin(a) * R * .8, y, Math.cos(a) * R * .6, .062, .062, .062, 7); } }); tige(m, 0, .33, 0); };
  const cerises = m => { [[-.09, .02], [.09, -.02]].forEach(([x, z]) => { boule(m, "#C81C40", x, .08, z, .08, .075, .08, 9); m.peint("#5C8C38", "uni").membre([[x, .14, z, .008], [x * .4, .26, 0, .008], [0, .33, 0, .008]], 4); }); m.peint(VERT, "uni").dans({ x: .07, y: .33, rz: .2 }, q => q.boule(0, 0, 0, .08, .012, .04, 7)); };
  const pasteque = m => { boule(m, "#3C8C48", -.12, .24, 0, .27, .24, .24, 12); m.peint("#74C05C", "uni"); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; m.membre(Array.from({ length: 7 }, (_, k) => { const v = -1.3 + k / 6 * 2.6; return [-.12 + Math.cos(v) * Math.sin(a) * .268, .24 + Math.sin(v) * .238, Math.cos(v) * Math.cos(a) * .238, .012]; }), 4); } m.dans({ x: .3, z: .12, ry: -.35 }, q => { q.peint("#F0485C", "uni").plaque([[-.2, .04], [.2, .04], [0, .33]], -.05, .05); q.peint("#C8EC98", "uni").plaque([[-.205, .02], [.205, .02], [.19, .055], [-.19, .055]], -.056, .056); q.peint("#3C8C48", "uni").plaque([[-.21, 0], [.21, 0], [.2, .025], [-.2, .025]], -.06, .06); [[0, .2], [-.06, .12], [.07, .11]].forEach(([x, y]) => boule(q, NOIR, x, y, .052, .012, .018, .006, 5)); }); };
  const ananas = m => { tour(m, "#E8A828", [[0, 0], [.13, .03], [.17, .16], [.15, .32], [.09, .4], [0, .41]], 10); m.peint("#B87818", "uni"); for (let i = 0; i < 26; i++) { const a = i * 2.39996, y = .06 + i / 26 * .3, R = .175 - Math.abs(y - .18) * .17; m.boule(Math.sin(a) * R, y, Math.cos(a) * R, .022, .022, .022, 4); } for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i < 5 ? .13 : .06, h = i < 5 ? .54 : .64; m.peint(i % 2 ? VERT : "#3C8440", "uni").membre([[0, .39, 0, .035], [Math.sin(a) * d * .6, h - .05, Math.cos(a) * d * .6, .024], [Math.sin(a) * d, h, Math.cos(a) * d, .003]], 4, { plat: .4 }); } };

  /* ── légumes ── */
  const carotte = m => { [[-.07, -.02, .12], [.05, .03, -.08], [.0, .09, .03]].forEach(([z, y, a]) => m.dans({ z, y: .055 + y * .6, ry: a }, q => { q.peint("#F8842C", "uni").membre([[.2, 0, 0, .052], [-.04, 0, 0, .04], [-.24, -.015, 0, .006]], 8); q.peint("#D86818", "uni"); [.1, -.02].forEach(x => q.boite(x, .03, 0, .008, .012, .05)); [-1, 0, 1].forEach(s => q.peint(VERT, "uni").membre([[.2, 0, 0, .012], [.3, .02, s * .03, .012], [.37, .01, s * .06, .004]], 4)); })); };
  const tomate = (m, x = 0, z = 0) => m.dans({ x, z }, q => { boule(q, "#EC3C30", 0, .12, 0, .14, .12, .14, 10); q.peint(VERT, "uni"); for (let i = 0; i < 5; i++) q.dans({ y: .238, ry: i / 5 * TAU }, v => v.boule(0, 0, .04, .016, .008, .045, 5)); q.membre([[0, .23, 0, .01], [.01, .27, 0, .008]], 4); });
  const tomates = m => { tomate(m, -.13, .03); tomate(m, .15, -.02); tomate(m, .01, .17); };
  const brocoli = m => { tour(m, "#A4CC74", [[.07, 0], [.055, .08], [.075, .17]], 8); m.peint("#A4CC74", "uni"); [[-.1, .22], [.1, .22]].forEach(([x, y]) => m.membre([[0, .12, 0, .035], [x, y, 0, .028]], 6)); [[0, .3, 0, .13], [-.13, .25, 0, .095], [.13, .25, 0, .095], [0, .25, .11, .095], [0, .25, -.11, .095]].forEach(([x, y, z, k], i) => { boule(m, i ? "#3C8848" : "#48984C", x, y, z, k, k * .82, k, 8); for (let j = 0; j < 4; j++) { const a = j * 1.57 + i; boule(m, "#5CAC50", x + Math.sin(a) * k * .6, y + k * .55, z + Math.cos(a) * k * .6, k * .36, k * .3, k * .36, 5); } }); };
  const chou_fleur = m => { [...Array(6)].forEach((_, i) => { const a = i / 6 * TAU; m.peint(VERT, "uni").dans({ x: Math.sin(a) * .15, y: .1, z: Math.cos(a) * .15, ry: a, rx: -1.0 }, q => q.boule(0, 0, 0, .09, .018, .13, 7)); }); [[0, .2, 0, .13], [-.09, .17, .03, .09], [.09, .17, -.02, .09], [0, .17, .09, .09], [0, .17, -.09, .09]].forEach(([x, y, z, k]) => boule(m, "#F4EED8", x, y, z, k, k * .85, k, 8)); };
  const pommes_de_terre = m => { [[-.12, .08, 0, .13], [.13, .075, .05, .12], [.02, .07, -.12, .1], [0, .19, 0, .11]].forEach(([x, y, z, k], i) => { boule(m, i % 2 ? "#D8A868" : "#C89450", x, y, z, k, k * .68, k * .76, 9); boule(m, "#9C6C38", x + .03, y + k * .6, z + .02, .012, .008, .012, 4); }); };
  const oignons = m => { [[-.12, 0, "#E4A850"], [.12, .04, "#E4A850"], [0, -.13, "#B4487C"]].forEach(([x, z, c]) => { tour(m, c, [[0, 0], [.09, .02], [.115, .09], [.08, .17], [.02, .21], [0, .22]], 9, x, 0, z); m.peint("#C8B478", "uni").membre([[x, .21, z, .014], [x + .012, .28, z, .002]], 4); }); };
  const poivrons = m => { [[-.19, 0, "#EC3C34"], [0, .06, "#F8B828"], [.19, -.02, "#58B048"]].forEach(([x, z, c]) => { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; boule(m, nuance(c, i % 2 ? 1 : .92), x + Math.sin(a) * .035, .12, z + Math.cos(a) * .035, .065, .115, .065, 8); } m.peint("#3C8440", "uni").membre([[x, .22, z, .022], [x + .02, .29, z, .016]], 5); }); };
  const aubergine = m => { m.peint("#6C3490", "uni").membre([[-.2, .11, 0, .1], [-.06, .12, 0, .115], [.09, .11, 0, .075], [.19, .1, 0, .05]], 10); boule(m, "#5C9040", .22, .1, 0, .04, .06, .06, 7); m.peint("#5C9040", "uni").membre([[.23, .1, 0, .018], [.31, .14, 0, .012]], 5); };
  const concombre = m => { m.peint("#3C8C40", "uni").membre([[-.28, .065, 0, .03], [-.22, .065, 0, .062], [.22, .065, 0, .062], [.28, .065, 0, .03]], 9); m.peint("#6CB454", "uni"); [-.12, 0, .12].forEach(x => m.boule(x, .12, .02, .03, .012, .014, 5)); disque(m, "#CCEC9C", .17, 0, .18, .07, .025, 12); disque(m, "#E8F8C8", .17, .026, .18, .038, .002, 10); };
  const salade = m => { boule(m, "#C4E478", 0, .15, 0, .1, .11, .1, 8); for (let n = 0; n < 12; n++) { const a = n * 2.39996, d = .06 + n * .008; m.peint(nuance("#86C850", 1.18 - n * .03), "uni").dans({ x: Math.sin(a) * d, y: .14 - n * .007, z: Math.cos(a) * d, ry: a, rx: -1.1 + n * .05 }, q => q.boule(0, 0, 0, .09, .016, .11, 6)); } };
  const champignons = m => { [[-.1, 0, 1], [.12, .05, .8], [.05, -.12, .65]].forEach(([x, z, s]) => m.dans({ x, z, s }, q => { tour(q, "#F4ECD8", [[.055, 0], [.045, .06], [.05, .14]], 8); tour(q, "#C08858", [[.06, .13], [.13, .15], [.11, .22], [.05, .26], [0, .265]], 10); })); };

  /* ── boucherie et poissonnerie, en barquette ── */
  const steak = m => { barquette(m); [[-.1, -.02, .25], [.12, .04, -.3]].forEach(([x, z, a], i) => m.dans({ x, y: .065 + i * .012, z, ry: a }, q => { q.peint("#F8DCC8", "uni").loft([[0, .15, .11], [.045, .145, .106]], 9); q.peint("#C8384C", "uni").loft([[.046, .125, .09], [.052, 0, 0]], 9, { plan: 1 }); q.peint("#F8DCC8", "uni"); q.membre([[-.07, .053, -.02, .008], [0, .055, .01, .007], [.06, .053, -.01, .006]], 4); })); etiquette(m, .17, .07, .13); };
  const cotelettes = m => { barquette(m); [-.16, 0, .16].forEach((x, i) => m.dans({ x, y: .065 + i * .008, ry: -.25 }, q => { q.peint("#F8D4C0", "uni").loft([[0, .085, .12], [.04, .082, .115]], 8); q.peint("#E4707C", "uni").loft([[.041, .065, .095], [.047, 0, 0]], 8, { plan: 1 }); q.peint("#FCF4E4", "uni").membre([[0, .03, -.09, .018], [.03, .03, -.17, .016]], 6).boule(.035, .03, -.18, .025, .022, .025, 6); })); etiquette(m, .18, .07, .14); };
  const poulet = m => { barquette(m, .56, .46); m.dans({ y: .065 }, q => { boule(q, "#F0BC80", -.02, .11, 0, .18, .11, .14, 11); boule(q, "#F8CC94", .02, .16, 0, .13, .07, .11, 10); [-1, 1].forEach(s => { q.peint("#EAB074", "uni").membre([[.06, .08, s * .11, .065], [.18, .12, s * .13, .035]], 8); q.peint("#FCF4E4", "uni").membre([[.18, .12, s * .13, .018], [.23, .15, s * .13, .016]], 5); boule(q, "#E8AC70", -.14, .08, s * .12, .08, .03, .03, 6); }); }); etiquette(m, -.18, .07, .16); };
  const saucisses = m => { barquette(m); for (let i = 0; i < 5; i++) { const x = -.18 + i * .09; m.peint(i % 2 ? "#D86858" : "#C85848", "uni").membre([[x, .095, -.13, .022], [x + .005, .1, -.09, .04], [x + .005, .1, .09, .04], [x, .095, .13, .022]], 7); } etiquette(m, .17, .14, .11); };
  const jambon = m => { barquette(m); for (let i = 0; i < 5; i++) m.dans({ x: -.12 + i * .06, y: .065 + i * .009, ry: .12 }, q => { q.peint("#F8C4B8", "uni").loft([[0, .105, .13], [.012, .105, .13]], 10); q.peint("#F090A0", "uni").loft([[.013, .09, .115], [.016, 0, 0]], 10, { plan: 1 }); }); etiquette(m, .18, .11, .12); };
  const saumon = m => { barquette(m, .56, .38); [-.1, .11].forEach((x, i) => m.dans({ x, y: .065, ry: .2 - i * .4 }, q => { q.peint("#F88458", "uni").boule(0, .035, 0, .08, .05, .14, 9); q.peint("#FCD0B8", "uni"); [-.06, 0, .06].forEach(z => q.membre([[-.06, .06, z, .006], [0, .088, z + .012, .006], [.06, .06, z, .006]], 4)); q.peint("#8CA4B8", "uni").boule(0, .012, 0, .083, .016, .142, 9); })); boule(m, "#F8DC38", .2, .09, -.1, .055, .022, .055, 8); etiquette(m, .18, .07, .12); };

  /* ── liquides, pain, frais ── */
  const bouteille = (m, corps, bouchon, bande, { h = .52, r = .095, verre = false } = {}) => { m.peint(corps, verre ? "verre" : "uni").tour([[r * .75, 0], [r, .03], [r, h * .6], [r * .86, h * .66], [r * .38, h * .84], [r * .34, h * .93]], 10); tour(m, bouchon, [[r * .42, h * .93], [r * .42, h], [0, h + .003]], 10); tour(m, bande, [[r * 1.02, h * .22], [r * 1.02, h * .5]], 10); };
  const eau = m => { bouteille(m, "#A8DCF4", "#2C74C8", "#F8F8FC", { verre: true }); tour(m, "#38A0E0", [[.098, .17], [.098, .195]], 10); };
  const pack_eau = m => { for (const x of [-.18, 0, .18]) for (const z of [-.09, .09]) m.dans({ x, z }, q => bouteille(q, "#A8DCF4", "#2C74C8", "#F8F8FC", { h: .46, r: .082 })); boite(m, "#E8F4FC", 0, .12, 0, .56, .03, .36); m.peint("#2C74C8", "uni"); barre(m, [-.09, .46, 0], [0, .55, 0], .012); barre(m, [0, .55, 0], [.09, .46, 0], .012); };
  const brique = (m, c, motif, { h = .44, l = .19 } = {}) => { boite(m, BLANC, 0, 0, 0, l, h, l); boite(m, c, 0, .02, 0, l + .006, h * .45, l + .006); m.peint(BLANC, "uni").dans({ y: h }, q => { q.plaque([[-l / 2, 0], [l / 2, 0], [0, .1]], -l / 2, l / 2); q.boite(0, .085, 0, .02, .045, l); }); tour(m, c, [[.03, 0], [.03, .035], [0, .037]], 8, -.04, h + .04, .04); motif(m, h * .68, l / 2 + .004); };
  const lait = m => brique(m, "#4C94D8", (q, y, z) => { boule(q, "#FFFFFF", 0, y, z, .055, .055, .006, 10); boule(q, NOIR, -.02, y + .012, z + .006, .012, .016, .003, 6); boule(q, NOIR, .022, y - .014, z + .006, .018, .012, .003, 6); });
  const jus = m => brique(m, "#F8942C", (q, y, z) => { boule(q, "#F89420", 0, y, z, .055, .055, .006, 10); boule(q, VERT, .035, y + .055, z, .028, .012, .005, 6); }, { h: .46 });
  const soda = (m, c = "#E8384C") => { tour(m, ALU, [[.085, 0], [.1, .02]], 12); tour(m, c, [[.1, .02], [.1, .26]], 12); tour(m, ALU, [[.1, .26], [.08, .29], [.06, .285], [0, .285]], 12); boite(m, ALU, .015, .284, 0, .05, .012, .025); tour(m, "#FFFFFF", [[.102, .1], [.102, .17]], 12); boule(m, c, 0, .135, .101, .028, .028, .006, 8); };
  const canettes = m => { soda(m, "#E8384C"); m.dans({ x: -.23, z: .03 }, q => soda(q, "#38A0E0")); m.dans({ x: .23, z: -.03 }, q => soda(q, "#48B45C")); };
  const limonade = m => bouteille(m, "#F8A030", "#E8384C", "#F8D850", { h: .58, r: .11 });
  const conserve = (m, c, dessin, x = 0, z = 0, y = 0) => m.dans({ x, y, z }, q => { tour(q, ALU, [[.12, 0], [.125, .012], [.12, .025]], 12); tour(q, c, [[.12, .025], [.12, .21]], 12); tour(q, ALU, [[.12, .21], [.125, .223], [.115, .235], [.09, .228], [0, .228]], 12); boite(q, ALU, .02, .228, 0, .06, .008, .025); tour(q, BLANC, [[.122, .06], [.122, .18]], 12); dessin(q, .12, .121); });
  const conserves = m => { conserve(m, "#E0483C", (q, y, z) => { boule(q, "#EC3C30", 0, y, z, .045, .042, .008, 9); boule(q, VERT, 0, y + .045, z, .02, .01, .006, 5); }, -.13, .02); conserve(m, "#48A45C", (q, y, z) => { [-1, 0, 1].forEach(i => boule(q, "#7CC848", i * .032, y + (i ? 0 : .018), z, .022, .022, .008, 7)); }, .13, -.02); conserve(m, "#3C74B8", (q, y, z) => { boule(q, "#A8C8E0", -.008, y, z, .05, .025, .008, 9); boule(q, "#A8C8E0", .048, y, z, .018, .03, .006, 5); }, 0, -.02, .236); };
  const bocal = (m, c = "#C8385C", couvercle = "#E8E0D4") => { tour(m, c, [[.1, 0], [.12, .03], [.12, .22], [.095, .26]], 10); tour(m, couvercle, [[.105, .255], [.105, .31], [0, .315]], 12); m.peint("#E4545C", "toile", { e: 5 }).dans({ y: .312 }, q => q.tour([[.108, 0], [.07, .012], [0, .014]], 12)); boite(m, BLANC, 0, .08, .117, .13, .1, .012); boule(m, c, 0, .135, .126, .026, .026, .005, 7); };
  const pain_de_mie = m => { m.peint("#F4D49C", "uni"); [...Array(8)].forEach((_, i) => { const x = -.22 + i * .063; m.dans({ x, ry: Math.PI / 2 }, q => { q.peint("#C88C48", "uni").plaque([[-.13, 0], [.13, 0], [.13, .17], [.15, .21], [.11, .26], [-.11, .26], [-.15, .21], [-.13, .17]], -.028, .028); q.peint("#FCE8BC", "uni").plaque([[-.11, .02], [.11, .02], [.11, .17], [.125, .205], [.095, .24], [-.095, .24], [-.125, .205], [-.11, .17]], -.031, .031); }); }); boite(m, "#3C84D0", -.03, 0, 0, .11, .272, .315); boite(m, BLANC, -.03, .09, .16, .09, .1, .008); boule(m, "#E8A848", -.03, .14, .166, .028, .022, .004, 8); };
  const baguettes = m => { [[-.08, .06, 0], [.08, .06, .03], [0, .14, -.02]].forEach(([z, y, a]) => m.dans({ z, y, ry: a }, q => { q.peint("#D8943C", "uni").membre([[-.38, 0, 0, .025], [-.3, 0, 0, .062], [.3, 0, 0, .062], [.38, 0, 0, .025]], 8); q.peint("#FCE4B4", "uni"); [-.2, -.07, .06, .19].forEach(x => q.dans({ x, y: .058, ry: .6 }, v => v.boule(0, 0, 0, .018, .01, .055, 5))); })); };
  const croissant = m => { const P = [...Array(7)].map((_, i) => { const a = -1.3 + i / 6 * 2.6; return [Math.sin(a) * .22, .07, -Math.cos(a) * .22 + .15, .02 + Math.cos(a * 1.05) * .065]; }); for (let i = 0; i < 6; i++) m.peint(i % 2 ? "#D89038" : "#ECA84C", "uni").membre([P[i], P[i + 1]], 8); };
  const oeufs = m => { boite(m, "#B8A488", 0, 0, 0, .56, .09, .28, { r: -.02 }); m.peint("#B8A488", "uni").dans({ y: .09, z: -.14, rx: -1.9 }, q => q.boite(0, -.02, .13, .56, .04, .27)); for (let i = 0; i < 4; i++) [-.065, .065].forEach((z, j) => boule(m, (i + j) % 3 ? "#F4DCC0" : "#D8A878", -.195 + i * .13, .11, z, .052, .066, .052, 8)); };
  const fromage = m => { tour(m, "#F8C838", [[.17, 0], [.18, .03], [.18, .12], [.17, .14], [0, .142]], 12, -.13); m.peint("#C8385C", "uni").dans({ x: -.13 }, q => q.tour([[.183, .045], [.183, .1]], 12)); m.dans({ x: .2, z: .06, ry: -.5 }, q => { q.peint("#F8D458", "uni").plaque([[-.13, 0], [.13, 0], [.13, .14], [-.13, .05]], -.08, .08); [[.06, .07], [-.02, .03], [.08, .03]].forEach(([x, y]) => boule(q, "#D8A828", x, y, .082, .017, .017, .005, 6)); }); };
  const yaourts = m => { [[-.13, "#F27BA8"], [.03, "#F8D850"], [.19, "#8C70C8"], [-.05, "#E8384C"]].forEach(([x, c], i) => m.dans({ x: x - .03, z: i === 3 ? .15 : -.02 }, q => { tour(q, BLANC, [[.052, 0], [.075, .15]], 10); tour(q, ALU, [[.082, .15], [.082, .16], [0, .162]], 10); tour(q, c, [[.062, .05], [.071, .11]], 10); })); };
  const beurre = m => { boite(m, "#F4F0E4", 0, 0, 0, .4, .02, .24); boite(m, "#F8D850", -.04, .02, 0, .26, .1, .15, { r: .008 }); boite(m, BLANC, -.04, .02, 0, .14, .105, .156); boule(m, "#48A45C", -.04, .126, 0, .03, .004, .03, 8); boite(m, "#FCE890", .15, .02, .02, .06, .08, .13, { r: .005 }); };
  const glace = m => { tour(m, "#F8A0BC", [[.12, 0], [.15, .2]], 12); tour(m, BLANC, [[.16, .2], [.16, .235], [0, .24]], 12); tour(m, BLANC, [[.133, .07], [.144, .15]], 12); boule(m, "#F8F0D0", -.03, .11, .143, .03, .03, .008, 8); boule(m, "#8C5C44", .035, .11, .143, .03, .03, .008, 8); };

  /* ── épicerie et plats préparés ── */
  const paquet = (m, c, l, h, p, dessin) => { boite(m, c, 0, 0, 0, l, h, p); boite(m, BLANC, 0, h * .66, p / 2 + .002, l * .78, h * .16, .008); boite(m, NOIR, 0, h * .72, p / 2 + .008, l * .5, h * .035, .004); dessin(m, h * .34, p / 2 + .006); };
  const cereales = m => paquet(m, "#F8B028", .3, .44, .12, (q, y, z) => { q.peint("#3C84D0", "uni").boite(0, y - .09, z, .2, .075, .02, { r: .025 }); [[-.06, 0], [0, .025], [.055, .005], [-.02, -.01]].forEach(([dx, dy]) => anneau(q.peint("#D87820", "uni"), dx, y + dy, z + .012, .024, .01, 8, 4)); });
  const pates = m => paquet(m, "#2C5CA8", .24, .42, .09, (q, y, z) => { boite(q, "#E8F4FC", 0, y - .11, z, .17, .2, .006); q.peint("#F8CC50", "uni"); for (let i = 0; i < 9; i++) q.membre([[-.07 + i * .017, y - .1, z + .008, .007], [-.06 + i * .016 + (i % 3) * .008, y + .08, z + .008, .007]], 4); });
  const riz = m => { tour(m, "#F4ECD8", [[.13, 0], [.16, .04], [.15, .24], [.1, .34], [.05, .36], [.08, .42], [0, .43]], 10); tour(m, "#48A45C", [[.161, .08], [.157, .18]], 10); m.peint("#FFFFFF", "uni"); [[-.03, .12], [.02, .14], [0, .11], [.04, .11]].forEach(([x, y]) => m.boule(x, y, .161, .012, .02, .006, 5)); };
  const chocolat = m => { m.dans({ rx: -.2 }, q => { boite(q, "#6C3C2C", 0, .02, 0, .26, .4, .035); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) boite(q, "#84503C", -.065 + j * .13, .25 + i * .052, .02, .11, .042, .012); boite(q, "#8C4CA0", 0, .02, .005, .275, .2, .045); boite(q, ALU, 0, .22, .005, .275, .02, .046); boite(q, "#F8D850", 0, .1, .029, .17, .05, .008); }); };
  const chips = m => { m.peint("#E8384C", "uni").loft([[0, .15, .02], [.03, .17, .05], [.2, .18, .1], [.36, .16, .06], [.4, .15, .012]], 10); boite(m, "#E8384C", 0, .395, 0, .31, .05, .025); boule(m, "#F8D850", 0, .2, .095, .1, .075, .012, 10); boule(m, "#FCE8A0", .03, .21, .108, .05, .035, .005, 8); boite(m, BLANC, 0, .3, .09, .18, .045, .008); };
  const pizza = m => { tour(m, "#E0A854", [[.3, 0], [.32, .025], [.28, .045]], 14); disque(m, "#E4503C", 0, .02, 0, .27, .02, 14); disque(m, "#F8DC78", 0, .038, 0, .24, .008, 12); for (let i = 0; i < 7; i++) { const a = i * 2.39996, d = i ? .14 : 0; disque(m, "#C83840", Math.sin(a) * d, .046, Math.cos(a) * d, .045, .012, 8); } m.peint(VERT, "uni"); for (let i = 0; i < 6; i++) { const a = i * 1.9 + .7; m.boule(Math.sin(a) * .19, .055, Math.cos(a) * .19, .03, .007, .018, 5); } };
  const lasagnes = m => { boite(m, "#3C3848", 0, 0, 0, .5, .11, .34, { r: -.025 }); ["#F8D078", "#C84830", "#F8E8C0"].forEach((c, i) => boite(m, c, 0, .05 + i * .03, 0, .45, .03, .29)); for (let i = 0; i < 16; i++) boule(m, i % 3 ? "#F0B040" : "#D87828", -.18 + (i % 5) * .09 + (i % 2) * .02, .14, -.09 + Math.floor(i / 5) * .065, .04, .012, .035, 6); };
  const sushis = m => { boite(m, NOIR, 0, 0, 0, .6, .04, .34); [-.2, -.06].forEach((x, i) => [-.07, .08].forEach((z, j) => { boule(m, "#FCFAF4", x, .075, z, .055, .036, .075, 8); boule(m, (i + j) % 2 ? "#F88458" : "#E8445C", x, .108, z, .05, .022, .085, 8); })); [.1, .21].forEach((x, i) => [-.07, .08].forEach((z, j) => { tour(m, "#1C3428", [[.052, 0], [.052, .08]], 9, x, .04, z); disque(m, "#FCFAF4", x, .118, z, .046, .006, 9); boule(m, (i + j) % 2 ? "#F8A030" : "#6CB454", x, .128, z, .018, .012, .018, 6); })); boule(m, "#9CD060", .27, .06, .12, .025, .025, .025, 6); };
  const sandwich = m => { const tri = (c, y, h, k) => m.peint(c, "uni").dans({ y, rx: -Math.PI / 2 }, q => q.plaque([[-.22 * k, -.15 * k], [.22 * k, -.15 * k], [0, .19 * k]], 0, h)); tri("#D89C50", 0, .012, 1.02); tri("#FCE8BC", .012, .048, 1); tri("#86C850", .06, .022, 1.07); tri("#F090A0", .082, .026, 1.02); tri("#F8D850", .108, .018, 1.04); tri("#E8443C", .126, .022, .96); tri("#FCE8BC", .148, .048, 1); tri("#D89C50", .196, .012, 1.02); };
  const bol_salade = m => { tour(m, "#C8E4F4", [[.13, 0], [.24, .13], [.25, .145]], 12); disque(m, "#86C850", 0, .11, 0, .23, .01, 12); [[-.1, -.05, "#EC3C30"], [.09, -.08, "#F8E4B0"], [.06, .09, "#F8A030"], [-.07, .09, "#8C4CA0"], [0, 0, "#CCEC9C"], [.13, .03, "#EC3C30"], [-.14, .03, "#F4F0D8"]].forEach(([x, z, c], i) => { boule(m, c, x, .14, z, .045, .035, .045, 6); boule(m, i % 2 ? VERT : "#A4D868", x * .6 + .03, .135, z * 1.3, .055, .014, .035, 5); }); };
  const nouilles = m => { tour(m, BLANC, [[.11, 0], [.17, .24], [.18, .26]], 12); tour(m, "#E8384C", [[.128, .07], [.159, .19]], 12); disque(m, "#F8C868", 0, .235, 0, .165, .01, 12); m.peint("#FCE098", "uni"); for (let i = 0; i < 8; i++) { const z = -.11 + i * .03; m.membre([[-.12, .25, z, .01], [-.04, .265, z + .03, .01], [.05, .25, z - .01, .01], [.12, .26, z + .01, .01]], 4); } boule(m, "#FCFAF4", -.06, .275, .02, .05, .02, .04, 7); boule(m, "#F8A830", -.06, .292, .02, .022, .012, .022, 6); boule(m, "#F090A0", .07, .27, -.03, .035, .012, .035, 7); [-1, 1].forEach(s => barre(m.peint("#C89C6C", "uni"), [.02 + s * .02, .26, .04], [.3 + s * .05, .42, .1], .009, 4)); boule(m, "#E8384C", 0, .14, .152, .04, .04, .01, 8); };

  /* ── la liste des produits : nom, dessin, rayon ── */
  const P = {
    pomme: ["Pomme", pomme, "fruit"], orange: ["Orange", orange, "fruit"], citron: ["Citron", citron, "fruit"], poire: ["Poire", poire, "fruit"], banane: ["Bananes", banane, "fruit"], fraises: ["Barquette de fraises", fraises, "fruit"], raisin: ["Grappe de raisin", raisin, "fruit"], cerises: ["Cerises", cerises, "fruit"], pasteque: ["Pastèque", pasteque, "fruit"], ananas: ["Ananas", ananas, "fruit"],
    carottes: ["Carottes", carotte, "legume"], tomates: ["Tomates", tomates, "legume"], brocoli: ["Brocoli", brocoli, "legume"], chou_fleur: ["Chou-fleur", chou_fleur, "legume"], patates: ["Pommes de terre", pommes_de_terre, "legume"], oignons: ["Oignons", oignons, "legume"], poivrons: ["Poivrons", poivrons, "legume"], aubergine: ["Aubergine", aubergine, "legume"], concombre: ["Concombre", concombre, "legume"], salade: ["Salade", salade, "legume"], champignons: ["Champignons", champignons, "legume"],
    steak: ["Steaks", steak, "viande"], cotelettes: ["Côtelettes", cotelettes, "viande"], poulet: ["Poulet", poulet, "viande"], saucisses: ["Saucisses", saucisses, "viande"], jambon: ["Jambon tranché", jambon, "viande"], saumon: ["Pavés de saumon", saumon, "viande"],
    eau: ["Bouteille d'eau", eau, "boisson"], pack_eau: ["Pack d'eau", pack_eau, "boisson"], lait: ["Brique de lait", lait, "boisson"], jus: ["Jus d'orange", jus, "boisson"], limonade: ["Soda en bouteille", limonade, "boisson"], canettes: ["Canettes", canettes, "boisson"],
    pain_de_mie: ["Pain de mie", pain_de_mie, "boulange"], baguettes: ["Baguettes", baguettes, "boulange"], croissant: ["Croissant", croissant, "boulange"],
    oeufs: ["Boîte d'œufs", oeufs, "frais"], fromage: ["Fromages", fromage, "frais"], yaourts: ["Yaourts", yaourts, "frais"], beurre: ["Beurre", beurre, "frais"], glace: ["Pot de glace", glace, "frais"],
    conserves: ["Conserves", conserves, "epicerie"], confiture: ["Bocal de confiture", bocal, "epicerie"], cereales: ["Céréales", cereales, "epicerie"], pates: ["Paquet de pâtes", pates, "epicerie"], riz: ["Sac de riz", riz, "epicerie"], chocolat: ["Tablette de chocolat", chocolat, "epicerie"], chips: ["Chips", chips, "epicerie"],
    pizza: ["Pizza", pizza, "plat"], lasagnes: ["Lasagnes", lasagnes, "plat"], sushis: ["Plateau de sushis", sushis, "plat"], sandwich: ["Sandwich", sandwich, "plat"], bol_salade: ["Salade composée", bol_salade, "plat"], nouilles: ["Bol de nouilles", nouilles, "plat"]
  };
  Aurore.produits = P;
  const du = rayon => Object.values(P).filter(p => p[2] === rayon).map(p => p[1]);
  const pose = (m, f, x, y, z, s = 1, ry = 0) => m.dans({ x, y, z, s, ry }, q => f(q));

  /* un produit seul, agrandi sur son plateau */
  const seul = f => (m, seed) => { sol(m, .52, .46, { c: "#E4D8C4", t: "bois", bord: "#A8907C" }); m.dans({ s: 1.25, ry: -.15 }, q => f(q)); m.emprise = [1.1, 1]; };

  /* ── les rayons ── */
  const parterre = (m, rx, rz) => sol(m, rx, rz, { c: "#E4E0E8", t: "carreau", bord: "#9C94A8" });
  const panneau = (m, x, y, z, c, f) => { boite(m, c, x, y, z, .62, .3, .04); boite(m, BLANC, x, y + .03, z + .025, .54, .24, .008); f(m, x, y + .06, z + .06); };
  /* une gondole à trois planches : un produit par case */
  function gondole(m, r, produits, c, w = 2.0, { icone = produits[0], froid = false, profond = true } = {}) {
    boite(m, nuance(c, .72), 0, 0, 0, w + .06, .1, .62); boite(m, froid ? "#E4F4FC" : "#E8E4DC", 0, .1, -.25, w, 1.3, .08);
    [-1, 1].forEach(s => boite(m, c, s * w / 2, .1, -.06, .06, 1.3, .5));
    const n = Math.round(w / .36);
    [.1, .54, .98].forEach((y, j) => { boite(m, "#D8D4E0", 0, y, -.04, w - .06, .035, .46); boite(m, c, 0, y - .005, .2, w - .06, .05, .012); for (let i = 0; i < n; i++) { const f = produits[(i + j * 2) % produits.length], x = -w / 2 + (i + .5) * w / n; if (profond) pose(m, f, x, y + .035, -.12, .52); pose(m, f, x + rng(r, -.015, .015), y + .035, .09, .52); boite(m, "#F8D850", x, y - .002, .208, .09, .034, .006); } });
    boite(m, c, 0, 1.4, -.03, w + .1, .09, .56);
    if (froid) { m.peint("#E8FCFF", "lueur").boite(0, 1.37, .17, w - .1, .025, .05); }
    panneau(m, 0, 1.49, .1, c, (q, x, y, z) => pose(q, icone, x, y, z, .46));
  }
  const rayon = (produits, c, opts) => (m, seed) => { const r = DS.hasard(seed); parterre(m, 1.45, .95); gondole(m, r, produits, c, 2.0, opts); m.emprise = [2.6, 1.6]; };
  /* l'étal des fruits et légumes : des cagettes inclinées sur deux marches */
  function primeur(m, r, w = 2.1, tas = 4) {
    const F = [pomme, orange, banane, fraises, raisin, citron, poire, ananas], L = [carotte, tomates, brocoli, poivrons, salade, aubergine, champignons, concombre];
    boite(m, "#6C9C50", 0, 0, -.1, w, .32, .78); boite(m, "#4C8440", 0, 0, -.38, w, .68, .24);
    const n = 5, pas = w / n;
    [[.36, .14, F], [.74, -.34, L]].forEach(([y, z, liste], j) => { for (let i = 0; i < n; i++) m.dans({ x: -w / 2 + (i + .5) * pas, y: y - .02, z, rx: .24 }, q => { q.peint("#C0925E", "bois", { e: 2 }).boite(0, 0, 0, pas - .04, .03, .42); [-1, 1].forEach(s => q.boite(s * (pas / 2 - .03), 0, 0, .025, .11, .42)); q.boite(0, 0, .2, pas - .04, .09, .025); const f = liste[(i + j * 3 + Math.floor(r() * 2)) % liste.length]; [[-.08, -.09], [.08, -.09], [-.08, .09], [.08, .09]].slice(4 - tas).forEach(([dx, dz]) => pose(q, f, dx, .03, dz, .42, rng(r, -.5, .5))); }); });
    barre(m.peint("#8A6450", "bois"), [-w / 2, .6, -.52], [-w / 2, 1.55, -.52], .028); barre(m, [w / 2, .6, -.52], [w / 2, 1.55, -.52], .028);
    for (let i = 0; i < 10; i++) boite(m, i % 2 ? BLANC : "#48A45C", -w / 2 + (i + .5) * w / 10, 1.48, -.42, w / 10, .18, .04);
  }
  function rayon_primeur(m, seed) { const r = DS.hasard(seed); parterre(m, 1.5, 1.1); primeur(m, r); m.emprise = [2.6, 1.8]; }
  /* le comptoir vitré du boucher */
  function boucherie(m, r, w = 2.0) {
    boite(m, "#C8384C", 0, 0, 0, w, .46, .66); for (let i = 0; i < 9; i++) boite(m, BLANC, -w / 2 + (i + .5) * w / 9, .06, .335, w / 22, .34, .012);
    boite(m, "#E8E4EC", 0, .46, 0, w + .06, .04, .72);
    [steak, cotelettes, poulet, saucisses, jambon].forEach((f, i) => pose(m, f, -w / 2 + (i + .5) * w / 5, .51, .02, .68));
    m.peint(ALU, "metal"); [-1, 1].forEach(s => { barre(m, [s * w / 2, .5, .33], [s * w / 2, .82, .24], .016); barre(m, [s * w / 2, .82, .24], [s * w / 2, .84, -.3], .016); barre(m, [s * w / 2, .5, -.3], [s * w / 2, .84, -.3], .016); }); barre(m, [-w / 2, .82, .24], [w / 2, .82, .24], .012);
    boite(m, BLANC, 0, .5, -.5, w, .98, .08); barre(m.peint(ALU, "metal"), [-w / 2 + .1, 1.34, -.42], [w / 2 - .1, 1.34, -.42], .016);
    for (let i = 0; i < 7; i++) { const x = -w / 2 + .25 + i * (w - .5) / 6; barre(m.peint(ALU, "metal"), [x, 1.34, -.42], [x, 1.22, -.4], .007, 3); m.peint(i % 2 ? "#A83444" : "#C85448", "uni").membre([[x, 1.22, -.4, .012], [x, 1.12, -.4, .045], [x, .94, -.4, .05], [x, .88, -.4, .02]], 7); tour(m, BLANC, [[.046, 0], [.046, .025]], 7, x, 1.05, -.4); }
    for (let i = 0; i < 10; i++) boite(m, i % 2 ? BLANC : "#C8384C", -w / 2 + (i + .5) * w / 10, 1.48, -.48, w / 10, .18, .06);
  }
  function rayon_boucherie(m, seed) { const r = DS.hasard(seed); parterre(m, 1.4, 1.0); boucherie(m, r); m.emprise = [2.5, 1.7]; }
  function caddie(m, r) {
    m.peint(ALU, "metal");
    const haut = [[-.44, .72, -.27], [.4, .72, -.27], [.4, .72, .27], [-.44, .72, .27]], bas = [[-.34, .32, -.2], [.28, .32, -.2], [.28, .32, .2], [-.34, .32, .2]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; barre(m, haut[i], haut[j], .018); barre(m, bas[i], bas[j], .014); barre(m, haut[i], bas[i], .012); for (let k = 1; k < 5; k++) { const t = k / 5, a = haut[i].map((v, n) => v + (haut[j][n] - v) * t), b = bas[i].map((v, n) => v + (bas[j][n] - v) * t); barre(m, a, b, .007, 3); } barre(m, haut[i].map((v, n) => (v + bas[i][n]) / 2), haut[j].map((v, n) => (v + bas[j][n]) / 2), .007, 3); }
    for (let k = -3; k <= 3; k++) barre(m, [-.34 + (k + 3) * .103, .32, -.2], [-.34 + (k + 3) * .103, .32, .2], .007, 3);
    [-1, 1].forEach(s => { barre(m, [-.44, .72, s * .27], [-.56, .86, s * .27], .016); barre(m, [-.34, .32, s * .2], [-.38, .08, s * .22], .016); barre(m, [.28, .32, s * .2], [.34, .08, s * .22], .016); barre(m, [-.38, .14, s * .22], [.34, .14, s * .22], .012); [-.38, .34].forEach(x => rouleau(m.peint(NOIR, "uni"), x, .065, s * .22, .065, .05, "z", 10)); m.peint(ALU, "metal"); });
    barre(m.peint("#E8384C", "uni"), [-.56, .86, -.3], [-.56, .86, .3], .028);
    [[pain_de_mie, -.14, .36, -.04], [lait, .14, .36, -.08], [jus, .2, .36, .1], [cereales, -.24, .36, .08], [pack_eau, .02, .36, .06]].forEach(([f, x, y, z]) => pose(m, f, x, y, z, .68, rng(r, -.5, .5)));
    [[baguettes, -.06, .66, -.02], [ananas, .22, .52, .02], [pizza, -.16, .64, .06], [pomme, .06, .6, .14]].forEach(([f, x, y, z]) => pose(m, f, x, y, z, .62, rng(r, -.6, .6)));
  }
  function chariot_plein(m, seed) { const r = DS.hasard(seed); parterre(m, .95, .75); caddie(m, r); m.emprise = [1.5, 1.1]; }
  function caisse_marche(m, r) {
    boite(m, "#3C84D0", 0, 0, 0, 1.5, .52, .58); boite(m, "#E8E4EC", 0, .52, 0, 1.56, .05, .64);
    boite(m, NOIR, -.28, .57, 0, .86, .016, .4); [[lait, -.58], [tomates, -.4], [conserves, -.18], [yaourts, .05]].forEach(([f, x]) => pose(m, f, x, .586, .02, .45, rng(r, -.4, .4)));
    boite(m, NOIR, .38, .57, -.06, .22, .12, .2); m.peint("#9CECFC", "lueur").boite(.38, .71, -.1, .2, .13, .02); boite(m, NOIR, .38, .69, -.12, .23, .16, .02);
    barre(m.peint(ALU, "metal"), [.62, .57, -.2], [.62, 1.2, -.2], .02); boite(m, "#48C05C", .62, 1.2, -.2, .18, .16, .1); boite(m, BLANC, .62, 1.25, -.145, .04, .07, .006);
    boite(m, "#F8D850", .68, .57, .14, .16, .1, .2); m.dans({ x: 1.02, z: .12 }, q => { q.peint("#C8A878", "toile", { e: 4 }).boite(0, 0, 0, .3, .34, .2, { r: -.015 }); pose(q, baguettes, 0, .36, 0, .42, 1.3); pose(q, pomme, -.06, .33, .02, .4); });
  }
  function caisse_seule(m, seed) { const r = DS.hasard(seed); parterre(m, 1.4, .85); caisse_marche(m, r); m.emprise = [2.4, 1.4]; }
  /* toute la supérette, en pièce ouverte */
  function superette(m, seed) {
    const r = DS.hasard(seed), W = 7.2, D = 5.0, x0 = -W / 2, z0 = -D / 2;
    m.peint("#7C6470", "pierre").boite(-.05, -.22, -.05, W + .2, .14, D + .2);
    m.plancher = .8;
    m.peint("#E4E0E8", "carreau", { e: 2.2 }).boite(0, -.08, 0, W, .08, D);
    m.peint("#CCE4D4", "papier").boite(0, -.08, z0 - .05, W + .2, 1.98, .1).boite(x0 - .05, -.08, 0, .1, 1.98, D);
    m.plancher = 0;
    boite(m, "#48A45C", 0, 1.7, z0 + .01, W, .16, .02); boite(m, "#48A45C", x0 + .01, 1.7, 0, .02, .16, D);
    m.dans({ x: -2.1, z: z0 + .62 }, q => primeur(q, r, 2.3, 3));
    m.dans({ x: .35, z: z0 + .58 }, q => boucherie(q, r, 2.1));
    m.dans({ x: 2.55, z: z0 + .36 }, q => gondole(q, r, du("frais"), "#5CB4DC", 1.7, { froid: true, profond: false }));
    m.dans({ x: x0 + .36, z: .55, ry: Math.PI / 2 }, q => gondole(q, r, du("boisson"), "#3C84D0", 2.6, { profond: false }));
    m.dans({ x: -1.0, z: .1 }, q => gondole(q, r, du("epicerie"), "#E89428", 2.1, { profond: false }));
    m.dans({ x: 1.5, z: .1 }, q => gondole(q, r, du("boulange").concat(du("plat")), "#C8506C", 2.1, { profond: false }));
    m.dans({ x: -.3, z: 1.7 }, q => caisse_marche(q, r)); m.dans({ x: 2.4, z: 1.55, ry: -2.3 }, q => caddie(q, r));
    m.dans({ x: -2.1, z: 1.7, ry: .5 }, q => caddie(q, r));
    plante(m, r, 3.25, 0, 2.15, 1.7);
    m.emprise = [7.6, 5.4];
  }

  ajoute("supermarche", "Supermarché -aurore-", [
    ["superette", "La supérette entière", superette], ["primeur", "Rayon fruits et légumes", rayon_primeur], ["boucher", "Rayon boucherie", rayon_boucherie],
    ["boissons_rayon", "Rayon boissons", rayon(du("boisson"), "#3C84D0")], ["epicerie_rayon", "Rayon épicerie", rayon(du("epicerie"), "#E89428")], ["frais_rayon", "Rayon frais", rayon(du("frais"), "#5CB4DC", { froid: true })], ["plats_rayon", "Rayon pains et plats préparés", rayon(du("boulange").concat(du("plat")), "#C8506C")],
    ["caddie", "Caddie rempli", chariot_plein], ["caisse", "Caisse", caisse_seule]]);
  ajoute("produits", "Produits -aurore-", Object.entries(P).map(([id, [nom, f]]) => [id, nom, seul(f)]));
})();
