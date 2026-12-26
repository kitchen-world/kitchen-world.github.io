// The food model: no screen code here, just what heat does over time.
const ROOM = 20, HEATS = {off:ROOM, low:120, med:170, high:230};

function newKitchen(){
  return {heat:'off', panT:ROOM, butter:null, eggs:null, bowl:newBowl(), loose:{}, looseSpice:{}, board:[], timer:0, running:false, wash:0, dirty:false,
    pot:null, potHeat:'off', garlic:null, sauce:null, noodles:null, drained:null, cup:false,
    meat:{pan:null, pot:null}, stew:null, potT:ROOM, soft:0, char:{since:0, burn:0, stirs:0},
    oven:'off', ovenT:70, ready:null, chime:false, tin:null, recipe:null, added:{}, panOut:true, potOut:true, potStuff:{}, potSpice:{}, cakes:[], stack:[],
    chicken:null, broccoli:null, aside:null, glaze:null, rice:null};
}
function newBowl(){ return {eggs:0, shell:0, milk:0, mixed:0, portions:null, whisked:false, creamed:false, beaten:false, folded:false, early:false, spice:{}, extras:{}}; }

function addEggsToPan(k){
  const b = k.bowl;
  if(!k.eggs) k.eggs = {n:0, bottom:0, top:0, brown:0, sinceStir:0, shell:0, milk:0, whisked:b.whisked, spice:k.looseSpice, extras:k.loose, stirs:0, hot:false,
    greased:!!(k.butter && k.butter.melt>=1)};
  k.loose = {}; k.looseSpice = {};
  const e = k.eggs, total = e.n + b.eggs;
  e.bottom = e.bottom*e.n/total; e.top = e.top*e.n/total;
  e.n = total; e.shell += b.shell; e.milk += b.milk; e.whisked = e.whisked&&b.whisked;
  for(const s in b.spice) e.spice[s] = (e.spice[s]||0) + b.spice[s];
  for(const x in b.extras) e.extras[x] = (e.extras[x]||0) + b.extras[x];
  if(e.extras.milk){ e.milk += e.extras.milk; delete e.extras.milk; }   // milk that was already in the pan
  k.panT -= (k.panT-ROOM)*0.15;   // cold eggs cool the pan
  k.bowl = newBowl();
}
function stir(k){
  const e = k.eggs; if(!e) return;
  e.bottom = e.top = (e.bottom+e.top)/2; e.sinceStir = 0; e.stirs++;
}
function wash(k){ k.wash = 5; k.heat = 'off'; k.potHeat = 'off'; k.oven = 'off'; }
function finishWash(k){ Object.assign(k, {tin:null, bowl:newBowl(), eggs:null, butter:null, board:[], loose:{}, looseSpice:{}, panT:ROOM, dirty:false, pot:null, garlic:null, sauce:null, noodles:null, drained:null, cup:false, potStuff:{}, potSpice:{}, cakes:[], stack:[], chicken:null, broccoli:null, aside:null, glaze:null, rice:null, meat:{pan:null, pot:null}, stew:null, potT:ROOM, soft:0, char:{since:0, burn:0, stirs:0}}); }
// Advance one second.
function step(k){
  if(k.wash && !--k.wash) finishWash(k);
  const target = HEATS[k.heat];
  k.panT += (target-k.panT)/(target>k.panT ? 25 : 90);
  if(k.butter){
    if(!k.butter.butter) k.butter.melt = 1;
    if(k.panT>40) k.butter.melt = Math.min(1, k.butter.melt + (k.panT-40)/1500);
    const limit = k.butter.butter ? 160 : 200;
    if(!k.eggs && !k.sauce && !k.cakes.length && !k.chicken && !k.broccoli && !k.glaze && k.panT>limit) k.butter.brown += (k.panT-limit)/60;
  }
  const e = k.eggs;
  if(e){
    const many = Math.sqrt(3/Math.max(e.n,1));        // more eggs cook slower
    const rate = Math.max(0, k.panT-60)*0.012*many;
    e.bottom += rate; e.top += rate*0.35; e.sinceStir++; if(k.heat==='high') e.hot = true;
    const dry = k.butter ? 1 : 1.8;
    if(e.bottom>70 && k.panT>150 && (e.sinceStir>15 || k.panT>200 || e.bottom>140))
      e.brown += (k.panT-150)*0.004*dry;
  }
  // pancakes: each side browns on its own; the middle needs time too
  const sear = Math.max(0, k.panT-80)/90;
  for(const c of k.cakes){ c[c.flips%2 ? 'b' : 'a'] += sear; c.inside += Math.min(1, sear); if(k.heat==='high') c.hot = true; }
  stepPasta(k);
  stepChili(k);
  stepStirFry(k);
  stepOven(k);
  if(k.running){ k.timer--; if(k.timer<=0){ k.timer=0; k.running=false; return 'ding'; } }
}

