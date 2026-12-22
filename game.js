let k = newKitchen(), station = 'stove', amount = 'pinch';
const $ = id => document.getElementById(id);
const btn = (a, label, on) => `<button data-a="${a}"${on?' class="on"':''}>${label}</button>`;
const box = (title, body) => `<div class="box"><h2>${title}</h2>${body}</div>`;
const say = t => $('msg').textContent = t;
const mmss = s => `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const seasoning = sp => Object.entries(sp).map(([s,v])=>`${s} ${+v.toFixed(2)} tsp`).join(', ') || 'none';
const bowlText = () => { const b = k.bowl;
  if(!b.eggs && !b.milk && !Object.keys(b.spice).length) return 'Empty.';
  return `${b.eggs} egg${b.eggs===1?'':'s'}${b.milk?', milk':''}, ${b.whisked?'whisked':'not whisked'}.${b.shell?' There is shell in it!':''}<br>Seasoning: ${seasoning(b.spice)}`; };

const PANELS = {
  fridge: () => box('FRIDGE', btn('egg','crack an egg into bowl') + btn('milk','splash of milk into bowl') + btn('butter','1 tbsp butter into pan')),
  bowl: () => box('MIXING BOWL', `<p>${bowlText()}</p>` + btn('egg','crack an egg') + btn('whisk','whisk') + btn('shell','fish out shell') + btn('dump','empty bowl'))
    + box('NEXT', btn('pour','pour into pan') + btn('go:spices','season')),
  spices: () => box('HOW MUCH', Object.keys(AMOUNTS).map(a=>btn('amt:'+a, a, a===amount)).join(''))
    + box('INTO THE BOWL', SPICES.map(s=>btn('sp:bowl:'+s, s)).join(''))
    + box('INTO THE PAN', SPICES.map(s=>btn('sp:pan:'+s, s)).join('')),
  stove: () => box('PAN', '<div id="live"></div>' + btn('butter','add butter') + btn('pour','pour in bowl') + btn('stir','stir') + btn('plate','plate it') + btn('toss','scrape into bin'))
    + box('HEAT', Object.keys(HEATS).map(h=>btn('heat:'+h, h, h===k.heat)).join('')
      + '<h2>TIMER</h2>' + btn('t:30','+30s') + btn('t:60','+1m') + btn('start', k.running?'pause':'start') + btn('skip','skip ▸▸') + btn('t:0','clear')),
  board: () => box('CUTTING BOARD', '<p class="dim">Chopping arrives with the pasta recipe.</p>'),
  pantry: () => box('PANTRY', '<p class="dim">Stocked in the next update: pasta, rice, flour and more.</p>'),
  sink: () => box('SINK', '<p class="dim">Running water arrives with the pasta recipe.</p>'),
  oven: () => box('OVEN', '<p class="dim">The oven lights up when muffins arrive.</p>')
};

function live(){
  const el = $('live');
  if(el){
    const parts = [k.eggs ? `<b>${k.eggs.n} egg${k.eggs.n===1?'':'s'}:</b> ${eggLook(k.eggs)}` : (k.butter?'':'The pan is empty.'), butterLook(k), sound(k), smoking(k)?'<b style="color:var(--warn)">SMOKE!</b>':''];
    const html = parts.filter(Boolean).map(p=>`<p>${p}</p>`).join('');
    if(el.innerHTML!==html) el.innerHTML = html;
  }
  $('clock').textContent = 'TIMER ' + mmss(k.timer) + ' · HEAT ' + k.heat.toUpperCase();
  const e = k.eggs;
  $('panfood').style.display = e||k.butter ? '' : 'none';
  $('panfood').setAttribute('fill', smoking(k) ? '#222' : e && e.brown>8 ? '#8A5534' : '#F5C542');
  $('flame').style.display = k.heat==='off' ? 'none' : '';
  $('yolk').style.display = k.bowl.eggs ? '' : 'none';
  $('steam').style.display = (e && k.panT>90) || smoking(k) ? '' : 'none';
  $('steam').setAttribute('stroke', smoking(k) ? '#333' : '#fff');
}
function render(){
  $('panel').innerHTML = PANELS[station]();
  document.querySelectorAll('.k').forEach(g=>g.classList.toggle('on', g.dataset.a==='go:'+station));
  live();
}
function showRecipe(){
  $('recipe').innerHTML = btn('recipe','close ✕') + RECIPES.map(r=>`<h2>${r.name.toUpperCase()}</h2><ul>${r.need.map(n=>`<li>${n}</li>`).join('')}</ul><ol>${r.steps.map(s=>`<li>${s}</li>`).join('')}</ol>`).join('');
  $('recipe').hidden = !$('recipe').hidden;
}

const DO = {
  go: s => station = s,
  egg: () => { if(k.bowl.eggs>=12) return say('The bowl is full.'); k.bowl.eggs++; k.bowl.whisked=false;
    if(Math.random()<0.12){ k.bowl.shell++; say('Crack! A bit of shell fell in.'); } else say(`Crack! ${k.bowl.eggs} in the bowl.`); },
  milk: () => { k.bowl.milk = true; say('A splash of milk goes in the bowl.'); },
  whisk: () => { if(!k.bowl.eggs) return say('Nothing to whisk.'); k.bowl.whisked = true; say('Whisk whisk whisk. Smooth and yellow.'); },
  shell: () => { say(k.bowl.shell?'Got the shell out.':'No shell in there.'); k.bowl.shell = 0; },
  dump: () => { k.bowl = newBowl(); say('Bowl emptied.'); },
  butter: () => { if(k.butter) return say('There is already butter in the pan.'); k.butter = {melt:0, brown:0}; say('Butter goes in the pan.'); },
  pour: () => { if(!k.bowl.eggs) return say('There are no eggs in the bowl.'); addEggsToPan(k); station='stove'; say('Eggs are in the pan.'); },
  amt: a => amount = a,
  sp: (where, s) => {
    const t = where==='bowl' ? k.bowl : k.eggs;
    if(!t) return say('Put some food in the pan first.');
    t.spice[s] = (t.spice[s]||0) + AMOUNTS[amount]; say(`Added ${amount} of ${s} to the ${where}.`); },
  stir: () => { if(!k.eggs) return say('Nothing to stir.'); stir(k); say('You fold the eggs around the pan.'); },
  heat: h => { k.heat = h; say(h==='off'?'Burner off. The pan is still hot.':`Burner on ${h}.`); },
  t: n => { if(+n){ k.timer += +n; } else { k.timer = 0; k.running = false; } },
  start: () => { if(!k.timer) return say('Add some time first.'); k.running = !k.running; },
  skip: () => { if(!k.timer) return say('Add some time first.'); k.running = true; while(k.running) step(k); say('DING! Time skipped.'); },
  toss: () => { k.eggs = null; k.butter = null; say('Pan scraped clean.'); },
  plate: () => {
    if(!k.eggs) return say('There is nothing to plate.');
    const r = scoreEggs(k.eggs, k.butter);
    $('card').innerHTML = box('SCRAMBLED EGGS', `<div class="stars">${'★'.repeat(r.stars)}${'☆'.repeat(5-r.stars)}</div><p>${r.pts}/100</p><ul>${r.notes.map(n=>`<li>${n}</li>`).join('')}</ul>` + btn('close','back to kitchen'));
    $('card').hidden = false; k.eggs = null; k.butter = null; k.heat = 'off'; say(''); },
  close: () => $('card').hidden = true,
  reset: () => { k = newKitchen(); station = 'stove'; say('Fresh kitchen.'); },
  recipe: showRecipe
};
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-a]'); if(!t) return;
  const [name, ...args] = t.dataset.a.split(':');
  DO[name](...args); render();
});
document.addEventListener('keydown', ev => {
  if(ev.key!=='Escape') return;
  if(!$('card').hidden) $('card').hidden = true; else if(!$('recipe').hidden) $('recipe').hidden = true; else { station='stove'; render(); }
});
setInterval(() => { const wasRunning = k.running; if(step(k)==='ding') say('DING! Timer done.'); if(wasRunning && !k.running) render(); else live(); }, 1000);
render();
