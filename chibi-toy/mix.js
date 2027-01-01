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
  };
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
    let hat = un(Object.keys(CHAPEAUX)); const nomTheme = un(CHAPEAUX[hat]), theme = F[nomTheme];
    const ami = F[un(theme.amis)], neutre = F[un(["creme", "gris", "marine", "brun"])];
    /* le haut suit le plus souvent le chapeau ; les chaussures suivent le plus souvent le haut */
    const haut = poids([[theme, 55], [ami, 30], [neutre, 15]]);
    const pieds = poids([[haut, 60], [theme, 20], [ami, 12], [neutre, 8]]);
    const bas = poids([[haut, 35], [neutre, 40], [ami, 25]]);
    const mains = poids([[haut, 55], [theme, 30], [ami, 15]]);
    const chaussettes = poids([[pieds, 35], [haut, 40], [neutre, 25]]);
    const accent = ami.c[0];
    const top = poids([["hoodie", 35], ["robe", 25], ["crop", 20], ["manteau", 20]]);
    const hands = poids([["moufles", 55], ["gants", 20], ["nues", 25]]);
    const hair = un(["couettes", "carre", "tresses", "macarons", "long", "raide", "ebouriffe", "anneaux", "plumes"]);   /* la queue haute traverse les bonnets */
    const cfg = {
      nom: "Graine " + graine, graine: String(graine), skin: un(PEAUX), expr: poids([["blase", 38], ["kawaii", 12], ["clos", 8], ["xd", 5], ["surpris", 4], ["mi_clos", 8], ["fache", 5], ["triste", 3], ["larmes", 2], ["joyeux", 7], ["clin", 5], ["etoile", 4], ["coeur", 3], ["chat", 5], ["spirale", 1]]), eyeCol: un(YEUX),
      corps: .05 + r() * .35, ourlet: 1.5 + r() * .07,
      hat, hatMain: nomTheme === "creme" ? theme.c[0] : theme.c[r() < .75 ? 0 : 1], hatAcc: hat === "marin" ? F.marine.c[0] : hat === "fraise" ? F.vert.c[1] : theme.c[2], hatBot: theme.c[1], hatHaut: theme.c[2],
      hair, hairCol: un(CHEVEUX), macaronR: .18 + r() * .04, macaronY: -.32 + r() * .2,
      top, topCol: haut.c[0], topAcc: haut === F.creme ? ami.c[0] : F.creme.c[0], jupeCol: r() < .4 ? haut.c[2] : haut.c[0],
      bottom: poids([["short", 40], ["jupe", 25], ["volants", 15], ["large", top === "robe" ? 0 : 14], ["evase", top === "robe" ? 0 : 10]]), botCol: top === "robe" ? haut.c[0] : bas.c[r() < .5 ? 0 : 1], beltCol: accent, shortRev: r() < .5 ? haut.c[2] : F.creme.c[0],
      hands, handCol: hands === "nues" ? "" : mains.c[r() < .6 ? 0 : 1], pose: poids([["a", 30], ["repos", 20], ["fiere", 8], ["pudique", 10], ["marche", 8], ["shoot", 4], ["assise", 8], ["curieuse", 8], ["coucou", 4], ["victoire", 5], ["accroupie", 5], ["songeuse", 4], ["detendue", 4], ["offrande", 5], ["tete_mains", 4], ["penchee", 4], ["croises", 5], ["coup", 3], ["flamant", 4], ["sage", 5], ["telephone", 3], ["sac", 4]]),
      timidite: Math.round(r() * 100) / 100, taille: .94 + r() * .12, carrure: .9 + r() * .22, back: { dino: "queue_dino", requin: "queue_requin", chauve: "ailes_chauve", licorne: "queue_licorne" }[hat] || "rien",
      shoeMain: pieds.c[0], shoeSole: r() < .6 ? F.creme.c[0] : pieds.c[2], shoeBot: pieds.c[2], shoeSide: pieds.c[1], shoeTongue: pieds.c[r() < .7 ? 0 : 2],
      lacet: r() < .5 ? F.creme.c[2] : accent, sock: chaussettes.c[r() < .5 ? 0 : 1], cuff: r() < .6 ? chaussettes.c[2] : haut.c[0],
    };
    if (hands === "nues") cfg.handCol = cfg.skin;
    /* têtes nues de temps en temps : la coiffure fait la silhouette */
    if (r() < .14) { cfg.hat = hat = "rien"; cfg.back = "rien"; if (r() < .6) cfg.epi = 1; }
    if (r() < .35) cfg.hairTip = un(CHEVEUX.concat("#F0DDB4", "#FFF4EC").filter(c => c !== cfg.hairCol));
    if (r() < .25) { cfg.cou = un(["echarpe", "collier", "montant"]); cfg.couCol = (r() < .5 ? ami : F.creme).c[0]; cfg.couAcc = accent === cfg.couCol ? haut.c[1] : accent; }
    cfg.oreilles = poids([["pointues", 45], ["rondes", 45], ["petites", 10]]);
    if (r() < .08) cfg.lunettes = r() < .5 ? "#F4F2EE" : "#3A3640";
    if (top !== "manteau" && r() < .08) { cfg.veste = (r() < .5 ? ami : neutre).c[r() < .5 ? 0 : 2]; cfg.vesteBord = accent; }
    if (r() < .08) cfg.noeuds = accent;
    if (r() < .06) { cfg.cou = "pelerine"; cfg.couCol = ami.c[r() < .5 ? 0 : 2]; cfg.couAcc = accent === cfg.couCol ? haut.c[1] : accent; }
    if (cfg.chaussure && !cfg.bas && !cfg.botte && !cfg.cuissardes) { const ch = poids([["", 55], ["tombantes", 28], ["depareillees", 17]]); if (ch) cfg.chaussettes = ch; }
    if (cfg.pose === "sac") { cfg.objet = "sac"; cfg.objetCol = ami.c[2]; cfg.objetAcc = F.creme.c[0]; }
    else if (cfg.pose === "telephone") { cfg.objet = "telephone"; cfg.objetCol = neutre.c[0]; cfg.objetAcc = accent; }
    if (!cfg.cou && r() < .07) { cfg.cou = "marin"; cfg.couCol = haut.c[2]; cfg.couAcc = F.creme.c[0]; }
    /* la jupe longue ne va qu'avec les poses debout, jambes serrées */
    if (cfg.bottom === "jupe" && ["a", "coucou", "sac", "telephone", "croises", "repos", "hanche", "timide", "sage"].includes(cfg.pose) && !cfg.cuissardes && r() < .45) cfg.bottom = "longue";
    if (r() < .35) { cfg.hair = poids([["vanilles", 18], ["locks", 16], ["mediterraneen", 18], ["wolf", 20], ["afro", 12], ["nattes_collees", 10], ["iroquois", 3], ["mulet", 3]]); delete cfg.boucle; }
    if (r() < .22) { cfg.hair = poids([["vagues", 30], ["bulbes", 25], ["chou", 20], ["rouleaux", 25]]); delete cfg.boucle; }
    /* un tirage sur trois est un garçon : coupes courtes, ni robe ni jupe */
    if (r() < .35) {
      cfg.genre = "homme";
      cfg.hair = poids([["court", 12], ["pics", 8], ["rideau", 9], ["bouclettes", 8], ["chignon", 6], ["vanilles", 8], ["locks", 10], ["mediterraneen", 8], ["iroquois", 5], ["wolf", 10], ["afro", 8], ["nattes_collees", 6], ["mulet", 5], ["rase", 5], ["carre", 3], ["ebouriffe", 3]]);
      if (["robe", "crop"].includes(cfg.top)) { cfg.top = poids([["tshirt", 65], ["hoodie", 35]]); delete cfg.sansManches; }
      if (["jupe", "volants", "longue", "evase"].includes(cfg.bottom)) cfg.bottom = poids([["short", 20], ["bermuda", 30], ["cargo", 20], ["large", 12], ["baggy", 30]]);
      delete cfg.boucle; delete cfg.cuissardes;
      if (cfg.chaussure === "babies") cfg.chaussure = "bottine";
    }
    if (["large", "cargo"].includes(cfg.bottom) && r() < .4) cfg.bottom = "baggy";
    else if (cfg.bottom === "short" && cfg.genre !== "homme" && !cfg.cuissardes && !cfg.botte && !cfg.bas && r() < .12) cfg.bottom = "baggy";
    if (r() < .4) cfg.bouche = un(["trait", "petite", "sourire", "rire", "chat", "langue", "moue", "o", "vague", "croc"]);
    const pantalon = cfg.bottom === "large" || cfg.bottom === "evase";
    /* jambes : chaussette en accordéon le plus souvent, sinon bottes ou bas (le pantalon large couvre tout) */
    if (!pantalon) {
      const jambe = poids([["chaussette", 70], ["botte", 15], ["bas", 15]]);
      if (jambe === "botte") cfg.botte = pieds.c[1];
      else if (jambe === "bas") { cfg.bas = chaussettes.c[1]; if (r() < .5) cfg.basRaye = F.creme.c[0]; }
    }
    if (!pantalon || r() < .5) { const ch = poids([["", 55], ["plateforme", 11], ["bottine", 12], ["babies", 12], ["chausson", 10], ["bulle", 14], ["neige", 10], ["boucles", 11], ["ailes", 9]]); if (ch) cfg.chaussure = ch; }
    if (!pantalon && r() < .1) { cfg.cuissardes = pieds.c[1]; delete cfg.botte; delete cfg.bas; if (!cfg.chaussure) cfg.chaussure = r() < .5 ? "plateforme" : "bottine"; }
    if (r() < .25) cfg.objet = un(["ballon", "parapluie", "fleur", "baton", "lanterne", "peluche"]);
    if (cfg.objet) { cfg.objetCol = (r() < .6 ? haut : ami).c[r() < .6 ? 0 : 2]; cfg.objetAcc = accent; }
    if (cfg.back === "rien" && r() < .15) cfg.back = un(["sac", "sacoche", "parasol", "planche", "filet", "baluchon"]);
    if (top !== "hoodie" && r() < .3) cfg.manches = r() < .5 ? "ballon" : "cloche";
    if (top === "crop") cfg.sansManches = r() < .7;
    if (hat === "fraise") cfg.pepins = "#F8DE8A";
    if (hat === "marin") cfg.marin = true;
    if (top === "hoodie") {
      if (r() < .12) cfg.rayures = haut === F.gris ? F.jaune.c[0] : F.gris.c[1];
      else if (r() < .2) { cfg.salopette = bas.c[0]; cfg.botCol = bas.c[0]; }
      else cfg.pocheCol = r() < .5 ? haut.c[2] : ami.c[0];
    }
    if (hands === "moufles") {
      const m = poids([["douce", 45], ["pattes", hat === "chat" || hat === "panda" || hat === "ours" ? 60 : 10], ["grosses", 25]]);
      if (m === "douce") { cfg.moufle = "douce"; cfg.patte = 1.28; }
      else if (m === "pattes") { cfg.pads = F.rose.c[0]; cfg.patte = 1.12; cfg.revers = F.creme.c[0]; }
      else { cfg.patte = 1.5; cfg.mouf = [.82, .84, .9]; }
    }
    return cfg;
  }
  const nouvelleGraine = () => Math.floor(Math.random() * 1e6);
  return { tirage, nouvelleGraine, FAMILLES: F };
})();
