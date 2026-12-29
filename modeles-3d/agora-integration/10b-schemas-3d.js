/* ════ Schémas en 3D (v0.9.75, maquettes v0.9.76) ════ L'image est un modèle validé, fixe ; les légendes se posent dessus.
   leg : [rang de l'annotation, partie de la statue ou point du modèle, côté (-1 gauche, 1 droite), mots courts].
   Une annotation que le modèle ne montre pas est écrite dessous, en toutes lettres. */
SVG_DIAGRAMS.push(
  { id: "svg_galate_mourant", titre: "Le Galate mourant", legende: "Marbre d'environ 93 × 186 cm, d'après un bronze de Pergame : un guerrier vaincu, à bout de forces.", sujet: "galates", annotations: [
    { label: "Tête penchée", desc: "Moustache et cheveux en mèches épaisses : les traits ethniques du Celte sont marqués." }, { label: "Torque", desc: "Le collier gaulois : il est nu, mais il reste un guerrier." },
    { label: "Blessure au flanc droit", desc: "L'abdomen est comprimé par le dernier souffle : c'est le pathos pergaménien, à l'opposé de l'êthos impassible classique." }, { label: "Assis sur son bouclier", desc: "Il s'appuie sur la main droite. Exalter la bravoure du vaincu grandit le vainqueur." }] },
  { id: "svg_eg_khephren", titre: "Khéphren protégé par Horus", legende: "Gneiss anorthositique, 1,68 m : une pierre vert-noir veinée, très dure et rare, réservée à la royauté.", sujet: "e_khephren", revealOnly: true, annotations: [
    { label: "Faucon Horus", desc: "En ronde-bosse derrière le némès, ailes déployées autour de la nuque : le dieu protège le roi de dos." }, { label: "Némès", desc: "Une coiffe de tissu rayé, à pans tombants. On la retrouve sur le Grand Sphinx." },
    { label: "Corps idéal", desc: "Visage juvénile et corps sans défaut : c'est le roi, pas un portrait de son âge." }, { label: "Séma-Taouy", desc: "Lotus et papyrus noués sur le trône : l'union des Deux Terres." }] },
  { id: "svg_ro_david", titre: "Le David du Bernin", legende: "Marbre, 1623-1624, galerie Borghèse : commandé par Scipione Borghese.", sujet: "r_bernin", revealOnly: true, regle: 1, annotations: [
    { label: "Regard vers l'adversaire", desc: "Goliath n'est pas dans le marbre : il est à la place du spectateur." }, { label: "Fronde bandée", desc: "Le héros est saisi en plein effort. Le Bernin aurait étudié ses propres traits dans un miroir." },
    { label: "Torsion du buste", desc: "Le corps se vrille avant le lancer : l'action déborde du bloc." }, { label: "Cuirasse au sol", desc: "Ni tête coupée, ni harpe : le combat n'est pas encore gagné." }] },
  { id: "svg_gr_emplecton", titre: "Un rempart grec en coupe", legende: "Le mur est ouvert pour montrer ce que l'assaillant ne voit pas : deux parements, et un remplissage entre eux.", sujet: "fortifications", annotations: [
    { label: "Appareil isodome", desc: "De la pierre de taille en assises horizontales, toutes de la même hauteur." }, { label: "Boutisses", desc: "Ces blocs, posés vers l'intérieur du mur, lient les deux parements." },
    { label: "Blocage", desc: "Terre et moellons entre les deux parements : l'emplecton amortit les impacts." }, { label: "Élévation en brique crue", desc: "Au-dessus du socle de pierre, la brique crue amortit les coups de bélier." }] },
  { id: "svg_gr_kores", titre: "Deux koraï, deux vêtements", legende: "La koré est une jeune fille noble. À gauche, une koré en péplos ; à droite, une koré en chiton et manteau.", sujet: "korai", annotations: [
    { label: "Péplos", desc: "Une laine épaisse, agrafée aux épaules : elle tombe droit et cache le corps." }, { label: "Mèches sur la poitrine", desc: "Elles descendent devant les épaules, comme sur les koraï de 540-530." },
    { label: "Sourire archaïque", desc: "Une convention, pas une émotion : les kouroï l'ont aussi. Il disparaît avec le style sévère." }, { label: "Chiton de lin", desc: "Une tunique légère, aux fins plis ondulés." }, { label: "Himation", desc: "Le manteau passe en diagonale et multiplie les plis obliques, qui suggèrent le corps." }] },
  { id: "svg_ro_voute", titre: "Lire une voûte peinte", legende: "La voûte est relevée face à toi. À la Galerie Farnèse (1598-1600), Annibale Carrache combine ces faux-semblants.", sujet: "r_farnese", revealOnly: true, regle: 1, annotations: [
    { label: "Quadro riportato", desc: "Une scène peinte comme un tableau encadré, « rapporté » sur la voûte." }, { label: "Quadratura", desc: "Une architecture peinte en trompe-l'œil, qui prolonge l'espace réel." },
    { label: "Médaillon de bronze feint", desc: "Avec les hermès et les ignudi, il peuple l'architecture feinte. Tout est peint." }, { label: "Voûte réelle", desc: "Dessous, il n'y a qu'une surface courbe et nue." }] },
  { id: "svg_hm_geneve", titre: "Le premier groupe épiscopal de Genève", legende: "Fin du IVe siècle : non pas une église, mais une constellation d'édifices, chacun avec son rôle.", sujet: "m_geneve", revealOnly: true, regle: 1, annotations: [
    { label: "Cathédrale nord", desc: "La salle basilicale du culte. Une seconde cathédrale, au sud, s'ajoute à la fin du Ve siècle, avec un ambon." }, { label: "Résidence de l'évêque", desc: "L'episcopium, chauffé." },
    { label: "Baptistère", desc: "Un bâtiment à part : on y baptise des adultes, par immersion, à Pâques. Il disparaît quand le baptême des enfants se généralise : une cuve suffit." }, { label: "Chapelle à reliques", desc: "Réservée aux clercs. Après le VIIe siècle, les reliques rejoignent l'autel et les pèlerins peuvent approcher." }] },
  { id: "svg_hm_cloisonne", titre: "Le cloisonné de grenats", legende: "Les trois couches sont soulevées l'une au-dessus de l'autre. À Sutton Hoo comme chez Childéric, c'est ce montage qui fait briller le rouge.", sujet: "m_sutton", revealOnly: true, regle: 1, annotations: [
    { label: "Fond de métal", desc: "La plaque qui porte tout le montage." }, { label: "Cloisons d'or", desc: "Un réseau de petites parois : il dessine le motif." }, { label: "Grenats", desc: "Chaque pierre est taillée à la forme de sa case, puis logée dedans." }] },
  { id: "svg_hm_saint_vital", titre: "Saint-Vital de Ravenne, à cœur ouvert", legende: "Fondée par l'évêque Ecclésius, consacrée en 547-548. Les murs de devant sont abaissés pour laisser voir le centre.", sujet: "m_sanvitale", revealOnly: true, regle: 1, annotations: [
    { label: "Coupole", desc: "Elle monte à environ 30 m au-dessus du centre." }, { label: "Tribunes", desc: "À l'étage, les élites laïques ont une vue privilégiée sur le chœur. Le clergé officie en bas : l'espace dit la hiérarchie." },
    { label: "Plan centré octogonal", desc: "Il vient des mausolées romains, comme Santa Costanza : la forme d'un tombeau exalte les reliques d'un martyr." }, { label: "Déambulatoire", desc: "Le couloir qui tourne autour de l'octogone, sous les tribunes." }] },
  { id: "svg_xi_haussmann", titre: "Ce qu'une percée change à Paris", legende: "Une rue d'Haussmann se lit en coupe : la voirie, les façades, et ce qui passe dessous.", sujet: "x_haussmann", revealOnly: true, regle: 1, annotations: [
    { label: "Tissu ancien", desc: "Le vieux Paris est serré et sombre. Le choléra de 1832 y fait plus de 18 000 morts." }, { label: "Air et lumière", desc: "L'hygiène est la première raison des travaux." }, { label: "Boulevard large", desc: "Il fait circuler hommes et marchandises, et il gêne les barricades." },
    { label: "Immeubles réglementés", desc: "Sans ascenseur, l'étage noble est le deuxième, avec son balcon filant ; les domestiques logent sous les combles." }, { label: "Eau et égouts", desc: "Belgrand crée les égouts et l'adduction d'eau de source ; le gaz éclaire les rues." }] }
);
/* Les monuments et statues sans légendes : à regarder, dans la séance qui en parle */
const MONUMENTS3D = { tholoi: ["tholos"], korai: ["kore_peplos", "kore_chiton"], severe: ["aurige"], e_pyramide_degres: ["pyramide"], n_artillerie: ["chateau"] };
const SCHEMAS3D = {
  svg_ordre_dorique: { id: "colonne-dorique", leg: [[1, [.38, 1.3, .2], 1], [2, [-.4, 2.7, .3], -1], [0, [.5, .02, .4], 1, "Sans base, sur le stylobate"]] },
  svg_ordre_ionique: { id: "colonne-ionique", leg: [[0, [.48, 0, .15], 1], [1, [-.3, 1.5, .1], -1], [2, [.42, 2.74, .32], 1]] },
  svg_ordre_corinthien: { id: "chapiteau-corinthien", leg: [[1, [.38, .3, .2], 1, "Fût cannelé"], [2, [-.45, .85, .35], -1], [3, [.62, 1.3, .62], 1], [4, [-.1, 1.48, .68], -1]] },
  svg_facade_fronton: { id: "temple", leg: [[0, [-1.3, .12, 2.2], -1], [1, [1.17, .9, 2], 1], [2, [-.72, 1.72, 2.07], -1], [3, [0, 2.12, 2.06], 1, "Fronton"], [4, [0, 2.62, 2.1], 1]] },
  svg_ponderation_chiasme: { id: "doryphore", yaw: .1, leg: [[1, "torse", -1, "Épaules et bassin en sens contraires (χ)"], [3, "jambeG", 1, "Jambe libre, talon levé"], [2, "bassin", 1, "Axe du corps en S"]] },
  svg_galate_pyramide: { id: "galates", yaw: .1, leg: [[0, "tete", 1, "Le Galate se retourne : sommet de la pyramide"], [1, "femmeBras", 1, "L'épouse s'effondre"], [2, [-.6, .15, .5], -1, "Base ronde : on tourne autour"]] },
  svg_sauroctone: { id: "sauroctone", yaw: .12, leg: [[1, "torse", 1]] },
  svg_artemision: { id: "artemision", yaw: .12, leg: [[0, "brasD", -1], [1, "tete", 1], [2, "brasG", 1], [3, "jambeG", -1]] },
  svg_diadumene: { id: "diadumene", yaw: .12, leg: [[1, "torse", 1]] },
  svg_parthenos: { id: "parthenos", yaw: -.3, leg: [[0, "nike", -1], [1, "bouclier", 1], [2, "egide", 1]] },
  svg_galate_mourant: { id: "galate_mourant", yaw: .15, leg: [[0, "tete", 1], [1, "torque", -1], [3, "bouclier", 1]] },
  svg_eg_khephren: { id: "khephren", yaw: .6, leg: [[0, "horus", 1], [1, "nemes", -1], [2, "torse", -1], [3, "sema", 1]] },
  svg_ro_david: { id: "david", yaw: .5, leg: [[0, "tete", 1], [1, "fronde", -1], [2, "torse", 1], [3, "cuirasse", -1]] }
};
/* Les maquettes (v0.9.76) portent déjà leurs légendes : point, côté et mots courts viennent du modèle « sch-… ».
   Ici, pour chacune de ses légendes, le rang de l'annotation du cours qui l'explique. */
