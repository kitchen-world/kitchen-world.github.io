// Pixel art drawn in code: flat colours with a 1px black outline around each object.
function canvas(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function painter(ctx){
  const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
  const e=(cx,cy,rx,ry,c)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)
    if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1) r(x,y,1,1,c);};
  const obj=(fn,line=true)=>{
    const t=canvas(ctx.canvas.width,ctx.canvas.height), g=t.getContext('2d'); fn(painter(g));
    if(line){
      const {width:w,height:h}=t, d=g.getImageData(0,0,w,h), a=d.data, on=new Uint8Array(w*h);
      for(let i=0;i<w*h;i++) on[i]=a[i*4+3]>0;
      for(let i=0;i<w*h;i++){ const x=i%w;
        if(!on[i] && ((x&&on[i-1])||(x<w-1&&on[i+1])||on[i-w]||on[i+w])) a.set([30,26,26,255],i*4); }
      g.putImageData(d,0,0);
    }
    ctx.drawImage(t,0,0);
  };
  return {r,e,obj};
}
function seeded(n){ return ()=> (n=(n*16807)%2147483647)/2147483647; }

const SPICE_COLOR={salt:'#ffffff',pepper:'#4a4440',paprika:'#d9431f','garlic powder':'#efe2b8',cumin:'#a9752f',oregano:'#5f8c35','chili flakes':'#c81e12',cinnamon:'#9a5424','chili powder':'#8f2a10'};
function jar(p,name){
  const c=SPICE_COLOR[name];
  p.obj(o=>{o.r(7,2,10,3,'#b98552');o.r(8,2,3,1,'#dcae7a');o.r(6,6,12,16,'#cfe8ee');o.r(5,8,14,13,'#cfe8ee');o.r(6,9,12,12,c);});
  p.r(7,7,1,4,'#ffffff');
  p.obj(o=>o.r(8,12,9,7,'#fff6df'));
  const m={salt:o=>{o.r(10,14,2,2,'#9fc6d8');o.r(13,15,2,2,'#9fc6d8');},
    pepper:o=>{o.r(10,14,2,2,c);o.r(13,13,2,2,c);o.r(13,16,2,2,c);},
    paprika:o=>{o.e(12,16,2.5,2,c);o.r(12,13,1,2,'#4c7a2a');},
    'garlic powder':o=>{o.e(12.5,16,3,2.2,'#e3d3e3');o.r(12,13,1,2,'#b39ab3');},
    cumin:o=>{o.r(10,14,1,3,c);o.r(12,15,1,3,c);o.r(14,13,1,3,c);},
    oregano:o=>{o.e(11,16,2,1.5,c);o.e(14,14,2,1.5,c);o.r(12,15,1,3,c);},
    'chili flakes':o=>{o.r(10,13,2,2,c);o.r(11,15,3,2,c);o.r(14,17,2,1,c);o.r(10,12,1,1,'#4c7a2a');},
    'chili powder':o=>{o.e(12,16,3,2,c);o.r(11,13,3,2,'#c8481e');o.r(12,12,1,1,'#4c7a2a');},
    cinnamon:o=>{o.r(10,14,6,2,c);o.r(9,16,6,2,'#c77a3c');}};
  m[name](p);
}
const ITEMS={
  egg:p=>{p.obj(o=>{o.e(12,13,7,9,'#f6e3c4');});p.r(8,8,2,4,'#fff8ea');p.r(15,18,2,2,'#dcc29a');},
  butter:p=>{p.obj(o=>{o.r(5,8,17,4,'#ffe98f');o.r(2,12,17,8,'#f7cf46');o.r(19,9,3,9,'#dba82c');});p.obj(o=>o.r(8,12,8,8,'#f4f1ea'));p.r(9,15,6,2,'#d9431f');},
  milk:p=>{p.obj(o=>{o.r(7,8,11,14,'#f4f6f8');o.r(9,4,7,4,'#d8dfe6');o.r(10,2,5,2,'#d8dfe6');});p.r(7,13,11,5,'#4f93d1');p.r(10,15,5,1,'#ffffff');},
  cheese:p=>{p.obj(o=>{for(let i=0;i<9;i++)o.r(3+i,15-i,19-i,1,'#ffd75e');o.r(3,16,19,6,'#f2b32c');});p.e(9,19,1.5,1.5,'#c98a14');p.e(16,18,2,1.5,'#c98a14');p.e(15,12,1.5,1,'#c98a14');},
  tomato:p=>{p.obj(o=>o.e(12,14,9,8,'#e6412c'));p.obj(o=>{o.r(11,3,2,4,'#4c8a2c');o.r(8,6,9,2,'#5fa838');});p.r(6,11,2,3,'#ff9d86');},
  onion:p=>{p.obj(o=>{o.e(12,15,9,7,'#c9893f');o.r(10,6,4,3,'#c9893f');o.r(11,2,2,4,'#e2bf7c');});p.r(8,11,1,8,'#a86b28');p.r(15,11,1,8,'#a86b28');p.r(6,13,2,2,'#eab96f');},
  oil:p=>{p.obj(o=>{o.r(8,9,9,13,'#e8c23a');o.r(10,4,5,5,'#e8c23a');o.r(10,1,5,3,'#3f7a3a');});p.r(9,13,7,6,'#fff6df');p.e(12.5,16,2,2,'#5f8c35');p.r(9,9,1,4,'#fff0a8');},
  bread:p=>{p.obj(o=>{o.e(12,10,9,6,'#c98a3e');o.r(4,10,16,11,'#c98a3e');});p.e(12,11,7,4,'#f4d9a0');p.r(6,11,12,9,'#f4d9a0');},
  pasta:p=>{p.obj(o=>{o.r(6,2,12,20,'#2f5fa8');});p.obj(o=>o.r(8,9,8,9,'#cfe8ee'));for(let x=9;x<16;x+=2)p.r(x,10,1,7,'#f2c14e');p.r(8,4,8,2,'#ffffff');},
  rice:p=>{p.obj(o=>{taper(o,12,3,5,3,4,'#e8d3a6');taper(o,12,7,4,8,5,'#e8d3a6');o.r(4,12,16,10,'#e8d3a6');});p.r(8,6,8,2,'#c0392b');p.r(7,13,10,6,'#fff6df');for(const [x,y] of [[9,15],[12,16],[14,14]])p.r(x,y,2,1,'#b9975c');},
  flour:p=>{p.obj(o=>{o.r(5,5,14,17,'#f1e7d2');o.r(7,2,10,3,'#d9cbab');});p.r(5,11,14,6,'#c96f4a');p.r(8,13,8,2,'#fff6df');},
  garlic:p=>{p.obj(o=>{o.e(12,15,8,6,'#f4ecdd');o.r(10,7,4,4,'#f4ecdd');o.r(11,3,2,5,'#d9cbab');});p.r(9,12,1,7,'#cdb8c9');p.r(15,12,1,7,'#cdb8c9');},
  'crushed tomatoes':p=>{p.obj(o=>{o.r(5,4,14,18,'#c9342a');o.r(5,4,14,2,'#cfd6dd');o.r(5,20,14,2,'#cfd6dd');});p.r(7,9,10,8,'#fff6df');p.e(12,13,3,3,'#e6412c');p.r(11,9,3,2,'#4c8a2c');},
  basil:p=>{p.obj(o=>{o.r(11,12,2,10,'#3f7a2a');o.e(8,10,5,3.5,'#5fa838');o.e(16,9,5,3.5,'#5fa838');o.e(12,5,3.5,4,'#6fbf4a');});p.r(6,10,4,1,'#a5dd85');p.r(14,9,4,1,'#a5dd85');},
  'baking powder':p=>{p.obj(o=>{o.r(6,7,12,15,'#c9342a');o.r(6,4,12,3,'#cfd6dd');});p.r(8,11,8,7,'#fff6df');p.e(12,14.5,2.5,2,'#f2b32c');},
  'ground beef':p=>{p.obj(o=>{o.r(2,9,20,13,'#e8eef2');});p.obj(o=>o.e(12,15,8,5,'#c9434e'));
    for(const [x,y] of [[7,14],[10,12],[13,16],[15,13],[9,17],[16,16]])p.r(x,y,2,1,'#f0a0a4');},
  'kidney beans':p=>{p.obj(o=>{o.r(5,4,14,18,'#8f2f2a');o.r(5,4,14,2,'#cfd6dd');o.r(5,20,14,2,'#cfd6dd');});p.r(7,9,10,8,'#fff6df');
    p.e(10,12,2.5,1.5,'#7a1f1c');p.e(14,14,2.5,1.5,'#7a1f1c');p.e(10,15,2,1.3,'#7a1f1c');},
  sugar:p=>{p.obj(o=>{o.r(5,5,14,17,'#f7d6e0');o.r(7,2,10,3,'#e8b6c6');});p.r(8,10,8,8,'#ffffff');p.r(10,12,2,2,'#c6d8e8');p.r(13,14,2,2,'#c6d8e8');}
};
Object.assign(ITEMS,{
  chicken:p=>{p.obj(o=>{o.r(2,9,20,13,'#e8eef2');});p.obj(o=>{o.e(9,14,5,4,'#f2b6ae');o.e(16,16,5,4,'#f2b6ae');});p.r(7,12,3,1,'#fbdad4');p.r(14,14,3,1,'#fbdad4');},
  broccoli:p=>{p.obj(o=>{o.r(10,13,4,9,'#9cc46a');o.e(7,10,5,4,'#3f8a2f');o.e(16,10,5,4,'#3f8a2f');o.e(12,6,6,4.5,'#4f9a36');});for(const [x,y] of [[10,4],[6,9],[15,8],[12,9],[17,11]])p.r(x,y,2,1,'#86c45a');},
  'soy sauce':p=>{p.obj(o=>{o.r(7,9,11,13,'#3a1c0e');o.r(10,4,5,5,'#3a1c0e');o.r(9,1,7,3,'#c9342a');});p.r(8,13,9,6,'#fff6df');p.r(10,15,5,2,'#c9342a');},
  honey:p=>{p.obj(o=>{o.r(6,9,13,13,'#f0a41c');o.r(7,6,11,3,'#f0a41c');o.r(7,3,11,3,'#8a5a32');});p.r(8,13,9,6,'#fff6df');p.e(12.5,16,2.5,2,'#f0a41c');p.r(8,9,1,4,'#ffd97a');},
  'sesame oil':p=>{p.obj(o=>{o.r(8,9,9,13,'#a8601c');o.r(10,4,5,5,'#a8601c');o.r(10,1,5,3,'#3a3f46');});p.r(9,13,7,6,'#fff6df');p.r(11,15,2,1,'#a8601c');p.r(13,17,2,1,'#a8601c');},
  cornstarch:p=>{p.obj(o=>{o.r(5,5,14,17,'#f4d23c');o.r(7,2,10,3,'#d9b626');});p.r(7,10,10,8,'#fff6df');p.e(12,14,2,3,'#f4d23c');p.r(12,11,1,2,'#4c8a2c');},
  water:p=>{p.obj(o=>taper(o,12,4,7,5,18,'#dff1fb'));p.r(7,10,10,11,'#7fc8f0');p.r(7,10,10,2,'#b7e2f8');p.r(8,6,1,13,'#ffffff');},
  vanilla:p=>{p.obj(o=>{o.r(8,8,9,14,'#5b3a26');o.r(10,5,5,3,'#5b3a26');o.r(9,2,7,3,'#3a3f46');});p.r(9,12,7,6,'#fff6df');p.r(11,13,1,4,'#8a5322');p.r(13,14,1,3,'#8a5322');},
  'chocolate chips':p=>{p.obj(o=>{o.r(5,5,14,17,'#6b4a33');o.r(7,2,10,3,'#8f6a4e');});p.r(7,9,10,10,'#fff6df');for(const [x,y] of [[9,11],[13,12],[10,15],[14,16]]){p.r(x,y,2,2,'#4a2513');p.r(x,y-1,1,1,'#4a2513');}}
});
const cache={};
function spriteCanvas(name){
  if(!cache[name]){ const c=canvas(24,24), p=painter(c.getContext('2d')); SPICE_COLOR[name]?jar(p,name):ITEMS[name](p); cache[name]=c; }
  return cache[name];
}
const sprite = name => spriteCanvas(name).toDataURL();

