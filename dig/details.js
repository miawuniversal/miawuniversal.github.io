/* Detail drawings: one line drawing per project, drawn in metres (y up). Schematic unless the caption says otherwise. */
(function(root){
// leader labels are collected, then set in a left and a right margin column so they never sit on the drawing
function measure(ctx,d,r){const L=[];const px=new Proxy({},{get:(t,k)=>k==='lead'?(txt,x,y)=>{L.push({t:txt,x,y});return px;}:(k==='s'||k==='r'?1:()=>px)});try{d.d(px);}catch(e){}
  ctx.font='italic '+9.2*r+'px "Iowan Old Style","Palatino Linotype",Georgia,serif';const c=d.ox||0;let mL=0,mR=0;L.forEach(l=>{const w=ctx.measureText(l.t).width+16*r;if(l.x<c)mL=Math.max(mL,w);else mR=Math.max(mR,w);});return {mL,mR};}
function G(ctx,W,H,d,r){const s=Math.min(W/d.w,H/d.h)*0.86,cx=W/2-(d.ox||0)*s,by=H-(H-d.h*s)/2;
  const X=x=>cx+x*s,Y=y=>by-y*s;ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#111';ctx.fillStyle='#111';ctx.lineWidth=.8*r;const labs=[];let seed=7;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  const path=p=>{ctx.beginPath();ctx.moveTo(X(p[0]),Y(p[1]));for(let i=2;i<p.length;i+=2)ctx.lineTo(X(p[i]),Y(p[i+1]));};
  const g={s,r,
   L(...p){path(p);ctx.stroke();return g;},
   P(p,fill){path(p);ctx.closePath();if(fill){ctx.save();ctx.fillStyle=fill;ctx.fill();ctx.restore();}ctx.stroke();return g;},
   R(x,y,w,h,fill){return g.P([x,y,x+w,y,x+w,y+h,x,y+h],fill);},
   E(x,y,rx,ry,fill,a0,a1){ctx.beginPath();ctx.ellipse(X(x),Y(y),rx*s,ry*s,0,0,Math.PI*2);if(fill){ctx.save();ctx.fillStyle=fill;ctx.fill();ctx.restore();}ctx.stroke();return g;},
   // cut ground or rock: stippled, denser toward the outline
   H(p,sp){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,X(p[i]));x1=Math.max(x1,X(p[i]));y0=Math.min(y0,Y(p[i+1]));y1=Math.max(y1,Y(p[i+1]));}
     ctx.save();path(p);ctx.closePath();ctx.clip();const n=Math.min(9000,(x1-x0)*(y1-y0)/(r*r)/((sp||5)*2.1));ctx.fillStyle='#111';for(let i=0;i<n;i++){ctx.beginPath();ctx.arc(x0+rnd()*(x1-x0),y0+rnd()*(y1-y0),(.35+rnd()*.3)*r,0,7);ctx.fill();}
     ctx.restore();ctx.save();ctx.lineWidth=1.25*r;path(p);ctx.closePath();ctx.stroke();ctx.restore();return g;},
   T(t,x,y,al){ctx.save();ctx.font='italic '+9.2*r+'px "Iowan Old Style","Palatino Linotype",Georgia,serif';ctx.textAlign=al||'left';ctx.fillText(t,X(x),Y(y));ctx.restore();return g;},
   W(w){ctx.lineWidth=w*.75*r;return g;},D(on){ctx.setLineDash(on?[3*r,2.5*r]:[]);return g;},
   // standing figure, 1.7 m, as a solid silhouette
   man(x,y){y=y||0;const q=[.04,1.5,.2,1.44,.24,1.1,.25,.82,.22,.78,.17,.82,.16,1.1,.15,1.28,.13,1.0,.16,.86,.14,.45,.12,.06,.19,0,.03,0,.04,.42,.01,.8,0,.8,-.02,.42,-.05,0,-.2,0,-.13,.06,-.15,.45,-.17,.86,-.13,1.0,-.15,1.28,-.17,1.1,-.19,.82,-.24,.78,-.26,.84,-.24,1.1,-.2,1.44,-.04,1.5];
     ctx.save();ctx.fillStyle='#222';ctx.beginPath();for(let i=0;i<q.length;i+=2){const px_=X(x+q[i]),py=Y(y+q[i+1]);i?ctx.lineTo(px_,py):ctx.moveTo(px_,py);}ctx.closePath();ctx.fill();ctx.beginPath();ctx.ellipse(X(x),Y(y+1.6),.085*s,.105*s,0,0,7);ctx.fill();ctx.restore();return g;},
   dim(x1,y1,x2,y2,t){ctx.save();ctx.lineWidth=.5*r;const A=[X(x1),Y(y1)],B=[X(x2),Y(y2)];ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,k=3*r;ctx.lineWidth=.8*r;
     for(const P of [A,B]){ctx.beginPath();ctx.moveTo(P[0]-(ux-uy)*k,P[1]-(uy+ux)*k);ctx.lineTo(P[0]+(ux-uy)*k,P[1]+(uy+ux)*k);ctx.stroke();}
     let an=Math.atan2(dy,dx);if(an>Math.PI/2+.01||an<-Math.PI/2-.01)an+=Math.PI;ctx.translate((A[0]+B[0])/2,(A[1]+B[1])/2);ctx.rotate(an);ctx.font=7.8*r+'px ui-monospace,Menlo,monospace';ctx.textAlign='center';const w=ctx.measureText(t).width;ctx.fillStyle='#fbfbf9';ctx.fillRect(-w/2-2*r,-10.5*r,w+4*r,8.5*r);ctx.fillStyle='#111';ctx.fillText(t,0,-3.2*r);ctx.restore();return g;},
   lead(t,x,y){labs.push({t,x,y});return g;},
   gl(x0,x1,y){ctx.save();ctx.lineWidth=1.25*r;path([x0,y||0,x1,y||0]);ctx.stroke();ctx.restore();return g;},
   // numbered keynotes: a small bubble just off the element, the text goes in the key under the drawing
   flush(){ctx.save();ctx.font='600 '+7.6*r+'px ui-monospace,Menlo,monospace';ctx.textAlign='center';ctx.textBaseline='middle';const mx=X(d.ox||0),my=by-d.h*s/2,placed=[];
     labs.forEach((l,i)=>{const ax=X(l.x),ay=Y(l.y);let dx=ax-mx,dy=ay-my;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;let k=15*r,bx,byy,tries=0;
       do{bx=Math.max(7*r,Math.min(W-7*r,ax+dx*k));byy=Math.max(7*r,Math.min(H-7*r,ay+dy*k));k+=7*r;tries++;}while(tries<6&&placed.some(q=>Math.hypot(q[0]-bx,q[1]-byy)<13*r));placed.push([bx,byy]);
       ctx.lineWidth=.5*r;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,byy);ctx.stroke();ctx.beginPath();ctx.arc(ax,ay,1.2*r,0,7);ctx.fillStyle='#111';ctx.fill();
       ctx.beginPath();ctx.arc(bx,byy,5.6*r,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=.7*r;ctx.stroke();ctx.fillStyle='#111';ctx.fillText(String(i+1),bx,byy+.4*r);});
     ctx.restore();return labs.map(l=>l.t);}};
  return g;}
