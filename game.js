let k = newKitchen(), station = null, shelf = null, picked = null, amount = 'pinch', measure = {}, query = '', history = [], recipeAt = null, tasted = '', wiping = false;
const load = (key, empty) => ({...empty, ...JSON.parse(localStorage.getItem(key) || '{}')});
const KEYS = {pantry:'w', bowl:'b', board:'e', fridge:'f', oven:'v', stove:'t', sink:'s', spices:'c', cupboard:'p'};
const ticked = new Set();   // steps crossed off, when the checklist is on
let settings = load('cooking-settings', {hard:false, labels:true, cleanup:false, sfx:6, music:5});
settings.keys = {...KEYS, ...settings.keys};
// The music: file in sfx/, name in Settings, and a level that evens out how loud each one is.
const SONGS = [{file:'music', name:'Bossa Nova', level:1}, {file:'jazz1', name:'Jazz I', level:0.55},
  {file:'french', name:'French Cafe', level:1}, {file:'jazz2', name:'Jazz II', level:0.53}];
settings.songs = {music:true, jazz1:true, french:true, jazz2:true, ...settings.songs};
const anySong = () => SONGS.some(s=>settings.songs[s.file]);
// the next ticked song from position i, going forwards (1) or backwards (-1)
function findSong(i, way=1){
  for(let n=0;n<SONGS.length;n++){ const j = (i+n*way+SONGS.length*2)%SONGS.length; if(settings.songs[SONGS[j].file]) return j; }
  return -1;
}
let scores = load('cooking-scores', {eggs:[], pasta:[], pancakes:[], chili:[], muffins:[], stirfry:[]});
const $ = id => document.getElementById(id);
const btn = (a, label, on) => `<button data-a="${a}"${on?' class="on"':''}>${label}</button>`;
// "plate it" only shows where there is food
const hasFood = from => from==='pan' ? !!(k.eggs || k.butter || k.sauce || k.garlic || k.noodles || k.meat.pan || k.chicken || k.broccoli || k.glaze || k.cakes.length || k.stack.length || any(k.loose) || any(k.looseSpice))
  : from==='pot' ? !!(k.meat.pot || k.stew || any(k.potStuff) || any(k.potSpice) || k.drained || (k.pot && k.pot.pasta))
  : from==='oven' ? !!k.tin : from==='bowl' && !bowlEmpty();
const plateBtn = from => hasFood(from) ? `<button class="plate" data-a="plate:${from}">plate it</button>` : '';
const box = (title, body) => `<div class="box"><h2>${title}</h2>${body}</div>`;
const art = (id, tall) => `<canvas id="${id}" class="art${tall?' tall':''}" width="96" height="${tall?80:56}"></canvas>`;
const heats = (a, now) => '<h2>HEAT</h2>' + Object.keys(HEATS).map(h=>btn(a+':'+h, h, h===now)).join('');
const say = t => { $('msg').textContent = t; if($('popmsg')) $('popmsg').textContent = t; };
const mmss = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
// Amounts read as kitchen fractions: 3/4, 1 1/2. Sixteenths are the smallest measure.
const frac = v => { let n = Math.round(v*16), d = 16; const w = Math.floor(n/d); n %= d;
  while(n && n%2===0){ n/=2; d/=2; }
  const t = Math.round(v*3);   // thirds of a cup
  if(Math.abs(v*3-t)<0.001 && t%3) return `${t>3 ? Math.floor(t/3)+' ' : ''}${t%3}/3`;
  return n ? `${w ? w+' ' : ''}${n}/${d}` : `${w}`; };
const list = o => Object.entries(o).map(([n,v])=> n==='sugar' && v>=12 ? `sugar ${frac(v/48)} cup` : UNIT[n] ? `${n} ${frac(v)} ${UNIT[n]}` : `${n} ×${v}`).join(', ');
const seasoning = sp => Object.entries(sp).map(([s,v])=>`${s} ${frac(v)} tsp`).join(', ');
// What went into the pan, oldest first, so it can be drawn in that order.
const lay = id => k.panOrder = [...(k.panOrder||[]).filter(x=>x!==id), id];
const addTo = (o, id, n=1) => { const v = (o[id]||0) + n; delete o[id]; if(o===k.loose) lay(id); return o[id] = v; };
const any = o => Object.keys(o).length > 0;
const panFull = () => !!(k.eggs || k.butter || k.sauce || k.garlic || k.noodles || k.meat.pan || k.chicken || k.broccoli || k.aside || k.glaze || any(k.loose) || any(k.looseSpice) || k.cakes.length);
const potFull = () => !!(k.pot || k.meat.pot || k.stew || any(k.potStuff) || any(k.potSpice));
const making = id => k.recipe===id;
// Which dishes still have food in them. Seasoning counts unless it is dissolved in a liquid.
const RUNNY = ['water','milk','oil','vanilla','soy sauce','honey','sesame oil'];
// these become the stir-fry sauce when they meet chicken or broccoli
const SAUCY = ['soy sauce','honey','sesame oil','cornstarch','water'];
const glaze = () => k.glaze || (k.glaze = {cook:0, x:{}});
function withFood(){
  const b = k.bowl, solid = o => Object.keys(o).some(n=>!RUNNY.includes(n));
  return [
    ['pan', k.eggs || k.sauce || k.garlic || k.noodles || k.meat.pan || k.chicken || k.broccoli || k.aside || k.glaze || k.cakes.length || solid(k.loose) || (k.butter && k.butter.butter) || (any(k.looseSpice) && !any(k.loose) && !k.butter)],
    ['pot', k.meat.pot || k.stew || k.drained || (k.pot && k.pot.pasta) || solid(k.potStuff) || (any(k.potSpice) && !k.pot && !any(k.potStuff))],
    ['bowl', b.eggs || solid(b.extras) || (any(b.spice) && !b.milk && !any(b.extras))],
    ['cutting board', k.board.length], ['muffin tin', k.tin], ['pancake stack', k.stack.length]
  ].filter(([,full])=>full).map(([name])=>name);
}
const bowlEmpty = () => { const b = k.bowl; return !b.eggs && !b.milk && !any(b.extras) && !any(b.spice); };
// Where loose ingredients collect for each vessel.
const heap = where => where==='bowl' ? k.bowl.extras : where==='pot' ? k.potStuff : k.eggs ? k.eggs.extras : k.loose;
const creamable = b => b.extras.sugar && b.extras.butter && !b.extras.flour && !b.eggs && !b.milk && !b.creamed;
const beatable = b => b.creamed && b.eggs && !b.extras.flour && !b.beaten;
const whiskName = b => b.extras.flour ? 'mix batter' : 'whisk';
const bowlText = () => { const b = k.bowl, x = list(b.extras);
  if(!b.eggs && !b.milk && !x && !any(b.spice)) return 'Empty.';
  return `${b.eggs} egg${b.eggs===1?'':'s'}${b.milk?', '+list({milk:b.milk}):''}${x?', '+x:''}, ${b.extras.flour ? (b.mixed?(b.mixed>1?'mixed hard':'just combined'):'not mixed')+(b.folded?', chips folded in':'') : b.beaten ? 'eggs beaten in' : b.creamed && !b.eggs ? 'light and fluffy' : b.whisked?'whisked':'not whisked'}.${b.shell?' There is shell in it!':''}<br>Seasoning: ${seasoning(b.spice)||'none'}`; };

// name, station id, left/top/width/height in scene pixels
const SPOTS = [['PANTRY','pantry',3,10,40,88],['SPICES','spices',47,14,37,35],['BOARD','board',49,60,24,37],['BOWL','bowl',76,52,26,45],
  ['SINK','sink',103,56,26,41],['CUPBOARD','cupboard',130,75,27,22],['STOVE','stove',158,55,36,21],['OVEN','oven',158,76,36,21],['BIN','bin',198,73,15,23],['FRIDGE','fridge',214,24,23,72],['CLOCK','clock',197,6,17,17]];
