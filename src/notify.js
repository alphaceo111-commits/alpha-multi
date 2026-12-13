// ---- Notifications: preferences, the notification list, phone (Android) delivery and tap routing ----
// The server creates every notification from a real event. This file only shows them and stores the on/off choices.
const NTF={prefs:null,list:[],busy:false,msg:'',timer:null};
const ntfApp=()=>typeof AlphaNotify!=='undefined';
const ntfEsc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NTF_ROWS=[['friends_online','Friend is online','Only friends who share their activity, at most every 30 minutes each.'],['invites','Game invitations','When a friend invites you to a room.'],['messages','Private messages','Respects who can message you.'],['events','Events and announcements','Tournaments, updates and news from the team.'],['wallet','Wallet and VIP','Payments, VIP activation and reminders.']];
function ntfPhoneOn(){try{return ntfApp()&&AlphaNotify.running()}catch(e){return false}}
function ntfCardHtml(){if(!amSession)return '';const p=NTF.prefs;
 const rows=p?NTF_ROWS.map(([k,n,d])=>`<label class="ntf-row"><span><b>${n}</b><small>${d}</small></span><input type="checkbox" data-ntf="${k}" ${p[k]?'checked':''}></label>`).join(''):'<p class="soc-empty">Loading…</p>';
 let phone='<p class="ntf-hint">Phone notifications work in the Alpha Multi Android app.</p>';
 if(ntfApp()){const on=ntfPhoneOn();phone=`<div class="row"><button data-ntfgo="${on?'off':'on'}" ${NTF.busy?'disabled':''}>${on?'Turn off phone notifications':'Turn on phone notifications'}</button><button data-ntfgo="sys">Phone settings</button></div><p class="ntf-hint">${on?'On. They arrive even when the app is closed, within about 15 seconds. Some phones stop background apps to save battery; if they stop coming, allow Alpha Multi to run in the background.':'Off. You will still see them here inside the app.'}</p>`}
 return `<section class="notice" id="ntf-card"><h2>Notifications</h2>${rows}${phone}${NTF.msg?`<p class="ntf-msg" role="status">${ntfEsc(NTF.msg)}</p>`:''}<button data-ntfgo="list">View notifications</button></section>`}
function ntfRepaint(){const c=document.getElementById('ntf-card');if(c){const t=document.createElement('div');t.innerHTML=ntfCardHtml();c.replaceWith(t.firstElementChild)}}
async function ntfLoadPrefs(){if(!amSession)return;try{NTF.prefs=await rpc('my_notif_prefs')}catch(e){NTF.prefs=NTF.prefs||{friends_online:true,invites:true,messages:true,events:true,wallet:true}}ntfRepaint()}
async function ntfSetPref(k,v){const next=Object.assign({},NTF.prefs,{[k]:v});NTF.prefs=next;try{NTF.prefs=await rpc('set_notif_prefs',{p:next});NTF.msg=''}catch(e){NTF.msg='Could not save that choice. Check your connection.'}ntfRepaint()}
async function ntfEnable(){if(!ntfApp()||NTF.busy)return;NTF.busy=true;NTF.msg='';ntfRepaint();
 try{if(!AlphaNotify.hasPermission()){AlphaNotify.requestPermission();for(let i=0;i<40&&!AlphaNotify.hasPermission();i++)await new Promise(r=>setTimeout(r,500));
   if(!AlphaNotify.hasPermission()){NTF.msg='Notifications are blocked for Alpha Multi. Open Phone settings to allow them.';return}}
  const d=await rpc('register_device',{p_label:'Android'});
  if(!AlphaNotify.start(AM_API.url,AM_API.key,d.device,d.secret,d.cursor||0)){try{await rpc('unregister_device',{p_device:d.device})}catch(e){}NTF.msg='Could not start notifications on this phone.';return}
  try{amRaw('am-ntf-device',d.device)}catch(e){}NTF.msg='Phone notifications are on.'}
 catch(e){NTF.msg='Could not turn on notifications. Check your connection and try again.'}
 finally{NTF.busy=false;ntfRepaint()}}