// The oven is in Fahrenheit. The inside of a muffin and its crust cook at different speeds.
function stepOven(k){
  const target = k.oven==='off' ? 70 : +k.oven, t = k.tin;
  k.ovenT += (target-k.ovenT)/(target>k.ovenT ? 100 : 200);
  if(k.oven==='off') k.ready = null;
  else if(k.ready!==k.oven && Math.abs(k.ovenT-k.oven)<=10){ k.ready = k.oven; k.chime = !(t && t.in); }   // no beep when you turn it down mid-bake
  if(t && t.in){ t.inside += Math.max(0, k.ovenT-250)/100; t.brown += Math.max(0, k.ovenT-300)/62;
    // the recipe starts hot at 425, then finishes at 350
    if(k.oven==='425' && !t.lowered) t.high++; else if(k.oven==='350' && t.high) t.lowered = true; else if(k.oven!=='off') t.wrong = true; }
}
const muffinColor = v => v<400 ? '#f6e6b8' : v<1100 ? '#efd089' : v<1600 ? '#e3b25c' : v<=2100 ? '#c98a3e' : v<=2500 ? '#8a5322' : '#3a2012';
const muffinLook = t => t.brown<400 ? 'The muffins are flat, pale batter.' : t.brown<1100 ? 'The muffins are rising, still pale.' : t.brown<1600 ? 'Domed tops, just turning golden.' : t.brown<=2100 ? 'Golden brown and smelling wonderful.' : t.brown<=2500 ? 'The tops are getting dark.' : 'The muffins are burning!';
const toothpick = t => t.inside<1200 ? 'comes out covered in wet batter.' : t.inside<1650 ? 'comes out with sticky, wet crumbs.' : t.inside<=2100 ? 'comes out clean, with a moist crumb or two.' : 'comes out bone dry.';
// The more flour, the more batter: the recipe's 2 cups fills twelve.
function scoop(k){
  const b = k.bowl;
  k.tin = {inside:0, brown:0, in:false, cold:false, wrong:false, high:0, lowered:false, cups:Math.max(1, Math.min(12, Math.round((b.extras.flour||0)*6))),
    batter:{extras:{...b.extras}, spice:{...b.spice}, milk:b.milk, eggs:b.eggs, mixed:b.mixed, shell:b.shell, creamed:b.creamed, beaten:b.beaten, folded:b.folded, early:b.early}};
  k.bowl = newBowl();
}
function scoreMuffins(t){
  const {notes, lose, result} = grader(), {extras:x, spice, milk, eggs, mixed, shell, creamed, beaten, folded, early} = t.batter;
  const want = (have, need, note) => { if(Math.abs((have||0)-need)>0.01) lose(10, `Recipe: ${note}`); };
  want(x.flour, 2, '2 cups of flour'); want(x.sugar, 48, '1 cup of sugar'); want(x['baking powder'], 2, '2 tsp of baking powder');
  want(spice.salt, 0.5, '1/2 tsp of salt'); want(milk, 0.5, '1/2 cup of milk'); want(eggs, 2, '2 eggs'); want(x.vanilla, 1, '1 tsp of vanilla');
  want(x['chocolate chips'], 1, '1 cup of chocolate chips');
  const butter = x.butter||0;   // extra is fine, up to 4 tbsp more than the recipe
  if(butter<8) lose(10, 'Recipe: 1/2 cup of butter'); else if(butter>12) lose(10, 'Recipe: more than 4 tbsp of extra butter');
  const listed = ['flour','sugar','baking powder','butter','vanilla','chocolate chips'];
  if(Object.keys(x).some(n=>!listed.includes(n)) || Object.keys(spice).some(n=>n!=='salt')) lose(10, 'Recipe: something extra in the batter');
  if(!creamed) lose(10, 'Batter: cream the butter and sugar first');
  if(!beaten) lose(10, 'Batter: beat the eggs into the butter and sugar');
  if(early) lose(10, 'Batter: fold the chips in after mixing');
  else if(x['chocolate chips'] && !folded) lose(10, 'Batter: the chips were never folded in');
  if(!mixed) lose(10, 'Batter: not mixed'); else if(mixed>1) lose(10, 'Batter: overmixed, so the muffins are tough');
  if(shell) lose(15, 'Crunch: eggshell!');
  if(t.cold) lose(10, 'Oven: not preheated');
  if(t.wrong || !t.lowered || t.high<360 || t.high>480) lose(10, 'Oven: 425°F for 7 minutes, then 350°F');
  if(t.inside<1400) lose(40, 'Doneness: raw in the middle');
  else if(t.inside<1650) lose(15, 'Doneness: underbaked');
  else if(t.inside>2500) lose(30, 'Doneness: dried out');
  else if(t.inside>2100) lose(15, 'Doneness: a bit dry');
  if(t.brown>2500) lose(30, 'Colour: burnt'); else if(t.brown>2100) lose(10, 'Colour: too dark');
  if(!notes.length) notes.push('Domed, golden and full of chocolate');
  return result();
}