$('set').insertAdjacentHTML('beforeend', SPOTS.map(([n,id,x,y,w,h]) =>
  `<button class="spot" data-a="go:${id}" aria-label="${n}" style="left:${x/2.4}%;top:${y/1.12}%;width:${w/2.4}%;height:${h/1.12}%"><span>${n}</span></button>`).join(''));

const timerBox = () => box('TIMER', '<canvas id="lcd" class="lcd" width="128" height="56" role="img" aria-label="timer"></canvas>'
  + `<p><input id="tm" type="number" min="0" max="99" value="${Math.floor(k.timer/60)}" aria-label="minutes"> min <input id="ts" type="number" min="0" max="59" value="${k.timer%60}" aria-label="seconds"> sec ${btn('set','set')}</p>`
  + btn('t:30','+30s') + btn('t:60','+1m') + btn('t:300','+5m') + btn('start', k.running?'pause':'start') + btn('skip','skip ▸▸') + btn('t:0','clear'));

const stowBtn = v => `<p>${btn('stow:'+v, 'put away the '+v)}</p>`;
const panBox = () => box('PAN', art('pic',true) + '<div id="live"></div>' + btn('use:butter:pan:1','add butter') + (k.bowl.extras.flour ? btn('ladle','ladle batter') : btn('pour','pour bowl into pan'))
  + (k.cakes.length ? btn('flip','flip') + btn('lift','stack them') : '')
  + (k.drained ? btn('tossin','add spaghetti') : '')
  + (making('pasta') && k.cup && k.sauce && k.sauce.pasta && !k.sauce.pasta.splash ? btn('splash','splash of pasta water') : '')
  + (k.broccoli && !k.glaze ? btn('aside','set broccoli aside') : '') + (k.aside ? btn('back','add broccoli back') : '')
  + btn('stir','stir') + (k.meat.pan || k.chicken ? btn('temp:pan','check temperature') : '') + plateBtn('pan') + btn('toss','scrape into bin') + heats('heat', k.heat));
const potBox = () => box('POT', art('potpic',true) + '<div id="potlive"></div>'
  + (potFull() ? btn('potstir','stir') : '') + (making('pasta') && k.pot && k.pot.pasta ? btn('taste','taste a strand') + (k.cup?'':btn('save','save pasta water')) : '')
  + (k.meat.pot ? btn('temp:pot','check temperature') : '') + plateBtn('pot') + btn('go:sink','to the sink') + (potFull() ? btn('emptypot','pour it out') : '') + heats('potheat', k.potHeat));

const PANELS = {
  bowl: () => box('MIXING BOWL', art('pic') + `<p>${bowlText()}</p>` + btn('whisk', whiskName(k.bowl)) + (k.bowl.extras.flour && k.bowl.extras['chocolate chips'] ? btn('fold','fold in chocolate chips') : '') + (k.bowl.eggs ? btn('shell','fish out shell') : '') + (k.bowl.extras.flour ? (making('muffins') ? '' : btn('ladle','ladle into pan')) + (making('muffins') || k.bowl.extras['chocolate chips'] ? btn('scoop','scoop into muffin tin') : '') : btn('pour','pour into pan')) + btn('pour:pot','pour into pot') + plateBtn('bowl') + btn('dump','empty into bin')),
  stove: () => (k.panOut ? panBox().replace(/<\/div>$/, stowBtn('pan')+'</div>') : '') + (k.potOut ? potBox().replace(/<\/div>$/, stowBtn('pot')+'</div>') : '')
    + (k.panOut || k.potOut ? '' : box('STOVE', '<p>Nothing on the stove.</p>' + btn('go:cupboard','open the cupboard'))) + timerBox(),
  board: () => box('CUTTING BOARD', art('pic') + (k.board.length
      ? k.board.map((it,i)=>`<p>${it.chopped?(it.id==='garlic'?'Sliced ':'Diced '):'Whole '}${it.id} ${it.chopped ? ['bowl','pan','pot'].map(w=>btn(`move:${i}:${w}`,'to '+w)).join('') : btn('dice:'+i, it.id==='garlic'?'slice':'dice')}</p>`).join('') + btn('clear','sweep into bin')
      : '<p class="dim">Nothing on the board.</p>')),
  cupboard: () => box('CUPBOARD', art('pic') + ['pan','pot'].map(v=>btn('stow:'+v, (k[v+'Out']?'put away the ':'take out the ')+v)).join('')),
  bin: () => box('BIN', '<p>Throw things away.</p>' + btn('dump','empty the bowl') + btn('bintoss','scrape the pan and stack') + btn('emptypot','empty the pot') + btn('clear','clear the board') + (k.tin ? btn('dumptin','throw muffins out') : '')),
  sink: () => box('SINK', art('pic') + `<p id="washing">${k.wash ? '' : k.dirty ? 'The dishes are dirty.' : 'Ready when you are.'}</p>` + btn('wash','wash dishes') + btn('water','water')
    + btn('fill','fill the pot') + (making('pasta') || (k.pot && k.pot.pasta) ? btn('drain','drain the spaghetti') : '') + (picked==='water' ? shelfActions() : '')),
  oven: () => box('OVEN', art('pic',true) + '<div id="ovenlive"></div>' + (k.tin ? btn(k.tin.in?'tinout':'tinin', k.tin.in?'take the tin out':'put the tin in') + btn('poke','toothpick test') + plateBtn('oven') + btn('dumptin','throw muffins out') : '')
    + '<h2>TEMPERATURE</h2>' + ['off','350','375','400','425'].map(t=>btn('oventemp:'+t, t==='off'?t:t+'°F', t===k.oven)).join('')) + timerBox()
};
const WHERE = {bowl:'into the bowl', pan:'into the pan', board:'onto the cutting board', pot:'into the pot'};
const item = id => `<button class="item${picked===id?' on':''}" data-a="pick:${id}" data-name="${id}"><img src="${sprite(id)}" alt="">${id}</button>`;
// Hide what doesn't match the search, then finish the last row.
function search(){
  const items = [...document.querySelectorAll('#pop .item[data-name]')];
  items.forEach(el => el.hidden = !el.dataset.name.includes(query.trim().toLowerCase()));
  const n = items.filter(el=>!el.hidden).length;
  document.querySelectorAll('#pop .filler').forEach((el,i) => el.hidden = i >= (4-n%4)%4);
  $('none').hidden = n>0;
}
// Empty spaces finish the last row so its shelf runs the whole width.
const shelves = ids => `<input id="search" type="search" placeholder="Search..." aria-label="search" autocomplete="off"><p id="none" class="dim">Nothing matches.</p><div class="shelf ${shelf}">${ids.map(item).join('')}${'<span class="item filler"></span>'.repeat(3)}</div>`;
function shelfActions(){
  if(!picked) return '<p>Pick something off the shelf.</p>';
  if(shelf==='spices') return `<p><b>${picked}</b>, how much?</p>` + Object.keys(AMOUNTS).map(a=>btn('amt:'+a, a, a===amount)).join('')
    + '<br>' + MIX.map(w=>btn(`sp:${w}:${picked}`, WHERE[w])).join('');
  const sizes = MEASURES[picked];
  return `<p><b>${picked}</b>${sizes?', how much?':''}</p>` + (sizes ? Object.keys(sizes).map(a=>btn('measure:'+a, a, a===(measure[picked]||Object.keys(sizes)[0]))).join('') + '<br>' : '') + USES[picked].map(w=>btn(`use:${picked}:${w}`, WHERE[w])).join('');
}
const volumeName = v => v || 'mute';
const settingsBox = () => box('SETTINGS',
  `<button class="x" data-a="close">close ✕</button>`
  + '<h2>AUDIO</h2>'
  + `<label>Sound effects <input type="range" min="0" max="10" step="1" value="${settings.sfx}" data-vol> <b id="vol">${volumeName(settings.sfx)}</b></label>`
  + `<label>Music <input type="range" min="0" max="10" step="1" value="${settings.music}" data-music> <b id="musicvol">${volumeName(settings.music)}</b></label>`
  + '<h2>SET LIST</h2>' + SONGS.map(s=>`<label><input type="checkbox" data-song="${s.file}"${settings.songs[s.file]?' checked':''}> ${s.name}</label>`).join('')
  + '<h2>SHORTCUTS</h2><p class="dim">Type a new letter to change one. R is recipes, N resets, = plays or pauses music.</p><div class="keys">'
  + Object.keys(KEYS).map(id=>`<label><input type="text" data-key="${id}" value="${settings.keys[id]}" aria-label="${id} shortcut">${id}</label>`).join('') + '</div>'
 
  + (window.tvSettings ? tvSettings() : '')
  + '<h2 class="other">OTHER</h2>'
  + `<label><input type="checkbox" data-s="hard"${settings.hard?' checked':''}> Hard mode (no undo)</label>`
  + `<label><input type="checkbox" data-s="labels"${settings.labels?' checked':''}> Show station names</label>`
  + `<label><input type="checkbox" data-s="checklist"${settings.checklist?' checked':''}> Recipe checklist (tick off steps)</label>`
  + `<label><input type="checkbox" data-s="cleanup"${settings.cleanup?' checked':''}> Clean up (wash dishes instead of resetting)</label>`
  + `<p><button data-a="tutorial">replay tutorial</button></p>`
  + `<p><button data-a="changelog">changelog</button></p>`
  + `<p><button class="danger" data-a="factory">${wiping ? 'click again to erase everything' : 'factory reset'}</button>${wiping ? btn('keep','cancel') : ''}</p><p class="dim">Erases scores, unlocks and settings in this browser.</p>`).replace('class="box"','class="box settings"');

