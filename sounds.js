// Sound effects: files in sfx/, plus the score jingle made in code.
// The level of each sound is in volumes.js.
const SFX = (() => {
  const FILES = {button:'mp3', drawer:'mp3', crack:'mp3', chop:'mp3', whisk:'wav', stir:'m4a', season:'m4a', sweep:'mp3', milk:'mp3', ding:'mp3', sizzle:'mp3', pothot:'mp3', pothotter:'mp3', potboil:'mp3', panaway:'mp3', faucet:'mp3'};
  const LOOPS = ['sizzle','pothot','pothotter','potboil'], FADE = 0.5;
  const FADES = {sizzle:{in:1.2, out:3}};   // seconds; other loops start and stop almost at once
  const ctx = new AudioContext(), out = ctx.createGain(), buffers = {}, shots = {}, gains = {};
  out.connect(ctx.destination);
  let bus;   // everything plays through this, so it can all be cut at once
  const freshBus = () => { bus?.disconnect(); bus = ctx.createGain(); bus.connect(out); };
  freshBus();
  const level = name => (typeof SOUND_VOLUMES==='object' && name in SOUND_VOLUMES ? SOUND_VOLUMES[name] : 70)/100;

  // Cut the silence off both ends so sounds start the moment you click.
  // For loops, also blend the tail into the head so there is no seam.
  function tidy(raw, loops){
    const data = [...Array(raw.numberOfChannels)].map((_,c)=>raw.getChannelData(c));
    let peak = 0; for(const d of data) for(const v of d) if(Math.abs(v)>peak) peak = Math.abs(v);
    const loud = (i, part) => data.some(d => Math.abs(d[i])>peak*part);
    let a = 0, z = raw.length-1; while(a<z && !loud(a, 0.02)) a++; while(z>a && !loud(z, loops ? 0.02 : 0.002)) z--;
    const fade = loops ? Math.min(Math.round(FADE*raw.sampleRate), (z-a)>>2) : 0, len = z-a+1-fade;
    const clean = ctx.createBuffer(data.length, len, raw.sampleRate);
    data.forEach((d,c) => {
      const to = clean.getChannelData(c); to.set(d.subarray(a, a+len));
      for(let i=0;i<fade;i++){ const x = i/fade*Math.PI/2; to[i] = to[i]*Math.sin(x) + d[a+len+i]*Math.cos(x); }
    });
    if(!loops) for(let c=0;c<data.length;c++){ const to = clean.getChannelData(c); for(let i=0;i<Math.min(200,len);i++) to[i] *= i/200; }   // no pop at the start
    gains[raw.name] = Math.min(8, 0.7/(peak||1));   // evens out how loud the files are
    return clean;
  }
  const loaded = Promise.all(Object.entries(FILES).map(async ([name,type]) => {
    try {
      const raw = await ctx.decodeAudioData(await (await fetch(`sfx/${name}.${type}`)).arrayBuffer());
      raw.name = name; buffers[name] = tidy(raw, LOOPS.includes(name));
    } catch(e){ console.warn('Sound not loaded: '+name); }
  }));
  const wake = () => { if(ctx.state==='suspended') ctx.resume(); };
  addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);

  function channel(value){ const g = ctx.createGain(); g.gain.value = value; g.connect(bus); return g; }
  const gainFor = (name, vol) => vol*vol*(gains[name]||1);   // squared: sliders feel even
  function source(name, dest, loops){ const s = ctx.createBufferSource(); s.buffer = buffers[name]; s.loop = loops; s.connect(dest); return s; }
  function jingle(vol){
    [523,659,784,1047].forEach((f,i) => {
      const t = ctx.currentTime+0.01+i*0.11, len = i===3?0.4:0.12, o = ctx.createOscillator(), g = channel(0.0001);
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.6*vol*vol+0.0001, t+0.004); g.gain.exponentialRampToValueAtTime(0.0001, t+len);
      o.connect(g); o.start(t); o.stop(t+len+0.02);
    });
  }
  function beep(vol){
    [0, 0.22].forEach(at => {
      const t = ctx.currentTime+0.01+at, o = ctx.createOscillator(), g = channel(0.0001);
      o.type = 'square'; o.frequency.value = 1568;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08*vol*vol+0.0001, t+0.005); g.gain.setValueAtTime(0.08*vol*vol+0.0001, t+0.11); g.gain.exponentialRampToValueAtTime(0.0001, t+0.14);
      o.connect(g); o.start(t); o.stop(t+0.16);
    });
  }
  // One-off sound. Playing it again cuts the last one off; "seconds" shortens it with a fade.
  function play(name, vol=level(name), seconds, rate=1){
    wake();
    if(name==='jingle') return jingle(vol);
    if(name==='beep') return beep(vol);
    if(!buffers[name]) return;
    shots[name]?.stop();
    const g = channel(gainFor(name, vol)), s = shots[name] = source(name, g, false); s.playbackRate.value = rate; s.start();
    if(seconds){ g.gain.setValueAtTime(g.gain.value, ctx.currentTime+seconds-FADE); g.gain.linearRampToValueAtTime(0, ctx.currentTime+seconds); s.stop(ctx.currentTime+seconds); }
  }
  // Equal-power fade, so one loop can hand over to the next without a dip.
  const curve = (size, rising) => Float32Array.from({length:32}, (_,i) => size*(rising ? Math.sin : Math.cos)(i/31*Math.PI/2));
  // A looping sound: {stop(seconds), volume(v), strength(0 to 1)}.
  function loop(name, {vol=level(name), strength=1, fadeIn}={}){
    wake();
    if(!buffers[name]) return null;
    const fades = FADES[name] || {in:1.5, out:1.5};
    const g = channel(0), body = source(name, g, true), t = ctx.currentTime;
    g.gain.setValueCurveAtTime(curve(gainFor(name, vol)*strength, true), t, fadeIn || fades.in);
    body.start(t);
    // drop any fade in progress and carry on from the current level
    const hold = () => { const now = g.gain.value, at = ctx.currentTime; g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(now, at); return [now, at]; };
    const set = () => { const [, at] = hold(); g.gain.setTargetAtTime(gainFor(name, vol)*strength, at, 0.25); };
    return {stop(seconds=fades.out){ const [now, at] = hold(); g.gain.setValueCurveAtTime(curve(now, false), at+0.01, seconds); body.stop(at+seconds+0.05); },
      volume(v){ vol = v; set(); }, strength(x){ if(x!==strength){ strength = x; set(); } }};
  }
  const stop = name => { shots[name]?.stop(); };
  const stopAll = () => { Object.values(shots).forEach(s => s.stop()); freshBus(); };
  const master = v => out.gain.value = v;
  return {play, stop, stopAll, loop, master, level, loaded, shots:['button','drawer','crack','chop','whisk','stir','season','sweep','milk','faucet','panaway','ding','jingle'], loops:LOOPS};
})();
