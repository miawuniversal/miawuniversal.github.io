/* WebGL2 raymarcher: one shared context, blitted into 2D canvases */
(function(root){
const SDF=root.SDF,MAXP=64;
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp int;
#define MAXP ${MAXP}
#define BIG 1e5
uniform highp sampler3D uVol;uniform vec3 uV0,uVN;uniform float uVH,uT,uTK,uBack;
uniform int uMode,uCutMode;
uniform vec4 uVP,uCut1,uCut2,uRough;
uniform vec3 uCam,uRt,uUp,uFw,uBC,uBH,uBg,uInk,uSO,uSU,uSV;
uniform float uScale,uPx,uLine,uSmin,uCont,uHidden,uD;uniform int uFinal;uniform float uRnd;uniform vec3 uTint;
float gMin;
layout(location=0) out vec4 o;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;layout(location=3) out vec4 o3;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
float sdBox(vec3 p,vec3 h){vec3 d=abs(p)-h;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float h2(vec2 g){return fract(sin(dot(g,vec2(127.1,311.7)))*43758.5453);}
// hand-stippled dots: one jittered dot per cell, kept with probability dens
float stip(vec2 px,float dens){float cs=3.1*uLine;vec2 g=floor(px/cs),f=fract(px/cs);vec2 j=vec2(h2(g+7.3),h2(g+19.1))*.64+.18;
  return step(h2(g),dens*.72)*(1.-smoothstep(.34*uLine,.8*uLine,length((f-j)*cs)))*.8;}
// The model is a baked volume, sampled with one texture read:
// r = distance to the finished void · g = the moment each point is reached by the digging · b = distance to the finished rock
vec3 vol(vec3 p){return textureLod(uVol,(((p-uV0)/uVH+.5)/uVN).xzy,0.).rgb;}
float dec(float v){return (v*15.9375-4.)*uVH;}
vec3 scene(vec3 p,bool fin,int md){vec3 v=vol(p);float bd=sdBox(p-uBC,uBH),c=dec(v.r),g=dec(v.b);
  if(md==2)return vec3(max(g,bd),0.,BIG);
  float fr=fin?-BIG:min((v.g*1.003937-uT)*uTK,2.5*uVH);   // > 0 where the digging has not arrived yet
  return vec3(max(min(g,max(c,-fr)),bd),0.,max(max(c,fr),bd));}
float cutD(vec3 p){if(uCutMode==0)return -BIG;float c=dot(p,uCut1.xyz)-uCut1.w;if(uCutMode==2)c=min(c,dot(p,uCut2.xyz)-uCut2.w);return c;}
// the one place the scene is evaluated for the 3D views. which 0: the rock · 1: the cast of the voids
float mapW(vec3 p,int which){vec3 s=scene(p,false,which==1?1:(uMode==1?2:0));return max(which==1?s.z:s.x,cutD(p));}
// rock reached by the digging a moment ago
float fresh(vec3 p){float tg=vol(p).g*1.003937,a=uT-tg;return (uT<1.01&&a>=0.&&a<.045)?1.-a/.045:0.;}
bool march(vec3 ro,vec3 rd,int which,out float t){
  vec3 inv=1./rd;vec3 t0=(uBC-uBH-ro)*inv,t1=(uBC+uBH-ro)*inv;vec3 a=min(t0,t1),b=max(t0,t1);
  float tn=max(max(a.x,a.y),a.z),tf=min(min(b.x,b.y),b.z);t=tn;gMin=BIG;
  if(tn>tf)return false;t=max(tn-.02,0.);float eps=uScale*.0011;
  gMin=BIG;
  int mx=(which==0&&uMode==1)?90:200;
  for(int k=0;k<200;k++){if(k>=mx)break;vec3 p=ro+rd*t;float d=mapW(p,which);gMin=min(gMin,d);if(d<eps)return true;t+=d*.72;if(t>tf+.05)return false;}
  return false;}
float hatchW(vec3 p,vec3 dir,float sp){float s=dot(p,dir)/sp;float w=fwidth(s);return 1.-smoothstep(.5,1.5,abs(fract(s)-.5)/max(w,1e-4)*1.0-0.)*1.;}
float lineAt(float h){float w=max(fwidth(h),1e-5);return (1.-smoothstep(.55,1.35,abs(fract(h+.5)-.5)/w))*smoothstep(.55,.25,w);}
vec3 nW(vec3 p,int which){float e=max(uScale*.0016,uVH*.8);vec2 k=vec2(1,-1);return normalize(k.xyy*mapW(p+k.xyy*e,which)+k.yyx*mapW(p+k.yyx*e,which)+k.yxy*mapW(p+k.yxy*e,which)+k.xxx*mapW(p+k.xxx*e,which));}
// one hatch for every cut face: a continuous line alternating with a lighter dash-and-dot line
float hatchP(vec3 p){float s=dot(p,vec3(1.,1.,1.))/(uScale*.026);float id=floor(s+.5);float ln=lineAt(s);
  if(mod(id,2.)<.5)return ln*.85;float u=fract(dot(p,vec3(1.,-1.,.35))/(uScale*.085)+id*.37);return ln*((u<.56||(u>.72&&u<.80))?.5:0.);}
void main(){
  vec2 px=gl_FragCoord.xy-uVP.xy;
  if(uMode==2){
    vec2 uv=(px-.5*uVP.zw)*uPx;vec3 p=uSO+uSU*uv.x+uSV*uv.y;
    bool fin=uFinal==1;float aa=uPx,e2=aa*.75;vec3 s=scene(p,fin,0);vec3 col=uBg;
    if(s.x<0.){
      if(s.y<.5){float dn=exp(-max(s.z,0.)/(uScale*.085));col=mix(col,uInk,stip(px,dn*.6)*.85);}
      else if(s.y<1.5)col=mix(col,uInk,stip(px,.55)*.85);
      else col=mix(col,uInk,stip(px,.5)*.85);}
    else if(s.z<0.){float fd=clamp(-sdBox(p-uBC,uBH)/(uScale*.09),0.,1.);float cs=1.7*uLine;vec2 gc=floor(px/cs);
      col=fd>=1.?uTint:mix(uBg,uTint,step(h2(gc),fd*fd)*(1.-smoothstep(.3,.5,length(fract(px/cs)-.5))));}
    float gu=scene(p+uSU*e2,fin,0).x-s.x,gv=scene(p+uSV*e2,fin,0).x-s.x;
    float gr=max(length(vec2(gu,gv))/e2,.12);
    float ln=(1.-smoothstep(.7,1.4,abs(s.x)/gr/(aa*uLine)))*.8;
    if(sdBox(p-uBC,uBH)>-aa*3.)ln=0.;
    col=mix(col,uInk,ln);
    if(!fin&&s.x<0.&&s.x>-aa*5.*uLine)col=mix(col,uInk,fresh(p)*stip(px,.95));
    o=vec4(col,1.);o1=vec4(0.);o2=vec4(0.);o3=vec4(0.);return;}
  vec2 uv=(px-.5*uVP.zw)/(.5*uVP.w)*uScale;
  vec3 ro=uCam+uRt*uv.x+uUp*uv.y,rd=uFw+vec3(1e-5,2e-5,1e-5);
  vec3 L=normalize(-uRt*.55+vec3(0.,1.,0.)*.95-uFw*.35);
  float pw=2.*uScale/uVP.w;
  float t;bool hit=march(ro,rd,0,t);vec3 p=ro+rd*t;vec3 n=hit?nW(p,0):vec3(0.);
  float hc=lineAt(p.y/uCont),hh=lineAt(dot(p,vec3(1.,1.,1.))/(uScale*.03)),hx=lineAt(dot(p,vec3(1.,-1.,.6))/(uScale*.03));
  float ink=0.,tone=1.;
  if(hit&&uMode!=1){
    vec3 s=scene(p,false,0);
    float cd=cutD(p);float bx=sdBox(p-uBC,uBH);float eps=uScale*.004;
    bool onCut=cd>-eps;bool onBlk=bx>-eps&&n.y<.7;
    float lit=clamp(dot(n,L)*.5+.5,0.,1.);tone=mix(.88,1.,lit);
    if(onCut||onBlk){
      if(s.y<.5)ink=hatchP(p)*(onCut?1.:.6);else if(s.y<1.5)ink=.88;else ink=max(hatchP(p),hx*.6);
      if(onCut)tone=1.;}
    else{
      if(s.y<.5)ink=hc*.3*smoothstep(.03,.14,1.-n.y)*smoothstep(.25,.45,n.y);
      else if(s.y>1.5)ink=hx*.5;
      float fr=fresh(p);ink=max(ink,fr*step(.5,fract((px.x-px.y)/(4.*uLine)))*.42);}
  }
  float t2=0.;vec3 n2=vec3(0.);float ink2=0.,tone2=1.;bool h2=false;float gC=BIG;
  if(uHidden>.5||uMode==1){h2=march(ro,rd,1,t2);gC=gMin;
    if(h2){vec3 p2=ro+rd*t2;n2=nW(p2,1);
      if(uMode==1){float lit=clamp(dot(n2,L)*.5+.5,0.,1.);tone2=1.;
        ink2=stip(px,smoothstep(.62,.12,lit)*.5)*.9;
        if(cutD(p2)>-uScale*.004){tone2=1.;ink2=hatchP(p2);}
        float fr=fresh(p2);ink2=max(ink2,fr*stip(px,.95));}}
    else if(uMode==1)ink2=stip(px,exp(-gC/(uScale*.075))*.8)*.92;}
  vec4 back=vec4(0.,0.,0.,3e4);
  // the far side of the cast, for the dashed hidden lines of the big view (a separate build of this shader)
  if(uMode==1&&h2&&uBack>.5){float tb=t2+uScale*.006,e=uScale*.0011;bool outb=false;for(int k=0;k<70;k++){float d=mapW(ro+rd*tb,1);if(d>e){outb=true;break;}tb+=max(-d*.8,e*1.5);if(tb-t2>uScale*4.)break;}
    if(outb)back=vec4(-nW(ro+rd*tb,1),tb-uD);}
  o=vec4(n,hit?t-uD:3e4);o1=vec4(n2,h2?t2-uD:3e4);o2=vec4(ink,tone,ink2,tone2);o3=back;
}`;
function hex(c){const n=parseInt(c.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];}
const FS2=`#version 300 es
precision highp float;precision highp int;
uniform sampler2D t0,t1,t2,t3;uniform int uMode;uniform float uLine,uPw,uScale,uBold;uniform vec3 uBg,uInk,uTint;uniform ivec2 uMax;
out vec4 o;
// one-sided: only the nearer pixel of a discontinuity is inked, so lines stay thin
float edge(sampler2D s,ivec2 c,int r){vec4 a=texelFetch(s,c,0);float e=0.;bool am=a.w>9e3;if(am)return 0.;
  for(int k=0;k<4;k++){ivec2 d=k==0?ivec2(1,0):(k==1?ivec2(-1,0):(k==2?ivec2(0,1):ivec2(0,-1)));
    vec4 b=texelFetch(s,clamp(c+d*r,ivec2(0),uMax),0);bool bm=b.w>9e3;
    if(bm){e=1.;continue;}vec4 cc=texelFetch(s,clamp(c-d*r,ivec2(0),uMax),0);float back=cc.w>9e3?0.:(a.w-cc.w);
    e=max(e,max(smoothstep(3.,6.,((b.w-a.w)-back)/(uPw*float(r))),(k==0||k==2)?smoothstep(.10,.28,1.-dot(a.xyz,b.xyz)):0.));}
  return e;}
void main(){ivec2 c=ivec2(gl_FragCoord.xy);
  if(uMode==2){o=vec4(texelFetch(t0,c,0).rgb,1.);return;}
  vec4 a=texelFetch(t0,c,0),b=texelFetch(t1,c,0),m=texelFetch(t2,c,0);
  int r=int(max(1.,floor(uLine*.9+.5)));float e=edge(t0,c,r),e2=edge(t1,c,r);vec3 col;
  if(uMode==0){col=a.w>9e3?uBg:uBg*m.y;col=mix(col,uInk,m.x*.8);col=mix(col,uInk,e*.74);
    bool hid=b.w<9e3&&(a.w>9e3||b.w>a.w+uScale*.012);
    float dsh=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y*.55)/(4.2*uLine)));
    if(hid)col=mix(col,uInk,edge(t1,c,1)*dsh*.6*(1.-e));}
  else{float eg=edge(t0,c,1);float dsh=step(.5,fract((gl_FragCoord.x+gl_FragCoord.y*.55)/(4.2*uLine)));col=mix(uBg,uInk,eg*dsh*.22);
    if(b.w<9e3){col=uTint;float eh=edge(t3,c,1);float dh=step(.45,fract((gl_FragCoord.x-gl_FragCoord.y*.6)/(3.6*uLine)));col=mix(col,uInk,eh*dh*.5);}
    col=mix(col,uInk,m.z*.85);col=mix(col,uInk,(uBold>.5?max(e2,edge(t1,c,r+1)):e2)*.74);}
  o=vec4(col,1.);}`;
let TINT=null;
function create(){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=768;cv.addEventListener('webglcontextcreationerror',e=>{root.GLWHY='context refused: '+(e.statusMessage||'no reason given');});
  const gl=cv.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})||cv.getContext('webgl2',{antialias:false,alpha:false})||cv.getContext('webgl2');
  if(!gl){root.GLWHY=root.GLWHY||'getContext(webgl2) returned nothing';return null;}
  const f32=!!gl.getExtension('EXT_color_buffer_float');if(!f32&&!gl.getExtension('EXT_color_buffer_half_float')){root.GLWHY='WebGL 2 is there, but it cannot draw to float textures';return null;}
  const par=gl.getExtension('KHR_parallel_shader_compile');
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;};
  const mk=fs=>{const pg=gl.createProgram();const sa=sh(gl.VERTEX_SHADER,VS),sb=sh(gl.FRAGMENT_SHADER,fs);gl.attachShader(pg,sa);gl.attachShader(pg,sb);pg._s=[sa,sb];gl.bindAttribLocation(pg,0,'a');gl.linkProgram(pg);return pg;};
  const pg=mk(FS),pg2=mk(FS2);let state=0,P=pg;const t0=performance.now();
  const done=q=>!par||gl.getProgramParameter(q,par.COMPLETION_STATUS_KHR);
  // ready() never waits: it reports whether the graphics driver has finished building the two shaders
  function ready(){if(state)return state>0;if(!done(pg)||!done(pg2))return false;
    for(const q of [pg,pg2])if(!gl.getProgramParameter(q,gl.LINK_STATUS)){state=-1;root.GLWHY='shader did not build: '+String(gl.getProgramInfoLog(q)||q._s.map(s=>gl.getShaderInfoLog(s)).join(' ')).slice(0,300);return false;}
    state=1;root.GLTIME=Math.round(performance.now()-t0);return true;}
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U2={};const loc=n=>{const U=P._U||(P._U={});return U[n]||(U[n]=gl.getUniformLocation(P,n));},loc2=n=>U2[n]||(U2[n]=gl.getUniformLocation(pg2,n));
  let cur=null,fb=gl.createFramebuffer(),tex=[],fw=0,fh=0;
  function target(w,h){if(w>fw||h>fh){fw=Math.max(fw,w);fh=Math.max(fh,h);tex.forEach(t=>gl.deleteTexture(t));gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      tex=[0,1,2,3].map(i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f32?gl.RGBA32F:gl.RGBA16F,fw,fh);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0);return t;});
      gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT2,gl.COLOR_ATTACHMENT3]);}
    if(cv.width<w||cv.height<h){cv.width=Math.max(cv.width,w);cv.height=Math.max(cv.height,h);}
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.useProgram(P);gl.viewport(0,0,w,h);gl.uniform4f(loc('uVP'),0,0,w,h);}
  function resolve(ctx,w,h,mode,o,th){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(pg2);gl.viewport(0,0,w,h);
    for(let i=0;i<4;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.uniform1i(loc2('t'+i),i);}
    gl.uniform1i(loc2('uMode'),mode);gl.uniform1f(loc2('uBold'),o.thin?0:1);gl.uniform1f(loc2('uLine'),o.line||1);gl.uniform1f(loc2('uScale'),o.scale||1);gl.uniform1f(loc2('uPw'),2*(o.scale||1)/h);
    gl.uniform3fv(loc2('uBg'),th.bg);gl.uniform3fv(loc2('uTint'),TINT||th.bg);gl.uniform3fv(loc2('uInk'),th.ink);gl.uniform2i(loc2('uMax'),w-1,h-1);
    gl.drawArrays(gl.TRIANGLES,0,3);ctx.drawImage(cv,0,cv.height-h,w,h,0,0,ctx.canvas.width,ctx.canvas.height);}
  // ---- baked volumes: one small 3D texture per model for the cards, a finer one for the project page ----
  const VOL={};let hiQ=[];let maxTex=gl.getParameter(gl.MAX_3D_TEXTURE_SIZE)||256;
  function load(id,res){const key=id+'-'+res,meta=(root.VOLMETA||{})[key];if(!meta)return Promise.reject(new Error('no volume '+key));if(VOL[key])return VOL[key].p;
    const v=VOL[key]={meta,tex:null,p:null};
    v.p=new Promise((ok,bad)=>{const im=new Image();im.onerror=()=>bad(new Error('could not load '+key));
      im.onload=()=>{try{const {nx,ny,nz,cols}=meta,rows=Math.ceil(ny/cols),c=document.createElement('canvas');c.width=nx*cols;c.height=nz*rows;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
          const src=x.getImageData(0,0,c.width,c.height).data,buf=new Uint8Array(nx*ny*nz*4),W4=c.width*4,row=nx*4;
          for(let iy=0;iy<ny;iy++){const ox=(iy%cols)*row,oy=Math.floor(iy/cols)*nz;for(let iz=0;iz<nz;iz++){const s=(oy+iz)*W4+ox;buf.set(src.subarray(s,s+row),(iy*nz+iz)*row);}}
          // layers are stored one above the other along y: texture depth = y, height = z, width = x
          const t=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_3D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
          gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,nx,nz,ny,0,gl.RGBA,gl.UNSIGNED_BYTE,buf);
          for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,k,gl.LINEAR);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,k,gl.CLAMP_TO_EDGE);
          v.tex=t;if(res==='hi'){hiQ=hiQ.filter(k=>k!==key);hiQ.push(key);while(hiQ.length>3){const old=hiQ.shift(),o=VOL[old];if(o&&o.tex)gl.deleteTexture(o.tex);delete VOL[old];}}ok(v);}catch(e){bad(e);}};const s=document.createElement('script');s.onerror=()=>bad(new Error('could not load '+key));s.onload=()=>{const d=(root.VOLDATA||{})[key];if(!d)return bad(new Error('empty '+key));im.src=d;delete root.VOLDATA[key];s.remove();};s.src='vol/'+key+'.js';document.head.appendChild(s);});return v.p;}
  const pick=(M,hi)=>{const h=VOL[M.id+'-hi'],l=VOL[M.id+'-lo'];return hi&&h&&h.tex?h:l&&l.tex?l:h&&h.tex?h:null;};
  function setModel(M,T,hi){const v=pick(M,hi),m=v.meta;gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_3D,v.tex);gl.uniform1i(loc('uVol'),4);
    // texture axes are (x, z, y): swizzled here so the shader can use model coordinates directly
    gl.uniform3f(loc('uV0'),m.x0,m.y0,m.z0);gl.uniform3f(loc('uVN'),m.nx,m.ny,m.nz);gl.uniform1f(loc('uVH'),m.h);gl.uniform1f(loc('uT'),T>=0.999?1.02:T);gl.uniform1f(loc('uTK'),M.radius*8);
    gl.uniform3fv(loc('uBC'),M.bc);gl.uniform3fv(loc('uBH'),M.bh);const R=M.radius,cs=[.25,.5,1,2,5];let ci=cs[0];for(const c of cs)if(c<=R/9)ci=c;gl.uniform1f(loc('uCont'),ci);}
  // 3D view. o:{T,az,el,scale,mode,hidden,cut,cutOff,cutH,theme,oy,line}
  function view(ctx,M,o){const w=ctx.canvas.width,h=ctx.canvas.height;P=pg;target(w,h);setModel(M,o.T,o.hi);gl.uniform1f(loc('uBack'),o.back?1:0);
    gl.uniform3fv(loc('uBg'),o.theme.bg);gl.uniform3fv(loc('uInk'),o.theme.ink);gl.uniform3fv(loc('uTint'),TINT||o.theme.bg);
    const az=o.az*SDF.D2R,el=o.el*SDF.D2R;
    const fw_=[-Math.sin(az)*Math.cos(el),-Math.sin(el),-Math.cos(az)*Math.cos(el)],rt=[Math.cos(az),0,-Math.sin(az)];
    const up=[rt[1]*fw_[2]-rt[2]*fw_[1],rt[2]*fw_[0]-rt[0]*fw_[2],rt[0]*fw_[1]-rt[1]*fw_[0]];
    const D=M.radius*4,tg=M.target,oy=(o.oy||0)*o.scale;
    gl.uniform3f(loc('uCam'),tg[0]-fw_[0]*D-up[0]*oy,tg[1]-fw_[1]*D-up[1]*oy,tg[2]-fw_[2]*D-up[2]*oy);gl.uniform3fv(loc('uRt'),rt);gl.uniform3fv(loc('uUp'),up);gl.uniform3fv(loc('uFw'),fw_);
    gl.uniform1f(loc('uScale'),o.scale);gl.uniform1f(loc('uLine'),o.line||1);gl.uniform1f(loc('uD'),D);
    const mode=o.mode==='cast'?1:0;gl.uniform1i(loc('uMode'),mode);gl.uniform1f(loc('uHidden'),o.hidden?1:0);
    let cm=0;const pv=M.pivot;
    if(o.mode!=='lines'&&o.cut!=='none'){
      if(o.cut==='plan'){cm=1;gl.uniform4f(loc('uCut1'),0,1,0,o.cutH);}
      else{const n=[Math.sin(az),0,Math.cos(az)];
        if(o.cut==='half'){cm=1;gl.uniform4f(loc('uCut1'),n[0],0,n[2],pv[0]*n[0]+pv[2]*n[2]+o.cutOff);}
        else{cm=2;const c=Math.SQRT1_2;const n1=[c*(n[0]+n[2]),0,c*(n[2]-n[0])],n2=[c*(n[0]-n[2]),0,c*(n[2]+n[0])];
          gl.uniform4f(loc('uCut1'),n1[0],0,n1[2],pv[0]*n1[0]+pv[2]*n1[2]+o.cutOff*c);gl.uniform4f(loc('uCut2'),n2[0],0,n2[2],pv[0]*n2[0]+pv[2]*n2[2]+o.cutOff*c);}}}
    gl.uniform1i(loc('uCutMode'),cm);
    gl.drawArrays(gl.TRIANGLES,0,3);resolve(ctx,w,h,mode,o,o.theme);
    const cx=[tg[0]-up[0]*oy,tg[1]-up[1]*oy,tg[2]-up[2]*oy],k=h/(2*o.scale);
    return p=>{const d=[p[0]-cx[0],p[1]-cx[1],p[2]-cx[2]];return [w/2+(d[0]*rt[0]+d[2]*rt[2])*k,h/2-(d[0]*up[0]+d[1]*up[1]+d[2]*up[2])*k];};}
  // slice frame: returns mapping for overlays
  function frame(M,sl,w,h){const lo=M.ilo,hi=M.ihi;const m=0.10*Math.max(hi[0]-lo[0],hi[2]-lo[2])+0.6;let U,V,O,u0,u1,v0,v1;
    const b=M.block;const cl=(v,a,c)=>Math.max(a,Math.min(c,v));
    const x0=cl(lo[0]-m,b[0],b[1]),x1=cl(hi[0]+m,b[0],b[1]),y0=cl(lo[1]-m,b[2],b[3]),y1=cl(hi[1]+m*1.3,b[2],b[3]),z0=cl(lo[2]-m,b[4],b[5]),z1=cl(hi[2]+m,b[4],b[5]);
    if(sl.axis==='y'){U=[-1,0,0];V=[0,0,1];u0=-x1;u1=-x0;v0=z0;v1=z1;O=[0,sl.at,0];}
    else if(sl.axis==='x'){U=[0,0,1];V=[0,1,0];u0=z0;u1=z1;v0=y0;v1=y1;O=[sl.at,0,0];}
    else{U=[-1,0,0];V=[0,1,0];u0=-x1;u1=-x0;v0=y0;v1=y1;O=[0,0,sl.at];}
    const pad=1.12;const px=Math.max((u1-u0)*pad/w,(v1-v0)*pad/h);const uc=(u0+u1)/2,vc=(v0+v1)/2;
    return {U,V,O,px,uc,vc,w,h,toPx:p=>{const d=[p[0]-O[0],p[1]-O[1],p[2]-O[2]];const u=d[0]*U[0]+d[1]*U[1]+d[2]*U[2],v=d[0]*V[0]+d[1]*V[1]+d[2]*V[2];return [w/2+(u-uc)/px,h/2-(v-vc)/px];}};}
  function slice(ctx,M,sl,o){const w=ctx.canvas.width,h=ctx.canvas.height;P=pg;target(w,h);setModel(M,o.final===false?o.T:1,true);
    gl.uniform3fv(loc('uBg'),o.theme.bg);gl.uniform3fv(loc('uInk'),o.theme.ink);gl.uniform3fv(loc('uTint'),TINT||o.theme.bg);
    const f=frame(M,sl,w,h);gl.uniform1i(loc('uMode'),2);gl.uniform1i(loc('uCutMode'),0);
    gl.uniform3f(loc('uSO'),f.O[0]+f.U[0]*f.uc+f.V[0]*f.vc,f.O[1]+f.U[1]*f.uc+f.V[1]*f.vc,f.O[2]+f.U[2]*f.uc+f.V[2]*f.vc);
    gl.uniform1i(loc('uFinal'),o.final===false?0:1);gl.uniform3fv(loc('uSU'),f.U);gl.uniform3fv(loc('uSV'),f.V);gl.uniform1f(loc('uPx'),f.px);gl.uniform1f(loc('uScale'),M.radius);gl.uniform1f(loc('uLine'),o.line||1);
    gl.drawArrays(gl.TRIANGLES,0,3);resolve(ctx,w,h,2,o,o.theme);return f;}
  return {view,slice,frame,hex,gl,canvas:cv,setTint:c=>{TINT=c;},ready,readyB:ready,failed:()=>state<0,load,has:(M,hi)=>{const v=pick(M,hi);return !!v;},hasHi:M=>!!(VOL[M.id+'-hi']&&VOL[M.id+'-hi'].tex)};}
root.GLR={create,hex};
})(window);
