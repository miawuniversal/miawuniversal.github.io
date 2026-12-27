(function(){
const J='F. Jové',SRC={'tipo-fondo':J,'tipo-linea':J,'tipo-cruz':J,'tipo-mixta':J,aguilar:J,belerda:J,shibam:J,'bodega-276':J,'bodega-343':J,matmata:'as reproduced by Socks Studio',yaodong:'J. Gao, ISPRS 2021',derinkuyu:'plan supplied, source not identified'};
const ROUGH={'tipo-fondo':[1,.12],'tipo-linea':[1.2,.12],'tipo-cruz':[1,.12],'tipo-mixta':[1,.12],aguilar:[.9,.12],belerda:[1.5,.14],shibam:[1.5,.16],'bodega-276':[1,.14],'bodega-343':[1,.14],matmata:[.9,.2],yaodong:[.5,.12],elephanta:[1.2,.07],kailasa:[1.1,.1],giyorgis:[.7,.06],derinkuyu:[.6,.3],ajanta:[1.2,.06],bellcaves:[.5,.28],matera:[.5,.16],karla:[1.3,.06],longyou:[.8,.05],temppeliaukio:[1.2,.3],truffle:[.7,.1],'can-terra':[.9,.03],ishigami:[.25,.16]};
const GONE=['temppeliaukio','truffle','can-terra','ishigami'];
const CAT=window.CAT.filter(m=>!GONE.includes(m.id)).map(m=>SDF.finalize(m));
CAT.forEach(m=>{const b=(window.VOLPB||{})[m.id];if(b&&b.length===m.phases.length)m.pb=b;});
const YR={'tipo-fondo':1800,'tipo-linea':1801,'tipo-cruz':1802,'tipo-mixta':1803,aguilar:1850,belerda:1860,shibam:1700,'bodega-276':1650,'bodega-343':1651,matmata:1500,yaodong:1400,elephanta:540,kailasa:760,giyorgis:1200,derinkuyu:-700,ajanta:475,bellcaves:700,matera:1200,karla:60,longyou:-100,temppeliaukio:1969,truffle:2010,'can-terra':2020,ishigami:2022};
// code = how it is dug (letter) + position in time within that group; the catalogue is ordered by code
const LET={slope:'S',cliff:'C',pit:'P',down:'D',mono:'M',cast:'K'},ORD=['slope','cliff','pit','down','mono','cast'];
CAT.forEach(m=>{m.yr=YR[m.id];m.rough=ROUGH[m.id];});
CAT.sort((a,b)=>ORD.indexOf(a.strat)-ORD.indexOf(b.strat)||a.yr-b.yr);
{const n={};CAT.forEach((m,i)=>{m.no=i+1;n[m.strat]=(n[m.strat]||0)+1;m.code=LET[m.strat]+String(n[m.strat]).padStart(2,'0');});}
const FAM={es:'Spain · vernacular',ver:'World · vernacular',mon:'Monumental',mod:'Modern'};
const STRAT={slope:'Into the slope',cliff:'In a cliff face',pit:'Sunken court',down:'Downward',mono:'Monolith, top-down',cast:'Cast, then hollowed'};
const TH={paper:{bg:[.985,.985,.98],ink:[.07,.07,.07],acc:[.85,.31,.16],built:[.90,.89,.86],spec:[.84,.63,.24]},
          night:{bg:[.082,.086,.102],ink:[.04,.04,.05],acc:[.95,.38,.2],built:[.86,.85,.82],spec:[.86,.65,.26]},
          sheet:{bg:[1,1,1],ink:[.07,.07,.07],acc:[.85,.31,.16],built:[.9,.89,.86],spec:[.84,.63,.24]}};
const cutFor=(m,mode)=>mode==='section'?m.cut:'none';
const DIMG={'tipo-fondo':'Section S1 · drawing by F. Jové','tipo-linea':'Section S1 · drawing by F. Jové','tipo-cruz':'Section S1 · drawing by F. Jové','tipo-mixta':'Three mixed plans · drawings by F. Jové',aguilar:'Constructive section of the rebuilt façade · drawing by F. Jové',belerda:'Elevation · drawing by F. Jové',shibam:'Section · drawing by F. Jové','bodega-276':'Section through the hill of bodegas, Baltanás · Plan Especial (Sáinz Guerra, Jové)'};
const S={view:'catalog',mode:'cast',fam:'all',strat:'all',sort:'cat',common:false,orbit:true,theme:'paper',
  cpause:false,sel:null,T:0,play:true,speed:1,loop:true,hold:0,az:-30,el:32,zoom:1,cut:'half',cutOff:0,cutH:0,big:-1,dirty:true};
const $=s=>document.querySelector(s),el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e;};
if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)S.orbit=false;
let R=null;try{R=GLR.create();}catch(e){window.GLWHY='shader did not compile: '+String(e.message||e).slice(0,300);}
if(!R){$('#err').style.display='flex';$('#err-why').textContent='Reason reported · '+(window.GLWHY||'unknown');window.__cave={S,CAT,nogl:true,openProject(){},closeProject(){}};return;}
R.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();});R.canvas.addEventListener('webglcontextrestored',()=>location.reload());
CAT.forEach(m=>{m.tint=window.AGX.tint(m.no-1);});{const v=R.view,s=R.slice;R.view=(c,m,o)=>{R.setTint(m.tint);return v(c,m,o);};R.slice=(c,m,sl,o)=>{R.setTint(m.tint);return s(c,m,sl,o);};}
const DPR=()=>Math.min(window.devicePixelRatio||1,2);
const pad2=n=>String(n).padStart(2,'0');
function nice(m){const c=[0.5,1,2,5,10,20,50,100];let b=c[0];for(const v of c)if(v<=m)b=v;return b;}
function scaleBar(ctx,pxPerM,x,y,col){const m=nice(ctx.canvas.width*0.2/pxPerM),w=m*pxPerM,r=ctx.canvas.width/ctx.canvas.clientWidth||1;
  ctx.save();ctx.strokeStyle=ctx.fillStyle=col;ctx.lineWidth=1*r;ctx.beginPath();ctx.moveTo(x-w,y);ctx.lineTo(x,y);ctx.moveTo(x-w,y-3*r);ctx.lineTo(x-w,y+3*r);ctx.moveTo(x,y-3*r);ctx.lineTo(x,y+3*r);ctx.stroke();
  ctx.font=(9.5*r)+'px ui-monospace,Menlo,monospace';ctx.textAlign='right';ctx.fillText(m+' m',x,y-5*r);ctx.restore();}