const arch=(x0,x1,y0,ys,n)=>{const p=[x0,y0,x0,ys];const c=(x0+x1)/2,rr=(x1-x0)/2;for(let i=0;i<=n;i++){const a=Math.PI-i/n*Math.PI;p.push(c+rr*Math.cos(a),ys+rr*Math.sin(a));}p.push(x1,y0);return p;};
const scheme=(nodes,arrows)=>g=>{nodes.forEach(n=>g.P([n[0]-.7,n[1]-.6,n[0]+.7,n[1]-.6,n[0]+.7,n[1]+.6,n[0]-.7,n[1]+.6]));g.W(.8);arrows.forEach(a=>{const A=nodes[a[0]],B=a[1]<0?[A[0],A[1]-1.6]:nodes[a[1]];const s=a[1]<0?B:A,e=a[1]<0?A:B;g.L(s[0],s[1],e[0],e[1]);const an=Math.atan2(e[1]-s[1],e[0]-s[0]);g.L(e[0]-.3*Math.cos(an-.5),e[1]-.3*Math.sin(an-.5),e[0],e[1],e[0]-.3*Math.cos(an+.5),e[1]-.3*Math.sin(an+.5));g.E(s[0],s[1],.09,.09,'#fff');});};
const DET={
'tipo-fondo':{t:'Growth scheme, after F. Jové',w:4,h:8.4,d:scheme([[0,1],[0,3],[0,5],[0,7]],[[0,-1],[0,1],[1,2],[2,3]])},
'tipo-linea':{t:'Growth scheme, after F. Jové',w:9.4,h:4,d:scheme([[-3.2,2],[-1.6,2],[0,2],[1.6,2],[3.2,2]],[[1,-1],[1,0],[1,2],[2,3],[3,4]])},
'tipo-cruz':{t:'Growth scheme, after F. Jové',w:6,h:5.6,d:scheme([[0,2],[-1.7,2],[1.7,2],[0,4]],[[0,-1],[0,1],[0,2],[0,3]])},
'tipo-mixta':{t:'Growth scheme, after F. Jové',w:8,h:7.4,d:scheme([[0,2],[-1.7,2],[1.7,2],[0,4],[0,6],[3.4,2],[1.9,4.1]],[[0,-1],[0,1],[0,2],[0,3],[3,4],[2,5],[2,6]])},
aguilar:{t:'Rebuilt façade: adobe wall, mud fill and tejaroz (after F. Jové)',w:5.2,h:4.6,d:g=>{g.H([-2.4,0,2.6,0,2.6,-.4,-2.4,-.4]).H([0.2,0,2.6,0,2.6,4.2,1.5,4.2,.2,3.1,.75,2.5,.75,0],6);g.D(1).L(-.25,0,-.6,2.6,.2,3.5).D(0);
  g.R(-.55,0,.4,3.0,'#fff');for(let y=.25;y<3;y+=.25)g.W(.6).L(-.55,y,-.15,y);g.W(1.1).H([-.15,0,.75,0,.75,2.5,.2,3.1,-.15,3.0],3);
  g.L(-1.35,2.95,.6,3.9);for(let i=0;i<5;i++){const x=-1.3+i*.38,y=3.02+i*.19;g.E(x+.1,y+.1,.2,.07);}g.T('tejaroz',-2.4,3.6).T('adobe',-2.3,1.6).T('mud fill',1.0,1.3).T('eroded profile',-2.4,2.4).man(-1.5);}},
belerda:{t:'Front view: balcony above the entrance',w:9,h:6.6,d:g=>{g.gl(-4.5,4.5).W(.9).L(-4.4,0,-4.1,2.5,-3.2,3.4,-3.4,6.2).L(4.4,0,4,2.8,4.2,6.2).L(-3.2,3.4,-1,3.2,.2,2.9,2.6,3.1,4,2.8).W(1.1);
  g.R(-1.6,0,3.6,2.7,'#fff').P(arch(-.9,-.1,0,1.5,8)).R(.6,.9,.7,.8).L(-1.7,2.7,2.1,2.7,2.1,2.85,-1.7,2.85);
  g.R(-2.6,3.6,.9,1.7,'#fff').L(-2.9,3.6,-1.4,3.6).L(-2.9,3.6,-2.9,4.3,-1.4,4.3,-1.4,3.6);for(let x=-2.75;x<-1.45;x+=.18)g.W(.6).L(x,3.6,x,4.3);g.W(1.1).man(3);}},
shibam:{t:'Section: two levels joined by ventilation shafts (after F. Jové)',w:12,h:9.6,d:g=>{g.H([-6,0,-2,0,-2,3,-1.2,5.6,1.5,5.6,2.2,9.2,6,9.2,6,-.5,-6,-.5],6);
  g.P(arch(-1.4,2.4,0,1.2,10),'#fff').P(arch(2.6,5.2,5.6,6.9,10),'#fff').R(1.2,2.9,.35,2.75,'#fff').R(3.7,8.3,.35,.95,'#fff').man(0).man(3.9,5.6).T('lower chamber',-5.6,1.2).T('upper chamber',2.4,4.9);}},
'bodega-276':{t:'Lagar de viga y husillo: the beam press',w:10,h:4.6,d:g=>{g.H([-5,0,5,0,5,-.4,-5,-.4]);g.R(-4.4,1.6,8.4,.38,'#fff').R(-4.8,0,.5,3.4).R(-3.2,0,1.8,.5).R(-3.0,.5,1.4,.9,'#fff').L(-2.3,1.4,-2.3,1.6);
  g.R(3.5,0,.9,.7).L(3.95,.7,3.95,3.6);for(let y=.85;y<3.5;y+=.16)g.W(.6).L(3.82,y,4.08,y+.08);g.W(1.1).R(3.6,1.98,.7,.24,'#fff').T('viga',-1,2.2).T('husillo',4.25,3).T('pesa',4.5,.3).T('pila',-3,1.05).man(1.4);}},
'bodega-343':{t:'Zarcera: the ventilation chimney at the surface',w:5,h:5.4,d:g=>{g.H([-2.5,1.6,-.45,1.6,-.45,0,-2.5,0],6).H([.45,1.6,2.5,1.6,2.5,0,.45,0],6);g.P([-.85,1.6,-.7,3.3,-.45,4.0,0,4.25,.45,4.0,.7,3.3,.85,1.6],'#fff').R(-.22,3.0,.44,.5,'#111');
  for(let y=1.9;y<3.9;y+=.35)g.W(.5).L(-.78+ (y-1.6)*.07,y,.78-(y-1.6)*.07,y);g.W(1.1).D(1).L(-.45,0,-.45,3.3).L(.45,0,.45,3.3).D(0).T('to the sisa',.6,.5).man(1.7,1.6);}},
ajanta:{t:'One bay of the hall: cell, aisle and pillar (schematic)',w:13.5,h:8.4,ox:4.9,d:g=>{const o=a=>a.map((v,i)=>i%2?v+1:v);
  g.H(o([-1.6,-1,11.4,-1,11.4,7.2,-1.6,7.2]),6).P(o([0,.25,0,2.5,2.7,2.5,2.7,2.05,3.5,2.05,3.5,4.1,11.4,4.1,11.4,0,3.5,0,3.5,.25]),'#fff');
  g.R(.1,1.25,1.9,.5,'#fff').P(o([6.15,0,6.15,.35,6.3,.35,6.3,3.3,6.0,3.55,6.0,4.1,7.3,4.1,7.3,3.55,7.0,3.3,7.0,.35,7.15,.35,7.15,0]),'#fff').W(.5);for(let k=1;k<5;k++)g.L(6.3+k*.14,1.5,6.3+k*.14,4.2);
  g.L(6.3,3.9,7.0,3.9).L(6.3,3.6,7.0,3.6).D(1).L(9.8,1,9.8,5.1).L(10.6,1,10.6,5.1).D(0).W(1.1).man(4.7,1).man(8.6,1);
  g.dim(0,.45,2.7,.45,'cell 2.7 m').dim(-.8,1,-.8,5.1,'4.1 m').dim(3.5,5.5,11.4,5.5,'aisle and hall, 19.5 m square');
  g.lead('monk\'s cell',1.4,2.9).lead('stone bed',1,1.6).lead('cell door',3.1,2.4).lead('pillar left standing, painted',6.65,3.1).lead('flat ceiling, painted',8.6,5.1).lead('next pillar beyond',10.2,3.4).lead('basalt',5,6.6);}},
bellcaves:{t:'Section through one bell: shaft in the crust, chamber in the chalk (schematic)',w:24,h:17.4,ox:0,d:g=>{const Y=1,T=15,pr=[];
  for(let i=0;i<=20;i++){const t=i/20;pr.push(-(.55+5.2*(1-Math.pow(1-t,2.2))),Y+12.9*(1-t));}const bell=[-.55,T].concat(pr);for(let i=pr.length-2;i>=0;i-=2)bell.push(-pr[i],pr[i+1]);bell.push(.55,T);
  g.H([-10,0,10,0,10,T,-10,T],6).P(bell,'#fff').D(1).W(.6).L(-10,Y+12.9,-.55,Y+12.9).L(.55,Y+12.9,10,Y+12.9).P(arch(5.1,8.6,Y,Y+2.6,10)).D(0);
  g.W(.5);for(let i=0;i<9;i++){const y=Y+1.2+i*1.15,x=.55+5.2*(1-Math.pow(1-(1-(y-Y)/12.9),2.2));g.L(-x,y,-x+.7,y+.5).L(x,y,x-.7,y+.5);}
  g.W(.6).L(0,T+1.4,0,Y+3.3).R(-.35,Y+2.6,.7,.7,'#fff').W(1.1).gl(-11,-.55,T).gl(.55,11,T).man(-2.4,Y).man(-4.2,T);
  g.dim(-5.75,Y-.5,5.75,Y-.5,'≈ 11 m').dim(8.9,Y,8.9,T,'≈ 14 m').dim(-.55,T+.5,.55,T+.5,'1 m');
  g.lead('shaft through the nari crust',.5,T-1).lead('nari (hard crust)',-7,T-1).lead('soft chalk',-7.5,7).lead('pick marks, dug downward and outward',4.3,6.2).lead('blocks hauled out by rope',0,9).lead('breach into the next bell',6.9,Y+1.6);}},
matera:{t:'Section across the terraces: cave, built front and cistern (schematic)',w:22,h:13.2,ox:6.5,d:g=>{const o=a=>a.map((v,i)=>i%2?v+3.3:v);
  g.H(o([-4,-3.3,17,-3.3,17,9.6,10,9.6,10,4.8,4,4.8,4,0,-4,0]),6).P(o([4,0,4,2.9,8,2.7,11,2.2,11.6,1.2,11.6,0]),'#fff').P(o([10,4.8,10,7.5,13,7.3,15,6.6,15.2,4.8]),'#fff');
  g.P(o([1.5,0,1.5,-.6,.6,-1.5,.4,-2.8,3.3,-2.8,3.1,-1.5,2.1,-.6,2.1,0]),'#fff').D(1).W(.6).L(.5,3.3-1.9,3.2,3.3-1.9).L(4.25,3.3+4.8,4.25,3.3+3).L(4.25,3.3+3,1.8,3.3+.1).D(0).W(1.1);
  g.P(o([.5,0,.5,4.8,4,4.8,4,3,3.4,3.9,2.25,4.3,1.1,3.9,.95,3,.95,0])).W(.5);for(let y=.5;y<4.8;y+=.5)g.L(.5,3.3+y,.95,3.3+y);for(let x=1.2;x<4;x+=.55)g.L(x,3.3+4.45,x,3.3+4.8);
  g.W(.6).R(.5,3.3,.45,2.1,'#fff').W(1.1).gl(-4,.5,3.3).man(6.6,3.3).man(7.2,8.1).man(-2.4,3.3);
  g.dim(4,2.7,11.6,2.7,'7.6 m').dim(-3.2,3.3,-3.2,8.1,'4.8 m');
  g.lead('lamione, built front',2.2,7.2).lead('roof used as street',6.6,8.1).lead('grotta, dug inward',8.6,5).lead('cistern, fed from above',1.9,1.4).lead('upper cave',12.6,9.4).lead('calcarenite',14,4);}},
matmata:{t:'Section through court wall, room and store (schematic)',w:13.4,h:10.4,ox:0,d:g=>{
  g.H([-1,-.6,6.4,-.6,6.4,8.6,-1,8.6,-1,5.0,.3,5.0,.3,3.6,-1,3.6,-1,1.95,.3,1.95,.3,0,-1,0],6);
  g.P(arch(.3,5.6,0,1.25,14),'#fff').P(arch(.3,3.0,3.6,4.6,10),'#fff');g.P([-6.5,0,-1,0,-1,-.6,-6.5,-.6]).W(.5);for(let x=-6.3;x<-1;x+=.45)g.L(x,-.6,x+.3,0);g.W(1.1);
  g.R(3.9,0,1.6,.45,'#fff').R(.9,0,.5,.9,'#fff').E(1.15,1.05,.3,.2,'#fff').L(-1,8.6,-1.9,8.75,-6.5,8.8).W(.7).L(-1.25,8.7,-1.25,4.6).L(-1.25,4.6,-1.05,4.4).W(1.1);
  for(let i=0;i<5;i++)g.W(.6).L(-1,2.3+i*.26,-1.3,2.3+i*.26);g.W(1.1).man(-3.4).man(2.2);
  g.dim(-5.6,0,-5.6,8.8,'≤ 9 m').dim(.3,-1.1,5.6,-1.1,'room').lead('camour (sleeping)',4.4,1.7,6.8,2.6).lead('makhzen (store)',2.2,4.4,6.8,5).lead('rope and toe-holds',-1.25,6.6,-3.2,7.3,'right').lead('bed platform',4.7,.45,6.8,.7).lead('clay and gypsum',5.4,7.4,6.8,7.6);}},
yaodong:{t:'Cave front (yaolian) and cross-section of the vault (schematic)',w:11,h:5.6,ox:1.2,d:g=>{g.gl(-3,7.6);
  const pa=(cx,w,h)=>{const p=[cx-w,0];for(let i=0;i<=24;i++){const u=-1+i/12;p.push(cx+w*u,h*Math.pow(1-u*u,.55));}p.push(cx+w,0);return p;};
  g.P(pa(0,1.6,3.3),'#fff').L(-1.52,2.1,1.52,2.1).R(-1.25,0,.9,2.1).L(-.8,0,-.8,2.1).R(-.05,.95,1.3,1.15).R(-.05,0,1.3,.95);
  g.W(.5);for(let x=.15;x<1.2;x+=.2)g.L(x,.95,x,2.1);for(let y=1.15;y<2.1;y+=.2)g.L(-.05,y,1.25,y);for(let i=-4;i<=4;i++)g.L(i*.33,2.1,i*.2,2.1+Math.sqrt(Math.max(0,1-i*i/17))*1.1);for(let y=.2;y<.95;y+=.19)g.L(-.05,y,1.25,y);g.W(1.1);
  g.H([3.2,-.5,7.6,-.5,7.6,5.2,3.2,5.2],6).P(pa(5.4,1.6,3.3),'#fff').R(6.1,0,.85,.6,'#fff').L(3.2,5.2,7.6,5.2);
  g.dim(-1.6,-.45,1.6,-.45,'3.2 m').dim(-2.3,0,-2.3,3.3,'3.3 m').dim(8.0,3.3,8.0,5.2,'loess').man(-2.75).man(4.6);
  g.lead('fanlight',0,2.7,-2.9,4.4).lead('lattice window',.6,1.5,2.0,4.6).lead('kang',6.5,.6,6.2,1.6);}},
elephanta:{t:'Column of the hall with bracket and beam (schematic, not measured)',w:6.6,h:6.9,d:g=>{g.gl(-3.3,3.3);
  g.H([-3.3,5.52,3.3,5.52,3.3,6.6,-3.3,6.6],5);g.R(-.6,0,1.2,2.55,'#fff').R(-.64,0,1.28,.14,'#fff').R(-.62,2.55,1.24,.1,'#fff').R(-.54,2.65,1.08,.16,'#fff');
  g.P([-.5,2.81,.5,2.81,.47,3.0,-.47,3.0],'#fff').P([-.47,3.0,.47,3.0,.41,4.18,-.41,4.18],'#fff');g.W(.5);for(let i=-4;i<=4;i++)g.L(i*.105,3.0,i*.092,4.18);g.W(1.1);
  g.R(-.44,4.18,.88,.09,'#fff').E(0,4.5,.8,.25,'#fff');g.W(.5);for(let i=-7;i<=7;i++){const k=Math.sqrt(1-i*i/64);g.L(i*.1,4.5-.25*k,i*.1,4.5+.25*k);}g.W(1.1);
  g.R(-.46,4.74,.92,.1,'#fff').R(-.6,4.84,1.2,.16,'#fff').P([-1.5,5.52,-1.5,5.34,-.6,5.0,.6,5.0,1.5,5.34,1.5,5.52],'#fff').W(.5).L(-1.3,5.4,-.5,5.1).L(1.3,5.4,.5,5.1).W(1.1);
  g.man(2.3).dim(-2.9,0,-2.9,5.52,'c. 5 m to the beam').dim(-2.3,0,-2.3,2.55,'2.55').dim(-2.3,2.81,-2.3,4.18,'shaft').dim(-2.3,4.25,-2.3,4.74,'cap.').dim(-.6,-.4,.6,-.4,'c. 1.2 m');
  g.R(-2.0,3.0,1.2,1.2,'#fff').E(-1.4,3.6,.5,.5).W(.5);for(let i=0;i<16;i++){const a=i/16*6.283;g.L(-1.4+.42*Math.cos(a),3.6+.42*Math.sin(a),-1.4+.5*Math.cos(a),3.6+.5*Math.sin(a));}g.W(1.1).lead('plan: round shaft on the square base',-1.9,3.2);
  g.lead('square shaft',.6,1.4,1.5,2.4).lead('fluted round shaft',.44,3.6,1.5,3.3).lead('cushion capital (amalaka)',.8,4.5,1.5,4.2).lead('bracket',1.2,5.3,1.9,4.9).lead('rock-cut beam',-1.4,5.9,-3.2,4.9);}},
kailasa:{t:'Dhvajastambha beside the Nandi pavilion (schematic, not measured)',w:16,h:18.5,ox:2.5,d:g=>{g.gl(-5,10);
  g.R(-1.05,0,2.1,.5,'#fff').R(-.9,.5,1.8,1.5,'#fff').R(-1.0,2.0,2.0,.3,'#fff').R(-.62,2.3,1.24,11.9,'#fff');for(const y of [3.2,5.4,7.6,9.8,12.0]){g.R(-.7,y,1.4,.4,'#fff');g.W(.5).L(-.62,y+.9,.62,y+.9).L(-.62,y+1.3,.62,y+1.3).W(1.1);}
  g.P([-.62,14.2,.62,14.2,1.0,15.0,-1.0,15.0],'#fff').R(-1.08,15.0,2.16,.45,'#fff').P([-.5,15.45,.5,15.45,.3,16.0,-.3,16.0],'#fff').L(0,16,0,16.9).L(-.35,16.5,-.35,16.9).L(.35,16.5,.35,16.9).L(-.35,16.5,.35,16.5);
  g.R(4.2,0,5.6,1.2,'#fff');g.W(.5);for(let x=4.5;x<9.7;x+=.75)g.E(x,.6,.28,.4);g.W(1.1).R(4.5,1.2,5.0,5.9,'#fff').R(5.4,2.2,1.0,2.6).R(7.6,2.2,1.0,2.6).R(4.3,7.1,5.4,.5,'#fff').R(4.9,7.6,4.2,4.8,'#fff').R(6.3,8.4,1.4,2.4).R(4.6,12.4,4.8,.5,'#fff').P([5.0,12.9,9.0,12.9,8.4,13.8,5.6,13.8],'#fff');
  g.man(2.4).dim(-2.4,0,-2.4,16,'c. 16 m').lead('Nandi pavilion, two storeys',9.4,9.5,9.6,15.6,'right').lead('elephant frieze of the plinth',6,.6,3.4,3.2,'right').lead('trishula finial',0,16.7,1.6,17.6);}},
giyorgis:{t:'Elevation and half-section of one arm of the cross (schematic)',w:15,h:14.2,ox:1.5,d:g=>{g.gl(-5.5,8.5);
  const st=(x0)=>{g.R(x0-3.7,0,7.4,.45,'#fff').R(x0-3.4,.45,6.8,.4,'#fff').R(x0-3.1,.85,6.2,.4,'#fff');};st(0);
  g.R(-2.8,1.25,5.6,10.35,'#fff');for(const y of [4.9,5.2,8.5,8.8,11.3])g.L(-2.9,y,2.9,y);g.L(-2.9,4.9,-2.9,5.2).L(2.9,4.9,2.9,5.2).L(-2.9,8.5,-2.9,8.8).L(2.9,8.5,2.9,8.8);
  g.R(-.62,1.25,1.24,2.5).R(-.5,1.25,1,2.3);for(const c of [[-.72,3.55],[.52,3.55],[-.72,1.25],[.52,1.25]])g.R(c[0],c[1],.2,.2,'#111');
  for(const x of [-1.7,0,1.7]){g.R(x-.42,5.8,.84,1.7).R(x-.3,5.95,.6,1.4);for(const c of [[-.5,7.35],[.3,7.35],[-.5,5.8],[.3,5.8]])g.R(x+c[0],c[1],.2,.16,'#111');
    g.P([x-.36,9.3,x-.36,10.25,x,10.85,x+.36,10.25,x+.36,9.3]);g.W(.6).L(x,9.3,x,10.7).L(x-.36,10.0,x+.36,10.0).E(x,10.35,.16,.16).W(1.1);}
  g.H([5.2,0,8.4,0,8.4,1.25,8.2,1.25,8.2,11.6,5.2,11.6,5.2,10.9,7.5,10.9,7.5,1.7,5.2,1.7],5).L(5.2,11.6,5.2,0).D(1).L(5.2,1.7,5.2,10.9).D(0).P([7.5,9.3,8.2,9.3,8.2,10.6,7.5,10.6],'#fff').P([7.5,5.8,8.2,5.8,8.2,7.5,7.5,7.5]);
  g.man(-4.4).man(6.3,1.7).dim(-4.9,0,-4.9,11.6,'c. 12 m').dim(-2.8,12.4,2.8,12.4,'c. 5.6 m');
  g.lead('ogival windows',-1.7,10.2,-5.6,10.7,'right').lead('blind windows, corner blocks',-1.7,6.6,-5.6,7.1,'right').lead('three-step plinth',-3.3,.6,-5.6,2.6,'right').lead('wall c. 0.7 m of rock',7.85,8.2,8.5,13.2,'right');}},
derinkuyu:{t:'Rolling stone door: elevation from inside and plan (schematic)',w:9.4,h:4.6,ox:.2,d:g=>{
  g.H([-4.5,-.35,.2,-.35,.2,0,-4.5,0]).H([-4.5,0,-2.75,0,-2.75,1.75,-4.5,1.75],6).H([-1.65,0,.2,0,.2,1.75,-1.65,1.75],6).H([-4.5,1.75,.2,1.75,.2,2.7,-4.5,2.7],6);
  g.D(1).R(-1.65,0,1.45,1.7).D(0).E(-1.95,.82,.8,.8,'#fff').E(-1.95,.82,.1,.1).W(.5).E(-1.95,.82,.62,.62).W(1.1).man(-3.9+.6);
  g.H([1.2,.3,4.6,.3,4.6,1.05,3.6,1.05,3.6,1.45,1.2,1.45],6).H([1.2,2.05,2.6,2.05,2.6,2.6,4.6,2.6,4.6,3.3,1.2,3.3],6).R(2.45,1.5,1.6,.42,'#fff').D(1).R(3.3,1.5,1.25,.42).D(0);
  g.dim(-2.75,-.75,-1.15,-.75,'1–1.5 m').lead('socket for a lever',-1.95,.82,-3.3,3.3).lead('niche the stone rolls into',-.9,1.2,-.4,3.4).lead('plan: passage',1.9,1.75,1.2,3.9).lead('stone',3.2,1.7,3.4,3.9).lead('300–500 kg',-1.4,.4,.5,-.8);}},
karla:{t:'Pillar of the nave and springing of the ribbed vault (schematic)',w:7,h:7.6,d:g=>{g.gl(-3.5,3.5);
  g.R(-.8,0,1.6,.2,'#fff').R(-.68,.2,1.36,.18,'#fff').R(-.56,.38,1.12,.18,'#fff').E(0,.98,.56,.42,'#fff').W(.5).E(0,.98,.56,.12).W(1.1).R(-.3,1.38,.6,.1,'#fff');
  g.R(-.36,1.48,.72,2.3,'#fff');g.W(.5).L(-.15,1.48,-.15,3.78).L(.15,1.48,.15,3.78).W(1.1);
  const b=[-.36,3.78];for(let i=0;i<=8;i++){const u=i/8;b.push(-.36-.34*u*u,3.78+.62*u);}for(let i=8;i>=0;i--){const u=i/8;b.push(.36+.34*u*u,3.78+.62*u);}g.P(b,'#fff');g.W(.5);for(let i=-3;i<=3;i++)g.L(i*.1,3.78,i*.2,4.4);g.W(1.1);
  g.R(-.4,4.4,.8,.12,'#fff').R(-.55,4.52,1.1,.12,'#fff').R(-.7,4.64,1.4,.12,'#fff').R(-.85,4.76,1.7,.12,'#fff');
  g.E(-.42,5.2,.36,.3,'#fff').E(.42,5.2,.36,.3,'#fff').L(-.78,5.1,-.95,4.95).L(.78,5.1,.95,4.95).E(-.42,5.62,.12,.13).E(.42,5.62,.12,.13).L(-.42,5.5,-.42,5.36).L(.42,5.5,.42,5.36);
  g.H([-3.5,5.8,-.9,5.8,-.9,6.1,.2,7.3,-3.5,7.3],5);const a=[];for(let i=0;i<=10;i++){const t=i/10*1.0;a.push(.9+2.6*Math.sin(t)*0+ (3.4-3.4*Math.cos(t)),6.1+3.4*Math.sin(t)*.45);}g.L(.9,5.8,.9,6.1).L(...a);g.W(.6);for(let i=1;i<5;i++)g.L(.9+i*.5,6.1+i*.22,1.0+i*.5,6.45+i*.2);g.W(1.1);
  const oc=[];for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;oc.push(-1.9+.42*Math.cos(a),2.6+.42*Math.sin(a));}g.P(oc,'#fff').E(-1.9,2.6,.58,.58).lead('plan: octagon on the pot base',-2.3,2.6);
  g.man(2.2).dim(-3.1,0,-3.1,5.8,'c. 5.3 m').dim(-2.75,1.48,-2.75,3.78,'shaft').dim(-2.75,3.78,-2.75,4.88,'capital').lead('pot base on steps',.55,.9,1.4,1.9).lead('octagonal shaft',.36,2.8,1.4,3.0).lead('bell capital',.6,4.1,1.4,4.0).lead('elephants and riders',.8,5.3,1.4,4.9).lead('teak ribs',1.6,6.5,2.0,5.6);}},
