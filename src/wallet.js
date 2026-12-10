/*WALLET, SHOP, VIP (backend: supabase/migrations 005-007, edge function "shop")*/
const WAL={w:null,vip:null,st:{sales_open:false,role:null},products:[],tab:'coins',order:null,timer:null,tx:[],orders:[],admin:null,adminOrders:[],msg:''};
const wesc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const wnum=n=>Number(n||0).toLocaleString('en-US'),wusd=c=>'$'+(c/100).toFixed(2);
const COIN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 16l4-8 4 8M9.6 13h4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TIERS={bronze:['Bronze',['VIP badge on your profile','Exclusive avatars','Premium profile customization','Monthly cosmetic reward']],silver:['Silver',['Everything in Bronze','Silver badge','More exclusive cosmetics','Premium room themes','No ads in menus and between games']],gold:['Gold',['Everything in Silver','Animated Gold badge','Exclusive character collections','Premium animations','Profile decorations','Monthly Gold package']]};
const wRpc=n=>rpc(n);
async function walLoad(){if(typeof amSession==='undefined'||!amSession)return;
 try{const[w,v,s]=await Promise.all([wRpc('my_wallet'),wRpc('vip_status'),wRpc('shop_status')]);WAL.w=w;WAL.vip=v;WAL.st=s;walPill()}catch(e){}}
async function walCatalog(){try{WAL.products=await amAuthed('/rest/v1/products?select=*&order=sort.asc')}catch(e){WAL.products=[]}}
function walPill(){const app=document.getElementById('app');if(!app)return;let p=document.getElementById('coinpill');
 if(!(typeof view!=='undefined'&&(view==='home'||view==='profile'))||!WAL.w){if(p)p.remove();return}
 if(!p){p=document.createElement('button');p.id='coinpill';p.className='coinpill';p.dataset.shop='1';p.setAttribute('aria-label','Open wallet');document.body.append(p)}
 const h=`${COIN}<b>${wnum(WAL.w.balance)}</b>${WAL.vip&&WAL.vip.active?`<i class="vipdot ${WAL.vip.tier}"></i>`:''}`;if(p.innerHTML!==h)p.innerHTML=h}
function walSheet(){let e=document.getElementById('shop');if(!e){e=document.createElement('div');e.id='shop';e.className='soc-sheet shop';document.body.append(e)}return e}
async function walOpen(tab){WAL.tab=tab||'coins';WAL.order=null;WAL.msg='';walPaint();await Promise.all([walLoad(),walCatalog()]);walPaint();walTabLoad()}
function walTabLoad(){if(WAL.tab==='history')walHistory();if(WAL.tab==='admin')walAdmin()}
async function walHistory(){try{[WAL.tx,WAL.orders]=await Promise.all([amAuthed('/rest/v1/coin_transactions?select=*&order=created_at.desc&limit=40'),amAuthed('/rest/v1/orders?select=*&order=created_at.desc&limit=20')]);walPaint()}catch(e){}}
async function walAdmin(){try{[WAL.admin,WAL.adminOrders]=await Promise.all([wRpc('admin_overview'),wRpc('admin_orders')]);walPaint()}catch(e){WAL.msg='Admin data could not load.';walPaint()}}
const pname=id=>(WAL.products.find(p=>p.id===id)||{}).name||id;
function walCoinCard(p){return `<button class="pack" data-buy="${p.id}"><span class="pk-c">${COIN}${wnum(p.coins)}</span><span class="pk-p">${wusd(p.price_usd_cents)}</span></button>`}
function walVipCard(t){const [name,perks]=TIERS[t],p=WAL.products.find(x=>x.tier===t);const cur=WAL.vip&&WAL.vip.active&&WAL.vip.tier===t;
 return `<div class="vip ${t}"><div class="vip-h"><b>${name}</b><span>${p?wusd(p.price_usd_cents)+' / 30 days':''}</span></div><ul>${perks.map(x=>`<li>${wesc(x)}</li>`).join('')}</ul>${cur?`<p class="sys">Active until ${new Date(WAL.vip.ends_at).toLocaleDateString()}</p>`:''}<button class="play" data-buy="${p?p.id:''}" ${p?'':'disabled'}>${cur?'Add 30 days':'Get '+name}</button></div>`}
