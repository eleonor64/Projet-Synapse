/* ════ L'encre (v0.9.40) : peindre un personnage 3D comme au pinceau ════
   Le modèle est d'abord tiré à plat (couleur, lumière, normale, numéro de pièce), puis redessiné en une passe :
   contours d'épaisseur variable, ombres en lavis, grain de papier. Un seul contexte WebGL sert à toutes les vues,
   chacune recopie son image dans une toile 2D : les vignettes, le portrait et la scène ne se disputent rien. */
const Encre = (() => {
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map(v => v * k), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => mul(a, 1 / (Math.hypot(...a) || 1));
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hexa = c => "#" + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join(""), mel = (a, b, t) => { const A = rvb(a), B = rvb(b); return hexa(A.map((v, i) => v + (B[i] - v) * t)); };
const ton = (c, k) => k < 0 ? mel(c, "#1E1440", -k) : mel(c, "#FFF6E0", k), has = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, alpha = (c, a) => c + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, "0"), COTES = [-1, 1];
/* ── peinture au pixel ── */
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], tr = (t, i, j) => t > (B4[(j & 3) * 4 + (i & 3)] + .5) / 16;
function T(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), o = { w, h, x, p(i, j, k) { if (k) { x.fillStyle = k; x.fillRect(((i % w) + w) % w, j, 1, 1); } return o; }, r(i, j, a, b, k) { if (k) { x.fillStyle = k; if (i >= 0 && i + a <= w) x.fillRect(i, j, a, b); else for (let u = 0; u < a; u++) x.fillRect((((i + u) % w) + w) % w, j, 1, b); } return o; }, tout(f) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o.p(i, j, f(i, j)); return o; }, carte(i, j, m, pal) { m.forEach((l, b) => [...l].forEach((k, a) => pal[k] && o.p(i + a, j + b, pal[k]))); return o; } }; fn(o); return c; }
const rampe = (L, n = 10) => Array.from({ length: n }, (_, i) => { const p = i / (n - 1) * (L.length - 1), k = Math.min(L.length - 2, Math.floor(p)); return mel(L[k], L[k + 1], p - k); }), deg = (R, v, i, j) => { const p = Math.max(0, Math.min(.999, v)) * (R.length - 1), k = Math.floor(p); return tr(p - k, i, j) ? R[k + 1] : R[k]; };
/* toile de w × h petits pixels, dessinée quatre fois plus grande puis réduite par moitiés : le grain doux des visages */
function toile(w, h, fn, r = 1) { let c = document.createElement("canvas"); c.width = w * 4 * r; c.height = h * 4 * r; const x = c.getContext("2d"); x.scale(4 * r, 4 * r); x.lineCap = x.lineJoin = "round"; fn(x); for (let k = 0; k < 2; k++) { const d = document.createElement("canvas"); d.width = c.width / 2; d.height = c.height / 2; d.getContext("2d").drawImage(c, 0, 0, d.width, d.height); c = d; } return c; }
/* ── volumes ── */
class Piece {
  constructor(tex, o = {}) { this.tex = tex; this.v = []; Object.assign(this, o); }
  tri(A, B, C) { const n = cross(sub(B[0], A[0]), sub(C[0], A[0])); if (Math.hypot(...n) > 1e-6) this.v.push([...A, n], [...B, n], [...C, n]); return this; }
  grille(nu, nv, f, uv = (i, j) => [i / nu, j / nv]) { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = (a, b) => [f(a, b), uv(a, b)], a = q(i, j), b = q(i, j + 1), c = q(i + 1, j + 1), d = q(i + 1, j); this.tri(a, b, c).tri(a, c, d); } return this; }
  /* tour ou tube : anneaux [x, y, z, rx, rz] de haut en bas, l'avant tombe au milieu de la peinture */
  tour(R, n, { ref = [0, 0, 1], ph = 0, haut = 0, bas = 0, mod, v } = {}) {
    const N = R.length, L = [0]; for (let i = 1; i < N; i++) L.push(L[i - 1] + Math.hypot(...sub(R[i].slice(0, 3), R[i - 1].slice(0, 3))));
    const cad = R.map((r, i) => { const t = norm(sub(R[Math.min(N - 1, i + 1)].slice(0, 3), R[Math.max(0, i - 1)].slice(0, 3))), f = norm(sub(ref, mul(t, dot(ref, t)))); return [f, cross(f, t)]; });
    const P = (i, j) => { const a = -Math.PI + (i + ph) / n * 2 * Math.PI, r = R[j], [f, d] = cad[j], p = add(r.slice(0, 3), add(mul(d, Math.sin(a) * r[3]), mul(f, Math.cos(a) * (r[4] === undefined ? r[3] : r[4])))); return mod ? mod(p, a, j) : p; }, vv = j => v ? v[j] : L[j] / (L[N - 1] || 1);
    this.grille(n, N - 1, P, (i, j) => [(i + ph) / n, vv(j)]);
    [[haut, 0], [bas, N - 1]].forEach(([k, j]) => { if (!k) return; const c = R[j].slice(0, 3); for (let i = 0; i < n; i++) { const a = [P(i, j), [i / n, vv(j)]], b = [P(i + 1, j), [(i + 1) / n, vv(j)]], m = [c, [(i + .5) / n, vv(j)]]; j ? this.tri(m, b, a) : this.tri(m, a, b); } }); return this;
  }
  /* tour fendu devant : a(v) = demi-ouverture (part du tour) à la hauteur v ; le bord suit la forme, il n'est plus découpé au pixel.
     de = 0 : jusqu'au bord ; de > 0 : une bande de cette largeur, le long du bord */
  fendu(R, n, a, de = 0, pas = 9) {
    const N = R.length, L = [0]; for (let i = 1; i < N; i++) L.push(L[i - 1] + Math.hypot(...sub(R[i].slice(0, 3), R[i - 1].slice(0, 3)))); const H = L[N - 1], V = [...new Set([...L.map(x => x / H), ...Array.from({ length: pas + 1 }, (_, i) => i / pas)].map(x => Math.round(x * 1e4) / 1e4))].filter((x, i, l) => !l.some(y => y !== x && Math.abs(y - x) < .02 && L.some(z => Math.abs(z / H - y) < 1e-4))).sort((x, y) => x - y);
    const anneau = v => { let i = 1; while (i < N - 1 && L[i] / H < v) i++; const k = Math.min(1, Math.max(0, (v * H - L[i - 1]) / (L[i] - L[i - 1] || 1))), A = R[i - 1], B = R[i]; return [0, 1, 2, 3, 4].map(q => { const x = A[q] === undefined ? A[3] : A[q], y = B[q] === undefined ? B[3] : B[q]; return x + (y - x) * k; }); };
    /* mêmes facettes que tour() : un point sur la corde entre deux arêtes */
    const pt = (u, v) => { const r = anneau(v), f = u * n, i = Math.floor(f), k = f - i, q = j => { const w = -Math.PI + j / n * 2 * Math.PI; return [r[0] + Math.sin(w) * r[3], r[1], r[2] + Math.cos(w) * r[4]]; }, A = q(i), B = q(i + 1); return A.map((x, j) => x + (B[j] - x) * k); };
    [-1, 1].forEach(s => { const m = de ? 1 : n / 2, U = (i, j) => { const o = Math.max(0, a(V[j])), d = de ? o + (s < 0 ? 1 - i : i) * de : s < 0 ? .5 + (o - .5) * i / m : o + (.5 - o) * i / m; return .5 + s * d; }; this.grille(m, V.length - 1, (i, j) => pt(U(i, j), V[j]), (i, j) => [U(i, j), V[j]]); }); return this;
  }
  /* lame : une mèche, une plume, un pan ; arête au milieu */
  lame(P, W, nor, ep = .08) { this.deux = 1; const N = P.length, nn = i => norm(typeof nor === "function" ? nor(P[i], i) : nor), pt = (k, i) => { const t = norm(sub(P[Math.min(N - 1, i + 1)], P[Math.max(0, i - 1)])), d = norm(cross(nn(i), t)); return add(P[i], add(mul(d, (k - 1) * W[i]), mul(nn(i), k === 1 ? ep * Math.min(1, W[i] * 8) : 0))); }; return this.grille(2, N - 1, pt); }
  /* boîte : la peinture est faite de trois bandes (devant, dos, côtés) */
  boite([x, y, z], [w, h, d], { ry = 0, rx = 0, rz = 0 } = {}) {
    const C = Math.cos, S = Math.sin, m = ([a, b, c]) => { a *= w / 2; b *= h / 2; c *= d / 2; let q = a * C(rz) - b * S(rz); b = a * S(rz) + b * C(rz); a = q; q = b * C(rx) - c * S(rx); c = b * S(rx) + c * C(rx); b = q; q = a * C(ry) + c * S(ry); c = -a * S(ry) + c * C(ry); return [q + x, b + y, c + z]; };
    this.dur = 1; [[[-1, 1, 1], [1, 1, 1], [-1, -1, 1], [1, -1, 1], 0], [[1, 1, -1], [-1, 1, -1], [1, -1, -1], [-1, -1, -1], 1], [[1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], 2], [[-1, 1, -1], [-1, 1, 1], [-1, -1, -1], [-1, -1, 1], 2], [[-1, 1, -1], [1, 1, -1], [-1, 1, 1], [1, 1, 1], 2], [[-1, -1, 1], [1, -1, 1], [-1, -1, -1], [1, -1, -1], 2]].forEach(([a, b, c, e, f]) => { const u = f / 3, U = (f + 1) / 3; this.tri([m(a), [u, 0]], [m(c), [u, 1]], [m(e), [U, 1]]).tri([m(a), [u, 0]], [m(e), [U, 1]], [m(b), [U, 0]]); }); return this;
  }
  boule([x, y, z], r, n = 7, [sx, sy, sz] = [1, 1, 1], nv = 4) { const R = []; for (let i = 0; i <= nv; i++) { const a = i / nv * Math.PI; R.push([x, y + Math.cos(a) * r * sy, z, Math.max(.004, Math.sin(a) * r * sx), Math.max(.004, Math.sin(a) * r * sz)]); } return this.tour(R, n); }
  donnees() { if (this.d) return this.d; const cle = p => p.map(v => Math.round(v * 500)).join(), M = {}; if (!this.dur) this.v.forEach(([p, , n]) => { const k = cle(p); M[k] = M[k] ? add(M[k], n) : n; }); const d = []; this.v.forEach(([p, u, n]) => d.push(...p, ...norm(this.dur ? n : M[cle(p)]), ...u)); return this.d = new Float32Array(d); }
}
/* ── matrices (colonnes) ── */
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], fois = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) o[c * 4 + l] = a[l] * b[c * 4] + a[4 + l] * b[c * 4 + 1] + a[8 + l] * b[c * 4 + 2] + a[12 + l] * b[c * 4 + 3]; return o; };
/* os : tourne autour d'un pivot, grossit, puis se déplace */
function os({ off = [0, 0, 0], piv = [0, 0, 0], rx = 0, ry = 0, rz = 0, sc = [1, 1, 1] } = {}) { const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz), R = [cy * cz, sz * cx + cz * sy * sx, sz * sx - cz * sy * cx, -cy * sz, cz * cx - sz * sy * sx, cz * sx + sz * sy * cx, sy, -cy * sx, cy * cx], m = [R[0] * sc[0], R[1] * sc[0], R[2] * sc[0], 0, R[3] * sc[1], R[4] * sc[1], R[5] * sc[1], 0, R[6] * sc[2], R[7] * sc[2], R[8] * sc[2], 0]; for (let l = 0; l < 3; l++) m.push(piv[l] + off[l] - (m[l] * piv[0] + m[4 + l] * piv[1] + m[8 + l] * piv[2])); return [...m, 1]; }
/* ── les deux passes ── */
const BRUIT = `float h(vec2 p){ p=fract(p*vec2(.1031,.103)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*91.7); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n(p)*.6+n(p*2.3+7.)*.4; }`;
const V1 = `#version 300 es
in vec3 p,nn; in vec2 u; uniform mat4 M,O,O2; uniform vec3 L; uniform vec4 mou; uniform vec2 vent,pli; uniform float t,car,evase; out vec2 vu; out vec3 vn; out float vl;
void main(){ vu=u; vec3 q=p; if(mou.y>0.){ float w=clamp((mou.x-p.y)*mou.y,0.,1.); w*=w; q.xz*=1.+w*evase; q.x+=w*(mou.z*sin(t*1.9+p.y*1.7+mou.w)+vent.x); q.z+=w*(mou.z*.7*cos(t*1.5+p.y*1.3+p.x*2.+mou.w)+vent.y); } q.x*=1.+car*smoothstep(1.2,2.35,p.y); vec4 P=O*vec4(q,1.); vn=mat3(O)*nn; if(pli.y>0.){ float w=1.-smoothstep(pli.x-pli.y,pli.x+pli.y,p.y); P=mix(P,O2*vec4(q,1.),w); vn=mix(vn,mat3(O2)*nn,w); } vl=dot(normalize(vn),L); gl_Position=M*P; }`;
/* fx : 1 étoiles, 2 aurore, 3 braises, 4 écran brouillé, 5 feuille d'or, 6 vagues, 7 vitrail, 8 esprit d'encre, 9 pluie de code, 10 néon, 11 nacre, 12 orage, 13 floraison. Seules les zones peintes à demi transparentes s'animent. */
const F1 = `#version 300 es
precision highp float; in vec2 vu; in vec3 vn; in float vl; uniform sampler2D tx; uniform float id,doux,t; uniform int fx; layout(location=0) out vec4 a; layout(location=1) out vec4 b;
${BRUIT}
void main(){ vec2 w=vu; if(fx==4) w.x+=step(.86,h(vec2(floor(vu.y*22.),floor(t*7.))))*(h(vec2(floor(t*7.),3.))-.5)*.3; if(fx==6) w.x+=t*.05+.012*sin(vu.y*40.+t*2.);
  vec4 c=texture(tx,w); if(c.a<.4) discard; float m=fx>0?step(c.a,.9):0., l=(gl_FrontFacing||doux>.5?vl:-vl*.8-.1)*.5+.5; l=mix(l,.92,doux*.86); vec3 k=c.a<.99?clamp(c.rgb,0.,1.):c.rgb; ivec2 e=ivec2(floor(vu*vec2(textureSize(tx,0)))); float s=h(vec2(e)+.5);
  if(m>.5){ if(fx==1){ float o=.5+.5*sin(t*(2.+s*3.)+s*40.); k=mix(vec3(.25,.2,.5),vec3(1.,.97,.8),o); l=.9; }
    else if(fx==2){ float g=dot(k,vec3(.33)),v=fract(vu.y*1.1+.13*sin(vu.x*12.6+t)+.08*sin(vu.x*25.+t*1.7)-t*.09)*5.; vec3 A[5]=vec3[5](vec3(.2,.16,.5),vec3(.4,.4,.67),vec3(.52,.81,.82),vec3(.95,.48,.66),vec3(.42,.3,.75)); int i=int(v)%5; float f=step(.5+.5*(mod(float(e.x+e.y),2.)-.5),fract(v)); k=mix(A[i],A[(i+1)%5],f)*(.6+.62*g); l=max(l,.62); }
    else if(fx==3){ float g=fb(vec2(vu.x*15.,vu.y*8.+t*1.3))+(vu.y-.62)*.95; if(g>.92) k=vec3(.98,.9,.5); else if(g>.76) k=vec3(.95,.48,.66); else if(g>.6) k=vec3(.68,.14,.22); if(g>.6) l=.92; }
    else if(fx==4){ k*=.86+.2*step(.5,fract(vu.y*float(textureSize(tx,0).y)*.5)); k+=.2*step(.97,h(vec2(e)+floor(t*9.))); l=.86; }
    else if(fx==5){ float g=abs(fract(vu.x*2.+vu.y*.7-t*.16)-.5); k=mix(k,vec3(1.,.98,.84),smoothstep(.09,.02,g)*.85); }
    else if(fx==7){ k*=.82+.42*n(vec2(floor(vu.x*20.),floor(vu.y*14.))+t*.7); l=.9; }
    else if(fx==9){ float q=floor(vu.x*float(textureSize(tx,0).x)/3.),r=fract(vu.y*1.2-t*(.25+.4*h(vec2(q,2.)))+h(vec2(q,7.))),z=step(.45,h(vec2(e/ivec2(1,2))+floor(t*5.+q)*.37)); k=mix(k*.5,mix(vec3(.2,.5,.42),vec3(.8,1.,.92),smoothstep(.86,1.,r)),z*smoothstep(.35,1.,r)); l=.9; }
    else if(fx==10){ float o=.62+.38*sin(t*3.+vu.y*7.); k=mix(k*.55,min(k*1.25+.12,vec3(1.)),o); l=.95; }
    else if(fx==11){ vec3 g=.5+.5*cos(6.283*(vec3(0.,.33,.67)+normalize(vn).x*.7+normalize(vn).y*.5+vu.y*.8+t*.12)); k=mix(k,k*.55+g*.5,.62); }
    else if(fx==12){ float a=floor(t*1.7),f=step(.55,h(vec2(a,5.)))*step(fract(t*1.7),.3),z=abs(vu.x-h(vec2(a,1.))-.06*sin(vu.y*31.+a)-.03*sin(vu.y*77.)); if(f>.5){ k=mix(k*1.35,vec3(1.,.98,.75),step(z,.012)); l=.95; } }
    else if(fx==13){ float o=smoothstep(.1,.55,sin(t*.9+vu.x*9.+vu.y*6.)); k=mix(vec3(.24,.42,.28),k,o); }
    else if(fx==8){ l=.9; if(vu.y>.7+.3*fb(vec2(vu.x*9.,vu.y*5.-t*1.4))) discard; } }
  a=vec4(k,l); b=vec4(normalize(vn)*.5+.5,id/255.); }`;