longyou:{t:'Dressing of every wall, roof and pillar: chisel bands (schematic)',w:8,h:4.4,ox:.6,d:g=>{g.R(-3,0,5.4,3.0,'#fff');for(let b=0;b<5;b++){g.L(-3,b*.6,2.4,b*.6);g.W(.5);for(let x=-3;x<2.55;x+=.085){const d=b%2?.34:-.34;const x0=Math.max(-3,Math.min(2.4,x)),x1=Math.max(-3,Math.min(2.4,x+d));g.L(x0,b*.6+.03,x1,b*.6+.57);}g.W(1.1);}
  g.H([2.4,0,3.0,0,3.0,3.0,2.4,3.0],4).gl(-3.6,3.6).man(-3.35).dim(3.5,1.2,3.5,1.8,'c. 60 cm').lead('strokes at c. 60° to the band',-1,1.5,-.2,3.6).lead('each band reverses',.6,.9,1.2,3.9);}},
temppeliaukio:{t:'Edge of the dome: rock, quarried-stone wall, beam, glass, copper (schematic)',w:14.6,h:11.4,ox:-.5,d:g=>{
  g.H([1.2,0,6.4,0,6.4,6.2,4.6,6.6,2.6,6.3,1.9,5.2,1.5,3.4,1.7,1.6],6);g.P([2.5,6.2,4.7,6.6,4.9,9.4,2.6,9.4],'#fff');g.W(.5);for(let y=6.7;y<9.4;y+=.42){g.L(2.55,y,4.85,y+.06);for(let x=2.9+(Math.round(y*10)%2)*.4;x<4.7;x+=.8)g.L(x,y,x,y+.4);}g.W(1.1);
  g.P([2.6,9.4,2.6,9.95,-3.6,10.6,-3.6,10.15],'#fff').W(.6).L(2.6,9.68,-3.6,10.38).W(1.1).P([-3.6,10.15,-3.6,10.6,-4.0,10.62,-4.0,10.2],'#fff');
  const p=[],q=[];for(let i=0;i<=14;i++){const u=i/14;p.push(-3.8-3.4*u,10.2+.75*Math.sin(u*1.45));q.push(-3.8-3.4*u,10.42+.75*Math.sin(u*1.45));}g.L(...p).L(...q);g.W(.5);for(let i=0;i<14;i++)g.L(p[i*2],p[i*2+1],q[i*2],q[i*2+1]);g.W(1.1);
  g.gl(-7.2,1.7).man(-2.4).W(.5);for(let y=.6;y<5.6;y+=.5)g.L(1.6+ (y>3?.25:0),y,1.6+(y>3?.25:0),y+.3);g.W(1.1);
  g.dim(-7.3,0,-7.3,10.9,'13 m at the centre').lead('copper strip, 22 km',-5.4,10.5,-8.2,8.6,'right').lead('180 skylights between the beams',-1,10.05,-8.2,7.6,'right').lead('radial concrete beam',1.2,9.8,-8.2,6.6,'right').lead('wall of the stone taken out',3.6,8.2,-8.2,5.6,'right').lead('rock, drill marks left',1.7,3.4,-8.2,4.6,'right');}},