function walOrderHtml(o){const left=Math.max(0,Math.round((new Date(o.expires_at)-Date.now())/1000));
 if(o.status==='paid')return `<div class="pay ok"><h2>Payment received</h2><p>${wesc(pname(o.product_id))} added to your account.</p><button class="play" data-wal="close-order">Done</button></div>`;
 if(o.status==='expired'||left===0&&o.status==='pending')return `<div class="pay"><h2>Order expired</h2><p>Start again to get a fresh price.</p><button data-wal="close-order">Back</button></div>`;
 return `<div class="pay"><h2>Pay with TON</h2><p class="pay-a">${o.amount_ton.toFixed(4)} TON <small>${wusd(o.usd_cents)}</small></p>
 <a class="play" href="${wesc(o.link)}" data-wal="open">Open Tonkeeper</a>
 <p class="sys">Or send exactly that amount in TON to this address, and put this code in the comment. Without the code we cannot match your payment.</p>
 <div class="pay-f"><small>Address</small><code>${wesc(o.treasury)}</code><button data-copy="${wesc(o.treasury)}">Copy</button></div>
 <div class="pay-f"><small>Code (comment)</small><code>${wesc(o.memo)}</code><button data-copy="${wesc(o.memo)}">Copy</button></div>
 <p class="sys" role="status">Waiting for the payment to appear on the TON network… ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} left</p><button data-wal="close-order">Cancel</button></div>`}
function walBody(){const t=WAL.tab,w=WAL.w||{balance:0,earned:0,purchased:0};
 if(WAL.order)return walOrderHtml(WAL.order);
 const closed=!WAL.st.sales_open&&!WAL.st.role?'<p class="sys notice-s">Purchases open soon. Until then you earn coins by playing.</p>':!WAL.st.sales_open?'<p class="sys notice-s">Sales are closed to players. You can still test with your owner account.</p>':'';
 let b='';
 if(t==='coins')b=`${closed}<div class="packs">${WAL.products.filter(p=>p.kind==='coins').map(walCoinCard).join('')}</div><p class="sys">Coins can't be withdrawn or sent to other players, and they never give an advantage in a match. Payments are in TON and are confirmed on the TON network by our server.</p>`;
 else if(t==='vip')b=`${closed}<div class="vips">${['bronze','silver','gold'].map(walVipCard).join('')}</div><p class="sys notice-s">Live today: the VIP badge and an ad-free app. Cosmetic items, avatars and themes in the lists arrive with the marketplace.</p><p class="sys">VIP never gives a competitive advantage. Each purchase adds 30 days and does not renew by itself.</p>`;
 else if(t==='history')b=`<h3>Coins</h3><ul class="hist">${WAL.tx.map(x=>`<li><span>${wesc(x.source.replace('reward:','Reward: ').replace(/_/g,' '))}<small>${new Date(x.created_at).toLocaleString()}</small></span><b class="${x.coins>0?'plus':'minus'}">${x.coins>0?'+':''}${wnum(x.coins)}</b></li>`).join('')||'<li class="soc-empty">No coin activity yet.</li>'}</ul><h3>Purchases</h3><ul class="hist">${WAL.orders.map(o=>`<li><span>${wesc(pname(o.product_id))}<small>${new Date(o.created_at).toLocaleString()}</small></span><b>${wesc(o.status)}</b></li>`).join('')||'<li class="soc-empty">No purchases yet.</li>'}</ul>`;
 else if(t==='admin'){const a=WAL.admin;b=!a?'<p class="soc-empty">Loading…</p>':`<div class="kpis">${[['Gross',wusd(a.gross_usd_cents)],['Coin sales',wusd(a.coin_sales_usd_cents)],['VIP sales',wusd(a.vip_sales_usd_cents)],['Paid orders',a.orders_paid],['Pending',a.orders_pending],['Refunded',a.orders_refunded],['Coins earned',wnum(a.coins_earned)],['Coins bought',wnum(a.coins_purchased)],['Coins spent',wnum(a.coins_spent)],['Coins held',wnum(a.coins_outstanding)],['Active VIP',a.vip_active]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
  ${WAL.st.role==='owner'?`<button data-wal="sales" class="${WAL.st.sales_open?'on':''}">${WAL.st.sales_open?'Sales are open. Tap to close':'Sales are closed. Tap to open'}</button>`:''}<h3>Recent orders</h3><ul class="hist">${WAL.adminOrders.map(o=>`<li><span>${wesc(o.username||'?')} · ${wesc(pname(o.product_id))}<small>${new Date(o.created_at).toLocaleString()} · ${wesc(o.status)}</small></span>${o.status==='paid'&&['owner','finance'].includes(WAL.st.role)?`<button data-refund="${o.id}">Refund</button>`:`<b>${wusd(o.usd_cents)}</b>`}</li>`).join('')||'<li class="soc-empty">No orders yet.</li>'}</ul>`}
 return b}
