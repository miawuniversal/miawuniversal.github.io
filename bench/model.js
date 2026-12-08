// Section library, typology generators and post-processing. Units: m, kN, kN/m2. Stress in MPa.
import { CAT } from './catalog.js';
export const E = 210e6;          // kN/m2
export const RHO_KG = 7850;      // kg/m3
export const G_KN = 9.81e-3 * RHO_KG; // kN/m3 = 77.0

const mm = v => v / 1000;

// Catalogue override: CAT[name] = [G kg/m, A cm2, Iz cm4 (strong), Wel cm3, Iy cm4 (weak), It cm4] from the producer tables
// (EN 10365 / EN 10210 geometry with root and corner radii). Mass is always the catalogue kg/m; a section with no
// catalogue line falls back to sharp-corner geometry and A x 7850 kg/m3 (flagged cat:false, within about 3-5 %).
function withCatalogue(sec) {
  const c = CAT[sec.name];
  if (!c) return { ...sec, G: sec.A * RHO_KG, cat: false };
  const [G, A, Iz, Wel, Iy, It] = c;
  return { ...sec, G, A: A * 1e-4, Iz: Iz * 1e-8, Wel: Wel * 1e-6, Iy: Iy * 1e-8, J: It * 1e-8, cat: true };
}

// ---- Section property builders (sharp corners, no root radii; replaced by catalogue values when available) ----
export function iSection(name, h, b, tw, tf) {
  const H = mm(h), B = mm(b), TW = mm(tw), TF = mm(tf);
  const A = 2 * B * TF + (H - 2 * TF) * TW;
  const Iz = (B * H ** 3 - (B - TW) * (H - 2 * TF) ** 3) / 12;      // strong axis (bending about z, load in y)
  const Iy = (2 * TF * B ** 3 + (H - 2 * TF) * TW ** 3) / 12;
  const J = (2 * B * TF ** 3 + (H - TF) * TW ** 3) / 3;
  return withCatalogue({ name, kind: 'I', h: H, b: B, tw: TW, tf: TF, A, Iy, Iz, J, Wel: Iz / (H / 2), Av: H * TW });
}
export function hollow(name, h, b, t) {
  const H = mm(h), B = mm(b), T = mm(t);
  const A = H * B - (H - 2 * T) * (B - 2 * T);
  const Iz = (B * H ** 3 - (B - 2 * T) * (H - 2 * T) ** 3) / 12;
  const Iy = (H * B ** 3 - (H - 2 * T) * (B - 2 * T) ** 3) / 12;
  const Am = (H - T) * (B - T), p = 2 * ((H - T) + (B - T));
  const J = 4 * Am * Am * T / p;
  return withCatalogue({ name, kind: 'hollow', h: H, b: B, t: T, A, Iy, Iz, J, Wel: Iz / (H / 2), Av: 2 * H * T });
}
// Cellular (Boyd) beam cut from an I parent: depth x1.5, circular openings D = 0.65 H, pitch 1.5 D. Openings within 1 H of a support are infilled.
export function cellular(parent) {
  const H = parent.h * 1.5, D = 0.65 * H, S = 1.5 * D;
  const { b: B, tw: TW, tf: TF } = parent;
  const gross = iSection(parent.name + ' cellular', H * 1000, B * 1000, TW * 1000, TF * 1000);   // no catalogue line: sharp-corner geometry
  const dt = (H - D) / 2;                   // tee depth at opening
  const stem = dt - TF;
  // net section = two tees
  const yf = H / 2 - TF / 2, yw = D / 2 + stem / 2;
  const Inet = 2 * (B * TF * yf * yf + B * TF ** 3 / 12 + TW * stem ** 3 / 12 + TW * stem * yw * yw);
  const Anet = 2 * (B * TF + stem * TW);
  // single tee own properties (for Vierendeel bending)
  const At = B * TF + stem * TW;
  const yc = (B * TF * (TF / 2) + stem * TW * (TF + stem / 2)) / At;   // from flange outer face
  const It = B * TF ** 3 / 12 + B * TF * (yc - TF / 2) ** 2 + TW * stem ** 3 / 12 + stem * TW * (TF + stem / 2 - yc) ** 2;
  const Wt = It / Math.max(yc, dt - yc);
  const Ieff = 0.5 * (gross.Iz + Inet) * 0.92;   // approx. stiffness incl. opening shear flexibility
  return {
    name: 'Boyd ' + parent.name.replace('IPE ', 'IPE') + ' (H=' + Math.round(H * 1000) + ')',
    kind: 'cellular', h: H, b: B, tw: TW, tf: TF, D, S, dt,
    A: parent.A, G: parent.G, cat: parent.cat, Iy: gross.Iy, Iz: Ieff, J: gross.J,
    Wel: Inet / (H / 2), Wt, Av: 2 * dt * TW, parent: parent.name,
  };
}

