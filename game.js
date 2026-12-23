let k = newKitchen(), station = 'stove', shelf = null, picked = null, amount = 'pinch', history = [];
let settings = {hard:false, labels:true, cleanup:false, ...JSON.parse(localStorage.getItem('cooking-settings') || '{}')};
const $ = id => document.getElementById(id);
const btn = (a, label, on) => `<button data-a="${a}"${on?' class="on"':''}>${label}</button>`;
const box = (title, body) => `<div class="box"><h2>${title}</h2>${body}</div>`;
const art = id => `<canvas id="${id}" class="art" width="96" height="56"></canvas>`;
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

const timerBox = () => '<h2>TIMER</h2><div class="lcd" id="lcd"></div>' + btn('t:30','+30s') + btn('t:60','+1m') + btn('start', k.running?'pause':'start') + btn('skip','skip ▸▸') + btn('t:0','clear');

const PANELS = {
  bowl: () => box('MIXING BOWL', art('pic') + `<p>${bowlText()}</p>` + btn('whisk','whisk') + (k.bowl.eggs ? btn('shell','fish out shell') : '') + btn('pour','pour into pan') + btn('dump','empty into bin')),
  stove: () => box('PAN', art('pic') + '<div id="live"></div>' + btn('use:butter:pan','add butter') + btn('pour','pour bowl into pan') + btn('stir','stir') + btn('plate','plate it') + btn('toss','scrape into bin'))
    + box('HEAT', Object.keys(HEATS).map(h=>btn('heat:'+h, h, h===k.heat)).join('') + timerBox()),
  board: () => box('CUTTING BOARD', art('pic') + (k.board.length
      ? k.board.map((it,i)=>`<p>${it.chopped?'Diced ':'Whole '}${it.id} ${it.chopped ? btn(`move:${i}:bowl`,'to bowl')+btn(`move:${i}:pan`,'to pan') : btn('dice:'+i,'dice')}</p>`).join('') + btn('clear','sweep into bin')
      : '<p class="dim">Nothing on the board.</p>')),
  bin: () => box('BIN', '<p>Throw things away.</p>' + btn('dump','empty the bowl') + btn('toss','scrape the pan') + btn('clear','clear the board')),
  sink: () => box('SINK', art('pic') + `<p id="washing">${k.wash ? '' : k.dirty ? 'The dishes are dirty.' : 'Ready when you are.'}</p>` + btn('wash','wash dishes')),
  oven: () => box('OVEN', '<p class="dim">The oven lights up when muffins arrive.</p>' + timerBox())
};
const WHERE = {bowl:'into the bowl', pan:'into the pan', board:'onto the cutting board'};
const item = id => `<button class="item${picked===id?' on':''}" data-a="pick:${id}"><img src="${sprite(id)}" alt="">${id}</button>`;
function shelfActions(){
  if(!picked) return '<p>Pick something off the shelf.</p>';
  if(shelf==='spices') return `<p><b>${picked}</b>, how much?</p>` + Object.keys(AMOUNTS).map(a=>btn('amt:'+a, a, a===amount)).join('')
    + '<br>' + btn(`sp:bowl:${picked}`,'into the bowl') + btn(`sp:pan:${picked}`,'into the pan');
  return `<p><b>${picked}</b></p>` + (USES[picked] ? USES[picked].map(w=>btn(`use:${picked}:${w}`, WHERE[w])).join('') : '<p class="dim">For a later recipe.</p>');
}
const settingsBox = () => box('SETTINGS',
  `<label><input type="checkbox" data-s="hard"${settings.hard?' checked':''}> Hard mode (no undo)</label>`
  + `<label><input type="checkbox" data-s="labels"${settings.labels?' checked':''}> Show station names</label>`
  + `<label><input type="checkbox" data-s="cleanup"${settings.cleanup?' checked':''}> Clean up (wash dishes instead of resetting)</label>`
  + btn('close','close'));

function live(){
  const el = $('live');
  if(el){
    const parts = [k.eggs ? `<b>${k.eggs.n} egg${k.eggs.n===1?'':'s'}:</b> ${eggLook(k.eggs)}` : (k.butter?'':'No eggs in the pan.'),
      list(k.eggs ? k.eggs.extras : k.loose), butterLook(k), sound(k), smoking(k)?'<b style="color:var(--warn)">SMOKE!</b>':''];
    const html = parts.filter(Boolean).map(p=>`<p>${p}</p>`).join('');
    if(el.innerHTML!==html) el.innerHTML = html;
  }
  if(station==='stove') panPicture($('pic'), k);
  if($('lcd')) $('lcd').textContent = mmss(k.timer);
  if(station==='sink'){ sinkPicture($('pic'), k); if(k.wash) $('washing').textContent = `Scrubbing... ${k.wash}s`; }
  $('clock').textContent = 'TIMER ' + mmss(k.timer) + ' · HEAT ' + k.heat.toUpperCase();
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
  live();
}
function showRecipe(){
  $('recipe').innerHTML = btn('recipe','close ✕') + RECIPES.map(r=>`<h2>${r.name.toUpperCase()}</h2><ul>${r.need.map(n=>`<li>${n}</li>`).join('')}</ul><ol>${r.steps.map(s=>`<li>${s}</li>`).join('')}</ol>`).join('');
  $('recipe').hidden = !$('recipe').hidden;
}
const addTo = (o, id) => o[id] = (o[id]||0) + 1;
function crack(b){
  b.eggs++; b.whisked = false;
  if(Math.random()<0.12){ b.shell++; say('Crack! A bit of shell fell in.'); } else say('Crack!');
}

