// Controller support and TV mode. A web page can't tell it is on a TV, so TV mode switches on
// as soon as a controller is used. Layout: kitchen on the left, open dashboard on the right.
(() => {
  const BUTTONS = ['A','B','X','Y','LB','RB','LT','RT','View','Menu','L stick','R stick','Up','Down','Left','Right','Home'];
  // what can be reprogrammed: [name in Settings, usual button]
  const JOBS = {select:['Select',0], back:['Go back',1], prev:['Previous station',4], next:['Next station',5],
    recipe:['Recipes',3], food:['Food shelves',2], tabPrev:['Previous panel or item',6], tabNext:['Next panel or item',7], music:['Play/pause music',11],
    skip:['Skip timer',10], undo:['Undo',8], settings:['Settings',9]};
  const ORDER = ['board','bowl','sink','cupboard','stove','oven','bin'];   // LB and RB, left to right
  const FOOD = ['pantry','fridge','spices'];   // X
  const WAYS = {12:[0,-1], 13:[0,1], 14:[-1,0], 15:[1,0]};
  const PAD = {...Object.fromEntries(Object.entries(JOBS).map(([j,[,b]])=>[j,b])), ...settings.buttons};
  let used = false, chosen = null, at = null, waiting = null, before = {}, again = 0;
  const tvOn = () => used;

  const hint = document.createElement('p');
  hint.id = 'padhint'; document.querySelector('main').append(hint);
  // the triggers step along the shelves, or from one dashboard to the next
  function turn(way){
    if(busy()) return;
    let list, from;
    if(SHELVES[shelf]){
      list = targets().filter(el => el.matches('#pop .item'));
      from = list.indexOf(chosen);
      if(from<0) from = list.findIndex(el => el.dataset.a==='pick:'+picked);
    } else {
      const boxes = [...document.querySelectorAll('#panel > .box')];
      if(!station || boxes.length<2) return;
      list = boxes.map(box => targets().find(el => box.contains(el)));
      from = boxes.indexOf(chosen?.closest('#panel > .box'));
    }
    if(list.length) choose(list[from<0 ? (way>0 ? 0 : list.length-1) : (from+way+list.length)%list.length]);
  }
  // Dashboards never scroll: pictures take the room that is left, and anything still too long shrinks.
  function fit(){
    const body = document.body.classList, dash = body.contains('tv') && body.contains('dash');
    const sized = dash && (body.contains('multi') || body.contains('reading')), most = body.contains('reading') ? 150 : 120;
    document.querySelectorAll('#panel > .box').forEach(box => {
      const art = box.querySelector('canvas.art'); box.style.zoom = '';
      if(art) art.style.height = art.style.marginTop = '';
      if(!dash) return;
      const used = () => Math.max(...[...box.children].map(c => c.offsetTop + c.offsetHeight + parseFloat(getComputedStyle(c).marginBottom))) + 8;
      if(art && sized){
        // the pan, pot and oven have empty sky above them, which can overlap the heading
        const sky = art.classList.contains('tall') ? 0.18 : 0;
        art.style.height = '0px'; art.style.marginTop = '0px';
        const tall = Math.max(0, Math.min(most, box.clientHeight - used()) / (1-sky));
        art.style.height = tall+'px'; art.style.marginTop = -tall*sky+'px';
      }
      if(used() > box.clientHeight + 1) box.style.zoom = box.clientHeight / used();
    });
  }
  setInterval(fit, 500);   // the words change while food cooks
  function sync(){
    const on = tvOn(), dash = !!station, body = document.body.classList;
    body.toggle('tv', on); body.toggle('dash', on && dash); body.toggle('multi', on && (station==='stove' || station==='oven'));
    body.toggle('reading', on && !$('recipe').hidden); body.toggle('shelves', on && !!SHELVES[shelf]);
    if(on) document.body.style.setProperty('--top', document.querySelector('header').offsetHeight+'px');
    const b = j => `<b>${BUTTONS[PAD[j]]}</b>`;
    const text = used ? `${b('select')} select · ${b('back')} back · ${b('prev')}/${b('next')} station · ${b('food')} food · ${b('recipe')} recipes · ${b('music')} music` : '';
    if(hint.last!==text) hint.innerHTML = hint.last = text;
    fit();
  }
  const drawn = render;
  render = function(){ drawn(); sync(); mark(); };

  // ---- the highlight ----
  const shown = el => el.getClientRects().length && getComputedStyle(el).visibility!=='hidden';
  // whatever is on top is the only thing the highlight can reach
  function scope(){
    const tut = $('tut'); if(tut) return [tut];
    if(!$('log').hidden) return [$('log')];
    if(!$('card').hidden) return [$('card')];
    if(shelf && !SHELVES[shelf]) return [$('pop')];
    if(shelf) return [$('pop'), $('recipe')];
    return [document.querySelector('header'), $('set'), $('panel'), $('recipe')];
  }
  const targets = () => scope().flatMap(root => [...root.querySelectorAll('button:not([disabled]),a[href],input[type=checkbox],input[type=range]')]).filter(shown);
  const nameOf = el => [el.dataset.a, el.dataset.s, el.dataset.song, el.dataset.step, el.dataset.pad, el.textContent].join('|');
  const middle = el => { const r = el.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; };
  const nearest = (list, [x,y]) => list.reduce((a,el) => { const [ex,ey] = middle(el), d = Math.hypot(ex-x, ey-y); return !a || d<a[1] ? [el,d] : a; }, null)?.[0];
  function choose(el){
    chosen?.classList.remove('pad'); chosen = el;
    if(!el) return;
    el.classList.add('pad'); el.scrollIntoView({block:'nearest'}); at = {name:nameOf(el), spot:middle(el)};
  }
  // screens get redrawn after most presses, so find the same button again
  function mark(){
    if(!used) return;
    const list = targets();
    if(chosen && list.includes(chosen)){ chosen.classList.add('pad'); return; }
    choose(list.find(el=>nameOf(el)===at?.name) || (at ? nearest(list, at.spot) : list[0]));
  }
  // jump to the first useful thing on a dashboard
  function enter(){
    const list = targets(), inside = list.filter(el => el.closest('#panel,#pop') && !el.matches('.x'));
    choose(inside[0] || list[0]);
  }
  function move([dx,dy]){
    if(chosen?.type==='range' && dx){
      chosen.value = +chosen.value + dx;
      chosen.dispatchEvent(new Event('input',{bubbles:true})); chosen.dispatchEvent(new Event('change',{bubbles:true})); return;
    }
    if(!chosen) return mark();
    const best = step(chosen, dx, dy, targets());
    if(best) choose(best);
  }
  // Up and down go to the next row, to whatever is closest sideways. Left and right stay
  // on the row, then carry on in reading order, so nothing is ever skipped over.
  function step(from, dx, dy, list){
    const others = list.filter(el => el!==from);
    // a station counts as being where its name tag is (the stove and oven pictures overlap)
    const rect = el => (el.matches('.spot') && el.firstChild.getClientRects().length ? el.firstChild : el).getBoundingClientRect();
    const mid = r => [r.left+r.width/2, r.top+r.height/2];
    const me = rect(from), [x,y] = mid(me);
    if(dx){
      const row = others.filter(el => { const r = rect(el); return Math.min(r.bottom,me.bottom)-Math.max(r.top,me.top) > Math.min(r.height,me.height)/2 && (mid(r)[0]-x)*dx > 1; });
      if(row.length) return row.sort((a,b) => (mid(rect(a))[0]-mid(rect(b))[0])*dx)[0];
      return list[list.indexOf(from)+dx];
    }
    const beyond = els => els.filter(el => { const r = rect(el); return dy>0 ? mid(r)[1]>me.bottom-3 : mid(r)[1]<me.top+3; });
    const home = from.closest('header,#set,#panel,#pop,#recipe,#card,#log,#tut');
    let found = beyond(others.filter(el => home?.contains(el)));
    if(!found.length) found = beyond(others);
    if(!found.length) return;
    const gap = el => dy>0 ? rect(el).top-me.bottom : me.top-rect(el).bottom;
    const first = Math.min(...found.map(gap)), aside = el => { const r = rect(el); return Math.max(0, r.left-x, x-r.right)*1000 + Math.abs(mid(r)[0]-x); };
    return found.filter(el => gap(el) < first+18).sort((a,b) => aside(a)-aside(b))[0];
  }
  window.padStep = step; window.padTargets = targets;   // for testing

  // ---- the buttons ----
  const key = k => document.dispatchEvent(new KeyboardEvent('keydown', {key:k, bubbles:true}));
  const busy = () => $('tut') || !$('log').hidden || !$('card').hidden || (shelf && !SHELVES[shelf]);
  function hop(way){
    if(busy()) return;
    const here = ORDER.indexOf(station);
    const next = ORDER[here<0 ? (way>0?0:ORDER.length-1) : (here+way+ORDER.length)%ORDER.length];
    shelf = null; station = null; act('go', [next]); enter();
  }
  // round the pantry, fridge and spice rack; the station you were at waits underneath
  function food(){
    if(busy()) return;
    const here = FOOD.indexOf(shelf), next = FOOD[(here+1)%FOOD.length];
    // the cupboard door is heard once, on the way in; moving along after that is quiet
    if(here<0){ shelf = null; act('go', [next]); } else { DO.go(next); render(); }
    enter();
  }
  const DOES = {
    select: () => { if($('tut')) return key('Enter');
      if(!chosen || !targets().includes(chosen)) return mark();
      const was = station+shelf, did = chosen.dataset.a || ''; chosen.click();
      // then on to the next step: the start button, or where the ingredient should go
      const next = did.startsWith('choose:') ? $('recipe').querySelector('button.start')
        : did.startsWith('pick:') ? $('pop').querySelector('[data-a^="use:"],[data-a^="sp:"],[data-a^="measure:"].on,[data-a^="amt:"].on') : null;
      if(next) choose(next); else if(station+shelf!==was && (station||shelf)) enter(); },
    back: () => { if(!$('tut') && !busy() && !shelf && !station && !$('recipe').hidden){ act('recipe'); return mark(); }
      const was = SHELVES[shelf] ? shelf : station;
      key('Escape'); mark();
      // back in the kitchen, the highlight rests on the station you just left
      if(was && !station && !shelf) choose(document.querySelector(`.spot[data-a="go:${was}"]`)); },
    prev: () => hop(-1), next: () => hop(1),
    recipe: () => { if(busy()) return; act('recipe');
      // opening the recipes moves the highlight into them
      if(!$('recipe').hidden) choose($('recipe').querySelector('button.start, .cards button:not([disabled])') || chosen); else mark(); },
    food, tabPrev: () => turn(-1), tabNext: () => turn(1), music: () => act('musicplay'),
    skip: () => { if(!busy()) act('skip'); },
    undo: () => { if(!$('tut')) act('undo'); },
    settings: () => { if($('tut') || !$('log').hidden) return;
      if(shelf==='settings') act('close'); else { $('recipe').hidden = true; $('card').hidden = true; act('settings'); enter(); } }
  };
  function scroll(amount){
    const box = !$('log').hidden ? $('log') : shelf==='settings' ? $('pop').querySelector('.box') : !$('recipe').hidden ? $('recipe')
      : shelf ? $('pop').querySelector('.shelf') : [chosen?.closest('#panel .box'), $('panel')].find(el => el && el.scrollHeight>el.clientHeight);
    if(box) box.scrollTop += amount;
  }
  function press(i){
    if(waiting){   // reprogramming: the next press takes the job, swapping if it was taken
      const other = Object.keys(JOBS).find(j=>PAD[j]===i);
      if(!WAYS[i] && i<16){ if(other) PAD[other] = PAD[waiting]; PAD[waiting] = i;
        settings.buttons = PAD; localStorage.setItem('cooking-settings', JSON.stringify(settings)); }
      waiting = null; return render();
    }
    const job = Object.keys(PAD).find(j=>PAD[j]===i);
    if(job!=='music' && typeof music!=='undefined' && music.paused && !paused) playMusic();
    if(WAYS[i]) move(WAYS[i]); else if(job) DOES[job]();
  }
  function poll(now){
    requestAnimationFrame(poll);
    const pad = [...(navigator.getGamepads?.() || [])].find(Boolean);
    if(!pad) return;
    const down = {}; pad.buttons.forEach((b,i) => { if(b.pressed) down[i] = true; });
    const [x=0, y=0, , turn=0] = pad.axes;
    if(Math.abs(x)>0.6 && Math.abs(x)>=Math.abs(y)) down[x<0?14:15] = true;
    else if(Math.abs(y)>0.6) down[y<0?12:13] = true;
    if(Math.abs(turn)>0.25) scroll(turn*12);
    for(const i in down){
      if(!before[i]){
        if(!used){ used = true; render(); if(!$('tut')) mark(); }
        again = now+380; press(+i);
      } else if(WAYS[i] && now>again){ again = now+130; move(WAYS[i]); }
    }
    before = down;
  }
  requestAnimationFrame(poll);
  // the mouse takes over again when it is used
  addEventListener('pointerdown', ev => { if(ev.isTrusted){ chosen?.classList.remove('pad'); chosen = null; at = null; } }, true);

  // the buttons section of Settings, only once a controller has been seen
  window.tvSettings = () => !used ? '' : '<h2>CONTROLLER</h2><p class="dim">To change a button, pick it, then press the new one.</p><div class="keys">'
    + Object.entries(JOBS).map(([j,[name]]) => `<label><button data-pad="job:${j}">${waiting===j?'press...':BUTTONS[PAD[j]]}</button> ${name}</label>`).join('') + '</div>';
  // picking a button to change
  document.addEventListener('click', ev => {
    const t = ev.target.closest('[data-pad^="job:"]'); if(!t) return;
    const job = t.dataset.pad.slice(4);
    waiting = waiting===job ? null : job; SFX.play('button'); render();
  });
  addEventListener('resize', sync);
  render();
})();