function fill(id, parts){
  const html = parts.filter(Boolean).map(p=>`<p>${p}</p>`).join('');
  if($(id) && $(id).innerHTML!==html) $(id).innerHTML = html;
}
// Looping sounds follow what is happening in the kitchen, whichever station you are at.
const noises = {}, POT = ['pothot','pothotter','potboil'];
function hum(name, on, options){
  if(on && !noises[name]) noises[name] = SFX.loop(name, options);
  else if(!on && noises[name]){ noises[name].stop(); noises[name] = null; }
}
function soundscape(){
  // a hot empty pan only whispers; food or fat makes it sizzle, louder the hotter it is
  const hot = k.panOut && !k.wash && k.panT>=80, food = !!(k.butter || k.eggs || k.sauce || k.garlic || k.noodles || k.meat.pan || k.chicken || k.broccoli || k.glaze || any(k.loose) || k.cakes.length);
  // everything in the background turns down while you read the score card
  const duck = !$('card').hidden && $('card').querySelector('.dish') ? 0.2 : 1;
  const strength = duck * (!food ? 0.15 : k.panT<130 ? 0.45 : k.panT<190 ? 0.7 : 1);
  // chili ingredients sizzle in a dry pot until the tomatoes go in
  const fry = k.potOut && !k.wash && !k.pot && !k.stew && k.potT>=110 && !!(k.meat.pot || k.potStuff.onion);
  const loudest = Math.max(hot ? strength : 0, fry ? duck*0.7 : 0);
  hum('sizzle', hot||fry, {strength:loudest}); if(hot||fry) noises.sizzle?.strength(loudest);
  // the pot moves from hot to hotter to boiling, each handing over to the next
  const temp = !k.potOut || k.wash ? 0 : k.pot ? k.pot.temp : !k.stew ? (k.potStuff.water ? Math.min(99, k.potT) : 0) : k.potT>=150 ? 85 : k.potT>=100 ? 60 : 0;
  const stage = temp>=99 ? 'potboil' : temp>=80 ? 'pothotter' : temp>=50 ? 'pothot' : null;
  const starting = !POT.some(n=>noises[n]);
  for(const n of POT){
    if(n===stage && !noises[n]) noises[n] = SFX.loop(n, {strength:duck, fadeIn:starting ? 2 : 1.5});
    else if(n!==stage && noises[n]){ noises[n].stop(stage ? 1.5 : 2.5); noises[n] = null; }
    noises[n]?.strength(duck);
  }
}
const LIQUID = ['water','milk','oil','vanilla','soy sauce','honey','sesame oil','crushed tomatoes'], drawer = x => x==='fridge' || x==='pantry';
// The sound a button makes: its own effect if the action has one, otherwise the click.
function soundFor(name, args, changed, before){
  if(name==='go' && drawer(args[0])) return 'drawer';
  if(changed){
    if(name==='use') return args[0]==='egg' ? 'crack' : LIQUID.includes(args[0]) ? 'milk' : 'button';
    if(name==='stow') return 'panaway';
    if(name==='tinin' || name==='tinout') return 'panaway';
    if(name==='ladle' || name==='scoop' || (name==='pour' && (before.bowl.eggs || before.bowl.milk || before.bowl.extras.oil || before.bowl.extras.vanilla || before.bowl.extras.water || before.bowl.extras['soy sauce']))) return 'pour';
    if(['toss','bintoss','dump','emptypot','clear','dumptin'].includes(name)) return 'sweep';
    if(name==='sp') return 'season';
    if(name==='dice') return 'chop';
    if(name==='fill' || name==='wash') return 'faucet';
    if(name==='skip') return 'ding';
    if(name==='plate') return 'jingle';
  }
  const free = !(settings.cleanup && k.dirty) && !k.wash;
  if(name==='whisk' && free && !bowlEmpty()) return 'whisk';
  if(name==='fold' && free && changed) return 'stir';
  if(free && ((name==='stir' && panFull()) || (name==='potstir' && potFull()))) return 'stir';
  return 'button';
}
function live(){
  soundscape();
  if(typeof music!=='undefined') musicLevel();
  if(station==='stove'){
    const sauce = k.sauce, pot = k.pot;
    if(k.panOut){
      fill('live', [k.eggs ? `<b>${k.eggs.n} egg${k.eggs.n===1?'':'s'}:</b> ${eggLook(k.eggs)}` : '',
        sauce ? sauceLook(sauce) : '', k.garlic ? garlicLook(k.garlic.brown) : '', sauce && sauce.pasta ? 'The spaghetti is in the sauce.' : k.noodles ? 'Spaghetti is in the pan.' : '', k.meat.pan ? beefLook(k.meat.pan, k.meat.pan.burn) : '',
        k.chicken ? chickenLook(k.chicken) : '', k.broccoli ? broccoliLook(k.broccoli) : '', k.aside ? 'The broccoli is set aside.' : '', k.glaze ? glazeLook(k.glaze) : '',
        panFull() ? '' : 'The pan is empty.', ...k.cakes.map((c,i)=>`Pancake ${i+1} ${cakeLook(c)}`), k.stack.length ? `Stacked: ${k.stack.length}` : '', list(k.eggs ? k.eggs.extras : k.loose), seasoning(k.eggs ? k.eggs.spice : k.looseSpice),
        butterLook(k), sound(k), smokeFrom(k).pan?'<b style="color:var(--warn)">SMOKE!</b>':'']);
      panPicture($('pic'), k);
    }
    if(k.potOut){
      fill('potlive', [pot ? potLook(pot) : k.potStuff.water && !k.stew && !(k.rice?.cook>900) ? (k.rice && k.potHeat==='low' && k.potT>=99 ? 'The water is simmering gently.' : potLook({temp:Math.min(100,k.potT)})) : potFull() ? '' : 'The pot is empty. Fill it at the sink.',
        k.meat.pot ? beefLook(k.meat.pot, k.char.burn) : '', k.potStuff.onion && !k.stew ? onionLook(k.soft) : '', k.stew ? stewLook(k.stew, k.potT) : '',
        k.rice ? riceLook(k.rice, k.potStuff.water) : '',
        smokeFrom(k).pot ? '<b style="color:var(--warn)">SMOKE!</b>' : '', pot && pot.pasta ? 'Spaghetti is in.' : '',
        list(k.potStuff), seasoning(k.potSpice), pot && pot.pasta ? tasted : '', k.drained ? 'The spaghetti is drained and waiting.' : '']);
      potPicture($('potpic'), k);
    }
  }
  if(station==='oven'){
    fill('ovenlive', [k.oven==='off' ? 'The oven is off.' : k.ovenT < +k.oven-10 ? `Preheating: ${Math.round(k.ovenT)}°F of ${k.oven}°F.` : `The oven is at ${k.oven}°F.`,
      k.tin ? `${k.tin.cups} muffins ${k.tin.in?'in the oven':'in the tin, on the counter'}. ${muffinLook(k.tin)}` : 'No muffin tin yet. Make batter in the bowl.',
      smokeFrom(k).oven ? '<b style="color:var(--warn)">SMOKE!</b>' : '']);
    ovenPicture($('pic'), k);
  }
  if($('lcd')) clockPicture($('lcd'), k.timer);
  if(station==='sink'){ sinkPicture($('pic'), k); if(k.wash) $('washing').textContent = `Scrubbing... ${k.wash}s`; }
  scenePicture($('scene'), k);
  if($('face')){ const now=new Date(); bigClockPicture($('face'), now); $('digital').textContent = now.toLocaleTimeString(); }
}
function render(){
  const typing = document.activeElement?.id==='search';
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
    const scrolled = $('pop').querySelector('.shelf.'+shelf)?.scrollTop || 0;
    const settingsAt = $('pop').querySelector('.box.settings')?.scrollTop || 0;
    $('pop').innerHTML = shelf==='settings' ? settingsBox() : shelf==='clock' ? box('CLOCK',
      '<canvas id="face" class="face" width="96" height="96" role="img" aria-label="clock"></canvas><p id="digital"></p>' + btn('close','close')) : box(shelf.toUpperCase(),
      `${shelves(SHELVES[shelf])}${shelfActions()}<p id="popmsg" role="status">${note}</p>` + btn('close','close') + (settings.hard?'':btn('undo','↶ undo')));
    if(shelf==='settings') $('pop').querySelector('.box').scrollTop = settingsAt;
    if(SHELVES[shelf]){ $('search').value = query; search(); $('pop').querySelector('.shelf').scrollTop = scrolled; if(typing) $('search').focus({preventScroll:true}); }
  } else $('pop').innerHTML = '';
  document.querySelectorAll('.spot').forEach(g=>{ g.classList.toggle('on', g.dataset.a==='go:'+station); g.firstChild.hidden = !settings.labels || g.dataset.a==='go:clock'; });
  $('undo').hidden = settings.hard;
  $('reset').hidden = settings.cleanup;
  live();
}
// A picture of each dish done by the book, for its recipe card.
function finished(id){
  const d = newKitchen();
  if(id==='eggs') d.eggs = {n:3, bottom:85, top:85, brown:0, whisked:true, shell:0, spice:{pepper:0.06}, extras:{}};
  if(id==='pasta'){ d.sauce = {cook:500, scorch:0, pasta:{boxes:1}}; d.loose = {basil:1, cheese:1}; }
  if(id==='pancakes') d.stack = Array(6).fill({a:120, b:120, flips:1});
  if(id==='muffins') d.tin = {inside:1800, brown:1800, cups:12, batter:{extras:{'chocolate chips':1}}};
  if(id==='stirfry'){ d.chicken = {n:1, cook:500, burn:0}; d.broccoli = {n:2, cook:300, burn:0}; d.glaze = {cook:90, x:{}}; d.garlic = {n:4, brown:55}; d.panOrder = ['chicken','garlic','broccoli']; d.looseSpice = {salt:0.0625, pepper:0.0625}; d.rice = {cook:1100, burn:0}; }
  if(id==='chili'){ d.stew = {cook:2400}; d.meat.pot = {n:1, cook:150}; d.potStuff = {'kidney beans':1}; }
  return foodIcon(d);
}
function tracker(id){
  const all = scores[id];
  return `<p class="scores">${all.length ? `Best ${Math.max(...all)}/10 · made ${all.length}×<br>Last: ${all.slice(-5).reverse().join(', ')}` : 'No scores yet.'}</p>`;
}
// Scrambled eggs come first; an 8/10 on them opens spaghetti and pancakes; an 8/10 on spaghetti opens chili.
const NEEDS = {pasta:'eggs', pancakes:'eggs', chili:'pasta', stirfry:'pasta', muffins:'pancakes'};
let allOpen = !!localStorage.getItem('cooking-unlocked');
const unlocked = id => allOpen || !NEEDS[id] || scores[NEEDS[id]].some(n=>n>=8);
const openCount = () => RECIPES.filter(r=>unlocked(r.id)).length;
// Not cooking: just the dish panels, and the basics of the one you click.
// Cooking: that recipe in full, with the panels out of the way.
// how much has gone in, to one place or all told
const amountIn = key => Object.entries(k.added).reduce((n,[a,q]) => n + (key.includes('@') ? a===key : a.split('@')[0]===key)*q, 0);
const marked = step => step.replace(/\{([^:|}]+)\|([^:}]+):([^}]+)\}/g, (m,key,need,words) => amountIn(key)>=+need-0.001 ? `<b class="got">${words}</b>` : words);
function drawRecipe(){
  const cooking = RECIPES.find(x=>x.id===k.recipe), r = cooking || RECIPES[recipeAt];
  const basics = r ? `<h3>${r.name.toUpperCase()}</h3><p class="dim">${r.info}</p>${cooking ? btn('quit','stop this recipe') : `<button class="start" data-a="begin:${r.id}">start cooking!</button>`}${tracker(r.id)}` : '';
  $('recipe').innerHTML = btn('recipe','close ✕') + (!cooking
    ? '<h2>RECIPES</h2><div class="cards">' + RECIPES.map((x,i)=>`<button data-a="choose:${i}"${unlocked(x.id) ? (i===recipeAt?' class="on"':'') : ' class="locked" disabled'}><img class="thumb" src="${finished(x.id)}" alt="">${unlocked(x.id) ? x.name : '🔒 '+x.name}</button>`).join('') + '</div>'
      + (!unlocked('pasta') ? '<p class="dim">Score 8/10 on scrambled eggs to unlock spaghetti and pancakes.</p>'
        : !unlocked('chili') ? '<p class="dim">Score 8/10 on tomato garlic spaghetti to unlock chili and stir-fry.</p>' : '')
      + (unlocked('pasta') && !unlocked('muffins') ? '<p class="dim">Score 8/10 on pancakes to unlock muffins.</p>' : '') + basics
    : basics + `<h2>YOU NEED</h2><ul class="need">${r.need.map(([i,t])=>`<li><img src="${sprite(i)}" alt="">${t}</li>`).join('')}</ul>`
      + `<h2>METHOD</h2>` + (settings.checklist
        ? `<ul class="checks">${r.steps.map((t,i)=>`<li><label><input type="checkbox" data-step="${i}"${ticked.has(i)?' checked':''}><span>${marked(t)}</span></label></li>`).join('')}</ul>`
        : `<ol>${r.steps.map(t=>`<li>${marked(t)}</li>`).join('')}</ol>`)
      + (r.sources.length ? '<h2>BASED ON</h2>' + r.sources.map(([t,u])=>`<p><a href="${u}" target="_blank" rel="noopener">${t}</a></p>`).join('') : ''));
}
// Opening the tab starts with nothing picked.
function showRecipe(){ $('recipe').hidden = !$('recipe').hidden; recipeAt = null; }
function crack(b){
  b.eggs++; b.whisked = false;
  if(Math.random()<0.18){ b.shell++; say(`Crack! A bit of shell fell in. ${b.eggs} in the bowl.`); } else say(`Crack! ${b.eggs} egg${b.eggs===1?'':'s'} in the bowl.`);
}