// ---- Libraries (mm) ----
export const IPE = [[200,100,5.6,8.5],[240,120,6.2,9.8],[270,135,6.6,10.2],[300,150,7.1,10.7],[330,160,7.5,11.5],[360,170,8,12.7],[400,180,8.6,13.5],[450,190,9.4,14.6],[500,200,10.2,16],[550,210,11.1,17.2],[600,220,12,19]]
  .map(d => iSection('IPE ' + d[0], ...d));
export const HEB = [[200,200,9,15],[240,240,10,17],[260,260,10,17.5],[300,300,11,19],[340,300,12,21.5],[400,300,13.5,24],[450,300,14,26],[500,300,14.5,28]]
  .map(d => iSection('HEB ' + d[0], ...d));
export const SHS = [[150,8],[180,8],[200,10],[250,10],[300,12.5],[350,12.5],[400,16]]
  .map(d => hollow(`SHS ${d[0]}x${d[0]}x${d[1]}`, d[0], d[0], d[1]));
export const RHS = [[200,100,8],[250,150,8],[300,200,10],[400,200,12.5],[450,250,12.5],[500,300,16]]
  .map(d => hollow(`RHS ${d[0]}x${d[1]}x${d[2]}`, d[0], d[1], d[2]));
export const BOYD = IPE.slice(0, 9).map(cellular);
export const TUBE = [[60,4],[70,4],[80,5],[90,5],[100,6.3],[120,6.3],[140,8],[150,8],[180,10],[200,10],[250,12.5]]
  .map(d => hollow(`SHS ${d[0]}x${d[0]}x${d[1]}`, d[0], d[0], d[1]));

export const TYPOLOGIES = [
  { id: 'ipe',    label: 'I beam (IPE)',           family: 'beam',  lib: IPE,  note: 'Rolled I section, strong axis.' },
  { id: 'heb',    label: 'H beam (HEB)',           family: 'beam',  lib: HEB,  note: 'Wide-flange rolled section.' },
  { id: 'shs',    label: 'Square hollow (SHS)',    family: 'beam',  lib: SHS,  note: 'Closed square tube.' },
  { id: 'rhs',    label: 'Rectangular hollow (RHS)', family: 'beam', lib: RHS, note: 'Closed rectangular tube, deep side vertical.' },
  { id: 'boyd',   label: 'Boyd cellular beam',     family: 'beam',  lib: BOYD, note: 'IPE parent cut and re-welded 1.5x deeper with circular openings. Same steel, more depth.' },
  { id: 'warren', label: 'Warren truss',           family: 'truss', lib: TUBE, note: 'Alternating diagonals, no verticals.' },
  { id: 'pratt',  label: 'Pratt truss',            family: 'truss', lib: TUBE, note: 'Verticals + diagonals in tension.' },
  { id: 'howe',   label: 'Howe truss',             family: 'truss', lib: TUBE, note: 'Verticals + diagonals in compression.' },
  { id: 'fink',   label: 'Fink truss (pitched)',   family: 'truss', lib: TUBE, note: 'Roof typology: pitched top chord, W web. Shown for comparison.' },
];