const DO = {
  wash: () => {
    const b = k.bowl, food = k.eggs || k.butter || k.board.length || b.eggs || b.milk || Object.keys({...b.extras, ...b.spice, ...k.loose, ...k.looseSpice}).length;
    if(food && !k.dirty) return say('Toss the food in the pan, bowl and board first.');
    wash(k); say('Washing up...'); },
  go: s => { if(SHELVES[s]){ shelf = s; picked = null; say(''); } else station = s; },
  pick: id => { picked = id; say(''); },
  use: (id, where) => {
    if(id==='egg'){
      if(where==='bowl'){ if(k.bowl.eggs>=12) return say('The bowl is full.'); crack(k.bowl); }
      else { const keep = k.bowl; k.bowl = newBowl(); crack(k.bowl); addEggsToPan(k); k.bowl = keep; }
    }
    else if(id==='butter'||id==='oil'){ if(k.butter) return say('The pan is already greased.'); k.butter = {melt:0, brown:0, oil:id==='oil'}; say(`${id} goes in the pan.`); }
    else if(id==='milk'){ k.bowl.milk = true; say('A splash of milk goes in the bowl.'); }
    else if(where==='board'){ if(k.board.length>=6) return say('The board is full.'); k.board.push({id, chopped:false}); say(`A ${id} goes on the board.`); }
    else { addTo(where==='bowl' ? k.bowl.extras : k.eggs ? k.eggs.extras : k.loose, id); say(`Added ${id}.`); }
  },
  dice: i => { k.board[i].chopped = true; say('Chop chop chop. Diced.'); },
  move: (i, where) => { const [it] = k.board.splice(+i,1); addTo(where==='bowl' ? k.bowl.extras : k.eggs ? k.eggs.extras : k.loose, it.id); say(`${it.id} into the ${where}.`); },
  clear: () => { k.board = []; say('Board cleared.'); },
  whisk: () => { if(!k.bowl.eggs) return say('Nothing to whisk.'); k.bowl.whisked = true; say('Whisk whisk whisk. Smooth and yellow.'); },
  shell: () => { say(k.bowl.shell?'Got the shell out.':'No shell in there.'); k.bowl.shell = 0; },
  dump: () => { k.bowl = newBowl(); say('Bowl emptied into the bin.'); },
  pour: () => { if(!k.bowl.eggs) return say('There are no eggs in the bowl.'); addEggsToPan(k); station='stove'; say('Eggs are in the pan.'); },
  amt: a => amount = a,
  sp: (where, s) => {
    const spice = where==='bowl' ? k.bowl.spice : k.eggs ? k.eggs.spice : k.looseSpice;
    spice[s] = (spice[s]||0) + AMOUNTS[amount]; say(`Added ${amount} of ${s} to the ${where}.`); },
  stir: () => { if(!k.eggs) return say('Nothing to stir.'); stir(k); say('You fold the eggs around the pan.'); },
  heat: h => { k.heat = h; say(h==='off'?'Burner off. The pan is still hot.':`Burner on ${h}.`); },
  t: n => { if(+n){ k.timer += +n; } else { k.timer = 0; k.running = false; } },
  start: () => { if(!k.timer) return say('Add some time first.'); k.running = !k.running; },
  skip: () => { if(!k.timer) return say('Add some time first.'); k.running = true; while(k.running) step(k); say('DING! Time skipped.'); },
  toss: () => { k.eggs = null; k.butter = null; k.loose = {}; k.looseSpice = {}; say('Pan scraped into the bin.'); },
  plate: () => {
    if(!k.eggs) return say('There is nothing to plate.');
    const r = scoreEggs(k.eggs, k.butter);
    $('card').innerHTML = box('SCRAMBLED EGGS', `<img class="dish" src="${dishPicture(k.eggs)}" alt="Your plate of eggs"><div class="stars">${r.score}/10</div><ul>${r.notes.map(n=>`<li>${n}</li>`).join('')}</ul>` + btn('close','back to kitchen') + (settings.hard?'':btn('undo','↶ undo')));
    $('card').hidden = false; k.eggs = null; k.butter = null; k.heat = 'off'; k.dirty = true; say(''); },
  close: () => { $('card').hidden = true; shelf = null; },
  undo: () => { if(settings.hard) return; if(!history.length) return say('Nothing to undo.'); k = JSON.parse(history.pop()); $('card').hidden = true; say('Undone.'); },
  settings: () => shelf = 'settings',
  reset: () => { if(settings.cleanup) return say('Clean up is on: toss any food, then wash up at the sink.'); k = newKitchen(); station = 'stove'; shelf = null; say('Fresh kitchen.'); $('card').hidden = true; },
  recipe: showRecipe
};
const COOKING = ['use','pour','sp','move','dice','whisk','stir'];
function act(name, args){
  const before = JSON.stringify(k);
  if(k.wash && [...COOKING,'toss','dump','clear','shell','heat','wash'].includes(name)) say('Still washing up...');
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
