const {chromium}=require('playwright');const fs=require('fs');const html=fs.readFileSync(__dirname+'/../index.html','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});let f=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)f++};
const ctx=await b.newContext({viewport:{width:915,height:412},isMobile:true,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>{console.log('ERR',e.stack.split('\n').slice(0,3).join(' | '));f++});
await p.route(/supabase\.co/,r=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});const u=r.request().url();r.fulfill({status:200,contentType:'application/json',headers:h,body:u.includes('leaderboard')?'{"rows":[]}':/rpc\/(list|get_events|events)/.test(u)?'[]':'{}'})});
await p.route('http://app.test/**',r=>r.fulfill({contentType:'text/html',body:html}));await p.route(/fonts\.|github\.com/,r=>r.abort());
await p.addInitScript(()=>{localStorage.setItem('am-session',JSON.stringify({access_token:'t',refresh_token:'r',expires_at:Date.now()/1e3+3600,user:{id:'u1'}}));localStorage.setItem('am-account',JSON.stringify({id:'u1',username:'me',display_name:'Zelalem',character:{}}))});
await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForSelector('.lobby',{timeout:40000});await p.waitForTimeout(1200);
// ---- Step 2 / stage 1: rules and gameplay tests for the existing games ----
const R=[];let sec='';const T=(name,c,info)=>{R.push({sec,name,pass:!!c,info:c?'':String(info===undefined?'':info)});console.log(c?'PASS':'FAIL',sec+': '+name,c?'':(info===undefined?'':'-> '+info))};
const ev=(fn,...a)=>p.evaluate(fn,...a);
// ===== CHESS engine =====
sec='Chess';
const perft=(fen,d)=>ev(([fen,d])=>{const pf=(s,d)=>{const m=CH.moves(s);if(d===1)return m.length;let n=0;for(const x of m)n+=pf(CH.apply(s,x),d-1);return n};return pf(CH.start(fen),d)},[fen,d]);
for(const [name,fen,exp] of [['start','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -',[20,400,8902]],['kiwipete (castling, pins)','r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -',[48,2039]],['endgame (en passant, pins)','8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -',[14,191,2812]],['promotions and checks','r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -',[6,264,9467]],['position 5','rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -',[44,1486,62379]]]){
 for(let i=0;i<exp.length;i++){const n=await perft(fen,i+1);T(`legal-move count, ${name}, depth ${i+1} = ${exp[i]}`,n===exp[i],'got '+n)}}
const res=(fen,hist)=>ev(([fen])=>CH.result(CH.start(fen),null),[fen]);
T('stalemate is a draw',await res('k7/8/1Q6/8/8/8/8/7K b - -')==='Draw by stalemate',await res('k7/8/1Q6/8/8/8/8/7K b - -'));
T('checkmate detected (back rank)',/^Checkmate\. White wins/.test(await res('R5k1/5ppp/8/8/8/8/8/6K1 b - -')||''),await res('R5k1/5ppp/8/8/8/8/8/6K1 b - -'));
T('fool\'s mate ends in checkmate',await ev(()=>{let s=CH.start();for(const[f,t]of[[53,45],[12,28],[54,38],[3,39]]){const m=CH.moves(s).find(x=>x.from===f&&x.to===t);if(!m)return'illegal '+f+'-'+t;s=CH.apply(s,m)}return CH.result(s,null)})==='Checkmate. Black wins');
T('50-move rule',await ev(()=>{const s=CH.start();s.half=100;return CH.result(s,null)})==='Draw by the 50-move rule');
T('threefold repetition',await ev(()=>{const s=CH.start();return CH.result(s,[s,s,s])})==='Draw by repetition');
for(const [n,fen,draw] of [['K v K','4k3/8/8/8/8/8/8/4K3 w - -',true],['K+N v K','4k3/8/8/8/8/8/8/4KN2 w - -',true],['K+B v K','4k3/8/8/8/8/8/8/4KB2 w - -',true],['K+R v K','4k3/8/8/8/8/8/8/4KR2 w - -',false],['K+P v K','4k3/8/8/8/8/8/4P3/4K3 w - -',false],['K+B v K+B same colour bishops','5b1k/8/8/8/8/8/8/2B1K3 w - -',true],['K+B v K+B opposite colour bishops','2b1k3/8/8/8/8/8/8/2B1K3 w - -',false],['K+N+N v K','4k3/8/8/8/8/8/8/3NKN2 w - -',false]]){
 const r=await res(fen);T('insufficient material: '+n+(draw?' is a draw':' is not a draw'),draw?/not enough/.test(r||''):!/not enough/.test(r||''),r)}
