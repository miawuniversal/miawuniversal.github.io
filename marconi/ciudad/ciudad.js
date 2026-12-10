/* Polígono Marconi, visor 3D. Fuente: _motor/src3d/ciudad.js; lo copia _motor/build3d.py a ciudad/ciudad.js.
   Ejes: x este, y norte (coordenadas locales del proyecto); en three, X = x, Y = altura, Z = -y. */
"use strict";
(async function () {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const cssv = getComputedStyle(document.documentElement);
const tok = n => cssv.getPropertyValue('--' + n).trim();
const lin = n => new THREE.Color(tok(n)).convertSRGBToLinear();
const mixc = (a, b, t) => a.clone().lerp(b, t);
const D = await (await fetch('ciudad/ciudad.json')).json();
const G = D.grid, C = G.C, NX = G.NX, NY = G.NY, CA = Math.cos(G.AXIS), SA = Math.sin(G.AXIS);
const [BX0, BY0, BX1, BY1] = D.marco, WD = BX1 - BX0, HD = BY1 - BY0;
const HPL = D.PAR.hPl;
const toW = (i, j) => { const u = G.X0 + i * C, v = G.Y0 + j * C; return [u * CA - v * SA, u * SA + v * CA]; };
const toG = (x, y) => [((x * CA + y * SA) - G.X0) / C, ((-x * SA + y * CA) - G.Y0) / C];
const fmt = (n, d = 0) => n.toLocaleString('es-ES', {minimumFractionDigits: d, maximumFractionDigits: d});
const SCN = ['hoy', 'reh', 'mix', 'new'];
const st = {scen: 'new', vista: 'aire', diag: false, capa: 0, mes: 12, hora: 12};

// ---------- render ----------
const canvas = $('#gl');
const R = new THREE.WebGLRenderer({canvas, antialias: true, stencil: true, powerPreference: 'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.outputEncoding = THREE.sRGBEncoding;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 1.12;
R.shadowMap.enabled = true;
R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(42, 1, 1, 12000);
let dirty = true;
const touch = () => { dirty = true; };

// ---------- texturas ----------
const TL = new THREE.TextureLoader();
const load = u => new Promise((ok, no) => TL.load(u, ok, undefined, no));
const ANI = R.capabilities.getMaxAnisotropy();
const tiles = [];
for (const ty of [0, 1]) for (const tx of [0, 1]) tiles.push(load(`ciudad/suelo_${tx}${ty}.jpg`).then(t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = Math.min(8, ANI); return {t, tx, ty}; }));
const gridTex = async (u, nearest) => { const t = await load(u); t.magFilter = nearest ? THREE.NearestFilter : THREE.LinearFilter; t.minFilter = t.magFilter; t.generateMipmaps = false; return t; };
const pix = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(img, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
const USO = {}, SOL = {};
const jobs = SCN.map(async k => {
  const l = await gridTex(`ciudad/uso_${k}.png`, false), n = l.clone(); n.magFilter = n.minFilter = THREE.NearestFilter; n.needsUpdate = true;
  const d = pix(l.image), cls = new Uint8Array(NX * NY), din = new Float32Array(NX * NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const o = ((NY - 1 - j) * NX + i) * 4; cls[j * NX + i] = Math.round(d[o] / 30); din[j * NX + i] = d[o + 1] / 6; }
  USO[k] = {l, n, cls, din};
  SOL[k] = await gridTex(`ciudad/capa_sol_${k}.png`, true);
});
const [TILES, RUIDO, ENT] = await Promise.all([Promise.all(tiles), gridTex('ciudad/capa_ruido.png', true), load('ciudad/entorno_h.png'), ...jobs]);

// ---------- colores (tokens; lo realista sale de colores medidos en la ortofoto) ----------
const meas = (r, g, b) => new THREE.Color(r / 255, g / 255, b / 255).convertSRGBToLinear();
const K = {
  verde: meas(61, 70, 54), copa: meas(48, 56, 44), asf: meas(103, 102, 95), acera: meas(120, 116, 106),
  ink: lin('ink'), white: lin('canvas'), conc: lin('mat-concrete'), plaster: lin('mat-plaster'), alu: lin('mat-alu'), aluD: lin('mat-alu-dark'),
  glass: lin('mat-glass'), seal: lin('mat-seal'), bronze: lin('mat-bronze'), steel: lin('mat-steel'), plate: lin('mat-plate'),
  cyan: lin('cyan'), blue: lin('layer-blue'), green: lin('layer-green'), plum: lin('plum'), lilac: lin('lilac'), yellow: lin('layer-yellow'), red: lin('layer-red'), lav: lin('lav'), paper: lin('paper'), raised: lin('raised'),
};
K.brick = mixc(K.seal, K.conc, .38); K.brick2 = mixc(K.seal, K.plate, .42);
K.sky = mixc(K.cyan, K.white, .35); K.zen = mixc(K.blue, K.cyan, .45);
const ROLEC = ['layer-orange', 'layer-blue', 'layer-purple', 'layer-teal', 'layer-yellow'].map(lin);
const RAMP = {1: [lin('night'), K.plum, K.lilac, mixc(K.yellow, K.paper, .55)], 2: [K.cyan, K.lav, K.yellow, K.red]};

// ---------- uniformes compartidos ----------
const U = {
  uRot: {value: new THREE.Vector2(CA, SA)}, uG: {value: new THREE.Vector3(G.X0, G.Y0, C)}, uN: {value: new THREE.Vector2(NX, NY)},
  uUsoL: {value: null}, uUsoN: {value: null}, uCapaT: {value: RUIDO}, uCapa: {value: 0}, uDiag: {value: 0},
  uVerde: {value: K.verde}, uAsf: {value: K.asf}, uAcera: {value: K.acera}, uInk: {value: K.ink},
  uConc: {value: K.conc}, uPlaster: {value: K.plaster}, uAlu: {value: K.alu}, uAluD: {value: K.aluD}, uGlass: {value: K.glass}, uBrick: {value: K.brick}, uBrick2: {value: K.brick2},
  uBronze: {value: K.bronze}, uSteel: {value: K.steel}, uPlate: {value: K.plate}, uSkyC: {value: K.sky}, uGreenT: {value: K.green},
  uR0: {value: ROLEC[0]}, uR1: {value: ROLEC[1]}, uR2: {value: ROLEC[2]}, uR3: {value: ROLEC[3]}, uR4: {value: ROLEC[4]},
  uQ0: {value: RAMP[1][0]}, uQ1: {value: RAMP[1][1]}, uQ2: {value: RAMP[1][2]}, uQ3: {value: RAMP[1][3]},
};
const GLSL_COMMON = `
uniform vec2 uRot, uN; uniform vec3 uG; uniform float uDiag, uCapa;
uniform sampler2D uUsoL, uUsoN, uCapaT;
uniform vec3 uVerde, uAsf, uAcera, uInk, uConc, uPlaster, uAlu, uAluD, uGlass, uBrick, uBrick2, uBronze, uSteel, uPlate, uSkyC, uGreenT, uR0, uR1, uR2, uR3, uR4, uQ0, uQ1, uQ2, uQ3;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + 1.), f.x), f.y); }
float bx(float v, float a, float b){ float w = fwidth(v) * .75 + 1e-4; return smoothstep(a - w, a + w, v) * (1. - smoothstep(b - w, b + w, v)); }
float jt(vec2 p, vec2 s, float g){ vec2 q = fract(p / s) * s; float fd = clamp(1. - fwidth(p.x) / (g * 2.5), 0., 1.); return 1. - fd * (1. - bx(q.x, g, s.x - g) * bx(q.y, g, s.y - g)); }
vec3 room(vec2 p, vec2 sz, vec3 d, float seed){
  float tx = abs(d.x) < 1e-4 ? 1e9 : (d.x > 0. ? (sz.x - p.x) / d.x : -p.x / d.x);
  float ty = abs(d.y) < 1e-4 ? 1e9 : (d.y > 0. ? (sz.y - p.y) / d.y : -p.y / d.y);
  float dep = 4.6, tz = dep / max(d.z, 1e-4), t = min(tx, min(ty, tz));
  vec3 q = vec3(p, 0.) + d * t;
  float lit = step(.8, h21(vec2(seed, 7.)));
  vec3 wc = mix(uPlaster, mix(uBrick, uBronze, h21(vec2(seed, 3.))), .3 * h21(vec2(seed, 5.))), c;
  if (t == tz) c = wc * (1. - .4 * step(.2 * sz.x, q.x) * step(q.x, .5 * sz.x) * step(q.y, 2.05));
  else if (t == ty) c = d.y > 0. ? vec3(.8) : uBronze * .8;
  else c = wc * .72;
  return c * mix(.7, .22, clamp(q.z / dep, 0., 1.)) * (.5 + 1.1 * lit);
}
vec3 ramp(float t){ t = clamp(t, 0., 1.) * 3.; return t < 1. ? mix(uQ0, uQ1, t) : t < 2. ? mix(uQ1, uQ2, t - 1.) : mix(uQ2, uQ3, t - 2.); }
`;
function inject(mat, key, vert, vertMain, map) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\n' + vert).replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = transformed;\n' + vertMain);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\n' + vert.replace(/attribute[^;]+;/g, '') + GLSL_COMMON)
      .replace('#include <map_fragment>', map).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = cRough;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += cEmis;');
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}
const SUELO_FRAG = `
vec4 sampledDiffuseColor = texture2D(map, vUv);
vec3 base = sampledDiffuseColor.rgb, col = base; float cRough = .96; vec3 cEmis = vec3(0.);
vec2 gm = vec2(vWp.x * uRot.x - vWp.z * uRot.y, -vWp.x * uRot.y - vWp.z * uRot.x);
vec2 gc = (gm - uG.xy) / uG.z;
float cls = 0., dIn = 0., dOut = 0., ins = 0.;
if (vWp.y < .3 && gc.x > 0. && gc.y > 0. && gc.x < uN.x && gc.y < uN.y) {
  ins = 1.; cls = floor(texture2D(uUsoN, (floor(gc) + .5) / uN).r * 8.5 + .5);
  vec4 ul = texture2D(uUsoL, gc / uN); dIn = ul.g * 42.5 - 2.; dOut = ul.b * 63.75 - 2.;
}
float n = vn(gm * 1.9), n2 = vn(gm * .09);
if (cls > .5) {
  if (cls < 1.5) {
    float sw = 3.2;
    vec3 ac = uAcera * (1.02 + .12 * n) * mix(1., jt(gm, vec2(.6, .4), .01), .45);
    vec3 asf = uAsf * (.80 + .16 * n) * (.9 + .2 * n2);
    col = mix(ac, asf, smoothstep(sw - .03, sw + .03, dIn));
    col = mix(col, uConc * .9, bx(dIn, sw - .2, sw));
    col = mix(col, uAcera * .78 * jt(gm, vec2(.2, .2), .012), bx(dIn, sw, sw + 2.2) * .7);
    col = mix(col, vec3(.8), bx(dIn, sw + 2.2, sw + 2.34) * .75);
    col *= mix(.74, 1., smoothstep(-.2, 1.3, dIn));
  } else if (cls < 4.5) {
    col = uAcera * (1.16 + .1 * n) * mix(1., jt(gm, vec2(1.2, .8), .012), .5) * (.94 + .1 * h21(floor(gm / vec2(1.2, .8))));
  } else if (cls < 5.5) {
    col = uVerde * (.85 + .5 * n) * (.8 + .5 * n2);
    col = mix(uAcera * 1.25 * (.9 + .15 * n), col, smoothstep(1.5, 1.9, dOut));
  } else if (cls < 6.5) {
    col = mix(uAcera * 1.1 * jt(gm, vec2(1.2, 1.2), .015), uVerde * (.9 + .4 * n), smoothstep(.55, .62, vn(gm * .045)));
  } else {
    col = mix(uVerde * (.9 + .5 * n), uAcera * 1.12 * jt(gm, vec2(.8, .8), .012), smoothstep(.58, .63, vn(gm * .06)));
  }
}
if (uDiag > .5) {
  float l = dot(base, vec3(.3, .59, .11));
  col = mix(vec3(l), vec3(1.), .66);
  if (vWp.y > .3) col = vec3(.9);
  if (cls > .5) col = cls < 1.5 ? mix(vec3(1.), vec3(.86), step(dIn, 3.2)) : cls < 4.5 ? vec3(.93) : cls < 5.5 ? mix(vec3(1.), uGreenT, .36) : cls < 6.5 ? mix(vec3(1.), uR3, .22) : mix(vec3(1.), uGreenT, .2);
}
if (uCapa > .5 && ins > .5) {
  float v = texture2D(uCapaT, (floor(gc) + .5) / uN).r;
  if (uCapa < 1.5) { if (v < .97) col = mix(col, ramp(v * 255. / 240.), .88); }
  else col = mix(col, ramp(v), .82 * step(.02, v));
}
diffuseColor.rgb = col;
`;
const FACH_VERT = 'attribute vec2 aF; attribute vec4 aD; attribute vec3 aT; varying vec2 vF; varying vec4 vD; varying vec3 vT; varying vec3 vNw;';
const FACH_FRAG = `
float role = vD.x, H = vD.y, hs = vD.z, kind = vD.w;
vec3 col = vec3(.8); float cRough = .92; vec3 cEmis = vec3(0.);
vec2 gm = vec2(vWp.x * uRot.x - vWp.z * uRot.y, -vWp.x * uRot.y - vWp.z * uRot.x);
float x = vF.x, y = vF.y, fl = floor(y / 3.2), fy = y - fl * 3.2, glass = 0.;
if (kind > .5) {
  col = uConc * (.86 + .14 * vn(gm * .7));
  if (hs == 0.) col = mix(uPlate, uBrick2, .22) * (.62 + .14 * vn(gm * 2.));
  float pv = step(.3, hs) * bx(fract(gm.y / 2.6) * 2.6, .3, 1.9) * bx(fract(gm.x / 7.) * 7., .35, 6.65);
  if (role > 2.5 && role < 3.5) { pv = 0.; col = uVerde * (1.1 + .5 * vn(gm * .5)); }
  col = mix(col, uPlate * 1.2 + uGlass * .06, pv * .95); cRough = mix(.95, .3, pv);
} else if (role > 8.5 && role < 9.5) {
  vec3 w = hs < .3 ? uPlaster * .9 : hs < .55 ? uConc : hs < .8 ? uBrick : uAluD;
  if (hs >= .8) w *= .93 + .07 * step(.5, fract(x / .25)) * clamp(1. - fwidth(x) / .12, 0., 1.);
  if (hs >= .55 && hs < .8) w *= 1. - .14 * step(.82, fract(y / .09)) * clamp(1. - fwidth(y) / .04, 0., 1.);
  w *= .8 + .28 * vn(vec2(x * .12, y * .35) + hs * 40.);
  col = w;
  float sx = x / 4., sw = bx(y, H - 2.3, H - 1.1) * bx(fract(sx) * 4., .2, 3.8) * step(.4, h21(vec2(floor(sx), hs * 9.))) * step(5.5, H);
  float dx = x / 9., dr = bx(y, -.5, min(4.2, H - .7)) * bx(fract(dx) * 9., 2.4, 6.6) * step(h21(vec2(floor(dx), hs * 5.)), .32);
  col = mix(col, uAluD * (.82 + .1 * step(.5, fract(y / .3))), dr);
  glass = sw * (1. - dr);
  col *= mix(.72, 1., smoothstep(0., .7, y));
} else {
  float rr = role > 9.5 ? 0. : role;
  float bay = floor(x / 3.2), bm = x - bay * 3.2, b6 = floor(x / 6.4), bm6 = x - b6 * 6.4;
  float hb = h21(vec2(bay, fl) + hs * 71.), up = step(.5, fl);
  if (rr < .5) {
    vec3 w = hs < .45 ? uBrick * (.85 + .5 * fract(hs * 7.)) : hs < .72 ? uBrick2 * (.9 + .5 * fract(hs * 5.)) : mix(uBronze, uPlaster, .62);
    if (role > 9.5) w = mix(uBronze, uPlaster, .55);
    float brick = hs < .72 ? 1. : 0.;
    w *= 1. - brick * .16 * step(.8, fract(y / .085)) * clamp(1. - fwidth(y) / .04, 0., 1.);
    w *= .92 + .12 * vn(vec2(x * .3, y * .3));
    float lg = step(h21(vec2(bay, 3.) + hs * 13.), .32);
    float wo = mix(bx(bm, .8, 2.4) * bx(fy, .95, 2.65), bx(bm, .25, 2.95) * bx(fy, .18, 2.8), lg) * up;
    float wi = mix(bx(bm, .87, 2.33) * bx(fy, 1.02, 2.58), bx(bm, .33, 2.87) * bx(fy, .26, 2.72), lg) * up;
    float shop = (1. - up) * bx(bm6, .45, 5.95) * bx(fy, .4, 2.62);
    col = mix(w, uConc * .7, (1. - up) * .75);
    float sgh = h21(vec2(b6, hs * 7.));
    col = mix(col, sgh < .33 ? uPlate * 1.3 : sgh < .66 ? uBronze * .8 : uSteel, (1. - up) * bx(fy, 2.72, 3.2));
    col = mix(col, uPlaster, (1. - up) * bx(fy, 2.86, 3.04) * bx(bm6, 1.2, 1.2 + 3.6 * h21(vec2(b6, hs))) * .8);
    col = mix(col, uAluD * .6, (1. - up) * bx(fy, .4, 2.62) * (1. - bx(mod(bm6, 1.6), .04, 1.56)) * bx(bm6, .45, 5.95));
    col = mix(col, uAlu * .8, wo);
    glass = max(wi, shop);
    float blind = wi * (1. - lg) * step(.45, hb) * step(2.6 - (hb - .3) * 1.7, fy);
    float rail = wi * lg * bx(fy, .26, 1.25);
    col = mix(col, uPlaster * (.9 - .12 * step(.5, fract(fy / .07))), blind);
    glass *= (1. - blind);
    col = mix(col, uAluD * (.55 + .5 * step(.5, fract(bm / .11))), rail * .9); glass *= (1. - rail);
    col *= 1. - .5 * wi * (1. - blind) * step(2.42, fy) * (1. - lg);
  } else if (rr < 1.5 || rr > 3.5) {
    float m = fract(x / 1.6) * 1.6, mul = 1. - bx(m, .05, 1.55);
    float sp = bx(fy, -.1, .85) * up;
    col = mix(uGlass * .3, uAluD * (hs < .5 ? .75 : 1.05), sp);
    glass = (1. - sp) * (1. - mul) * (up + (1. - up) * bx(fy, .3, 3.3));
    col = mix(col, uAlu * .9, mul * .9);
    col = mix(col, uPlate * 1.3, (1. - up) * bx(fy, -.1, .3));
  } else if (rr < 2.5) {
    vec3 w = (hs < .5 ? uAluD : uSteel * 1.25) * (.92 + .08 * step(.5, fract(x / .3)) * clamp(1. - fwidth(x) / .15, 0., 1.));
    col = w * (.9 + .12 * vn(vec2(x * .2, y * .5)));
    glass = up * bx(fy, 1.5, 2.7) * bx(fract(x / 6.4) * 6.4, .25, 6.15);
    float dr = (1. - up) * bx(bm6, 1., 5.4) * bx(fy, -.2, 2.9) * step(h21(vec2(b6, hs * 3.)), .5);
    glass = max(glass, (1. - up) * (1. - dr) * bx(bm6, .5, 5.9) * bx(fy, 1., 2.7) * step(.5, h21(vec2(b6, hs * 3.))));
    col = mix(col, uPlate * 1.5 * (.85 + .15 * step(.5, fract(y / .25))), dr);
  } else {
    float b5 = floor(x / 4.8), bm5 = x - b5 * 4.8, on = step(.3, h21(vec2(b5, fl) + hs * 31.));
    col = uConc * (1.02 + .1 * vn(vec2(x * .25, y * .25)));
    col *= 1. - .1 * (1. - bx(fract(y / 3.2) * 3.2, .03, 3.17));
    float wn = bx(bm5, .35, 4.45) * bx(fy, .45, 2.8) * on;
    glass = wn;
    float sl = wn * step(.6, h21(vec2(b5, fl + 9.) + hs)) * step(.5, fract(bm5 / .24));
    col = mix(col, uBronze * 1.1, sl); glass *= (1. - sl);
  }
  col *= mix(.72, 1., smoothstep(0., 1.8, y));
  col = mix(col, uConc * 1.08, step(H - .3, y) * step(role, 9.));
}
if (glass > 0.) {
  vec3 V = normalize(vWp - cameraPosition), N = normalize(vNw);
  float bw = (role > .5 && role < 1.5) || role > 3.5 ? 6.4 : role > 2.5 && role < 3.5 ? 4.8 : role > 8.5 && role < 9.5 ? 8. : 3.2;
  float sh = role > 8.5 && role < 9.5 ? H : 3.2, py = role > 8.5 && role < 9.5 ? y : fy;
  vec3 rc = room(vec2(mod(x, bw), py), vec2(bw, sh), vec3(dot(V, normalize(vT)), V.y, max(-dot(V, N), 0.)), floor(x / bw) * 17. + fl * 3. + hs * 91.);
  if (fl < .5 && role < 8.5) rc *= 2.1;
  float fr = pow(1. - abs(dot(V, N)), 3.);
  vec3 gcol = mix(rc * mix(vec3(1.), uGlass, .25), uSkyC * (.75 + .25 * V.y), .1 + .62 * fr);
  col = mix(col, gcol, glass); cRough = mix(cRough, .1, glass); cEmis = uSkyC * .05 * glass * fr;
}
if (uDiag > .5) {
  vec3 rc = role > 9.5 ? uR0 : role > 8.5 ? vec3(.8) : role < .5 ? uR0 : role < 1.5 ? uR1 : role < 2.5 ? uR2 : role < 3.5 ? uR3 : uR4;
  col = mix(vec3(1.), rc, kind > .5 ? .34 : .6);
  if (kind < .5 && (role < 8.5 || role > 9.5)) col = mix(col, uInk, .5 * bx(fy, -.1, .09));
  cRough = 1.; cEmis = vec3(0.);
}
diffuseColor.rgb = col;
`;
const tileMat = TILES.map(({t, tx, ty}) => ({tx, ty, m: inject(new THREE.MeshStandardMaterial({map: t, roughness: 1, metalness: 0}), 'suelo', '', '', SUELO_FRAG)}));
const fachMat = inject(new THREE.MeshStandardMaterial({roughness: 1, metalness: 0}), 'fach', FACH_VERT, 'vF = aF; vD = aD; vT = aT; vNw = normal;', FACH_FRAG);
const tileOf = (x, y) => (y < BY0 + HD / 2 ? 2 : 0) + (x >= BX0 + WD / 2 ? 1 : 0);
const tileUV = (k, x, y) => { const tx = k & 1, ty = k >> 1, x0 = BX0 + tx * WD / 2, yS = BY1 - (ty + 1) * HD / 2; return [(x - x0) / (WD / 2), (y - yS) / (HD / 2)]; };

// ---------- suelo y entorno ----------
tileMat.forEach(({tx, ty, m}, k) => {
  const x0 = BX0 + tx * WD / 2, x1 = x0 + WD / 2, yN = BY1 - ty * HD / 2, yS = yN - HD / 2;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([x0, 0, -yS, x1, 0, -yS, x1, 0, -yN, x0, 0, -yN], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const me = new THREE.Mesh(g, m); me.receiveShadow = true; scene.add(me);
});
{ // faldón lejano, para que el borde del marco no se corte en el horizonte
  const t = await load('ciudad/suelo_lejos.jpg'); t.encoding = THREE.sRGBEncoding;
  const g = new THREE.PlaneGeometry(WD * 5, HD * 5).rotateX(-Math.PI / 2);
  const me = new THREE.Mesh(g, new THREE.MeshStandardMaterial({color: mixc(mixc(K.seal, K.plaster, .62), K.conc, .45), roughness: 1})); me.position.set((BX0 + BX1) / 2, -.6, -(BY0 + BY1) / 2); scene.add(me);
}
const entornoJob = () => { // entorno: cada celda de 2 m es un prisma de cubierta plana (ortofoto) con muros verticales y fachada
  const w = ENT.image.width, h = ENT.image.height, d = pix(ENT.image);
  const H = (c, r) => (c < 0 || r < 0 || c >= w || r >= h) ? 0 : d[(r * w + c) * 4] / 4;
  const acc = [0, 1, 2, 3].map(() => ({p: [], uv: [], n: []})), W = new Acc();
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const hh = H(c, r); if (!hh) continue;
    const x0 = BX0 + c * 2, x1 = x0 + 2, y1 = BY1 - r * 2, y0 = y1 - 2, k = tileOf(x0 + 1, y0 + 1), a = acc[k];
    for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y0], [x1, y1], [x0, y1]]) { const uv = tileUV(k, x, y); a.p.push(x, hh, -y); a.uv.push(uv[0], uv[1]); a.n.push(0, 1, 0); }
    const dd = [0, hh, h21(Math.floor(x0 / 90), Math.floor(y0 / 90), 5), 0];
    let hn = H(c + 1, r); if (hn < hh - .5) W.wall(x1, y0, x1, y1, hn, hh, 1, 0, y0, y1, dd);
    hn = H(c - 1, r); if (hn < hh - .5) W.wall(x0, y0, x0, y1, hn, hh, -1, 0, y0, y1, dd);
    hn = H(c, r - 1); if (hn < hh - .5) W.wall(x0, y1, x1, y1, hn, hh, 0, 1, x0, x1, dd);
    hn = H(c, r + 1); if (hn < hh - .5) W.wall(x0, y0, x1, y0, hn, hh, 0, -1, x0, x1, dd);
  }
  acc.forEach((a, k) => { if (!a.p.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(a.uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(a.n, 3)); const me = new THREE.Mesh(g, tileMat[k].m); me.castShadow = me.receiveShadow = true; scene.add(me); });
  if (W.p.length) { const me = new THREE.Mesh(W.geo(), fachMat); me.castShadow = me.receiveShadow = true; scene.add(me); }
};

