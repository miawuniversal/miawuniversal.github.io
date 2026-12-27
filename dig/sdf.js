/* Shared geometry kernel: primitives, CSG ops, timed excavation fronts.
   Mirrors the GLSL in app.js so models can be checked off-GPU. */
(function(root){
const BIG=1e5;
const OP={G:0,V:1,K:2,A:3,X:4,A2:5,KX:6};
function qFrom(yaw,pitch){const sy=Math.sin(yaw/2),cy=Math.cos(yaw/2),sx=Math.sin(pitch/2),cx=Math.cos(pitch/2);return [cy*sx,cx*sy,-sy*sx,cy*cx];}
function qrot(q,v){const x=q[0],y=q[1],z=q[2],w=q[3];
  const cx=y*v[2]-z*v[1]+w*v[0], cy=z*v[0]-x*v[2]+w*v[1], cz=x*v[1]-y*v[0]+w*v[2];
  return [v[0]+2*(y*cz-z*cy), v[1]+2*(z*cx-x*cz), v[2]+2*(x*cy-y*cx)];}
function qinv(q){return [-q[0],-q[1],-q[2],q[3]];}
function norm(v){const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];}
// ---- builders -------------------------------------------------------------
function prim(op,ty,c,h,o){o=o||{};
  const p={op,ty,c,h,w:o.w===undefined?0:o.w,q:qFrom(o.yaw||0,o.pitch||0),rep:o.rep||[1,1,1,1],
    t:o.t||null,mat:o.mat||0,dir:null,ext:0};
  let d=o.dir; if(!d) d=(op===OP.A||op===OP.A2||op===OP.G)?[0,1,0]:[0,0,1];
  p.dir=norm(d);
  const dl=qrot(qinv(p.q),p.dir);
  const hx=(ty===2?h[0]:h[0])+(p.rep[1]-1)/2*p.rep[0], hz=(ty===2?h[0]:h[2])+(p.rep[3]-1)/2*p.rep[2];
  p.ext=Math.abs(dl[0])*hx+Math.abs(dl[1])*h[1]+Math.abs(dl[2])*hz+0.02;
  return p;}
const D2R=Math.PI/180;
const B={
  box:(op,x0,x1,y0,y1,z0,z1,o)=>prim(op,0,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[(x1-x0)/2,(y1-y0)/2,(z1-z0)/2],Object.assign({w:0},o,{w:(o&&o.r)||0})),
  vz:(op,x0,x1,y0,y1,z0,z1,o)=>{const hx=(x1-x0)/2;return prim(op,1,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[hx,(y1-y0)/2,(z1-z0)/2],Object.assign({},o,{w:hx*((o&&o.R)||1)}));},
  vx:(op,x0,x1,y0,y1,z0,z1,o)=>{const hx=(z1-z0)/2;return prim(op,1,[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],[hx,(y1-y0)/2,(x1-x0)/2],Object.assign({},o,{yaw:Math.PI/2,w:hx*((o&&o.R)||1)}));},
  cyl:(op,cx,cz,r,y0,y1,o)=>prim(op,2,[cx,(y0+y1)/2,cz],[r,(y1-y0)/2,r],Object.assign({},o,{w:(o&&o.top!==undefined)?o.top:1})),
  ell:(op,cx,cy,cz,rx,ry,rz,o)=>prim(op,3,[cx,cy,cz],[rx,ry,rz],o),
  // rotated box / vault room: floor centre (cx,y0,cz), width w, length len along heading yaw (deg, from +z toward +x)
  rroom:(op,cx,cz,y0,y1,w,len,yawDeg,o)=>{const hx=w/2;const flat=o&&o.flat;return prim(op,flat?0:1,[cx,(y0+y1)/2,cz],[hx,(y1-y0)/2,len/2],Object.assign({},o,{yaw:yawDeg*D2R,w:flat?((o&&o.r)||0):hx*((o&&o.R)||1)}));},
  // tunnel between two floor points
  tun:(op,p0,p1,w,h,o)=>{const dx=p1[0]-p0[0],dy=p1[1]-p0[1],dz=p1[2]-p0[2];const hl=Math.hypot(dx,dz),len=Math.hypot(hl,dy);
    const yaw=Math.atan2(dx,dz),pitch=-Math.atan2(dy,hl);const flat=o&&o.flat;
    const c=[(p0[0]+p1[0])/2,(p0[1]+p1[1])/2+h/2,(p0[2]+p1[2])/2];
    const P=prim(op,flat?0:1,c,[w/2,h/2,len/2+0.25],Object.assign({dir:[dx,dy,dz]},o,{yaw,pitch,w:flat?0:w/2*((o&&o.R)||1)}));if(Math.abs(dy)>0.3)P.st={p0,p1,w,stair:Math.abs(dy)/Math.max(hl,.01)>=0.39};return P;},
  // slab whose top surface runs from (s0,y0) to (s1,y1) along z (or x), th thick
  slope:(op,a0,a1,s0,y0,s1,y1,th,o)=>{const ax=(o&&o.axis)||'z';const ds=s1-s0,dy=y1-y0,len=Math.hypot(ds,dy);
    const pitch=-Math.atan2(dy,ds);const nx=-dy/len*0, ny=ds/len, ns=-dy/len; // normal (in s,y plane)
    const ms=(s0+s1)/2-ns*th/2, my=(y0+y1)/2-ny*th/2, ma=(a0+a1)/2;
    const c=ax==='z'?[ma,my,ms]:[ms,my,ma];
    return prim(op,0,c,[(a1-a0)/2,th/2,len/2],Object.assign({},o,{yaw:ax==='z'?0:Math.PI/2,pitch,w:0}));},
  raw:prim
};
// ---- evaluation -----------------------------------------------------------
function primD(pr,x,y,z){
  let px=x-pr.c[0],py=y-pr.c[1],pz=z-pr.c[2];const q=pr.q;
  if(q[3]<0.999999){const r=qrot([-q[0],-q[1],-q[2],q[3]],[px,py,pz]);px=r[0];py=r[1];pz=r[2];}
  const rp=pr.rep;
  if(rp[1]>1){const m=(rp[1]-1)/2;let i=Math.round(px/rp[0]+m);i=Math.max(0,Math.min(rp[1]-1,i))-m;px-=rp[0]*i;}
  if(rp[3]>1){const m=(rp[3]-1)/2;let i=Math.round(pz/rp[2]+m);i=Math.max(0,Math.min(rp[3]-1,i))-m;pz-=rp[2]*i;}
  const h=pr.h;
  switch(pr.ty){
    case 0:{const r=pr.w;const qx=Math.abs(px)-h[0]+r,qy=Math.abs(py)-h[1]+r,qz=Math.abs(pz)-h[2]+r;
      return Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-r;}
    case 1:{const qx=Math.abs(px)-h[0],qy=Math.abs(py)-h[1],qz=Math.abs(pz)-h[2];
      const db=Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0);
      const R=pr.w;const yy=Math.max(py-(h[1]-R),0);const dc=Math.hypot(px,yy)-R;return Math.max(db,dc);}
    case 2:{const k=Math.max(0,Math.min(1,(py+h[1])/(2*h[1])));const rr=h[0]*(1+(pr.w-1)*k);
      return Math.max(Math.hypot(px,pz)-rr,Math.abs(py)-h[1]);}
    default:{const k0=Math.hypot(px/h[0],py/h[1],pz/h[2]);const k1=Math.hypot(px/(h[0]*h[0]),py/(h[1]*h[1]),pz/(h[2]*h[2]));
      return k1>1e-9?k0*(k0-1)/k1:-Math.min(h[0],h[1],h[2]);}
  }}
