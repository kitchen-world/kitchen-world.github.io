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

const SPICE_COLOR={salt:'#ffffff',pepper:'#4a4440',paprika:'#d9431f','garlic powder':'#efe2b8',cumin:'#a9752f',oregano:'#5f8c35','chili flakes':'#c81e12',cinnamon:'#9a5424'};
function jar(p,name){
  const c=SPICE_COLOR[name];
  p.obj(o=>{o.r(7,2,10,3,'#b98552');o.r(8,2,3,1,'#dcae7a');o.r(6,6,12,16,'#cfe8ee');o.r(5,8,14,13,'#cfe8ee');o.r(6,9,12,12,c);});
  p.r(7,7,1,13,'#ffffff');
  p.obj(o=>o.r(8,12,9,7,'#fff6df'));
  const m={salt:o=>{o.r(10,14,2,2,'#9fc6d8');o.r(13,15,2,2,'#9fc6d8');},
    pepper:o=>{o.r(10,14,2,2,c);o.r(13,13,2,2,c);o.r(13,16,2,2,c);},
    paprika:o=>{o.e(12,16,2.5,2,c);o.r(12,13,1,2,'#4c7a2a');},
    'garlic powder':o=>{o.e(12.5,16,3,2.2,'#e3d3e3');o.r(12,13,1,2,'#b39ab3');},
    cumin:o=>{o.r(10,14,1,3,c);o.r(12,15,1,3,c);o.r(14,13,1,3,c);},
    oregano:o=>{o.e(11,16,2,1.5,c);o.e(14,14,2,1.5,c);o.r(12,15,1,3,c);},
    'chili flakes':o=>{o.r(10,13,2,2,c);o.r(11,15,3,2,c);o.r(14,17,2,1,c);o.r(10,12,1,1,'#4c7a2a');},
    cinnamon:o=>{o.r(10,14,6,2,c);o.r(9,16,6,2,'#c77a3c');}};
  m[name](p);
}
const ITEMS={
  egg:p=>{p.obj(o=>{o.e(12,13,7,9,'#f6e3c4');});p.r(8,8,2,4,'#fff8ea');p.r(15,18,2,2,'#dcc29a');},
  butter:p=>{p.obj(o=>{o.r(3,11,18,9,'#f7cf46');o.r(5,8,18,3,'#ffe488');});p.obj(o=>o.r(9,11,7,9,'#e9e4da'));p.r(10,14,5,2,'#d9431f');},
  milk:p=>{p.obj(o=>{o.r(7,8,11,14,'#f4f6f8');o.r(9,4,7,4,'#d8dfe6');o.r(10,2,5,2,'#d8dfe6');});p.r(7,13,11,5,'#4f93d1');p.r(10,15,5,1,'#ffffff');},
  cheese:p=>{p.obj(o=>{for(let i=0;i<9;i++)o.r(3+i,15-i,19-i,1,'#ffd75e');o.r(3,16,19,6,'#f2b32c');});p.e(9,19,1.5,1.5,'#c98a14');p.e(16,18,2,1.5,'#c98a14');p.e(15,12,1.5,1,'#c98a14');},
  tomato:p=>{p.obj(o=>o.e(12,14,9,8,'#e6412c'));p.obj(o=>{o.r(11,3,2,4,'#4c8a2c');o.r(8,6,9,2,'#5fa838');});p.r(6,11,2,3,'#ff9d86');},
  onion:p=>{p.obj(o=>{o.e(12,15,9,7,'#c9893f');o.r(10,6,4,3,'#c9893f');o.r(11,2,2,4,'#e2bf7c');});p.r(8,11,1,8,'#a86b28');p.r(15,11,1,8,'#a86b28');p.r(6,13,2,2,'#eab96f');},
  oil:p=>{p.obj(o=>{o.r(8,9,9,13,'#e8c23a');o.r(10,4,5,5,'#e8c23a');o.r(10,1,5,3,'#3f7a3a');});p.r(9,13,7,6,'#fff6df');p.e(12.5,16,2,2,'#5f8c35');p.r(9,9,1,4,'#fff0a8');},
  bread:p=>{p.obj(o=>{o.e(12,10,9,6,'#c98a3e');o.r(4,10,16,11,'#c98a3e');});p.e(12,11,7,4,'#f4d9a0');p.r(6,11,12,9,'#f4d9a0');},
  pasta:p=>{p.obj(o=>{o.r(6,2,12,20,'#2f5fa8');});p.obj(o=>o.r(8,9,8,9,'#cfe8ee'));for(let x=9;x<16;x+=2)p.r(x,10,1,7,'#f2c14e');p.r(8,4,8,2,'#ffffff');},
  rice:p=>{p.obj(o=>{o.e(12,16,9,6,'#e8d3a6');o.r(7,6,10,7,'#e8d3a6');o.r(8,3,8,3,'#e8d3a6');});p.r(7,9,10,2,'#c0392b');for(const [x,y] of [[9,15],[13,17],[15,14],[11,19]])p.r(x,y,2,1,'#ffffff');},
  flour:p=>{p.obj(o=>{o.r(5,5,14,17,'#f1e7d2');o.r(7,2,10,3,'#d9cbab');});p.r(5,11,14,6,'#c96f4a');p.r(8,13,8,2,'#fff6df');},
  sugar:p=>{p.obj(o=>{o.r(5,5,14,17,'#f7d6e0');o.r(7,2,10,3,'#e8b6c6');});p.r(8,10,8,8,'#ffffff');p.r(10,12,2,2,'#c6d8e8');p.r(13,14,2,2,'#c6d8e8');}
};
const cache={};
function sprite(name){
  if(!cache[name]){ const c=canvas(24,24), p=painter(c.getContext('2d')); SPICE_COLOR[name]?jar(p,name):ITEMS[name](p); cache[name]=c.toDataURL(); }
  return cache[name];
}

