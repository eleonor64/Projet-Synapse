/* Synapse — animaux de poche : le même moteur que les chibis, une grosse tête, un petit corps.
   ChibiAnimaux.tirage(graine) donne une fiche ; ChibiAnimaux.figurine(fiche) se monte avec ChibiMoteur.mount(…, { fabrique }). */
window.ChibiAnimaux = (() => {
  const { Sculpteur, M, nuance } = ChibiMoteur;
  const TAU = Math.PI * 2, CORPS = 0, TETE = 1, BRAS_G = 2, BRAS_D = 4, QUEUE = 6;
  const HY = 2.62;   /* centre de la tête */

  const ESPECES = [["chat", "Chat"], ["lapin", "Lapin"], ["renard", "Renard"], ["ours", "Ours"], ["grenouille", "Grenouille"], ["axolotl", "Axolotl"], ["canard", "Caneton"], ["mouton", "Mouton"], ["dragon", "Dragon"], ["pingouin", "Pingouin"], ["diplodocus", "Diplodocus"], ["triceratops", "Tricératops"], ["cerf", "Faon"]];
  const PELAGES = {
    chat: [["#F4EEE4", "#C98A52"], ["#8E93A6", "#F4F2EE"], ["#E8A55C", "#FBF1E2"], ["#4A4452", "#E9DFD6"]],
    lapin: [["#F6F1EC", "#F2B8C0"], ["#C9A27E", "#F6E8D8"], ["#B8B4C8", "#F4F0F6"]],
    renard: [["#E2793A", "#FBF1E6"], ["#E9E4EC", "#FFFFFF"], ["#7A6A66", "#E8D8CC"]],
    ours: [["#A9764E", "#EED8BC"], ["#6B4A3C", "#DDBFA4"], ["#E9DCC4", "#FBF5EA"]],
    grenouille: [["#86C07A", "#E8F0C8"], ["#5FA89A", "#D8F0DC"], ["#D9C45A", "#FBF2C4"], ["#4DB33D", "#D6EE8C"]],
    axolotl: [["#F4B8C4", "#E0607C"], ["#C9B8E8", "#8A6CC0"], ["#F6F0EA", "#F08A8A"]],
    canard: [["#F9D65C", "#F09A38"], ["#F6F1E4", "#F0A040"], ["#9A7A5A", "#E8A848"]],
    /* mouton : laine puis frimousse */
    mouton: [["#FBF7F0", "#EFCDB4"], ["#F6B3C6", "#FBE0D4"]],
    dragon: [["#F29AB8", "#FBE3D0"], ["#9CCFEA", "#F4F0D8"]],
    pingouin: [["#33333F", "#FBF8F2"], ["#7891AE", "#FBF8F2"]],
    diplodocus: [["#2F4C86", "#A9C4E8"]],
    triceratops: [["#EF8FB0", "#FBDCE4"]],
    cerf: [["#B9805A", "#FBF1E4"], ["#E9E4E8", "#FFFFFF"], ["#8C6A5C", "#EFE0D0"]],
  };
  /* les modèles demandés, dans l'ordre : espèce et rang dans sa palette */
  const VEDETTES = [["mouton", 0], ["mouton", 1], ["dragon", 0], ["dragon", 1], ["pingouin", 0], ["pingouin", 1], ["grenouille", 3], ["diplodocus", 0], ["triceratops", 0]];
  /* la vitrine de la garde-robe */
  const GARDE = [["cerf", 1, "col_roule", "#F4EEE4", "#E0665C", "", "", "bottes", ""], ["cerf", 0, "claudine", "#6FA870", "#F4EEE4", "fleurette", "", "", ""], ["chat", 3, "claudine", "#E0665C", "#F0C858", "", "", "", ""],
    ["chat", 2, "gilet", "#8A5A40", "#E0665C", "lunettes", "", "bottes", ""], ["renard", 1, "cape", "#8C3C40", "#F0C858", "", "", "", ""], ["lapin", 1, "carreaux", "#5C80C0", "#F4EEE4", "", "bonnet", "bottes", ""],
    ["chat", 0, "raye", "#5FA89A", "#E8A040", "", "fete", "", ""], ["ours", 0, "carreaux", "#E0665C", "#F4EEE4", "echarpe", "", "bottes", ""], ["pingouin", 0, "carreaux", "#C8505A", "#F4EEE4", "", "bonnet", "", ""]];
  const garde = () => GARDE.map(([espece, k, tenue, habit, motif, accessoire, chapeau, chaussures, objet], i) => {
    const [pelage, second] = PELAGES[espece][k];
    return { ...tirage(70 + i), espece, pelage, second, capuche: "", tenue, habit, motif, accessoire, chapeau, chaussures, objet, yeux: ["billes", "billes", "points", "mi_clos", "mi_clos", "billes", "joie", "billes", "billes"][i] };
  });
  const vedettes = () => VEDETTES.map(([espece, k], i) => {
    const [pelage, second] = PELAGES[espece][k], t = tirage(40 + i);
    const [tenue, habit, motif, accessoire, objet, yeux] = [
      ["robe", "#8FA8D8", "#F4EEE4", "noeud", "", "billes"], ["salopette", "#F4EEE4", "#8C6CB8", "fleurette", "fleur", "joie"],
      ["pull", "#8C6CB8", "#F4EEE4", "", "", "billes"], ["raye", "#5C80C0", "#E0665C", "", "ballon", "billes"],
      ["", "#E0665C", "#E0665C", "echarpe", "", "billes"], ["pull", "#E8A040", "#F4EEE4", "", "tasse", "billes"],
      ["salopette", "#E8A040", "#F4EEE4", "", "feuille", "billes"], ["raye", "#E8A040", "#E0665C", "echarpe", "", "billes"],
      ["robe", "#F4EEE4", "#E0665C", "noeud", "", "joie"]][i];
    return { ...t, espece, pelage, second, capuche: "", tenue, habit, motif, accessoire, objet, yeux, chapeau: "", chaussures: "" };
  });
  const YEUX = [["billes", "Billes"], ["points", "Points"], ["traits", "Fermés"], ["mi_clos", "Mi-clos"], ["joie", "^^"]];
  const TENUES = [["pull", "Pull"], ["salopette", "Salopette"], ["robe", "Robe"], ["raye", "Marinière"], ["col_roule", "Col roulé"], ["carreaux", "Chemise à carreaux"], ["claudine", "Robe à col"], ["gilet", "Gilet et cravate"], ["cape", "Cape"], ["", "Rien"]];
  const CHAPEAUX = [["", "Rien"], ["bonnet", "Bonnet"], ["fete", "Chapeau de fête"]];
  const CHAUSSURES = [["", "Pieds nus"], ["bottes", "Bottines"]];
  const CAPUCHES = [["", "Sans"], ["fraise", "Fraise"], ["pasteque", "Pastèque"], ["champignon", "Champignon"], ["citron", "Citron"]];
  const OBJETS = [["", "Rien"], ["feuille", "Feuille-parapluie"], ["tasse", "Tasse"], ["fleur", "Fleur"], ["ballon", "Ballon"]];
  const ACCESSOIRES = [["", "Rien"], ["echarpe", "Écharpe"], ["noeud", "Nœud"], ["fleurette", "Barrette fleur"], ["lunettes", "Lunettes"]];
  const ETOFFES = ["#E0665C", "#5C80C0", "#6FA870", "#E8A040", "#8C6CB8", "#F0A0B4", "#4E5A70", "#F4EEE4"];
  const OPTIONS = { espece: ESPECES, yeux: YEUX, tenue: TENUES, capuche: CAPUCHES, objet: OBJETS, accessoire: ACCESSOIRES, chapeau: CHAPEAUX, chaussures: CHAUSSURES };

  function tirage(graine) {
    let a = (graine >>> 0) + 0x6D2B79F5;
    const r = () => { a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; };
    r();
    const un = l => l[Math.floor(r() * l.length)], parfois = (l, p) => r() < p ? un(l.slice(1))[0] : "";
    const espece = un(ESPECES)[0], [pelage, second] = un(PELAGES[espece]), habit = un(ETOFFES);
    return {
      graine, espece, pelage, second, yeux: un(YEUX)[0], tenue: r() < .9 ? un(TENUES.slice(0, -1))[0] : "", habit, motif: un(ETOFFES.filter(c => c !== habit)),
      capuche: ["chat", "ours", "lapin", "renard"].includes(espece) ? parfois(CAPUCHES, .3) : "", objet: parfois(OBJETS, .45), accessoire: parfois(ACCESSOIRES, .5), chapeau: parfois(CHAPEAUX, .25), chaussures: parfois(CHAUSSURES, .3),
    };
  }

  /* ── la tête : une boule aux joues pleines, plus ou moins large selon l'espèce ── */
  const FORMES = { chat: [1.3, 1.02, 1.04], lapin: [1.14, 1.06, 1.02], renard: [1.22, 1, 1], ours: [1.24, 1.06, 1.04], grenouille: [1.36, .86, 1], axolotl: [1.4, .9, .98], canard: [1.08, 1.02, 1], cerf: [1.14, 1.02, 1], mouton: [1.1, 1, 1], dragon: [1.16, 1, 1.02], pingouin: [1.12, 1.04, 1], diplodocus: [.98, .9, .94], triceratops: [1.18, .98, 1.02] };
  const PROFIL = [[1, .04], [.93, .42], [.76, .68], [.5, .87], [.18, .98], [-.14, 1], [-.44, .95], [-.7, .8], [-.9, .52], [-1, .06]];
  const boulet = (q, [rx, ry, rz], col, gonfle = 0) => q.tour(PROFIL.map(([y, r]) => [HY + y * (ry + gonfle), r * (rx + gonfle), r * (rz + gonfle)]), 20, col, { bouts: [1, 1], o: { lisse: 1 } });
  /* un point de la surface du visage : x, y par rapport au centre de la tête */
  const devant = ([rx, ry, rz], x, y, d = 0) => {
    const t = Math.max(-1, Math.min(1, y / ry));
    let r = 1; for (let i = 0; i < PROFIL.length - 1; i++) { const [a, ra] = PROFIL[i], [b, rb] = PROFIL[i + 1]; if (t <= a && t >= b) { r = ra + (rb - ra) * (a - t) / (a - b); break; } }
    return [x, HY + y, rz * Math.sqrt(Math.max(.04, r * r - (x / rx) ** 2)) + d];
  };
  /* une oreille pointue : pyramide douce avec son intérieur */
  function pointe(q, s, F, col, dedans, haut, large, penche) {
    const [rx, ry] = F, x = s * rx * .6, y = HY + ry * .68, bout = [x + s * penche, y + haut, -.02];
    const base = [[x - s * large, y + .14, 0], [x, y, .3], [x + s * large * .9, y - .24, 0], [x, y, -.28]];
    for (let i = 0; i < 4; i++) q.tri(base[i], base[(i + 1) % 4], bout, col).tri(base[(i + 1) % 4], base[i], bout, col);
    const m = (a, k) => a.map((v, j) => v + (bout[j] - v) * k);
    q.plaque([m([x - s * large * .55, y + .14, .24], .1), m([x + s * large * .55, y - .08, .22], .1), m([x, y, .34], .74)], dedans);
  }
  function oreilles(q, c, F) {
    const [rx, ry] = F, e = c.espece, col = c.pelage;
    for (const s of [-1, 1]) {
      if (e === "chat") pointe(q, s, F, s > 0 && c.graine % 2 ? c.second : col, "#F2A8AE", .72, .42, .16);
      if (e === "renard") { pointe(q, s, F, col, c.second, .98, .46, .3); q.tube([[s * (rx * .86), HY - .2, .2, .2, .5], [s * (rx + .16), HY - .34, .1, .12, .5], [s * (rx + .34), HY - .36, .06, .01]], 6, c.second); }
      if (e === "ours") { q.boule(s * rx * .72, HY + ry * .76, -.05, .36, .36, .22, col, { n: 12, m: 7 }); q.boule(s * rx * .72, HY + ry * .76, .13, .2, .2, .08, c.second, { n: 10, m: 5 }); }
      if (e === "lapin") {
        const tombe = s > 0 && c.graine % 3 === 0;
        const P = tombe ? [[s * .46, HY + ry * .8, 0, .2, .5], [s * .72, HY + ry + .7, -.02, .3, .42], [s * 1.2, HY + ry + .78, .02, .26, .4], [s * 1.52, HY + ry + .3, .1, .03, .5]]
          : [[s * .46, HY + ry * .8, 0, .2, .5], [s * .6, HY + ry + .6, -.04, .32, .4], [s * .7, HY + ry + 1.18, -.08, .24, .4], [s * .74, HY + ry + 1.42, -.1, .03, .5]];
        q.tube(P, 8, col);
        q.tube(P.map(([x, y, z, r, k]) => [x, y, z + r * k * .75, r * .52, .25]), 6, c.second);
      }
      if (e === "grenouille") {
        q.boule(s * .68, HY + ry * .84, .1, .44, .42, .4, col, { n: 12, m: 7 });
        q.boule(s * .68, HY + ry * .9, .4, .27, .27, .16, "#FFFDF6", { n: 12, m: 6 });
        q.boule(s * .66, HY + ry * .89, .555, .13, .15, .05, "#2A2028", { n: 10, m: 5 });
      }
      if (e === "axolotl") [[.5, .62, .16], [.16, .74, 0], [-.22, .66, -.16]].forEach(([y, l, dy]) => {
        const P = [[s * rx * .86, HY + y * ry, -.1, .13, .6], [s * (rx + l * .55), HY + y * ry + dy + .1, -.14, .1, .6], [s * (rx + l), HY + y * ry + dy * 2, -.16, .04, .6]];
        q.tube(P, 6, c.second);
        for (const k of [1, 2]) { const p = P[k]; q.boule(p[0], p[1] + .09, p[2], .07, .09, .04, nuance(c.second, 1.12), { n: 6, m: 3 }); }
      });
    }
    if (e === "canard") for (const [dx, h] of [[-.16, .3], [.02, .46], [.18, .26]]) q.tube([[dx * .5, HY + ry * .94, 0, .09], [dx, HY + ry + h * .6, -.02, .06], [dx * 1.9, HY + ry + h, .04, .008]], 5, col);
  }

  /* ce qui dépasse de la tête des nouveaux venus : des formes rondes et courtes, comme les premiers */
  function parures(q, c, F) {
    const [rx, ry, rz] = F, e = c.espece, col = c.pelage, creme = "#FFE6A8", lisse = { o: { lisse: 1 } };
    const rond = (x, y, z, a, b, p, teinte, n = 10) => q.boule(x, y, z, a, b, p, teinte, { n: Math.min(n, 10), m: n > 10 ? 6 : 4, o: { lisse: 1 } });
    const museau = (y, a, b, p, teinte, narine) => {
      const m = devant(F, 0, y);
      rond(0, m[1], m[2] - p * .45, a, b, p, teinte, 16);
      for (const s of [-1, 1]) rond(s * a * .36, m[1] + b * .42, m[2] + p * .45, .04, .034, .03, narine, 8);
    };
    /* une corne courte et grasse au bout arrondi */
    const corne = (P, r) => { q.tube(P.map((p, i) => [...p, r * [1, .82, .45][i]]), 10, creme, lisse); const b = P[2]; rond(b[0], b[1], b[2], r * .45, r * .45, r * .45, creme, 8); };
    if (e === "cerf") for (const s of [-1, 1]) {
      q.tube([[s * rx * .8, HY + .34, -.04, .12, .5], [s * (rx + .3), HY + .56, -.04, .3, .3], [s * (rx + .68), HY + .74, -.06, .02, .3]], 10, col, lisse);
      q.tube([[s * (rx + .04), HY + .43, .06, .04, .3], [s * (rx + .3), HY + .57, .07, .17, .18], [s * (rx + .54), HY + .69, .05, .02, .2]], 8, "#F2A8A8", lisse);
      q.tube([[s * .48, HY + ry * .82, 0, .12], [s * .6, HY + ry + .34, -.04, .1], [s * .8, HY + ry + .68, -.06, .075]], 8, "#8A5A40", lisse);
      q.tube([[s * .6, HY + ry + .32, -.04, .08], [s * .32, HY + ry + .58, -.02, .065]], 8, "#8A5A40", lisse);
      rond(s * .8, HY + ry + .69, -.06, .09, .09, .09, "#8A5A40", 8); rond(s * .32, HY + ry + .59, -.02, .08, .08, .08, "#8A5A40", 8);
    }
    if (e === "mouton") {
      /* la toison : un bonnet de laine bien rond, ouvert sur la frimousse, puis un feston de gros flocons */
      const n = 22, R = [[1, .08], [.93, .46], [.76, .73], [.5, .92], [.18, 1.02], [-.14, 1.05], [-.44, 1], [-.68, .84]];
      q.peau(R.map(([y, r]) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [Math.sin(a) * r * (rx + .12), HY + y * (ry + .14), Math.cos(a) * r * (rz + .12)]; })),
        (i, j) => { const f = Math.cos((i + .5) / n * TAU); return (j >= 2 && f > .55) || (j >= 4 && f > .25) ? null : col; }, { bouts: [1, 0], o: { lisse: 1 } });
      for (const [deg, y, t] of [[-70, .3, .25], [-48, .62, .29], [-18, .76, .33], [18, .76, .33], [48, .62, .29], [70, .3, .25], [-74, -.08, .22], [74, -.08, .22]]) {
        const a = deg * Math.PI / 180, r = Math.sqrt(1 - y * y * .8); rond(Math.sin(a) * r * (rx + .06), HY + y * ry, Math.cos(a) * r * (rz + .06), t, t * .9, t * .8, col);
      }
      for (const [x, y, z, t] of [[-.34, .1, .1, .27], [.34, .1, .08, .27], [0, .19, .18, .3], [0, .13, -.28, .28]]) rond(x, HY + ry + y, z, t, t * .85, t, col);
      for (const s of [-1, 1]) {
        q.tube([[s * rx * .92, HY - .16, .2, .1, .6], [s * (rx + .3), HY - .26, .24, .2, .5], [s * (rx + .52), HY - .36, .24, .08, .5]], 10, c.second, lisse);
        q.tube([[s * (rx + .1), HY - .19, .33, .03, .4], [s * (rx + .3), HY - .27, .35, .1, .3], [s * (rx + .44), HY - .33, .33, .02, .3]], 8, "#F6AEB6", lisse);
      }
    }
    if (e === "dragon") {
      museau(-.42, .5, .27, .34, c.second, nuance(col, .6));
      for (const s of [-1, 1]) {
        corne([[s * .5, HY + ry * .8, 0], [s * .66, HY + ry + .2, -.08], [s * .68, HY + ry + .42, -.24]], .2);
        /* ouïes en pétales arrondis */
        for (const [dy, l, t] of [[.3, .44, .2], [-.04, .5, .22], [-.36, .36, .17]]) {
          q.tube([[s * rx * .86, HY + dy * .5, -.16, .08, .45], [s * (rx + l * .6), HY + dy, -.22, t, .3], [s * (rx + l), HY + dy * 1.25, -.24, t * .4, .3]], 10, c.second, lisse);
        }
      }
      for (const [y, z, t] of [[1.03, .3, .13], [1.04, -.12, .17], [.9, -.54, .15]]) rond(0, HY + y * ry, z * rz, t * .55, t, t, nuance(col, .82), 10);
    }
    if (e === "pingouin") {
      const p = devant(F, 0, -.36);
      rond(0, p[1] + .02, p[2] + .02, .2, .1, .19, "#F6A53C");
      rond(0, p[1] - .075, p[2], .13, .06, .13, "#E4862C", 10);
      for (const [x, h, t] of [[-.1, .2, .07], [.06, .3, .085]]) q.tube([[x * .4, HY + ry - .04, .06, t], [x, HY + ry + h * .7, .1, t * .7], [x * 2.2, HY + ry + h, .16, .012]], 8, col, lisse);
    }
    if (e === "diplodocus") {
      museau(-.46, .64, .36, .46, col, "#16264C");
      for (const [y, z, t] of [[.99, .2, .11], [1.02, -.16, .14], [.86, -.52, .12]]) rond(0, HY + y * ry, z, t * .8, t, t, nuance(col, 1.35), 10);
    }
    if (e === "triceratops") {
      /* collerette festonnée : un disque rose, un cœur pâle et des pois crème */
      const N = 24, au = (i, k, z) => { const a = (-122 + i / N * 244) * Math.PI / 180; return [Math.sin(a) * rx * k, HY + .06 + Math.cos(a) * ry * k, z]; };
      const anneau = (k0, z0, k1, z1, teinte) => { for (let i = 0; i < N; i++) { const A = au(i, k0, z0), B = au(i, k1, z1), C = au(i + 1, k1, z1), D = au(i + 1, k0, z0); q.tri(A, B, C, teinte).tri(A, C, D, teinte).tri(A, C, B, teinte).tri(A, D, C, teinte); } };
      anneau(.84, -.18, 1.14, -.3, c.second); anneau(1.14, -.3, 1.42, -.42, col);
      for (let i = 0; i <= 8; i++) { const p = au(i * 3, 1.42, -.42); rond(p[0], p[1], p[2], .17, .17, .09, col, 10); rond(p[0], p[1], p[2] + .08, .075, .075, .04, creme, 8); }
      museau(-.46, .44, .27, .32, c.second, nuance(col, .6));
      for (const s of [-1, 1]) { const p = devant(F, s * .46, .46); corne([[p[0], p[1], p[2] - .08], [s * .56, HY + .64, rz + .2], [s * .6, HY + .82, rz + .34]], .17); }
      const n = devant(F, 0, -.3);
      corne([[0, n[1] + .02, n[2] - .02], [0, n[1] + .14, n[2] + .14], [0, n[1] + .25, n[2] + .18]], .13);
    }
  }

  /* ── capuches en fruits : un casque qui laisse le visage ouvert ── */
  function capuche(q, c, F) {
    if (!c.capuche) return;
    const [rx, ry, rz] = F, K = { fraise: ["#E2505A", "#6FA860"], pasteque: ["#E8606A", "#5F9A58"], champignon: ["#D8483C", "#FBF3E6"], citron: ["#F6CF4A", "#8CB860"] }[c.capuche];
    const n = 20, rang = ([y, r], g) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return [Math.sin(a) * r * (rx + g), HY + y * (ry + g), Math.cos(a) * r * (rz + g)]; });
    const R = [[1, .06], [.93, .44], [.76, .7], [.5, .89], [.18, 1], [-.14, 1.02], [-.44, .97], [-.66, .84]];
    /* l'ouverture : on saute les facettes de devant sous le front */
    q.peau(R.map(p => rang(p, .09)), (i, j) => { const face = Math.cos((i + .5) / n * TAU); if (j >= 3 && face > .5) return null; if (j >= 4 && face > .3) return null; return c.capuche === "pasteque" && j === 0 ? K[1] : K[0]; }, { bouts: [1, 0], o: { lisse: 1 } });
    /* le liseré de l'ouverture */
    const bord = [[-72, -.5], [-66, .02], [-48, .42], [-24, .55], [0, .58], [24, .55], [48, .42], [66, .02], [72, -.5]].map(([d, y]) => {
      const a = d * Math.PI / 180, r = Math.sqrt(Math.max(.1, 1 - y * y * .75));
      return [Math.sin(a) * r * (rx + .13), HY + y * ry, Math.cos(a) * r * (rz + .13), .085];
    });
    q.tube(bord, 6, c.capuche === "pasteque" ? K[1] : c.capuche === "champignon" ? K[1] : nuance(K[0], .88));
    const surf = (deg, lat, d) => { const a = deg * Math.PI / 180, b = lat * Math.PI / 180; return [Math.sin(a) * Math.cos(b) * (rx + d), HY + Math.sin(b) * (ry + d), Math.cos(a) * Math.cos(b) * (rz + d)]; };
    if (c.capuche === "fraise" || c.capuche === "pasteque")
      for (const [deg, lat] of [[-40, 52], [0, 62], [40, 52], [-84, 30], [84, 30], [-120, 55], [120, 55], [180, 35], [-150, 14], [150, 14]]) {
        const p = surf(deg, lat, .11); q.boule(p[0], p[1], p[2], .055, .085, .055, c.capuche === "fraise" ? "#FBE08A" : "#33252A", { n: 5, m: 3 });
      }
    if (c.capuche === "champignon")
      for (const [deg, lat, t] of [[-34, 50, .24], [36, 58, .18], [96, 30, .22], [-104, 40, .17], [170, 56, .25], [-160, 14, .16]]) { const p = surf(deg, lat, .06); q.boule(p[0], p[1], p[2], t, t * .62, t, K[1], { n: 9, m: 4 }); }
    if (c.capuche !== "champignon") {
      /* la queue du fruit et ses folioles */
      q.tube([[0, HY + ry + .06, 0, .09], [.04, HY + ry + .36, -.02, .065], [.16, HY + ry + .5, -.04, .05]], 6, K[1]);
      for (const deg of [0, 72, 144, 216, 288]) { const a = deg * Math.PI / 180, x = Math.sin(a), z = Math.cos(a); q.plaque([[0, HY + ry + .16, 0], [x * .34 + z * .14, HY + ry + .1, z * .34 - x * .14], [x * .58, HY + ry + .02, z * .58], [x * .34 - z * .14, HY + ry + .1, z * .34 + x * .14]], nuance(K[1], 1.1)); }
    }
  }

  /* ── le visage, peint à plat puis posé sur la tête ── */
  function visage(c, F, cligne) {
    const t = document.createElement("canvas"); t.width = t.height = 512;
    const g = t.getContext("2d"), [rx, ry] = F, X = x => 256 + x / (rx * 2) * 512, Y = y => 256 - y / (ry * 2) * 512, kx = 512 / (rx * 2), ky = 512 / (ry * 2);
    const disque = (x, y, a, b, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(X(x), Y(y), a * kx, b * ky, 0, 0, TAU); g.fill(); };
    const courbe = (a, m, b, l, col = "#3A2630") => { g.strokeStyle = col; g.lineWidth = l; g.lineCap = "round"; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(m[0]), Y(m[1]), X(b[0]), Y(b[1])); g.stroke(); };
    const e = c.espece, clair = e === "axolotl" ? nuance(c.pelage, 1.07) : c.second;
    /* le museau clair */
    if (e === "renard") { disque(-.42, -.5, .5, .36, c.second); disque(.42, -.5, .5, .36, c.second); disque(0, -.58, .52, .36, c.second); }
    else if (e === "ours" || e === "cerf" || (e === "chat" && c.graine % 2 === 0)) disque(0, -.4, .42, .29, clair);
    if (e === "cerf") for (const [x, y] of [[-.2, .62], [.12, .72], [.3, .54]]) disque(x, y, .07, .06, c.second);
    else if (e === "grenouille") disque(0, -.62, .9, .24, c.second);
    if (e === "pingouin") { disque(-.46, -.08, .54, .52, c.second); disque(.46, -.08, .54, .52, c.second); disque(0, -.48, .84, .46, c.second); }
    const oy = e === "grenouille" ? -.02 : -.12, ox = e === "grenouille" ? .68 : .52;
    if (e === "diplodocus") for (const s of [-1, 1]) disque(s * ox, oy, .25, .27, c.second);
    for (const s of [-1, 1]) disque(s * (ox + .2), oy - .26, .19, .11, "rgba(236,104,120,.34)");
    const yeux = cligne ? "traits" : c.yeux;
    if (e !== "grenouille" || cligne) for (const s of [-1, 1]) {
      const x = s * ox;
      if (yeux === "billes") { disque(x, oy, .16, .19, "#2A1C24"); disque(x - .055, oy + .07, .06, .065, "#FFFFFF"); disque(x + .06, oy - .075, .028, .03, "#FFFFFF"); }
      else if (yeux === "points") disque(x, oy, .075, .095, "#2A1C24");
      else if (yeux === "traits") courbe([x - .17, oy + .01], [x, oy - .06], [x + .17, oy + .01], 13);
      else if (yeux === "joie") courbe([x - .16, oy - .06], [x, oy + .16], [x + .16, oy - .06], 14);
      else { disque(x, oy - .02, .15, .12, "#2A1C24"); disque(x - .05, oy, .045, .045, "#FFFFFF"); g.globalCompositeOperation = "destination-out"; g.fillRect(X(x - .18), Y(oy + .2), .36 * kx, .17 * ky); g.globalCompositeOperation = "source-over"; courbe([x - .19, oy + .045], [x, oy + .06], [x + .19, oy + .045], 14); }
    }
    if (["dragon", "diplodocus", "triceratops"].includes(e)) courbe([-.17, -.68], [0, -.8], [.17, -.68], 10);
    else if (e !== "canard" && e !== "pingouin") {
      const my = e === "grenouille" ? -.34 : -.36;
      if (e !== "grenouille" && e !== "axolotl") { disque(0, my + .04, .07, .048, e === "lapin" || e === "chat" ? "#D8707C" : "#3A2630"); }
      if (e === "grenouille") courbe([-.42, my + .05], [0, my - .2], [.42, my + .05], 12);
      else if (e === "axolotl") courbe([-.17, my + .02], [0, my - .14], [.17, my + .02], 12);
      else { courbe([-.15, my - .06], [-.08, my - .17], [0, my - .06], 9); courbe([0, my - .06], [.08, my - .17], [.15, my - .06], 9); }
    }
    if (e === "chat" || e === "renard") for (const s of [-1, 1]) for (const dy of [0, -.11]) courbe([s * .82, -.34 + dy], [s * .96, -.33 + dy], [s * 1.1, -.34 + dy * 1.5], 5, "rgba(70,50,60,.4)");
    return t;
  }

  /* ── le corps ── */
  function corps(S, c) {
    const col = c.pelage, h = c.habit, m = c.motif, e = c.espece;
    const peau = e === "mouton" ? c.second : col, pattes = e === "canard" ? c.second : e === "pingouin" ? "#F2A040" : peau;
    S.surOs(CORPS, q => {
      /* jambes courtes et pieds ronds */
      for (const s of [-1, 1]) {
        q.tube([[s * .3, .86, 0, .21], [s * .32, .2, .02, .18]], 10, e === "pingouin" ? col : pattes);
        if (c.chaussures === "bottes") {
          q.tour([[.52, .23, .23, .03, s * .32], [.24, .25, .27, .07, s * .33], [.13, .28, .35, .13, s * .34], [.04, .27, .34, .13, s * .34]], 12, "#9A6038", { bouts: [1, 1], o: { lisse: 1 } });
          q.tour([[.6, .25, .25, .03, s * .32], [.49, .26, .26, .03, s * .32]], 12, "#E8C8A0", { bouts: [1, 0] });
          q.tour([[.08, .29, .36, .13, s * .34], [.01, .29, .36, .13, s * .34]], 12, "#5A3828", { bouts: [1, 1] });
        } else q.boule(s * .34, .15, .13, .27, .16, .34, pattes, { n: 10, m: 5 });
      }
      const R = [[1.66, .34, .3], [1.44, .56, .47], [1.12, .66, .56], [.82, .62, .52], [.64, .44, .38]];
      const ventre = ["pingouin", "dragon", "diplodocus", "triceratops"].includes(e);
      if (ventre) q.peau(R.map(([y, x, z]) => Array.from({ length: 20 }, (_, i) => { const a = i / 20 * TAU; return [Math.sin(a) * x, y, Math.cos(a) * z]; })),
        (i, j) => Math.cos((i + .5) / 20 * TAU) > (j === 0 ? .85 : .6) ? c.second : col, { bouts: [1, 1], o: { lisse: 1 } });
      else q.tour(R, 16, col, { bouts: [1, 1], o: { lisse: 1 } });
      if (e === "mouton" && !c.tenue) for (const [y, r, n, t] of [[1.6, .36, 9, .18], [.78, .52, 10, .21]]) for (let i = 0; i < n; i++) { const a = i / n * TAU; q.boule(Math.sin(a) * r, y, Math.cos(a) * r * .88, t, t * .9, t, col, { n: 8, m: 4, o: { lisse: 1 } }); }
      if (e === "diplodocus") q.tube([[0, 1.36, 0, .46], [0, 1.9, .08, .34], [0, 2.4, .08, .33], [0, 2.85, .04, .38]], 16, col, { o: { lisse: 1 } });
      if (e === "dragon") for (const s of [-1, 1]) {
        const a = [s * .24, 1.4, -.5], P = [[s * .8, 1.86, -.74], [s * 1.12, 1.74, -.8], [s * 1.06, 1.44, -.8], [s * .98, 1.3, -.8], [s * .84, 1.16, -.76], [s * .68, 1.18, -.72], [s * .52, 1.12, -.66]];
        for (let i = 0; i < P.length - 1; i++) q.tri(a, P[i], P[i + 1], c.second).tri(a, P[i + 1], P[i], c.second);
        q.tube([[...a, .11], [...P[0], .09], [...P[1], .055]], 8, col, { o: { lisse: 1 } });
      }
      const manteau = (y0, y1, teinte, g = .03) => {
        const a = [[1.7, .35, .31], [1.44, .56, .47], [1.12, .66, .56], [.82, .62, .52], [.64, .45, .39]].filter(([y]) => y <= y0 + .01 && y >= y1 - .01);
        q.tour(a.map(([y, x, z]) => [y, x + g, z + g]), 16, teinte, { bouts: [0, 0], o: { lisse: 1 } });
      };
      if (c.tenue === "pull") { manteau(1.7, .82, h); q.tour([[.86, .665, .565], [.74, .6, .51]], 16, nuance(h, .82), { bouts: [0, 0] }); q.boite(0, 1.2, .58, .24, .2, .05, m, { uni: 1 }); }
      if (c.tenue === "raye") [[1.7, .35, .31, 1.56, .47, .4], [1.56, .47, .4, 1.4, .58, .49], [1.4, .58, .49, 1.24, .64, .54], [1.24, .64, .54, 1.06, .67, .57], [1.06, .67, .57, .9, .65, .55], [.9, .65, .55, .74, .57, .48]]
        .forEach(([y0, a, b, y1, x, z], i) => q.tour([[y0, a + .03, b + .03], [y1, x + .03, z + .03]], 16, i % 2 ? "#F6F1EA" : h, { bouts: [0, 0] }));
      if (c.tenue === "col_roule") {
        manteau(1.7, .64, h, .045);
        q.tour([[.72, .65, .555], [.62, .53, .45]], 16, nuance(h, .84), { bouts: [0, 0] });
        q.tour([[1.9, .4, .36], [1.78, .52, .46], [1.66, .47, .42]], 16, nuance(h, 1.1), { bouts: [0, 0], o: { lisse: 1 } });
        for (const x of [-.24, 0, .24]) q.tube([[x * .8, 1.56, .55, .026], [x, 1.14, .615, .026], [x * .95, .82, .575, .026]], 5, nuance(h, .86));
      }
      /* un vêtement à facettes : la couleur dépend de la case */
      const etoffe = (R, teinte, g = .035) => q.peau(R.map(([y, x, z]) => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU; return [Math.sin(a) * (x + g), y, Math.cos(a) * (z + g)]; })), teinte, { bouts: [0, 0], o: { uni: 1 } });
      const BUSTE = [[1.7, .35, .31], [1.57, .47, .4], [1.44, .56, .47], [1.28, .61, .52], [1.12, .66, .56], [.97, .64, .54], [.82, .62, .52], [.66, .47, .41]];
      if (c.tenue === "carreaux") {
        const tons = [nuance(h, 1.28), h, nuance(h, .72)];
        etoffe(BUSTE, (i, j) => tons[(i % 2) + (j % 2)]);
        q.tube([[0, 1.62, .45, .03], [0, 1.16, .61, .03], [0, .72, .52, .03]], 5, "#F6F1EA");
        for (const [y, z] of [[1.44, .545], [1.18, .625], [.92, .605]]) q.boule(0, y, z, .05, .05, .03, "#F6F1EA", { n: 8, m: 4 });
        for (const s of [-1, 1]) q.plaque([[s * .03, 1.72, .33], [s * .34, 1.66, .34], [s * .22, 1.52, .5]], "#F6F1EA");
      }
      if (c.tenue === "claudine") {
        q.tour([[1.7, .36, .32], [1.44, .58, .49], [1.2, .66, .56], [.9, .82, .7], [.62, .98, .84]], 20, h, { bouts: [0, 0], o: { lisse: 1 } });
        q.tour([[.66, .97, .83], [.6, 1.03, .88], [.52, 1.0, .86]], 20, "#F6F1EA", { bouts: [0, 0] });
        for (const s of [-1, 1]) q.plaque([[s * .02, 1.7, .36], [s * .36, 1.68, .34], [s * .46, 1.52, .45], [s * .26, 1.44, .55], [s * .06, 1.54, .52]], "#F6F1EA");
        for (const [y, z] of [[1.36, .56], [1.16, .61]]) q.boule(0, y, z, .055, .055, .035, "#F6F1EA", { n: 8, m: 4 });
      }
      if (c.tenue === "gilet") {
        etoffe(BUSTE, () => "#F6F1EA", .02);
        etoffe(BUSTE.slice(1), (i, j) => { const f = Math.cos((i + .5) / 24 * TAU); return f > .9 - (j < 3 ? .04 * (3 - j) : 0) ? null : h; }, .05);
        q.tube([[0, 1.66, .42, .06, .5], [0, 1.52, .5, .045, .5]], 6, m); q.tube([[0, 1.52, .5, .05, .35], [0, 1.16, .61, .11, .25], [0, 1.02, .62, .008]], 6, m);
        for (const s of [-1, 1]) for (const [y, z] of [[1.1, .615], [.9, .6]]) q.boule(s * .17, y, z, .045, .045, .03, "#F0C858", { n: 7, m: 4 });
      }
      if (c.tenue === "cape") {
        etoffe([[1.72, .4, .36], [1.5, .66, .56], [1.2, .84, .72], [.86, .96, .84], [.5, 1.04, .92]], (i) => Math.cos((i + .5) / 24 * TAU) > .68 ? null : i % 2 ? h : nuance(h, .86), 0);
        q.tour([[1.84, .42, .38], [1.72, .56, .5], [1.6, .5, .44]], 16, "#F6F1EA", { bouts: [0, 0], o: { lisse: 1 } });
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; q.boule(Math.sin(a) * .55, 1.71, Math.cos(a) * .5, .028, .04, .028, "#3A2A34", { n: 5, m: 3 }); }
        q.boule(0, 1.62, .53, .1, .1, .06, "#F0C858", { n: 10, m: 6 });
      }
      if (c.tenue === "salopette") {
        manteau(1.12, .64, h);
        q.boite(0, 1.3, .57, .52, .36, .06, h, { uni: 1 }).boite(0, 1.26, .615, .22, .15, .03, nuance(h, .82), { uni: 1 });
        for (const s of [-1, 1]) { q.tube([[s * .22, 1.44, .56, .05], [s * .3, 1.64, .34, .05], [s * .3, 1.68, -.12, .05], [s * .24, 1.12, -.56, .05]], 5, h); q.boule(s * .22, 1.44, .6, .055, .055, .03, m, { n: 7, m: 4 }); }
      }
      if (c.tenue === "robe") {
        q.tour([[1.7, .35, .31], [1.44, .58, .49], [1.2, .66, .56], [.9, .82, .7], [.6, .98, .84]], 20, h, { bouts: [0, 0], o: { lisse: 1 } });
        q.tour([[.64, .97, .83], [.52, 1.02, .87]], 20, m, { bouts: [0, 0] });
        q.tour([[1.72, .36, .32], [1.58, .52, .45]], 16, "#F6F1EA", { bouts: [0, 0] });
      }
      if (c.accessoire === "echarpe") {
        q.tour([[1.86, .44, .4], [1.72, .56, .5], [1.6, .5, .44]], 14, m, { bouts: [0, 0] });
        const Z = c.tenue === "robe" ? [.56, .72, .86] : c.tenue === "salopette" ? [.54, .72, .7] : [.54, .69, .68];
        q.tube([[.22, 1.66, Z[0], .13, .35], [.36, 1.34, Z[1], .14, .3], [.4, 1.06, Z[2], .13, .25]], 6, nuance(m, .9));
      }
      if (c.accessoire === "noeud") { for (const s of [-1, 1]) q.plaque([[0, 1.46, .61], [s * .34, 1.57, .6], [s * .36, 1.32, .64]], m); q.boule(0, 1.46, .63, .09, .09, .06, nuance(m, .85), { n: 7, m: 4 }); }
    });
    /* les bras : un boudin et une patte ronde, la manche suit la tenue */
    const manche = ["pull", "raye", "col_roule", "carreaux", "claudine"].includes(c.tenue) ? h : c.tenue === "robe" || c.tenue === "gilet" ? "#F6F1EA" : peau;
    for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => {
      const e = ["robe", "claudine", "cape"].includes(c.tenue) ? (c.espece === "pingouin" ? .26 : .14) : 0;
      const plat = c.espece === "pingouin" ? .5 : 1;
      if (c.espece === "pingouin") q.tube([[s * .46, 1.52, 0, .17, .55], [s * (.82 + e * .6), 1.24, .05, .27, .36], [s * (1.02 + e), .92, .1, .2, .34], [s * (1.1 + e), .72, .1, .03, .4]], 12, manche, { o: { lisse: 1 } });
      else q.tube([[s * .48, 1.5, 0, .18], [s * (.8 + e * .6), 1.26, .06, .17], [s * (.96 + e), 1.03, .1, .16]], 10, manche);
      if (c.tenue === "raye") q.tour([[1.16, .19, .19, .08, s * (.85 + e)], [1.07, .19, .19, .09, s * (.9 + e)]], 10, "#F6F1EA", { bouts: [0, 0] });
      if (c.espece !== "pingouin" || (s > 0 && c.objet)) q.boule(s * (1.02 + e), .94, .11, .2, .2, .2 * plat, peau, { n: 10, m: 6 });
      if (s > 0) objet(q, c);
    });
    S.surOs(QUEUE, q => {
      const e = c.espece;
      if (e === "cerf") q.tube([[0, .98, -.5, .17, .6], [0, 1.18, -.78, .15, .5], [0, 1.36, -.86, .008]], 8, c.second);
      if (e === "mouton") q.boule(0, .94, -.62, .26, .25, .22, col, { n: 9, m: 5, o: { lisse: 1 } });
      if (e === "pingouin") q.tube([[0, .82, -.46, .24, .45], [0, .7, -.8, .01]], 8, col);
      if (e === "dragon") {
        q.tube([[0, .9, -.46, .3], [.42, .62, -.96, .23], [.96, .68, -1.02, .15], [1.28, 1.08, -.9, .09]], 12, col, { o: { lisse: 1 } });
        q.tube([[1.25, 1.02, -.91, .07], [1.36, 1.22, -.87, .2, .45], [1.43, 1.36, -.84, .14, .45], [1.48, 1.48, -.82, .012]], 10, c.second, { o: { lisse: 1 } });
        for (const [x, y, z] of [[.24, 1.0, -.78], [.66, .84, -1.02]]) q.boule(x, y, z, .11, .12, .09, nuance(col, .82), { n: 8, m: 5, o: { lisse: 1 } });
      }
      if (e === "diplodocus") q.tube([[0, .88, -.44, .34], [.46, .52, -1.0, .24], [1.12, .46, -1.04, .15], [1.62, .82, -.82, .08], [1.82, 1.28, -.6, .012]], 10, col);
      if (e === "triceratops") q.tube([[0, .9, -.44, .32], [.26, .66, -.94, .22], [.56, .64, -1.24, .11], [.72, .84, -1.38, .008]], 10, col);
      if (e === "chat") q.tube([[0, .82, -.46, .13], [.34, .72, -.86, .13], [.72, 1.0, -.96, .12], [.86, 1.46, -.86, .11], [.78, 1.66, -.8, .05]], 8, c.graine % 2 ? c.second : col);
      if (e === "renard") { q.tube([[0, .9, -.46, .14], [.42, .84, -.94, .34], [.84, 1.16, -1.06, .38], [1.08, 1.6, -.94, .22]], 10, col); q.tube([[1.06, 1.56, -.95, .24], [1.2, 1.9, -.84, .14], [1.28, 2.1, -.76, .01]], 10, c.second); }
      if (e === "lapin") q.boule(0, .92, -.6, .24, .22, .2, "#FBF7F2", { n: 9, m: 5 });
      if (e === "ours") q.boule(0, .92, -.56, .18, .17, .14, col, { n: 8, m: 5 });
      if (e === "axolotl") q.tube([[0, .9, -.44, .24, .35], [.18, .78, -.94, .34, .25], [.46, .86, -1.34, .22, .2], [.62, 1.06, -1.52, .02]], 8, col);
      if (e === "canard") q.tube([[0, 1.02, -.46, .22, .6], [0, 1.2, -.74, .12, .5], [0, 1.42, -.84, .01]], 8, col);
    });
  }

  /* ── les objets tenus dans la patte droite ── */
  function objet(q, c) {
    const robe = ["robe", "claudine", "cape"].includes(c.tenue), x = robe ? 1.22 : 1.08, y = .98, z = .24;
    /* E : demi-largeur de tout ce qui dépasse de la tête à hauteur des joues */
    const E = FORMES[c.espece][0] + (c.espece === "axolotl" ? .45 : c.espece === "renard" ? .42 : .12) + ({ dragon: .5, mouton: .45, triceratops: .55 }[c.espece] || 0) + (c.capuche ? .1 : 0);
    if (c.objet === "feuille") {
      /* la feuille passe au-dessus des oreilles les plus longues */
      const haut = c.espece === "lapin" ? 5.5 : 4.8;
      q.tube([[x, y - .5, z, .045], [x + .12, y + .5, z + .25, .042], [E + .22, HY, .6, .04], [E + .14, haut - 1.2, .45, .036], [E * .6, haut - .4, .1, .032], [.15, haut - .2, -.1, .03]], 6, "#6E9A4A");
      const n = 12, centre = [.1, haut, -.1], bord = i => { const a = i / n * TAU, k = i === 3 ? 1.3 : 1; return [centre[0] + Math.cos(a) * 1.15 * k, centre[1] - .2 - Math.abs(Math.sin(a)) * .12 + Math.cos(a) * .1, centre[2] + Math.sin(a) * .82 * k]; };
      for (let i = 0; i < n; i++) { q.tri(centre, bord(i), bord(i + 1), i % 2 ? "#8CBC5C" : "#82B254"); q.tri(centre.map((v, k) => v - (k === 1 ? .05 : 0)), bord(i + 1), bord(i), "#6E9A4A"); }
    }
    if (c.objet === "tasse") {
      q.tour([[y + .34, .2, .2, z + .12, x], [y - .02, .16, .16, z + .12, x]], 12, c.motif, { bouts: [0, 1] });
      q.tour([[y + .36, .17, .17, z + .12, x], [y + .34, .16, .16, z + .12, x]], 12, "#8A5A40", { bouts: [1, 0] });
      q.tube([[x + .17, y + .27, z + .12, .035], [x + .32, y + .18, z + .12, .035], [x + .16, y + .07, z + .12, .035]], 5, c.motif);
    }
    if (c.objet === "fleur") {
      q.tube([[x, y - .2, z, .035], [x + .22, y + .66, z + .1, .03]], 5, "#6E9A4A");
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; q.boule(x + .22 + Math.cos(a) * .19, y + .72 + Math.sin(a) * .19, z + .1, .13, .13, .06, c.motif === "#F4EEE4" ? "#F0A0B4" : c.motif, { n: 8, m: 4 }); }
      q.boule(x + .22, y + .72, z + .17, .1, .1, .06, "#F8CC48", { n: 8, m: 4 });
    }
    if (c.objet === "ballon") {
      const bx = 1.7, by = 4.6;
      q.tube([[x, y, z, .014], [Math.min(2.05, Math.max(x + .45, E)), y + .7, .7, .014], [Math.min(2.1, Math.max(x + .7, E + .1)), y + 2.0, .55, .014], [bx, by - .68, 0, .014]], 4, "#8A7A80");
      q.boule(bx, by, 0, .5, .6, .5, c.motif, { n: 14, m: 9, o: { lisse: 1 } });
      q.tour([[by - .58, .05, .05, 0, bx], [by - .7, .11, .11, 0, bx]], 8, nuance(c.motif, .85));
    }
  }

  function figurine(source) {
    const c = { ...tirage(source?.graine || 0), ...source }, F = FORMES[c.espece], S = new Sculpteur();
    corps(S, c);
    S.surOs(TETE, q => {
      const cou = c.espece === "diplodocus", k = cou ? .93 : 1, monte = cou ? .66 : 0, avant = q.mat;
      if (cou) q.mat = M.chaine(q.mat, M.t(0, HY + monte, .06), M.s(k, k, k), M.t(0, -HY, 0));
      q.visage = { x0: -F[0] * k, x1: F[0] * k, y0: HY + monte - F[1] * k, y1: HY + monte + F[1] * k, z: F[2] * k * .38 };
      boulet(q, F, c.espece === "mouton" ? c.second : c.pelage);
      q.visage = null;
      if (c.capuche) capuche(q, c, F);
      /* sous une capuche, seules les longues oreilles dépassent */
      if (!c.capuche || c.espece === "lapin") oreilles(q, c, F);
      parures(q, c, F);
      if (c.espece === "canard") {
        const p = devant(F, 0, -.34);
        q.boule(0, p[1] + .02, p[2] + .04, .3, .11, .23, c.second, { n: 12, m: 6 });
        q.boule(0, p[1] - .11, p[2], .2, .07, .17, nuance(c.second, .82), { n: 10, m: 4 });
      }
      if (c.chapeau === "bonnet" && !c.capuche && !["grenouille", "mouton", "dragon", "diplodocus", "triceratops"].includes(c.espece)) {
        const h = HY + F[1];
        q.tour([[h + .36, .14, .14], [h + .28, .42, .4], [h + .1, .6, .56], [h - .14, .66, .62]], 16, c.habit, { bouts: [1, 0], o: { lisse: 1 } });
        q.tour([[h - .02, .68, .64], [h - .16, .72, .68], [h - .24, .66, .62]], 16, c.motif, { bouts: [0, 0], o: { lisse: 1 } });
        q.boule(0, h + .48, 0, .17, .16, .17, c.motif, { n: 10, m: 6, o: { lisse: 1 } });
      }
      if (c.chapeau === "fete" && !c.capuche) {
        const x = c.espece === "triceratops" ? 0 : .22, h = HY + F[1] - .06;
        const R = [[h, .4, 0], [h + .22, .31, .06], [h + .44, .22, .12], [h + .66, .13, .18], [h + .86, .02, .23]];
        for (let i = 0; i < 4; i++) q.tour([R[i], R[i + 1]].map(([y, r, dx]) => [y, r, r, 0, x + dx]), 14, i % 2 ? c.motif : c.habit, { bouts: [0, 0] });
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, n = (i + 1) / 5 * TAU, m = (a + n) / 2, X = x + .23, Y = h + .96, p = (t, r) => [X + Math.sin(t) * r, Y + Math.cos(t) * r, 0];
          for (const z of [.07, -.07]) { const C = [X, Y, z]; z > 0 ? q.tri(C, p(m, .08), p(a, .19), "#FFD860").tri(C, p(n, .19), p(m, .08), "#FFD860") : q.tri(C, p(a, .19), p(m, .08), "#FFD860").tri(C, p(m, .08), p(n, .19), "#FFD860"); } }
      }
      if (c.accessoire === "fleurette") {
        const p = c.espece === "triceratops" ? [-1.42, HY + .8, -.22] : devant(F, -F[0] * .56, F[1] * .6, c.espece === "mouton" ? .42 : c.capuche ? .24 : .1);
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; q.boule(p[0] + Math.cos(a) * .15, p[1] + Math.sin(a) * .15, p[2], .11, .11, .07, "#FBF3EE", { n: 7, m: 4 }); }
        q.boule(p[0], p[1], p[2] + .06, .09, .09, .06, "#F8CC48", { n: 7, m: 4 });
      }
      if (c.accessoire === "lunettes") {
        const ox = c.espece === "grenouille" ? .68 : .52, oy = c.espece === "grenouille" ? -.02 : -.12;
        const pt = (x, y) => [x, HY + y, devant(F, x, y)[2] + .09];
        for (const s of [-1, 1]) q.tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU; return [...pt(s * ox + Math.cos(a) * .29, oy + Math.sin(a) * .25), .028]; }), 5, "#3A2E38");
        q.tube([-1, -.5, 0, .5, 1].map(k => [...pt(k * (ox - .29), oy + .1 - k * k * .06), .025]), 5, "#3A2E38");
      }
      q.mat = avant;
    });
    S.adoucir();
    const phase = c.graine % 7;
    function anime(t) {
      const u = t ? t + phase : 0, souffle = t ? Math.sin(u * 2.1) : 0;
      const sol = M.chaine(M.s(1, 1 + souffle * .012, 1));
      const os = [sol];
      os[TETE] = M.chaine(sol, M.t(0, 1.6, 0), M.rz(t ? Math.sin(u * .8) * .05 : 0), M.rx(t ? Math.sin(u * 1.3) * .02 : 0), M.t(0, -1.6, 0));
      for (const [k, s] of [[BRAS_G, -1], [BRAS_D, 1]]) os[k] = M.chaine(sol, M.t(s * .48, 1.5, 0), M.rz(s * (t ? Math.sin(u * 2.1 + s) * .05 : 0) * (c.objet && s > 0 ? .3 : 1)), M.t(-s * .48, -1.5, 0));
      os[QUEUE] = M.chaine(sol, M.t(0, .9, -.45), M.ry(t ? Math.sin(u * 2.6) * .22 : 0), M.t(0, -.9, .45));
      for (const k of [3, 5, 7]) os[k] = sol;
      return { os, saut: 0, expr: t && (u % 4.2) < .12 ? "cligne" : "ouvert" };
    }
    return { cfg: c, sculpture: S, anime, visage: e => visage(c, F, e === "cligne"), pieds: [-.34, .13, .34, .13], assise: [0, 0, 0] };
  }

  return { figurine, tirage, vedettes, garde, OPTIONS, PELAGES, ETOFFES };
})();
