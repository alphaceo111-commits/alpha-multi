// ---- Jackpot Arena art: every picture is drawn here, nothing is loaded ----
const JATHEMES={
 industrial:{sky:['#1a1633','#7a3d52','#e9884f'],orb:'#ffd39a',far:'#3a2444',mid:'#241a33',block:['#4b5266','#343a4d'],top:'#e0a23c',ledge:'#8b93a8',fx:'smoke'},
 dunes:{sky:['#3a78b8','#a8cbe0','#f5d9a4'],orb:'#fff4cf',far:'#c99a6b',mid:'#a9704a',block:['#c58a52','#9c6436'],top:'#f1cd8a',ledge:'#a0713f',fx:'sand'},
 jungle:{sky:['#0c2b33','#1d5a52','#86b98a'],orb:'#eaffd0',far:'#1c4a3c',mid:'#103025',block:['#5a4430','#3f2f22'],top:'#69b04a',ledge:'#8a6a3e',fx:'leaves'},
 city:{sky:['#07061c','#251650','#7a2a78'],orb:'#c9d6ff',far:'#1b1746',mid:'#100e30',block:['#262a4e','#171a35'],top:'#38e8ff',ledge:'#ff4fb8',fx:'neon'},
 cave:{sky:['#0b0710','#1c1020','#341c24'],orb:null,far:'#251726',mid:'#180f1a',block:['#4a3a42','#31262d'],top:'#9a7a66',ledge:'#8c6a48',fx:'drips'},
 military:{sky:['#26323f','#62727c','#b9b8a4'],orb:'#f1eedc',far:'#4c5a54',mid:'#34423a',block:['#6d6f5e','#505244'],top:'#b2a878',ledge:'#7c7358',fx:'rain'}};
const JASKINS=['#f0c4a0','#d49a6a','#a8704a','#6e452c'];
const jaRand=seed=>()=>(seed=(seed*16807)%2147483647)/2147483647;
const jaCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function jaRound(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
// two distant layers, drawn once and moved at different speeds
function jaLayers(theme){const T=JATHEMES[theme];return[[T.far,.18,31],[T.mid,.4,77]].map(([col,speed,seed],layer)=>{const W=1400,H=700,c=jaCanvas(W,H),g=c.getContext('2d'),R=jaRand(seed);g.fillStyle=col;
  const base=layer?560:500;
  if(theme==='industrial'){for(let x=0;x<W;x+=70+R()*90){const w=50+R()*80,h=60+R()*(layer?150:220);g.fillRect(x,base-h,w,H);if(R()<.45){g.fillRect(x+w*.3,base-h-90,14,90);g.fillStyle='#ff6a3d';g.fillRect(x+w*.3,base-h-90,14,5);g.fillStyle=col}if(R()<.3){g.beginPath();g.ellipse(x+w/2,base-h,w/2,22,0,Math.PI,0);g.fill()}}}
  else if(theme==='dunes'){for(let x=-100;x<W;x+=180+R()*160){const w=120+R()*200,h=60+R()*(layer?90:200);g.beginPath();g.moveTo(x,H);g.lineTo(x+w*.12,base-h);g.lineTo(x+w*.78,base-h-R()*20);g.lineTo(x+w,H);g.fill()}g.fillRect(0,base,W,H)}
  else if(theme==='jungle'){for(let x=-40;x<W;x+=40+R()*50){const h=90+R()*(layer?200:260);g.fillRect(x+16,base-h,8+R()*8,h);for(let i=0;i<6;i++){g.beginPath();g.arc(x+20+(R()-.5)*80,base-h+(R()-.4)*60,22+R()*30,0,7);g.fill()}}g.fillRect(0,base,W,H)}
  else if(theme==='city'){for(let x=0;x<W;x+=60+R()*70){const w=44+R()*70,h=120+R()*(layer?200:340);g.fillStyle=col;g.fillRect(x,base-h,w,H);for(let y=base-h+10;y<base;y+=18)for(let k=x+6;k<x+w-8;k+=13)if(R()<.22){g.fillStyle=R()<.5?'#38e8ff':R()<.5?'#ff4fb8':'#ffd36a';g.globalAlpha=layer?.75:.45;g.fillRect(k,y,5,8);g.globalAlpha=1}}}
  else if(theme==='cave'){g.fillRect(0,base+40,W,H);for(let x=0;x<W;x+=40+R()*80){const h=50+R()*(layer?130:210);g.beginPath();g.moveTo(x-30,0);g.lineTo(x+R()*20,h);g.lineTo(x+40,0);g.fill();g.beginPath();g.moveTo(x-40,H);g.lineTo(x+10,base+60-h*.7);g.lineTo(x+60,H);g.fill()}
    if(layer)for(let i=0;i<24;i++){const x=R()*W,y=base-30+R()*90;g.fillStyle=R()<.5?'#6ff0d8':'#b884ff';g.globalAlpha=.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+5,y-20-R()*18);g.lineTo(x+11,y);g.fill();g.globalAlpha=1}}
  else{g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=100)g.lineTo(x,base-(layer?40:140)-R()*(layer?50:130));g.lineTo(W,H);g.fill();if(layer)for(let x=60;x<W;x+=300){g.fillRect(x,base-190,8,200);g.fillRect(x+54,base-190,8,200);g.fillRect(x-8,base-224,78,40)}}
  return{c,speed}})}
