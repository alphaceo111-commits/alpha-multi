/*WALLET, MARKETPLACE, REWARDS, RANKS, EVENTS, VIP, ADMIN (backend: supabase/migrations 005-008, edge function "shop")*/
const WAL={w:null,vip:null,st:{sales_open:false,role:null},products:[],cat:[],cos:{},daily:null,missions:[],ach:[],mvip:null,lbKind:'weekly',lb:null,events:[],board:{},tab:'shop',filter:'all',order:null,timer:null,tx:[],orders:[],admin:null,adminOrders:[],econ:null,aItems:[],aEvents:null,aRules:[],aAudit:[],aUser:null,aTab:'overview',msg:'',prev:null,busy:false};
const wesc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wnum=n=>Number(n||0).toLocaleString('en-US'),wusd=c=>'$'+(c/100).toFixed(2);
const COIN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 16l4-8 4 8M9.6 13h4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TIERS={bronze:['Bronze',['VIP badge on your player card','Bronze avatar frame','Exclusive styles: Mohawk, Racer suit, Hi-tops','Every month: 250 coins and the Ember frame']],
 silver:['Silver',['Everything in Bronze','Silver avatar frame','Exclusive styles: Wings, Armor top, Armor legs','Aurora app theme and Pro quick-chat phrases','Every month: 600 coins and the Lime theme']],
 gold:['Gold',['Everything in Silver','Animated Gold avatar frame','Exclusive collection: Crown and Royal robe','Royal app theme and Royal quick-chat phrases','Every month: 1,500 coins and the Flare frame']]};