truffle:{t:'Cross-section: mass concrete cast between earth and hay (schematic)',w:9.6,h:5.6,d:g=>{g.gl(-4.8,4.8);g.W(.5);for(let x=-4.6;x<4.8;x+=.4)g.L(x,0,x-.25,-.3);g.W(1.1);
  const o=[-3.3,0,-3.7,1.0,-3.5,2.2,-2.8,3.0,-1.6,3.55,-.2,3.75,1.2,3.5,2.3,2.9,2.95,2.0,2.95,0];g.H(o,3.2);
  g.P([-2.5,.3,-2.5,1.15,-2.62,1.2,-2.5,1.25,-2.5,2.05,-2.6,2.1,-2.5,2.15,-2.5,2.55,-1.2,2.55,-1.2,2.62,-.9,2.55,.4,2.55,.4,2.12,1.4,2.12,1.4,2.18,1.7,2.12,2.95,2.12,2.95,.3],'#fff');
  g.W(.5);for(const y of [1.2,2.1])g.L(-2.5,y,2.95,y);for(const x of [-1.2,.1,1.4])g.L(x,.3,x,2.12);g.W(1.1);
  g.R(-2.45,.3,1.9,.42,'#fff').R(-2.45,.72,1.9,.1,'#fff').R(.9,.3,.5,.75,'#fff').W(1.6).L(2.95,.3,2.95,2.12).W(1.1).man(.2,.3);
  g.dim(-2.5,-.6,2.95,-.6,'room c. 5.4 m').dim(-4.3,0,-4.3,3.75,'c. 3.7 m').lead('imprint of the bales',-.6,2.55,-1.2,4.6).lead('unreinforced mass, no formwork',1.9,3.0,1.6,4.9).lead('glass to the Atlantic',2.95,1.3,3.5,2.8).lead('bed',-1.6,.8,-4.6,4.6);}},