function fit(cv,q){const r=cv.getBoundingClientRect();const w=Math.max(2,Math.round(r.width*q)),h=Math.max(2,Math.round(r.height*q));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}return r.width>4&&r.height>4;}

/* ============================ CATALOGUE ============================ */
const grid=$('#grid');let cards=[];
function visible(){let l=CAT.filter(m=>(S.fam==='all'||m.fam===S.fam)&&(S.strat==='all'||m.strat===S.strat));
  if(S.sort==='chron')l=l.slice().sort((a,b)=>a.yr-b.yr);else if(S.sort==='size')l=l.slice().sort((a,b)=>a.radius-b.radius);return l;}
function buildGrid(){grid.innerHTML='';cards=[];const list=visible();
  list.forEach((m,i)=>{const c=el('div','card');c.innerHTML=`<canvas></canvas><span class="no mono"><b>${m.code}</b></span><span class="st mono">${STRAT[m.strat]}</span><div class="cap"><b class="serif">${m.n}</b><span>${m.place} · ${m.date}</span></div><i class="pb"></i>`;
    c.onclick=()=>{if(grid.dataset.moved){delete grid.dataset.moved;return;}openProject(m.id);};grid.appendChild(c);
    const cv=c.querySelector('canvas');cards.push({m,el:c,cv,ctx:cv.getContext('2d'),pb:c.querySelector('.pb'),off:i*0.83,az:(m.az||-30),hov:false});
    c.onmouseenter=()=>cards[i].hov=true;c.onmouseleave=()=>cards[i].hov=false;});
  $('#count').textContent=list.length+' of '+CAT.length;layoutGrid();}
function layoutGrid(){const n=cards.length;if(!n)return;const r=grid.getBoundingClientRect();let best=1,bs=1e9;
  for(let c=1;c<=n;c++){const rows=Math.ceil(n/c);const a=(r.width/c)/(r.height/rows);const s=Math.abs(Math.log(a/1.42))+(c*rows-n)*0.25;if(s<bs){bs=s;best=c;}}
  grid.style.gridTemplateColumns=`repeat(${best},minmax(0,1fr))`;grid.style.gridTemplateRows=`repeat(${Math.ceil(n/best)},minmax(0,1fr))`;}
let lod=0,slowN=0,fastN=0;
let rr=0,perFrame=1,clk=0,gaz=0,gel=0,gdrag=null,idleN=0;
['click','resize','pointerup'].forEach(ev=>window.addEventListener(ev,()=>{idleN=0;},true));
function cardT(c,now){const P=15,H=3.5;const t=((now/1000)%(P+H))/P;return Math.min(1,t);}
function drawCard(c,now,q){if(!R.ready()||!R.has(c.m))return;if(!fit(c.cv,q))return;const m=c.m;const T=cardT(c,now);
  if(S.mode==='plan'){const i=m.slices.findIndex(x=>x.axis==='y');R.slice(c.ctx,m,m.slices[i],{T,final:false,theme:TH.sheet,line:q*.5});c.pb.style.width=(T*100)+'%';return;}
  const common=S.common?Math.max(...cards.map(k=>k.m.radius)):m.radius;const sc=common*1.36;
  const az=(m.az||-30)+gaz;
  R.view(c.ctx,m,{T,az,el:Math.max(-80,Math.min(80,(m.el||32)+gel)),scale:sc,mode:S.mode,hidden:true,back:true,cut:cutFor(m,S.mode),cutOff:0,cutH:m.cutH||0,theme:TH.paper,line:q*.55,thin:true,oy:0.16});
  const col='#555';scaleBar(c.ctx,c.cv.height/(2*sc),c.cv.width-9*q,c.cv.height-46*q,col);
  c.pb.style.width=(T*100)+'%';}

/* ============================ DETAIL ============================ */
let M=null,panes=[],stageCv=$('#stage canvas'),stageCtx=stageCv.getContext('2d');
function openProject(id){M=CAT.find(m=>m.id===id);if(!M)return;if(R&&R.load)loadHi(M);S.view='detail';S.sel=id;S.T=0;S.play=true;S.hold=0;S.az=M.az||-30;S.el=M.el||32;S.zoom=1;
  S.cut=cutFor(M,S.mode);S.cutOff=0;S.cutH=M.cutH||0;S.big=-1;location.hash='#'+id;
  $('#catalog').classList.remove('on');$('#detail').classList.add('on');buildDetail();syncUI();}