// Ground beef browns in either vessel. A pot without water gets hot like the pan, for chili.
function cookMeat(q,T){ if(q) q.cook += Math.max(0, T-100)/180; }
function stepChili(k){
  const target = k.pot ? ROOM : HEATS[k.potHeat];
  k.potT += (target-k.potT)/(target>k.potT ? 25 : 90);
  const T = k.potT, meat = k.meat.pot, c = k.char, s = k.stew, p = k.meat.pan;
  cookMeat(meat, T); cookMeat(p, k.panT);
  if(p){ p.since++; if(p.since>150 && k.panT>150) p.burn += (k.panT-140)/2000; }
  if(s){ s.cook += T>200 ? 1.5 : T>100 ? 1 : T>60 ? 0.3 : 0; c.since++;
    if((T>200 && c.since>90) || (T>150 && c.since>900)) c.burn += (T-140)/1500; }
  else if(meat || k.potStuff.onion){
    if(k.potStuff.onion && T>110) k.soft++;
    c.since++; if((c.since>150 && T>150) || (c.since>60 && T>200)) c.burn += (T-140)/2000; }
}
const degrees = q => Math.round(Math.min(212, 40+q.cook*1.6));   // Fahrenheit
const beefLook = (q,burn) => burn>8 ? 'The beef is burning!' : q.cook<20 ? 'The beef is raw and red.' : q.cook<75 ? 'The beef still has pink in it.' : q.cook<400 ? 'The beef is browned.' : 'The beef is dark and a bit dry.';
const onionLook = soft => soft<60 ? 'The onion is crisp and raw.' : soft<240 ? 'The onion is starting to soften.' : 'The onion is soft and see-through.';
const stewLook = (s,T) => (T<100 ? 'The chili is sitting quietly. ' : 'The chili is bubbling. ') + (s.cook<900 ? 'It is thin and tastes raw.' : s.cook<1800 ? 'It is starting to thicken.' : s.cook<=3600 ? 'It is thick and rich.' : 'It is very thick, nearly dry.');

// Stir-fry: chicken and broccoli sear in the pan, the glaze thickens, rice absorbs its water in the pot.
function stepStirFry(k){
  const T = k.panT;
  for(const f of [k.chicken, k.broccoli]) if(f){ f.cook += Math.max(0,T-90)/80; f.since++; if(!k.glaze && f.since>150 && T>150) f.burn += (T-140)/2000; }
  if(k.glaze) k.glaze.cook += Math.max(0,T-100)/70;
  if(!k.potStuff.rice || k.pot){ k.rice = null; return; }
  const r = k.rice || (k.rice = {cook:0, burn:0}), P = k.potT;
  if(k.potStuff.water){ if(P>=100) r.cook++; if(P>160 && r.cook>0) r.burn += (P-150)/1500; if(r.cook>1800) r.burn += 0.02; }
  else if(P>150) r.burn += (P-140)/1500;
}
const chickenDegrees = q => Math.round(Math.min(212, 40+q.cook*0.42));
const chickenLook = q => q.burn>8 ? 'The chicken is burning!' : chickenDegrees(q)<100 ? 'The chicken is raw and pink.' : chickenDegrees(q)<165 ? 'The chicken is turning white, maybe pink inside.' : q.cook<=720 ? 'The chicken is golden and cooked through.' : 'The chicken looks dry.';
const broccoliLook = q => q.burn>8 ? 'The broccoli is burning!' : q.cook<180 ? 'The broccoli is crisp and raw.' : q.cook<=500 ? 'The broccoli is bright, tender and a little browned.' : 'The broccoli is soft and drab.';
const glazeLook = s => s.cook<45 ? 'The sauce is thin.' : s.cook<=300 ? 'The sauce is thick and glossy.' : 'The sauce is dark and sticky.';
const riceLook = (r,water) => r.burn>8 ? 'The rice is burning on the bottom!' : !water ? 'Dry, hard grains of rice.' : r.cook<60 ? 'Rice sitting in water.' : r.cook<960 ? 'The rice is swelling but still firm.' : r.cook<=1500 ? 'The rice is tender and fluffy.' : 'The rice is soft and mushy.';