'can-terra':{t:'Sawn quarry wall, stepped floor and a new skylight (schematic)',w:12,h:9.6,d:g=>{
  g.H([-6,0,-4,0,-4,.8,-3.2,.8,-3.2,1.6,-2.4,1.6,-2.4,2.4,-1.6,2.4,-1.6,6.0,-.8,6.0,-.8,6.4,4,6.4,4,-.8,6,-.8,6,9,2.2,9,2.2,6.9,.6,6.9,.6,9,-6,9],7);
  g.W(.5);for(let y=.4;y<6.4;y+=.4){g.L(4,y,3.8,y);if(y>2.4&&y<6)g.L(-1.6,y,-1.4,y);}for(let y=7.2;y<9;y+=.4){g.L(.6,y,.75,y);g.L(2.2,y,2.05,y);}g.W(1.1);
  g.P([-1.6,-.8,4,-.8,4,0,-1.6,0],'#fff').W(.5);for(let x=-1.2;x<4;x+=.8)g.L(x,-.8,x,0);g.W(1.1).D(1).L(.6,9,-.6,0).L(2.2,9,3.6,0).D(0).man(1.6).man(-3.6,.8);
  g.dim(5.2,-.8,5.2,6.4,'hall c. 7 m').dim(.6,9.35,2.2,9.35,'skylight').lead('saw kerfs, one course each',3.8,3.2,1.2,3.6,'right').lead('benches left by the last blocks',-2.8,1.6,-5.8,4.4).lead('new concrete floor',1.5,-.4,-5.8,-.5).lead('marés sandstone',-4,7.6,-5.8,6);}},
