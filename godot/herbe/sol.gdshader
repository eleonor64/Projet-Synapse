shader_type spatial;
render_mode specular_disabled;

#include "palette.gdshaderinc"

varying vec2 monde;

void vertex() {
	monde = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz;
}

void fragment() {
	ALBEDO = couleur_herbe(monde);
	ROUGHNESS = 1.0;
}

#include "lumiere.gdshaderinc"
