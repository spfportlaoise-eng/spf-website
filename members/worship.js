/* SPF members area: the worship rota.
   Team: mark availability for each Sunday, see the plan, vote on practice times, add songs.
   Coordinator: picks the team for each Sunday, sets practice, builds the set list, manages roles.
   Pastor: sees the plans. Everyone else never sees this tab. */
(()=>{
const sec=document.querySelector('[data-p="worship"]'); if(!sec) return;
const W={ me:null, email:"", month:null, view:"plan", people:[], roles:[], svc:{}, avail:[], slots:[], hist:[], votes:[], set:[], songs:[], allSet:[], skills:[], swaps:[], conf:{}, q:"", lang:"", swapFor:null };
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0"), ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const dOf=s=>{ const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); };
const dayShort=s=>{ const d=dOf(s); return `${DAYS[d.getDay()].slice(0,3)} ${d.getDate()} ${MONTHS[d.getMonth()].slice(0,3)}`; };
const dayLong=s=>{ const d=dOf(s); return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const when=s=>{ if(!s) return ""; const d=new Date(s); if(isNaN(d)) return s; const h=d.getHours(), m=d.getMinutes();
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}, ${(h%12)||12}${m?":"+pad(m):""}${h<12?"am":"pm"}`; };
const LANGS=["Malayalam","English","Tamil","Hindi","Telugu","Other"];
const coord=()=>W.me==="coord", team=()=>W.me==="coord"||W.me==="team";
const nm=e=>{ const p=W.people.find(x=>x.email===e); return p?p.name:(e||""); };
const first=e=>nm(e).split(/\s+/)[0];
const fail=(e,what)=>{ console.error(e); alert(`Couldn't ${what}. Please try again.`); };


/* ---------- dates and lookups ---------- */
function startMonth(){ const t=new Date(); t.setHours(0,0,0,0); const s=new Date(t); s.setDate(t.getDate()+((7-t.getDay())%7)); return `${s.getFullYear()}-${pad(s.getMonth()+1)}`; }
function monthDays(){ const [y,m]=W.month.split("-").map(Number), out=[]; const d=new Date(y,m-1,1);
  while(d.getMonth()===m-1){ if(d.getDay()===0) out.push(ymd(d)); d.setDate(d.getDate()+1); }
  Object.keys(W.svc).forEach(k=>{ if(k.startsWith(W.month)&&!out.includes(k)) out.push(k); }); return out.sort(); }
const inMonth=r=>String(r.day).startsWith(W.month), dk=r=>String(r.day).slice(0,10);
const lockAt=d=>{ const x=dOf(d); return new Date(x.getFullYear(),x.getMonth(),x.getDate()-6,20,0); };   // 8pm on the Monday before
const isOpen=d=>Date.now()<lockAt(d).getTime()&&!(W.svc[d]&&W.svc[d].locked_at);
const lockText=d=>{ const l=lockAt(d); return `${DAYS[l.getDay()].slice(0,3)} ${l.getDate()} ${MONTHS[l.getMonth()].slice(0,3)}, 8pm`; };
const minus7=d=>{ const x=dOf(d); x.setDate(x.getDate()-7); return ymd(x); };

async function load(){
  const [y,m]=W.month.split("-").map(Number), a=`${W.month}-01`, b=ymd(new Date(y,m,0)), h=ymd(new Date(y,m-4,1));
  const q=(t,from)=>sb.from(t).select("*").gte("day",from||a).lte("day",b);
  const [pp,rr,sv,av,sl,vo,st2,so,sk,sw,cf]=await Promise.all([sb.rpc("worship_people"),sb.from("w_roles").select("*").order("sort"),q("w_services"),q("w_avail"),q("w_slots",h),q("w_pvotes"),
    sb.from("w_set").select("*").order("seq"),sb.from("w_songs").select("*").order("title"),sb.from("w_skills").select("*"),sb.from("w_swaps").select("*").eq("status","open"),sb.from("w_conf").select("*").maybeSingle()]);
  W.people=pp.data||[]; W.roles=(rr.data||[]).sort((x,z)=>(z.lead?1:0)-(x.lead?1:0)||x.sort-z.sort||x.id-z.id);
  W.svc=Object.fromEntries((sv.data||[]).filter(inMonth).map(r=>[dk(r),r]));
  W.avail=(av.data||[]).filter(inMonth); W.hist=(sl.data||[]).filter(r=>dk(r)<=b); W.slots=W.hist.filter(inMonth); W.votes=(vo.data||[]).filter(inMonth);
  W.allSet=st2.data||[]; W.set=W.allSet.filter(inMonth); W.songs=so.data||[]; W.skills=sk.data||[]; W.swaps=sw.data||[]; W.conf=cf.data||{};
}
const st=(d,e)=>{ const r=W.avail.find(x=>dk(x)===d&&x.email===e); return r?r.status:""; };
const note=(d,e)=>{ const r=W.avail.find(x=>dk(x)===d&&x.email===e); return r&&r.note||""; };
const slotAt=(d,rid,seq)=>{ const r=W.hist.find(x=>dk(x)===d&&+x.role_id===+rid&&+x.seq===+seq); return r?r.email:""; };
const dayTeam=d=>W.hist.filter(x=>dk(x)===d);
const mine=d=>dayTeam(d).filter(x=>x.email===W.email).map(x=>({role:W.roles.find(r=>+r.id===+x.role_id),seq:x.seq})).filter(x=>x.role);
const leadRole=()=>W.roles.find(r=>r.lead);
const leaderOf=d=>{ const L=leadRole(); return L?slotAt(d,L.id,1):""; };
const isLeadOf=d=>!!W.email&&leaderOf(d)===W.email;
const canPrac=d=>coord()||isLeadOf(d);
const extraFor=(d,r)=>+(((W.svc[d]||{}).extra||{})[r.id]||0);
const slotsFor=(d,r)=>(+r.slots||1)+extraFor(d,r);
const skilled=rid=>{ const L=W.skills.filter(k=>+k.role_id===+rid).map(k=>k.email); return L.length?L:W.people.map(p=>p.email); };
const canDo=(e,rid)=>skilled(rid).includes(e);
const setOf=d=>W.set.filter(x=>dk(x)===d).sort((a,b)=>a.seq-b.seq);
const song=id=>W.songs.find(s=>+s.id===+id)||{title:"(removed song)"};
const prac=d=>(W.svc[d]&&W.svc[d].practice)||{};
const roleName=id=>(W.roles.find(r=>+r.id===+id)||{}).name||"";
const served=e=>W.hist.filter(x=>x.email===e).length;

const CSS=`<style>
.wv{display:inline-flex;border:1px solid var(--line);border-radius:999px;overflow:hidden;background:#fff}
.wv button{border:0;background:none;padding:8px 14px;font-weight:700;font-size:14px;color:var(--mute);cursor:pointer}.wv button[aria-pressed=true]{background:var(--db);color:#fff}
.wmo{display:flex;align-items:center;gap:6px}.wmo b{font-family:Lora,serif;font-size:22px;min-width:170px;text-align:center}
.wmo button{width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:#fff;font-size:18px;cursor:pointer}
.av{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px 0;border-bottom:1px solid var(--ash-m)}.av:last-child{border:0}
.av .dd{min-width:110px;font-weight:700}.av .dd small{display:block;font-weight:600;color:var(--teal);font-size:12.5px}
.yn{display:inline-flex;gap:6px}.yn button{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:9px 16px;font-weight:700;font-size:14.5px;cursor:pointer;color:var(--mute)}
.yn button[data-s=yes][aria-pressed=true]{background:#1d6b4f;border-color:#1d6b4f;color:#fff}
.yn button[data-s=maybe][aria-pressed=true]{background:#E3A750;border-color:#E3A750;color:#002F45}
.yn button[data-s=no][aria-pressed=true]{background:#8a2c17;border-color:#8a2c17;color:#fff}
.av input{flex:1;min-width:150px;font-size:14px;min-height:40px}
.wg{overflow-x:auto}.wg table{border-collapse:collapse;width:100%;font-size:14px}.wg th,.wg td{padding:8px 6px;text-align:center;border-bottom:1px solid var(--ash-m)}
.wg th:first-child,.wg td:first-child{text-align:left;white-space:nowrap}.wg th{font-size:12.5px;color:var(--mute);font-weight:700}
.c{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:8px;font-weight:800;font-size:13px}
.c.yes{background:#e6f4ee;color:#1d6b4f}.c.maybe{background:#fbefd9;color:#8a5a12}.c.no{background:#fdeeea;color:#8a2c17}.c.none{background:var(--ash-l);color:#9aa5a3}
.wd{margin-top:18px}.wd h3{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.fin{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;border-radius:999px;padding:4px 10px;background:#e6f4ee;color:#1d6b4f}
.fin.d{background:var(--ash-l);color:var(--mute)}
.w3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px;margin-top:10px}
.w3 h4{margin:0 0 8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--earth-d)}
.rl{display:grid;grid-template-columns:120px 1fr;gap:8px;align-items:center;margin-bottom:8px}.rl label{font-weight:700;font-size:14px}
.rl select{min-height:42px;font-size:14.5px;width:100%}.rl .who{font-weight:600}
.wn{font-size:12.5px;color:#8a2c17;grid-column:2;margin-top:-4px}
.po{border:1px solid var(--ash-m);border-radius:12px;padding:10px 12px;margin-bottom:8px}.po.lock{border-color:#1d6b4f;background:#f2fbf7}
.po b{display:block}.po small{color:var(--mute)}
.sl{counter-reset:s;margin:0;padding:0;list-style:none}.sl li{display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--ash-m)}
.sl li:before{counter-increment:s;content:counter(s);width:24px;height:24px;border-radius:50%;background:var(--ash-l);display:grid;place-items:center;font-size:12px;font-weight:800;flex:none}
.sl .t{flex:1;min-width:0}.sl .t b{display:block;font-size:14.5px}.sl .t small{color:var(--mute)}
.ib{border:1px solid var(--line);background:#fff;border-radius:8px;width:32px;height:32px;cursor:pointer;font-weight:800;color:var(--db);flex:none}
.sg{display:grid;grid-template-columns:1fr 1fr;gap:12px}.sg .card{padding:14px 16px}
.sg h4{margin:0;font-size:16px}.sg .m{font-size:13px;color:var(--mute);margin-top:2px}.sg .lk{display:flex;gap:12px;margin-top:8px;font-size:14px;font-weight:700}
.wf{display:grid;grid-template-columns:1fr 1fr;gap:10px}.wf .wall{grid-column:1/-1}.wf label{font-size:13px;font-weight:700;display:block;margin-bottom:4px}
.wf input,.wf select,.wf textarea{width:100%}
.rr{display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--ash-m)}.rr input{flex:1;min-height:40px}.rr select{width:auto}
@media(max-width:1000px){.w3{grid-template-columns:1fr}}
@media(max-width:700px){.sg,.wf{grid-template-columns:1fr}.rl.e{grid-template-columns:1fr}.rl.e .wn{grid-column:1}.rl{grid-template-columns:130px 1fr;margin-bottom:6px}.av .dd{min-width:0;width:100%}}
.chip{display:inline-block;font-size:12px;font-weight:800;letter-spacing:.04em;border-radius:999px;padding:4px 10px;background:#e8eefc;color:#2b4aa0}
.lk{font-size:12.5px;color:var(--mute);font-weight:600}
.sw{background:#fff8ec;border:1.5px solid #E3A750;border-radius:14px;padding:14px 16px;margin-bottom:12px}
.rule{background:var(--ash-l);border-radius:12px;padding:10px 14px;font-size:14px;margin-bottom:14px}
.sk td,.sk th{text-align:center}.sk td:first-child,.sk th:first-child{text-align:left}.sk input{width:20px;height:20px}
.mine{background:#f2fbf7;border-radius:10px;padding:8px 10px;margin:-2px 0 8px;grid-column:1/-1}
</style>`;


function head(){ const [y,m]=W.month.split("-").map(Number);
  return `<div class="hello" style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:flex-end"><div><h1>Worship</h1>
    <p>${coord()?"Suggest a fair team from who is free, then adjust it.":W.me==="pastor"?"The choir and music team for each Sunday.":"Mark the whole month, and see who's on each Sunday."}</p></div>
    <div class="wv" role="group" aria-label="Worship sections">${[["plan","Rota"],["songs","Songs"],...(coord()?[["setup","Team setup"]]:[])].map(([k,l])=>`<button type="button" data-wv="${k}" aria-pressed="${W.view===k}">${l}</button>`).join("")}</div></div>
    ${W.view==="plan"?`<div class="wmo" style="margin:4px 0 14px"><button type="button" data-mo="-1" aria-label="Previous month">‹</button><b>${MONTHS[m-1]} ${y}</b><button type="button" data-mo="1" aria-label="Next month">›</button></div>`:""}`; }

function swapCards(){ if(!team()) return "";
  const forMe=W.swaps.filter(s=>s.from_email!==W.email&&isOpen(dk(s))&&(s.to_email===W.email||(!s.to_email&&canDo(W.email,s.role_id)&&["yes","maybe"].includes(st(dk(s),W.email))&&!dayTeam(dk(s)).some(x=>x.email===W.email))));
  return forMe.map(s=>`<div class="sw"><b>Can you cover ${esc(roleName(s.role_id))} on ${esc(dayLong(dk(s)))}?</b><p class="small" style="margin:4px 0 10px">${esc(nm(s.from_email))} can't make it${s.to_email?" and asked you":""}. Changes close ${esc(lockText(dk(s)))}.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-sy="${s.id}">Yes, I'll cover</button>${s.to_email?`<button type="button" class="btn sm line" data-sn="${s.id}">I can't</button>`:""}</div></div>`).join(""); }

function availCard(days){ if(!team()) return "";
  const openDays=days.filter(isOpen), left=openDays.filter(d=>!st(d,W.email)).length;
  return `<div class="card" ${left?'style="border-color:#E3A750"':""}><h3 style="margin:0">Your availability</h3>
    <p class="small muted" style="margin:4px 0 4px">${left?`Please mark the whole month. ${left} still to mark.`:"All marked, thank you. You can change it until each Sunday locks."}</p>
    ${days.map(d=>{ const s=st(d,W.email), on=mine(d), open=isOpen(d); return `<div class="av"><div class="dd">${esc(dayShort(d))}${W.svc[d]&&W.svc[d].youth?`<small>Youth Sunday</small>`:""}${W.svc[d]&&W.svc[d].title?`<small>${esc(W.svc[d].title)}</small>`:""}${on.length?`<small>You're on ${esc(on.map(x=>x.role.name).join(" and "))}</small>`:""}</div>
      ${open?`<div class="yn" role="group" aria-label="${esc(dayLong(d))}">${[["yes","Yes"],["maybe","Maybe"],["no","No"]].map(([k,l])=>`<button type="button" data-av="${d}" data-s="${k}" aria-pressed="${s===k}">${l}</button>`).join("")}</div>
      <input type="text" data-an="${d}" value="${esc(note(d,W.email))}" placeholder="Note, e.g. free after 11" aria-label="Note for ${esc(dayLong(d))}">`
      :`<span class="lk">${s?`You said ${s==="yes"?"yes":s==="maybe"?"maybe":"no"}. `:""}Locked</span>`}</div>`; }).join("")}</div>`; }

function gridCard(days){ if(!W.people.length) return `<div class="card wd"><p class="muted">No one is in the worship team yet. The treasurer or secretary adds people on the Access page.</p></div>`;
  return `<div class="card wd"><h3 style="margin:0">Who's free</h3><p class="small muted" style="margin:4px 0 6px">Y yes, ? maybe, N no, a dash means not marked yet. The last column counts turns in the last three months.</p><div class="wg"><table>
    <thead><tr><th>Name</th>${days.map(d=>`<th>${esc(dayShort(d).replace(/^\w+ /,""))}${W.svc[d]&&W.svc[d].youth?"<br>Youth":""}</th>`).join("")}<th>Turns</th></tr></thead><tbody>
    ${W.people.map(p=>`<tr><td>${esc(p.name)}</td>${days.map(d=>{ const s=st(d,p.email), n=note(d,p.email);
      return `<td><span class="c ${s||"none"}" title="${esc(n)}">${s==="yes"?"Y":s==="maybe"?"?":s==="no"?"N":"–"}</span></td>`; }).join("")}<td>${served(p.email)}</td></tr>`).join("")}
    <tr><td><b>Free</b></td>${days.map(d=>`<td><b>${W.people.filter(p=>st(d,p.email)==="yes").length}</b></td>`).join("")}<td></td></tr></tbody></table></div></div>`; }

function opts(d,r,cur){ const prevLead=r.lead?leaderOf(minus7(d)):"", g={yes:[],maybe:[],"":[],no:[]};
  W.people.filter(p=>canDo(p.email,r.id)||p.email===cur).forEach(p=>g[st(d,p.email)].push(p));
  const o=(p,l)=>`<option value="${esc(p.email)}" ${p.email===cur?"selected":""}>${esc(p.name)}${l}${p.email===prevLead?" (led last week)":""}</option>`;
  return `<option value="">Nobody yet</option>${[["yes","Free",""],["maybe","Maybe"," (maybe)"],["","Not marked yet"," (not marked)"],["no","Can't make it"," (can't)"]].filter(([k])=>g[k].length)
    .map(([k,l,t])=>`<optgroup label="${l}">${g[k].map(p=>o(p,t)).join("")}</optgroup>`).join("")}`; }

function teamBlock(d){ const open=isOpen(d), count={}; dayTeam(d).forEach(x=>count[x.email]=(count[x.email]||0)+1);
  const prevLead=leaderOf(minus7(d)), youth=W.svc[d]&&W.svc[d].youth;
  return W.roles.map(r=>{ const n=slotsFor(d,r);
    const rows=Array.from({length:n},(_,i)=>{ const seq=i+1, e=slotAt(d,r.id,seq), lab=n>1?`${r.name} ${seq}`:r.name, sx=e?st(d,e):"";
      const warn=!e?"":sx==="no"?`${first(e)} said they can't make it`:count[e]>1?`${first(e)} is in two roles`:r.lead&&e===prevLead?`${first(e)} led last week`:"";
      const sw=W.swaps.find(s=>dk(s)===d&&+s.role_id===+r.id&&+s.seq===seq);
      const mineHere=e&&e===W.email&&!coord();
      return `<div class="rl${coord()?" e":""}"><label ${coord()?`for="sl-${d}-${r.id}-${seq}"`:""}>${esc(lab)}</label>${coord()?`<select id="sl-${d}-${r.id}-${seq}" data-sl="${d}|${r.id}|${seq}">${opts(d,r,e)}</select>`:`<span class="who">${e?esc(nm(e)):'<span class="muted">Not set yet</span>'}</span>`}
        ${warn?`<span class="wn">${esc(warn)}</span>`:""}
        ${sw?`<span class="wn" style="color:#8a5a12">${esc(first(sw.from_email))} asked ${sw.to_email?esc(first(sw.to_email)):"the team"} to cover${sw.from_email===W.email||coord()?` · <button type="button" class="link small" data-sc="${sw.id}">Cancel the ask</button>`:""}</span>`:""}
        ${mineHere&&open&&!sw?`<div class="mine">${W.swapFor===`${d}|${r.id}|${seq}`?`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select data-swto="${d}|${r.id}|${seq}" style="min-height:40px;flex:1;min-width:150px"><option value="">Anyone who's free</option>${W.people.filter(p=>p.email!==W.email&&canDo(p.email,r.id)&&!dayTeam(d).some(x=>x.email===p.email)).map(p=>`<option value="${esc(p.email)}">${esc(p.name)}${st(d,p.email)==="yes"?" (free)":st(d,p.email)==="maybe"?" (maybe)":""}</option>`).join("")}</select><button type="button" class="btn sm" data-swgo="${d}|${r.id}|${seq}">Ask</button><button type="button" class="link small" data-swx="1">Cancel</button></div>`
          :`<button type="button" class="link small" data-swp="${d}|${r.id}|${seq}">Can't make it? Ask someone to swap</button>`}</div>`:""}</div>`; }).join("");
    return rows+(coord()&&(+r.slots>1||extraFor(d,r))?`<div class="rl e"><span></span><span class="small"><button type="button" class="link small" data-ex="${d}|${r.id}|1">+ one more ${esc(r.name.toLowerCase().replace(/s$/,""))}</button>${extraFor(d,r)?` · <button type="button" class="link small" data-ex="${d}|${r.id}|-1">one fewer</button>`:""}</span></div>`:""); }).join("")
    +(youth&&W.conf.youth_lead?`<p class="small muted" style="margin:4px 0 0">Youth Sunday: ${esc(nm(W.conf.youth_lead))} leads if he's free.</p>`:""); }

function dayCard(d){ const s=W.svc[d]||{}, P=prac(d), on=dayTeam(d), rostered=new Set(on.map(x=>x.email)), open=isOpen(d);
  if(!coord()&&!on.length&&!setOf(d).length&&!(P.opts||[]).filter(Boolean).length&&!P.locked)
    return `<div class="card wd" style="padding:14px 18px"><h3 style="margin:0;font-size:18px">${esc(dayLong(d))}${s.title?` · ${esc(s.title)}`:""} ${s.youth?'<span class="chip">Youth Sunday</span>':""} <span class="fin d">Not planned yet</span></h3></div>`;
  const O=(P.opts||[]).filter(Boolean), canVote=team()&&(rostered.has(W.email)||canPrac(d)), lead=leaderOf(d);
  const practice=`${P.locked?`<div class="po lock"><b>${esc(when(P.locked))}</b><small>at ${esc(P.place||"Church")}. Locked in.</small></div>`:""}
    ${!P.locked?O.map(o=>{ const v=W.votes.filter(x=>dk(x)===d&&x.opt===o), me=v.some(x=>x.email===W.email);
      return `<div class="po"><b>${esc(when(o))}</b><small>${v.length?`${v.length} can: ${esc(v.map(x=>first(x.email)).join(", "))}`:"No one has said yet"}</small>
        <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">${canVote?`<button type="button" class="btn sm ${me?"":"line"}" data-pv="${d}|${esc(o)}">${me?"Suits me ✓":"Suits me"}</button>`:""}${canPrac(d)?`<button type="button" class="btn sm line" data-pl="${d}|${esc(o)}">Lock this one</button>`:""}</div></div>`; }).join(""):""}
    ${!P.locked&&!O.length?`<p class="small muted">${canPrac(d)?"Suggest a few times. The team taps what suits them, then you lock one in.":lead?`${esc(first(lead))} will set the practice time.`:"The choir leader sets the practice time."}</p>`:""}
    ${canPrac(d)?`<details><summary class="small" style="cursor:pointer;font-weight:700;margin-top:6px">${P.locked?"Change practice":"Suggest times"}</summary>
      <div style="display:grid;gap:8px;margin-top:8px">${[0,1,2].map(i=>`<input type="datetime-local" data-po="${d}" value="${esc((P.opts||[])[i]||"")}" aria-label="Practice option ${i+1}">`).join("")}
      <input type="text" data-pp="${d}" value="${esc(P.place||"Church")}" aria-label="Where" placeholder="Where">
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-ps="${d}">Save times</button>${P.locked?`<button type="button" class="btn sm line" data-pu="${d}">Unlock</button>`:""}</div></div></details>`:""}`;
  const S=setOf(d);
  const songs=`${S.length?`<ol class="sl">${S.map((x,i)=>{ const g=song(x.song_id); return `<li><div class="t"><b>${esc(g.title)}</b><small>${[x.key||g.key?`Key ${x.key||g.key}`:"",g.lang].filter(Boolean).map(esc).join(" · ")}${g.link?` · <a href="${esc(g.link)}" target="_blank" rel="noopener">Listen</a>`:""}</small></div>
      ${coord()?`<button type="button" class="ib" data-su="${d}|${i}" aria-label="Move up" ${i?"":"disabled"}>↑</button><button type="button" class="ib" data-sx="${d}|${i}" aria-label="Remove">×</button>`:""}</li>`; }).join("")}</ol>`:`<p class="small muted">No songs yet.</p>`}
    ${coord()?(W.songs.length?`<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><select data-sa="${d}" style="flex:1;min-width:160px;min-height:40px" aria-label="Add a song"><option value="">Add a song…</option>${W.songs.map(g=>`<option value="${g.id}">${esc(g.title)}${g.lang?` (${esc(g.lang)})`:""}</option>`).join("")}</select>
      <input type="text" data-sk="${d}" placeholder="Key" style="width:70px;min-height:40px" aria-label="Key"><button type="button" class="btn sm" data-sb="${d}">Add</button></div>`:`<p class="small muted">Add songs to the library first, under Songs.</p>`):""}`;
  return `<div class="card wd"><h3 style="margin:0">${esc(dayLong(d))}${s.title?` · ${esc(s.title)}`:""} ${s.youth?'<span class="chip">Youth Sunday</span>':""} <span class="fin ${open?"d":""}">${open?"Planning":"Locked"}</span></h3>
    <p class="lk" style="margin:4px 0 0">${open?`Changes and swaps close ${esc(lockText(d))}.`:"Locked. The team has been told."}</p>
    <div class="w3"><div><h4>Team</h4>${teamBlock(d)}</div><div><h4>Practice</h4>${practice}</div><div><h4>Songs</h4>${songs}</div></div>
    ${coord()||isLeadOf(d)?`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--ash-m)">
      <button type="button" class="btn sm gold" data-wa="${d}">Send on WhatsApp</button>
      ${coord()?`<button type="button" class="btn sm line" data-yo="${d}">${s.youth?"Not a youth Sunday":"Make it a youth Sunday"}</button>${dOf(d).getDay()!==0?`<button type="button" class="btn sm line" data-sd="${d}">Remove this service</button>`:""}`:""}</div>`:""}</div>`; }

function planView(){ const days=monthDays(), empty=days.filter(isOpen).reduce((n,d)=>n+W.roles.reduce((m,r)=>m+Array.from({length:slotsFor(d,r)},(_,i)=>slotAt(d,r.id,i+1)?0:1).reduce((a,b)=>a+b,0),0),0);
  return `${swapCards()}<div class="rule">Everyone marks the whole month. Each Sunday locks at 8pm on the Monday before, and everyone on it is told. Until then you can change your answer or ask someone to swap.</div>
    ${coord()&&empty?`<div class="card" style="margin-bottom:16px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><h3 style="margin:0">${empty} spot${empty===1?"":"s"} to fill this month</h3><p class="small muted" style="margin:4px 0 0">Fills empty spots from people who said yes, sharing turns fairly. The same choir leader never leads two Sundays running. You can change anything after.</p></div><button type="button" class="btn gold" id="w-suggest">Suggest a team</button></div>`:""}
    ${availCard(days)}${team()||W.me==="pastor"?gridCard(days):""}${days.map(dayCard).join("")}
    ${coord()?`<div class="card wd"><h3 style="margin:0">Add a special service</h3><p class="small muted" style="margin:4px 0 8px">For Christmas, Good Friday, a baptism or anything outside a Sunday. The team marks availability for it like a Sunday.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><input type="date" id="w-sd" style="min-height:42px"><input type="text" id="w-st" placeholder="e.g. Watchnight service" style="flex:1;min-width:180px;min-height:42px"><button type="button" class="btn sm" id="w-sa">Add</button></div></div>`:""}`; }

function lastSung(id){ const r=W.allSet.filter(x=>+x.song_id===+id).map(x=>String(x.day).slice(0,10)).sort(); return {n:r.length,last:r[r.length-1]}; }
function songsView(){ const q=W.q.toLowerCase(), L=W.songs.filter(g=>(!W.lang||g.lang===W.lang)&&(!q||`${g.title} ${g.artist||""}`.toLowerCase().includes(q)));
  const ed=W.edit, E=ed&&ed!=="new"?W.songs.find(g=>+g.id===+ed)||{}:{};
  return `${team()?`<div class="card" style="margin-bottom:16px">${ed?`<h3 style="margin:0 0 10px">${ed==="new"?"Add a song":"Edit song"}</h3>
      <div class="wf"><div class="wall"><label for="sg-t">Title</label><input id="sg-t" value="${esc(E.title||"")}" placeholder="e.g. Ente Yeshu Enikku Nallavan"></div>
      <div><label for="sg-l">Language</label><select id="sg-l">${LANGS.map(l=>`<option ${E.lang===l?"selected":""}>${l}</option>`).join("")}</select></div>
      <div><label for="sg-k">Usual key</label><input id="sg-k" value="${esc(E.key||"")}" placeholder="e.g. G"></div>
      <div class="wall"><label for="sg-a">Artist or writer</label><input id="sg-a" value="${esc(E.artist||"")}"></div>
      <div><label for="sg-y">YouTube or Spotify link</label><input id="sg-y" type="url" value="${esc(E.link||"")}" placeholder="https://"></div>
      <div><label for="sg-c">Chords or lyrics link</label><input id="sg-c" type="url" value="${esc(E.chords||"")}" placeholder="https://"></div>
      <div class="wall"><label for="sg-n">Notes</label><textarea id="sg-n" rows="2" placeholder="e.g. Start slow, chorus twice at the end">${esc(E.notes||"")}</textarea></div></div>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button type="button" class="btn" id="sg-save">Save song</button><button type="button" class="btn line" id="sg-cancel">Cancel</button>
      ${ed!=="new"&&coord()?`<button type="button" class="btn line" id="sg-del" style="margin-left:auto;color:#8a2c17">Delete</button>`:""}</div>`
    :`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between"><div><h3 style="margin:0">Song library</h3><p class="small muted" style="margin:4px 0 0">${W.songs.length} song${W.songs.length===1?"":"s"}. Anyone in the team can add one.</p></div><button type="button" class="btn gold" id="sg-new">Add a song</button></div>`}</div>`:""}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><input type="search" id="sg-q" value="${esc(W.q)}" placeholder="Search songs" style="flex:1;min-width:180px;min-height:42px">
      <select id="sg-f" style="min-height:42px"><option value="">All languages</option>${LANGS.map(l=>`<option ${W.lang===l?"selected":""}>${l}</option>`).join("")}</select></div>
    ${L.length?`<div class="sg">${L.map(g=>{ const u=lastSung(g.id), can=coord()||(team()&&g.created_by===W.email);
      return `<div class="card"><div style="display:flex;gap:8px;justify-content:space-between"><h4>${esc(g.title)}</h4>${can?`<button type="button" class="ib" data-se="${g.id}" aria-label="Edit ${esc(g.title)}" style="width:auto;padding:0 10px;font-size:13px">Edit</button>`:""}</div>
        <div class="m">${[g.lang,g.key?`Key ${g.key}`:"",g.artist].filter(Boolean).map(esc).join(" · ")}</div>
        <div class="m">${u.n?`Sung ${u.n} time${u.n===1?"":"s"}, last on ${esc(dayShort(u.last))}`:"Not sung yet"}</div>
        ${g.notes?`<p class="small" style="margin:6px 0 0">${esc(g.notes)}</p>`:""}
        ${g.link||g.chords?`<div class="lk">${g.link?`<a href="${esc(g.link)}" target="_blank" rel="noopener">Listen</a>`:""}${g.chords?`<a href="${esc(g.chords)}" target="_blank" rel="noopener">Chords</a>`:""}</div>`:""}</div>`; }).join("")}</div>`
      :`<div class="card"><p class="muted" style="margin:0">${W.songs.length?"No songs match.":"No songs yet."}</p></div>`}`; }


function setupView(){ const L=leadRole();
  return `<div class="card"><h3 style="margin:0">Roles for each Sunday</h3><p class="small muted" style="margin:4px 0 8px">These are the dropdowns on every Sunday. Add guitar, drums or sound desk as the team grows. The number is the usual count; you can add one more on any Sunday.</p>
    ${W.roles.map((r,i)=>`<div class="rr"><input type="text" data-rn="${r.id}" value="${esc(r.name)}" aria-label="Role name">${r.lead?'<span class="chip">Leads</span>':""}<select data-rs="${r.id}" aria-label="How many">${[1,2,3,4].map(n=>`<option value="${n}" ${+r.slots===n?"selected":""}>${n} ${n===1?"person":"people"}</option>`).join("")}</select>
      <button type="button" class="ib" data-ru="${r.id}" aria-label="Move up" ${i?"":"disabled"}>↑</button>${r.lead?"":`<button type="button" class="ib" data-rx="${r.id}" aria-label="Remove ${esc(r.name)}">×</button>`}</div>`).join("")}
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><input type="text" id="r-new" placeholder="e.g. Guitar" style="flex:1;min-width:160px;min-height:42px"><button type="button" class="btn sm" id="r-add">Add role</button></div></div>
  <div class="card wd"><h3 style="margin:0">Who can do what</h3><p class="small muted" style="margin:4px 0 8px">Tick what each person can do. The dropdowns and suggestions only use the people ticked for that role. People are added to the team on the Access page.</p>
    ${W.people.length?`<div class="wg"><table class="sk"><thead><tr><th>Name</th>${W.roles.map(r=>`<th>${esc(r.name)}</th>`).join("")}<th>Turns</th></tr></thead><tbody>
      ${W.people.map(p=>`<tr><td>${esc(p.name)}${p.worship==="coord"?' <span class="small muted">(coordinator)</span>':""}</td>${W.roles.map(r=>`<td><input type="checkbox" data-kk="${esc(p.email)}|${r.id}" ${W.skills.some(k=>k.email===p.email&&+k.role_id===+r.id)?"checked":""} aria-label="${esc(p.name)} can do ${esc(r.name)}"></td>`).join("")}<td>${served(p.email)}</td></tr>`).join("")}</tbody></table></div>`:'<p class="muted">No one yet.</p>'}</div>
  <div class="card wd"><h3 style="margin:0">Youth Sundays</h3><p class="small muted" style="margin:4px 0 8px">On a Sunday you mark as a youth Sunday, this person is suggested as ${esc(L?L.name.toLowerCase():"choir leader")} if he's free, and someone else plays keys.</p>
    <select id="w-yl" style="min-height:42px"><option value="">Nobody set</option>${W.people.filter(p=>!L||canDo(p.email,L.id)).map(p=>`<option value="${esc(p.email)}" ${W.conf.youth_lead===p.email?"selected":""}>${esc(p.name)}</option>`).join("")}</select></div>`; }

function render(){ sec.innerHTML=CSS+head()+(W.view==="songs"?songsView():W.view==="setup"&&coord()?setupView():planView()); }
async function refresh(){ try{ await load(); }catch(e){ console.error(e); } render(); }

/* ---------- actions ---------- */
async function setAvail(d,s,n){ const r=await sb.from("w_avail").delete().eq("day",d).eq("email",W.email); if(r.error) throw r.error;
  if(s){ const { error } = await sb.from("w_avail").insert({day:d,email:W.email,status:s,note:n||null}); if(error) throw error; } }
async function svc(d,patch){ const cur=W.svc[d]||{}; const row={day:d,title:cur.title||null,final:!!cur.final,note:cur.note||null,practice:cur.practice||{},youth:!!cur.youth,extra:cur.extra||{},...patch};
  const { error } = await sb.from("w_services").upsert(row); if(error) throw error; }
async function saveSet(d,list){ await sb.from("w_set").delete().eq("day",d);
  if(list.length){ const { error } = await sb.from("w_set").insert(list.map((x,i)=>({day:d,seq:i+1,song_id:x.song_id,key:x.key||null,note:x.note||null}))); if(error) throw error; } }
async function putSlot(d,rid,seq,email){ await sb.from("w_slots").delete().eq("day",d).eq("role_id",rid).eq("seq",seq);
  if(email){ const { error } = await sb.from("w_slots").insert({day:d,role_id:+rid,seq:+seq,email}); if(error) throw error; }
  if(!W.svc[d]) await svc(d,{}); }
function waText(d){ const s=W.svc[d]||{}, P=prac(d), S=setOf(d);
  const lines=[`*Sunday ${dOf(d).getDate()} ${MONTHS[dOf(d).getMonth()]}*${s.youth?" (Youth Sunday)":""}${s.title?` (${s.title})`:""}`];
  W.roles.forEach(r=>{ const who=Array.from({length:slotsFor(d,r)},(_,i)=>slotAt(d,r.id,i+1)).filter(Boolean).map(nm); lines.push(`${r.name}: ${who.length?who.join(", "):"to be confirmed"}`); });
  lines.push("", P.locked?`Practice: ${when(P.locked)} at ${P.place||"Church"}`:"Practice: time to follow");
  if(S.length){ lines.push("","Songs:"); S.forEach((x,i)=>{ const g=song(x.song_id), k=x.key||g.key; lines.push(`${i+1}. ${g.title}${k?` (${k})`:""}`); }); }
  return lines.join("\n"); }

/* fair suggestions: only empty spots, only people free that day, fewest turns first, no choir leader two Sundays running */
async function suggest(){ const days=monthDays().filter(isOpen), turns={}, yl=W.conf.youth_lead, rows=[], leftEmpty=[];
  W.people.forEach(p=>turns[p.email]=served(p.email));
  const rt={}; W.hist.forEach(x=>{ const k=`${x.email}|${x.role_id}`; rt[k]=(rt[k]||0)+1; }); const roleTurns=(e,rid)=>rt[`${e}|${rid}`]||0;
  const planned={}; W.hist.forEach(x=>{ (planned[dk(x)]=planned[dk(x)]||{})[`${x.role_id}|${x.seq}`]=x.email; });
  const at=(d,rid,seq)=>(planned[d]||{})[`${rid}|${seq}`]||"";
  const lastServed=e=>W.hist.filter(x=>x.email===e).map(dk).sort().pop()||"";
  for(const d of days){ const taken=new Set(Object.values(planned[d]||{})), youth=W.svc[d]&&W.svc[d].youth;
    for(const r of W.roles){ for(let seq=1;seq<=slotsFor(d,r);seq++){ if(at(d,r.id,seq)) continue;
      let pick="";
      if(r.lead&&seq===1&&youth&&yl&&["yes","maybe"].includes(st(d,yl))&&!taken.has(yl)) pick=yl;
      if(!pick){ const prevLead=r.lead?at(minus7(d),r.id,1)||leaderOf(minus7(d)):"";
        for(const want of ["yes","maybe"]){ const C=skilled(r.id).filter(e=>W.people.some(p=>p.email===e)&&st(d,e)===want&&!taken.has(e)&&e!==prevLead&&!(youth&&e===yl&&!r.lead))
            .sort((a,b)=>roleTurns(a,r.id)-roleTurns(b,r.id)||turns[a]-turns[b]||lastServed(a).localeCompare(lastServed(b))||nm(a).localeCompare(nm(b)));
          if(C.length){ pick=C[0]; break; } } }
      if(pick){ rows.push({day:d,role_id:+r.id,seq,email:pick}); taken.add(pick); turns[pick]++; rt[`${pick}|${r.id}`]=roleTurns(pick,r.id)+1; (planned[d]=planned[d]||{})[`${r.id}|${seq}`]=pick; }
      else leftEmpty.push(`${dayShort(d)}: ${r.name}`); } } }
  if(rows.length){ const { error } = await sb.from("w_slots").insert(rows); if(error) throw error;
    for(const d of new Set(rows.map(x=>x.day))) if(!W.svc[d]) await svc(d,{}); }
  await refresh();
  alert(`${rows.length} spot${rows.length===1?"":"s"} filled.${leftEmpty.length?`\n\nStill empty, because nobody free can do it:\n${leftEmpty.join("\n")}`:""}\n\nCheck each Sunday and change anything you like.`); }

sec.addEventListener("click",async e=>{ const t=e.target.closest("button"); if(!t) return; const D=t.dataset;
  try{
    if(D.wv){ W.view=D.wv; W.edit=null; return render(); }
    if(D.mo){ const [y,m]=W.month.split("-").map(Number), n=new Date(y,m-1+(+D.mo),1); W.month=`${n.getFullYear()}-${pad(n.getMonth()+1)}`; return refresh(); }
    if(D.av){ const cur=st(D.av,W.email), ni=sec.querySelector(`[data-an="${D.av}"]`); await setAvail(D.av,cur===D.s?"":D.s,ni&&ni.value); return refresh(); }
    if(D.pv){ const [d,o]=D.pv.split("|"); const had=W.votes.some(x=>dk(x)===d&&x.opt===o&&x.email===W.email);
      if(had) await sb.from("w_pvotes").delete().eq("day",d).eq("opt",o).eq("email",W.email); else { const { error } = await sb.from("w_pvotes").insert({day:d,opt:o,email:W.email}); if(error) throw error; } return refresh(); }
    if(D.pl){ const [d,o]=D.pl.split("|"); const { error } = await sb.rpc("w_practice_lock",{p_day:d,p_opt:o}); if(error) throw error; return refresh(); }
    if(D.pu){ const { error } = await sb.rpc("w_practice_lock",{p_day:D.pu,p_opt:null}); if(error) throw error; return refresh(); }
    if(D.ps){ const d=D.ps, o=[...sec.querySelectorAll(`[data-po="${d}"]`)].map(i=>i.value).filter(Boolean), p=sec.querySelector(`[data-pp="${d}"]`).value.trim()||"Church";
      const { error } = await sb.rpc("w_practice_save",{p_day:d,p_opts:o,p_place:p}); if(error) throw error; return refresh(); }
    if(D.yo){ const s=W.svc[D.yo]||{}; await svc(D.yo,{youth:!s.youth}); return refresh(); }
    if(D.ex){ const [d,rid,n]=D.ex.split("|"), r=W.roles.find(x=>+x.id===+rid), ex={...((W.svc[d]||{}).extra||{})}, now=+(ex[rid]||0)+(+n);
      if(+n<0){ const last=slotsFor(d,r); if(slotAt(d,rid,last)&&!confirm(`Take ${nm(slotAt(d,rid,last))} off ${r.name} that day?`)) return; await putSlot(d,rid,last,""); }
      if(now>0) ex[rid]=now; else delete ex[rid]; await svc(d,{extra:ex}); return refresh(); }
    if(D.sd){ if(!confirm(`Remove ${dayLong(D.sd)} and its plan?`)) return; for(const t2 of ["w_slots","w_set","w_avail","w_pvotes","w_services"]) await sb.from(t2).delete().eq("day",D.sd); return refresh(); }
    if(D.wa){ const u="https://wa.me/?text="+encodeURIComponent(waText(D.wa)); if(!window.open(u,"_blank")) location.href=u; return; }
    if(D.swp){ W.swapFor=D.swp; return render(); }
    if(D.swx){ W.swapFor=null; return render(); }
    if(D.swgo){ const [d,rid,seq]=D.swgo.split("|"), to=sec.querySelector(`[data-swto="${D.swgo}"]`).value;
      const { error } = await sb.rpc("w_swap_ask",{p_day:d,p_role:+rid,p_seq:+seq,p_to:to||null}); if(error) throw error; W.swapFor=null;
      alert(to?`Asked ${nm(to)}. You'll hear when they answer.`:"Asked everyone who's free and can do it. You'll hear when someone says yes."); return refresh(); }
    if(D.sc){ const { error } = await sb.rpc("w_swap_cancel",{p_id:+D.sc}); if(error) throw error; return refresh(); }
    if(D.sy||D.sn){ const { error } = await sb.rpc("w_swap_answer",{p_id:+(D.sy||D.sn),p_yes:!!D.sy}); if(error) throw error; if(D.sy) alert("Thank you. You're on, and everyone involved has been told."); return refresh(); }
    if(t.id==="w-suggest"){ t.disabled=true; t.textContent="Working it out…"; return suggest(); }
    if(D.sb){ const d=D.sb, sel=sec.querySelector(`[data-sa="${d}"]`), k=sec.querySelector(`[data-sk="${d}"]`); if(!sel.value) return sel.focus();
      await saveSet(d,[...setOf(d),{song_id:+sel.value,key:k.value.trim()}]); return refresh(); }
    if(D.su){ const [d,i]=D.su.split("|"), L=setOf(d); [L[+i-1],L[+i]]=[L[+i],L[+i-1]]; await saveSet(d,L); return refresh(); }
    if(D.sx){ const [d,i]=D.sx.split("|"), L=setOf(d); L.splice(+i,1); await saveSet(d,L); return refresh(); }
    if(t.id==="w-sa"){ const d=sec.querySelector("#w-sd").value, ti=sec.querySelector("#w-st").value.trim(); if(!d) return alert("Pick a date first.");
      await svc(d,{title:ti||"Special service"}); W.month=d.slice(0,7); return refresh(); }
    if(t.id==="sg-new"){ W.edit="new"; return render(); }
    if(D.se){ W.edit=+D.se; return render(); }
    if(t.id==="sg-cancel"){ W.edit=null; return render(); }
    if(t.id==="sg-save"){ const v=id=>sec.querySelector(id).value.trim(), row={title:v("#sg-t"),lang:v("#sg-l"),key:v("#sg-k")||null,artist:v("#sg-a")||null,link:v("#sg-y")||null,chords:v("#sg-c")||null,notes:v("#sg-n")||null};
      if(!row.title) return alert("Give the song a title.");
      const r=W.edit==="new"?await sb.from("w_songs").insert(row):await sb.from("w_songs").update(row).eq("id",W.edit); if(r.error) throw r.error; W.edit=null; return refresh(); }
    if(t.id==="sg-del"){ if(!confirm("Delete this song? It also comes off any set lists.")) return; const { error } = await sb.from("w_songs").delete().eq("id",W.edit); if(error) throw error; W.edit=null; return refresh(); }
    if(t.id==="r-add"){ const n=sec.querySelector("#r-new").value.trim(); if(!n) return; const { error } = await sb.from("w_roles").insert({name:n,slots:1,sort:(W.roles.length?Math.max(...W.roles.map(r=>r.sort)):0)+1}); if(error) throw error; return refresh(); }
    if(D.ru){ const i=W.roles.findIndex(r=>+r.id===+D.ru); if(i<1) return; const L=[...W.roles]; [L[i-1],L[i]]=[L[i],L[i-1]];
      for(const [j,r] of L.entries()) await sb.from("w_roles").update({sort:j+1}).eq("id",r.id); return refresh(); }
    if(D.rx){ const r=W.roles.find(x=>+x.id===+D.rx); if(!confirm(`Remove ${r.name}? Anyone picked for it on any Sunday comes off too.`)) return; const { error } = await sb.from("w_roles").delete().eq("id",r.id); if(error) throw error; return refresh(); }
  }catch(err){ console.error(err); alert(err&&err.message&&!/^(fetch|Failed)/.test(err.message)?err.message:"Couldn't save that. Please try again."); refresh(); } });

sec.addEventListener("change",async e=>{ const t=e.target, D=t.dataset;
  try{
    if(D.an!==undefined){ const s=st(D.an,W.email); if(!s){ t.value=""; return alert("Pick Yes, Maybe or No first, then add a note."); } await setAvail(D.an,s,t.value.trim()); return refresh(); }
    if(D.sl){ const [d,rid,seq]=D.sl.split("|"); await putSlot(d,rid,seq,t.value); return refresh(); }
    if(D.kk){ const [em,rid]=D.kk.split("|"); if(t.checked){ const { error } = await sb.from("w_skills").insert({email:em,role_id:+rid}); if(error) throw error; }
      else { const { error } = await sb.from("w_skills").delete().eq("email",em).eq("role_id",rid); if(error) throw error; } await load(); return; }
    if(t.id==="w-yl"){ const { error } = await sb.from("w_conf").update({youth_lead:t.value||null}).eq("id",1); if(error) throw error; return refresh(); }
    if(D.rn){ const { error } = await sb.from("w_roles").update({name:t.value.trim()||"Role"}).eq("id",D.rn); if(error) throw error; return refresh(); }
    if(D.rs){ const { error } = await sb.from("w_roles").update({slots:+t.value}).eq("id",D.rs); if(error) throw error; return refresh(); }
    if(t.id==="sg-f"){ W.lang=t.value; return render(); }
  }catch(err){ console.error(err); alert(err&&err.message?err.message:"Couldn't save that."); refresh(); } });
sec.addEventListener("input",e=>{ if(e.target.id==="sg-q"){ W.q=e.target.value; const pos=e.target.selectionStart; render(); const q=sec.querySelector("#sg-q"); q.focus(); q.setSelectionRange(pos,pos); } });

/* ---------- start ---------- */
window.SPFWorship={ async init(email){ W.email=(email||"").toLowerCase();
  const { data } = await sb.rpc("worship_me"); W.me=data||null; document.body.classList.toggle("has-worship",!!W.me); return !!W.me; },
  async open(){ if(!W.me) return; if(!W.month) W.month=startMonth(); sec.innerHTML=CSS+'<p class="muted">Loading…</p>'; await refresh(); } };
if(window.SPF_ME) SPFWorship.init(SPF_ME.email);
})();
