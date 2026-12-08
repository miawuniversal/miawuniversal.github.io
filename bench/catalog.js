// Producer catalogue data. Values as printed in the standard European section tables:
//   I / H sections: EN 10365 geometry (ArcelorMittal "Sections and merchant bars" sales programme, 2023).
//   Hollow sections: EN 10210 hot-finished (Tata Steel "Celsius 355" table as republished by Murray Steel Products, cross-checked
//   with eurocodeapplied.com), corner radii 1.5 t outside, 1.0 t inside. Only catalogue wall thicknesses are used (6.3 and 12.5, not 6 and 12).
// CAT[name] = [G kg/m, A cm2, I strong-axis cm4, Wel strong-axis cm3, I weak-axis cm4, It cm4]
// Strong axis = bending axis used in the model (I-sections: y-y in EN notation; RHS: deep side vertical).
export const CAT = {
  'IPE 200': [22.4, 28.5, 1943, 194.3, 142.4, 6.98],
  'IPE 240': [30.7, 39.1, 3892, 324.3, 283.6, 12.9],
  'IPE 270': [36.1, 45.9, 5790, 428.9, 419.9, 15.9],
  'IPE 300': [42.2, 53.8, 8356, 557.1, 603.8, 20.1],
  'IPE 330': [49.1, 62.6, 11770, 713.1, 788.1, 28.2],
  'IPE 360': [57.1, 72.7, 16270, 903.6, 1043, 37.3],
  'IPE 400': [66.3, 84.5, 23130, 1156, 1318, 51.1],
  'IPE 450': [77.6, 98.8, 33740, 1500, 1676, 66.9],
  'IPE 500': [90.7, 116, 48200, 1928, 2142, 89.3],
  'IPE 550': [106, 134, 67120, 2441, 2668, 123],
  'IPE 600': [122, 156, 92080, 3069, 3387, 165],
  'HEB 200': [61.3, 78.1, 5696, 569.6, 2003, 59.3],
  'HEB 240': [83.2, 106, 11260, 938.3, 3923, 102.7],
  'HEB 260': [93.0, 118.4, 14920, 1148, 5135, 123.8],
  'HEB 300': [117, 149.1, 25170, 1678, 8563, 185],
  'HEB 340': [134, 170.9, 36660, 2156, 9690, 257.2],
  'HEB 400': [155, 197.8, 57680, 2884, 10820, 355.7],
  'HEB 450': [171, 218, 79890, 3551, 11720, 440.5],
  'HEB 500': [187, 238.6, 107200, 4287, 12620, 538.4],
  // hot-finished SHS, EN 10210 (Celsius 355 table via Murray Steel Products; 60-90 mm from eurocodeapplied.com, same corner radii)
  'SHS 60x60x4': [6.90, 8.79, 45.4, 15.1, 45.4, 72.5],
  'SHS 70x70x4': [8.15, 10.4, 74.7, 21.3, 74.7, 118],
  'SHS 80x80x5': [11.6, 14.7, 137, 34.2, 137, 217],
  'SHS 90x90x5': [13.1, 16.7, 200, 44.4, 200, 316],
  'SHS 100x100x6.3': [18.2, 23.2, 336, 67.1, 336, 534],
  'SHS 120x120x6.3': [22.2, 28.2, 603, 100, 603, 950],
  'SHS 140x140x8': [32.6, 41.6, 1200, 171, 1200, 1890],
  'SHS 150x150x8': [35.1, 44.8, 1490, 199, 1490, 2350],
  'SHS 180x180x8': [42.7, 54.4, 2661, 295.7, 2661, 4269],
  'SHS 180x180x10': [52.5, 66.9, 3190, 355, 3190, 5050],
  'SHS 200x200x10': [58.8, 74.9, 4470, 447, 4470, 7030],
  'SHS 250x250x10': [74.5, 94.9, 9060, 724, 9060, 14100],
  'SHS 250x250x12.5': [91.9, 117, 10900, 873, 10900, 17200],
  'SHS 300x300x12.5': [112, 142, 19400, 1300, 19400, 30300],
  'SHS 350x350x12.5': [131, 167, 31500, 1800, 31500, 48900],
  'SHS 400x400x16': [191, 243, 59300, 2970, 59300, 92400],
  // hot-finished RHS, EN 10210 (Murray Steel Products / eurocodeapplied.com), I about the strong axis (deep side vertical)
  'RHS 200x100x8': [35.1, 44.8, 2230, 223, 739, 1800],
  'RHS 250x150x8': [47.7, 60.8, 5110, 409, 2300, 5020],
  'RHS 300x200x10': [74.5, 94.9, 11800, 788, 6280, 12900],
  'RHS 400x200x12.5': [112, 142, 29100, 1450, 9740, 23400],
  'RHS 450x250x12.5': [131, 167, 45000, 2000, 18000, 40700],
  'RHS 500x300x16': [191, 243, 81800, 3270, 36800, 80300],
};