function closeProject(){S.view='catalog';S.sel=null;M=null;history.replaceState(null,'','#');$('#detail').classList.remove('on');$('#catalog').classList.add('on');layoutGrid();}
function step(d){const l=CAT;const i=l.indexOf(M);openProject(l[(i+d+l.length)%l.length].id);}
function phaseAt(T){const b=M.pb;let k=0;for(let i=0;i<M.phases.length;i++)if(T>=b[i])k=i;return k;}
function buildDetail(){
  $('#d-no').innerHTML='<b>'+M.code+'</b> · '+pad2(M.no)+' / '+pad2(CAT.length);$('#d-title').textContent=M.n;{const r=$('#d-rule');r.textContent='Agent rule · '+window.AGX.rule(M.id);r.title=r.textContent;}
  const fx=M.facts.map(f=>`<dt>${f[0]}</dt><dd>${f[1]}</dd>`).join('');
  const sq={documented:'Sequence documented',inferred:'Sequence inferred',schematic:'Schematic model'}[M.seq];
  $('#info').innerHTML=`<div><div class="mono" style="color:var(--mut)">${FAM[M.fam]} · ${STRAT[M.strat]}</div><h2 class="serif">${M.n}</h2><div class="sub">${M.es?('<i class="serif">'+M.es+'</i> · '):''}${M.place}<br>${M.by?M.by+' · ':''}${M.date}</div></div>
  <dl class="facts">${fx}</dl><p class="desc serif">${M.desc}</p>
  ${DIMG[M.id]||DET[M.id]?`<div class="det">${DIMG[M.id]?`<img id="deti" src="det-${M.id}.jpg" alt="">`:'<canvas id="detc"></canvas><ol class="key" id="detk"></ol>'}<span class="mono">Detail · ${DIMG[M.id]||(DET[M.id]||{}).t||''}</span></div>`:'<div class="sp"></div>'}
  <div class="fill1"></div>
  <p class="note"><b>${sq}.</b> ${M.seqNote}</p><p class="note">${M.credit}</p>`;
  const inf=$('#info');inf.classList.remove('t1','t2','t3');for(const c of ['t1','t2','t3']){if(inf.scrollHeight<=inf.clientHeight+1)break;inf.classList.add(c);}
  // timeline ticks
  const tr=$('#track');tr.querySelectorAll('.tick,.tn').forEach(e=>e.remove());
  M.phases.forEach((p,i)=>{const x=M.pb[i]*100;const t=el('i','tick');t.style.left=x+'%';tr.appendChild(t);const n=el('span','tn mono',String(i+1));n.style.left=x+'%';n.title=p.n;tr.appendChild(n);});
  // drawing panes
  const st=$('#strip');st.innerHTML='';panes=[];
  if(SRC[M.id]){const p=el('div','pane srcp');p.innerHTML=`<img src="src-${M.id}.jpg" alt=""><span class="pn mono">Original · ${SRC[M.id]}</span>`;st.appendChild(p);p.onclick=()=>{S.big=S.big==='src'?-1:'src';syncUI();};}
  M.slices.forEach((sl,i)=>{const p=el('div','pane');p.innerHTML=`<canvas></canvas><span class="pn mono">${String.fromCharCode(65+i)} · ${sl.n}</span>`;st.appendChild(p);
    const cv=p.querySelector('canvas');panes.push({sl,el:p,cv,ctx:cv.getContext('2d'),done:false});
    p.onclick=()=>{S.big=S.big===i?-1:i;syncUI();};});
  volume(M);detail();$('#srcbig').src=SRC[M.id]?('src-'+M.id+'.jpg'):'';S.dirty=true;}
function detail(){const c=$('#detc');if(!c)return;const k=$('#detk');if(!k.children.length){k.innerHTML=((DET[M.id]||{}).keys||[]).map(t=>'<li>'+t+'</li>').join('');}const ks=drawDetail(c,M,DPR())||[];if(k.children.length!==ks.length){k.innerHTML=ks.map(t=>'<li>'+t+'</li>').join('');drawDetail(c,M,DPR());}}
function volume(m){if(m._vol)return;const NT=7000,K=24,b=m.block;const pts=[];let s=12345;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
  const st0=SDF.stateAt(m.prims,0);
  for(let i=0;i<NT;i++){const x=b[0]+rnd()*(b[1]-b[0]),y=b[2]+rnd()*(b[3]-b[2]),z=b[4]+rnd()*(b[5]-b[4]);const r=SDF.scene(m,st0,x,y,z,false);if(r[0]<0&&r[1]===0)pts.push([x,y,z]);}
  m._vpp=(b[1]-b[0])*(b[3]-b[2])*(b[5]-b[4])/NT;
  const out=[];for(let k=0;k<=K;k++){const st=SDF.stateAt(m.prims,k/K);let c=0;for(const p of pts){if(SDF.scene(m,st,p[0],p[1],p[2],false)[0]>0)c++;}out.push(c);}
  m._vol={out,K};}
function syncUI(){
  document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode===S.mode));
  document.querySelectorAll('[data-fam]').forEach(b=>b.classList.toggle('on',b.dataset.fam===S.fam));
  document.querySelectorAll('[data-strat]').forEach(b=>b.classList.toggle('on',b.dataset.strat===S.strat));
  document.querySelectorAll('[data-sort]').forEach(b=>b.classList.toggle('on',b.dataset.sort===S.sort));
  document.querySelectorAll('[data-cut]').forEach(b=>b.classList.toggle('on',b.dataset.cut===S.cut));
  document.querySelectorAll('[data-t="cpause"]').forEach(b=>b.classList.toggle('on',S.cpause));
  document.querySelectorAll('[data-speed]').forEach(b=>b.classList.toggle('on',+b.dataset.speed===S.speed));
  document.querySelectorAll('[data-t="common"]').forEach(b=>b.classList.toggle('on',S.common));
  document.querySelectorAll('[data-t="orbit"]').forEach(b=>b.classList.toggle('on',S.orbit));
  document.querySelectorAll('[data-t="night"]').forEach(b=>b.classList.toggle('on',S.theme==='night'));
  document.querySelectorAll('[data-t="loop"]').forEach(b=>b.classList.toggle('on',S.loop));
  $('#pp').textContent=S.play?'❚❚':'▶';
  if(M){const cg=$('#cutgrp');cg.style.visibility=(S.mode!=='lines'&&S.mode!=='plan'&&S.big===-1)?'visible':'hidden';
    const sl=$('#cutpos');if(S.cut==='plan'){sl.min=M.block[2];sl.max=M.block[3];sl.step=0.05;sl.value=S.cutH;}else{sl.min=-M.radius*0.8;sl.max=M.radius*0.8;sl.step=0.05;sl.value=S.cutOff;}
    sl.style.visibility=(S.cut==='none'||S.mode==='lines'||S.mode==='plan'||S.big!==-1)?'hidden':'visible';
    const big=S.big!==-1;panes.forEach((p,i)=>p.el.classList.toggle('on',i===S.big));const sp=document.querySelector('.srcp');if(sp)sp.classList.toggle('on',S.big==='src');$('#srcbig').style.display=S.big==='src'?'block':'none';$('#to3d').style.display=big?'':'none';$('#modegrp').style.display=big?'none':'';$('#cap').style.display=S.big==='src'?'none':'';}
  S.dirty=true;}