const V2 = `#version 300 es
in vec3 p; void main(){ gl_Position=vec4(p.xy,0.,1.); }`;
const F2 = `#version 300 es
precision highp float; uniform sampler2D A,B,D; uniform vec2 R,W; uniform float k,ep,bord,graine; uniform float drap[64],soude[64]; out vec4 o;
${BRUIT}
float z(vec2 q){ float d=texture(D,q/R).r*2.-1.; return 120./(61.-d*59.); }
int id(vec2 q){ return q.x<0.||q.y<0.||q.x>=W.x||q.y>=W.y?0:int(texture(B,q/R).a*255.+.5); }
/* une manche et son buste sont cousus : pas de trait entre eux tant qu'il n'y a pas de vide */
bool cousu(int a,int b){ return int(soude[a]+.5)==b||int(soude[b]+.5)==a; }
void main(){ vec2 g=gl_FragCoord.xy, s0=vec2(graine*17.3,graine*9.1), q=g+(vec2(n(g/(34.*k)+s0),n(g/(34.*k)+40.+s0))-.5)*2.6*k; int c=id(q); float zc=c==0?99.:z(q), gr=.5+1.05*fb(g/(46.*k)+s0*.3), ink=0., rs=max(1.,ep*.9*k), ri=max(.8,ep*.45*k), pres=0.; vec3 vo=vec3(0.); if(int(drap[id(g)]+.5)==1){ q=g; c=id(q); zc=z(q); }
  for(int a=0;a<12;a++){ float w=float(a)*.5236+.2; vec2 d=vec2(cos(w),sin(w)); float f0=1.+.3*dot(d,vec2(-.6,.8)); for(int r=1;r<=3;r++){ float f=float(r)/3.;
    if(c==0){ vec2 s=q+d*rs*f*f0; if(id(s)!=0&&ink<.5){ ink=1.; vo=texture(A,s/R).rgb; } }
    else { vec2 s=q+d*ri*f*f0; int e=id(s); if(e!=0){ float zz=z(s); if((e!=c&&zz<zc+(cousu(e,c)?-.06:.004))||zc-zz>.13) ink=max(ink,r<3?1.:.7); } } }
    if(bord>0.&&c==0&&id(q+d*(rs+bord*k))!=0) pres=1.; if(bord>0.&&c==0&&id(q+d*(rs+bord*k*.55))!=0) pres=1.; }
  if(c==0){ o=mix(vec4(1.,.992,.97,1.)*pres,vec4(vo*vec3(.42,.32,.4),1.),ink); return; }
  vec4 al=texture(A,q/R); vec3 col=al.rgb; int fl=int(drap[c]+.5);
  if(fl==0){ float m=0.; for(int a=0;a<4;a++){ vec2 d=a==0?vec2(1,0):a==1?vec2(0,1):a==2?vec2(.7,.7):vec2(.7,-.7); d*=k*.8*gr; if(id(q+d)==c&&id(q-d)==c) m=max(m,length(texture(A,(q+d)/R).rgb-texture(A,(q-d)/R).rgb)); } ink=max(ink,smoothstep(.62,.8,m)*.65); }
  float br=fb(vec2(g.x*.8+g.y*.6,g.y*.8-g.x*.6)/(vec2(26.,5.)*k)), l=al.a+(br-.5)*.3, om=1.-smoothstep(.4,.52,l), o2=1.-smoothstep(.2,.3,l); if(fl==1){ om*=.35; o2=0.; }
  col=mix(col,col*vec3(.7,.62,.78),om*.75); col=mix(col,col*vec3(.55,.5,.7),o2*.6); col+=(1.-col)*smoothstep(.93,1.06,l)*(fl==3?.22:0.);
  float eau=fb(g/(60.*k)+9.), pap=n(g/(1.5*k))*.5+n(g/(vec2(5.,1.4)*k))*.5; if(fl!=1){ col*=.95+.11*eau; col*=.955+.07*pap; col=mix(col,vec3(1.,.985,.94),.035+.05*smoothstep(.6,.8,eau)); }
  o=vec4(mix(col,col*vec3(.5,.38,.46),ink*.85),1.); }`;