// ---------- geometría de edificios ----------
class Acc {
  constructor() { this.p = []; this.n = []; this.f = []; this.d = []; this.uv = []; this.t = []; this.T = [1, 0, 0]; }
  tri(a, b, c, n, fa, fb, fc, d) { for (const [q, f] of [[a, fa], [b, fb], [c, fc]]) { this.p.push(q[0], q[1], q[2]); this.n.push(n[0], n[1], n[2]); this.f.push(f[0], f[1]); this.d.push(d[0], d[1], d[2], d[3]); this.t.push(this.T[0], this.T[1], this.T[2]); } }
  wall(x0, y0, x1, y1, h0, h1, nx, ny, s0, s1, d, hb = 0) { // muro vertical entre dos puntos del plano; (nx, ny) hacia fuera
    const a = [x0, h0, -y0], b = [x1, h0, -y1], c = [x1, h1, -y1], e = [x0, h1, -y0], n = [nx, 0, -ny];
    const cr = (x1 - x0) * -ny - (-(y1 - y0)) * nx; // orientación para que la cara mire hacia fuera
    const L = Math.hypot(x1 - x0, y1 - y0) * Math.sign(s1 - s0) || 1; this.T = [(x1 - x0) / L, 0, -(y1 - y0) / L];
    const fa = [s0, h0 - hb], fb = [s1, h0 - hb], fc = [s1, h1 - hb], fe = [s0, h1 - hb];
    if (cr > 0) { this.tri(a, b, c, n, fa, fb, fc, d); this.tri(a, c, e, n, fa, fc, fe, d); } else { this.tri(a, c, b, n, fa, fc, fb, d); this.tri(a, e, c, n, fa, fe, fc, d); }
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('aF', new THREE.Float32BufferAttribute(this.f, 2)); g.setAttribute('aD', new THREE.Float32BufferAttribute(this.d, 4)); g.setAttribute('aT', new THREE.Float32BufferAttribute(this.t, 3));
    if (this.uv.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    return g;
  }
}
const PARTS = D.partes.map((q, k) => {
  const rings = q.g.map(r => r.map(([x, y]) => new THREE.Vector2(x / 10, y / 10))).filter(r => r.length >= 3);
  if (!rings.length) return null;
  const area = r => { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j].x * r[i].y - r[i].x * r[j].y; return a / 2; };
  if (area(rings[0]) < 0) rings[0].reverse();
  rings.slice(1).forEach(r => { if (area(r) > 0) r.reverse(); });
  const tris = THREE.ShapeUtils.triangulateShape(rings[0], rings.slice(1)), pts = rings.flat();
  let cx = 0, cy = 0; rings[0].forEach(p => { cx += p.x; cy += p.y; }); cx /= rings[0].length; cy /= rings[0].length;
  const bb = rings[0].reduce((b, p) => [Math.min(b[0], p.x), Math.min(b[1], p.y), Math.max(b[2], p.x), Math.max(b[3], p.y)], [1e9, 1e9, -1e9, -1e9]);
  return {p: q.p, h: q.h, rings, tris, pts, cx, cy, bb, hs: (Math.sin(q.p * 12.9898 + 4.1) * 43758.5453) % 1 * .5 + .5};
}).filter(Boolean);
const inPoly = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i].y > y) !== (r[j].y > y) && x < (r[j].x - r[i].x) * (y - r[i].y) / (r[j].y - r[i].y) + r[i].x) c = !c; return c; };