const fm=v=>(Math.round(v*10)/10).toFixed(v>=20?0:1);
function dimLine(ctx,a,b,txt,r,off){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<26*r)return;const nx=-dy/L,ny=dx/L,o=(off||0)*r;
  const A=[a[0]+nx*o,a[1]+ny*o],B=[b[0]+nx*o,b[1]+ny*o];ctx.save();ctx.strokeStyle=ctx.fillStyle='#111';ctx.lineWidth=.55*r;ctx.setLineDash([]);
  ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);if(o){ctx.moveTo(a[0]+nx*o*.25,a[1]+ny*o*.25);ctx.lineTo(A[0]+nx*3*r,A[1]+ny*3*r);ctx.moveTo(b[0]+nx*o*.25,b[1]+ny*o*.25);ctx.lineTo(B[0]+nx*3*r,B[1]+ny*3*r);}ctx.stroke();
  ctx.lineWidth=.9*r;const t=3.2*r,ux=dx/L,uy=dy/L;for(const P of [A,B]){ctx.beginPath();ctx.moveTo(P[0]-(ux+nx)*t,P[1]-(uy+ny)*t);ctx.lineTo(P[0]+(ux+nx)*t,P[1]+(uy+ny)*t);ctx.stroke();}
  let an=Math.atan2(dy,dx);if(an>Math.PI/2+.01||an<-Math.PI/2-.01)an+=Math.PI;ctx.translate((A[0]+B[0])/2,(A[1]+B[1])/2);ctx.rotate(an);ctx.font=8.2*r+'px ui-monospace,Menlo,monospace';ctx.textAlign='center';
  const w=ctx.measureText(txt).width;ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(-w/2-2*r,-11*r,w+4*r,9*r);ctx.fillStyle='#111';ctx.fillText(txt,0,-3.5*r);ctx.restore();}
// axis-aligned clear sizes of the excavated rooms, for annotation
// bounds of the excavation proper: voids only, leaving out open cuts that run to the edge of the terrain block
function dbox(m){if(m._db)return m._db;const b=m.block,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];let n=0;
  m.prims.forEach(p=>{if(p.op!==1&&p.op!==4)return;const a=aabb(p);if(open(m,a))return;n++;for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],a[0][k]);hi[k]=Math.max(hi[k],a[1][k]);}});
  if(!n)return m._db=[m.ilo,m.ihi];for(let k=0;k<3;k++){lo[k]=Math.max(lo[k],b[k*2]);hi[k]=Math.min(hi[k],b[k*2+1]);}return m._db=[lo,hi];}
function aabb(p){const hx=p.h[0]+(p.rep[1]-1)/2*p.rep[0],hz=(p.ty===2?p.h[0]:p.h[2])+(p.rep[3]-1)/2*p.rep[2],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(let k=0;k<8;k++){const v=SDF.qrot(p.q,[(k&1?hx:-hx),(k&2?p.h[1]:-p.h[1]),(k&4?hz:-hz)]);for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p.c[a]+v[a]);hi[a]=Math.max(hi[a],p.c[a]+v[a]);}}return [lo,hi];}
function open(m,a){const b=m.block;return a[0][0]<=b[0]+.3||a[1][0]>=b[1]-.3||a[0][2]<=b[4]+.3||a[1][2]>=b[5]-.3||a[1][1]>=b[3]-.8;}
function rooms(m){if(m._rooms)return m._rooms;const out=[];m.prims.forEach(p=>{if(p.op!==1&&p.op!==4)return;if(open(m,aabb(p)))return;const q=p.q;if(Math.abs(q[0])>1e-3||Math.abs(q[2])>1e-3)return;
    const y90=Math.abs(Math.abs(q[1])-Math.SQRT1_2)<1e-3,y0=Math.abs(q[1])<1e-3;if(!y90&&!y0)return;
    if(p.ty===2){if(p.h[0]>=1)out.push({c:p.c,r:p.h[0],hy:p.h[1]});return;}if(p.ty>1)return;
    const hx=y90?p.h[2]:p.h[0],hz=y90?p.h[0]:p.h[2];if(Math.min(hx,hz)<0.8||Math.max(hx,hz)>0.45*(m.block[1]-m.block[0])&&Math.max(hx,hz)>0.45*(m.block[5]-m.block[4]))return;
    out.push({c:p.c,hx,hy:p.h[1],hz,R:p.ty===1?p.w:0,ax:y90?'x':'z'});});return m._rooms=out;}
