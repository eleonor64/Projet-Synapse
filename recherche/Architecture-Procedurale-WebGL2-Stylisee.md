# **Architecture WebGL2 pour mondes 3D low-poly stylisés 100 % procéduraux**

Construire un générateur de mondes 3D low-poly de style peint à la main, gouache ou pixel-art DS en WebGL2 pur — sans moteur externe ni textures pré-faites, dans la lignée de xikhar/shadeland ou freema/wallhammer-web1 — repose sur un arbitrage simple : **déplacer le coût de calcul vers la phase de génération (FBO hors écran et textures procédurales mises en cache) afin de conserver un rendu temps réel minimaliste**. En WebGL2 (GLSL ES 3.00), les primitives nécessaires sont disponibles nativement sans extensions : instanciation GPU (vertexAttribDivisor, gl\_InstanceID), dérivées d’écran (dFdx, dFdy, fwidth), textures tableaux (sampler2DArray), objets de tableau de sommets (VAO) et *transform feedback*3.

Les techniques les plus éprouvées dans l’écosystème open source concernent le Voronoï à distance exacte aux arêtes, le filtrage de Kuwahara anisotrope, le *hex tiling* stochastique, les champs de distance au rivage (EDT exact ou *Jump Flood Algorithm*), le transfert de normales sphériques sur le feuillage et l’instanciation GPU d’herbe6. En revanche, certains sous-sujets précis — les algorithmes formels d’orientation des maisons autour d’une place publique, le placement automatique de ponts multi-arches et les benchmarks académiques récents (2022–2026) dédiés spécifiquement à une géométrie procédurale de style *Tunic* — manquent de sources primaires publiques dans la documentation technique consultée ; ces limites sont signalées explicitement dans les sections concernées, accompagnées des heuristiques d’architecture les plus pragmatiques.

## **1\. Texturation procédurale gouache et peinte à la main multi-échelles**

### **Synthèse en FBO : cellules Voronoï exactes, touches pigmentées et filtrage de Kuwahara**

Pour dépasser l’aspect uniforme d’un bruit de Perlin ou d’un fBm basique, les textures stylisées s’appuient sur une **structure cellulaire tuilable à distance exacte aux arêtes** (dalles, écorce, rochers fracturés, éclats de pinceau) couplée à un **lissage anisotrope préservant les contours** (aplats gouache ou aquarelle)6. La distance euclidienne naïve au germe le plus proche produit des bordures d’épaisseur irrégulière13. L’algorithme de Voronoï en deux passes d’Iñigo Quilez — implémenté en version tuilable dans tuxalin/procedural-tileable-shaders — corrige ce défaut en mesurant la distance perpendiculaire exacte à la médiatrice séparant les deux germes les plus proches7. En y ajoutant une déformation de domaine par bruit de gradient (*domain warping*) et un anti-aliasing analytique via fwidth, on obtient des frontières organiques d’épaisseur régulière7.

Cette même distance exacte aux arêtes sert directement à simuler la **bordure pigmentée** des touches de pinceau (*brush dabs*) et des lavis d’aquarelle (*wash*) : en assombrissant légèrement la couleur d’une cellule lorsque edgeDist tend vers un seuil étroit (effet d’accumulation de pigment au séchage sur le bord de la flaque), puis en modulant la teinte interne par l’identifiant de cellule, chaque cellule se lit comme un coup de brosse individuel plutôt que comme un pavage géométrique froid :

```
// Extrait GLSL ES 3.00 — Voronoï tuilable à distance exacte aux arêtes
// Adapté du principe en deux passes (Inigo Quilez / tuxalin)
vec2 hash22(vec2 p, float seed) {
    p = fract(p * vec2(123.34, 456.21) + seed);
    p += dot(p, p + 45.32);
    return fract(vec2(p.x * p.y, p.x + p.y));
}

// Retourne x = distance exacte à l'arête, yz = identifiant de cellule
vec3 voronoiExactEdge(vec2 uv, vec2 scale, float jitter, float seed) {
    vec2 p = uv * scale;
    vec2 ip = floor(p);
    vec2 fp = fract(p);

    // Passe 1 : cellule et vecteur vers le germe le plus proche
    vec2 mg = vec2(0.0), mr = vec2(0.0);
    float md = 8.0;
    for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 id = mod(ip + g, scale); // tuilage parfait
            vec2 o = hash22(id, seed) * jitter;
            vec2 r = g + o - fp;
            float d = dot(r, r);
            if (d < md) {
                md = d;
                mr = r;
                mg = g;
            }
        }
    }

    // Passe 2 : distance perpendiculaire exacte aux arêtes voisines
    md = 8.0;
    for (int j = -2; j <= 2; j++) {
        for (int i = -2; i <= 2; i++) {
            vec2 g = mg + vec2(float(i), float(j));
            vec2 id = mod(ip + g, scale);
            vec2 o = hash22(id, seed) * jitter;
            vec2 r = g + o - fp;
            if (dot(mr - r, mr - r) > 1e-5) {
                md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
            }
        }
    }
    return vec3(md, mod(ip + mg, scale));
}

// Lavis aquarelle / bordure pigmentée à partir de voronoiExactEdge
vec3 pigmentWash(vec3 v, vec3 baseCol, vec3 edgeTint) {
    float cellVar = hash22(v.yz, 3.7).x;
    vec3 wash = baseCol * (0.88 + 0.24 * cellVar);
    float rim = 1.0 - smoothstep(0.02, 0.11 + fwidth(v.x), v.x);
    return mix(wash, wash * edgeTint, rim * 0.45);
}
```

Pour transformer ensuite ces motifs synthétiques en vrais aplats peints, la technique de référence en rendu non photoréaliste est le **filtre de Kuwahara anisotrope**6. Le filtre classique divise le voisinage d’un pixel en 4 secteurs carrés, calcule la moyenne et la variance de chacun, et retient la moyenne du secteur de plus faible variance6. L’extension circulaire de Giuseppe Papari (pondération gaussienne) supprime les artefacts anguleux, puis la variante anisotrope oriente un noyau elliptique selon le **tenseur de structure** local6 :

![][image1]  
À partir des dérivées partielles ![][image2] (lissées par un flou gaussien pour écarter le bruit haute fréquence), les valeurs propres et le vecteur propre aligné sur la direction de variation minimale s’obtiennent analytiquement15 :

![][image3]  
L’anisotropie ![][image4] varie de 0 (région isotrope/circulaire) à 1 (contour marqué/ellipse allongée), tandis qu’une pondération polynomiale ![][image5] remplace la gaussienne coûteuse6. En temps réel plein écran, ce filtre requiert approximativement radius \* sectorCount \* 3 lectures de texture par pixel16, ce qui le rend gourmand sur les GPU intégrés ou mobiles17. L’architecture la plus rentable en WebGL2 consiste donc à exécuter la synthèse de touches et le Kuwahara anisotrope **en passes FBO hors écran à l’initialisation** (tuiles 256×256 ou 512×512 avec *wrap* REPEAT) plutôt qu’à chaque image.

### **Anti-répétition, netteté multi-échelles et sampler2DArray**

Sur un terrain étendu, le pavage périodique (*tiling*) brise rapidement l’illusion picturale8. Le **Hex Tiling stochastique** (décrit notamment par Francesco Gamba en 2026\) améliore le *texture bombing* classique de *GPU Gems* (4 échantillons en grille carrée18) en passant à une grille triangulaire/hexagonale oblique qui ne demande que **3 échantillons par texture**8 (soit 6 lectures au total si l’albédo+AO et la normale+rugosité sont empaquetés dans deux textures8). Les coordonnées UV sont déformées selon ![][image6], puis les trois poids barycentriques des cellules voisines sont élevés à un exposant power et renormalisés afin d’éviter des transitions floues8 :