entornoJob();
const dyn = new THREE.Group(); scene.add(dyn);
const caps = new THREE.Group(); scene.add(caps);
let Hn = new Float32Array(NX * NY), Rn = new Int8Array(NX * NY), keptNow = [], remNow = {};
function buildScenario(k) {
  const sc = D.scen[k];
  [dyn, caps].forEach(gp => { gp.children.slice().forEach(m => { m.geometry.dispose(); gp.remove(m); }); });
  Hn = new Float32Array(NX * NY); Rn = new Int8Array(NX * NY).fill(-1);
  // silueta rota: cada pieza sube o baja hasta 2 plantas (reparto de media cero, el techo construido se mantiene dentro del margen declarado)
  const DV = [-2, -1, -1, 0, 0, 0, 1, 1, 2];
  const B2 = sc.b.map(([i0, j0, i1, j1, h, r, f]) => { const dv = r <= 1 ? DV[Math.floor(h21(i0, j0, 31) * DV.length)] : 0, f2 = Math.max(2, f + dv); return [i0, j0, i1, j1, f2 * HPL, r, f2]; });
  for (const [i0, j0, i1, j1, h, r] of B2) for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { Hn[j * NX + i] = h; Rn[j * NX + i] = r; }
  const A = new Acc(), hN = (i, j) => (i < 0 || j < 0 || i >= NX || j >= NY) ? 0 : Hn[j * NX + i];
  const ux = [CA, SA], vx = [-SA, CA];
  for (const [i0, j0, i1, j1, h, r] of B2) {
    const hs = h21(i0, j0, r + 40), d = [r, h, hs, 0];
    const side = (n, fixed, a0, a1, alongI, out) => { // recorre un lado celda a celda y junta tramos con el mismo vecino
      let s = a0, hv = null;
      for (let a = a0; a <= a1; a++) {
        const hn = a < a1 ? (alongI ? hN(a, out) : hN(out, a)) : -1;
        if (hn !== hv) {
          if (hv !== null && hv < h - .1) {
            const p0 = alongI ? toW(s, fixed) : toW(fixed, s), p1 = alongI ? toW(a, fixed) : toW(fixed, a);
            A.wall(p0[0], p0[1], p1[0], p1[1], hv, h, n[0], n[1], s * C, a * C, d);
          }
          s = a; hv = hn;
        }
      }
    };
    side([-vx[0], -vx[1]], j0, i0, i1, true, j0 - 1); side(vx, j1, i0, i1, true, j1);
    side([-ux[0], -ux[1]], i0, j0, j1, false, i0 - 1); side(ux, i1, j0, j1, false, i1);
    const c = [toW(i0, j0), toW(i1, j0), toW(i1, j1), toW(i0, j1)], gf = [[i0 * C, j0 * C], [i1 * C, j0 * C], [i1 * C, j1 * C], [i0 * C, j1 * C]];
    const P = (q, y) => [q[0], y, -q[1]], dr = [r, h, hs, 1], db = [r, h, hs, 2];
    const li = i1 - i0, lj = j1 - j0, alongI = li >= lj, nar = Math.min(li, lj), cen = [(c[0][0] + c[2][0]) / 2, (c[0][1] + c[2][1]) / 2];
    const face = (pts, hts, dd, up) => { // cara plana orientada hacia arriba o hacia fuera del centro de la pieza
      const v = pts.map((q, k) => new THREE.Vector3(q[0], hts[k], -q[1])), n = new THREE.Vector3().subVectors(v[1], v[0]).cross(new THREE.Vector3().subVectors(v[2], v[0])).normalize();
      const out = up ? n.y : n.x * (v[0].x - cen[0]) + n.z * (v[0].z + cen[1]); if (out < 0) { n.negate(); v.reverse(); }
      const g = q => { const t = toG(q.x, -q.z); return [t[0] * C, t[1] * C]; };
      for (let k = 1; k < v.length - 1; k++) A.tri([v[0].x, v[0].y, v[0].z], [v[k].x, v[k].y, v[k].z], [v[k + 1].x, v[k + 1].y, v[k + 1].z], [n.x, n.y, n.z], g(v[0]), g(v[k]), g(v[k + 1]), dd);
    };
    if (r === 2 && Math.max(li, lj) >= 4) { // industria urbana: diente de sierra, luz del norte
      const n0 = alongI ? i0 : j0, n1 = alongI ? i1 : j1, pt = (a, b) => alongI ? toW(a, b ? j1 : j0) : toW(b ? i1 : i0, a);
      for (let a = n0; a < n1; a += 2) { const b = Math.min(n1, a + 2), top = h + 2.6;
        face([pt(a, 0), pt(b, 0), pt(b, 1), pt(a, 1)], [h, top, top, h], dr, true);
        face([pt(b, 0), pt(b, 1), pt(b, 1), pt(b, 0)], [h, h, top, top], [1, 2.6, hs, 0], false);
        face([pt(a, 0), pt(b, 0), pt(b, 0)], [h, h, top], d, false); face([pt(a, 1), pt(b, 1), pt(b, 1)], [h, h, top], d, false); }
    } else if (r === 0 && nar <= 5 && h21(i0, j1, 33) < .55) { // pieza estrecha de vivienda: cubierta a dos aguas
      const rh = 1.2 + nar * .45, m0 = alongI ? toW(i0, (j0 + j1) / 2) : toW((i0 + i1) / 2, j0), m1 = alongI ? toW(i1, (j0 + j1) / 2) : toW((i0 + i1) / 2, j1);
      const s0 = alongI ? [c[0], c[1]] : [c[0], c[3]], s1 = alongI ? [c[3], c[2]] : [c[1], c[2]];
      face([s0[0], s0[1], m1, m0], [h, h, h + rh, h + rh], [r, h, 0, 1], true); face([s1[0], s1[1], m1, m0], [h, h, h + rh, h + rh], [r, h, 0, 1], true);
      face([s0[0], s1[0], m0], [h, h, h + rh], d, false); face([s0[1], s1[1], m1], [h, h, h + rh], d, false);
    } else { A.tri(P(c[0], h), P(c[1], h), P(c[2], h), [0, 1, 0], gf[0], gf[1], gf[2], dr); A.tri(P(c[0], h), P(c[2], h), P(c[3], h), [0, 1, 0], gf[0], gf[2], gf[3], dr); }
    A.tri(P(c[0], -.05), P(c[2], -.05), P(c[1], -.05), [0, -1, 0], gf[0], gf[2], gf[1], db); A.tri(P(c[0], -.05), P(c[3], -.05), P(c[2], -.05), [0, -1, 0], gf[0], gf[3], gf[2], db);
  }
  // lo conservado: partes del Catastro con su altura LiDAR; la cubierta lleva la ortofoto
  keptNow = sc.kept; remNow = sc.rem || {};
  const roofs = [0, 1, 2, 3].map(() => new Acc());
  for (const q of PARTS) {
    if (!keptNow[q.p]) continue;
    const rem = remNow[q.p] && q.h >= 4 ? remNow[q.p] * HPL : 0, dK = [9, q.h, q.hs, 0];
    for (const ring of q.rings) {
      let s = 0;
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b.x - a.x, b.y - a.y); if (L < .05) continue;
        const nx = (b.y - a.y) / L, ny = -(b.x - a.x) / L;
        A.wall(a.x, a.y, b.x, b.y, 0, q.h, nx, ny, s, s + L, dK);
        if (rem) A.wall(a.x, a.y, b.x, b.y, q.h, q.h + rem, nx, ny, s, s + L, [10, rem, q.hs, 0], q.h);
        s += L;
      }
    }
    const k4 = tileOf(q.cx, q.cy), Rf = rem ? A : roofs[k4], top = q.h + rem, g2 = p => { const g = toG(p.x, p.y); return [g[0] * C, g[1] * C]; };
    for (const [a, b0, c0] of q.tris) {
      const pa = q.pts[a], fl = (q.pts[b0].x - pa.x) * (q.pts[c0].y - pa.y) - (q.pts[b0].y - pa.y) * (q.pts[c0].x - pa.x) < 0, pb = q.pts[fl ? c0 : b0], pc = q.pts[fl ? b0 : c0];
      Rf.tri([pa.x, top, -pa.y], [pb.x, top, -pb.y], [pc.x, top, -pc.y], [0, 1, 0], g2(pa), g2(pb), g2(pc), [rem ? 10 : 9, top, q.hs, 1]);
      if (!rem) for (const p of [pa, pb, pc]) { const uv = tileUV(k4, p.x, p.y); Rf.uv.push(uv[0], uv[1]); }
      A.tri([pa.x, -.05, -pa.y], [pc.x, -.05, -pc.y], [pb.x, -.05, -pb.y], [0, -1, 0], [0, 0], [0, 0], [0, 0], [9, q.h, q.hs, 2]);
    }
  }
  const solids = [];
  const add = (acc, mat) => { if (!acc.p.length) return; const m = new THREE.Mesh(acc.geo(), mat); m.castShadow = m.receiveShadow = true; dyn.add(m); solids.push(m.geometry); };
  add(A, fachMat); roofs.forEach((a, k4) => add(a, tileMat[k4].m));
  for (const g of solids) for (const [side, op] of [[THREE.BackSide, THREE.IncrementWrapStencilOp], [THREE.FrontSide, THREE.DecrementWrapStencilOp]]) {
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({side, colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilFunc: THREE.AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op}));
    m.renderOrder = 1; caps.add(m);
  }
  caps.visible = st.vista === 'sec';
  trees(k); people(k);
  U.uUsoL.value = USO[k].l; U.uUsoN.value = USO[k].n;
  if (st.capa === 1) U.uCapaT.value = SOL[k];
}
function h21(a, b, c) { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); }

