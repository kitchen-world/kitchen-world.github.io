let k = newKitchen(), station = 'stove', shelf = null, picked = null, amount = 'pinch', history = [], recipeAt = 0, tasted = '';
let settings = {hard:false, labels:true, cleanup:false, ...JSON.parse(localStorage.getItem('cooking-settings') || '{}')};
const $ = id => document.getElementById(id);
const btn = (a, label, on) => `<button data-a="${a}"${on?' class="on"':''}>${label}</button>`;
const box = (title, body) => `<div class="box"><h2>${title}</h2>${body}</div>`;
const art = id => `<canvas id="${id}" class="art" width="96" height="56"></canvas>`;
const heats = (a, now) => Object.keys(HEATS).map(h=>btn(a+':'+h, h, h===now)).join('');
const put = (where, id) => addTo(where==='bowl' ? k.bowl.extras : k.eggs ? k.eggs.extras : k.loose, id);
const say = t => { $('msg').textContent = t; if($('popmsg')) $('popmsg').textContent = t; };
const mmss = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const list = o => Object.entries(o).map(([n,v])=>`${n} ×${v}`).join(', ');
const seasoning = sp => Object.entries(sp).map(([s,v])=>`${s} ${+v.toFixed(2)} tsp`).join(', ') || 'none';
const bowlText = () => { const b = k.bowl, x = list(b.extras);
  if(!b.eggs && !b.milk && !x && !Object.keys(b.spice).length) return 'Empty.';
  return `${b.eggs} egg${b.eggs===1?'':'s'}${b.milk?', milk':''}${x?', '+x:''}, ${b.whisked?'whisked':'not whisked'}.${b.shell?' There is shell in it!':''}<br>Seasoning: ${seasoning(b.spice)}`; };

// name, station id, left/top/width/height in scene pixels
const SPOTS = [['PANTRY','pantry',3,10,40,88],['SPICES','spices',47,14,37,35],['BOARD','board',49,60,24,37],['BOWL','bowl',76,52,26,45],
  ['SINK','sink',103,56,28,41],['STOVE','stove',158,55,36,21],['OVEN','oven',158,76,36,21],['BIN','bin',198,73,15,23],['FRIDGE','fridge',214,24,23,72]];
$('set').insertAdjacentHTML('beforeend', SPOTS.map(([n,id,x,y,w,h]) =>
  `<button class="spot" data-a="go:${id}" aria-label="${n}" style="left:${x/2.4}%;top:${y/1.12}%;width:${w/2.4}%;height:${h/1.12}%"><span>${n}</span></button>`).join(''));

const timerBox = () => box('TIMER', '<canvas id="lcd" class="lcd" width="64" height="28" role="img" aria-label="timer"></canvas>'
  + `<p><input id="tm" type="number" min="0" max="99" value="${Math.floor(k.timer/60)}" aria-label="minutes"> min <input id="ts" type="number" min="0" max="59" value="${k.timer%60}" aria-label="seconds"> sec ${btn('set','set')}</p>`
  + btn('t:30','+30s') + btn('t:60','+1m') + btn('start', k.running?'pause':'start') + btn('skip','skip ▸▸') + btn('t:0','clear'));