```
// Extrait GLSL ES 3.00 — Hex Tiling stochastique (3 lectures par texture)
// Grille oblique et renormalisation d'après Gamba (2026)
vec3 hash23(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yxz + 33.33);
    return fract((p3.xxy + p3.yxx) * p3.zyx);
}

vec4 sampleHexTiled(sampler2D tex, vec2 uv, float power) {
    const float a = 0.8660254; // sin(60°)
    vec2 skewUv = vec2(uv.x - uv.y * 0.5, uv.y / a) * 0.5;
    vec2 iUv = floor(skewUv);
    vec2 fUv = skewUv - iUv;

    vec2 idA, idB, idC;
    vec3 w;
    if (fUv.x + fUv.y <= 1.0) {
        idA = iUv;
        idB = iUv + vec2(1.0, 0.0);
        idC = iUv + vec2(0.0, 1.0);
        w = vec3(1.0 - fUv.x - fUv.y, fUv.x, fUv.y);
    } else {
        idA = iUv + vec2(1.0, 1.0);
        idB = iUv + vec2(0.0, 1.0);
        idC = iUv + vec2(1.0, 0.0);
        w = vec3(fUv.x + fUv.y - 1.0, 1.0 - fUv.x, 1.0 - fUv.y);
    }

    w = pow(w, vec3(power));
    w /= (w.x + w.y + w.z);

    // Dérivées calculées en amont pour éviter les artefacts de mipmap aux joints
    vec2 dUVdx = dFdx(uv);
    vec2 dUVdy = dFdy(uv);

    vec3 rA = hash23(idA), rB = hash23(idB), rC = hash23(idC);
    vec4 cA = textureGrad(tex, uv * (0.85 + 0.3 * rA.z) + rA.xy, dUVdx, dUVdy);
    vec4 cB = textureGrad(tex, uv * (0.85 + 0.3 * rB.z) + rB.xy, dUVdx, dUVdy);
    vec4 cC = textureGrad(tex, uv * (0.85 + 0.3 * rC.z) + rC.xy, dUVdx, dUVdy);
    return cA * w.x + cB * w.y + cC * w.z;
}
```

L’appel à textureGrad avec dFdx(uv) et dFdy(uv) pré-calculés en dehors de toute discontinuité UV stabilise le choix du niveau de *mipmap* sur les frontières de cellules. Pour combiner plusieurs couches (herbe, terre, sable, roche) sans multiplier les unités de texture liées, regroupez vos tuiles FBO dans un sampler2DArray standard en WebGL24. Sur les falaises quasi verticales (normal.y faible), une projection triplanaire complète triple le coût de lecture ; il est plus léger de déclencher la projection murale uniquement lorsque la pente franchit un seuil et d’amortir la fréquence de détail selon l’empreinte du pixel projetée à la surface — comme dans terrain.glsl de gokayfem/shader-skills, où footprint \= (2.0 \* t / (iResolution.y \* FOCAL)) / max(abs(dot(n, rd)), 0.05)20 — ce qui limite à la fois l’étirement vertical et le scintillement de l’horizon.

### **Cohérence visuelle entre terrain peint et assets low-poly**

Le décalage le plus visible dans les scènes procédurales survient lorsque des bâtiments ou rochers *flat-shaded* très nets côtoient un terrain trop richement texturé (ou l’inverse). Trois leviers techniques unifient l’image : partager exactement la même fonction de **perspective aérienne / brume atmosphérique** et la même **palette chromatique** entre le terrain, la végétation et les props20 ; cuire ou synthétiser des **normales en espace objet (*object-space*)** orientées dans le sens du coup de pinceau — technique évoquée par la communauté pour reproduire le rendu peint de *Disco Elysium*17 ; et, pour un rendu **pixel-art DS ou *Tunic***, appliquer en fin de passe un **dithering ordonné de Bayer**22. Contrairement à la diffusion d’erreur (Floyd-Steinberg), qui propage l’erreur de pixel en pixel et peut scintiller en mouvement, les matrices de Bayer 2×2 (5 niveaux), 4×4 (17 niveaux) et 8×8 (65 niveaux) sont évaluées indépendamment sur chaque pixel et conservent un motif parfaitement stable lors des mouvements de caméra22.

## **2\. Intégration fluide entre assets et terrain**

Éliminer l’impression « d’objets posés sur une nappe » repose sur l’action conjointe du shader de contact, d’une occlusion ambiante légère, d’une modification locale du relief et d’un tapis d’herbe orienté selon le sol.

### **Mélange par hauteur (*height-based blending*) et masques d’environnement**

Plutôt qu’une interpolation linéaire (mix) molle entre la base d’un rocher ou d’un mur et le sol, utilisez un mélange piloté par une **carte de hauteur/densité**, sur le modèle de la *Mask Map* RGBA de terrain (R : métallique, G : occlusion ambiante, B : hauteur, A : rugosité)23. Sur le terrain lui-même, les transitions entre herbe, roche et neige gagnent à être pilotées par la pente et l’altitude perturbées par un bruit basse fréquence pour briser la rectitude des isolignes, à l’image de terrain.glsl20 :

```
// Extrait GLSL ES 3.00 — Masque de pente + blending de contact par hauteur
float flatness = smoothstep(0.72, 0.88, worldNormal.y);
float heightMask = clamp((worldPos.y - sampleTerrainHeight(worldPos.xz)) / uBlendHeight, 0.0, 1.0);

// Transition nette guidée par le relief de la texture (évite un fondu boueux)
float contrast = 0.15;
float blendFactor = clamp((heightMask - textureHeight + contrast) / (2.0 * contrast), 0.0, 1.0);
vec3 finalAlbedo = mix(sampleTerrainMacroAlbedo(worldPos.xz), assetAlbedo, blendFactor);
```

En WebGL2 pur, exposer la *heightmap* et la *splatmap* macro dans deux petites textures partagées permet à n’importe quel asset (rocher, tronc, muret, touffe d’herbe) d’échantillonner la hauteur et la couleur exactes du sol sous sa base sans passe géométrique additionnelle.

### **Occlusion ambiante de contact (DEM multi-échelles et JFA)**

Deux techniques économiques remplacent avantageusement un SSAO écran lourd en WebGL2. La première est une **AO de relief pré-cuite multi-échelles**, inspirée de la cartographie DEM25 : à partir de la *heightmap*, générez trois versions floutées (par exemple à 10, 20 et 50 pixels de rayon), calculez leurs *hillshades* fusionnés en *Soft Light*, puis superposez leurs cartes de pentes inversées en mode *Multiply*25. La seconde est une **AO 2D de contact des bâtiments via Jump Flood Algorithm (JFA)** : en rasterisant l’emprise au sol des bâtiments et rochers majeurs dans un FBO binaire (512×512 suffit sur mobile26), le JFA calcule la distance au bord le plus proche en log₂(N) passes ping-pong26 et assombrit doucement le terrain en périphérie des fondations (patron employé dans wallabyway/maplibre-building-shadows26).

### **Aplatissement et creusement local (*flattening / carving*)**