function overlaySlice(ctx,f,sl,idx,big){const r=ctx.canvas.width/(ctx.canvas.clientWidth||ctx.canvas.width);ctx.save();
  // section marks on plans
  if(sl.axis==='y'){ctx.strokeStyle='#111';ctx.fillStyle='#111';ctx.lineWidth=.8*r;ctx.setLineDash([8*r,3*r,1.5*r,3*r]);ctx.font=(big?11:9)*r+'px ui-monospace,Menlo,monospace';
    M.slices.forEach((o,j)=>{if(o.axis==='y')return;let a,b;if(o.axis==='x'){a=f.toPx([o.at,sl.at,M.block[4]]);b=f.toPx([o.at,sl.at,M.block[5]]);}else{a=f.toPx([M.block[0],sl.at,o.at]);b=f.toPx([M.block[1],sl.at,o.at]);}
      const cl=v=>[Math.max(6*r,Math.min(f.w-6*r,v[0])),Math.max(16*r,Math.min(f.h-8*r,v[1]))];a=cl(a);b=cl(b);
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.setLineDash([]);const L=String.fromCharCode(65+j);
      if(o.axis==='x'){ctx.textAlign='center';ctx.fillText(L,a[0],Math.min(a[1],b[1])+ (a[1]<b[1]?-3*r:0)+10*r);}else{ctx.textAlign='left';ctx.fillText(L,Math.min(a[0],b[0])+3*r,a[1]-3*r);}
      ctx.setLineDash([8*r,3*r,1.5*r,3*r]);});ctx.setLineDash([]);}
  // stairs and ramps, projected on the plan with their treads
  if(sl.axis==='y'){ctx.save();ctx.strokeStyle='#111';M.prims.forEach(p=>{const s=p.st;if(!s)return;const a=f.toPx([s.p0[0],sl.at,s.p0[2]]),b=f.toPx([s.p1[0],sl.at,s.p1[2]]),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<6*r)return;
      const ux=dx/len,uy=dy/len,hw=Math.hypot(...f.toPx([s.p0[0]+s.w/2,sl.at,s.p0[2]]).map((v,i)=>v-a[i]))||Math.hypot(...f.toPx([s.p0[0],sl.at,s.p0[2]+s.w/2]).map((v,i)=>v-a[i])),nx=-uy*hw,ny=ux*hw;
      ctx.lineWidth=.5*r;ctx.setLineDash([3*r,2*r]);ctx.beginPath();ctx.moveTo(a[0]+nx,a[1]+ny);ctx.lineTo(b[0]+nx,b[1]+ny);ctx.moveTo(a[0]-nx,a[1]-ny);ctx.lineTo(b[0]-nx,b[1]-ny);ctx.stroke();ctx.setLineDash([]);
      if(s.stair){const n=Math.max(2,Math.min(Math.round(Math.abs(s.p1[1]-s.p0[1])/0.2),Math.floor(len/(2.2*r))));ctx.lineWidth=.4*r;ctx.beginPath();for(let k=1;k<n;k++){const x=a[0]+dx*k/n,y=a[1]+dy*k/n;ctx.moveTo(x+nx,y+ny);ctx.lineTo(x-nx,y-ny);}ctx.stroke();}
      const up=s.p1[1]>s.p0[1]?1:-1,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,h=4*r;ctx.lineWidth=.6*r;ctx.beginPath();ctx.moveTo(mx-ux*h*2*up,my-uy*h*2*up);ctx.lineTo(mx+ux*h*2*up,my+uy*h*2*up);ctx.moveTo(mx+ux*h*2*up-ux*h*up+nx*.45,my+uy*h*2*up-uy*h*up+ny*.45);ctx.lineTo(mx+ux*h*2*up,my+uy*h*2*up);ctx.lineTo(mx+ux*h*2*up-ux*h*up-nx*.45,my+uy*h*2*up-uy*h*up-ny*.45);ctx.stroke();});ctx.restore();}
  // room labels
  const first=M.slices.findIndex(s=>s.axis==='y');
  ctx.fillStyle='#1b1b1a';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic '+(big?13:9.5)*r+'px "Iowan Old Style","Palatino Linotype",Georgia,serif';
  (M.labels||[]).forEach(l=>{const on=l.s?l.s.includes(idx):idx===first;if(!on)return;const p=f.toPx(l.p);if(p[0]<8||p[0]>f.w-8||p[1]<8||p[1]>f.h-8)return;
    const w=ctx.measureText(l.t).width;ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(p[0]-w/2-2*r,p[1]-6*r,w+4*r,12*r);ctx.fillStyle='#1b1b1a';ctx.fillText(l.t,p[0],p[1]);});
  // overall dimensions of the excavation, levels, room sizes and radii
  const lo=dbox(M)[0],hi=dbox(M)[1];
  if(sl.axis==='y'){dimLine(ctx,f.toPx([hi[0],sl.at,lo[2]]),f.toPx([lo[0],sl.at,lo[2]]),fm(hi[0]-lo[0])+' m',r,-(big?26:13));dimLine(ctx,f.toPx([hi[0],sl.at,hi[2]]),f.toPx([hi[0],sl.at,lo[2]]),fm(hi[2]-lo[2])+' m',r,-(big?26:13));}
  else{const a=sl.axis==='x'?[sl.at,lo[1],lo[2]]:[hi[0],lo[1],sl.at],b=sl.axis==='x'?[sl.at,lo[1],hi[2]]:[lo[0],lo[1],sl.at];    dimLine(ctx,f.toPx(a),f.toPx(b),fm(sl.axis==='x'?hi[2]-lo[2]:hi[0]-lo[0])+' m',r,(big?26:13));
    const t=sl.axis==='x'?[sl.at,hi[1],lo[2]]:[hi[0],hi[1],sl.at];dimLine(ctx,f.toPx(t),f.toPx(a),fm(hi[1]-lo[1])+' m',r,(big?26:13));
    ctx.save();ctx.font=7.6*r+'px ui-monospace,Menlo,monospace';ctx.fillStyle='#111';ctx.strokeStyle='#111';ctx.lineWidth=.6*r;ctx.textAlign='left';
    for(const y of [lo[1],hi[1]]){const P=f.toPx(sl.axis==='x'?[sl.at,y,hi[2]]:[lo[0],y,sl.at]);const x=Math.min(f.w-46*r,P[0]+8*r);ctx.beginPath();ctx.moveTo(x,P[1]);ctx.lineTo(x+16*r,P[1]);ctx.moveTo(x+3*r,P[1]-5*r);ctx.lineTo(x+8*r,P[1]);ctx.lineTo(x+13*r,P[1]-5*r);ctx.closePath();ctx.stroke();ctx.fillText((y>=0?'+':'−')+Math.abs(y).toFixed(2),x+18*r,P[1]-2*r);}ctx.restore();}
  ctx.save();ctx.font=(big?8.6:6.6)*r+'px ui-monospace,Menlo,monospace';ctx.textAlign='center';ctx.fillStyle='#111';ctx.strokeStyle='#111';ctx.lineWidth=.55*r;
  rooms(M).forEach(o=>{const c=o.c;
    if(sl.axis==='y'){if(Math.abs(c[1]-sl.at)>o.hy)return;const P=f.toPx([c[0],sl.at,c[2]]);if(P[0]<20*r||P[0]>f.w-20*r||P[1]<20*r||P[1]>f.h-14*r)return;
      if(o.r){const Q=f.toPx([c[0]-o.r*.707,sl.at,c[2]+o.r*.707]);ctx.beginPath();ctx.moveTo(P[0],P[1]);ctx.lineTo(Q[0],Q[1]);ctx.stroke();ctx.beginPath();ctx.arc(P[0],P[1],1.4*r,0,7);ctx.fill();if(big||o.r/f.px>26*r)ctx.fillText('R '+fm(o.r),(P[0]+Q[0])/2+12*r,(P[1]+Q[1])/2+9*r);}
      else if(big&&2*o.hx/f.px>34*r&&2*o.hz/f.px>22*r)ctx.fillText(fm(2*o.hx)+' × '+fm(2*o.hz),P[0],P[1]+(big?15:9)*r);}
    else if(big&&o.R&&!o.r){const on=sl.axis==='x'?(o.ax==='x'&&Math.abs(c[0]-sl.at)<o.hx):(o.ax==='z'&&Math.abs(c[2]-sl.at)<o.hz);if(!on)return;
      const cy=c[1]+o.hy-o.R,top=f.toPx(sl.axis==='x'?[sl.at,c[1]+o.hy,c[2]]:[c[0],c[1]+o.hy,sl.at]),ce=f.toPx(sl.axis==='x'?[sl.at,cy,c[2]]:[c[0],cy,sl.at]);
      if(2*o.hx/f.px<40*r)return;const k=.6;const Q=[ce[0]+(top[1]-ce[1])*-k*.8,ce[1]+(top[1]-ce[1])*k];ctx.beginPath();ctx.moveTo(ce[0],ce[1]);ctx.lineTo(Q[0],Q[1]);ctx.stroke();ctx.fillText('R '+fm(o.R),ce[0],ce[1]+10*r);
      const fl=f.toPx(sl.axis==='x'?[sl.at,c[1]-o.hy,c[2]]:[c[0],c[1]-o.hy,sl.at]);ctx.fillText('h '+fm(2*o.hy),fl[0],fl[1]-5*r);}});
  ctx.restore();scaleBar(ctx,1/f.px,f.w-10*r,f.h-(big?60:9)*r,'#555');}
