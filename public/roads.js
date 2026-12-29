// The roads, in the order the start screen offers them. name: its run file (run-<name>.js). title, say: how the start screen calls it and what it is like to ride
// own: the files that lie in the road's own folder although a file of that name is in assets/ too, or that are its world
export const ROADS=[{name:'chapmans',title:"Chapman's Peak",theme:'Ocean Cliffs',say:'Winding cliffs, rockfall canopy, rock\u2011cut tunnel, and panoramic views at sunset',own:/^(world|probes|shore)/},
  {name:'franschhoek',title:'Franschhoek Pass',theme:'Cape Mountains',say:'Tight hairpins, sandstone cuttings, tall gums, and vineyards below at sunset',own:/^(world|probes|shore)/},
  {name:'mafika',title:'Mafika Lisiu Pass',theme:'Alpine Highlands',say:'Old snow on black basalt at 3\u202f090 m, then down into spring grass, in Lesotho',own:/^(world|probes|shore)/},
  {name:'signalhill',title:'Signal Hill',theme:'Cape Town Skyline',say:'City, harbour and Table Mountain at sunrise, along an open ridge to Kloof Nek',own:/^(world|probes|shore)/}];
// what the browser keeps of a road (told in play.js): every road its own
export const keyOf=n=>'low-sun-best-'+(n==='chapmans'?3:2)+'-'+n;   // chapmans: 3, since the run was made 250 m longer
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},PICK='low-sun-road';
export const best=n=>read(keyOf(n))?.t;
// the road the start screen opens on: the one the address asks for (#pick=, for browsers that keep nothing), else the one ridden last
export const chosen=pick=>[pick,read(PICK)].find(n=>ROADS.some(r=>r.name===n))||ROADS[0].name;
export const remember=n=>{try{localStorage.setItem(PICK,JSON.stringify(n))}catch(e){}};
// back to the start screen, with road n picked
export const back=n=>{remember(n);const h=new URLSearchParams(location.hash.slice(1));h.delete('run');h.set('pick',n);location.hash=h.toString();location.reload()};
