/* ════ -aurore- : distributeurs et machines, vélos, motos, bateaux, port ════ */
(() => {
  const { TAU, pick, rng, nuance, ajoute, paves, mer, anneau, barre, rouleau } = Aurore;
  const VIFS = ["#D8484C", "#3C84C4", "#3CA87C", "#F0B030", "#8C64C0", "#F07CA0", "#F4F0E8", "#2C6C74"];
  const GOMME = "#34303C", CHROME = "#C8CCD8";

  /* ── distributeurs et machines ── */
  function armoire_machine(m, c, w = .82, h = 1.42, d = .56) {
    m.peint(nuance(c, .6), "metal").boite(0, 0, 0, w + .04, .1, d + .04);
    m.peint(c, "metal").boite(0, .1, 0, w, h, d);
    m.peint(nuance(c, 1.2), "metal").boite(0, h + .1, 0, w + .05, .09, d + .05);
    return d / 2;
  }
  function distributeur_boissons(m, seed) {
    const r = DS.hasard(seed), c = pick(r, VIFS.slice(0, 5));
    paves(m, 1.05, .9);
    const z = armoire_machine(m, c);
    m.peint("#F8F4EC", "lueur").boite(-.05, .68, z, .62, .72, .01);
    for (let j = 0; j < 3; j++) {
      m.peint(nuance(c, .7), "metal").boite(-.05, .7 + j * .23, z + .03, .62, .03, .06);
      for (let i = 0; i < 5; i++) {
        const x = -.31 + i * .13, y = .73 + j * .23, b = pick(r, VIFS);
        m.peint(b, "metal").dans({ x, y, z: z + .045 }, q => q.tour([[.04, 0], [.042, .11], [.028, .14], [.014, .16]], 8));
        m.peint("#F8F8F8", "uni").boite(x, y + .04, z + .087, .055, .04, .006);
        m.peint("#9CF0C8", "lueur").boite(x, y - .052, z + .063, .05, .022, .006);
      }
    }
    m.peint(CHROME, "metal").boite(.33, .7, z + .01, .09, .68, .02);
    m.peint("#2C2834", "uni").boite(.33, 1.2, z + .025, .06, .09, .01).boite(.33, 1.0, z + .025, .012, .07, .01);
    m.peint("#2C2834", "uni").boite(-.05, .26, z + .005, .6, .22, .02);
    m.peint(CHROME, "metal").boite(-.05, .48, z + .035, .64, .04, .05);
    m.peint("#FFF2A8", "lueur").boite(0, 1.44, z + .005, .68, .07, .012);
    for (let i = 0; i < 2; i++) { const x = .6 + i * .1; m.peint(pick(r, VIFS), "metal").dans({ x, z: .38 - i * .2 }, q => q.tour([[.045, 0], [.045, .13], [.03, .14]], 8)); }
    m.emprise = [1.2, 1];
  }
  function distributeur_friandises(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#3C3850", "#A8384C", "#2C6C74", "#5C4C9C"]);
    paves(m, 1.05, .9);
    const z = armoire_machine(m, c, .9, 1.5);
    m.peint("#E8F4FC", "lueur").boite(-.11, .5, z, .6, 1.0, .01);
    for (let j = 0; j < 4; j++) {
      m.peint(CHROME, "metal").boite(-.11, .54 + j * .245, z + .045, .6, .018, .09);
      for (let i = 0; i < 4; i++) {
        const x = -.33 + i * .147, y = .558 + j * .245, p = pick(r, VIFS);
        if (j % 2) m.peint(p, "uni").boite(x, y, z + .05, .1, .15, .045, { rz: .016 });
        else m.peint(p, "uni").boite(x, y, z + .05, .11, .07, .05).boite(x, y + .07, z + .05, .11, .07, .05);
        anneau(m.peint("#8C8C9C", "metal"), x, y + .04, z + .085, .05, .006, 8, 3);
      }
    }
    m.peint(CHROME, "metal").boite(.32, .6, z + .012, .18, .7, .024);
    m.peint("#9CF0C8", "lueur").boite(.32, 1.18, z + .03, .12, .07, .006);
    m.peint("#2C2834", "uni");
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) m.boite(.28 + i * .04, .9 + j * .055, z + .03, .025, .03, .012);
    m.peint("#2C2834", "uni").boite(-.11, .2, z + .008, .6, .2, .02);
    m.emprise = [1.2, 1];
  }
  function capsules(m, seed) {
    const r = DS.hasard(seed);
    paves(m, 1.15, .9);
    for (let k = -1; k <= 1; k++) m.dans({ x: k * .58, ry: k * -.12 }, q => {
      const c = VIFS[(Math.floor(r() * 5) + k + 6) % 6];
      q.peint(c, "metal").boite(0, 0, 0, .48, .5, .44).boite(0, .98, 0, .5, .14, .46);
      q.peint(CHROME, "metal"); [-1, 1].forEach(a => [-1, 1].forEach(b => q.boite(a * .22, .5, b * .2, .04, .48, .04)));
      q.boite(0, .5, -.2, .44, .48, .02);
      for (let i = 0; i < 34; i++) {
        const x = rng(r, -.15, .15), y = .56 + rng(r, 0, .28) * (i / 34 + .3), z = rng(r, -.14, .15);
        q.peint(pick(r, VIFS), "uni").boule(x, y, z, .06, .06, .06, 7);
      }
      q.peint("#F8F4EC", "uni").boite(0, .16, .225, .26, .28, .02);
      q.peint(CHROME, "metal"); rouleau(q, 0, .34, .25, .06, .04, "z"); q.peint("#2C2834", "uni").boite(0, .32, .275, .09, .03, .012).boite(0, .17, .24, .14, .09, .012);
      q.peint("#FFF2A8", "lueur").boite(0, 1.02, .235, .34, .07, .012);
    });
    m.emprise = [2, 1];
  }
  function machine_pince(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#F07CA0", "#3C84C4", "#8C64C0", "#F0B030"]);
    paves(m, 1.05, .95);
    m.peint(c, "metal").boite(0, 0, 0, .86, .62, .7).boite(0, 1.48, 0, .9, .2, .74);
    m.peint(CHROME, "metal"); [-1, 1].forEach(a => [-1, 1].forEach(b => m.boite(a * .4, .62, b * .32, .05, .86, .05)));
    m.peint(nuance(c, 1.3), "uni").boite(0, .62, -.32, .76, .86, .02);
    for (let i = 0; i < 26; i++) {
      const x = rng(r, -.3, .3), z = rng(r, -.22, .24), y = .68 + rng(r, 0, .1), p = pick(r, ["#C48A58", "#F4EEE6", "#F4A8B8", "#94CC64", "#98B4DC", "#F4B060"]);
      m.peint(p, "poil").boule(x, y, z, .085, .08, .08, 7).boule(x, y + .11, z, .07, .066, .066, 7);
      [-1, 1].forEach(s => m.boule(x + s * .05, y + .17, z, .028, .028, .02, 5));
      m.peint("#2C2434", "uni"); [-1, 1].forEach(s => m.boule(x + s * .024, y + .12, z + .063, .01, .012, .006, 4));
    }
    m.peint(CHROME, "metal"); barre(m, [-.36, 1.44, 0], [.36, 1.44, 0], .018); const px = rng(r, -.2, .2);
    barre(m, [px, 1.44, 0], [px, 1.14, 0], .008); m.boule(px, 1.12, 0, .045, .035, .045, 7);
    [-1, 1].forEach(s => m.membre([[px + s * .03, 1.11, 0, .012], [px + s * .11, 1.04, 0, .012], [px + s * .06, .96, 0, .006]], 4));
    m.peint(nuance(c, .8), "metal").boite(0, .46, .42, .5, .1, .16);
    m.peint("#2C2834", "metal"); barre(m, [-.1, .56, .42], [-.08, .68, .42], .012); m.peint("#E0404C", "uni").boule(-.08, .7, .42, .04, .04, .04, 7).boule(.1, .575, .43, .045, .022, .045, 7);
    m.peint("#2C2834", "uni").boite(.22, .1, .352, .22, .2, .012);
    m.peint("#FFF2A8", "lueur").boite(0, 1.52, .373, .74, .12, .012);
    m.emprise = [1.2, 1.1];
  }
  function borne_arcade(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#3C2C64", "#A8344C", "#1C5C6C", "#2C2834"]), k = pick(r, ["#F0B030", "#3CD8C8", "#F07CA0"]);
    paves(m, .95, .95);
    [-1, 1].forEach(s => m.peint(c, "uni").dans({ x: s * .33, ry: -Math.PI / 2 }, q => q.plaque([[-.3, 0], [.3, 0], [.3, .62], [-.3, .62]], -.025, .025).plaque([[-.3, .62], [.36, .62], [.18, .8], [-.3, .8]], -.025, .025).plaque([[-.3, .8], [.12, .8], [.06, 1.3], [-.3, 1.3]], -.025, .025).plaque([[-.3, 1.3], [.22, 1.3], [.22, 1.52], [-.3, 1.52]], -.025, .025)));
    m.peint(nuance(c, .8), "uni").boite(0, 0, -.05, .62, .68, .46).boite(0, .68, -.24, .62, .84, .1);
    m.peint(k, "metal").boite(0, .68, .22, .66, .08, .28);
    m.peint("#2C2834", "metal"); barre(m, [-.16, .76, .24], [-.14, .87, .24], .012); m.peint("#E0404C", "uni").boule(-.14, .89, .24, .036, .036, .036, 7);
    [0, 1, 2].forEach(i => m.peint(VIFS[i], "uni").boule(.04 + i * .09, .775, .24 + (i % 2) * .04, .03, .018, .03, 7));
    m.dans({ y: 1.08, z: -.08, rx: -.16 }, q => {
      q.peint("#15121C", "uni").boite(0, -.24, 0, .6, .48, .03);
      for (let i = 0; i < 24; i++) q.peint(pick(r, ["#6CF08C", "#F0F06C", "#6CC8FF", "#FF7CB0"]), "lueur").boite(-.22 + Math.floor(r() * 12) * .04, -.18 + Math.floor(r() * 9) * .04, .02, .036, .036, .006);
    });
    m.peint(k, "lueur").boite(0, 1.34, .19, .6, .15, .03);
    m.peint("#2C2834", "uni").boite(0, 1.52, -.05, .7, .05, .56);
    m.peint("#2C2834", "uni").boite(0, .28, .19, .18, .2, .012); m.peint("#FF5C5C", "lueur").boite(0, .4, .2, .03, .06, .006);
    m.emprise = [1, 1.1];
  }

  /* ── vélos et motos : ils roulent vers +x ── */
  function roue(m, x, y, R, e, jante = CHROME, rayons = 8) {
    anneau(m.peint(GOMME, "uni"), x, y, 0, R, e, 18, 6);
    anneau(m.peint(jante, "metal"), x, y, 0, R - e, .012, 18, 4);
    m.peint(CHROME, "metal");
    for (let i = 0; i < rayons; i++) { const a = i / rayons * Math.PI; barre(m, [x - Math.cos(a) * (R - e), y - Math.sin(a) * (R - e), 0], [x + Math.cos(a) * (R - e), y + Math.sin(a) * (R - e), 0], .005, 3); }
    rouleau(m, x, y, 0, .035, .1, "z", 8);
  }
  function velo(m, seed, ville) {
    const r = DS.hasard(seed), c = pick(r, VIFS), R = .34, xa = -.48, xv = .5, y = R + .03;
    paves(m, 1.15, .75);
    roue(m, xa, y, R, .035); roue(m, xv, y, R, .035);
    const P = [-.04, y - .04, 0], S = [-.17, y + .36, 0], H = [.33, y + .38, 0], A = [xa, y, 0];
    m.peint(c, "metal");
    barre(m, P, S, .025); barre(m, A, P, .02); barre(m, A, S, .018); barre(m, P, H, .025); barre(m, ville ? [P[0] - .05, P[1] + .18, 0] : S, H, .022);
    barre(m, H, [xv, y, 0], .022); barre(m, H, [.29, y + .52, 0], .018);
    m.peint("#5C4038", "uni").boule(-.19, y + .43, 0, .11, .03, .055, 8); barre(m.peint(CHROME, "metal"), S, [-.19, y + .41, 0], .014);
    m.peint(CHROME, "metal"); barre(m, [.29, y + .52, -.16], [.29, y + .52, .16], .015);
    m.peint(GOMME, "uni"); [-1, 1].forEach(s => barre(m, [.29, y + .52, s * .13], [.24, y + .52, s * .21], .024));
    anneau(m.peint(CHROME, "metal"), P[0], P[1], .05, .09, .014, 12, 4);
    barre(m, [P[0], P[1], .07], [P[0] + .07, P[1] - .1, .09], .012); m.peint(GOMME, "uni").boite(P[0] + .08, P[1] - .13, .12, .08, .03, .06);
    barre(m.peint(CHROME, "metal"), [P[0], P[1], -.07], [P[0] - .07, P[1] + .1, -.09], .012);
    barre(m.peint(GOMME, "uni"), [P[0], P[1] + .09, .05], [A[0], y + .05, .05], .006, 3); barre(m, [P[0], P[1] - .09, .05], [A[0], y - .05, .05], .006, 3);
    if (ville) {
      [xa, xv].forEach(x => m.peint(c, "metal").membre(Array.from({ length: 8 }, (_, i) => { const a = .35 + i / 7 * (Math.PI - .7); return [x + Math.cos(a) * (R + .07), y + Math.sin(a) * (R + .07), 0, .025]; }), 5, { plat: 2.2 }));
      m.dans({ x: .48, y: y + .42 }, q => {
        q.peint("#B8885C", "toile", { e: 2.4 }).boite(0, 0, 0, .24, .17, .26, { r: -.025, rz: -.02 });
        for (let i = 0; i < 6; i++) { const x = rng(r, -.07, .07), z = rng(r, -.08, .08); q.peint("#5E9A6E", "uni").membre([[x, .14, z, .008], [x, .25, z, .006]], 4); q.peint(pick(r, ["#F27BA8", "#F5DF4D", "#F8F4EC", "#E0545C"]), "uni").boule(x, .27, z, .04, .032, .04, 6); }
      });
      m.peint(CHROME, "metal"); barre(m, A, [xa - .02, y + .38, 0], .012); m.boite(xa - .02, y + .38, 0, .28, .02, .14);
    }
    m.emprise = [1.9, .8];
  }
  function moto(m, seed) {
    const r = DS.hasard(seed), c = pick(r, VIFS), R = .3, xa = -.55, xv = .58, y = R + .07;
    paves(m, 1.25, .8);
    roue(m, xa, y, R, .075, "#55505C", 5); roue(m, xv, y, R, .065, "#55505C", 5);
    m.peint("#55505C", "metal"); [-1, 1].forEach(s => { barre(m, [xv, y, s * .09], [.34, y + .5, s * .09], .028); barre(m, [xa, y, s * .1], [-.12, y + .02, s * .1], .028); });
    m.boite(0, y - .12, 0, .34, .26, .2, { r: .04 });
    m.peint(CHROME, "metal"); for (let i = 0; i < 4; i++) m.boite(.02, y - .07 + i * .055, 0, .3 - i * .02, .022, .25);
    [1].forEach(() => { m.membre([[.12, y - .06, .13, .03], [.02, y - .16, .15, .035], [-.4, y - .1, .16, .04], [-.74, y - .03, .16, .05]], 8); });
    m.peint(c, "metal").membre([[-.16, y + .22, 0, .08], [.04, y + .33, 0, .16], [.28, y + .3, 0, .11]], 10, { plat: .85 });
    m.peint(nuance(c, 1.25), "metal").membre([[-.02, y + .46, 0, .02], [.22, y + .43, 0, .02]], 6);
    m.peint("#4C3834", "uni").membre([[-.52, y + .27, 0, .07], [-.3, y + .22, 0, .09], [-.1, y + .24, 0, .08]], 8, { plat: 1.2 });
    m.peint(c, "metal").membre([[-.8, y + .18, 0, .035], [-.62, y + .3, 0, .08], [-.44, y + .24, 0, .09]], 8, { plat: 1.1 });
    m.membre(Array.from({ length: 6 }, (_, i) => { const a = .5 + i / 5 * 1.7; return [xv + Math.cos(a) * (R + .11), y + Math.sin(a) * (R + .11), 0, .035]; }), 6, { plat: 2.4 });
    m.peint(CHROME, "metal"); barre(m, [.34, y + .5, 0], [.28, y + .62, 0], .025); barre(m, [.26, y + .62, -.24], [.26, y + .62, .24], .017);
    m.peint(GOMME, "uni"); [-1, 1].forEach(s => { barre(m, [.26, y + .62, s * .17], [.25, y + .62, s * .27], .028); barre(m.peint(CHROME, "metal"), [.26, y + .63, s * .16], [.3, y + .73, s * .21], .008, 3); m.peint("#9CC8E4", "verre").boule(.3, y + .75, s * .21, .018, .04, .05, 7); m.peint(GOMME, "uni"); });
    m.peint(c, "metal").boule(.44, y + .46, 0, .11, .11, .11, 10); m.peint("#FFF6C8", "lueur").boule(.53, y + .46, 0, .035, .08, .08, 10);
    m.peint("#E0404C", "lueur").boule(-.82, y + .19, 0, .025, .04, .045, 7);
    m.peint("#55505C", "metal"); barre(m, [-.06, y - .1, .12], [-.14, .02, .26], .016);
    m.emprise = [2, .9];
  }
  function scooter(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#8CD0C4", "#F4B4C0", "#F4E0A0", "#D8484C", "#A4B8E8", "#F4F0E8"]), R = .2, y = R + .04;
    paves(m, 1.05, .75);
    roue(m, -.48, y, R, .06, CHROME, 4); roue(m, .52, y, R, .06, CHROME, 4);
    m.peint(c, "metal").membre([[-.72, y + .14, 0, .06], [-.56, y + .24, 0, .19], [-.28, y + .22, 0, .2], [-.12, y + .1, 0, .09]], 10, { plat: 1.05 });
    m.peint(nuance(c, .85), "metal").boite(.06, y - .04, 0, .44, .08, .28);
    m.peint(c, "metal").dans({ x: .34, y: y + .22, rz: -.22 }, q => q.boite(0, -.24, 0, .1, .62, .32, { rz: .05 }));
    m.membre(Array.from({ length: 7 }, (_, i) => { const a = .25 + i / 6 * 2.3; return [.52 + Math.cos(a) * (R + .09), y + Math.sin(a) * (R + .09), 0, .05]; }), 7, { plat: 2 });
    m.peint("#6E4A3C", "uni").membre([[-.56, y + .45, 0, .06], [-.36, y + .44, 0, .085], [-.14, y + .42, 0, .06]], 8, { plat: 1.25 });
    m.peint(CHROME, "metal"); barre(m, [.4, y + .5, 0], [.44, y + .72, 0], .03); barre(m, [.44, y + .72, -.2], [.44, y + .72, .2], .016);
    m.peint(c, "metal").boule(.46, y + .72, 0, .09, .08, .1, 10); m.peint("#FFF6C8", "lueur").boule(.54, y + .72, 0, .025, .055, .06, 8);
    m.peint(GOMME, "uni"); [-1, 1].forEach(s => barre(m, [.44, y + .72, s * .13], [.43, y + .72, s * .23], .025));
    m.peint("#E0404C", "lueur").boule(-.75, y + .16, 0, .02, .035, .045, 6);
    if (r() < .6) { m.peint("#B8885C", "bois", { e: 2 }).boite(-.66, y + .42, 0, .22, .2, .26, { r: .01 }); m.peint(CHROME, "metal").boite(-.62, y + .38, 0, .22, .03, .18); }
    m.emprise = [1.7, .8];
  }

  /* ── bateaux : une coque taillée par couples, proue vers +x ── */
  function coque(m, L, W, H, col, pont, { base = 0, liston = "#F8F4EC" } = {}) {
    const N = 14, sec = i => {
      const t = i / N, x = -L / 2 + t * L, l = W / 2 * Math.max(.02, t < .55 ? .72 + .28 * Math.sin(t / .55 * Math.PI / 2) : Math.cos((t - .55) / .45 * Math.PI / 2) ** .7);
      const h = H * (1 + .28 * (2 * t - 1) ** 2);
      return [[x, base + h, l], [x, base + h * .55, l * .93], [x, base + h * .16, l * .6], [x, base, 0]];
    };
    for (let i = 0; i < N; i++) {
      const a = sec(i), b = sec(i + 1);
      for (let k = 0; k < 3; k++) {
        const teinte = k === 0 ? col : k === 1 ? nuance(col, .86) : "#8C3C44";
        m.peint(teinte, "bois", { e: 2.4 }).quad(a[k], a[k + 1], b[k + 1], b[k]);
        const v = p => [p[0], p[1], -p[2]];
        m.quad(v(b[k]), v(b[k + 1]), v(a[k + 1]), v(a[k]));
      }
      const pa = [a[0][0], a[1][1] + .06, a[0][2] * .93], pb = [b[0][0], b[1][1] + .06, b[0][2] * .93];
      m.peint(pont, "bois", { e: 2.4 }).quad(pa, pb, [pb[0], pb[1], -pb[2]], [pa[0], pa[1], -pa[2]]);
      m.peint(liston, "uni");
      [1, -1].forEach(s => barre(m, [a[0][0], a[0][1], a[0][2] * s], [b[0][0], b[0][1], b[0][2] * s], .028, 4));
    }
    const q = sec(0);
    m.peint(col, "bois").quad(q[0], [q[0][0], q[0][1], -q[0][2]], [q[1][0], q[1][1], -q[1][2]], q[1]).quad(q[1], [q[1][0], q[1][1], -q[1][2]], [q[2][0], q[2][1], -q[2][2]], q[2]).tri(q[2], [q[2][0], q[2][1], -q[2][2]], q[3]);
  }
  const bouee = (m, x, y, z, R = .1) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = (i + 1) / 8 * TAU; m.peint(i % 2 ? "#E0484C" : "#F8F4EC", "uni").membre([[x + Math.cos(a) * R, y + Math.sin(a) * R, z, R * .34], [x + Math.cos(b) * R, y + Math.sin(b) * R, z, R * .34]], 6); } };
  function barque(m, seed) {
    const r = DS.hasard(seed), c = pick(r, VIFS);
    mer(m, 1.35, .95);
    coque(m, 1.6, .7, .3, c, "#B8885C");
    m.peint("#C89C6C", "bois", { e: 2 }); [-.35, .12].forEach(x => m.boite(x, .27, 0, .16, .04, .64));
    m.peint("#A87850", "bois"); [-1, 1].forEach(s => { barre(m, [-.1, .38, s * .34], [.3, .06, s * .82], .018); m.boule(.34, .03, s * .87, .11, .012, .055, 7); });
    m.peint("#D8C8A0", "toile", { e: 3 }).tour([[.1, .24], [.12, .3], [.08, .36]], 10);
    m.emprise = [2.2, 1.8];
  }
  function voilier(m, seed) {
    const r = DS.hasard(seed), c = pick(r, VIFS.slice(0, 6)), voile = pick(r, ["#F8F4EC", "#F8F4EC", "#F4C8A0", "#E8606C"]);
    mer(m, 1.6, 1.05);
    coque(m, 2.0, .74, .34, c, "#C89C6C");
    m.peint("#F8F4EC", "uni").boite(-.34, .36, 0, .58, .22, .44, { r: .04 });
    m.peint("#9CD0E8", "verre"); [-1, 1].forEach(s => [-.48, -.2].forEach(x => m.boite(x, .42, s * .21, .14, .09, .02)));
    m.peint("#A87850", "bois"); barre(m, [.16, .36, 0], [.16, 2.35, 0], .028, 7); barre(m, [.16, .74, 0], [-.72, .74, 0], .018);
    const tri = (a, b, d, col) => m.peint(col, "toile", { e: 1.4 }).tri(a, b, d).tri(a, d, b);
    tri([.13, 2.25, 0], [-.7, .78, 0], [.13, .78, .06], voile);
    tri([.2, 2.1, 0], [.2, .62, .05], [1.02, .5, 0], nuance(voile, .92));
    m.peint(c, "uni").tri([.16, 2.35, 0], [.16, 2.2, 0], [.46, 2.28, 0]).tri([.16, 2.35, 0], [.46, 2.28, 0], [.16, 2.2, 0]);
    m.peint("#6C6878", "uni"); barre(m, [.16, 2.3, 0], [1.08, .44, 0], .006, 3); barre(m, [.16, 2.3, 0], [-.98, .5, 0], .006, 3);
    bouee(m, -.34, .47, .235, .075);
    m.emprise = [2.6, 1.9];
  }
  function chalutier(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#3C6C9C", "#A84440", "#2C7C6C", "#E0A030"]);
    mer(m, 1.7, 1.15);
    coque(m, 2.2, .95, .48, c, "#B8885C");
    m.peint("#F8F4EC", "uni").boite(-.46, .5, 0, .68, .52, .58);
    m.peint(nuance(c, .8), "uni").boite(-.46, 1.02, 0, .82, .08, .7);
    m.peint("#9CD0E8", "verre"); [-1, 1].forEach(s => [-.62, -.42].forEach(x => m.boite(x, .72, s * .29, .15, .18, .02))); [-.14, .14].forEach(z => m.boite(-.11, .72, z, .02, .18, .2));
    m.peint("#E0484C", "metal").dans({ x: -.62, y: 1.1 }, q => q.tour([[.09, 0], [.08, .34]], 9)); m.peint(GOMME, "uni").dans({ x: -.62, y: 1.44 }, q => q.tour([[.095, 0], [.09, .08]], 9));
    m.fumee = [-.62, 1.6, 0];
    m.peint("#8C8494", "metal"); barre(m, [.45, .52, 0], [.45, 1.62, 0], .03); barre(m, [.45, 1.5, 0], [1.02, 1.1, 0], .02); barre(m, [1.02, 1.1, 0], [1.02, .82, 0], .006);
    m.peint("#C8B888", "toile", { e: 4 }).boule(1.02, .74, 0, .11, .1, .11, 8);
    bouee(m, -.46, .74, .3); bouee(m, -.46, .74, -.3);
    for (let i = 0; i < 3; i++) { const x = .05 + (i % 2) * .2, z = -.2 + i * .19; m.peint("#C0925E", "bois", { e: 2 }).boite(x, .52, z, .19, .13, .17); m.peint("#A4B4CC", "ecaille", { e: 3 }).boule(x, .66, z, .08, .03, .06, 6); }
    m.emprise = [2.8, 2];
  }

  /* ── port ── */
  const pieu = (m, x, z, h, e = .075) => { m.peint("#7C5C4C", "ecorce").dans({ x, z }, q => q.tour([[e, -.1], [e * .9, h]], 8)); m.peint("#C8A078", "bois").boule(x, h, z, e * .9, .02, e * .9, 8); };
  const cordage = (m, x, y, z, R = .11) => { m.peint("#D8C088", "toile", { e: 4 }); for (let i = 0; i < 4; i++) m.dans({ x, y: y + i * .028, z, rx: Math.PI / 2 }, q => anneau(q, 0, 0, 0, R - i * .012, .018, 12, 4)); };
  function ponton(m, seed) {
    const r = DS.hasard(seed);
    mer(m, 1.7, 1.3);
    for (let i = 0; i < 16; i++) { const x = -1.2 + i * .16; m.peint(nuance("#B08A68", rng(r, .85, 1.15)), "bois", { e: 2 }).boite(x, .3 + rng(r, -.008, .008), 0, .145, .055, .84 + rng(r, -.05, .05)); }
    [-1.2, -.4, .4, 1.2].forEach(x => [-1, 1].forEach(s => pieu(m, x, s * .44, x === 1.2 || x === -1.2 ? .66 : .36)));
    cordage(m, .82, .38, .24); bouee(m, 1.2, .5, .52);
    m.peint("#C0925E", "bois", { e: 2 }).boite(-.8, .36, -.16, .3, .28, .3);
    m.peint("#9A6A4E", "bois", { e: 1.8 }).dans({ x: -.42, y: .36, z: -.22 }, q => q.tour([[.11, 0], [.15, .17], [.11, .34]], 10));
    m.peint("#D8C088", "toile"); m.membre([[1.2, .6, .44, .014], [.9, .42, .62, .014], [.7, .14, .8, .014]], 5);
    m.emprise = [2.8, 2];
  }
  function grue_port(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#E0A030", "#D8584C", "#3C8C9C"]);
    paves(m, 1.4, 1.2);
    m.peint("#A9A5AE", "blocs").boite(0, 0, 0, .9, .22, .9);
    m.peint(c, "metal");
    [-1, 1].forEach(a => [-1, 1].forEach(b => barre(m, [a * .3, .2, b * .3], [a * .13, 1.65, b * .13], .04)));
    for (let i = 0; i < 4; i++) { const y = .3 + i * .33, k = .29 - i * .038, k2 = .29 - (i + 1) * .038; [-1, 1].forEach(b => { barre(m, [-k, y, b * k], [k2, y + .33, b * k2], .016, 4); barre(m, [b * k, y, -k], [b * k2, y + .33, k2], .016, 4); }); }
    m.boite(0, 1.65, 0, .46, .36, .4);
    m.peint("#9CD0E8", "verre").boite(.235, 1.74, 0, .02, .22, .3);
    m.peint(c, "metal"); [-1, 1].forEach(b => { barre(m, [.1, 2.0, b * .1], [1.55, 2.55, b * .03], .032); barre(m, [.1, 1.8, b * .1], [1.55, 2.55, b * .03], .022); });
    barre(m, [0, 2.0, 0], [-.75, 2.08, 0], .045);
    m.peint("#6C6878", "pierre").boite(-.75, 1.88, 0, .26, .22, .28);
    m.peint("#55505C", "metal"); barre(m, [0, 2.45, 0], [1.5, 2.55, 0], .008, 3); barre(m, [0, 2.45, 0], [-.7, 2.1, 0], .008, 3); barre(m, [0, 2.0, 0], [0, 2.45, 0], .028);
    barre(m, [1.55, 2.53, 0], [1.55, 1.2, 0], .008, 3); anneau(m, 1.55, 1.12, 0, .06, .018, 10, 4);
    barre(m, [1.55, 1.08, 0], [1.36, .74, 0], .006, 3); barre(m, [1.55, 1.08, 0], [1.74, .74, 0], .006, 3);
    m.peint("#B8885C", "bois", { e: 2 }).boite(1.55, .42, 0, .4, .32, .34);
    m.emprise = [3, 2];
  }
  function conteneurs(m, seed) {
    const r = DS.hasard(seed);
    paves(m, 1.5, 1.15);
    [[-.42, 0, -.22, 0], [.62, 0, -.22, 0], [-.3, .52, -.22, .05], [-.2, 0, .42, -.14]].forEach(([x, y, z, a]) => {
      const c = pick(r, ["#C85448", "#3C7CA8", "#4C9C74", "#E0A040", "#8C6CA8"]);
      m.dans({ x, y, z, ry: a }, q => {
        q.peint(c, "cannelure", { e: 2.4 }).boite(0, .02, 0, .96, .46, .48);
        q.peint(nuance(c, .7), "metal"); [-1, 1].forEach(s => [-1, 1].forEach(t => q.boite(s * .475, 0, t * .235, .05, .52, .05))); [.0, .48].forEach(h => [-1, 1].forEach(t => q.boite(0, h, t * .235, .98, .045, .045)));
        q.peint("#D8D4DC", "metal"); [-.09, .09].forEach(k => q.boite(.485, .06, k, .012, .38, .018));
      });
    });
    m.peint("#9A6A4E", "bois", { e: 1.8 }); [[.72, .34], [.94, .46], [.74, .6]].forEach(([x, z]) => m.dans({ x, z }, q => q.tour([[.1, 0], [.135, .15], [.1, .3]], 10)));
    m.emprise = [3, 2.2];
  }
  function quai(m, seed) {
    const r = DS.hasard(seed);
    mer(m, 1.6, 1.35);
    m.peint("#ABA398", "blocs", { e: 2 }).boite(0, -.1, -.34, 2.3, .52, .86);
    m.peint("#CFC8BE", "dallage", { e: 2 }).boite(0, .42, -.34, 2.36, .05, .92);
    [-.7, .1].forEach(x => { m.peint("#55505C", "metal").dans({ x, y: .47, z: -.02 }, q => q.tour([[.085, 0], [.065, .11], [.11, .17], [0, .2]], 10)); cordage(m, x, .49, -.02, .12); });
    m.peint("#55505C", "metal").dans({ x: .82, y: .47, z: -.3 }, q => q.tour([[.07, 0], [.035, .06], [.03, .95]], 8));
    m.peint("#FFE9A0", "lueur").dans({ x: .82, y: 1.4, z: -.3 }, q => q.tour([[.06, 0], [.1, .16]], 8)); m.peint("#55505C", "metal").dans({ x: .82, y: 1.56, z: -.3 }, q => q.tour([[.13, 0], [0, .1]], 8));
    for (let i = 0; i < 3; i++) m.peint("#C0925E", "bois", { e: 2 }).boite(-.85 + i * .24, .47, -.56 + (i % 2) * .08, .22, .2, .22);
    bouee(m, -.28, .24, .11, .12);
    m.peint("#7C5C4C", "bois"); [-.06, .14].forEach(k => barre(m, [.52 + k, .45, .1], [.52 + k, -.02, .12], .016)); for (let i = 0; i < 4; i++) barre(m, [.46, .06 + i * .11, .115], [.66, .06 + i * .11, .115], .012);
    m.dans({ x: -.35, z: .72, s: .52, ry: .2 }, q => coque(q, 1.6, .7, .3, pick(r, VIFS), "#B8885C"));
    m.emprise = [3, 2.5];
  }
  function balise(m, seed) {
    const r = DS.hasard(seed), c = pick(r, ["#D8484C", "#3CA86C", "#E0A030"]);
    mer(m, 1.0, 1.0);
    m.peint(c, "metal").tour([[.3, -.06], [.42, .12], [.34, .3], [.18, .36]], 12);
    m.peint("#F8F4EC", "uni").tour([[.345, .16], [.4, .11]], 12, { ferme: 0 });
    m.peint(c, "metal"); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; barre(m, [Math.sin(a) * .2, .34, Math.cos(a) * .2], [Math.sin(a) * .08, .95, Math.cos(a) * .08], .018, 4); }
    m.dans({ y: .66, rx: Math.PI / 2 }, q => anneau(q, 0, 0, 0, .135, .014, 12, 4));
    m.tour([[.11, .94], [.11, .98]], 10);
    m.peint("#FFF0A0", "lueur").tour([[.07, .98], [.07, 1.12]], 10); m.peint(c, "metal").tour([[.11, 1.12], [0, 1.22]], 10);
    m.emprise = [1.4, 1.4];
  }

  ajoute("machines", "Machines -aurore-", [["boissons", "Distributeur de boissons", distributeur_boissons], ["friandises", "Distributeur de friandises", distributeur_friandises], ["capsules", "Machines à capsules", capsules], ["pince", "Machine à peluches", machine_pince], ["arcade", "Borne d'arcade", borne_arcade]]);
  ajoute("vehicules", "Vélos & Motos -aurore-", [["velo_ville", "Vélo à panier", (m, s) => velo(m, s, true)], ["velo_course", "Vélo de course", (m, s) => velo(m, s, false)], ["moto", "Moto", moto], ["scooter", "Scooter", scooter]]);
  ajoute("bateaux", "Bateaux -aurore-", [["barque", "Barque à rames", barque], ["voilier", "Voilier", voilier], ["chalutier", "Bateau de pêche", chalutier]]);
  ajoute("port", "Port -aurore-", [["ponton", "Ponton de bois", ponton], ["quai", "Quai et amarres", quai], ["grue", "Grue de port", grue_port], ["conteneurs", "Conteneurs", conteneurs], ["balise", "Balise flottante", balise]]);
})();
