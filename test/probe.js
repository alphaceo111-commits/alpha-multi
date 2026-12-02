// Which test email domains does the server accept, and is email confirmation switched off? (no secrets needed)
const U='https://vosquzjdskvtxhknufqp.supabase.co',K='sb_publishable_xAKNLacNPNEpBMaojWimLA_s6_37rFC';
const call=async(p,o={})=>{const r=await fetch(U+p,{method:o.method||'GET',headers:{apikey:K,...(o.token?{Authorization:'Bearer '+o.token}:{}),...(o.body?{'Content-Type':'application/json'}:{})},body:o.body?JSON.stringify(o.body):undefined});const t=await r.text();let j=null;try{j=JSON.parse(t)}catch(e){}return{status:r.status,j,t}};
(async()=>{const s=await call('/auth/v1/settings');console.log('settings status',s.status,'email provider on:',s.j&&s.j.external&&s.j.external.email,'auto-confirm (no email needed):',s.j&&s.j.mailer_autoconfirm,'signup disabled:',s.j&&s.j.disable_signup);
 for(const d of['mailinator.com','yopmail.com','guerrillamail.com','test.com','alphamulti.test']){const u='ciprobe'+Math.random().toString(36).slice(2,8);const r=await call('/auth/v1/signup',{method:'POST',body:{email:`${u}@${d}`,password:'Probe-'+u+'-pw1',data:{username:u,display_name:'Probe'}}});
  const ok=r.status===200&&r.j&&r.j.access_token;console.log(d,'->',r.status,ok?'signed in':(r.j&&(r.j.error_code||r.j.msg)||r.t.slice(0,100)));
  if(ok)await call('/rest/v1/rpc/delete_my_account',{method:'POST',token:r.j.access_token,body:{}})}})();