// alturas para la sección: bloque nuevo por celda, o parte conservada bajo el punto
const bucket = new Map();
PARTS.forEach((q, k) => { for (let gx = Math.floor(q.bb[0] / 40); gx <= Math.floor(q.bb[2] / 40); gx++) for (let gy = Math.floor(q.bb[1] / 40); gy <= Math.floor(q.bb[3] / 40); gy++) { const key = gx + ',' + gy; (bucket.get(key) || bucket.set(key, []).get(key)).push(k); } });
function builtAt(x, y) {
  const [gi, gj] = toG(x, y), i = Math.floor(gi), j = Math.floor(gj);
  if (i >= 0 && j >= 0 && i < NX && j < NY && Hn[j * NX + i] > 0) return {h: Hn[j * NX + i], r: Rn[j * NX + i]};
  let best = null;
  for (const k of bucket.get(Math.floor(x / 40) + ',' + Math.floor(y / 40)) || []) {
    const q = PARTS[k]; if (!keptNow[q.p] || x < q.bb[0] || x > q.bb[2] || y < q.bb[1] || y > q.bb[3]) continue;
    if (inPoly(q.rings[0], x, y) && !q.rings.slice(1).some(r => inPoly(r, x, y))) { const h = q.h + (remNow[q.p] && q.h >= 4 ? remNow[q.p] * HPL : 0); if (!best || h > best.h) best = {h, r: remNow[q.p] && q.h >= 4 ? 10 : 9}; }
  }
  return best;
}
function surfAt(x, y) {
  const u = USO[st.scen], [gi, gj] = toG(x, y), i = Math.floor(gi), j = Math.floor(gj);
  if (i < 0 || j < 0 || i >= NX || j >= NY) return 'hoy';
  const c = u.cls[j * NX + i];
  if (c === 1) { // distancia al borde de la calle, interpolada como en el sombreador
    const fx = gi - .5, fy = gj - .5, i0 = Math.max(0, Math.floor(fx)), j0 = Math.max(0, Math.floor(fy)), i1 = Math.min(NX - 1, i0 + 1), j1 = Math.min(NY - 1, j0 + 1), tx = fx - i0, ty = fy - j0;
    const v = (a, b) => u.din[b * NX + a], d = (v(i0, j0) * (1 - tx) + v(i1, j0) * tx) * (1 - ty) + (v(i0, j1) * (1 - tx) + v(i1, j1) * tx) * ty - 2;
    return d < 3.2 ? 'acera' : d < 5.4 ? 'banda' : 'calzada';
  }
  return ['hoy', '', '', 'plaza', 'plaza', 'verde', 'equip', 'patio'][c] || 'hoy';
}