// Installed cost, EUR per kg of steel (supply + fabrication + erection, direct cost, excl. VAT, overheads, fire protection, finishes). Editable in the UI.
// Sources: CYPE Generador de precios (ES, 2026 live DB) EAV010 beams 2.37 EUR/kg direct, EAM020 trusses 46.22 EUR/m2 at 18.75 kg/m2 = 2.47;
// bauforumstahl "Kosten im Stahlbau 2026" (DE, prices Q4 2025): rolled beams 2.30-3.40, lattice girders 2.80-4.10, cellular beams 2.60-3.90;
// Aecom/BCSA "Costing Steelwork" Sept 2026 (UK): whole frames 3.27-3.82 GBP/kg = 3.8-4.4 EUR/kg. No published line for hollow-section beams: assumed premium.
export const COST = { rolled: 2.6, hollow: 3.0, cellular: 3.2, truss: 3.3 };
// Embodied carbon, kg CO2e per kg: product stage A1-A3 from EPDs plus fabrication A3 allowance 0.25 (SCI/BCSA audit of fabricators, 247 kg/t). Editable in the UI.
// Sources: bauforumstahl EPD-BFS-20230271 sections and merchant bars, 100 % scrap EAF (ArcelorMittal Olaberria, Differdange...): 0.56;
// BCSA UK consumption-based average 2019-22 (if the mill is unknown): 1.64; Tata Steel Celsius hot-finished hollow sections EPD-TS-2022-014 (BOF route): 2.80,
// worldsteel hot-finished SHS average 2.49, ArcelorMittal seamless EAF SHS EPD HUB-3788 (2025): 1.16, XCarb hollow 0.71.
export const CO2 = { rolled: 0.8, hollow: 2.75, cellular: 0.9, truss: 2.9 };
// Connection allowance on bar mass: end plates and bolts for beams; welded joints, end posts and bracing stubs for tubular trusses.
export const CONN = { rolled: 1.03, hollow: 1.03, cellular: 1.03, truss: 1.12 };
export const FACTOR_NOTES = {
  rolled: 'Cost: CYPE (ES 2026) 2.37 EUR/kg direct; bauforumstahl (DE, Q4 2025) 2.30-3.40. CO2: EAF European sections EPD (bauforumstahl 2023) 0.56 + fabrication 0.25. If the mill is unknown use the UK/EU market mix 1.64 + 0.25 = 1.9.',
  hollow: 'Cost: no published EUR/kg line for hollow-section beams; assumed about 15 % over rolled beams. CO2: hot-finished hollow sections are mostly BOF route, Tata Celsius EPD 2022 2.80, worldsteel average 2.49, + fabrication 0.25. EAF seamless (ArcelorMittal 2025) would be 1.16 + 0.25.',
  cellular: 'Cost: bauforumstahl (DE, Q4 2025) cellular beams 2.60-3.90 EUR/kg. CO2: same EAF parent section 0.56 + 0.35 for cutting and re-welding (fabrication allowance raised from 0.25).',
  truss: 'Cost: bauforumstahl (DE, Q4 2025) lattice girders 2.80-4.10; CYPE (ES) site-welded trusses 2.47 derived. CO2: BOF hollow sections 2.5 + 0.4 welding-intensive fabrication. Bar mass carries a 12 % connection allowance.',
};
