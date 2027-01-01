/* ════ -aurore- : les gens du supermarché ════ des figurines chibi habillées pour leur rôle, ajoutées aux gens du café. */
window.ChibiClientele = (() => {
  const base = (graine, plus) => ({ ...ChibiMix.tirage("marche" + graine), back: "rien", objet: "", cuissardes: "", lunettes: "", hands: "doigts", cou: "", veste: "", noeuds: "", boutons: "", chaussettes: "", manches: "", hat: "rien", ...plus });
  const H = (graine, plus) => base(graine, { genre: "homme", ...plus });
  const GRIS = "#C9C4C8", BRUN = "#8A6450", NOIR = "#5C4C50", BLOND = "#E8C07C", ROUX = "#C8745C";
  const R = {
    client_femme:   { nom: "Cliente", anim: "prend_haut", cfg: () => base("c1", { hair: "carre", hairCol: BRUN, top: "tshirt", topCol: "#F2C9D2", topAcc: "#F6F1EA", bottom: "large", botCol: "#93A9C8", expr: "joyeux" }) },
    client_homme:   { nom: "Client", anim: "pose_tapis", main: "produit", cfg: () => H("c2", { hair: "court", hairCol: NOIR, top: "hoodie", topCol: "#C8DFCD", topAcc: "#F6F1EA", bottom: "cargo", expr: "blase" }) },
    client_ado:     { nom: "Jeune client", anim: "attente", cfg: () => H("c3", { hair: "ebouriffe", hairCol: ROUX, top: "oversize", topCol: "#B9A8C8", topAcc: "#F2DCA4", bottom: "baggy", expr: "mi_clos", taille: .84 }) },
    client_senior:  { nom: "Monsieur âgé", anim: "paie_billets", main: "billets", cfg: () => H("c4", { hair: "court", hairCol: GRIS, top: "tshirt", topCol: "#D8C0A0", topAcc: "#8F7D89", bottom: "large", botCol: "#877684", expr: "clin", taille: .96 }) },
    cliente_senior: { nom: "Dame âgée", anim: "paie_carte", main: "carte", cfg: () => base("c5", { hair: "chignon", hairCol: GRIS, top: "bretelles", topCol: "#C8B4D8", topAcc: "#F6F1EA", expr: "joyeux", taille: .92 }) },
    cliente_queue:  { nom: "Cliente dans la file", anim: "attente", cfg: () => base("c6", { hair: "queue", hairCol: BLOND, top: "tshirt", topCol: "#E6A99C", topAcc: "#F6F1EA", bottom: "bermuda", expr: "blase" }) },
    enfant:         { nom: "Enfant", anim: "prend_bas", cfg: () => base("c7", { hair: "couettes", hairCol: NOIR, top: "tshirt", topCol: "#F2DCA4", topAcc: "#D99A97", bottom: "bermuda", expr: "joyeux", taille: .68 }) },
    caissiere:      { nom: "Caissière", anim: "scanne", main: "produit", habit: "tablier", teinte: "#7FB098", cfg: () => base("cais1", { hair: "queue_basse", hairCol: BRUN, top: "tshirt", topCol: "#F6F1EA", topAcc: "#7FB098", bottom: "large", botCol: "#877684", expr: "joyeux" }) },
    caissier:       { nom: "Caissier", anim: "scanne", main: "douchette", habit: "tablier", teinte: "#7FB098", cfg: () => H("cais2", { hair: "court", hairCol: BLOND, top: "tshirt", topCol: "#F6F1EA", topAcc: "#7FB098", bottom: "large", botCol: "#877684", expr: "blase" }) },
    reassort:       { nom: "Employé de réassort", anim: "porte", outil: "colis", habit: "gilet", teinte: "#F2B66C", tete: "casquette", cfg: () => H("rea1", { top: "tshirt", topCol: "#93A9C8", topAcc: "#F6F1EA", bottom: "cargo", expr: "joyeux" }) },
    reassort_rayon: { nom: "Employée de réassort", anim: "prend_haut", main: "produit", habit: "gilet", teinte: "#F2B66C", cfg: () => base("rea2", { hair: "queue", hairCol: ROUX, top: "tshirt", topCol: "#93A9C8", topAcc: "#F6F1EA", bottom: "cargo", expr: "blase" }) },
    passant:        { nom: "Passant", anim: "marche", cfg: () => H("pas1", { hair: "court", hairCol: BRUN, top: "hoodie", topCol: "#E6A99C", topAcc: "#F6F1EA", bottom: "large", expr: "blase" }) },
    passante:       { nom: "Passante", anim: "marche", cfg: () => base("pas2", { hair: "long", hairCol: NOIR, top: "oversize", topCol: "#A0C2BC", topAcc: "#F6F1EA", bottom: "large", expr: "kawaii" }) },
    joggeur:        { nom: "Passant pressé", anim: "course", cfg: () => H("pas3", { hair: "pics", hairCol: NOIR, top: "tshirt", topCol: "#F2DCA4", topAcc: "#8F7D89", bottom: "bermuda", expr: "blase" }) },
    patron:         { nom: "Gérant (le joueur)", anim: "repos", habit: "gilet", teinte: "#7FB098", cfg: () => base("patron", { hair: "court", hairCol: BRUN, genre: "homme", top: "hoodie", topCol: "#F6F1EA", topAcc: "#7FB098", bottom: "cargo", expr: "clin" }) },
  };
  Object.assign(ChibiRoles.ROLES, Object.fromEntries(Object.entries(R).map(([k, v]) => ["sm_" + k, v])));
  return { ids: Object.keys(R).map(k => "sm_" + k) };
})();