const PANELS = {
  bowl: () => box('MIXING BOWL', art('pic') + `<p>${bowlText()}</p>` + btn('whisk','whisk') + (k.bowl.eggs ? btn('shell','fish out shell') : '') + btn('pour','pour into pan') + btn('dump','empty into bin')),
  stove: () => box('PAN', art('pic') + '<div id="live"></div>' + btn('use:butter:pan','add butter') + btn('pour','pour bowl into pan')
      + (k.drained ? btn('tossin','add spaghetti') : '') + (k.sauce && k.cup && k.sauce.pasta && !k.sauce.pasta.splash ? btn('splash','splash of pasta water') : '')
      + btn('stir','stir') + btn('plate','plate it') + btn('toss','scrape into bin') + '<h2>HEAT</h2>' + heats('heat', k.heat))
    + box('POT', art('potpic') + '<div id="potlive"></div>' + (k.pot
        ? (k.pot.pasta ? btn('potstir','stir pot') + btn('taste','taste a strand') + (k.cup?'':btn('save','save pasta water')) : '') + btn('go:sink','to the sink') + btn('emptypot','pour it out')
        : '<p class="dim">Fill it at the sink.</p>') + '<h2>HEAT</h2>' + heats('potheat', k.potHeat))
    + timerBox(),
  board: () => box('CUTTING BOARD', art('pic') + (k.board.length
      ? k.board.map((it,i)=>`<p>${it.chopped?(it.id==='garlic'?'Sliced ':'Diced '):'Whole '}${it.id} ${it.chopped ? btn(`move:${i}:bowl`,'to bowl')+btn(`move:${i}:pan`,'to pan') : btn('dice:'+i, it.id==='garlic'?'slice':'dice')}</p>`).join('') + btn('clear','sweep into bin')
      : '<p class="dim">Nothing on the board.</p>')),
  bin: () => box('BIN', '<p>Throw things away.</p>' + btn('dump','empty the bowl') + btn('toss','scrape the pan') + btn('emptypot','empty the pot') + btn('clear','clear the board')),
  sink: () => box('SINK', art('pic') + `<p id="washing">${k.wash ? '' : k.dirty ? 'The dishes are dirty.' : 'Ready when you are.'}</p>` + btn('wash','wash dishes') + btn('fill','fill the pot') + btn('drain','drain the spaghetti')),
  oven: () => box('OVEN', '<p class="dim">The oven lights up when muffins arrive.</p>') + timerBox()
};
const WHERE = {bowl:'into the bowl', pan:'into the pan', board:'onto the cutting board', pot:'into the pot'};
const item = id => `<button class="item${picked===id?' on':''}" data-a="pick:${id}"><img src="${sprite(id)}" alt="">${id}</button>`;
function shelfActions(){
  if(!picked) return '<p>Pick something off the shelf.</p>';
  if(shelf==='spices') return `<p><b>${picked}</b>, how much?</p>` + Object.keys(AMOUNTS).map(a=>btn('amt:'+a, a, a===amount)).join('')
    + '<br>' + btn(`sp:bowl:${picked}`,'into the bowl') + btn(`sp:pan:${picked}`,'into the pan') + (picked==='salt' && k.pot ? btn('sp:pot:salt','into the pot') : '');
  return `<p><b>${picked}</b></p>` + (USES[picked] ? USES[picked].map(w=>btn(`use:${picked}:${w}`, WHERE[w])).join('') : '<p class="dim">For a later recipe.</p>');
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
    const s = k.sauce, pot = k.pot;
    fill('live', [k.eggs ? `<b>${k.eggs.n} egg${k.eggs.n===1?'':'s'}:</b> ${eggLook(k.eggs)}` : '',
      s ? sauceLook(s) : '', k.garlic ? garlicLook(k.garlic.brown) : '', s && s.pasta ? 'The spaghetti is in the sauce.' : '',
      !k.eggs && !s && !k.garlic && !k.butter ? 'The pan is empty.' : '',
      list(k.eggs ? k.eggs.extras : k.loose), butterLook(k), sound(k), smoking(k)?'<b style="color:var(--warn)">SMOKE!</b>':'']);
    fill('potlive', pot ? [potLook(pot), pot.salt ? `Salted: ${+pot.salt.toFixed(2)} tsp` : 'Not salted.', pot.pasta ? 'Spaghetti is in.' : '', tasted]
      : [k.drained ? 'The spaghetti is drained and waiting.' : '']);
    panPicture($('pic'), k); potPicture($('potpic'), k);
  }
  if($('lcd')) clockPicture($('lcd'), k.timer);
  if(station==='sink'){ sinkPicture($('pic'), k); if(k.wash) $('washing').textContent = `Scrubbing... ${k.wash}s`; }
  $('clock').textContent = 'TIMER ' + mmss(k.timer) + ' · HEAT ' + k.heat.toUpperCase() + (k.potHeat==='off' ? '' : ' / POT ' + k.potHeat.toUpperCase());
  scenePicture($('scene'), k);
}
function render(){
  $('panel').innerHTML = PANELS[station]();
  if(station==='bowl') bowlPicture($('pic'), k.bowl);
  if(station==='board') boardPicture($('pic'), k.board);
  $('pop').hidden = !shelf;
  if(shelf){
    const note = $('popmsg') ? $('popmsg').textContent : '';
    $('pop').innerHTML = shelf==='settings' ? settingsBox() : box(shelf.toUpperCase(),
      `<div class="shelf">${SHELVES[shelf].map(item).join('')}</div>${shelfActions()}<p id="popmsg" role="status">${note}</p>` + btn('close','close') + (settings.hard?'':btn('undo','↶ undo')));
  } else $('pop').innerHTML = '';
  document.querySelectorAll('.spot').forEach(g=>{ g.classList.toggle('on', g.dataset.a==='go:'+station); g.firstChild.hidden = !settings.labels; });
  $('undo').hidden = settings.hard;
  $('reset').hidden = settings.cleanup;
  live();
}
function drawRecipe(){
  const r = RECIPES[recipeAt];
  $('recipe').innerHTML = btn('recipe','close ✕') + '<h2>RECIPES</h2><div class="cards">'
    + RECIPES.map((x,i)=>`<button data-a="choose:${i}"${i===recipeAt?' class="on"':''}><img src="${sprite(x.icon)}" alt="">${x.name}</button>`).join('') + '</div>'
    + `<h3>${r.name.toUpperCase()}</h3><p class="dim">${r.info}</p><h2>YOU NEED</h2><ul class="need">${r.need.map(([i,t])=>`<li><img src="${sprite(i)}" alt="">${t}</li>`).join('')}</ul>`
    + `<h2>METHOD</h2><ol>${r.steps.map(t=>`<li>${t}</li>`).join('')}</ol>`
    + (r.sources.length ? '<h2>BASED ON</h2>' + r.sources.map(([t,u])=>`<p><a href="${u}" target="_blank" rel="noopener">${t}</a></p>`).join('') : '');
}
function showRecipe(){ drawRecipe(); $('recipe').hidden = !$('recipe').hidden; }
const addTo = (o, id) => o[id] = (o[id]||0) + 1;
function crack(b){
  b.eggs++; b.whisked = false;
  if(Math.random()<0.12){ b.shell++; say('Crack! A bit of shell fell in.'); } else say('Crack!');
}

