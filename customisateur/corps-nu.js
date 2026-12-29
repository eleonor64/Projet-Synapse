/* ════ Corps anatomiques DS & Adaptation des vêtements (Synapse) ════
   - Deux morphologies de corps :
     • Femme (« F ») : buste 3 parties (épaules douces + poitrine subtile, taille marquée, hanches légèrement galbées)
     • Homme (« H ») : buste 2 parties (torse/épaules plus larges que le ventre, bassin sobre et structuré)
   - Tous les habits existants (t-shirts, chemises, robes, costumes, armures…) s'adaptent automatiquement
     à la morphologie active via EncreCorps.sculpte + EncreTenues.bras.
   - Inclut aussi les modèles corps nus (« corpsF » et « corpsH »). */
(() => {
  const { T, Piece, ton, mel, COTES } = Encre;
  const { uni } = EncreTete;
  const { HABITS } = EncreTenues;
  const TAU = Math.PI * 2;
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ── État morphologie actif : "F" (Femme) ou "H" (Homme) ── */
  let morpho = "F";
  const PROFILS = {
    /* [hauteur, échelle largeur X, échelle profondeur Z, décalage avant Z] */
    F: {
      epaule: .326,
      brasScale: .86,
      jambeX: .156,
      jambeScale: .89,
      poitrine: .036,
      fesses: .028,
      boiteK: .18, /* coupe douce et arrondie */
      ligne: [
        [2.72, .82, .84, -.005],
        [2.60, .80, .82, -.008],
        [2.46, .80, .81, -.004],
        [2.30, .83, .87,  .016],
        [2.12, .79, .84,  .014],
        [1.94, .73, .78,  .008],
        [1.76, .71, .76,  .005],
        [1.58, .75, .80,  .004],
        [1.38, .80, .82, -.004],
        [1.22, .80, .82, -.005],
        [1.00, .82, .83,  .000],
        [ .40, .84, .84,  .000]
      ]
    },
    H: {
      epaule: .386,
      brasScale: 1.05,
      jambeX: .168,
      jambeScale: 1.03,
      poitrine: .012,
      fesses: .004,
      boiteK: .52, /* coupe plus carrée / structurée aux épaules */
      ligne: [
        [2.72, .95, .92, -.005],
        [2.60, .97, .93, -.006],
        [2.46, 1.05, .95,  .008],
        [2.30, 1.04, .97,  .016],
        [2.12, .95, .91,  .010],
        [1.94, .86, .85,  .006],
        [1.76, .83, .83,  .004],
        [1.58, .83, .84,  .003],
        [1.38, .83, .84, -.001],
        [1.22, .82, .83, -.002],
        [1.00, .83, .84,  .000],
        [ .40, .85, .85,  .000]
      ]
    }
  };
  const profilActif = () => PROFILS[morpho] || PROFILS.F;
  EncreCorps.setMorpho = m => { morpho = m === "H" ? "H" : "F"; };
  EncreCorps.getMorpho = () => morpho;

  /* Interpolation linéaire sur une table [y, lx, lz, dz] */
  const suit = (table, y) => {
    if (y >= table[0][0]) return table[0];
    for (let i = 1; i < table.length; i++) {
      const a = table[i - 1], b = table[i];
      if (y >= b[0]) {
        const u = (y - b[0]) / (a[0] - b[0]);
        return b.map((v, k) => v + (a[k] - v) * u);
      }
    }
    return table[table.length - 1];
  };

  /* Coupe de triangles aux plans horizontaux pour que taille, hanches et tombé long courbent sans jamais casser */
  const PLANS_CORPS = [2.44, 2.24, 1.96, 1.76, 1.54, 1.36, 1.16, .94, .72, .50];
  const PLANS_JAMBE = [.96, .68, .44, .22];
  function tranche(p, plans) {
    let F = [];
    for (let i = 0; i < p.v.length; i += 3) F.push(p.v.slice(i, i + 3).map(([q, u]) => [q, u]));
    plans.forEach(y => {
      const S = [];
      F.forEach(f => {
        const d = f.map(([q]) => q[1] - y);
        if (Math.max(...d) < .03 || Math.min(...d) > -.03) return S.push(f);
        [1, -1].forEach(s => {
          const o = [];
          f.forEach((a, i) => {
            const j = (i + 1) % f.length, b = f[j], A = d[i] * s, B = d[j] * s;
            if (A >= 0) o.push(a);
            if (A * B < 0) {
              const k = A / (A - B), m = (x, z) => x.map((v, n) => v + (z[n] - v) * k);
              o.push([m(a[0], b[0]), m(a[1], b[1])]);
            }
          });
          if (o.length > 2) S.push(o);
        });
      });
      F = S;
    });
    return F;
  }
  function forme(p, f, plans) {
    const F = p.dur ? null : tranche(p, plans);
    if (!F) { p.v.forEach(a => { a[0] = f(a[0]); }); p.d = null; return p; }
    p.v = [];
    F.forEach(l => {
      const q = l.map(([a, u]) => [f(a), u]);
      for (let i = 2; i < q.length; i++) p.tri(q[0], q[i - 1], q[i]);
    });
    p.d = null;
    return p;
  }

  /* Ombrage doux sur les vêtements (évite les bandes grises trop dures sur les côtés) */
  function eclaireDoux(p) {
    const c = p.tex, w = c && c.width, h = c && c.height, o = p.os || "corps";
    if (!w || w * h < 24 || p.dur || !/^(corps|bras|jambe)/.test(o)) return p;
    const S = new Float32Array(w * h), N = new Uint16Array(w * h);
    const met = (i, j, v) => { const k = ((j % h) + h) % h * w + ((i % w) + w) % w; S[k] += v; N[k]++; };
    const pr = profilActif();
    const clarte = (x, y, z) => {
      if (o === "corps") {
        const ang = Math.abs(Math.atan2(x, z || 1e-4)); /* 0 = devant, pi/2 = flanc, pi = dos */
        const face = Math.cos(ang); /* +1 devant, 0 flanc, -1 dos */
        const flanc = Math.sin(ang);
        return 0.10 * Math.max(0, face) - 0.18 * flanc * flanc - 0.05 * Math.max(0, -face)
          - 0.08 * borne((y - 2.48) / .16, 0, 1);
      }
      const s = /G/.test(o) ? -1 : 1;
      const bras = /^bras/.test(o);
      const X = x - s * (bras ? pr.epaule : pr.jambeX);
      const d = Math.hypot(X, z) || 1;
      const f = (X * s * (bras ? .55 : .25) + z * (bras ? .8 : .95)) / d;
      return -0.06 + 0.16 * f - (bras ? .04 * borne((1.85 - y) / .3, 0, 1) : .12 * borne((y - 1.02) / .22, 0, 1));
    };
    for (let i = 0; i < p.v.length; i += 3) {
      const [A, B, C] = [p.v[i], p.v[i + 1], p.v[i + 2]];
      const a = [A[1][0] * w, A[1][1] * h], b = [B[1][0] * w, B[1][1] * h], e = [C[1][0] * w, C[1][1] * h];
      const D = (b[1] - e[1]) * (a[0] - e[0]) + (e[0] - b[0]) * (a[1] - e[1]);
      if (Math.abs(D) < 1e-6) continue;
      const x0 = Math.floor(Math.min(a[0], b[0], e[0])), x1 = Math.ceil(Math.max(a[0], b[0], e[0]));
      const y0 = Math.floor(Math.min(a[1], b[1], e[1])), y1 = Math.ceil(Math.max(a[1], b[1], e[1]));
      if ((x1 - x0) * (y1 - y0) > 4e4) continue;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const X = x + .5, Y = y + .5;
        const u = ((b[1] - e[1]) * (X - e[0]) + (e[0] - b[0]) * (Y - e[1])) / D;
        const v = ((e[1] - a[1]) * (X - e[0]) + (a[0] - e[0]) * (Y - e[1])) / D;
        const t = 1 - u - v;
        if (u < -.12 || v < -.12 || t < -.12) continue;
        const q = n => A[0][n] * u + B[0][n] * v + C[0][n] * t;
        met(x, y, clarte(q(0), q(1), q(2)));
      }
    }
    const d = document.createElement("canvas"); d.width = w; d.height = h;
    const g = d.getContext("2d", { willReadFrequently: true }); g.drawImage(c, 0, 0);
    const I = g.getImageData(0, 0, w, h), q = I.data;
    for (let k = 0; k < w * h; k++) {
      if (!N[k] || !q[k * 4 + 3]) continue;
      const v = Math.round(S[k] / N[k] / .05) * .05;
      for (let n = 0; n < 3; n++) {
        const m = q[k * 4 + n];
        q[k * 4 + n] = v > 0 ? m + (255 - m) * v * [1, .97, .88][n] : m * (1 + v * [.95, 1.0, .82][n]);
      }
    }
    g.putImageData(I, 0, 0);
    p.tex = d;
    return p;
  }

  /* ── Sculpteur universel des vêtements selon la morphologie active (F ou H) ── */
  const MOLLET = [[1.32, 1.02], [1.14, 1.02], [.92, .94], [.68, .86], [.46, .90], [.26, .78], [.17, 1], [0, 1]];
  const mollet = y => {
    for (let i = 1; i < MOLLET.length; i++) if (y >= MOLLET[i][0]) {
      const [a, p] = MOLLET[i - 1], [b, q] = MOLLET[i];
      return q + (p - q) * borne((y - b) / (a - b), 0, 1);
    }
    return 1;
  };

  EncreCorps.sculpte = p => {
    if (!p || p.anatomie) return p;
    const pr = profilActif();
    const o = p.os || "corps";
    if (o === "corps") {
      let bas = 9, haut = 0, maxR = 0;
      p.v.forEach(([q]) => {
        bas = Math.min(bas, q[1]);
        haut = Math.max(haut, q[1]);
        if (q[1] < 1.1) maxR = Math.max(maxR, Math.hypot(q[0], q[2]));
      });
      const robe = bas < .95; /* vêtement long (manteau, redingote, robe) */
      /* Crinolines / robes de bal / paniers (maxR > 0.86) gardent leur grand volume voulu */
      const panier = maxR > .86;
      const remonte = bas > .95 && bas < 1.22 && haut > 2.2 ? .05 : 0;
      forme(p, ([x, y, z]) => {
        const Y = y + remonte * borne((1.8 - y) / .6, 0, 1)
          + .14 * (y > 1.44 ? borne((2.4 - y) / .9, 0, 1) : borne((y - .7) / .7, 0, 1));
        const [, lx, lz, dz] = suit(pr.ligne, Y);
        let X = x * lx;
        let Z = z * lz + dz;
        /* Tombé naturel et fluide (courbe continue sans cassure ni effet tulipe) sur les manteaux, robes et jupes longs */
        if (robe && !panier && Y < 1.62) {
          const u = borne((1.62 - Y) / 1.45, 0, 1);
          const s = u * u * (3 - 2 * u);
          const r = Math.hypot(X, Z);
          if (r > .01) {
            const maxBas = morpho === "H" ? .43 : .47;
            const comp = maxBas * Math.tanh(r / maxBas);
            const r2 = r + (comp - r) * s * .60;
            const k = r2 / r;
            X *= k;
            Z *= k;
          }
        }
        /* Galbe frontal subtil sur la poitrine (z > 0, y ≈ 2.05..2.36) */
        if (z > 0 && Y > 2.00 && Y < 2.40) {
          const w = Math.sin(borne((Y - 2.00) / .40, 0, 1) * Math.PI);
          const f = z / (Math.hypot(x, z) || 1);
          Z += pr.poitrine * w * f;
        }
        /* Galbe arrière subtil sur le bassin (z < 0, y ≈ 1.15..1.52) */
        if (!robe && z < 0 && Y > 1.15 && Y < 1.54) {
          const w = Math.sin(borne((Y - 1.15) / .39, 0, 1) * Math.PI);
          const b = -z / (Math.hypot(x, z) || 1);
          Z -= pr.fesses * w * b;
        }
        return [X, Y, Z];
      }, PLANS_CORPS);
      return eclaireDoux(p);
    }
    if (/^bras/.test(o)) {
      return eclaireDoux(forme(p, ([x, y, z]) => [x - (x < 0 ? -1 : 1) * (.4 - pr.epaule), y, z], []));
    }
    if (/^jambe/.test(o)) {
      const s = o === "jambeG" ? -1 : 1;
      const X0 = s * .165;
      const X1 = s * pr.jambeX;
      forme(p, ([x, y, z]) => {
        const k = mollet(y) * (y < .17 ? 1 : pr.jambeScale) * (1 - .22 * borne((y - 1.08) / .18, 0, 1));
        return [X1 + (x - X0) * k, y + .12 * borne((y - .9) / .3, 0, 1), z * (y < .17 ? 1 : k)];
      }, PLANS_JAMBE);
      return eclaireDoux(p);
    }
    return p;
  };

  /* Ombre douce sous le menton sur le haut du cou (s'applique à tous les modèles) */
  if (typeof EncreVisage !== "undefined" && EncreVisage.cou) {
    const origCou = EncreVisage.cou;
    EncreVisage.cou = k => {
      const base = origCou(k);
      const w = base.width || 16, h = base.height || 16;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(base, 0, 0);
      const I = g.getImageData(0, 0, w, h), d = I.data;
      const omb = Encre.rvb(mel(k.peau, "#7A483E", .32));
      for (let j = 0; j < h; j++) {
        const v = j / (h - 1);
        /* Ombre légère sous le menton (haut du cou, v = 0 -> 0.48), douce et progressive */
        const t = v < .48 ? Math.pow(1 - v / .48, 1.5) * .38 : 0;
        if (!t) continue;
        for (let i = 0; i < w; i++) {
          const idx = (j * w + i) * 4;
          if (!d[idx + 3]) continue;
          for (let n = 0; n < 3; n++) d[idx + n] = Math.round(d[idx + n] + (omb[n] - d[idx + n]) * t);
        }
      }
      g.putImageData(I, 0, 0);
      return c;
    };
  }

  /* ── Texture de peau douce et chaude, accordée au visage EncreVisage ── */
  const peauTex = (c, { ombreHaut = 0, ombreBas = 0, ombreCreux = 0 } = {}) => T(32, 32, o => {
    o.tout((i, j) => {
      const u = i / 32, v = j / 32;
      const cote = Math.sin(u * TAU);
      let k = 0.04 * Math.cos(u * TAU - Math.PI) - 0.075 * Math.abs(cote);
      if (ombreHaut && v < 0.28) k -= ombreHaut * Math.pow(1 - v / 0.28, 1.3);
      if (ombreBas && v > 0.72) k -= ombreBas * Math.pow((v - 0.72) / 0.28, 1.3);
      if (ombreCreux) k -= ombreCreux * Math.exp(-((v - 0.5) ** 2) / 0.03);
      return k < 0 ? mel(c, "#865246", Math.min(0.28, -k * 1.45)) : ton(c, k);
    });
  });

  /* ── Bras améliorés pour TOUTES les tenues (manches longues, manches courtes et bras nus) ── */
  EncreTenues.bras = function(L, m, peau) {
    const pr = profilActif();

    /* Cas 1 : Modèles corps nus (corpsF / corpsH) */
    if (m && m.nuBras) {
      const { epaule, rEp, rBi, rCoude, rAv, rPoig, mainScale } = m.nuBras;
      const tBras = peauTex(peau, { ombreHaut: 0.08, ombreCreux: 0.035 });
      COTES.forEach(s => {
        const X = s * epaule;
        const osName = s < 0 ? "brasG" : "brasD";
        const p = new Piece(tBras, { os: osName, pli: [1.98, .12], anatomie: 1 });
        p.tour([
          [X - s * .085, 2.52, -.01, rEp * .62, rEp * .66],
          [X - s * .025, 2.47,  .00, rEp * .96, rEp * .98],
          [X + s * .005, 2.38,  .00, rEp * 1.02, rEp * .98],
          [X + s * .010, 2.24,  .00, rBi,       rBi * .98],
          [X + s * .012, 2.10,  .00, rBi * .93, rBi * .92],
          [X + s * .014, 1.98, -.005, rCoude,   rCoude * .96],
          [X + s * .016, 1.84,  .005, rAv,      rAv * .96],
          [X + s * .016, 1.70,  .010, rPoig * 1.12, rPoig * 1.06],
          [X + s * .015, 1.60,  .014, rPoig,    rPoig * .96],
          [X + s * .014, 1.52,  .018, .058 * mainScale, .092 * mainScale],
          [X + s * .012, 1.41,  .028, .054 * mainScale, .098 * mainScale],
          [X + s * .010, 1.32,  .038, .036 * mainScale, .068 * mainScale]
        ], 10, { haut: 1, bas: 1 });
        const pouce = new Piece(tBras, { os: osName, pli: [1.98, .12], anatomie: 1, soude: p });
        pouce.tour([
          [X - s * .012, 1.55, .070, .026 * mainScale, .028 * mainScale],
          [X - s * .026, 1.48, .112, .024 * mainScale, .026 * mainScale],
          [X - s * .030, 1.41, .122, .016 * mainScale, .018 * mainScale]
        ], 6, { haut: 1, bas: 1, ref: [0, 0, 1] });
        L.push(p, pouce);
      });
      return;
    }

    /* Cas 2 : Toutes les tenues habillées — manches adaptées à pr.epaule + bras/mains fluides */
    const td = peauTex(peau, { ombreHaut: 0.03 });
    const kB = pr.brasScale;
    const ms = morpho === "H" ? 1.0 : .92;
    const [a0, b0, c0 = b0] = m.r;
    const a = a0 * kB, b = b0 * kB, c = c0 * kB;

    COTES.forEach(s => {
      const osName = s < 0 ? "brasG" : "brasD";
      const o = { os: osName, pli: [1.98, .11] };
      const X = s * pr.epaule;
      const t = new Piece(m.t, { ...o, fx: m.fx || 0, drap: m.drap || 0 });
      const d = new Piece(td, o);

      if (m.court) {
        const yBas = 2.42 - .44 * Math.min(1.5, m.court * 1.6);
        t.tour([
          [X - s * .075, 2.52, -.01, a * .52],
          [X - s * .018, 2.45,  .00, a * .92],
          [X + s * .005, 2.34,  .00, a],
          [X + s * .010, yBas,  .00, b]
        ], 9, { haut: 1, bas: 1 });
        /* Bras nu continu du dessous de la manche jusqu'à la main (zéro cassure au poignet) */
        d.tour([
          [X + s * .002, Math.min(2.40, yBas + .12), .00, .094 * kB],
          [X + s * .004, 2.12,  .00,  .090 * kB],
          [X + s * .005, 1.98, -.005, .082 * kB],
          [X + s * .006, 1.84,  .005, .084 * kB],
          [X + s * .005, 1.62,  .014, .062 * kB],
          [X + s * .004, 1.52,  .018, .056 * ms, .090 * ms],
          [X + s * .003, 1.41,  .028, .052 * ms, .094 * ms],
          [X + s * .002, 1.31,  .038, .035 * ms, .064 * ms]
        ], 9, { haut: 1, bas: 1 });
      } else {
        /* Manche longue continue et légèrement galbée */
        const f = c0 < .2 ? .86 : 1; /* manche ajustée s'affine vers le poignet */
        t.tour([
          [X - s * .075, 2.52, -.01, a * .52],
          [X - s * .018, 2.45,  .00, a * .92],
          [X + s * .002, 2.32,  .00, a],
          [X + s * .004, 2.12,  .00, (a + b * 2) / 3],
          [X + s * .005, 1.98, -.004, b * .94],
          [X + s * .006, 1.84,  .004, b * .96],
          [X + s * .005, 1.61,  .012, c * f]
        ], 9, { haut: 1, bas: 1, v: [0, .08, .2, .42, .56, .72, 1] });
        /* Main sortant proprement du poignet */
        d.tour([
          [X + s * .005, 1.66,  .012, .056 * ms, .062 * ms],
          [X + s * .004, 1.54,  .018, .056 * ms, .090 * ms],
          [X + s * .003, 1.40,  .028, .052 * ms, .094 * ms],
          [X + s * .002, 1.30,  .038, .035 * ms, .064 * ms]
        ], 8, { haut: 1, bas: 1 });
      }

      const pouce = new Piece(td, { ...o, soude: d });
      pouce.tour([
        [X - s * .016, 1.55, .070, .025 * ms, .027 * ms],
        [X - s * .030, 1.48, .112, .023 * ms, .025 * ms],
        [X - s * .034, 1.41, .122, .015 * ms, .017 * ms]
      ], 6, { haut: 1, bas: 1, ref: [0, 0, 1] });

      eclaireDoux(t);
      L.push(t, d, pouce);
    });
  };

  /* ── Jambes fluides de style DS pour les corps nus ── */
  function jambesNues(L, peau, bassinRef, { x, rCuisse, rGenou, rMollet, rCheville, lPied, wPied }) {
    const tJambe = peauTex(peau, { ombreHaut: 0.09, ombreCreux: 0.03 });

    COTES.forEach(s => {
      const X = s * x;
      const osName = s < 0 ? "jambeG" : "jambeD";
      const p = new Piece(tJambe, { os: osName, pli: [.66, .12], anatomie: 1, soude: bassinRef });

      p.tour([
        [X * .96, 1.32, -.004, rCuisse * 1.00, rCuisse * 1.04],
        [X * .99, 1.16, -.002, rCuisse * 1.02, rCuisse * 1.05],
        [X * 1.00, .96,  .002, rCuisse * .93,  rCuisse * .95],
        [X * 1.00, .74,  .005, rGenou * 1.02,  rGenou * 1.02],
        [X * 1.00, .58,  .000, rGenou * .98,   rGenou * .98],
        [X * 1.00, .44, -.009, rMollet,        rMollet * 1.05],
        [X * 1.00, .28, -.006, rCheville * 1.16, rCheville * 1.18],
        [X * 1.00, .17, -.002, rCheville * 1.03, rCheville * 1.06],
        [X * 1.00, .12,  .008, rCheville * 1.00, rCheville * 1.14]
      ], 12, { haut: 1 });

      const rot = s * .07;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const R = [
        [.120, rCheville * 1.00, -rCheville * 1.06,  rCheville * 1.22],
        [.088, wPied * .90,      -rCheville * 1.12,  lPied * .58],
        [.056, wPied * .97,      -rCheville * 1.14,  lPied * .82],
        [.028, wPied * 1.02,     -rCheville * 1.10,  lPied * .98],
        [.008, wPied * .98,      -rCheville * 1.02,  lPied * 1.00],
        [0,    wPied * .90,      -rCheville * .94,   lPied * .94]
      ];
      const H = [0, .26, .52, .76, .92, 1];
      const ptPied = (i, n) => {
        const a = -Math.PI + i / 12 * TAU;
        const [y, rx, b, f] = R[n];
        const ca = Math.cos(a), sa = Math.sin(a);
        const effRx = rx * (ca < 0 ? .88 : 1.0);
        const lx = sa * effRx;
        const lz = (b + f) / 2 + ca * (f - b) / 2;
        return [X + lx * cr + lz * sr, y, -lx * sr + lz * cr];
      };
      p.grille(12, R.length - 1, ptPied, (i, n) => [i / 12, H[n]]);
      const centreSemelle = [X + sr * lPied * .30, 0, cr * lPied * .30];
      for (let i = 0; i < 12; i++) {
        p.tri([centreSemelle, [.5, 1]], [ptPied(i + 1, R.length - 1), [(i + 1) / 12, 1]], [ptPied(i, R.length - 1), [i / 12, 1]]);
      }

      L.push(p);
    });
  }

  /* ── 1. Modèle Homme nu : buste en 2 parties (Torse large + Ventre/Bassin) ── */
  HABITS.corpsH = (L, k) => {
    const tTorse = peauTex(k.peau, { ombreHaut: 0.06, ombreBas: 0.07 });
    const tBas = peauTex(k.peau, { ombreHaut: 0.06, ombreBas: 0.08 });

    const torse = new Piece(tTorse, { os: "corps", anatomie: 1, partie: "torse" });
    torse.tour([
      [0, 2.60, -.01, .17,  .15],
      [0, 2.50,  .00, .34,  .21],
      [0, 2.40,  .01, .395, .245],
      [0, 2.22,  .020, .375, .252],
      [0, 2.02,  .014, .322, .222],
      [0, 1.82,  .008, .280, .202]
    ], 12, { haut: 1, bas: 1 });

    const ventreBassin = new Piece(tBas, { os: "corps", anatomie: 1, partie: "ventre-bassin" });
    ventreBassin.tour([
      [0, 1.84,  .008, .276, .200],
      [0, 1.66,  .010, .274, .202],
      [0, 1.48,  .006, .286, .208],
      [0, 1.32, -.002, .296, .212],
      [0, 1.18, -.006, .282, .198],
      [0, 1.10, -.004, .185, .148]
    ], 12, {
      haut: 1, bas: 1,
      mod: (pt, a, j) => {
        if (j >= 3 && j <= 4 && pt[2] < 0) {
          const back = Math.max(0, -Math.cos(a));
          return [pt[0], pt[1], pt[2] - back * .018];
        }
        return pt;
      }
    });

    jambesNues(L, k.peau, ventreBassin, {
      x: .162, rCuisse: .132, rGenou: .102, rMollet: .104, rCheville: .076, lPied: .205, wPied: .088
    });
    L.push(torse, ventreBassin);

    return {
      nuBras: { epaule: .395, rEp: .118, rBi: .104, rCoude: .090, rAv: .094, rPoig: .066, mainScale: 1.0 }
    };
  };

  /* ── 2. Modèle Femme nu : buste en 3 parties (Torse/Poitrine + Ventre/Taille + Bassin/Hanches) ── */
  HABITS.corpsF = (L, k) => {
    const tTorse = peauTex(k.peau, { ombreHaut: 0.06, ombreBas: 0.08 });
    const tVentre = peauTex(k.peau, { ombreHaut: 0.07, ombreBas: 0.05 });
    const tBassin = peauTex(k.peau, { ombreHaut: 0.06, ombreBas: 0.08 });

    const torse = new Piece(tTorse, { os: "corps", anatomie: 1, partie: "torse" });
    torse.tour([
      [0, 2.60, -.01, .155, .142],
      [0, 2.50,  .00, .300, .195],
      [0, 2.40,  .008, .340, .220],
      [0, 2.22,  .026, .332, .245],
      [0, 2.06,  .020, .292, .220],
      [0, 1.94,  .010, .254, .192]
    ], 12, {
      haut: 1, bas: 1,
      mod: (pt, a, j) => {
        if ((j === 3 || j === 4) && pt[2] > 0) {
          const front = Math.max(0, Math.cos(a));
          return [pt[0], pt[1], pt[2] + front * (j === 3 ? .030 : .015)];
        }
        return pt;
      }
    });

    const ventre = new Piece(tVentre, { os: "corps", anatomie: 1, partie: "ventre" });
    ventre.tour([
      [0, 1.96,  .010, .252, .190],
      [0, 1.80,  .010, .236, .182],
      [0, 1.66,  .010, .256, .194],
      [0, 1.54,  .006, .278, .204]
    ], 12, { haut: 1, bas: 1 });

    const bassin = new Piece(tBassin, { os: "corps", anatomie: 1, partie: "bassin" });
    bassin.tour([
      [0, 1.56,  .006, .280, .204],
      [0, 1.42, -.002, .312, .218],
      [0, 1.28, -.008, .318, .222],
      [0, 1.18, -.008, .294, .204],
      [0, 1.10, -.004, .186, .146]
    ], 12, {
      haut: 1, bas: 1,
      mod: (pt, a, j) => {
        if (j >= 1 && j <= 3 && pt[2] < 0) {
          const back = Math.max(0, -Math.cos(a));
          return [pt[0], pt[1], pt[2] - back * (j === 2 ? .032 : .018)];
        }
        return pt;
      }
    });

    jambesNues(L, k.peau, bassin, {
      x: .164, rCuisse: .139, rGenou: .096, rMollet: .100, rCheville: .068, lPied: .188, wPied: .080
    });
    L.push(torse, ventre, bassin);

    return {
      nuBras: { epaule: .340, rEp: .104, rBi: .090, rCoude: .078, rAv: .082, rPoig: .058, mainScale: .92 }
    };
  };

  HABITS.nu = HABITS.corpsF;

  if (typeof GARDE_ROBE !== "undefined" && GARDE_ROBE.habit) {
    GARDE_ROBE.habit[1].unshift(
      ["corpsF", "Corps nu — Femme (3 parties)", 0, undefined, "Base"],
      ["corpsH", "Corps nu — Homme (2 parties)", 0, undefined, "Base"]
    );
  }
})();