// the ground you can actually stand on, drawn once per map
function jaTerrain(M){const T=JATHEMES[M.theme],c=jaCanvas(M.w,M.h),g=c.getContext('2d'),R=jaRand(M.w+M.solids.length*97+M.theme.length);
 // props behind the fighters, decoration only
 const surfaces=[...M.solids.filter(s=>s[1]>120).map(s=>[s[0],s[1],s[2]]),...M.ledges];
 for(const[x,y,w]of surfaces)for(let px=x+30;px<x+w-30;px+=90+R()*170){const k=R();if(M.theme==='jungle'){g.strokeStyle='#4f9a3e';g.lineWidth=3;for(let i=0;i<7;i++){g.beginPath();g.moveTo(px,y);g.quadraticCurveTo(px+(i-3)*5,y-22,px+(i-3)*11,y-14-R()*18);g.stroke()}}
   else if(M.theme==='dunes'&&k<.4){g.fillStyle='#3f7a46';jaRound(g,px,y-46,11,46,5);g.fill();jaRound(g,px-13,y-34,9,20,4);g.fill();g.fillRect(px-8,y-20,10,6);jaRound(g,px+15,y-40,9,22,4);g.fill();g.fillRect(px+8,y-24,10,6)}
   else if(M.theme==='city'&&k<.45){g.fillStyle='#121530';g.fillRect(px,y-52,5,52);g.fillStyle=k<.22?'#38e8ff':'#ff4fb8';g.shadowColor=g.fillStyle;g.shadowBlur=14;jaRound(g,px-16,y-62,38,16,3);g.fill();g.shadowBlur=0}
   else if(M.theme==='cave'&&k<.5){g.fillStyle=k<.25?'#6ff0d8':'#b884ff';g.shadowColor=g.fillStyle;g.shadowBlur=16;g.beginPath();g.moveTo(px,y);g.lineTo(px+6,y-24);g.lineTo(px+12,y);g.moveTo(px+10,y);g.lineTo(px+20,y-14);g.lineTo(px+22,y);g.fill();g.shadowBlur=0}
   else if(k<.34){const s=24+R()*10;g.fillStyle='#8a5c32';g.fillRect(px,y-s,s,s);g.strokeStyle='#5c3a1c';g.lineWidth=3;g.strokeRect(px+1.5,y-s+1.5,s-3,s-3);g.beginPath();g.moveTo(px,y-s);g.lineTo(px+s,y);g.stroke()}
   else if(k<.55){g.fillStyle=M.theme==='military'?'#6b6f44':'#9a3d2e';jaRound(g,px,y-34,24,34,5);g.fill();g.fillStyle='#ffffff30';g.fillRect(px,y-27,24,3);g.fillRect(px,y-10,24,3)}}
 for(const[x,y,w,h]of M.solids){const gr=g.createLinearGradient(0,y,0,y+Math.min(h,220));gr.addColorStop(0,T.block[0]);gr.addColorStop(1,T.block[1]);g.fillStyle=gr;g.fillRect(x,y,w,h);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  if(M.theme==='industrial'||M.theme==='military'){for(let px=x;px<x+w;px+=60)for(let py=y+8;py<y+h;py+=48){g.strokeStyle='#0000004d';g.lineWidth=2;g.strokeRect(px+1,py,58,46);g.fillStyle='#ffffff2a';for(const[a,b]of[[6,5],[50,5],[6,39],[50,39]])g.fillRect(px+a,py+b,3,3)}}
  else if(M.theme==='dunes'){for(let py=y+16;py<y+h;py+=14+R()*16){g.fillStyle=R()<.5?'#00000022':'#ffffff1c';g.fillRect(x,py,w,3+R()*5)}}
  else if(M.theme==='city'){for(let px=x+14;px<x+w-14;px+=34)for(let py=y+20;py<y+h-12;py+=30){g.fillStyle=R()<.28?'#ffd36a88':'#0a0c1f';g.fillRect(px,py,16,18)}}
  else{for(let i=0;i<w*Math.min(h,260)/700;i++){g.fillStyle=R()<.5?'#00000030':'#ffffff14';g.beginPath();g.ellipse(x+R()*w,y+R()*h,4+R()*12,3+R()*7,R()*3,0,7);g.fill()}}
  g.restore();g.fillStyle=T.top;if(M.theme==='city'){g.shadowColor=T.top;g.shadowBlur=12}g.fillRect(x,y,w,M.theme==='city'?4:8);g.shadowBlur=0;g.fillStyle='#00000050';g.fillRect(x,y+8,w,4);g.fillRect(x,y,3,h);g.fillRect(x+w-3,y,3,h);
  if(M.theme==='jungle'){g.strokeStyle=T.top;g.lineWidth=3;for(let px=x+4;px<x+w;px+=9){g.beginPath();g.moveTo(px,y+4);g.lineTo(px+(R()-.5)*8,y-4-R()*7);g.stroke()}}
  if(M.theme==='industrial'&&y>200&&h<300){g.save();g.beginPath();g.rect(x,y+10,w,10);g.clip();g.fillStyle='#e0a23c';for(let px=x-20;px<x+w;px+=24){g.beginPath();g.moveTo(px,y+20);g.lineTo(px+10,y+10);g.lineTo(px+20,y+10);g.lineTo(px+10,y+20);g.fill()}g.restore()}}
 for(const[x,y,w]of M.ledges){g.fillStyle='#00000055';g.fillRect(x+4,y+13,w-8,5);
  if(M.theme==='jungle'||M.theme==='cave'||M.theme==='dunes'){g.fillStyle=T.ledge;jaRound(g,x,y,w,13,5);g.fill();g.fillStyle='#00000040';for(let px=x+34;px<x+w;px+=34)g.fillRect(px,y,3,13);if(M.theme==='jungle'){g.strokeStyle='#3c7a32';g.lineWidth=2;for(let px=x+18;px<x+w;px+=46){g.beginPath();g.moveTo(px,y+13);g.quadraticCurveTo(px+10,y+40,px-2,y+34+R()*30);g.stroke()}}g.fillStyle=T.top;g.fillRect(x+3,y,w-6,3)}
  else{g.fillStyle='#232839';g.fillRect(x,y,w,13);g.fillStyle=T.ledge;if(M.theme==='city'){g.shadowColor=T.ledge;g.shadowBlur=10}g.fillRect(x,y,w,3);g.shadowBlur=0;g.strokeStyle='#9aa2b866';g.lineWidth=2;for(let px=x;px<x+w-14;px+=16){g.beginPath();g.moveTo(px,y+13);g.lineTo(px+12,y+3);g.stroke()}}}
 return c}