La documentation open source recensée décrit surtout le creusement algorithmique du terrain jusqu’au niveau de l’eau (wallhammer-web2) et le remappage d’histogramme pour façonner des plateaux28, sans formaliser d’algorithme universel de terrassement sous bâtiment. En pratique, dans un générateur WebGL2, la méthode la plus propre consiste à éditer la *heightmap* avant maillage : chaque parcelle aplanie projette un adoucissement smoothstep(innerRadius, outerRadius, dist) vers l’altitude cible targetY, tandis que les routes sculptent un profil analogue le long de leur spline. En inscrivant l’intensité de terrassement dans un canal de la *splatmap*, le shader bascule automatiquement de l’herbe vers la terre battue ou le pavage.

### **Herbe GPU instancée orientée selon le sol**

L’instanciation GPU étant intégrée en standard dans WebGL2 (vertexAttribDivisor, gl\_InstanceID)3, des dizaines à des centaines de milliers de brins peuvent être rendus directement depuis le vertex shader sans *vertex buffer* lourd21. Les techniques issues de la présentation *Ghost of Tsushima* (reprises dans study-game-engines/unity-grass2, spacejack/terra et spacejack/poaceae) s’adaptent directement à GLSL ES 3.0010 : redistribuer les sommets du brin (ex. 4 segments pour 8 à 10 sommets21) vers la pointe où se concentre la courbure ; incliner latéralement les normales pour suggérer un volume 3D sans polygones supplémentaires ; décaler légèrement les sommets quand le brin est vu de profil afin qu’il ne disparaisse pas ; lisser progressivement la normale et l’AO de base vers celles du terrain à distance tout en teintant le sol lointain pour masquer le *distance culling*10 ; et simuler la translucidité par abs(dot(n, lightDir)) légèrement jauni quand le produit scalaire est négatif30.

```
// Extrait GLSL ES 3.00 — Vertex / Fragment d'herbe instancée (WebGL2)
// Normale courbée donnant du volume, puis lissée vers le sol à distance
vec3 bladeNormal(vec3 baseNormal, vec3 bladeRight, float side, float distFade) {
    vec3 curved = normalize(baseNormal + bladeRight * side * 0.45);
    return normalize(mix(curved, baseNormal, distFade));
}

// Fragment : AO à la base (estompée au loin) + translucidité façon spacejack/terra
float ndl = dot(vNormal, uSunDir);
float diffuse = ndl >= 0.0 ? ndl : abs(ndl) * 0.65;
vec3 tipCol = ndl >= 0.0 ? uGrassTipColor : mix(uGrassTipColor, vec3(0.85, 0.95, 0.35), 0.35);
float baseAO = mix(mix(0.35, 1.0, vHeight), 1.0, vDistFade);
vec3 color = mix(vGroundColor, tipCol, smoothstep(0.0, 0.8, vHeight)) * (uAmbient + diffuse * uSunColor) * baseAO;
```

Côté JavaScript, si vous stockez des champs dynamiques (vent, déformation) dans une texture flottante WebGL2, notez que RGBA16F suffirait souvent en précision GPU, mais qu’en l’absence de Float16Array standard dans l’API décrite par *KAYAC Games* (décembre 2022), RGBA32F alimenté par un Float32Array demeure la voie directe la plus fiable3.

## **3\. Eau stylisée, rivages, écume et rivières en WebGL2**

### **Comparaison : Depth Buffer, EDT exact CPU et Jump Flood GPU**

Pour obtenir des bandes de profondeur et une écume qui épousent fidèlement la côte et les rochers sans artefacts de tuile carrée, le shader a besoin d’une distance exacte au rivage. Le choix dépend du caractère statique ou dynamique de la scène :

| Méthode | Où elle s’exécute | Coût par frame | Cas d’usage optimal | Points de vigilance |
| :---- | :---- | :---- | :---- | :---- |
| **Depth buffer de scène** | GPU (passe opaque préalable) | 1 passe de rendu \+ 1 lecture depth | Objets 3D immergés dynamiques (bateaux, piliers) | Sensible à l’angle de vue (faible fiabilité en vue rasante). |
| **EDT exact (Felzenszwalb & Huttenlocher)** | CPU une fois en O(N), encodé en texture9 | 1 lecture texture par pixel eau9 | Îles stylisées, cartes éditables, pixel-art DS9 | Nécessite un *wobble* fBm pour casser les escaliers ; re-bake si le sol change9. |
| **Jump Flood Algorithm (JFA)** | GPU ping-pong FBO en log₂(N) passes | Très faible si mis en cache12 | Rivages 3D continus, AO/ombres partagés12 | Précision numérique à vérifier sur GPU mobile33. |

L’architecture **EDT exact en O(N)** démontrée dans kumi0708/2d-water-shoreline-lab (WebGL2 pur \+ JavaScript vanilla, sans étape de *build*) est particulièrement adaptée aux mondes stylisés9. Elle génère deux textures de distance : d (eau vers terre) et dl (terre vers eau, sur le masque inversé)9.

### **Pipeline shader : wobble, écume, vagues, sable mouillé et caustiques peintes**

Sur un champ de distance brut, chaque isoligne copie l’escalier des pixels côtiers ; ajouter un bruit doux continu dans l’espace monde (d \+= fbm2(x \* 0.03, y \* 0.03, seed) \* amp, soit environ ±3 px) brise cet aspect de contour rigide9. Toutes les animations se pilotent ensuite à partir du seul uniforme uTime, sans calcul de bruit par image9. Les **caustiques peintes peu coûteuses** se greffent gratuitement dans les eaux peu profondes (d \< 13.0) en additionnant deux lectures défilantes en sens croisé d’une petite tuile Voronoï à arêtes fines (déjà générée en section 1\) et en gardant le minimum ou le produit des deux :

```
// Extrait GLSL ES 3.00 — Eau stylisée par SDF de rivage (inspiré de kumi0708/2d-water-shoreline-lab)
uniform sampler2D uWaterDistTex; // d : distance eau -> terre (avec wobble pré-bruité)
uniform sampler2D uLandDistTex;  // dl : distance terre -> eau
uniform sampler2D uVoronoiEdge;  // tuile FBO Voronoï exacte (canal R = distance à l'arête)
uniform float uTime;

vec3 shadeStylizedWater(vec2 mapUV, vec2 worldXZ) {
    float d = texture(uWaterDistTex, mapUV).r * uMaxDistPx;

    // 1. Bandes de profondeur franches (style DS / Wind Waker)
    vec3 col = uDeepColor;
    if (d < 26.0) col = uMidColor;
    if (d < 13.0) col = uShallowColor;
    if (d < 5.0)  col = uCoastTint;

    // 2. Caustiques peintes légères dans les hauts-fonds (double lecture croisée)
    float c1 = texture(uVoronoiEdge, worldXZ * 0.14 + vec2(uTime * 0.02, -uTime * 0.015)).r;
    float c2 = texture(uVoronoiEdge, worldXZ * 0.11 - vec2(uTime * 0.015, uTime * 0.022)).r;
    float caustics = (1.0 - smoothstep(0.0, 0.16, min(c1, c2))) * step(d, 13.0) * smoothstep(0.0, 3.0, d);
    col += uCausticsColor * caustics * 0.35;

    // 3. Écume pulsante au rivage (période 2π/2.5 ≈ 2.5 s)
    float breath = 1.1 + 2.2 * (0.5 + 0.5 * sin(2.5 * uTime));
    float foamMask = smoothstep(breath + 0.6, breath - 0.2, d);

    // 4. Lignes de vagues avançant vers la côte (d décroissant)
    float wavePhase = mod(d + 4.4 * uTime, 11.0);
    float waveBand = step(wavePhase, 1.6) * step(4.0, d) * step(d, 20.0);

    col = mix(col, uWaveColor, waveBand * 0.7);
    col = mix(col, uFoamColor, foamMask);
    return col;
}

float wetSandFactor(vec2 mapUV) {
    float dl = texture(uLandDistTex, mapUV).r * uMaxDistPx;
    // Retard de phase (-1.1 rad) derrière l'avancée de l'écume
    float wetReach = 1.0 + 1.6 * (0.5 + 0.5 * sin(2.5 * uTime - 1.1));
    return smoothstep(wetReach + 0.5, wetReach - 0.5, dl);
}
```

