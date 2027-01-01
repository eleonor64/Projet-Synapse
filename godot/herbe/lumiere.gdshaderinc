// Le même éclairage pour tout le décor : deux tons doux, des ombres colorées par l'ambiance (jamais noires).
void light() {
	float n = dot(NORMAL, LIGHT);
	float ton = smoothstep(-0.05, 0.30, n) * ATTENUATION;
	DIFFUSE_LIGHT += LIGHT_COLOR / PI * mix(0.12, 1.0, ton);
}