function jaSky(g,theme,w,h,layers,camx,camy,t,mapW,mapH){const T=JATHEMES[theme],gr=g.createLinearGradient(0,0,0,h);T.sky.forEach((c,i)=>gr.addColorStop(i/2,c));g.fillStyle=gr;g.fillRect(0,0,w,h);
 if(T.orb){const x=w*.76-camx*.02,y=h*.2,r=g.createRadialGradient(x,y,10,x,y,130);r.addColorStop(0,T.orb);r.addColorStop(.22,T.orb);r.addColorStop(.25,T.orb+'55');r.addColorStop(1,T.orb+'00');g.fillStyle=r;g.fillRect(x-130,y-130,260,260)}
 if(theme==='city'||theme==='cave')for(let i=0;i<40;i++){g.globalAlpha=.35+.35*Math.sin(t*2+i*7);g.fillStyle='#cfe0ff';g.fillRect((i*197)%w,(i*83)%(h*.55),2,2);g.globalAlpha=1}
 if(theme==='military'){g.save();g.globalAlpha=.12;g.fillStyle='#fffbe0';for(const[x,s]of[[w*.2,.5],[w*.8,-.4]]){const a=Math.sin(t*s)*.5;g.beginPath();g.moveTo(x,h);g.lineTo(x+Math.sin(a-.07)*h*1.5,h-Math.cos(a-.07)*h*1.5);g.lineTo(x+Math.sin(a+.07)*h*1.5,h-Math.cos(a+.07)*h*1.5);g.fill()}g.restore()}
 layers.forEach((l,i)=>{const sc=Math.max(1,h/520),lw=l.c.width*sc,lh=l.c.height*sc,off=-((camx*l.speed)%lw+lw)%lw,y=h-lh+(i?90:60)*sc+(mapH-camy)*l.speed*.12-40;for(let x=off;x<w;x+=lw)g.drawImage(l.c,x,y,lw,lh);
  if(i===0&&theme==='city')for(let k=0;k<4;k++){const x=((t*(60+k*23)+k*377-camx*.2)%(w+120))-60,yy=h*.16+k*38;g.fillStyle=k%2?'#38e8ff':'#ff4fb8';g.fillRect(x,yy,16,3);g.globalAlpha=.25;g.fillRect(x-40,yy+1,40,1);g.globalAlpha=1}})}