function planLabels(ctx,f,idx){const r=ctx.canvas.width/(ctx.canvas.clientWidth||ctx.canvas.width);ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic bold '+12.5*r+'px "Iowan Old Style","Palatino Linotype",Georgia,serif';ctx.fillStyle='#111';
  const k=phaseAt(S.T);(M.labels||[]).forEach(l=>{if(l.s&&!l.s.includes(idx))return;const p=f.toPx(l.p);if(SDF.scene(M,SDF.stateAt(M.prims,S.T),l.p[0],M.slices[idx].at,l.p[2],false)[0]<0)return;ctx.fillText(l.t,p[0],p[1]);});ctx.restore();}
function drawPane(p,i,q){if(!R.ready()||!R.has(M))return;if(!fit(p.cv,q))return;const f=R.slice(p.ctx,M,p.sl,{T:1,theme:TH.sheet,line:q*.5});overlaySlice(p.ctx,f,p.sl,i,false);p.done=true;}
let q3=1,ema=16,last=0,pr=0;
function drawStage(now){if(!R.ready()||!R.has(M))return;const q=Math.max(0.55,Math.min(DPR(),q3));if(!fit(stageCv,q))return;
  if(S.big==='src')return;
  if(S.mode==='plan'&&S.big===-1){const i=M.slices.findIndex(x=>x.axis==='y');const sl=M.slices[i];const f=R.slice(stageCtx,M,sl,{T:S.T,final:false,theme:TH.sheet,line:q*.6});planLabels(stageCtx,f,i);scaleBar(stageCtx,1/f.px,f.w-14*q,f.h-62*q,'#555');return;}
  if(S.big>=0){const sl=M.slices[S.big];const f=R.slice(stageCtx,M,sl,{T:1,theme:TH.sheet,line:q*.6});overlaySlice(stageCtx,f,sl,S.big,true);return;}
  const sc=M.radius*0.9/S.zoom;
  const pj=R.view(stageCtx,M,{back:true,hi:true,oy:0.07,T:S.T,az:S.az,el:S.el,scale:sc,mode:S.mode,hidden:true,cut:S.cut,cutOff:S.cutOff,cutH:S.cutH,theme:TH.paper,line:q*.6,thin:true});
  axoDims(stageCtx,pj,q);
  const ppm=stageCv.height/(2*sc);scaleBar(stageCtx,ppm,stageCv.width-14*q,stageCv.height-62*q,'#555');spoil(stageCtx,ppm,q);}