// ---------- árboles y gente ----------
const merge = (gs, sh) => { const p = [], n = [], c = []; gs.forEach((g0, k) => { const g = g0.index ? g0.toNonIndexed() : g0; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); if (sh) for (let i = 0; i < g.attributes.position.count; i++) c.push(sh[k], sh[k], sh[k]); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); if (sh) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; };
const rnd = (() => { let a = 7; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; })();
const cssOf = c => '#' + c.clone().convertLinearToSRGB().getHexString();
const leafTex = (() => { // follaje pintado en un lienzo: hojas sueltas con hueco entre ellas
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const tones = [K.copa.clone().multiplyScalar(.7), K.copa, K.verde, mixc(K.verde, K.green, .12), K.verde.clone().multiplyScalar(1.5)].map(cssOf);
  for (let n = 0; n < 1700; n++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 112, px = 128 + Math.cos(a) * r, py = 128 + Math.sin(a) * r * .92; x.fillStyle = tones[Math.floor(rnd() * tones.length)]; x.beginPath(); x.ellipse(px, py, 2.5 + rnd() * 4.5, 1.5 + rnd() * 2.5, rnd() * 3.14, 0, 6.283); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; })();
const canopyG = (() => { // 14 tarjetas orientadas al azar dentro de un elipsoide; la normal mira hacia fuera para que la copa tenga volumen
  const p = [], n = [], uv = [];
  for (let k = 0; k < 14; k++) {
    const c = new THREE.Vector3(rnd() - .5, (rnd() - .5) * .9, rnd() - .5).multiplyScalar(k ? 1.25 : 0), sz = .75 + rnd() * .45;
    const e = new THREE.Euler(rnd() * 3.14, rnd() * 3.14, rnd() * 3.14), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3(a * sz, b * sz, 0).applyEuler(e).add(c));
    const nn = c.clone().add(new THREE.Vector3(0, .35, 0)).normalize(); if (!k) nn.set(0, 1, 0);
    for (const ix of [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]) { p.push(q[ix].x, q[ix].y, q[ix].z); n.push(nn.x, nn.y, nn.z); uv.push(ix === 1 || ix === 2 ? 1 : 0, ix >= 2 ? 1 : 0); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; })();
const TMAX = 24000;
const canopyM = new THREE.MeshStandardMaterial({roughness: 1, map: leafTex, alphaTest: .4}), trunkM = new THREE.MeshStandardMaterial({color: mixc(K.bronze, K.plate, .5), roughness: 1});
const canopy = new THREE.InstancedMesh(canopyG, canopyM, TMAX), trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.1, .16, 1, 5), trunkM, TMAX);
canopy.customDepthMaterial = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: leafTex, alphaTest: .4});
[canopy, trunk].forEach(m => { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
const CMAX = 9000, carPal = [K.plaster, K.alu, K.steel, K.plate, K.seal, K.conc, K.aluD];
const carG = (() => { // perfil lateral extruido; el vidrio y las ruedas van en el color del vértice
  const sh = new THREE.Shape([[-2.12, .3], [-2.15, .72], [-1.75, .86], [-.95, .93], [-.42, 1.38], [.95, 1.42], [1.62, .98], [2.1, .88], [2.16, .5], [2.1, .3]].map(([x, y]) => new THREE.Vector2(x, y)));
  const b = new THREE.ExtrudeGeometry(sh, {depth: 1.72, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1}).translate(0, 0, -.86), pb = b.attributes.position, cb = [];
  for (let i = 0; i < pb.count; i += 3) { const y = (pb.getY(i) + pb.getY(i + 1) + pb.getY(i + 2)) / 3, gl = y > .97 && y < 1.36; for (let k = 0; k < 3; k++) cb.push(...(gl ? [.07, .09, .11] : [1, 1, 1])); }
  b.setAttribute('color', new THREE.Float32BufferAttribute(cb, 3));
  const wh = [[-1.35, .87], [-1.35, -.87], [1.3, .87], [1.3, -.87]].map(([x, z]) => new THREE.CylinderGeometry(.33, .33, .22, 12).rotateX(Math.PI / 2).translate(x, .33, z));
  b.index = null; const g = merge([b, ...wh], [1, .05, .05, .05, .05]); const c = g.attributes.color, src = b.attributes.color; for (let i = 0; i < src.count; i++) c.setXYZ(i, src.getX(i), src.getY(i), src.getZ(i)); return g; })();
const cars = new THREE.InstancedMesh(carG, new THREE.MeshStandardMaterial({roughness: .32, metalness: .35, vertexColors: true}), CMAX);
cars.castShadow = cars.receiveShadow = true; cars.frustumCulled = false; scene.add(cars);
const M4 = new THREE.Matrix4(), QI = new THREE.Quaternion(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(), E3 = new THREE.Euler();
function trees(k) {
  const u = USO[k]; let n = 0, nc = 0, nl = 0; const col = new THREE.Color();
  const put = (x, y, h, d, young) => {
    if (n >= TMAX) return; const th = h * .36, ry = (h - th) / 2 / 1.25, r = d / 2 / 1.25, a = h21(x, y, 1) * 6.28;
    M4.compose(V3.set(x, th + ry * .92, -y), QI.setFromEuler(E3.set(0, a, 0)), S3.set(r, ry, r)); canopy.setMatrixAt(n, M4);
    M4.compose(V3.set(x, th / 2 + .2, -y), QI.identity(), S3.set(1 + h * .08, th + .6, 1 + h * .08)); trunk.setMatrixAt(n, M4);
    const t = h21(x, y, 2); col.setRGB(1, 1, 1).multiplyScalar(young ? 2.0 + t * .7 : 1.7 + t * .7); canopy.setColorAt(n, col); n++;
  };
  for (let i = 0; i < D.arboles.length; i += 4) {
    const x = D.arboles[i] / 10, y = D.arboles[i + 1] / 10, [gi, gj] = toG(x, y), c = u.cls[Math.floor(gj) * NX + Math.floor(gi)];
    if (k === 'hoy' || c === 0 || c === 1 || c === 5 || c === 7 || c === undefined) { if (!builtAt(x, y)) put(x, y, D.arboles[i + 2] / 10, D.arboles[i + 3] / 10, false); }
  }
  if (k !== 'hoy') for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
    const c = u.cls[j * NX + i];
    if (c !== 1) continue; // alineación y coches: primera fila de la calle, en la banda entre acera y calzada
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cn = u.cls[(j + dj) * NX + i + di]; if (cn >= 3 && u.cls[(j - dj) * NX + i - di] === 1) {
      if (!(u.cls[(j + dj + di) * NX + i + di + dj] >= 3 && u.cls[(j + dj - di) * NX + i + di - dj] >= 3)) break; // en las esquinas y cruces no se planta ni se aparca
      const [x, y] = toW(i + .5 - di * .58, j + .5 - dj * .58);
      if ((i + j) % 6 === 3 && nl < LMAX) { const [lx, ly] = toW(i + .5 - di * .32, j + .5 - dj * .32); M4.compose(V3.set(lx, 0, -ly), QI.setFromEuler(E3.set(0, G.AXIS + Math.atan2(-dj, -di), 0)), S3.set(1, 1, 1)); lamps.setMatrixAt(nl++, M4); }
      if ((i + j) % 2 === 0) put(x, y, 7.5 + h21(i, j, 3) * 3, 4.6 + h21(i, j, 4) * 1.6, true);
      else if (nc < CMAX && h21(i, j, 21) < .5 && u.cls[(j + di) * NX + i + dj] === 1 && u.cls[(j - di) * NX + i - dj] === 1) { M4.compose(V3.set(x, 0, -y), QI.setFromEuler(E3.set(0, G.AXIS + (di ? Math.PI / 2 : 0) + (h21(i, j, 22) < .5 ? Math.PI : 0), 0)), S3.set(1, 1, 1)); cars.setMatrixAt(nc, M4); cars.setColorAt(nc, col.copy(carPal[Math.floor(h21(i, j, 23) * carPal.length)])); nc++; }
      break; } }
  }
  if (k !== 'hoy') for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
    const c = u.cls[j * NX + i];
    if ((c === 5 && h21(i, j, 5) < .17) || (c === 7 && h21(i, j, 6) < .12)) { const [x, y] = toW(i + h21(i, j, 7), j + h21(i, j, 8)); put(x, y, 6 + h21(i, j, 9) * 7, 4 + h21(i, j, 10) * 4, true); }
  }
  lamps.count = nl; lamps.instanceMatrix.needsUpdate = true;
  cars.count = nc; cars.instanceMatrix.needsUpdate = true; if (cars.instanceColor) cars.instanceColor.needsUpdate = true;
  canopy.count = trunk.count = n; canopy.instanceMatrix.needsUpdate = trunk.instanceMatrix.needsUpdate = true; if (canopy.instanceColor) canopy.instanceColor.needsUpdate = true;
}
const PMAX = 2600;
const folkTex = (() => { const c = document.createElement('canvas'); c.width = 384; c.height = 256; const x = c.getContext('2d'), tops = ['mat-seal', 'mat-steel', 'mat-plaster', 'plum', 'mat-bronze', 'mat-alu-dark'].map(tok), legs = ['mat-plate', 'ink-soft', 'mat-steel', 'plum'].map(tok), skin = cssOf(mixc(K.bronze, K.plaster, .55));
  for (let k = 0; k < 6; k++) { const o = k * 64 + 32, st = (k % 3 - 1) * 5, hgt = k % 2 ? 0 : 6; x.fillStyle = legs[k % 4]; x.beginPath(); x.moveTo(o - 9, 132); x.lineTo(o - 1, 132); x.lineTo(o - 2 - st, 250); x.lineTo(o - 10 - st, 250); x.fill(); x.beginPath(); x.moveTo(o + 1, 132); x.lineTo(o + 9, 132); x.lineTo(o + 10 + st, 250); x.lineTo(o + 2 + st, 250); x.fill();
    x.fillStyle = tops[k]; x.beginPath(); x.moveTo(o - 13, 52 + hgt); x.quadraticCurveTo(o, 44 + hgt, o + 13, 52 + hgt); x.lineTo(o + 11, 138); x.lineTo(o - 11, 138); x.fill(); x.fillRect(o - 18, 56 + hgt, 5, 66); x.fillRect(o + 13, 56 + hgt, 5, 66);
    x.fillStyle = skin; x.beginPath(); x.arc(o, 30 + hgt, 11, 0, 6.283); x.fill(); x.fillRect(o - 18, 120 + hgt, 5, 9); x.fillRect(o + 13, 120 + hgt, 5, 9); x.fillStyle = legs[(k + 1) % 4]; x.beginPath(); x.arc(o, 26 + hgt, 11.5, 3.3, 6.1); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t; })();
const folkG = new THREE.PlaneGeometry(.66, 1.76).translate(0, .88, 0); folkG.setAttribute('aU', new THREE.InstancedBufferAttribute(new Float32Array(PMAX), 1));
const folk = new THREE.InstancedMesh(folkG, new THREE.MeshLambertMaterial({map: folkTex, alphaTest: .5, side: THREE.DoubleSide}), PMAX);
folk.material.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aU;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvUv.x = (uv.x + aU) / 6.;')
  .replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); float sc = length(instanceMatrix[1].xyz); vec3 upV = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), riV = normalize(cross(upV, vec3(0., 0., 1.))); mvPosition.xyz += riV * transformed.x * sc + upV * transformed.y * sc; gl_Position = projectionMatrix * mvPosition;'); };