// ---- Spec builders ----
// p: { L, bays, w (kN/m line load incl. self weight), continuous, depthRatio, section, webSection }
export function buildBeam(p, sec) {
  const spec = { sections: { S: pick(sec) }, nodes: [], members: [], supports: [], releases: [], distLoads: [], nodeLoads: [], meta: { family: 'beam' } };
  for (let i = 0; i <= p.bays; i++) {
    spec.nodes.push({ n: 'n' + i, x: i * p.L, y: 0 });
    spec.supports.push({ n: 'n' + i, DX: i === 0, DY: true, DZ: true, RX: true, RY: true, RZ: false });
  }
  for (let i = 0; i < p.bays; i++) {
    const m = 'b' + i;
    spec.members.push({ n: m, i: 'n' + i, j: 'n' + (i + 1), sec: 'S', beam: true, role: 'beam' });
    spec.distLoads.push({ m, w: p.w });
    if (!p.continuous) spec.releases.push({ m, Rzi: false, Rzj: true });
  }
  if (!p.continuous) spec.supports[spec.supports.length - 1].RZ = true;   // free member end: node itself held
  return spec;
}

export function buildTruss(p, type, chord, web) {
  const spec = { sections: { C: pick(chord), W: pick(web) }, nodes: [], members: [], supports: [], releases: [], distLoads: [], nodeLoads: [], meta: { family: 'truss' } };
  const H = p.L / p.depthRatio;
  // Continuous: trusses share the nodes over interior columns (chords run through).
  // Simply supported: separate trusses, 2 cm apart on the same column head.
  const gap = p.continuous ? 0 : 0.02;
  let prevB = null, prevT = null;
  for (let bay = 0; bay < p.bays; bay++) {
    const x0 = bay * (p.L + gap), tag = 'k' + bay, last = bay === p.bays - 1;
    const node = (name, x, y) => { spec.nodes.push({ n: tag + name, x: x0 + x, y }); return tag + name; };
    const bar = (name, i, j, sec, role, pinned) => {
      const n = tag + name; spec.members.push({ n, i, j, sec, role }); if (pinned) spec.releases.push({ m: n, Rzi: true, Rzj: true });
    };
    const planar = n => spec.supports.push({ n, DX: false, DY: false, DZ: true, RX: true, RY: true, RZ: false });
    const support = (n, first) => spec.supports.push({ n, DX: !!first, DY: true, DZ: true, RX: true, RY: true, RZ: false });
    if (type === 'fink') {
      const L = p.L, rise = H;
      const B = [0, L / 3, 2 * L / 3, L].map((x, i) => (i === 0 && prevB) ? prevB : node('b' + i, x, -rise));
      const T = [L / 6, L / 3, L / 2, 2 * L / 3, 5 * L / 6].map((x, i) => node('t' + i, x, -rise + rise * (1 - Math.abs(x - L / 2) / (L / 2))));
      bar('bc0', B[0], B[1], 'C', 'chord'); bar('bc1', B[1], B[2], 'C', 'chord'); bar('bc2', B[2], B[3], 'C', 'chord');
      bar('tc0', B[0], T[0], 'C', 'chord'); bar('tc1', T[0], T[1], 'C', 'chord'); bar('tc2', T[1], T[2], 'C', 'chord');
      bar('tc3', T[2], T[3], 'C', 'chord'); bar('tc4', T[3], T[4], 'C', 'chord'); bar('tc5', T[4], B[3], 'C', 'chord');
      bar('w0', T[0], B[1], 'W', 'web', true); bar('w1', T[1], B[1], 'W', 'web', true); bar('w2', T[2], B[1], 'W', 'web', true);
      bar('w3', T[2], B[2], 'W', 'web', true); bar('w4', T[3], B[2], 'W', 'web', true); bar('w5', T[4], B[2], 'W', 'web', true);
      T.forEach(n => spec.nodeLoads.push({ n, P: p.w * L / 6 }));
      spec.nodeLoads.push({ n: B[0], P: p.w * L / 12 }, { n: B[3], P: p.w * L / 12 });
      [...B.slice(prevB ? 1 : 0, 3), ...T].forEach(planar);
      if (!prevB) support(B[0], true);
      support(B[3], false);
      prevB = p.continuous ? B[3] : null;
      continue;
    }
    let np = Math.max(4, Math.round(p.L / H)); if (np % 2) np++;
    const pl = p.L / np;
    const B = [], T = [];
    for (let i = 0; i <= np; i++) B.push((i === 0 && prevB) ? prevB : node('b' + i, i * pl, -H));
    if (type === 'warren') {
      // top nodes t1..t(np-1); in continuous mode also an end post over interior columns
      const T0 = prevT, Tn = (p.continuous && !last) ? node('t' + np, p.L, 0) : null;
      for (let i = 1; i < np; i++) T.push(node('t' + i, i * pl, 0));
      for (let i = 0; i < np; i++) bar('bc' + i, B[i], B[i + 1], 'C', 'chord');
      for (let i = 1; i < np - 1; i++) bar('tc' + i, T[i - 1], T[i], 'C', 'chord');
      if (T0) { bar('tc0', T0, T[0], 'C', 'chord'); }
      if (Tn) { bar('tc' + (np - 1), T[np - 2], Tn, 'C', 'chord'); bar('vn', B[np], Tn, 'W', 'web', true); }
      for (let i = 0; i < np; i++) {
        if (i % 2 === 0) bar('d' + i, B[i], T[i], 'W', 'web', true);
        else bar('d' + i, T[i - 1], B[i + 1], 'W', 'web', true);
      }
      T.forEach(n => spec.nodeLoads.push({ n, P: p.w * pl }));
      spec.nodeLoads.push({ n: B[0], P: p.w * pl / 2 }, { n: B[np], P: p.w * pl / 2 });
      [...B.slice(prevB ? 1 : 0), ...T, ...(Tn ? [Tn] : [])].forEach(planar);
      prevT = Tn;
    } else {
      for (let i = 0; i <= np; i++) T.push((i === 0 && prevT) ? prevT : node('t' + i, i * pl, 0));
      for (let i = 0; i < np; i++) { bar('bc' + i, B[i], B[i + 1], 'C', 'chord'); bar('tc' + i, T[i], T[i + 1], 'C', 'chord'); }
      for (let i = 0; i <= np; i++) if (!(i === 0 && prevT)) bar('v' + i, B[i], T[i], 'W', 'web', true);   // the shared column vertical already exists
      for (let i = 0; i < np; i++) {
        const left = i < np / 2;
        if (type === 'pratt') left ? bar('d' + i, T[i], B[i + 1], 'W', 'web', true) : bar('d' + i, B[i], T[i + 1], 'W', 'web', true);
        else                  left ? bar('d' + i, B[i], T[i + 1], 'W', 'web', true) : bar('d' + i, T[i], B[i + 1], 'W', 'web', true);
      }
      T.forEach((n, i) => spec.nodeLoads.push({ n, P: p.w * pl * (i === 0 || i === np ? 0.5 : 1) }));
      [...B.slice(prevB ? 1 : 0), ...T.slice(prevT ? 1 : 0)].forEach(planar);
      prevT = p.continuous ? T[np] : null;
    }
    if (!prevB) support(B[0], true);
    support(B[np], false);
    prevB = p.continuous ? B[np] : null;
  }
  spec.meta.H = H;
  spec.meta.gap = gap;
  return spec;
}

