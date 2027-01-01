// Pour tout le reste (rochers, maisons, arbres, sable…) : ramène des textures différentes à la même famille.
shader_type spatial;
render_mode cull_disabled, specular_disabled;

uniform sampler2D texture_base : source_color, filter_linear_mipmap, hint_default_white;
uniform vec3 teinte : source_color = vec3(1.0);
uniform float flou : hint_range(0.0, 5.0) = 2.0;          // efface le grain et les petits détails
uniform float detail : hint_range(0.0, 1.0) = 0.5;        // ce qu'on garde du contraste de la texture
uniform float saturation : hint_range(0.0, 1.5) = 0.9;
uniform vec3 couleur_ombre_pied : source_color = vec3(0.30, 0.45, 0.28);
uniform float ombre_pied = 0.35;                          // le bas des objets prend la couleur du sol
uniform float niveau_sol = 0.0;                           // altitude du terrain sous l'objet
uniform float decoupe : hint_range(0.0, 1.0) = 0.5;       // pour les feuillages à transparence

varying float hauteur;

void vertex() {
	hauteur = (MODEL_MATRIX * vec4(VERTEX, 1.0)).y - niveau_sol;
}

void fragment() {
	vec4 net = texture(texture_base, UV);
	vec3 doux = textureLod(texture_base, UV, flou).rgb;
	vec3 moyenne = textureLod(texture_base, UV, 10.0).rgb;
	vec3 c = mix(moyenne, doux, detail) * teinte * COLOR.rgb;
	float gris = dot(c, vec3(0.299, 0.587, 0.114));
	c = mix(vec3(gris), c, saturation);
	float pied = 1.0 - smoothstep(0.0, max(ombre_pied, 0.001), hauteur);
	ALBEDO = mix(c, couleur_ombre_pied, pied * 0.55);
	ALPHA = net.a;
	ALPHA_SCISSOR_THRESHOLD = decoupe;
	ROUGHNESS = 1.0;
}

#include "lumiere.gdshaderinc"
