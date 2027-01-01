// La palette commune : le sol et les brins lisent la même couleur au même endroit.
// C'est ce qui fait que l'herbe « sort » du sol au lieu d'être posée dessus.
uniform vec3 herbe_sombre : source_color = vec3(0.22, 0.43, 0.21);
uniform vec3 herbe_moyenne : source_color = vec3(0.36, 0.56, 0.23);
uniform vec3 herbe_claire : source_color = vec3(0.53, 0.66, 0.27);
uniform float taille_taches = 7.0;

float hasard(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float bruit(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hasard(i), hasard(i + vec2(1.0, 0.0)), f.x),
			mix(hasard(i + vec2(0.0, 1.0)), hasard(i + vec2(1.0, 1.0)), f.x), f.y);
}

// de grandes taches douces, aux bords un peu nets comme à la gouache
vec3 couleur_herbe(vec2 xz) {
	float a = bruit(xz / taille_taches) * 0.7 + bruit(xz / (taille_taches * 0.3) + 17.0) * 0.3;
	vec3 c = mix(herbe_sombre, herbe_moyenne, smoothstep(0.30, 0.46, a));
	return mix(c, herbe_claire, smoothstep(0.56, 0.72, a));
}
