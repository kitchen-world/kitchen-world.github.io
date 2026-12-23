let k = newKitchen(), station = null, shelf = null, picked = null, amount = 'pinch', history = [], recipeAt = 0, tasted = '';
const load = (key, empty) => ({...empty, ...JSON.parse(localStorage.getItem(key) || '{}')});
let settings = load('cooking-settings', {hard:false, labels:true, cleanup:false});
let scores = load('cooking-scores', {eggs:[], pasta:[]});
const $ = id => document.getElementById(id);
const btn = (a, label, on) => `<button data-a="${a}"${on?' class="on"':''}>${label}</button>`;
const box = (title, body) => `<div class="box"><h2>${title}</h2>${body}</div>`;
const art = id => `<canvas id="${id}" class="art" width="96" height="56"></canvas>`;
const heats = (a, now) => '<h2>HEAT</h2>' + Object.keys(HEATS).map(h=>btn(a+':'+h, h, h===now)).join('');
const say = t => { $('msg').textContent = t; if($('popmsg')) $('popmsg').textContent = t; };
const mmss = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const list = o => Object.entries(o).map(([n,v])=>`${n} ×${v}`).join(', ');
const seasoning = sp => Object.entries(sp).map(([s,v])=>`${s} ${+v.toFixed(2)} tsp`).join(', ');
const addTo = (o, id, n=1) => o[id] = (o[id]||0) + n;
const any = o => Object.keys(o).length > 0;
const panFull = () => !!(k.eggs || k.butter || k.sauce || k.garlic || any(k.loose) || any(k.looseSpice));
const potFull = () => !!(k.pot || any(k.potStuff) || any(k.potSpice));
const making = id => k.recipe===id;
// Where loose ingredients collect for each vessel.
const heap = where => where==='bowl' ? k.bowl.extras : where==='pot' ? k.potStuff : k.eggs ? k.eggs.extras : k.loose;
const bowlText = () => { const b = k.bowl, x = list(b.extras);
  if(!b.eggs && !b.milk && !x && !any(b.spice)) return 'Empty.';
  return `${b.eggs} egg${b.eggs===1?'':'s'}${b.milk?', milk':''}${x?', '+x:''}, ${b.whisked?'whisked':'not whisked'}.${b.shell?' There is shell in it!':''}<br>Seasoning: ${seasoning(b.spice)||'none'}`; };

// name, station id, left/top/width/height in scene pixels
const SPOTS = [['PANTRY','pantry',3,10,40,88],['SPICES','spices',47,14,37,35],['BOARD','board',49,60,24,37],['BOWL','bowl',76,52,26,45],
  ['SINK','sink',103,56,26,41],['CUPBOARD','cupboard',130,75,27,22],['STOVE','stove',158,55,36,21],['OVEN','oven',158,76,36,21],['BIN','bin',198,73,15,23],['FRIDGE','fridge',214,24,23,72]];
$('set').insertAdjacentHTML('beforeend', SPOTS.map(([n,id,x,y,w,h]) =>
  `<button class="spot" data-a="go:${id}" aria-label="${n}" style="left:${x/2.4}%;top:${y/1.12}%;width:${w/2.4}%;height:${h/1.12}%"><span>${n}</span></button>`).join(''));

const timerBox = () => box('TIMER', '<canvas id="lcd" class="lcd" width="128" height="56" role="img" aria-label="timer"></canvas>'
  + `<p><input id="tm" type="number" min="0" max="99" value="${Math.floor(k.timer/60)}" aria-label="minutes"> min <input id="ts" type="number" min="0" max="59" value="${k.timer%60}" aria-label="seconds"> sec ${btn('set','set')}</p>`
  + btn('t:30','+30s') + btn('t:60','+1m') + btn('start', k.running?'pause':'start') + btn('skip','skip ▸▸') + btn('t:0','clear'));

const panBox = () => box('PAN', art('pic') + '<div id="live"></div>' + btn('use:butter:pan','add butter') + btn('pour','pour bowl into pan')
  + (making('pasta') && k.drained ? btn('tossin','add spaghetti') : '')
  + (making('pasta') && k.cup && k.sauce && k.sauce.pasta && !k.sauce.pasta.splash ? btn('splash','splash of pasta water') : '')
  + btn('stir','stir') + btn('plate','plate it') + btn('toss','scrape into bin') + heats('heat', k.heat));
