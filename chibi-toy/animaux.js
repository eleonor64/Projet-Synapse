/* Synapse — animaux de poche : le même moteur que les chibis, une grosse tête, un petit corps.
   ChibiAnimaux.tirage(graine) donne une fiche ; ChibiAnimaux.figurine(fiche) se monte avec ChibiMoteur.mount(…, { fabrique }). */
window.ChibiAnimaux = (() => {
  const { Sculpteur, M, nuance } = ChibiMoteur;
  const TAU = Math.PI * 2, CORPS = 0, TETE = 1, BRAS_G = 2, BRAS_D = 4, QUEUE = 6;
  const HY = 2.62;   /* centre de la tête */

  const ESPECES = [["chat", "Chat"], ["lapin", "Lapin"], ["renard", "Renard"], ["ours", "Ours"], ["grenouille", "Grenouille"], ["axolotl", "Axolotl"], ["canard", "Caneton"]];
  const PELAGES = {
    chat: [["#F4EEE4", "#C98A52"], ["#8E93A6", "#F4F2EE"], ["#E8A55C", "#FBF1E2"], ["#4A4452", "#E9DFD6"]],
    lapin: [["#F6F1EC", "#F2B8C0"], ["#C9A27E", "#F6E8D8"], ["#B8B4C8", "#F4F0F6"]],
    renard: [["#E2793A", "#FBF1E6"], ["#E9E4EC", "#FFFFFF"], ["#7A6A66", "#E8D8CC"]],
    ours: [["#A9764E", "#EED8BC"], ["#6B4A3C", "#DDBFA4"], ["#E9DCC4", "#FBF5EA"]],
    grenouille: [["#86C07A", "#E8F0C8"], ["#5FA89A", "#D8F0DC"], ["#D9C45A", "#FBF2C4"]],
    axolotl: [["#F4B8C4", "#E0607C"], ["#C9B8E8", "#8A6CC0"], ["#F6F0EA", "#F08A8A"]],
    canard: [["#F9D65C", "#F09A38"], ["#F6F1E4", "#F0A040"], ["#9A7A5A", "#E8A848"]],
  };
  const YEUX = [["billes", "Billes"], ["points", "Points"], ["traits", "Fermés"], ["mi_clos", "Mi-clos"], ["joie", "^^"]];
  const TENUES = [["pull", "Pull"], ["salopette", "Salopette"], ["robe", "Robe"], ["raye", "Marinière"], ["", "Rien"]];
  const CAPUCHES = [["", "Sans"], ["fraise", "Fraise"], ["pasteque", "Pastèque"], ["champignon", "Champignon"], ["citron", "Citron"]];
  const OBJETS = [["", "Rien"], ["feuille", "Feuille-parapluie"], ["tasse", "Tasse"], ["fleur", "Fleur"], ["ballon", "Ballon"]];
  const ACCESSOIRES = [["", "Rien"], ["echarpe", "Écharpe"], ["noeud", "Nœud"], ["fleurette", "Barrette fleur"], ["lunettes", "Lunettes"]];
  const ETOFFES = ["#E0665C", "#5C80C0", "#6FA870", "#E8A040", "#8C6CB8", "#F0A0B4", "#4E5A70", "#F4EEE4"];
  const OPTIONS = { espece: ESPECES, yeux: YEUX, tenue: TENUES, capuche: CAPUCHES, objet: OBJETS, accessoire: ACCESSOIRES };

  function tirage(graine) {
    let a = (graine >>> 0) + 0x6D2B79F5;
    const r = () => { a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; };
    r();
    const un = l => l[Math.floor(r() * l.length)], parfois = (l, p) => r() < p ? un(l.slice(1))[0] : "";
    const espece = un(ESPECES)[0], [pelage, second] = un(PELAGES[espece]), habit = un(ETOFFES);
    return {
      graine, espece, pelage, second, yeux: un(YEUX)[0], tenue: r() < .88 ? un(TENUES.slice(0, 4))[0] : "", habit, motif: un(ETOFFES.filter(c => c !== habit)),
      capuche: ["chat", "ours", "lapin", "renard"].includes(espece) ? parfois(CAPUCHES, .3) : "", objet: parfois(OBJETS, .45), accessoire: parfois(ACCESSOIRES, .5),
    };
  }

  /* ── la tête : une boule aux joues pleines, plus ou moins large selon l'espèce ── */
  const FORMES = { chat: [1.3, 1.02, 1.04], lapin: [1.14, 1.06, 1.02], renard: [1.22, 1, 1], ours: [1.24, 1.06, 1.04], grenouille: [1.36, .86, 1], axolotl: [1.4, .9, .98], canard: [1.08, 1.02, 1] };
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
    else if (e === "ours" || (e === "chat" && c.graine % 2 === 0)) disque(0, -.4, .42, .29, clair);
    else if (e === "grenouille") disque(0, -.62, .9, .24, c.second);
    const oy = e === "grenouille" ? -.02 : -.12, ox = e === "grenouille" ? .68 : .52;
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
    if (e !== "canard") {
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
    const col = c.pelage, h = c.habit, m = c.motif, pattes = c.espece === "canard" ? c.second : col;
    S.surOs(CORPS, q => {
      /* jambes courtes et pieds ronds */
      for (const s of [-1, 1]) {
        q.tube([[s * .3, .86, 0, .21], [s * .32, .2, .02, .18]], 10, pattes);
        q.boule(s * .34, .15, .13, .27, .16, .34, pattes, { n: 10, m: 5 });
      }
      const R = [[1.66, .34, .3], [1.44, .56, .47], [1.12, .66, .56], [.82, .62, .52], [.64, .44, .38]];
      q.tour(R, 16, col, { bouts: [1, 1], o: { lisse: 1 } });
      const manteau = (y0, y1, teinte, g = .03) => {
        const a = [[1.7, .35, .31], [1.44, .56, .47], [1.12, .66, .56], [.82, .62, .52], [.64, .45, .39]].filter(([y]) => y <= y0 + .01 && y >= y1 - .01);
        q.tour(a.map(([y, x, z]) => [y, x + g, z + g]), 16, teinte, { bouts: [0, 0], o: { lisse: 1 } });
      };
      if (c.tenue === "pull") { manteau(1.7, .82, h); q.tour([[.86, .665, .565], [.74, .6, .51]], 16, nuance(h, .82), { bouts: [0, 0] }); q.boite(0, 1.2, .58, .24, .2, .05, m, { uni: 1 }); }
      if (c.tenue === "raye") [[1.7, .35, .31, 1.56, .47, .4], [1.56, .47, .4, 1.4, .58, .49], [1.4, .58, .49, 1.24, .64, .54], [1.24, .64, .54, 1.06, .67, .57], [1.06, .67, .57, .9, .65, .55], [.9, .65, .55, .74, .57, .48]]
        .forEach(([y0, a, b, y1, x, z], i) => q.tour([[y0, a + .03, b + .03], [y1, x + .03, z + .03]], 16, i % 2 ? "#F6F1EA" : h, { bouts: [0, 0] }));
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
    const manche = c.tenue === "pull" || c.tenue === "raye" ? h : c.tenue === "robe" ? "#F6F1EA" : col;
    for (const [os, s] of [[BRAS_G, -1], [BRAS_D, 1]]) S.surOs(os, q => {
      const e = c.tenue === "robe" ? .14 : 0;
      q.tube([[s * .48, 1.5, 0, .18], [s * (.8 + e * .6), 1.26, .06, .17], [s * (.96 + e), 1.03, .1, .16]], 10, manche);
      if (c.tenue === "raye") q.tour([[1.16, .19, .19, .08, s * (.85 + e)], [1.07, .19, .19, .09, s * (.9 + e)]], 10, "#F6F1EA", { bouts: [0, 0] });
      q.boule(s * (1.02 + e), .94, .11, .2, .2, .2, col, { n: 10, m: 6 });
      if (s > 0) objet(q, c);
    });
    S.surOs(QUEUE, q => {
      const e = c.espece;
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
    const robe = c.tenue === "robe", x = robe ? 1.22 : 1.08, y = .98, z = .24;
    /* E : demi-largeur de tout ce qui dépasse de la tête à hauteur des joues */
    const E = FORMES[c.espece][0] + (c.espece === "axolotl" ? .45 : c.espece === "renard" ? .42 : .12) + (c.capuche ? .1 : 0);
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
      const bx = Math.max(1.85, E + .3), by = 4.6;
      q.tube([[x, y, z, .014], [Math.max(x + .45, E), y + .7, .6, .014], [Math.max(x + .7, E + .18), y + 2.0, .45, .014], [bx, by - .68, 0, .014]], 4, "#8A7A80");
      q.boule(bx, by, 0, .5, .6, .5, c.motif, { n: 14, m: 9, o: { lisse: 1 } });
      q.tour([[by - .58, .05, .05, 0, bx], [by - .7, .11, .11, 0, bx]], 8, nuance(c.motif, .85));
    }
  }

  function figurine(source) {
    const c = { ...tirage(source?.graine || 0), ...source }, F = FORMES[c.espece], S = new Sculpteur();
    corps(S, c);
    S.surOs(TETE, q => {
      q.visage = { x0: -F[0], x1: F[0], y0: HY - F[1], y1: HY + F[1], z: F[2] * .38 };
      boulet(q, F, c.pelage);
      q.visage = null;
      if (c.capuche) capuche(q, c, F);
      /* sous une capuche, seules les longues oreilles dépassent */
      if (!c.capuche || c.espece === "lapin") oreilles(q, c, F);
      if (c.espece === "canard") {
        const p = devant(F, 0, -.34);
        q.boule(0, p[1] + .02, p[2] + .04, .3, .11, .23, c.second, { n: 12, m: 6 });
        q.boule(0, p[1] - .11, p[2], .2, .07, .17, nuance(c.second, .82), { n: 10, m: 4 });
      }
      if (c.accessoire === "fleurette") {
        const p = devant(F, -F[0] * .56, F[1] * .6, c.capuche ? .24 : .1);
        for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; q.boule(p[0] + Math.cos(a) * .15, p[1] + Math.sin(a) * .15, p[2], .11, .11, .07, "#FBF3EE", { n: 7, m: 4 }); }
        q.boule(p[0], p[1], p[2] + .06, .09, .09, .06, "#F8CC48", { n: 7, m: 4 });
      }
      if (c.accessoire === "lunettes") {
        const ox = c.espece === "grenouille" ? .68 : .52, oy = c.espece === "grenouille" ? -.02 : -.12;
        const pt = (x, y) => [x, HY + y, devant(F, x, y)[2] + .09];
        for (const s of [-1, 1]) q.tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU; return [...pt(s * ox + Math.cos(a) * .29, oy + Math.sin(a) * .25), .028]; }), 5, "#3A2E38");
        q.tube([-1, -.5, 0, .5, 1].map(k => [...pt(k * (ox - .29), oy + .1 - k * k * .06), .025]), 5, "#3A2E38");
      }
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

  return { figurine, tirage, OPTIONS, PELAGES, ETOFFES };
})();
