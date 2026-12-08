// Typology Bench by Milena Rakočević (MIAWS). Public MIAWS copy, 8-12-2026: same engine and numbers as the original;
// only the colours now come from the MIAWS tokens (white paper, ink lines) and a small hook (window.__bench) lets the
// recording script drive it. Every structural calculation is untouched.
import * as M from './model.js';
import { startSolver } from './solver.js';
import { COST, CO2, CONN, FACTOR_NOTES } from './catalog.js';

// ---------------- state ----------------
const state = {
  L: 10, bays: 2, s: 4, q: 5, W: 20, fy: 275, continuous: true, double: false, selfWeight: true, depthRatio: 10, scale: 20,
  selected: 'ipe', metric: 'kgm2',
  cost: { ...COST }, co2: { ...CO2 },   // EUR/kg installed and kg CO2e/kg per fabrication family, editable
  typ: {
    ipe: { on: true, size: 4 }, heb: { on: true, size: 3 }, shs: { on: true, size: 4 }, rhs: { on: true, size: 3 }, boyd: { on: true, size: 4 },
    warren: { on: true, chord: 7, web: 3 }, pratt: { on: true, chord: 7, web: 3 }, howe: { on: true, chord: 7, web: 3 }, fink: { on: true, chord: 7, web: 3 },
  },
};
const TYP = Object.fromEntries(M.TYPOLOGIES.map(t => [t.id, t]));
const SHORT = { ipe: 'IPE', heb: 'HEB', shs: 'SHS', rhs: 'RHS', boyd: 'Boyd cellular', warren: 'Warren', pratt: 'Pratt', howe: 'Howe', fink: 'Fink' };
const FAMILY = { ipe: 'rolled', heb: 'rolled', shs: 'hollow', rhs: 'hollow', boyd: 'cellular', warren: 'truss', pratt: 'truss', howe: 'truss', fink: 'truss' };
const FAMILY_LABEL = { rolled: 'Rolled I / H beams', hollow: 'Hollow sections (SHS, RHS)', cellular: 'Cellular (Boyd) beams', truss: 'Tubular trusses' };
let solver = null, results = {}, busy = false, pending = false;
const $ = id => document.getElementById(id);
const fmt = (v, d = 0) => Number(v).toLocaleString('en', { minimumFractionDigits: d, maximumFractionDigits: d });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------------- colours: MIAWS tokens only ----------------
const css = n => getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim();
const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const LANE = ['layer-blue', 'layer-teal', 'layer-green', 'layer-orange', 'layer-red', 'layer-pink', 'layer-purple', 'lav-deep', 'mat-steel'].map(css);
const laneOf = id => LANE[M.TYPOLOGIES.findIndex(t => t.id === id) % LANE.length];
const UTIL_STOPS = [[0, rgbOf(css('layer-green'))], [0.45, rgbOf(css('layer-yellow'))], [0.8, rgbOf(css('layer-orange'))], [1.0, rgbOf(css('layer-red'))]];
function utilColor(u) {   // green -> yellow -> orange -> red
  const stops = UTIL_STOPS;
  u = Math.max(0, Math.min(1.15, u));
  for (let i = 1; i < stops.length; i++) if (u <= stops[i][0] || i === stops.length - 1) {
    const [a, ca] = stops[i - 1], [b, cb] = stops[i], f = Math.max(0, Math.min(1, (u - a) / (b - a)));
    return ca.map((c, j) => Math.round(c + (cb[j] - c) * f));
  }
  return UTIL_STOPS[3][1];
}
const toHex = rgb => '#' + rgb.map(c => c.toString(16).padStart(2, '0')).join('');
const pushCol = (col, c) => col.push(c[0] / 255, c[1] / 255, c[2] / 255);

// ---------------- helpers ----------------
function lineLoad() { return state.q * state.s * (state.double ? 0.5 : 1); }   // kN/m per element, without self-weight
// Whole floor built with one typology: the strip repeated across the floor width (lines at spacing s), columns excluded.
function nLines() { return Math.max(1, Math.round(state.W / state.s)); }
function floorArea() { return nLines() * state.s * state.L * state.bays; }
// Steel per strip incl. the family's connection allowance (bar mass x CONN); every kg/m2, cost and CO2 figure derives from this one number.
function stripMass(r) { return r.mass * (state.double ? 2 : 1) * CONN[FAMILY[r.id]]; }
function floorOf(id) {
  const r = results[id], f = FAMILY[id], mass = stripMass(r) * nLines();
  return { mass, cost: mass * state.cost[f], co2: mass * state.co2[f], family: f };
}
function best(ids, fn) { const ok = ids.filter(i => passes(results[i])); return ok.length ? ok.reduce((a, b) => fn(b) < fn(a) ? b : a) : null; }
function sectionsOf(id) {
  const t = TYP[id], c = state.typ[id];
  return t.family === 'beam' ? { sec: t.lib[c.size] } : { chord: M.TUBE[c.chord], web: M.TUBE[c.web] };
}
function runOne(id, secs) {
  const t = TYP[id];
  const p = { L: state.L, bays: state.bays, continuous: state.continuous, depthRatio: state.depthRatio, w: lineLoad() };
  if (t.family === 'beam') {
    const sec = secs.sec;
    p.w += state.selfWeight ? sec.G * 9.81e-3 : 0;   // catalogue kg/m -> kN/m
    const spec = M.buildBeam(p, sec);
    const res = solver.solve(spec);
    const out = M.postBeam(spec, res, sec, p, state.fy);
    return { ...out, spec, res, sec, w: p.w, ms: res.ms, family: 'beam' };
  }
  const { chord, web } = secs;
  let spec = M.buildTruss(p, id, chord, web), res = solver.solve(spec), out = M.postTruss(spec, res, chord, web, p, state.fy);
  if (state.selfWeight) {
    p.w += out.mass * 9.81e-3 / (state.L * state.bays);
    spec = M.buildTruss(p, id, chord, web); res = solver.solve(spec); out = M.postTruss(spec, res, chord, web, p, state.fy);
  }
  return { ...out, spec, res, chord, web, w: p.w, ms: res.ms, family: 'truss' };
}
function passes(r) { return r.util <= 1 && r.dmax <= M.deflLimit(state.L); }

function autosize(id) {
  const t = TYP[id], c = state.typ[id];
  if (t.family === 'beam') {
    for (let i = 0; i < t.lib.length; i++) { const r = runOne(id, { sec: t.lib[i] }); if (passes(r)) { c.size = i; return; } }
    c.size = t.lib.length - 1; return;
  }
  let ci = 0, wi = 0;
  for (let iter = 0; iter < 4; iter++) {
    const r = runOne(id, { chord: M.TUBE[ci], web: M.TUBE[wi] });
    const need = role => {
      for (let k = 0; k < M.TUBE.length; k++) {
        const sec = M.TUBE[k];
        const ok = r.bars.filter(b => b.role === role).every(b => {
          const chi = b.N < 0 ? M.chiBuckling(b.L, sec, state.fy) : 1;
          return Math.abs(b.N) / (chi * sec.A) / 1000 / state.fy <= 0.98;
        });
        if (ok) return k;
      }
      return M.TUBE.length - 1;
    };
    const nc = Math.max(need('chord'), ci), nw = Math.max(need('web'), wi);
    const r2 = runOne(id, { chord: M.TUBE[nc], web: M.TUBE[nw] });
    if (passes(r2) || (nc >= M.TUBE.length - 1)) { c.chord = nc; c.web = Math.min(nw, nc); return; }
    ci = nc + 1; wi = nw;
  }
}