// Shapes centred on cx, so left and right always match.
function taper(p,cx,y,top,bottom,h,c){ for(let i=0;i<h;i++){const w=Math.round(top+(bottom-top)*i/Math.max(1,h-1));p.r(cx-w,y+i,w*2,1,c);} }
const EXTRA_COLOR={'baking powder':'#e8e8ee',tomato:'#e6412c',onion:'#f6eef9',cheese:'#ffe9a8',basil:'#4f9a2f',garlic:'#f4e3b5',egg:'#fff3c4',butter:'#ffe27a',oil:'#e8c23a',
  milk:'#ffffff',vanilla:'#8a5a32','chocolate chips':'#4a2513',pasta:'#f2c14e',bread:'#c98a3e',rice:'#fdfaf0',flour:'#e9dcc0',sugar:'#ffffff','crushed tomatoes':'#c93822',
  chicken:'#f2b6ae',broccoli:'#3f8a2f','soy sauce':'#3a1c0e',honey:'#f0a41c','sesame oil':'#a8601c',cornstarch:'#f7f4ea'};
// Short curved strands of spaghetti, and garlic slices coloured by how cooked they are.
function strands(p,cx,cy,rx,ry,n,col='#f7d774'){
  const rnd=seeded(31);
  for(let i=0;i<n;i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*.8,x=cx+Math.cos(a)*d*rx,y=cy+Math.sin(a)*d*ry,from=rnd()*6.28,r=3+rnd()*5;
    for(let t=0;t<3;t+=.2)p.r(x+Math.cos(from+t)*r,y+Math.sin(from+t)*r*.5,1,1,i%3?col:'#e8bb4a');}
}
function chips(p,g,cx,cy,rx,ry){
  const rnd=seeded(5),col=g.brown<15?'#f8f0d8':g.brown<=70?'#efc86a':g.brown<=120?'#b0702a':'#3a2010';
  for(let i=0;i<g.n*4;i++){const a=rnd()*6.28,d=Math.sqrt(rnd());p.r(cx+Math.cos(a)*d*rx,cy+Math.sin(a)*d*ry,3,2,col);}
}
// Milk pools and bread lies in slices; everything else is left to be scattered as bits.
// Draws what is in a pan or pot in the order it went in. Milk always pools underneath;
// bread, rice and spaghetti get their own shapes, and everything else is scattered as bits.
function pooled(p,amounts,cx,cy,rx,ry,bits,layers={},order=[]){
  const {milk, water, ...rest} = amounts||{};
  if(water){ const w=rx*(.6+Math.min(1,water)*.3), h=ry*(.6+Math.min(1,water)*.25);
    p.e(cx,cy+1,w,h,'#5fa9d6');p.e(cx,cy,w,h,'#8fcbea');p.e(cx-w*.6,cy+h*.5,w*.3,h*.3,'#8fcbea');p.r(cx-w*.5,cy-h*.45,w*.45,1,'#ffffff'); }
  if(milk){ const w=rx*(.6+Math.min(1,milk)*.3), h=ry*(.6+Math.min(1,milk)*.25);
    p.e(cx,cy+1,w,h,'#c9d3dc');p.e(cx,cy,w,h,'#f7f9fb');p.e(cx-w*.6,cy+h*.5,w*.3,h*.3,'#f7f9fb');p.r(cx-w*.5,cy-h*.45,w*.45,1,'#ffffff'); }
  const rank=name=>order.indexOf(name);
  [...Object.keys(layers),...Object.keys(rest)].sort((x,y)=>rank(x)-rank(y)).forEach(name=>{
    const q=rest[name];
    if(layers[name]) layers[name]();
    else if(name==='bread') breadSlices(p,cx,cy,rx,q);
    else if(name==='rice') riceHeap(p,cx,cy,rx,ry,q);
    else if(name==='pasta') drySpaghetti(p,cx,cy,rx,ry,q);
    else if(name==='kidney beans') beans(p,cx,cy,rx,ry,q);
    else scatter(p,{[name]:q},...bits);
  });
}
function breadSlices(p,cx,cy,rx,bread){
  for(let i=0;i<Math.min(bread,3);i++){ const n=Math.min(bread,3), x=cx+(i-(n-1)/2)*rx*.55, s=rx/26;
    p.obj(o=>{o.e(x,cy-4*s,8*s,4*s,'#c98a3e');o.r(x-7*s,cy-4*s,14*s,10*s,'#c98a3e');});
    p.e(x,cy-4*s,6*s,2.5*s,'#f4d9a0');p.r(x-5*s,cy-3*s,10*s,7*s,'#f4d9a0'); }
}
// Crumbled ground beef, coloured by how cooked it is.
function crumbs(p,cx,cy,rx,ry,q,burn=0,few=false){
  const col = burn>8 ? '#241208' : q.cook<20 ? '#d65a66' : q.cook<75 ? '#b5746a' : q.cook<400 ? '#7a4526' : '#52301a';
  const rnd=seeded(41), n=Math.min(34,(few?9:16)+q.n*6);
  for(let i=0;i<n;i++){ const a=rnd()*6.28, d=Math.sqrt(rnd())*.72, x=cx+Math.cos(a)*d*rx, y=cy+Math.sin(a)*d*ry;
    p.obj(o=>o.e(x,y,2+rnd()*1.5,1.3+rnd(),col)); p.r(x-1,y-1,1,1,q.cook<75?'#f0a6a8':'#a9683c'); }
}
function chunks(p,cx,cy,rx,ry,q){
  const col = q.burn>8 ? '#2a160a' : q.cook<100 ? '#f0a8a8' : q.cook<298 ? '#f2d2bc' : q.cook<=720 ? '#e0a45a' : '#a8682e', rnd=seeded(67);
  for(let i=0;i<Math.min(20,5+q.n*7);i++){ const a=rnd()*6.28, d=Math.sqrt(rnd())*.75, x=cx+Math.cos(a)*d*rx, y=cy+Math.sin(a)*d*ry;
    p.obj(o=>o.r(x-3,y-2,6,4,col)); p.r(x-2,y-2,3,1,'#fff0d8'); }
}
function florets(p,cx,cy,rx,ry,q){
  const col = q.burn>8 ? '#1f2a0c' : q.cook<180 ? '#4f9a36' : q.cook<=500 ? '#3f8a2f' : '#6a7a2a', rnd=seeded(71);
  for(let i=0;i<Math.min(16,q.n*5);i++){ const a=rnd()*6.28, d=Math.sqrt(rnd())*.8, x=cx+Math.cos(a)*d*rx, y=cy+Math.sin(a)*d*ry;
    p.obj(o=>{o.r(x-1,y,2,3,'#9cc46a');o.e(x,y-1,3,2,col);}); p.r(x-1,y-2,2,1,'#86c45a'); }
}
const glazeColor = s => s.cook<45 ? '#c8843c' : s.cook<=300 ? '#9a5018' : '#5a2a08';
function beans(p,cx,cy,rx,ry,q){
  const rnd=seeded(53);
  for(let i=0;i<Math.min(24,q*13);i++){ const a=rnd()*6.28, d=Math.sqrt(rnd())*.75, x=cx+Math.cos(a)*d*rx, y=cy+Math.sin(a)*d*ry;
    p.obj(o=>o.e(x,y,2.2,1.4,'#8a2a26')); p.r(x-1,y-1,1,1,'#d9736a'); }
}
const stewColor = s => s.cook<900 ? '#d2452a' : s.cook<1800 ? '#ae331c' : s.cook<=3600 ? '#8c2914' : '#66200f';
// The pot seen from above, for food that is not under water.
function openPot(p,k,cx){
  const cy=26, flames={low:3,med:4,high:5}[k.potHeat];
  if(flames) for(let i=0;i<flames;i++) p.obj(o=>taper(o,cx-flames*3+i*6+3,48,1,2,6,'#ff7a1a'));
  p.obj(o=>{o.r(8,cy-4,10,8,'#8f969f');o.r(78,cy-4,10,8,'#8f969f');o.e(cx,cy+6,33,18,'#8f969f');o.e(cx,cy,34,19,'#dfe5ea');});
  p.e(cx,cy,30,16,'#6f7a85');p.e(cx,cy+2,28,13,'#4d5560');
  const {onion, oil, ...stuff}=k.potStuff, s=k.stew, layers={};
  if(k.rice?.cook>900) delete stuff.water;   // soaked up
  if(s) delete stuff.water;   // stirred into the chili
  if(s) p.e(cx,cy+2,28,13,stewColor(s)); else if(oil) p.e(cx,cy+3,18,7,'#8a7a30');
  if(onion){ const rnd=seeded(61), col=k.soft<60?'#f6f0f8':k.soft<240?'#efe3c4':'#e3c88c';
    for(let i=0;i<Math.min(26,onion*(s?6:18));i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*.8,x=cx+Math.cos(a)*d*26,y=cy+2+Math.sin(a)*d*11;p.r(x,y,3,2,col);p.r(x,y+2,3,1,'#8a6a7a');} }
  if(k.meat.pot) layers.beef=()=>crumbs(p,cx,cy+2,28,13,k.meat.pot,k.char.burn,!!s);
  pooled(p,stuff,cx,cy+2,24,11,[EXTRA_COLOR,cx,cy+2,22,10,2,8],layers,['beef']);
  if(k.rice?.burn>8) scatter(p,{x:.8},{x:'#3a2010'},cx,cy+4,20,8,2,30);
  scatter(p,k.potSpice,{...SPICE_COLOR,salt:'#ffffff'},cx,cy+2,24,11);
  if(stuff.water && !s && k.potT>=60){
    const t=Math.round(Date.now()/1000), rnd=seeded(t%97+3), n=k.potT<80 ? 0 : k.potT<99 ? 5 : k.potHeat==='low' ? 10 : 18;
    for(let i=0;i<n;i++){ const an=rnd()*6.28, dd=.55+rnd()*.4, x=cx+Math.cos(an)*dd*26, y=cy+2+Math.sin(an)*dd*11;
      p.obj(o=>o.e(x,y,1.8,1.5,'#ffffff')); }
    for(const x of [30,48,64]){const y=(t+x)%2; p.r(x,-4+y,2,4,'#b9c9d2'); p.r(x+2,y,2,4,'#b9c9d2');} }
  if(s && k.potT>=100){ const rnd=seeded(Math.round(s.cook)%89+3); for(let i=0;i<7;i++) p.obj(o=>o.e(cx-18+rnd()*36,cy-4+rnd()*11,1.5,1,'#e8694a')); }
}
// A bowl of chili, for the plate at the end and the recipe card.
function chiliBowl(p,k,cx,cy,s=1){
  p.obj(o=>{o.e(cx,cy+8*s,13*s,7*s,'#d3d9e0');taper(o,cx,cy,18*s,13*s,9*s,'#eef1f4');o.e(cx,cy,18*s,8*s,'#ffffff');});
  p.e(cx,cy,15*s,6*s,k.stew?stewColor(k.stew):'#5a3a22');
  if(k.meat.pot) crumbs(p,cx,cy,13*s,5*s,k.meat.pot,0,true);
  if(k.potStuff['kidney beans']) beans(p,cx,cy,14*s,5*s,0.5);
  if(k.potStuff.cheese) scatter(p,{cheese:1},EXTRA_COLOR,cx,cy-1,8*s,3*s,2,8);
}

