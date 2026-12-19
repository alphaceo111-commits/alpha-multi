#!/usr/bin/env python3
"""One-off assembler: src/city.js = glue + the user's city scene. Source of truth afterwards is src/city.js."""
import re,json,sys
css=open('/tmp/city_css.txt').read()
js=open('/tmp/city_js2.txt').read()
css=re.sub(r'@media \(orientation:portrait\)\{#city #ct-rot\{display:block\}#city #ct-stage\{[^}]*\}\}','',css)
css=re.sub(r'#city #ct-rot\{[^}]*\}','',css)
css=css.replace('#city.sm','#city.sm')
body='''<div id="ct-stage"><canvas id="ct-c"></canvas>
<div id="ct-load" class="ov on"><div class="ctlogo">${AM_LOGO}</div><div class="big">ENTERING ALPHA CITY</div><div class="lb"><div id="ct-bar"></div></div><div id="ct-tip">Starting up</div><div id="ct-pct" style="margin-top:6px;font-size:14px">0%</div></div>
<div id="ct-hud">
 <div id="ct-prof" class="pnl"><div class="av" id="ct-av"></div><div><div class="nm" id="ct-nm"></div><div class="lv" id="ct-lv"></div><div class="xp"><i id="ct-xpb"></i></div></div></div>
 <div id="ct-top"><button class="ib pnl" id="ct-bfr" aria-label="Friends">👥</button><button class="ib pnl" id="ct-bms" aria-label="Messages">💬<b id="ct-nms"></b></button><button class="ib pnl" id="ct-bnt" aria-label="Notifications">🔔<b id="ct-nnt"></b></button><button class="coin pnl" id="ct-coin" aria-label="Wallet">🪙 0</button><button class="ib pnl" id="ct-bst" aria-label="Menu">⚙️</button></div>
 <div id="ct-side"><button class="sb pnl" id="ct-sev"><span>🏆</span>Events</button><button class="sb pnl" id="ct-smi"><span>🎯</span>Missions</button><button class="sb pnl" id="ct-srk"><span>📊</span>Ranks</button></div>
 <canvas id="ct-map" class="pnl" width="104" height="104"></canvas><div id="ct-near" class="pnl"></div><div id="ct-toast" class="pnl"></div>
 <div id="ct-joy"><div id="ct-knob"></div></div>
 <div id="ct-jump" class="gb">JUMP</div><div id="ct-act" class="gb">INTERACT</div>
 <button id="ct-skip" class="pnl">Skip intro</button>
</div>
<div id="ct-int" class="ov"><div class="big" id="ct-it"></div><div id="ct-id" style="max-width:520px;color:#c8bbff;font-size:17px"></div>
<div class="row" id="ct-acts"></div>
<button class="btn pnl" id="ct-leave" style="border-color:var(--mg)">Back to room</button><div id="ct-im" style="color:var(--gd);min-height:22px"></div></div>
<div id="ct-fade" class="ov"><div class="big" id="ct-ft"></div></div>
</div>'''
js=js.replace("document.documentElement.classList.toggle('sm',h<=420)","root.classList.toggle('sm',h<=420)")
js=js.replace("const PT=()=>matchMedia('(orientation:portrait)').matches;","const PT=()=>false;")
js=js.replace('const $=id=>document.getElementById("ct-"+id)','const $=id=>root.querySelector("#ct-"+id)')
glue_head=r'''// Alpha City: the 3D main menu. Scene by the owner (assets/city/alpha-multi-city.html), wired to real data and real games.
const AMCITY=(()=>{
const CSS=`'''+css.replace('\\','\\\\').replace('`','\\`')+r'''
#city{position:fixed;inset:0;z-index:40;background:#0e0826;display:none;overscroll-behavior:contain}
#city.on{display:block}
#city #ct-stage{position:absolute;inset:0;overflow:hidden}
#city .ctlogo{width:min(62vw,300px);margin-bottom:10px;filter:drop-shadow(0 0 18px rgba(0,229,255,.45))}
#city .ctlogo svg{width:100%;height:auto;display:block}
#city #ct-bfr,#city #ct-bms,#city #ct-bnt,#city #ct-bst,#city #ct-coin,#city .sb{color:var(--tx);font:inherit}
#city .av{background-size:cover;background-position:center}
body.incity #nav,body.incity #coinpill{display:none!important}
`;
let root=null,api=null,started=false,failed=false;
function cityName(){return(amUser&&amUser.display_name)||playerName||'Player'}
'''
glue_mid=r'''
function logoSign(){const c=document.createElement('canvas');c.width=1024;c.height=300;const g=c.getContext('2d');
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));s.scale.set(34,10,1);
 const img=new Image();img.onload=()=>{g.clearRect(0,0,1024,300);const r=Math.min(1000/img.width,280/img.height),w=img.width*r,h=img.height*r;g.shadowColor='#00e5ff';g.shadowBlur=24;g.drawImage(img,(1024-w)/2,(300-h)/2,w,h);s.material.map.needsUpdate=true};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(AM_LOGO.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="472" height="456" '));return s}
let blaze=null,cur='';
function makePlayer(){const g=new THREE.Group();blaze=amBlaze({});const bb=new THREE.Box3().setFromObject(blaze.group),h=Math.max(.1,bb.max.y-bb.min.y),k=5/h;blaze.group.scale.setScalar(k);blaze.group.position.y=-bb.min.y*k;g.add(blaze.group);cur='';blaze.play('idle');
 const t=sign(cityName().slice(0,18),'#00e5ff',9,1.7);t.position.y=6.6;g.add(t);return g}
function animPlayer(mv,dt){if(!blaze)return;const want=mv>0?'arena_run':'idle';if(want!==cur){cur=want;blaze.play(want,{fade:.2})}blaze.update(dt)}
const GO={chess:'Play Chess',ludo:'Play Ludo',pool:'Play Pool',mafia:'Play Mafia',arena:'Play Jackpot Arena'};
function panelFor(b){const k=b.k;$('id').textContent=b.d;$('im').textContent='';const a=$('acts');let h='';
 if(GO[k])h=`<button class="btn pnl p" data-go="${k}">${GO[k]}</button>`;
 else if(k==='social')h=`<button class="btn pnl p" data-go="friends">Open Friends</button><button class="btn pnl" data-go="inbox">Messages</button>`;
 else if(k==='mall')h=`<button class="btn pnl p" data-go="shop">Open the Shop</button><button class="btn pnl" data-go="items">My items</button>`;
 else if(k==='event')h=`<button class="btn pnl p" data-go="events">Live events</button><button class="btn pnl" data-go="ranks">Ranks</button>`;
 a.innerHTML=h}
function leaveCity(){hide()}
function amCityGo(k){
 if(GO[k]){const t=document.createElement('button');t.dataset.play=k;t.style.display='none';document.body.append(t);hide();t.click();t.remove();return}
 if(k==='friends'){hide();view='friends';render();return}
 if(k==='inbox'){socInbox();return}
 if(['shop','items','events','ranks','rewards'].includes(k)){walOpen(k);return}}
'''
glue_tail=r'''
function refresh(){if(!root)return;const lv=1+(xp()/100|0),xpv=xp()%100;$('nm').textContent=cityName();$('lv').textContent='LV '+lv;$('xpb').style.width=xpv+'%';
 const av=$('av');if(amPortrait){av.style.backgroundImage=`url(${amPortrait})`;av.textContent=''}else{av.style.backgroundImage='';av.textContent=cityName().slice(0,2).toUpperCase()}
 const c=window.socCounts||{};const nm=$('nms'),nn=$('nnt');nm.textContent=c.messages||'';nm.style.display=c.messages?'':'none';const al=(c.alerts||0)+(c.requests||0);nn.textContent=al||'';nn.style.display=al?'':'none';
 $('coin').textContent='🪙 '+((WAL&&WAL.w&&WAL.w.balance!=null)?Number(WAL.w.balance).toLocaleString('en-US'):'—')}
function mount(){if(root)return;root=document.createElement('div');root.id='city';root.innerHTML=`<style>${CSS}</style>`+`'''+body.replace('\\','\\\\').replace('`','\\`')+r'''`;document.body.append(root);
 $('bfr').onclick=()=>{hide();view='friends';render()};$('bms').onclick=()=>socInbox();$('bnt').onclick=()=>ntfList();$('coin').onclick=()=>walOpen('shop');
 $('sev').onclick=()=>walOpen('events');$('smi').onclick=()=>walOpen('rewards');$('srk').onclick=()=>walOpen('ranks');
 $('bst').onclick=()=>{amClassic=true;hide();view='profile';render()}}
async function start(){if(started)return;started=true;try{await init();mode='intro';introT=0;wp=0;pl.position.set(P[0][0],0,P[0][1]);$('load').classList.remove('on')}catch(e){failed=true;console.error('city',e);amClassic=true;hide();render()}}
function show(){mount();root.classList.add('on');document.body.classList.add('incity');active=true;refresh();if(typeof walLoad==='function'&&!(WAL&&WAL.w))walLoad().then(refresh).catch(()=>{});if(typeof socCountsLoad==='function')socCountsLoad().then(refresh).catch(()=>{});
 if(!started){$('load').classList.add('on');start()}if(!looping){looping=true;last=0;requestAnimationFrame(loop)}if(ren)onResize()}
function hide(){active=false;if(root)root.classList.remove('on');document.body.classList.remove('incity')}
return{show,hide,refresh,get on(){return active},get failed(){return failed},mode:()=>mode,pl:()=>pl,go:amCityGo};
})();
let amClassic=false;
(function(){const base=render;let hold=null;
 render=function(){const want=view==='home'&&!amClassic&&amSession&&amUser&&!document.getElementById('gate')&&typeof THREE!=='undefined'&&!(AMCITY.failed);
  if(want){base();AMCITY.show();const a=document.getElementById('app');if(a)a.style.visibility='hidden'}
  else{AMCITY.hide();const a=document.getElementById('app');if(a)a.style.visibility='';base()}};
 setInterval(()=>{if(AMCITY.on)AMCITY.refresh()},4000);
})();
'''
inner='\n'.join('  '+l for l in js.split('\n'))
out=glue_head+inner+glue_mid+glue_tail
open('src/city.js','w').write(out)
print(len(out))