// Food bits shared by the pan, bowl and plate pictures.
function eggFood(p,e,cx,cy,rx,ry){
  const rnd=seeded(7+e.n), avg=(e.bottom+e.top)/2;
  const col=e.brown>20?'#4a2f1c':avg<35?'#ffcf3a':avg<65?'#ffdb55':avg<105?'#ffd24a':avg<140?'#efbd3c':'#cf9a35';
  const spot=()=>{const a=rnd()*6.28,d=Math.sqrt(rnd());return [cx+Math.cos(a)*d*rx,cy+Math.sin(a)*d*ry];};
  const size=Math.min(1,.55+e.n*.13);
  p.obj(o=>{
    if(avg<35) o.e(cx,cy,rx*size,ry*size,col);
    else for(let i=0;i<e.n*5;i++){const [x,y]=spot();o.e(x,y,4+rnd()*3,2+rnd()*2,col);}
  });
  const bits=(n,c,w=1,h=1)=>{for(let i=0;i<n;i++){const [x,y]=spot();p.r(x,y,w,h,c);}};
  if(e.n) bits(e.n*3,avg<65?'#fff3a8':'#ffe88a',2,1);
  if(!e.whisked) bits(e.n*3,'#fffbee',3,2);
  if(e.brown>2) bits(Math.min(40,e.brown*2),'#8a5322',2,1);
  const x=e.extras||{};
  if(x.tomato) bits(10*x.tomato,'#e6412c',2,2);
  if(x.onion) bits(10*x.onion,'#f3ecf6',2,1);
  if(x.cheese) bits(12*x.cheese,'#ff9d1e',3,1);
  for(const s in e.spice) if(s!=='salt') bits(Math.min(60,4+e.spice[s]*30),SPICE_COLOR[s]);
  if(e.shell) bits(3,'#ffffff',2,2);
}
function panPicture(c,k){
  const ctx=c.getContext('2d'), p=painter(ctx); ctx.clearRect(0,0,96,56);
  if(k.heat!=='off') p.obj(o=>{const n={low:5,med:9,high:13}[k.heat];for(let i=0;i<n;i++){const x=16+i*(48/n);o.r(x,48-(i%2)*2,3,6,'#ff7a1a');o.r(x+1,50,1,3,'#ffd23a');}});
  p.obj(o=>{o.r(70,24,24,6,'#6b4a33');o.e(38,29,36,19,'#5c5f66');});
  p.obj(o=>o.e(38,27,31,15,'#35373d'));
  if(k.butter){ const m=k.butter.melt, col=k.butter.brown>25?'#1c120a':k.butter.brown>8?'#a9661f':'#ffe27a';
    p.e(38,28,6+m*18,3+m*7,col); if(m<1) p.obj(o=>o.r(33,23,11*(1-m)+1,7*(1-m)+1,'#f7cf46')); }
  if(k.eggs) eggFood(p,k.eggs,38,27,24,10);
  else for(const [n,q] of Object.entries(k.loose)) for(let i=0;i<q*8;i++) p.r(20+(i*13)%36,21+(i*7)%13,2,2,{tomato:'#e6412c',onion:'#f3ecf6',cheese:'#ff9d1e'}[n]);
}
function bowlPicture(c,b){
  const ctx=c.getContext('2d'), p=painter(ctx); ctx.clearRect(0,0,96,56);
  p.obj(o=>{o.e(48,22,38,12,'#e8eef2');for(let y=0;y<26;y++)o.r(10+y*.8,22+y,76-y*1.6,1,'#7fb3d5');});
  p.obj(o=>o.e(48,22,33,9,'#cfdde6'));
  if(b.eggs){ if(b.whisked) p.e(48,23,29,7,'#ffd24a');
    else for(let i=0;i<b.eggs;i++){const x=24+(i*17)%48,y=20+(i%3)*3;p.e(x,y,9,4,'#fdf6e0');p.obj(o=>o.e(x,y,4,2.5,'#ffb21f'));} }
  else if(b.milk) p.e(48,24,28,6,'#ffffff');
  Object.entries(b.extras).forEach(([n,q],j)=>{for(let i=0;i<q*6;i++)p.r(24+(i*11+j*7)%48,19+(i*5+j)%9,2,2,{tomato:'#e6412c',onion:'#f3ecf6',cheese:'#ff9d1e'}[n]);});
  if(b.shell) p.r(55,21,3,2,'#ffffff');
  p.r(16,34,3,8,'#b8d8ee');
}
function boardPicture(c,board){
  const ctx=c.getContext('2d'), p=painter(ctx); ctx.clearRect(0,0,96,56);
  p.obj(o=>{o.r(8,10,70,38,'#d9a566');o.r(78,24,10,10,'#d9a566');});
  p.r(12,16,62,1,'#c28d4f');p.r(16,30,56,1,'#c28d4f');p.r(12,42,48,1,'#c28d4f');
  board.forEach((it,i)=>{ const x=14+(i%3)*22, y=12+Math.floor(i/3)*18, col=it.id==='tomato'?'#e6412c':'#f3ecf6';
    if(it.chopped) p.obj(o=>{for(let j=0;j<9;j++)o.r(x+(j%3)*6,y+3+Math.floor(j/3)*5,3,3,col);});
    else { const img=new Image(); img.src=sprite(it.id); img.decode().then(()=>ctx.drawImage(img,x,y)); } });
  p.obj(o=>{o.r(66,44,22,4,'#cfd6dd');o.r(86,43,9,6,'#5b3a26');});
}
function dishPicture(e){
  const c=canvas(96,64), p=painter(c.getContext('2d'));
  p.obj(o=>o.e(48,34,44,26,'#f4f6fb'));
  p.obj(o=>o.e(48,33,33,18,'#ffffff'));
  p.r(14,32,3,8,'#b8cdea'); p.r(80,28,3,8,'#b8cdea');
  eggFood(p,e,48,33,22,11);
  return c.toDataURL();
}

