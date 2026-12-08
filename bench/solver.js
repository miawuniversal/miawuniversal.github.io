// In-browser solver: Pyodide (CDN) + numpy + PyNite 2.0.2 (MIT, D. Craig Brinck) from the wheel in ./vendor.
// Public MIAWS copy of Milena Rakocevic's Typology Bench: the original carried Pyodide and numpy embedded; this one loads them
// from jsdelivr so the page stays light. PyNite's optional plotting and reporting imports are stubbed (not used here).
const PYODIDE_INDEX = 'https://cdn.jsdelivr.net/pyodide/v0.29.4/full/';
const WHEEL = 'vendor/pynitefea-2.0.2-py3-none-any.whl';

const STUBS = `
import sys, types
def _mod(name, **attrs):
    m = types.ModuleType(name); m.__dict__.update(attrs); sys.modules[name] = m; return m
class _Any:
    def __init__(self, *a, **k): pass
    def __getattr__(self, k): return _Any()
    def __call__(self, *a, **k): return _Any()
_mpl = _mod('matplotlib')
_mpl.pyplot = _mod('matplotlib.pyplot', subplots=_Any(), figure=_Any(), show=_Any())
_mpl.patches = _mod('matplotlib.patches', Rectangle=_Any)
_mod('prettytable', PrettyTable=_Any)
`;

export async function startSolver(onStatus = () => {}) {
  onStatus('loading Python runtime');
  const py = await loadPyodide({ indexURL: PYODIDE_INDEX });
  onStatus('loading numpy');
  await py.loadPackage('numpy');
  onStatus('loading PyNite 2.0.2');
  const [whl, glue] = await Promise.all([
    fetch(WHEEL).then(r => { if (!r.ok) throw new Error('PyNite wheel ' + r.status); return r.arrayBuffer(); }),
    fetch('solver.py').then(r => { if (!r.ok) throw new Error('solver.py ' + r.status); return r.text(); }),
  ]);
  py.FS.mkdirTree('/pk');
  py.unpackArchive(whl, 'zip', { extractDir: '/pk' });
  // the package __init__ reads its version through pip, which Pyodide does not ship: keep only the entry point
  py.FS.writeFile('/pk/Pynite/__init__.py', 'from Pynite.FEModel3D import FEModel3D\n');
  py.FS.writeFile('/pk/solver.py', glue);
  py.runPython(STUBS + "\nsys.path.insert(0, '/pk')\n");
  onStatus('starting solver');
  py.runPython('import solver');
  const solvePy = py.globals.get('solver').solve;
  return {
    solve(spec) {
      const t0 = performance.now();
      const out = JSON.parse(solvePy(JSON.stringify(spec)));
      out.ms = performance.now() - t0;
      return out;
    },
  };
}