Pour une esthétique **pixel-art DS**, échantillonnez la texture SDF en filtrage NEAREST à la résolution artistique : un filtrage LINEAR à la résolution de l’écran lisse les bandes en courbes fines qui rompent la cohérence du pixel-art9. Sur l’océan ouvert, si vous souhaitez des vagues spectrales sans *compute shaders* (absents de WebGL2), 2600th/web-ocean-3d montre comment exécuter l’IFFT dans des passes de *fragment shaders* et extraire l’écume de crête du jacobien du déplacement34 ; pour des optiques côtières complètes (réfraction, Fresnel exact, absorption RGB Beer-Lambert), gokayfem/glsl-studies propose example-coastal-water.glsl35.

### **Rivières et cascades en WebGL2**

Les rivières en pente se modélisent proprement par un maillage en ruban suivant une spline paramétrée par sa longueur d’arc, animée par **advection de *flow map* à double phase** (deux échantillonnages décalés d’une demi-période et fondus pour éviter l’étirement infini des UV)36. Les chutes d’eau peuvent quant à elles utiliser le *transform feedback* natif de WebGL2 pour actualiser les particules d’écume sur GPU contre une carte d’obstacles RG8, suivant l’implémentation de piellardj/waterfall-webgl25.

## **4\. Grammaire de génération de cartes crédibles**

### **Routes sinueuses et courbes de niveau (A\* et piège de la pente)**

Pour remplacer les tracés rectilignes ou purement aléatoires par des chemins crédibles, on exécute un **algorithme A\* sur la grille de hauteur**. Toutefois, comme l’a noté Runevision (2016), augmenter simplement le multiplicateur linéaire du coût sur la pente ne suffit pas à empêcher A\* de couper droit dans des versants trop raides37. Une solution de conception classique consiste à appliquer une **pénalité super-linéaire** sur le dénivelé (par exemple proportionnelle à ![][image7] avec ![][image8] entre 2 et 3), doublée d’un seuil dur au-delà duquel la traversée est interdite sauf sur un coût dédié à la construction d’un pont en zone d’eau. Le chemin brut est ensuite converti en spline Catmull-Rom afin de gommer les angles à 45° et 90° de la grille avant le terrassement du terrain. *(Limite documentaire : aucune source technique primaire consultée ne fournit d’algorithme formel spécifique au placement de ponts stylisés ou de carrefours ruraux ; une heuristique détectant les croisements où waterMask \== 1 pour surélever un tablier entre deux berges reste la méthode la plus directe.)*

### **Villages cohérents et Wave Function Collapse (WFC)**

Pour l’urbanisme modulaire (remparts, places pavées, ruelles, maisons à colombages), **Wave Function Collapse (WFC) avec *backtracking*** est l’approche la plus diffusée en open source (marian42/wavefunctioncollapse pour une ville 3D infinie38, ling0x/procedural\_generation via bevy\_ghx\_proc\_gen en Rust39). Pour un hameau rural de type *Zelda* ou fantasy-village (freema/wallhammer-web2), une grammaire hiérarchique en quatre étapes s’avère souvent plus simple à maîtriser qu’un WFC complet :

1. Sélectionner un noyau naturellement plat (place du village, fontaine ou sanctuaire).  
2. Relier ce noyau aux points d’intérêt voisins via des routes A\* lissées.  
3. Subdiviser les bandes riveraines en parcelles rectangulaires orientées selon la tangente de la spline, façade tournée vers la route ou la place (approche heuristique, faute de grammaire formelle normalisée dans les sources consultées).  
4. Appliquer l’aplatissement local de la *heightmap* sous chaque parcelle et instancier l’architecture procédurale (corps, toit débordant, cheminée)2.

### **Écologie réaliste : Poisson-disk sampling et stratification**

Pour éviter les amas artificiels et les vides propres au tirage aléatoire uniforme, l’**échantillonnage par disque de Poisson** (référencé dans de nombreux guides de *creative coding*40) garantit une distance minimale entre les arbres et rochers. Le placement suit ensuite une stratification écologique pilotée par les masques déjà disponibles — à l’image du paramètre spread dans IceCreamYou/THREE.Terrain43 : les pentes fortes (normal.y \< 0.7220) reçoivent rochers et éboulis ; le cœur des zones boisées plates accueille les grands arbres à large rayon Poisson-disk ; les lisières intermédiaires concentrent buissons et jeunes pousses à espacement plus serré ; enfin, les clairières laissent la place à l’herbe instancée dense par touffes10.

## **5\. Fidélité stylistique des modèles 3D procéduraux**

### **Feuillage Ghibli, *BotW* et *Wind Waker* : transfert de normales sphériques**

Appliquer un *toon shader* sur un arbre 3D généré naïvement ne suffit généralement pas à retrouver la douceur peinte de *Breath of the Wild* ou du Studio Ghibli, car le *cel-shading* quantifie l’éclairage existant sans effacer les facettes brisées des feuilles individuelles11. La méthode de référence — documentée par *kaicho-cg*, *KidsWithSticks* et *aVersion of Reality* (2022) — consiste à **remplacer les normales de la géométrie de feuillage par les normales radiales d’une enveloppe sphérique**11 :

```
// Extrait GLSL ES 3.00 — Transfert de normales radiales (espace objet)
// uCanopyCenter : centre local du houppier ou du buisson
vec3 radialN = normalize(aPosition - uCanopyCenter);
// Mélange subtil pour préserver un minimum de modelé interne
vec3 stylizedN = normalize(mix(radialN, aLocalNormal, 0.25));
// Léger biais vers le haut (+Y) pour adoucir les ombres sous la canopée
stylizedN = normalize(mix(stylizedN, vec3(0.0, 1.0, 0.0), 0.35));
```

Associé à un masque de hauteur réchauffant le sommet du feuillage46, ce transfert donne à un amas de sphères ou de cartes low-poly l’apparence d’un nuage peint uni11. Pour réinjecter du détail peint par-dessus sans casser la masse globale, l’approche *Surface Gradients* présentée par *aVersion of Reality* (2022) permet de superposer une *normal map* aux normales radiales personnalisées45.

### **Arbres procéduraux à silhouettes cohérentes et LOD**

Le générateur open source **dgreenheck/ez-tree** (MIT, JavaScript, documenté jusqu’en janvier 2026\) démontre une stratégie efficace pour le web temps réel : **mailler tous les niveaux de détail (LOD) depuis un unique squelette de branches**47. Les LOD lointains échantillonnent moins d’anneaux (sectionStride), réduisent les segments radiaux (segmentFactor), ne conservent qu’une feuille sur deux (leafStride: 2) tout en **agrandissant les feuilles restantes** (leafScale: 1.4) pour que la silhouette de l’arbre ne saute pas à l’écran47. Prudence toutefois : comme le souligne *Digital Production* (2026), ses présets par défaut peuvent atteindre des dizaines de milliers de triangles48. Pour une esthétique *Wind Waker* légère en WebGL2, il faut réduire fortement sections, segments et levels, ou recourir à des L-Systems instanciés comme dans damdoy/webgl\_examples49.