const KINDS=[['all','All'],['part','Character'],['frame','Frames'],['theme','Themes'],['emote','Phrases']];
const call=(n,b)=>rpc(n,b);
const wTrim=x=>String(x==null?'':x).trim();
function walToast(m){let t=document.getElementById('wtoast');if(!t){t=document.createElement('div');t.id='wtoast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;t.className='on';clearTimeout(walToast.t);walToast.t=setTimeout(()=>t.className='',2600)}
// ---------- loading ----------
async function walLoad(){if(typeof amSession==='undefined'||!amSession)return;
 try{const[w,v,s,c,d]=await Promise.all([call('my_wallet'),call('vip_status'),call('shop_status'),call('my_cosmetics'),call('daily_status')]);WAL.w=w;WAL.vip=v;WAL.st=s;WAL.cos=c||{};WAL.daily=d;walApply();walPill()}catch(e){}}
async function walFix(){try{const c=await call('fix_character');if(c&&amUser&&JSON.stringify(c)!==JSON.stringify(amUser.character)){const rows=await amAuthed('/rest/v1/profiles?select=*&id=eq.'+amSession.id);if(rows[0]){amShow(rows[0]);amMakePortrait()}}}catch(e){}}
async function walCatalog(){try{const[p,c]=await Promise.all([amAuthed('/rest/v1/products?select=*&order=sort.asc'),call('catalog')]);WAL.products=p;WAL.cat=c}catch(e){}}
const needTab={shop:walCatalog,items:walCatalog,rewards:async()=>{try{[WAL.missions,WAL.ach,WAL.mvip]=await Promise.all([call('missions'),call('achievements'),call('vip_monthly_status')])}catch(e){}},
 ranks:async()=>{try{WAL.lb=await call('leaderboard',{p_kind:WAL.lbKind,p_limit:30})}catch(e){}},
 events:async()=>{try{WAL.events=await call('events_list')}catch(e){}},vip:async()=>{await walCatalog();try{WAL.mvip=await call('vip_monthly_status')}catch(e){}},
 history:async()=>{try{[WAL.tx,WAL.orders]=await Promise.all([amAuthed('/rest/v1/coin_transactions?select=*&order=created_at.desc&limit=40'),amAuthed('/rest/v1/orders?select=*&order=created_at.desc&limit=20')])}catch(e){}},
 coins:walCatalog,admin:walAdminLoad};
async function walAdminLoad(){const t=WAL.aTab,r=WAL.st.role;try{await walCatalog();
 if(t==='overview'){[WAL.admin,WAL.adminOrders,WAL.econ]=await Promise.all([call('admin_overview'),call('admin_orders'),call('admin_economy')])}
 else if(t==='catalog')WAL.aItems=await call('admin_items');else if(t==='events')WAL.aEvents=await call('admin_events');
 else if(t==='rules')WAL.aRules=await call('admin_rules');else if(t==='audit')WAL.aAudit=await call('admin_audit',{p_limit:50})}catch(e){WAL.msg='Could not load: '+((e&&e.message)||'error')}}
async function walOpen(tab){WAL.tab=tab||WAL.tab||'shop';WAL.order=null;WAL.prev=null;WAL.msg='';walPaint();await walLoad();walPaint();await walTabLoad();walPaint()}
async function walTabLoad(){const f=needTab[WAL.tab];if(f)await f()}
// ---------- cosmetics applied everywhere ----------
function walApply(){const r=document.documentElement.style,th=WAL.cos&&WAL.cos.theme;
 if(th&&th.data){r.setProperty('--accent',th.data.accent);r.setProperty('--accent2',th.data.accent2);r.setProperty('--win',th.data.accent)}else{r.removeProperty('--accent');r.removeProperty('--accent2');r.removeProperty('--win')}}
const frameStyle=id=>{const i=WAL.cat.find(x=>x.id===id);return i&&i.data&&i.data.style||({frame_neon:'neon',frame_flame:'flame',frame_bronze:'bronze',frame_silver:'silver',frame_gold:'gold',frame_ember:'flame',frame_flare:'gold'})[id]||''};
function walFrames(){const fr=WAL.cos&&WAL.cos.frame?frameStyle(WAL.cos.frame):'';for(const e of document.querySelectorAll('.hex.am-face'))if((e.dataset.fr||'')!==fr){if(fr)e.dataset.fr=fr;else delete e.dataset.fr}}
// player cards show the other player's frame and VIP badge
async function walCard(){const e=document.getElementById('pcard');if(!e)return;const f=e.querySelector('.soc-card .face.big');if(!f||f.dataset.cosdone===e.dataset.id)return;f.dataset.cosdone=e.dataset.id||'x';
 try{const r=await call('public_cosmetics',{p_ids:[e.dataset.id]}),c=r&&r[0];if(!c)return;const st=c.frame?frameStyle(c.frame):'';if(st)f.dataset.fr=st;
  if(c.tier&&!e.querySelector('.vipbadge')){const h=e.querySelector('.soc-card h1');if(h)h.insertAdjacentHTML('afterend',`<span class="vipbadge ${c.tier}">${TIERS[c.tier][0]} VIP</span>`)}}catch(x){}}
function walPill(){const app=document.getElementById('app');if(!app)return;let p=document.getElementById('coinpill');
 if(!(typeof view!=='undefined'&&(view==='home'||view==='profile'))||!WAL.w){if(p)p.remove();return}
 if(!p){p=document.createElement('button');p.id='coinpill';p.className='coinpill';p.dataset.shop='1';p.setAttribute('aria-label','Open wallet and shop');document.body.append(p)}
 const h=`${COIN}<b>${wnum(WAL.w.balance)}</b>${WAL.vip&&WAL.vip.active?`<i class="vipdot ${WAL.vip.tier}"></i>`:''}${WAL.daily&&WAL.daily.can_claim?'<i class="gift" title="Daily reward ready"></i>':''}`;if(p.innerHTML!==h)p.innerHTML=h}
function walSheet(){let e=document.getElementById('shop');if(!e){e=document.createElement('div');e.id='shop';e.className='soc-sheet shop';document.body.append(e)}return e}
// ---------- item pictures ----------
function walPic(i){const big=arguments[1];
 if(i.kind==='part'){try{const c=Object.assign({},amUser&&amUser.character||{}),cat=AM_CAT.find(x=>x.id===i.slot);c[i.slot]=i.value;const it=cat.items[i.value];return `<img class="ipic" alt="" src="${amShot(c,cat.shot||'head',it&&it[2]==='back'?3.14:.35)}">`}catch(e){return '<span class="ipic"></span>'}}
 if(i.kind==='frame')return `<span class="ipic fr-demo"><span class="hex am-face" data-fr="${wesc(i.data.style)}">${amPortrait?`<img src="${amPortrait}" alt="">`:''}</span></span>`;
 if(i.kind==='theme')return `<span class="ipic th-demo" style="background:linear-gradient(135deg,${wesc(i.data.accent)},${wesc(i.data.accent2)})"></span>`;
 return `<span class="ipic em-demo">${(i.data.phrases||[]).slice(0,big?5:2).map(p=>`<i>${wesc(p)}</i>`).join('')}</span>`}
const priceTxt=i=>i.price?`${COIN}${wnum(i.price)}`:i.vip_tier?`VIP ${TIERS[i.vip_tier][0]}`:'Reward';
function walItemBtn(i){const t=WAL.vip&&WAL.vip.active?WAL.vip.tier:null,rank=x=>({bronze:1,silver:2,gold:3})[x]||0;
 if(i.equipped)return `<button data-wal="unequip" data-item="${i.id}">Unequip</button>`;
 if(i.usable)return `<button class="play" data-wal="equip" data-item="${i.id}">Equip</button>`;
 if(i.price&&(!i.vip_tier||rank(t)>=rank(i.vip_tier)))return `<button class="play" data-wal="buy" data-item="${i.id}" ${(WAL.w&&WAL.w.balance<i.price)?'class="poor"':''}>Buy</button>`;
 if(i.vip_tier)return `<button data-wtab="vip">Needs ${TIERS[i.vip_tier][0]} VIP</button>`;return ''}
function walCard2(i){return `<div class="icard r-${i.rarity}"><button class="iprev" data-wal="preview" data-item="${i.id}" aria-label="Preview ${wesc(i.name)}">${walPic(i)}</button><b>${wesc(i.name)}</b><small>${i.owned?'Owned':priceTxt(i)}</small>${walItemBtn(i)}</div>`}
// ---------- tabs ----------
function walBuyTabs(){return `<div class="packs">${WAL.products.filter(p=>p.kind==='coins').map(p=>`<button class="pack" data-buy="${p.id}"><span class="pk-c">${COIN}${wnum(p.coins)}</span><span class="pk-p">${wusd(p.price_usd_cents)}</span></button>`).join('')}</div>`}
function walVipCard(t){const [name,perks]=TIERS[t],p=WAL.products.find(x=>x.tier===t),cur=WAL.vip&&WAL.vip.active&&WAL.vip.tier===t;
 return `<div class="vip ${t}"><div class="vip-h"><b>${name}</b><span>${p?wusd(p.price_usd_cents)+' / 30 days':''}</span></div><ul>${perks.map(x=>`<li>${wesc(x)}</li>`).join('')}</ul>${cur?`<p class="sys">Active until ${new Date(WAL.vip.ends_at).toLocaleDateString()}</p>`:''}<button class="play" data-buy="${p?p.id:''}" ${p?'':'disabled'}>${cur?'Add 30 days':'Get '+name}</button></div>`}
function walOrderHtml(o){const left=Math.max(0,Math.round((new Date(o.expires_at)-Date.now())/1000));
 if(o.status==='paid')return `<div class="pay ok"><h2>Payment received</h2><p>${wesc((WAL.products.find(p=>p.id===o.product_id)||{}).name||o.product_id)} added to your account.</p><button class="play" data-wal="close-order">Done</button></div>`;
 if(o.status==='expired'||left===0&&o.status==='pending')return `<div class="pay"><h2>Order expired</h2><p>Start again to get a fresh price.</p><button data-wal="close-order">Back</button></div>`;
 return `<div class="pay"><h2>Pay with TON</h2><p class="pay-a">${o.amount_ton.toFixed(4)} TON <small>${wusd(o.usd_cents)}</small></p>
 <a class="play" href="${wesc(o.link)}" data-wal="open">Open Tonkeeper</a>
 <p class="sys">Or send exactly that amount in TON to this address, and put this code in the comment. Without the code we cannot match your payment.</p>
 <div class="pay-f"><small>Address</small><code>${wesc(o.treasury)}</code><button data-copy="${wesc(o.treasury)}">Copy</button></div>
 <div class="pay-f"><small>Code (comment)</small><code>${wesc(o.memo)}</code><button data-copy="${wesc(o.memo)}">Copy</button></div>
 <p class="sys" role="status">Waiting for the payment to appear on the TON network… ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} left</p><button data-wal="close-order">Cancel</button></div>`}
const notice=()=>!WAL.st.sales_open&&!WAL.st.role?'<p class="sys notice-s">Buying coins opens soon. Until then you earn coins by playing, and you can spend them in the Shop.</p>':!WAL.st.sales_open?'<p class="sys notice-s">Coin sales are closed to players. You can still test with your owner account.</p>':'';
function walPreview(){const i=WAL.cat.find(x=>x.id===WAL.prev);if(!i)return '';
 const turn=i.kind==='part'?`<button data-wal="turn" data-item="${i.id}">Turn</button>`:'';
 return `<div class="prev" role="dialog" aria-label="Preview"><div class="prev-in"><div class="prev-pic">${walPic(i,1)}</div><h2>${wesc(i.name)}</h2><p class="sys">${wesc(i.descr)}</p><p class="rar r-${i.rarity}">${i.rarity}${i.vip_tier?' · VIP '+TIERS[i.vip_tier][0]:''}</p><div class="prev-b">${walItemBtn(i)}<button data-wal="closeprev">Close</button></div></div></div>`}
function walBody(){const t=WAL.tab;let b='';
 if(WAL.order)return walOrderHtml(WAL.order);
 if(t==='shop'){const list=WAL.cat.filter(i=>WAL.filter==='all'||i.kind===WAL.filter);
  b=`<div class="chips">${KINDS.map(([k,n])=>`<button data-wal="filter" data-k="${k}" class="${WAL.filter===k?'on':''}">${n}</button>`).join('')}</div>${list.length?`<div class="igrid">${list.map(walCard2).join('')}</div>`:'<p class="soc-empty">Loading the shop…</p>'}<p class="sys">Everything here is cosmetic. Nothing in the shop changes how a match is won.</p>`+walPreview()}
 else if(t==='items'){const own=WAL.cat.filter(i=>i.usable);b=own.length?`<div class="igrid">${own.map(walCard2).join('')}</div>`:'<p class="soc-empty">You have no items yet. Earn coins by playing and visit the Shop.</p>';b+=walPreview()}
 else if(t==='rewards')b=walRewards();else if(t==='ranks')b=walRanks();else if(t==='events')b=walEvents();
 else if(t==='vip')b=`${notice()}${walMonthly()}<div class="vips">${['bronze','silver','gold'].map(walVipCard).join('')}</div><p class="sys">VIP never gives a competitive advantage. There are no ads in the app today, so ad-free is not something you would notice yet. Each purchase adds 30 days and does not renew by itself. When VIP ends you keep monthly reward items, and VIP-only items go back to locked.</p>`;
 else if(t==='coins')b=`${notice()}${walBuyTabs()}<p class="sys">Coins can't be withdrawn or sent to other players, and they never give an advantage in a match. Payments are in TON and are confirmed on the TON network by our server.</p>`;
 else if(t==='history')b=`<h3>Coins</h3><ul class="hist">${WAL.tx.map(x=>`<li><span>${wesc(x.source.replace('reward:','Reward: ').replace(/_/g,' '))}<small>${new Date(x.created_at).toLocaleString()}</small></span><b class="${x.coins>0?'plus':'minus'}">${x.coins>0?'+':''}${wnum(x.coins)}</b></li>`).join('')||'<li class="soc-empty">No coin activity yet.</li>'}</ul><h3>Purchases</h3><ul class="hist">${WAL.orders.map(o=>`<li><span>${wesc((WAL.products.find(p=>p.id===o.product_id)||{}).name||o.product_id)}<small>${new Date(o.created_at).toLocaleString()}</small></span><b>${wesc(o.status)}</b></li>`).join('')||'<li class="soc-empty">No purchases yet.</li>'}</ul>`;
 else if(t==='admin')b=walAdminHtml();
 return b}
function walMonthly(){const m=WAL.mvip;if(!m||!m.active)return '';return `<div class="gcard"><b>Monthly ${TIERS[m.tier][0]} reward</b><p class="sys">${wnum(m.coins)} coins${m.item?' and the '+wesc(m.item):''}</p>${m.claimed?'<p class="sys">Claimed for this pass.</p>':'<button class="play" data-wal="vipmonth">Claim</button>'}</div>`}
function walRewards(){const d=WAL.daily,bar=(p,t)=>`<span class="bar"><i style="width:${Math.min(100,p/t*100)}%"></i></span>`;
 const dayHtml=d?`<div class="gcard"><b>Daily reward</b><p class="sys">${d.can_claim?`Claim ${d.next_coins} coins today. Streak: ${d.streak} ${d.streak===1?'day':'days'}. A longer streak pays more, up to 80 coins a day.`:`Claimed today (${d.claimed_coins} coins). Streak: ${d.streak} ${d.streak===1?'day':'days'}. Come back after midnight UTC.`}</p>${d.can_claim?'<button class="play" data-wal="daily">Claim daily reward</button>':''}</div>`:'';
 return dayHtml+walMonthly()+`<h3>Today's missions</h3><ul class="hist">${WAL.missions.map(m=>`<li><span>${wesc(m.title)}<small>${m.progress}/${m.target} · ${m.coins} coins</small>${bar(m.progress,m.target)}</span>${m.claimed?'<b>Done</b>':m.progress>=m.target?`<button class="play" data-wal="mission" data-id="${m.id}">Claim</button>`:'<b class="sys">In progress</b>'}</li>`).join('')||'<li class="soc-empty">Loading…</li>'}</ul>
 <h3>Achievements</h3><ul class="hist">${WAL.ach.map(a=>`<li><span>${wesc(a.title)}<small>${wesc(a.descr)} · ${a.coins} coins${a.item?' and '+wesc(a.item):''} · ${a.progress}/${a.target}</small>${bar(a.progress,a.target)}</span>${a.claimed?'<b>Done</b>':a.progress>=a.target?`<button class="play" data-wal="ach" data-id="${a.id}">Claim</button>`:''}</li>`).join('')||'<li class="soc-empty">Loading…</li>'}</ul><p class="sys">Matches count when a game reports its result. Missions reset each day at midnight UTC. Reward amounts have daily limits set by the server.</p>`}
function walRanks(){const l=WAL.lb,k=WAL.lbKind;return `<div class="chips"><button data-wal="lb" data-k="weekly" class="${k==='weekly'?'on':''}">Wins this week</button><button data-wal="lb" data-k="xp" class="${k==='xp'?'on':''}">Total XP</button></div>
 ${l?`<ul class="hist lb">${l.rows.map(r=>`<li data-id="${r.id}" class="${r.id===(amSession&&amSession.id)?'me':''}"><b class="rk">${r.rank}</b><span class="face" data-ch="${wesc(JSON.stringify(r.character||{}))}"></span><span class="nm">${wesc(r.display_name)}<small>@${wesc(r.username)}</small></span><b>${wnum(r.value)}${k==='weekly'?' wins':' XP'}</b></li>`).join('')||'<li class="soc-empty">No results yet. Win a match to get on the board.</li>'}</ul>${l.me?`<p class="sys">Your rank: ${l.me.rank} (${wnum(l.me.value)})</p>`:'<p class="sys">You are not ranked yet.</p>'}`:'<p class="soc-empty">Loading…</p>'}
 <p class="sys">Ranks use results reported by the games. They are checked for speed and daily limits, but they are not a tournament record.</p>`}
function walEvents(){const ev=WAL.events;if(!ev.length)return '<p class="soc-empty">No events are running right now.</p>';
 return ev.map(e=>`<div class="gcard ev"><b>${wesc(e.title)}</b>${e.sponsor?`<small class="spons">Sponsored by ${/^https:\/\//.test(e.sponsor.url||'')?`<a href="${wesc(e.sponsor.url)}" target="_blank" rel="noopener noreferrer">${wesc(e.sponsor.name)}</a>`:wesc(e.sponsor.name)}</small>`:''}<p class="sys">${wesc(e.descr)}</p>
  <p class="sys">${e.game?'Game: '+wesc(e.game)+' · ':'Any game · '}Ends ${new Date(e.ends_at).toLocaleString()} · ${e.players}/${e.max_players} players</p><p class="sys">Prize: ${wnum(e.prize_coins)} coins (top 3 share 50/30/20)${e.prize_item?' and the '+wesc(e.prize_item)+' for 1st place':''}. Free to enter. A win scores 3 points, a finished match 1.</p>
  ${e.status==='finished'?`<p class="sys">Finished.${e.my_rank?' Your rank: '+e.my_rank:''}</p>`:e.joined?`<p class="sys">You are in. Your score: ${e.my_score||0}</p>`:`<button class="play" data-wal="join" data-id="${e.id}">Join</button>`}
  <button data-wal="board" data-id="${e.id}">Leaderboard</button>${WAL.board[e.id]?`<ul class="hist">${WAL.board[e.id].map(r=>`<li><b class="rk">${r.rank}</b><span class="nm">${wesc(r.display_name)}<small>@${wesc(r.username)}</small></span><b>${r.score}</b></li>`).join('')||'<li class="soc-empty">No scores yet.</li>'}</ul>`:''}</div>`).join('')}
// ---------- admin ----------
function walAdminHtml(){const r=WAL.st.role,own=r==='owner',tabs=[['overview','Overview'],['catalog','Catalog'],['events','Events'],['users','Users']].concat(own||r==='finance'?[['rules','Rules'],['audit','Audit']]:[]);
 let b=`<div class="chips">${tabs.map(([k,n])=>`<button data-wal="atab" data-k="${k}" class="${WAL.aTab===k?'on':''}">${n}</button>`).join('')}</div><p class="sys">Your role: ${wesc(r)}. The server decides what each role may do.</p>`,t=WAL.aTab;
 if(t==='overview'){const a=WAL.admin,e=WAL.econ;b+=!a?'<p class="soc-empty">Loading…</p>':`<div class="kpis">${[['Gross',wusd(a.gross_usd_cents)],['Coin sales',wusd(a.coin_sales_usd_cents)],['VIP sales',wusd(a.vip_sales_usd_cents)],['Paid orders',a.orders_paid],['Pending',a.orders_pending],['Refunded',a.orders_refunded],['Coins earned',wnum(a.coins_earned)],['Coins bought',wnum(a.coins_purchased)],['Coins spent',wnum(a.coins_spent)],['Coins held',wnum(a.coins_outstanding)],['Active VIP',a.vip_active]].concat(e?[['Players',e.players],['Items bought',e.items_bought],['Spent on items',wnum(e.coins_spent_on_items)],['Daily claims today',e.daily_claims_today],['Matches today',e.matches_today],['Live events',e.events_live]]:[]).map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
  ${own?`<button data-wal="sales" class="${WAL.st.sales_open?'on':''}">${WAL.st.sales_open?'Coin sales are open. Tap to close':'Coin sales are closed. Tap to open'}</button>`:''}<h3>Recent orders</h3><ul class="hist">${WAL.adminOrders.map(o=>`<li><span>${wesc(o.username||'?')} · ${wesc((WAL.products.find(p=>p.id===o.product_id)||{}).name||o.product_id)}<small>${new Date(o.created_at).toLocaleString()} · ${wesc(o.status)}</small></span>${o.status==='paid'&&['owner','finance'].includes(r)?`<button data-refund="${o.id}">Refund</button>`:`<b>${wusd(o.usd_cents)}</b>`}</li>`).join('')||'<li class="soc-empty">No orders yet.</li>'}</ul>`}
 else if(t==='catalog'){b+=`<ul class="hist">${WAL.aItems.map(i=>`<li class="ai"><span>${wesc(i.name)}<small>${i.kind} · ${i.rarity}${i.vip_tier?' · VIP '+i.vip_tier+(i.included?' included':''):''} · ${i.owners} owners, ${i.sold} bought</small></span>${own?`<span class="ae"><input aria-label="Price in coins" inputmode="numeric" id="ap-${i.id}" value="${i.price_coins==null?'':i.price_coins}" placeholder="no price"><label><input type="checkbox" id="aa-${i.id}" ${i.active?'checked':''}> listed</label><button data-wal="saveitem" data-id="${i.id}">Save</button></span>`:`<b>${i.price_coins||'-'}</b>`}</li>`).join('')}</ul>`}
 else if(t==='events'){const a=WAL.aEvents;b+=!a?'<p class="soc-empty">Loading…</p>':`<h3>New sponsor</h3><div class="aform"><input id="sp-name" placeholder="Sponsor name"><input id="sp-url" placeholder="https://website (optional)"><button data-wal="addsponsor">Save sponsor</button></div>
  <h3>New event</h3><div class="aform"><input id="ev-title" placeholder="Title"><input id="ev-descr" placeholder="Description"><select id="ev-kind"><option value="tournament">Tournament</option><option value="sponsored">Sponsored</option></select><select id="ev-sp"><option value="">No sponsor</option>${a.sponsors.map(s=>`<option value="${s.id}">${wesc(s.name)}</option>`).join('')}</select><input id="ev-game" placeholder="Game key (chess, ludo, pool, mafia, arena) or empty for any"><label>Starts<input id="ev-start" type="datetime-local"></label><label>Ends<input id="ev-end" type="datetime-local"></label><input id="ev-coins" inputmode="numeric" placeholder="Prize coins"><select id="ev-item"><option value="">No prize item</option>${WAL.cat.map(i=>`<option value="${i.id}">${wesc(i.name)}</option>`).join('')}</select><input id="ev-max" inputmode="numeric" placeholder="Max players (default 100)"><label><input type="checkbox" id="ev-live" checked> Open it now</label><button class="play" data-wal="addevent">Create event</button></div>
  <h3>Events</h3><ul class="hist">${a.events.map(e=>`<li><span>${wesc(e.title)}<small>${wesc(e.status)} · ${e.players} players · ${wnum(e.prize_coins)} coins${e.sponsor?' · '+wesc(e.sponsor):''} · ends ${new Date(e.ends_at).toLocaleString()}</small></span>${['live','draft'].includes(e.status)?`<span class="ae"><button data-wal="finish" data-id="${e.id}">${'Finish and pay'}</button><button data-wal="cancelev" data-id="${e.id}">Cancel</button></span>`:''}</li>`).join('')||'<li class="soc-empty">No events yet.</li>'}</ul>`}
 else if(t==='users'){b+=`<div class="aform"><input id="au-name" placeholder="Username"><button data-wal="finduser">Find player</button></div>${WAL.aUser?`<div class="gcard"><b>${wesc(WAL.aUser.display_name)} @${wesc(WAL.aUser.username)}</b><p class="sys">Level ${WAL.aUser.level} · ${wnum(WAL.aUser.balance)} coins · ${WAL.aUser.items} items · VIP: ${wesc(WAL.aUser.tier||'none')}</p>${own?`<div class="aform"><input id="au-coins" inputmode="numeric" placeholder="Coins to give"><input id="au-note" placeholder="Reason (required)"><button data-wal="grantcoins">Give coins</button><select id="au-tier"><option>bronze</option><option>silver</option><option>gold</option></select><input id="au-days" inputmode="numeric" placeholder="VIP days"><button data-wal="grantvip">Give VIP</button><button data-wal="revokevip">End their VIP</button></div>`:''}</div>`:''}`}
 else if(t==='rules'){b+=`<ul class="hist">${WAL.aRules.map(x=>`<li class="ai"><span>${wesc(x.key.replace(/_/g,' '))}<small>coins per claim, claims per day</small></span>${own&&x.key!=='rewarded_ad'?`<span class="ae"><input aria-label="Coins" inputmode="numeric" id="rc-${x.key}" value="${x.coins}"><input aria-label="Daily limit" inputmode="numeric" id="rl-${x.key}" value="${x.daily_limit}"><label><input type="checkbox" id="ra-${x.key}" ${x.active?'checked':''}> on</label><button data-wal="saverule" data-id="${x.key}">Save</button></span>`:`<b>${x.coins} / ${x.daily_limit}</b>`}</li>`).join('')}</ul>`}
 else if(t==='audit'){b+=`<ul class="hist">${WAL.aAudit.map(x=>`<li><span>${wesc(x.action)}<small>${new Date(x.at).toLocaleString()} · ${wesc(JSON.stringify(x.detail)).slice(0,120)}</small></span></li>`).join('')||'<li class="soc-empty">Nothing yet.</li>'}</ul>`}
 return b}
function walPaint(){const e=walSheet(),w=WAL.w||{balance:0,earned:0,purchased:0},v=WAL.vip;
 const tabs=[['shop','Shop'],['items','Items'],['rewards','Rewards'],['ranks','Ranks'],['events','Events'],['vip','VIP'],['coins','Coins'],['history','History']].concat(WAL.st.role?[['admin','Admin']]:[]);
 const keep=e.querySelector('.shop-body')?.scrollTop||0,tk=e.querySelector('.tabs3')?.scrollLeft||0;
 e.innerHTML=`<header><button data-sheet="close">Back</button><b>Wallet</b><span></span></header>
 <div class="bal"><div class="bal-n">${COIN}<b>${wnum(w.balance)}</b></div><div class="bal-s"><span>Earned ${wnum(w.earned)}</span><span>Bought ${wnum(w.purchased)}</span></div>${v&&v.active?`<div class="bal-v ${v.tier}">${wesc(TIERS[v.tier][0])} VIP until ${new Date(v.ends_at).toLocaleDateString()}</div>`:''}</div>
 <div class="tabs3" role="tablist">${tabs.map(([k,n])=>`<button role="tab" data-wtab="${k}" class="${WAL.tab===k?'on':''}" aria-selected="${WAL.tab===k}">${n}</button>`).join('')}</div>
 ${WAL.msg?`<p class="sys warn" role="alert">${wesc(WAL.msg)}</p>`:''}<div class="shop-body">${walBody()}</div>`;
 e.querySelector('.shop-body').scrollTop=keep;e.querySelector('.tabs3').scrollLeft=tk;
 if(WAL.tab==='ranks'&&typeof socFaces==='function')try{socFaces(e)}catch(x){}}
// ---------- actions ----------
async function walBuy(id){if(!id)return;WAL.msg='';try{const o=await amAuthed('/functions/v1/shop',{method:'POST',body:{action:'create',product:id}});WAL.order=o;walPaint();walWatch()}catch(e){WAL.msg=(e&&e.message)||'Could not start the payment.';walPaint()}}
function walWatch(){clearInterval(WAL.timer);let n=0;WAL.timer=setInterval(async()=>{const o=WAL.order;if(!o||!document.getElementById('shop')){clearInterval(WAL.timer);return}
 if(o.status==='paid'||new Date(o.expires_at)<Date.now()){if(o.status!=='paid')walPaint();clearInterval(WAL.timer);return}
 if(++n%3===0||n===1)try{const r=await amAuthed('/functions/v1/shop',{method:'POST',body:{action:'check',order:o.order_id}});WAL.order=r;if(r.status==='paid'){clearInterval(WAL.timer);try{sfx&&sfx('win');confetti&&confetti()}catch(e){}walLoad().then(walPaint)}}catch(e){}
 walPaint()},2000)}
async function walSaveCharacter(slot,val){const c=Object.assign({},amUser.character);c[slot]=val;const rows=await amAuthed('/rest/v1/profiles?id=eq.'+amSession.id,{method:'PATCH',body:{character:c},headers:{Prefer:'return=representation'}});if(rows[0]){amShow(rows[0]);amMakePortrait()}}
async function walRun(f,ok){if(WAL.busy)return;WAL.busy=true;WAL.msg='';try{const r=await f();if(ok)walToast(typeof ok==='function'?ok(r):ok)}catch(e){WAL.msg=(e&&e.message)||'Something went wrong.'}WAL.busy=false;await walLoad();await walTabLoad();walPaint()}
const itemOf=id=>WAL.cat.find(x=>x.id===id);
const aval=id=>{const e=document.getElementById(id);return e?wTrim(e.value):''},achk=id=>{const e=document.getElementById(id);return !!(e&&e.checked)},iso=v=>v?new Date(v).toISOString():null;
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-shop],[data-buy],[data-wtab],[data-wal],[data-refund],[data-copy],#shop .lb li[data-id]');if(!t)return;
 if(t.dataset.shop){walOpen('shop');return}
 if(!document.getElementById('shop'))return;
 if(t.matches('.lb li')){socOpen(t.dataset.id);return}
 const d=t.dataset,a=d.wal;
 if(d.wtab){WAL.tab=d.wtab;WAL.order=null;WAL.prev=null;WAL.msg='';walPaint();await walTabLoad();walPaint()}
 else if(d.buy)walBuy(d.buy);
 else if(d.copy){try{await navigator.clipboard.writeText(d.copy);t.textContent='Copied'}catch(x){t.textContent='Select and copy'}}
 else if(d.refund){if(d.sure!==d.refund){t.dataset.sure=d.refund;t.textContent='Tap again to refund';return}
  walRun(()=>rpc('admin_refund',{p_order:d.refund,p_note:'refunded from the app'}),r=>'Refund: '+r)}
 else if(a==='close-order'){WAL.order=null;clearInterval(WAL.timer);walLoad().then(walPaint)}
 else if(a==='sales')walRun(()=>call('admin_set_sales',{p_open:!WAL.st.sales_open}),'Saved')
 else if(a==='filter'){WAL.filter=d.k;walPaint()}
 else if(a==='preview'){WAL.prev=d.item;walPaint()}else if(a==='closeprev'){WAL.prev=null;walPaint()}
 else if(a==='buy'){const i=itemOf(d.item);walRun(()=>call('buy_item',{p_item:d.item}),'Bought '+(i?i.name:'item'))}
 else if(a==='equip'||a==='unequip'){const i=itemOf(d.item);if(!i)return;
  walRun(async()=>{if(i.kind==='part')await walSaveCharacter(i.slot,a==='equip'?i.value:(amDefault()[i.slot]||0));else{WAL.cos=await call('equip_item',{p_slot:i.kind,p_item:a==='equip'?i.id:null});walApply()}await walCatalog()},a==='equip'?'Equipped':'Removed')}
 else if(a==='daily')walRun(()=>call('claim_daily'),r=>r.granted?`+${r.coins} coins, streak ${r.streak}`:r.reason)
 else if(a==='vipmonth')walRun(()=>call('claim_vip_monthly'),r=>r.granted?`+${r.coins} coins and your monthly item`:r.reason)
 else if(a==='mission')walRun(()=>call('claim_mission',{p_id:d.id}),r=>r.granted?`+${r.coins} coins`:r.reason)
 else if(a==='ach')walRun(()=>call('claim_achievement',{p_id:d.id}),r=>r.granted?`+${r.coins} coins`:r.reason)
 else if(a==='lb'){WAL.lbKind=d.k;WAL.lb=null;walPaint();await needTab.ranks();walPaint()}
 else if(a==='join')walRun(()=>call('join_event',{p_id:d.id}),'You joined the event')
 else if(a==='board'){try{WAL.board[d.id]=WAL.board[d.id]?null:await call('event_board',{p_id:d.id})}catch(x){}walPaint()}
 else if(a==='atab'){WAL.aTab=d.k;WAL.msg='';walPaint();await walAdminLoad();walPaint()}
 else if(a==='saveitem'){const i=WAL.aItems.find(x=>x.id===d.id),pr=aval('ap-'+d.id);walRun(()=>call('admin_save_item',{p:Object.assign({},i,{price_coins:pr===''?null:Number(pr),active:achk('aa-'+d.id)})}),'Saved')}
 else if(a==='addsponsor')walRun(()=>call('admin_save_sponsor',{p:{name:aval('sp-name'),url:aval('sp-url')}}),'Sponsor saved')
 else if(a==='addevent'){const p={title:aval('ev-title'),descr:aval('ev-descr'),kind:aval('ev-kind'),sponsor_id:aval('ev-sp'),game:aval('ev-game').toLowerCase(),starts_at:iso(aval('ev-start')),ends_at:iso(aval('ev-end')),prize_coins:Number(aval('ev-coins')||0),prize_item:aval('ev-item'),max_players:Number(aval('ev-max')||100),status:achk('ev-live')?'live':'draft'};
  if(!p.title||!p.starts_at||!p.ends_at){WAL.msg='Add a title, a start and an end time.';walPaint();return}walRun(()=>call('admin_save_event',{p}),'Event created')}
 else if(a==='finish'){if(t.dataset.sure!==d.id){t.dataset.sure=d.id;t.textContent='Tap again: pay winners';return}walRun(()=>call('admin_finish_event',{p_id:d.id,p_cancel:false}),r=>`Finished. Paid ${wnum(r.paid)} coins to ${r.winners} players`)}
 else if(a==='cancelev'){if(t.dataset.sure!==d.id){t.dataset.sure=d.id;t.textContent='Tap again to cancel';return}walRun(()=>call('admin_finish_event',{p_id:d.id,p_cancel:true}),'Cancelled')}
 else if(a==='finduser'){try{WAL.aUser=await call('admin_find_user',{p_name:aval('au-name')});if(!WAL.aUser)WAL.msg='No player with that username.'}catch(x){WAL.msg=x.message}walPaint()}
 else if(a==='grantcoins'&&WAL.aUser)walRun(()=>call('admin_grant_coins',{p_user:WAL.aUser.id,p_coins:Number(aval('au-coins')),p_note:aval('au-note')}),'Coins granted')
 else if(a==='grantvip'&&WAL.aUser)walRun(()=>call('admin_grant_vip',{p_user:WAL.aUser.id,p_tier:aval('au-tier'),p_days:Number(aval('au-days')),p_note:aval('au-note')||'granted from the app'}),'VIP granted')
 else if(a==='revokevip'&&WAL.aUser)walRun(()=>call('admin_revoke_vip',{p_user:WAL.aUser.id,p_note:aval('au-note')||'ended from the app'}),'VIP ended')
 else if(a==='saverule')walRun(()=>call('admin_set_rule',{p_key:d.id,p_coins:Number(aval('rc-'+d.id)),p_limit:Number(aval('rl-'+d.id)),p_active:achk('ra-'+d.id)}),'Saved')});
// every finished match is reported once; the server grants capped coins and updates missions, ranks and events
function matchDone(game,won){if(typeof amSession==='undefined'||!amSession)return;const ref='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 call('track_match',{p_game:game,p_won:!!won,p_ref:ref}).then(r=>{if(r&&r.tracked){if(r.coins>0)walToast('+'+r.coins+' coins');walLoad()}}).catch(()=>{})}
setInterval(()=>{walPill();walFrames();walCard()},800);setInterval(()=>{if(typeof amSession!=='undefined'&&amSession&&!document.hidden)walLoad()},45000);
setTimeout(()=>{walLoad().then(walFix);walCatalog()},2500);
