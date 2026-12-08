# Glue between the page and PyNite 2.0.2 (MIT, D. Craig Brinck).
# Builds an FEModel3D from a plain dict spec, runs a linear analysis, returns arrays.
import json
from Pynite import FEModel3D

E_STEEL = 210e6      # kN/m2
G_STEEL = 81e6       # kN/m2
RHO = 78.5           # kN/m3 (not used for loads: self-weight is applied explicitly from JS)
NPTS_BEAM = 21
NPTS_BAR = 5

def solve(spec_json):
    spec = json.loads(spec_json) if isinstance(spec_json, str) else spec_json
    m = FEModel3D()
    m.add_material('S', E_STEEL, G_STEEL, 0.3, RHO)
    for name, s in spec['sections'].items():
        m.add_section(name, s['A'], s['Iy'], s['Iz'], s['J'])
    for n in spec['nodes']:
        m.add_node(n['n'], n['x'], n['y'], n.get('z', 0.0))
    for mem in spec['members']:
        m.add_member(mem['n'], mem['i'], mem['j'], 'S', mem['sec'])
    for r in spec.get('releases', []):
        m.def_releases(r['m'], Rzi=bool(r.get('Rzi')), Rzj=bool(r.get('Rzj')))
    for s in spec['supports']:
        m.def_support(s['n'], bool(s.get('DX')), bool(s.get('DY')), bool(s.get('DZ', True)),
                      bool(s.get('RX', True)), bool(s.get('RY', True)), bool(s.get('RZ')))
    for dl in spec.get('distLoads', []):
        m.add_member_dist_load(dl['m'], 'Fy', -abs(dl['w']), -abs(dl['w']))
    for nl in spec.get('nodeLoads', []):
        m.add_node_load(nl['n'], 'FY', -abs(nl['P']))
    m.analyze(sparse=False, check_statics=False, check_stability=True)
    out = {'members': {}, 'nodes': {}}
    for mem in spec['members']:
        M = m.members[mem['n']]
        npts = NPTS_BEAM if mem.get('beam') else NPTS_BAR
        out['members'][mem['n']] = {
            'L': float(M.L()),
            'M': [float(v) for v in M.moment_array('Mz', npts)[1]],
            'V': [float(v) for v in M.shear_array('Fy', npts)[1]],
            'N': [float(v) for v in M.axial_array(npts)[1]],
            'd': [float(v) for v in M.deflection_array('dy', npts)[1]],
        }
    for n in spec['nodes']:
        N = m.nodes[n['n']]
        out['nodes'][n['n']] = {
            'dx': float(N.DX['Combo 1']), 'dy': float(N.DY['Combo 1']),
            'ry': float(N.RxnFY['Combo 1']) if N.support_DY else 0.0,
        }
    return json.dumps(out)