// A mound of white grains.
function riceHeap(p,cx,cy,rx,ry,q){
  const w=rx*Math.min(.8,.5+q*.12), h=ry*Math.min(.75,.45+q*.12), rnd=seeded(17);
  p.obj(o=>o.e(cx,cy,w,h,'#e6dcc0'));
  p.e(cx,cy-h*.15,w*.85,h*.75,'#f6f0dc');
  for(let i=0;i<w*h*.7;i++){ const a=rnd()*6.28, d=Math.sqrt(rnd())*.92, x=cx+Math.cos(a)*d*w, y=cy+Math.sin(a)*d*h, flat=rnd()<.5;
    p.r(x,y,flat?2:1,flat?1:2,i%3?'#ffffff':'#cbbd92'); }
}
// A bundle of dry sticks of spaghetti, lying a little crooked.
function drySpaghetti(p,cx,cy,rx,ry,q){
  const n=Math.min(10,5+Math.round(q*2)), half=rx*.62, rnd=seeded(23);
  const sticks=[...Array(n)].map((_,i)=>({y:cy+(i/(n-1)-.5)*ry*.7, tilt:-ry*.22+(rnd()-.5)*ry*.2, shift:(rnd()-.5)*rx*.14}));
  const lay=(s,dy,col)=>{ for(let x=-half;x<=half;x++) p.r(cx+x+s.shift, s.y+x/half*s.tilt+dy, 1,1,col); };
  sticks.forEach((s,i)=>{ lay(s,1,'#8a6420'); lay(s,0,i%3?'#f7d774':'#e8bb4a'); });
}
function pastaDish(p,k,cx,cy,rx,ry){
  const s=k.sauce;
  if(s) p.e(cx,cy,rx,ry,s.scorch>8?'#6b1f16':s.cook<240?'#ef5a3c':s.cook<1300?'#c93822':'#93281a');
  if(s&&s.pasta) strands(p,cx,cy,rx-3,ry-2,28+s.pasta.boxes*6);
  if(s&&!s.pasta) scatter(p,{x:.6},{x:'#ff8a5c'},cx,cy,rx*.8,ry*.8,2,12);
  if(k.glaze) p.e(cx,cy,rx*.9,ry*.9,glazeColor(k.glaze));
  const layers={};
  if(k.chicken) layers.chicken=()=>chunks(p,cx,cy,rx,ry,k.chicken);
  if(k.broccoli) layers.broccoli=()=>florets(p,cx,cy,rx,ry,k.broccoli);
  if(k.garlic) layers.garlic=()=>chips(p,k.garlic,cx,cy,rx*.7,ry*.7);
  if(k.meat?.pan) layers.beef=()=>crumbs(p,cx,cy,rx,ry,k.meat.pan,k.meat.pan.burn);
  if(k.noodles?.boxes && !s?.pasta) layers.noodles=()=>strands(p,cx,cy,rx-3,ry-2,28+k.noodles.boxes*6);
  pooled(p,k.loose,cx,cy,rx,ry,[EXTRA_COLOR,cx,cy,rx*.7,ry*.7,2,8],layers,k.panOrder);
  scatter(p,k.looseSpice,{...SPICE_COLOR,salt:'#ffffff'},cx,cy,rx*.8,ry*.8);
}
// A few seeded dots of each seasoning or add-in, scattered inside an oval.
function scatter(p,amounts,colors,cx,cy,rx,ry,size=1,per=24){
  Object.entries(amounts||{}).forEach(([name,q])=>{
    const rnd=seeded(11+name.length*97+name.charCodeAt(0));
    for(let i=0;i<Math.min(34,6+q*per);i++){const a=rnd()*6.28,d=Math.sqrt(rnd());p.r(cx+Math.cos(a)*d*rx,cy+Math.sin(a)*d*ry,size,size,colors[name]);}
  });
}
// Scrambled curds: one outlined pile, each curd shaded instead of outlined.
function eggFood(p,e,cx,cy,rx,ry){
  const rnd=seeded(7+e.n), avg=(e.bottom+e.top)/2;
  const [col,shade]=e.brown>20?['#4a2f1c','#2c1b10']:avg<65?['#ffd84a','#f0b92c']:avg<105?['#ffd24a','#e8ac2a']:avg<140?['#efbd3c','#cc9526']:['#cf9a35','#a87722'];
  const size=Math.min(1,.6+e.n*.13), cr=rx*.28;
  p.obj(o=>{
    o.e(cx,cy,rx*size*(avg<35?1:.7),ry*size*(avg<35?1:.7),col);
    if(avg>=35) for(let i=0;i<4+e.n*2;i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*size*.75,x=Math.round(cx+Math.cos(a)*d*rx),y=Math.round(cy+Math.sin(a)*d*ry);
      o.e(x,y+1,cr,cr*.6,shade);o.e(x,y,cr,cr*.6,col);o.r(x-1,y-1,2,1,'#ffec8f');}
  });
  const area=[cx,cy,rx*size*.7,ry*size*.7];
  if(!e.whisked) for(let i=0;i<e.n;i++) p.e(cx+(rnd()-.5)*rx,cy+(rnd()-.5)*ry,cr*.6,cr*.35,'#fffbee');
  if(e.brown>2) scatter(p,{b:Math.min(1,e.brown/20)},{b:'#8a5322'},...area,1,20);
  pooled(p,e.extras,cx,cy,rx,ry,[EXTRA_COLOR,...area,rx>16?2:1,10]);
  scatter(p,e.spice,{...SPICE_COLOR,salt:'#ffffff'},...area);
  if(e.shell) p.r(cx+2,cy-1,2,2,'#ffffff');
}
// Billowing smoke in three frames: one cloud whose lumps rise, swell and pale.
function billow(p,x,y,s=1){
  const f=Math.floor(Date.now()/250)%3, shade=['#4e4e54','#66666d','#808087','#9b9ba2'];
  const puffs=[0,1,2,3].map(i=>{ const h=i*3+f; return {r:(3+h*.6)*s, x:x+Math.sin(h*.9)*4*s, y:y-h*2.4*s, col:shade[i]}; });
  p.obj(o=>puffs.forEach((q,i)=>{ const {r}=q, next=puffs[i+1];
    o.e(q.x,q.y,r,r*.75,q.col); o.e(q.x-r*.8,q.y+r*.2,r*.6,r*.5,q.col); o.e(q.x+r*.85,q.y,r*.65,r*.55,q.col); o.e(q.x+r*.1,q.y-r*.55,r*.65,r*.5,q.col);
    if(next) o.e((q.x+next.x)/2,(q.y+next.y)/2,r*.8,r*.7,q.col); }));   // joins this lump to the next
  puffs.forEach(q=>p.e(q.x-q.r*.2,q.y-q.r*.45,q.r*.4,q.r*.25,'#b9b9c0'));
}
// The close-ups that can smoke have spare room on top for it to rise into.
function tall(c){ c.height=80; const p=clear(c); c.getContext('2d').translate(0,24); return p; }
function smokeAbove(c,x){ const ctx=c.getContext('2d'); ctx.setTransform(1,0,0,1,0,0); billow(painter(ctx),x,46,1.2); }
function clear(c){ const ctx=c.getContext('2d'); ctx.clearRect(0,0,c.width,c.height); return painter(ctx); }
function panPicture(c,k){
  const p=tall(c), cx=38;
  if(k.heat!=='off'){ const n={low:3,med:4,high:5}[k.heat], h={low:4,med:6,high:8}[k.heat];
    p.obj(o=>{for(let i=0;i<n;i++){const x=cx-n*3+i*6+3;taper(o,x,55-h,1,2,h,'#ff7a1a');o.r(x-1,52,2,3,'#ffd23a');}}); }
  p.obj(o=>{o.r(68,23,8,5,'#8f969f');o.r(74,22,20,7,'#7a4e30');});
  p.r(77,23,14,1,'#a8744a');p.r(90,25,2,2,'#3a2416');
  p.obj(o=>{o.e(cx,34,31,13,'#4a4d55');o.r(cx-34,23,68,8,'#4a4d55');o.e(cx,31,34,15,'#4a4d55');o.e(cx,24,35,17,'#8a9099');});
  p.e(cx,24,31,14,'#24262b');p.e(cx,26,29,11,'#363941');
  const f=k.butter;
  if(f){ const m=f.melt, col=f.brown>25?'#1c120a':f.brown>8?'#a9661f':'#f6d566';
    p.e(cx,27,5+m*18,2+m*7,col); if(m<1){const w=Math.round(12-m*8);p.obj(o=>o.r(cx-w/2,27-w/3,w,w*.6,'#ffe27a'));} }
  if(k.eggs) eggFood(p,k.eggs,cx,26,23,10);
  else pastaDish(p,k,cx,26,26,10);
  k.cakes.forEach((c,i)=>{const [x,y]=[[25,23],[51,23],[38,31]][i];
    p.obj(o=>o.e(x,y,11,6,cakeColor(c.flips%2 ? c.a : 0)));
    if(c.chips){const rnd=seeded(77+i);for(let n=0;n<7;n++)p.r(x-7+rnd()*13,y-3+rnd()*5,2,2,'#4a2513');}
    if(!(c.flips%2) && c.a>=50){const rnd=seeded(9+i);for(let n=0;n<(c.a<90?4:12);n++)p.r(x-7+rnd()*14,y-3+rnd()*6,1,1,'#c9a45a');} });
  if(smokeFrom(k).pan) smokeAbove(c,cx);
}
function bowlPicture(c,b){
  const p=clear(c), cx=48;
  p.obj(o=>{taper(o,cx,20,38,34,10,'#7fb3d5');taper(o,cx,30,34,22,12,'#7fb3d5');taper(o,cx,42,21,17,5,'#7fb3d5');
    taper(o,cx,47,14,14,4,'#5d92b8');o.e(cx,20,38,13,'#eef4f8');});
  p.e(cx,20,34,10,'#9bb4c4');p.e(cx,22,31,8,'#b9cdda');
  const flour=b.extras.flour;
  if(flour){ const wet=b.milk||b.eggs;
    if(wet){ p.e(cx,23,29,7,'#f5dfa4'); if(b.mixed<2){const rnd=seeded(4);for(let i=0;i<(b.mixed?9:26);i++)p.r(cx-22+rnd()*44,19+rnd()*8,3,2,'#fffaf0');}
      if(!b.mixed&&b.eggs)p.e(cx-6,22,5,3,'#ffb21f'); }
    else p.e(cx,23,12+flour*16,3+flour*3,'#fdf8ea'); }
  else if(b.creamed){   // pale and fluffy, in swirled peaks; richer once the eggs are in
    const col=b.beaten?'#f7d97e':'#fbe9a6', hi=b.beaten?'#ffeeb0':'#fff8d8', lo=b.beaten?'#dfb650':'#e2c46c';
    p.e(cx,23,29,7,lo); p.e(cx,22,28,6,col);
    for(const [dx,dy,r] of [[-17,0,8],[2,-3,10],[18,0,8],[-6,3,7],[10,3,7]]){ p.e(cx+dx,20+dy,r,r*.42,col); p.r(cx+dx-r*.6,19+dy,r,1,hi); p.r(cx+dx-r*.2,21+dy,r*.8,1,lo); }
    if(b.eggs&&!b.beaten) for(let i=0;i<Math.min(b.eggs,4);i++){ const x=cx-12+i*9; p.e(x,21,4,2.5,'#ffb21f'); p.r(x-2,20,2,1,'#ffe08a'); } }
  else if(b.extras.butter&&b.extras.sugar){   // cubes of butter on a heap of sugar
    p.e(cx,25,27,5,'#e9e4da'); p.e(cx+4,23,20,5,'#ffffff');
    const rnd=seeded(19); for(let i=0;i<40;i++) p.r(cx-22+rnd()*48,20+rnd()*8,1,1,rnd()<.5?'#cfc8bc':'#ffffff');
    for(const [dx,dy] of [[-17,-3],[-6,0],[-16,3]]) p.obj(o=>{o.r(cx+dx,20+dy,10,5,'#ffdd55');o.r(cx+dx,20+dy,10,2,'#fff0a0');});
    if(b.eggs) for(let i=0;i<Math.min(b.eggs,4);i++) p.e(cx+4+i*8,21,4,2.5,'#ffb21f'); }
  else if(b.eggs){ if(b.whisked){p.e(cx,23,29,7,'#ffd24a');p.r(cx-18,21,10,1,'#ffec8f');p.r(cx+6,26,12,1,'#eeb52c');}
    else { p.e(cx,23,28,7,'#fdf3d0'); for(let i=0;i<b.eggs;i++){const x=cx-18+(i%4)*12+(i>3?6:0),y=21+Math.floor(i/4)*3;p.e(x,y,4,2.5,'#ffb21f');p.r(x-2,y-1,2,1,'#ffe08a');} } }
  else if(b.milk) p.e(cx,23,27,6,'#ffffff');
  if(b.extras['soy sauce']||b.extras.honey){ p.e(cx,23,29,7,b.whisked?'#8a4a1c':'#5a2a0c'); if(!b.whisked&&b.extras.honey) p.e(cx+8,23,9,3,'#f0a41c'); p.r(cx-18,21,9,1,'#c8843c'); }
  const {'chocolate chips':chips, butter, sugar, water, 'soy sauce':soy, honey, ...loose}=b.extras, mound=b.creamed||(butter&&sugar);
  if(!flour) scatter(p,mound?loose:{...loose,...(butter?{butter}:{}),...(sugar?{sugar}:{})},EXTRA_COLOR,cx,23,24,5,2,8); if(!flour) scatter(p,b.spice,SPICE_COLOR,cx,23,26,5);
  if(water&&!flour&&!soy&&!honey) p.e(cx,23,27,6,b.eggs||b.milk?'#cfe3d8':'#8fcbea');
  if(chips){   // a little pile on top, spread through once folded in
    const rnd=seeded(31), rx=b.folded?26:15, ry=b.folded?6:4;
    for(let i=0;i<Math.round(b.folded ? 4+chips*7 : 8+chips*16);i++){ const t=rnd()*6.28, d=Math.sqrt(rnd()), x=cx+Math.cos(t)*d*rx, y=22+Math.sin(t)*d*ry;
      if(b.folded){ p.r(x,y,2,1,'#4a2513'); p.r(x,y+1,2,1,'#d9bd7c'); }   // only the tips show
      else { p.r(x-1,y,4,2,'#4a2513'); p.r(x,y-1,2,1,'#4a2513'); p.r(x,y,1,1,'#8a5a3a'); } } }
  if(b.shell) p.r(cx+7,21,3,2,'#ffffff');
}
function boardPicture(c,board){
  const p=clear(c);
  p.obj(o=>{o.r(5,9,64,40,'#8f5d33');o.r(4,10,66,38,'#8f5d33');o.r(68,22,9,13,'#8f5d33');});
  p.r(5,9,64,36,'#dba96a');p.r(4,10,66,34,'#dba96a');p.r(68,22,9,10,'#dba96a');
  p.r(7,11,60,1,'#ecc48a');p.e(73,27,2,2,'#8f5d33');
  for(const [x,y,w] of [[9,16,22],[36,19,26],[14,26,30],[48,31,16],[8,37,18],[30,40,32]]) p.r(x,y,w,1,'#c28d4f');
  board.forEach((it,i)=>{ const x=9+(i%3)*20, y=10+Math.floor(i/3)*18;
    if(it.chopped) p.obj(o=>{for(let j=0;j<7;j++){const dx=x+1+(j%3)*6+(j>5?6:0),dy=y+4+Math.floor(j/3)*5;o.r(dx,dy,4,3,EXTRA_COLOR[it.id]);o.r(dx,dy,4,1,it.id==='tomato'?'#ff8a70':'#d9c6e0');}});
    else c.getContext('2d').drawImage(spriteCanvas(it.id),x-2,y-4); });
  // chef's knife: pointed blade, bolster, riveted handle
  p.obj(o=>{for(let i=0;i<30;i++){const w=Math.min(8,1+Math.floor(i/2));o.r(88-w,4+i,w,1,'#d8dee4');}});
  p.r(87,10,1,24,'#9aa3ac');p.r(84,16,1,16,'#ffffff');
  p.obj(o=>o.r(80,34,8,3,'#9aa3ac'));p.obj(o=>{o.r(81,37,7,15,'#5b3a26');o.r(82,52,5,2,'#5b3a26');});
  for(const y of [40,45,50]) p.r(84,y,1,2,'#d8dee4');
}
// A short stack with a pat of butter: three show, however many were made.
function stackPicture(p,cakes,cx,base){
  const top=cakes.slice(-3);
  top.forEach((c,i)=>{const y=base-i*3; p.obj(o=>{o.e(cx,y+1,11,4,cakeColor(Math.min(c.a,c.b)*.8));o.e(cx,y,11,4,cakeColor(c.flips?c.b:0));});});
  const y=base-(top.length-1)*3;
  if(top.at(-1).chips) for(const [dx,dy] of [[-8,0],[-5,2],[6,-1],[7,1],[1,2]]) p.r(cx+dx,y+dy,2,1,'#4a2513');
  p.obj(o=>o.r(cx-2,y-2,5,3,'#ffe27a'));p.r(cx-1,y-1,2,1,'#fff6c2');
}
// A muffin: paper case, and a top that domes as it bakes.
function muffin(p,x,y,t,s=1){
  const rise=Math.min(1,t.inside/1400), col=muffinColor(t.brown);
  p.obj(o=>taper(o,x,y,5*s,4*s,5*s,'#8fb8e0'));
  p.obj(o=>rise<0.35 ? o.r(x-6*s,y-1*s,12*s,2*s,col) : o.e(x,y-rise*2*s,6.5*s,(1.5+rise*2.5)*s,col));
  if(t.batter.extras['chocolate chips']) for(const [dx,dy] of [[-3,0],[2,-1],[0,1]]) p.r(x+dx*s,y-rise*2*s+dy*s,s>1?2:1,s>1?2:1,'#4a2513');
}
// The tin from the front, four cups to a row.
function muffinTin(p,t,cx,y){
  const rows=Math.ceil(t.cups/4);
  for(let r=0;r<rows;r++){ const n=Math.min(4,t.cups-r*4), base=y-(rows-1-r)*11;
    p.obj(o=>o.r(cx-29,base+4,58,2,'#8f979f'));
    for(let i=0;i<n;i++) muffin(p,cx+(i-(n-1)/2)*14,base,t); }
}
// The same tin, small, for the kitchen scene: cases, domed tops and chips.
function miniTin(p,t,x,y,rows){
  const col=muffinColor(t.brown), flat=t.inside<500;
  for(let r=0;r<rows;r++){ const base=y-(rows-1-r)*5;
    p.obj(o=>o.r(x,base+2,21,1,'#8f979f'));
    for(let i=0;i<4;i++){ const mx=x+1+i*5;
      p.obj(o=>{o.r(mx,base,4,2,'#8fb8e0');if(flat) o.r(mx,base-1,4,1,col); else { o.r(mx,base-2,4,2,col); o.r(mx+1,base-3,2,1,col); }});
      if(t.batter.extras['chocolate chips']) p.r(mx+1+(i+r)%2,base-(flat?1:2),1,1,'#4a2513'); } }
}
function ovenPicture(c,k){
  const p=tall(c), t=k.tin, hot=k.oven!=='off';
  if(t && !t.in){ p.obj(o=>o.r(4,49,88,5,'#dba96a')); muffinTin(p,t,48,43); return; }   // out on the counter
  p.obj(o=>o.r(6,3,84,50,'#c9d0d6'));p.r(12,6,72,3,'#777f87');
  p.obj(o=>o.r(12,12,72,37,hot?(k.ovenT>300?'#c2561f':'#8a4a2a'):'#4a3a3a'));
  if(hot) p.r(16,46,64,2,'#ff9a2a');
  p.r(13,43,70,1,'#aab2ba');
  if(t){ const ctx=c.getContext('2d'); ctx.save(); ctx.beginPath(); ctx.rect(12,12,72,37); ctx.clip(); muffinTin(p,t,48,37); ctx.restore(); }   // nothing pokes past the window
  if(smokeFrom(k).oven) smokeAbove(c,48);
}
// Slide a drawing so what is painted sits in the middle of its canvas.
function centre(c){
  const g=c.getContext('2d'), {width:w,height:h}=c, d=g.getImageData(0,0,w,h).data;
  let l=w, r=0; for(let i=3;i<d.length;i+=4) if(d[i]){ const x=(i>>2)%w; l=Math.min(l,x); r=Math.max(r,x); }
  const t=canvas(w,h); t.getContext('2d').drawImage(c,0,0);
  g.clearRect(0,0,w,h); g.drawImage(t,Math.round((w-1-r-l)/2),0);
}
// Just the food, for the recipe cards.
function foodIcon(k){
  const c=canvas(40,28), p=painter(c.getContext('2d'));
  // the stir-fry is drawn just as on the finished plate, minus the plate
  if(k.chicken){ const full=canvas(64,44), t=canvas(48,32), q=painter(full.getContext('2d'));
    riceHeap(q,28,23,15,11,2); pastaDish(q,k,44,24,13,8);
    t.getContext('2d').drawImage(full,-11,-7); centre(t); return t.toDataURL(); }   // cropped after drawing, so nothing is cut off
  if(k.tin){ const t=canvas(64,44); muffinTin(painter(t.getContext('2d')),k.tin,32,35); return t.toDataURL(); }
  if(k.eggs) eggFood(p,k.eggs,20,14,16,10);
  else if(k.stack.length) stackPicture(p,k.stack,20,18);
  else if(k.stew) chiliBowl(p,k,20,11);
  else p.obj(o=>pastaDish(o,k,20,14,18,11));
  if(k.eggs) centre(c);   // the curds fall unevenly
  return c.toDataURL();
}
function dishPicture(k){
  const c=canvas(64,44), p=painter(c.getContext('2d'));
  if(k.stew || k.meat.pot){ p.e(34,37,22,6,'#00000022'); chiliBowl(p,k,32,16,1.6); return c.toDataURL(); }   // chili: just the bowl
  p.e(38,26,26,17,'#00000022');
  p.obj(o=>o.e(36,23,26,18,'#dfe8f5'));
  p.e(36,22,25,17,'#f4f7fc');p.e(36,23,20,13,'#c9d8ee');p.e(36,24,19,12,'#ffffff');
  for(let i=0;i<20;i++){const a=i*Math.PI/10;p.r(36+Math.cos(a)*22.5,22+Math.sin(a)*15,1,1,'#6f9bd1');}
  const cakes=[...k.stack,...k.cakes];
  if(k.tin) for(const [x,y] of [[25,22],[47,22],[36,30]]) muffin(p,x,y,k.tin);
  else if(cakes.length) stackPicture(p,cakes,36,26);
  else if(k.eggs) eggFood(p,k.eggs,36,22,15,9);
  else if(k.chicken||k.broccoli||k.glaze||k.rice){ if(k.rice) riceHeap(p,28,23,15,11,2); pastaDish(p,k,k.rice?44:36,24,13,8); }
  else { pastaDish(p,k,36,23,15,9); }
  if(k.noodles) strands(p,36,23,13,8,34);
  p.obj(o=>{o.r(3,8,1,8,'#b8bfc6');o.r(5,8,1,8,'#b8bfc6');o.r(7,8,1,8,'#b8bfc6');o.r(3,15,5,3,'#b8bfc6');o.r(5,18,1,18,'#b8bfc6');});
  return c.toDataURL();
}
// The sink is empty until a wash starts; then dishes, water and a heap of suds.
function sinkPicture(c,k){
  const p=clear(c);
  p.obj(o=>o.r(6,24,84,28,'#cfd6dd'));p.r(10,28,76,20,'#8f9aa5');p.r(10,28,76,3,'#6f7a85');p.r(44,42,8,3,'#5b646e');
  p.obj(o=>{o.r(46,6,4,18,'#b8bfc6');o.r(46,4,16,3,'#b8bfc6');o.r(60,7,3,4,'#b8bfc6');o.r(38,19,6,4,'#b8bfc6');});
  if(!k.wash) return;
  p.obj(o=>{o.e(27,37,14,7,'#4a4d55');o.r(39,35,12,3,'#7a4e30');});p.e(27,36,11,5,'#2b2d33');
  p.obj(o=>{taper(o,66,34,13,8,9,'#7fb3d5');o.e(66,34,13,4,'#eef4f8');});
  p.r(60,11,3,30,'#7fc8f0');p.r(61,11,1,30,'#d4f0ff');
  p.r(10,42,76,6,'#cfe9f7');
  const rnd=seeded(k.wash*31);
  for(let row=0;row<3;row++) for(let x=13;x<=83;x+=7){
    const bx=x+rnd()*4-2, by=47-row*4-rnd()*2, r=2+rnd()*2.2;
    if(row===2&&rnd()<.4) continue;
    p.obj(o=>o.e(bx,by,r,r,'#ffffff'));p.r(bx-1,by-1,1,1,'#bfe3f7'); }
  for(let i=0;i<7;i++){const x=12+rnd()*70,y=10+rnd()*20;p.obj(o=>o.e(x,y,1.5+rnd(),1.5+rnd(),'#eaf7ff'));}
}
function potPicture(c,k){
  const p=tall(c), cx=48, pot=k.pot||{temp:0,t:0,pasta:null};
  if(!k.pot && (k.meat.pot || k.stew || Object.keys(k.potStuff).length || Object.keys(k.potSpice).length)) { openPot(p,k,cx); if(smokeFrom(k).pot) smokeAbove(c,cx); return; }
  if(k.potHeat!=='off'){const n={low:3,med:4,high:5}[k.potHeat];for(let i=0;i<n;i++)p.obj(o=>taper(o,cx-n*3+i*6+3,49,1,2,6,'#ff7a1a'));}
  p.obj(o=>{o.r(14,20,8,4,'#8f969f');o.r(74,20,8,4,'#8f969f');taper(o,cx,14,27,27,31,'#aab2ba');taper(o,cx,45,26,23,3,'#8f969f');o.e(cx,14,28,7,'#dfe5ea');});
  p.e(cx,14,24,5,'#6f7a85');if(k.pot)p.e(cx,15,23,4,'#8fcbea');p.r(cx-22,22,3,18,'#dfe5ea');
  const q=pot.pasta;
  if(q){ if(q.cook<90) p.obj(o=>{for(let i=0;i<9;i++)o.r(cx-14+i*3,3+i%3,1,12,'#f2c14e');}); else strands(p,cx,15,20,4,14+q.boxes*4); }
  pooled(p,k.potStuff,cx,15,20,3,[EXTRA_COLOR,cx,15,20,3,3,6]); scatter(p,k.potSpice,{...SPICE_COLOR,salt:'#ffffff'},cx,15,20,3);
  if(pot.temp>=80){const rnd=seeded(pot.t%97+3);for(let i=0;i<(pot.temp>=99?16:5);i++)p.r(cx-20+rnd()*40,12+rnd()*6,2,2,'#ffffff');}
  if(pot.temp>=60){for(const x of [30,48,64]){const y=(pot.t+x)%2;p.r(x,2+y,2,3,'#c9d6dd');p.r(x+2,y,2,3,'#c9d6dd');}}
}