ishigami:{t:'A column is the cast of a hole: section before and after digging (schematic)',w:13,h:6.2,d:g=>{
  const col=(x)=>[x-1.9,3.3,x-1.2,2.4,x-.62,1.0,x-.42,0,x+.42,0,x+.62,1.0,x+1.2,2.4,x+1.9,3.3];
  g.H([-6.4,-.4,-.6,-.4,-.6,3.8,-6.4,3.8],7);g.P([...col(-3.5),-1.6+ -3.5+3.5,3.8,-3.5-1.9,3.8].slice(0,16).concat([-1.6,3.3,-1.6,3.8,-5.4,3.8,-5.4,3.3]),'#fff');g.H(col(-3.5).concat([-1.6,3.3,-1.6,3.8,-5.4,3.8,-5.4,3.3]),3);
  g.H([.6,-.4,6.4,-.4,6.4,0,.6,0],7).H(col(3.5).concat([5.4,3.3,6.4,3.3,6.4,3.8,.6,3.8,.6,3.3,1.6,3.3]),3);g.W(.5);for(let i=0;i<9;i++){g.L(3.5-.5-i*.14,.3+i*.33,3.5-.58-i*.14,.42+i*.33);g.L(3.5+.5+i*.14,.3+i*.33,3.5+.58+i*.14,.42+i*.33);}g.W(1.6).L(5.6,0,5.6,3.3).W(1.1).man(1.5);
  g.dim(-6.0,0,-6.0,3.3,'c. 3 m').lead('1 · hole dug in the clay, filled with concrete',-3.5,1.6,-6.3,4.9).lead('2 · earth removed, soil left on the cast',4.1,1.4,.8,5.7).lead('glass cut to the surveyed shape',5.6,1.8,6.3,4.5,'right');}},