function scoreStirFry(k){
  const c = k.chicken, b = k.broccoli, g = k.garlic, z = k.glaze, f = k.butter, r = k.rice, {notes, lose, result} = grader();
  if(!c) lose(50, 'Recipe: no chicken');
  else {
    if(chickenDegrees(c)<165) lose(60, 'Safety: the chicken never reached 165°F'); else if(c.cook>720) lose(15, 'Chicken: dry');
    if(c.n!==1) lose(10, `Recipe: ${c.n} lb of chicken instead of 1`);
    if(c.burn>8) lose(30, 'Colour: burnt chicken');
  }
  if(!b) lose(20, k.aside ? 'Broccoli: left set aside' : 'Recipe: no broccoli');
  else {
    if(b.n!==2) lose(10, 'Recipe: 2 cups of broccoli');
    if(b.cook<180) lose(10, 'Broccoli: still raw'); else if(b.cook>600) lose(10, 'Broccoli: overcooked');
    if(b.burn>8) lose(20, 'Colour: burnt broccoli');
  }
  if(!g) lose(15, 'Recipe: no garlic');
  else { if(g.n!==4) lose(10, `Recipe: ${g.n} cloves of garlic instead of 4`); if(g.brown<20) lose(10, 'Garlic: raw'); else if(g.brown>150) lose(20, 'Garlic: burnt'); else if(g.brown>90) lose(10, 'Garlic: a bit too brown'); }
  if(!f) lose(12, 'Pan: no oil'); else if(f.oil!==2) lose(10, 'Recipe: 2 tbsp of oil');
  if(!z) lose(35, 'Sauce: there is none');
  else {
    const x = z.x, want = (name, n, note) => { if(Math.abs((x[name]||0)-n)>0.01) lose(10, `Recipe: ${note}`); };
    want('soy sauce', 4, '1/4 cup of soy sauce'); want('honey', 4, '1/4 cup of honey'); want('sesame oil', 1, '1 tsp of sesame oil'); want('cornstarch', 2, '2 tsp of cornstarch');
    if((x.water||0)<0.24 || x.water>0.35) lose(10, 'Recipe: 1/4 cup plus a splash of water in the sauce');
    if(Object.keys(x).some(n=>!['soy sauce','honey','sesame oil','cornstarch','water'].includes(n))) lose(10, 'Recipe: something extra in the sauce');
    if(z.cook<45) lose(15, 'Sauce: thin'); else if(z.cook>300) lose(15, 'Sauce: cooked down too far'); else notes.push('Sauce: thick and glossy');
  }
  const {salt=0, pepper=0, ...others} = k.looseSpice;
  if(!salt) lose(10, 'Seasoning: no salt'); else if(salt>0.3) lose(15, 'Seasoning: too salty');
  if(!pepper) lose(10, 'Recipe: no pepper'); else if(pepper>0.3) lose(10, 'Seasoning: too peppery');
  if(Object.keys(others).length || any(k.loose) || tooMuchButter((f ? f.butter : 0))) lose(10, 'Recipe: something extra went in');
  if(!r) lose(30, 'Recipe: no rice in the pot');
  else {
    if(k.potStuff.rice!==1) lose(10, 'Recipe: 1 cup of rice');
    if(Math.abs((k.potStuff.water||0)-2)>0.26) lose(10, 'Rice: it needed 2 cups of water');
    if(r.cook<900) lose(20, 'Rice: crunchy'); else if(r.cook>1500) lose(10, 'Rice: mushy'); else notes.push('Rice: fluffy');
    if(r.burn>8) lose(20, 'Rice: scorched');
  }
  return result();
}