function axoDims(ctx,pj,q){const lo=dbox(M)[0],hi=dbox(M)[1],y=lo[1];const az=((S.az%360)+360)%360;
  // put the two plan dimensions on the edges nearest the viewer, the height on the left-most vertical
  const sx=Math.sin(az*SDF.D2R)>0?hi[0]:lo[0],sz=Math.cos(az*SDF.D2R)>0?hi[2]:lo[2],ox=sx===hi[0]?lo[0]:hi[0],oz=sz===hi[2]?lo[2]:hi[2];
  ctx.save();ctx.strokeStyle='#111';ctx.lineWidth=.45*q;ctx.setLineDash([1.5*q,2.5*q]);ctx.globalAlpha=.55;
  const E=(a,b)=>{const A=pj(a),B=pj(b);ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();};
  for(const yy of [lo[1],hi[1]]){E([lo[0],yy,lo[2]],[hi[0],yy,lo[2]]);E([hi[0],yy,lo[2]],[hi[0],yy,hi[2]]);E([hi[0],yy,hi[2]],[lo[0],yy,hi[2]]);E([lo[0],yy,hi[2]],[lo[0],yy,lo[2]]);}
  for(const c of [[lo[0],lo[2]],[hi[0],lo[2]],[hi[0],hi[2]],[lo[0],hi[2]]])E([c[0],lo[1],c[1]],[c[0],hi[1],c[1]]);ctx.restore();
  const sgn=(a,b)=>{const A=pj(a),B=pj(b);return (B[0]-A[0])*1>0?1:-1;};
  let a=[lo[0],y,sz],b=[hi[0],y,sz];dimLine(ctx,pj(a),pj(b),fm(hi[0]-lo[0])+' m',q,14*sgn(a,b)*(pj(a)[1]+pj(b)[1]>pj([lo[0],y,oz])[1]+pj([hi[0],y,oz])[1]?1:-1));
  a=[sx,y,lo[2]];b=[sx,y,hi[2]];dimLine(ctx,pj(a),pj(b),fm(hi[2]-lo[2])+' m',q,14*sgn(a,b)*(pj(a)[1]+pj(b)[1]>pj([ox,y,lo[2]])[1]+pj([ox,y,hi[2]])[1]?1:-1));
  const cs=[[lo[0],lo[2]],[hi[0],lo[2]],[hi[0],hi[2]],[lo[0],hi[2]]].sort((u,v)=>pj([u[0],y,u[1]])[0]-pj([v[0],y,v[1]])[0])[0];
  dimLine(ctx,pj([cs[0],hi[1],cs[1]]),pj([cs[0],lo[1],cs[1]]),fm(hi[1]-lo[1])+' m',q,14);
  // room annotations with leaders
  ctx.save();ctx.font='italic '+9.5*q+'px "Iowan Old Style","Palatino Linotype",Georgia,serif';ctx.fillStyle='#111';ctx.strokeStyle='#111';ctx.lineWidth=.5*q;
  const first=M.slices.findIndex(s=>s.axis==='y');(M.labels||[]).forEach((l,i)=>{if(l.s&&!l.s.includes(first))return;const P=pj([l.p[0],l.p[1]+1.2,l.p[2]]);const up=(26+((i*37)%3)*13)*q,dx=(i%2?1:-1)*14*q;
    ctx.beginPath();ctx.arc(P[0],P[1],1.5*q,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(P[0],P[1]);ctx.lineTo(P[0]+dx,P[1]-up);ctx.lineTo(P[0]+dx+(i%2?10:-10)*q,P[1]-up);ctx.stroke();
    ctx.textAlign=i%2?'left':'right';const tx=P[0]+dx+(i%2?12:-12)*q,ty=P[1]-up+3*q;const w=ctx.measureText(l.t).width;ctx.fillStyle='rgba(251,251,249,.85)';ctx.fillRect(i%2?tx-1:tx-w-1,ty-9*q,w+2,12*q);ctx.fillStyle='#111';ctx.fillText(l.t,tx,ty);});
  ctx.restore();}
// the material taken out so far, as a block at the scale of the model
function spoil(ctx,ppm,q){const m3=volNow();if(m3<0.5)return;
  ctx.save();ctx.fillStyle='#111';ctx.textAlign='right';ctx.font=(9.5*q)+'px ui-monospace,Menlo,monospace';
  const r3=m3>=1000?Math.round(m3/100)*100:m3>=100?Math.round(m3/10)*10:Math.round(m3);
  ctx.fillText('EXTRACTED SO FAR ≈ '+r3.toLocaleString('en-US')+' m³',ctx.canvas.width-14*q,ctx.canvas.height-78*q);ctx.restore();}
function volNow(){const v=M._vol;const f=S.T*v.K,i=Math.min(v.K-1,Math.floor(f));return (v.out[i]+(v.out[i+1]-v.out[i])*(f-i))*M._vpp;}
let lastPh=-1;
function drawHud(){const k=phaseAt(S.T);
  $('#fill').style.width=(S.T*100)+'%';$('#knob').style.left=(S.T*100)+'%';
  if(k!==lastPh||S.dirty){lastPh=k;const p=M.phases[k];$('#cap').innerHTML=`<span class="mono ph">Phase ${k+1} of ${M.phases.length}</span><b class="serif">${p.n}</b><p>${p.d}</p>`;
    $('#track').querySelectorAll('.tn').forEach((b,i)=>b.classList.toggle('on',i===k));}
}

/* ============================ LOOP ============================ */
const STILL=/still/.test(location.search);
let restNow=false;
let nLoaded=0;
function loadAll(){const q=CAT.slice();const next=()=>{const m=q.shift();if(!m)return;R.load(m.id,'lo').then(()=>{nLoaded++;idleN=0;$('#prep').style.display='none';if(M===m){S.dirty=true;window.dispatchEvent(new Event('resize'));}},e=>{window.GLWHY=String(e&&e.message||e);}).then(next);};next();next();}
function loadHi(m){R.load(m.id,'lo').catch(()=>{});R.load(m.id,'hi').then(()=>{if(M===m){S.dirty=true;window.dispatchEvent(new Event('resize'));}},()=>{});}
let rdy=false,rdyB=false;const t00=performance.now();
function tick(now){if(!STILL)requestAnimationFrame(tick);
  if(!rdy){if(R.failed()){$('#prep').style.display='none';$('#err').style.display='flex';$('#err-why').textContent='Reason reported · '+(window.GLWHY||'unknown');window.__cave.nogl=true;return;}if(!R.ready()){const w=(performance.now()-t00)/1000;if(w>12)$('#prep').textContent='The graphics driver is still building the drawings ('+Math.round(w)+' s). The agentic excavation already works.';return;}rdy=true;loadAll();}
  const dt=Math.min(0.1,(now-last)/1000||0.016);last=now;ema=ema*0.9+dt*1000*0.1;
  if(S.view==='catalog'){
    if(ema>30&&perFrame>1)perFrame--;else if(ema<19&&perFrame<cards.length)perFrame++;
    if(ema>34&&perFrame===1){fastN=0;if(++slowN>20&&lod<3){lod++;slowN=0;}}else if(ema<17){slowN=0;if(++fastN>300&&lod>0){lod--;fastN=0;}}
    const q=Math.min(DPR(),1.25)*[1,.8,.62,.5][lod];
    clk+=dt*1000*(S.cpause?0:S.speed);if(S.orbit&&!gdrag)gaz=(gaz+dt*7)%360;const still=S.cpause&&!S.orbit&&!gdrag;if(!still)idleN=0;const n=still&&idleN>=cards.length?0:Math.min(perFrame,cards.length);for(let i=0;i<n;i++){rr=(rr+1)%cards.length;drawCard(cards[rr],clk,q);if(still)idleN++;}
    cards.forEach(c=>{if(c.hov&&cards[rr]!==c)drawCard(c,clk,q);});
    return;}
  if(!M)return;let moving=false;
  if(S.play){if(S.hold>0){S.hold-=dt;if(S.hold<=0){if(S.loop)S.T=0;else S.play=false,syncUI();}}
    else{S.T+=dt*S.speed/26;if(S.T>=1){S.T=1;S.hold=2.6;}}moving=true;}
  if(S.orbit&&!drag&&S.big===-1&&S.mode!=='plan'){S.az+=dt*8;moving=true;}
  {const r=!moving&&!drag;if(r!==restNow){restNow=r;S.dirty=true;}}
  if(moving||S.dirty){
    if(ema>36)q3=Math.max(0.55,q3*0.94);else if(ema<20)q3=Math.min(DPR(),q3*1.03);
    drawStage(now);drawHud();
    // drawings: one pane per frame when time moves, all when dirty
    panes.forEach((p,i)=>{if(!p.done)drawPane(p,i,DPR());});
    S.dirty=false;}}

/* ============================ EVENTS ============================ */
let drag=null;
const stage=$('#stage');
document.addEventListener('click',e=>{const b=e.target.closest('[data-nav]');if(b&&M)step(+b.dataset.nav);});
$('#infobtn').addEventListener('click',()=>{const on=$('#detail').classList.toggle('info');$('#infobtn').textContent=on?'Close':'Info';$('#infobtn').classList.toggle('on',on);$('#infobtn').setAttribute('aria-expanded',on);});
stage.addEventListener('pointerdown',e=>{if(e.target.closest('.ov,#tl'))return;if(S.big!==-1)return;drag={x:e.clientX,y:e.clientY,az:S.az,el:S.el};if(S.orbit){S.orbit=false;syncUI();}stage.classList.add('drag');stage.setPointerCapture(e.pointerId);});
stage.addEventListener('pointermove',e=>{if(!drag)return;S.az=drag.az-(e.clientX-drag.x)*0.4;S.el=Math.max(-80,Math.min(80,drag.el+(e.clientY-drag.y)*0.3));S.dirty=true;});
const endDrag=()=>{drag=null;stage.classList.remove('drag');};stage.addEventListener('pointerup',endDrag);stage.addEventListener('pointercancel',endDrag);
stage.addEventListener('wheel',e=>{e.preventDefault();S.zoom=Math.max(0.5,Math.min(5,S.zoom*Math.exp(-e.deltaY*0.0012)));S.dirty=true;},{passive:false});
stage.addEventListener('dblclick',e=>{if(e.target.closest('.ov,#tl'))return;S.az=M.az||-30;S.el=M.el||32;S.zoom=1;S.dirty=true;});
// the whole catalogue turns together: drag as in Rhino, double-click to reset
grid.addEventListener('pointerdown',e=>{if(S.mode==='plan'||e.button>1)return;delete grid.dataset.moved;gdrag={x:e.clientX,y:e.clientY,az:gaz,el:gel,id:e.pointerId,on:false};});
window.addEventListener('pointermove',e=>{if(!gdrag)return;const dx=e.clientX-gdrag.x,dy=e.clientY-gdrag.y;if(!gdrag.on){if(Math.hypot(dx,dy)<5)return;gdrag.on=true;grid.dataset.moved='1';grid.style.cursor='grabbing';if(S.orbit){S.orbit=false;syncUI();}}
  gaz=gdrag.az-dx*0.4;gel=Math.max(-110,Math.min(48,gdrag.el+dy*0.3));});
const gEnd=()=>{if(gdrag){grid.style.cursor='';gdrag=null;}};window.addEventListener('pointerup',gEnd);window.addEventListener('pointercancel',gEnd);
grid.addEventListener('dblclick',()=>{gaz=0;gel=0;});
const track=$('#track');let scrub=false;const setT=e=>{const r=track.getBoundingClientRect();S.T=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));S.hold=0;S.dirty=true;};
track.addEventListener('pointerdown',e=>{scrub=true;track.setPointerCapture(e.pointerId);setT(e);});track.addEventListener('pointermove',e=>{if(scrub)setT(e);});track.addEventListener('pointerup',()=>scrub=false);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.mode){S.mode=d.mode;if(M)S.cut=cutFor(M,S.mode);}else if(d.fam){S.fam=d.fam;buildGrid();}else if(d.strat){S.strat=d.strat;buildGrid();}else if(d.sort){S.sort=d.sort;buildGrid();}
  else if(d.cut){S.cut=d.cut;}else if(d.t==='cpause'){S.cpause=!S.cpause;}else if(d.speed){S.speed=+d.speed;S.cpause=false;}
  else if(d.t==='crestart'){clk=0;if(M){S.T=0;S.hold=0;S.play=true;S.dirty=true;}}else if(d.t==='common')S.common=!S.common;else if(d.t==='orbit')S.orbit=!S.orbit;else if(d.t==='loop')S.loop=!S.loop;
  else if(b.id==='pp'){S.play=!S.play;if(S.play&&S.T>=1){S.T=0;S.hold=0;}}else if(b.id==='back')return closeProject();else if(b.id==='prev')return step(-1);else if(b.id==='next')return step(1);
  else if(b.id==='to3d'){S.big=-1;}else return;
  syncUI();});