'bodega-343':{t:'Zarcera: ventilation chimney, elevation and section (schematic)',w:9,h:6.6,d:g=>{
  const tur=x=>[x-.95,1.6,x-.8,3.2,x-.5,4.0,x,4.3,x+.5,4.0,x+.8,3.2,x+.95,1.6];
  g.L(-4.5,1.6,-.4,1.6).W(.5);for(let x=-4.3;x<-.4;x+=.4)g.L(x,1.6,x-.2,1.35);g.W(1.1).P(tur(-2.4),'#fff').R(-2.62,3.0,.44,.5,'#111');g.W(.5);for(let y=1.95;y<4;y+=.34){const k=(y-1.6)*.09;g.L(-3.33+k,y,-1.47-k,y);for(let x=-3.2+k+(Math.round(y*10)%2)*.25;x<-1.5-k;x+=.5)g.L(x,y,x,y+.34);}g.W(1.1);
  g.H([.4,1.6,1.75,1.6,1.75,-.6,.4,-.6],6).H([2.65,1.6,4.5,1.6,4.5,-.6,2.65,-.6],6);const t=tur(2.2);g.H([1.25,1.6,1.4,3.2,1.7,4.0,2.2,4.3,2.7,4.0,3.0,3.2,3.15,1.6,2.65,1.6,2.6,3.1,2.4,3.6,2.0,3.6,1.8,3.1,1.75,1.6],3);g.P([1.75,3.0,1.25,3.0,1.25,3.5,1.78,3.5],'#fff');
  g.W(.6).L(2.2,-.4,2.2,2.6).L(2.05,2.35,2.2,2.6,2.35,2.35).L(1.9,3.25,1.1,3.25).L(1.3,3.12,1.1,3.25,1.3,3.38).W(1.1).man(-4,1.6);
  g.dim(-3.9,1.6,-3.9,4.3,'c. 2.7 m').lead('rubble masonry, lime render',-1.7,2.6,-1.2,5.2).lead('side opening keeps rain out',-2.4,3.25,-4.4,5.6).lead('shaft from the sisa',2.2,.4,2.9,5.2);}}
};
root.DET=DET;root.drawDetail=function(cv,m,dpr){const r=cv.getBoundingClientRect();if(r.width<8||r.height<8)return;cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);const d=DET[m.id];if(!d)return [];const ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);const g=G(ctx,cv.width,cv.height,d,dpr);d.d(g);return g.flush();};
})(window);