### **Éclairage stylisé, proportions et esthétique DS (2022–2026)**

L’identité visuelle intemporelle de *The Legend of Zelda: The Wind Waker* ne repose pas sur des contours noirs épais — les commentateurs techniques soulignent que le jeu original n’ajoute pas d’*outlines* sur le décor50 — mais sur un ombrage en paliers francs (*stepped shading*), des couleurs franches, des textures minuscules très lisibles et une répartition soignée des ombres entre géométrie et texture51. *Breath of the Wild*, dont la direction artistique découle directement de *Wind Waker HD*53, adoucit ces paliers vers des dégradés pastel atmosphériques54.

Dans les projets open source récents (2022–2026), la fidélité stylistique s’appuie surtout sur la combinaison de trois pratiques : **préserver les silhouettes remarquables à distance** (option preserveSilhouette de wallhammer-web, qui empêche de tronquer les repères architecturaux tant que leur cellule est résidente2) ; adopter une **mise en scène diorama compacte** aux bords nets, illustrée par le mode *Mini Terrain* de ZyFou/ProceduralTerrains v2.0.0 et par xikhar/papercraft55 ; et appliquer en post-passe une **quantification de palette couplée à une matrice de Bayer** 4×4 ou 8×8 pour retrouver le grain DS stable sans scintillement22. (À noter que l’essentiel des avancées publiques 2022–2026 sur ce créneau provient de dépôts WebGL2/JS et de collections comme lygia v1.4.1 ou gokayfem/glsl-studies58, plutôt que de publications académiques évaluées par les pairs dédiées au rendu procédural type Tunic\*.)\*

## **6\. Répertoire des dépôts GitHub et ressources techniques**

