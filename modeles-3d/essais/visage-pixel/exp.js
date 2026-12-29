// sort la maille et la peinture de chaque visage, sans navigateur, pour les rendre avec le même moteur que les références
const fs=require('fs'),vm=require('vm'); const h2=n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0'), rvb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)), mel=(a,b,t)=>{const A=rvb(a),B=rvb(b);return '#'+A.map((v,i)=>h2(v+(B[i]-v)*t)).join('')};
class Piece{constructor(t,o){this.t=t;this.f=[]} tri(...a){this.f.push(a);return this}}
const T=(w,h,f)=>{const d=new Array(w*h).fill('#000000'),o={p:(x,y,c)=>{if(c&&x>=0&&y>=0&&x<w&&y<h)d[y*w+x]=c},r:(x,y,a,b,c)=>{for(let j=0;j<b;j++)for(let i=0;i<a;i++)o.p(x+i,y+j,c)},tout:g=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)o.p(i,j,g(i,j))}};f(o);return{w,h,d}};
const g={Encre:{Piece,T,mel,rvb},EncreTete:{at:(x,y,z)=>[x,y,z]}};g.window=g;vm.createContext(g);for(const f of['visages.js','modeles.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),g);
const C=JSON.parse(fs.readFileSync(__dirname+'/couleurs.json')),out={};for(const id in C){const p=g.Visages.tete(g.Visages.MODELES[id],C[id]);out[id]={f:p.f,w:p.t.w,h:p.t.h,d:p.t.d.map(rvb).flat()}}
fs.writeFileSync(__dirname+'/exp.json',JSON.stringify(out));