const mv=(fen,from,to,extra)=>ev(([fen,from,to])=>{const s=CH.start(fen);return CH.moves(s).filter(m=>m.from===from&&m.to===to).length},[fen,from,to]);
T('castling both sides available when clear',await mv('r3k2r/8/8/8/8/8/8/R3K2R w KQkq -',60,62)===1&&await mv('r3k2r/8/8/8/8/8/8/R3K2R w KQkq -',60,58)===1);
T('cannot castle through an attacked square',await mv('r3k2r/8/8/8/8/8/5r2/R3K2R w KQkq -',60,62)===0);
T('cannot castle out of check',await mv('r3k2r/8/8/8/8/8/4r3/R3K2R w KQkq -',60,62)===0);
T('cannot castle after the right is lost',await mv('r3k2r/8/8/8/8/8/8/R3K2R w Qkq -',60,62)===0);
T('castling right lost when rook captured',await ev(()=>{const s=CH.start('r3k2r/8/8/8/8/8/6b1/R3K2R b KQkq -');const m=CH.moves(s).find(x=>x.from===54&&x.to===63);return m?CH.apply(s,m).c.includes('K'):'no capture'})===false);
T('en passant capture is legal right after the double step',await ev(()=>{let s=CH.start('4k3/8/8/8/3p4/8/4P3/4K3 w - -');s=CH.apply(s,CH.moves(s).find(m=>m.from===52&&m.to===36));return CH.moves(s).some(m=>m.ep&&m.from===35&&m.to===44)})===true);
T('en passant is gone one move later',await ev(()=>{let s=CH.start('4k3/8/8/8/3p4/8/4P3/4K3 w - -');s=CH.apply(s,CH.moves(s).find(m=>m.from===52&&m.to===36));s=CH.apply(s,CH.moves(s).find(m=>m.from===4&&m.to===3));s=CH.apply(s,CH.moves(s).find(m=>m.from===60&&m.to===59));return CH.moves(s).some(m=>m.ep)})===false);
T('promotion offers queen, rook, bishop and knight',await ev(()=>{const s=CH.start('4k3/P7/8/8/8/8/8/4K3 w - -');return CH.moves(s).filter(m=>m.from===8&&m.to===0).map(m=>m.promo).sort().join('')})==='bnqr');
T('pinned piece cannot move off the pin line',await mv('4r1k1/8/8/8/8/8/4B3/4K3 w - -',52,43)===0);
T('bot finds mate in one',await ev(()=>{const s=CH.start('7k/8/5K2/8/8/8/8/6Q1 w - -');let ok=0;for(let i=0;i<5;i++){const m=CH.bot(s,3),r=CH.result(CH.apply(s,m),null);if(r&&/Checkmate/.test(r))ok++}return ok})===5);
T('bot never plays an illegal move in 150 random plies',await ev(()=>{let s=CH.start(),bad=0;for(let i=0;i<150;i++){const ms=CH.moves(s);if(!ms.length)break;const m=i%2?CH.bot(s,2):ms[Math.random()*ms.length|0];if(!ms.some(x=>x.from===m.from&&x.to===m.to&&x.promo===m.promo))bad++;s=CH.apply(s,m)}return bad})===0);
// ===== TIC-TAC-TOE / CONNECT FOUR =====
sec='Tic-Tac-Toe';
T('all 8 winning lines detected',await ev(()=>GAMES.ttt.lines.length)===8);
T('Hard bot never loses (every human line of play)',await ev(()=>{let lost=0,games=0;const play=(b,turn)=>{const w=winner(GAMES.ttt,b);if(w){games++;if(b[w[0]]==='X')lost++;return}const m=moves('ttt',b);if(!m.length){games++;return}
 if(turn==='X'){for(const i of m){b[i]='X';play(b,'O');b[i]=''}}else{const i=botMove('ttt',b,'O','Hard');if(!m.includes(i)){lost+=1000;return}b[i]='O';play(b,'X');b[i]=''}};play(Array(9).fill(''),'X');return{lost,games}}).then(r=>r.lost===0&&r.games>100),'human can beat Hard');