// ---- fighters ----
function jaGun(g,k,recoil){g.save();g.translate(-recoil*34,0);const dark='#1d212b',steel='#6f7889';g.fillStyle=dark;
 if(k==='pistol'){g.fillRect(8,-4,15,6);g.fillRect(9,0,5,8);g.fillStyle=steel;g.fillRect(8,-4,15,2)}
 else if(k==='rifle'){g.fillRect(-2,-3,28,7);g.fillRect(24,-1,12,3);g.fillRect(9,3,5,10);g.fillRect(-8,-2,7,9);g.fillStyle=steel;g.fillRect(2,-5,14,2)}
 else if(k==='shotgun'){g.fillRect(0,-3,34,4);g.fillStyle='#8a5c32';g.fillRect(12,1,14,5);g.fillRect(-9,-2,12,8)}
 else if(k==='sniper'){g.fillRect(-6,-2,40,5);g.fillRect(32,-1,16,3);g.fillStyle=steel;g.fillRect(4,-9,18,5);g.fillStyle='#38e8ff';g.fillRect(21,-8,3,3);g.fillStyle=dark;g.fillRect(-12,-2,8,9)}
 else{g.fillStyle='#4a5a3c';jaRound(g,-10,-7,44,13,4);g.fill();g.fillStyle=dark;g.fillRect(32,-8,6,15);g.fillRect(8,5,6,8);g.fillStyle='#e0a23c';g.fillRect(-4,-7,4,13)}
 g.restore()}
