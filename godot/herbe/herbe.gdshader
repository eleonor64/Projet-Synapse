shader_type spatial;
render_mode cull_disabled, specular_disabled;

#include "palette.gdshaderinc"

uniform float vent = 0.12;
uniform vec2 direction_vent = vec2(1.0, 0.35);

varying vec2 pied;
varying float haut;

void vertex() {
	// la couleur vient du pied de la touffe, pas du sommet : un brin garde la teinte de son sol
	vec3 p = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
	pied = (MODEL_MATRIX * vec4(VERTEX.x, 0.0, VERTEX.z, 1.0)).xz;
	haut = UV.y;
	// des vagues qui traversent le pré
	float onde = sin(TIME * 1.7 - dot(p.xz, direction_vent) * 0.9) + 0.4 * sin(TIME * 3.1 + p.x * 2.3 + p.z * 1.7);
	vec3 pousse = inverse(mat3(MODEL_MATRIX)) * vec3(direction_vent.x, 0.0, direction_vent.y);
	VERTEX += pousse * onde * vent * haut * haut;
}

void fragment() {
	vec3 base = couleur_herbe(pied);
	// des bandes de brins plus sombres et plus clairs, qui dessinent le relief du pré
	float bande = bruit(pied / 2.2 + 41.0);
	vec3 pointe = base * mix(0.74, 1.30, smoothstep(0.38, 0.62, bande));
	ALBEDO = mix(base, pointe, smoothstep(0.05, 0.75, haut));
	// tous les brins sont éclairés comme le sol : pas de faces noires
	NORMAL = normalize((VIEW_MATRIX * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
	ROUGHNESS = 1.0;
}

#include "lumiere.gdshaderinc"
