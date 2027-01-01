/* SPF app: install it on a phone, and turn notifications on or off.
   Home shows a card to get the app or switch on notifications; My family has the full controls. */
(()=>{
const $=id=>document.getElementById(id);
const ua=navigator.userAgent, iOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1), android=/Android/i.test(ua), mobile=iOS||android;
const standalone=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const canPush="serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const ls={get(k){ try{ return localStorage.getItem(k); }catch(_){ return null; } },set(k,v){ try{ localStorage.setItem(k,v); }catch(_){} }};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const KINDS=[["notices","New notices"],["worship","Worship team (only if you're in it)"],["quiz","Bible quiz"]];
let deferred=null, PUB=null, SUB=null, PREF=null, ready=false;

if("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(()=>{});
addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); deferred=e; draw(); });
addEventListener("appinstalled",()=>{ deferred=null; draw(); });

const u8=b=>{ const p="=".repeat((4-b.length%4)%4), s=atob((b+p).replace(/-/g,"+").replace(/_/g,"/")); return Uint8Array.from(s,c=>c.charCodeAt(0)); };
async function pub(){ if(PUB!==null) return PUB; try{ const { data } = await sb.from("settings").select("data").eq("id","push").maybeSingle(); PUB=(data&&data.data&&data.data.vapid_public)||""; }catch(_){ PUB=""; } return PUB; }
async function current(){ if(!canPush) return null; try{ const r=await navigator.serviceWorker.ready; return await r.pushManager.getSubscription(); }catch(_){ return null; } }
async function save(s){ const j=s.toJSON(); const { error } = await sb.rpc("push_save",{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_ua:navigator.userAgent}); if(error) throw error; }
async function turnOn(){ const k=await pub(); if(!k) return alert("Notifications aren't switched on for the church yet. The treasurer is finishing the setup.");
  const p=await Notification.requestPermission(); if(p!=="granted"){ draw(); return; }
  const r=await navigator.serviceWorker.ready; let s=await r.pushManager.getSubscription();
  if(!s) s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(k)});
  await save(s); SUB=s; draw(); }
async function turnOff(){ const s=await current(); if(s){ await sb.rpc("push_remove",{p_endpoint:s.endpoint}); try{ await s.unsubscribe(); }catch(_){} } SUB=null; draw(); }
async function prefs(){ if(PREF) return PREF; const em=(window.SPF_ME&&SPF_ME.email)||"";
  const { data } = await sb.from("notify_prefs").select("*").eq("email",em).maybeSingle(); PREF=data||{email:em,kinds:KINDS.map(k=>k[0]),email_backup:false}; return PREF; }

const shareIc='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
const card=(inner)=>`<div style="display:flex;gap:14px;align-items:flex-start"><img src="/assets/icon-192.png" alt="" width="52" height="52" style="border-radius:14px;flex:none;box-shadow:0 2px 8px rgba(0,0,0,.12)"><div style="flex:1;min-width:0">${inner}</div></div>`;

function homeCard(){ const el=$("app-card"); if(!el) return; let h="";
  const snooze=+ls.get("spf-app-snooze")||0, quiet=Date.now()<snooze;
  if(!standalone()&&mobile&&!quiet){
    h=card(`<h3 style="margin:0">Get the SPF app</h3>${android?(deferred?`<p class="small muted" style="margin:4px 0 10px">Put SPF on your home screen. It opens like an app and can tell you about new notices and your worship Sundays.</p><button class="btn gold" id="ap-inst">Install the app</button>`
      :`<p class="small muted" style="margin:4px 0 0">In Chrome, tap <b>⋮</b> at the top right, then <b>Install app</b> or <b>Add to Home screen</b>.</p>`)
      :`<p class="small muted" style="margin:4px 0 6px">It opens like an app and can send you notifications.</p><ol class="small" style="margin:0;padding-left:20px;line-height:1.8"><li>Tap ${shareIc} <b>Share</b> at the bottom of Safari</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b></li><li>Open SPF from the new icon and turn on notifications</li></ol>`}
      <div style="display:flex;gap:14px;margin-top:8px;flex-wrap:wrap"><a class="small" href="/app/" style="font-weight:700">Step-by-step guide</a><button class="link small" id="ap-later">Not now</button></div>`);
  } else if(canPush&&ready&&PUB&&!SUB&&Notification.permission==="default"&&!quiet&&(standalone()||!iOS)){
    h=card(`<h3 style="margin:0">Turn on notifications</h3><p class="small muted" style="margin:4px 0 10px">Hear about new notices, the Bible quiz, and your worship Sundays. You choose what, under My family.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><button class="btn gold" id="ap-on">Turn on</button><button class="link small" id="ap-later">Not now</button></div>`);
  }
  el.innerHTML=h; el.hidden=!h; }