// state for time T: st[i]=0 inactive,1 complete,2 growing ; fr[i]=front offset
function stateAt(P,T,st,fr){const n=P.length;st=st||new Uint8Array(n);fr=fr||new Float32Array(n);
  for(let i=0;i<n;i++){const p=P[i];if(!p.t){st[i]=1;fr[i]=BIG;continue;}
    const g=(T-p.t[0])/Math.max(1e-6,p.t[1]-p.t[0]);
    if(g<=0){st[i]=0;fr[i]=-BIG;}else if(g>=1){st[i]=1;fr[i]=BIG;}else{st[i]=2;const E=p.ext*1.9;fr[i]=-E+2*E*g;}}
  return {st,fr};}
function boxD(x,y,z,c,h){const qx=Math.abs(x-c[0])-h[0],qy=Math.abs(y-c[1])-h[1],qz=Math.abs(z-c[2])-h[2];
  return Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0);}
// returns [dSolid, mat, dCast]
function scene(M,S,x,y,z,fin){
  const P=M.prims;let dG=BIG,dV=BIG,dK=BIG,dA=BIG,dX=BIG,dA2=BIG,dKX=BIG,mA=0,mA2=0,mG=0;
  for(let i=0;i<P.length;i++){const p=P[i];if(!fin&&S.st[i]===0)continue;
    let d=primD(p,x,y,z);
    if(!fin&&S.st[i]===2){const f=(x-p.c[0])*p.dir[0]+(y-p.c[1])*p.dir[1]+(z-p.c[2])*p.dir[2]-S.fr[i];if(f>d)d=f;}
    switch(p.op){case 0:if(d<dG){dG=d;mG=p.mat;}break;case 1:if(d<dV)dV=d;break;case 2:if(d<dK)dK=d;break;
      case 3:if(d<dA){dA=d;mA=p.mat;}break;case 4:if(d<dX)dX=d;break;case 5:if(d<dA2){dA2=d;mA2=p.mat;}break;default:if(d<dKX)dKX=d;}}
  const v=Math.max(dV,-dK);let s=Math.max(dG,-v),m=mG;
  if(dA<s){s=dA;m=mA;}
  const xx=Math.max(dX,-dKX);s=Math.max(s,-xx);
  if(dA2<s){s=dA2;m=mA2;}
  const bd=boxD(x,y,z,M.bc,M.bh);
  const cast=Math.max(Math.max(Math.min(v,xx),Math.min(dG,dA)),bd);
  return [Math.max(s,bd),m,cast];}