folk.frustumCulled = false; scene.add(folk);
const LMAX = 3000, lamps = new THREE.InstancedMesh(merge([new THREE.CylinderGeometry(.06, .09, 7, 6).translate(0, 3.5, 0), new THREE.BoxGeometry(1.7, .07, .1).translate(.82, 6.96, 0), new THREE.BoxGeometry(.55, .09, .24).translate(1.5, 6.9, 0)]), new THREE.MeshStandardMaterial({color: K.plate, roughness: .5, metalness: .4}), LMAX);
lamps.castShadow = true; lamps.frustumCulled = false; scene.add(lamps);
function people(k) {
  const u = USO[k]; let n = 0; const col = new THREE.Color(), pal = [K.plate, K.steel, K.plum, K.seal, K.plaster, K.bronze, K.aluD];
  if (k !== 'hoy') for (let j = 1; j < NY - 1 && n < PMAX; j++) for (let i = 1; i < NX - 1 && n < PMAX; i++) {
    const c = u.cls[j * NX + i], t = h21(i, j, 11);
    const walk = c === 1 && u.din[j * NX + i] <= 4.1 && t < .075, sq = (c === 4 || c === 6) && t < .02, pk = c === 5 && t < .012;
    if (!(walk || sq || pk)) continue;
    let ox = h21(i, j, 12), oy = h21(i, j, 13);
    if (walk) { for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (u.cls[(j + dj) * NX + i + di] !== 1) { ox = di ? (di > 0 ? .55 + ox * .3 : .15 + ox * .3) : ox; oy = dj ? (dj > 0 ? .55 + oy * .3 : .15 + oy * .3) : oy; break; } }
    const [x, y] = toW(i + ox, j + oy), s = .9 + h21(i, j, 14) * .18;
    M4.compose(V3.set(x, 0, -y), QI.identity(), S3.set(s, s, s)); folk.setMatrixAt(n, M4); folkG.attributes.aU.setX(n, Math.floor(h21(i, j, 15) * 6)); n++;
  }
  folk.count = n; folk.instanceMatrix.needsUpdate = true; folkG.attributes.aU.needsUpdate = true;
}

