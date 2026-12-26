// TEMPORARY: controller and screen test for the TV. To remove: delete this file,
// its script tag in index.html and the "controller test" button in game.js.
(() => {
  const NAMES = ['A','B','X','Y','LB','RB','LT','RT','View','Menu','L stick','R stick','Up','Down','Left','Right','Home'];
  let box = null, seen, keys, clicks, moves;
  const name = i => NAMES[i] || 'button '+i;
  const list = set => set.size ? [...set].join(', ') : 'none yet';

  function open(){
    seen = new Set(); keys = new Set(); clicks = 0; moves = 0;
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:100;background:var(--panel);overflow:auto;padding:3vh 4vw;font-size:clamp(14px,2.6vh,30px)';
    box.innerHTML = '<h2 style="font-size:1.3em">CONTROLLER TEST</h2><p>Press every button and move both sticks, then take a photo. To leave: click close, press Esc, or hold B for 2 seconds.</p><div></div><p><button style="font-size:1em">close</button></p>';
    box.querySelector('button').onclick = close;
    document.body.append(box);
    draw();
  }
  function close(){ box?.remove(); box = null; }

  let held = 0;
  function draw(){
    if(!box) return;
    const pads = [...(navigator.getGamepads?.() || [])].filter(Boolean);
    let now = '', b = false;
    pads.forEach(p => {
      const down = p.buttons.map((x,i) => x.pressed ? name(i) : null).filter(Boolean);
      down.forEach(n => seen.add(n));
      p.axes.forEach((v,i) => { if(Math.abs(v)>0.5) seen.add('stick axis '+i); });
      if(p.buttons[1]?.pressed) b = true;
      now += `<p><b>${p.id.replace(/[<>&]/g,'')}</b><br>layout: ${p.mapping || 'non-standard'} · ${p.buttons.length} buttons<br>held now: ${down.join(', ') || '-'}<br>sticks: ${p.axes.map(v=>v.toFixed(1)).join(' ')}</p>`;
    });
    held = b ? held || Date.now() : 0;
    if(held && Date.now()-held > 2000){ held = 0; return close(); }
    const html = `<p><b>Window:</b> ${innerWidth} × ${innerHeight} · <b>screen:</b> ${screen.width} × ${screen.height} · <b>zoom:</b> ${devicePixelRatio}</p>`
      + (now || `<p><b>No controller seen yet.</b> Press a button on it.${navigator.getGamepads ? '' : ' (This system has no controller support.)'}</p>`)
      + `<p><b>Controller buttons received:</b> ${list(seen)}</p><p><b>Keys received:</b> ${list(keys)}</p><p><b>Mouse:</b> moved ${moves} times, clicked ${clicks} times</p>`
      + `<p style="font-size:.6em">${navigator.userAgent.replace(/[<>&]/g,'')}</p>`;
    const out = box.querySelector('div');
    if(out.last !== html){ out.innerHTML = out.last = html; }
    requestAnimationFrame(draw);
  }

  // some systems turn a controller into keys or a mouse, so record those too
  addEventListener('keydown', ev => { if(!box) return; ev.stopImmediatePropagation(); ev.preventDefault();
    keys.add(ev.key.replace(/[<>&]/g,'')); if(ev.key==='Escape') close(); }, true);
  addEventListener('mousemove', () => { if(box) moves++; }, true);
  addEventListener('mousedown', () => { if(box) clicks++; }, true);
  document.addEventListener('click', ev => { if(ev.target.closest('[data-padtest]')) open(); });
})();