const DO = {
  wash: () => {
    const b = k.bowl, food = k.eggs || k.butter || k.pot || k.sauce || k.garlic || k.drained || k.board.length || b.eggs || b.milk || Object.keys({...b.extras, ...b.spice, ...k.loose, ...k.looseSpice}).length;
    if(food && !k.dirty) return say('Toss the food in the pan, pot, bowl and board first.');
    wash(k); say('Washing up...'); },
  go: s => { if(SHELVES[s]){ shelf = s; picked = null; say(''); } else station = s; },
  pick: id => { picked = id; say(''); },
  choose: i => { recipeAt = +i; drawRecipe(); },
  fill: () => { if(k.pot) return say('The pot is already full.'); k.pot = {temp:ROOM, salt:0, pasta:null, t:0}; tasted = ''; say('The pot is full of water and on the back burner.'); },
  drain: () => { const q = k.pot && k.pot.pasta; if(!q) return say('There is no spaghetti to drain.'); k.drained = q; k.pot = null; k.potHeat = 'off'; station = 'stove'; say('Drained. The spaghetti is in the colander.'); },
  potheat: h => { k.potHeat = h; say(h==='off'?'Pot burner off.':`Pot burner on ${h}.`); },
  potstir: () => { k.pot.pasta.stirs++; say('You stir the pot so nothing sticks.'); },
  taste: () => { tasted = 'You taste a strand: ' + pastaLook(k.pot.pasta.cook); say(tasted); },
  save: () => { k.cup = true; say('You scoop out a cup of cloudy pasta water.'); },
  emptypot: () => { k.pot = null; k.drained = null; k.potHeat = 'off'; tasted = ''; say('Pot emptied.'); },
  tossin: () => { if(!k.drained) return; if(!k.sauce) return say('Make the sauce in the pan first.');
    if(k.sauce.pasta){ k.sauce.pasta.boxes += k.drained.boxes; } else k.sauce.pasta = {...k.drained, splash:false}; k.drained = null; say('Spaghetti into the sauce. Toss!'); },
  splash: () => { k.sauce.pasta.splash = true; say('A splash of pasta water. The sauce clings.'); },
  set: () => { const n = Math.min(5999, Math.max(0, Math.round((+$('tm').value||0)*60 + (+$('ts').value||0)))); k.timer = n; k.running = false; say(`Timer set to ${mmss(n)}.`); },
  use: (id, where) => {
    if(id==='egg' && where==='pan' && (k.sauce || k.garlic)) return say('The pan is busy with the sauce.');
    if(id==='pasta'){
      if(!k.pot) return say('Fill the pot at the sink first.');
      if(k.pot.pasta) k.pot.pasta.boxes++; else k.pot.pasta = {cook:0, age:0, stirs:0, clumped:false, boxes:1, salt:k.pot.salt};
      k.pot.temp = Math.max(ROOM, k.pot.temp-6); say('Spaghetti into the pot.'); }
    else if(id==='crushed tomatoes'){
      if(k.eggs) return say('There are eggs in the pan.');
      if(k.sauce) return say('The sauce is already in.');
      k.sauce = {cook:0, scorch:0, sinceStir:0, pasta:null}; k.panT -= (k.panT-ROOM)*0.3; say('Tomatoes into the pan. Hiss!'); }
    else if(id==='egg'){
      if(where==='bowl'){ if(k.bowl.eggs>=12) return say('The bowl is full.'); crack(k.bowl); }
      else { const keep = k.bowl; k.bowl = newBowl(); crack(k.bowl); addEggsToPan(k); k.bowl = keep; }
    }
    else if(id==='butter'||id==='oil'){ if(k.butter) return say('The pan is already greased.'); k.butter = {melt:0, brown:0, oil:id==='oil'}; say(`${id} goes in the pan.`); }
    else if(id==='milk'){ k.bowl.milk = true; say('A splash of milk goes in the bowl.'); }
    else if(where==='board'){ if(k.board.length>=6) return say('The board is full.'); k.board.push({id, chopped:false}); say(`A ${id} goes on the board.`); }
    else { put(where, id); say(`Added ${id}.`); }
  },
  dice: i => { k.board[i].chopped = true; say('Chop chop chop.'); },
  move: (i, where) => { const [it] = k.board.splice(+i,1);
    if(it.id==='garlic' && where==='pan' && !k.eggs){ k.garlic = k.garlic || {n:0, brown:0}; k.garlic.n++; } else put(where, it.id);
    say(`${it.id} into the ${where}.`); },
  clear: () => { k.board = []; say('Board cleared.'); },
  whisk: () => { if(!k.bowl.eggs) return say('Nothing to whisk.'); k.bowl.whisked = true; say('Whisk whisk whisk. Smooth and yellow.'); },
  shell: () => { say(k.bowl.shell?'Got the shell out.':'No shell in there.'); k.bowl.shell = 0; },
  dump: () => { k.bowl = newBowl(); say('Bowl emptied into the bin.'); },
  pour: () => { if(!k.bowl.eggs) return say('There are no eggs in the bowl.'); addEggsToPan(k); station='stove'; say('Eggs are in the pan.'); },
  amt: a => amount = a,
  sp: (where, s) => {
    if(where==='pot'){ k.pot.salt += AMOUNTS[amount]; if(k.pot.pasta) k.pot.pasta.salt = k.pot.salt; return say(`Added ${amount} of salt to the water.`); }
    const spice = where==='bowl' ? k.bowl.spice : k.eggs ? k.eggs.spice : k.looseSpice;
    spice[s] = (spice[s]||0) + AMOUNTS[amount]; say(`Added ${amount} of ${s} to the ${where}.`); },
  stir: () => { if(k.eggs){ stir(k); say('You fold the eggs around the pan.'); } else if(k.sauce){ k.sauce.sinceStir = 0; say('You stir the sauce.'); } else say('Nothing to stir.'); },
  heat: h => { k.heat = h; say(h==='off'?'Burner off. The pan is still hot.':`Burner on ${h}.`); },
  t: n => { if(+n){ k.timer += +n; } else { k.timer = 0; k.running = false; } },
  start: () => { if(!k.timer) return say('Add some time first.'); k.running = !k.running; },
  skip: () => { if(!k.timer) return say('Add some time first.'); k.running = true; while(k.running) step(k); say('DING! Time skipped.'); },
  toss: () => { k.sauce = null; k.garlic = null; k.eggs = null; k.butter = null; k.loose = {}; k.looseSpice = {}; say('Pan scraped into the bin.'); },
  plate: () => {
    if(!k.eggs && !k.sauce) return say('There is nothing to plate.');
    const eggs = !!k.eggs, r = eggs ? scoreEggs(k.eggs, k.butter) : scorePasta(k);
    $('card').innerHTML = box(eggs ? 'SCRAMBLED EGGS' : 'TOMATO GARLIC SPAGHETTI', `<img class="dish" src="${dishPicture(k)}" alt="Your plate"><div class="stars">${r.score}/10</div><ul>${r.notes.map(n=>`<li>${n}</li>`).join('')}</ul>` + btn('close','back to kitchen') + (settings.hard?'':btn('undo','↶ undo')));
    $('card').hidden = false; Object.assign(k, {eggs:null, butter:null, sauce:null, garlic:null, loose:{}, looseSpice:{}, cup:false, heat:'off', dirty:true}); say(''); },
  close: () => { $('card').hidden = true; shelf = null; },
  undo: () => { if(settings.hard) return; if(!history.length) return say('Nothing to undo.'); k = JSON.parse(history.pop()); $('card').hidden = true; say('Undone.'); },
  settings: () => shelf = 'settings',
  reset: () => { if(settings.cleanup) return say('Clean up is on: toss any food, then wash up at the sink.'); k = newKitchen(); station = 'stove'; shelf = null; say('Fresh kitchen.'); $('card').hidden = true; },
  recipe: showRecipe
};
const COOKING = ['use','pour','sp','move','dice','whisk','stir','fill','drain','potstir','save','tossin','splash'];
function act(name, args){
  const before = JSON.stringify(k);
  if(k.wash && [...COOKING,'toss','dump','clear','shell','heat','potheat','emptypot','wash'].includes(name)) say('Still washing up...');
  else if(settings.cleanup && k.dirty && COOKING.includes(name)) say('Those dishes are dirty. Wash them at the sink first.');
  else DO[name](...args);
  if(name!=='undo' && JSON.stringify(k)!==before){ history.push(before); if(history.length>30) history.shift(); }
  render();
}
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-a]'); if(!t) return;
  const [name, ...args] = t.dataset.a.split(':');
  act(name, args);
});
document.addEventListener('keydown', ev => { if(ev.key==='Enter' && (ev.target.id==='tm'||ev.target.id==='ts')) act('set', []); });
document.addEventListener('change', ev => {
  const s = ev.target.dataset.s; if(!s) return;
  settings[s] = ev.target.checked;
  if(s==='hard') history = [];
  localStorage.setItem('cooking-settings', JSON.stringify(settings)); render();
});
document.addEventListener('keydown', ev => {
  if(ev.key!=='Escape') return;
  if(!$('card').hidden) $('card').hidden = true; else if(shelf) shelf = null; else if(!$('recipe').hidden) $('recipe').hidden = true; else station = 'stove';
  render();
});
setInterval(() => {
  const running = k.running, washing = k.wash;
  if(step(k)==='ding') say('DING! Timer done.');
  if(washing && !k.wash) say('All clean.');
  if((running && !k.running) || (washing && !k.wash)) render(); else live();
}, 1000);
render();
