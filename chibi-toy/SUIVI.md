# Suivi (mission demandée par l'utilisateur)

1. Chapeaux : itérer jusqu'à 85/100 donné par un agent « directeur artistique 3D ».
2. Puis vêtements : jusqu'à 85/100.
3. Puis créer de nouvelles tenues.

Référence : reference/ref-video-01.mp4. Les chapeaux tracés par contours ont été rejetés (« pire ») et retirés.
Indice de l'utilisateur : les chapeaux partent d'une base bonnet (le béret est l'autre base), en textile porté sur une tête.

## Notes
- Tour 0 : 64/100 (champi 78, pompon 68, ours 62, lapin 62, chat 61, béret 55).
- Tour 1 : 73/100 (base commune `bonnet()`). Agent DA = ad6167747855b8830 ; planches : scratchpad/da/ (vue.js, planche.py).
- Tour 2 : 81/100 (champi 85, chat 83, pompon 83, ours 81, béret 76, lapin 73).
- Tour 3 : 83/100. Validés (ne plus toucher) : ours 86, champi 86, pompon 85.
- Tour 4 : 84/100. Validés : ours, champi, pompon, chat (85).
- Tour 5 : 85/100. Chapeaux TERMINÉS (béret 83 retouché ensuite). Lapin 85.
- Étape 2, vêtements : tour 0 = 68/100. tour 1 = 82/100 (béret 86 validé). Tour 2 = 85/100 (ours 89, béret 87, pompon 86, lapin 85, chat 83, champi 82).
- Tour 3 : 87/100, les 6 à 85 ou plus. Étape 2 TERMINÉE.
- Étape 3 : 6 nouvelles tenues (Rainette, Fraisinette, Miel Bourdon, Petit Mousse, Citrouillon, Panda Brume).
  Relecture : Miel 91, Rainette 89, Panda 89, Citrouille 87, Fraise 83, Mousse 83 ; Fraise et Mousse
  retouchées ensuite (pépins sur la jupe, col en feuilles, col marin), non renotées. MISSION TERMINÉE.

## Nouvel objectif (utilisateur) : 96/100 avec le juge strict de JUGE.md
Les notes précédentes (85-87) sont jugées bien trop gentilles par l’utilisateur : vraie valeur 55-60.
Outils : scratchpad juge/fit.js puis fit.py (angle calé sur la vidéo, superpositions).
Ordre donné par l’utilisateur : (1) les 6 de la vidéo à 97/100 ; (2) les 6 nouvelles tenues au même niveau ;
(3) ensuite améliorer les yeux et les bouches.

- Juge strict, tour 0 : 47,5/100 (lapin 48, chat 51, béret 44, ours 50, pompon 48, champi 44).
- Tour 1 : ses 12 corrections appliquées (chaussettes, lacets, talon, yeux, frange, matière, chapeaux, moufles, tresses).

## Demande ajoutée
Beaucoup de vêtements différents (Blender autorisé : bpy installé dans scratchpad/bpylib) et un mix à graine cohérent.
- Graine : fait (chibi-toy/mix.js, bouton Aléatoire, champ Graine, ?graine=123).
- Reste : nouveaux vêtements.
- Plus tard : beaucoup plus de tenues et de formes variées ; étudier comment Disney rend ses personnages reconnaissables à leur seule silhouette (recherche à faire), puis tester chaque tenue en silhouette noire.
- Tour 2 : juge strict 45/100 (corrections du tour 1 en partie ratées). Réparé + nouvelles mesures + boucle refaite dans Blender.
- Blender : PYTHONPATH=<scratchpad>/bpylib python3 blender/chaussure.py

## Consignes ajoutées
- Continuer à corriger jusqu’à une note bien plus haute, en cherchant à chaque tour une MÉTHODE qui rapproche de la réf.
- Tout à la fin : personnalité (poses, âme, regard, respiration selon la timidité, léger écart de taille et de musculature, maintien).
- Tour 3 : juge 45,7/100. Nouvelle méthode : couleurs mesurées automatiquement dans la vidéo (scratchpad juge/calib).

## Tour 4 (méthodes nouvelles)
- Tête plus ronde d’après la figurine DS (docs/propositions-ds-3d), mèches écartées des joues.
- Couleurs des préréglages mesurées dans la vidéo (scratchpad juge/calib).
- Poses des chapeaux trouvées par recherche automatique sur la silhouette (scratchpad juge/opt).
- Les propositions DS (regards, carrures, poses) serviront pour la personnalité.
- Tour 4 : juge 45,7 (inchangé ; il a retiré sa consigne sur les chaussettes). Tour 5 appliqué : yeux, shorts séparés, champignon évasé, boudins à arête, menton, patte, lacets, grain plus contrasté, mèches de frange.
- Chapeaux « casques » : mode étoffe dans moteur.js (q.etoffe : plis, bord ondulé, taches de peinture), dessous du champignon visible.
- Demandé (capture d’un post) : nettoyage du code du chibi (code mort, branches en double, simplicité, typage léger), vérifié par des rendus identiques au pixel. Prévu après la ressemblance.
- Tour 7 : mode étoffe étendu aux moufles et aux habits (peau exclue).
- Chapeaux reconstruits d’après l’analyse détaillée du juge : serrés au bord, sac au-dessus, bascule, plis de nuque, revers lisses, cotes par chapeau ; poses relancées en recherche automatique. Consigne : demander l’explication détaillée avant de refaire.
- Tour 8 (juge : 50,2/100, 63,3 sans plafonds) : frange en mèches séparées, profil dégagé, yeux plus hauts et cils courts, revers du pompon, bandeau du béret, coins du chat, noeud du lapin.
- Tour 9 (juge : 50,8/100, 64,2 sans plafonds) : revers en un seul bourrelet, béret moins haut, chat rehaussé, frange plus large, trous de profil bouchés, chaussettes à flancs droits, languette redressée, sangle plaquée.
- Tour 10 (juge : 50,8/100, 64,3 sans plafonds, stagnation ; il ne voit pas 96 atteignable en procédural). Visage remonté, yeux plus grands, cils sur paupière basse, trou du carré bouché, patte de basket plaquée. Calage de la tête sur la vidéo (TETE_ROT) : fiable de face, pas sur les têtes très tournées.
- Relance 06h51 : matière en aplats peints (moteur.js), dégradé vertical réduit, couleurs de chaque pièce recalées sur les pixels de la vidéo (juge/calib.js + calib.py).
- Tour 12 (juge : 52,2/100, 65,7 sans plafonds avant ce tour) : béret plus petit sans liseré, oreilles de chair cachées sous le carré, lapin à base d’oreilles montée et dôme réduit, cloche du champignon réduite, bande du chat continue.
- Note après tour 12 : 54,7/100 (67,3 sans plafonds). Restent : matière en grandes taches, pose de tête, silhouettes chat/lapin/pompon, visage. En attente du choix de l’utilisateur sur l’ordre des tâches.
- Miel Bourdon et Citrouillon supprimés à la demande de l’utilisateur. Restent 4 nouvelles tenues (Rainette, Fraisinette, Petit Mousse, Panda Brume), en cours de mise à niveau.
- 4 nouvelles tenues, tour 1 du juge (finition avant : Rainette 64, Mousse 58, Panda 56, Fraise 50 ; repère vidéo 75) : bug setConfig corrigé (les tenues héritaient les unes des autres), chaussettes hors des baskets, nuque couverte, bretelles et bouche de la grenouille, béret du mousse, panda noir et blanc, robe fraise et calice.
- 4 nouvelles tenues, tour 2 : couettes bouclées et nœud (Fraisinette), bouée et rubans (Mousse), bambou (Panda), sac à dos (Rainette), calice à plat, oreilles cachées sous tresses/couettes/macarons. Juge avant ce tour : 71/70/66/63 (Panda, Rainette, Mousse, Fraise), estimé après sur sa copie : 76/75/72/73 (repère vidéo 75).
- 6 tenues ajoutées (Dino Menthe, Méduse Lune, Requin Marée, Escargot Miel, Mouton Nuage, Cactus Fleur), aussi dans le studio et le mix. Test des ombres noires : cactus, requin, escargot se lisent de face ; dino surtout de profil (queue). Pas encore notées par le juge.
- Escargot et Cactus refusés par l’utilisateur : supprimés.
- 4 tenues ajoutées : Chauve Minuit, Cerf Noisette, Licorne Dragée, Koala Brume (aussi studio et mix). Pas encore notées par le juge.
- 5 tenues inspirées (sans copie) des références envoyées : Facteur Comète, Lanterne Prune, Skate Sorbet, Averse Corail, Herboriste Sauge. Nouvelles pièces réutilisables : manteau long, jupe à volants, pantalon large, bottes, bas rayés, manches ballon/cloche, cheveux raides, casquette, bob, grand nœud, sacoche ; toutes dans le studio et le mix. Les images de référence restent hors du dépôt (travail d’autres artistes).
- 4 nouvelles chaussures (plateformes, bottines, babies, chaussons), 6 objets en main (ballon, parapluie, fleur, bâton étoilé, lanterne, peluche), 4 objets de dos (ombrelle, planche, filet, baluchon) ; distribués sur les tenues récentes, dans le studio et le mix.
- Yeux et bouches : 11 nouveaux types d’yeux, 12 bouches au choix (réglage séparé `bouche`), dans le studio et le mix. Analyse de ressemblance des expressions existantes demandée au juge, à appliquer.
- Yeux et bouches retouchés d’après la vidéo (juge : blasé 62→76, paisible 64→80, >_< 66→83, O_O 68→86). « Dents serrées » et « petits points » retirés, yeux ronds agrandis à la demande de l’utilisateur.
- Personnalité : jambes posables, 7 poses, timidité (souffle, regard, tête, bras, clignement), légère variation de taille et de carrure ; réglables dans l’interface et tirées par le mélange. La pose de base n’écrase plus les yeux choisis pendant l’animation.
- Nouvelles coiffures en mèches 3D low poly (ébouriffé, boucles nouées, couettes en plumes), pointes bicolores, écharpe, collier, col montant, pantalon évasé, pose « bras en l’air », 3 tenues.
- Budget de triangles (demande : 3 à 4000 par figurine, 1000 au plus pour les cheveux) : cheveux tous sous 1000 ; figurines à 4400 en médiane, 5700 pour la plus lourde (contre 8400). Chaussure Blender sans biseaux (370 triangles). Reste à alléger : chaussures, moufles, torses et couvre-chefs.
- Audit de tous les assets, deux tours (51,7 puis 56,0/100) : à chaque tour, les 30 % les moins bons ont été refaits (poses, chapeaux, vêtements, chaussures, objets, dos).
- Modèles homme (`genre`), t-shirt, bermuda, cargo, baggy ; 13 coupes de plus dont vanilles, locks, boucles méditerranéennes, crête, wolf cut, afro, nattes collées et quatre coupes à grosses masses (l’utilisateur demande d’y revenir souvent). Certaines coupes bouclées dépassent les 1000 triangles (jusqu’à 1068).
- Pose de base : jambes et bras moins écartés.
- Règle de l’utilisateur : aucun cheveu ne dépasse d’un chapeau (`sousChapeau` dans pieces.js).
- Jambes élargies vers le bas à sa demande.
- Audit des bugs graphiques : corrigés (cheveux et chapeaux, nuques, short et jupe assis, bassin au sol, sacs sanglés, planche, objets d’aplomb, ombres sous les pieds, bras levés et croisés).
- Second modèle plus adulte : essayé puis retiré à la demande de l’utilisateur.
- Quatre échanges avec un agent « mode, 3D low poly, character design », puis application de son cahier des charges : t-shirt qui portait aussi la robe (corrigé) ; chaussettes accordéon qui ne prennent plus l’élargissement des jambes ; pieds un peu plus écartés (à confirmer : va contre l’ancienne demande de jambes serrées) ; ombres plus franches ; méga cuissardes en vraies bottes ; grosses masses de cheveux refaites ; quatre hauts à silhouette (cape, sweat oversize, doudoune, blouson) ; mains nues en un bloc et un pouce ; mélange par familles de tenues avec 60/30/10 et contraste imposé ; humeurs (visage, bouche, geste) ; six franges ; oreilles koala/panda/grenouille/renard ; mèches du court et du chignon.
- Reste du cahier : revers du blouson, main ouverte à trois doigts pour coucou/victoire, profils de chaussures plus contrastés, objets de dos plus larges. Les figurines dépassent les 3 à 4000 triangles visés (jusqu’à 5300).