Object.entries({
  plan_in_antis: [0, 1, 2, 3], plan_amphiprostyle: [0, 1, 2], plan_periptere: [0, 1, 2, 3], plan_parthenon: [0, 1, 1, 2], plan_diptere: [0, 1, 2, 2], plan_tholos: [0, 1, 2, 2], plan_quadriportique: [0, 1, 2],
  posidonia_module: [0, 1, 2, 1], erechtheion_plan: [0, 1, 2, 3], coupe_naos: [3, 1, 2, 0], conflit_angle: [0, 0, 1, 2], corrections_optiques: [0, 1, 2], frontons_angles: [0, 0, 1, 2], kore_costumes: [0, 0, 0, 2, 1], ceramique_techniques: [0, 0, 1, 1, 1],
  plan_delphes: [3, 2, 0, 1, 0], plan_acropole: [3, 2, 0, 1], mausolee_halicarnasse: [3, 2, 1, 0], tombe_macedonienne: [0, 2, 2, 1], theatre_grec: [0, 0, 1, 2, 3], agora_priene: [0, 2, 0, 1, 1], sanctuaire_terrasses: [2, 2, 1, 0], frise_chronologique: [0, 1, 2, 3, 4], aurige: [2, 1, 3, 0],
  eg_nil: [0, 1, 5, 2, 3, 4], eg_frise: [0, 1, 2, 3, 4, 5], eg_couronnes: [2, 0, 1, 3, 4], eg_narmer: [0, 1, 2, 3, 4, 5], eg_saqqarah: [5, 4, 3, 2, 0, 6], eg_degres: [3, 2, 1, 0, 4, 4], eg_profils: [0, 1, 2, 3], eg_complexe: [4, 4, 3, 2, 1, 0], eg_kheops: [5, 4, 3, 0, 2, 1], eg_momification: [0, 1, 2, 3, 4, 5], eg_solaire: [1, 3, 2, 4, 0],
  na_frise: [0, 1, 2, 3, 4, 5], na_enceinte: [1, 3, 4, 5, 2, 0], na_opus: [3, 2, 1, 1, 0], na_bipolaire: [0, 1, 3, 2], na_enceintes: [0, 1, 3, 2, 4], na_pirmil: [0, 1, 1, 2, 2], na_artillerie: [0, 1, 2, 4, 3], na_gregoire: [0, 1, 2, 3],
  gr_emplecton: [0, 1, 2, 3, "neuf-emplecton"], gr_kores: [0, 1, 2, 3, 4, "neuf-kores"], ro_voute: [0, 1, 2, 3, "neuf-voute"], hm_geneve: [0, 1, 2, 3, "neuf-geneve"], hm_cloisonne: [2, 1, 0, "neuf-cloisonne"], hm_saint_vital: [0, 1, 2, 3, "neuf-saint-vital"], xi_haussmann: [0, 1, 2, 3, 4, "neuf-haussmann"]
}).forEach(([k, r]) => { const id = "sch-" + (typeof r[r.length - 1] === "string" ? r.pop() : k), m = MODELES.find(x => x[0] === id); SCHEMAS3D["svg_" + k] = { id, leg: m[3].l.map((l, i) => [r[i], l[1], l[2], l[0]]) }; });