function walPaint(){const e=walSheet(),w=WAL.w||{balance:0,earned:0,purchased:0},v=WAL.vip;const tabs=[['coins','Coins'],['vip','VIP'],['history','History']].concat(WAL.st.role?[['admin','Admin']]:[]);
 const keep=e.querySelector('.shop-body')?.scrollTop||0;
 e.innerHTML=`<header><button data-sheet="close">Back</button><b>Wallet</b><span></span></header>
 <div class="bal"><div class="bal-n">${COIN}<b>${wnum(w.balance)}</b></div><div class="bal-s"><span>Earned ${wnum(w.earned)}</span><span>Bought ${wnum(w.purchased)}</span></div>${v&&v.active?`<div class="bal-v ${v.tier}">${wesc(TIERS[v.tier][0])} VIP until ${new Date(v.ends_at).toLocaleDateString()}</div>`:''}</div>
 <div class="tabs3">${tabs.map(([k,n])=>`<button data-wtab="${k}" class="${WAL.tab===k?'on':''}">${n}</button>`).join('')}</div>
 ${WAL.msg?`<p class="sys warn" role="alert">${wesc(WAL.msg)}</p>`:''}<div class="shop-body">${walBody()}</div>`;
 e.querySelector('.shop-body').scrollTop=keep}
async function walBuy(id){if(!id)return;WAL.msg='';try{const o=await amAuthed('/functions/v1/shop',{method:'POST',body:{action:'create',product:id}});WAL.order=o;walPaint();walWatch()}catch(e){WAL.msg=(e&&e.message)||'Could not start the payment.';walPaint()}}
function walWatch(){clearInterval(WAL.timer);let n=0;WAL.timer=setInterval(async()=>{const o=WAL.order;if(!o||!document.getElementById('shop')){clearInterval(WAL.timer);return}
 if(o.status==='paid'||new Date(o.expires_at)<Date.now()){if(o.status!=='paid')walPaint();clearInterval(WAL.timer);return}
 if(++n%3===0||n===1)try{const r=await amAuthed('/functions/v1/shop',{method:'POST',body:{action:'check',order:o.order_id}});WAL.order=r;if(r.status==='paid'){clearInterval(WAL.timer);try{sfx&&sfx('win');confetti&&confetti()}catch(e){}walLoad().then(walPaint)}}catch(e){}
 walPaint()},2000)}
document.addEventListener('click',async e=>{const t=e.target.closest&&e.target.closest('[data-shop],[data-buy],[data-wtab],[data-wal],[data-refund],[data-copy]');if(!t)return;
 if(t.dataset.shop){walOpen('coins');return}
 if(!document.getElementById('shop'))return;
 if(t.dataset.wtab){WAL.tab=t.dataset.wtab;WAL.order=null;WAL.msg='';walPaint();walTabLoad()}
 else if(t.dataset.buy)walBuy(t.dataset.buy);
 else if(t.dataset.copy){try{await navigator.clipboard.writeText(t.dataset.copy);t.textContent='Copied'}catch(x){t.textContent='Select and copy'}}
 else if(t.dataset.refund){if(t.dataset.sure!==t.dataset.refund){t.dataset.sure=t.dataset.refund;t.textContent='Tap again to refund';return}
  try{const r=await rpc('admin_refund',{p_order:t.dataset.refund,p_note:'refunded from the app'});WAL.msg='Refund: '+r;await walAdmin();walLoad()}catch(x){WAL.msg=(x&&x.message)||'Refund failed';walPaint()}}
 else if(t.dataset.wal==='close-order'){WAL.order=null;clearInterval(WAL.timer);walLoad().then(walPaint)}
 else if(t.dataset.wal==='sales'){try{await rpc('admin_set_sales',{p_open:!WAL.st.sales_open});await walLoad();await walAdmin()}catch(x){WAL.msg='Could not change sales.';walPaint()}}
 else if(t.dataset.wal==='open'){/* the ton:// link is handed to Tonkeeper by the app */}});
// match rewards: coins come from the server's rules; the phone only reports that a match ended
(function(){const r0=reward;let last=0;reward=n=>{r0(n);if(n>0&&typeof amSession!=='undefined'&&amSession&&Date.now()-last>20000){last=Date.now();
 rpc('claim_reward',{p_rule:'match_complete',p_ref:'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}).then(r=>{if(r&&r.granted)walLoad()}).catch(()=>{})}}})();
setInterval(()=>{walPill()},800);setInterval(()=>{if(typeof amSession!=='undefined'&&amSession&&!document.hidden)walLoad()},45000);setTimeout(walLoad,2500);