const DO = {
  // Liquids can go straight down the drain; food has to be emptied first.
  wash: () => {
    const left = withFood();
    if(left.length && !k.dirty) return say(`Empty the ${left.length>1 ? left.slice(0,-1).join(', ')+' and '+left.at(-1) : left[0]} first.`);
    wash(k); say('Washing up...'); },
  go: s => { if(s==='clock') shelf = s; else if(SHELVES[s]){ shelf = s; picked = null; query = ''; say(''); } else { station = s; if(s==='sink') picked = null; } },
  pick: id => { picked = id; say(''); },
  water: () => { picked = 'water'; say(''); },
  choose: i => { recipeAt = +i; },
  begin: id => {
    if(!unlocked(id)) return;
    k.recipe = id; k.added = {}; tasted = ''; ticked.clear();
    // set out only what the dish needs
    k.panOut = true;
    if(id==='pasta' || id==='chili' || id==='stirfry') k.potOut = true; else if(!potFull()){ k.potOut = false; k.potHeat = 'off'; }
    if((id==='chili' || id==='muffins') && !panFull()){ k.panOut = false; k.heat = 'off'; }
    say('Recipe started.'); },
  measure: a => { measure[picked] = a; },
  ladle: () => {
    if(!k.panOut) return say('Take the pan out of the cupboard first.');
    if(!k.bowl.extras.flour) return say('There is no batter in the bowl.');
    if(!k.bowl.milk && !k.bowl.eggs) return say('That is dry flour. Add the wet ingredients.');
    if(k.eggs || k.sauce) return say('The pan is busy.');
    if(k.cakes.length>=3) return say('The pan is full.');
    ladle(k); station = 'stove'; say('A ladle of batter. Hiss.'); },
  scoop: () => {
    if(k.tin) return say('The muffin tin is already full.');
    if(!k.bowl.extras.flour) return say('There is no batter in the bowl.');
    if(!k.bowl.milk && !k.bowl.eggs) return say('That is dry flour. Add the wet ingredients.');
    scoop(k); station = 'oven'; say(`Batter scooped into ${k.tin.cups} muffin cups.`); },
  oventemp: t => { k.oven = t; say(t==='off' ? 'Oven off.' : `Oven set to ${t}°F.`); },
  tinin: () => { if(!k.tin) return; k.tin.in = true; if(k.tin.inside<60) k.tin.cold = k.ovenT<405; say('The tin goes in.'); },
  tinout: () => { if(!k.tin) return; k.tin.in = false; say('Muffins out of the oven.'); },
  poke: () => { if(k.tin) say('The toothpick ' + toothpick(k.tin)); },
  dumptin: () => { k.tin = null; say('Muffins into the bin.'); },
  flip: () => { k.cakes.forEach(c=>c.flips++); say('Flip!'); },
  lift: () => { k.stack.push(...k.cakes); k.cakes = []; say(`${k.stack.length} on the stack.`); },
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
    if(k.meat.pot || k.stew) return say('The pot has food in it. Empty it first.');
    k.pot = {temp:ROOM, pasta:null, t:0}; tasted = ''; delete k.potStuff.water;
    const n = k.potStuff.pasta; if(n){ delete k.potStuff.pasta; dropPasta(n); }
    say('The pot is full of water and on the back burner.'); },
  drain: () => { const q = k.pot && k.pot.pasta; if(!q) return say('There is no spaghetti to drain.');
    const {salt=0, ...others} = k.potSpice;
    k.drained = {...q, salt, extra: any(others) || Object.entries(k.potStuff).some(([n,v]) => n!=='butter' || v>4)};
    k.pot = null; k.potStuff = {}; k.potSpice = {}; k.potHeat = 'off'; station = 'stove'; say('Drained. The spaghetti is in the colander.'); },
  potheat: h => { k.potHeat = h; say(h==='off'?'Pot burner off.':`Pot burner on ${h}.`); },
  potstir: () => { if(k.pot && k.pot.pasta) k.pot.pasta.stirs++; k.char.since = 0; if(k.meat.pot || k.stew) k.char.stirs++;
    say(k.meat.pot && !k.stew ? 'You break up the beef and stir.' : 'You give the pot a stir.'); },
  temp: where => { if(where==='pan' && k.chicken) return say(`Thermometer: ${chickenDegrees(k.chicken)}°F. Chicken is safe at 165°F.`);
    const q = k.meat[where]; if(q) say(`Thermometer: ${degrees(q)}°F. Ground beef is safe at 160°F.`); },
  aside: () => { if(!k.broccoli) return; k.aside = k.broccoli; k.broccoli = null; say('Broccoli set aside on a plate.'); },
  back: () => { if(!k.aside) return; if(!k.panOut) return say('Take the pan out of the cupboard first.'); k.broccoli = k.aside; k.aside = null; lay('broccoli'); say('Broccoli back in the pan.'); },
  taste: () => { tasted = 'You taste a strand: ' + pastaLook(k.pot.pasta.cook); say(tasted); },
  save: () => { k.cup = true; say('You scoop out a cup of cloudy pasta water.'); },
  emptypot: () => { Object.assign(k, {stew:null, rice:null, soft:0, char:{since:0, burn:0, stirs:0}}); k.meat.pot = null; k.pot = null; k.potStuff = {}; k.potSpice = {}; k.drained = null; k.potHeat = 'off'; tasted = ''; say('Pot emptied.'); },
  tossin: () => { if(!k.drained) return; if(!k.panOut) return say('Take the pan out of the cupboard first.');
    if(!k.sauce){ lay('noodles'); if(k.noodles) k.noodles.boxes += k.drained.boxes; else k.noodles = k.drained; k.drained = null; return say('Spaghetti into the pan.'); }
    if(k.sauce.pasta) k.sauce.pasta.boxes += k.drained.boxes; else k.sauce.pasta = {...k.drained, splash:false};
    k.drained = null; say('Spaghetti into the sauce. Toss!'); },
  splash: () => { k.sauce.pasta.splash = true; say('A splash of pasta water. The sauce clings.'); },
  set: () => { const n = Math.min(5999, Math.max(0, Math.round((+$('tm').value||0)*60 + (+$('ts').value||0)))); k.timer = n; k.running = false; say(`Timer set to ${mmss(n)}.`); },
  use: (id, where, fixed) => {
    // chips onto pancakes that haven't been flipped sit right on top of them
    if(id==='chocolate chips' && where==='pan' && k.cakes.length){
      const fresh = k.cakes.filter(c=>!c.flips && !c.chips);
      if(!fresh.length) return say(k.cakes.some(c=>c.chips) ? 'These already have chips.' : 'Too late, these are already flipped.');
      fresh.forEach(c=>c.chips = true); return say('Chocolate chips dotted over the pancakes.'); }
    if(where==='board'){ if(k.board.length>=6) return say('The board is full.'); k.board.push({id, chopped:false}); return say(`A ${id} goes on the board. Now on it: ${id} ×${k.board.filter(x=>x.id===id).length}.`); }
    if(where!=='bowl' && !k[where+'Out']) return say(`Take the ${where} out of the cupboard first.`);
    if(id==='water' && where==='pot' && k.pot) return say('The pot is already full of water.');
    if(id==='egg' && where==='bowl'){ if(k.bowl.eggs>=12) return say('The bowl is full.'); return crack(k.bowl); }
    if(id==='egg' && where==='pan' && !k.sauce && !k.garlic){ const keep = k.bowl; k.bowl = newBowl(); crack(k.bowl); addEggsToPan(k); k.bowl = keep; return say(`Egg into the pan. Now in there: egg ×${k.eggs.n}.`); }
    if(id==='ground beef'){
      if(where==='pot' && k.pot) return say('The pot is full of water. Pour it out first.');
      const q = k.meat[where] || (k.meat[where] = {n:0, cook:0, since:0, burn:0});
      q.cook = q.cook*q.n/(q.n+1); q.n++; if(where==='pan') lay('beef');
      return say(`Ground beef into the ${where}. Now in there: ${q.n} lb.`); }
    if((id==='chicken' || id==='broccoli') && where==='pan'){
      const q = k[id] || (k[id] = {n:0, cook:0, since:0, burn:0}), add = id==='chicken' ? 1 : MEASURES.broccoli[measure.broccoli || '2 cups'];
      q.cook = q.cook*q.n/(q.n+add); q.n += add; lay(id); k.panT -= (k.panT-ROOM)*0.08;
      return say(`${id} into the pan. Now in there: ${q.n} ${id==='chicken' ? 'lb' : 'cups'}.`); }
    if(where==='pan' && SAUCY.includes(id) && (k.glaze || (id!=='water' && (k.chicken || k.broccoli)))){
      const x = glaze().x, sizes = MEASURES[id]; x[id] = (x[id]||0) + sizes[measure[id] || Object.keys(sizes)[0]]; return say(`${id} into the sauce in the pan.`); }
    if(id==='crushed tomatoes' && where==='pot' && !k.pot){
      if(k.stew) k.stew.cans++; else k.stew = {cook:0, cans:1};
      k.potT -= (k.potT-ROOM)*0.3; k.char.since = 0; return say('Tomatoes into the pot.'); }
    const sizes = MEASURES[id], size = sizes && (fixed ? '1 tbsp' : measure[id] || Object.keys(sizes)[0]), q = sizes ? sizes[size] : 1;
    if(where==='bowl') k.bowl.portions = null;
    if(id==='milk' && where==='bowl') k.bowl.milk += q;
    else if((id==='butter'||id==='oil') && where==='pan') for(let i=0;i<Math.round(q);i++) addFat(k, id);
    else if(id==='pasta' && where==='pot' && k.pot) dropPasta(1);
    else if(id==='crushed tomatoes' && where==='pan' && !k.eggs){
      if(k.sauce) k.sauce.cans++; else k.sauce = {cook:0, scorch:0, sinceStir:0, stirs:0, cans:1, pasta:k.noodles ? {...k.noodles, splash:false} : null};
      k.noodles = null;
      k.panT -= (k.panT-ROOM)*0.3; return say('Tomatoes into the pan. Hiss!'); }
    else addTo(heap(where), id, q);
    const total = where==='bowl' && id==='milk' ? k.bowl.milk : (id==='butter'||id==='oil') && where==='pan' ? k.butter[id] : id==='pasta' && where==='pot' && k.pot ? k.pot.pasta.boxes : heap(where)[id];
    say(`Added ${size ? size+' of ' : ''}${id} to the ${where}. Now in there: ${list({[id]:total})}.`);
  },
  dice: i => { k.board[i].chopped = true; say('Chop chop chop.'); },
  move: (i, where) => {
    if(where!=='bowl' && !k[where+'Out']) return say(`Take the ${where} out of the cupboard first.`);
    const [it] = k.board.splice(+i,1);
    if(it.id==='garlic' && where==='pan' && !k.eggs){ k.garlic = k.garlic || {n:0, brown:0}; k.garlic.n++; lay('garlic'); } else addTo(heap(where), it.id);
    say(`${it.id} into the ${where}.`); },
  clear: () => { k.board = []; say('Board cleared.'); },
  fold: () => { const b = k.bowl;
    if(!b.mixed) return say('Mix the batter first.');
    b.folded = true; say('You gently fold the chips through.'); },
  whisk: () => { if(creamable(k.bowl)){ k.bowl.creamed = true; return say('Butter and sugar beaten until light and fluffy.'); }
    if(beatable(k.bowl)){ k.bowl.beaten = k.bowl.whisked = true; return say('Eggs beaten in until smooth.'); }
    if(k.bowl.extras.flour){ if(!k.bowl.mixed && k.bowl.extras['chocolate chips']) k.bowl.early = true; k.bowl.mixed++; return say(k.bowl.mixed>1 ? 'You keep beating it. The batter turns stretchy.' : 'Stirred until just combined.'); }
    if(bowlEmpty()) return say('Nothing to whisk.'); k.bowl.whisked = true; say(k.bowl.eggs ? 'Whisk whisk whisk. Smooth and yellow.' : 'Whisk whisk whisk.'); },
  shell: () => { say(k.bowl.shell?'Got the shell out.':'No shell in there.'); k.bowl.shell = 0; },
  dump: () => { k.bowl = newBowl(); say('Bowl emptied into the bin.'); },
  pour: (where='pan') => {
    const b = k.bowl;
    if(bowlEmpty()) return say('The bowl is empty.');
    if(!k[where+'Out']) return say(`Take the ${where} out of the cupboard first.`);
    if(where==='pot'){
      if(b.eggs) addTo(k.potStuff, 'egg', b.eggs);
      if(b.milk) addTo(k.potStuff, 'milk', b.milk);
      for(const x in b.extras) addTo(k.potStuff, x, b.extras[x]);
      for(const s in b.spice) addTo(k.potSpice, s, b.spice[s]);
      k.bowl = newBowl();
    } else if(!b.eggs && !b.extras.flour && (b.extras['soy sauce'] || b.extras.honey)){
      const x = glaze().x; for(const n in b.extras) x[n] = (x[n]||0) + b.extras[n];
      for(const s in b.spice) addTo(k.looseSpice, s, b.spice[s]);
      k.bowl = newBowl(); station = 'stove'; return say('Sauce into the pan. It sizzles.');
    } else {
      if(k.sauce || k.garlic || k.noodles || k.cakes.length) return say('The pan is busy.');
      if(b.eggs) addEggsToPan(k);
      else {
        if(b.milk){ if(k.eggs) k.eggs.milk += b.milk; else addTo(k.loose, 'milk', b.milk); }
        for(const x in b.extras) addTo(heap('pan'), x, b.extras[x]);
        for(const s in b.spice) addTo(k.eggs ? k.eggs.spice : k.looseSpice, s, b.spice[s]);
        k.bowl = newBowl();
      }
    }
    station = 'stove'; say(`Poured into the ${where}.`); },
  amt: a => { amount = a; },
  sp: (where, s) => {
    if(where!=='bowl' && !k[where+'Out']) return say(`Take the ${where} out of the cupboard first.`);
    const spice = where==='bowl' ? k.bowl.spice : where==='pot' ? k.potSpice : k.eggs ? k.eggs.spice : k.looseSpice;
    addTo(spice, s, AMOUNTS[amount]);
    say(`Added ${amount} of ${s} to the ${where}. Now in there: ${frac(spice[s])} tsp.`); },
  stir: () => { if(k.meat.pan) k.meat.pan.since = 0;
    for(const f of [k.chicken, k.broccoli]) if(f) f.since = 0;
    if(!k.eggs && !k.sauce && (k.chicken || k.broccoli)) return say('You toss everything around the pan.');
    if(k.eggs){ stir(k); say('You fold the eggs around the pan.'); }
    else if(k.sauce){ k.sauce.sinceStir = 0; k.sauce.stirs++; say('You stir the sauce.'); }
    else if(k.meat.pan){ k.meat.pan.since = 0; say('You break up the beef and stir.'); }
    else say(panFull() ? 'You stir the pan.' : 'Nothing to stir.'); },
  heat: h => { k.heat = h; say(h==='off'?'Burner off. The pan is still hot.':`Burner on ${h}.`); },
  t: n => { if(+n){ k.timer = Math.min(5999, k.timer + +n); } else { k.timer = 0; k.running = false; } },
  start: () => { if(!k.timer) return say('Add some time first.'); k.running = !k.running; },
  skip: () => { if(!k.timer) return say('Add some time first.'); k.running = true; while(k.running) step(k); say('DING! Time skipped.'); },
  bintoss: () => { DO.toss(); k.stack = []; },
  toss: () => { k.meat.pan = null; k.sauce = null; k.noodles = null; k.garlic = null; k.eggs = null; k.butter = null; k.loose = {}; k.looseSpice = {}; k.cakes = []; k.chicken = k.broccoli = k.aside = k.glaze = null; say('Pan scraped into the bin.'); },
  // Anything can be plated from the pan, pot or bowl. A score only comes from a recipe's own dish in the pan.
  plate: (from='pan') => {
    const loose = {}, spice = {}, plate = newKitchen();
    let eggs = 0, noodles = false;
    if(!hasFood(from)) return say('There is nothing to plate.');
    if(from==='pot'){
      Object.assign(loose, k.potStuff); Object.assign(spice, k.potSpice); noodles = !!(k.drained || (k.pot && k.pot.pasta));
    } else if(from==='bowl'){
      Object.assign(loose, k.bowl.extras, k.bowl.milk ? {milk:k.bowl.milk} : {}); Object.assign(spice, k.bowl.spice); eggs = k.bowl.eggs;
    }
    const id = k.recipe, r = RECIPES.find(x=>x.id===id);
    const ready = id==='muffins' ? from==='oven' && k.tin
      : id==='chili' ? from==='pot' && (k.stew || k.meat.pot)
      : from==='pan' && (id==='stirfry' ? k.chicken : id==='eggs' ? k.eggs : id==='pancakes' ? k.cakes.length||k.stack.length : id==='pasta' ? k.sauce : false);
    const result = !ready ? null : id==='eggs' ? scoreEggs(k.eggs, k.butter) : id==='pasta' ? scorePasta(k) : id==='chili' ? scoreChili(k) : id==='muffins' ? scoreMuffins(k.tin) : id==='stirfry' ? scoreStirFry(k) : scorePancakes(k);
    const stack = [...k.stack, ...k.cakes];
    if(result && id==='pancakes' && stack.length && stack.every(c=>c.chips)){ result.score++; result.notes.push('Secret bonus: chocolate chips! +1'); }
    const notes = result ? result.notes : [from==='pan' && k.eggs && eggLook(k.eggs), from==='pan' && k.sauce && sauceLook(k.sauce), from==='pot' && k.stew && stewLook(k.stew, k.potT), from==='oven' && muffinLook(k.tin), (from==='pan'||from==='pot') && k.meat[from] && beefLook(k.meat[from], 0),
      id ? 'Not your recipe dish yet, so no score.' : 'Free cooking: start a recipe to get a score.'].filter(Boolean);
    if(from==='oven') plate.tin = k.tin;
    else if(from!=='pan'){
      Object.assign(plate, {loose, looseSpice:spice, noodles});
      if(from==='pot') Object.assign(plate, {stew:k.stew, meat:{pan:null, pot:k.meat.pot}, potStuff:loose});
      if(eggs) plate.eggs = {n:eggs, bottom:0, top:0, brown:0, whisked:k.bowl.whisked, shell:0, spice, extras:loose};
    }
    const picture = dishPicture(from==='pan' ? {...k, tin:null, stew:null, meat:{pan:k.meat.pan, pot:null}, rice:id==='stirfry' ? k.rice : null} : plate);
    if(from==='pan') Object.assign(k, {eggs:null, butter:null, sauce:null, noodles:null, garlic:null, loose:{}, looseSpice:{}, cup:false, cakes:[], stack:[], chicken:null, broccoli:null, aside:null, glaze:null, heat:'off'}), k.meat.pan = null;
    else if(from==='pot') Object.assign(k, {pot:null, rice:null, potStuff:{}, potSpice:{}, drained:null, potHeat:'off', stew:null, soft:0, char:{since:0, burn:0, stirs:0}}), k.meat.pot = null;
    else if(from==='oven'){ k.tin = null; k.oven = 'off'; }
    else k.bowl = newBowl();
    // the rice is served with the stir-fry
    if(result && id==='stirfry') Object.assign(k, {rice:null, potStuff:{}, potSpice:{}, potHeat:'off'});
    k.dirty = true;
    const before = openCount();
    if(result){
      scores[id].push(result.score); localStorage.setItem('cooking-scores', JSON.stringify(scores));
      k.recipe = null; history = [];
    }
    $('card').innerHTML = box(result ? r.name.toUpperCase() : 'YOUR DISH', `<img class="dish" src="${picture}" alt="Your plate">`
      + (result ? `<div class="stars">${result.score}/10</div>` : '') + `<ul>${notes.map(n=>`<li>${n}</li>`).join('')}</ul>`
      + (openCount()>before ? '<p><b>New recipes unlocked!</b></p>' : '')
      + btn('close','back to kitchen') + (result || settings.hard ? '' : btn('undo','↶ undo')));
    $('card').hidden = false; say(''); },
  close: () => { $('card').hidden = true; shelf = null; },
  undo: () => { if(settings.hard) return; if(!history.length) return say('Nothing to undo.'); k = JSON.parse(history.pop()); $('card').hidden = true; say('Undone.'); },
  settings: () => { shelf = 'settings'; wiping = false; },
  tutorial: () => { shelf = null; setTimeout(startTutorial, 0, 0); },   // after this click has redrawn the screen
  changelog: () => { $('log').hidden = false; $('log').scrollTop = 0; },
  logback: () => { $('log').hidden = true; shelf = null; },
  factory: () => {
    if(!wiping){ wiping = true; return; }
    localStorage.removeItem('cooking-scores'); localStorage.removeItem('cooking-settings'); localStorage.removeItem('cooking-tutorial'); localStorage.removeItem('cooking-unlocked'); location.reload(); },
  keep: () => { wiping = false; },
  reset: () => { if(settings.cleanup) return say('Clean up is on: toss any food, then wash up at the sink.'); SFX.stopAll(); ticked.clear(); k = newKitchen(); station = null; shelf = null; tasted = ''; say('Fresh kitchen.'); $('card').hidden = true; },
  askreset: () => { $('recipe').hidden = true; shelf = null;
    if(settings.cleanup) return DO.reset();   // it explains why it can't
    $('card').innerHTML = box('RESET KITCHEN?', '<p>Anything you are cooking will be thrown out.</p>' + btn('reset','reset') + btn('close','cancel'));
    $('card').hidden = false; },
  musicprev: () => { if(music.currentTime>3){ music.currentTime = 0; paused = false; playMusic(); } else playTrack(track-1, -1); },
  musicplay: () => { if(music.paused){ paused = false; if(!settings.music) say('Music is muted in Settings.'); else if(!anySong()) say('No songs are ticked in Settings.'); playMusic(); } else { paused = true; music.pause(); } },
  musicnext: () => playTrack(track+1),
  recipe: showRecipe
};
function dropPasta(n){
  const q = k.pot.pasta || (k.pot.pasta = {cook:0, age:0, stirs:0, clumped:false, boxes:0, cold:false});
  q.boxes += n; if(k.pot.temp<99) q.cold = true;
  k.pot.temp = Math.max(ROOM, k.pot.temp-6);
}
const COOKING = ['temp','ladle','flip','lift','use','pour','sp','move','dice','whisk','stir','fill','drain','potstir','save','tossin','splash','scoop','tinin','tinout','poke','fold','aside','back'];
// two beeps once the oven is up to temperature
function chime(){ if(!k.chime) return; k.chime = false; SFX.play('beep'); say('BEEP BEEP! The oven is preheated.'); }
function act(name, args=[]){
  const before = JSON.stringify(k), open = shelf;
  if(k.wash && [...COOKING,'toss','bintoss','dump','clear','shell','heat','potheat','emptypot','wash','stow','plate','oventemp','dumptin'].includes(name)) say('Still washing up...');
  else if(settings.cleanup && k.dirty && COOKING.includes(name)) say('Those dishes are dirty. Wash them at the sink first.');
  else DO[name](...args);
  // remember what has gone where, to light up the recipe
  if(['use','sp','move'].includes(name) && JSON.stringify(k)!==before){
    const [a,b] = args, [id,where] = name==='use' ? [a,b] : name==='sp' ? [b,a] : [JSON.parse(before).board[+a].id, b];
    const sizes = MEASURES[id];
    const q = name==='sp' ? AMOUNTS[amount] : name==='use' && sizes ? sizes[args[2] ? '1 tbsp' : measure[id] || Object.keys(sizes)[0]] : 1;
    k.added[id+'@'+where] = (k.added[id+'@'+where]||0) + q;
  }
  let sound = soundFor(name, args, JSON.stringify(k)!==before, JSON.parse(before));
  if(sound==='button' && drawer(open) && !drawer(shelf)) sound = 'drawer';   // closing it
  if(JSON.parse(before).wash && !k.wash) SFX.stop('faucet');   // undone or reset mid-wash
  if(sound==='pour') SFX.play('milk', SFX.level('milk'), undefined, 0.9);   // liquids, pitched down a touch
  else SFX.play(sound, SFX.level(sound), name==='fill' && sound==='faucet' ? 3 : undefined);
  const graded = name==='plate' && JSON.parse(before).recipe && !k.recipe;   // a scored dish can't be undone
  if(name!=='undo' && !graded && JSON.stringify(k)!==before){ history.push(before); if(history.length>30) history.shift(); }
  chime();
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
  localStorage.setItem('cooking-settings', JSON.stringify(settings)); applyVolume(); render();
});
document.addEventListener('change', ev => {
  const i = ev.target.dataset.step; if(i===undefined) return;
  if(ev.target.checked) ticked.add(+i); else ticked.delete(+i);
});
// ticking or unticking a song; if the one playing is unticked, move on
document.addEventListener('change', ev => {
  const file = ev.target.dataset.song; if(!file) return;
  settings.songs[file] = ev.target.checked; localStorage.setItem('cooking-settings', JSON.stringify(settings));
  if(!anySong()) return music.pause();
  if(!settings.songs[SONGS[track].file]){ const was = paused; playTrack(track+1); if(was){ paused = true; music.pause(); } }
  else if(!paused) playMusic();
});
document.addEventListener('input', ev => {
  if('music' in ev.target.dataset){ settings.music = +ev.target.value; $('musicvol').textContent = volumeName(settings.music);
    localStorage.setItem('cooking-settings', JSON.stringify(settings)); musicLevel(); playMusic(); }
  if('vol' in ev.target.dataset){ settings.sfx = +ev.target.value; $('vol').textContent = volumeName(settings.sfx); localStorage.setItem('cooking-settings', JSON.stringify(settings)); applyVolume(); }
  if(ev.target.id==='search'){ query = ev.target.value; search(); }
  const id = ev.target.dataset.key; if(!id) return;
  const key = ev.target.value.slice(-1).toLowerCase(), old = settings.keys[id];
  if(key.trim() && key!=='r' && key!=='n' && key!=='='){
    const other = Object.keys(KEYS).find(x=>x!==id && settings.keys[x]===key);
    if(other) settings.keys[other] = old;   // swap, so no two share a key
    settings.keys[id] = key; localStorage.setItem('cooking-settings', JSON.stringify(settings));
  }
  document.querySelectorAll('[data-key]').forEach(el => el.value = settings.keys[el.dataset.key]);
});
// A secret: in the open kitchen, hold shift and type UUU! to open every recipe.
let secret = '';
document.addEventListener('keydown', ev => {
  if(ev.key==='Shift' || ev.repeat) return;
  const open = station || shelf || !$('card').hidden || ev.target.tagName==='INPUT';
  secret = ev.shiftKey && !ev.metaKey && !ev.ctrlKey && !open ? (secret+ev.key).slice(-4) : '';
  if(secret && 'UUU!'.startsWith(secret.slice(secret.indexOf('U')))) ev.stopImmediatePropagation();   // so a U shortcut stays shut
  if(secret!=='UUU!') return;
  secret = ''; allOpen = true; localStorage.setItem('cooking-unlocked', '1');
  SFX.play('beep'); say('All recipes are now unlocked.'); render();
});
// Esc: back to the kitchen. Letters open things (not while typing).
// N asks to reset. Cmd/Ctrl with comma: settings, Z: undo.
document.addEventListener('keydown', ev => {
  const command = ev.metaKey || ev.ctrlKey, key = ev.key.toLowerCase(), t = ev.target;
  if(!$('log').hidden){   // the changelog page covers the kitchen: only Esc does anything
    if(ev.key==='Escape' && !ev.repeat) act('logback');
    return;
  }
  if(ev.key==='Escape'){ if(!ev.repeat) SFX.play(drawer(shelf) ? 'drawer' : 'button');
    // a shelf or pop-up over a station closes first; the next press leaves the station
    if(shelf && station && $('card').hidden){ shelf = null; say(''); render(); }
    else { $('card').hidden = true; shelf = null; station = null; say(''); scrollTo(0,0); render(); } }
  else if(command){
    if(key===','){ ev.preventDefault(); $('recipe').hidden = true; act('settings'); }
    else if(key==='z' && !ev.shiftKey && !(t.tagName==='INPUT' && !['checkbox','range'].includes(t.type) && t.value)){ ev.preventDefault(); act('undo'); }
  }
  // Enter does the main thing: confirm a reset, or start the recipe you are reading.
  // A button or link you tabbed to still gets its own Enter.
  else if(ev.key==='Enter'){
    if(ev.repeat || ['BUTTON','A','INPUT'].includes(t.tagName)) return;
    const start = $('recipe').querySelector('button.start');
    if(!$('card').hidden){ if($('card').querySelector('[data-a="reset"]')){ ev.preventDefault(); act('reset'); } }
    else if(!shelf && !$('recipe').hidden && start){ ev.preventDefault(); start.click(); }
  }
  else if(!ev.altKey && !ev.repeat && !(t.tagName==='INPUT' && !['checkbox','range'].includes(t.type))){
    const place = Object.keys(KEYS).find(x=>settings.keys[x]===key), open = shelf || station;
    if(key==='r'){ if(!SHELVES[shelf]) shelf = null; act('recipe'); }
    else if(key==='='){ ev.preventDefault(); act('musicplay'); }
    else if(key==='n'){ ev.preventDefault(); act('askreset'); }
    else if(place===open && place){ // the same letter again closes it
      SFX.play(drawer(shelf) ? 'drawer' : 'button'); if(shelf) shelf = null; else station = null; say(''); render(); }
    else if(place){ ev.preventDefault(); $('card').hidden = true; shelf = null; act('go', [place]); }
  }
});
// A mouse click shouldn't leave a button focused: no stray ring, and Enter stays free.
document.addEventListener('click', ev => { if(ev.detail) ev.target.closest('button')?.blur(); });
const applyVolume = () => SFX.master((settings.sfx/6)**2);   // 6 is the level the sounds were balanced at
applyVolume();
// Background music loops on its own player. Browsers only let it start after a click or key press.
let track = Math.max(0, findSong(0)), paused = false;
const music = new Audio(`sfx/${SONGS[track].file}.mp3`);
music.addEventListener('ended', () => playTrack(track+1));
function playTrack(i, way=1){
  const next = findSong(i, way); if(next<0) return music.pause();
  track = next; music.src = `sfx/${SONGS[track].file}.mp3`; paused = false; musicLevel(); playMusic(); }
