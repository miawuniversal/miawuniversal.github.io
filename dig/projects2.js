/* Catalogue data, part 2: sunken courtyards, rock-cut temples, monoliths, underground cities */
(function(root){
const SDF=root.SDF||require('./sdf.js');const {B,OP,mkT}=SDF;const {G,V,K,A,X,A2,KX}=OP;const D=SDF.D2R;
const L=[];

/* 11 — YAODONG · DIKENGYUAN --------------------------------------------------------------------- */
(function(){const T=mkT([3,2.5,2.5,3,2,2]);
const N=(x,z1,t)=>B.vz(V,x-1.15,x+1.15,-6.6,-3.3,5.6,z1,{t,R:1.0}),E=(z,x1,t)=>B.vx(V,4.4,x1,-6.6,-3.3,z-1.15,z+1.15,{t,dir:[1,0,0],R:1.0}),W=(z,x0,t)=>B.vx(V,x0,-4.4,-6.6,-3.3,z-1.15,z+1.15,{t,dir:[-1,0,0],R:1.0});
const pr=[B.box(G,-20,20,-10.5,0,-24,20),
B.box(V,-4.5,4.5,-6.6,0.6,-5.75,5.75,{t:T(0),dir:[0,-1,0]}),
// entrance: open ramp from the south, then a tunnel into the south-east corner of the court
B.tun(V,[3.1,0.1,-23],[3.1,-3.3,-14.2],1.8,4.6,{flat:1,t:T(1,0,.5)}),
B.tun(V,[3.1,-3.25,-14.4],[3.1,-6.6,-5.6],1.8,2.5,{t:T(1,.45,1),R:1.0}),
// north caves (bedrooms), dug first in the wall that faces the sun
N(0,12.4,T(2,0,.4)),N(-3.3,12.2,T(2,.3,.7)),N(3.3,12.3,T(2,.6,1)),
// east and west caves
E(3.75,17.5,T(3,0,.25)),E(-0.25,17.0,T(3,.15,.4)),E(-4.25,15.6,T(3,.3,.55)),
W(3.75,-12.0,T(3,.5,.7)),W(-0.25,-13.4,T(3,.65,.85)),W(-4.25,-10.2,T(3,.8,1)),
// partition between bedroom and grain store is left as earth; small caves on the south side
B.box(K,11.0,11.35,-6.6,-3.2,-1.5,1.0),B.box(X,11.0,11.4,-6.6,-4.7,-0.7,0.2),
B.vz(V,-3.4,-1.6,-6.6,-4.2,-8.6,-5.6,{t:T(4,0,.5),dir:[0,0,-1],R:1.0}),B.vz(V,-0.5,1.3,-6.6,-4.2,-8.3,-5.6,{t:T(4,.4,.9),dir:[0,0,-1],R:1.0}),
// parapet and the two seepage wells
B.box(A,-5.05,5.05,0,0.55,-6.3,6.3,{t:T(5,0,.4),mat:1}),B.box(X,-4.5,4.5,-0.1,0.8,-5.75,5.75,{t:T(5,0,.4)}),
B.cyl(X,0.2,1.6,0.45,-10.2,-6.5,{t:T(5,.2,.8),dir:[0,-1,0]}),B.cyl(X,0.2,-1.9,0.45,-10.2,-6.5,{t:T(5,.3,.9),dir:[0,-1,0]})];
L.push({pb:T.bounds,id:'yaodong',n:'Sunken-courtyard yaodong (dikengyuan)',es:'地坑院',place:'Sanmenxia, Henan · Loess Plateau, China',date:'Traditional',
fam:'ver',strat:'pit',rock:'#d6bc7c',block:[-20,20,-10.5,2.8,-24,20],cut:'half',az:35,el:36,prims:pr,
phases:[{n:'The pit',d:'On flat loess with no hillside to dig into, a rectangular court is excavated straight down.'},
{n:'Ramp and entrance tunnel',d:'An open ramp from the south turns into a tunnel and reaches a corner of the court.'},
{n:'North caves',d:'Three bedrooms are dug side by side in the wall that faces the sun.'},
{n:'East and west caves',d:'Long vaulted rooms are driven into both side walls: bedrooms, kitchen, grain store, cattle pens.'},
{n:'South caves',d:'Two short caves beside the entrance, one of them the toilet.'},
{n:'Parapet and seepage wells',d:'A low wall rings the rim; two wells in the court floor take the rain.'}],
slices:[{n:'Plan at cave level',axis:'y',at:-5.2},{n:'Section A · north–south',axis:'x',at:0},{n:'Section B · east–west',axis:'z',at:-0.25},{n:'Section through the entrance',axis:'x',at:3.1}],
labels:[{t:'court',p:[-1.6,-6,0]},{t:'bedroom',p:[0,-6,9.4]},{t:'bedroom',p:[-3.3,-6,10.6]},{t:'bedroom',p:[3.3,-6,10.6]},{t:'bedroom',p:[10,-6,3.75]},{t:'grain store',p:[14.2,-6,-0.25]},{t:'cattle pens',p:[10,-6,-4.25]},{t:'bedroom',p:[-8.4,-6,3.75]},{t:'kitchen',p:[-9,-6,-0.25]},{t:'toilet',p:[0.4,-6,-7.4]},{t:'down',p:[3.1,-6,-11]}],
facts:[['Court','About 9 × 11.5 m, read off the plan'],['Caves','Eleven, on all four sides'],['Longest cave','About 13 m'],['Entrance','Ramp and tunnel from the south'],['Drainage','Two seepage wells in the court']],
desc:'Where the Loess Plateau offers no slope to dig into, the slope is made: a pit is sunk in the level ground and vaulted caves are excavated horizontally in its four walls. Seen from above the fields continue almost unbroken. This example follows one of the eleven dwellings surveyed near Sanmenxia: three bedrooms to the north, long caves east and west, two small ones beside the entrance.',
seq:'documented',seqNote:'Pit first, then caves cut from its walls: the order every source gives. Room layout follows the published plan; depths and heights are typical values.',
credit:'Plan after J. Gao, "Sunken cave dwellings: seen from typological and anthropological perspectives", ISPRS Archives XLVI-M-1-2021, 241. General description after the University of Washington, "A Visual Sourcebook of Chinese Civilization". Model drawn for this catalogue.'});})();

/* 12 — ELEPHANTA, CAVE 1 ------------------------------------------------------------------------ */
(function(){const T=mkT([2,2,4,2.5,2.5,2.5,2]);
const pr=[B.box(G,-36,36,-2.5,0,-12,46),B.box(G,-36,36,0,10,0,46),B.slope(G,-36,36,0,10,46,17,12),B.slope(G,-36,36,-9,0,1,10.2,12),
B.box(V,-13,13,0,19,-12,0,{t:T(0)}),
B.box(V,-9,9,0,5.5,-0.2,6.1,{t:T(1)}),
B.box(V,-13.5,13.5,0,5.5,6,33,{t:T(2),dir:[0,-0.5,1]}),
B.box(K,-0.58,0.58,0,2.7,18.92,20.08,{rep:[4.5,6,4.5,6]}),
B.cyl(K,0,19.5,0.5,2.6,5.6,{rep:[4.5,6,4.5,6]}),
B.ell(K,0,4.55,19.5,0.78,0.36,0.78,{rep:[4.5,6,4.5,6]}),
B.box(K,-0.55,0.55,0,5.6,0.9,2.0,{rep:[4.5,4,1,1]}),
B.box(V,-13.5,13.5,0,5.5,32.9,36.6,{t:T(3,0,.45)}),
B.box(V,-3.6,3.6,0,7.3,36.5,39.7,{t:T(3,.4,.8)}),
B.ell(K,0,3.5,39.3,2.7,3.3,1.3),B.box(K,-3.0,3.0,0,1.0,38.3,39.7),
B.box(V,-12.6,-6.2,0,5.5,36.5,38.3,{t:T(3,.7,1)}),B.box(V,6.2,12.6,0,5.5,36.5,38.3,{t:T(3,.7,1)}),
B.box(V,19.8,36,0,20,10,29,{t:T(4,0,.55),dir:[-1,0,0]}),
B.box(V,13.4,19.9,0,5.5,12.5,26.5,{t:T(4,.5,1),dir:[-1,0,0]}),
B.box(K,13.9,15.0,0,5.6,18.95,20.05,{rep:[1,1,4.5,2]}),
B.cyl(K,26.5,19.5,2.6,0,0.7),
B.box(V,21.5,29.5,1.0,4.8,28.9,34.5,{t:T(4,.7,1)}),
B.box(V,-36,-19.8,0,20,12,27,{t:T(5,0,.55),dir:[1,0,0]}),
B.box(V,-19.9,-13.4,0,5.5,12.5,26.5,{t:T(5,.5,1),dir:[1,0,0]}),
B.box(K,-15.0,-13.9,0,5.6,18.95,20.05,{rep:[1,1,4.5,2]}),
B.box(V,-33,-26,0.8,4.4,26.9,31.5,{t:T(5,.7,1)}),
B.box(K,-12.3,-5.7,0,5.6,16.2,22.8),
B.box(X,-11.1,-6.9,0.9,4.9,17.4,21.6,{t:T(6,.3,1),dir:[0,-1,0]}),
B.box(X,-9.7,-8.3,0.9,3.8,15.9,23.1,{t:T(6,0,.4)}),B.box(X,-12.6,-5.4,0.9,3.8,18.8,20.2,{t:T(6,0,.4),dir:[1,0,0]}),
B.box(KX,-9.7,-8.3,0.9,1.5,18.8,20.2),B.cyl(KX,-9,19.5,0.42,1.5,2.5)];
L.push({pb:T.bounds,id:'elephanta',n:'Elephanta, Cave 1 (the Great Cave)',es:'Gharapuri',place:'Elephanta Island, Mumbai Harbour, India',date:'c. 535–550 CE (debated)',
fam:'mon',strat:'slope',rock:'#8d8884',block:[-36,36,-2.5,18,-12,46],cut:'plan',cutH:3.4,az:-30,el:36,prims:pr,
phases:[{n:'Façade and forecourt',d:'The basalt hillside is cut back to a vertical face on the north.'},
{n:'North portico',d:'The main entrance, small against the hall it hides.'},
{n:'Pillared hall',d:'The mandapa is quarried inward and downward, leaving the pillars standing as uncut rock.'},
{n:'Back aisle and Sadashiva',d:'The south wall is recessed around the great three-headed bust, left in the living rock.'},
{n:'East court and portico',d:'From inside the hall the carvers break out eastward and open the east court.'},
{n:'West court and portico',d:'The same toward the west: the hall is extended outward until it meets daylight.'},
{n:'Linga shrine',d:'A free-standing square cell with four doors is hollowed inside the hall.'}],
slices:[{n:'Plan',axis:'y',at:2.0},{n:'North–south section',axis:'x',at:0},{n:'East–west section',axis:'z',at:19.5},{n:'Section through the shrine',axis:'x',at:-9}],
labels:[{t:'north portico',p:[0,2,3]},{t:'mandapa',p:[4.5,2,15]},{t:'linga shrine',p:[-9,2,24.6]},{t:'Sadashiva',p:[0,2,37.3]},{t:'east court',p:[27,2,14]},{t:'west court',p:[-27.5,2,16]}],
facts:[['Depth','39 m, entrance to back wall'],['Main hall','27 m square, 6 rows of 6 columns'],['Sadashiva','About 7 m high'],['Rock','Basalt'],['Beams','About 16 ft above the floor']],
desc:'The Great Cave is a pillared hall hollowed from solid basalt and, unusually, entered from three directions: a portico to the north and open courts to east and west. Nothing is assembled. The columns with their cushion capitals, the free-standing linga shrine and the seven-metre Sadashiva on the south wall are all rock that the carvers chose not to remove.',
seq:'inferred',seqNote:'No construction record survives. The order follows general Indian rock-cut practice (ceiling first, front to back) visible in unfinished caves.',
credit:'Dimensions after the Archaeological Survey of India and UNESCO World Heritage description; layout follows the standard published plan (J. Fergusson and J. Burgess, "The Cave Temples of India", 1880). Model drawn for this catalogue; schematic.'});})();

/* 13 — KAILASA, ELLORA CAVE 16 ----------------------------------------------------------------- */
(function(){const T=mkT([3,3,3,2.5,2.5,2]);
const pit=(t)=>B.box(V,-23,23,0,40,0,82,{t,dir:[0,-1,0]});
const pr=[B.box(G,-34,34,-3,0,-12,96),B.box(G,-34,34,0,13,0,96),B.slope(G,-34,34,0,13,66,35,14),B.box(G,-34,34,13,35,66,96),B.slope(G,-34,34,-10,0,1,13.2,12),
B.box(V,-23,23,0,40,-12,0.1,{t:T(0,0,.35)}),
B.box(V,-23,23,0,40,0,82,{t:[T(0)[0]+0.03,T(2)[1]],dir:[0,-1,0]}),
// gateway screen and gopuram
B.box(K,-23,23,0,9.5,0,4.5),B.box(K,-7,7,0,14,-0.5,6.5),
// Nandi pavilion, pillars, elephants
B.box(K,-4.2,4.2,0,7.6,14,22.4),B.box(K,-3.6,3.6,7.6,13.2,14.6,21.8),B.box(K,-4.0,4.0,13.2,14.4,14.2,22.2),
B.box(K,8.2,9.8,0,2.2,17.2,18.8,{rep:[1,1,1,1]}),B.box(K,8.45,9.55,2.2,15.6,17.45,18.55),B.box(K,8.1,9.9,15.6,16.6,17.1,18.9),
B.box(K,-9.8,-8.2,0,2.2,17.2,18.8),B.box(K,-9.55,-8.45,2.2,15.6,17.45,18.55),B.box(K,-9.9,-8.1,15.6,16.6,17.1,18.9),
B.box(K,11.6,14.4,0,3.4,9.2,13.4,{r:.6}),B.box(K,-14.4,-11.6,0,3.4,9.2,13.4,{r:.6}),
// plinth, mandapa, vimana
B.box(K,-12.5,12.5,0,7.6,26,74),B.box(K,-10,10,7.6,14.2,29.5,52),B.box(K,-10.6,10.6,14.2,15.4,29,52.5),
B.box(K,-8.2,8.2,7.6,17.5,52,69),B.box(K,-6.8,6.8,17.5,21.5,53.6,67.4),B.box(K,-5.4,5.4,21.5,25,55,66),B.box(K,-4.0,4.0,25,28,56.4,64.6),
B.cyl(K,0,60.5,3.3,28,29.6),B.ell(K,0,29.6,60.5,3.2,3.0,3.2),
// subsidiary shrines on the plinth
B.box(K,9.2,12.2,7.6,12.6,55,58.6),B.box(K,-12.2,-9.2,7.6,12.6,55,58.6),B.box(K,8.6,11.8,7.6,12.4,68.4,72.4),B.box(K,-11.8,-8.6,7.6,12.4,68.4,72.4),B.box(K,-2,2,7.6,13,69.4,73.4),
// bridges
B.box(K,-1.8,1.8,6.6,7.9,6,14.4),B.box(K,-1.8,1.8,6.6,7.9,22,29.8),
// interiors
B.box(X,-2,2,0,5.2,-1,7,{t:T(3,0,.25)}),
B.box(X,-3,3,8.0,11.8,15.4,21,{t:T(3,.1,.4),dir:[0,-1,0]}),
B.box(X,-8.2,8.2,8.1,12.9,31.2,50.2,{t:T(3,.25,.85),dir:[0,-0.6,1]}),
B.box(KX,-0.65,0.65,8.1,12.9,40.05,41.35,{rep:[3.3,4,4.4,4]}),
B.box(X,-2.2,2.2,8.1,12.2,58.2,63,{t:T(3,.75,1)}),B.box(X,-1.1,1.1,8.1,11.2,50,58.4,{t:T(3,.7,.85)}),
B.box(X,-12,12,1.2,5.6,2.2,3.4,{t:T(3,.5,1),dir:[1,0,0]}),
// lateral galleries and Lankeshvara
B.box(V,22.8,27.6,0,4.8,36,86.6,{t:T(4,0,.4),dir:[1,0,0]}),B.box(V,-27.6,-22.8,0,4.8,36,86.6,{t:T(4,.2,.6),dir:[-1,0,0]}),B.box(V,-27.6,27.6,0,4.8,81.8,86.6,{t:T(4,.5,.9)}),
B.box(K,23.5,24.5,0,4.9,60.5,61.5,{rep:[1,1,5.4,9]}),B.box(K,-24.5,-23.5,0,4.9,60.5,61.5,{rep:[1,1,5.4,9]}),B.box(K,-0.5,0.5,0,4.9,82.5,83.5,{rep:[5.4,8,1,1]}),
B.box(V,22.8,33,8.6,13.6,26,50,{t:T(5,0,.6),dir:[1,0,0]}),B.box(K,26.3,27.3,8.6,13.7,37.5,38.5,{rep:[1,1,4.4,5]}),
B.box(V,-31,-22.8,5.5,10,20,36,{t:T(5,.4,1),dir:[-1,0,0]}),B.box(K,-25.6,-24.7,5.5,10.1,27.5,28.5,{rep:[1,1,4.2,3]})];
L.push({pb:T.bounds,id:'kailasa',n:'Kailasa Temple (Cave 16)',es:'Kailāśanātha',place:'Ellora, Maharashtra, India',date:'c. 756–773 CE, Rashtrakuta (Krishna I)',
fam:'mon',strat:'mono',rock:'#8a8480',block:[-34,34,-3,37,-12,96],cut:'quarter',az:-40,el:34,prims:pr,
phases:[{n:'Trenches from the summit',d:'Work starts on top of the scarp. The crown of the tower is the first thing to exist.'},
{n:'Quarrying down',d:'The floor of the excavation descends; roofs, pillars and the Nandi pavilion are released from above.'},
{n:'Court floor',d:'The pit reaches its base: a monolith stands in a court 82 × 46 m.'},
{n:'Hollowing the interiors',d:'Gate, Nandi shrine, sixteen-pillared hall and sanctum are cut out of the freed block.'},
{n:'Cloisters',d:'Galleries are driven sideways into the three walls of the pit.'},
{n:'Upper side caves',d:'Lankeshvara and the halls on the opposite flank are opened higher up.'}],
slices:[{n:'Plan at upper (temple) level',axis:'y',at:9.8},{n:'Plan at court level',axis:'y',at:2.4},{n:'Long section',axis:'x',at:0},{n:'Cross section · mandapa',axis:'z',at:41}],
labels:[{t:'gopuram',p:[0,9,3]},{t:'Nandi',p:[0,9,18.2]},{t:'mandapa',p:[4.9,9,36]},{t:'sanctum',p:[0,9,60.5]},{t:'Lankeshvara',p:[28.5,9,31]},{t:'court',p:[17.5,2,60],s:[1]},{t:'cloister',p:[25.2,2,48],s:[1]}],
facts:[['Court','82 × 46 m at the base'],['Height','32.6 m, court floor to top of tower'],['Rock removed','Commonly estimated at c. 200,000 t'],['Method','Top-down, without scaffolding'],['Rock','Deccan basalt, a single mass']],
desc:'The largest monolithic rock-cut temple in the world is not a cave at all but a building released from a hillside. The carvers began at the top of the basalt scarp and quarried downward, so that the tower was finished before its base existed and no scaffold was needed. Interiors were hollowed afterwards, then cloisters and side halls driven into the walls of the pit.',
seq:'documented',seqNote:'Top-down carving is the accepted reconstruction; the phase boundaries shown are schematic.',
credit:'Dimensions after the Archaeological Survey of India and UNESCO World Heritage description; layout after J. Fergusson and J. Burgess, "The Cave Temples of India" (1880). Model drawn for this catalogue; massing only, no sculpture.'});})();

/* 14 — BETE GIYORGIS, LALIBELA ----------------------------------------------------------------- */
(function(){const T=mkT([3,3,2,3,1.5]);
const arm=(op,a,b,y0,y1,o)=>[B.box(op,-a,a,y0,y1,-b,b,o),B.box(op,-b,b,y0,y1,-a,a,o)];
const pr=[B.box(G,-36,20,-16,0,-19,19),
B.box(V,-12.5,12.5,-12,0.6,-12.5,12.5,{t:[T(0)[0],T(1)[1]],dir:[0,-1,0]}),
...arm(K,6.9,3.7,-12,-11.5),...arm(K,6.6,3.4,-11.5,-11.1),...arm(K,6.3,3.1,-11.1,-10.7),
...arm(K,6,2.8,-10.7,-0.45),...arm(K,5.1,1.9,-0.45,-0.2),...arm(K,4.2,1.0,-0.2,0.05),
B.box(K,-6.12,6.12,-7.2,-6.9,-2.92,2.92),B.box(K,-2.92,2.92,-7.2,-6.9,-6.12,6.12),B.box(K,-6.12,6.12,-3.6,-3.3,-2.92,2.92),B.box(K,-2.92,2.92,-3.6,-3.3,-6.12,6.12),
B.tun(V,[-35,0.2,-9.2],[-19,-9.6,-9.2],1.7,13,{flat:1,t:T(2,0,.6)}),
B.tun(V,[-19.4,-9.6,-9.2],[-12.3,-11.9,-9.2],1.5,2.3,{t:T(2,.55,1),R:1.0}),
B.box(X,-5.0,5.0,-10.3,-3.9,-1.8,1.8,{t:T(3,.15,1),dir:[0,-1,0]}),B.box(X,-1.8,1.8,-10.3,-3.9,-5.0,5.0,{t:T(3,.15,1),dir:[0,-1,0]}),
B.box(X,-6.3,-4.9,-10.7,-8.3,-0.6,0.6,{t:T(3,0,.2),dir:[1,0,0]}),B.box(X,-0.55,0.55,-10.7,-8.5,-6.3,-4.9,{t:T(3,.05,.25)}),B.box(X,-0.55,0.55,-10.7,-8.5,4.9,6.3,{t:T(3,.05,.25),dir:[0,0,-1]}),
B.box(X,-6.3,-4.9,-6.3,-4.9,-0.33,0.33,{t:T(3,0,.2),dir:[1,0,0],rep:[1,1,1.25,3]}),B.box(X,4.9,6.3,-6.3,-4.9,-0.33,0.33,{t:T(3,0,.2),dir:[-1,0,0],rep:[1,1,1.25,3]}),
B.box(X,-0.33,0.33,-6.3,-4.9,-6.3,-4.9,{t:T(3,0,.2),rep:[1.25,3,1,1]}),B.box(X,-0.33,0.33,-6.3,-4.9,4.9,6.3,{t:T(3,0,.2),dir:[0,0,-1],rep:[1.25,3,1,1]}),
B.box(V,12.4,14.6,-12,-10.2,-3,-0.6,{t:T(4,0,.5),dir:[1,0,0],r:.3}),B.box(V,-3.5,-1.5,-11.6,-10.2,12.4,14.2,{t:T(4,.2,.7),r:.3}),B.box(V,4,6.4,-12,-10.4,-14.4,-12.4,{t:T(4,.4,.9),dir:[0,0,-1],r:.3}),
B.box(V,7.8,10.2,-12.9,-11.9,7.6,10.4,{t:T(4,.5,1),dir:[0,-1,0]})];
L.push({pb:T.bounds,id:'giyorgis',n:'Bete Giyorgis (Church of St George)',es:'ቤተ ጊዮርጊስ',place:'Lalibela, Amhara, Ethiopia',date:'Late 12th – early 13th c. (trad. King Lalibela)',
fam:'mon',strat:'mono',rock:'#b4705a',block:[-36,20,-16,3,-19,19],cut:'quarter',az:-135,el:36,prims:pr,
phases:[{n:'Tracing and trenching',d:'The perimeter is marked on the rock and a trench isolates a block; the cross on the roof is the first surface made.'},
{n:'Freeing the monolith',d:'The trench goes down some twelve metres around a cruciform mass on a stepped plinth.'},
{n:'Access trench and tunnel',d:'A long cut descends from the hillside and enters the pit by a tunnel.'},
{n:'Hollowing the church',d:'The interior is carved out through doors and windows, working downward.'},
{n:'Cells and pool',d:'Niches and tombs in the pit walls; a small baptismal pool in the floor.'}],
slices:[{n:'Plan at floor level',axis:'y',at:-9.2},{n:'Section east–west',axis:'z',at:0},{n:'Section through access trench',axis:'z',at:-9.2},{n:'Roof plan',axis:'y',at:-0.62}],
labels:[{t:'nave',p:[0,-9,0]},{t:'pit',p:[9.5,-9,-9.5]},{t:'tunnel',p:[-16,-9,-7.2]},{t:'trench',p:[-27,-9,-7.2]},{t:'pool',p:[9,-9,12]}],
facts:[['Plan','Greek cross, about 12 × 12 m'],['Height','About 12 m, roof flush with the rock'],['Pit','About 25 × 25 m'],['Rock','Red volcanic tuff / scoria'],['Access','Only by trench and tunnel']],
desc:'Bete Giyorgis is a building made entirely by removal. Workers traced its outline on the surface of the volcanic rock, cut a trench to isolate a block, and then carved that block inside and out from the top down. The church is a Greek cross whose roof, carved with nested crosses, sits flush with the ground. It can be reached only through a trench and a tunnel.',
seq:'documented',seqNote:'Top-down method described by the Metropolitan Museum and UNESCO; the timing of the access trench is inferred.',
credit:'Method after "The Rock-hewn Churches of Lalibela" (The Metropolitan Museum of Art, Heilbrunn Timeline) and UNESCO World Heritage description. Model drawn for this catalogue; approximate dimensions.'});})();

/* 15 — DERINKUYU ------------------------------------------------------------------------------- */
(function(){const T=mkT([3,2,3,3,3]);
const rm=(x0,x1,y0,h,z0,z1,t,d)=>B.box(V,x0,x1,y0,y0+h,z0,z1,{t,dir:d||[1,0,0],r:.55});
const tn=(p0,p1,t)=>B.tun(V,p0,p1,1.0,1.8,{t,R:1.0});
const hz=(a,b,t)=>B.tun(V,[a[0],-4,a[1]],[b[0],-4,b[1]],1.2,1.8,{t,R:1.0}),bx=(cx,cz,w,l,yaw,t)=>B.rroom(V,cx,cz,-4,-1.6,w,l,yaw,{flat:1,r:.95,t,dir:[0.3,0,1]}),rd=(cx,cz,r,t)=>B.cyl(V,cx,cz,r,-4,-1.3,{t,top:.72,dir:[0,-1,0]});
const disc=(c,yaw,t)=>B.raw(A2,2,c,[0.8,0.16,0.8],{yaw:yaw*D,pitch:Math.PI/2,t,mat:1,w:1});
const pr=[B.box(G,-19.5,19.5,-62,0,-16,16),B.ell(G,-4,0,3,18,2.0,14),
// upper level, after the plan: a winding passage from the south-west with chambers packed against it
tn([-19.4,0.6,-11.5],[-15,-4,-10],T(0,0,.12)),hz([-15,-10],[-9,-8],T(0,.1,.25)),hz([-9,-8],[-4,-3],T(0,.25,.4)),hz([-4,-3],[2,1.4],T(0,.4,.52)),hz([2,1.4],[7,6],T(0,.52,.66)),hz([7,6],[12,10],T(0,.66,.8)),
hz([2,1.4],[8,-4],T(0,.6,.75)),hz([8,-4],[12.5,-9],T(0,.75,.9)),
rd(-13,-5.6,2.3,T(0,.12,.3)),bx(-11.6,-12.2,3.6,4.0,20,T(0,.15,.35)),bx(-6,-11.4,3.4,3.8,-15,T(0,.25,.45)),rd(-7.6,-3.2,2.2,T(0,.3,.5)),bx(-1.6,-7.6,3.6,3.4,25,T(0,.38,.58)),rd(-3.6,2.9,2.1,T(0,.45,.62)),
rd(3,6.2,2.2,T(0,.55,.72)),bx(9.2,2.8,3.6,3.2,-20,T(0,.62,.8)),bx(8,10.8,3.4,3.8,10,T(0,.7,.88)),rd(14.4,7.2,2.3,T(0,.76,.94)),bx(13.4,12.9,3.2,3.0,30,T(0,.82,1)),
bx(4.6,-2.9,3.0,3.4,15,T(0,.62,.8)),rd(10.2,-6.9,2.1,T(0,.74,.92)),bx(14.6,-5,3.4,3.2,10,T(0,.8,.96)),bx(11,-12.4,3.6,3.2,-15,T(0,.86,1)),
// shaft
B.cyl(V,0,0,1.25,-61.5,0.6,{t:T(1),dir:[0,-1,0]}),B.cyl(A,0,0,1.8,0,0.9,{t:T(1,.8,1),mat:1}),B.cyl(X,0,0,1.25,-0.2,1.1,{t:T(1,.8,1)}),
// levels 3-5
tn([-3.6,-4,3.4],[10.5,-14.5,8.5],T(2,0,.15)),
rm(7,14,-14.5,2.3,2,9,T(2,.1,.3),[0,0,-1]),rm(2,6.2,-14.5,2.2,2.5,6.5,T(2,.25,.4),[-1,0,0]),rm(-9,-2.5,-14.5,2.4,-9,-3.5,T(2,.3,.5),[-1,0,0]),
tn([1.8,-14.5,4.5],[-3,-14.5,-4],T(2,.25,.35)),
tn([-8.5,-14.5,-6.5],[-13,-20.6,-1.5],T(2,.45,.6)),
rm(-16,-9,-20.6,2.4,-2.5,5,T(2,.55,.75),[0,0,1]),rm(-8.2,-3,-20.6,2.2,0.5,4.5,T(2,.65,.8)),rm(3,9,-20.6,2.3,-8,-3,T(2,.7,.85)),
tn([-3.2,-20.6,2.5],[3.4,-20.6,-4.5],T(2,.65,.75)),
tn([8.5,-20.6,-5.5],[13.5,-27.6,-1],T(2,.8,.9)),rm(9.5,17,-27.6,2.4,-2,5,T(2,.85,1),[0,0,1]),rm(3,8.8,-27.6,2.2,1,5.5,T(2,.9,1),[-1,0,0]),
// levels 6-7
tn([10,-27.6,4.6],[4.5,-34.8,9.5],T(3,0,.15)),
B.box(V,-7,6.5,-34.8,-31.8,6.5,15,{t:T(3,.1,.4),dir:[-1,0,0],r:.5}),B.box(K,-0.55,0.55,-34.8,-31.7,10.2,11.3,{rep:[4.4,3,1,1]}),
rm(-14.5,-8,-34.8,2.3,8,13,T(3,.35,.5),[-1,0,0]),tn([-6.8,-34.8,10.5],[-8.4,-34.8,10.5],T(3,.33,.4)),
tn([-12,-34.8,8.4],[-12,-42.6,0.5],T(3,.5,.65)),
rm(-16,-8.5,-42.6,2.4,-6,0.5,T(3,.6,.8),[0,0,-1]),rm(-7.8,-3,-42.6,2.2,-5.5,-1.5,T(3,.7,.85)),rm(3.2,10,-42.6,2.3,-6.5,-1,T(3,.75,.95)),
tn([-3.2,-42.6,-3.5],[3.4,-42.6,-3.5],T(3,.7,.8)),
// level 8 : cruciform church
B.tun(V,[9,-42.6,-5],[12.5,-53.6,2],1.1,1.9,{t:T(4,0,.3),R:1.0}),
B.vx(V,-9,11,-53.6,-50.4,0.6,3.4,{t:T(4,.25,.7),dir:[-1,0,0],R:1.0}),B.vz(V,3.2,6.2,-53.6,-50.4,-2.6,6.6,{t:T(4,.6,.9),R:1.0}),
rm(-15.5,-9.6,-53.6,2.3,-1,5,T(4,.75,1),[-1,0,0]),
disc([-15.6,-3.1,-10.4],70,T(0,.9,1)),disc([10.2,-13.6,9.2],-35,T(2,.3,.4)),disc([-12,-41.7,1.3],0,T(3,.7,.8))];
L.push({pb:T.bounds,id:'derinkuyu',n:'Derinkuyu underground city',es:'Malakopi · Elengubu',place:'Derinkuyu, Nevşehir, Cappadocia, Türkiye',date:'First phases uncertain; enlarged in the Byzantine era',
fam:'ver',strat:'down',rock:'#d6cab4',block:[-19.5,19.5,-62,3.5,-16,16],cut:'half',az:-25,el:26,prims:pr,
phases:[{n:'Upper level',d:'A passage winds in from the south-west and chambers are hollowed against it, so close that only thin walls of tuff remain.'},
{n:'The great shaft',d:'A 55 m shaft is sunk for air and water; everything below depends on it.'},
{n:'Middle levels',d:'Stores and living rooms, joined by steep tunnels that a rolling stone can seal.'},
{n:'Deeper levels',d:'A pillared hall and further rooms as the refuge grows in times of threat.'},
{n:'Lowest level',d:'A cruciform church at the bottom of the accessible city.'}],
slices:[{n:'Section through the shaft',axis:'z',at:0.3},{n:'Section',axis:'x',at:5.5},{n:'Plan · level 1',axis:'y',at:-2.8},{n:'Plan · lowest level',axis:'y',at:-52.3}],
labels:[{t:'entrance',p:[-16.4,-3,-12.6],s:[2]},{t:'passage',p:[-6.4,-3,-5.6],s:[2]},{t:'branch',p:[10.4,-3,-6.6],s:[2]},{t:'shaft',p:[0,-3,-2.2],s:[2]},{t:'church',p:[1,-52,2],s:[3]}],
facts:[['Depth','About 85 m in total'],['Levels','8 open; often cited as 18'],['Main shaft','55 m, used as a well'],['Capacity','Up to 20,000 with livestock'],['Shafts','More than 50 for ventilation']],
desc:'A city excavated downward in volcanic tuff, big enough to shelter thousands with their animals and food. Each floor could be closed from inside by a rolling stone door. Upper levels held stables, presses and living rooms; lower ones storage and, at the bottom, a cruciform church. A single 55-metre shaft served as ventilation and well.',
seq:'schematic',seqNote:'A representative fragment, not a survey. The upper level imitates the growth pattern of the plan shown beside it; it is not a tracing. Below it, depths, shaft and room types follow the sources, and the phases are not securely dated.',
credit:'Figures after published descriptions of the Derinkuyu underground city (Turkish Ministry of Culture and Tourism; UNESCO, Göreme National Park and the Rock Sites of Cappadocia). Model drawn for this catalogue; schematic.'});})();

/* 16 — KARLA, GREAT CHAITYA -------------------------------------------------------------------- */
(function(){const T=mkT([2.5,3,3,2.5,2]);
const pr=[B.box(G,-17,17,-2.5,0,-13,46),B.box(G,-17,17,0,19,0,46),B.slope(G,-17,17,0,19,46,26,12),B.slope(G,-17,17,-10,0,1,19.2,12),
B.box(V,-9.5,9.5,0,30,-13,0,{t:T(0,0,.7)}),B.box(K,-6.7,-5.3,0,13.5,-6.7,-5.3),B.box(K,-7.0,-5.0,13.5,15,-7.0,-5.0),
B.box(V,-7.6,7.6,0,15.6,-0.1,3.2,{t:T(0,.6,1)}),B.box(K,-0.6,0.6,0,6.6,0.2,1.2,{rep:[4.6,2,1,1]}),B.box(K,-7.6,7.6,6.6,7.9,0,1.4),
// screen wall kept between veranda and nave
B.box(K,-7.6,7.6,0,15.6,3.1,4.3),
B.vz(V,-3.9,3.9,0,14,4.2,34,{t:T(1),dir:[0,-0.75,1]}),
B.cyl(V,0,34,3.9,0,10.1,{t:T(2,0,.4)}),B.ell(V,0,10.1,34,3.9,3.9,3.9,{t:T(2,0,.4)}),
B.box(V,-6.9,6.9,0,5.3,4.2,34,{t:T(2,.3,.85)}),B.cyl(V,0,34,6.9,0,5.3,{t:T(2,.75,1)}),
B.box(K,-4.8,-3.95,0,5.4,18.55,19.45,{rep:[1,1,2.03,15]}),B.box(K,3.95,4.8,0,5.4,18.55,19.45,{rep:[1,1,2.03,15]}),
...[-70,-47,-23,0,23,47,70].map(a=>B.cyl(K,4.4*Math.sin(a*D),34+4.4*Math.cos(a*D),0.43,0,5.4)),
B.cyl(K,0,33.6,1.75,0,2.6),B.cyl(K,0,33.6,1.6,2.6,3.4),B.ell(K,0,3.4,33.6,1.6,1.7,1.6),B.box(K,-0.5,0.5,5.0,5.9,33.1,34.1),
B.cyl(A2,0,33.6,0.07,5.9,7.2,{t:T(4,.5,.8),mat:2}),B.cyl(A2,0,33.6,0.95,7.2,7.3,{t:T(4,.7,1),mat:2}),
B.vz(X,-3.3,3.3,6.6,13.0,2.9,4.5,{t:T(3,0,.5)}),
B.box(X,-1.3,1.3,0,3.6,2.9,4.5,{t:T(3,.3,.7)}),B.box(X,-6.3,-4.9,0,3.0,2.9,4.5,{t:T(3,.5,.9)}),B.box(X,4.9,6.3,0,3.0,2.9,4.5,{t:T(3,.5,.9)}),
B.raw(A,1,[0,11.9,19.0],[3.9,2.1,0.09],{w:3.9,rep:[1,1,1.45,21],t:T(4,0,.6),mat:2,dir:[0,0,1]}),
B.raw(X,1,[0,11.72,19.0],[3.72,2.3,15.6],{w:3.72,t:T(4,0,.6),dir:[0,0,1]})];
L.push({pb:T.bounds,id:'karla',n:'Great Chaitya, Karla (Cave 8)',es:'Kārlā chaitya-griha',place:'Karli, near Lonavala, Maharashtra, India',date:'c. 50–70 CE (to c. 120 CE)',
fam:'mon',strat:'slope',rock:'#8b8682',block:[-17,17,-2.5,27,-13,46],cut:'half',az:-35,el:30,prims:pr,
phases:[{n:'Forecourt and veranda',d:'The cliff is cut back, leaving a lion pillar standing in the court, and a porch is opened.'},
{n:'Nave',d:'The vault is driven in at ceiling height and benched downward: front to back, top to bottom.'},
{n:'Apse and aisles',d:'The semicircular end is rounded, then the low aisles; pillars and stupa are left as uncut rock.'},
{n:'Great window and doors',d:'The horseshoe window and three doors are pierced through the screen of rock.'},
{n:'Timber ribs and umbrella',d:'Teak ribs are fitted to the stone vault and a wooden umbrella set over the stupa.'}],
slices:[{n:'Plan',axis:'y',at:2.0},{n:'Long section',axis:'x',at:0},{n:'Cross section',axis:'z',at:18.6},{n:'Section through the façade',axis:'z',at:3.7}],
labels:[{t:'nave',p:[0,2,17]},{t:'aisle',p:[5.9,2,17]},{t:'stupa',p:[0,2,30.4]},{t:'veranda',p:[0,2,1.6]},{t:'lion pillar',p:[-6,2,-8.8]}],
facts:[['Interior','37.87 m deep × 13.87 m wide'],['Height','14.02 m to the apex'],['Nave','7.8 m between the pillar rows'],['Pillars','15 a side, 7 round the apse'],['Ribs','Original teak, still in place']],
desc:'The largest rock-cut chaitya hall in India reproduces a timber building in stone, down to roof ribs that carry nothing. Its nave is an apsidal vault with a stupa at the end, flanked by low aisles behind rows of pillars. The teak ribs fixed to the vault and the wooden umbrella over the stupa are original, almost two thousand years old.',
seq:'inferred',seqNote:'No record survives. The order follows what unfinished Indian caves show: ceiling first, working inward and downward.',
credit:'Dimensions after the Archaeological Survey of India and J. Fergusson and J. Burgess, "The Cave Temples of India" (1880). Model drawn for this catalogue; schematic.'});})();

/* 17 — LONGYOU CAVES --------------------------------------------------------------------------- */
(function(){const T=mkT([2,3,3,3,1.5]);const th=24*D;const dn=[0,-Math.cos(th),-Math.sin(th)*0+0];
const pr=[B.box(G,-22,22,-30,0,-9,38),B.ell(G,0,0,14,26,3.2,24),
B.box(V,-6,6,-4.5,2,-3.5,3.5,{t:T(0),dir:[0,-1,0]}),
B.box(V,-15,15,-25,-2,0,31,{t:[T(1)[0],T(3)[1]],dir:[0,-0.914,-0.407]}),
// rock left above the inclined ceiling
B.slope(K,-16,16,2.6,-0.2,34,-14.2,-9),
// stepped descent from the mouth
B.box(K,-15,15,-8.5,-4.5,0,3.6),B.box(K,-15,15,-12.5,-8.5,0,6.2),B.box(K,-15,15,-16.5,-12.5,0,8.8),B.box(K,-15,15,-20.5,-16.5,0,11.2),B.box(K,-15,15,-25,-20.5,0,13.6),
// fish-tail pillars
B.rroom(K,-6.5,17,-25,0,1.7,4.4,18,{flat:1,r:.5}),B.rroom(K,5.5,19.5,-25,0,1.7,4.6,-14,{flat:1,r:.5}),B.rroom(K,-1.5,26,-25,0,1.6,3.6,8,{flat:1,r:.5}),
B.box(V,14.9,17.5,-25,-21,20,26,{t:T(4),dir:[1,0,0],r:.3})];
pr[4]=B.raw(K,0,[0,-2.2,18.6],[16,5.4,18.5],{pitch:th});
L.push({pb:T.bounds,id:'longyou',n:'Longyou Caves (a single chamber)',es:'龙游石窟',place:'Shiyan Beicun, Longyou, Zhejiang, China',date:'Unknown; pottery of 206 BCE – 23 CE found in the silt',
fam:'mon',strat:'down',rock:'#a59a8d',block:[-22,22,-30,4,-9,38],cut:'half',az:60,el:28,prims:pr,
phases:[{n:'The mouth',d:'A rectangular opening is sunk from the surface of the hill.'},
{n:'First inclined layers',d:'Stone is taken out in parallel bands under a roof that follows the dip of the bedding.'},
{n:'Deepening',d:'The floor steps down from the mouth; pillars are left standing where the span grows.'},
{n:'Full depth',d:'The chamber reaches its flat floor far below the mouth.'},
{n:'Side recess',d:'A small chamber at floor level. Thin walls separate neighbouring caves without ever breaking through.'}],
slices:[{n:'Long section',axis:'x',at:9.5},{n:'Section through a pillar',axis:'x',at:-6.2},{n:'Plan near the floor',axis:'y',at:-23},{n:'Cross section',axis:'z',at:20}],
labels:[{t:'pillar',p:[-6.5,-23,17],s:[2]},{t:'pillar',p:[5.5,-23,19.5],s:[2]},{t:'pillar',p:[-1.5,-23,26],s:[2]},{t:'stair',p:[0,-23,5],s:[2]}],
facts:[['Floor area','Over 1,000 m² per cave'],['Height','Up to 30 m'],['Known caves','24 on Fenghuang Hill; more nearby'],['Surface','Parallel chisel bands c. 60 cm wide'],['Rock','Siltstone; discovered 1992']],
desc:'Found in 1992 when villagers pumped out their ponds, the Longyou caves are among the largest hand-cut chambers known and appear in no historical record. Each has four vertical walls, a roof inclined with the bedding and a few massive pillars. Every surface is dressed in the same parallel chisel bands. Who cut them, when and why remain open questions.',
seq:'inferred',seqNote:'Purpose and method are unknown. Extraction in inclined layers from the mouth downward is the reading suggested by the tool-mark bands; dimensions are typical, not those of one cave.',
credit:'Figures after published engineering-geology studies of the caves (Li Lihui, Yang Zhifa and colleagues, Chinese Academy of Sciences). Model drawn for this catalogue; schematic.'});})();

root.CAT=(root.CAT||[]).concat(L);
if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