// ---------- cielo, sol ----------
// horizonte real: línea de cumbres (Copernicus DEM) y torres de Madrid (OpenStreetMap) en su rumbo, tira de 360° de −0,5° a 2,5°
const HZT = await load('ciudad/horizonte.png'); HZT.encoding = THREE.sRGBEncoding; HZT.wrapS = THREE.RepeatWrapping; HZT.minFilter = THREE.LinearFilter; HZT.generateMipmaps = false;
const sky = new THREE.Mesh(new THREE.SphereGeometry(9000, 24, 12), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: {a: {value: K.sky}, b: {value: K.zen}, w: {value: 0}, hz: {value: HZT}, g: {value: mixc(K.sky, K.white, .55)}},
  vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 p; uniform vec3 a, b, g; uniform float w; uniform sampler2D hz; void main(){ float t = clamp(normalize(p).y, 0., 1.); vec3 c = mix(mix(a, vec3(1.), .55), b, pow(t, .55)); vec3 d = normalize(p); vec2 q = d.xz / (d.y + .3) * 1.3; float f = 0., am = .5; for (int i = 0; i < 4; i++) { vec2 ip = floor(q), fp = fract(q); fp = fp * fp * (3. - 2. * fp); float a0 = fract(sin(dot(ip, vec2(127.1, 311.7))) * 43758.5), a1 = fract(sin(dot(ip + vec2(1, 0), vec2(127.1, 311.7))) * 43758.5), a2 = fract(sin(dot(ip + vec2(0, 1), vec2(127.1, 311.7))) * 43758.5), a3 = fract(sin(dot(ip + 1., vec2(127.1, 311.7))) * 43758.5); f += am * mix(mix(a0, a1, fp.x), mix(a2, a3, fp.x), fp.y); q *= 2.1; am *= .5; } c = mix(c, vec3(1.), smoothstep(.5, .78, f) * smoothstep(.03, .3, d.y) * .8); float el = degrees(asin(clamp(d.y, -1., 1.))); if (el < 2.5) { vec4 hh = texture2D(hz, vec2(atan(d.x, -d.z) / 6.2831853 + 1., clamp((el + .5) / 3., 0., 1.))); c = mix(c, hh.rgb, hh.a); c = mix(c, g, smoothstep(.06, -.42, el)); } c = mix(c, vec3(1.), w); gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`}));
scene.add(sky);
// la niebla de three se suma después del mapeo de tonos: para que funda con el cielo lleva el color del cielo ya mapeado (ACES) y codificado
const disp = c => { const e = R.toneMappingExposure / .6, v = [c.r * e, c.g * e, c.b * e];
  const i = [.59719 * v[0] + .35458 * v[1] + .04823 * v[2], .076 * v[0] + .90834 * v[1] + .01566 * v[2], .0284 * v[0] + .13383 * v[1] + .83777 * v[2]].map(x => (x * (x + .0245786) - .000090537) / (x * (.983729 * x + .432951) + .238081));
  const o = [1.60475 * i[0] - .53108 * i[1] - .07367 * i[2], -.10208 * i[0] + 1.10813 * i[1] - .00605 * i[2], -.00327 * i[0] - .07276 * i[1] + 1.07602 * i[2]].map(x => Math.min(1, Math.max(0, x)));
  return new THREE.Color(o[0], o[1], o[2]).convertLinearToSRGB(); };
const FOGC = disp(mixc(K.sky, K.white, .55));
scene.fog = new THREE.Fog(FOGC.clone(), 900, 7500);
const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8478, .62); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e2, 2.5); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0006; sun.shadow.normalBias = .5; scene.add(sun, sun.target);
const sunDir = new THREE.Vector3();
function setSun() {
  const lat = 40.35 * Math.PI / 180, de = ({12: -23.44, 3: 0, 6: 23.44})[st.mes] * Math.PI / 180, Hh = (st.hora - 12) * 15 * Math.PI / 180;
  const alt = Math.asin(Math.sin(lat) * Math.sin(de) + Math.cos(lat) * Math.cos(de) * Math.cos(Hh));
  const az = Math.atan2(Math.sin(Hh), Math.cos(Hh) * Math.sin(lat) - Math.tan(de) * Math.cos(lat)) + Math.PI;
  const a = Math.max(alt, .03);
  sunDir.set(Math.sin(az) * Math.cos(a), Math.sin(a), -Math.cos(az) * Math.cos(a));
  const k = Math.min(1, Math.max(0, alt / .5));
  sun.intensity = st.diag ? .55 : .3 + .95 * k; sun.color.setRGB(1, .86 + .12 * k, .68 + .26 * k); hemi.intensity = st.diag ? .62 : .36 + .2 * k;
  $('#horaT').textContent = `${String(Math.floor(st.hora)).padStart(2, '0')}:${String(Math.round(st.hora % 1 * 60)).padStart(2, '0')}`;
  touch();
}
function fitShadow(cx, cz, rad) {
  const c = sun.shadow.camera; c.left = c.bottom = -rad; c.right = c.top = rad; c.near = 50; c.far = 6000; c.updateProjectionMatrix();
  sun.target.position.set(cx, 0, cz); sun.position.set(cx, 0, cz).addScaledVector(sunDir, 3000); sun.target.updateMatrixWorld();
}

// ---------- cámaras ----------
const amb = D.ambito.reduce((a, p) => [a[0] + p[0] / D.ambito.length, a[1] + p[1] / D.ambito.length], [0, 0]);
const orb = {tx: amb[0], tz: -amb[1], az: -.55, pol: .95, dist: 1750};
const wk = {x: 0, y: 0, yaw: 0, pitch: 0, eye: 1.7, to: null};
const sec = {x: 0, y: 0, dir: 0, w: 84};
const secPlane = new THREE.Plane(), capMesh = new THREE.Mesh(new THREE.PlaneGeometry(3000, 400), new THREE.MeshBasicMaterial({color: tok('ink'), fog: false, toneMapped: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 0, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp, stencilZPass: THREE.ReplaceStencilOp}));
capMesh.renderOrder = 2; capMesh.visible = false; capMesh.onAfterRender = r => r.clearStencil(); scene.add(capMesh);
function startSpot() { // una calle nueva cerca del centro, en su eje, mirando a lo largo
  const u = USO.new; let best = null;
  for (let j = 4; j < NY - 4; j++) for (let i = 4; i < NX - 4; i++) { if (u.cls[j * NX + i] !== 1) continue; const d = u.din[j * NX + i]; if (d < 7.5 || d > 9) continue; const [x, y] = toW(i + .5, j + .5), r = Math.hypot(x - amb[0], y - amb[1]); let runI = 0, runJ = 0; for (let a = 1; a < 40 && u.cls[j * NX + i + a] === 1 && u.din[j * NX + i + a] >= 7.5; a++) runI++; for (let a = 1; a < 40 && u.cls[(j + a) * NX + i] === 1 && u.din[(j + a) * NX + i] >= 7.5; a++) runJ++; const run = Math.max(runI, runJ), sc = run * 6 - r * .25 + (builtAt(...toW(i + .5 + (runI > runJ ? 0 : 3), j + .5 + (runI > runJ ? 3 : 0))) ? 40 : 0); if (!best || sc > best.sc) best = {sc, x, y, yaw: runI > runJ ? G.AXIS : G.AXIS + Math.PI / 2}; }
  return best || {x: amb[0], y: amb[1], yaw: G.AXIS};
}
function applyCam() {
  const w = innerWidth, h = innerHeight;
  cam.clearViewOffset();
  if (st.vista === 'aire') {
    cam.fov = 38; cam.near = Math.max(2, orb.dist * .02); cam.far = 14000;
    const s = Math.sin(orb.pol), c = Math.cos(orb.pol);
    cam.position.set(orb.tx + orb.dist * s * Math.sin(orb.az), orb.dist * c, orb.tz + orb.dist * s * Math.cos(orb.az)); cam.lookAt(orb.tx, 0, orb.tz);
    fitShadow(orb.tx, orb.tz, Math.min(1900, Math.max(260, orb.dist * .62)));
  } else if (st.vista === 'calle') {
    cam.fov = 62; cam.near = .3; cam.far = 9000;
    cam.position.set(wk.x, wk.eye, -wk.y);
    const cp = Math.cos(wk.pitch); cam.lookAt(wk.x + Math.cos(wk.yaw) * cp, wk.eye + Math.sin(wk.pitch), -wk.y - Math.sin(wk.yaw) * cp);
    fitShadow(wk.x, -wk.y, 240);
  } else {
    const k = 1.5, fv = 44, dx = Math.cos(sec.dir), dy = Math.sin(sec.dir), back = sec.w / (2 * Math.tan(fv * Math.PI / 360) * (w / (h * k)));
    cam.fov = fv; cam.near = 1; cam.far = 9000;
    cam.position.set(sec.x - dx * back, 1.7, -(sec.y - dy * back)); cam.lookAt(sec.x, 1.7, -sec.y);
    cam.setViewOffset(w, h * k, 0, h * k * .5 - h * .8, w, h);
    secPlane.setFromNormalAndCoplanarPoint(V3.set(dx, 0, -dy), new THREE.Vector3(sec.x, 0, -sec.y));
    capMesh.position.set(sec.x + dx * .03, 150, -(sec.y + dy * .03)); capMesh.lookAt(sec.x + dx * 10, 150, -(sec.y + dy * 10));
    fitShadow(sec.x + dx * 60, -(sec.y + dy * 60), 260);
  }
  if (st.vista !== 'sec') cam.aspect = w / h;
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}

// ---------- sección: cotas sobre el plano de corte ----------
const ov = $('#ov');
const ROLN = {0: 'Residencial', 1: 'Terciario', 2: 'Industria urbana', 3: 'Equipamiento', 4: 'Comercial', 9: 'Se conserva', 10: 'Remonte'};
const SURF = {acera: 'acera', banda: 'arbolado', calzada: 'calzada', verde: 'zona verde', patio: 'patio', plaza: 'plaza', equip: 'dotación', hoy: 'suelo actual'};
function drawSection() {
  if (st.vista !== 'sec') { ov.innerHTML = ''; return; }
  const w = innerWidth, h = innerHeight, dx = Math.cos(sec.dir), dy = Math.sin(sec.dir), px = -dy, py = dx; // (px, py): a lo largo del corte, hacia la izquierda de la mirada
  const prj = (t, z) => { V3.set(sec.x + px * t, z, -(sec.y + py * t)).project(cam); return [(V3.x + 1) / 2 * w, (1 - V3.y) / 2 * h]; };
  const runs = []; let cur = null;
  for (let t = -sec.w / 2; t <= sec.w / 2 + 1e-6; t += .25) {
    const x = sec.x + px * t, y = sec.y + py * t, b = builtAt(x, y), key = b ? `b${b.r}_${b.h.toFixed(1)}` : surfAt(x, y);
    if (!cur || cur.key !== key) { cur = {key, t0: t, t1: t, b}; runs.push(cur); } else cur.t1 = t;
  }
  const ink = tok('ink'), mu = tok('ink-muted'), hair = tok('hair'); let s = '';
  const [gx0, gy] = prj(sec.w / 2, 0), [gx1] = prj(-sec.w / 2, 0);
  s += `<rect x="0" y="${gy}" width="${w}" height="${h - gy}" fill="${tok('canvas')}"/><line x1="0" y1="${gy}" x2="${w}" y2="${gy}" stroke="${ink}" stroke-width="2.5"/>`;
  const y1 = gy + 26, y2 = gy + 62;
  let open = null; const flush = () => { if (open && open.t1 - open.t0 > 1) { const [a] = prj(open.t1, 0), [b] = prj(open.t0, 0); s += `<line x1="${a}" y1="${y2}" x2="${b}" y2="${y2}" stroke="${ink}" stroke-width="1.5"/><line x1="${a}" y1="${y2 - 6}" x2="${a}" y2="${y2 + 6}" stroke="${ink}"/><line x1="${b}" y1="${y2 - 6}" x2="${b}" y2="${y2 + 6}" stroke="${ink}"/><text class="b" x="${(a + b) / 2}" y="${y2 + 20}" text-anchor="middle">${fmt(open.t1 - open.t0, 1)} m entre fachadas</text>`; } open = null; };
  for (const r of runs) {
    const [a] = prj(r.t1 + .125, 0), [b] = prj(r.t0 - .125, 0), wd = r.t1 - r.t0 + .25, mx = (a + b) / 2;
    if (r.b) {
      flush();
      const [, ty] = prj(r.t0, r.b.h), fl = Math.round(r.b.h / HPL);
      if (wd > 3) { s += `<text class="b" x="${mx}" y="${Math.max(84, ty - 26)}" text-anchor="middle">${r.b.r === 9 ? fmt(r.b.h, 1) + ' m' : 'B+' + (fl - 1) + ', ' + fmt(r.b.h, 1) + ' m'}</text><text class="m" x="${mx}" y="${Math.max(100, ty - 9)}" text-anchor="middle">${ROLN[r.b.r] || ''}</text>`; }
    } else {
      if (!open) open = {t0: r.t0 - .125, t1: r.t1 + .125}; else open.t1 = r.t1 + .125;
      s += `<line x1="${a}" y1="${gy}" x2="${a}" y2="${y1 + 6}" stroke="${hair}"/><line x1="${b}" y1="${gy}" x2="${b}" y2="${y1 + 6}" stroke="${hair}"/>`;
      if (Math.abs(b - a) > 34) s += `<text x="${mx}" y="${y1}" text-anchor="middle">${fmt(wd, 1)}</text>`;
      if (Math.abs(b - a) > 78) s += `<text class="m" x="${mx}" y="${y1 + 17}" text-anchor="middle">${SURF[r.key] || ''}</text>`;
    }
  }
  flush();
  const [sa] = prj(-sec.w / 2 + 2, 0), [sb] = prj(-sec.w / 2 + 12, 0);
  s += `<line x1="${sa}" y1="${h - 64}" x2="${sb}" y2="${h - 64}" stroke="${ink}" stroke-width="3"/><text class="m" x="${sb + 8}" y="${h - 59}">10 m en el plano de corte</text>`;
  ov.innerHTML = s;
}

// ---------- estado e interfaz ----------
function press(sel, attr, val) { $$(sel + ' button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset[attr] === String(val)))); }
function nums() {
  const sc = D.scen[st.scen], s = sc.st, name = {hoy: 'Hoy', reh: 'Rehabilitar', mix: 'Mixto', new: 'Obra nueva'}[st.scen];
  $('#nums').innerHTML = `<h3>${name}</h3><div class="big">${fmt(s.dw)} viviendas</div><div class="lbl">${fmt(s.gfa / 1e6, 2)} M m² construidos, ${fmt(s.vp || 0)} protegidas</div><ul>${(sc.checks || []).map(c => `<li class="${c.ok ? 'si' : 'no'}"><span>${c.n}</span><span>${c.v}</span></li>`).join('')}</ul>`;
}
function hint() {
  $('#hint').textContent = {aire: 'Arrastra para girar, rueda para acercar, botón derecho para desplazar. Doble clic en una calle para bajar a pie.', calle: 'Arrastra para mirar. Clic en el suelo para caminar hasta allí, o flechas y W A S D. «Sección» corta donde estás.', sec: 'Sección en perspectiva por donde estabas. Flechas izquierda y derecha: mover el corte 10 m. R: girar 90°.'}[st.vista];
  $('#src').textContent = D.fuentes.join(' · ');
}
function setScen(k, quiet) { st.scen = k; press('#scn', 's', k); buildScenario(k); nums(); touch(); if (!quiet && parent !== window) parent.postMessage({marconi3d: 1, scen: k}, '*'); }
function setVista(v) {
  if (v === 'calle' && st.vista === 'aire' && !wk.set) { const s = startSpot(); Object.assign(wk, {x: s.x, y: s.y, yaw: s.yaw, pitch: .04, set: true}); }
  if (v === 'sec') { if (!wk.set) { const s = startSpot(); Object.assign(wk, {x: s.x, y: s.y, yaw: s.yaw, pitch: .04, set: true}); }
    let d = wk.yaw; const q = Math.round((d - G.AXIS) / (Math.PI / 2)) * (Math.PI / 2) + G.AXIS; if (Math.abs(Math.atan2(Math.sin(d - q), Math.cos(d - q))) < .5) d = q; Object.assign(sec, {x: wk.x, y: wk.y, dir: d}); }
  st.vista = v; press('#vista', 'v', v); canvas.classList.toggle('walk', v === 'calle'); document.body.classList.toggle('sec', v === 'sec');
  R.clippingPlanes = v === 'sec' ? [secPlane] : []; caps.visible = capMesh.visible = v === 'sec';
  hint(); touch();
}
function setDiag(on) {
  st.diag = on; U.uDiag.value = on ? 1 : 0; press('#acab', 'a', on ? 'diag' : 'real');
  sky.material.uniforms.w.value = on ? 1 : 0; scene.fog.color.copy(on ? K.white : FOGC);
  canopyM.color.copy(on ? mixc(K.white, K.green, .5).multiplyScalar(1.6) : new THREE.Color(1, 1, 1)); folk.material.color.copy(on ? new THREE.Color(.25, .25, .25) : new THREE.Color(1, 1, 1)); canopyM.map = on ? null : leafTex; canopyM.alphaTest = on ? 0 : .4;
  R.toneMapping = on ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; [fachMat, ...tileMat.map(t => t.m), canopyM, trunkM, folk.material].forEach(m => { m.needsUpdate = true; });
  setSun();
}
function setCapa(c) {
  st.capa = c; U.uCapa.value = c; press('#capa', 'c', c);
  if (c) { U.uCapaT.value = c === 1 ? SOL[st.scen] : RUIDO; const q = RAMP[c]; ['uQ0', 'uQ1', 'uQ2', 'uQ3'].forEach((n, i) => { U[n].value = q[i]; });
    const css = q.map(x => '#' + x.clone().convertLinearToSRGB().getHexString()); $('#leg i').style.background = `linear-gradient(90deg, ${css.join(',')})`;
    $('#l0').textContent = c === 1 ? '0 h' : '45 dB(A)'; $('#l1').textContent = c === 1 ? '6 h de sol, 21 dic' : '75 dB(A), mapa de ruido'; }
  $('#leg').style.display = c ? 'block' : 'none'; touch();
}
$('#scn').onclick = e => e.target.dataset.s && setScen(e.target.dataset.s);
$('#vista').onclick = e => e.target.dataset.v && setVista(e.target.dataset.v);
$('#acab').onclick = e => e.target.dataset.a && setDiag(e.target.dataset.a === 'diag');
$('#capa').onclick = e => e.target.dataset.c && setCapa(+e.target.dataset.c);
$('#mes').onclick = e => { if (e.target.dataset.m) { st.mes = +e.target.dataset.m; press('#mes', 'm', st.mes); setSun(); } };
$('#hora').oninput = e => { st.hora = +e.target.value; setSun(); };
addEventListener('message', e => { const m = e.data; if (!m || !m.marconi) return; document.body.classList.add('embed'); if (m.scen && m.scen !== st.scen && SCN.includes(m.scen)) setScen(m.scen, true); if (m.vista) setVista(m.vista); });

// ---------- ratón, tacto y teclado ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const pickGround = e => { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam); const p = new THREE.Vector3(); return ray.ray.intersectPlane(ground, p) ? p : null; };
const ptrs = new Map(); let moved = 0, pinch = 0, lastTap = 0;
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY, b: e.button, sh: e.shiftKey}); moved = 0; pinch = 0; });
canvas.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy);
  if (ptrs.size === 2) { const o = [...ptrs.entries()].find(([id]) => id !== e.pointerId)[1], d = Math.hypot(e.clientX - o.x, e.clientY - o.y); if (pinch && st.vista === 'aire') { orb.dist = Math.min(4200, Math.max(60, orb.dist * pinch / d)); } pinch = d; p.x = e.clientX; p.y = e.clientY; touch(); return; }
  if (st.vista === 'aire') {
    if (p.b === 2 || p.sh) { const k = orb.dist / innerHeight * .9, s = Math.sin(orb.az), c = Math.cos(orb.az); orb.tx -= (dx * c + dy * s) * k; orb.tz -= (-dx * s + dy * c) * k; }
    else { orb.az -= dx * .005; orb.pol = Math.min(1.5, Math.max(.08, orb.pol - dy * .004)); }
  } else if (st.vista === 'calle') { wk.yaw += dx * .0035; wk.pitch = Math.min(1.2, Math.max(-.9, wk.pitch + dy * .003)); wk.to = null; }
  p.x = e.clientX; p.y = e.clientY; touch();
});
canvas.addEventListener('pointerup', e => {
  ptrs.delete(e.pointerId); if (moved > 6) return;
  const now = performance.now(), dbl = now - lastTap < 330; lastTap = now; const g = pickGround(e); if (!g) return;
  if (st.vista === 'aire' && dbl) { Object.assign(wk, {x: g.x, y: -g.z, yaw: Math.atan2(-(orb.tz - cam.position.z), orb.tx - cam.position.x), pitch: .03, set: true}); setVista('calle'); }
  else if (st.vista === 'calle') { const d = Math.hypot(g.x - wk.x, -g.z - wk.y); if (d < 260) wk.to = {x: g.x, y: -g.z}; }
});
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); if (st.vista === 'aire') orb.dist = Math.min(4200, Math.max(60, orb.dist * Math.exp(e.deltaY * .0011))); else if (st.vista === 'calle') { wk.eye = Math.min(60, Math.max(1.2, wk.eye * Math.exp(e.deltaY * .001))); } else sec.w = Math.min(220, Math.max(36, sec.w * Math.exp(e.deltaY * .001))); touch(); }, {passive: false});
const keys = new Set();
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase(); keys.add(k);
  if (st.vista === 'sec') { const dx = Math.cos(sec.dir), dy = Math.sin(sec.dir); if (k === 'arrowright' || k === 'arrowup') { sec.x += dx * 10; sec.y += dy * 10; } if (k === 'arrowleft' || k === 'arrowdown') { sec.x -= dx * 10; sec.y -= dy * 10; } if (k === 'r') sec.dir += Math.PI / 2; wk.x = sec.x; wk.y = sec.y; wk.yaw = sec.dir; touch(); } });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('resize', touch);

// ---------- bucle ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (st.vista === 'calle') {
    const f = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0), s = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0), t = (keys.has('arrowleft') ? 1 : 0) - (keys.has('arrowright') ? 1 : 0), v = (keys.has('shift') ? 22 : 7) * dt;
    if (f || s || t) { wk.to = null; wk.yaw += t * 1.4 * dt; const nx = wk.x + (Math.cos(wk.yaw) * f + Math.sin(wk.yaw) * s) * v, ny = wk.y + (Math.sin(wk.yaw) * f - Math.cos(wk.yaw) * s) * v; if (wk.eye > 3 || !builtAt(nx, ny)) { wk.x = nx; wk.y = ny; } dirty = true; }
    if (wk.to) { const dx = wk.to.x - wk.x, dy = wk.to.y - wk.y, d = Math.hypot(dx, dy), stp = Math.min(d, Math.max(9, d * 1.6) * dt); if (d < .3 || builtAt(wk.x + dx / d * stp, wk.y + dy / d * stp)) wk.to = null; else { wk.x += dx / d * stp; wk.y += dy / d * stp; } dirty = true; }
  }
  if (dirty) {
    dirty = false;
    const w = innerWidth, h = innerHeight; if (canvas.width !== Math.floor(w * R.getPixelRatio()) || canvas.height !== Math.floor(h * R.getPixelRatio())) R.setSize(w, h, false);
    applyCam(); sky.position.copy(cam.position); R.render(scene, cam); drawSection();
  }
  requestAnimationFrame(frame);
}
press('#mes', 'm', 12); setCapa(0); setDiag(false); setScen('new', true); setVista('aire');
$('#load').remove();
if (parent !== window) parent.postMessage({marconi3d: 1, listo: 1}, '*');
window.M3D = {st, orb, wk, sec, setScen, setVista, setDiag, setCapa, touch, R, cam, scene};
requestAnimationFrame(frame);
})().catch(e => { const l = document.querySelector('#load'); if (l) l.textContent = 'No se ha podido cargar el modelo: ' + e.message; console.error(e); });
// ---------- robot del recorrido: recorrido.html maneja esta página por mensajes (dónde está un mando, púlsalo, mueve un deslizador) ----------
addEventListener('message', e => { const m = e.data; if (!m || !m.marconiTour) return; const el = m.sel ? document.querySelector(m.sel) : null, re = o => e.source && e.source.postMessage(Object.assign({marconiTourRe: 1, id: m.id}, o), '*');
  if (m.do === 'hash') { location.hash = m.hash; return re({}); }
  if (!el) return re({no: 1});
  if (m.do === 'rect') { if (el.scrollIntoView) el.scrollIntoView({block: 'nearest', inline: 'nearest'}); const r = el.getBoundingClientRect(); return re({x: r.left, y: r.top, w: r.width, h: r.height, min: +el.min || 0, max: +el.max || 0, val: +el.value || 0}); }
  if (m.do === 'click') { if (m.fx != null) { const r = el.getBoundingClientRect(), o = {bubbles: true, cancelable: true, clientX: r.left + r.width * m.fx, clientY: r.top + r.height * m.fy, view: window}; ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(t => el.dispatchEvent(new MouseEvent(t, o))); } else el.click(); return re({}); }
  if (m.do === 'set') { const st = +el.step || 0; el.value = st ? Math.round(m.val / st) * st : m.val; el.dispatchEvent(new Event('input', {bubbles: true})); if (m.fin) el.dispatchEvent(new Event('change', {bubbles: true})); return re({}); }
});