let G = null, epoque = 0;
function prep() {
  if (G) return G; const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" }); if (!gl) return null;
  const pr = (v, f, noms) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.bindAttribLocation(p, 0, "p"); gl.bindAttribLocation(p, 1, "nn"); gl.bindAttribLocation(p, 2, "u"); gl.linkProgram(p); const u = {}; noms.split(" ").forEach(n => { u[n] = gl.getUniformLocation(p, n); }); return { p, u }; };
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); G = null; epoque++; });
  const pl = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pl); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW);
  return G = { cv, gl, pl, a: pr(V1, F1, "M O O2 L mou vent pli car evase t tx id doux fx"), b: pr(V2, F2, "A B D R W k ep bord graine drap soude"), W: 0, H: 0, fb: gl.createFramebuffer(), tx: null };
}
function grandit(w, h) { const { gl } = G; if (w <= G.W && h <= G.H) return; G.W = Math.max(w, G.W); G.H = Math.max(h, G.H); G.cv.width = G.W; G.cv.height = G.H; if (G.tx) G.tx.forEach(t => gl.deleteTexture(t));
  G.tx = [[gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], [gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT]].map(([a, b, c]) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, a, G.W, G.H, 0, b, c, null); reglage(gl, gl.CLAMP_TO_EDGE); return t; });
  gl.bindFramebuffer(gl.FRAMEBUFFER, G.fb); [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.DEPTH_ATTACHMENT].forEach((x, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, x, gl.TEXTURE_2D, G.tx[i], 0)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); }