// The kitchen set, 240 x 112 pixels.
function scenery(night){
  const c=canvas(240,112), ctx=c.getContext('2d'), p=painter(ctx);
  p.r(0,0,240,90,'#f0d9a8');for(let x=0;x<240;x+=8)p.r(x,0,3,90,'#ebd09a');
  p.r(47,46,147,26,'#e9efe6');for(let y=46,row=0;y<72;y+=7,row++){p.r(47,y,147,1,'#bccbbd');for(let x=47+(row%2?6:0);x<194;x+=12)p.r(x,y,1,Math.min(7,72-y),'#bccbbd');}
  p.r(193,46,1,26,'#bccbbd');
  for(let y=90;y<112;y+=7)for(let x=0;x<240;x+=14)p.r(x,y,14,7,((x/14+(y-90)/7)%2)?'#a8603c':'#c07a4e');
  // window: the view is clipped to the glass
  p.obj(o=>o.r(96,8,46,34,'#a9643b'));
  ctx.save();ctx.beginPath();ctx.rect(99,11,40,28);ctx.clip();
  if(night){ p.r(99,11,40,28,'#1b2550'); p.e(129,18,4,4,'#f4f1d0'); p.e(131,16,3.5,3.5,'#1b2550');   // crescent moon
    for(const [x,y] of [[102,14],[107,20],[112,13],[104,28],[115,21],[122,29],[123,13],[135,28],[136,14],[110,27]]) p.r(x,y,1,1,'#ffffff');
    p.e(108,39,13,8,'#1f3d33');p.e(131,40,13,9,'#183128'); }
  else { p.r(99,11,40,28,'#9fd8f5');p.e(129,19,4,4,'#ffe066');p.e(108,39,13,8,'#6fbf5a');p.e(131,40,13,9,'#57a84a'); }
  ctx.restore();
  p.r(118,11,2,28,'#a9643b');p.r(99,24,40,2,'#a9643b');
  p.obj(o=>o.r(94,42,50,3,'#c98a52'));p.obj(o=>o.r(100,36,7,6,'#c65a3a'));p.obj(o=>{o.e(103,32,3,4,'#5fa838');o.e(100,34,2,2,'#5fa838');});
  // clock and hanging tools
  p.obj(o=>o.e(205,14,7,7,'#fffaf0'));
  p.obj(o=>o.r(148,20,44,2,'#8c6a4a'));
  p.obj(o=>{o.r(154,23,2,12,'#b8bfc6');o.e(155,37,4,3,'#b8bfc6');o.r(168,23,2,10,'#a9643b');o.r(165,32,8,7,'#c98a52');o.r(182,23,2,9,'#5b3a26');o.e(183,37,6,6,'#444a52');});
  // pantry
  p.obj(o=>{o.r(5,14,36,80,'#b9763f');o.r(3,10,40,5,'#96582c');o.r(7,94,5,4,'#96582c');o.r(34,94,5,4,'#96582c');});
  for(const x of [8,24]){p.obj(o=>o.r(x,19,14,32,'#d29556'));p.obj(o=>o.r(x,56,14,33,'#d29556'));}
  p.r(20,48,2,7,'#3a2a1c');p.r(24,48,2,7,'#3a2a1c');
  // spice shelves
  Object.values(SPICE_COLOR).slice(0,8).forEach((col,i)=>{const x=51+(i%4)*8, y=i<4?26:42;
    p.obj(o=>{o.r(x+1,y-10,3,2,'#a9744a');o.r(x,y-7,5,7,'#d5ecf2');o.r(x,y-4,5,4,col);});p.r(x+1,y-3,3,2,'#fff6df');});
  for(const y of [26,42]) p.obj(o=>{o.r(48,y+1,35,2,'#a9643b');o.r(49,y+3,2,3,'#a9643b');o.r(80,y+3,2,3,'#a9643b');});
  // counters
  p.obj(o=>o.r(47,72,110,4,'#d8c3a0'));
  for(const [x,w] of [[48,26],[75,26],[102,27],[130,27]]){p.obj(o=>o.r(x,77,w,20,'#5f9e8f'));p.obj(o=>o.r(x+3,79,w-6,4,'#79b8a8'));p.obj(o=>o.r(x+3,86,w-6,9,'#79b8a8'));p.r(x+11,81,5,1,'#f6e27a');}
  // cutting board and knife
  p.obj(o=>o.r(51,68,20,4,'#d9a566'));p.obj(o=>o.e(57,66,3,3,'#e6412c'));p.r(57,62,1,2,'#4c8a2c');p.obj(o=>{o.r(61,66,6,2,'#dfe5ea');o.r(67,66,3,2,'#5b3a26');});
  // mixing bowl
  p.obj(o=>{taper(o,88,61,10,5,9,'#7fb3d5');o.r(78,60,20,2,'#e8eef2');taper(o,88,70,4,4,2,'#5d92b8');});
  // sink and slim faucet
  p.obj(o=>{o.r(105,70,22,3,'#cfd6dd');o.r(115,59,2,11,'#b8bfc6');o.r(115,58,8,2,'#b8bfc6');o.r(121,60,2,2,'#b8bfc6');o.r(110,68,2,2,'#b8bfc6');});
  // stove and oven
  p.obj(o=>o.r(158,68,36,29,'#e4e8ec'));p.obj(o=>o.r(158,64,36,3,'#8f979f'));
  for(const x of [162,170,179,187])p.obj(o=>o.r(x,70,3,3,'#3a3f46'));
  p.obj(o=>o.r(163,77,26,16,'#c9d0d6'));p.obj(o=>o.r(167,81,18,9,'#4a3a3a'));p.r(169,82,4,2,'#8a6a6a');p.r(166,78,20,2,'#777f87');
  // trash bin
  p.obj(o=>{o.r(200,79,11,17,'#8f979f');o.r(199,75,13,3,'#aab2ba');o.r(203,73,5,2,'#aab2ba');});for(const x of [202,205,208])p.r(x,82,1,11,'#6d757d');
  // fridge
  p.obj(o=>o.r(214,24,23,72,'#eef4f7'));p.r(214,48,23,1,'#2b2b2b');p.r(217,34,2,10,'#8f979f');p.r(217,53,2,16,'#8f979f');
  p.obj(o=>o.r(224,55,8,9,'#fff6df'));p.r(226,58,4,1,'#d9483b');p.r(226,61,3,1,'#4f93d1');p.obj(o=>o.e(228,33,2,2,'#f2b32c'));
  return c;
}
let backdrop, backdropNight;
// Is the sun down for the player? Estimated from the date and clock for a mid latitude (38 degrees),
// so the browser never has to ask where they are. Daylight saving also tells the hemisphere apart.
function isNight(now=new Date()){
  const y=now.getFullYear(), jan=new Date(y,0,1).getTimezoneOffset(), jul=new Date(y,6,1).getTimezoneOffset();
  const dst=(Math.max(jan,jul)-now.getTimezoneOffset())/60, lat=(jan<jul ? -38 : 38)*Math.PI/180;
  const day=(now-new Date(y,0,1))/864e5, dec=-23.44*Math.PI/180*Math.cos(2*Math.PI*(day+10)/365);
  const half=Math.acos(-Math.tan(lat)*Math.tan(dec))*12/Math.PI, hour=now.getHours()+now.getMinutes()/60;
  // Lean late (towards the western half of a time zone, plus some twilight) so it never darkens in daylight.
  return Math.abs(hour-(12.6+dst))>half+0.3;
}
function scenePicture(c,k){
  const ctx=c.getContext('2d'), p=painter(ctx);
  const night=isNight();
  if(!backdrop || backdropNight!==night) backdrop = scenery(backdropNight = night);
  ctx.drawImage(backdrop,0,0);
  // wall clock shows the real time
  const now=new Date(), hand=(turns,len,col)=>{const a=turns*2*Math.PI;
    for(let i=0;i<=len;i++)p.r(205+Math.round(Math.sin(a)*i),14-Math.round(Math.cos(a)*i),1,1,col);};
  hand((now.getHours()%12+now.getMinutes()/60)/12,3,'#e32400'); hand(now.getMinutes()/60,5,'#222');
  if(k.bowl.eggs) p.r(80,60,16,1,'#ffc62a');
  p.r(161,64,13,1,'#3a3f46');p.r(179,64,13,1,'#3a3f46');
  if(k.dirty&&!k.wash) for(const x of [108,112,119]) p.r(x,70,2,1,'#8a5322');
  if(k.wash){p.r(121,62,2,8,'#7fc8f0');for(const [x,y] of [[108,68],[113,66],[118,69],[125,68]])p.r(x,y+(k.wash+x)%2,3,3,'#ffffff');}
  const e=k.eggs;
  if(k.panOut){
    p.obj(o=>{o.r(179,60,13,4,'#3f434a');o.r(192,61,6,2,'#6b4a33');});
    const food=smoking(k)?'#222':e?(e.brown>8?'#8a5322':'#ffd24a'):k.sauce?'#c93822':k.glaze?'#9a5018':k.chicken?'#e0a45a':k.broccoli?'#3f8a2f':k.cakes.length?cakeColor(100):k.butter?'#ffe27a':null;
    if(food) p.r(181,60,9,2,food);
  }
  // finished pancakes wait on a plate beside the stove
  if(k.stack.length && !(k.tin && !k.tin.in)){ p.obj(o=>o.r(134,70,20,2,'#f4f7fc'));
    const n=Math.min(k.stack.length,12);
    p.obj(o=>{for(let i=0;i<n;i++)o.r(139,69-i,10,1,i%2?'#f3d796':'#d9953f');}); }
  if(k.potOut){p.obj(o=>{o.r(161,55,13,9,'#aab2ba');o.r(160,55,15,2,'#dfe5ea');});if(k.pot&&k.pot.pasta)p.r(164,53,7,2,'#f2c14e');}
  for(const [x,h] of [[167,k.potHeat],[185,k.heat]]){const w={off:0,low:2,med:3,high:4}[h];if(w)p.r(x-w,65,w*2+1,2,'#ff6a1a');}
  if(k.oven!=='off'){ p.r(167,81,18,9,'#c2561f'); p.r(169,88,14,1,'#ff9a2a'); }
  if(k.tin){
    if(!k.tin.in) miniTin(p,k.tin,134,69,3);   // cooling on the counter
    else for(let i=0;i<3;i++){ const x=169+i*5;
      p.r(x,87,4,2,'#8fb8e0'); p.r(x,85,4,2,muffinColor(k.tin.brown)); p.r(x+1,84,2,1,muffinColor(k.tin.brown)); p.r(x+1,85,1,1,'#4a2513'); }
  }
  const steam=(x,col)=>{p.r(x,50,2,4,col);p.r(x+2,46,2,4,col);}, smoke=smokeFrom(k);
  if((e||k.sauce||k.chicken||k.broccoli||k.glaze)&&k.panT>90&&!smoke.pan) for(const x of [181,187]) steam(x,'#ffffff');
  if(smoke.pan) billow(p,186,54,1.1);
  if(smoke.pot) billow(p,166,49,1.1);
  if(smoke.oven) billow(p,176,76,1);
  const water = k.pot ? k.pot.temp : k.potStuff.water && !k.stew && !(k.rice?.cook>900) ? k.potT : 0;
  if(k.potOut&&water>=80&&!smoke.pot) steam(166,'#ffffff');
}
// The open cupboard shows whatever is stored in it.
function cupboardPicture(c,k){
  const p=clear(c);
  p.obj(o=>o.r(6,4,84,48,'#5f9e8f'));p.r(10,8,76,40,'#2f544c');p.r(10,44,76,4,'#c98a52');
  if(!k.potOut) p.obj(o=>{o.r(17,24,26,20,'#aab2ba');o.r(14,27,32,3,'#8f969f');o.r(15,21,30,4,'#dfe5ea');o.r(27,17,6,4,'#8f969f');});
  if(!k.panOut) p.obj(o=>{taper(o,62,34,16,11,10,'#4a4d55');o.r(45,32,34,3,'#8a9099');o.r(79,32,7,3,'#7a4e30');});
}
// Retro clock: red seven-segment digits on black.
const SEGMENTS={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'};
function clockPicture(c,sec){
  const p=clear(c), on='#ff2a1a', off='#3a0d0a';
  p.obj(o=>o.r(1,1,126,54,'#8f979f'));p.r(2,2,124,4,'#aab2ba');p.r(8,8,112,40,'#120605');
  const text=String(Math.floor(sec/60)).padStart(2,'0')+String(sec%60).padStart(2,'0');
  [...text].forEach((d,i)=>{const x=16+i*24+(i>1?8:0),y=15,has=s=>SEGMENTS[d].includes(s)?on:off;
    p.r(x+2,y,10,3,has('a'));p.r(x+11,y+2,3,10,has('b'));p.r(x+11,y+14,3,10,has('c'));p.r(x+2,y+23,10,3,has('d'));
    p.r(x,y+14,3,10,has('e'));p.r(x,y+2,3,10,has('f'));p.r(x+2,y+12,10,3,has('g'));});
  p.r(62,22,3,3,on);p.r(62,32,3,3,on);
}
// The wall clock up close.
const DIGITS=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001',
  '111100111001111','111100111101111','111001001001001','111101111101111','111101111001111'];