for(const e of ['play','pause']) music.addEventListener(e, () => $('player').classList.toggle('playing', !music.paused));
// quieter while the score card is up, like the other background sounds
function musicLevel(){
  const duck = !$('card').hidden && $('card').querySelector('.dish') ? 0.3 : 1;
  music.volume = (settings.music/10)**2 * 0.65 * duck * SONGS[track].level;
}
function playMusic(ev){
  if(ev?.key==='=' || ev?.target.closest?.('#player')) return;   // the player controls decide for themselves
  if(!paused && music.paused && settings.music && anySong()) music.play().catch(()=>{}); }
addEventListener('pointerdown', playMusic, true); addEventListener('keydown', playMusic, true);
musicLevel();
// Start straight away. A browser that blocks this starts it on the first click or key instead.
playMusic();
$('logo').src = $('favicon').href = sprite('tomato');
// smoke billows faster than the once-a-second kitchen clock
setInterval(() => { if(smoking(k)) live(); }, 250);
setInterval(() => {
  const running = k.running, washing = k.wash;
  if(step(k)==='ding'){ say('DING! Timer done.'); SFX.play('ding'); }
  if(washing && !k.wash) say('All clean.');
  chime();
  if((running && !k.running) || (washing && !k.wash)) render(); else live();
}, 1000);
render();