// The kitchen set, 240 x 112 pixels.
function scenery(){
  const c=canvas(240,112), p=painter(c.getContext('2d'));
  p.r(0,0,240,90,'#f0d9a8');
  for(let x=0;x<240;x+=8)p.r(x,0,3,46,'#ebd09a');
  p.r(0,46,240,28,'#e9efe6');for(let y=46;y<74;y+=7){p.r(0,y,240,1,'#bccbbd');for(let x=(y%14?0:6);x<240;x+=12)p.r(x,y,1,7,'#bccbbd');}
  for(let y=90;y<112;y+=7)for(let x=0;x<240;x+=14)p.r(x,y,14,7,((x/14+(y-90)/7)%2)?'#a8603c':'#c07a4e');
  // window
  p.obj(o=>o.r(96,8,46,34,'#a9643b'));p.r(99,11,40,28,'#9fd8f5');p.e(128,19,4,4,'#ffe066');p.e(108,33,13,6,'#6fbf5a');p.e(130,35,12,6,'#57a84a');p.r(118,11,2,28,'#a9643b');p.r(99,24,40,2,'#a9643b');
  p.obj(o=>{o.r(92,6,8,26,'#d9483b');o.r(138,6,8,26,'#d9483b');o.r(92,4,54,5,'#d9483b');});
  p.obj(o=>o.r(94,42,50,3,'#c98a52'));p.obj(o=>{o.r(100,36,7,6,'#c65a3a');});p.obj(o=>{o.e(103,32,3,4,'#5fa838');o.e(100,34,2,2,'#5fa838');});
  // clock and hanging tools
  p.obj(o=>o.e(83,14,7,7,'#fffaf0'));p.r(83,10,1,5,'#222');p.r(83,14,4,1,'#222');
  p.obj(o=>o.r(150,20,44,2,'#8c6a4a'));
  p.obj(o=>{o.r(156,23,2,12,'#b8bfc6');o.e(157,37,4,3,'#b8bfc6');o.r(170,23,2,10,'#a9643b');o.r(167,32,8,7,'#c98a52');o.r(184,23,2,9,'#5b3a26');o.e(185,37,6,6,'#444a52');});
  // pantry
  p.obj(o=>{o.r(5,14,36,80,'#b9763f');o.r(3,10,40,5,'#96582c');o.r(7,94,5,4,'#96582c');o.r(34,94,5,4,'#96582c');});
  for(const x of [8,24]){p.obj(o=>{o.r(x,19,14,32,'#d29556');});p.obj(o=>o.r(x,56,14,33,'#d29556'));}
  p.r(20,48,2,7,'#3a2a1c');p.r(24,48,2,7,'#3a2a1c');
  // spice shelves
  for(const y of [26,42]){ Object.values(SPICE_COLOR).slice(y>30?4:0,y>30?8:4).forEach((col,i)=>{const x=51+i*8;
      p.obj(o=>{o.r(x+1,y-10,3,2,'#a9744a');o.r(x,y-7,5,7,'#d5ecf2');o.r(x,y-4,5,4,col);});p.r(x+1,y-3,3,2,'#fff6df');});
    p.obj(o=>{o.r(48,y+1,35,2,'#a9643b');o.r(49,y+3,2,3,'#a9643b');o.r(80,y+3,2,3,'#a9643b');}); }
  // counters
  p.obj(o=>o.r(47,72,111,4,'#d8c3a0'));
  for(const x of [48,75,102,130]){p.obj(o=>o.r(x,77,x===130?27:26,20,'#5f9e8f'));p.obj(o=>o.r(x+3,79,x===130?21:20,4,'#79b8a8'));p.obj(o=>o.r(x+3,86,x===130?21:20,9,'#79b8a8'));p.r(x+11,81,5,1,'#f6e27a');}
  // cutting board and knife
  p.obj(o=>o.r(51,68,20,4,'#d9a566'));p.obj(o=>o.e(57,66,3,3,'#e6412c'));p.r(57,62,1,2,'#4c8a2c');p.obj(o=>{o.r(61,66,6,2,'#dfe5ea');o.r(67,66,3,2,'#5b3a26');});
  // bowl and whisk
  p.obj(o=>{o.r(92,53,2,9,'#b8bfc6');});p.obj(o=>{o.e(88,62,10,2,'#e8eef2');for(let y=0;y<9;y++)o.r(79+y*.6,62+y,19-y*1.2,1,'#7fb3d5');});
  // sink
  p.obj(o=>{o.r(105,70,22,3,'#cfd6dd');o.r(115,58,3,12,'#b8bfc6');o.r(115,57,9,3,'#b8bfc6');o.r(122,60,2,2,'#b8bfc6');o.r(108,67,3,3,'#b8bfc6');});
  // stove and oven
  p.obj(o=>o.r(159,68,37,29,'#e4e8ec'));p.obj(o=>o.r(159,64,37,3,'#8f979f'));
  for(const x of [163,171,181,189])p.obj(o=>o.r(x,70,3,3,'#3a3f46'));
  p.obj(o=>o.r(164,77,27,16,'#c9d0d6'));p.obj(o=>o.r(168,81,19,9,'#4a3a3a'));p.r(170,82,4,2,'#8a6a6a');p.r(167,78,21,2,'#777f87');
  // trash bin
  p.obj(o=>{o.r(198,79,12,17,'#8f979f');o.r(196,75,16,3,'#aab2ba');o.r(201,73,6,2,'#aab2ba');});for(const x of [201,204,207])p.r(x,82,1,11,'#6d757d');
  // fridge
  p.obj(o=>{o.r(214,24,23,72,'#eef4f7');});p.r(214,48,23,1,'#2b2b2b');p.r(217,34,2,10,'#8f979f');p.r(217,53,2,16,'#8f979f');p.r(234,26,2,68,'#d3dee4');
  p.obj(o=>o.r(224,55,8,9,'#fff6df'));p.r(226,58,4,1,'#d9483b');p.r(226,61,3,1,'#4f93d1');p.obj(o=>o.e(228,33,2,2,'#f2b32c'));
  return c;
}
let backdrop;
function scenePicture(c,k){
  const ctx=c.getContext('2d'), p=painter(ctx);
  ctx.drawImage(backdrop||(backdrop=scenery()),0,0);
  if(k.bowl.eggs) p.e(88,62,8,1.5,'#ffc62a');
  if(k.heat!=='off') p.r(170,65,15,2,'#ff6a1a');
  p.obj(o=>{o.r(168,59,20,5,'#3f434a');o.r(188,60,11,2,'#6b4a33');});
  const e=k.eggs;
  if(e||k.butter) p.r(170,59,16,2,smoking(k)?'#222':e&&e.brown>8?'#8a5322':e?'#ffd24a':'#ffe27a');
  if((e&&k.panT>90)||smoking(k)) for(const [x,y] of [[172,49],[178,45],[184,50]]){const col=smoking(k)?'#4a4a4a':'#ffffff';p.r(x,y,2,4,col);p.r(x+2,y-4,2,4,col);}
}