function pick(s) { return { A: s.A, Iy: s.Iy, Iz: s.Iz, J: s.J }; }

// ---- Post-processing: stresses, utilisation, mass ----
export function postBeam(spec, res, sec, p, fy) {
  let Mmax = 0, Vmax = 0, dmax = 0, Rmax = 0, sigma = 0, sigmaB = 0, sigmaV = 0;
  const diagrams = [];
  const kV = sec.kind === 'cellular' ? 0.45 * sec.D / 4 / sec.Wt / 1000 : 0;   // Vierendeel: M_tee = V*0.45D/4
  for (const mem of spec.members) {
    const r = res.members[mem.n];
    r.M.forEach((v, k) => {
      if (Math.abs(v) > Math.abs(Mmax)) Mmax = v;
      const x = r.L * k / (r.M.length - 1);
      const open = x > sec.h && x < r.L - sec.h;   // opening zone (ends infilled)
      const sb = Math.abs(v) / sec.Wel / 1000, sv = open ? Math.abs(r.V[k]) * kV : 0;
      if (sb + sv > sigma) { sigma = sb + sv; sigmaB = sb; sigmaV = sv; }
    });
    r.V.forEach(v => { Vmax = Math.max(Vmax, Math.abs(v)); });
    r.d.forEach(v => { dmax = Math.max(dmax, Math.abs(v)); });
    diagrams.push({ x0: spec.nodes.find(n => n.n === mem.i).x, L: r.L, M: r.M, d: r.d, V: r.V });
  }
  for (const n of spec.nodes) Rmax = Math.max(Rmax, res.nodes[n.n].ry);
  const tau = Vmax / sec.Av / 1000;
  const length = p.L * p.bays;
  const massPerElement = sec.G * length;   // catalogue kg/m
  return { Mmax, Vmax, dmax, Rmax, sigma, sigmaB, sigmaV, tau, util: Math.max(sigma / fy, tau / (fy / Math.sqrt(3))), mass: massPerElement, depth: sec.h, diagrams, reactions: spec.nodes.map(n => ({ x: n.x, R: res.nodes[n.n].ry })) };
}