function finalize(M){const b=M.block;M.bc=[(b[0]+b[1])/2,(b[2]+b[3])/2,(b[4]+b[5])/2];M.bh=[(b[1]-b[0])/2,(b[3]-b[2])/2,(b[5]-b[4])/2];
  // interest box = bounds of everything that is not terrain
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(const p of M.prims){if(p.op===OP.G)continue;const hx=p.h[0]+(p.rep[1]-1)/2*p.rep[0],hz=(p.ty===2?p.h[0]:p.h[2])+(p.rep[3]-1)/2*p.rep[2];
    for(let k=0;k<8;k++){const v=qrot(p.q,[(k&1?hx:-hx),(k&2?p.h[1]:-p.h[1]),(k&4?hz:-hz)]);
      for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p.c[a]+v[a]);hi[a]=Math.max(hi[a],p.c[a]+v[a]);}}}
  const bl=[b[0],b[2],b[4]],bh=[b[1],b[3],b[5]];
  for(let a=0;a<3;a++){lo[a]=Math.max(lo[a],bl[a]);hi[a]=Math.min(hi[a],bh[a]);}
  M.ilo=lo;M.ihi=hi;
  M.radius=M.radius||0.42*Math.hypot(b[1]-b[0],b[3]-b[2],b[5]-b[4]);
  M.pivot=M.pivot||[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,(lo[2]+hi[2])/2];
  M.target=M.target||M.bc.slice();
  return M;}
// phase helper: weights -> T(i,a,b) gives [t0,t1] ; a,b sub-interval of phase i
function mkT(ws){const tot=ws.reduce((a,b)=>a+b,0);const bd=[0];ws.forEach(w=>bd.push(bd[bd.length-1]+w/tot*0.94));
  const f=(i,a,b)=>{a=a===undefined?0:a;b=b===undefined?1:b;const s=bd[i],e=bd[i+1];return [0.02+s+(e-s)*a,0.02+s+(e-s)*b];};
  f.bounds=bd.map(v=>v+0.02);return f;}
const SDF={BIG,OP,B,qFrom,qrot,qinv,norm,primD,stateAt,scene,boxD,finalize,mkT,D2R};
if(typeof module!=='undefined'&&module.exports)module.exports=SDF;else root.SDF=SDF;
})(typeof window!=='undefined'?window:globalThis);