// Pot, garlic and sauce. Pasta "cook" counts seconds at a boil.
function stepPasta(k){
  const pot = k.pot, s = k.sauce, g = k.garlic;
  if(pot){
    pot.t++;
    const target = HEATS[k.potHeat];
    pot.temp = Math.min(100, pot.temp + (target-pot.temp)/(target>pot.temp ? 300 : 500));
    const q = pot.pasta;
    if(q){ q.cook += pot.temp>=95 ? 1 : Math.max(0, pot.temp-60)/80; q.age++; if(q.age===120 && !q.stirs) q.clumped = true; }
  }
  if(g && !s && !k.glaze && k.butter) g.brown += Math.max(0, k.panT-120)/50;
  if(s){
    s.cook += Math.max(0, k.panT-60)/100; s.sinceStir++;
    if(k.panT>190 || (k.panT>150 && s.sinceStir>360)) s.scorch += (k.panT-140)/400;
    if(s.pasta) s.pasta.cook += 0.3;
  }
}
const pastaLook = c => c<60 ? 'Hard as a stick.' : c<420 ? 'Still crunchy in the middle.' : c<480 ? 'Firm. Almost there.' : c<=600 ? 'Al dente: tender with a little bite.' : c<=720 ? 'Soft.' : 'Mushy and falling apart.';
const potLook = pot => pot.temp<50 ? 'The water is still cool.' : pot.temp<80 ? 'The water is steaming a little.' : pot.temp<99 ? 'Small bubbles are rising.' : 'A rolling boil!';
const garlicLook = b => b<15 ? 'The garlic is still raw.' : b<=70 ? 'The garlic is pale gold and smells amazing.' : b<=120 ? 'The garlic is turning brown.' : 'The garlic is burnt and bitter!';
const sauceLook = s => (s.scorch>8 ? 'Scorched on the bottom! ' : '') + (s.cook<180 ? 'The sauce is bright and watery.' : s.cook<360 ? 'The sauce is bubbling and starting to thicken.' : s.cook<=1300 ? 'The sauce is thick and glossy.' : 'The sauce is dark and very thick.');

// Both recipes start at 100 and lose points for every step or ingredient that differs,
// optional ones included. The score is out of 10, so any slip means no 10.
function grader(){
  const notes = []; let pts = 100;
  return {notes, lose:(n, why) => { pts -= n; notes.push(why); }, result:() => ({score: Math.max(0, Math.floor(pts/10)), notes})};
}
const tooMuchButter = tbsp => tbsp>4;
function scorePasta(k){
  const s = k.sauce, q = s && s.pasta, g = k.garlic, f = k.butter, {notes, lose, result} = grader();
  if(!s) lose(35, 'Sauce: no tomatoes');
  else {
    if(s.scorch>8) lose(20, 'Sauce: scorched');
    else if(s.cook<300) lose(15, 'Sauce: thin and raw tasting');
    else if(s.cook<360) lose(10, 'Sauce: could have simmered longer');
    else if(s.cook>1100) lose(10, 'Sauce: cooked down too far');
    else notes.push('Sauce: thick and glossy');
    if(s.stirs<2) lose(10, 'Sauce: needed stirring');
    if(s.cans!==1) lose(10, `Recipe: ${s.cans} cans of tomatoes instead of 1`);
  }
  if(!q) lose(40, 'Pasta: there is none');
  else {
    if(q.cook<420) lose(Math.min(35, 12+(420-q.cook)/15), 'Pasta: crunchy');
    else if(q.cook<480) lose(10, 'Pasta: a touch too firm');
    else if(q.cook<=640) notes.push('Pasta: al dente');
    else if(q.cook<=780) lose(12, 'Pasta: too soft');
    else lose(28, 'Pasta: mushy');
    if(q.salt<2.9) lose(10, 'Pasta: the water needed 1 tbsp of salt');
    else if(q.salt>3.1) lose(10, 'Pasta: the water was too salty');
    if(q.cold) lose(10, 'Recipe: the water was not boiling yet');
    if(q.clumped) lose(10, 'Pasta: clumped, stir it early');
    if(q.boxes!==1) lose(10, `Recipe: ${q.boxes} boxes of pasta instead of 1`);
    if(q.extra) lose(10, 'Recipe: something extra went in the pot');
    if(!q.splash) lose(10, 'Recipe: no splash of pasta water');
  }
  if(!g) lose(18, 'Recipe: no garlic');
  else {
    if(g.brown<20) lose(10, 'Garlic: raw and sharp'); else if(g.brown>120) lose(20, 'Garlic: burnt and bitter'); else if(g.brown>70) lose(10, 'Garlic: a bit too brown');
    if(g.n!==3) lose(10, `Recipe: ${g.n} cloves of garlic instead of 3`);
  }
  if(!f) lose(12, 'Pan: no oil');
  else if(!f.oil) lose(10, 'Recipe: no olive oil');
  else if(f.oil!==2) lose(10, 'Recipe: 2 tbsp of olive oil');
  if(tooMuchButter((f ? f.butter : 0) + (k.loose.butter||0))) lose(10, 'Recipe: more than 4 tbsp of butter');
  const {salt=0, 'chili flakes':chili=0, ...others} = k.looseSpice, {basil, cheese, butter, ...extras} = k.loose;
  if(!salt) lose(10, 'Seasoning: the sauce needed salt'); else if(salt>1) lose(15, 'Seasoning: too salty');
  if(!chili) lose(10, 'Recipe: no chili flakes'); else if(chili>0.25) lose(10, 'Seasoning: too much chili');
  if(!basil) lose(10, 'Recipe: no basil');
  if(!cheese) lose(10, 'Recipe: no cheese');
  if(Object.keys(others).length || Object.keys(extras).length) lose(10, 'Recipe: something extra went in the sauce');
  return result();
}