// p carries position and movement; x,y is the middle of the feet
function jaFighter(g,p,t,o={}){const L=p.look||{},body=L.body||'#3f7be0',vest=o.team===0?'#2f86ff':o.team===1?'#ff4d5e':L.trim||'#f2b84b',skin=JASKINS[L.skin??0],hat=L.hat||'helmet',pack=L.pack||'#59627a';
 const run=p.run?p.run/17:0,moving=p.ground&&Math.abs(p.vx||0)>25,air=!p.ground,breathe=Math.sin(t*2.4+(p.id||0))*.8,emote=p.emote>0,win=o.victory;
 g.save();g.translate(p.x,p.y);
 if(o.fall!==undefined){const k=Math.min(1,o.fall*2.4);g.translate(o.dir*k*18,-Math.sin(k*Math.PI)*14);g.rotate(o.dir*k*Math.PI/2);g.globalAlpha=Math.max(0,1-(o.fall-1.4))}
 if(win)g.translate(0,-Math.abs(Math.sin(t*6))*12);if(emote)g.translate(Math.sin(t*9)*4,-Math.abs(Math.sin(t*9))*5);
 const f=p.face||1;g.scale(f,1);if(air&&o.fall===undefined)g.rotate(Math.max(-.16,Math.min(.16,(p.vx||0)*f/1700)));
 if(L.aura){const gr=g.createRadialGradient(0,-30,4,0,-30,38);gr.addColorStop(0,L.aura+'66');gr.addColorStop(1,L.aura+'00');g.fillStyle=gr;g.beginPath();g.arc(0,-30,38,0,7);g.fill()}
 if(L.cape){g.fillStyle=L.cape;g.beginPath();g.moveTo(-5,-42);g.lineTo(-21+Math.sin(t*3)*2,-9);g.lineTo(-3,-13);g.closePath();g.fill()}
 const line=(x0,y0,x1,y1,x2,y2,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
 for(const[side,col]of[[-1,'#232735'],[1,'#343a4d']]){const ph=run+(side>0?Math.PI:0);let kx=side*4,ky=-11,fx=side*6,fy=-1;
  if(moving){kx=Math.sin(ph)*8;ky=-12-Math.max(0,Math.cos(ph))*4;fx=Math.sin(ph)*13-3;fy=-1-Math.max(0,Math.cos(ph))*9}
  else if(air){kx=side*3+6;ky=-14;fx=side*5-2;fy=-6+(p.vy>0?3:0)}
  else if(emote){fx=side*(8+Math.sin(t*9)*4)}
  line(side*2,-22,kx,ky,fx,fy,7,col);g.fillStyle='#15171f';jaRound(g,fx-4,fy-3,11,5,2);g.fill()}
 // jetpack
 g.fillStyle=pack;jaRound(g,-16,-43,10,22,4);g.fill();g.fillStyle='#20242f';g.fillRect(-15,-23,8,4);
 if(p.jetting){const len=14+Math.random()*10;for(const[c,w,l]of[['#ff6a2a',7,len],['#ffd45a',4,len*.65],['#fff',2,len*.35]]){g.fillStyle=c;g.beginPath();g.moveTo(-11-w/2,-19);g.lineTo(-11+w/2,-19);g.lineTo(-11,-19+l);g.fill()}}
 g.translate(0,breathe*.6+(moving?-Math.abs(Math.cos(run))*1.5:0));
 g.fillStyle=body;jaRound(g,-9,-42,18,22,6);g.fill();g.fillStyle=vest;jaRound(g,-9,-38,18,11,3);g.fill();g.fillStyle='#0000003a';g.fillRect(-9,-25,18,4);
 // head
 g.fillStyle=skin;g.beginPath();g.arc(1,-50,9.5,0,7);g.fill();g.fillStyle='#14151c';g.fillRect(4,-52,3,3);if(emote||win){g.fillRect(3,-47,5,1.5)}
 if(hat==='helmet'){g.fillStyle=body;g.beginPath();g.arc(0,-52,11,Math.PI,0);g.fill();g.fillStyle=vest;g.fillRect(-11,-53,22,3)}
 else if(hat==='cap'){g.fillStyle=vest;g.beginPath();g.arc(0,-53,9.5,Math.PI,0);g.fill();g.fillRect(4,-55,12,3)}
 else if(hat==='bandana'){g.fillStyle=vest;g.fillRect(-9,-58,19,5);g.beginPath();g.moveTo(-8,-56);g.lineTo(-18,-52+Math.sin(t*8)*2);g.lineTo(-15,-58);g.fill()}
 else if(hat==='goggles'){g.fillStyle='#3a2a1e';g.beginPath();g.arc(0,-53,10,Math.PI,0);g.fill();g.fillStyle='#222';g.fillRect(-9,-54,20,3);g.fillStyle='#38e8ff';jaRound(g,1,-55,9,6,2);g.fill()}
 else if(hat==='hood'){g.fillStyle=body;g.beginPath();g.arc(-1,-51,12,Math.PI*.6,Math.PI*1.9);g.lineTo(-4,-44);g.fill()}
 else if(hat==='mohawk'){g.fillStyle=vest;for(let i=-7;i<=5;i+=4){g.beginPath();g.moveTo(i,-58);g.lineTo(i+2,-69);g.lineTo(i+5,-58);g.fill()}}
 // arms and weapon follow the aim
 if(win||emote){const w=win?0:Math.sin(t*9)*9;line(-4,-38,-14,-46,-12+w,-62,5,body);line(5,-38,15,-46,13-w,-62,5,body);g.fillStyle=skin;for(const x of[-12+w,13-w]){g.beginPath();g.arc(x,-63,3.5,0,7);g.fill()}}
 else{g.save();g.translate(1,-34);let a=o.fall!==undefined?.9:Math.atan2(Math.sin(p.aim||0),Math.abs(Math.cos(p.aim||0)));const reloading=p.reload>0;if(reloading)a=.75+Math.sin(t*14)*.12;g.rotate(a);
  line(-4,-3,4,8,15,3,5,body);jaGun(g,o.gun||'rifle',p.recoil||0);if(reloading){g.fillStyle='#e0a23c';g.fillRect(8,6+Math.abs(Math.sin(t*7))*8,5,8)}line(-1,-3,6,5,10-(p.recoil||0)*30,2,5,body);g.fillStyle=skin;g.beginPath();g.arc(10-(p.recoil||0)*30,2,3.2,0,7);g.arc(18,3,3.2,0,7);g.fill();g.restore()}
 if(p.hurt>0){g.globalAlpha=Math.min(.75,p.hurt*5);g.fillStyle='#fff';jaRound(g,-11,-62,23,44,9);g.fill()}
 g.restore()}
function jaItem(g,kind,x,y,t){const bob=Math.sin(t*3+x)*3;g.save();g.translate(x,y-16+bob);g.globalAlpha=.35;g.fillStyle=kind==='health'?'#4fe08a':kind==='armor'?'#58b8ff':'#ffc24d';g.beginPath();g.arc(0,0,17+Math.sin(t*5)*1.5,0,7);g.fill();g.globalAlpha=1;
 if(kind==='health'){g.fillStyle='#fff';jaRound(g,-9,-9,18,18,4);g.fill();g.fillStyle='#e8384f';g.fillRect(-2.5,-6,5,12);g.fillRect(-6,-2.5,12,5)}
 else if(kind==='armor'){g.fillStyle='#58b8ff';g.beginPath();g.moveTo(0,-11);g.lineTo(10,-6);g.lineTo(7,7);g.lineTo(0,12);g.lineTo(-7,7);g.lineTo(-10,-6);g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}
 else if(kind==='ammo'){g.fillStyle='#5a6b3e';g.fillRect(-10,-6,20,14);g.fillStyle='#ffc24d';for(const x of[-6,0,6]){g.fillRect(x-2,-11,4,7)}}
 else{g.scale(.8,.8);g.translate(-10,0);jaGun(g,kind,0)}
 g.restore()}