| Catégorie | Dépôt GitHub | Technologies | Ce que vous pouvez réutiliser directement |
| :---- | :---- | :---- | :---- |
| **Moteurs & mondes sans assets** | [xikhar/shadeland](https://github.com/xikhar) | WebGL2 pur, JS (sans lib/assets)1 | Île tropicale peinte à la main et remodelable en WebGL2 pur1. |
|  | [xikhar/papertrails](https://github.com/xikhar/papertrails) & [papercraft](https://github.com/xikhar/papercraft) | JS / Three.js, MIT55 | Esthétique diorama/papier, villages procéduraux et mise en scène55. |
|  | [freema/wallhammer-web](https://github.com/freema/wallhammer-web) | WebGL2 pur, TS strict, MIT2 | Moteur zéro-asset : gen-arch, gen-ground, gen-vegetation, quadtree, preserveSilhouette, validation shaders2. |
|  | [ZyFou/ProceduralTerrains](https://github.com/ZyFou/ProceduralTerrains) | JS / Three.js (v2.0.0)56 | Évaluation terrain GPU, streaming infini, mode *Mini Terrain* diorama56. |
| **Shaders & texturation GLSL** | [patriciogonzalezvivo/lygia](https://github.com/patriciogonzalezvivo/lygia) | GLSL / Multi-langage (v1.4.1)58 | Bibliothèque granulaire d’utilitaires GLSL (bruits, SDF, filtres, couleurs)62. |
|  | [patriciogonzalezvivo/vera](https://github.com/patriciogonzalezvivo/vera) | C++ / WASM / WebGL227 | Algorithmes ping-pong, *poisson fill* et *jump flood* pour SDF27. |
|  | [gokayfem/glsl-studies](https://github.com/gokayfem/glsl-studies) | GLSL ES 3.00 / WebGL259 | 1 000 études procédurales (matériaux, terrain, example-coastal-water.glsl)35. |
|  | [gokayfem/shader-skills](https://github.com/gokayfem/shader-skills) | GLSL20 | Template terrain.glsl avec amortissement d’empreinte pixel et masques pente/altitude20. |
|  | [tuxalin/procedural-tileable-shaders](https://github.com/tuxalin/procedural-tileable-shaders) | GLSL7 | voronoi.glsl tuilable à distance exacte aux arêtes et fissures *warped*7. |
|  | [GarrettGunnell/Post-Processing](https://github.com/GarrettGunnell/Post-Processing) | HLSL (portable GLSL)63 | Implémentation de référence du filtre de Kuwahara anisotrope63. |
|  | [UnityLabs/procedural-stochastic-texturing](https://github.com/UnityLabs/procedural-stochastic-texturing) | Shaders19 | Pavage stochastique évitant le flou et la perte de contraste19. |
| **Eau, rivages & JFA** | [kumi0708/2d-water-shoreline-lab](https://github.com/kumi0708/2d-water-shoreline-lab) | WebGL2 pur, JS vanilla9 | EDT exact de Felzenszwalb & Huttenlocher, *wobble*, bandes, écume pulsante, sable mouillé9. |
|  | [LeanEntropy/cozywater](https://github.com/LeanEntropy/cozywater) | WebGL2 GLSL / WebGPU64 | Eau stylisée avec *swash*, écume, sillages et réflexions64. |
|  | [billpwchan/halcyon](https://github.com/billpwchan/halcyon) | WebGL2 / JS12 | Vagues de rivage pilotées par champ de distance Jump Flood12. |
|  | [frontedu/liquid-composer](https://github.com/frontedu/liquid-composer) | WebGL2 / GLSL ES 3.0032 | Renderer WebGL2 propre utilisant Jump Flood SDF et FBO ping-pong32. |
|  | [piellardj/waterfall-webgl2](https://github.com/piellardj/waterfall-webgl2) | WebGL2 / GLSL ES 3.005 | Cascade par particules avec *transform feedback* et obstacle map RG85. |
|  | [2600th/web-ocean-3d](https://github.com/2600th/web-ocean-3d) | WebGPU / fallback WebGL234 | IFFT exécuté en *fragment passes* (sans compute), écume via jacobien34. |
|  | [apekshik/anywater](https://github.com/apekshik/anywater) | WebGL266 | Étude fine d’écume persistante sur sable mouillé66. |
|  | [wallabyway/maplibre-building-shadows](https://github.com/wallabyway/maplibre-building-shadows) | GLSL26 | Occlusion ambiante 2D via Jump Flood Algorithm (JFA)26. |
| **Herbe instancée** | [study-game-engines/unity-grass2](https://github.com/study-game-engines/unity-grass2) | HLSL (portable GLSL)10 | Astuces *Ghost of Tsushima* (normales courbées, lissage lointain)10. |
|  | [spacejack/terra](https://github.com/spacejack/terra) & [poaceae](https://github.com/spacejack/poaceae) | WebGL / TS21 | Brins procéduraux en vertex shader, translucidité et *wind map*21. |
|  | [MarvinSchwaibold/grass-shader](https://github.com/MarvinSchwaibold/grass-shader) | WebGL267 | Herbe ornementale WebGL2 avec placement déterministe et rafales67. |
|  | [damdoy/webgl\_examples](https://github.com/damdoy/webgl_examples) | WebGL2 pur49 | Exemples concis : herbe instanciée (*wind map*) et arbres L-System instanciés49. |
| **Arbres, terrains & WFC** | [dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree) | JS / Three.js, MIT47 | Générateur d’arbres paramétrique (50+ paramètres) et LODs squelettiques47. |
|  | [marian42/wavefunctioncollapse](https://github.com/marian42/wavefunctioncollapse) | C\# / Unity, MIT38 | Référence claire de WFC 3D modulaire avec *backtracking*38. |
|  | [ling0x/procedural\_generation](https://github.com/ling0x/procedural_generation) | Rust (bevy\_ghx\_proc\_gen)39 | Règles d’architecture et *townscapes* par WFC39. |
|  | [IceCreamYou/THREE.Terrain](https://github.com/IceCreamYou/THREE.Terrain) | JS43 | Fonctions de *scattering* écologique et masques pente/altitude43. |
|  | [HunterRundhaug/WebGL-procedural-generation](https://github.com/HunterRundhaug/WebGL-procedural-generation) | WebGL pur68 | Pipeline minimaliste noise → maillage de terrain sans dépendance68. |

#### **Sources des citations**

1. Shikhar xikhar \- GitHub, [https\://github.com/xikhar](https://github.com/xikhar)  
2. GitHub \- freema/wallhammer-web: Web 3D engine: plain WebGL2, a, [https\://github.com/freema/wallhammer-web](https://github.com/freema/wallhammer-web)  
3. Combining Skinned Meshes with GPU Instancing \- KAYAC GAMES, [https\://kayac.games/blog/webgl-skinning-mesh-gpu-instancing](https://kayac.games/blog/webgl-skinning-mesh-gpu-instancing)  
4. Fast Terrain \- Terrain Shaders \- Episode 5 \- YouTube, [https\://www\.youtube.com/watch?v=70YjyNaxRMY](https://www.youtube.com/watch?v=70YjyNaxRMY)  
5. waterfall-webgl2 \- piellardj \- GitHub, [https\://github.com/piellardj/waterfall-webgl2](https://github.com/piellardj/waterfall-webgl2)  
6. On Crafting Painterly Shaders \- The Blog of Maxime Heckel, [https\://blog.maximeheckel.com/posts/on-crafting-painterly-shaders/](https://blog.maximeheckel.com/posts/on-crafting-painterly-shaders/)  
7. voronoi.glsl \- tuxalin/procedural-tileable-shaders \- GitHub, [https\://github.com/tuxalin/procedural-tileable-shaders/blob/master/voronoi.glsl](https://github.com/tuxalin/procedural-tileable-shaders/blob/master/voronoi.glsl)  
8. Killing Texture Tiling with Stochastic Hex Sampling in Unity HLSL, [https\://medium.com/@francescogamba3D/killing-texture-tiling-with-stochastic-hex-sampling-in-unity-hlsl-41659ace605d](https://medium.com/@francescogamba3D/killing-texture-tiling-with-stochastic-hex-sampling-in-unity-hlsl-41659ace605d)  
9. 2d-water-shoreline-lab/README.en.md at main \- GitHub, [https\://github.com/kumi0708/2d-water-shoreline-lab/blob/main/README.en.md](https://github.com/kumi0708/2d-water-shoreline-lab/blob/main/README.en.md)  
10. study-game-engines/unity-grass2: Grass rendering experiment in, [https\://github.com/study-game-engines/unity-grass2](https://github.com/study-game-engines/unity-grass2)  
11. Making 2D Ghibli-Style Trees in 3D \- Kaicho Animation Notes, [https\://kaicho-cg.com/en/2d-style-tree/](https://kaicho-cg.com/en/2d-style-tree/)  
12. billpwchan/halcyon: A tropical atoll that lives through a day ... \- GitHub, [https\://github.com/billpwchan/halcyon](https://github.com/billpwchan/halcyon)  
13. Understanding the Variations of Cellular Noise \- Sangil Lee, [https\://sangillee.com/2025-04-18-cellular-noises/](https://sangillee.com/2025-04-18-cellular-noises/)  
14. Voronoi Edges Explained Part 2 \- YouTube, [https\://www\.youtube.com/watch?v=oIbj64Cq8HA](https://www.youtube.com/watch?v=oIbj64Cq8HA)  
15. Anisotropic Kuwahara Filter in Blink \- Foundry Community, [https\://community.foundry.com/discuss/topic/162708/anisotropic-kuwahara-filter-in-blink](https://community.foundry.com/discuss/topic/162708/anisotropic-kuwahara-filter-in-blink)  
16. Kuwahara \- React Postprocessing \- Poimandres, [https\://react-postprocessing.docs.pmnd.rs/effects/kuwahara](https://react-postprocessing.docs.pmnd.rs/effects/kuwahara)  
17. How can I achieve this Painterly look with shaders? : r/godot \- Reddit, [https\://www\.reddit.com/r/godot/comments/1y0lmld/how\_can\_i\_achieve\_this\_painterly\_look\_with\_shaders/](https://www.reddit.com/r/godot/comments/1y0lmld/how_can_i_achieve_this_painterly_look_with_shaders/)  
18. Chapter 20\. Texture Bombing \- NVIDIA Developer, [https\://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-20-texture-bombing](https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-20-texture-bombing)  
19. Texture bombing in shader graph \- \#2 by bgolus \- Unity Discussions, [https\://discussions.unity.com/t/texture-bombing-in-shader-graph/880134/2](https://discussions.unity.com/t/texture-bombing-in-shader-graph/880134/2)  
20. terrain.glsl \- gokayfem/shader-skills \- GitHub, [https\://github.com/gokayfem/shader-skills/blob/main/skills/shader-art-coding/templates/terrain.glsl](https://github.com/gokayfem/shader-skills/blob/main/skills/shader-art-coding/templates/terrain.glsl)  
21. spacejack/poaceae: WebGL grass using a vertex shader \- GitHub, [https\://github.com/spacejack/poaceae](https://github.com/spacejack/poaceae)  
22. Bayer Dithering Explained: How Ordered Dithering Works \- Ditther, [https\://ditther.com/learn/bayer-dithering/](https://ditther.com/learn/bayer-dithering/)  
23. Terrain Layers • Textures and layers • 6000.6 \- Unity Documentation, [https\://docs.unity.com/en-us/engine/6000.6/manual/creating-environments/script-terrain/terrain-textures/class-terrain-layer](https://docs.unity.com/en-us/engine/6000.6/manual/creating-environments/script-terrain/terrain-textures/class-terrain-layer)  
24. A Study on Terrain Blending in Game Graphics Rendering \- SciRP.org, [https\://www\.scirp.org/journal/paperinformation?paperid=144366](https://www.scirp.org/journal/paperinformation?paperid=144366)  
25. Adding ambient occlusion to a terrain map \- Medium, [https\://medium.com/@edinspace/adding-ambient-occlusion-to-a-terrain-map-484743b669d9](https://medium.com/@edinspace/adding-ambient-occlusion-to-a-terrain-map-484743b669d9)  
26. README.md \- wallabyway/maplibre-building-shadows \- GitHub, [https\://github.com/wallabyway/maplibre-building-shadows/blob/main/README.md](https://github.com/wallabyway/maplibre-building-shadows/blob/main/README.md)  
27. patriciogonzalezvivo/vera: C++/WASM GL Framework \- GitHub, [https\://github.com/patriciogonzalezvivo/vera](https://github.com/patriciogonzalezvivo/vera)  
28. How to create sharp dropoffs and flattened areas in terrain ... \- Reddit, [https\://www\.reddit.com/r/proceduralgeneration/comments/129vwfa/how\_to\_create\_sharp\_dropoffs\_and\_flattened\_areas/](https://www.reddit.com/r/proceduralgeneration/comments/129vwfa/how_to_create_sharp_dropoffs_and_flattened_areas/)  
29. Procedural grass in the vertex shader \- CGP docs, [https\://graphicscomputing.fr/cgp/examples/instancing-procedural/](https://graphicscomputing.fr/cgp/examples/instancing-procedural/)  
30. spacejack/terra: WebGL grass on a terrain \- GitHub, [https\://github.com/spacejack/terra](https://github.com/spacejack/terra)  
31. Grass renderer: Covering a 4km x 4km terrain in \~ 10 ms (Github, [https\://www\.reddit.com/r/GraphicsProgramming/comments/1g1vpzg/grass\_renderer\_covering\_a\_4km\_x\_4km\_terrain\_in\_10/](https://www.reddit.com/r/GraphicsProgramming/comments/1g1vpzg/grass_renderer_covering_a_4km_x_4km_terrain_in_10/)  
32. The Web Icon Composer. Design OS 27 Liquid Glass right ... \- GitHub, [https\://github.com/frontedu/liquid-composer](https://github.com/frontedu/liquid-composer)  
33. \[ Three.js / WebGL \] — Smooth visible outline \- Jobs, [https\://discourse.threejs.org/t/three-js-webgl-smooth-visible-outline/87848](https://discourse.threejs.org/t/three-js-webgl-smooth-visible-outline/87848)  
34. GitHub \- 2600th/web-ocean-3d: A real-time spectral ocean and, [https\://github.com/2600th/web-ocean-3d](https://github.com/2600th/web-ocean-3d)  
35. example-coastal-water.glsl \- GitHub, [https\://github.com/gokayfem/glsl-studies/blob/main/showcases/examples/example-coastal-water.glsl](https://github.com/gokayfem/glsl-studies/blob/main/showcases/examples/example-coastal-water.glsl)  
36. 3D Rivers and Waterfalls: Spline Meshes, Flow Maps, and Foam, [https\://docs.mint.gg/guides/3d-river-and-waterfall-spline-meshes-flow-maps-and-foam-shaders-guide](https://docs.mint.gg/guides/3d-river-and-waterfall-spline-meshes-flow-maps-and-foam-shaders-guide)  
37. Creating natural paths on terrains using pathfinding \- runevision, [https\://blog.runevision.com/2016/03/note-on-creating-natural-paths-in.html](https://blog.runevision.com/2016/03/note-on-creating-natural-paths-in.html)  
38. GitHub \- marian42/wavefunctioncollapse: Walk through an infinite, [https\://github.com/marian42/wavefunctioncollapse](https://github.com/marian42/wavefunctioncollapse)  
39. ling0x/procedural\_generation: 2D & 3D procedural generation with, [https\://github.com/ling0x/procedural\_generation](https://github.com/ling0x/procedural_generation)  
40. creative-coding-notes/README.md at master \- GitHub, [https\://github.com/cacheflowe/creative-coding-notes/blob/master/README.md?plain=1](https://github.com/cacheflowe/creative-coding-notes/blob/master/README.md?plain=1)  
41. index.opensource — Hyun @hyun2xyz, [https\://indexopensource.com/](https://indexopensource.com/)  
42. Technical links \- Sly's homepage \- Free, [http\://tfpsly.free.fr/bookmarks.html](http://tfpsly.free.fr/bookmarks.html)  
43. A procedural terrain generation engine for use with the Three.js 3D, [https\://github.com/IceCreamYou/THREE.Terrain](https://github.com/IceCreamYou/THREE.Terrain)  
44. Ghibli Style Tree Shader for Eevee \- Blender Artists Community, [https\://blenderartists.org/t/ghibli-style-tree-shader-for-eevee/1454355](https://blenderartists.org/t/ghibli-style-tree-shader-for-eevee/1454355)  
45. Fancy Stylized Tree Shader project files \- aVersionOfReality, [https\://aversionofreality.gumroad.com/l/tree\_files](https://aversionofreality.gumroad.com/l/tree_files)  
46. Creating stylized art inspired by Ghibli using Unreal Engine 4, [https\://kidswithsticks.com/creating-stylized-art-inspired-by-ghibli-using-unreal-engine-4/](https://kidswithsticks.com/creating-stylized-art-inspired-by-ghibli-using-unreal-engine-4/)  
47. GitHub \- dgreenheck/ez-tree: Procedural tree generator written with, [https\://github.com/dgreenheck/ez-tree](https://github.com/dgreenheck/ez-tree)  
48. Free Browser Based Procedural Tree Generator Released, [https\://digitalproduction.com/2026/01/13/free-browser-based-procedural-tree-generator-released/](https://digitalproduction.com/2026/01/13/free-browser-based-procedural-tree-generator-released/)  
49. Collection of examples to learn webgl, using shaders \- GitHub, [https\://github.com/damdoy/webgl\_examples](https://github.com/damdoy/webgl_examples)  
50. How Zelda Wind Waker Defined Cel Shading : r/TheMakingOfGames, [https\://www\.reddit.com/r/TheMakingOfGames/comments/etr561/how\_zelda\_wind\_waker\_defined\_cel\_shading/](https://www.reddit.com/r/TheMakingOfGames/comments/etr561/how_zelda_wind_waker_defined_cel_shading/)  
51. Holism: The Wind Waker's Cel Shaded Graphics \- Source Gaming, [https\://sourcegaming.info/2017/08/10/holism-the-wind-wakers-cel-shaded-graphics/](https://sourcegaming.info/2017/08/10/holism-the-wind-wakers-cel-shaded-graphics/)  
52. Zelda: Wind Waker \- Tech and Texture Analysis : r/gamedev \- Reddit, [https\://www\.reddit.com/r/gamedev/comments/yr97h/zelda\_wind\_waker\_tech\_and\_texture\_analysis/](https://www.reddit.com/r/gamedev/comments/yr97h/zelda_wind_waker_tech_and_texture_analysis/)  
53. Takizawa explains how The Wind Waker HD inspired the visual style, [https\://zeldauniverse.net/2017/03/14/takizawa-explains-how-the-wind-waker-hd-inspired-the-visual-style-for-breath-of-the-wild/](https://zeldauniverse.net/2017/03/14/takizawa-explains-how-the-wind-waker-hd-inspired-the-visual-style-for-breath-of-the-wild/)  
54. How to make a Zelda Breath of Wild type of graphic style? \- Rendering, [https\://forums.unrealengine.com/t/how-to-make-a-zelda-breath-of-wild-type-of-graphic-style/387250](https://forums.unrealengine.com/t/how-to-make-a-zelda-breath-of-wild-type-of-graphic-style/387250)  
55. GitHub \- xikhar/papercraft: Agent skill to build games, interactive, [https\://github.com/xikhar/papercraft](https://github.com/xikhar/papercraft)  
56. Three.js procedural terrain generator with tile, infinite world ... \- GitHub, [https\://github.com/ZyFou/ProceduralTerrains](https://github.com/ZyFou/ProceduralTerrains)  
57. Efficient, Edge-Aware, Combined Color Quantization and Dithering, [https\://cg.cs.tsinghua.edu.cn/people/\~huanghz/publications/TIP-2015-CombinedColorQuantization.pdf](https://cg.cs.tsinghua.edu.cn/people/~huanghz/publications/TIP-2015-CombinedColorQuantization.pdf)  
58. lygia/package.json at main · patriciogonzalezvivo/lygia \- GitHub, [https\://github.com/patriciogonzalezvivo/lygia/blob/main/package.json](https://github.com/patriciogonzalezvivo/lygia/blob/main/package.json)  
59. GitHub \- gokayfem/glsl-studies at aiposthub.com, [https\://github.com/gokayfem/glsl-studies?ref=aiposthub.com](https://github.com/gokayfem/glsl-studies?ref=aiposthub.com)  
60. GitHub \- xikhar/papertrails: Explore an endless paper world, [https\://github.com/xikhar/papertrails](https://github.com/xikhar/papertrails)  
61. Papertrails, [https\://xikhar.github.io/papertrails/](https://xikhar.github.io/papertrails/)  
62. GitHub \- patriciogonzalezvivo/lygia: LYGIA, it's a granular and multi, [https\://github.com/patriciogonzalezvivo/lygia](https://github.com/patriciogonzalezvivo/lygia)  
63. \[UE5\] Painterly Shader Process \- Medium, [https\://medium.com/@Donkey/ue5-painterly-shader-learning-notes-0d95da894c14](https://medium.com/@Donkey/ue5-painterly-shader-learning-notes-0d95da894c14)  
64. cozywater/CHANGELOG.md at main · LeanEntropy ... \- GitHub, [https\://github.com/LeanEntropy/cozywater/blob/main/CHANGELOG.md](https://github.com/LeanEntropy/cozywater/blob/main/CHANGELOG.md)  
65. I built an open-source stylized water library for three.js games \- Reddit, [https\://www\.reddit.com/r/threejs/comments/1yv06j8/i\_built\_an\_opensource\_stylized\_water\_library\_for/](https://www.reddit.com/r/threejs/comments/1yv06j8/i_built_an_opensource_stylized_water_library_for/)  
66. anywater/shoreline/README.md at main \- apekshik \- GitHub, [https\://github.com/apekshik/anywater/blob/main/shoreline/README.md](https://github.com/apekshik/anywater/blob/main/shoreline/README.md)  
67. grass-shader \- MarvinSchwaibold \- GitHub, [https\://github.com/MarvinSchwaibold/grass-shader](https://github.com/MarvinSchwaibold/grass-shader)  
68. An interactive procedural terrain generator built with raw WebGL, [https\://github.com/HunterRundhaug/WebGL-procedural-generation](https://github.com/HunterRundhaug/WebGL-procedural-generation)

[image1]: <data:image/png;base64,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>

[image2]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADQAAAAVCAYAAAAJiM14AAAC4UlEQVR4Xu2XWahNURjH/+bZJfN8risk85goY9JN3SvpRngQGZLM8uDBgynkTXkzZ8gDiQeSMqbwwINSkpLplXgx/P++tc5Zd93t4ey979v516+z97f2Wd9a3/7Wt9YGKqqoouZSKzKeTCKdnU2/PYpP5K/hZDrp5e41hr6l5vSaR26RC+QkuUmWkTNkZvBcXhpBLpGrMH83yBayn2wInkulJeQdWURaOtso8oZ8RCl6eWk0rO9tpIOzyYeC+BsZA9ibvIdFJ9Yhcic2ZlRrWJ/KhFh1sLF0jRvK0VLyh8yIG6itZF9szCilmvyp71izyOXYWK42whycQ9PFqNQYEtmySgVA/p6SkSiluDSAjAvuU2kq+QFz8plcI7tJv/ChHKWK+Rbm7xu5Sw6QseFDWbWKvCa/YI7EC1jEmkNa9I/IT5T8fUFy2qdWJ1iHO2AVSE52NXoiX6k46K2sJfdh/jKvn2lIrihzYW9L+0MoDSKLxpBBsZHqTz6R53FDOdJEtF4Gxg3UUPIdtk9IbckKspesIetgeV9uSp6CBStWG/ISttFK8rcetm14H/VI/m9RE2GbaVIV06C/ksHuXpNZSArkA6zzx7CK5dWRLCbDAluoLrBUro0bYGNRgZjv7uVrAXngrluQh6TBtSdKg1beniA9A7s60ua2MrAV3O9s8gQ2OKWJHHlp0upPR5iwFHtNhrWrqtUEdp1IVICOBbYCmUJeke6woOtamfNfaSKbyEFym5wnV2AOFelQ7Rx7yFlnU8rK5qU95TpsHXQL7F46iRwmm8k9chF2WtD1djRdn0rv0+7aZ0RSoIoKU62azIGVU3+28tJb0AFyOWyy/vwlh4peKA1KgamK7JKKgR90H5gvHYjD7AilgOugqklo0z/SuDm91KEKgI5Aq8lRWET1iRFLQTkeG1NKnxWa1E5YBUxae5nU3v2qIoWp5iW70mhC3JBCSllVUn0b6U0+Q/Jb/6e/rud8C6L/orUAAAAASUVORK5CYII=>

[image3]: <data:image/png;base64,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>

[image4]: <data:image/png;base64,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>

[image5]: <data:image/png;base64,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>

[image6]: <data:image/png;base64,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>

[image7]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADEAAAAVCAYAAADvoQY8AAACrklEQVR4Xu2WSaiNYRjH/6bMXEMirGSqq5QyJKUMCwssDCVT0TWLkixkQ5mKsGAhCzYWthKlLpKUKUNiJ0rYWJrC/3+f7+s857nv953L6cji/OtX532e9/vO+3+H5/2ApppqiHqSHjH4j6T/1f/XrV1kVgwmNJ1Mi8ES9SKDSLeYcFpGVsTg3+gYmR+DQS3kDXlNBoZc1Chynbwi98mA6nSVNpMtrj2cbCKzyUyyg7S6fKEOk3kxGLST/CS/SFvIRfUmU8gHcgPlW1Xv0qAlrdh2so28J4tgRjQhI7I+hTqCchPDyE2yj/wgz1F7NUaTb7BnyiQDuQmdDQ1a7atZTCvzEl3Y7rVM7CGnYDPVDluNjb5DQsth/ebERJA3kesy2Zv91uDfkbGVdFpHUWxiCLlLJmTtxbBt9ZT0zzsldIJ8JGNg75Yp/Y7SmfAmtMJ698KsfY4cqqSLVWZCq3DatVVxbsFmeYOLe6nPQ1ghuACrfhrMWzLV9ZOiCZ2lT+Qg2Q8z0M/lC6XqlDIxlNwmE0N8CcxE0WqMI19gZ2d8FtPe1jO7806ZVJm8CR3sK7D+ek+XVWRCM3gmBmEzLXMa1PrqVIdWwnILXEz3S6q/N6FBPyIXUV6WkzqOziZ0FjTQySGeaylsUE/Qebm1/T6TwS6mKvWdTHIxaSsqJnQ3qLyq7NY8yFEpE1rW1CrkUjm8AzOy2sW1StpGqu35Ta2+92AFQvK3uDdRl6IJzWA7mQHb8yn6krWwSvUga0vaEprxA1lb0mFWPw1Wd85JVL6XGmZCy/mVvHBodp85dKj1WaGVEOs6ngRWZe25WVtSTiZUeWRujcs1xER3cp48RmXAMpBCOR1EcVYPwwalreOrlm7va+QS7FtIWy5XQ0zUqz5Il10NfGQM4j818adqmvgNhaaMM9cGvG8AAAAASUVORK5CYII=>

[image8]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAVCAYAAAB/sn/zAAAAz0lEQVR4Xu3QPwtBURzG8RNiECklRVZlkcFit8isvAmxGLHYKZSUlVnJamJiMNhsFosMMvn3Pfeey7n3DVg89al7nvOre/oJ8c9P4kMRSXVOoIzMZ0KliR72aGOIKraoWEMpjBHGGUuE1F0DJ0TkIYsCcniqbyt13JHWOqO8Iap1E1wQ1zqxwApudfbjgDU81pB8k3xL1ypIHi+UtM54nyzn8CKGHfri+wcjcgVXdDDCFDXnkMwMG7iEuYqg/dpMAEcMnBfOtPAQ5tJt+9LzBu6JI7Q4FMTfAAAAAElFTkSuQmCC>