/* Tirage d'une tenue à partir d'une graine : même graine, même figurine.
   Les couleurs se répondent : un thème mène, les chaussures, chaussettes et accessoires le suivent le plus souvent. */
globalThis.ChibiMix = (() => {
  /* familles : [principale, foncée, claire] ; les voisines vont bien ensemble */
  const F = {
    rouge:  { c: ["#D9565E", "#A8454A", "#F4A6A8"], amis: ["rose", "creme", "marine"] },
    rose:   { c: ["#E79AAC", "#B85C74", "#F8D8E0"], amis: ["rouge", "creme", "lilas"] },
    orange: { c: ["#E48A3C", "#A85C30", "#F8C890"], amis: ["jaune", "prune", "brun"] },
    jaune:  { c: ["#F2C24A", "#C8923C", "#F8E0A0"], amis: ["orange", "gris", "marine"] },
    vert:   { c: ["#7E9C6C", "#56704E", "#C4D8B0"], amis: ["menthe", "creme", "jaune"] },
    menthe: { c: ["#6FBCA0", "#3F6C66", "#C4E8DC"], amis: ["vert", "bleu", "creme"] },
    bleu:   { c: ["#6C98BC", "#46608C", "#BCD4EC"], amis: ["marine", "creme", "menthe"] },
    marine: { c: ["#46608C", "#323E5C", "#9CB0D0"], amis: ["bleu", "creme", "rouge"] },
    lilas:  { c: ["#9C92CE", "#645888", "#DCD4F0"], amis: ["prune", "rose", "gris"] },
    prune:  { c: ["#6E5878", "#433A54", "#C0A8CC"], amis: ["lilas", "orange", "rose"] },
    brun:   { c: ["#9C7458", "#6A4A40", "#D8C4A8"], amis: ["creme", "orange", "vert"] },
    creme:  { c: ["#EFE6D0", "#C4B094", "#FFFAF0"], amis: ["brun", "bleu", "rose"] },
    gris:   { c: ["#8A8494", "#433A48", "#E4E0E4"], amis: ["creme", "lilas", "jaune"] },
  };
  /* certains couvre-chefs imposent leur couleur */
  const CHAPEAUX = {
    lapin: ["bleu", "menthe", "rose", "lilas"], chat: ["rose", "gris", "orange", "creme"], beret: ["orange", "jaune", "rouge", "marine", "brun"],
    ours: ["vert", "brun", "rose", "bleu"], pompon: ["creme", "rouge", "menthe"], champignon: ["lilas", "rouge", "orange"],
    grenouille: ["vert", "menthe"], fraise: ["rouge", "rose"], marin: ["creme"], panda: ["creme"], chauve: ["lilas", "gris"], cerf: ["orange", "creme"], licorne: ["creme", "rose", "lilas"], koala: ["gris", "bleu"],
    casquette: ["marine", "brun", "rouge", "gris"], seau: ["rouge", "jaune", "menthe", "bleu"], ruban: ["menthe", "rouge", "prune", "rose"],
    dino: ["vert", "menthe", "orange"], meduse: ["lilas", "rose"], requin: ["bleu", "gris"], mouton: ["creme"],
    sorciere: ["prune", "lilas", "marine"], couronne: ["jaune"], cornes: ["rouge", "prune", "lilas"], casque: ["gris", "rouge", "marine"], renard: ["orange"],
  };
  /* familles de tenues : ce qui se porte ensemble (H : variantes des garçons) */
  const GENRES = {
    street: { chapeaux: ["pompon", "chat", "casquette", "casque", "rien"], hauts: ["oversize", "blouson", "crop", "hoodie"], hautsH: ["oversize", "blouson", "hoodie"],
      bas: ["baggy", "cargo", "large", "short"], basH: ["baggy", "cargo", "large", "short"], chaussures: ["", "plateforme", "bulle", "boucles"], dos: ["planche", "sac", "sacoche"], objets: [] },
    kigurumi: { chapeaux: ["ours", "lapin", "panda", "koala", "dino", "renard", "mouton", "licorne", "rien"], hauts: ["hoodie", "oversize"], hautsH: ["hoodie", "oversize"],
      bas: ["short"], basH: ["short", "bermuda"], chaussures: ["", "chausson"], dos: [], objets: ["peluche"] },
    ville: { chapeaux: ["beret", "seau", "ruban", "rien"], hauts: ["manteau", "cape", "tshirt"], hautsH: ["manteau", "cape", "tshirt"],
      bas: ["longue", "evase", "bermuda"], basH: ["bermuda", "large"], chaussures: ["bottine", "babies", "neige"], dos: ["parasol", "sacoche"], objets: ["parapluie", "fleur"] },
    magie: { chapeaux: ["sorciere", "couronne", "cornes", "champignon", "chauve", "rien"], hauts: ["robe", "cape"], hautsH: ["cape"],
      bas: ["volants", "jupe"], basH: ["cargo", "bermuda"], chaussures: ["ailes", "bottine"], dos: ["cape", "ailes", "ailes_chauve"], objets: ["baton", "lanterne"] },
    plein_air: { chapeaux: ["marin", "grenouille", "requin", "meduse", "fraise", "rien"], hauts: ["tshirt", "doudoune"], hautsH: ["tshirt", "doudoune"],
      bas: ["bermuda", "short"], basH: ["bermuda", "short"], chaussures: ["boucles", "neige"], dos: ["filet", "baluchon"], objets: ["ballon", "lanterne"] },
  };
  const HUMEURS = {
    timide: { expr: ["blase"], bouche: ["petite"], poses: ["timide", "pudique", "sac"] },
    craneuse: { expr: ["mi_clos"], bouche: ["croc", "sourire"], poses: ["fiere", "hanche", "croises"] },
    reveuse: { expr: ["clos"], bouche: ["sourire"], poses: ["repos", "offrande", "curieuse"] },
    pile: { expr: ["kawaii", "etoile", "joyeux"], bouche: ["rire"], poses: ["coucou", "victoire", "marche"] },
  };
  /* une teinte assombrie : #RRGGBB × k */
  const nuance = (c, k) => "#" + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(c.substr(i, 2), 16) * k)).toString(16).padStart(2, "0")).join("");
  const PEAUX = ["#EBB698", "#E8B294", "#EAC0A2", "#EDBA9C", "#D89C80", "#C99272", "#BC8264", "#AD7A60", "#9E6248"];
  const CHEVEUX = ["#3E3048", "#5A4048", "#7A4A48", "#9E5238", "#C9784C", "#D89A58", "#F6CA54", "#DCD6CA", "#566084", "#E6A0AA", "#6FBC9C", "#E4B2D8", "#7CA2D4"];
  const YEUX = ["#72745A", "#77744C", "#5E7048", "#8C4838", "#3A5478", "#6E52A8", "#4A424E"];

  function alea(graine) {
    let h = 2166136261;
    for (const ch of String(graine)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    let a = h >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  function tirage(graine) {
    const r = alea(graine), un = l => l[Math.floor(r() * l.length)];
    /* tirage pondéré : [[valeur, poids], …] */
    const poids = l => { let x = r() * l.reduce((s, [, p]) => s + p, 0); for (const [v, p] of l) if ((x -= p) <= 0) return v; return l[0][0]; };
    /* une famille donne son unité à la tenue ; un tirage sur cinq y glisse un seul intrus */
    const nomFamille = poids([["street", 30], ["kigurumi", 25], ["ville", 15], ["magie", 15], ["plein_air", 15]]), G = GENRES[nomFamille];
    const intrus = r() < .2 ? un(["chaussures", "dos", "objet"]) : "", de = (cle, nom) => (intrus === nom ? GENRES[un(Object.keys(GENRES))] : G)[cle];
    const homme = r() < .35;
    let hat = poids(G.chapeaux.map(h => [h, ["champignon", "mouton", "meduse"].includes(h) ? 3 : 20]));
    const nomTheme = hat === "rien" ? un(Object.keys(F)) : un(CHAPEAUX[hat]), theme = F[nomTheme];
    const ami = F[un(theme.amis)], neutre = F[un(["creme", "gris", "marine", "brun"])];
    /* 60 % de dominante (chapeau, haut), 30 % qui s'en détache (bas, chaussures), 10 % d'accent */
    const haut = poids([[theme, 60], [ami, 30], [neutre, 10]]);
    const pieds = poids([[ami, 55], [neutre, 30], [haut, 15]]);
    let bas = poids([[neutre, 55], [ami, 30], [haut, 15]]);
    const clarte = c => { const n = parseInt(c.slice(1), 16); return .3 * (n >> 16 & 255) + .59 * (n >> 8 & 255) + .11 * (n & 255); };
    const L = [theme.c[0], haut.c[0], bas.c[0], pieds.c[0]].map(clarte);
    if (Math.max(...L) - Math.min(...L) < 70) bas = { c: Array(3).fill(L.reduce((x, y) => x + y) / 4 > 128 ? F.marine.c[1] : F.creme.c[0]) };
    if (bas === haut && pieds === haut) bas = neutre;   /* pas de camaïeu de la tête aux pieds */
    const mains = haut, chaussettes = r() < .6 ? pieds : F.creme;
    const accent = (ami === pieds ? theme : ami).c[0];
    const top = un(homme ? G.hautsH : G.hauts);
    const hands = poids([["moufles", 55], ["gants", 20], ["nues", 25]]);
    const hair = homme ? poids([["court", 12], ["pics", 8], ["rideau", 9], ["bouclettes", 8], ["chignon", 6], ["vanilles", 8], ["locks", 10], ["mediterraneen", 8], ["iroquois", 5], ["wolf", 10], ["afro", 8], ["nattes_collees", 6], ["mulet", 5], ["rase", 5], ["carre", 3], ["ebouriffe", 3]])
      : poids([["couettes", 6], ["carre", 7], ["tresses", 6], ["macarons", 6], ["long", 7], ["raide", 5], ["ebouriffe", 5], ["anneaux", 5], ["plumes", 5],
        ["vanilles", 4], ["locks", 4], ["mediterraneen", 4], ["wolf", 5], ["afro", 3], ["nattes_collees", 2], ["iroquois", 1], ["mulet", 1],
        ["vagues", 8], ["bulbes", 6], ["chou", 5], ["rouleaux", 6]]);
    /* l'humeur accorde le visage, la bouche et le geste */
    const humeur = poids([["timide", 20], ["craneuse", 20], ["reveuse", 20], ["pile", 20], ["", 20]]), H = HUMEURS[humeur];
    const cfg = {
      nom: "Graine " + graine, graine: String(graine), skin: un(PEAUX), eyeCol: un(YEUX), humeur,
      expr: H ? un(H.expr) : poids([["blase", 8], ["xd", 3], ["surpris", 3], ["clin", 2], ["fache", 2], ["triste", 1], ["larmes", 1], ["coeur", 1], ["chat", 1], ["spirale", 1]]),
      corps: .05 + r() * .35, ourlet: 1.5 + r() * .07,
      hat, hatMain: nomTheme === "creme" ? theme.c[0] : theme.c[r() < .75 ? 0 : 1], hatAcc: hat === "marin" ? F.marine.c[0] : hat === "fraise" ? F.vert.c[1] : theme.c[2], hatBot: theme.c[1], hatHaut: theme.c[2],
      hair, hairCol: un(CHEVEUX), macaronR: .18 + r() * .04, macaronY: -.32 + r() * .2, frange: poids([["", 30], ["droite", 20], ["balayee", 20], ["micro", 10], ["degage", 10], ["oeil", 10]]),
      top, topCol: haut.c[0], topAcc: haut === F.creme ? ami.c[0] : F.creme.c[0], jupeCol: r() < .4 ? haut.c[2] : haut.c[0],
      bottom: un(homme ? G.basH : G.bas), botCol: top === "robe" ? haut.c[0] : bas.c[r() < .5 ? 0 : 1], beltCol: accent, shortRev: accent,
      hands, handCol: hands === "nues" ? "" : mains.c[r() < .6 ? 0 : 1],
      pose: r() < .1 ? un(["assise", "accroupie", "detendue"]) : H ? un(H.poses) : un(["a", "repos", "penchee", "coup", "flamant", "telephone", "songeuse"]),
      timidite: humeur === "timide" ? .85 : humeur === "craneuse" || humeur === "pile" ? .15 : .45, taille: .94 + r() * .12, carrure: .9 + r() * .22,
      back: { dino: "queue_dino", requin: "queue_requin", chauve: "ailes_chauve", licorne: "queue_licorne", renard: "queue_renard" }[hat] || "rien",
      shoeMain: pieds.c[0], shoeSole: r() < .6 ? F.creme.c[0] : pieds.c[2], shoeBot: pieds.c[2], shoeSide: pieds.c[1], shoeTongue: pieds.c[r() < .7 ? 0 : 2],
      lacet: accent, sock: chaussettes.c[r() < .5 ? 0 : 1], cuff: accent,
    };
    if (H && H.bouche) cfg.bouche = un(H.bouche);
    if (hands === "nues") cfg.handCol = cfg.skin;
    if (homme) cfg.genre = "homme";
    if (hat === "rien" && r() < .6) cfg.epi = 1;
    if (r() < .3) cfg.hairTip = un(CHEVEUX.concat("#F0DDB4", "#FFF4EC").filter(c => c !== cfg.hairCol));
    cfg.oreilles = poids([["pointues", 45], ["rondes", 45], ["petites", 10]]);
    if (r() < .18) { cfg.cou = un(["echarpe", "collier", "montant"]); cfg.couCol = (r() < .5 ? ami : F.creme).c[0]; cfg.couAcc = accent === cfg.couCol ? haut.c[1] : accent; }
    if (r() < .08) cfg.lunettes = r() < .5 ? "#F4F2EE" : "#3A3640";
    if (["crop", "tshirt"].includes(top) && r() < .15) { cfg.veste = (r() < .5 ? ami : neutre).c[r() < .5 ? 0 : 2]; cfg.vesteBord = accent; }
    const jambesLibres = cfg.pose === "assise" || cfg.pose === "accroupie" || cfg.pose === "detendue";
    const pantalon = ["large", "evase", "baggy", "cargo"].includes(cfg.bottom);
    /* jambes : chaussette en accordéon le plus souvent, sinon bottes, bas ou méga cuissardes */
    if (!pantalon) {
      const jambe = poids([["chaussette", 65], ["botte", 13], ["bas", 12], ["cuissardes", 10]]);
      if (jambe === "botte") cfg.botte = pieds.c[1];
      else if (jambe === "bas") { cfg.bas = chaussettes.c[1]; if (r() < .5) cfg.basRaye = F.creme.c[0]; }
      else if (jambe === "cuissardes" && !jambesLibres && top !== "cape" && top !== "oversize" && !homme) cfg.cuissardes = pieds.c[1];
    }
    if (cfg.cuissardes) Object.assign(cfg, { shoeMain: pieds.c[1], shoeSide: nuance(pieds.c[1], .8), shoeTongue: pieds.c[1] });   /* une seule botte, d'une seule couleur */
    else {
      const ch = un(de("chaussures", "chaussures"));
      if (ch && !(homme && ch === "babies")) cfg.chaussure = ch;
      if (cfg.chaussure && !cfg.bas && !cfg.botte && !pantalon) { const c2 = poids([["", 55], ["tombantes", 28], ["depareillees", 17]]); if (c2) cfg.chaussettes = c2; }
    }
    if (jambesLibres && (top === "cape" || top === "oversize")) cfg.pose = "a";
    if (cfg.pose === "sac") { cfg.objet = "sac"; cfg.objetCol = ami.c[2]; cfg.objetAcc = F.creme.c[0]; }
    else if (cfg.pose === "telephone") { cfg.objet = "telephone"; cfg.objetCol = neutre.c[0]; cfg.objetAcc = accent; }
    else if (r() < .25) { const o = de("objets", "objet"); if (o.length) { cfg.objet = un(o); cfg.objetCol = (r() < .6 ? haut : ami).c[r() < .6 ? 0 : 2]; cfg.objetAcc = accent; } }
    if (cfg.bottom === "longue" && !["a", "coucou", "sac", "telephone", "croises", "repos", "hanche", "timide"].includes(cfg.pose)) cfg.bottom = "bermuda";
    if (cfg.back === "rien" && r() < .3) { const d = de("dos", "dos").filter(x => !(top === "cape" && (x === "sac" || x === "cape"))); if (d.length) cfg.back = un(d); }
    if (!["hoodie", "oversize", "doudoune", "blouson", "cape"].includes(top) && r() < .3) cfg.manches = r() < .5 ? "ballon" : "cloche";
    if (top === "crop") cfg.sansManches = r() < .7;
    if (hat === "fraise") cfg.pepins = "#F8DE8A";
    if (hat === "marin") cfg.marin = true;
    if (top === "hoodie") {
      if (nomFamille === "kigurumi") cfg.empiece = F.creme.c[0];
      else if (r() < .15) cfg.rayures = haut === F.gris ? F.jaune.c[0] : F.gris.c[1];
      else if (r() < .2) { cfg.salopette = bas.c[0]; cfg.botCol = bas.c[0]; }
      else cfg.pocheCol = r() < .5 ? haut.c[2] : ami.c[0];
    }
    if (hands === "moufles") {
      const m = poids([["douce", 45], ["pattes", hat === "chat" || hat === "panda" || hat === "ours" ? 60 : 10], ["grosses", 25]]);
      if (m === "douce") { cfg.moufle = "douce"; cfg.patte = 1.28; }
      else if (m === "pattes") { cfg.pads = F.rose.c[0]; cfg.patte = 1.12; cfg.revers = F.creme.c[0]; }
      else { cfg.patte = 1.28; cfg.mouf = [.82, .84, .9]; }
    }
    return cfg;
  }
  const nouvelleGraine = () => Math.floor(Math.random() * 1e6);
  return { tirage, nouvelleGraine, FAMILLES: F };
})();
