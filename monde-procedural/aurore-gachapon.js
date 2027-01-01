/* ════ -aurore- : le gachapon ════
   Une partie : la pièce tombe, la manivelle tourne, les capsules sautent, une capsule sort, s'ouvre, la surprise salue. */
(() => {
  const { TAU, pick, nuance, ajoute, paves, anneau, barre, rouleau, partie, cles } = Aurore;
  const GAIS = ["#F0545C", "#38A8E0", "#48C490", "#F8B830", "#A878E0", "#F880AC"], NOIR = "#3C3448", CHROME = "#E0E4F0", BLANC = "#FFF8EC", D = 7;

  const figurine = {
    grenouille(q) { q.peint("#8CD070", "uni").boule(0, .055, 0, .075, .06, .065, 12).boule(0, .13, 0, .085, .062, .07, 12); [-1, 1].forEach(s => { q.peint("#8CD070", "uni").boule(s * .048, .19, .01, .03, .03, .028, 9).boule(s * .06, .015, .045, .03, .018, .038, 8); q.peint(NOIR, "uni").boule(s * .048, .195, .036, .013, .017, .008, 8); q.peint("#F8A0B0", "uni").boule(s * .055, .12, .064, .018, .011, .008, 7); }); },
    chat(q) { q.peint("#F8C078", "uni").boule(0, .055, 0, .065, .06, .055, 12).boule(0, .15, 0, .08, .072, .07, 12); [-1, 1].forEach(s => { q.peint("#F8C078", "uni").dans({ x: s * .052, y: .2, rz: -s * .4 }, p => p.tour([[.028, 0], [0, .055]], 6)); q.peint(NOIR, "uni").boule(s * .03, .16, .068, .011, .015, .008, 8); q.peint("#F8A0B0", "uni").boule(s * .05, .13, .06, .015, .01, .008, 7); }); q.peint("#F8C078", "uni").membre([[.05, .04, -.04, .018], [.11, .07, -.03, .016], [.1, .13, -.02, .012]], 6); },
    lapin(q) { q.peint(BLANC, "uni").boule(0, .055, 0, .062, .06, .055, 12).boule(0, .145, 0, .074, .066, .064, 12); [-1, 1].forEach(s => { q.peint(BLANC, "uni").dans({ x: s * .032, y: .235, rz: -s * .18 }, p => p.boule(0, 0, 0, .022, .062, .016, 9)); q.peint("#F8A0B0", "uni").dans({ x: s * .032, y: .235, rz: -s * .18 }, p => p.boule(0, 0, .013, .01, .042, .005, 7)).boule(s * .045, .128, .056, .015, .01, .008, 7); q.peint(NOIR, "uni").boule(s * .028, .155, .061, .01, .014, .008, 8); }); },
    etoile(q) { const P = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i / 10 * TAU, k = i % 2 ? .055 : .115; return [Math.cos(a) * k, .12 + Math.sin(a) * k]; }); q.peint("#FFE060", "lueur"); for (let i = 0; i < 10; i++) { const a = P[i], b = P[(i + 1) % 10]; q.tri([0, .12, .04], [...a, 0], [...b, 0]).tri([0, .12, -.04], [...b, 0], [...a, 0]); } q.peint(NOIR, "uni"); [-1, 1].forEach(s => q.boule(s * .026, .125, .038, .008, .013, .006, 7)); },
  };

  const gachapon = (surprise, teinte) => (m, seed) => {
    const r = DS.hasard(seed), c = teinte || pick(r, ["#F4686C", "#4CB8E8", "#5CCCA0", "#F890B8", "#B490E8"]), lot = surprise || pick(r, Object.keys(figurine)), k = pick(r, GAIS);
    paves(m, 1.1, 1.05);
    /* le pied, le corps et la goulotte */
    m.peint(NOIR, "uni").tour([[.36, 0], [.36, .05], [.3, .07]], 20);
    m.peint(c, "uni").tour([[.3, .07], [.24, .3], [.27, .56], [.34, .62], [.34, .74], [.3, .78]], 20);
    m.peint(BLANC, "uni").boite(0, .22, .25, .34, .42, .1, { r: .02 });
    m.peint(CHROME, "metal"); anneau(m, 0, .49, .305, .09, .016, 20, 6); m.boite(.115, .58, .305, .05, .08, .012);
    m.peint(NOIR, "uni").boite(.115, .6, .312, .012, .045, .006).boite(0, .22, .302, .2, .14, .012, { r: .02 });
    m.peint(CHROME, "metal").boite(0, .19, .34, .24, .025, .1);
    /* le globe, son couvercle et son enseigne */
    m.peint("#E4F8FF", "uni").boule(0, 1.06, 0, .25, .26, .25, 18);
    m.peint(c, "uni").tour([[.2, .76], [.25, .8]], 20).tour([[.18, 1.31], [.2, 1.36], [.1, 1.43]], 20).boule(0, 1.47, 0, .06, .06, .06, 10);
    m.peint(BLANC, "uni").boite(0, 1.52, 0, .5, .17, .07, { r: .02 });
    for (let i = 0; i < 5; i++) m.peint(GAIS[(i + seed) % 6], "lueur").boule(-.18 + i * .09, 1.605, .04, .03, .03, .012, 8);
    /* les capsules, en trois paquets qui sautillent quand la manivelle tourne */
    for (let g = 0; g < 3; g++) partie(m, "capsules", q => {
      for (let i = g; i < 66; i += 3) { const v = 1 - 2 * (i + .5) / 66, w = Math.sqrt(1 - v * v), a = i * 2.39996; if (v > .86 || v < -.86) continue;
        q.peint(v > .3 && i % 2 ? "#E4F8FF" : GAIS[(i * 5) % 6], "uni").boule(Math.sin(a) * w * .25, v * .26, Math.cos(a) * w * .25, .066, .066, .066, 8); }
    }, { duree: D, place: t => { const j = t > 1.4 && t < 2.8 ? Math.sin((t - 1.4) * 14 + g * 2.1) * .018 * Math.sin((t - 1.4) / 1.4 * Math.PI) : 0; return { y: 1.06 + Math.abs(j), ry: j * 5 }; } });
    /* la pièce, puis la manivelle */
    partie(m, "piece", q => rouleau(q.peint("#F8D050", "metal"), 0, 0, 0, .045, .012, "z", 14), { duree: D, place: cles([[0, { x: .115, y: .95, z: .42, s: .001 }], [.2, { x: .115, y: .92, z: .4, s: 1 }], [.9, { x: .115, y: .63, z: .325, s: 1 }], [1.15, { x: .115, y: .62, z: .28, s: .001 }], [D, { x: .115, y: .95, z: .42, s: .001 }]]) });
    const tour = cles([[0, { rz: 0 }], [1.3, { rz: 0 }], [2.7, { rz: -TAU }], [D, { rz: -TAU }]]);
    partie(m, "manivelle", q => { q.peint(CHROME, "metal"); rouleau(q, 0, 0, 0, .055, .05, "z", 14); q.boite(0, -.02, .035, .17, .04, .03); q.peint(NOIR, "uni"); [-1, 1].forEach(s => q.boule(s * .085, 0, .05, .028, .028, .028, 9)); }, { duree: D, place: t => ({ y: .49, z: .33, ...tour(t) }) });
    /* la capsule : elle sort, roule, puis ses deux moitiés s'écartent */
    const chemin = [[0, 0, .3, .24, .001], [2.75, 0, .3, .24, .001], [2.9, 0, .3, .34, 1], [3.3, 0, .09, .46, 1], [3.6, 0, .16, .54, 1], [3.9, 0, .09, .6, 1], [4.4, 0, .09, .62, 1]];
    const capsule = (nom, sens, couleur) => partie(m, nom, q => { q.peint(couleur, "uni").loft(sens > 0 ? [[0, .09, .09], [.045, .078, .078], [.08, .045, .045], [.09, 0, 0]] : [[-.09, 0, 0], [-.08, .045, .045], [-.045, .078, .078], [0, .09, .09]], 14); },
      { duree: D, place: cles([...chemin.map(([t, x, y, z, s]) => [t, { x, y, z, s, rx: 0 }]), [4.7, { x: sens * .06, y: .12 + sens * .06, z: .62, s: 1, rx: 0 }], [5, { x: sens * .22, y: .06, z: .64, s: 1, rx: sens > 0 ? -2.6 : .2 }], [6.5, { x: sens * .22, y: .06, z: .64, s: 1, rx: sens > 0 ? -2.6 : .2 }], [6.9, { x: sens * .22, y: .06, z: .64, s: .001, rx: 0 }], [D, { x: 0, y: .3, z: .24, s: .001, rx: 0 }]]) });
    capsule("capsule_haut", 1, k); capsule("capsule_bas", -1, BLANC);
    const saut = cles([[0, { y: .03, s: .001 }], [4.65, { y: .06, s: .001 }], [5, { y: .36, s: 1.7 }], [5.3, { y: .22, s: 1.45 }], [5.6, { y: .3, s: 1.5 }], [6.5, { y: .3, s: 1.5 }], [6.9, { y: .3, s: .001 }], [D, { y: .03, s: .001 }]]);
    partie(m, "surprise", figurine[lot], { duree: D, place: t => ({ x: 0, z: .68, ...saut(t), ry: t > 4.65 ? (t - 4.65) * 3.4 : 0 }) });
    m.emprise = [1.6, 1.6];
  };
  ajoute("machines", "Machines -aurore-", [["gachapon", "Gachapon", gachapon()], ["gachapon_grenouille", "Gachapon à grenouilles", gachapon("grenouille", "#5CCCA0")], ["gachapon_chat", "Gachapon à chats", gachapon("chat", "#F890B8")], ["gachapon_lapin", "Gachapon à lapins", gachapon("lapin", "#B490E8")]]);
})();
