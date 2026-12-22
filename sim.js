// The food model: no screen code here, just what heat does over time.
const ROOM = 20, HEATS = {off:ROOM, low:120, med:170, high:230};

function newKitchen(){
  return {heat:'off', panT:ROOM, butter:null, eggs:null, bowl:newBowl(), timer:0, running:false};
}
function newBowl(){ return {eggs:0, shell:0, milk:false, whisked:false, spice:{}}; }

function addEggsToPan(k){
  const b = k.bowl;
  if(!k.eggs) k.eggs = {n:0, bottom:0, top:0, brown:0, sinceStir:0, shell:0, milk:false, whisked:b.whisked, spice:{}};
  const e = k.eggs, total = e.n + b.eggs;
  e.bottom = e.bottom*e.n/total; e.top = e.top*e.n/total;
  e.n = total; e.shell += b.shell; e.milk = e.milk||b.milk; e.whisked = e.whisked&&b.whisked;
  for(const s in b.spice) e.spice[s] = (e.spice[s]||0) + b.spice[s];
  k.panT -= (k.panT-ROOM)*0.15;   // cold eggs cool the pan
  k.bowl = newBowl();
}
function stir(k){
  const e = k.eggs; if(!e) return;
  e.bottom = e.top = (e.bottom+e.top)/2; e.sinceStir = 0;
}
// Advance one second.
function step(k){
  const target = HEATS[k.heat];
  k.panT += (target-k.panT)/(target>k.panT ? 25 : 90);
  if(k.butter){
    if(k.panT>40) k.butter.melt = Math.min(1, k.butter.melt + (k.panT-40)/1500);
    if(!k.eggs && k.panT>160) k.butter.brown += (k.panT-160)/60;
  }
  const e = k.eggs;
  if(e){
    const many = Math.sqrt(3/Math.max(e.n,1));        // more eggs cook slower
    const rate = Math.max(0, k.panT-60)*0.012*many;
    e.bottom += rate; e.top += rate*0.35; e.sinceStir++;
    const dry = k.butter ? 1 : 1.8;
    if(e.bottom>70 && k.panT>150 && (e.sinceStir>15 || k.panT>200 || e.bottom>140))
      e.brown += (k.panT-150)*0.004*dry;
  }
  if(k.running){ k.timer--; if(k.timer<=0){ k.timer=0; k.running=false; return 'ding'; } }
}

const butterBurnt = k => k.butter && k.butter.brown>25;
function smoking(k){ return !!((k.eggs && k.eggs.brown>20) || butterBurnt(k)); }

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
  if(b.brown>25) return 'Butter is black and acrid.';
  if(b.brown>8) return 'Butter has browned and smells nutty.';
  return b.melt<0.2 ? 'A cold lump of butter.' : b.melt<1 ? 'Butter is melting.' : 'Butter is melted and foaming.';
}
function sound(k){
  if(!k.eggs && !k.butter) return k.panT>100 ? 'The empty pan is hot.' : '';
  return k.panT<80 ? 'Quiet.' : k.panT<130 ? 'A gentle hiss.' : k.panT<190 ? 'Steady sizzle.' : 'Loud, angry spitting!';
}

function scoreEggs(e, butter){
  const avg = (e.bottom+e.top)/2, notes = [];
  let pts = 100;
  const lose = (n, why) => { pts -= n; notes.push(why); };
  if(e.top<40) lose(Math.min(50, 15+(40-e.top)), 'Doneness: runny raw bits');
  else if(avg<60) lose(15, 'Doneness: very soft, a bit underdone');
  else if(avg<=105) notes.push('Doneness: soft, just right');
  else if(avg<=140) lose(Math.round((avg-105)*0.6), 'Doneness: on the firm side');
  else lose(Math.min(50, 25+(avg-140)/3), 'Doneness: rubbery');
  if(e.brown>20) lose(45, 'Colour: burnt'); else if(e.brown>8) lose(20, 'Colour: browned');
  if(!e.whisked) lose(10, 'Texture: streaky, not whisked');
  if(e.shell) lose(15, 'Crunch: eggshell!');
  if(!butter) lose(8, 'Pan: stuck without butter');
  else if(butter.brown>25) lose(25, 'Butter: burnt taste');
  const salt = (e.spice.salt||0)/e.n;
  const other = Object.entries(e.spice).filter(([s])=>s!=='salt').reduce((a,[,v])=>a+v,0)/e.n;
  if(salt>0.4) lose(Math.min(40, Math.round(salt*30)), 'Seasoning: far too salty');
  else if(!salt) lose(7, 'Seasoning: bland, no salt');
  if(other>1) lose(20, 'Seasoning: overpowering'); else if(other) notes.push('Seasoning: your own twist, nice');
  if(!salt && !other) notes.push('Try some spices next time');
  if(e.n<2) notes.push('Portion: a small one');
  pts = Math.max(0, Math.round(pts));
  return {pts, stars: Math.max(1, Math.round(pts/20)), notes};
}