function bigClockPicture(c,now){
  const p=clear(c);
  p.obj(o=>o.e(48,48,45,45,'#a9643b')); p.obj(o=>o.e(48,48,39,39,'#fffaf0'));
  const at=(turns,r)=>{const a=turns*2*Math.PI; return [48+Math.round(Math.sin(a)*r), 48-Math.round(Math.cos(a)*r)];};
  for(let i=0;i<60;i++){const [x,y]=at(i/60,36); p.r(x,y,i%5?1:2,i%5?1:2,i%5?'#b9a98c':'#222');}
  for(let n=1;n<=12;n++){const [x,y]=at(n/12,29), t=String(n);
    [...t].forEach((d,i)=>[...DIGITS[d]].forEach((on,j)=>{ if(+on) p.r(x-t.length*2+1+i*4+j%3, y-2+Math.floor(j/3),1,1,'#222'); }));}
  const hand=(turns,len,w,col)=>{for(let i=-3;i<=len;i++){const [x,y]=at(turns,i); p.r(x-(w>>1),y-(w>>1),w,w,col);}};
  const h=now.getHours()%12, m=now.getMinutes(), sec=now.getSeconds();
  hand((h+m/60)/12,17,3,'#222'); hand((m+sec/60)/60,28,2,'#222'); hand(sec/60,31,1,'#e32400');
  p.e(48,48,3,3,'#e32400');
}