function scoreChili(k){
  const q = k.meat.pot, s = k.stew, x = k.potStuff, {notes, lose, result} = grader();
  if(!q) lose(40, 'Recipe: no ground beef');
  else {
    if(q.cook<75) lose(60, 'Safety: the beef never reached 160°F');
    if(q.n!==1) lose(10, `Recipe: ${q.n} lb of beef instead of 1`);
  }
  if(!s) lose(35, 'Recipe: no tomatoes');
  else {
    if(s.cook<900) lose(20, 'Chili: thin and raw tasting');
    else if(s.cook<1800) lose(10, 'Chili: needed a longer simmer');
    else if(s.cook>4500) lose(10, 'Chili: cooked down too far');
    else notes.push('Chili: thick and rich');
    if(s.cans!==1) lose(10, `Recipe: ${s.cans} cans of tomatoes instead of 1`);
  }
  if(k.char.burn>8) lose(30, 'Colour: burnt on the bottom');
  if(k.char.stirs<2) lose(10, 'Chili: needed stirring');
  if(!x.oil) lose(10, 'Recipe: no oil'); else if(x.oil>1) lose(10, 'Recipe: too much oil');
  if(x.onion!==1) lose(10, `Recipe: ${x.onion||0} onions instead of 1`);
  else if(k.soft<240) lose(10, 'Onion: still crunchy');
  if(x['kidney beans']!==1) lose(10, `Recipe: ${x['kidney beans']||0} cans of beans instead of 1`);
  const {'chili powder':chili=0, cumin=0, oregano=0, salt=0, pepper=0, ...others} = k.potSpice;
  const about = (have, low, high, name) => { if(!have) lose(10, `Recipe: no ${name}`); else if(have<low) lose(10, `Seasoning: not enough ${name}`); else if(have>high) lose(10, `Seasoning: too much ${name}`); };
  about(chili, 5.5, 6.5, 'chili powder'); about(cumin, 0.9, 1.25, 'cumin'); about(oregano, 0.9, 1.25, 'oregano'); about(salt, 0.9, 1.5, 'salt'); about(pepper, 0.05, 0.3, 'pepper');
  if(Math.abs((x.water||0)-1)>0.01) lose(10, x.water ? 'Recipe: 1 cup of water' : 'Recipe: no water');
  if(tooMuchButter(x.butter||0)) lose(10, 'Recipe: more than 4 tbsp of butter');
  if(Object.keys(others).length || Object.keys(x).some(n=>!['oil','onion','kidney beans','butter','water'].includes(n))) lose(10, 'Recipe: something extra went in');
  return result();
}

