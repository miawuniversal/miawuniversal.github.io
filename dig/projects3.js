/* Catalogue data, part 3: modern and contemporary architecture made by excavation or by casting against the ground */
(function(root){
const SDF=root.SDF||require('./sdf.js');const {B,OP,mkT}=SDF;const {G,V,K,A,X,A2,KX}=OP;const D=SDF.D2R;
const L=[];

/* 18 — TEMPPELIAUKIO --------------------------------------------------------------------------- */
(function(){const T=mkT([3,3,2,2.5,2.5]);
const pr=[B.box(G,-34,30,-2.5,0,-26,26),B.ell(G,0,0,0,30,9.5,24),
B.cyl(V,0,0,13.6,0,11,{t:[T(0)[0],T(1)[1]],dir:[0,-1,0]}),
B.box(V,-34,-12,0,3.4,-4,4,{t:T(2),dir:[1,0,0]}),B.box(A2,-31,-13.2,3.4,3.8,-5,5,{t:T(2,.6,1),mat:1}),
B.box(V,12.5,17.5,0,3.2,-6,6,{t:T(2,.3,1),dir:[1,0,0],r:.4}),
B.cyl(A,0,0,14.6,6.6,9.8,{t:T(3),mat:1}),B.cyl(X,0,0,13.2,5,10.4,{t:T(3)}),
B.box(A2,5.5,12,3.4,3.75,-6.5,6.5,{t:T(3,.5,1),mat:1}),
B.ell(A,0,9.7,0,12,3.6,12,{t:T(4,.2,1),mat:2}),B.ell(X,0,9.7,0,11.76,3.36,11.76,{t:T(4,.2,1),dir:[0,1,0]})];
for(let i=0;i<12;i++){const a=i*30+15;pr.push(B.rroom(A2,12.9*Math.sin(a*D),12.9*Math.cos(a*D),9.75,10.45,0.22,3.0,a,{flat:1,t:T(4,0,.4),mat:1}));}
L.push({pb:T.bounds,id:'temppeliaukio',n:'Temppeliaukio Church',es:'Temppeliaukion kirkko',place:'Töölö, Helsinki, Finland',date:'Competition 1961 · built 1968–69',
fam:'mod',strat:'pit',rock:'#9b9792',block:[-34,30,-2.5,15,-26,26],cut:'half',az:-60,el:30,prims:pr,
by:'Timo and Tuomo Suomalainen',
phases:[{n:'Quarrying from above',d:'The hall is drilled and blasted downward into a granite outcrop in the middle of a city square.'},
{n:'Floor at street level',d:'Excavation stops where the church can be entered straight from the street. The drill marks are left.'},
{n:'Entrance and parish rooms',d:'A low passage is cut in from the street; parish rooms line the edge of the outcrop.'},
{n:'Wall of quarried stone',d:'The rubble taken out is stacked on the rim of the rock.'},
{n:'Beams and copper dome',d:'Radial concrete beams carry a shallow dome lined with copper strip; daylight enters all round it.'}],
slices:[{n:'Plan',axis:'y',at:1.6},{n:'Section through the entrance',axis:'z',at:0},{n:'Cross section',axis:'x',at:0},{n:'Plan at the skylight ring',axis:'y',at:10.1}],
labels:[{t:'church hall',p:[0,1,0]},{t:'entrance',p:[-22,1,0]},{t:'sacristy',p:[15,1,0]}],
facts:[['Dome','24 m in diameter'],['Height','13 m at the centre'],['Copper','22 km of strip on the dome'],['Skylights','180, between the beams'],['Walls','Unworked rock, drill marks left']],
desc:'The competition asked that as much as possible of the rock outcrop be preserved, so the Suomalainen brothers put the church inside it. The hall was quarried out of the granite and its walls left as they came, drill marks included, with the excavated stone stacked on the rim. A shallow copper-lined dome on radial concrete beams appears to hover over a ring of light.',
seq:'documented',seqNote:'Construction order from published accounts; the two quarrying phases are a schematic division.',
credit:'Architects: Timo and Tuomo Suomalainen. Figures after Docomomo Finland and the Temppeliaukio parish. Model drawn for this catalogue; schematic.'});})();

/* 19 — THE TRUFFLE ----------------------------------------------------------------------------- */
(function(){const T=mkT([2,2,2.5,2,2,4,1.5]);
const hay=(op,o,e)=>[B.box(op,-2.5+e,2.3-e,-0.7+e,1.7,-1.5+e,1.4-e,o),B.box(op,-2.5+e,0.4,1.6,2.5-e,-1.3+e,1.0-e,o),B.box(op,0.3,2.3-e,1.6,2.1-e,-1.0+e,1.2-e,o)];
const pr=[B.box(G,-9,9,-2.4,0,-7.5,7.5),
B.box(V,-3.9,3.9,-0.9,0.4,-2.9,2.9,{t:T(0,0,.5),dir:[0,-1,0],r:.3}),
B.ell(G,-5.3,0.9,0,1.9,2.6,4.6,{t:T(0,.3,1)}),B.ell(G,5.3,0.9,0,1.9,2.6,4.6,{t:T(0,.3,1)}),B.ell(G,0,0.9,-4.3,5.6,2.6,1.8,{t:T(0,.3,1)}),B.ell(G,0,0.9,4.3,5.6,2.6,1.8,{t:T(0,.3,1)}),
...hay(A,{t:T(1),mat:2},0),
B.ell(A,0,1.0,0,3.7,2.55,2.75,{t:T(2),mat:1}),B.box(A,-3.3,3.3,-0.9,1.2,-2.4,2.4,{t:T(2,0,.6),mat:1,r:.9}),
B.box(V,-7.4,7.4,0,5.5,-6.3,6.3,{t:T(3),dir:[0,-1,0],r:1.2}),
B.box(X,2.95,9,-1,5,-7.5,7.5,{t:T(4,0,.5),dir:[0,-1,0]}),B.box(X,-9,-3.25,-1,5,-7.5,7.5,{t:T(4,.4,.9),dir:[0,-1,0]}),
...hay(X,{t:T(5),dir:[-1,0,0]},0.02),
B.box(X,-3.4,-2.3,-0.7,1.3,-0.45,0.45,{t:T(6,0,.4),dir:[1,0,0]}),
B.box(A2,2.88,2.94,-0.7,1.7,-1.5,1.4,{t:T(6,.3,1),mat:2}),B.box(A2,2.88,2.94,1.6,2.1,-1.0,1.2,{t:T(6,.3,1),mat:2})];
L.push({pb:T.bounds,id:'truffle',n:'The Truffle',es:'La Trufa',place:'Costa da Morte, Galicia, Spain',date:'2006–2010',
fam:'mod',strat:'cast',rock:'#8f7d60',block:[-9,9,-2.4,5.2,-7.5,7.5],cut:'half',az:-25,el:30,prims:pr,
by:'Ensamble Studio (Antón García-Abril)',
phases:[{n:'Hole and bank',d:'A hole is dug and the topsoil banked up around it: an earth mould with no mechanical consistency.'},
{n:'Hay bales',d:'Bales are stacked inside to occupy the future room.'},
{n:'Mass concrete',d:'Concrete is poured between the earth and the hay.'},
{n:'Exhumation',d:'After some time the earth is taken away and an amorphous stone appears.'},
{n:'Quarry cuts',d:'Quarry machinery slices the mass and the compressed hay is revealed.'},
{n:'Paulina',d:'A calf eats 50 m³ of hay over a year, and leaves as a 300 kg adult.'},
{n:'Door and glass',d:'What remains is a 25 m² room with a window on the Atlantic.'}],
slices:[{n:'Plan',axis:'y',at:0.6},{n:'Long section',axis:'z',at:0},{n:'Cross section',axis:'x',at:-1},{n:'Section through the upper bunk',axis:'y',at:2.0}],
labels:[{t:'room',p:[0,0.6,0]},{t:'window',p:[3.7,0.6,0]},{t:'door',p:[-4.1,0.6,0]}],
facts:[['Interior','25 m²'],['Hay eaten','50 m³ in about a year'],['Formwork','Earth outside, hay inside'],['Excavator','Paulina, a calf'],['Material','Mass concrete']],
desc:'The Truffle inverts the cave: it is a stone that was manufactured in order to be hollowed. Ensamble Studio banked earth round a hole, filled it with hay bales and poured mass concrete between the two. Unearthed and sliced with quarry machinery, the block was emptied by a calf, Paulina, who ate the fifty cubic metres of hay in a year.',
seq:'documented',seqNote:'Sequence as published by the architects.',
credit:'Architects: Ensamble Studio, with Ricardo Sanz and Javier Cuesta. Process and figures after the architects\' description (Arquitectura Viva, Dezeen). Model drawn for this catalogue; schematic.'});})();

/* 20 — CA'N TERRA ------------------------------------------------------------------------------ */
(function(){const T=mkT([3,3,3,1.5,2.5,2.5]);
const pr=[B.box(G,-16,17,-3.6,0,-7,24),B.box(G,-16,17,0,7.2,0,24),B.slope(G,-16,17,0,7.2,24,8.6,8),B.slope(G,-16,17,-5,0,0.6,7.3,8),
B.box(V,-11,9,0,10,-7,0.1,{t:T(0,0,.4)}),
B.box(V,-10,-1.5,0,5.2,-0.2,9,{t:T(0,.3,1),dir:[0,-0.5,1]}),
B.box(V,-1.6,8,-1.2,5.8,1.5,12.5,{t:T(1,0,.6),dir:[0,-0.6,1]}),B.box(V,2,6,0.6,4.2,-0.2,1.7,{t:T(1,.5,.8)}),
B.box(V,8,14,-0.4,4.4,3.5,9.5,{t:T(1,.5,1),dir:[1,-0.5,0]}),
B.box(V,-7,3.5,-2.0,4.6,8.9,19.5,{t:T(2,0,.6),dir:[0,-0.6,1]}),
B.box(V,3.4,11,-2.0,3.6,12.4,18,{t:T(2,.5,1),dir:[1,-0.5,0]}),
B.box(K,-2.5,-0.6,-3,8,7.0,9.6),B.box(K,3.1,5.3,-3,8,11.0,13.4),
B.box(K,-10,-8.2,0,1.6,5,9),B.box(K,-10,-6.4,0,0.8,2.4,5),B.box(K,-7,-5,-2,-0.4,15,19.5),B.box(K,-7,-3,-2,-1.2,17.4,19.5),B.box(K,6.2,8,-1.2,0.8,9.5,12.5),B.box(K,8,11,-2,-0.8,15.6,18),
B.box(K,-6,-1.5,3.6,5.2,2.6,6),B.box(K,0,5,4.4,5.8,7,12.5),B.box(K,-3,3.5,3.4,4.6,14,19.5),
B.box(A,-10,-1.5,0,5.2,-0.35,0.05,{t:T(3,0,.7),mat:1}),B.box(X,-6.4,-5.2,0,2.2,-0.6,0.3,{t:T(3,0,.2)}),
B.box(X,-10.05,-1.45,0,5.3,-0.5,0.2,{t:T(4,0,.25),dir:[0,-1,0]}),
B.cyl(X,-5.2,17.2,0.95,3.3,9.5,{t:T(4,.15,.5),dir:[0,-1,0]}),B.cyl(X,9,15.6,0.95,3.4,9.5,{t:T(4,.4,.75),dir:[0,-1,0]}),B.cyl(X,12,7.2,0.95,4.2,9.5,{t:T(4,.65,1),dir:[0,-1,0]}),
B.box(X,1.6,6.6,-2.05,-1.15,3.2,6.6,{t:T(5,0,.5),dir:[0,-1,0]}),
B.box(A2,-1.4,7.8,-1.2,-1.1,7.0,12.3,{t:T(5,.3,.7),mat:1}),B.box(A2,-9.8,-1.7,0,0.1,0.2,8.8,{t:T(5,.4,.8),mat:1}),
B.box(A2,-1.55,-1.5,-1.2,3.2,9.8,12.4,{t:T(5,.7,1),mat:2}),B.box(A2,3.5,3.55,-2,3.0,13.6,17.8,{t:T(5,.75,1),mat:2})];
L.push({pb:T.bounds,id:'can-terra',n:"Ca'n Terra",es:'House of the earth',place:'Near Maó (Mahón), Menorca, Spain',date:'Quarry 1930s · house 2018–2020',
fam:'mod',strat:'slope',rock:'#dccca6',block:[-16,17,-3.6,9.8,-7,24],cut:'plan',cutH:2.6,az:-35,el:36,prims:pr,
by:'Ensamble Studio (Antón García-Abril, Débora Mesa)',
phases:[{n:'Quarry: first benches',d:'Marés sandstone is sawn out block by block; the void is the negative of the stone sold.'},
{n:'Quarry: second halls',d:'Extraction advances inward and downward in orthogonal steps, leaving piers.'},
{n:'Quarry: deepest halls',d:'The last chambers, at a lower floor level.'},
{n:'Ammunition store',d:'During the Civil War the army closes the mouth and uses the quarry as an ammunition dump. Then it is abandoned.'},
{n:'Scan and three skylights',d:'The found space is laser-scanned. Three openings are cut in the darkest corners for air and light.'},
{n:'Pool, floors and curtains',d:'A pool hewn in the stone, concrete floors, a hearth; translucent curtains for privacy.'}],
slices:[{n:'Plan',axis:'y',at:1.2},{n:'Section through the skylight',axis:'x',at:-5.2},{n:'Section',axis:'x',at:4.2},{n:'Cross section',axis:'z',at:16}],
labels:[{t:'hall',p:[-5.8,1,4.5]},{t:'hall',p:[3.2,1,7]},{t:'lower hall',p:[-1.8,1,14.5]},{t:'gallery',p:[11,1,6.4]},{t:'pool',p:[4.1,1,4.9]},{t:'skylight',p:[-5.2,1,17.2]}],
facts:[['Area','About 1,000 m²'],['Stone','Marés (Menorcan sandstone)'],['New cuts','3 skylights'],['Survey','Laser scan of the found space'],['Lives','Quarry, arsenal, ruin, house']],
desc:'Ca\'n Terra was excavated by quarrymen who were not making a room: its shape is what was left when the stone was sold. Ensamble Studio scanned the abandoned cavern with millions of laser points and then did very little, cutting three skylights into its darkest corners, cleaning the surfaces and adding floors, a pool and curtains. The process of design is inverted: the space comes first.',
seq:'schematic',seqNote:'The four lives of the space follow the architects\' account. The layout of halls and piers is illustrative, not the scanned geometry.',
credit:'Architects: Ensamble Studio. History and interventions after the architects\' description (Domus, Arquitectura Viva, ArchDaily). Model drawn for this catalogue; illustrative layout.'});})();

/* 21 — HOUSE & RESTAURANT, UBE ----------------------------------------------------------------- */
(function(){const T=mkT([3,3,3.5,2,1.5]);
const H=[[-10,4.2],[-6.6,7.6],[-6.2,3.3],[-2.6,6.1],[0.9,8.6],[1.4,4.1],[5,6.6],[8.6,8.5],[8.7,4.2],
[-8,-4.6],[-7.6,-8.4],[-4.1,-6.5],[-0.6,-4.2],[0,-8.5],[3.5,-6.1],[7,-4.1],[7.5,-8.4],[10.6,-6.2],[0,-0.4],[-2.9,1.2]];
const pr=[B.box(G,-17,17,-5.6,0,-12.5,12.5)];
H.forEach((h,i)=>{const t0=i/H.length*0.8;pr.push(B.cyl(V,h[0],h[1],0.42,-3.3,0.05,{top:4.4+((i*37)%5)*0.25,t:T(0,t0,t0+0.2),dir:[0,-1,0]}));});
H.forEach((h,i)=>{const t0=i/H.length*0.6;pr.push(B.cyl(A,h[0],h[1],0.42,-3.3,0.05,{top:4.4+((i*37)%5)*0.25,t:T(1,t0,t0+0.3),mat:1}));});
pr.push(B.box(A,-12,10.6,-0.5,0.05,2.2,10.4,{t:T(1,.6,1),mat:1,r:.2}),B.box(A,-10,12.4,-0.5,0.05,-10.4,-2.6,{t:T(1,.6,1),mat:1,r:.2}),B.box(A,-4.4,1.8,-0.5,0.05,-2.8,2.4,{t:T(1,.6,1),mat:1,r:.2}),
B.box(V,-13.6,13.6,-3.3,0.6,-11.6,11.6,{t:T(2),dir:[0.3,-0.6,1],r:1.0}),
B.tun(V,[17.5,0.1,0.2],[12.8,-3.3,0.2],2.6,4.5,{flat:1,t:T(2,0,.4)}),
B.box(X,-9.4,-5.2,-0.7,0.4,-1.9,1.6,{t:T(3,0,.5),dir:[0,-1,0],r:.5}),B.box(X,3.0,8.4,-0.7,0.4,-1.9,1.9,{t:T(3,.25,.75),dir:[0,-1,0],r:.5}),B.box(X,1.6,5.6,-0.7,0.4,-10.2,-7.2,{t:T(3,.5,1),dir:[0,-1,0],r:.5}),
B.box(A2,-9.3,-5.3,-3.3,-0.5,1.9,1.96,{t:T(4,0,.6),mat:2}),B.box(A2,3.2,8.2,-3.3,-0.5,2.1,2.16,{t:T(4,.2,.8),mat:2}),B.box(A2,3.2,8.2,-3.3,-0.5,-2.36,-2.3,{t:T(4,.3,.9),mat:2}),B.box(A2,-5.0,-4.94,-3.3,-0.5,-1.8,1.5,{t:T(4,.4,1),mat:2}));
L.push({pb:T.bounds,id:'ishigami',n:'House & Restaurant',es:'',place:'Ube, Yamaguchi, Japan',date:'2013–2022',
fam:'mod',strat:'cast',rock:'#9a7a56',block:[-17,17,-5.6,2.4,-12.5,12.5],cut:'half',az:25,el:34,prims:pr,
by:'Junya Ishigami + Associates',
phases:[{n:'Holes',d:'A landscape of holes about three metres deep is dug in the clay of the site, one by one.'},
{n:'Concrete',d:'Concrete is poured into the holes and across the ground that connects them. The earth is the formwork.'},
{n:'Excavation',d:'The soil around the set concrete is dug away, slowly, like an archaeological dig. The structure appears.'},
{n:'Courtyards',d:'Three courts separate the restaurant from the house and bring light down.'},
{n:'Glass',d:'Each pane is cut to the shape the excavation actually produced. The mud is left on the concrete.'}],
slices:[{n:'Plan',axis:'y',at:-2.2},{n:'Long section',axis:'z',at:4.2},{n:'Cross section',axis:'x',at:0.2},{n:'Plan at ground level',axis:'y',at:-0.25}],
labels:[{t:'restaurant',p:[-2,-2,6.6]},{t:'house',p:[2,-2,-6.4]},{t:'court',p:[-7.3,-2,-0.2]},{t:'court',p:[5.7,-2,0]},{t:'entry',p:[14,-2,0.2]}],
facts:[['Floor area','270 m²'],['Site','About 1,000 m²'],['Holes','About 3 m deep'],['Finish','Soil left on the concrete'],['Client','A chef, for house and restaurant']],
desc:'Ishigami digs twice. First a field of holes is excavated and filled with concrete, the clay acting as mould. Then the earth between is removed and the building is what remains: a concrete cave whose columns are the casts of the holes. Its form was not fully known until it was uncovered, so glass, rooms and furniture were fitted to what the dig revealed.',
seq:'documented',seqNote:'Sequence as published by the architect. Number and position of holes are illustrative.',
credit:'Architect: Junya Ishigami + Associates. Process and figures after the architect\'s description (Shinkenchiku / JT, ArchDaily, Dezeen). Model drawn for this catalogue; illustrative layout.'});})();

root.CAT=(root.CAT||[]).concat(L);
if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