$('#cutpos').addEventListener('input',e=>{if(S.cut==='plan')S.cutH=+e.target.value;else S.cutOff=+e.target.value;S.dirty=true;});
window.addEventListener('keydown',e=>{if(S.view!=='detail')return;
  if(e.key==='Escape'){S.big!==-1?(S.big=-1,syncUI()):closeProject();}else if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);
  else if(e.key===' '){e.preventDefault();$('#pp').click();}else if('1234'.includes(e.key)){S.mode=['cast','plan','lines','section'][+e.key-1];S.cut=cutFor(M,S.mode);syncUI();}});
window.addEventListener('resize',()=>{panes.forEach(p=>p.done=false);if(M)detail();layoutGrid();if(M){const inf=$('#info');inf.classList.remove('t1','t2','t3');for(const c of ['t1','t2','t3']){if(inf.scrollHeight<=inf.clientHeight+1)break;inf.classList.add(c);}}S.dirty=true;});
window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(id&&id!==S.sel&&CAT.find(m=>m.id===id))openProject(id);else if(!id&&S.view==='detail')closeProject();});

buildGrid();syncUI();
const h0=location.hash.slice(1);if(h0&&CAT.find(m=>m.id===h0))openProject(h0);
requestAnimationFrame(tick);
window.__cave={R,TH:TH.paper,S,CAT,openProject,closeProject,syncUI,tick,all:(now)=>{const q=1;cards.forEach(c=>drawCard(c,now,q));}};
})();