// Butter and oil share the pan; "melt" and "brown" are averages of what is in it.
function addFat(k, kind){
  const f = k.butter || (k.butter = {melt:0, brown:0, butter:0, oil:0}), n = f.butter + f.oil;
  f.melt = (f.melt*n + (kind==='oil' ? 1 : 0))/(n+1); f.brown = f.brown*n/(n+1); f[kind]++;
}
const butterBurnt = k => k.butter && k.butter.brown>25;
// where the smoke is coming from
const smokeFrom = k => ({
  pan: !!(k.cakes.some(c=>Math.max(c.a,c.b)>200) || (k.eggs && k.eggs.brown>20) || (k.sauce && k.sauce.scorch>8) || (k.garlic && k.garlic.brown>120) || butterBurnt(k) || (k.meat.pan && k.meat.pan.burn>8) || (k.chicken && k.chicken.burn>8) || (k.broccoli && k.broccoli.burn>8) || (k.glaze && k.glaze.cook>500)),
  pot: !!(k.char.burn>8 || (k.rice && k.rice.burn>8)),
  oven: !!(k.tin && k.tin.in && k.tin.brown>2500)
});
function smoking(k){ return Object.values(smokeFrom(k)).some(Boolean); }

function eggLook(e){
  const avg = (e.bottom+e.top)/2;
  let s = avg<10 ? 'Raw and liquid.' : avg<35 ? 'Edges are starting to set.' :
    avg<65 ? 'Soft curds, still quite wet.' : avg<100 ? 'Soft and glossy.' :
    avg<140 ? 'Firm and matte.' : 'Dry, tight and rubbery.';
  if(e.bottom-e.top>35) s += ' The top is much wetter than the bottom.';
  if(e.brown>20) s += ' Burnt black underneath!'; else if(e.brown>8) s += ' Browned underneath.';
  else if(e.brown>2) s += ' A few golden spots.';
  return s;
}
function butterLook(k){
  const b = k.butter;
  if(!b) return '';
  if(!b.butter) return b.brown>25 ? 'The oil is scorched and acrid.' : 'Oil shimmers in the pan.';
  if(b.brown>25) return 'Butter is black and acrid.';
  if(b.brown>8) return 'Butter has browned and smells nutty.';
  return b.melt<0.2 ? 'A cold lump of butter.' : b.melt<1 ? 'Butter is melting.' : 'Butter is melted and foaming.';
}
function sound(k){
  const bare = !(k.eggs || k.butter || k.sauce || k.garlic || k.noodles || k.meat.pan || k.chicken || k.broccoli || k.glaze || k.cakes.length || Object.keys(k.loose).length || Object.keys(k.looseSpice).length);
  if(bare) return k.panT>100 ? 'The empty pan is hot.' : '';
  return k.panT<80 ? 'Quiet.' : k.panT<130 ? 'A gentle hiss.' : k.panT<190 ? 'Steady sizzle.' : 'Loud, angry spitting!';
}

function scoreEggs(e, f){
  const avg = (e.bottom+e.top)/2, {notes, lose, result} = grader();
  if(e.top<45) lose(Math.min(50, 15+(45-e.top)), 'Doneness: runny raw bits');
  else if(avg<70) lose(15, 'Doneness: very soft, a bit underdone');
  else if(avg<=95) notes.push('Doneness: soft, just right');
  else if(avg<=140) lose(10+Math.round((avg-95)*0.5), 'Doneness: on the firm side');
  else lose(Math.min(50, 30+(avg-140)/3), 'Doneness: rubbery');
  if(e.brown>20) lose(45, 'Colour: burnt'); else if(e.brown>8) lose(20, 'Colour: browned'); else if(e.brown>0.5) lose(10, 'Colour: brown spots');
  if(e.n!==3) lose(10, `Recipe: ${e.n} eggs instead of 3`);
  if(!e.whisked) lose(10, 'Texture: streaky, not whisked');
  if(e.shell) lose(15, 'Crunch: eggshell!');
  if(!f) lose(20, 'Pan: stuck without butter');
  else {
    if(f.brown>25) lose(25, 'Butter: burnt taste');
    if(f.oil || !f.butter) lose(10, 'Recipe: use butter, not oil');
    else if(!e.greased) lose(10, 'Recipe: butter was not fully melted first');
  }
  if(tooMuchButter((f ? f.butter : 0) + (e.extras.butter||0))) lose(10, 'Recipe: more than 4 tbsp of butter');
  if(e.hot) lose(10, 'Recipe: the heat went to high');
  if(e.stirs<3) lose(10, 'Recipe: needed more stirring');
  if(!e.milk) lose(10, 'Recipe: no milk'); else if(e.milk>0.25) lose(10, 'Recipe: only a splash of milk');
  const {salt=0, pepper=0, ...others} = e.spice;
  if(!salt) lose(10, 'Seasoning: bland, no salt'); else if(salt>1) lose(30, 'Seasoning: far too salty'); else if(salt>0.26) lose(10, 'Seasoning: heavy on the salt');
  if(!pepper) lose(10, 'Recipe: no pepper'); else if(pepper>0.26) lose(10, 'Seasoning: too peppery');
  if(Object.keys(others).length || Object.keys(e.extras).some(n=>n!=='butter')) lose(10, 'Recipe: something extra went in');
  return result();
}

