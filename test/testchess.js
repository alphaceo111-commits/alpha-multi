const {chromium}=require('playwright');const fs=require('fs');const html=fs.readFileSync(__dirname+'/../index.html','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});let f=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)f++};
const ctx=await b.newContext({viewport:{width:915,height:412},isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>{console.log('ERR',e.stack.split('\n').slice(0,3).join(' | '));f++});
await p.route(/supabase\.co/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});const u=r.request().url();r.fulfill({status:200,contentType:'application/json',headers:h,body:u.includes('leaderboard')?'{"rows":[]}':/rpc\/(list|get_events|events)/.test(u)?'[]':'{}'})});
await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\.|github\.com/,r=>r.abort());
await p.addInitScript(()=>{localStorage.setItem('am-session',JSON.stringify({access_token:'t',refresh_token:'r',expires_at:Date.now()/1e3+3600,user:{id:'u1'}}));localStorage.setItem('am-account',JSON.stringify({id:'u1',username:'me',display_name:'Zelalem',character:{}}))});
await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForSelector('.lobby',{timeout:40000});await p.waitForTimeout(1200);
// ---- Step 2 (chess): promotion, clocks, notation, review, undo ----
const R=[];let sec='';const T=(name,c,info)=>{R.push({sec,name,pass:!!c,info:c?'':String(info===undefined?'':info)});console.log(c?'PASS':'FAIL',sec+': '+name,c?'':(info===undefined?'':'-> '+info))};
const C=(fn,...a)=>p.evaluate(([fn,a])=>{const el=[...document.querySelectorAll('*')].find(e=>e._chess);return el._chess[fn](...a)},[fn,a]);
const sq=n=>(8-(+n[1]))*8+(n.charCodeAt(0)-97);
const idle=async()=>{for(let i=0;i<80&&await C('busy');i++)await p.waitForTimeout(100);await p.waitForTimeout(150)};
const click=async n=>{const[x,y]=await C('square',sq(n));await p.mouse.click(x,y);await p.waitForTimeout(250)};
const rawTap=async n=>{const[x,y]=await C('square',sq(n));await p.evaluate(([x,y])=>{const c=document.querySelector('.ch3 canvas');const o={clientX:x,clientY:y,pointerId:7,bubbles:true,button:0,isPrimary:true,pointerType:'mouse'};c.dispatchEvent(new PointerEvent('pointerdown',o));c.dispatchEvent(new PointerEvent('pointerup',o))},[x,y]);await p.waitForTimeout(200)};
const mv=async(a,b)=>{await click(a);await click(b);await idle()};
const btn=s=>p.evaluate(s=>{const b=document.querySelector(s);if(!b)return false;b.click();return true},s);
const open=async g=>{await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForSelector('.lobby',{timeout:40000});await p.waitForTimeout(400);await p.evaluate(g=>{const b=document.createElement('button');b.dataset.play=g;b.style.cssText='position:fixed;left:0;top:0;width:10px;height:10px;opacity:0';document.body.append(b);b.click();b.remove()},g);await p.waitForSelector('.ch3 [data-c="o:foe:ai"]',{timeout:15000})};
const start=async(o={})=>{await open('chess');await btn(`[data-c="o:foe:${o.foe==='two'?'two':'ai'}"]`);if(o.level)await btn(`[data-c="o:level:${o.level}"]`);if(o.side)await btn(`[data-c="o:side:${o.side}"]`);await btn(`[data-c="o:minutes:${o.min||0}"]`);await btn('[data-c=start]');await p.waitForFunction(()=>{const e=[...document.querySelectorAll('*')].find(e=>e._chess);return e&&e._chess.phase()==='play'},null,{timeout:10000});await p.waitForTimeout(300)};
const sans=()=>C('moves');
// ===== time control options =====
sec='Clock setup';await open('chess');
T('time controls offered: none, 1, 3, 5, 10, 15 minutes',JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('[data-c^="o:minutes:"]')].map(b=>b.dataset.c.split(':')[2])))==='["0","1","3","5","10","15"]');
// ===== notation =====
sec='Notation';await start({foe:'two'});
for(const[a,b]of[['e2','e4'],['e7','e5'],['g1','f3'],['b8','c6'],['f1','b5'],['a7','a6'],['b5','c6'],['d7','c6'],['e1','g1']])await mv(a,b);
T('pawn, piece, capture and castling notation',JSON.stringify(await sans())==='["e4","e5","Nf3","Nc6","Bb5","a6","Bxc6","dxc6","O-O"]',JSON.stringify(await sans()));
await btn('[data-c=moves]');await p.waitForTimeout(200);
T('move list shows numbered rows, white and black moves separately',await p.evaluate(()=>{const li=[...document.querySelectorAll('.movelist li')];return li.length===5&&li[0].querySelector('i').textContent==='1.'&&li[0].querySelectorAll('button').length===2&&li[4].querySelectorAll('button').length===1&&li[4].querySelector('button').textContent==='O-O'}));
await btn('[data-c=close]');
await start({foe:'two'});for(const[a,b]of[['e2','e4'],['f7','f5'],['d1','h5']])await mv(a,b);
T('check is marked with +',(await sans())[2]==='Qh5+',JSON.stringify(await sans()));
await start({foe:'two'});for(const[a,b]of[['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']])await mv(a,b);
await p.waitForSelector('.result p',{timeout:5000}).catch(()=>{});T('checkmate is marked with # and ends the game',(await sans())[3]==='Qh4#'&&await C('phase')==='over'&&/Checkmate/.test(await p.evaluate(()=>document.querySelector('.result p')?.textContent||'')),JSON.stringify(await sans()));
await start({foe:'two'});await C('setFen','rnbqkbnr/pppppppp/8/8/3pP3/8/PPPP1PPP/RNBQKBNR b KQkq e3');
T('en passant capture notation (exd3 style)',await (async()=>{await C('setFen','4k3/8/8/3pP3/8/8/8/4K3 w - d6');await mv('e5','d6');return(await sans())[0]})()==='exd6',JSON.stringify(await sans()));
await C('setFen','r3k2r/8/8/8/8/8/8/R3K2R w KQkq -');await mv('e1','c1');
T('queen-side castling is O-O-O',(await sans())[0]==='O-O-O',JSON.stringify(await sans()));
T('two rooks that can reach the same square get a file letter',await (async()=>{await C('setFen','k7/8/8/8/8/8/8/R3R2K w - -');await mv('a1','c1');return(await sans())[0]})()==='Rac1',JSON.stringify(await sans()));
// ===== promotion =====
sec='Promotion';
for(const[k,name,sfx]of[['q','Queen','+'],['r','Rook','+'],['b','Bishop',''],['n','Knight','']]){
 await start({foe:'two'});await C('setFen','4k3/P7/8/8/8/8/8/4K3 w - -');
 await click('a7');await click('a8');await p.waitForTimeout(300);
 const kind=await C('sheet');const n0=await C('hist');
 T('white: selector opens for '+name,kind==='promo'&&await p.evaluate(()=>document.querySelectorAll('.sheet.row.promo button, .row.promo button').length===4));
 await rawTap('e1');await rawTap('a8');
 T('white: board taps are ignored while the selector is open ('+name+')',await C('hist')===n0&&await C('sheet')==='promo');
 await btn(`[data-c="promo:${k}"]`);await idle();await p.waitForTimeout(300);
 const piece=await p.evaluate(()=>0);const sh=(await C('histBoard',await C('hist')-1)).split(',')[0];
 T('white: pawn becomes '+name+' in the real game state and notation is a8='+k.toUpperCase()+sfx,sh===k.toUpperCase()&&(await sans())[0]==='a8='+k.toUpperCase()+sfx,sh+' '+JSON.stringify(await sans()));
}
for(const[k,name,sfx]of[['q','Queen','+'],['r','Rook','+'],['b','Bishop',''],['n','Knight','']]){
 await start({foe:'two'});await C('setFen','4k3/8/8/8/8/8/p7/4K3 b - -');
 await click('a2');await click('a1');await p.waitForTimeout(300);
 await btn(`[data-c="promo:${k}"]`);await idle();await p.waitForTimeout(300);
 const sh=(await C('histBoard',await C('hist')-1)).split(',')[56];
 T('black: pawn becomes '+name+' and notation is a1='+k.toUpperCase()+sfx,sh===k&&(await sans())[0]==='a1='+k.toUpperCase()+sfx,sh+' '+JSON.stringify(await sans()));
}
await start({foe:'two'});await C('setFen','4k3/P7/8/8/8/8/8/4K3 w - -');await click('a7');await click('a8');await btn('[data-c=close]');await p.waitForTimeout(200);
T('cancelling the selector leaves the pawn unmoved and the turn unchanged',await C('sheet')===null&&await C('hist')===1&&(await C('histBoard',0)).split(',')[8]==='P');
await start({foe:'ai',level:3,side:'w'});await C('setFen','8/8/8/8/8/6k1/p7/7K b - -');
await p.waitForFunction(()=>{const e=[...document.querySelectorAll('*')].find(e=>e._chess);return e._chess.hist()>1},null,{timeout:15000}).catch(()=>{});
T('AI promotes with a legal move',await (async()=>{const m=(await sans())[0]||'';const b=(await C('histBoard',await C('hist')-1)).split(',')[56];return/^a1=[QRBN]/.test(m)&&/[qrbn]/.test(b)})(),JSON.stringify(await sans()));
await start({foe:'ai',level:3,side:'b'});await C('setFen','7k/P7/6K1/8/8/8/8/8 w - -');
T('AI (white) also promotes when it is the AI side',await (async()=>{await p.waitForFunction(()=>{const e=[...document.querySelectorAll('*')].find(e=>e._chess);return e._chess.hist()>1},null,{timeout:15000}).catch(()=>{});return/^a8=[QRBN]/.test((await sans())[0]||'')})(),JSON.stringify(await sans()));
// promotion selector on small and narrow screens
sec='Promotion layout';
for(const[w,h]of[[640,360],[360,740],[915,412]]){await p.setViewportSize({width:w,height:h});await start({foe:'two'});await C('setFen','4k3/P7/8/8/8/8/8/4K3 w - -');await click('a7');await click('a8');await p.waitForTimeout(400);
 const box=await p.evaluate(()=>{const s=document.querySelector('.ch3 .sheet');const r=s.getBoundingClientRect();const bs=[...s.querySelectorAll('button')].map(b=>b.getBoundingClientRect());return{l:r.left,r:r.right,t:r.top,b:r.bottom,minH:Math.min(...bs.map(x=>x.height)),minW:Math.min(...bs.map(x=>x.width)),n:bs.length,sh:s.scrollHeight>s.clientHeight+2}});
 T(`selector fits a ${w}x${h} screen and buttons are tappable`,box.l>=0&&box.r<=w&&box.t>=0&&box.b<=h&&box.minH>=40&&box.minW>=40&&box.n===5,JSON.stringify(box))}
