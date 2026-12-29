/* ════ Propositions d'assets 3D DS pour la personnalisation d'Agora ════
   Compatible directement avec outils/ds/moteur.js (DS.Mod, DS.modele, DS.vue).
   Charte : low-poly console de poche, textures procédurales 64×64, zéro terre cuite (#C2652A). */
const DS_PERSO_PROPOSITIONS = (() => {
  const PI = Math.PI, TAU = PI * 2;
  const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mi = (a, b, t) => {
    const A = hx(a), B = hx(b);
    return "#" + [0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, "0")).join("");
  };
  const tourne = (n, f, dec = 0) => {
    for (let i = 0; i < n; i++) {
      const a = (i + dec) / n * TAU;
      f(Math.sin(a), Math.cos(a), a, i);
    }
  };
  const paire = f => [-1, 1].forEach(f);

  /* Palettes tirées de src/js/98h-garde-robe.js & DESIGN.md */
  const PEAUX = ["#F6DFC2", "#E8B99A", "#CF9673", "#A56F50", "#7F5040", "#5C3A30"];
  const CHEVEUX = ["#4A3F78", "#5C3B2E", "#8C5A3C", "#F0CE78", "#8E1F28", "#2A2630", "#F27BA8", "#6FBFC3", "#E8DCC0"];
  const TISSUS = ["#6667AB", "#85CED1", "#8E1F28", "#F27BA8", "#3E6B48", "#F5DF4D", "#2B3A40", "#EDE8DD", "#0F4C81", "#B163A3"];
  const IRIS = ["#6667AB", "#8E1F28", "#3E8A5B", "#4F9DB8", "#8A5F3C", "#D9A93A", "#F27BA8", "#14262A"];

  const CARRURES = {
    droite:  { nom: "Droite",    sx: 1,    sy: 1,    sz: 1 },
    menue:   { nom: "Menue",     sx: 0.9,  sy: 0.96, sz: 0.9 },
    athlete: { nom: "Athlétique", sx: 1.12, sy: 1.03, sz: 1.06 },
    grande:  { nom: "Élancée",   sx: 0.95, sy: 1.1,  sz: 0.95 }
  };

  /* ── 1. Regards (micro-géométrie nette sur la face avant de la tête) ── */
  const REGARDS = {
    pinceau: {
      nom: "Pinceau",
      f(m, iris) {
        paire(s => {
          m.peint("#FFFFFF", "uni", { net: 1 }).boule(s * .102, .185, .265, .052, .058, .022, 8);
          m.peint(iris, "uni", { net: 1 }).boule(s * .102, .182, .282, .034, .042, .014, 8);
          m.peint("#14262A", "uni", { net: 1 }).boule(s * .102, .182, .291, .02, .024, .01, 6);
          m.peint("#FFFFFF", "uni", { net: 1 }).boule(s * .115, .198, .297, .011, .011, .006, 5);
          m.peint("#2A2438", "uni", { net: 1 }).boite(s * .102, .252, .268, .085, .016, .014);
        });
        m.peint("#B4574F", "uni", { net: 1 }).boite(0, .072, .272, .052, .014, .012);
      }
    },
    malice: {
      nom: "Malice",
      f(m, iris) {
        paire(s => {
          m.peint("#FFFFFF", "uni", { net: 1 }).boule(s * .105, .182, .265, .052, .044, .02, 8);
          m.peint(iris, "uni", { net: 1 }).boule(s * .108, .182, .281, .034, .036, .014, 8);
          m.peint("#14262A", "uni", { net: 1 }).boule(s * .108, .182, .29, .018, .022, .01, 6);
          m.peint("#FFFFFF", "uni", { net: 1 }).boule(s * .12, .194, .295, .01, .01, .006, 5);
          m.peint("#2A2438", "uni", { net: 1 }).dans({ x: s * .105, y: .244, z: .27, rz: s * .22 }, q => q.boite(0, 0, 0, .09, .018, .014));
        });
        m.peint("#B4574F", "uni", { net: 1 }).membre([[-.04, .076, .272, .008], [0, .068, .276, .009], [.045, .082, .27, .008]], 4);
      }
    },
    sieste: {
      nom: "Serein",
      f(m) {
        paire(s => {
          m.peint("#2A2438", "uni", { net: 1 }).membre([[s * .06, .182, .276, .01], [s * .105, .198, .282, .012], [s * .15, .18, .268, .01]], 5);
          m.peint("#F2A2B4", "uni", { net: 1 }).boule(s * .145, .125, .25, .035, .02, .012, 6);
        });
        m.peint("#B4574F", "uni", { net: 1 }).boite(0, .075, .272, .042, .013, .012);
      }
    },
    etoile: {
      nom: "Étoilé",
      f(m, iris) {
        paire(s => {
          m.peint("#1A1730", "uni", { net: 1 }).boule(s * .102, .185, .27, .052, .058, .02, 8);
          m.peint("#F5DF4D", "lueur", { net: 1 }).dans({ x: s * .102, y: .186, z: .289 }, q => {
            q.boite(0, -.032, 0, .014, .064, .01).boite(0, -.007, 0, .06, .014, .01);
          });
          m.peint(iris, "uni", { net: 1 }).boite(s * .102, .254, .268, .08, .015, .014);
        });
        m.peint("#B4574F", "uni", { net: 1 }).boite(0, .072, .272, .054, .016, .012);
      }
    }
  };

  /* ── 2. Chapeaux & Coiffes emblématiques (tete) ── */
  const TETES = {
    rien: { nom: "Aucun", f: () => {} },
    nemes: {
      nom: "Némès pharaonique",
      f(m) {
        // Coiffe trapézoïdale rayée lapis & or
        m.peint("#1E3C78", "rayures", { haut: "#2E54A0", e: 2.2 })
          .loft([[.26, .34, .31, 0, -.02], [.4, .44, .32, 0, -.04], [.52, .32, .28, 0, -.03], [.57, 0, 0, 0, -.02]], 10, { vif: 1 });
        // Bande frontale or
        m.peint("#E8B93A", "metal").loft([[.28, .33, .315, 0, -.01], [.33, .335, .315, 0, -.01]], 12, { ferme: 0 });
        // Deux pans latéraux qui retombent devant les épaules
        paire(s => {
          m.peint("#1E3C78", "rayures", { e: 2.6 }).dans({ x: s * .29, y: .04, z: .08, rz: -s * .12 }, q => q.boite(0, 0, 0, .14, .34, .11, { r: .015 }));
          m.peint("#E8B93A", "metal").boite(s * .28, .04, .085, .145, .04, .115);
        });
        // Uræus doré au front
        m.peint("#F2C53D", "metal", { net: 1 }).membre([[0, .32, .315, .022], [0, .4, .33, .034], [0, .45, .31, .024]], 6);
        m.peint("#8E1F28", "lueur", { net: 1 }).boule(0, .405, .358, .014, .014, .01, 5);
      }
    },
    petase: {
      nom: "Pétase ailé",
      f(m, tissu) {
        // Large bord de voyageur antique
        m.peint("#D8BC8A", "tissu", { haut: "#EFE0BE" })
          .loft([[.34, .54, .5, 0, -.01], [.37, .56, .52, 0, -.01], [.41, .31, .29, 0, -.01]], 14);
        // Calotte basse + ruban
        m.peint("#C6A672", "tissu").loft([[.39, .3, .28, 0, -.01], [.49, .24, .22, 0, -.01], [.54, 0, 0, 0, -.01]], 12, { ferme: 0 });
        m.peint(tissu, "uni").loft([[.40, .305, .285, 0, -.01], [.44, .295, .275, 0, -.01]], 12, { ferme: 0 });
        // Petites ailes d'Hermès de chaque côté
        paire(s => {
          m.peint("#FAF8F2", "plume", { e: 2 })
            .membre([[s * .28, .44, .0, .03], [s * .44, .53, -.06, .055], [s * .56, .62, -.12, .014]], 5, { plat: .35 })
            .membre([[s * .28, .42, -.02, .025], [s * .42, .47, -.1, .042], [s * .5, .52, -.16, .012]], 5, { plat: .35 });
        });
      }
    },
    corinthien: {
      nom: "Casque corinthien",
      f(m) {
        // Dôme bronze
        m.peint("#C69346", "metal", { haut: "#E6C174" })
          .loft([[.26, .33, .31, 0, -.02], [.4, .325, .305, 0, -.02], [.53, .23, .22, 0, -.02], [.6, 0, 0, 0, -.02]], 12, { ferme: 0 });
        // Nasal + protège-joues
        m.peint("#B48036", "metal").boite(0, .16, .3, .045, .14, .035);
        paire(s => m.peint("#C69346", "metal").boite(s * .24, .06, .16, .09, .22, .14, { r: .015 }));
        // Haut cimier rouge éditorial
        m.peint("#8E1F28", "poil", { e: 2 });
        for (let i = 0; i < 8; i++) {
          const a = -1.15 + i * .36;
          m.dans({ y: .32 + Math.cos(a) * .33, z: -.03 - Math.sin(a) * .33, rx: -a }, q => q.boite(0, 0, 0, .075, .18, .12));
        }
        m.peint("#E6C174", "metal").boite(0, .57, -.03, .05, .07, .22);
      }
    },
    beret: {
      nom: "Béret d'atelier",
      f(m, tissu) {
        m.peint(tissu, "laine", { e: 1.6 })
          .loft([[.33, .29, .27, 0, -.02], [.4, .4, .37, .06, -.03], [.49, .36, .33, .07, -.03], [.54, 0, 0, .06, -.03]], 14);
        m.peint(mi(tissu, "#14262A", .35), "uni").boite(.06, .52, -.03, .026, .065, .026);
      }
    },
    sorcier: {
      nom: "Chapeau d'astrologue",
      f(m) {
        m.peint("#2A2B68", "tissu", { haut: "#4A4B9A" })
          .loft([[.34, .52, .48, 0, -.01], [.37, .54, .5, 0, -.01], [.41, .3, .28, 0, -.01]], 14)
          .loft([[.4, .29, .27, 0, -.01], [.65, .17, .16, .02, -.04], [.96, .04, .04, .11, -.13], [1.04, 0, 0, .14, -.16]], 12, { ferme: 0 });
        m.peint("#F5DF4D", "metal").loft([[.4, .305, .285, 0, -.01], [.45, .288, .27, 0, -.01]], 12, { ferme: 0 });
        // Petites étoiles lumineuses
        m.peint("#F5DF4D", "lueur", { net: 1 });
        [[.13, .58, .16], [-.14, .68, .08], [.04, .78, .05]].forEach(([x, y, z]) => m.boite(x, y, z, .035, .035, .035));
      }
    },
    laurier: {
      nom: "Couronne de laurier",
      f(m) {
        tourne(16, (s, c, a, i) => {
          if (c > .88) return; // ouvert sur le front
          m.peint(i % 2 ? "#5DA544" : "#8CCB5A", "uni")
            .dans({ x: s * .31, y: .37 + (i % 2) * .025, z: c * .29 - .01, ry: a, rz: .35 }, q => q.boule(0, 0, 0, .062, .036, .024, 6));
        });
        // Ruban or derrière
        m.peint("#E8B93A", "metal", { net: 1 }).boule(0, .36, -.31, .04, .04, .03, 6);
      }
    },
    livres: {
      nom: "Pile de livres",
      f(m) {
        const pile = [
          { y: .49, ry: .12,  c: "#6667AB", l: .36, h: .09, p: .26 },
          { y: .58, ry: -.18, c: "#8E1F28", l: .33, h: .085, p: .24 },
          { y: .665, ry: .08, c: "#0F4C81", l: .3,  h: .08, p: .22 }
        ];
        pile.forEach(b => m.dans({ y: b.y, ry: b.ry }, q => {
          q.peint(b.c, "tissu").boite(0, 0, 0, b.l, b.h, b.p);
          q.peint("#FAF5E8", "papier").boite(.015, .012, .012, b.l - .02, b.h - .024, b.p - .02);
        }));
      }
    },
    mortier: {
      nom: "Mortier de diplôme",
      f(m) {
        m.peint("#242238", "tissu")
          .loft([[.3, .31, .29, 0, -.02], [.44, .29, .27, 0, -.02], [.51, 0, 0, 0, -.02]], 12, { ferme: 0 })
          .dans({ y: .51, ry: PI / 4 }, q => q.boite(0, 0, 0, .58, .034, .58));
        m.peint("#F5DF4D", "metal").boule(0, .55, 0, .035, .025, .035, 6)
          .membre([[0, .55, 0, .012], [.28, .54, .12, .012], [.31, .34, .12, .024]], 5);
      }
    }
  };

  /* ── 3. Tenues texturées (habit) ── */
  const HABITS = {
    etoile: {
      nom: "Manteau étoilé",
      long: false,
      manche: "#F2C53D",
      f(m, tissu) {
        const haut = mi(tissu, "#F27BA8", .38), bas = mi(tissu, "#1C1B4E", .32);
        m.peint(bas, "tissu", { haut })
          .loft([[.12, .27, .24], [.32, .22, .2], [.56, .165, .15], [.74, .13, .12]], 14);
        // Ourlet or + col rose riso
        m.peint("#F2C53D", "metal").loft([[.11, .275, .245], [.15, .265, .235]], 14, { ferme: 0 });
        m.peint("#F27BA8", "laine").loft([[.65, .155, .145], [.75, .135, .125]], 12, { ferme: 0 });
        // Éclats étoilés
        m.peint("#FFF5C4", "lueur", { net: 1 });
        [[.12, .26, .21], [-.14, .34, .18], [.08, .44, .17], [-.06, .22, -.22]].forEach(([x, y, z]) => m.boite(x, y, z, .028, .028, .016));
      }
    },
    hoplite: {
      nom: "Cuirasse d'hoplite",
      long: false,
      manche: "#C69346",
      f(m) {
        // Cuirasse bronze anatomique
        m.peint("#C69346", "metal", { haut: "#E8C374" })
          .loft([[.3, .205, .185], [.52, .185, .165], [.72, .145, .13]], 12);
        // Spalières
        paire(s => m.peint("#D8A852", "metal").boite(s * .14, .66, 0, .09, .08, .19));
        // Jupe à ptéryges (tissu rouge éditorial)
        m.peint("#8E1F28", "tissu").loft([[.12, .26, .23], [.31, .215, .195]], 14);
        m.peint("#E8C374", "metal").loft([[.28, .22, .2], [.33, .215, .195]], 14, { ferme: 0 });
      }
    },
    vitrail: {
      nom: "Robe vitrail",
      long: true,
      manche: "#F5DF4D",
      f(m, tissu) {
        m.peint(tissu, "mosaique", { haut: "#F27BA8", e: 2.2 })
          .loft([[-.24, .34, .31], [.06, .28, .25], [.36, .21, .19], [.62, .155, .145], [.74, .13, .12]], 14);
        // Ceinture plombée + médaillon or
        m.peint("#14262A", "metal").loft([[.37, .215, .195], [.42, .205, .185]], 14, { ferme: 0 });
        m.peint("#F5DF4D", "lueur", { net: 1 }).boule(0, .395, .195, .042, .042, .02, 7);
      }
    },
    restaurateur: {
      nom: "Blouse de restaurateur",
      long: true,
      manche: "#EDE8DD",
      f(m, tissu) {
        m.peint("#FAF8F2", "toile", { e: 1.8 })
          .loft([[-.16, .29, .26], [.14, .25, .22], [.46, .19, .17], [.74, .135, .125]], 14);
        // Revers + poches + badge couleur du cours
        m.peint("#D8D2C6", "uni").boite(0, .12, .22, .025, .58, .02);
        paire(s => m.peint("#EDE8DD", "toile").boite(s * .12, .24, .21, .09, .11, .03));
        m.peint(tissu, "uni", { net: 1 }).boite(-.09, .53, .165, .065, .045, .02);
        m.peint("#F5DF4D", "bois").boite(.11, .34, .22, .016, .09, .016);
      }
    },
    armureor: {
      nom: "Armure d'or",
      long: false,
      manche: "#E8B93A",
      f(m) {
        m.peint("#E8B93A", "metal", { haut: "#FFF0A8" })
          .loft([[.16, .24, .21], [.36, .21, .19], [.6, .185, .165], [.74, .14, .13]], 12);
        paire(s => m.peint("#F5DF4D", "metal").boule(s * .21, .68, 0, .09, .075, .09, 8));
        m.peint("#8E1F28", "tissu").boite(0, .44, .17, .09, .14, .03);
      }
    },
    toge: {
      nom: "Toge drapée",
      long: true,
      manche: "#F6EFE0",
      f(m, tissu) {
        m.peint("#F6EFE0", "tissu", { haut: "#FFFFFF" })
          .loft([[-.22, .3, .27], [.1, .25, .22], [.44, .2, .18], [.74, .14, .13]], 14);
        // Bande pourpre (clavus) en diagonale
        m.peint(tissu, "tissu").membre([[-.16, .71, .1, .048], [0, .48, .19, .052], [.18, .22, .22, .048]], 6, { plat: .4 });
      }
    }
  };

  /* ── 4. Objets en main droite (main) — NOUVEAU EN 3D ── */
  const MAINS = {
    rien: { nom: "Rien", f: () => {} },
    amphore: {
      nom: "Amphore grecque",
      f(m) {
        m.dans({ y: -.29, z: .1, rx: .2 }, q => {
          q.peint("#B86E42", "meandre", { haut: "#DDA16C", e: 2 })
            .tour([[.07, -.12], [.11, -.04], [.14, .06], [.11, .15], [.05, .21], [.055, .28], [.095, .31], [.075, .315]], 12);
          // Bande noire antique
          q.peint("#241F2E", "uni").tour([[.144, .02], [.144, .09]], 12, { ferme: 0 });
          // Deux anses
          paire(s => q.peint("#241F2E", "uni").membre([[s * .06, .26, 0, .016], [s * .14, .21, 0, .016], [s * .11, .12, 0, .016]], 5));
        });
      }
    },
    disquette: {
      nom: "Disquette Agora",
      f(m, tissu) {
        m.dans({ y: -.28, z: .12, rx: -.25, ry: .3 }, q => {
          q.peint(tissu, "uni").boite(0, -.12, 0, .24, .25, .032);
          q.peint("#D8DDE6", "metal").boite(.01, .03, .014, .12, .095, .012);
          q.peint("#2B3A40", "uni", { net: 1 }).boite(.04, .045, .022, .026, .065, .006);
          q.peint("#FAF8F2", "papier").boite(0, -.1, .015, .17, .11, .008);
          q.peint("#8E1F28", "uni", { net: 1 }).boite(0, -.01, .02, .17, .022, .005);
        });
      }
    },
    palette: {
      nom: "Palette de peintre",
      f(m) {
        m.dans({ y: -.28, z: .14, rx: .55, ry: -.2 }, q => {
          q.peint("#C69A64", "bois").loft([[-.015, .17, .13], [.015, .17, .13]], 12);
          const cols = ["#6667AB", "#85CED1", "#F27BA8", "#F5DF4D", "#8E1F28"];
          cols.forEach((c, i) => {
            const a = -.9 + i * .58;
            q.peint(c, "uni", { net: 1 }).boule(Math.sin(a) * .11, .022, Math.cos(a) * .08, .026, .014, .026, 6);
          });
          // Pinceau posé en travers
          q.peint("#6A4A3A", "bois").membre([[-.14, .04, -.04, .012], [.14, .06, .08, .014]], 5);
          q.peint("#14262A", "poil").boule(.165, .065, .09, .026, .02, .02, 6);
        });
      }
    },
    truelle: {
      nom: "Truelle d'archéologue",
      f(m) {
        m.dans({ y: -.29, z: .08, rx: .2 }, q => {
          q.peint("#8A5F3C", "bois").membre([[0, 0, -.06, .026], [0, 0, .08, .03]], 7);
          q.peint("#B8C0CC", "metal").membre([[0, 0, .08, .014], [0, -.04, .14, .014]], 5);
          q.peint("#CBD2DC", "metal").plaque([[-.085, 0], [.085, 0], [0, .24]], -.008, .008);
        });
      }
    },
    lanterne: {
      nom: "Lanterne",
      f(m) {
        m.dans({ y: -.34, z: .08 }, q => {
          q.peint("#33304A", "metal").boite(0, -.24, 0, .18, .04, .18).boite(0, -.02, 0, .2, .04, .2);
          q.peint("#33304A", "metal").loft([[.02, .12, .12], [.09, .04, .04]], 8);
          paire(sx => paire(sz => q.peint("#33304A", "metal").boite(sx * .075, -.2, sz * .075, .022, .18, .022)));
          q.peint("#FFE07A", "lueur", { net: 1 }).boite(0, -.19, 0, .12, .16, .12);
        });
      }
    },
    heqa: {
      nom: "Crosse de pharaon",
      f(m) {
        m.dans({ y: -.28, z: .06, rx: .18 }, q => {
          const pts = [[0, -.22, 0, .024], [0, .24, 0, .024], [0, .35, .04, .024], [0, .4, .13, .022], [0, .33, .2, .02], [0, .24, .17, .016]];
          for (let i = 0; i < pts.length - 1; i++) {
            q.peint(i % 2 ? "#1E3C78" : "#F2C53D", "metal").membre([pts[i], pts[i + 1]], 7);
          }
        });
      }
    }
  };

  /* ── 5. Accessoires de dos (dos) ── */
  const DOS = {
    rien: { nom: "Rien", f: () => {} },
    victoire: {
      nom: "Ailes de la Victoire",
      f(m) {
        paire(s => m.dans({ x: s * .11, y: .56, z: -.16, ry: -s * .42 }, q => {
          const rangs = [["#FAF6EE", 7, 1, 0], ["#EAE2D2", 5, .72, .025], ["#DDD3C0", 4, .46, .045]];
          rangs.forEach(([col, n, sc, dz]) => {
            q.peint(col, "plume", { e: 1.8 });
            for (let i = 0; i < n; i++) {
              const t = i / (n - 1), a = -0.35 + t * 1.45, L = (.58 - t * .18) * sc;
              q.membre([[0, .02 + t * .1, dz, .035 * sc], [s * Math.cos(a) * L * .55, Math.sin(a) * L * .55 + .04, dz - .03, .055 * sc], [s * Math.cos(a) * L, Math.sin(a) * L + .04, dz - .05, .015]], 5, { plat: .35 });
            }
          });
        }));
      }
    },
    rouleau: {
      nom: "Tube à plans",
      f(m, tissu) {
        m.dans({ x: .02, y: .45, z: -.22, rz: .52 }, q => {
          q.peint("#9A6A42", "bois").loft([[-.32, .07, .07], [.32, .07, .07]], 10);
          q.peint("#E8B93A", "metal").loft([[-.34, .078, .078], [-.28, .078, .078]], 10).loft([[.26, .078, .078], [.31, .078, .078]], 10);
          // Parchemin qui dépasse
          q.peint("#FAF5E8", "papier").loft([[.3, .052, .052], [.44, .056, .056]], 9);
          q.peint(tissu, "uni").loft([[.36, .059, .059], [.39, .059, .059]], 9, { ferme: 0 });
        });
      }
    },
    lyre: {
      nom: "Lyre grecque",
      f(m) {
        m.dans({ y: .46, z: -.23, rx: -.15 }, q => {
          q.peint("#B87E46", "bois").boule(0, -.12, 0, .14, .11, .06, 9);
          paire(s => q.peint("#D4A058", "bois").membre([[s * .09, -.05, 0, .026], [s * .16, .12, 0, .024], [s * .12, .26, 0, .022]], 6));
          q.peint("#E8B93A", "metal").membre([[-.16, .25, 0, .02], [.16, .25, 0, .02]], 6);
          q.peint("#FFF5C4", "lueur", { net: 1 });
          [-.06, -.02, .02, .06].forEach(x => q.boite(x, -.04, .01, .009, .28, .009));
        });
      }
    },
    etoffestellaire: {
      nom: "Cape stellaire",
      f(m) {
        m.peint("#242466", "tissu", { haut: "#4B489A", vent: .35 });
        const R = [[.72, .14, -.14], [.52, .21, -.22], [.3, .28, -.28], [.08, .33, -.32]];
        const P = (i, x) => [x * R[i][1], R[i][0], R[i][2] + .06 * x * x];
        for (let i = 0; i < 3; i++) {
          for (let k = 0; k < 4; k++) {
            const a = -1 + k * .5, b = a + .5;
            m.quad(P(i, a), P(i, b), P(i + 1, b), P(i + 1, a)).quad(P(i, b), P(i, a), P(i + 1, a), P(i + 1, b));
          }
        }
        m.peint("#F5DF4D", "lueur", { net: 1, vent: .35 });
        [[0, .42, -.27], [-.12, .26, -.31], [.14, .22, -.31]].forEach(([x, y, z]) => m.boite(x, y, z, .035, .035, .015));
      }
    },
    chevalet: {
      nom: "Chevalet d'atelier",
      f(m, tissu) {
        m.dans({ y: .42, z: -.22, rx: -.1 }, q => {
          q.peint("#9A6A42", "bois")
            .membre([[-.15, -.22, 0, .02], [0, .34, 0, .02]], 5)
            .membre([[.15, -.22, 0, .02], [0, .34, 0, .02]], 5)
            .boite(0, -.04, .01, .34, .035, .04);
          // Petite toile accrochée
          q.peint("#FAF8F2", "toile").boite(0, .0, .025, .26, .22, .025);
          q.peint(tissu, "uni", { net: 1 }).boite(0, .04, .04, .2, .14, .008);
        });
      }
    }
  };

  /* ── 6. Compagnons 3D animés (ami) — NOUVEAU EN 3D ── */
  const AMIS = {
    rien: { nom: "Personne", build: null },
    chouette: {
      nom: "Chouette d'Athéna",
      anim: t => ({ x: .76, y: .92 + Math.sin(t * 2.8) * .08, z: .1, ry: -.45 + Math.sin(t * 1.4) * .18 }),
      build() {
        return DS.modele(m => {
          m.plancher = .75;
          m.peint("#8E7A6C", "plume", { haut: "#B8A292", e: 2 })
            .loft([[0, .11, .11], [.1, .17, .16], [.26, .16, .15], [.38, .14, .14], [.45, 0, 0]], 11);
          m.peint("#F5EDE0", "plume", { e: 2.2, net: 1 }).boule(0, .18, .11, .11, .12, .07, 9);
          // Disques faciaux & grands yeux or
          paire(s => {
            m.peint("#FAF5E8", "uni", { net: 1 }).boule(s * .065, .32, .125, .062, .062, .025, 8);
            m.peint("#F5DF4D", "uni", { net: 1 }).boule(s * .065, .32, .146, .042, .042, .016, 8);
            m.peint("#14262A", "uni", { net: 1 }).boule(s * .065, .32, .158, .022, .022, .01, 6);
            // Aigrettes & ailes
            m.peint("#6E5A4E", "plume").membre([[s * .08, .39, .04, .035], [s * .14, .48, .02, .008]], 5);
            m.peint("#7A665A", "plume").boule(s * .17, .2, -.01, .05, .13, .09, 7);
          });
          m.peint("#E8B93A", "uni", { net: 1 }).membre([[0, .3, .145, .026], [0, .265, .185, .008]], 5);
        });
      }
    },
    hippo: {
      nom: "Hippopotame bleu",
      anim: t => ({ x: .76, y: .04 + Math.abs(Math.sin(t * 2.2)) * .06, z: .16, ry: -.55 }),
      build() {
        return DS.modele(m => {
          m.plancher = .75;
          m.peint("#58A6C4", "uni", { haut: "#85CED1" })
            .membre([[0, .18, -.22, .12], [0, .2, 0, .17], [0, .21, .16, .14]], 11)
            .boule(0, .26, .27, .12, .11, .11, 10)
            .boule(0, .21, .38, .1, .085, .09, 9);
          // Motif nénuphar sur le dos (clin d'œil à William du Met)
          m.peint("#243A5E", "uni", { net: 1 }).boule(0, .36, -.02, .06, .015, .06, 7);
          paire(s => {
            m.peint("#58A6C4", "uni").loft([[0, .055, .055, s * .09, .1], [.14, .065, .065, s * .09, .1]], 7)
              .loft([[0, .055, .055, s * .09, -.15], [.14, .065, .065, s * .09, -.15]], 7)
              .boule(s * .08, .36, .24, .03, .035, .022, 6);
            m.peint("#14262A", "uni", { net: 1 }).boule(s * .075, .29, .34, .02, .02, .016, 6);
          });
        });
      }
    },
    disquette: {
      nom: "Disquette vivante",
      anim: t => ({ x: .74, y: .22 + Math.abs(Math.sin(t * 3.2)) * .12, z: .14, ry: -.4 + Math.sin(t * 1.6) * .25 }),
      build(tissu) {
        return DS.modele(m => {
          m.plancher = .8;
          m.peint(tissu, "uni").boite(0, 0, 0, .32, .34, .065);
          m.peint("#D8DDE6", "metal").boite(.01, .21, .028, .17, .12, .02);
          m.peint("#FAF8F2", "papier").boite(0, .025, .03, .24, .15, .014);
          paire(s => {
            m.peint("#14262A", "uni", { net: 1 }).boule(s * .055, .11, .042, .026, .032, .014, 7);
            m.peint("#FFFFFF", "uni", { net: 1 }).boule(s * .062, .122, .053, .01, .01, .006, 5);
          });
          m.peint("#F27BA8", "uni", { net: 1 }).boite(0, .06, .042, .045, .014, .008);
        });
      }
    },
    goutte: {
      nom: "Esprit d'encre",
      anim: t => ({ x: .76, y: .66 + Math.sin(t * 2.4) * .1, z: .1, ry: -.45 }),
      build() {
        return DS.modele(m => {
          m.plancher = .8;
          m.peint("#1E2046", "uni", { haut: "#4A488C" })
            .loft([[0, .16, .16], [.1, .21, .21], [.24, .18, .18], [.36, .1, .1], [.48, 0, 0]], 12);
          paire(s => m.peint("#85CED1", "lueur", { net: 1 }).boule(s * .065, .19, .185, .03, .036, .016, 7));
          m.peint("#F5DF4D", "lueur", { net: 1 }).boule(0, .54, 0, .032, .032, .032, 6);
        });
      }
    },
    chat: {
      nom: "Chat d'atelier",
      anim: t => ({ x: .76, y: .03, z: .18, ry: -.55 + Math.sin(t * 1.2) * .12 }),
      build() {
        return DS.modele(m => {
          m.plancher = .75;
          m.peint("#2A2638", "poil").loft([[0, .14, .16], [.12, .15, .16], [.26, .12, .12], [.34, .1, .1]], 10)
            .boule(0, .42, .04, .135, .12, .125, 11);
          // Queue dressée
          m.peint("#2A2638", "poil").membre([[0, .08, -.14, .032], [.06, .22, -.24, .03], [.04, .38, -.22, .026]], 6);
          // Collier rouge + grelot or
          m.peint("#8E1F28", "uni").loft([[.3, .112, .112, 0, .02], [.34, .108, .108, 0, .02]], 10, { ferme: 0 });
          m.peint("#F5DF4D", "metal").boule(0, .305, .13, .028, .028, .028, 6);
          paire(s => {
            m.peint("#2A2638", "poil").membre([[s * .075, .49, .03, .048], [s * .11, .6, .03, .008]], 5);
            m.peint("#F27BA8", "uni", { net: 1 }).membre([[s * .075, .5, .055, .024], [s * .102, .57, .05, .005]], 4);
            m.peint("#F5DF4D", "lueur", { net: 1 }).boule(s * .052, .43, .152, .024, .028, .012, 6);
          });
        });
      }
    }
  };

  /* ── 7. Auras & Effets 3D (effet) — NOUVEAU EN 3D ── */
  const EFFETS = {
    rien: { nom: "Aucune", build: () => [] },
    constellation: {
      nom: "Constellation",
      build() {
        const etoile = DS.modele(m => {
          m.peint("#F5DF4D", "lueur", { net: 1 })
            .boite(0, -.06, 0, .026, .12, .026)
            .boite(0, -.013, 0, .12, .026, .026)
            .boite(0, -.013, 0, .026, .026, .12);
        });
        return Array.from({ length: 5 }, (_, i) => ({
          m: etoile,
          sansTrait: 1,
          pose: (_, t) => {
            const a = t * .9 + i / 5 * TAU;
            return { x: Math.sin(a) * .72, y: .72 + Math.sin(a * 2 + i) * .24, z: Math.cos(a) * .68, ry: t * 2 + i, s: .8 + .25 * Math.sin(t * 3 + i) };
          }
        }));
      }
    },
    lucioles: {
      nom: "Lucioles",
      build() {
        const g1 = DS.modele(m => m.peint("#F5DF4D", "lueur", { net: 1 }).boite(0, 0, 0, .048, .048, .048));
        const g2 = DS.modele(m => m.peint("#85CED1", "lueur", { net: 1 }).boite(0, 0, 0, .042, .042, .042));
        return Array.from({ length: 7 }, (_, i) => ({
          m: i % 2 ? g2 : g1,
          sansTrait: 1,
          pose: (_, t) => {
            const q = (t * .26 + i / 7) % 1, a = i * 2.1 + t * .6;
            const r = .48 + .22 * Math.sin(i * 3.1 + t);
            return { x: Math.sin(a) * r, y: .12 + q * 1.35, z: Math.cos(a) * r, s: Math.sin(q * PI) * 1.1 };
          }
        }));
      }
    },
    cercle: {
      nom: "Cercle magique",
      build() {
        const anneau = DS.modele(m => {
          m.peint("#85CED1", "lueur", { net: 1 });
          tourne(20, (s, c, a) => {
            const b = a + TAU / 20;
            m.membre([[s * .78, .02, c * .78, .016], [Math.sin(b) * .78, .02, Math.cos(b) * .78, .016]], 4);
          });
          tourne(4, (s, c) => m.peint("#F5DF4D", "lueur", { net: 1 }).boite(s * .78, .015, c * .78, .07, .02, .07));
        });
        return [{ m: anneau, sansTrait: 1, pose: (_, t) => ({ y: .01, ry: t * .45 }) }];
      }
    },
    cristaux: {
      nom: "Cristaux",
      build() {
        const prisme = c => DS.modele(m => m.peint(c, "lueur", { net: 1 }).tour([[0, -.09], [.05, 0], [0, .09]], 5, { vif: 1 }));
        const cols = ["#85CED1", "#6667AB", "#F27BA8", "#F5DF4D"];
        return cols.map((c, i) => ({
          m: prisme(c),
          sansTrait: 1,
          pose: (_, t) => {
            const a = t * .75 + i * PI / 2;
            return { x: Math.sin(a) * .64, y: .55 + Math.sin(t * 2 + i * 1.4) * .12, z: Math.cos(a) * .64, ry: t * 1.6 + i, rz: .2 };
          }
        }));
      }
    }
  };

  /* ── 8. Socles / Podiums de cabine (fond) ── */
  const FONDS = {
    temple: {
      nom: "Entre les colonnes",
      build() {
        return DS.modele(m => {
          m.peint("#EAE3D6", "marbre").loft([[-.16, 1.05, 1.05], [0, 1.0, 1.0]], 8, { vif: 1 });
          m.peint("#DCD4C4", "pierre").loft([[-.24, 1.14, 1.14], [-.16, 1.1, 1.1]], 8, { vif: 1 });
          // Deux fûts cannelés derrière
          paire(s => {
            m.peint("#F4EFE6", "cannelure").loft([[0, .14, .14, s * .68, -.58], [s > 0 ? .85 : .58, .125, .125, s * .68, -.58]], 12, { tours: 4 });
            m.peint("#EAE3D6", "marbre").boite(s * .68, 0, -.58, .32, .06, .32);
          });
        });
      }
    },
    soleil: {
      nom: "Archive ensoleillée",
      build() {
        return DS.modele(m => {
          m.peint("#E6D4B2", "blocs", { e: 1.6 }).loft([[-.16, 1.05, 1.05], [0, 1.0, 1.0]], 14);
          m.peint("#F5DF4D", "metal").loft([[-.02, 1.01, 1.01], [.01, 1.01, 1.01]], 14, { ferme: 0 });
        });
      }
    },
    lune: {
      nom: "Pleine lune",
      build() {
        return DS.modele(m => {
          m.peint("#333666", "pierre", { haut: "#4B4E8A" }).loft([[-.16, 1.05, 1.05], [0, 1.0, 1.0]], 14);
          // Croissant doré derrière
          m.peint("#F5DF4D", "lueur", { net: 1 }).dans({ x: -.62, y: 1.25, z: -.65, rz: .35 }, q => {
            q.membre([[0, -.22, 0, .03], [.12, -.1, 0, .055], [.12, .1, 0, .055], [0, .22, 0, .03]], 7);
          });
        });
      }
    },
    rosace: {
      nom: "Lumière de vitrail",
      build() {
        return DS.modele(m => {
          m.peint("#6667AB", "mosaique", { haut: "#F27BA8", e: 1.8 }).loft([[-.12, .98, .98], [.01, .96, .96]], 16);
          m.peint("#44425E", "pierre").loft([[-.18, 1.1, 1.1], [-.02, 1.06, 1.06]], 16);
        });
      }
    }
  };

  /* ── Assemblage complet de la scène d'essayage ── */
  function assembler(cfg) {
    const peau = PEAUX[cfg.peau] || PEAUX[0];
    const poil = CHEVEUX[cfg.poil] || CHEVEUX[0];
    const tissu = TISSUS[cfg.tissu] || TISSUS[0];
    const iris = IRIS[cfg.iris] || IRIS[0];
    const car = CARRURES[cfg.carrure] || CARRURES.droite;
    const hab = HABITS[cfg.habit] || HABITS.etoile;
    const teteDef = TETES[cfg.tete] || TETES.rien;
    const mainDef = MAINS[cfg.main] || MAINS.rien;
    const dosDef = DOS[cfg.dos] || DOS.rien;
    const regDef = REGARDS[cfg.regard] || REGARDS.pinceau;
    const amiDef = AMIS[cfg.ami] || AMIS.rien;
    const effDef = EFFETS[cfg.effet] || EFFETS.rien;
    const fondDef = FONDS[cfg.fond] || FONDS.temple;

    // 1. Corps + habit + dos
    const corpsM = DS.modele(m => {
      m.plancher = .72;
      hab.f(m, tissu);
      dosDef.f(m, tissu);
    });

    // 2. Tête + cheveux + regard + chapeau
    const teteM = DS.modele(m => {
      m.plancher = .78;
      // Visage
      m.peint(peau, "uni").boule(0, .2, 0, .285, .285, .275, 13);
      // Oreilles
      paire(s => m.peint(peau, "uni").boule(s * .28, .17, -.01, .055, .065, .04, 7));
      // Calotte de cheveux + frange
      m.peint(poil, "poil", { e: 1.6 })
        .loft([[.12, .295, .285, 0, -.035], [.28, .31, .295, 0, -.03], [.43, .265, .25, 0, -.02], [.515, 0, 0, 0, -.02]], 12, { ferme: 0 });
      [-.16, -.05, .06, .16].forEach((x, i) => {
        m.peint(poil, "poil").membre([[x, .36, .18, .048], [x * 1.05, .265 + (i % 2) * .025, .245, .022]], 5);
      });
      regDef.f(m, iris);
      teteDef.f(m, tissu);
    });

    // 3. Bras gauche & Bras droit (avec objet en main)
    const buildBras = avecMain => DS.modele(m => {
      m.plancher = .72;
      m.peint(mi(tissu, "#FFFFFF", .14), "tissu").membre([[0, 0, 0, .055], [0, -.21, .01, .062]], 7);
      if (hab.manche) m.peint(hab.manche, "uni").tour([[.064, -.23], [.076, -.22], [.072, -.17], [.058, -.165]], 9);
      m.peint(peau, "uni").boule(0, -.28, .015, .056, .056, .056, 7);
      if (avecMain) mainDef.f(m, tissu);
    });
    const brasG = buildBras(false);
    const brasD = buildBras(true);

    // 4. Jambes & chaussures
    const jambeM = DS.modele(m => {
      m.plancher = .74;
      m.peint("#2B3A40", "tissu").membre([[0, .02, 0, .06], [0, -.23, 0, .055]], 7);
      m.peint("#8E1F28", "uni").boule(0, -.29, .05, .08, .06, .115, 9);
      m.peint("#2A2438", "uni", { net: 1 }).loft([[-.36, .078, .12, 0, .04], [-.325, .082, .125, 0, .04]], 9);
    });

    // 5. Socle
    const fondM = fondDef.build();

    // Assemblage des pièces animées (compatible avec outils/ds/moteur.js sans matrice W)
    const yBase = .38 * car.sy;
    const pieces = [
      { m: fondM, pose: () => ({ y: 0 }) },
      { m: corpsM, pose: (_, t) => ({ y: yBase + Math.sin(t * 2.4) * .012, sx: car.sx, sy: car.sy, sz: car.sz }) },
      { m: teteM, pose: (_, t) => ({ y: yBase + .76 * car.sy + Math.sin(t * 2.4) * .014, s: .78, ry: Math.sin(t * .9) * .16, rz: Math.sin(t * 1.4) * .03 }) },
      { m: brasG, pose: (_, t) => ({ x: -.2 * car.sx, y: yBase + .69 * car.sy + Math.sin(t * 2.4) * .012, z: .01, rz: -.38 - Math.sin(t * 2.4) * .04, rx: Math.sin(t * 1.6) * .06 }) },
      { m: brasD, pose: (_, t) => ({ x: .2 * car.sx, y: yBase + .69 * car.sy + Math.sin(t * 2.4) * .012, z: .01, rz: .38 + Math.sin(t * 2.4) * .04, rx: cfg.main !== "rien" ? -.45 + Math.sin(t * 2.2) * .06 : -Math.sin(t * 1.6) * .06 }) }
    ];

    if (!hab.long) {
      pieces.push(
        { m: jambeM, pose: () => ({ x: -.1 * car.sx, y: yBase + .02, sy: car.sy }) },
        { m: jambeM, pose: () => ({ x: .1 * car.sx, y: yBase + .02, sy: car.sy }) }
      );
    }

    if (amiDef.build) {
      const amiM = amiDef.build(tissu);
      pieces.push({ m: amiM, pose: (_, t) => amiDef.anim(t) });
    }

    const effPieces = effDef.build();
    effPieces.forEach(p => pieces.push(p));

    const totalTris = pieces.reduce((acc, p) => acc + (p.m.tris || 0), 0);
    return { pieces, totalTris };
  }

  /* Tenues préréglées L2 Histoire de l'Art */
  const PRESETS = [
    { nom: "Archéologue",  cfg: { tete: "petase", habit: "restaurateur", main: "truelle", dos: "rouleau", ami: "chouette", effet: "lucioles", fond: "temple", regard: "pinceau", carrure: "droite", peau: 1, poil: 2, tissu: 0, iris: 3 } },
    { nom: "Scribe du Nil", cfg: { tete: "nemes", habit: "toge", main: "heqa", dos: "rien", ami: "hippo", effet: "constellation", fond: "soleil", regard: "malice", carrure: "grande", peau: 2, poil: 5, tissu: 8, iris: 5 } },
    { nom: "Athéna",       cfg: { tete: "corinthien", habit: "hoplite", main: "amphore", dos: "victoire", ami: "chouette", effet: "cercle", fond: "temple", regard: "pinceau", carrure: "athlete", peau: 0, poil: 3, tissu: 2, iris: 0 } },
    { nom: "Astrologue",   cfg: { tete: "sorcier", habit: "etoile", main: "lanterne", dos: "etoffestellaire", ami: "goutte", effet: "constellation", fond: "lune", regard: "etoile", carrure: "menue", peau: 0, poil: 0, tissu: 0, iris: 6 } },
    { nom: "Atelier Art",  cfg: { tete: "beret", habit: "vitrail", main: "palette", dos: "chevalet", ami: "chat", effet: "cristaux", fond: "rosace", regard: "sieste", carrure: "droite", peau: 3, poil: 4, tissu: 3, iris: 2 } },
    { nom: "Fanzine 04",   cfg: { tete: "livres", habit: "etoile", main: "disquette", dos: "lyre", ami: "disquette", effet: "cristaux", fond: "soleil", regard: "malice", carrure: "droite", peau: 1, poil: 7, tissu: 1, iris: 1 } }
  ];

  return { PEAUX, CHEVEUX, TISSUS, IRIS, CARRURES, REGARDS, TETES, HABITS, MAINS, DOS, AMIS, EFFETS, FONDS, PRESETS, assembler };
})();
