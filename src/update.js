/*APP UPDATES: the server holds the latest version; the app compares versionCode and offers the official download page. Nothing is ever installed silently.*/
const UPD={cfg:null,last:0};
const updInst=()=>{try{return{code:Number(AppInfo.code())||0,name:String(AppInfo.name()||'')}}catch(e){return{code:0,name:''}}};
const updLs=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};
const updSafeCfg=c=>c&&typeof c==='object'&&Number.isInteger(c.latest_code)&&Number.isInteger(c.min_code)&&typeof c.url==='string'?c:null;
async function updFetch(){try{const c=updSafeCfg(await amCall('/rest/v1/rpc/app_update_config',{method:'POST',body:{}}));if(c&&c.enabled){updLs('am-upd-cfg',c);return c}}catch(e){}try{const r=await fetch('https://api.github.com/repos/alphaceo111-commits/alpha-multi/releases/latest',{headers:{Accept:'application/vnd.github+json'}});if(r.ok){const rel=await r.json(),m=/^v?1\\.0\\.(\\d+)$/.exec(String(rel.tag_name||'')),asset=(rel.assets||[]).find(a=>/alpha-multi\\.apk$/i.test(a.name||''));if(m&&asset){const n=+m[1],c={enabled:true,latest_name:'1.0.'+n,latest_code:100+n,min_code:0,url:String(rel.html_url||asset.browser_download_url),notes:String(rel.body||'').slice(0,2000),mandatory:false,message:'A newer version is available.'};if(updSafeCfg(c)){updLs('am-upd-cfg',c);return c}}}}catch(e){}return updSafeCfg(updLs('am-upd-cfg'))}
function updDecide(c,inst){if(!c||!c.enabled||!inst.code)return 'none';if(inst.code<c.min_code||(c.mandatory&&inst.code<c.latest_code))return 'mandatory';return inst.code<c.latest_code?'optional':'none'}
function updBlock(){const e=document.getElementById('upd');return !!(e&&e.dataset.m==='1')}
function updShow(c,mode,opt){opt=opt||{};document.getElementById('upd')?.remove();const inst=opt.inst||updInst(),m=mode==='mandatory',e=document.createElement('div');e.id='upd';e.dataset.m=m?'1':'0';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-labelledby','upd-t');
 const notes=String(c.notes||'').split('\n').map(x=>x.trim()).filter(Boolean).slice(0,30);
 e.innerHTML=`<div class="upd-card">${opt.preview?'<p class="upd-pre">Preview. Players do not see this yet.</p>':''}<div class="upd-mark" aria-hidden="true"></div><h2 id="upd-t">Alpha Multi — Update Available</h2>
 <p class="upd-lead">${m?esc2(c.message||'This version is no longer supported. Update to keep playing.'):'A new version of Alpha Multi is available. Update now to enjoy the latest games, features, improvements and bug fixes.'}</p>
 <dl class="upd-v"><div><dt>Current version</dt><dd>${esc2(inst.name||'-')} (${inst.code||'-'})</dd></div><div><dt>Latest version</dt><dd>${esc2(c.latest_name)} (${c.latest_code})</dd></div></dl>
 ${notes.length?`<h3>What's new</h3><ul class="upd-n">${notes.map(n=>`<li>${esc2(n.replace(/^[-•*]\s*/,''))}</li>`).join('')}</ul>`:''}
 <p class="upd-help" hidden></p><div class="upd-b"><button class="play" data-upd="now">Update Now</button>${m&&!opt.preview?'':`<button data-upd="later">${opt.preview?'Close preview':'Later'}</button>`}</div>
 <p class="sys">${m&&!opt.preview?'You need to update before you can continue.':'Your account, coins, VIP and progress stay as they are. The update installs over this app.'}</p></div>`;
 e._c=c;e._p=!!opt.preview;document.body.append(e);e.querySelector('[data-upd=now]').focus()}
const esc2=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function updCheck(manual){const inst=updInst();UPD.last=Date.now();const c=await updFetch();UPD.cfg=c;const mode=updDecide(c,inst);
 if(mode==='none'){return manual?{state:'current',inst,c}:null}
 if(mode==='optional'&&!manual){const s=updLs('am-upd-later');if(s&&s.code===c.latest_code&&s.until>Date.now())return null}
 updShow(c,mode,{inst});return{state:mode,inst,c}}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-upd]');if(!t)return;const box=document.getElementById('upd'),a=t.dataset.upd;
 if(a==='now'&&box){if(box._p)return;let ok=false;try{ok=AppInfo.open(box._c.url)}catch(x){}if(!ok){const h=box.querySelector('.upd-help');h.hidden=false;h.textContent='Open this page in your browser to update: '+box._c.url}}
 else if(a==='later'&&box){if(box.dataset.m==='1'&&!box._p)return;if(!box._p)updLs('am-upd-later',{code:box._c.latest_code,until:Date.now()+864e5});box.remove()}
 else if(a==='check'){const line=document.getElementById('upd-line');if(line)line.textContent='Checking…';updCheck(true).then(r=>{const l=document.getElementById('upd-line');if(!l)return;if(!UPD.cfg)l.textContent='Could not reach the update service. Try again later.';else if(r&&r.state==='current')l.textContent='You are on the latest version.';else l.textContent=''})}});
function updCardHtml(){const i=updInst();return `<h2>App version</h2><p class="am-small">Alpha Multi ${esc2(i.name||'')}${i.code?' (build '+i.code+')':''}</p><button data-upd="check">Check for updates</button><p class="am-small" id="upd-line" aria-live="polite"></p>`}
setTimeout(()=>updCheck(false),3500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-UPD.last>18e5)updCheck(false)});
