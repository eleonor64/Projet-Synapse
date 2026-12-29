// allège un maillage par quadriques (Garland-Heckbert) : qem in.bin out.bin cible
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <queue>
#include <algorithm>
#include <cstdint>
using namespace std; typedef double D; struct V{D x,y,z;};
V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};} V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};} V operator*(V a,D k){return{a.x*k,a.y*k,a.z*k};}
V cr(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};} D dt(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
struct Q{D a[10]={0}; void pl(V n,D d,D w){D p[4]={n.x,n.y,n.z,d};int k=0;for(int i=0;i<4;i++)for(int j=i;j<4;j++)a[k++]+=w*p[i]*p[j];} void ad(const Q&o){for(int i=0;i<10;i++)a[i]+=o.a[i];}
 D e(V v)const{return a[0]*v.x*v.x+2*a[1]*v.x*v.y+2*a[2]*v.x*v.z+2*a[3]*v.x+a[4]*v.y*v.y+2*a[5]*v.y*v.z+2*a[6]*v.y+a[7]*v.z*v.z+2*a[8]*v.z+a[9];}};
struct E{D c;int u,v,su,sv;V p;bool operator<(const E&o)const{return c>o.c;}};
int main(int n,char**A){FILE*f=fopen(A[1],"rb");int32_t nv,nf;if(fread(&nv,4,1,f)!=1||fread(&nf,4,1,f)!=1)return 1;vector<V>P(nv);vector<int32_t>F(nf*3);if(fread(P.data(),24,nv,f)!=(size_t)nv||fread(F.data(),12,nf,f)!=(size_t)nf)return 1;vector<double>W(nv,1.);if(fread(W.data(),8,nv,f)!=(size_t)nv)W.assign(nv,1.);fclose(f);int cible=atoi(A[3]);
 vector<Q>q(nv);vector<vector<int>>T(nv);vector<char>mort(nf,0),vm(nv,0);vector<int>st(nv,0);
 vector<pair<uint64_t,int>>ed;for(int t=0;t<nf;t++){V a=P[F[t*3]],b=P[F[t*3+1]],c=P[F[t*3+2]],N=cr(b-a,c-a);D l=sqrt(dt(N,N));if(l>0){N=N*(1/l);for(int k=0;k<3;k++)q[F[t*3+k]].pl(N,-dt(N,a),l*W[F[t*3+k]]);}for(int k=0;k<3;k++){int u=F[t*3+k],v=F[t*3+(k+1)%3];T[u].push_back(t);ed.push_back({((uint64_t)min(u,v)<<32)|max(u,v),t});}}
 sort(ed.begin(),ed.end());priority_queue<E>H;
 auto met=[&](int u,int v){Q s=q[u];s.ad(q[v]);D*a=s.a;V m=(P[u]+P[v])*.5,b=m;D d=a[0]*(a[4]*a[7]-a[5]*a[5])-a[1]*(a[1]*a[7]-a[5]*a[2])+a[2]*(a[1]*a[5]-a[4]*a[2]);D tr=a[0]+a[4]+a[7];D best=s.e(m);
  if(fabs(d)>1e-6*tr*tr*tr){D r0=-a[3],r1=-a[6],r2=-a[8];V o={(r0*(a[4]*a[7]-a[5]*a[5])-a[1]*(r1*a[7]-a[5]*r2)+a[2]*(r1*a[5]-a[4]*r2))/d,(a[0]*(r1*a[7]-a[5]*r2)-r0*(a[1]*a[7]-a[5]*a[2])+a[2]*(a[1]*r2-r1*a[2]))/d,(a[0]*(a[4]*r2-r1*a[5])-a[1]*(a[1]*r2-r1*a[2])+r0*(a[1]*a[5]-a[4]*a[2]))/d};V w=o-m,L=P[u]-P[v];if(dt(w,w)<4*dt(L,L)&&s.e(o)<best){b=o;best=s.e(o);}}
  for(V c:{P[u],P[v]})if(s.e(c)<best){best=s.e(c);b=c;} V L=P[u]-P[v];H.push({max(best,0.)+1e-9*dt(L,L)*tr,u,v,st[u],st[v],b});};
 for(size_t i=0;i<ed.size();){size_t j=i;while(j<ed.size()&&ed[j].first==ed[i].first)j++;int u=ed[i].first>>32,v=(int)(ed[i].first&0xffffffff);if(j-i==1){int t=ed[i].second;V a=P[F[t*3]],N=cr(P[F[t*3+1]]-a,P[F[t*3+2]]-a),d=P[v]-P[u],m=cr(N,d);D l=sqrt(dt(m,m));if(l>0){m=m*(1/l);D w=dt(d,d)*20;q[u].pl(m,-dt(m,P[u]),w);q[v].pl(m,-dt(m,P[u]),w);}}i=j;}
 for(size_t i=0;i<ed.size();i++)if(!i||ed[i].first!=ed[i-1].first)met(ed[i].first>>32,(int)(ed[i].first&0xffffffff));
 int viv=nf;vector<int>vu,vv;while(viv>cible&&!H.empty()){E e=H.top();H.pop();int u=e.u,v=e.v;if(vm[u]||vm[v]||st[u]!=e.su||st[v]!=e.sv)continue;
  auto vois=[&](int a,vector<int>&o){o.clear();for(int t:T[a])if(!mort[t])for(int k=0;k<3;k++)if(F[t*3+k]!=a)o.push_back(F[t*3+k]);sort(o.begin(),o.end());o.erase(unique(o.begin(),o.end()),o.end());};
  vois(u,vu);vois(v,vv);int com=0;for(int a:vu)if(binary_search(vv.begin(),vv.end(),a))com++;if(com>2)continue;bool ok=true;
  for(int s=0;s<2&&ok;s++){int a=s?v:u,b=s?u:v;for(int t:T[a]){if(mort[t])continue;int*g=&F[t*3];if(g[0]==b||g[1]==b||g[2]==b)continue;V c[3],d[3];for(int k=0;k<3;k++){c[k]=P[g[k]];d[k]=g[k]==a?e.p:c[k];}V n0=cr(c[1]-c[0],c[2]-c[0]),n1=cr(d[1]-d[0],d[2]-d[0]);D l0=sqrt(dt(n0,n0)),l1=sqrt(dt(n1,n1));if(l1<1e-14||dt(n0,n1)<.25*l0*l1){ok=false;break;}}}
  if(!ok)continue;P[u]=e.p;q[u].ad(q[v]);vm[v]=1;st[u]++;for(int t:T[v]){if(mort[t])continue;int*g=&F[t*3];if(g[0]==u||g[1]==u||g[2]==u){mort[t]=1;viv--;}else{for(int k=0;k<3;k++)if(g[k]==v)g[k]=u;T[u].push_back(t);}}T[v].clear();
  auto&X=T[u];X.erase(remove_if(X.begin(),X.end(),[&](int t){return mort[t];}),X.end());vois(u,vu);for(int a:vu)met(min(a,u),max(a,u));}
 vector<int>id(nv,-1);int m=0;for(int t=0;t<nf;t++)if(!mort[t])for(int k=0;k<3;k++)if(id[F[t*3+k]]<0)id[F[t*3+k]]=m++;vector<V>O(m);for(int i=0;i<nv;i++)if(id[i]>=0)O[id[i]]=P[i];
 f=fopen(A[2],"wb");fwrite(&m,4,1,f);fwrite(&viv,4,1,f);fwrite(O.data(),24,m,f);for(int t=0;t<nf;t++)if(!mort[t]){int32_t g[3]={id[F[t*3]],id[F[t*3+1]],id[F[t*3+2]]};fwrite(g,4,3,f);}fclose(f);printf("%s %d -> %d\n",A[2],nf,viv);}