const potBox = () => box('POT', art('potpic') + '<div id="potlive"></div>'
  + (potFull() ? btn('potstir','stir pot') : '') + (making('pasta') && k.pot && k.pot.pasta ? btn('taste','taste a strand') + (k.cup?'':btn('save','save pasta water')) : '')
  + btn('go:sink','to the sink') + (potFull() ? btn('emptypot','pour it out') : '') + heats('potheat', k.potHeat));

const PANELS = {
  bowl: () => box('MIXING BOWL', art('pic') + `<p>${bowlText()}</p>` + btn('whisk','whisk') + (k.bowl.eggs ? btn('shell','fish out shell') : '') + btn('pour','pour into pan') + btn('dump','empty into bin')),
  stove: () => (k.panOut ? panBox() : '') + (k.potOut ? potBox() : '')
    + (k.panOut || k.potOut ? '' : box('STOVE', '<p>Nothing on the stove.</p>' + btn('go:cupboard','open the cupboard'))) + timerBox(),
  board: () => box('CUTTING BOARD', art('pic') + (k.board.length
      ? k.board.map((it,i)=>`<p>${it.chopped?(it.id==='garlic'?'Sliced ':'Diced '):'Whole '}${it.id} ${it.chopped ? ['bowl','pan','pot'].map(w=>btn(`move:${i}:${w}`,'to '+w)).join('') : btn('dice:'+i, it.id==='garlic'?'slice':'dice')}</p>`).join('') + btn('clear','sweep into bin')
      : '<p class="dim">Nothing on the board.</p>')),
  cupboard: () => box('CUPBOARD', art('pic') + ['pan','pot'].map(v=>btn('stow:'+v, (k[v+'Out']?'put away the ':'take out the ')+v)).join('')),
  bin: () => box('BIN', '<p>Throw things away.</p>' + btn('dump','empty the bowl') + btn('toss','scrape the pan') + btn('emptypot','empty the pot') + btn('clear','clear the board')),
  sink: () => box('SINK', art('pic') + `<p id="washing">${k.wash ? '' : k.dirty ? 'The dishes are dirty.' : 'Ready when you are.'}</p>` + btn('wash','wash dishes')
    + btn('fill','fill the pot') + (making('pasta') ? btn('drain','drain the spaghetti') : '')),
  oven: () => box('OVEN', '<p class="dim">The oven lights up when muffins arrive.</p>') + timerBox()
};
const WHERE = {bowl:'into the bowl', pan:'into the pan', board:'onto the cutting board', pot:'into the pot'};
const item = id => `<button class="item${picked===id?' on':''}" data-a="pick:${id}"><img src="${sprite(id)}" alt="">${id}</button>`;
// Empty spaces finish the last row so its shelf runs the whole width.
const shelves = ids => `<div class="shelf ${shelf}">${ids.map(item).join('')}${'<span class="item filler"></span>'.repeat((4-ids.length%4)%4)}</div>`;
function shelfActions(){
  if(!picked) return '<p>Pick something off the shelf.</p>';
  if(shelf==='spices') return `<p><b>${picked}</b>, how much?</p>` + Object.keys(AMOUNTS).map(a=>btn('amt:'+a, a, a===amount)).join('')
    + '<br>' + MIX.map(w=>btn(`sp:${w}:${picked}`, WHERE[w])).join('');
  return `<p><b>${picked}</b></p>` + USES[picked].map(w=>btn(`use:${picked}:${w}`, WHERE[w])).join('');
}
const settingsBox = () => box('SETTINGS',
  `<label><input type="checkbox" data-s="hard"${settings.hard?' checked':''}> Hard mode (no undo)</label>`
  + `<label><input type="checkbox" data-s="labels"${settings.labels?' checked':''}> Show station names</label>`
  + `<label><input type="checkbox" data-s="cleanup"${settings.cleanup?' checked':''}> Clean up (wash dishes instead of resetting)</label>`
  + btn('close','close'));

