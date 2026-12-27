// Controller support and TV mode. A web page can't tell it is on a TV, so TV mode switches on
// as soon as a controller is used. Layout: kitchen on the left, open dashboard on the right.
(() => {
  const BUTTONS = ['A','B','X','Y','LB','RB','LT','RT','View','Menu','L stick','R stick','Up','Down','Left','Right','Home'];
  // what can be reprogrammed: [name in Settings, usual button]
  const JOBS = {select:['Select',0], back:['Go back',1], prev:['Previous station',4], next:['Next station',5],
    recipe:['Recipes',3], food:['Food shelves',2], tabPrev:['Pan / pot, or previous item',6], tabNext:['Timer, or next item',7], music:['Play/pause music',11],
    skip:['Skip timer',10], undo:['Undo',8], settings:['Settings',9]};
  const ORDER = ['board','bowl','sink','cupboard','stove','oven','bin'];   // LB and RB, left to right
  const FOOD = ['pantry','fridge','spices'];   // X
  const WAYS = {12:[0,-1], 13:[0,1], 14:[-1,0], 15:[1,0]};
  const PAD = {...Object.fromEntries(Object.entries(JOBS).map(([j,[,b]])=>[j,b])), ...settings.buttons};
  let used = false, chosen = null, at = null, waiting = null, before = {}, again = 0;
  const tvOn = () => used;
  // what a job's button is called, once a controller is in use
  window.padName = job => !used ? '' : ({10:'click left stick', 11:'click right stick', 8:'View', 9:'Menu'}[PAD[job]] || BUTTONS[PAD[job]]);

  const hint = document.createElement('p');
  hint.id = 'padhint'; document.querySelector('main').append(hint);
  // The triggers step along the shelves. At the stove, the left one swaps pan and pot,
  // and the right one hops between that dashboard and the timer.
  let vessel = 0, locked = false, stab = 0;
  const OPTIONS = '#pop [data-a^="use:"],#pop [data-a^="sp:"],#pop [data-a^="measure:"],#pop [data-a^="amt:"]';
  const boxes = () => [...document.querySelectorAll('#panel > .box')];
  const first = box => targets().find(el => box?.contains(el));
  function turn(way){
    if(shelf==='settings' && !$('tut') && $('log').hidden){   // the triggers change the Settings tab
      const n = document.querySelectorAll('#stabs button').length;
      if(n){ stab = (stab+way+n)%n; SFX.play('button'); render(); choose(document.querySelector(`#stabs [data-pad="set:${stab}"]`)); }
      return;
    }
    if(busy()) return;
    if(SHELVES[shelf]){
      locked = false;
      const list = targets().filter(el => el.matches('#pop .item'));
      let from = list.indexOf(chosen);
      if(from<0) from = list.findIndex(el => el.dataset.a==='pick:'+picked);
      if(list.length) choose(list[from<0 ? (way>0 ? 0 : list.length-1) : (from+way+list.length)%list.length]);
      return;
    }
    const timer = boxes().find(b => b.querySelector('#lcd'));
    if(!station || !timer) return;
    if(way<0){   // left trigger: the other vessel
      if(!$('tabs')) return;
      vessel = 1-vessel; SFX.play('button'); render();
      choose(first(boxes().find(b => !b.hidden && b!==boxes().at(-1))));
    } else choose(first(timer.contains(chosen) ? boxes().find(b => !b.hidden && b!==timer) : timer));
  }
  // at the stove, only one of the pan and pot shows at a time, beside the timer
  function tabs(){
    $('tabs')?.remove();
    const all = boxes(); all.forEach(b => b.hidden = false);
    const name = b => b.querySelector('h2').textContent;
    const two = all.filter(b => ['PAN','POT'].includes(name(b)));
    if(!tvOn() || station!=='stove' || two.length<2) return;
    two.forEach((b,i) => b.hidden = i!==vessel);
    const bar = document.createElement('div'); bar.id = 'tabs';
    bar.innerHTML = two.map((b,i) => `<button data-pad="tab:${i}"${i===vessel?' class="on"':''}>${name(b)}</button>`).join('');
    $('panel').prepend(bar);
  }
  // in TV mode, Settings shows one category at a time, picked from a stack of tabs
  function settingsTabs(){
    const box = $('pop').querySelector('.box.settings, .settings');
    if(!tvOn() || shelf!=='settings' || !box) return;
    box.querySelector('#stabs')?.remove();
    const groups = [];
    [...box.children].slice(1).forEach(el => {
      el.style.display = '';
      if(el.matches('.x')) return;
      if(el.matches('h2') && el.textContent!=='SET LIST') groups.push({name:el.dataset.tab || el.textContent, parts:[]});
      if(el.matches('h2') && el.textContent==='AUDIO'){ el.dataset.tab = 'AUDIO'; el.textContent = 'VOLUME'; }   // the tab already says Audio
      groups.at(-1)?.parts.push(el);
    });
    stab = Math.min(stab, groups.length-1);
    groups.forEach((g,i) => { if(i!==stab) g.parts.forEach(el => el.style.display = 'none'); });
    const bar = document.createElement('div'); bar.id = 'stabs';
    bar.innerHTML = groups.map((g,i) => `<button data-pad="set:${i}"${i===stab?' class="on"':''}>${g.name}</button>`).join('');
    box.append(bar);
  }
  // Dashboards never scroll: pictures take the room that is left, and anything still too long shrinks.
  function fit(){
    const body = document.body.classList, dash = body.contains('tv') && body.contains('dash');
    // the stove and oven pictures are a fixed size (style.css), so words never shrink them
    const sized = dash && body.contains('reading') && !body.contains('multi'), most = 150;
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
    body.toggle('tv', on); body.toggle('dash', on && dash); body.toggle('multi', on && (station==='stove' || station==='oven')); body.toggle('stove', on && station==='stove');
    body.toggle('reading', on && !$('recipe').hidden); body.toggle('shelves', on && !!SHELVES[shelf]);
    if(on) document.body.style.setProperty('--top', document.querySelector('header').offsetHeight+'px');
    const b = j => `<b>${BUTTONS[PAD[j]]}</b>`;
    const text = used ? `${b('select')} select · ${b('back')} back · ${b('prev')}/${b('next')} station · ${b('food')} food · ${b('recipe')} recipes · ${b('music')} music` : '';
    if(hint.last!==text) hint.innerHTML = hint.last = text;
    tabs(); settingsTabs(); fit();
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
    let list = targets();
    if(locked && SHELVES[shelf] && chosen.matches(OPTIONS)) list = list.filter(el => el.matches(OPTIONS));
    const best = step(chosen, dx, dy, list);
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
    const home = from.closest('#stabs,header,#set,#panel,#pop,#recipe,#card,#log,#tut');
    // the Settings tabs are their own column: up and down never jumps between it and the page
    const same = others.filter(el => !!el.closest('#stabs')===!!from.closest('#stabs'));
    let found = beyond(same.filter(el => home?.contains(el)));
    if(!found.length) found = beyond(same);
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
    locked = false;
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
      if(did.startsWith('pick:')) locked = true;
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
    // Listen to every connected controller, so it does not matter which one is picked up.
    const pads = [...(navigator.getGamepads?.() || [])].filter(Boolean);
    if(!pads.length) return;
    const down = {}, axes = [0,0,0,0];
    for(const pad of pads){
      pad.buttons.forEach((b,i) => { if(b.pressed) down[i] = true; });
      for(const i of [0,1,3]) if(Math.abs(pad.axes[i]||0) > Math.abs(axes[i])) axes[i] = pad.axes[i];
      // some modes report no standard layout, with the D-pad as a pair of axes
      if(pad.mapping==='' && pad.axes.length>=8){
        const [h, v] = [pad.axes[6], pad.axes[7]];
        if(Math.abs(h)>0.6) down[h<0?14:15] = true;
        if(Math.abs(v)>0.6) down[v<0?12:13] = true;
      }
    }
    const [x, y, , turn] = axes;
    if(Math.abs(x)>0.6 && Math.abs(x)>=Math.abs(y)) down[x<0?14:15] = true;
    else if(Math.abs(y)>0.6) down[y<0?12:13] = true;
    if(Math.abs(turn)>0.25) scroll(turn*12);
    for(const i in down){
      if(!before[i]){
        if(!used){
          used = true; render();
          // during the tutorial the very first press only switches it to controller wording
          if($('tut')){ window.tutRedraw(); again = now+380; continue; }
          mark();
        }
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
  // the tabs, picking a button to change, and choosing an item with the mouse
  document.addEventListener('click', ev => {
    const t = ev.target.closest('[data-pad]'); if(!t) return;
    const [what, value] = t.dataset.pad.split(':');
    if(what==='tab') vessel = +value; else if(what==='set') stab = +value; else waiting = waiting===value ? null : value;
    SFX.play('button'); render();
  });
  addEventListener('resize', sync);
  render();
})();
