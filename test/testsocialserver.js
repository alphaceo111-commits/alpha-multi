// Two real accounts on the real Supabase project: request, accept, message, unread, block, privacy, follow, presence.
// Needs test/ci-social.json: {"a":{"email","password"},"b":{...}} (throwaway accounts, removed after the run).
const U='https://vosquzjdskvtxhknufqp.supabase.co',K='sb_publishable_xAKNLacNPNEpBMaojWimLA_s6_37rFC';
const L=require('./ci-social.json'),bad=[];const check=(ok,w,d='')=>{console.log(`${ok?'PASS':'FAIL'} | ${w}${d?' | '+String(d).slice(0,110):''}`);if(!ok)bad.push(w)};
async function call(path,{method='GET',body,token}={}){const r=await fetch(U+path,{method,headers:{apikey:K,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});const t=await r.text();let j;try{j=JSON.parse(t)}catch(e){}return{ok:r.ok,status:r.status,j,t}}
async function login(c){const r=await call('/auth/v1/token?grant_type=password',{method:'POST',body:c});return r.ok?{t:r.j.access_token,id:r.j.user.id}:null}
(async()=>{const A=await login(L.a),B=await login(L.b);if(!A||!B){check(false,'both accounts can log in');process.exit(1)}check(true,'both accounts can log in');
 const rpc=(u,n,b={})=>call('/rest/v1/rpc/'+n,{method:'POST',token:u.t,body:b});
 const pa=(await call('/rest/v1/profiles?select=username,player_id&id=eq.'+A.id,{token:A.t})).j[0],pb=(await call('/rest/v1/profiles?select=username,player_id&id=eq.'+B.id,{token:B.t})).j[0];
 // clean slate from a previous run
 await rpc(A,'friend_remove',{other:B.id});await rpc(A,'unblock_user',{target:B.id});await rpc(B,'unblock_user',{target:A.id});await rpc(A,'unfollow',{target:B.id});
 let r=await rpc(A,'search_players',{q:pb.username});check(r.ok&&r.j.some(p=>p.id===B.id),'A finds B by username');
 r=await rpc(A,'search_players',{q:pb.player_id});check(r.ok&&r.j.some(p=>p.id===B.id),'A finds B by Player ID');
 r=await rpc(A,'search_players',{q:'%'});check(r.ok&&r.j.length===0||!r.ok,'wildcard search does not list everyone',r.j&&r.j.length);
 r=await rpc(A,'friend_request',{target:A.id});check(!r.ok,'cannot friend yourself');
 r=await rpc(A,'friend_request',{target:B.id});check(r.ok,'A sends B a friend request',r.t);
 r=await rpc(B,'unread_counts');check(r.ok&&r.j.requests>=1&&r.j.alerts>=1,'B sees the request and an alert',JSON.stringify(r.j));
 r=await rpc(B,'people',{kind:'incoming'});check(r.ok&&r.j.some(p=>p.id===A.id),'request listed as received for B');
 r=await rpc(A,'friend_respond',{other:B.id,accept:true});check(!r.ok,'sender cannot accept their own request');
 r=await rpc(B,'friend_respond',{other:A.id,accept:true});check(r.ok,'B accepts');
 for(const [u,o,n] of [[A,B,'A'],[B,A,'B']]){r=await rpc(u,'people',{kind:'friends'});check(r.ok&&r.j.some(p=>p.id===o.id),n+' lists the other as a friend')}
 r=await rpc(A,'unread_counts');check(r.ok&&r.j.alerts>=1,'A gets an acceptance alert',JSON.stringify(r.j));
 const before=(await rpc(B,'unread_counts')).j.messages;
 r=await rpc(A,'send_message',{target:B.id,body:'Hello B'});check(r.ok,'A messages B',r.t);
 r=await rpc(A,'send_message',{target:B.id,body:'   '});check(!r.ok,'empty message refused');
 r=await rpc(A,'send_message',{target:B.id,body:'x'.repeat(1001)});check(!r.ok,'over-long message refused');
 r=await rpc(B,'unread_counts');check(r.ok&&r.j.messages>before,'B has unread messages',JSON.stringify(r.j));
 r=await rpc(B,'conversations');check(r.ok&&r.j.some(c=>c.other===A.id&&c.unread>0),'conversation list shows unread');
 r=await rpc(B,'chat_messages',{other:A.id,after_id:0});check(r.ok&&r.j.some(m=>m.body==='Hello B'&&m.sender===A.id),'B reads the message');
 r=await rpc(B,'mark_read',{other:A.id});r=await rpc(B,'conversations');check(r.ok&&r.j.every(c=>c.other!==A.id||c.unread===0),'mark read clears unread');
 const direct=await call('/rest/v1/messages?select=*',{token:B.t});check(direct.ok&&direct.j.length>0&&direct.j.every(m=>m.sender===B.id||m.recipient===B.id),'REST table reads only return the reader\'s own conversations',direct.j&&direct.j.length);
 const forge=await call('/rest/v1/messages',{method:'POST',token:A.t,body:{sender:A.id,recipient:B.id,body:'forged'}});check(!forge.ok,'messages cannot be inserted straight into the table',forge.status);
 // privacy
 let pr=await call('/rest/v1/profiles?id=eq.'+B.id,{method:'PATCH',token:B.t,body:{who_can_message:'nobody'}});check(pr.ok,'B sets messages to nobody');
 r=await rpc(A,'send_message',{target:B.id,body:'blocked by privacy'});check(!r.ok,'A cannot message B now',r.j&&r.j.message);
 await call('/rest/v1/profiles?id=eq.'+B.id,{method:'PATCH',token:B.t,body:{who_can_message:'friends'}});
 r=await rpc(A,'send_message',{target:B.id,body:'friends ok'});check(r.ok,'friends-only still lets a friend message');
 await call('/rest/v1/profiles?id=eq.'+B.id,{method:'PATCH',token:B.t,body:{who_can_message:'everyone'}});
 // presence
 r=await rpc(B,'heartbeat',{p_activity:'Playing Pool'});check(r.ok,'B heartbeat');r=await rpc(A,'profile_card',{target:B.id});check(r.ok&&r.j.online===true&&r.j.activity==='Playing Pool'&&r.j.relation==='friends','A sees B online with activity',JSON.stringify(r.j).slice(0,100));
 await call('/rest/v1/profiles?id=eq.'+B.id,{method:'PATCH',token:B.t,body:{show_activity:false}});r=await rpc(A,'profile_card',{target:B.id});check(r.ok&&!r.j.activity,'activity hidden when B turns it off',r.j&&r.j.activity);
 await call('/rest/v1/profiles?id=eq.'+B.id,{method:'PATCH',token:B.t,body:{show_activity:true}});
 // follow
 r=await rpc(A,'follow',{target:B.id});check(r.ok,'A follows B');r=await rpc(B,'people',{kind:'followers'});check(r.ok&&r.j.some(p=>p.id===A.id),'B has A as a follower');r=await rpc(A,'unfollow',{target:B.id});check(r.ok,'A unfollows');
 // report
 r=await rpc(A,'report_user',{target:B.id,reason:'CI test report'});check(r.ok,'report accepted');r=await call('/rest/v1/reports?select=*',{token:A.t});check(!r.ok||r.j.length===0,'reports cannot be read by players');
 // invites
 r=await rpc(A,'send_invite',{target:B.id,p_game:'pool',p_code:'ABC234'});check(r.ok,'A invites friend B to a Pool room',r.t);
 r=await rpc(B,'my_invites');check(r.ok&&r.j.some(i=>i.from_user===A.id&&i.game==='pool'&&i.code==='ABC234'),'B sees the invite');
 r=await rpc(A,'send_invite',{target:B.id,p_game:'pool',p_code:'abc12'});check(!r.ok,'bad room code refused');r=await rpc(A,'send_invite',{target:B.id,p_game:'poker',p_code:'ABC234'});check(!r.ok,'unknown game refused');
 r=await call('/rest/v1/invites?select=*',{token:B.t});check(!r.ok||r.j.length===0,'invites table is not readable directly',r.status);
 const iid=(await rpc(B,'my_invites')).j[0].id;r=await rpc(A,'dismiss_invite',{p_id:iid});r=await rpc(B,'my_invites');check(r.j.length===1,'another player cannot dismiss B\'s invite');r=await rpc(B,'dismiss_invite',{p_id:iid});r=await rpc(B,'my_invites');check(r.j.length===0,'B dismisses the invite');
 await rpc(A,'send_invite',{target:B.id,p_game:'chess',p_code:'XYZ234'});
 // block
 r=await rpc(B,'block_user',{target:A.id});check(r.ok,'B blocks A');
 r=await rpc(B,'people',{kind:'friends'});check(r.ok&&!r.j.some(p=>p.id===A.id),'block removes the friendship');
 r=await rpc(A,'send_message',{target:B.id,body:'after block'});check(!r.ok,'A cannot message B after block');
 r=await rpc(B,'my_invites');check(r.ok&&r.j.length===0,'invites from a blocked player disappear');
 r=await rpc(A,'send_invite',{target:B.id,p_game:'pool',p_code:'ABC234'});check(!r.ok,'cannot invite after block / not friends');
 r=await rpc(A,'search_players',{q:pb.username});check(r.ok&&!r.j.some(p=>p.id===B.id),'A no longer finds B');
 r=await rpc(A,'friend_request',{target:B.id});check(!r.ok,'A cannot send a request to B');r=await rpc(A,'follow',{target:B.id});check(!r.ok,'A cannot follow B');
 r=await rpc(B,'unblock_user',{target:A.id});check(r.ok,'B unblocks');r=await rpc(A,'search_players',{q:pb.username});check(r.ok&&r.j.some(p=>p.id===B.id),'A finds B again');
 await rpc(A,'friend_remove',{other:B.id});
 console.log(bad.length?'FAILED: '+bad.join('; '):'ALL PASSED');process.exit(bad.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