export function postTruss(spec, res, chord, web, p, fy) {
  let Nc = 0, Nw = 0, dmax = 0, Rmax = 0, mass = 0;
  const bars = [];
  const nodeOf = Object.fromEntries(spec.nodes.map(n => [n.n, n]));
  for (const mem of spec.members) {
    const r = res.members[mem.n];
    const sec = mem.sec === 'C' ? chord : web;
    let N = 0; r.N.forEach(v => { if (Math.abs(v) > Math.abs(N)) N = v; });
    let M = 0; r.M.forEach(v => { if (Math.abs(v) > Math.abs(M)) M = v; });
    const chi = N > 0 ? chiBuckling(r.L, sec, fy) : 1;   // PyNite: compression is positive axial
    const sigma = Math.abs(N) / (chi * sec.A) / 1000 + Math.abs(M) / sec.Wel / 1000;   // compression: N/(chi*A) as equivalent stress
    if (mem.sec === 'C') Nc = Math.max(Nc, Math.abs(N)); else Nw = Math.max(Nw, Math.abs(N));
    mass += sec.G * r.L;   // catalogue kg/m x system length (node to node)
    const a = nodeOf[mem.i], b = nodeOf[mem.j];
    bars.push({ i: mem.i, j: mem.j, a, b, N, sigma, chi, util: sigma / fy, role: mem.role, sec: sec.name, L: r.L,
      da: res.nodes[mem.i], db: res.nodes[mem.j] });
  }
  for (const n of spec.nodes) { dmax = Math.max(dmax, Math.abs(res.nodes[n.n].dy)); Rmax = Math.max(Rmax, res.nodes[n.n].ry); }
  const util = Math.max(...bars.map(b => b.util));
  const sigma = util * fy;
  const reactions = [];
  for (const n of spec.nodes.filter(n => spec.supports.find(s => s.n === n.n && s.DY))) {
    const R = res.nodes[n.n].ry, xr = Math.round(n.x / p.L) * p.L, hit = reactions.find(r => Math.abs(r.x - xr) < 0.05);
    if (hit) hit.R += R; else reactions.push({ x: xr, R });
  }
  Rmax = Math.max(...reactions.map(r => r.R));
  return { Nc, Nw, dmax, Rmax, sigma, util, mass, depth: spec.meta.H, bars, reactions };
}

export const UTIL_LIMIT = 1.0;
export function deflLimit(L) { return L / 250; }

// EC3 flexural buckling reduction factor, curve a (hot-finished hollow sections), buckling length = bar length.
export function chiBuckling(L, sec, fy) {
  const i = Math.sqrt(Math.min(sec.Iy, sec.Iz) / sec.A);
  const lambda1 = 93.9 * Math.sqrt(235 / fy);
  const lam = (L / i) / lambda1;
  if (lam <= 0.2) return 1;
  const phi = 0.5 * (1 + 0.21 * (lam - 0.2) + lam * lam);
  return Math.min(1, 1 / (phi + Math.sqrt(phi * phi - lam * lam)));
}