function fill(id, parts){
  const html = parts.filter(Boolean).map(p=>`<p>${p}</p>`).join('');
  if($(id) && $(id).innerHTML!==html) $(id).innerHTML = html;
}
function live(){
  if(station==='stove'){
    const sauce = k.sauce, pot = k.pot;
    if(k.panOut){
      fill('live', [k.eggs ? `<b>${k.eggs.n} egg${k.eggs.n===1?'':'s'}:</b> ${eggLook(k.eggs)}` : '',
        sauce ? sauceLook(sauce) : '', k.garlic ? garlicLook(k.garlic.brown) : '', sauce && sauce.pasta ? 'The spaghetti is in the sauce.' : '',
        panFull() ? '' : 'The pan is empty.', list(k.eggs ? k.eggs.extras : k.loose), seasoning(k.eggs ? k.eggs.spice : k.looseSpice),
        butterLook(k), sound(k), smoking(k)?'<b style="color:var(--warn)">SMOKE!</b>':'']);
      panPicture($('pic'), k);
    }
    if(k.potOut){
      fill('potlive', [pot ? potLook(pot) : potFull() ? '' : 'The pot is empty. Fill it at the sink.', pot && pot.pasta ? 'Spaghetti is in.' : '',
        list(k.potStuff), seasoning(k.potSpice), pot && pot.pasta ? tasted : '', k.drained ? 'The spaghetti is drained and waiting.' : '']);
      potPicture($('potpic'), k);
    }
  }
  if($('lcd')) clockPicture($('lcd'), k.timer);
  if(station==='sink'){ sinkPicture($('pic'), k); if(k.wash) $('washing').textContent = `Scrubbing... ${k.wash}s`; }
  $('clock').textContent = 'TIMER ' + mmss(k.timer) + ' · HEAT ' + k.heat.toUpperCase() + (k.potHeat==='off' ? '' : ' / POT ' + k.potHeat.toUpperCase());
  scenePicture($('scene'), k);
}
function render(){
  $('panel').innerHTML = station ? PANELS[station]() : '';
  if(station==='bowl') bowlPicture($('pic'), k.bowl);
  if(station==='board') boardPicture($('pic'), k.board);
  if(station==='cupboard') cupboardPicture($('pic'), k);
  const r = RECIPES.find(x=>x.id===k.recipe);
  $('making').hidden = !r; $('making').textContent = r ? 'MAKING: ' + r.name.toUpperCase() : '';
  if(!$('recipe').hidden) drawRecipe();
  $('pop').hidden = !shelf;
  if(shelf){
    const note = $('popmsg') ? $('popmsg').textContent : '';
    $('pop').innerHTML = shelf==='settings' ? settingsBox() : box(shelf.toUpperCase(),
      `${shelves(SHELVES[shelf])}${shelfActions()}<p id="popmsg" role="status">${note}</p>` + btn('close','close') + (settings.hard?'':btn('undo','↶ undo')));
  } else $('pop').innerHTML = '';
  document.querySelectorAll('.spot').forEach(g=>{ g.classList.toggle('on', g.dataset.a==='go:'+station); g.firstChild.hidden = !settings.labels; });
  $('undo').hidden = settings.hard;
  $('reset').hidden = settings.cleanup;
  live();
}
function tracker(id){
  const all = scores[id];
  return `<p class="scores">${all.length ? `Best ${Math.max(...all)}/10 · made ${all.length}×<br>Last: ${all.slice(-5).reverse().join(', ')}` : 'No scores yet.'}</p>`;
}
function drawRecipe(){
  const r = RECIPES[recipeAt];
  $('recipe').innerHTML = btn('recipe','close ✕') + '<h2>RECIPES</h2><div class="cards">'
    + RECIPES.map((x,i)=>`<button data-a="choose:${i}"${i===recipeAt?' class="on"':''}><img src="${sprite(x.icon)}" alt="">${x.name}</button>`).join('') + '</div>'
    + `<h3>${r.name.toUpperCase()}</h3><p class="dim">${r.info}</p>${k.recipe===r.id ? btn('quit','stop this recipe') : btn('begin:'+r.id,'▶ start')}${tracker(r.id)}<h2>YOU NEED</h2><ul class="need">${r.need.map(([i,t])=>`<li><img src="${sprite(i)}" alt="">${t}</li>`).join('')}</ul>`
    + `<h2>METHOD</h2><ol>${r.steps.map(t=>`<li>${t}</li>`).join('')}</ol>`
    + (r.sources.length ? '<h2>BASED ON</h2>' + r.sources.map(([t,u])=>`<p><a href="${u}" target="_blank" rel="noopener">${t}</a></p>`).join('') : '');
}
function showRecipe(){ $('recipe').hidden = !$('recipe').hidden; }
function crack(b){
  b.eggs++; b.whisked = false;
  if(Math.random()<0.12){ b.shell++; say('Crack! A bit of shell fell in.'); } else say('Crack!');
}

