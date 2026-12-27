/* Catalogue data, part 4: Ajanta Cave 1 and the bell caves of Bet Guvrin */
(function(root){
const SDF=root.SDF||require('./sdf.js');const {B,OP,mkT}=SDF;const {G,V,K,A,X,A2,KX}=OP;
const L=[];

/* AJANTA, CAVE 1 ------------------------------------------------------------------------------- */
(function(){const T=mkT([2,2,4,3,2.5]);
const pr=[B.box(G,-22,22,-2.5,0,-9,38),B.box(G,-22,22,0,9,0,38),B.slope(G,-22,22,0,9,38,15,12),B.slope(G,-22,22,-8,0,1,9.2,10),
// scarp and forecourt, with a cell at each end
B.box(V,-11.5,11.5,0,16,-9,0.1,{t:T(0,0,.8)}),
B.box(V,11.4,14.2,0,2.4,-5.6,-3.0,{t:T(0,.7,1),dir:[1,0,0]}),B.box(V,-14.2,-11.4,0,2.4,-5.6,-3.0,{t:T(0,.7,1),dir:[-1,0,0]}),
// verandah with six pillars, and its end cells
B.box(V,-9.8,9.8,0,4.1,0,2.9,{t:T(1,0,.7)}),B.box(K,-0.42,0.42,0,4.2,0.25,1.05,{rep:[3.1,6,1,1]}),
B.box(V,9.7,12.4,0,2.4,0.3,2.6,{t:T(1,.6,1),dir:[1,0,0]}),B.box(V,-12.4,-9.7,0,2.4,0.3,2.6,{t:T(1,.6,1),dir:[-1,0,0]}),
// three doors and two windows through the front wall
B.box(V,-0.95,0.95,0,2.9,2.8,4.1,{t:T(2,0,.08)}),B.box(V,5.3,6.5,0,2.2,2.8,4.1,{t:T(2,.04,.1)}),B.box(V,-6.5,-5.3,0,2.2,2.8,4.1,{t:T(2,.04,.1)}),
B.box(V,2.6,3.6,1.1,2.3,2.8,4.1,{t:T(2,.06,.12)}),B.box(V,-3.6,-2.6,1.1,2.3,2.8,4.1,{t:T(2,.06,.12)}),
// the hall, taken out from the ceiling down and from front to back; twenty pillars left standing in a square
B.box(V,-9.75,9.75,0,4.3,4,23.5,{t:T(2,.08,1),dir:[0,-0.5,1]}),
B.box(K,-0.5,0.5,0,4.4,5.75,6.75,{rep:[3,6,1,1]}),B.box(K,-0.5,0.5,0,4.4,20.75,21.75,{rep:[3,6,1,1]}),
B.box(K,-8.0,-7.0,0,4.4,13.25,14.25,{rep:[1,1,3,4]}),B.box(K,7.0,8.0,0,4.4,13.25,14.25,{rep:[1,1,3,4]}),
// fourteen cells: five in each side wall, four in the back wall
B.box(V,9.7,12.7,0,2.4,12.6,14.9,{rep:[1,1,3.7,5],t:T(3,0,.45),dir:[1,0,0]}),B.box(V,-12.7,-9.7,0,2.4,12.6,14.9,{rep:[1,1,3.7,5],t:T(3,.3,.75),dir:[-1,0,0]}),
B.box(V,5.45,7.75,0,2.4,23.4,26.4,{rep:[3.3,2,1,1],t:T(3,.6,1)}),B.box(V,-7.75,-5.45,0,2.4,23.4,26.4,{rep:[3.3,2,1,1],t:T(3,.7,1)}),
// antechamber with two pillars, shrine and the seated Buddha left in the rock
B.box(V,-3.1,3.1,0,3.7,23.4,26.7,{t:T(4,0,.4)}),B.box(K,-0.4,0.4,0,3.8,23.5,24.3,{rep:[3.0,2,1,1]}),
B.box(V,-0.9,0.9,0,2.6,26.6,27.6,{t:T(4,.35,.5)}),B.box(V,-2.7,2.7,0,3.5,27.5,32.2,{t:T(4,.45,1)}),
B.box(K,-1.5,1.5,0,1.0,30.6,32.2),B.ell(K,0,2.0,31.5,1.1,1.5,0.8)];
L.push({pb:T.bounds,id:'ajanta',n:'Ajanta, Cave 1 (vihara)',es:'Ajaṇṭā',place:'Ajanta, Maharashtra, India',date:'c. 460–480 CE, Vakataka',
fam:'mon',strat:'slope',rock:'#8d8884',block:[-22,22,-2.5,16,-9,38],cut:'plan',cutH:2.6,az:-32,el:36,prims:pr,
phases:[{n:'Scarp and forecourt',d:'The basalt cliff above the Waghora is cut back to a vertical face, with a small court in front.'},
{n:'Verandah',d:'A pillared porch across the whole front, a cell at each end.'},
{n:'The hall',d:'Entered by three doors and quarried from the ceiling down, leaving a square of twenty pillars.'},
{n:'Cells',d:'Fourteen monks\u2019 cells are opened off the hall: five on each side and four at the back.'},
{n:'Antechamber and shrine',d:'On the axis, a vestibule and a shrine with the Buddha carved from the back wall.'}],
slices:[{n:'Plan',axis:'y',at:1.5},{n:'Long section',axis:'x',at:0},{n:'Cross section · hall',axis:'z',at:13.75},{n:'Cross section · cells',axis:'x',at:11.2}],
labels:[{t:'forecourt',p:[0,1,-5]},{t:'verandah',p:[4.6,1,1.6]},{t:'hall',p:[0,1,13.75]},{t:'cells',p:[11.2,1,17.4]},{t:'cells',p:[-11.2,1,10]},{t:'antechamber',p:[0,1,25]},{t:'shrine',p:[0,1,29.2]}],
facts:[['Type','Vihara: a monastery with a shrine'],['Hall','About 19.5 m square'],['Pillars','Twenty, in a square round the hall'],['Cells','Fourteen off the hall, more off the court'],['Rock','Deccan basalt']],
desc:'A monastery cut into the cliff of a river gorge: verandah, square hall, cells on three sides and a shrine on the axis. It is the plan that agents imitate most easily, because it is one rule applied in order: face, porch, hall, then a ring of identical cells. Everything, pillars and Buddha included, is rock that was left behind.',
seq:'inferred',seqNote:'No record of this cave\u2019s excavation survives. The order follows what the unfinished caves at Ajanta show: front to back, ceiling first, cells last.',
credit:'Layout after the standard published plan (J. Fergusson and J. Burgess, "The Cave Temples of India", 1880; Archaeological Survey of India). Hall size and pillar count from general references, not re-surveyed. Model drawn for this catalogue; schematic.'});})();

/* BELL CAVES, BET GUVRIN ----------------------------------------------------------------------- */
(function(){const T=mkT([1.5,3,3,3,2]);
// one bell: a narrow shaft through the hard crust, then a chamber that widens as it goes down
const bell=(cx,cz,r,d,t0,t1,t2)=>[B.cyl(V,cx,cz,0.55,-2.4,0.4,{t:t0,dir:[0,-1,0]}),B.cyl(V,cx,cz,r*0.78,-d*0.55,-2.2,{t:t1,top:0.16,dir:[0,-1,0]}),B.cyl(V,cx,cz,r,-d,-d*0.52,{t:t2,top:0.8,dir:[0,-1,0]})];
const pr=[B.box(G,-20,18,-20,0,-15,13),B.ell(G,-2,0,0,16,1.2,11),
...bell(-9.5,0.5,5.6,16,T(0,0,.5),T(1,0,.5),T(1,.45,1)),
...bell(0,2.6,6.6,18,T(0,.4,.9),T(2,0,.35),T(2,.3,.65)),
...bell(8.2,-1.6,5.0,14,T(0,.6,1),T(2,.5,.8),T(2,.75,1)),
...bell(1.6,-7.6,4.6,12.5,T(3,0,.2),T(3,.15,.55),T(3,.5,1)),
...bell(-6.4,-8.4,3.6,10,T(3,.4,.6),T(3,.55,.8),T(3,.75,1)),
// nari crust marked as a harder layer; a side entrance broken through later
B.box(A2,-20,18,-0.02,0.0,-15,13,{mat:0}),
B.tun(V,[17.8,-7.5,-1.6],[12.4,-13.4,-1.6],1.6,2.2,{t:T(4,0,.7),R:1.0})];
L.push({pb:T.bounds,id:'bellcaves',n:'Bell caves',es:'Bet Guvrin',place:'Bet Guvrin–Maresha, Judean Lowlands, Israel',date:'Mostly 7th–10th century CE',
fam:'ver',strat:'down',rock:'#e6dfcf',block:[-20,18,-20,2,-15,13],cut:'half',az:-28,el:30,prims:pr,
phases:[{n:'Shafts through the crust',d:'A round hole about a metre across is cut through the hard nari at the surface.'},
{n:'First bell',d:'Below the crust the soft chalk is cut into blocks and hauled up; the chamber widens as it deepens.'},
{n:'More bells',d:'New shafts are opened beside the first, each growing into its own bell.'},
{n:'Bells break into each other',d:'Neighbouring chambers meet below ground and become one hall lit from several holes.'},
{n:'A way in from the side',d:'When quarrying ends, a sloping passage is broken through to walk in.'}],
slices:[{n:'Section through three bells',axis:'z',at:0.6},{n:'Cross section',axis:'x',at:0.6},{n:'Plan near the floor',axis:'y',at:-11},{n:'Plan under the crust',axis:'y',at:-4}],
labels:[{t:'shaft',p:[-9.5,-1,0.5],s:[0]},{t:'nari crust',p:[4.4,-1,0.6],s:[0]},{t:'bell',p:[0,-11,2.6],s:[0,2]},{t:'bell',p:[-9.5,-11,0.5],s:[2]},{t:'bell',p:[8.2,-11,-1.6],s:[2]},{t:'opening between bells',p:[-4.6,-13,1.4],s:[0]}],
facts:[['Opening','A round shaft about 1 m across'],['Ground','Hard nari crust over soft chalk'],['Purpose','Quarries for building stone'],['Number','About 800 bell caves in the park'],['Linked','Up to 70 joined in one complex']],
desc:'A quarry that happens to make a room. The diggers pierced the hard surface crust with a narrow shaft, then took out the soft chalk beneath in blocks, working outward and downward at once, so each quarry became a bell. Where neighbouring bells met, they merged into halls lit from the holes above. It is the purest downward excavation in the catalogue: nothing is planned but the shaft.',
seq:'documented',seqNote:'Shaft first, then widening downward with the blocks lifted through the opening: the order the site descriptions give. Sizes and the grouping of five bells are illustrative.',
credit:'After the UNESCO World Heritage description of the Caves of Maresha and Bet Guvrin (no. 1370), the excavations of A. Kloner, and published site descriptions. Model drawn for this catalogue; schematic, not a survey.'});})();

/* SASSI DI MATERA ------------------------------------------------------------------------------ */
(function(){const T=mkT([3,2,3,3,2]);
// one cave house: a deep vaulted room, a side alcove for the animals, a niche at the back, and a bell cistern under the floor
const house=(x,y,z,t0,t1,side)=>[B.vz(V,x-2,x+2,y,y+3.1,z-0.3,z+8.6,{t:t0,R:1.15}),
  side>0?B.vx(V,x+1.7,x+5.0,y,y+2.3,z+4.4,z+6.9,{t:t1,dir:[1,0,0],R:1.0}):B.vx(V,x-5.0,x-1.7,y,y+2.3,z+4.4,z+6.9,{t:t1,dir:[-1,0,0],R:1.0}),
  B.box(V,x-1.2,x+1.2,y,y+2.1,z+8.3,z+10.7,{t:t1,r:.5}),B.cyl(V,x-0.5*side,z+3.0,1.5,y-4.3,y-0.15,{t:t1,top:.24,dir:[0,-1,0]})];
// the lamione: a barrel-vaulted room built in front of the cave with the blocks taken out of it
const lam=(x,y,z,t)=>[B.vz(A,x-2.5,x+2.5,y,y+3.7,z-4.3,z+0.1,{t,mat:1,R:1.1}),B.vz(X,x-2,x+2,y,y+3.1,z-4.6,z+0.4,{t,R:1.15})];
const pr=[B.box(G,-14,14,-6,0,-9,27),B.box(G,-14,14,0,4.5,0,27),B.box(G,-14,14,4.5,9,6,27),B.box(G,-14,14,9,13.5,12,27),
...house(-6,0,0,T(0,0,.55),T(1,0,.5),-1),...house(4.5,0,0,T(0,.4,1),T(1,.5,1),1),
...house(-5,4.5,6,T(2,0,.4),T(2,.35,.6),1),...house(6,4.5,6,T(2,.5,.85),T(2,.8,1),-1),
...house(-6.5,9,12,T(3,0,.4),T(3,.35,.6),1),...house(3.5,9,12,T(3,.5,.85),T(3,.8,1),1),
...lam(-6,0,0,T(4,0,.45)),...lam(4.5,0,0,T(4,.3,.75)),...lam(-5,4.5,6,T(4,.55,1)),
// steps cut in the rock from one terrace to the next
B.tun(V,[12.2,0.2,-1.5],[12.2,4.7,5.6],1.3,5,{flat:1,t:T(2,0,.2)}),B.tun(V,[-12.2,4.7,5],[-12.2,9.2,11.6],1.3,5,{flat:1,t:T(3,0,.2)})];
L.push({pb:T.bounds,id:'matera',n:'Sassi di Matera · cave houses in tiers',es:'Casa grotta',place:'Matera, Basilicata, Italy',date:'Medieval to 18th century; lived in until the 1950s',
fam:'ver',strat:'cliff',rock:'#dccfae',block:[-14,14,-6,14.5,-9,27],cut:'half',az:-36,el:28,prims:pr,
phases:[{n:'First caves at the foot',d:'Rooms are driven straight into the soft calcarenite of the ravine side.'},
{n:'Alcoves and cisterns',d:'A stall for the animals, a niche at the back, and a bell-shaped cistern under the floor.'},
{n:'A second row above',d:'The roof of the first row becomes the terrace and street of the next.'},
{n:'A third row',d:'The pattern repeats up the slope, each row set back over the one below.'},
{n:'Built fronts',d:'The blocks taken out are used to build a vaulted room, the lamione, in front of the cave.'}],
slices:[{n:'Section through three tiers',axis:'x',at:-5.6},{n:'Front section · lowest tier',axis:'z',at:5.6},{n:'Plan · lowest tier',axis:'y',at:1.4},{n:'Plan · middle tier',axis:'y',at:5.9}],
labels:[{t:'cave house',p:[-6,1,4.4],s:[0,2]},{t:'cistern',p:[-5.5,-2.4,3],s:[0,1]},{t:'lamione',p:[-6,1,-2.2],s:[0,2]},{t:'terrace',p:[-5.6,4.9,2.6],s:[0]},{t:'stall',p:[7.8,1,5.6],s:[2]},{t:'cave house',p:[-5,5.5,10.4],s:[3]},{t:'steps',p:[12.2,2.4,2],s:[2]}],
facts:[['Rock','Calcarenite, soft enough to cut by hand'],['Pattern','Tiers: each roof is the terrace above'],['Front','Lamione, a vault built from the excavated blocks'],['Water','Bell cisterns under the floors, linked between terraces'],['Districts','Sasso Caveoso and Sasso Barisano']],
desc:'A town excavated into the side of a ravine, row above row. Each household dug a room into the rock, and the stone that came out was squared into blocks and built up again as a vaulted front, so the house is half found and half made. Because every row is set back over the one below, the roof of one family is the street of the next. Rainwater is led from terrace to terrace into cisterns cut under the floors.',
seq:'inferred',seqNote:'Cave first, built front afterwards with the stone taken out: the order the studies of the house types describe. The three tiers, their sizes and the number of houses are illustrative, not a survey of a particular street.',
credit:'After E. Issa, "Built/Found: the convergence of concealing and revealing architecture in Matera\u2019s cave dwellings" (The Architectural League of New York); the historical report on the caves at Via Civita 22 (Sextantio); the Casa Grotta di Vico Solitario (Italian Ministry of Culture); UNESCO World Heritage no. 670. Model drawn for this catalogue; schematic.'});})();

root.CAT=(root.CAT||[]).concat(L);
if(typeof module!=='undefined'&&module.exports)module.exports=L;
})(typeof window!=='undefined'?window:globalThis);
