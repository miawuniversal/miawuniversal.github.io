(function(){
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s),PI=Math.PI;
const PCOL=i=>`hsl(${(i*137.5+20)%360} 55% 78%)`;
const P={agents:26,tiers:4,wall:1.2,wallIn:0.6,stair:9,room:4.75,rooms:6,levels:2,sinu:0.45,seed:7,vary:0.5,hybrid:0.25,cluster:0.3,explore:0.4,grow:2};
const DEF=[['wall','▮','Wall between neighbours',0.6,3,0.1,'m'],['wallIn','▯','Wall between rooms',0.2,2,0.1,'m'],['stair','⟋','Entry length',3,18,0.5,'m'],['room','▢','Largest room',2.5,8,0.25,'m'],['rooms','⊞','Rooms in the rule',1,12,1,''],['levels','⇣','Levels',1,3,1,''],['sinu','∿','Sinuosity',0,1,0.05,'']];
const RUN=[['agents','◉','Agents',4,60,1,''],['tiers','≋','Entry terraces',1,5,1,''],['vary','≈','Variation of the type',0,1,0.05,''],['hybrid','×','Hybrids',0,1,0.05,''],['cluster','⁂','Clustering',-1,1,0.05,''],['explore','?','Exploration',0,1,0.05,''],['grow','+','Growth after the rule',0,8,1,''],['seed','⁑','Seed',1,99,1,'']];
// ---------- the catalogue: code, name, place, rule set, formality (0 hand-dug .. 1 ruled), footprint class ----------
const TY=[['S01','Great Chaitya, Karla','India','karla',.9,2],['S02','Ajanta, Cave 1','India','ajanta',.92,2],['S03','Elephanta, Cave 1','India','elephanta',.92,2],['S04','Type 1 · in depth','Spain · Jové','fondo',.3,1],['S05','Type 3 · cross','Spain · Jové','cruz',.3,1],['S06','Type 4 · mixed','Spain · Jové','mixta',.2,1],['S07','Aguilar de Campos','Spain','aguilar',.2,1],
 ['C01','Sassi di Matera','Italy','matera',.25,1],['C02','Shibam','Yemen','shibam',.2,1],['C03','Type 2 · in line','Spain · Jové','linea',.3,1],['C04','Belerda, two levels','Spain','belerda',.1,1],
 ['P01','Yaodong sunken court','China','yaodong',.85,2],['P02','Matmata pit dwelling','Tunisia','matmata',.1,2],
 ['D01','Derinkuyu','Türkiye','derinkuyu',-.3,1.5],['D02','Longyou chamber','China','longyou',.6,2],['D03','Bell caves','Bet Guvrin','bell',-.2,1.5],['D04','Bodega 276, Baltanás','Spain','b276',0,1],['D05','Bodega 343, Baltanás','Spain','b343',0,1],
 ['M01','Kailasa, Ellora','India','kailasa',.92,3],['M02','Bete Giyorgis','Ethiopia','giyorgis',.95,2.5]].map((t,i)=>({i,code:t[0],name:t[1],place:t[2],g:t[3],formal:t[4],fp:t[5],L:t[0][0]}));
const IDS={"karla": "karla", "elephanta": "elephanta", "fondo": "tipo-fondo", "cruz": "tipo-cruz", "mixta": "tipo-mixta", "aguilar": "aguilar", "shibam": "shibam", "linea": "tipo-linea", "belerda": "belerda", "yaodong": "yaodong", "matmata": "matmata", "derinkuyu": "derinkuyu", "longyou": "longyou", "b276": "bodega-276", "b343": "bodega-343", "kailasa": "kailasa", "giyorgis": "giyorgis", "ajanta": "ajanta", "bell": "bellcaves", "matera": "matera"},RULES={"karla": "Level adit → veranda → one long apsidal nave with two rows of pillars; cells off the veranda", "elephanta": "Wide portico → square pillared hall → shrine cells on the axes, open courts at the sides", "fondo": "Short adit → rooms strung one behind another, into the depth of the hill", "cruz": "Adit → central room → a room to each side and one behind, then again", "mixta": "Adit → first room → further rooms off any free wall", "aguilar": "Open forecourt cut into the slope → a cross of rooms behind it, chimney over the kitchen", "shibam": "Rooms in a line along the cliff, then a stair up and a second line above", "linea": "Adit → first room → rooms added left and right, parallel to the façade", "belerda": "Cluster of rooms at the ravine wall → internal stair up → second cluster above", "yaodong": "Ramp down → rectangular court dug from above → three caves north, long caves east and west, two small ones south", "matmata": "Tunnel from the hillside → round court dug from above → rooms radially, stores on an upper ring", "derinkuyu": "A winding passage that feels its way → chambers packed against it on both sides → a branch, and a shaft", "longyou": "Steep stair → one great chamber dug downward, pillars left standing, niches in the walls", "b276": "Stair down the slope → cask nave → press room with its unloading shaft and vat → second nave", "b343": "Stair → nave → rooms wherever the rock is free → a second stair to a lower level", "kailasa": "Trench cut down round a block → hall carved inside the block → galleries and cells in the court walls", "giyorgis": "Sloping trench → square trench round a monolith → hall inside it, cells in the outer walls", "ajanta": "Scarp → verandah → square hall with a ring of pillars → identical cells on three sides, shrine on the axis", "bell": "Narrow shaft through the crust → a chamber widening downward → the next bell beside it, until they break into each other", "matera": "Deep room into the rock → stall at the side, niche at the back, cistern under the floor → steps up, and the same again on the next terrace"};TY.forEach(T=>{T.id=IDS[T.g];T.rule=RULES[T.g];});
window.AGX={TY,PCOL,rule:id=>{const T=TY.find(t=>t.id===id);return T?T.rule:'';},tint:i=>{const h=((i*137.5+20)%360)/360,s=.55,l=.78,q=l+s-l*s,p=2*l-q,f=t=>{t=(t%1+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};return [f(h+1/3),f(h),f(h-1/3)];}};
const STRAT={S:'Into the slope',C:'In a cliff face',P:'Sunken court',D:'Downward',M:'Monolith, top-down',K:'Cast, then hollowed'};
const FAMC={S:'#f5cb97',C:'#f3a3ab',P:'#8ddfd0',D:'#b5e2a3',M:'#a9a1e6',K:'#f2e28a'};
const TERR={S:[5,10,.12],C:[9,2.5,.1],P:[6,7,.03],D:[4.5,7,.06],M:[10,9,.05],K:[2.2,6,.02]};
const TIER=['#f3a3ab','#f5cb97','#b5e2a3','#8ddfd0','#a9a1e6'];
// room types: letter, name, length factor, width factor, height, roundness, colour
const KIND={sisa:['S','Sisa · nave',1.75,0.72,2.7,0.25,'#b5e2a3'],lagar:['L','Lagar · press',1.15,1.15,3.2,1,'#f3a3ab'],pozal:['P','Pozal · vat, bell',0.6,0.6,2.2,1,'#a9a1e6'],cocina:['C','Cocina · kitchen',0.8,0.72,2.3,0.5,'#f5cb97'],room:['R','Room · sala',1.1,0.9,2.5,0.35,'#8ddfd0'],nicho:['N','Nicho · niche',0.42,0.5,1.7,0.7,'#dcdcd6'],hall:['H','Pillared hall',2.2,2,4.2,0.05,'#f2e28a'],cell:['K','Cella · cell',0.7,0.7,2.4,0.1,'#9cc9ee'],court:['O','Open court',2.4,2.4,5,0.1,'#f7f1dc'],trench:['T','Trench',1,1,6,0,'#e3d8c8']};
const hue=i=>`hsl(${(i*137.5+20)%360} 52% 76%)`;
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash(x,y,s){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,2147483647);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;}
function vn(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
let seedT=1;
// ---------- worlds: one hill shared by many agents, or a small piece of ground for one ----------
function World(T){const w={T,hill:!T,W:T?64:150,H:T?64:90,els:[],agents:[],segs:[]};const s=seedT*131+(T?T.i*17:0);
  if(!T)w.hgt=(x,y)=>{const wx=x+8*(vn(x/40,y/40,s+5)-.5),wy=y+8*(vn(x/40+9,y/40,s+6)-.5);const dx=(wx-75)/75,dy=(wy-90*.42)/(90*.6);return 22*Math.exp(-(dx*dx+dy*dy)*1.7)+3*(vn(x/26,y/26,s)-.5)+1.2*(vn(x/10,y/10,s+1)-.5);};
  else{const q=TERR[T.L];w.hgt=(x,y)=>{const d=54-y+5*(vn(x/22,y/30,s+3)-.5);return 4+q[0]*(1-Math.exp(-Math.max(d,-3)/q[1]))+q[2]*d+1.3*(vn(x/24,y/24,s)-.5)+.5*(vn(x/8,y/8,s+1)-.5);};}
  const c=w.hill?1.5:2,nx=Math.floor(w.W/c),ny=Math.floor(w.H/c),g=[];let lo=1e9,hi=-1e9;for(let j=0;j<=ny;j++){g[j]=[];for(let i=0;i<=nx;i++){const h=g[j][i]=w.hgt(i*c,j*c);lo=Math.min(lo,h);hi=Math.max(hi,h);}}w.lo=lo;w.hi=hi;
  for(let lv=Math.ceil(lo);lv<=hi;lv++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=g[j][i],b=g[j][i+1],d=g[j+1][i+1],e=g[j+1][i],p=[];
    const cr=(v1,v2,x1,y1,x2,y2)=>{if((v1<lv)!==(v2<lv)){const t=(lv-v1)/(v2-v1);p.push([(x1+(x2-x1)*t)*c,(y1+(y2-y1)*t)*c]);}};
    cr(a,b,i,j,i+1,j);cr(b,d,i+1,j,i+1,j+1);cr(d,e,i+1,j+1,i,j+1);cr(e,a,i,j+1,i,j);if(p.length>=2)w.segs.push([p[0][0],p[0][1],p[1][0],p[1][1],lv]);if(p.length===4)w.segs.push([p[2][0],p[2][1],p[3][0],p[3][1],lv]);}
  return w;}
// ---------- geometry ----------
function rect(e){const c=Math.cos(e.dir),s=Math.sin(e.dir);return {cx:e.x+c*e.len/2,cy:e.y+s*e.len/2,ux:c,uy:s,hl:e.len/2,hw:e.w/2};}
function sat(a,b,inf){const ax=[[a.ux,a.uy],[-a.uy,a.ux],[b.ux,b.uy],[-b.uy,b.ux]],dx=b.cx-a.cx,dy=b.cy-a.cy;
  for(const [x,y] of ax){const ra=a.hl*Math.abs(a.ux*x+a.uy*y)+a.hw*Math.abs(-a.uy*x+a.ux*y),rb=b.hl*Math.abs(b.ux*x+b.uy*y)+b.hw*Math.abs(-b.uy*x+b.ux*y);if(Math.abs(dx*x+dy*y)>ra+rb+inf)return false;}return true;}
// what has been dug leaves a trace in a coarse field; agents sense it when choosing where to go next
function fieldNew(w){w.fc=3;w.fx=Math.ceil(w.W/3);w.fy=Math.ceil(w.H/3);w.F=new Float32Array(w.fx*w.fy);}
function put(w,e){w.els.push(e);if(!w.F)return e;const r=rect(e),amt=Math.min(2.5,e.len*e.w/12),R=9,c=w.fc;
  for(let j=Math.max(0,Math.floor((r.cy-R)/c));j<=Math.min(w.fy-1,Math.floor((r.cy+R)/c));j++)for(let i=Math.max(0,Math.floor((r.cx-R)/c));i<=Math.min(w.fx-1,Math.floor((r.cx+R)/c));i++){const d=Math.hypot((i+.5)*c-r.cx,(j+.5)*c-r.cy);if(d<R)w.F[j*w.fx+i]+=amt*(1-d/R)*(1-d/R);}return e;}
const sense=(w,x,y)=>w.F?Math.tanh(w.F[Math.min(w.fy-1,Math.max(0,Math.floor(y/w.fc)))*w.fx+Math.min(w.fx-1,Math.max(0,Math.floor(x/w.fc)))]/4):0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fin=e=>{e.zb=Math.min(e.z0,e.z1);e.zt=Math.max(e.z0,e.z1)+e.h;return e;};
// clear of every other excavation in plan: a wall of rock is always left between two voids
function clear(w,c,ag,skip){const rc=rect(c);if(rc.cx<3||rc.cy<3||rc.cx>w.W-3||rc.cy>w.H-3)return false;
  for(const o of w.els){if(skip&&skip.includes(o))continue;const own=o.ag===ag,m=own?P.wallIn*0.85:P.wall;if(sat(rc,rect(o),m+P.sinu*(own?0.25:0.5)))return false;}return true;}
function mk(a,t,o){return Object.assign({t,A:a,ag:a.id,tier:a.tier,ti:a.T.i,L:a.T.L,formal:a.g.formal,seed:a.w.rng(),grow:'fwd',prog:0},o);}
// point on the edge of an element, at an angle from its axis (0 = far end, ±90° = the sides), shifted t along that wall
function attach(p,ang,t){const r=rect(p),c=Math.cos(ang),s=Math.sin(ang);let k;if((p.round||0)>.8&&p.t==='room')k=1/Math.hypot(c/r.hl,s/r.hw);else k=Math.min(Math.abs(c)>1e-6?r.hl/Math.abs(c):1e9,Math.abs(s)>1e-6?r.hw/Math.abs(s):1e9);
  let lx=c*k,ly=s*k;if(t){if(Math.abs(s)>Math.abs(c))lx+=t*r.hl;else ly+=t*r.hw;}return [r.cx+r.ux*lx-r.uy*ly,r.cy+r.uy*lx+r.ux*ly];}
// a passage or stair; it steers by what it senses (rock overhead, traces of others) and turns aside if blocked
function pass(a,x,y,z,dir,L,drop,o){o=o||{};const w=a.w;let ks=[0,1,-1,2,-2,3,-3].map(k=>k*0.22);
  if(o.steer){const c=[-2,-1,0,1,2].map(k=>{const d=dir+k*0.2,ex=x+Math.cos(d)*L*2,ey=y+Math.sin(d)*L*2;return {d:k*0.2,s:0.5*Math.min(1,(w.hgt(ex,ey)-z)/8)+P.cluster*sense(w,ex,ey)+P.explore*w.rng()*0.8-Math.abs(k)*0.1*(1-P.sinu*0.6)};}).sort((p,q)=>q.s-p.s).map(q=>q.d);ks=c.concat([0.66,-0.66]);}
  for(const k of ks){const d=dir+k;const e=mk(a,drop?'stair':'pass',{x,y,dir:d,len:L,w:o.w||1.3,z0:z,z1:z-drop,h:o.h||2.1});
    const ex=x+Math.cos(d)*L,ey=y+Math.sin(d)*L,hs=w.hgt(ex,ey);if(o.open){e.open=true;e.h=Math.max(1.5,hs-e.z1);}else if(!o.entry&&hs-(Math.max(e.z0,e.z1)+e.h)<P.wall*0.6)continue;
    fin(e);if(clear(w,e,a.id,o.skip))return put(w,e);}return null;}
function passFrom(a,p,ang,L,drop,o){const q=attach(p,ang,0);return pass(a,q[0],q[1],p.z1,p.dir+ang,L,drop,Object.assign({skip:[p]},o));}
function shaft(a,rm,real){const w=a.w,r=rect(rm);real=real||rm;for(let tr=0;tr<6;tr++){const u=(w.rng()-.5)*rm.len*0.5,v=(w.rng()-.5)*rm.w*0.5,x=r.cx+r.ux*u-r.uy*v,y=r.cy+r.uy*u+r.ux*v;
    const e=mk(a,'shaft',{x:x-0.35,y,dir:0,len:0.7,w:0.7,z0:rm.zt,z1:rm.zt,h:w.hgt(x,y)+0.9-rm.zt,grow:'up',kind:rm.kind==='lagar'?'descargadero':rm.kind==='cocina'?'humero':rm.kind==='hall'?'lucernario':'zarcera'});if(e.h<0.3)e.h=0.3;fin(e);if(clear(w,e,a.id,[real])){w.els.push(e);return e;}}return null;}
// a room off a parent element, through a neck as long as the wall between rooms. Several sites are sensed and the best one taken;
// the room then starts small and swells until it reaches its size or meets someone else's wall. Returns the pieces to dig, in order.
function room(a,p,sp){const w=a.w,K=KIND[sp.kind],g=a.g,F=1-Math.max(0,g.formal),wild=1+Math.max(0,-g.formal),free=sp.ang==null,want=sp.exact||g.formal>0.6?1:free?4:2;let best=null,found=0;
  for(let tr=0;tr<(sp.tries||8);tr++){const sh=Math.pow(0.88,tr>>1);let ang=sp.ang;if(free)ang=g.formal<0?(w.rng()-.5)*2*PI*0.8:[0,1,-1][Math.floor(w.rng()*3)]*PI/2;else if(tr%2&&sp.flip!==false)ang=-ang;
    const side=Math.abs(Math.sin(ang))>0.5,t=sp.t!=null?sp.t:(side&&(p.round||0)<=.8?(w.rng()-.5)*1.2:0),q=attach(p,ang,t);
    const d=p.dir+ang+((w.rng()-.5)*(0.05+0.28*P.sinu)*wild+(sp.exact?0:g.turn))*F,nl=sp.neck!=null?sp.neck:P.wallIn+0.15,z=p.z1+(sp.dz||0),ex=sp.exact;
    const big=sp.kind==='hall'||sp.kind==='court',u=ex?1:(big?0.72+0.28*w.rng():0.38+0.62*Math.pow(w.rng(),1.25))*Math.min(1,g.size);
    const L=P.room*(sp.lf||K[2])*sh*u*(ex?1:g.elong)*(0.9+w.rng()*0.1*F),B=P.room*(sp.wf||K[3])*sh*u*(ex?1:1/g.elong)*(0.9+w.rng()*0.1*F);
    const rm=mk(a,'room',{kind:sp.kind,x:q[0]+Math.cos(d)*nl,y:q[1]+Math.sin(d)*nl,dir:d,len:L,w:B,z0:z,z1:z,h:sp.h||K[4],round:clamp((sp.round!=null?sp.round:K[5])+(ex?0:g.round),0,1),cols:sp.cols,wob:(sp.wob||1)*g.wob,open:!!sp.open,grow:sp.open||sp.down?'down':'fwd'});
    const r=rect(rm),hs=w.hgt(r.cx,r.cy);
    if(sp.open){rm.h=hs-z;if(rm.h<2)continue;}else if(!sp.nocover){let ok=false;for(let k=0;k<5;k++){if(hs-(z+rm.h)>=P.wall*0.6){ok=true;break;}rm.h*=0.84;if(rm.h<1.8)break;}if(!ok)continue;}
    fin(rm);if(!clear(w,rm,a.id,[p].concat(sp.skip||[])))continue;
    const sc=0.5*Math.min(1,Math.max(0,hs-rm.zt)/6)+P.cluster*sense(w,r.cx,r.cy)+P.explore*w.rng()-tr*0.03;if(!best||sc>best.sc)best={sc,rm,q,d,nl,B,z};if(++found>=want)break;}
  if(!best)return null;const {rm,q,d,nl,B,z}=best,out=[];let nk=null;
  if(nl>0.05){nk=mk(a,'pass',{neck:1,x:q[0]-Math.cos(d)*0.3,y:q[1]-Math.sin(d)*0.3,dir:d,len:nl+0.6,w:Math.min(sp.nw||1.0,B*0.8),z0:z,z1:z,h:Math.min(1.9,rm.h)});fin(nk);w.els.push(nk);out.push(nk);}
  put(w,rm);out.push(rm);out.rm=rm;a.rooms++;a.list.push(rm);
  if(rm.grow==='fwd'){rm.Lt=rm.len;rm.Wt=rm.w;rm.len*=0.35;rm.w*=0.45;rm.infl=1;rm.skip=[p,rm].concat(nk?[nk]:[],sp.skip||[]);}
  // ventilation is not a parameter: a shaft over every press room and kitchen, and otherwise every fourth room
  if(!sp.open&&!sp.nocover&&sp.kind!=='nicho'){const need=sp.kind==='lagar'||sp.kind==='cocina';if(need||++a.sv>=4){const full=Object.assign({},rm,{len:rm.Lt||rm.len,w:rm.Wt||rm.w}),s=shaft(a,full,rm);if(s){out.push(s);if(rm.skip)rm.skip.push(s);if(!need)a.sv=0;}}}
  return out;}
// a trench cut down all round a block of rock, which is left standing: the monolith
function ring(a,p,Lr,Wr,wt){for(const k of [1,.85,.72]){const r=ring1(a,p,Lr*k,Wr*k,wt*Math.max(k,.85));if(r){r.k=k;r.L=Lr*k;r.W=Wr*k;r.wt=wt*Math.max(k,.85);return r;}}return null;}
function ring1(a,p,Lr,Wr,wt){const w=a.w,c=Math.cos(p.dir),s=Math.sin(p.dir),ex=p.x+c*p.len,ey=p.y+s*p.len,z=p.z1;
  const m=(al,lat,len,wd)=>{const e=mk(a,'room',{kind:'trench',x:ex+c*al-s*lat,y:ey+s*al+c*lat,dir:p.dir,len,w:wd,z0:z,z1:z,round:0,open:true,grow:'down'});const r=rect(e);e.h=w.hgt(r.cx,r.cy)-z;return fin(e);};
  const ps=[m(0,0,wt,Wr),m(wt,-(Wr-wt)/2,Lr-2*wt,wt),m(wt,(Wr-wt)/2,Lr-2*wt,wt),m(Lr-wt,0,wt,Wr)];if(ps.some(e=>e.h<2.2||!clear(w,e,a.id,[p])))return null;ps.forEach(e=>{put(w,e);a.list.push(e);});return ps;}
// ---------- the typologies as digging rules ----------
// the entry is driven in until there is enough rock overhead for a room; hand-dug types feel their way in, piece by piece
function* ent(a,f,df,o){o=o||{};const w=a.w;let L=Math.max(1.5,P.stair*f);if(!o.short)for(;L<P.stair*f*2.5+12;L+=1){const hs=w.hgt(a.x+Math.cos(a.dir)*(L+1.5),a.y+Math.sin(a.dir)*(L+1.5));if(hs-(a.z-L*df+2.6)>=P.wall*0.6)break;}
  const worm=a.g.formal<-0.1&&!o.short&&!o.open,n=worm?Math.max(1,Math.round(L/2.8)):1,sl=L/n;let x=a.x,y=a.y,z=a.z,dir=a.dir,prev=null;
  for(let i=0;i<n;i++){const e=pass(a,x,y,z,dir,sl+(i<n-1?0.3:0),sl*df,Object.assign({entry:true,steer:worm&&i>0,skip:prev?[prev]:null},o));if(!e)break;if(i<n-1){e.z1=z-sl*df*(e.len/sl);fin(e);}yield e;prev=e;x=e.x+Math.cos(e.dir)*sl;y=e.y+Math.sin(e.dir)*sl;z=z-sl*df;dir=e.dir;}
  return prev;}
// when the rule is exhausted the agent keeps budding rooms wherever it senses good rock
function* bud(a){const w=a.w;let n=a.g.extra,fail=0;const ks=['room','sisa','nicho','room','cell'];while(n>0&&fail<4){const rs=a.list.filter(e=>e.kind!=='nicho'&&e.kind!=='pozal'&&!e.infl&&e.prog>=1);if(!rs.length)return;
    const r=room(a,rs[Math.floor(w.rng()*rs.length)],{kind:ks[Math.floor(w.rng()*5)],tries:6});if(!r){fail++;continue;}yield* r;n--;}}
function* cross(a,p,n){let first=true;while(n>0){const r=room(a,p,{kind:'room',ang:0,lf:1.25,wf:1});if(!r)break;yield* r;n--;const c=r.rm;for(const s of [-1,1]){if(n<=0)break;const q=room(a,c,{kind:first&&s<0?'cocina':'room',ang:s*PI/2,t:0,lf:1,wf:0.85,flip:false});if(q){yield* q;n--;}}first=false;p=c;}}
function* line(a,p,n,z){const r=room(a,p,{kind:'room',ang:0,lf:1.2,wf:0.9});if(!r)return null;yield* r;const c=r.rm;let Lw=c,Rw=c;
  for(let i=1;i<n;i++){const left=i%2===1,par=left?Lw:Rw,first=par===c;const q=room(a,par,{kind:i===1&&!z?'cocina':i%3===0?'sisa':'room',ang:first?(left?-1:1)*PI/2:0,t:0,lf:1.1,wf:0.95,flip:false});if(!q)continue;yield* q;if(left)Lw=q.rm;else Rw=q.rm;}return c;}
function* around(a,hub,n,ks,sp){const R=()=>a.w.rng();for(let i=0;i<n;i++){const k=ks[i%ks.length];const r=room(a,hub,Object.assign({kind:k,ang:(R()-.5)*2*PI*0.8,flip:false,tries:6},sp||{}));if(r)yield* r;}}
const G={
 fondo:function*(a){let p=yield* ent(a,.35,0);if(!p)return;const ks=['room','cocina','room','room','sisa','nicho'];for(let i=0;i<a.n;i++){const r=room(a,p,{kind:ks[i%6],ang:0,lf:ks[i%6]==='nicho'?.5:1.15,wf:ks[i%6]==='nicho'?.5:.9,flip:false});if(!r)break;yield* r;p=r.rm;}},
 linea:function*(a){const p=yield* ent(a,.3,0);if(p)yield* line(a,p,a.n);},
 cruz:function*(a){const p=yield* ent(a,.3,0);if(p)yield* cross(a,p,a.n);},
 mixta:function*(a){const p=yield* ent(a,.3,0);if(!p)return;const R=()=>a.w.rng(),rs=[];const r=room(a,p,{kind:'room',ang:0,lf:1.2,wf:1});if(!r)return;yield* r;rs.push(r.rm);const ks=['cocina','room','sisa','room','nicho','room'];
   for(let i=1;i<a.n;i++){const k=ks[(i-1)%6],q=room(a,rs[Math.floor(R()*rs.length)],{kind:k,lf:k==='nicho'?.5:.8+R()*.6,wf:k==='nicho'?.5:.7+R()*.4});if(q){yield* q;if(k!=='nicho')rs.push(q.rm);}}},
 aguilar:function*(a){let p=yield* ent(a,.3,0);if(!p)return;const ct=room(a,p,{kind:'court',ang:0,lf:.9,wf:1.5,open:true,neck:0,round:.1,flip:false});if(ct){yield* ct;p=ct.rm;}yield* cross(a,p,a.n);},
 belerda:function*(a){const p=yield* ent(a,.25,0);if(!p)return;const lv=Math.max(2,a.lv),per=Math.max(1,Math.ceil(a.n/lv));let from=p,up=0;
   for(let l=0;l<lv;l++){const r=room(a,from,{kind:'room',ang:0,lf:1.2,wf:1});if(!r)break;yield* r;const s=r.rm;yield* around(a,s,per-1,l?['room','sisa','nicho']:['cocina','room','nicho'],{ang:null,flip:true});
     if(l<lv-1){let st=null;for(const g of [PI/2,-PI/2,0]){st=passFrom(a,s,g,P.stair*.4,-(s.h+P.wallIn+.5));if(st)break;}if(!st)break;yield st;from=st;}}},
 shibam:function*(a){const p=yield* ent(a,.25,0);if(!p)return;const lv=Math.max(2,a.lv),per=Math.max(1,Math.ceil(a.n/lv));let from=p;
   for(let l=0;l<lv;l++){const c=yield* line(a,from,per,l);if(!c||l===lv-1)break;const st=passFrom(a,c,0,P.stair*.4,-(c.h+P.wallIn+.5));if(!st)break;yield st;from=st;}},
 b276:function*(a){const p=yield* ent(a,1,.5);if(!p)return;const s1=room(a,p,{kind:'sisa',ang:0});if(!s1)return;yield* s1;let n=a.n-1;const lg=n>0&&room(a,s1.rm,{kind:'lagar'});if(lg){yield* lg;n--;const pz=n>0&&room(a,lg.rm,{kind:'pozal'});if(pz){yield* pz;n--;}}
   let end=s1.rm,i=0;while(n-->0){const nave=i++%2===0;const r=room(a,end,nave?{kind:'sisa',ang:0}:{kind:'nicho'});if(r){yield* r;if(nave)end=r.rm;}}},
 b343:function*(a){let after=yield* ent(a,1,.5);if(!after)return;const R=()=>a.w.rng(),quota=Math.ceil(a.n/a.lv);let lv=1,on=0,rs=[],all=[],fail=0;const has=k=>all.some(e=>e.kind===k);
   while(a.rooms<a.n&&fail<8){if(on>=quota&&lv<a.lv&&rs.length){const st=passFrom(a,rs[Math.floor(R()*rs.length)],[0,PI/2,-PI/2][Math.floor(R()*3)],P.stair*.6,P.stair*.3);if(st){yield st;lv++;on=0;rs=[];after=st;continue;}lv=a.lv;}
     let k=after?'sisa':!has('lagar')&&a.n>=3?'lagar':has('lagar')&&!has('pozal')?'pozal':!has('cocina')&&a.n>=5?'cocina':['sisa','nicho','room','sisa','nicho'][Math.floor(R()*5)];
     let par=after||rs[Math.floor(R()*rs.length)];if(!after&&k==='pozal'){const l=rs.filter(e=>e.kind==='lagar');if(l.length)par=l[0];else k='nicho';}if(!par)break;
     const r=room(a,par,{kind:k,ang:after||(par.kind==='sisa'&&k==='sisa'&&R()<.5)?0:null});if(!r){fail++;if(after&&fail>3)break;continue;}yield* r;after=null;on++;if(k!=='nicho'&&k!=='pozal')rs.push(r.rm);all.push(r.rm);}},
 matmata:function*(a){const p=yield* ent(a,.8,.15);if(!p)return;const ct=room(a,p,{kind:'court',ang:0,lf:2.3,wf:2.3,round:1,open:true,neck:0,flip:false});if(!ct)return;yield* ct;const c=ct.rm,lv=Math.min(2,a.lv),per=Math.ceil(a.n/lv);
   for(let l=0;l<lv;l++)for(let i=0;i<per;i++){const ang=(-148+296*(i+.5+(l?.5:0))/(per+(l?1:0)))*PI/180;const r=room(a,c,{kind:l?'sisa':i===0?'cocina':'room',ang,lf:l?.9:1.25,wf:.75,round:.6,dz:l*(2.5+P.wallIn+.4),flip:false,tries:4});if(r)yield* r;}},
 yaodong:function*(a){const p=yield* ent(a,.9,.32);if(!p)return;const ct=room(a,p,{kind:'court',ang:0,lf:3.1,wf:2.5,round:0,open:true,neck:0,flip:false});if(!ct)return;yield* ct;
   const sl=[[0,0,1.7,'room'],[PI/2,0,2.9,'room'],[-PI/2,0,2.4,'cocina'],[0,-.72,1.7,'room'],[0,.72,1.7,'room'],[PI/2,.62,3.0,'room'],[-PI/2,.62,2.0,'room'],[PI/2,-.62,2.6,'sisa'],[-PI/2,-.62,1.6,'nicho'],[PI,.55,.8,'nicho'],[PI,-.1,.8,'nicho']];
   for(let i=0;i<Math.min(a.n+3,sl.length);i++){const r=room(a,ct.rm,{kind:sl[i][3],ang:sl[i][0],t:sl[i][1],lf:sl[i][2],wf:.66,round:.45,flip:false,tries:3});if(r)yield* r;}},
 derinkuyu:function*(a){let p=yield* ent(a,.5,.5);if(!p)return;const R=()=>a.w.rng(),ks=['room','sisa','cocina','room','cell','nicho'],spine=[p];let n=a.n+5,k=0;
   while(n>0&&k++<14){const from=spine[spine.length-1];for(let i=0;i<3&&n>0;i++){const r=room(a,from,{kind:ks[Math.floor(R()*6)],ang:(i%2?1:-1)*PI/2,lf:.75+R()*.5,wf:.75+R()*.45,round:.9,wob:1.6,neck:.25,nw:1.2,tries:4});if(r){yield* r;n--;}}
     let nx=passFrom(a,from,0,3+R()*2.5,0,{steer:true});if(!nx&&spine.length>1)nx=passFrom(a,spine[Math.floor(R()*(spine.length-1))],(R()<.5?1:-1)*PI/2,3+R()*2,0,{steer:true});if(!nx)break;yield nx;spine.push(nx);}
   const rs=a.list.filter(e=>e.kind==='room');if(rs.length){const sh=shaft(a,rs[0]);if(sh)yield sh;}},
 matera:function*(a){let p=yield* ent(a,.3,0);if(!p)return;const tiers=a.lv+1,per=Math.max(1,Math.ceil(a.n/tiers));
   for(let l=0;l<tiers;l++){const r=room(a,p,{kind:'room',ang:0,lf:2.1,wf:.95,round:.3,flip:false});if(!r)break;yield* r;const c=r.rm;
     const ex=[['pozal',null,.45,.45],['nicho',0,.55,.6],['sisa',null,.8,.6],['nicho',null,.45,.5]];for(let i=0;i<Math.min(per-1,4);i++){const q=room(a,c,{kind:ex[i][0],ang:ex[i][1],lf:ex[i][2],wf:ex[i][3],tries:4});if(q)yield* q;}
     if(l<tiers-1){let st=null;for(const g of [PI/2,-PI/2]){st=passFrom(a,c,g,P.stair*.45,-3,{steer:true});if(st)break;}if(!st)break;yield st;p=st;}}},
 ajanta:function*(a){const p=yield* ent(a,.3,0,{w:3});if(!p)return;const v=room(a,p,{kind:'room',ang:0,lf:.5,wf:2.3,round:0,neck:.3,nw:2.4,flip:false});if(!v)return;yield* v;
   const h=room(a,v.rm,{kind:'hall',ang:0,lf:2.3,wf:2.3,h:P.room*1.2,round:0,cols:[4,4],neck:.4,nw:1.4,flip:false});if(!h)return;yield* h;
   const sl=[[0,0,'cell',1.1],[PI/2,0,'cell',.62],[-PI/2,0,'cell',.62],[PI/2,.6,'cell',.62],[-PI/2,.6,'cell',.62],[PI/2,-.6,'cell',.62],[-PI/2,-.6,'cell',.62],[0,.66,'cell',.62],[0,-.66,'cell',.62]];
   for(let i=0;i<Math.min(a.n+2,sl.length);i++){const s=sl[i],r=room(a,h.rm,{kind:s[2],ang:s[0],t:s[1],lf:s[3],wf:i?.6:.8,round:0,flip:false,tries:3});if(r)yield* r;}},
 bell:function*(a){const p=yield* ent(a,.2,0,{short:true});if(!p)return;const R=()=>a.w.rng(),bs=[];let r=room(a,p,{kind:'pozal',ang:0,lf:1.7,wf:1.7,h:P.room*2,round:1,wob:.5,neck:.3,nw:1.4,down:true,nocover:true});if(!r)return;yield* r;bs.push(r.rm);let s=shaft(a,r.rm);if(s)yield s;
   for(let i=1;i<Math.max(2,Math.round(a.n*.7));i++){r=room(a,bs[Math.floor(R()*bs.length)],{kind:'pozal',ang:(R()-.5)*2*PI*.85,lf:1.2+R()*.7,wf:1.2+R()*.7,h:P.room*(1.4+R()),round:1,wob:.5,neck:.15,nw:2.2,down:true,nocover:true,flip:false,tries:6});if(r){yield* r;bs.push(r.rm);s=shaft(a,r.rm);if(s)yield s;}}},
 longyou:function*(a){const p=yield* ent(a,.5,.85);if(!p)return;const r=room(a,p,{kind:'hall',ang:0,lf:2.5,wf:2,h:P.room*1.7,round:.15,cols:[2,1],down:true,flip:false});if(!r)return;yield* r;for(let i=0;i<Math.min(2,a.n-1);i++){const q=room(a,r.rm,{kind:'nicho',flip:true});if(q)yield* q;}},
 elephanta:function*(a){const p=yield* ent(a,.3,0,{w:3});if(!p)return;const h=room(a,p,{kind:'hall',ang:0,lf:2.6,wf:2.6,h:P.room*1.25,round:0,cols:[3,3],neck:.4,nw:3,flip:false});if(!h)return;yield* h;
   const sl=[[0,0,'cell'],[PI/2,.5,'cell'],[-PI/2,.5,'cell'],[PI/2,-.5,'court'],[-PI/2,-.5,'court'],[0,.6,'cell'],[0,-.6,'cell']];
   for(let i=0;i<Math.min(a.n-1,7);i++){const s=sl[i],r=room(a,h.rm,{kind:s[2],ang:s[0],t:s[1],lf:s[2]==='court'?1.2:.75,wf:s[2]==='court'?1.2:.75,open:s[2]==='court',round:0,flip:false,tries:3});if(r)yield* r;}},
 karla:function*(a){const p=yield* ent(a,.3,0,{w:2.4});if(!p)return;const v=room(a,p,{kind:'room',ang:0,lf:.55,wf:1.9,round:0,neck:.3,nw:2.2,flip:false});if(!v)return;yield* v;
   const n=room(a,v.rm,{kind:'hall',ang:0,lf:3.2,wf:1.3,h:P.room*1.8,round:.62,cols:[7,2],flip:false});if(n)yield* n;for(let i=0;i<Math.min(a.n-2,2);i++){const r=room(a,v.rm,{kind:'cell',ang:(i?-1:1)*PI/2,t:0,flip:false,tries:3});if(r)yield* r;}},
 kailasa:function*(a){const p=yield* ent(a,.5,0,{w:2.2});if(!p)return;const R=P.room*a.g.size,Lr=R*6.4,Wr=R*4.2,wt=R*.85,ps=ring(a,p,Lr,Wr,wt);if(!ps)return;yield ps[1];yield ps[2];yield ps[3];yield ps[0];
   const g=P.wallIn+.5,nl=P.wallIn+.15,t=room(a,ps[0],{kind:'hall',ang:0,t:0,lf:(ps.L-2*ps.wt-nl-g)/R/1.15,wf:(ps.W-2*ps.wt-2*g)/R/1.15,h:R*1.2,round:0,cols:[3,2],flip:false,tries:2,exact:true});if(t)yield* t;
   const sl=[[ps[1],-PI/2,0,'hall'],[ps[2],PI/2,0,'hall'],[ps[3],0,0,'cell'],[ps[1],-PI/2,.6,'cell'],[ps[2],PI/2,.6,'cell'],[ps[3],0,.6,'cell'],[ps[3],0,-.6,'cell']];
   for(let i=0;i<Math.min(a.n-1,7);i++){const s=sl[i],r=room(a,s[0],{kind:s[3],ang:s[1],t:s[2],lf:s[3]==='hall'?.9:.7,wf:s[3]==='hall'?1.7:.7,h:R*.9,round:0,cols:s[3]==='hall'?[1,3]:null,flip:false,tries:3});if(r)yield* r;}},
 giyorgis:function*(a){const p=yield* ent(a,.8,.22,{open:true,w:1.6});if(!p)return;const R=P.room*a.g.size,Lr=R*4.3,wt=R*.8,ps=ring(a,p,Lr,Lr,wt);if(!ps)return;yield ps[0];yield ps[1];yield ps[2];yield ps[3];
   const g=P.wallIn+.5,nl=P.wallIn+.15,t=room(a,ps[0],{kind:'hall',ang:0,t:0,lf:(ps.L-2*ps.wt-nl-g)/R/1.15,wf:(ps.W-2*ps.wt-2*g)/R/1.15,h:R*1.6,round:0,cols:[2,2],flip:false,tries:2,exact:true});if(t)yield* t;
   const sl=[[ps[3],0,0],[ps[1],-PI/2,.3],[ps[2],PI/2,-.3],[ps[3],0,.6],[ps[1],-PI/2,-.5],[ps[2],PI/2,.5]];for(let i=0;i<Math.min(a.n-1,6);i++){const s=sl[i],r=room(a,s[0],{kind:'cell',ang:s[1],t:s[2],lf:.6,wf:.6,flip:false,tries:3});if(r)yield* r;}},
};
// ---------- agents ----------
// every agent carries its typology with its own deviations; a hybrid takes its manner (ruled or hand-dug, round or square) from another typology
function genome(w,T){const R=w.rng,v=P.vary,n=()=>(R()+R()+R()-1.5)/1.5;let m=null;if(R()<P.hybrid){m=TY[Math.floor(R()*TY.length)];if(m===T)m=null;}const src=m||T;
  return {mate:m,formal:clamp(src.formal+n()*v*0.6,-1,0.95),size:Math.exp(n()*v*0.35),elong:Math.exp(n()*v*0.3),round:n()*v*0.5+(m?(m.formal<0?0.5:m.formal>0.7?-0.4:0):0),wob:1+Math.max(0,n()*v*0.8)+(m&&m.formal<0?0.8:0),turn:n()*v*0.12,extra:Math.round(P.grow*(0.5+R()))};}
function mkgen(a){a.gen=(function*(){yield* G[a.T.g](a);yield* bud(a);})();}
function newAgent(w,T,x,y,dir,tier){const a={id:++w.ids,w,T,tier,x,y,z:w.hgt(x,y),dir,rooms:0,sv:0,retry:0,list:[],cur:null,done:false};a.g=genome(w,T);const n=()=>(w.rng()+w.rng()+w.rng()-1.5)/1.5;
  a.n=Math.max(1,Math.round(P.rooms*Math.exp(n()*P.vary*0.5)));a.lv=clamp(Math.round(P.levels+n()*P.vary*1.2),1,3);mkgen(a);w.agents.push(a);return a;}
// an arriving agent looks at a handful of places on the terraces and takes the one it likes best
function site(w,fp,self){let best=null;for(let tr=0;tr<16;tr++){const t=Math.floor(w.rng()*P.tiers),pl=w.pts[t];if(!pl||!pl.length)continue;const p=pl[Math.floor(w.rng()*pl.length)];
    if(w.agents.some(b=>b!==self&&Math.hypot(b.x-p[0],b.y-p[1])<(2.6+P.wall)*Math.max(fp,b.T.fp)*(b.tier===t?1:.55)))continue;const e=0.8,gx=w.hgt(p[0]+e,p[1])-w.hgt(p[0]-e,p[1]),gy=w.hgt(p[0],p[1]+e)-w.hgt(p[0],p[1]-e);if(Math.hypot(gx,gy)<0.03)continue;
    const sc=P.cluster*sense(w,p[0]+gx*8,p[1]+gy*8)+(0.25+P.explore)*w.rng();if(!best||sc>best.sc)best={sc,x:p[0],y:p[1],dir:Math.atan2(gy,gx),tier:t};}return best;}
function spawn(w,active){w.rng=mulberry(P.seed*7919+seedT*13);w.els=[];w.agents=[];w.t=0;w.ids=0;w.next=0;w.gen=(w.gen||0)+1+Math.random();fieldNew(w);
  const hi=w.hi;w.tiers=[];for(let k=0;k<P.tiers;k++)w.tiers.push(Math.round((hi*0.74-(hi*0.6)*(P.tiers===1?0.4:k/(P.tiers-1)))*2)/2);
  w.pts=w.tiers.map(()=>[]);for(let j=5;j<w.H-5;j+=0.7)for(let i=5;i<w.W-5;i+=0.7){const h=w.hgt(i,j);w.tiers.forEach((lv,k)=>{if(Math.abs(h-lv)<0.09)w.pts[k].push([i,j]);});}
  const types=active.slice();for(let i=types.length-1;i>0;i--){const j=Math.floor(w.rng()*(i+1));[types[i],types[j]]=[types[j],types[i]];}
  w.queue=[];for(let i=0;i<P.agents;i++)w.queue.push(types[i%types.length]);w.queue.sort((a,b)=>b.fp-a.fp);}
function relocate(w,a){a.retry++;const s=site(w,a.T.fp,a);if(!s)return false;w.els=w.els.filter(o=>o.ag!==a.id);Object.assign(a,{x:s.x,y:s.y,z:w.hgt(s.x,s.y),dir:s.dir,tier:s.tier,rooms:0,sv:0,list:[],cur:null});mkgen(a);return true;}
function tick(w){w.t++;if(w.queue.length&&w.t>=w.next){const T=w.queue.shift(),s=site(w,T.fp,null);if(s)newAgent(w,T,s.x,s.y,s.dir,s.tier);w.next=w.t+28;}
  w.agents.forEach(a=>{if(a.done)return;if(!a.cur){const r=a.gen.next();if(r.done){if(!a.list.some(e=>!e.open&&e.kind!=='nicho'&&e.kind!=='trench')){w.gen++;if(a.retry<12&&relocate(w,a))return;w.els=w.els.filter(o=>o.ag!==a.id);w.agents=w.agents.filter(b=>b!==a);}a.done=true;return;}a.cur=r.value;if(!a.cur)return;}
    const e=a.cur;
    if(e.infl){e.prog=1;const up=(k,t,dl)=>{if(e[k]>=t||e['b'+k])return;const old=e[k];e[k]=Math.min(t,old+dl);if(!clear(w,e,a.id,e.skip)){e[k]=old;e['b'+k]=1;}};up('len',e.Lt,0.1);up('w',e.Wt,0.07);if((e.len>=e.Lt||e.blen)&&(e.w>=e.Wt||e.bw)){e.infl=0;a.cur=null;}return;}
    const f=e.grow==='fwd',L=f?e.len:e.h;e.prog=Math.min(1,e.prog+0.22/Math.max(0.5,L)*Math.min(1.5,3/Math.max(1,f?e.w:Math.sqrt(e.len*e.w))));if(e.prog>=1)a.cur=null;});}
// ---------- drawing: the voids as solids, the ground as contour lines ----------
const cv=$('#ag-cv'),ctx=cv.getContext('2d');let W,H,dpr,az=-0.55,el=0.6,zoom=1,panX=0,panY=0,colMode='typ',pat=null;
// The form of a void, as in the catalogue: not an extruded rectangle but a body with a bent axis, an uneven wall, alcoves and a vault.
// Returned as a stack of rings from floor to crown; each ring is a closed outline [x,y,floor z] at the height fraction t.
const LV_ROOM=[[0,1,1],[.32,1.02,1.01],[.56,1,1],[.74,.9,.97],[.88,.72,.9],[.97,.46,.8]],LV_FLAT=[[0,1,1],[.5,1,1],[1,.985,.985]],LV_OPEN=[[0,.95,.95],[.45,1,1],[1,1.07,1.07]],LV_PASS=[[0,1,1],[.58,1,1],[.84,.8,1],[1,.5,1]];
function rings(e){const c=Math.cos(e.dir),s=Math.sin(e.dir),org=1-Math.max(0,e.formal),S=P.sinu*org*(e.formal<0?1.3:1),sd=e.seed,pg=e.grow==='fwd'&&!e.Lt?e.prog:1,out=[];
  if(e.t==='shaft'){const cx=e.x+.35;for(const t of [0,1]){const p=[];for(let i=0;i<8;i++){const a=i/8*6.2832;p.push([cx+.36*Math.cos(a),e.y+.36*Math.sin(a),e.z0]);}out.push({t,p});}return out;}
  if(e.t==='room'){const flat=e.cols||e.formal>0.6,LV=e.open?(flat?LV_FLAT:LV_OPEN):flat?LV_FLAT:LV_ROOM,rd=e.round,pw=rd>=1?2:Math.max(2.5,(rd<=0?16:8.5)-rd*4.6-S*1.8),n=flat?20:26,wb=e.wob||1;
    const bend=(hash(sd*977,3,1)-.5)*0.05*S,taper=(hash(sd*977,5,2)-.5)*0.16*S,a1=hash(sd*977,7,3)*6.2832,a2=hash(sd*977,9,4)*6.2832,lobe=0.035*S*wb;
    for(let k=0;k<LV.length;k++){const t=LV[k][0],sw=LV[k][1],sl=e.open||flat?LV[k][2]:(rd>.7?sw:LV[k][2]),p=[];
      for(let i=0;i<n;i++){const a=i/n*6.2832,ca=Math.cos(a),sa=Math.sin(a);
        let wob=1+wb*S*0.1*(vn(i*0.38+sd*91,sd*37,3)-.5)*2+wb*S*0.025*(vn(i*1.4+sd*13,sd*71+k*0.9,4)-.5)*2;
        wob+=lobe*Math.exp(-8*(1-Math.cos(a-a1)))+lobe*0.7*Math.exp(-10*(1-Math.cos(a-a2)));if(e.open&&!flat)wob+=S*0.05*t*(vn(i*0.9+sd*5,k,6)-.5)*2;
        let u=e.len/2+e.len/2*Math.sign(ca)*Math.pow(Math.abs(ca),2/pw)*wob*sl,v=e.w/2*Math.sign(sa)*Math.pow(Math.abs(sa),2/pw)*wob*sw;const f=clamp(u/e.len,0,1);
        v=v*(1+taper*(f-.5))+bend*e.len*4*f*(1-f);u*=pg;p.push([e.x+c*u-s*v,e.y+s*u+c*v,e.z0]);}
      out.push({t,p});}return out;}
  const L=e.len*pg,m=Math.max(2,Math.ceil(L/0.6)),LV=e.open||e.formal>0.6?LV_FLAT:LV_PASS;
  for(let k=0;k<LV.length;k++){const t=LV[k][0],sw=LV[k][1],lf=[],rt=[];
    for(let i=0;i<=m;i++){const u=L*i/m,f=u/e.len,off=S*0.28*Math.sin(f*PI*(1.2+sd*1.6)+sd*6)*Math.sin(PI*Math.min(1,f*1.02))*(e.neck?0.2:1);
      const fl=e.neck?1+0.18*org*Math.pow(Math.abs(2*f-1),3):1,ra=S*0.025*(vn(i*0.7+sd*40,k*0.8,7)-.5)*2,rb=S*0.025*(vn(i*0.7+sd*60,k*0.8,8)-.5)*2;
      const cx=e.x+c*u-s*off,cy=e.y+s*u+c*off,z=e.z0+(e.z1-e.z0)*f,ha=e.w/2*sw*fl+ra,hb=e.w/2*sw*fl+rb;lf.push([cx-s*ha,cy+c*ha,z]);rt.push([cx+s*hb,cy-c*hb,z]);}
    const p=rt.concat(lf.reverse());p.m=m;out.push({t,p});}return out;}
function colour(w,e,mode){if(e.t==='shaft')return '#fff';if(mode==='tier')return TIER[(e.tier+(5-P.tiers>>1))%5];if(mode==='agent')return hue(e.ag);if(mode==='typ')return PCOL(e.ti);return e.t==='room'?KIND[e.kind][6]:'#eeeeea';}
function render(w,vp,cam,opt){const s=cam.s,ca=Math.cos(az),sa=Math.sin(az),se=Math.sin(el),ce=Math.cos(el),ox=vp.x+vp.w/2+(cam.px||0),oy=vp.y+vp.h/2+(cam.py||0),mode=colMode;
  const pr=(x,y,z)=>{const dx=x-cam.x,dy=y-cam.y,xr=dx*ca-dy*sa,yr=dx*sa+dy*ca;return [ox+xr*s,oy+(yr*se-(z-cam.z)*ce)*s,yr*ce+z*se];};
  ctx.save();ctx.beginPath();ctx.rect(vp.x,vp.y,vp.w,vp.h);ctx.clip();
  const stroke=(f,col,lw)=>{ctx.strokeStyle=col;ctx.lineWidth=lw*dpr;ctx.beginPath();for(const g of w.segs){if(!f(g[4]))continue;const a=pr(g[0],g[1],g[4]),b=pr(g[2],g[3],g[4]);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);}ctx.stroke();};
  stroke(l=>l%5!==0,'#d2d2cf',.4);stroke(l=>l%5===0,'#a8a8a4',.55);
  // the block of ground: a thin dashed outline
  ctx.setLineDash([2.5*dpr,2.5*dpr]);ctx.strokeStyle='#8a8a86';ctx.lineWidth=.5*dpr;ctx.beginPath();const zb=w.lo-(w.hill?1:8),cs=[[0,0],[w.W,0],[w.W,w.H],[0,w.H]];
  cs.forEach((q,i)=>{const n=cs[(i+1)%4];for(let k=0;k<=24;k++){const x=q[0]+(n[0]-q[0])*k/24,y=q[1]+(n[1]-q[1])*k/24,v=pr(x,y,w.hgt(x,y));k?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]);}
    const b0=pr(q[0],q[1],zb),b1=pr(n[0],n[1],zb),t0=pr(q[0],q[1],w.hgt(q[0],q[1]));ctx.moveTo(b0[0],b0[1]);ctx.lineTo(b1[0],b1[1]);ctx.moveTo(b0[0],b0[1]);ctx.lineTo(t0[0],t0[1]);});ctx.stroke();ctx.setLineDash([]);
  const objs=[];for(const e of w.els){if(e.prog<=0)continue;const R=rings(e),o=R[0].p,n=o.length;let zlo,h;if(e.grow==='down'){h=e.h*e.prog;zlo=e.h-h;}else if(e.grow==='up'){h=e.h*e.prog;zlo=0;}else{h=e.h;zlo=0;}
    let ar=0,mx=0,my=0,mz=0;for(let i=0;i<n;i++){const j=(i+1)%n;ar+=o[i][0]*o[j][1]-o[j][0]*o[i][1];mx+=o[i][0];my+=o[i][1];mz+=o[i][2];}mx/=n;my/=n;mz=mz/n+zlo+h/2;
    objs.push({e,R,n,sg:ar>0?1:-1,P:R.map(r=>r.p.map(v=>pr(v[0],v[1],v[2]+zlo+r.t*h))),d:((mx-cam.x)*sa+(my-cam.y)*ca)*ce+mz*se});}
  objs.sort((a,b)=>a.d-b.d);ctx.lineJoin='round';
  if(!pat){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=mulberry(99);g.fillStyle='#111';for(let i=0;i<120;i++){g.beginPath();g.arc(r()*64,r()*64,(.28+r()*.25)*dpr,0,7);g.fill();}pat=ctx.createPattern(c,'repeat');}
  const poly=q=>{ctx.moveTo(q[0][0],q[0][1]);for(let i=1;i<q.length;i++)ctx.lineTo(q[i][0],q[i][1]);ctx.closePath();};
  // the grain of the ground: a stippled cloud round everything dug, as in the catalogue's negatives
  if(s>2.2*dpr){ctx.save();ctx.strokeStyle=ctx.fillStyle=pat;ctx.lineWidth=3.2*s;ctx.globalAlpha=.5;ctx.beginPath();for(const ob of objs)if(ob.e.t!=='shaft')poly(ob.P[0]);ctx.stroke();ctx.fill();ctx.restore();}
  for(const ob of objs){const {e,R,n,sg,P:Q}=ob,col=colour(w,e,mode),K=R.length,grain=e.t!=='shaft'&&s>3*dpr;
    // which wall faces look at the viewer, slab by slab
    const fr=[],bk=[];for(let k=0;k<K-1;k++){const o=R[k].p,f=[],b=[];for(let i=0;i<n;i++){const j=(i+1)%n,nx=(o[j][1]-o[i][1])*sg,ny=-(o[j][0]-o[i][0])*sg;(nx*sa+ny*ca>0?f:b).push(i);}fr.push(f);bk.push(b);}
    const quads=(k,ids)=>{const A=Q[k],B=Q[k+1];for(const i of ids){const j=(i+1)%n;ctx.moveTo(A[i][0],A[i][1]);ctx.lineTo(A[j][0],A[j][1]);ctx.lineTo(B[j][0],B[j][1]);ctx.lineTo(B[i][0],B[i][1]);ctx.closePath();}};
    // one ink line round the whole body: stroked first, then covered everywhere but the silhouette
    ctx.strokeStyle='#1c1c1c';ctx.lineWidth=1.25*dpr;ctx.beginPath();for(let k=0;k<K-1;k++){quads(k,fr[k]);quads(k,bk[k]);}for(let k=1;k<K;k++)poly(Q[k]);ctx.stroke();
    for(let k=0;k<K-1;k++){const up=R[k+1].t,vault=K>3;
      ctx.beginPath();quads(k,bk[k]);ctx.fillStyle=col;ctx.fill();ctx.fillStyle='rgba(0,0,0,.04)';ctx.fill();
      ctx.beginPath();quads(k,fr[k]);ctx.fillStyle=col;ctx.fill();ctx.fillStyle=`rgba(0,0,0,${vault?0.16-0.1*up:0.13})`;ctx.fill();if(grain){ctx.globalAlpha=vault?0.6-0.35*up:0.55;ctx.fillStyle=pat;ctx.fill();ctx.globalAlpha=1;}
      ctx.beginPath();poly(Q[k+1]);
      if(k===K-2&&e.cols&&e.prog>=1&&!e.infl){const c=Math.cos(e.dir),sn=Math.sin(e.dir),q=Math.min(0.5,e.w/(e.cols[1]+1)*0.22),zt=e.z0+e.h;for(let i=0;i<e.cols[0];i++)for(let j=0;j<e.cols[1];j++){const u=e.len*(i+1)/(e.cols[0]+1),v=e.w*((j+1)/(e.cols[1]+1)-.5);
          [[-q,-q],[q,-q],[q,q],[-q,q]].forEach((g,m)=>{const x=e.x+c*(u+g[0])-sn*(v+g[1]),y=e.y+sn*(u+g[0])+c*(v+g[1]),p=pr(x,y,zt);m?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);});ctx.closePath();}}
      ctx.fillStyle=col;ctx.fill('evenodd');
      if(k===K-2){if(e.open){ctx.fillStyle='rgba(255,255,255,.45)';ctx.fill('evenodd');}if(K<=3||e.cols){ctx.strokeStyle='#222';ctx.lineWidth=(e.open?.9:.55)*dpr;ctx.stroke();}}
      else if(K>3&&k>=2){ctx.strokeStyle='rgba(0,0,0,.13)';ctx.lineWidth=.4*dpr;ctx.stroke();}}
    const tp=Q[K-1];
    if(e.t==='stair'&&e.prog>.1){const m=R[K-1].p.m;ctx.strokeStyle='#222';ctx.lineWidth=.35*dpr;ctx.beginPath();for(let i=1;i<m;i++){const A=tp[i],B=tp[n-1-i];ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);}ctx.stroke();}
    if(opt.letters&&e.t==='room'&&e.prog>=1&&!e.cols&&Math.min(e.len,e.w)*s>13*dpr){let cx=0,cy=0;tp.forEach(v=>{cx+=v[0];cy+=v[1];});ctx.fillStyle='rgba(0,0,0,.6)';ctx.font=`${6.5*dpr}px ui-monospace,Menlo,monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(KIND[e.kind][0],cx/n,cy/n);ctx.textBaseline='alphabetic';}}
  if(opt.codes){ctx.font=`600 ${7.5*dpr}px ui-monospace,Menlo,monospace`;ctx.fillStyle='#111';ctx.textAlign='center';w.agents.forEach(a=>{if(!a.list.length&&!a.cur)return;const p=pr(a.x-Math.cos(a.dir)*1.6,a.y-Math.sin(a.dir)*1.6,a.z);ctx.fillText(a.T.code+(a.g.mate?'×'+a.g.mate.code:''),p[0],p[1]+2.5*dpr);});}
  const bar=opt.bar,x1=vp.x+vp.w-8*dpr,y=vp.y+vp.h-8*dpr,bw=bar*s;ctx.strokeStyle=ctx.fillStyle='#777';ctx.lineWidth=.6*dpr;ctx.beginPath();ctx.moveTo(x1-bw,y);ctx.lineTo(x1,y);ctx.moveTo(x1-bw,y-2*dpr);ctx.lineTo(x1-bw,y+2*dpr);ctx.moveTo(x1,y-2*dpr);ctx.lineTo(x1,y+2*dpr);ctx.stroke();ctx.font=8*dpr+'px ui-monospace,Menlo,monospace';ctx.textAlign='right';ctx.fillText(bar+' m',x1,y-4*dpr);
  ctx.restore();}
// ---------- the hill ----------
let hill=null,active=TY.slice(),acc=0;const C=()=>window.__cave,S=()=>C().S;
function size(){const r=cv.getBoundingClientRect();if(r.width<4)return;dpr=Math.min(window.devicePixelRatio||1,2);W=cv.width=Math.round(r.width*dpr);H=cv.height=Math.round(r.height*dpr);pat=null;lkey='';lastSig='';}
// the hill in plan: organic outlines filled with the agent's colour, a stippled halo of ground, thin contours.
// Everything already dug is kept on a cached layer; a frame only redraws the pieces being dug at that moment.
let layer=null,lctx=null,lkey='',lset=new Set(),lastSig='',dragging=false,lastMove=0;
const finished=e=>e.prog>=1&&!e.infl;
function shape(e){if(finished(e)){if(e._o&&e._os===P.sinu)return e._o;e._os=P.sinu;return e._o=rings(e)[e.t==='room'&&!e.open&&!(e.cols||e.formal>0.6)?1:0].p;}return rings(e)[e.t==='room'&&!e.open&&!(e.cols||e.formal>0.6)?1:0].p;}
function paint(c,list,V,halo){const {s,X,Y}=V,w=hill,mode=colMode;const path=o=>{c.moveTo(X(o[0][0]),Y(o[0][1]));for(let i=1;i<o.length;i++)c.lineTo(X(o[i][0]),Y(o[i][1]));c.closePath();};
  const E=list.slice().sort((a,b)=>(a.t==='shaft')-(b.t==='shaft')),O=E.map(shape);c.lineJoin='round';
  if(halo&&halo.length){c.save();c.strokeStyle=pat;c.lineWidth=3.4*s;c.globalAlpha=.55;c.beginPath();halo.forEach(e=>{if(e.t!=='shaft')path(shape(e));});c.stroke();c.restore();}
  E.forEach((e,i)=>{const o=O[i],col=colour(w,e,mode);c.beginPath();path(o);
    if(e.t==='shaft'){c.fillStyle='#fbfbf9';c.fill();c.strokeStyle='#333';c.lineWidth=.5*dpr;c.stroke();return;}
    c.fillStyle='#fbfbf9';c.fill();c.globalAlpha=e.grow==='down'?.25+.75*e.prog:1;c.fillStyle=col;c.fill();if(e.open){c.fillStyle='rgba(255,255,255,.45)';c.fill();}c.globalAlpha=1;
    c.strokeStyle='#2a2a2a';c.lineWidth=(e.open?.8:.5)*dpr;c.stroke();
    if(e.t==='stair'&&e.prog>.1){const m=o.m,n=o.length;c.lineWidth=.3*dpr;c.beginPath();for(let k=1;k<m;k++){const A=o[k],B=o[n-1-k];c.moveTo(X(A[0]),Y(A[1]));c.lineTo(X(B[0]),Y(B[1]));}c.stroke();}
    if(e.cols&&finished(e)){const cs=Math.cos(e.dir),sn=Math.sin(e.dir),q=Math.min(0.5,e.w/(e.cols[1]+1)*0.22);c.beginPath();for(let a=0;a<e.cols[0];a++)for(let b=0;b<e.cols[1];b++){const u=e.len*(a+1)/(e.cols[0]+1),v=e.w*((b+1)/(e.cols[1]+1)-.5);
        [[-q,-q],[q,-q],[q,q],[-q,q]].forEach((g,m)=>{const x=X(e.x+cs*(u+g[0])-sn*(v+g[1])),y=Y(e.y+sn*(u+g[0])+cs*(v+g[1]));m?c.lineTo(x,y):c.moveTo(x,y);});c.closePath();}c.fillStyle='#fbfbf9';c.fill();c.lineWidth=.45*dpr;c.stroke();}
    if(mode==='kind'&&e.t==='room'&&finished(e)&&!e.cols&&Math.min(e.len,e.w)*s>12*dpr){const r=rect(e);c.fillStyle='rgba(0,0,0,.6)';c.font=`${6.5*dpr}px ui-monospace,Menlo,monospace`;c.textAlign='center';c.textBaseline='middle';c.fillText(KIND[e.kind][0],X(r.cx),Y(r.cy));c.textBaseline='alphabetic';}});}
function draw(force){const w=hill,s=Math.min(W/158,H/96)*zoom,ox=W/2+panX*dpr-75*s,oy=H/2+panY*dpr-45*s,V={s,X:x=>ox+x*s,Y:y=>oy+y*s},{X,Y}=V;
  if(!pat){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=mulberry(99);g.fillStyle='#111';for(let i=0;i<90;i++){g.beginPath();g.arc(r()*64,r()*64,(.22+r()*.2)*dpr,0,7);g.fill();}pat=ctx.createPattern(c,'repeat');}
  const live=w.els.filter(e=>e.prog>0),settled=e=>finished(e)&&(e.A.rooms>0||e.A.done),done=live.filter(settled),act=live.filter(e=>!settled(e)),moving=!!dragging||performance.now()-lastMove<180,key=[W,H,colMode,P.sinu,w.gen].join('|');
  // nothing moving and nothing changed: keep the picture that is already on screen
  const sig=[key,zoom,panX,panY,moving,done.length,act.length,w.agents.length].join('|');if(!force&&!act.length&&sig===lastSig)return;lastSig=sig;
  if(!layer||layer.width!==W||layer.height!==H){layer=document.createElement('canvas');layer.width=W;layer.height=H;lctx=layer.getContext('2d');lkey='';}
  const same=layer.v&&layer.v.s===s&&layer.v.ox===ox&&layer.v.oy===oy;
  if(key!==lkey||(!same&&!moving)){lkey=key;layer.v={s,ox,oy};lset=new Set();const c=lctx;c.fillStyle='#fbfbf9';c.fillRect(0,0,W,H);
    const seg=(f,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw*dpr;c.beginPath();for(const g of w.segs){if(!f(g[4]))continue;c.moveTo(X(g[0]),Y(g[1]));c.lineTo(X(g[2]),Y(g[3]));}c.stroke();};
    seg(l=>l%5!==0,'#d9d9d5',.4);seg(l=>l%5===0,'#b4b4b0',.5);c.setLineDash([2.5*dpr,2.5*dpr]);c.strokeStyle='#9a9a96';c.lineWidth=.5*dpr;c.strokeRect(X(0),Y(0),w.W*s,w.H*s);c.setLineDash([]);
    paint(c,done,V,done);done.forEach(e=>lset.add(e));}
  else if(same){const fresh=done.filter(e=>!lset.has(e));if(fresh.length){const near=done.filter(e=>lset.has(e)&&fresh.some(f=>Math.hypot(f.x-e.x,f.y-e.y)<Math.max(f.len,f.w,e.len,e.w)+6));paint(lctx,near.concat(fresh),V,fresh);fresh.forEach(e=>lset.add(e));}}
  if(same||key!==lkey)ctx.drawImage(layer,0,0);else{const k=s/layer.v.s;ctx.fillStyle='#fbfbf9';ctx.fillRect(0,0,W,H);ctx.drawImage(layer,ox-layer.v.ox*k,oy-layer.v.oy*k,W*k,H*k);}
  if(act.length)paint(ctx,act,V,null);
  ctx.font=`600 ${7.5*dpr}px ui-monospace,Menlo,monospace`;ctx.fillStyle='#111';ctx.textAlign='center';ctx.textBaseline='middle';w.agents.forEach(a=>{if(!a.list.length&&!a.cur)return;ctx.fillText(a.T.code+(a.g.mate?'×'+a.g.mate.code:''),X(a.x-Math.cos(a.dir)*2.2),Y(a.y-Math.sin(a.dir)*2.2));});ctx.textBaseline='alphabetic';
  const x1=W-10*dpr,y=H-10*dpr,bw=10*s;ctx.strokeStyle=ctx.fillStyle='#777';ctx.lineWidth=.6*dpr;ctx.beginPath();ctx.moveTo(x1-bw,y);ctx.lineTo(x1,y);ctx.moveTo(x1-bw,y-2*dpr);ctx.lineTo(x1-bw,y+2*dpr);ctx.moveTo(x1,y-2*dpr);ctx.lineTo(x1,y+2*dpr);ctx.stroke();ctx.font=8*dpr+'px ui-monospace,Menlo,monospace';ctx.textAlign='right';ctx.fillText('10 m',x1,y-4*dpr);}
function stats(){const els=hill.els.filter(e=>e.prog>0),ags=hill.agents,rooms=els.filter(e=>e.t==='room'),vol=els.reduce((s,e)=>s+(e.t==='shaft'?0.4*e.h*e.prog:e.len*e.w*e.h*e.prog*(e.t==='room'?0.9:1)),0),sw=c=>`<span class="sw" style="background:${c}"></span>`;
  $('#ag-cap').innerHTML=`${ags.length} agents · ${ags.filter(a=>a.g.mate).length} hybrids · ${ags.filter(a=>!a.done).length+hill.queue.length} at work · ${rooms.length} rooms<br>${Math.round(vol).toLocaleString('en')} m³ removed · contours every 1 m`;
  const cnt=k=>els.filter(e=>e.kind===k).length,sh=['zarcera','descargadero','humero','lucernario'].map(cnt);
  let h=Object.keys(KIND).map(k=>`<b>${KIND[k][0]}</b><span>${colMode==='kind'?sw(KIND[k][6])+' ':''}${KIND[k][1]}</span><em>${cnt(k)}</em>`).join('')+`<b>○</b><span>Air, smoke shaft</span><em>${sh[0]+sh[2]}</em><b>○</b><span>Press, light shaft</span><em>${sh[1]+sh[3]}</em>`;
  if(colMode==='tier')h+=hill.tiers.map((lv,k)=>`<b>${k+1}</b><span>${sw(TIER[(k+(5-P.tiers>>1))%5])} Terrace +${lv} m</span><em>${ags.filter(a=>a.tier===k).length}</em>`).join('');
  $('#ag-leg').innerHTML=h;}
function restart(){hill=World(null);spawn(hill,active);size();stats();}
function sliders(box,defs){defs.forEach(d=>{const r=document.createElement('div');r.className='row';r.innerHTML=`<span class="sy">${d[1]}</span><span class="nm">${d[2]}</span><span class="vl"></span><input type="range" min="${d[3]}" max="${d[4]}" step="${d[5]}" value="${P[d[0]]}" aria-label="${d[2]}">`;box.appendChild(r);
  const inp=r.querySelector('input'),out=r.querySelector('.vl');const show=()=>out.innerHTML=P[d[0]]+(d[6]?`<small>${d[6]}</small>`:'');show();inp.addEventListener('input',()=>{P[d[0]]=+inp.value;show();restart();});});}
const cname=T=>{const m=C().CAT.find(x=>x.id===T.id);return m?m.n:T.name;};
function chips(){TY.forEach(T=>{const on=active.includes(T);T.chip.classList.toggle('on',on);T.chip.setAttribute('aria-pressed',on);T.chip.style.setProperty('--f',colMode==='typ'?PCOL(T.i):'transparent');});
  $('#ag-tn').innerHTML=active.length===1?`<b>${active[0].code} · ${cname(active[0])}</b><br>${active[0].rule}`:active.length===TY.length?'All '+TY.length+' typologies dig together, one agent per excavation.':active.length+' typologies selected.';}
function setCol(m){colMode=m;$$('[data-col]').forEach(x=>x.classList.toggle('on',x.dataset.col===m));chips();stats();}
function setView(v,only){const c=C();if(c.nogl){$('#err').style.display=v==='agents'?'none':'flex';}if(c.S.view==='detail')c.closeProject();if(v==='agents'){if(only){active=TY.filter(T=>T.id===only);chips();spawn(hill,active);}c.S.view='agents';$('#catalog').classList.remove('on');$('#agents').classList.add('on');history.replaceState(null,'','#agents');size();stats();}
  else{c.S.view='catalog';$('#agents').classList.remove('on');$('#catalog').classList.add('on');history.replaceState(null,'','#');window.dispatchEvent(new Event('resize'));}
  $$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view===v));}
function init(){sliders($('#ag-ctl'),DEF);sliders($('#ag-run'),RUN);
  TY.forEach(T=>{const b=document.createElement('button');b.textContent=T.code;b.className='on';b.title=T.code+' · '+cname(T);$('#ag-chips').appendChild(b);T.chip=b;
    b.onmouseenter=()=>$('#ag-tn').innerHTML=`<b>${T.code} · ${cname(T)}</b><br>${T.rule}`;b.onmouseleave=chips;
    b.onclick=()=>{const on=active.includes(T);if(on&&active.length===1)return;active=on?active.filter(x=>x!==T):TY.filter(x=>x===T||active.includes(x));chips();spawn(hill,active);stats();};});
  document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.view)setView(d.view);else if(d.col)setCol(d.col);else if(b.id==='dig')setView('agents',S().sel);
    else if(b.id==='err-retry')location.reload();else if(b.id==='err-ag')setView('agents');else if(b.id==='ag-all'){active=TY.slice();chips();spawn(hill,active);stats();}else if(b.id==='ag-reset'){spawn(hill,active);}else if(b.id==='ag-terrain'){seedT++;restart();}});
  // plan view: drag pans, the wheel zooms on the cursor, double-click resets
  let drag=null;const st=$('#ag-stage');st.addEventListener('contextmenu',e=>e.preventDefault());
  st.addEventListener('pointerdown',e=>{dragging=true;drag={x:e.clientX,y:e.clientY,px:panX,py:panY};st.setPointerCapture(e.pointerId);st.style.cursor='grabbing';e.preventDefault();});
  st.addEventListener('pointermove',e=>{if(!drag)return;panX=drag.px+e.clientX-drag.x;panY=drag.py+e.clientY-drag.y;});
  const up=()=>{drag=null;dragging=false;st.style.cursor='';};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  st.addEventListener('wheel',e=>{e.preventDefault();const r=st.getBoundingClientRect(),cx=e.clientX-r.left-r.width/2,cy=e.clientY-r.top-r.height/2,z1=Math.max(0.6,Math.min(10,zoom*Math.exp(-e.deltaY*0.0012))),k=z1/zoom;panX=cx-(cx-panX)*k;panY=cy-(cy-panY)*k;zoom=z1;lastMove=performance.now();},{passive:false});
  st.addEventListener('dblclick',()=>{zoom=1;panX=panY=0;});
  window.addEventListener('resize',()=>{if(S().view==='agents')size();});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&S().view==='agents')setView('catalog');});
  restart();setCol('typ');$$('[data-view]').forEach(x=>x.classList.toggle('on',x.dataset.view==='catalog'));
  let fr=0;const still=/still/.test(location.search);
  const loop=()=>{if(!still)requestAnimationFrame(loop);const s=S();if(s.view!=='agents')return;if(!s.cpause){acc+=1.2*s.speed;while(acc>=1){acc--;tick(hill);}}draw();if(fr++%20===0)stats();};
  window.__sim={P,TY,hill:()=>hill,setView,setCol,cam:(a,e)=>{az=a;el=e;},adv:n=>{for(let k=0;k<n;k++)tick(hill);size();draw(true);stats();},frame:()=>{const t=performance.now();draw();return performance.now()-t;},step:n=>{for(let k=0;k<n;k++)tick(hill);},restart};
  if(location.hash==='#agents')setView('agents');requestAnimationFrame(loop);}
window.addEventListener('load',init);
})();