// One ladle of batter, carrying what was in the bowl so the score can check it.
function ladle(k){
  const b = k.bowl, x = b.extras;
  if(b.portions===null) b.portions = Math.max(1, Math.round(((x.flour||0)*0.7 + b.milk + b.eggs*0.2 + (x.butter||0)*0.06)*3.5));
  k.cakes.push({a:0, b:0, inside:0, flips:0, hot:false, greased:!!k.butter,
    batter:{extras:{...x}, spice:{...b.spice}, milk:b.milk, eggs:b.eggs, mixed:b.mixed, shell:b.shell}});
  k.panT -= (k.panT-ROOM)*0.08;
  if(--b.portions<=0) k.bowl = newBowl();
}
const cakeColor = v => v<60 ? '#f7e3ae' : v<90 ? '#efd089' : v<=150 ? '#d9953f' : v<=200 ? '#9a5a24' : '#3a2012';
function cakeLook(c){
  const down = c.flips%2 ? c.b : c.a;
  if(down>200) return 'is burning!';
  if(c.flips%2) return down<90 ? 'was flipped; the second side is still cooking.' : c.inside<170 ? 'is browned but feels soft in the middle.' : down<=150 ? 'is puffed and springs back.' : 'is getting dark.';
  return down<50 ? 'is wet batter.' : down<90 ? 'has a few bubbles forming.' : down<=150 ? 'has popping bubbles and dry, set edges.' : 'smells very dark underneath.';
}
function scorePancakes(k){
  const all = [...k.stack, ...k.cakes], {notes, lose, result} = grader();
  if(!all.length){ lose(100, 'No pancakes'); return result(); }
  const {extras:x, spice, milk, eggs, mixed, shell} = all[0].batter;
  const want = (have, need, note) => { if(Math.abs((have||0)-need)>0.01) lose(10, `Recipe: ${note}`); };
  want(x.flour, 1, '1 cup of flour'); want(x.sugar, 3, '1 tbsp of sugar'); want(x['baking powder'], 2, '2 tsp of baking powder');
  want(spice.salt, 0.25, '1/4 tsp of salt'); want(milk, 0.75, '3/4 cup of milk'); want(eggs, 1, '1 egg'); if((x.butter||0)<2) lose(10, 'Recipe: 2 tbsp of melted butter'); else if(tooMuchButter(x.butter)) lose(10, 'Recipe: more than 4 tbsp of butter');
  const listed = ['flour','sugar','baking powder','butter'];
  if(Object.keys(x).some(n=>!listed.includes(n)) || Object.keys(spice).some(n=>n!=='salt')) lose(10, 'Recipe: something extra in the batter');
  if(!mixed) lose(10, 'Batter: not mixed'); else if(mixed>1) lose(10, 'Batter: overmixed, so the pancakes are tough');
  if(shell) lose(15, 'Crunch: eggshell!');
  if(all.some(c=>!c.greased)) lose(10, 'Pan: not buttered, so they stuck');
  if(all.some(c=>c.hot)) lose(10, 'Recipe: the heat went to high');
  if(all.length<6) lose(10, `Recipe: only ${all.length} of 6 pancakes`);
  if(all.some(c=>c.inside<170)) lose(20, 'Doneness: raw in the middle');
  if(all.some(c=>Math.max(c.a,c.b)>200)) lose(25, 'Colour: burnt');
  else if(all.some(c=>Math.max(c.a,c.b)>150)) lose(10, 'Colour: too dark');
  if(all.some(c=>Math.min(c.a,c.b)<90)) lose(10, 'Colour: a side is still pale');
  if(all.some(c=>c.flips!==1)) lose(10, 'Recipe: flip each pancake exactly once');
  if(!notes.length) notes.push('Golden, fluffy and cooked through');
  return result();
}