async function ntfDisable(){if(!ntfApp())return;let dev='';try{dev=AlphaNotify.device()}catch(e){}try{AlphaNotify.stop()}catch(e){}if(dev)try{await rpc('unregister_device',{p_device:dev})}catch(e){}NTF.msg='Phone notifications are off.';ntfRepaint()}
async function ntfLogout(){await ntfDisable().catch(()=>{});NTF.prefs=null;NTF.list=[]}
// a notification arrived while the app is open
function ntfToast(it){let box=document.getElementById('ntoast');if(!box){box=document.createElement('div');box.id='ntoast';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.append(box)}
 const b=document.createElement('button');b.className='ntoast-i';b.dataset.ntfroute=JSON.stringify(it.data||{});b.innerHTML=`<b>${ntfEsc(it.title)}</b><span>${ntfEsc(it.body)}</span>`;box.append(b);while(box.children.length>3)box.firstChild.remove();setTimeout(()=>b.remove(),6000)}
function ntfIn(items){if(!Array.isArray(items))return;for(const it of items)ntfToast(it);if(typeof socCountsLoad==='function')try{socCountsLoad()}catch(e){}if(document.getElementById('ntfs'))ntfList()}
// where a tapped notification goes
function ntfOpen(route){let r=route;if(typeof r==='string'){if(!r)return;try{r=JSON.parse(r)}catch(e){return}}if(!r||!amSession){return}
 const close=()=>{while(typeof socCloseTop==='function'&&socCloseTop());};
 try{switch(r.t){
  case 'message':close();view='friends';render();if(r.from&&typeof socChatOpen==='function')socChatOpen(r.from);break;
  case 'invite':case 'friend':close();view='friends';render();if(r.t==='friend'&&r.user&&typeof socOpen==='function')socOpen(r.user);break;
  case 'wallet':close();walOpen('history');break;case 'vip':close();walOpen('vip');break;
  case 'rewards':close();walOpen('rewards');break;case 'events':close();walOpen('events');break;
  case 'update':close();if(typeof updCheck==='function')updCheck(true);break;
  default:ntfList()}}catch(e){}}
async function ntfList(){let e=document.getElementById('ntfs');if(!e){e=document.createElement('div');e.id='ntfs';e.className='soc-sheet';e.setAttribute('role','dialog');e.setAttribute('aria-label','Notifications');document.body.append(e)}
 const paint=()=>{e.innerHTML=`<div class="soc-head"><button data-sheet="close" aria-label="Close">‹</button><h2>Notifications</h2></div><div class="shop-body">${NTF.list.length?`<ul class="hist ntf-list">${NTF.list.map(n=>`<li><button class="ntf-item ${n.read?'':'unread'}" data-ntfroute="${ntfEsc(JSON.stringify(n.data||{}))}"><b>${ntfEsc(n.title)}</b><span>${ntfEsc(n.body)}</span><small>${new Date(n.created_at).toLocaleString()}</small></button></li>`).join('')}</ul>`:'<p class="soc-empty">Nothing yet. Friend invites, messages, rewards and news show up here.</p>'}</div>`};
 paint();try{NTF.list=await rpc('my_notifications',{p_limit:40});paint();const top=NTF.list.reduce((m,n)=>Math.max(m,n.id),0);if(top)rpc('mark_notifications_read',{p_upto:top}).catch(()=>{})}catch(x){}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-ntf],[data-ntfgo],[data-ntfroute]');if(!t)return;
 if(t.dataset.ntf){return}
 if(t.dataset.ntfroute!==undefined){const r=t.dataset.ntfroute;t.remove();const l=document.getElementById('ntfs');if(l)l.remove();ntfOpen(r);return}
 const g=t.dataset.ntfgo;if(g==='on')ntfEnable();else if(g==='off')ntfDisable();else if(g==='sys'){try{AlphaNotify.openSettings()}catch(x){}}else if(g==='list')ntfList()});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.ntf)ntfSetPref(t.dataset.ntf,t.checked)});
// launch: load choices, pick up a tapped notification that started the app
setTimeout(()=>{if(amSession){ntfLoadPrefs();if(ntfApp())try{const r=AlphaNotify.takeRoute();if(r)ntfOpen(r)}catch(e){}}},3000);