await p.setViewportSize({width:915,height:412});
// ===== clocks =====
sec='Clocks';await start({foe:'two',min:3});
T('both clocks start at the chosen time',await (async()=>{const c=await C('clocks');return c.w>175&&c.b===180})(),JSON.stringify(await C('clocks')));
await p.waitForTimeout(2500);const c1=await C('clocks');T('the side to move runs, the other does not',c1.w<178&&c1.b===180,JSON.stringify(c1));
await mv('e2','e4');const a=await C('clocks');await p.waitForTimeout(2500);const c2=await C('clocks');
T('clock switches after a legal move',Math.abs(c2.w-a.w)<.2&&a.b-c2.b>2,JSON.stringify([a,c2]));
await btn('[data-c=pause]');await p.waitForTimeout(300);const pa=await C('clocks');await p.waitForTimeout(2000);const pb=await C('clocks');
T('pause stops both clocks',await C('paused')===true&&await C('sheet')==='paused'&&pa.b===pb.b&&pa.w===pb.w,JSON.stringify([pa,pb]));
await click('e7');await click('e5');T('no move can be made while paused',await C('hist')===2);
await btn('[data-c=resume]');await p.waitForTimeout(2200);const pc=await C('clocks');T('resume restarts the right clock',await C('paused')===false&&pb.b-pc.b>1.5&&pc.w===pb.w,JSON.stringify([pb,pc]));
await p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(300);
T('hiding the app pauses the clock',await C('paused')===true);
await p.evaluate(()=>{delete document.hidden});await btn('[data-c=resume]');
await C('setClock','b',.4);await p.waitForSelector('.result p',{timeout:6000}).catch(()=>{});
T('timeout: Black ran out of time, White wins',await C('phase')==='over'&&/Black ran out of time/.test(await p.evaluate(()=>document.querySelector('.result p')?.textContent||'')),await p.evaluate(()=>document.querySelector('.result p')?.textContent||''));
const fin=await C('clocks');await p.waitForTimeout(1800);const fin2=await C('clocks');T('clocks stay stopped after the game ends and never go negative',fin.b===fin2.b&&fin.w===fin2.w&&fin.b>=0&&fin.w>=0,JSON.stringify([fin,fin2]));
await start({foe:'two',min:1});await C('setFen','4k3/8/8/8/8/8/8/R3K3 w - -');await C('setClock','w',.3);await p.waitForSelector('.result p',{timeout:6000}).catch(()=>{});
T('timeout against a lone king is a draw',await C('phase')==='over'&&/lone king/.test(await p.evaluate(()=>document.querySelector('.result p')?.textContent||'')),await p.evaluate(()=>document.querySelector('.result p')?.textContent||''));
await start({foe:'two',min:5});await mv('e2','e4');await btn('[data-c=resign]');await btn('[data-c=yes-resign]');await p.waitForTimeout(300);const r1=await C('clocks');await p.waitForTimeout(1500);
T('resigning while a clock runs stops it',await C('phase')==='over'&&(await C('clocks')).b===r1.b);
await start({foe:'ai',level:3,side:'w',min:5});await click('e2');await click('e4');
await p.waitForFunction(()=>{const e=[...document.querySelectorAll('*')].find(e=>e._chess);return e._chess.dbg(5,5).thinking},null,{timeout:5000}).catch(()=>{});
await btn('[data-c=pause]');await p.waitForTimeout(2500);const hp=await C('hist');
T('AI does not move while paused',hp===2,hp);
await btn('[data-c=resume]');
T('AI moves after resume',await p.waitForFunction(()=>{const e=[...document.querySelectorAll('*')].find(e=>e._chess);return e._chess.hist()>2},null,{timeout:12000}).then(()=>true).catch(()=>false));
await start({foe:'ai',level:1,side:'w',min:3});await mv('e2','e4');await p.waitForFunction(()=>{const e=[...document.querySelectorAll('*')].find(e=>e._chess);return e._chess.hist()>2},null,{timeout:12000}).catch(()=>{});
const ai1=await C('clocks');await p.waitForTimeout(2000);const ai2=await C('clocks');
T('AI games: after the AI replies the human clock runs, the AI clock is stopped',ai1.b===ai2.b&&ai1.w-ai2.w>1.5,JSON.stringify([ai1,ai2]));
// ===== move history review =====
sec='History review';await start({foe:'two'});for(const[x,y]of[['e2','e4'],['e7','e5'],['g1','f3']])await mv(x,y);
const live=await C('shown');await btn('[data-c=moves]');await btn('[data-c="rev:1"]');await p.waitForTimeout(400);
T('tapping a move shows that position',await C('rev')===1&&await C('shown')===await C('histBoard',1));
await btn('[data-c="rev:prev"]');T('previous move',await C('rev')===0&&await C('shown')===await C('histBoard',0));
await btn('[data-c="rev:next"]');await btn('[data-c="rev:next"]');T('next move',await C('rev')===2&&await C('shown')===await C('histBoard',2));
await btn('[data-c="rev:live"]');T('back to the current position',await C('rev')===null&&await C('shown')===live);
await btn('[data-c="rev:1"]');await btn('[data-c=close]');await p.waitForTimeout(300);const h0=await C('hist');await click('b8');await click('c6');
T('review is read-only: no move can be played while reviewing',await C('hist')===h0&&await p.evaluate(()=>!!document.querySelector('.revbar')));
await btn('.revbar [data-c="rev:live"]');await p.waitForTimeout(200);await mv('b8','c6');
T('"Back to game" returns to the live position and play continues',await C('rev')===null&&(await sans()).length===4&&(await sans())[3]==='Nc6');
T('history stays in step with the board after every move',await C('shown')===await C('histBoard',(await C('hist'))-1));
// ===== undo =====
sec='Undo';await start({foe:'two'});await mv('e2','e4');await mv('e7','e5');
const b2=await C('histBoard',2);
await btn('[data-c=undo]');T('undo restores the exact previous position (2 players: one move)',await C('hist')===2&&await C('shown')===await C('histBoard',1)&&(await sans()).length===1);
await btn('[data-c=undo]');T('consecutive undo returns to the start',await C('hist')===1&&await C('shown')===await C('histBoard',0)&&(await sans()).length===0);
await btn('[data-c=undo]');T('undo with nothing to undo does nothing',await C('hist')===1);
await mv('e2','e4');await mv('d7','d5');const beforeCap=await C('shown');await mv('e4','d5');const capBoard=await C('shown');
await btn('[data-c=undo]');T('undo after a capture restores the captured piece',await C('shown')===beforeCap&&capBoard!==beforeCap);
await C('setFen','r3k2r/8/8/8/8/8/8/R3K2R w KQkq -');const st0=await C('shown');await mv('e1','g1');await btn('[data-c=undo]');
T('undo after castling restores king, rook and castling rights',await C('shown')===st0&&(await C('state')).c==='KQkq'&&(await C('state')).w===true,JSON.stringify((await C('state')).c));
await C('setFen','4k3/8/8/8/3p4/8/4P3/4K3 w - -');await mv('e2','e4');const epState=await C('state');await mv('d4','e3');await btn('[data-c=undo]');
T('undo after en passant restores the pawn and the en passant square',(await C('state')).ep===epState.ep&&epState.ep>=0&&await C('shown')===(await C('histBoard',1)).split(',').join(','),JSON.stringify([epState.ep,(await C('state')).ep]));
await C('setFen','4k3/P7/8/8/8/8/7p/4K3 w - -');const pr0=await C('shown');await click('a7');await click('a8');await btn('[data-c="promo:n"]');await idle();await btn('[data-c=undo]');
T('undo after promotion restores the pawn',await C('shown')===pr0&&await C('sheet')===null&&(await sans()).length===0);
await start({foe:'two',min:3});await p.waitForTimeout(1500);await mv('e2','e4');await p.waitForTimeout(1500);await mv('e7','e5');const sn=(await C('snaps'))[1];await p.waitForTimeout(1500);await btn('[data-c=undo]');const cc=await C('clocks');
T('undo in a timed game restores the clock values',Math.abs(cc.w-sn.w)<.05&&Math.abs(cc.b-sn.b)<.3&&await C('hist')===2,JSON.stringify([cc,sn]));
await start({foe:'ai',level:2,side:'w'});await mv('e2','e4');await p.waitForFunction(()=>{const e=[...document.querySelectorAll('*')].find(e=>e._chess);return e._chess.hist()>2},null,{timeout:15000}).catch(()=>{});await idle();
T('AI game: AI replied',await C('hist')===3);
await btn('[data-c=undo]');T('AI game: undo takes back my move and the AI reply together',await C('hist')===1&&await C('shown')===await C('histBoard',0)&&(await C('state')).w===true);
await p.waitForTimeout(1500);T('AI game: after undo it is my turn and the AI does not move',await C('hist')===1);
await mv('d2','d4');await btn('[data-c=undo]');await p.waitForTimeout(2500);T('undo while the AI is thinking cancels its move',await C('hist')===1);
await start({foe:'ai',level:2,side:'b'});await p.waitForFunction(()=>{const e=[...document.querySelectorAll('*')].find(e=>e._chess);return e._chess.hist()>1},null,{timeout:15000});await idle();await btn('[data-c=undo]');await p.waitForTimeout(300);
T('AI game as Black: undo returns to the AI\'s first move decision point',await C('hist')===1||await C('hist')===2);
// ===== report =====
const pass=R.filter(r=>r.pass).length,fail=R.filter(r=>!r.pass);console.log('\nCHESS TOTAL',pass,'passed',fail.length,'failed');
const by={};R.forEach(r=>{by[r.sec]=by[r.sec]||{p:0,f:0};by[r.sec][r.pass?'p':'f']++});
fs.writeFileSync(__dirname+'/../audit/chess-tests.md','# Chess feature tests (Step 2)\nGenerated by `node test/testchess.js`.\n\n| Area | Passed | Failed |\n|---|---|---|\n'+Object.entries(by).map(([k,v])=>`| ${k} | ${v.p} | ${v.f} |`).join('\n')+`\n\n**Total: ${pass} passed, ${fail.length} failed.**\n\n`+(fail.length?'## Failures\n'+fail.map(r=>`- ${r.sec}: ${r.name}${r.info?' ('+r.info.slice(0,200)+')':''}`).join('\n')+'\n':''));
await b.close();process.exit(fail.length?1:0)})();