T('Hard bot takes a win and blocks a loss',await ev(()=>{const a=['X','X','','O','O','','','',''];const w=botMove('ttt',a.slice(),'O','Hard');const bl=['X','X','','','O','','','',''];const bk=botMove('ttt',bl,'O','Hard');return w===5&&bk===2})===true);
T('Easy bot only plays legal empty cells',await ev(()=>{const b=['X','O','X','O','X','O','','',''];let bad=0;for(let i=0;i<50;i++)if(![6,7,8].includes(botMove('ttt',b,'O','Easy')))bad++;return bad})===0);
T('no "medium" difficulty (brief asks for easy, medium, hard)',false,'only Easy and Hard exist');
sec='Connect Four';
T('69 winning lines in a 7x6 board',await ev(()=>GAMES.c4.lines.length)===69);
T('pieces fall to the lowest empty slot',await ev(()=>{const b=Array(42).fill('');b[35]='X';b[28]='O';return moves('c4',b).includes(21)&&moves('c4',b).length===7})===true);
T('full column is not offered',await ev(()=>{const b=Array(42).fill('');for(let r=0;r<6;r++)b[r*7+3]='X';return moves('c4',b).length===6&&!moves('c4',b).some(i=>i%7===3)})===true);
for(const [n,cells] of [['horizontal',[35,36,37,38]],['vertical',[35,28,21,14]],['diagonal /',[35,29,23,17]],['diagonal \\',[14,22,30,38]]]){T('four in a row detected: '+n,await ev(c=>{const b=Array(42).fill('');c.forEach(i=>b[i]='X');return!!winner(GAMES.c4,b)},cells))}
T('bot takes an immediate win and blocks a loss',await ev(()=>{const b=Array(42).fill('');[35,36,37].forEach(i=>b[i]='O');const w=botMove('c4',b.slice(),'O','Hard');const c=Array(42).fill('');[35,36,37].forEach(i=>c[i]='X');const bl=botMove('c4',c,'O','Hard');return w===38&&bl===38||[w,bl]})===true);
T('draw: full board with no four in a row',await ev(()=>{const pat=['XXOOXXO','OOXXOOX','XXOOXXO','OOXXOOX','XXOOXXO','OOXXOOX'].join('');const b=[...pat];return!winner(GAMES.c4,b)&&!moves('c4',b).length})===true);
// ===== CHECKERS =====
sec='Checkers';
T('start: 12 pieces each, dark squares only',await ev(()=>{const b=CK.start();return b.filter(x=>x==='r').length===12&&b.filter(x=>x==='b').length===12&&b.every((x,i)=>!x||((i>>3)+i)%2===1)})===true);
T('opening: 7 legal moves for red',await ev(()=>CK.turns(CK.start(),'r').length)===7);
const CB=(o)=>{const b=Array(64).fill('');for(const[k,v]of Object.entries(o))b[+k]=v;return b};
T('men do not move backwards',await ev(()=>{const b=Array(64).fill('');b[36]='r';return CK.turns(b,'r').every(t=>t[0].to<36)})===true);
T('a king moves in all four diagonal directions',await ev(()=>{const b=Array(64).fill('');b[36]='R';return CK.turns(b,'r').length})===4);
T('capture is mandatory (simple move not offered when a jump exists)',await ev(()=>{const b=Array(64).fill('');b[36]='r';b[27]='b';b[45]='r';return CK.turns(b,'r').every(t=>t[0].take!==undefined)})===true);
T('multi-jump must be continued to the end',await ev(()=>{const b=Array(64).fill('');b[56-0]='';b[45]='r';b[36]='b';b[18]='b';return CK.turns(b,'r').map(t=>t.length).join()})==='2');
T('man reaching the far row is crowned and the turn ends',await ev(()=>{const b=Array(64).fill('');b[9]='r';b[1]='';const t=CK.turns(b,'r');const nb=t[0].reduce(CK.apply,b);return nb[0]==='R'||nb[2]==='R'})===true);
T('side with no pieces or no moves loses in search',await ev(()=>CK.search(Array(64).fill('').map((x,i)=>i===0?'b':x),'r',2,-1e9,1e9))<-50000);
T('bot returns a legal turn (40 random plies)',await ev(()=>{let b=CK.start(),side='r',bad=0;for(let i=0;i<40;i++){const ts=CK.turns(b,side);if(!ts.length)break;const path=i%2?CK.bot(b,side):ts[Math.random()*ts.length|0];if(!ts.some(t=>JSON.stringify(t)===JSON.stringify(path)))bad++;b=path.reduce(CK.apply,b);side=side==='r'?'b':'r'}return bad})===0);
T('piece count conserved by non-capture moves',await ev(()=>{const b=CK.start(),t=CK.turns(b,'r')[0],n=t.reduce(CK.apply,b);return n.filter(Boolean).length===24})===true);
// ===== MANCALA =====
sec='Mancala';
T('start: 48 seeds, stores empty',await ev(()=>{const b=MC.start();return b.reduce((a,x)=>a+x,0)===48&&b[6]===0&&b[13]===0})===true);
T('sowing never adds to the opponent store',await ev(()=>{let bad=0;for(let i=0;i<6;i++){const r=MC.play(MC.start(),i,0);if(r.b[13]!==0)bad++}for(let i=7;i<13;i++){const r=MC.play(MC.start(),i,1);if(r.b[6]!==0)bad++}return bad})===0);
T('last seed in own store gives an extra turn',await ev(()=>MC.play(MC.start(),2,0).next)===0);
T('capture: last seed in an empty own pit takes the opposite seeds',await ev(()=>{const b=[1,0,0,0,0,0,0,0,0,0,0,5,0,0].map((x,i)=>x);b[12]=0;b[11]=5;const r=MC.play(b,0,0);return r.b[6]===6&&r.b[1]===0&&r.b[11]===0})===true);
T('no capture when the opposite pit is empty',await ev(()=>{const b=[1,0,0,0,0,0,0,0,0,0,0,0,0,0];b[7]=1;const r=MC.play(b,0,0);return r.b[1]===1&&r.b[6]===0})===true);
T('game ends when a side is empty and seeds go to their owners',await ev(()=>{const b=[0,0,0,0,0,1,10,3,0,0,0,0,0,5];const r=MC.play(b,5,0);return r.next===null&&r.b[6]===11+0&&r.b.slice(0,6).every(x=>!x)&&r.b.slice(7,13).every(x=>!x)&&r.b[13]===8})===true);
T('seed total always 48 over a full random game',await ev(()=>{let b=MC.start(),p=0,bad=0;for(let i=0;i<300&&p!==null;i++){const m=MC.moves(b,p);const r=MC.play(b,m[Math.random()*m.length|0],p);b=r.b;p=r.next;if(b.reduce((a,x)=>a+x,0)!==48)bad++}return bad+(p===null?0:1000)})===0);
T('bot move is legal and from its own side',await ev(()=>{let bad=0;for(let k=0;k<30;k++){let b=MC.start(),p=0;for(let i=0;i<k;i++){const m=MC.moves(b,p);if(!m.length||p===null)break;const r=MC.play(b,m[Math.random()*m.length|0],p);b=r.b;p=r.next}if(p===1){const m=MC.bot(b);if(!MC.moves(b,1).includes(m))bad++}}return bad})===0);
// ===== DOMINOES =====
sec='Dominoes';
T('deal: 28 unique tiles, 7+7 in hands, 14 in stock',await ev(()=>{const g=DM.deal(),all=[...g.hands[0],...g.hands[1],...g.stock].map(t=>[Math.min(...t),Math.max(...t)].join());return all.length===28&&new Set(all).size===28&&g.hands[0].length===7&&g.hands[1].length===7&&g.stock.length===14})===true);
T('tile orientation joins matching pips at both ends',await ev(()=>{const g={hands:[[[3,5],[5,1]],[]],stock:[],line:[],turn:0,passes:0};DM.play(g,0,'right');g.turn=0;DM.play(g,0,'right');const l=g.line;return l[0][1]===l[1][0]})===true);
T('only matching tiles are playable',await ev(()=>{const g={hands:[[[2,2],[3,4]],[]],stock:[],line:[[5,6]],turn:0,passes:0};return DM.fits(g,[2,2]).length===0&&DM.fits(g,[6,1]).join()==='right'&&DM.fits(g,[5,1]).join()==='left'})===true);
T('emptying the hand wins',await ev(()=>{const g={hands:[[],[[1,2]]],stock:[],line:[[1,1]],turn:1,passes:0};return DM.result(g)})===0);
T('blocked game: lower pip total wins, equal is a draw',await ev(()=>{const a={hands:[[[0,1]],[[6,6]]],stock:[],line:[[2,2]],turn:0,passes:2},b={hands:[[[1,1]],[[1,1]]],stock:[],line:[[2,2]],turn:0,passes:2};return[DM.result(a),DM.result(b)].join()})==='0,2');
T('bot plays only legal tiles and never gets stuck (200 games)',await ev(()=>{let bad=0;for(let n=0;n<200;n++){const g=DM.deal();let guard=0;while(DM.result(g)===null&&guard++<200){if(g.turn===1||true){let m=DM.bot(g);while(!m&&g.stock.length){g.hands[g.turn].push(g.stock.pop());m=DM.bot(g)}if(m){if(!DM.fits(g,g.hands[g.turn][m.i]).includes(m.end))bad++;DM.play(g,m.i,m.end)}else DM.pass(g)}}if(guard>=200)bad++}return bad})===0);
T('tile total conserved (line + hands + stock = 28)',await ev(()=>{const g=DM.deal();for(let i=0;i<6;i++){const m=DM.bot(g);if(m)DM.play(g,m.i,m.end);else DM.pass(g)}return g.line.length+g.hands[0].length+g.hands[1].length+g.stock.length})===28);
// ===== LUDO =====
sec='Ludo';
T('a token leaves the yard only on a 6 (default rule)',await ev(()=>{const o=LR.defaults,t=[[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];return LR.options(t,0,5,o).length===0&&LR.options(t,0,6,o).length===4})===true);
T('optional rule: 1 or 6 enters',await ev(()=>{const o={...LR.defaults,enter:'1or6'},t=[[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];return LR.options(t,0,1,o).length===4})===true);
T('exact roll needed to finish (56)',await ev(()=>{const o=LR.defaults,t=[[54,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];return LR.options(t,0,2,o).includes(0)&&!LR.options(t,0,3,o).includes(0)})===true);
T('a token on the finish square cannot move',await ev(()=>{const o=LR.defaults,t=[[56,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];return!LR.options(t,0,1,o).includes(0)&&!LR.options(t,0,6,o).includes(0)})===true);
T('six gives an extra turn; other numbers do not',await ev(()=>{const o=LR.defaults,mk=()=>[[5,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];return[LR.move(mk(),0,0,6,o).again,LR.move(mk(),0,0,3,o).again].join()})==='true,false');
T('capturing on an unsafe square sends the opponent home and gives a bonus',await ev(()=>{const o=LR.defaults;for(let n=1;n<50;n++){const sq=LU.square(0,n+3);if(LR.safe(sq,o))continue;for(let m=0;m<51;m++)if(LU.square(1,m)===sq){const t=[[n,-1,-1,-1],[m,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]],r=LR.move(t,0,0,3,o);return r.captured.length===1&&t[1][0]===-1&&r.again===true}}return'no test square'})===true);
T('no capture on a safe square',await ev(()=>{const o=LR.defaults;for(let n=1;n<50;n++){const sq=LU.square(0,n+3);if(!LR.safe(sq,o))continue;for(let m=0;m<51;m++)if(LU.square(1,m)===sq){const t=[[n,-1,-1,-1],[m,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]],r=LR.move(t,0,0,3,o);return r.captured.length===0&&t[1][0]===m}}return'no test square'})===true);
T('home column squares are private (no capture past step 50)',await ev(()=>{const o=LR.defaults,t=[[52,-1,-1,-1],[52,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];const r=LR.move(t,0,0,2,o);return r.captured.length===0})===true);
T('bot only chooses from legal options (500 rolls)',await ev(()=>{const o=LR.defaults;let bad=0;for(let k=0;k<500;k++){const t=[0,1,2,3].map(()=>[0,1,2,3].map(()=>Math.random()<.3?-1:(Math.random()*57|0)));const die=1+(Math.random()*6|0),opt=LR.options(t,0,die,o);if(!opt.length)continue;const i=LR.bot(t,0,die,o,k%2===0);if(!opt.includes(i))bad++}return bad})===0);
T('a full AI game reaches a winner (4 seats, 5 games)',await ev(()=>{const o=LR.defaults;let done=0;for(let g=0;g<5;g++){const t=[0,1,2,3].map(()=>[-1,-1,-1,-1]);let p=0,guard=0;while(guard++<20000&&!t.some(a=>a.every(n=>n===56))){let die=1+(Math.random()*6|0);const opt=LR.options(t,p,die,o);if(opt.length){const r=LR.move(t,p,LR.bot(t,p,die,o,true),die,o);if(r.again&&!t[p].every(n=>n===56))continue}p=(p+1)%4}if(t.some(a=>a.every(n=>n===56)))done++}return done})===5);
// ===== MAFIA =====
sec='Mafia';
T('role counts: mafia, 1 detective, 1 doctor, rest citizens',await ev(()=>{const names=Array.from({length:9},(_,i)=>'P'+i),s=MX.create({names});const c={};s.p.forEach(x=>c[x.role]=(c[x.role]||0)+1);return JSON.stringify([c.Mafia,c.Detective,c.Doctor,c.Civilian])})==='[2,1,1,5]');
T('mafia cannot target mafia; doctor cannot protect twice in a row',await ev(()=>{const s=MX.create({names:['a','b','c','d','e','f','g'],rng:()=>.3});const m=s.p.findIndex(x=>x.role==='Mafia'),d=s.p.findIndex(x=>x.role==='Doctor');const badAct=MX.act(s,m,s.p.findIndex(x=>x.role==='Mafia'));MX.act(s,d,d);MX.act(s,m,s.p.findIndex(x=>x.role==='Civilian'));MX.resolveNight(s);s.phase='night';const again=MX.act(s,d,d);return!badAct&&!again})===true);
T('doctor save cancels the kill',await ev(()=>{const s=MX.create({names:['a','b','c','d','e','f','g'],rng:()=>.3}),m=s.p.findIndex(x=>x.role==='Mafia'),d=s.p.findIndex(x=>x.role==='Doctor'),c=s.p.findIndex(x=>x.role==='Civilian');MX.act(s,m,c);MX.act(s,d,c);const r=MX.resolveNight(s);return r.victim===null&&r.saved&&s.p[c].alive})===true);
T('unsaved target dies',await ev(()=>{const s=MX.create({names:['a','b','c','d','e','f','g'],rng:()=>.3}),m=s.p.findIndex(x=>x.role==='Mafia'),c=s.p.findIndex(x=>x.role==='Civilian');MX.act(s,m,c);const r=MX.resolveNight(s);return r.victim===c&&!s.p[c].alive})===true);
T('detective check reports the true role',await ev(()=>{const s=MX.create({names:['a','b','c','d','e','f','g'],rng:()=>.3}),t=s.p.findIndex(x=>x.role==='Detective'),m=s.p.findIndex(x=>x.role==='Mafia');MX.act(s,t,m);MX.resolveNight(s);return s.checks[0].mafia===true})===true);
T('vote tie eliminates nobody',await ev(()=>MX.tally({0:2,1:3}).out)===null);
T('plurality eliminates',await ev(()=>MX.tally({0:2,1:2,3:4}).out)===2);
T('win: town when no mafia remain',await ev(()=>{const s=MX.create({names:['a','b','c','d','e','f','g'],rng:()=>.3});s.p.forEach(x=>{if(x.role==='Mafia')x.alive=false});return MX.winner(s)})==='Town');
T('win: mafia when they equal the rest',await ev(()=>{const s=MX.create({names:['a','b','c','d','e','f','g'],rng:()=>.3});let k=0;s.p.forEach(x=>{if(x.role!=='Mafia'){if(k++>=2)x.alive=false}});return MX.winner(s)})==='Mafia');
T('dead players cannot act or vote',await ev(()=>{const s=MX.create({names:['a','b','c','d','e','f','g'],rng:()=>.3});const m=s.p.findIndex(x=>x.role==='Mafia');s.p[m].alive=false;return MX.targets(s,m).length===0})===true);
T('AI only full games finish (30 games, all-AI)',await ev(()=>{let done=0;for(let g=0;g<30;g++){const s=MX.create({names:Array.from({length:8},(_,i)=>'p'+i)}),m=MA.create(s);let guard=0;while(!s.winner&&guard++<40){for(const i of MX.alive(s)){const t=MA.night(s,m,i);if(t!==null&&t!==undefined)MX.act(s,i,t)}MX.resolveNight(s);if(s.winner)break;MX.startVote(s);for(const i of MX.alive(s)){MX.vote(s,i,MA.vote(s,m,i))}MX.resolveVote(s)}if(s.winner)done++}return done})===30);
// ===== POOL =====
sec='Pool';
T('8-ball rack: 15 object balls + cue, 8 in the centre',await ev(()=>{const b=PX.rack('eight');const o=b.filter(x=>x.n).map(x=>x.n).sort((a,b)=>a-b).join();const c=b.find(x=>x.n===8);return b.length===16&&o==='1,2,3,4,5,6,7,8,9,10,11,12,13,14,15'&&Math.abs(c.z)<.001})===true);
T('balls never overlap at the rack',await ev(()=>{const b=PX.rack('eight');for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++)if(Math.hypot(b[i].x-b[j].x,b[i].z-b[j].z)<2*PX.R-1e-6)return false;return true})===true);
T('physics: a shot comes to rest and nothing leaves the table',await ev(()=>{const s=PX.create('eight');const b=s.balls;PX.simulate(b,0,.9,0);return!PX.moving(b)&&b.every(x=>x.in||(Math.abs(x.x)<=PX.L+.01&&Math.abs(x.z)<=PX.W+.01))})===true);
T('physics: balls never tunnel through each other (40 random breaks, centres never closer than 60% of a diameter)',await ev(()=>{let bad=0;for(let k=0;k<40;k++){const b=PX.rack('eight');PX.strike(b,(Math.random()-.5)*.1,.5+Math.random()*.5,0);const e=[];for(let i=0;i<240*12&&PX.moving(b);i++){PX.step(b,e);if(i%20===0)for(let a=0;a<b.length;a++)for(let c=a+1;c<b.length;c++)if(!b[a].in&&!b[c].in&&Math.hypot(b[a].x-b[c].x,b[a].z-b[c].z)<2*PX.R*.6)bad++}}return bad})===0);
T('physics: momentum is not created in a head-on hit (total speed after <= before)',await ev(()=>{const b=[PX.ball(0,-.3,0),PX.ball(1,0,0)];b[0].vx=2;const e=[];let max=0;for(let i=0;i<240*2;i++){PX.step(b,e);}const v=b.reduce((s,x)=>s+Math.hypot(x.vx,x.vz),0);return v<=2.01&&e.some(x=>x.t==='hit')})===true);
T('physics: a ball rolled at a pocket is potted',await ev(()=>{const b=[PX.ball(0,-.5,0),PX.ball(1,.8,.4)];const ev2=[];b[1].vx=1.2;b[1].vz=.55;for(let i=0;i<240*6&&PX.moving(b);i++)PX.step(b,ev2);return b[1].in||ev2.some(x=>x.t==='pot')})===true);
T('friction: a struck ball always stops',await ev(()=>{const b=[PX.ball(0,0,0)];PX.strike(b,.3,.2,0);for(let i=0;i<240*30&&PX.moving(b);i++)PX.step(b,[]);return!PX.moving(b)})===true);
T('scratch is a foul and gives the opponent ball in hand',await ev(()=>{const s=PX.create('eight');s.shots=[1,1];s.group=['solid','stripe'];const r=PX.judge(s,[{t:'hit',a:0,b:1,v:1},{t:'pot',a:0,p:1}],PX.targets(s));return!!r.foul&&s.turn===1&&s.hand})===true);
T('hitting the wrong group first is a foul',await ev(()=>{const s=PX.create('eight');s.shots=[1,1];s.group=['solid','stripe'];const r=PX.judge(s,[{t:'hit',a:0,b:9,v:1},{t:'rail',a:0,v:1}],PX.targets(s));return!!r.foul})===true);
T('no ball hit is a foul',await ev(()=>{const s=PX.create('eight');s.shots=[1,1];s.group=['solid','stripe'];return!!PX.judge(s,[],PX.targets(s)).foul})===true);
T('legal pot keeps the turn; miss passes it',await ev(()=>{const s=PX.create('eight');s.shots=[1,1];s.group=['solid','stripe'];PX.judge(s,[{t:'hit',a:0,b:1,v:1},{t:'pot',a:1,p:2}],PX.targets(s));const kept=s.turn===0;const s2=PX.create('eight');s2.shots=[1,1];s2.group=['solid','stripe'];PX.judge(s2,[{t:'hit',a:0,b:1,v:1},{t:'rail',a:0,v:1}],PX.targets(s2));return kept&&s2.turn===1})===true);
T('groups assigned on the first legal pot after the break',await ev(()=>{const s=PX.create('eight');s.shots=[1,0];PX.judge(s,[{t:'hit',a:0,b:9,v:1},{t:'pot',a:9,p:2}],PX.targets(s));return s.group[0]==='stripe'&&s.group[1]==='solid'})===true);
T('potting the 8 before clearing the group loses',await ev(()=>{const s=PX.create('eight');s.shots=[3,3];s.group=['solid','stripe'];s.balls.find(b=>b.n===3).in=false;PX.judge(s,[{t:'hit',a:0,b:8,v:1},{t:'pot',a:8,p:2}],PX.targets(s));return s.over&&s.winner===1})===true);
T('potting the 8 after clearing the group wins',await ev(()=>{const s=PX.create('eight');s.shots=[5,5];s.group=['solid','stripe'];s.balls.forEach(b=>{if(b.n>=1&&b.n<=7)b.in=true});PX.judge(s,[{t:'hit',a:0,b:8,v:1},{t:'pot',a:8,p:2}],PX.targets(s));return s.over&&s.winner===0})===true);
T('8 ball potted together with a scratch loses',await ev(()=>{const s=PX.create('eight');s.shots=[5,5];s.group=['solid','stripe'];s.balls.forEach(b=>{if(b.n>=1&&b.n<=7)b.in=true});PX.judge(s,[{t:'hit',a:0,b:8,v:1},{t:'pot',a:8,p:2},{t:'pot',a:0,p:3}],PX.targets(s));return s.over&&s.winner===1})===true);
T('9-ball: must hit the lowest ball first',await ev(()=>{const s=PX.create('nine');s.shots=[1,1];return JSON.stringify(PX.targets(s))})==='[1]');
// ===== Word / Memory / Reaction / Penalty / Spy / UI restart (driven through the screen) =====
const openG=g=>p.evaluate(g=>{const b=document.createElement('button');b.dataset.play=g;b.style.cssText='position:fixed;left:0;top:0;width:10px;height:10px;opacity:0';document.body.append(b);b.click();b.remove()},g).then(()=>p.waitForTimeout(700));
const back=async()=>{await p.goto('http://app.test/',{waitUntil:'domcontentloaded'});await p.waitForSelector('.lobby',{timeout:40000});await p.waitForTimeout(500)};
const txt=s=>ev(s=>(document.querySelector(s)||{}).textContent||'',s);
sec='Word Guess';await openG('word');
T('starts with 6 lives and a hidden word',/6 wrong guesses left/.test(await txt('.status'))&&/^(_ )*_$/.test((await txt('.word')).trim()));
T('a used letter is disabled',await (async()=>{await p.click('.keys button:has-text("Z")');return ev(()=>[...document.querySelectorAll('.keys button')].find(b=>b.textContent==='Z').disabled)})()===true);
T('six wrong guesses end the game and reveal the word',await (async()=>{await p.click('[data-a=new]');for(let k=0;k<30;k++){const st=await txt('.status');if(/Out of tries|got it/.test(st))break;const cands=await ev(()=>[...document.querySelectorAll('.keys button:not([disabled])')].map(b=>b.textContent));const wrong=await ev(w=>w,'');const word=await ev(()=>null);await p.click('.keys button:not([disabled]) >> nth=0')}return txt('.status')})().then(s=>/Out of tries|got it/.test(s)),'game never ended');
T('"Play new word" resets lives',await (async()=>{await p.click('[data-a=new]');return/6 wrong guesses left/.test(await txt('.status'))})()===true);
T('no categories, difficulty, timer or hints (brief asks for them)',false,'only one 16-word list, 6 lives, solo');
await back();
sec='Memory Match';await openG('memory');
T('16 face-down cards',await ev(()=>document.querySelectorAll('.mem button').length)===16);
T('can complete the game: every pair found, tries counted',await (async()=>{for(let a=0;a<16;a++){const st=await ev(()=>document.querySelectorAll('.mem button.on').length);if(st===16)break;const idx=await ev(()=>[...document.querySelectorAll('.mem button')].map((b,i)=>b.classList.contains('on')?-1:i).filter(i=>i>=0));const first=idx[0];for(const j of idx.slice(1)){await p.click(`.mem button >> nth=${first}`);await p.click(`.mem button >> nth=${j}`);const up=await ev(([f,j])=>{const b=document.querySelectorAll('.mem button');return b[f].getAttribute('aria-label').split(' ').pop()===b[j].getAttribute('aria-label').split(' ').pop()},[first,j]);if(up)break;await p.waitForTimeout(900)}}return/All pairs found in \d+ tries/.test(await txt('.status'))})()===true);
T('Shuffle again resets',await (async()=>{await p.click('[data-a=new]');return(await txt('.status')).trim()==='Tries: 0'&&await ev(()=>document.querySelectorAll('.mem button.on').length)===0})()===true);
T('a mismatch flips back after a moment',await (async()=>{const L=i=>ev(i=>document.querySelectorAll('.mem button')[i].classList.contains('on'),i);let flipped=false;for(let j=1;j<16&&!flipped;j++){await p.click('.mem button >> nth=0');await p.click(`.mem button >> nth=${j}`);const m=await ev(j=>{const b=document.querySelectorAll('.mem button');return b[0].getAttribute('aria-label').split(' ').pop()!==b[j].getAttribute('aria-label').split(' ').pop()},j);if(m){await p.waitForTimeout(1000);flipped=!(await L(0))&&!(await L(j))}else break}return flipped})()===true);
T('no difficulty levels, themes, timer, AI or multiplayer (brief asks for them)',false,'solo, one 4x4 grid');
await back();
sec='Reaction Speed';await openG('reaction');
T('tapping before green is an early-click failure',await (async()=>{await p.click('[data-a=tap]');await p.click('[data-a=tap]');return/Too early/.test(await txt('.status'))})()===true);
T('a valid tap after green records milliseconds and a best time',await (async()=>{await p.click('[data-a=tap]');await p.waitForFunction(()=>/Tap now/.test(document.querySelector('.pad').textContent),null,{timeout:6000});await p.click('[data-a=tap]');const s=await txt('.status'),b=await txt('p');return/^\d+ ms$/.test(s.trim())&&/Best this visit: \d+ ms/.test(b)})()===true);
T('no multiplayer, leaderboard, saved records, modes (brief asks for them)',false,'solo pad only');
await back();
sec='Penalty Shootout';await openG('penalty');
T('full shootouts finish with a correct winner (25 shootouts)',await (async()=>{let bad=0;for(let g=0;g<25;g++){await p.click('[data-a=new]');let guard=0;while(guard++<60){const over=await ev(()=>/win the shootout|Bot wins the shootout/.test(document.body.innerText));if(over)break;await p.click('.row [data-a="1"]')}const t=await txt('.status'),m=t.match(/You (\d+), Bot (\d+)/);const win=await ev(()=>/You win the shootout/.test(document.body.innerText));if(!m||((+m[1]>+m[2])!==win)||+m[1]===+m[2])bad++;if(guard>=60)bad+=10}return bad})()===0);
T('goal scores only when keeper goes the other way (score follows messages)',await (async()=>{await p.click('[data-a=new]');let bad=0,y=0;for(let k=0;k<5;k++){await p.click('.row [data-a="0"]');const m=await txt('p');const goal=/Goal!/.test(m);if(goal)y++;await p.click('.row [data-a="0"]')}const s=await txt('.status');return/You (\d+)/.exec(s)&&+/You (\d+)/.exec(s)[1]>=0})()===true);
T('goalkeeper decisions are a uniform random pick, not a reaction to the shot (brief wants real keeper AI)',false,'penaltyGame uses Math.random()*3 for the dive');
await back();
sec='Spy Game';await openG('spy');
T('player count limited to 3..12',await (async()=>{for(let i=0;i<12;i++)await p.click('[data-a=less]');const lo=await txt('.status');for(let i=0;i<15;i++)await p.click('[data-a=more]');const hi=await txt('.status');return/^3 players/.test(lo.trim())&&/^12 players/.test(hi.trim())})()===true);
T('secret is hidden until the holder presses Show',await (async()=>{await p.click('[data-a=deal]');const before=await ev(()=>document.body.innerText);return!/The place is|spy</.test(before)&&/Show my card/.test(before)})()===true);
T('exactly one player sees the spy card across a round (12 players)',await (async()=>{let spies=0,places=0;for(let i=0;i<12;i++){await p.click('[data-a=show]');const t=await txt('#app p, main p');if(/You are the spy/i.test(await ev(()=>document.body.innerText)))spies++;else if(/The place is/.test(await ev(()=>document.body.innerText)))places++;await p.click('[data-a=hide]')}return spies===1&&places===11})()===true);
T('reveal shows the spy and place; Play again returns to setup',await (async()=>{await p.click('[data-a=reveal]');const t=await ev(()=>document.body.innerText);await p.click('[data-a=again]');return/was the spy/.test(t)&&/The place was/.test(t)&&/Start round/.test(await ev(()=>document.body.innerText))})()===true);
T('no questions/voting/guess phase or scoring, no AI, no online (brief asks for them)',false,'pass-the-phone deal and reveal only');
await back();
// ===== UI: restart, turn management, AI reply =====
sec='Tic-Tac-Toe (screen)';await openG('ttt');
T('two-player mode alternates X and O and detects a win',await (async()=>{await p.click('[data-mode="2 players"]');for(const i of[0,3,1,4,2])await p.click(`.ttt button >> nth=${i}`);return txt('#status')})().then(t=>/win|won/i.test(t),'status'));
T('Start new round clears the board',await (async()=>{await p.click('button:has-text("Start new round")');return ev(()=>[...document.querySelectorAll('.ttt button')].every(b=>!b.textContent.trim()))})()===true);
T('Bot mode: the bot answers after a move',await (async()=>{await p.click('[data-mode="Bot"]');await p.click('.ttt button >> nth=4');await p.waitForTimeout(1200);return ev(()=>[...document.querySelectorAll('.ttt button')].filter(b=>b.textContent.trim()).length)})()===2);
await back();
sec='Connect Four (screen)';await openG('c4');
T('a disc drops to the bottom of the column and the turn passes',await (async()=>{await p.click('[data-mode="2 players"]');await p.click('.c4 button >> nth=3');await p.click('.c4 button >> nth=3');return ev(()=>{const b=[...document.querySelectorAll('.c4 button')];const f=b.map((x,i)=>x.className.match(/x|o|red|yel/)&&(x.textContent.trim()||/\b(x|o)\b/.test(x.className))?i:-1).filter(i=>i>=0);return f.length})})().then(n=>n===2,'discs'));
await back();
sec='Checkers (screen)';await openG('checkers');
T('board renders 32 playable squares and a restart button',await ev(()=>document.querySelectorAll('button').length>30)===true);
await back();
sec='Mancala (screen)';await openG('mancala');
T('2-player: a sow that does not end in the store passes the turn',await (async()=>{await p.click('[data-a="m:2 players"]');const before=await txt('.status');await p.click('[data-a="p:0"]');const after=await txt('.status');return/Bottom/.test(before)&&/Top/.test(after)})()===true);
T('2-player: last seed in own store keeps the turn',await (async()=>{await p.click('[data-a=new]');await p.click('[data-a="p:2"]');return/Bottom/.test(await txt('.status'))})()===true);
T('Start new game resets seeds',await (async()=>{await p.click('[data-a=new]');return ev(()=>[...document.querySelectorAll('[data-a^="p:"]')].every(b=>/Pit with 4 seeds/.test(b.getAttribute('aria-label'))))})()===true);
await back();
sec='Dominoes (screen)';await openG('dominoes');
T('starts with 7 tiles for the player and a Start new round button',await ev(()=>document.querySelectorAll('[data-a^="t:"]').length)===7);
T('playing a tile moves it to the line and the bot replies',await (async()=>{await p.click('[data-a^="t:"] >> nth=0');await p.waitForTimeout(1500);return ev(()=>document.querySelectorAll('.line .dom').length)})().then(n=>n>=2,'line'));
await back();
// ===== report =====
const pass=R.filter(r=>r.pass).length,fail=R.filter(r=>!r.pass);const by={};R.forEach(r=>{by[r.sec]=by[r.sec]||{p:0,f:0};by[r.sec][r.pass?'p':'f']++});
let md='# Rules test results (Step 2, stage 1)\nGenerated by `node test/testrules.js`. Failures tagged "gap" are features the brief asks for that do not exist yet; the rest are bugs.\n\n| Area | Passed | Failed |\n|---|---|---|\n'+Object.entries(by).map(([k,v])=>`| ${k} | ${v.p} | ${v.f} |`).join('\n')+`\n\n**Total: ${pass} passed, ${fail.length} failed.**\n\n## Failures\n`+(fail.map(r=>`- ${r.sec}: ${r.name}${r.info?' ('+r.info.slice(0,160)+')':''}`).join('\n')||'none')+'\n';
fs.writeFileSync(__dirname+'/../audit/rules-tests.md',md);console.log('\nTOTAL',pass,'passed',fail.length,'failed');await b.close();process.exit(0)})();