// ---------------- solve cycle ----------------
let timer = null;
function scheduleSolve() { clearTimeout(timer); timer = setTimeout(solveAll, 180); }
function solveAll() {
  if (!solver) return;
  if (busy) { pending = true; return; }
  busy = true; setStatus('solving', 'busy');
  requestAnimationFrame(() => {
    try {
      results = {}; let ms = 0;
      for (const t of M.TYPOLOGIES) if (state.typ[t.id].on) { results[t.id] = runOne(t.id, sectionsOf(t.id)); results[t.id].id = t.id; ms += results[t.id].ms; }
      if (!results[state.selected]) state.selected = Object.keys(results)[0] || null;
      renderAll();
      setStatus(`${Object.keys(results).length} models solved${window.__benchRec ? '' : ` in ${fmt(ms)} ms`} · PyNite 2.0.2`, 'ready');
      window.__bench.solves++;
    } catch (e) { console.error(e); setStatus('solver error', 'err'); $('notes').innerHTML = `<p class="err">${esc(String(e).slice(0, 400))}</p>`; }
    busy = false; if (pending) { pending = false; solveAll(); }
  });
}
function setStatus(txt, cls) { $('status-txt').textContent = txt; $('status').className = 'status ' + (cls || ''); }

// ---------------- glyphs (typology icons) ----------------
const GLYPH = {
  ipe: 'M8 3h10M13 3v14M8 17h10', heb: 'M4 3h18M13 3v14M4 17h18', shs: 'M6 3h14v14H6z', rhs: 'M8 2h10v16H8z',
  boyd: 'M8 2h10M8 18h10M13 2v4M13 14v4M16 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  warren: 'M1 16h24M1 4h24M1 16l4-12 4 12 4-12 4 12 4-12 4 12',
  pratt: 'M1 4h24M1 16h24M1 4v12M7 4v12M13 4v12M19 4v12M25 4v12M1 4l6 12M7 4l6 12M25 4l-6 12M19 4l-6 12',
  howe: 'M1 4h24M1 16h24M1 4v12M7 4v12M13 4v12M19 4v12M25 4v12M1 16l6-12M7 16l6-12M25 16l-6-12M19 16l-6-12',
  fink: 'M1 16h24M1 16l12-12 12 12M5 12l4 4M9 8l4 8M17 8l-4 8M21 12l-4 4',
};
const glyph = (id, color) => `<svg viewBox="0 0 26 20" fill="none" stroke="${color || 'currentColor'}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="${GLYPH[id]}"/></svg>`;

