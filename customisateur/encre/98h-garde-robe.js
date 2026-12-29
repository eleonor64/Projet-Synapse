/* ════ La garde-robe (v0.9.50) : noms, prix et exploits de chaque pièce ════
   Un identifiant ne change jamais et un prix ne monte jamais : ils sont écrits dans les sauvegardes. On n'ajoute aux palettes que par la fin. */
const PROFIL_PEAUX = ["#F6DFC2", "#E8B99A", "#CF9673", "#A56F50", "#7F5040", "#5C3A30", "#FBEDE2", "#EBC9A8", "#B98463", "#43291F"];
const PROFIL_IRIS = ["#6667AB", "#8E1F28", "#3E8A5B", "#4F9DB8", "#8A5F3C", "#D9A93A", "#F27BA8", "#8A8F9C", "#3B2A24", "#2F5FA8", "#7FB79A", "#A8D3E6", "#5B2E7A", "#17101C"];
const PROFIL_CHEVEUX = ["#4A3F78", "#5C3B2E", "#8C5A3C", "#F0CE78", "#8E1F28", "#A9AEB4", "#F27BA8", "#6FBFC3", "#2A2630", "#3E6B48", "#3A2A26", "#A9764A", "#E8DCC0", "#F4F1EC", "#B0443A", "#2F4A8A", "#C9A6E0", "#6E7480"];
const PROFIL_TISSUS = ["#6667AB", "#85CED1", "#8E1F28", "#F27BA8", "#3E6B48", "#F5DF4D", "#2B3A40", "#EDE8DD", "#4F72A8", "#2A2630", "#6A4A3A", "#8A8F9C", "#A8C686", "#C9A6E0", "#2F3F6E", "#D8505A", "#B9A88A", "#5B2E7A", "#2F8F8A", "#F7C9D4"];
/* Exploits : ce qui ne s'achète pas. [ce qu'il faut faire, où l'on en est, combien il en faut] */
const EXPLOITS = (() => {
  const E = {}, enq = () => CLE.filter(c => cleFait(c.id)).length, suite = (nom, l, dit, ou) => l.forEach(n => { E[nom + n] = [dit(n), ou, n]; });
  suite("serie", [10, 20, 40], n => `${n} bonnes réponses d'affilée`, () => appState.bestAnswerStreak); suite("bonnes", [100, 500, 1500, 3000], n => `${n} bonnes réponses`, () => appState.totalCorrect);
  suite("jours", [3, 7, 14, 21, 45], n => `${n} jours de suite`, () => appState.streakDays); suite("dossier", [1, 3, 8], n => n > 1 ? `${n} dossiers remplis` : "Un dossier rempli", () => jeuEtat().dossiers);
  suite("enquetes", [5, 12, 30, 50], n => `${n} enquêtes résolues`, enq); suite("run", [1, 3, 6], n => n > 1 ? `${n} Runs gagnés` : "Un Run gagné", () => appState.runsWon); suite("pieces", [25, 80], n => `${n} pièces gagnées`, () => jeuEtat().acquis.length); return E;
})();
/* Un rayon = [nom, articles] ; un article = [identifiant, nom, prix, exploit, section]. Prix 0 sans exploit = offert. Le premier de chaque rayon est celui du départ. */
const GARDE_ROBE = (() => {
  const R = (nom, ...sections) => [nom, sections.flatMap(([titre, l]) => l.split(";").map(a => { const [id, n, p, ex] = a.trim().split("|"); return [id, n, +p || 0, ex, titre]; }))];
  return {
    regard: R("Regard",
      ["Au pinceau", "pinceau|Pinceau|0;vif|Vif|0;fier|Fier|0;calme|Calme|0;curieux|Curieux|0;determine|Déterminé|0;tendre|Tendre|0;doux|Doux|0;songe|Songe|0;eclat|Éclat|0;malice|Malice|0;sieste|Mi-clos|30;chat|Félin|45;vairon|Vairon|60;etoile|Étoilé|0|serie20"],
      ["Sourcils francs", "franc|Franc|0;serein|Serein|0;stoique|Stoïque|0;espiegle|Espiègle|0;grognon|Grognon|0;ancien|Ancien|10;cernes|Nuit blanche|10"],
      ["Tout simples", "point|Deux points|0;rieur|Rieur|0;reveur|Rêveur|10;timide|Timide|10;bille|Grands yeux|15"],
      ["Longs cils et fards", "biche|Biche|15;khol|Khôl|20;liner|Trait d'encre|25;aube|Aube|20;lilas|Lilas|20;foret|Forêt|20;archaique|Sourire archaïque|30"],
      ["Étranges", "coeur|Cœurs|45;soleil|Soleil|45;lunaire|Pleine lune|55;galaxie|Galaxie|60;cyborg|Œil mécanique|0|bonnes1500"]),
    corps: R("Cheveux",
      ["Détachés", "long|Longs|0;hime|Frange droite|0;demi|Demi-queue|0;carre|Carré|0;carrecourt|Carré court|0;himecarre|Frange droite, carré|0;toupetrideau|Rideau volume|0;mulotinrideau|Rideau, nuque longue|15"],
      ["Attachés", "queuecheval|Queue de cheval|0;couettesbasses|Couettes basses|0;deuxchignonsbas|Chignons bas|0;chignonrideau|Chignon rideau|0;queuerideau|Queue au ruban|0;palmiers|Palmiers|0;couetteslongues|Longues couettes|15;tressedos|Natte dans le dos|15;lockscarre|Carré de locks|20;tressesperlees|Tresses perlées|30;queuehime|Queue haute à frange|20"],
      ["Avec quelque chose dedans", "serretete|Serre-tête|10;barrettes|Barrettes|10;carrenoeuds|Carré à nœuds|15;carreserre|Carré au bandeau|15;himeruban|Frange droite, rubans|20;nattesrubans|Nattes à rubans|25"],
      ["En couleurs", "bicolore|Bicolore|30;longfondu|Pointes roses|40;longmer|Marée|40;carresakura|Carré cerisier|40;carrebraise|Carré braise|40;longaurore|Aurore|50;cosmos|Cosmos|0|jours45"],
      ["D'un autre temps", "senateur|Sénateur|0;lisse|Crâne lisse|0;viking|Tresses du Nord|25"]),
    barbe: R("Barbe",
      ["", "rien|Rien|0"],
      ["Courtes", "troisjours|Trois jours|0;courte|Courte|0;collier|Collier|0;bouc|Bouc|0;favoris|Favoris|10"],
      ["Moustaches", "moustache|Moustache|0;morse|Morse|15;guidon|Guidon|20;gauloise|Gauloise|15;royale|À la royale|20"],
      ["Longues", "barbe|Philosophe|0;pleine|Pleine|10;sage|Vieux sage|30;tressee|Tressée|30;pharaon|Barbe postiche|50"],
      ["Travaillées", "bucheronne|Bûcheron|10;dali|Moustache d'artiste|20;crayon|Au crayon|0;chinoise|Longs fils|20;ancre|Ancre|10;pinceau|Pinceau|15;perlee|Tressée à perle|30"]),
    visage: R("Détail",
      ["", "rien|Rien|0"],
      ["Peau", "rousseur|Taches de rousseur|0;pansement|Pansement|10;larme|Larme|10;suie|Suie d'atelier|10;charbon|Traits de charbon|15"],
      ["Lunettes", "lunettes|Lunettes rondes|20;carrees|Carrées|15;fines|Fines|20;ecaille|Écaille|25;teinterose|Verres roses|25;soleil|Noires|25;aviateur|Aviateur|30;monocle|Monocle|40;lunetoiles|Lunettes étoiles|40;lunecoeurs|Lunettes cœurs|40;cinema|Relief|35;pixels|Gros pixels|60;plongee|Plongée|45;vr|Casque virtuel|80"],
      ["Bijoux", "perles|Perles|20;anneaux|Anneaux|20;plumesoreilles|Plumes aux oreilles|25"],
      ["En bouche", "epi|Épi de blé|10;sucette|Sucette|15;bulle|Bulle de gomme|20;rosedents|Rose entre les dents|30"],
      ["Peints", "peinture|Peintures|25;coeurs|Joues en cœur|15;etoiles|Étoiles|20;moustaches|Moustaches de chat|15;pierrot|Pierrot|35"],
      ["Couverts", "bandeau|Bandeau|10;filtre|Masque de soin|10;cacheoeil|Cache-œil|45;masqueor|Demi-masque d'or|0|enquetes5"]),
    habit: R("Habit",
      ["Tous les jours", "etoile|Manteau étoilé|0;petitpull|Pull jacquard|0;cardigan|Cardigan|0;jupeplissee|Jupe plissée|0;robefleurie|Robe fleurie|0;jogging|Survêtement|0;bucheron|Chemise à carreaux|0;maillot|Maillot|15;pyjama|Pyjama|15;bomber|Blouson|25;teddy|Blouson d'équipe|30;perfecto|Cuir|40;capeecole|Cape d'école|25;duffle|Duffle-coat|30;veste90|Veste 90|25;salopettejupe|Salopette-jupe|20;plage|Chemise de plage|15;peintrebleu|Veste d'atelier bleue|30;trench|Imperméable|45;cire|Ciré|45"],
      ["Bien mis", "costume|Costume|35;smoking|Smoking|60;manteau|Redingote|70;dandy|Dandy|65"],
      ["Au travail", "restaurateur|Blouse de restauration|30;archeologue|Tenue de fouille|40;tablier|Tablier d'atelier|30;peintre|Blouse de peintre|35;marin|Marinière et col|35;astronaute|Combinaison spatiale|130"],
      ["Antiquité", "tunique|Tunique|20;peplos|Péplos|30;philosophe|Manteau de philosophe|35;toge|Drapé|50;scribe|Pagne de scribe|45;pretresse|Prêtresse|60;hoplite|Cuirasse d'hoplite|90;legion|Légionnaire|95"],
      ["Moyen Âge", "medieval|Robe d'armoiries|60;moine|Robe de bure|25;troubadour|Troubadour|50;mailles|Cotte de mailles|80;chevalier|Armure|130"],
      ["De 1500 à 1900", "pourpoint|Pourpoint|80;mousquetaire|Casaque|75;infante|Robe d'infante|110;soleil|Habit de cour|140;marquis|Habit brodé|90;carmagnole|Carmagnole|45;empire|Robe Empire|55;hussard|Dolman|95;crinoline|Crinoline|90;pirate|Grand large|85"],
      ["Ailleurs", "kimono|Kimono|60;hakama|Hakama|55;hanfu|Hanfu|70;caftan|Caftan|80;boubou|Boubou|60;poncho|Poncho|45;kilt|Kilt|50"],
      ["Art moderne", "patchwork|Patchwork|90;simultanee|Robe simultanée|100;aplats|Robe à aplats|85;arlequin|Arlequin|80;carton|Robot en carton|60"],
      ["Prodiges", "ninja|Ombre|70;mage|Mage|110;code|Pluie de code|170;nacre|Armure de nacre|210;armureor|Armure d'or|250;vague|Robe des vagues|180;braises|Robe de braises|200;aurore|Robe d'aurore|220;marbre|Marbre veiné d'or|240;floraison|Robe en fleurs|190;orage|Manteau d'orage|0|serie40;galaxie|Costume galaxie|0|run6;vitrail|Robe vitrail|0|enquetes12;nuit|Nuit étoilée|0|run1"],
      ["Grand soir", "robebal|Robe de bal|90;aviateur|Blouson d'aviateur|75;ecuyer|Équitation|50;hanbok|Hanbok|60"],
      ["Sorties des tableaux", "byzantin|Cour de Byzance|120;romantique|Voyageur romantique|65;tournure|Robe de 1885|90;suffragette|Suffragette|55;estampe|Kimono à la vague|0|pieces80"]),
    tete: R("Chapeau",
      ["", "rien|Rien|0"],
      ["Casquettes et bonnets", "casquette|Casquette|0;bonnet|Bonnet d'hiver|15;tuque|Bonnet à cordons|20;bob|Bob|15;gavroche|Casquette de presse|20;bandana|Bandana|10;chapka|Chapka|35;audio|Casque audio|45"],
      ["Chapeaux", "beret|Béret d'atelier|40;paille|Canotier|40;borsalino|Feutre|35;melon|Melon|40;hautdeforme|Haut-de-forme|60;stetson|Grandes plaines|50;aventurier|Aventure|55;capeline|Capeline|40;cloche|Cloche|35;turban|Turban|45;tarbouche|Tarbouche|35;cuisine|Toque de chef|30;chantier|Casque de chantier|25"],
      ["Couronnes", "laurier|Couronne de laurier|30;fleurs|Couronne de fleurs|35;diademe|Diadème|80;couronne|Couronne|140;coquillage|Coquillages|45;feucouronne|Couronne de feu|0|jours14"],
      ["D'autrefois", "petase|Pétase ailé|60;pileus|Bonnet pointu|20;phrygien|Bonnet phrygien|30;nemes|Némès|75;hennin|Hennin|55;plume|Chapeau à plume|90;tricorne|Tricorne d'armateur|60;bicorne|Bicorne|70;shako|Shako|65"],
      ["Casques", "casque|Casque à crinière|110;corinthien|Casque corinthien|100;galea|Casque de centurion|105;viking|Casque du Nord|80;heaume|Heaume|95;astronaute|Casque spatial|110;bocal|Bocal|70;spartiateor|Casque de nacre|0|bonnes3000"],
      ["Bêtes", "chat|Oreilles de chat|65;lapin|Oreilles de lapin|50;ours|Oreilles d'ours|45;cerf|Bois de cerf|65;diablotin|Petites cornes|40;antennes|Antennes|30;dragon|Tête de dragon|90;renard|Masque de renard|120"],
      ["En équilibre", "livres|Pile de livres|35;theiere|Théière|40;oiseau|Nid|50;ampoule|Idée|40;nuage|Petit nuage|50;champignon|Champignon|45;citrouille|Citrouille|45;sorcier|Chapeau d'astrologue|160;mortier|Mortier de diplôme|0|bonnes500;aureole|Auréole|0|run3"],
      ["Fraîchement choisis", "beretpompon|Béret à pompon|30;casquettemilitaire|Casquette plate|20;chapeaupaillenoeud|Paille à grand nœud|35;bandeaufleur|Bandeau à marguerite|15;peintre|Paille du peintre|40;tiarefleurs|Tiare de fleurs|50;sorciere|Sorcière|60;panda|Oreilles de panda|50;licorne|Licorne|70;grenouille|Grenouille|30;mitre|Mitre|55"]),
    cou: R("Cou",
      ["", "echarpe|Écharpe jaune|0;rien|Rien|0"],
      ["Étoffes", "foulard|Foulard|15;rayee|Écharpe rayée|20;tourmaille|Tour de maille|15;plaid|Grande écharpe|25;cheche|Chèche|25;keffieh|Keffieh|25;fourrure|Col d'hiver|40"],
      ["Cols et nœuds", "cravate|Cravate|0;noeud|Nœud papillon|15;lavalliere|Lavallière|20;colclaudine|Col rond|10;jabot|Jabot|30;fraise|Fraise|55"],
      ["Colliers", "chainette|Chaînette|15;perles|Perles|30;lei|Collier de fleurs|25;dent|Dent|20;montre|Montre|35;cle|Clé|25;coeurmedaillon|Cœur|25;camee|Camée|45;ankh|Ankh|40;scarabee|Scarabée ailé|60;torque|Torque|50;ousekh|Collier ousekh|80"],
      ["Et aussi", "casque|Casque au cou|30;sifflet|Sifflet|15;grelot|Grelot|15;medaille|Médaille|0|jours7"],
      ["Noués", "noeudmarin|Foulard noué|15;snood|Tour de cou|20;rasdecou|Ras-de-cou|10;rubans|Ruban dans le dos|20"]),
    dos: R("Dos",
      ["", "rien|Rien|0"],
      ["Sacs", "sacados|Sac à dos|0;cartable|Cartable|30;besace|Besace|20;randonnee|Randonnée|35;rouleau|Tube à plans|45;parchemins|Hotte de rouleaux|45;chevalet|Chevalet|50;telescope|Lunette|50;saclapin|Sac lapin|40;etuiguitare|Étui de guitare|45;lyre|Lyre|65;stele|Stèle|60"],
      ["Capes", "cape|Cape|40;voyage|Grande cape|45;capecourte|Cape courte|30;longuecape|Longue cape|60;heros|Cape de héros|50;royale|Manteau de sacre|130;etoffestellaire|Cape stellaire|160;codecape|Cape de code|150;voilelave|Cape de lave|0|jours14"],
      ["Armes", "epee|Épée|55;katanas|Deux sabres|70;bouclier|Bouclier|60;carquois|Carquois|50"],
      ["Ailes", "ailesange|Ailes blanches|140;papillon|Papillon|150;fee|Fée|130;libellule|Libellule|140;chauvesouris|Chauve-souris|130;dragon|Dragon|170;icare|Icare|150;mecanique|Mécaniques|180;encre|Ailes d'encre|260;victoire|Ailes de Victoire|0|enquetes30"],
      ["Curieux", "renardeau|Queue de renard|120;carapace|Carapace|70;propulseur|Propulseur|120;cometes|Rubans|90"]),
    main: R("Main",
      ["", "livre|Livre|0;rien|Rien|0"],
      ["Atelier", "crayon|Crayon géant|20;pinceau|Pinceau|25;palette|Palette|35;maillet|Maillet|35;compas|Compas|50;truelle|Truelle|20;loupe|Loupe|25;stylo|Stylo-plume|20;plumeoie|Plume d'oie|20;carnet|Carnet|0;copie|Copie double|0|serie10"],
      ["Musée", "amphore|Amphore|50;canthare|Canthare|55;tablette|Tablette d'argile|45;papyrus|Papyrus|40;codex|Manuscrit|50;masque|Masque de théâtre|50;buste|Buste|65;colonne|Colonne|55;maquette|Maquette de temple|80;tableau|Tableau|60;icone|Icône|60;voussoir|Clé de voûte|120"],
      ["Machines", "disquette|Disquette|40;ordinateur|Ordinateur|45;manette|Manette|35;appareil|Appareil photo|40;micro|Micro|30"],
      ["À croquer", "pomme|Pomme d'or|15;grappe|Raisin|15;baguettepain|Baguette|15;tasse|Tasse|0;bubbletea|Thé aux perles|25;glace|Trois boules|25;gateau|Gâteau|35"],
      ["Musique et jeu", "guitare|Guitare|50;violon|Violon|50;flute|Flûte|25;tambour|Tambour|35;ballonfoot|Ballon de foot|20;raquette|Raquette|25;cerfvolant|Cerf-volant|35;ballon|Ballon|70"],
      ["Armes", "gladius|Glaive|45;epeelongue|Épée longue|55;katana|Sabre|60;lance|Lance|45;trident|Trident|60;arc|Arc|50;marteau|Grand marteau|65;bouclierrond|Bouclier rond|55;lameplasma|Lame de lumière|140"],
      ["Prestige", "fleur|Fleur|15;plante|Plante verte|20;colis|Cadeau|25;parapluie|Parapluie|25;canne|Canne|25;eventail|Éventail|45;drapeau|Bannière|60;heqa|Crosse de pharaon|65;sceptre|Sceptre|90;torche|Torche|45;lanterne|Lanterne|80;baguette|Baguette magique|60;batonmage|Bâton de mage|100;chatdansbras|Chat dans les bras|90;boule|Boule de cristal|110;planete|Petite planète|0|dossier8"]),
    bouche: R("Bouche", ["", "regard|Selon le regard|0;petite|Petite|0;sourire|Sourire|0;moue|Moue|0;chaton|Chaton|0;croc|Petit croc|0;rire|Rire|0;narquoise|Narquoise|0;charnue|Charnue|10"], ["Rouge à lèvres", "nude|Nude|10;corail|Corail|10;rougeavif|Rouge vif|15;prune|Prune|15"], ["Bijou", "bague|Anneau à la lèvre|15"]),
    carrure: R("Carrure", ["", "droite|Droite|0;menue|Menue|0;fine|Élancée|0;athlete|Athlétique|0;large|Large|0;trapue|Trapue|0;grande|Grande|0;geante|Géante|0"]),
    pose: R("Pose",
      ["Debout", "naturel|Naturelle|0;appui|En appui|0;hanches|Mains aux hanches|0;croises|Bras croisés|0;poches|Mains dans les poches|0;derriere|Mains dans le dos|0;heros|Héros|15;garde|Au garde-à-vous|10"],
      ["Humeurs", "penseur|Songeuse|15;timide|Timide|10;frileux|Frileuse|10;dormeur|Endormie|20;rythme|En rythme|20;danse|Dansante|30;boxe|En garde|20;chat|Chat|30"],
      ["Comme une œuvre", "statue|Contrapposto|40;orateur|Orateur|35;pharaon|Pharaon|40;profil|De profil, à l'égyptienne|45;levite|En lévitation|0|enquetes50"]),
    geste: R("Geste",
      ["Simples", "salut|Salut|0;rire|Rire|0;clin|Clin d'œil|0;applaudit|Applaudir|0;saut|Saut|0;marche|Marcher|0;etire|S'étirer|10;baille|Bâiller|10;montre|Montrer|10"],
      ["De fête", "victoire|Victoire|15;coeur|Cœur|15;eureka|Eurêka|20;reverence|Révérence|20;toupie|Toupie|25;course|Courir|15"],
      ["Danses", "disco|Disco|30;twist|Twist|30;balance|Balancement|25;robot|Robot|35;egyptien|À l'égyptienne|40"],
      ["Spectaculaires", "poing|Coup de poing|25;pied|Coup de pied|30;magie|Magie|45;salto|Salto|0|dossier1"]),
    ami: R("Ami",
      ["", "rien|Personne|0"],
      ["Du quotidien", "chat|Chat|150;shiba|Shiba|120;corgi|Corgi|120;lapin|Lapin|80;herisson|Hérisson|80;cochon|Cochon|90;mouton|Mouton|90;canard|Canard|70;grenouille|Grenouille|70;escargot|Escargot|0;crabe|Crabe|60;poisson|Poisson volant|80"],
      ["Des bois", "renard|Renard|170;loup|Loup|150;ours|Ours|140;raton|Raton laveur|120;ecureuil|Écureuil|100;faon|Faon|130;abeille|Abeille|70;papillon|Papillon|70;corbeau|Corbeau|90"],
      ["De loin", "panda|Panda|150;pandaroux|Panda roux|160;lion|Lion|170;elephant|Éléphant|160;manchot|Manchot|110;flamant|Flamant rose|110;perroquet|Perroquet|100;poulpe|Poulpe|110;meduse|Méduse|130"],
      ["D'Histoire", "pigeon|Pigeon de Rome|70;lezard|Lézard de Praxitèle|90;chouette|Chouette d'Athéna|100;tortue|Tortue|110;oie|Oie de Meïdoum|120;hippo|Hippopotame bleu|140;taureau|Taureau|130;sphinx|Sphinx|190;pegase|Pégase|210"],
      ["Objets vivants", "souris|Souris d'ordinateur|60;livre|Livre|80;disquette|Disquette|90;colonne|Colonne|90;robot|Robot|130;cactus|Cactus|50;nuage|Nuage|90"],
      ["Fabuleux", "dragon|Dragon de papier|240;fantome|Fantôme|120;dino|Dinosaure|160;phenix|Phénix|0|jours21;goutte|Esprit d'encre|0|dossier3"]),
    effet: R("Aura",
      ["", "rien|Rien|0"],
      ["Dans l'air", "papiers|Papiers|40;petales|Pétales|60;feuilles|Feuilles mortes|30;olivier|Rameaux|35;plumes|Plumes|40;bulles|Bulles|60;neige|Neige|70;pluie|Pluie|30;cendres|Cendres|35;vent|Coup de vent|30;fumee|Brume|45;ballons|Ballons|50"],
      ["Lumières", "etincelles|Étincelles|90;lucioles|Lucioles|110;braises|Braises|50;lanternes|Lanternes|75;rayons|Rayons|60;arcenciel|Arc-en-ciel|80;aurore|Aurore|110;artifice|Feu d'artifice|100;cometes|Comètes|90;constellation|Constellation|0|jours21"],
      ["Signes", "notes|Musique|80;lettres|Lettres grecques|45;chiffres|Chiffres romains|40;hieroglyphes|Hiéroglyphes|55;pages|Pages envolées|45;coeurs|Cœurs|35;pieces|Oboles|0|pieces25;tesselles|Tesselles|60;eclats|Tessons|50;masques|Masques|60;runes|Pierres gravées|85"],
      ["Petites bêtes", "papillons|Papillons|65;poissons|Poissons|70;abeilles|Abeilles|50;spectres|Spectres|75"],
      ["Cercles", "encre|Tourbillon d'encre|160;planetes|Planètes|95;atome|Atome|85;cercle|Cercle magique|110;onde|Ondes|45;gloire|Gloire dorée|130;mandorle|Mandorle|120"],
      ["Au sol", "flammes|Flammes bleues|200;fleurs|Fleurs|55;lierre|Lierre|60;cristaux|Cristaux|95"],
      ["Force", "foudre|Foudre|110;orage|Orage|90;tornade|Tornade|100;ailesencre|Ailes peintes|140;trame|Trame|50;vitesse|Lignes de vitesse|60;pixels|Pixels|120;neons|Néons|95;code|Pluie de signes|0|bonnes100"]),
    fond: R("Fond", ["", "rond|D'un seul geste|0;soleil|Soleil couchant|0;lagon|Montagnes|0;fenetre|Fin d'après-midi|0;branche|Branche en fleurs|40;vagues|Vagues|50;temple|Entre les colonnes|60;lune|Pleine lune|80;rosace|Lumière de vitrail|100;ecran|Dégradé d'écran|120"])
  };
})();
/* les rayons, par familles : deux rangées d'onglets, jamais plus de cinq choix à la fois */
/* Pièces retirées (v0.9.91, puis les regards que le nouveau visage de la v0.9.93 ne reprend pas), au prix payé : qui les avait achetées est remboursé */
const PROFIL_RETIRES = {"barbe:fourche":20, "barbe:assyrienne":60, "tete:capuche":15, "regard:lagune":25, "regard:dore":35, "regard:noir":50, "regard:flamme":70, "regard:pixel":60, "regard:marbre":80, "regard:papillonnant":25, "regard:somnolent":10, "regard:fayoum":45, "regard:estampe":35, "regard:graphique":35, "regard:perles":35, "regard:fleur":40, "regard:vague":40, "regard:manga":20, "regard:guerrier":35, "regard:gemme":50, "regard:serpent":75, "regard:croquis":40, "corps:mulet":10, "corps:samourai":25, "corps:kore":40, "corps:diademe":25, "corps:perle":60, "corps:anglaises":30, "corps:perruque":55, "corps:poudree":45, "corps:meduse":120, "corps:feu":150, "corps:onde":130, "corps:barbapapa":70, "visage:balafre":15, "visage:clou":10, "visage:feuilles":20, "visage:tatouage":35, "visage:or":60, "visage:loup":60, "habit:salopette":15, "habit:doudoune":30, "habit:charleston":60, "habit:tutu":50, "habit:judogi":30, "habit:exomide":20, "habit:triadique":120, "habit:pixel":160, "habit:neon":150, "habit:parasite":120, "habit:givre":190, "tete:bougie":35, "dos:queuechat":60};
const PROFIL_FAMILLES = [["visage", "Visage", ["regard", "bouche", "visage"]], ["cheveux", "Cheveux", ["corps", "barbe"]], ["habits", "Habits", ["habit", "tete", "cou", "dos", "main"]], ["allure", "Allure", ["carrure", "pose", "geste"]], ["autour", "Autour", ["ami", "effet", "fond"]], ["tenues", "Tenues", ["tenues"]]];