const reglage = (gl, s) => [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, s], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, k]) => gl.texParameteri(gl.TEXTURE_2D, a, k));
/* une pièce n'est envoyée à la carte graphique qu'une fois ; si le contexte est perdu, elle repart d'elle-même */
function envoie(x) { const { gl } = G; if (x.g && x.g.e === epoque) return x.g; const d = x.donnees(), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return x.g = { e: epoque, b, n: d.length / 8, t: peint(x.tex) }; }
function peint(c) { const { gl } = G, t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); reglage(gl, gl.REPEAT); return t; }
function oublie(x) { if (G && x.g && x.g.e === epoque) { G.gl.deleteBuffer(x.g.b); G.gl.deleteTexture(x.g.t); (x.mines || []).forEach(m => m && m !== x.g.t && G.gl.deleteTexture(m)); } x.g = null; x.mines = null; }
const FOV = .36, demi = Math.tan(FOV / 2);
/* cam : { yaw, pitch, cy, H } (H : hauteur visible en unités). Rend dans la toile commune ; l'image est en bas à gauche. */
function rend(L, cam, w, h, { t = 1.3, squelette = {}, ep = 1, k = 2, bord = 0, graine = 0, vent = [0, 0], car = 0, evase = 0 } = {}) {
  if (!prep()) return null; const { gl, a, b } = G, V = Vol3D.V; grandit(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, G.fb); gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(a.p);
  const d = cam.H / 2 / demi, cx = cam.cx || 0, c = [cx * Math.cos(cam.yaw), cam.cy, -cx * Math.sin(cam.yaw)], oe = [c[0] + Math.sin(cam.yaw) * Math.cos(cam.pitch) * d, c[1] + Math.sin(cam.pitch) * d, c[2] + Math.cos(cam.yaw) * Math.cos(cam.pitch) * d], q = cam.yaw + .6, drap = new Float32Array(64), soude = new Float32Array(64); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
  gl.uniformMatrix4fv(a.u.M, false, V.mul(V.persp(FOV, w / h, 1, 60), V.look(oe, c, [0, 1, 0]))); gl.uniform3fv(a.u.L, norm([Math.sin(q) * .75, .66, Math.cos(q) * .75])); gl.uniform1f(a.u.t, t); gl.uniform2f(a.u.vent, vent[0], vent[1]); gl.uniform1i(a.u.tx, 0); gl.uniform1f(a.u.evase, evase);
  L.forEach((x, i) => { const g = envoie(x), n = Math.min(63, i + 1), O = squelette[x.os || "corps"]; if (O === null) return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.t); gl.bindBuffer(gl.ARRAY_BUFFER, g.b); gl.enableVertexAttribArray(0); [[3, 0], [3, 12], [2, 24]].forEach(([m, o], j) => gl.vertexAttribPointer(j, m, gl.FLOAT, false, 32, o));
    const oc = x.os || "corps", pl = x.pli || (oc === "corps" ? [1.42, .3] : null), O2 = pl && squelette[oc + "2"]; gl.uniformMatrix4fv(a.u.O, false, typeof O === "function" ? O(x) : O || ID); if (O2) gl.uniformMatrix4fv(a.u.O2, false, O2); gl.uniform2fv(a.u.pli, O2 ? pl : [0, 0]); gl.uniform1f(a.u.car, oc === "corps" ? car : 0); gl.uniform4fv(a.u.mou, x.mou || [0, 0, 0, 0]); gl.uniform1f(a.u.id, n); const sd = x.soude ? L.indexOf(x.soude) : -1; soude[n] = sd < 0 ? 0 : Math.min(63, sd + 1); gl.uniform1f(a.u.doux, x.doux || 0); gl.uniform1i(a.u.fx, x.fx || 0); drap[n] = x.drap || (x.doux ? 1 : x.poil ? 2 : 0) /* 2 : pas de trait autour des motifs peints */; gl.drawArrays(gl.TRIANGLES, 0, g.n); });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(b.p); G.tx.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(b.u["ABD"[i]], i); }); gl.uniform2f(b.u.R, G.W, G.H); gl.uniform2f(b.u.W, w, h); gl.uniform1f(b.u.k, k); gl.uniform1f(b.u.ep, ep); gl.uniform1f(b.u.bord, bord); gl.uniform1f(b.u.graine, graine); gl.uniform1fv(b.u.drap, drap); gl.uniform1fv(b.u.soude, soude);
  gl.bindBuffer(gl.ARRAY_BUFFER, G.pl); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0); return gl.isContextLost() ? null : G.cv;
}
/* recopie la dernière image rendue dans une toile 2D */
const pose = (x, w, h, X = 0, Y = 0, W = w, H = h) => { if (G) x.drawImage(G.cv, 0, G.H - h, w, h, X, Y, W, H); };
return { T, Piece, toile, rampe, deg, tr, ton, mel, has, alpha, rvb, sub, add, mul, norm, os, fois, ID, COTES, rend, pose, peint, oublie, prep, get epoque() { return epoque; }, get G() { return G; } };
})();