// ---------------- controls ----------------
const UNIT = { L: 'm', bays: '', s: 'm', q: 'kN/m²', W: 'm' };
const valTxt = key => key === 'W' ? `${fmt(state.W)} m · ${nLines()} lines` : fmt(state[key], key === 'bays' ? 0 : 1) + ' ' + UNIT[key];
function buildControls() {
  const b = $('ctl-body');
  const slider = (key, label, min, max, step, d = 1) => `<div class="param">
    <label for="in-${key}">${label}</label><b id="val-${key}">${fmt(state[key], d)} ${UNIT[key]}</b>
    <input type="range" id="in-${key}" min="${min}" max="${max}" step="${step}" value="${state[key]}"></div>`;
  b.innerHTML = slider('L', 'Span per bay', 4, 20, 0.5) + slider('bays', 'Bays (columns = bays + 1)', 1, 4, 1, 0)
    + slider('s', 'Element spacing (tributary width)', 2, 8, 0.5) + slider('q', 'Floor load, dead + live', 1, 15, 0.5)
    + slider('W', 'Floor width (whole-floor totals)', 4, 60, 1, 0)
    + `<div class="factors"><div class="fh">family</div><div class="fh">€/kg</div><div class="fh">kgCO₂e/kg</div>`
    + Object.keys(FAMILY_LABEL).map(f => `<div class="fl" title="${esc(FACTOR_NOTES[f] || '')}">${FAMILY_LABEL[f]}</div><input type="number" step="0.1" min="0" data-f="${f}" data-k="cost" value="${state.cost[f]}"><input type="number" step="0.05" min="0" data-f="${f}" data-k="co2" value="${state.co2[f]}">`).join('')
    + `</div><div class="fnote">€/kg installed (supply, fabrication, erection) and cradle-to-gate carbon incl. fabrication; hover a family for the sources · edit to your market</div>`;
  for (const key of ['L', 'bays', 's', 'q', 'W']) {
    const el = $('in-' + key);
    el.addEventListener('input', () => { state[key] = +el.value; $('val-' + key).textContent = valTxt(key); $('val-W').textContent = valTxt('W'); scheduleSolve(); });
  }
  $('val-W').textContent = valTxt('W');
  b.querySelectorAll('.factors input').forEach(el => el.addEventListener('input', () => { const v = parseFloat(el.value); if (Number.isFinite(v) && v >= 0) { state[el.dataset.k][el.dataset.f] = v; renderCompare(); renderTable(); } }));
  // header segments
  $('seg-depth').innerHTML = [8, 10, 12, 15].map(v => `<button data-v="${v}">L/${v}</button>`).join('');
  const seg = (id, key, after, parse = Number) => {
    const host = $(id);
    const paint = () => [...host.children].forEach(c => c.setAttribute('aria-pressed', String(parse(c.dataset.v) === state[key])));
    host.addEventListener('click', e => { const v = e.target.dataset.v; if (v === undefined) return; state[key] = parse(v); paint(); after(); });
    paint();
  };
  seg('seg-support', 'continuous', scheduleSolve, v => v === '1');
  seg('seg-fy', 'fy', scheduleSolve); seg('seg-depth', 'depthRatio', scheduleSolve); seg('seg-scale', 'scale', renderScene);
  for (const key of ['selfWeight', 'double']) { const el = $('in-' + key); el.checked = state[key]; el.addEventListener('change', e => { state[key] = e.target.checked; scheduleSolve(); }); }
  $('btn-auto').addEventListener('click', () => { if (!solver) return; setStatus('auto-sizing', 'busy'); setTimeout(() => { for (const t of M.TYPOLOGIES) if (state.typ[t.id].on) autosize(t.id); buildTypList(); solveAll(); }, 20); });
  // compare metric
  $('seg-metric').innerHTML = METRICS.map(m => `<button data-v="${m.key}">${m.short}</button>`).join('');
  seg('seg-metric', 'metric', renderCompare, v => v);
  buildTypList();
}
function buildTypList() {
  const host = $('typ-list');
  host.innerHTML = M.TYPOLOGIES.map(t => {
    const c = state.typ[t.id];
    const opts = (lib, sel, strip) => lib.map((s, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${strip ? s.name.replace('SHS ', '') : s.name}</option>`).join('');
    const secs = t.family === 'beam'
      ? `<div class="secs"><select data-id="${t.id}" data-k="size" aria-label="${t.label} section">${opts(t.lib, c.size)}</select></div>`
      : `<div class="secs two"><select data-id="${t.id}" data-k="chord" aria-label="${t.label} chords" title="chord tube (SHS)">${opts(M.TUBE, c.chord, true)}</select><select data-id="${t.id}" data-k="web" aria-label="${t.label} webs" title="web tube (SHS)">${opts(M.TUBE, c.web, true)}</select></div>`;
    return `<div class="row ${state.selected === t.id ? 'sel' : ''} ${c.on ? '' : 'off'}" data-id="${t.id}" title="${esc(t.note)}">
      <input type="checkbox" id="on-${t.id}" ${c.on ? 'checked' : ''} aria-label="include ${t.label}">
      <span class="glyph">${glyph(t.id, laneOf(t.id))}</span>
      <div class="name" title="${esc(t.label)}"><span class="lane" style="background:${laneOf(t.id)}"></span>${SHORT[t.id]}</div>
      ${secs}
      <button class="auto" data-auto="${t.id}" title="smallest section that passes">auto</button></div>`;
  }).join('');
  host.querySelectorAll('input[type=checkbox]').forEach(el => el.addEventListener('change', e => { state.typ[el.id.slice(3)].on = e.target.checked; el.closest('.row').classList.toggle('off', !e.target.checked); scheduleSolve(); }));
  host.querySelectorAll('select').forEach(el => el.addEventListener('change', () => { state.typ[el.dataset.id][el.dataset.k] = +el.value; scheduleSolve(); }));
  host.querySelectorAll('[data-auto]').forEach(el => el.addEventListener('click', e => { e.stopPropagation(); if (!solver) return; autosize(el.dataset.auto); buildTypList(); solveAll(); }));
  host.querySelectorAll('.row').forEach(el => el.addEventListener('click', e => { if (e.target.closest('select,input,button')) return; select(el.dataset.id); }));
}
function select(id) { if (!results[id]) return; state.selected = id; renderAll(); }

// ---------------- three.js scene ----------------
let renderer, scene, camera, controls, content, labelsEl, viewEl;
const labels = [];
function initThree() {
  viewEl = $('view'); labelsEl = $('labels');
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!window.__benchRec });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearColor(css('canvas'), 1);
  viewEl.insertBefore(renderer.domElement, labelsEl);
  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(-10, 10, 10, -10, -500, 500);
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.12; controls.screenSpacePanning = true;
  content = new THREE.Group(); scene.add(content);
  $('v-axo').onclick = () => setView('axo'); $('v-elev').onclick = () => setView('elev'); $('v-plan').onclick = () => setView('plan'); $('v-fit').onclick = () => fit();
  new ResizeObserver(resize).observe(viewEl); resize();
  (function loop() { requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); placeLabels(); })();
}
function resize() {
  const w = viewEl.clientWidth, h = viewEl.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); const asp = w / h, half = camera.userData.half || 12;
  camera.left = -half * asp; camera.right = half * asp; camera.top = half; camera.bottom = -half; camera.updateProjectionMatrix();
}
function floorExtent() {
  const n = Object.keys(results).length || 1;
  return { x0: 0, x1: state.L * state.bays, z0: -state.s / 2, z1: (n - 1) * state.s + state.s / 2 };
}
function setView(kind) {
  ['axo', 'elev', 'plan'].forEach(k => $('v-' + k).setAttribute('aria-pressed', k === kind));
  const e = floorExtent(), c = new THREE.Vector3((e.x0 + e.x1) / 2, -1.2, (e.z0 + e.z1) / 2);
  const dir = kind === 'axo' ? new THREE.Vector3(-1, 0.9, 1.1) : kind === 'elev' ? new THREE.Vector3(0, 0.02, 1) : new THREE.Vector3(0, 1, 0.0001);
  camera.position.copy(c).add(dir.normalize().multiplyScalar(200)); camera.up.set(0, 1, 0); controls.target.copy(c); controls.update(); fit();
}
function fit() {
  const e = floorExtent(), ids = Object.keys(results);
  const depth = ids.length ? Math.max(...ids.map(i => results[i].depth)) : 1;
  const c = new THREE.Vector3((e.x0 + e.x1) / 2, -depth / 2, (e.z0 + e.z1) / 2), off = camera.position.clone().sub(controls.target);
  controls.target.copy(c); camera.position.copy(c).add(off); controls.update();
  const asp = Math.max(0.2, viewEl.clientWidth / Math.max(1, viewEl.clientHeight));
  camera.left = -asp; camera.right = asp; camera.top = 1; camera.bottom = -1; camera.updateProjectionMatrix();
  let mx = 0, my = 0; const v = new THREE.Vector3();
  for (const x of [e.x0 - 1, e.x1 + 1]) for (const y of [-depth - 3.4, 1.3]) for (const z of [e.z0, e.z1]) {
    v.set(x, y, z).project(camera); mx = Math.max(mx, Math.abs(v.x) * asp); my = Math.max(my, Math.abs(v.y));
  }
  camera.userData.half = Math.max(mx / asp, my) * 1.06 + 0.4; resize();
}
function laneZ(k) { return k * state.s; }
function laneOffsets() { return state.double ? [-state.s / 4, state.s / 4] : [0]; }

function renderScene() {
  while (content.children.length) content.remove(content.children[0]);
  labelsEl.innerHTML = ''; labels.length = 0;
  const ids = Object.keys(results); if (!ids.length) return;
  const e = floorExtent(), sc = state.scale;
  const mat = (color, opacity = 1) => new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
  const dim = mat(css('hair'), 1), hair = mat(css('ink-muted'), 1), selCol = css('lav-deep');
  const slab = new THREE.Mesh(new THREE.PlaneGeometry(e.x1 - e.x0, e.z1 - e.z0), new THREE.MeshBasicMaterial({ color: css('ink-muted'), transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false }));
  slab.rotation.x = -Math.PI / 2; slab.position.set((e.x0 + e.x1) / 2, 0.06, (e.z0 + e.z1) / 2); content.add(slab);
  const grid = [];
  for (let i = 0; i <= state.bays; i++) grid.push(i * state.L, 0.06, e.z0, i * state.L, 0.06, e.z1);
  grid.push(e.x0, 0.06, e.z0, e.x1, 0.06, e.z0, e.x0, 0.06, e.z1, e.x1, 0.06, e.z1);
  content.add(segs(grid, null, dim));
  const selK = ids.indexOf(state.selected);
  if (selK >= 0) {
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(e.x1 - e.x0, state.s), new THREE.MeshBasicMaterial({ color: selCol, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
    wash.rotation.x = -Math.PI / 2; wash.position.set((e.x0 + e.x1) / 2, 0.07, laneZ(selK)); content.add(wash);
    const edge = []; for (const dz of [-state.s / 2, state.s / 2]) edge.push(e.x0, 0.08, laneZ(selK) + dz, e.x1, 0.08, laneZ(selK) + dz);
    content.add(segs(edge, null, mat(selCol, 0.8)));
    const arr = []; const nA = Math.max(4, Math.round((e.x1 - e.x0) / 1.5));
    for (let i = 0; i <= nA; i++) for (const dz of laneOffsets()) { const x = e.x0 + (e.x1 - e.x0) * i / nA, z = laneZ(selK) + dz; arr.push(x, 1.1, z, x, 0.12, z, x, 0.12, z, x - 0.12, 0.35, z, x, 0.12, z, x + 0.12, 0.35, z); }
    content.add(segs(arr, null, mat(selCol, 0.7)));
  }
  const maxDepth = Math.max(...ids.map(i => results[i].depth));
  ids.forEach((id, k) => {
    const r = results[id];
    for (const dz of laneOffsets()) {
      const z = laneZ(k) + dz;
      if (r.family === 'beam') drawBeam(r, z, sc); else drawTruss(r, z, sc);
      const col = [], top = -r.depth - 0.02, bot = -maxDepth - 3.2;
      for (const rx of r.reactions) col.push(rx.x, top, z, rx.x, bot, z);
      content.add(segs(col, null, hair));
      for (const rx of r.reactions) content.add(ring([[rx.x - 0.15, top, z - 0.15], [rx.x + 0.15, top, z - 0.15], [rx.x + 0.15, top, z + 0.15], [rx.x - 0.15, top, z + 0.15]], hair));
    }
    const secName = r.family === 'beam' ? r.sec.name : `${r.chord.name} / ${r.web.name}`;
    addLabel(`${SHORT[id]} · ${secName}`, new THREE.Vector3(e.x0 - 0.3, 0.1, laneZ(k)), 'lbl' + (id === state.selected ? ' sel' : ''), () => select(id));
    // one label per reaction value: a symmetric support repeats the same figure, and the end one sits under the typology labels
    if (id === state.selected) for (const rx of r.reactions.filter((q, j, a) => !a.slice(j + 1).some(o => Math.abs(o.R - q.R) < 0.5))) addLabel(`R ${fmt(rx.R * (state.double ? 2 : 1))} kN`, new THREE.Vector3(rx.x, -r.depth - 1.4, laneZ(k)), 'lbl rxn');
  });
}
function segs(arr, colors, material) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  if (colors) { g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); material = new THREE.LineBasicMaterial({ vertexColors: true }); }
  return new THREE.LineSegments(g, material);
}
function ring(pts, material) { const a = []; for (let i = 0; i < pts.length; i++) a.push(...pts[i], ...pts[(i + 1) % pts.length]); return segs(a, null, material); }

// section outline in metres (y down from top at 0, z lateral), closed loops
function outline(sec) {
  const rect = (hb, yt, yb) => [[hb, yt], [-hb, yt], [-hb, yb], [hb, yb]];
  if (sec.kind === 'hollow') { const { h, b, t } = sec; return [rect(b / 2, 0, -h), rect(b / 2 - t, -t, -h + t)]; }
  const { h, b, tw, tf } = sec;
  return [[[b / 2, 0], [-b / 2, 0], [-b / 2, -tf], [-tw / 2, -tf], [-tw / 2, -h + tf], [-b / 2, -h + tf], [-b / 2, -h], [b / 2, -h], [b / 2, -h + tf], [tw / 2, -h + tf], [tw / 2, -tf], [b / 2, -tf]]];
}
function drawBeam(r, z, sc) {
  const sec = r.sec, loops = outline(sec), pos = [], col = [];
  const kV = sec.kind === 'cellular' ? 0.45 * sec.D / 4 / sec.Wt / 1000 : 0;
  for (const d of r.diagrams) {
    const n = d.M.length, xs = [], ys = [], us = [];
    for (let k = 0; k < n; k++) {
      const x = d.x0 + d.L * k / (n - 1); xs.push(x); ys.push(d.d[k] * sc);
      const open = x - d.x0 > sec.h && d.x0 + d.L - x > sec.h;
      us.push((Math.abs(d.M[k]) / sec.Wel / 1000 + (open ? Math.abs(d.V[k]) * kV : 0)) / state.fy);
    }
    for (const loop of loops) {
      for (const [lz, ly] of loop) for (let k = 0; k < n - 1; k++) {
        pos.push(xs[k], ly + ys[k], z + lz, xs[k + 1], ly + ys[k + 1], z + lz);
        pushCol(col, utilColor(us[k])); pushCol(col, utilColor(us[k + 1]));
      }
      for (let k = 0; k < n; k += 4) { const c = utilColor(us[k]); for (let i = 0; i < loop.length; i++) { const a = loop[i], b = loop[(i + 1) % loop.length]; pos.push(xs[k], a[1] + ys[k], z + a[0], xs[k], b[1] + ys[k], z + b[0]); pushCol(col, c); pushCol(col, c); } }
    }
    if (sec.kind === 'cellular') {
      const R = sec.D / 2, yc = -sec.h / 2;
      for (let xo = d.x0 + sec.h + R; xo + R < d.x0 + d.L - sec.h; xo += sec.S) {
        const k = Math.min(n - 1, Math.round((xo - d.x0) / d.L * (n - 1))), c = utilColor(us[k]);
        for (let i = 0; i < 20; i++) { const a0 = i / 20 * 2 * Math.PI, a1 = (i + 1) / 20 * 2 * Math.PI; pos.push(xo + R * Math.cos(a0), yc + R * Math.sin(a0) + ys[k], z, xo + R * Math.cos(a1), yc + R * Math.sin(a1) + ys[k], z); pushCol(col, c); pushCol(col, c); }
      }
    }
  }
  content.add(segs(pos, col));
}
function drawTruss(r, z, sc) {
  const pos = [], col = [], ringPos = [];
  for (const b of r.bars) {
    const c = utilColor(b.util);
    pos.push(b.a.x + b.da.dx * sc, b.a.y + b.da.dy * sc, z, b.b.x + b.db.dx * sc, b.b.y + b.db.dy * sc, z);
    pushCol(col, c); pushCol(col, c);
    if (b.role !== 'chord') continue;
    const hb = r.chord.b / 2;
    const mx = (b.a.x + b.b.x) / 2 + (b.da.dx + b.db.dx) / 2 * sc, my = (b.a.y + b.b.y) / 2 + (b.da.dy + b.db.dy) / 2 * sc;
    const dx = b.b.x - b.a.x, dy = b.b.y - b.a.y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const pts = [[mx + nx * hb, my + ny * hb, z - hb], [mx - nx * hb, my - ny * hb, z - hb], [mx - nx * hb, my - ny * hb, z + hb], [mx + nx * hb, my + ny * hb, z + hb]];
    for (let i = 0; i < 4; i++) ringPos.push(...pts[i], ...pts[(i + 1) % 4]);
  }
  content.add(segs(pos, col));
  content.add(segs(ringPos, null, new THREE.LineBasicMaterial({ color: css('ink-soft'), transparent: true, opacity: 0.6 })));
}
function addLabel(text, pos, cls, onclick) {
  const el = document.createElement('div'); el.className = cls; el.textContent = text; if (onclick) el.onclick = onclick;
  labelsEl.appendChild(el); labels.push({ el, pos });
}
function placeLabels() {
  if (!labels.length) return;
  const w = viewEl.clientWidth, h = viewEl.clientHeight, v = new THREE.Vector3();
  for (const l of labels) {
    v.copy(l.pos).project(camera);
    l.el.style.left = ((v.x + 1) / 2 * w) + 'px'; l.el.style.top = ((1 - v.y) / 2 * h) + 'px';
    l.el.style.display = (Math.abs(v.x) > 1.2 || Math.abs(v.y) > 1.2) ? 'none' : 'block';
  }
}

// ---------------- cross-section drawings (SVG, mm) ----------------
function loopsMM(sec) {
  const H = sec.h * 1000, B = sec.b * 1000;
  const rect = (hb, yt, yb) => [[hb, yt], [-hb, yt], [-hb, yb], [hb, yb]];
  if (sec.kind === 'hollow') { const T = sec.t * 1000; return [rect(B / 2, 0, H), rect(B / 2 - T, T, H - T)]; }
  const TW = sec.tw * 1000, TF = sec.tf * 1000;
  return [[[B / 2, 0], [-B / 2, 0], [-B / 2, TF], [-TW / 2, TF], [-TW / 2, H - TF], [-B / 2, H - TF], [-B / 2, H], [B / 2, H], [B / 2, H - TF], [TW / 2, H - TF], [TW / 2, TF], [B / 2, TF]]];
}
// draw one section with its top-left at (ox, oy) in px, scale s px/mm. Returns svg fragment.
function sectionShape(sec, cx, oy, s, color, opts = {}) {
  const H = sec.h * 1000, B = sec.b * 1000;
  const P = ([x, y]) => `${(cx + x * s).toFixed(1)} ${(oy + y * s).toFixed(1)}`;
  const d = loopsMM(sec).map(loop => 'M' + loop.map(P).join('L') + 'Z').join('');
  let out = `<path d="${d}" fill="${color}" fill-opacity=".28" stroke="${color}" stroke-width="1" fill-rule="evenodd" stroke-linejoin="round"/>`;
  if (sec.kind === 'cellular') {   // web cut away at an opening: draw the cut as a gap with dashed edges
    const D = sec.D * 1000, TW = sec.tw * 1000, y0 = oy + (H - D) / 2 * s, y1 = oy + (H + D) / 2 * s, x0 = cx - TW / 2 * s - 1, x1 = cx + TW / 2 * s + 1;
    out += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="var(--panel-2)"/>`;
    out += `<path d="M${x0 + 1} ${y0}H${x1 - 1}M${x0 + 1} ${y1}H${x1 - 1}" stroke="${color}" stroke-width="1" stroke-dasharray="2 2"/>`;
    if (opts.dims) out += `<text x="${cx + TW / 2 * s + 5}" y="${(y0 + y1) / 2 + 3}" font-size="9" fill="var(--muted)">Ø ${fmt(D)} opening</text>`;
  }
  if (opts.dims) {
    const f = 9.5, mut = 'var(--muted)';
    const xl = cx - B / 2 * s, xr = cx + B / 2 * s, yb = oy + H * s;
    // b across the top
    out += `<path d="M${xl} ${oy - 9}V${oy - 15}M${xr} ${oy - 9}V${oy - 15}M${xl} ${oy - 12}H${xr}" stroke="${mut}" stroke-width=".8"/>`;
    out += `<text x="${cx}" y="${oy - 16}" font-size="${f}" fill="${mut}" text-anchor="middle">b ${fmt(B)}</text>`;
    // h on the right
    out += `<path d="M${xr + 9} ${oy}H${xr + 15}M${xr + 9} ${yb}H${xr + 15}M${xr + 12} ${oy}V${yb}" stroke="${mut}" stroke-width=".8"/>`;
    out += `<text x="${xr + 17}" y="${(oy + yb) / 2 + 3}" font-size="${f}" fill="${mut}">h ${fmt(H)}</text>`;
    if (sec.kind === 'hollow') out += `<text x="${xl + 4}" y="${yb - 5}" font-size="${f}" fill="${mut}">t ${fmt(sec.t * 1000, 1)}</text>`;
    else out += `<text x="${cx + sec.tw * 1000 / 2 * s + 4}" y="${oy + H * s * 0.78}" font-size="${f}" fill="${mut}">t<tspan font-size="7" dy="2">w</tspan><tspan dy="-2"> ${fmt(sec.tw * 1000, 1)}</tspan></text>
      <text x="${xl + 4}" y="${oy + sec.tf * 1000 * s + 11}" font-size="${f}" fill="${mut}">t<tspan font-size="7" dy="2">f</tspan><tspan dy="-2"> ${fmt(sec.tf * 1000, 1)}</tspan></text>`;
  }
  return out;
}
function elevLines(r, x0, y0, W, Hpx, sw = 1) {
  const L = state.L * state.bays, sx = W / L, k = Hpx / r.depth;
  let s = '';
  for (const b of r.bars) s += `<line x1="${(x0 + b.a.x * sx).toFixed(1)}" y1="${(y0 - b.a.y * k).toFixed(1)}" x2="${(x0 + b.b.x * sx).toFixed(1)}" y2="${(y0 - b.b.y * k).toFixed(1)}" stroke="${toHex(utilColor(b.util))}" stroke-width="${b.role === 'chord' ? sw * 1.6 : sw}"/>`;
  for (const rx of r.reactions) s += `<circle cx="${x0 + rx.x * sx}" cy="${y0 + r.depth * k}" r="2.2" fill="var(--panel-2)" stroke="var(--text)" stroke-width=".8"/>`;
  return s;
}
function momentShape(r, x0, y0, W, Hpx) {
  let Mabs = 1e-9; r.diagrams.forEach(d => d.M.forEach(v => Mabs = Math.max(Mabs, Math.abs(v))));
  const L = state.L * state.bays, sx = W / L, ym = y0 + Hpx * 0.5, k = (Hpx * 0.45) / Mabs;
  let s = '';
  for (const d of r.diagrams) {
    const n = d.M.length; let p = `M${x0 + d.x0 * sx} ${ym}`;
    for (let i = 0; i < n; i++) p += ` L${(x0 + (d.x0 + d.L * i / (n - 1)) * sx).toFixed(1)} ${(ym + d.M[i] * k).toFixed(1)}`;
    p += ` L${x0 + (d.x0 + d.L) * sx} ${ym} Z`;
    s += `<path d="${p}" fill="${laneOf(state.selected)}" fill-opacity=".3" stroke="${laneOf(state.selected)}" stroke-width=".9"/>`;
  }
  s += `<line x1="${x0}" y1="${ym}" x2="${x0 + W}" y2="${ym}" stroke="var(--muted)" stroke-width=".8"/>`;
  for (const rx of r.reactions) s += `<circle cx="${x0 + rx.x * sx}" cy="${ym}" r="2.2" fill="var(--panel-2)" stroke="var(--text)" stroke-width=".8"/>`;
  return s;
}

// ---------------- inspector ----------------
const cm2 = v => fmt(v * 1e4, 1), cm4 = v => fmt(v * 1e8), cm3 = v => fmt(v * 1e6);
function renderInspector() {
  const id = state.selected, r = results[id]; if (!r) { $('sel-body').innerHTML = ''; return; }
  const t = TYP[id], color = laneOf(id), mult = state.double ? 2 : 1;
  const u = r.util, dOK = r.dmax <= M.deflLimit(state.L);
  const pill = u <= 1 && dOK ? `<span class="pill ok">passes</span>` : `<span class="pill bad">fails ${u > 1 ? 'stress' : ''}${u > 1 && !dOK ? ' + ' : ''}${!dOK ? 'L/250' : ''}</span>`;
  $('sel-cap').innerHTML = `${r.spec.members.length} members${window.__benchRec ? '' : ` · ${fmt(r.ms)} ms`}`;
  const W = 186, Hpx = 176;
  let svg, props;
  if (r.family === 'beam') {
    const sec = r.sec, H = sec.h * 1000, B = sec.b * 1000;
    const s = Math.min((W - 60) / B, (Hpx - 34) / H);
    const cx = 10 + (W - 60) / 2, oy = 24 + ((Hpx - 34) - H * s) / 2;
    svg = `<svg viewBox="0 0 ${W} ${Hpx}">${sectionShape(sec, cx, oy, s, color, { dims: true })}</svg>`;
    const govern = sec.kind === 'cellular' && r.sigmaV > r.sigmaB ? 'Vierendeel tee' : 'bending';
    props = `<dt>Section</dt><dd>${esc(sec.name)}</dd><dt>Area A</dt><dd>${cm2(sec.A)} cm²</dd><dt>I<sub>z</sub></dt><dd>${cm4(sec.Iz)} cm⁴</dd><dt>W<sub>el</sub></dt><dd>${cm3(sec.Wel)} cm³</dd><dt>Mass</dt><dd title="${sec.cat ? 'producer catalogue kg/m' : 'sharp-corner geometry x 7850 kg/m3'}">${fmt(sec.G, 1)} kg/m${sec.cat ? '' : ' *'}</dd>
      <div class="hr"></div>
      <dt>Line load w</dt><dd>${fmt(r.w, 1)} kN/m</dd><dt>M<sub>max</sub></dt><dd>${fmt(Math.abs(r.Mmax))} kNm</dd><dt>V<sub>max</sub></dt><dd>${fmt(r.Vmax)} kN</dd><dt>σ<sub>max</sub></dt><dd>${fmt(r.sigma)} MPa</dd><dt>Governs</dt><dd>${govern}</dd>
      <dt>Utilisation</dt><dd style="color:${toHex(utilColor(u))}">${fmt(u * 100)} %</dd><dt>δ<sub>max</sub></dt><dd>${fmt(r.dmax * 1000, 1)} mm · L/${r.dmax > 0 ? fmt(state.L / r.dmax) : '∞'}</dd><dt>R<sub>max</sub></dt><dd>${fmt(r.Rmax * mult)} kN</dd>`;
  } else {
    const c = r.chord, w = r.web, maxB = Math.max(c.b, w.b) * 1000;
    const s = Math.min(80 / maxB, 0.6);
    const yT = 22, cxC = 50, cxW = 150;
    const chiMin = Math.min(...r.bars.map(b => b.chi));
    svg = `<svg viewBox="0 0 ${W} ${Hpx}">
      <text x="${cxC}" y="11" font-size="9.5" fill="var(--muted)" text-anchor="middle">chord</text><text x="${cxW}" y="11" font-size="9.5" fill="var(--muted)" text-anchor="middle">web</text>
      ${sectionShape(c, cxC, yT + (80 - c.h * 1000 * s) / 2, s, color)}${sectionShape(w, cxW, yT + (80 - w.h * 1000 * s) / 2, s, color)}
      <text x="${cxC}" y="${yT + 92}" font-size="9" fill="var(--muted)" text-anchor="middle">${esc(c.name)}</text><text x="${cxW}" y="${yT + 92}" font-size="9" fill="var(--muted)" text-anchor="middle">${esc(w.name)}</text>
      <line x1="8" y1="${yT + 100}" x2="${W - 8}" y2="${yT + 100}" stroke="var(--line)"/>
      ${elevLines(r, 8, yT + 112, W - 16, Hpx - yT - 126, 1)}
      <text x="8" y="${Hpx - 3}" font-size="9" fill="var(--muted)">elevation · H = ${fmt(r.depth * 1000)} mm = L/${state.depthRatio}</text></svg>`;
    props = `<dt>Chords</dt><dd>${esc(c.name)}</dd><dt>Webs</dt><dd>${esc(w.name)}</dd><dt>A chord / web</dt><dd>${cm2(c.A)} / ${cm2(w.A)} cm²</dd><dt>Truss depth H</dt><dd>${fmt(r.depth * 1000)} mm</dd><dt>Bars</dt><dd>${r.bars.length}</dd><dt>Mass</dt><dd title="catalogue kg/m of every bar x its length">${fmt(r.mass / (state.L * state.bays), 1)} kg/m</dd><dt>Catalogue</dt><dd>${c.G} + ${w.G} kg/m</dd>
      <div class="hr"></div>
      <dt>Line load w</dt><dd>${fmt(r.w, 1)} kN/m</dd><dt>N<sub>chord</sub></dt><dd>${fmt(r.Nc)} kN</dd><dt>N<sub>web</sub></dt><dd>${fmt(r.Nw)} kN</dd><dt>σ<sub>eq,max</sub></dt><dd>${fmt(r.sigma)} MPa</dd><dt>Buckling χ<sub>min</sub></dt><dd>${fmt(chiMin, 2)}</dd>
      <dt>Utilisation</dt><dd style="color:${toHex(utilColor(u))}">${fmt(u * 100)} %</dd><dt>δ<sub>max</sub></dt><dd>${fmt(r.dmax * 1000, 1)} mm · L/${r.dmax > 0 ? fmt(state.L / r.dmax) : '∞'}</dd><dt>R<sub>max</sub></dt><dd>${fmt(r.Rmax * mult)} kN</dd>`;
  }
  $('sel-body').innerHTML = `<div class="sel-head"><span class="glyph" style="color:${color}">${glyph(id)}</span><span class="nm">${t.label}</span>${pill}</div>
    <div class="secbox">${svg}<dl class="props">${props}</dl></div>`;
}
function renderStrip() {
  const ids = Object.keys(results), host = $('strip');
  if (!ids.length) { host.innerHTML = ''; return; }
  const secsOf = id => results[id].family === 'beam' ? [results[id].sec] : [results[id].chord, results[id].web];
  const maxH = Math.max(...ids.flatMap(id => secsOf(id).map(s => s.h * 1000)));
  const maxB = Math.max(...ids.flatMap(id => secsOf(id).map(s => s.b * 1000)));
  const cellW = 100, cellH = 62, s = Math.min(52 / maxH, 40 / maxB);
  $('strip-cap').textContent = `1 px ≈ ${fmt(1 / s)} mm`;
  host.innerHTML = `<div class="strip">` + ids.map(id => {
    const r = results[id], color = laneOf(id), secs = secsOf(id);
    let inner = '';
    if (secs.length === 1) {
      const H = secs[0].h * 1000; inner = sectionShape(secs[0], cellW / 2, (cellH - H * s) / 2, s, color);
    } else {
      const [c, w] = secs, gap = 6, wc = c.b * 1000 * s, ww = w.b * 1000 * s, x0 = (cellW - wc - ww - gap) / 2;
      inner = sectionShape(c, x0 + wc / 2, (cellH - c.h * 1000 * s) / 2, s, color) + sectionShape(w, x0 + wc + gap + ww / 2, (cellH - w.h * 1000 * s) / 2, s, color);
    }
    const cap = r.family === 'beam' ? r.sec.name : `${r.chord.name.replace('SHS ', '')} / ${r.web.name.replace('SHS ', '')}`;
    return `<div class="cell ${id === state.selected ? 'sel' : ''}" data-id="${id}" title="${esc(TYP[id].label)} · ${esc(cap)}"><svg viewBox="0 0 ${cellW} ${cellH}">${inner}</svg><span>${esc(cap)}</span></div>`;
  }).join('') + `</div>`;
  host.querySelectorAll('.cell').forEach(el => el.onclick = () => select(el.dataset.id));
}
const METRICS = [
  { key: 'kgm2', short: 'kg/m²', label: 'steel per m² of floor', unit: 'kg/m²', d: 1, low: true, fn: r => stripMass(r) / (state.s * state.L * state.bays) },
  { key: 'depth', short: 'depth', label: 'structural depth', unit: 'mm', d: 0, low: true, fn: r => r.depth * 1000 },
  { key: 'util', short: 'util.', label: 'utilisation σ/fy', unit: '%', d: 0, low: false, fn: r => r.util * 100, limit: 100 },
  { key: 'defl', short: 'δ', label: 'max deflection', unit: 'mm', d: 1, low: true, fn: r => r.dmax * 1000, limit: () => M.deflLimit(state.L) * 1000 },
  { key: 'react', short: 'R', label: 'max column reaction', unit: 'kN', d: 0, low: true, fn: r => r.Rmax * (state.double ? 2 : 1) },
  { key: 'cost', short: '€/m²', label: 'installed steel cost per m² of floor', unit: '€/m²', d: 1, low: true, fn: r => stripMass(r) * state.cost[FAMILY[r.id]] / (state.s * state.L * state.bays) },
  { key: 'co2', short: 'CO₂', label: 'embodied carbon per m² of floor (A1-A3 + fabrication)', unit: 'kg CO₂e/m²', d: 1, low: true, fn: r => stripMass(r) * state.co2[FAMILY[r.id]] / (state.s * state.L * state.bays) },
];
function renderCompare() {
  const ids = Object.keys(results), host = $('compare'), m = METRICS.find(x => x.key === state.metric);
  if (!ids.length) { host.innerHTML = ''; return; }
  const vals = ids.map(id => m.fn(results[id]));
  const limit = typeof m.limit === 'function' ? m.limit() : m.limit;
  const max = Math.max(...vals, limit || 0) * 1.08;
  // the winner is picked among the options that pass, like the verdict line below: a failing option never wins
  const okI = ids.map((id, i) => passes(results[id]) ? i : -1).filter(i => i >= 0);
  const bestI = m.low && okI.length ? okI.reduce((a, b) => vals[b] < vals[a] ? b : a) : -1;
  host.innerHTML = `<div class="cmp">` + ids.map((id, i) => {
    const r = results[id], v = vals[i], col = m.key === 'util' ? toHex(utilColor(r.util)) : laneOf(id);
    const ok = passes(r);
    return `<div class="crow ${id === state.selected ? 'sel' : ''}" data-id="${id}">
      <div class="n"><i style="background:${laneOf(id)}"></i>${SHORT[id]}${ok ? '' : ' <span class="pill bad" style="padding:0 5px">✕</span>'}</div>
      <div class="track"><b style="width:${(v / max * 100).toFixed(1)}%;background:${col};opacity:${id === state.selected ? 1 : .75}"></b>${limit ? `<i style="left:${(limit / max * 100).toFixed(1)}%"></i>` : ''}</div>
      <div class="v">${fmt(v, m.d)}</div></div>`;
  }).join('') + `</div><div class="best">${m.label}, ${m.unit}${limit ? ` · red line = limit ${fmt(limit, m.d)}` : ''}${bestI >= 0 ? ` · lowest: ${SHORT[ids[bestI]]}` : ''}</div>`;
  host.querySelectorAll('.crow').forEach(el => el.onclick = () => select(el.dataset.id));
}

// ---------------- results strip ----------------
function renderTable() {
  const ids = Object.keys(results), tb = $('results'), area = state.s * state.L * state.bays, mult = state.double ? 2 : 1;
  const floor = Object.fromEntries(ids.map(id => [id, floorOf(id)]));
  const passing = ids.filter(i => passes(results[i]));
  const bMass = best(ids, i => floor[i].mass), bCost = best(ids, i => floor[i].cost), bCO2 = best(ids, i => floor[i].co2);
  const ref = bMass ? floor[bMass].mass : Math.min(...ids.map(i => floor[i].mass));
  const star = (id, b) => id === b ? ' <span class="star" title="best of the passing options">★</span>' : '';
  tb.querySelector('thead').innerHTML = `<tr><th style="width:215px">Typology · section</th><th>depth mm</th><th title="steel per m² of floor, bar mass plus connection allowance (${Object.entries(CONN).map(([k, v]) => `${k} +${Math.round((v - 1) * 100)} %`).join(', ')})">kg/m²</th><th title="all ${nLines()} lines of the floor built with this typology, columns excluded, incl. connection allowance">floor steel t</th><th title="steel relative to the lightest ${bMass ? 'passing' : ''} option">× lightest</th><th title="installed cost at the family's €/kg">cost k€</th><th title="embodied carbon at the family's kg CO₂e/kg">CO₂ t</th><th style="width:140px">M<sub>max</sub> kNm / N<sub>max</sub> kN</th><th>σ MPa</th><th style="width:104px">utilisation</th><th>δ mm</th><th>R kN</th><th style="width:64px">check</th><th style="width:126px;text-align:left">M / elevation</th></tr>`;
  tb.querySelector('tbody').innerHTML = ids.map(id => {
    const r = results[id], t = TYP[id], f = floor[id];
    const u = r.util, pill = u <= 0.85 ? 'ok' : u <= 1 ? 'warn' : 'bad';
    const dOK = r.dmax <= M.deflLimit(state.L), ok = u <= 1 && dOK;
    const force = r.family === 'beam' ? `M ${fmt(Math.abs(r.Mmax))}` : `N<sub>c</sub> ${fmt(r.Nc)} · N<sub>w</sub> ${fmt(r.Nw)}`;
    const secName = r.family === 'beam' ? r.sec.name : `${r.chord.name} / ${r.web.name}`;
    const extra = r.family === 'beam' ? (r.sec.kind === 'cellular' && r.sigmaV > r.sigmaB ? ' Vierendeel' : '') : (r.bars.some(b => b.util === u && b.chi < 0.99) ? ' buckling' : '');
    const mini = r.family === 'beam' ? momentShape(r, 1, 0, 118, 16) : elevLines(r, 1, 1, 118, 13, .8);
    const dim = ok ? '' : ' class="dim"';
    return `<tr data-id="${id}" class="${id === state.selected ? 'sel' : ''}">
      <td><span class="lane" style="background:${laneOf(id)}"></span>${t.label} <small class="mono">${esc(secName)}${state.double ? ' ×2' : ''}</small></td>
      <td>${fmt(r.depth * 1000)}</td><td>${fmt(stripMass(r) / area, 1)}</td>
      <td${dim}>${fmt(f.mass / 1000, 1)}${star(id, bMass)}</td><td${dim}>×${fmt(f.mass / ref, 2)}</td>
      <td${dim}>${fmt(f.cost / 1000, 1)}${star(id, bCost)}</td><td${dim}>${fmt(f.co2 / 1000, 1)}${star(id, bCO2)}</td>
      <td>${force}</td><td>${fmt(r.sigma)}</td><td><span class="pill ${pill}">${fmt(u * 100)} %${extra}</span></td>
      <td>${fmt(r.dmax * 1000, 1)}</td><td>${fmt(r.Rmax * mult)}</td>
      <td>${ok ? '<span class="pill ok">OK</span>' : `<span class="pill bad">${u > 1 ? 'stress' : ''}${u > 1 && !dOK ? '+' : ''}${!dOK ? 'L/250' : ''}</span>`}</td>
      <td style="text-align:left"><svg class="mini" viewBox="0 0 120 16">${mini}</svg></td></tr>`;
  }).join('');
  tb.querySelectorAll('tbody tr').forEach(tr => tr.onclick = () => select(tr.dataset.id));
  const r = results[state.selected];
  const w = lineLoad(), sw = r ? r.w - w : 0, Rsum = r ? r.reactions.reduce((a, b) => a + b.R, 0) : 0, bw = state.double ? state.s / 2 : state.s;
  $('path').innerHTML = `<span>Load path: <b>q ${fmt(state.q, 1)} kN/m²</b> × <b>${fmt(bw, 2)} m</b> → <b>w ${fmt(w, 1)} kN/m</b>${state.selfWeight && r ? ` + self-weight <b>${fmt(sw, 2)}</b>` : ''} on each element</span>
    <span>strip <b>${fmt(state.L, 1)} m × ${state.bays} bay${state.bays > 1 ? 's' : ''}</b>, ${state.continuous ? 'continuous over columns' : 'pinned in each bay'}, S${state.fy}</span>
    <span>total to ${state.bays + 1} columns: <b>${fmt(Rsum * mult)} kN</b> per line</span>
    <span>floor <b>${fmt(nLines() * state.s)} × ${fmt(state.L * state.bays)} m</b> = <b>${fmt(floorArea())} m²</b>, ${nLines()} lines</span>
    <span style="margin-left:auto">elastic, unfactored, δ ≤ L/250, EC3 curve a buckling · masses from producer catalogues</span>`;
  // conclusion: pass/fail is the gate, then lightest, cheapest, lowest carbon among the passing options
  const name = id => `<b style="color:${laneOf(id)}">${SHORT[id]}</b>`;
  const failing = ids.filter(i => !passes(results[i]));
  let v;
  if (!ids.length) v = '';
  else if (!passing.length) v = `<span class="pill bad">nothing passes</span> raise sections, add bays or shorten the span`;
  else {
    const gate = failing.length ? `<span class="pill warn">${passing.length} of ${ids.length} pass</span> <span class="mut">${failing.map(i => SHORT[i]).join(', ')} fail and are excluded</span>` : `<span class="pill ok">all ${ids.length} pass</span>`;
    const worst = passing.reduce((a, b) => floor[b].mass > floor[a].mass ? b : a);
    v = `${gate}<span>least steel: ${name(bMass)} <b>${fmt(floor[bMass].mass / 1000, 1)} t</b> <span class="mut">(${fmt(floor[bMass].mass / floorArea(), 1)} kg/m²; heaviest ${SHORT[worst]} ×${fmt(floor[worst].mass / floor[bMass].mass, 2)})</span></span>
      <span>cheapest: ${name(bCost)} <b>${fmt(floor[bCost].cost / 1000, 1)} k€</b> <span class="mut">(${fmt(floor[bCost].cost / floorArea())} €/m²)</span></span>
      <span>lowest CO₂: ${name(bCO2)} <b>${fmt(floor[bCO2].co2 / 1000, 1)} t CO₂e</b> <span class="mut">(${fmt(floor[bCO2].co2 / floorArea())} kg/m²)</span></span>`;
  }
  $('verdict').innerHTML = v;
  $('notes').innerHTML = '';
}

// ---------------- render all ----------------
let extentKey = '';
function renderAll() {
  renderScene(); renderInspector(); renderStrip(); renderCompare(); renderTable();
  document.querySelectorAll('#typ-list .row').forEach(el => el.classList.toggle('sel', el.dataset.id === state.selected));
  const key = JSON.stringify(floorExtent()); if (key !== extentKey) { extentKey = key; fit(); }
  const r = results[state.selected];
  $('hint').textContent = r ? `${TYP[state.selected].label} selected · drag to orbit · wheel to zoom · click a label to select` : '';
}

// ---------------- recording hook (MIAWS copy) ----------------
// Lets the frame-by-frame recorder set a value and solve at once, without the 180 ms debounce.
window.__bench = {
  solves: 0, ready: false, state,
  set(key, v) { state[key] = v; const el = $('in-' + key); if (el) { el.value = v; $('val-' + key).textContent = valTxt(key); $('val-W').textContent = valTxt('W'); } solveAll(); },
  select, setView, fit, solveAll,
  autosizeAll() { for (const t of M.TYPOLOGIES) if (state.typ[t.id].on) autosize(t.id); buildTypList(); solveAll(); },
  get camera() { return camera; }, get controls() { return controls; },
  // the winners among the passing options, as the verdict line names them (null when nothing passes)
  winners() { const v = document.getElementById('verdict'), g = k => { const s = [...v.querySelectorAll('span')].find(e => e.textContent.trim().startsWith(k)); const b = s && s.querySelector('b'); return b ? b.textContent.trim() : null; };
    return { steel: g('least steel'), cost: g('cheapest'), co2: g('lowest CO'), pill: (v.querySelector('.pill') || {}).textContent || '' }; },
};

// ---------------- boot ----------------
// Fit the whole workstation to the window: designed at 1500 x 860, scaled down (never up) so nothing needs to scroll.
function fitZoom() { const z = Math.min(1, innerWidth / 1500, innerHeight / 860); document.body.style.zoom = String(Math.max(0.6, z)); }
if (!window.__benchRec) { fitZoom(); addEventListener('resize', fitZoom); }
buildControls(); initThree(); setView('axo');
startSolver(msg => setStatus(msg, 'busy')).then(s => { solver = s; setStatus('auto-sizing', 'busy'); setTimeout(() => { for (const t of M.TYPOLOGIES) if (state.typ[t.id].on) autosize(t.id); buildTypList(); solveAll(); window.__bench.ready = true; }, 30); }).catch(e => {
  console.error(e); setStatus('solver failed to load', 'err');
  $('notes').innerHTML = `<p class="err">The in-browser solver could not start: ${esc(String(e).slice(0, 300))}.</p>`;
});
