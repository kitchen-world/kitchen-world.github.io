// The food model: no screen code here, just what heat does over time.
const ROOM = 20, HEATS = {off:ROOM, low:120, med:170, high:230};

function newKitchen(){
  return {heat:'off', panT:ROOM, butter:null, eggs:null, bowl:newBowl(), loose:{}, looseSpice:{}, board:[], timer:0, running:false, wash:0, dirty:false,
    pot:null, potHeat:'off', garlic:null, sauce:null, drained:null, cup:false};
}
function newBowl(){ return {eggs:0, shell:0, milk:false, whisked:false, spice:{}, extras:{}}; }

function addEggsToPan(k){
  const b = k.bowl;
  if(!k.eggs) k.eggs = {n:0, bottom:0, top:0, brown:0, sinceStir:0, shell:0, milk:false, whisked:b.whisked, spice:k.looseSpice, extras:k.loose, stirs:0, hot:false,
    greased:!!(k.butter && k.butter.melt>=1)};
  k.loose = {}; k.looseSpice = {};
  const e = k.eggs, total = e.n + b.eggs;
  e.bottom = e.bottom*e.n/total; e.top = e.top*e.n/total;
  e.n = total; e.shell += b.shell; e.milk = e.milk||b.milk; e.whisked = e.whisked&&b.whisked;
  for(const s in b.spice) e.spice[s] = (e.spice[s]||0) + b.spice[s];
  for(const x in b.extras) e.extras[x] = (e.extras[x]||0) + b.extras[x];
  k.panT -= (k.panT-ROOM)*0.15;   // cold eggs cool the pan
  k.bowl = newBowl();
}
function stir(k){
  const e = k.eggs; if(!e) return;
  e.bottom = e.top = (e.bottom+e.top)/2; e.sinceStir = 0; e.stirs++;
}
function wash(k){ k.wash = 5; k.heat = 'off'; k.potHeat = 'off'; }
function finishWash(k){ Object.assign(k, {bowl:newBowl(), eggs:null, butter:null, board:[], loose:{}, looseSpice:{}, panT:ROOM, dirty:false, pot:null, garlic:null, sauce:null, drained:null, cup:false}); }
// Advance one second.
function step(k){
  if(k.wash && !--k.wash) finishWash(k);
  const target = HEATS[k.heat];
  k.panT += (target-k.panT)/(target>k.panT ? 25 : 90);
  if(k.butter){
    if(k.butter.oil) k.butter.melt = 1;
    if(k.panT>40) k.butter.melt = Math.min(1, k.butter.melt + (k.panT-40)/1500);
    const limit = k.butter.oil ? 200 : 160;
    if(!k.eggs && !k.sauce && k.panT>limit) k.butter.brown += (k.panT-limit)/60;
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
  stepPasta(k);
  if(k.running){ k.timer--; if(k.timer<=0){ k.timer=0; k.running=false; return 'ding'; } }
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
  if(g && !s && k.butter) g.brown += Math.max(0, k.panT-120)/50;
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

// Same 100-point idea as the eggs: recipe basics cost points, extra flavour is free.
function scorePasta(k){
  const s = k.sauce, q = s && s.pasta, g = k.garlic, notes = [];
  let pts = 100;
  const lose = (n, why) => { pts -= n; notes.push(why); };
  if(!s) lose(35, 'Sauce: no tomatoes');
  else if(s.scorch>8) lose(20, 'Sauce: scorched');
  else if(s.cook<240) lose(15, 'Sauce: thin and raw tasting');
  else if(s.cook<360) lose(6, 'Sauce: could have simmered longer');
  else notes.push('Sauce: thick and glossy');
  if(!q) lose(40, 'Pasta: there is none');
  else {
    if(q.cook<420) lose(Math.min(35, 12+(420-q.cook)/15), 'Pasta: crunchy');
    else if(q.cook<=640) notes.push('Pasta: al dente');
    else if(q.cook<=780) lose(12, 'Pasta: too soft');
    else lose(28, 'Pasta: mushy');
    if(q.salt<1.5) lose(10, 'Pasta: the water needed more salt');
    else if(q.salt>6) lose(12, 'Pasta: the water was far too salty');
    if(q.clumped) lose(8, 'Pasta: clumped, stir it early');
    if(q.boxes!==1) lose(5, `Recipe: ${q.boxes} boxes of pasta instead of 1`);
    if(!q.splash) lose(6, 'Recipe: no splash of pasta water');
  }
  if(!g) lose(18, 'Recipe: no garlic');
  else {
    if(g.brown<15) lose(10, 'Garlic: raw and sharp'); else if(g.brown>120) lose(20, 'Garlic: burnt and bitter'); else if(g.brown>70) lose(8, 'Garlic: a bit too brown');
    if(g.n<2 || g.n>4) lose(5, `Recipe: ${g.n} cloves of garlic instead of 3`);
  }
  if(!k.butter) lose(12, 'Pan: no oil'); else if(!k.butter.oil) lose(6, 'Recipe: butter instead of olive oil');
  const spice = k.looseSpice, salt = spice.salt||0;
  const other = Object.entries(spice).filter(([n])=>n!=='salt').reduce((a,[,v])=>a+v,0);
  if(!salt) lose(8, 'Seasoning: the sauce needed salt'); else if(salt>1.5) lose(20, 'Seasoning: far too salty');
  if(other>3) lose(18, 'Seasoning: overpowering'); else if(other || Object.keys(k.loose).length) notes.push('Your own twist: nice');
  return {score: Math.max(0, Math.floor(pts/10)), notes};
}

const butterBurnt = k => k.butter && k.butter.brown>25;
function smoking(k){ return !!((k.eggs && k.eggs.brown>20) || (k.sauce && k.sauce.scorch>8) || (k.garlic && k.garlic.brown>120) || butterBurnt(k)); }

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
  if(b.oil) return b.brown>25 ? 'The oil is scorched and acrid.' : 'Oil shimmers in the pan.';
  if(b.brown>25) return 'Butter is black and acrid.';
  if(b.brown>8) return 'Butter has browned and smells nutty.';
  return b.melt<0.2 ? 'A cold lump of butter.' : b.melt<1 ? 'Butter is melting.' : 'Butter is melted and foaming.';
}
function sound(k){
  if(!k.eggs && !k.butter) return k.panT>100 ? 'The empty pan is hot.' : '';
  return k.panT<80 ? 'Quiet.' : k.panT<130 ? 'A gentle hiss.' : k.panT<190 ? 'Steady sizzle.' : 'Loud, angry spitting!';
}

// Out of 10. A 10 needs the recipe followed exactly; extra spices and add-ins are free.
function scoreEggs(e, fat){
  const avg = (e.bottom+e.top)/2, notes = [];
  let pts = 100;
  const lose = (n, why) => { pts -= n; notes.push(why); };
  if(e.top<40) lose(Math.min(50, 15+(40-e.top)), 'Doneness: runny raw bits');
  else if(avg<65) lose(15, 'Doneness: very soft, a bit underdone');
  else if(avg<=100) notes.push('Doneness: soft, just right');
  else if(avg<=140) lose(10+Math.round((avg-100)*0.5), 'Doneness: on the firm side');
  else lose(Math.min(50, 30+(avg-140)/3), 'Doneness: rubbery');
  if(e.brown>20) lose(45, 'Colour: burnt'); else if(e.brown>8) lose(20, 'Colour: browned'); else if(e.brown>2) lose(5, 'Colour: a few brown spots');
  if(e.n!==3) lose(8, `Recipe: ${e.n} eggs instead of 3`);
  if(!e.whisked) lose(10, 'Texture: streaky, not whisked');
  if(e.shell) lose(15, 'Crunch: eggshell!');
  if(!fat) lose(20, 'Pan: stuck without butter');
  else if(fat.brown>25) lose(25, 'Butter: burnt taste');
  else if(fat.oil) lose(8, 'Recipe: oil instead of butter');
  else if(!e.greased) lose(5, 'Recipe: butter was not fully melted first');
  if(e.hot) lose(10, 'Recipe: the heat went to high');
  if(e.stirs<2) lose(8, 'Recipe: needed more stirring');
  const salt = e.spice.salt||0;
  const other = Object.entries(e.spice).filter(([s])=>s!=='salt').reduce((a,[,v])=>a+v,0)/e.n;
  if(salt/e.n>0.4) lose(Math.min(40, Math.round(salt/e.n*30)), 'Seasoning: far too salty');
  else if(!salt) lose(10, 'Seasoning: bland, no salt');
  else if(salt>0.3) lose(6, 'Seasoning: heavy on the salt');
  if(other>1) lose(20, 'Seasoning: overpowering'); else if(other || Object.keys(e.extras).length) notes.push('Your own twist: nice');
  return {score: Math.max(0, Math.floor(pts/10)), notes};
}