async function famCard(){ const el=$("nf-card"); if(!el) return; const P=await prefs(), perm=canPush?Notification.permission:"none";
  const state=!canPush?(iOS&&!standalone()?"ios":"none"):SUB?"on":perm==="denied"?"blocked":"off";
  const msg={on:"On for this phone.",off:"Off on this phone.",blocked:"Blocked for this site. To allow them, change it in your phone's settings for this app or browser, then come back.",
    ios:"On iPhone, notifications work once SPF is on your Home Screen. Tap Share, then Add to Home Screen, and open SPF from the icon.",none:"This browser can't show notifications. Try Chrome on Android, or SPF from your iPhone Home Screen."}[state];
  el.innerHTML=`<h3 style="margin:0">Notifications</h3><p class="small ${state==="on"?"":"muted"}" style="margin:4px 0 10px;${state==="on"?"color:#1d6b4f;font-weight:700":""}">${esc(msg)}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">${state==="off"?`<button class="btn sm gold" id="nf-on">Turn on for this phone</button>`:""}${state==="on"?`<button class="btn sm" id="nf-test">Send me a test</button><button class="btn sm line" id="nf-off">Turn off for this phone</button>`:""}</div>
    <p class="small" style="font-weight:700;margin:0 0 6px">Tell me about</p>
    ${KINDS.map(([k,l])=>`<label class="small" style="display:flex;gap:10px;align-items:center;padding:6px 0"><input type="checkbox" data-nk="${k}" ${(P.kinds||[]).includes(k)?"checked":""} style="width:20px;height:20px"> ${esc(l)}</label>`).join("")}
    <label class="small" style="display:flex;gap:10px;align-items:center;padding:6px 0;border-top:1px solid var(--ash-m);margin-top:6px;padding-top:10px"><input type="checkbox" id="nf-mail" ${P.email_backup?"checked":""} style="width:20px;height:20px"> Email me as well</label>
    <p class="small muted" style="margin:4px 0 0">Worship team messages come by email anyway if you don't have notifications on.</p>`;
  el.hidden=false; }

function draw(){ homeCard(); famCard().catch(()=>{}); }

document.addEventListener("click",async e=>{ const t=e.target.closest("button"); if(!t) return;
  try{
    if(t.id==="ap-inst"&&deferred){ deferred.prompt(); await deferred.userChoice; deferred=null; return draw(); }
    if(t.id==="ap-later"){ ls.set("spf-app-snooze",String(Date.now()+14*864e5)); return draw(); }
    if(t.id==="ap-on"||t.id==="nf-on"){ t.disabled=true; await turnOn(); return; }
    if(t.id==="nf-off"){ t.disabled=true; await turnOff(); return; }
    if(t.id==="nf-test"){ t.disabled=true; const { error } = await sb.rpc("notify_test"); if(error) throw error; t.textContent="Sent. It should arrive within a minute"; return; }
  }catch(err){ console.error(err); alert("That didn't work. Please try again."); draw(); } });
document.addEventListener("change",async e=>{ const t=e.target; if(!t.matches("[data-nk],#nf-mail")) return; const P=await prefs();
  const kinds=[...document.querySelectorAll("[data-nk]")].filter(x=>x.checked).map(x=>x.dataset.nk), email_backup=$("nf-mail").checked;
  const { error } = await sb.from("notify_prefs").upsert({email:P.email,kinds,email_backup,updated_at:new Date().toISOString()}); if(error){ alert("Couldn't save that."); return; }
  PREF={...P,kinds,email_backup}; });

window.SPFNotify={ async init(){ await pub(); SUB=await current();
    if(SUB&&Notification.permission==="granted") save(SUB).catch(()=>{});   // keeps this phone linked to whoever is signed in
    ready=true; draw(); } };
if(window.SPF_ME) SPFNotify.init();
})();