const DO = {
  wash: () => {
    const b = k.bowl, food = panFull() || potFull() || k.drained || k.board.length || b.eggs || b.milk || any(b.extras) || any(b.spice);
    if(food && !k.dirty) return say('Toss the food in the pan, pot, bowl and board first.');
    wash(k); say('Washing up...'); },
  go: s => { if(SHELVES[s]){ shelf = s; picked = null; say(''); } else station = s; },
  pick: id => { picked = id; say(''); },
  choose: i => { recipeAt = +i; },
  begin: id => {
    k.recipe = id; tasted = ''; $('recipe').hidden = true;
    // set out only what the dish needs
    k.panOut = true;
    if(id==='pasta') k.potOut = true; else if(!potFull()){ k.potOut = false; k.potHeat = 'off'; }
    say('Recipe started. Press R to read it.'); },
  quit: () => { k.recipe = null; say('Back to free cooking.'); },
  stow: v => {
    if(k[v+'Out']){
      if(v==='pan' ? panFull() : potFull()) return say(`Empty the ${v} first.`);
      if(settings.cleanup && k.dirty) return say('Wash up before putting things away.');
      k[v+'Out'] = false; k[v==='pan'?'heat':'potHeat'] = 'off'; say(`The ${v} is in the cupboard.`);
    } else { k[v+'Out'] = true; say(`The ${v} is on the stove.`); } },
  fill: () => {
    if(!k.potOut) return say('Take the pot out of the cupboard first.');
    if(k.pot) return say('The pot is already full.');
    k.pot = {temp:ROOM, pasta:null, t:0}; tasted = '';
    const n = k.potStuff.pasta; if(n){ delete k.potStuff.pasta; dropPasta(n); }
    say('The pot is full of water and on the back burner.'); },
  drain: () => { const q = k.pot && k.pot.pasta; if(!q) return say('There is no spaghetti to drain.');
    const {salt=0, ...others} = k.potSpice;
    k.drained = {...q, salt, extra: any(others) || any(k.potStuff)};
    k.pot = null; k.potStuff = {}; k.potSpice = {}; k.potHeat = 'off'; station = 'stove'; say('Drained. The spaghetti is in the colander.'); },
  potheat: h => { k.potHeat = h; say(h==='off'?'Pot burner off.':`Pot burner on ${h}.`); },
  potstir: () => { if(k.pot && k.pot.pasta) k.pot.pasta.stirs++; say('You give the pot a stir.'); },
  taste: () => { tasted = 'You taste a strand: ' + pastaLook(k.pot.pasta.cook); say(tasted); },
  save: () => { k.cup = true; say('You scoop out a cup of cloudy pasta water.'); },
  emptypot: () => { k.pot = null; k.potStuff = {}; k.potSpice = {}; k.drained = null; k.potHeat = 'off'; tasted = ''; say('Pot emptied.'); },
  tossin: () => { if(!k.drained) return; if(!k.sauce) return say('Make the sauce in the pan first.');
    if(k.sauce.pasta) k.sauce.pasta.boxes += k.drained.boxes; else k.sauce.pasta = {...k.drained, splash:false};
    k.drained = null; say('Spaghetti into the sauce. Toss!'); },
  splash: () => { k.sauce.pasta.splash = true; say('A splash of pasta water. The sauce clings.'); },
  set: () => { const n = Math.min(5999, Math.max(0, Math.round((+$('tm').value||0)*60 + (+$('ts').value||0)))); k.timer = n; k.running = false; say(`Timer set to ${mmss(n)}.`); },
  use: (id, where) => {
    if(where==='board'){ if(k.board.length>=6) return say('The board is full.'); k.board.push({id, chopped:false}); return say(`A ${id} goes on the board.`); }
    if(where!=='bowl' && !k[where+'Out']) return say(`Take the ${where} out of the cupboard first.`);
    if(id==='egg' && where==='bowl'){ if(k.bowl.eggs>=12) return say('The bowl is full.'); return crack(k.bowl); }
    if(id==='egg' && where==='pan' && !k.sauce && !k.garlic){ const keep = k.bowl; k.bowl = newBowl(); crack(k.bowl); addEggsToPan(k); k.bowl = keep; return; }
    if(id==='milk' && where==='bowl') k.bowl.milk = true;
    else if((id==='butter'||id==='oil') && where==='pan') addFat(k, id);
    else if(id==='pasta' && where==='pot' && k.pot) dropPasta(1);
    else if(id==='crushed tomatoes' && where==='pan' && !k.eggs){
      if(k.sauce) k.sauce.cans++; else k.sauce = {cook:0, scorch:0, sinceStir:0, stirs:0, cans:1, pasta:null};
      k.panT -= (k.panT-ROOM)*0.3; return say('Tomatoes into the pan. Hiss!'); }
    else addTo(heap(where), id);
    say(`Added ${id} to the ${where}.`);
  },
  dice: i => { k.board[i].chopped = true; say('Chop chop chop.'); },
  move: (i, where) => {
    if(where!=='bowl' && !k[where+'Out']) return say(`Take the ${where} out of the cupboard first.`);
    const [it] = k.board.splice(+i,1);
    if(it.id==='garlic' && where==='pan' && !k.eggs){ k.garlic = k.garlic || {n:0, brown:0}; k.garlic.n++; } else addTo(heap(where), it.id);
    say(`${it.id} into the ${where}.`); },
  clear: () => { k.board = []; say('Board cleared.'); },
  whisk: () => { if(!k.bowl.eggs) return say('Nothing to whisk.'); k.bowl.whisked = true; say('Whisk whisk whisk. Smooth and yellow.'); },
  shell: () => { say(k.bowl.shell?'Got the shell out.':'No shell in there.'); k.bowl.shell = 0; },
  dump: () => { k.bowl = newBowl(); say('Bowl emptied into the bin.'); },
  pour: () => {
    if(!k.bowl.eggs) return say('There are no eggs in the bowl.');
    if(!k.panOut) return say('Take the pan out of the cupboard first.');
    if(k.sauce || k.garlic) return say('The pan is busy with the sauce.');
    addEggsToPan(k); station='stove'; say('Eggs are in the pan.'); },
  amt: a => { amount = a; },
  sp: (where, s) => {
    if(where!=='bowl' && !k[where+'Out']) return say(`Take the ${where} out of the cupboard first.`);
    addTo(where==='bowl' ? k.bowl.spice : where==='pot' ? k.potSpice : k.eggs ? k.eggs.spice : k.looseSpice, s, AMOUNTS[amount]);
    say(`Added ${amount} of ${s} to the ${where}.`); },
  stir: () => { if(k.eggs){ stir(k); say('You fold the eggs around the pan.'); }
    else if(k.sauce){ k.sauce.sinceStir = 0; k.sauce.stirs++; say('You stir the sauce.'); }
    else say(panFull() ? 'You stir the pan.' : 'Nothing to stir.'); },
  heat: h => { k.heat = h; say(h==='off'?'Burner off. The pan is still hot.':`Burner on ${h}.`); },
  t: n => { if(+n){ k.timer = Math.min(5999, k.timer + +n); } else { k.timer = 0; k.running = false; } },
  start: () => { if(!k.timer) return say('Add some time first.'); k.running = !k.running; },
  skip: () => { if(!k.timer) return say('Add some time first.'); k.running = true; while(k.running) step(k); say('DING! Time skipped.'); },
  toss: () => { k.sauce = null; k.garlic = null; k.eggs = null; k.butter = null; k.loose = {}; k.looseSpice = {}; say('Pan scraped into the bin.'); },
  plate: () => {
    const id = k.recipe, r = RECIPES.find(x=>x.id===id);
    if(id==='eggs' ? !k.eggs : !panFull()) return say(id==='eggs' ? 'There are no eggs to plate.' : 'There is nothing to plate.');
    const result = id==='eggs' ? scoreEggs(k.eggs, k.butter) : id==='pasta' ? scorePasta(k) : null;
    const notes = result ? result.notes : [k.eggs && eggLook(k.eggs), k.sauce && sauceLook(k.sauce), 'Free cooking: start a recipe to get a score.'].filter(Boolean);
    const picture = dishPicture(k);
    Object.assign(k, {eggs:null, butter:null, sauce:null, garlic:null, loose:{}, looseSpice:{}, cup:false, heat:'off', dirty:true});
    if(result){
      scores[id].push(result.score); localStorage.setItem('cooking-scores', JSON.stringify(scores));
      k.recipe = null; history = [];
    }
    $('card').innerHTML = box(r ? r.name.toUpperCase() : 'YOUR DISH', `<img class="dish" src="${picture}" alt="Your plate">`
      + (result ? `<div class="stars">${result.score}/10</div>` : '') + `<ul>${notes.map(n=>`<li>${n}</li>`).join('')}</ul>`
      + btn('close','back to kitchen') + (result || settings.hard ? '' : btn('undo','↶ undo')));
    $('card').hidden = false; say(''); },
  close: () => { $('card').hidden = true; shelf = null; },
  undo: () => { if(settings.hard) return; if(!history.length) return say('Nothing to undo.'); k = JSON.parse(history.pop()); $('card').hidden = true; say('Undone.'); },
  settings: () => { shelf = 'settings'; },
  reset: () => { if(settings.cleanup) return say('Clean up is on: toss any food, then wash up at the sink.'); k = newKitchen(); station = null; shelf = null; tasted = ''; say('Fresh kitchen.'); $('card').hidden = true; },
  recipe: showRecipe
};
function dropPasta(n){
  const q = k.pot.pasta || (k.pot.pasta = {cook:0, age:0, stirs:0, clumped:false, boxes:0, cold:false});
  q.boxes += n; if(k.pot.temp<99) q.cold = true;
  k.pot.temp = Math.max(ROOM, k.pot.temp-6);
}
const COOKING = ['use','pour','sp','move','dice','whisk','stir','fill','drain','potstir','save','tossin','splash'];
function act(name, args=[]){
  const before = JSON.stringify(k);
  if(k.wash && [...COOKING,'toss','dump','clear','shell','heat','potheat','emptypot','wash','stow'].includes(name)) say('Still washing up...');
  else if(settings.cleanup && k.dirty && COOKING.includes(name)) say('Those dishes are dirty. Wash them at the sink first.');
  else DO[name](...args);
  const graded = name==='plate' && JSON.parse(before).recipe;   // a scored dish can't be undone
  if(name!=='undo' && !graded && JSON.stringify(k)!==before){ history.push(before); if(history.length>30) history.shift(); }
  render();
}
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-a]'); if(!t) return;
  const [name, ...args] = t.dataset.a.split(':');
  act(name, args);
});
document.addEventListener('keydown', ev => { if(ev.key==='Enter' && (ev.target.id==='tm'||ev.target.id==='ts')) act('set'); });
document.addEventListener('change', ev => {
  const s = ev.target.dataset.s; if(!s) return;
  settings[s] = ev.target.checked;
  if(s==='hard') history = [];
  localStorage.setItem('cooking-settings', JSON.stringify(settings)); render();
});
// Esc: back to the kitchen. R: recipes. Cmd/Ctrl + comma: settings.
document.addEventListener('keydown', ev => {
  const command = ev.metaKey || ev.ctrlKey;
  if(ev.key==='Escape'){ $('card').hidden = true; $('recipe').hidden = true; shelf = null; station = null; say(''); scrollTo(0,0); render(); }
  else if(ev.key===',' && command){ ev.preventDefault(); $('recipe').hidden = true; act('settings'); }
  else if(ev.key.toLowerCase()==='r' && !command && !ev.altKey && !ev.repeat && ev.target.type!=='number'){ shelf = null; act('recipe'); }
});
setInterval(() => {
  const running = k.running, washing = k.wash;
  if(step(k)==='ding') say('DING! Timer done.');
  if(washing && !k.wash) say('All clean.');
  if((running && !k.running) || (washing && !k.wash)) render(); else live();
}, 1000);
render();
