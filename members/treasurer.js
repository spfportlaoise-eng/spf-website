/* SPF members area: treasurer tools.
   Everyone on staff (treasurer, secretary, pastor, committee) can look; only the treasurer can change anything.
   The database enforces the same rules, so hiding a button here is only for tidiness. */
(()=>{
const T = { view:"entries", kind:"in", edit:null, pay:null, y:null };
const IN_CATS=["Sunday offering","Family contribution","Subscription","Building fund","Tithe","Arrears","Donation","Passed on","Other income"];
const OUT_CATS=["Rent","Guest ministers & pastors","Sunday School & VBS","Events & farewells","Equipment & maintenance","Printing & stationery","Website","Contributions to other bodies","Supplies & consumables","Insurance","Bank charges","Fines & penalties","Cash expenses (not itemised)"];
const TYPES={family:"Member family",single:"Here alone",exmember:"Ex-member",wellwisher:"Well-wisher"};
const VIEWS=[["entries","Entries"],["dues","Family dues"],["contrib","Contributions"],["bills","Bills"],["bank","Bank check"],["questions","Questions"],["settings","Settings"],["varghese","Varghese uncle"]];
const canW=()=>ME&&ME.role==="treasurer";
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=ymd(new Date()), curM=today.slice(0,7), YEAR=+today.slice(0,4);
const addM=(m,n)=>{ let y=+m.slice(0,4), mo=+m.slice(5,7)-1+n; y+=Math.floor(mo/12); mo=((mo%12)+12)%12; return y+"-"+String(mo+1).padStart(2,"0"); };
const dS=d=>`${+d.slice(8,10)} ${MON[+d.slice(5,7)-1]} ${d.slice(0,4)}`;
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const slug=s=>String(s).toLowerCase().replace(/^(bro|sis|pr|pastor)\.?\s+/,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,30)||newId();
const isPastor=f=>f.id==="pastor-sebastian"||/^(pastor|uncle sebastian)/i.test(f.name||"");
const bare=n=>String(n||"").replace(/^(bro|sis|pr)\.?\s+/i,"");
const famSort=(a,b)=>(isPastor(b)-isPastor(a))||bare(a.name).localeCompare(bare(b.name),undefined,{sensitivity:"base"});
const hasRc=t=>(t.receipts&&t.receipts.length)||t.rlink;
const forList=t=>Array.isArray(t.for_months)?t.for_months:t.for_months?[t.for_months]:[];
const busy=(btn,on)=>{ if(btn){ btn.disabled=on; } };
const fail=(e,what)=>{ console.error(e); alert(`Couldn't ${what}. ${e&&e.message?e.message:"Please try again."}`); };

/* ---------- page ---------- */
const sec=document.createElement("section"); sec.dataset.p="treasurer"; sec.hidden=true;
sec.innerHTML=`<style>
.tsub{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 20px}
.tsub button{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 14px;font-weight:600;font-size:14px;color:var(--mute);cursor:pointer}
.tsub button[aria-pressed=true]{background:var(--db);border-color:var(--db);color:#fff}
.tsub .pin{margin-left:4px}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:999px;overflow:hidden;margin-bottom:14px}
.seg button{border:0;background:#fff;padding:8px 16px;font-weight:600;font-size:14px;color:var(--mute);cursor:pointer}
.seg button[aria-pressed=true]{background:var(--earth);color:var(--db)}
.tform{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;align-items:end}
.tform .w2{grid-column:span 2}.tform .wall{grid-column:1/-1}
.pers{display:flex;flex-wrap:wrap;gap:6px}
.per{font-size:13px;padding:4px 9px;border-radius:8px;border:1px solid var(--line);background:var(--ash-l)}
.per.paid{border-color:var(--teal);color:var(--teal)}.per.late{border-color:var(--red);color:var(--red);font-weight:600}.per.due{border-color:#c9902e;color:#8a5a00}.per.none{color:var(--mute)}
label.per{cursor:pointer;display:inline-flex;gap:6px;align-items:center}label.per input{width:auto;min-height:0}
.bill{padding:16px 0;border-bottom:1px solid var(--ash-m);display:grid;gap:10px}.bill:last-child{border:0}
.bhead{display:flex;flex-wrap:wrap;gap:4px 14px;justify-content:space-between;align-items:baseline}.bhead h3{font-size:19px;margin:0}
.payform{display:flex;flex-wrap:wrap;gap:10px;align-items:end;background:var(--ash-l);padding:12px;border-radius:12px}.payform .field{flex:1 1 140px}
.tact{display:flex;gap:4px;justify-content:flex-end}
.ln.sub{font-size:13px;color:var(--mute);padding:2px 0 6px 14px;font-style:italic}
.tact button{border:0;background:none;color:var(--mute);cursor:pointer;font-size:13px;text-decoration:underline;padding:2px 4px}
.rcb{border:1px solid var(--line);background:#fff;border-radius:999px;font-size:12px;padding:2px 9px;cursor:pointer;color:var(--db);white-space:nowrap}
.rcb.miss{border-color:#f0d49c;color:#8a5a00;background:#fbefd9}
.result{padding:12px 14px;border-radius:12px;background:var(--ash-l);font-size:15px}
.okc{color:var(--teal);font-weight:700}.offc{color:var(--red);font-weight:700}
.qst{font-size:12px;font-weight:700;padding:2px 10px;border-radius:999px;border:1px solid}
.qst.open{color:#8a5a00;border-color:#e3a750}.qst.asked{color:var(--teal);border-color:var(--teal)}.qst.resolved{color:var(--mute);border-color:var(--line)}
.dsub{font-size:12.5px;color:var(--mute);margin-top:2px}
.dbar{display:flex;align-items:center;gap:8px}.dbar .track{flex:1;height:8px;background:var(--ash-m);border-radius:4px;overflow:hidden;min-width:80px}.dbar .fill{height:100%;background:var(--teal)}.dbar .fill.part{background:var(--earth)}
.chip-ok{font-size:12px;font-weight:700;color:#1d6b4f;background:#e6f4ee;border-radius:999px;padding:3px 10px;white-space:nowrap}
.chip-due{font-size:12px;font-weight:700;color:#8a2c17;background:#fdeeea;border-radius:999px;padding:3px 10px;white-space:nowrap}
tr.grp td{background:var(--ash-l);font-weight:700;font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--mute)}
tr.tot td{font-weight:700;border-top:2px solid var(--db)}
.mini{min-height:36px!important;padding:4px 8px!important;font-size:14px}
.tdlg{border:0;border-radius:20px;padding:0;width:min(640px,94vw);background:#fff}.tdlg::backdrop{background:rgba(0,20,30,.7)}
.tdin{padding:24px;position:relative}.tdin h3{margin:0 40px 14px 0}
.rclist{display:grid;gap:10px;margin:8px 0 14px}.rclist a{font-weight:600}.rclist img{max-height:340px;border-radius:10px;border:1px solid var(--line)}
@media(max-width:800px){.tform{grid-template-columns:1fr 1fr}.tform .w2{grid-column:1/-1}}
</style>
<div class="hello"><div><h1>Treasurer</h1><p id="t-lead"></p></div></div>
<div class="tsub" id="t-sub"></div>
<div id="t-body"><p class="muted">Loading the accounts…</p></div>
<dialog class="tdlg" id="t-dlg"><div class="tdin" id="t-dlgin"></div></dialog>`;
document.querySelector("main").appendChild(sec);
const tab=document.createElement("button"); tab.setAttribute("role","tab"); tab.dataset.t="treasurer"; tab.className="tr"; tab.textContent="Treasurer";
document.querySelector('#om [data-t="access"]').before(tab);
const B=()=>$("t-body");

/* ---------- data ---------- */
async function loadAll(force){
  if(T.data && !force) return T.data;
  const [tx,fam,set,bills,cks,qs,arc,more]=await Promise.all([
    sb.from("tx").select("*").order("d",{ascending:false}).limit(10000),
    sb.rpc("staff_families"),
    sb.from("settings").select("data").eq("id","main").maybeSingle(),
    sb.from("bills").select("*"),
    sb.from("checks").select("*").order("d",{ascending:false}),
    sb.from("acct_questions").select("*").order("sort"),
    sb.from("acct_archive").select("*").eq("id","varghese").maybeSingle(),
    sb.from("settings").select("id,data").in("id",["private","share"])]);
  const err=[tx,fam,set,bills,cks,qs].find(r=>r.error); if(err) throw err.error;
  T.data={ tx:(tx.data||[]).map(t=>({...t,amt:+t.amt})), fams:(fam.data||[]).slice().sort(famSort), set:(set.data&&set.data.data)||{},
    bills:(bills.data||[]).map(b=>({id:b.id,name:b.name,...(b.data||{})})).sort((a,b)=>(a.order??9)-(b.order??9)),
    cks:(cks.data||[]).map(c=>({...c,bank:+c.bank,cash:+c.cash,book_bank:+c.book_bank,book_cash:+c.book_cash})), qs:qs.data||[], arc:arc.data&&arc.data.data };
  T.data.fname=Object.fromEntries(T.data.fams.map(f=>[f.id,f.name]));
  const M=Object.fromEntries(((more&&more.data)||[]).map(r=>[r.id,r.data||{}]));
  T.data.priv=M.private||{}; T.data.share=M.share||{};
  if(!T.synced){ T.synced=true; setTimeout(syncShare,0); }
  return T.data; }
const changed=async()=>{ D.tx=null; D.mine=null; D.md=undefined; await loadAll(true); render(); syncShare(); };

/* ---------- maths ---------- */
const r2=v=>Math.round(v*100)/100;
function balances(upto){ const S=T.data.set; let bank=+S.openBank||0, cash=+S.openCash||0;
  for(const t of T.data.tx){ if((S.openDate&&t.d<S.openDate)||(upto&&t.d>upto)) continue; const a=+t.amt||0;
    if(t.kind==="move"){ if(t.move_from==="bank"){ bank-=a; cash+=a; } else { cash-=a; bank+=a; } continue; }
    const s=t.kind==="in"?1:-1; if(t.via==="bank") bank+=s*a; else cash+=s*a; }
  return {bank:r2(bank),cash:r2(cash)}; }
const cfg=()=>({sub:100,subSingle:null,fund:50,from:"2026-01",fundFrom:"",...(T.data.set.dues||{})});
const mdOf=f=>({type:f.type,joined:f.joined,left:f.left_in,workers:f.workers,special:f.special,dues:T.data.set.dues});
const famIn=id=>T.data.tx.filter(t=>t.fam===id&&t.kind==="in");
function famDuesRaw(f,y){ const du=duesFor(mdOf(f)); if(!du) return null; return {du,...splitDues(famIn(f.id),du.Sstd,du.F,du.from,y,du.until,du.workers,du.fund,du.sp,du.cfg)}; }
function famDues(f,y){ const b=famDuesRaw(f,y); if(!b) return null; const w=(f.waive||{})[y];
  b.waived=w?Math.min(+w.amt||0,b.short):0; b.waiveNote=w&&w.note||""; b.shortNet=r2(Math.max(0,b.short-b.waived));
  const fy=+cfg().from.slice(0,4); let prior=0, paid=0;
  for(let py=fy; py<y; py++){ const pb=famDuesRaw(f,py), pw=(f.waive||{})[py]; if(pb) prior+=Math.max(0,pb.short-(pw?+pw.amt||0:0)); }
  for(let py=fy+1; py<=y; py++) paid+=famIn(f.id).filter(t=>t.cat==="Arrears"&&t.d.startsWith(String(py))).reduce((a,t)=>a+t.amt,0);
  b.earlier=r2(Math.max(0,prior-paid)); return b; }
const workingNow=f=>(f.workers||[]).filter(w=>wActive(w,curM)).length;

/* bills: a period is YYYY-MM (monthly) or YYYY (yearly) */
const billPeriods=(b,y)=>+b.every===12?[String(y)]:MON.map((_,i)=>y+"-"+String(i+1).padStart(2,"0"));
function billDue(b,p){ const day=String(Math.min(28,+b.day||1)).padStart(2,"0"); return +b.every===12?p+"-"+String(+b.month||1).padStart(2,"0")+"-"+day:addM(p,+b.lag||0)+"-"+day; }
const billPaid=(b,p)=>T.data.tx.some(t=>t.bill===b.id&&forList(t).includes(p));
function billState(b,p){ if(billPaid(b,p)) return "paid"; if(b.start&&p<b.start) return "none"; const due=billDue(b,p); if(due<today) return "late";
  const soon=new Date(due); soon.setDate(soon.getDate()-14); return today>=ymd(soon)?"due":"later"; }
const perLabel=(b,p)=>+b.every===12?p:mLabel(p);
function billShown(b){ return [...billPeriods(b,YEAR-1),...billPeriods(b,YEAR),...(+b.every===12?[String(YEAR+1)]:[addM(YEAR+"-12",1)])]
  .filter(p=>!b.start||p>=b.start).filter(p=>+b.every===12||p>=addM(curM,-11)); }
const overdue=()=>T.data.bills.flatMap(b=>billShown(b).filter(p=>billState(b,p)==="late").map(p=>({b,p})));

/* ---------- render ---------- */
async function loadTreasurer(force){
  try{ await loadAll(force); }catch(e){ B().innerHTML=`<div class="err">Couldn't open the treasurer tools. ${esc(e.message||"")}<br>If this is the first time, the database update (spf-update-10) may not have been run yet.</div>`; return; }
  render(); }
function render(){
  const od=overdue().length, oq=T.data.qs.filter(q=>q.status!=="resolved").length, nr=T.data.tx.filter(t=>t.kind==="out"&&!hasRc(t)&&!/^Bank charges/.test(t.cat||"")&&t.d>="2026-01-01").length;
  const badge={bills:od,questions:oq};
  $("t-sub").innerHTML=VIEWS.map(([k,l])=>`<button type="button" data-tv="${k}" aria-pressed="${T.view===k}">${l}${badge[k]?`<span class="pin">${badge[k]}</span>`:""}</button>`).join("");
  const last=T.data.cks[0];
  $("t-lead").textContent=(canW()?"Add entries, mark bills paid and keep the books straight.":"You can see everything here. Only the treasurer can change it.")+
    (last?` Last bank check ${dS(last.d)}.`:"")+(nr&&canW()?` ${nr} payment${nr===1?"":"s"} this year without a receipt.`:"");
  ({entries:vEntries,dues:vDues,contrib:vContrib,bills:vBills,bank:vBank,questions:vQuestions,settings:vSettings,varghese:vVarghese})[T.view]();
  if(T.view==="settings"&&canW()) pushBox();
  document.querySelectorAll("#t-body .tw").forEach(e=>e.hidden=!canW());
}
$("t-sub").addEventListener("click",e=>{ const b=e.target.closest("[data-tv]"); if(!b) return; T.view=b.dataset.tv; T.edit=null; T.pay=null; render(); });

/* ===== entries ===== */
const catOpts=(k,cur)=>{ const L=(k==="in"?IN_CATS:OUT_CATS).slice(); if(cur&&!L.includes(cur)) L.push(cur); return L.map(c=>`<option ${c===cur?"selected":""}>${esc(c)}</option>`).join(""); };
const famOpts=cur=>`<option value="">No family</option>`+T.data.fams.filter(f=>f.active!==false||f.id===cur).map(f=>`<option value="${esc(f.id)}" ${f.id===cur?"selected":""}>${esc(f.name)}</option>`).join("");
const billOpts=cur=>`<option value="">No</option>`+T.data.bills.map(b=>`<option value="${esc(b.id)}" ${b.id===cur?"selected":""}>${esc(b.name)}</option>`).join("");
function perBoxes(bid,chosen,selfId){ const b=T.data.bills.find(x=>x.id===bid); if(!b) return "";
  const ps=billShown(b); chosen=chosen||[];
  const open=ps.filter(p=>chosen.includes(p)||!T.data.tx.some(t=>t.id!==selfId&&t.bill===b.id&&forList(t).includes(p)));
  const pick=chosen.length?chosen:open.slice(0,1);
  return `<span class="small muted" style="display:block;margin-bottom:4px">Which ${+b.every===12?"year":"months"} does this pay?</span><div class="pers">`+
    open.map(p=>`<label class="per"><input type="checkbox" value="${p}" ${pick.includes(p)?"checked":""}>${esc(perLabel(b,p))}</label>`).join("")+`</div>`; }
function entryFields(p,t){ t=t||{}; const k=t.kind||T.kind;
  if(k==="move") return `<label class="field">Amount (€)<input id="${p}amt" type="number" step="0.01" min="0" inputmode="decimal" required value="${t.amt??""}"></label>
    <label class="field">Date<input id="${p}d" type="date" required value="${t.d||today}"></label>
    <label class="field w2">Which way<select id="${p}from"><option value="cash" ${t.move_from!=="bank"?"selected":""}>Cash paid into the bank</option><option value="bank" ${t.move_from==="bank"?"selected":""}>Cash taken out of the bank</option></select></label>
    <label class="field wall">Note<input id="${p}note" value="${esc(t.note||"")}" placeholder="e.g. Lodged Sunday offerings"></label>`;
  return `<label class="field">Amount (€)<input id="${p}amt" type="number" step="0.01" min="0" inputmode="decimal" required value="${t.amt??""}"></label>
    <label class="field">Date<input id="${p}d" type="date" required value="${t.d||today}"></label>
    <label class="field w2">What was it<input id="${p}note" list="t-notes" autocomplete="off" value="${esc(t.note||"")}" placeholder="${k==="in"?"e.g. Sunday offering":"e.g. Hall rent for January"}"></label>
    <label class="field">Category<select id="${p}cat">${catOpts(k,t.cat)}</select></label>
    ${k==="in"?`<label class="field w2">Family (if any)<select id="${p}fam">${famOpts(t.fam)}</select></label>`:`<label class="field w2">Pays a bill<select id="${p}bill">${billOpts(t.bill)}</select></label>`}
    <label class="field">Paid by<select id="${p}via"><option value="cash" ${t.via!=="bank"?"selected":""}>Cash</option><option value="bank" ${t.via==="bank"?"selected":""}>Bank</option></select></label>
    ${k==="out"?`<div class="wall" id="${p}per">${perBoxes(t.bill,forList(t),t.id)}</div>`:""}
    ${k==="out"?`<label class="field wall">Receipt${t.id?" (add more)":" (photo or PDF)"}<input id="${p}rc" type="file" accept="image/*,application/pdf" multiple></label>`:""}`; }
function readEntry(p,k){ const v=id=>{ const e=$(p+id); return e?e.value:""; };
  const amt=parseFloat(v("amt")), d=v("d"); if(!(amt>0)||!d) return null;
  if(k==="move") return {kind:"move",amt:r2(amt),d,move_from:v("from"),note:v("note").trim()||null,cat:null,fam:null,via:null,bill:null,for_months:null};
  const o={kind:k,amt:r2(amt),d,note:v("note").trim()||null,cat:v("cat"),via:v("via"),move_from:null};
  if(k==="in"){ o.fam=v("fam")||null; o.bill=null; o.for_months=null; }
  else { o.fam=null; o.bill=v("bill")||null; const ps=[...document.querySelectorAll(`#${p}per input:checked`)].map(i=>i.value); o.for_months=o.bill&&ps.length?ps:null; }
  return o; }
async function shrink(f){ if(!/^image\//.test(f.type)||/svg|gif/.test(f.type)) return f;
  try{ const bmp=await createImageBitmap(f), s=Math.min(1,1800/Math.max(bmp.width,bmp.height)); if(s===1&&f.size<900000) return f;
    const c=document.createElement("canvas"); c.width=Math.round(bmp.width*s); c.height=Math.round(bmp.height*s); c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);
    const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",.85)); return new File([blob],f.name.replace(/\.\w+$/,"")+".jpg",{type:"image/jpeg"}); }catch(e){ return f; } }
async function uploadRc(id,files){ const out=[];
  for(const f0 of files){ const f=await shrink(f0); if(f.size>10e6){ alert(`${f0.name} is over 10 MB, so it was skipped.`); continue; }
    const path=`${id}/${Date.now().toString(36)}-${f.name.replace(/[^\w.\-]+/g,"_")}`;
    const { error } = await sb.storage.from("receipts").upload(path,f,{contentType:f.type}); if(error) throw error;
    out.push({path,n:f0.name,t:f.type}); }
  return out; }
const autoBill=p=>{ const c=$(p+"cat"), b=$(p+"bill"); if(!c||!b||b.value) return; const m=T.data.bills.find(x=>x.cat===c.value); if(m){ b.value=m.id; $(p+"per").innerHTML=perBoxes(m.id); } };

function vEntries(){
  const tx=T.data.tx, months=[...new Set(tx.map(t=>t.d.slice(0,7)))], cats=[...new Set(tx.map(t=>t.cat).filter(Boolean))].sort();
  const F=T.f||(T.f={y:String(YEAR),m:"",k:"",c:"",fam:"",q:""});
  const yrs=[...new Set([...tx.map(t=>t.d.slice(0,4)),String(YEAR)])].sort();
  B().innerHTML=`<div class="card tw" style="margin-bottom:18px"><h3>Add an entry</h3>
    <div class="seg" id="t-kind">${[["in","Money in"],["out","Money out"],["move","Cash to bank"]].map(([k,l])=>`<button type="button" data-k="${k}" aria-pressed="${T.kind===k}">${l}</button>`).join("")}</div>
    <form class="tform" id="t-add">${entryFields("ta-")}<div class="wall" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><button class="btn">Save entry</button><span class="small muted" id="t-amsg"></span></div></form>
    <datalist id="t-notes">${[...new Set(tx.map(t=>t.note).filter(Boolean))].slice(0,200).map(n=>`<option value="${esc(n)}">`).join("")}</datalist></div>
  <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><div class="seg" id="tf-y" style="margin:0">${[...yrs,""].map(y=>`<button type="button" data-y="${y}" aria-pressed="${F.y===y}">${y||"All years"}</button>`).join("")}</div>
    <div style="display:flex;gap:8px"><button type="button" class="btn line sm" id="tf-print">Print these entries</button><button type="button" class="btn sm" id="tf-pres">Present ${esc(F.y||String(YEAR))}</button></div></div>
  ${!canW()?"":(()=>{ const y=F.y||String(YEAR), sh=T.data.share||{}, on=sh.on&&String(sh.year)===y, other=sh.on&&!on;
    return `<label class="small" style="display:flex;gap:10px;align-items:flex-start;background:${on?"#e6f4ee":"var(--ash-l)"};border-radius:12px;padding:12px 14px;margin:2px 0 6px;cursor:pointer"><input type="checkbox" id="tf-share" ${on?"checked":""} style="width:20px;height:20px;flex:none;margin-top:1px"><span><b>Members can view the ${esc(y)} presentation</b><br><span class="muted">${on?`On. It shows on every member's Home page and keeps up to date as you add entries${sh.at?` (last updated ${esc(new Date(sh.at).toLocaleString("en-IE",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))})`:""}. Spending is itemised, money in is shown as totals, and no family's giving is shown.`:other?`The ${esc(sh.year)} presentation is shared at the moment. Ticking this shares ${esc(y)} instead.`:"Puts a View the presentation card on every member's Home page. Spending is itemised, money in is shown as totals, and no family's giving is shown."}</span></span></label>`; })()}
  <div class="filters"><select id="tf-m"><option value="">${F.y?"All of "+F.y:"All months"}</option>${months.filter(m=>!F.y||m.startsWith(F.y)).map(m=>`<option value="${m}" ${F.m===m?"selected":""}>${MON[+m.slice(5)-1]} ${m.slice(0,4)}</option>`).join("")}</select>
    <select id="tf-k">${[["","In and out"],["in","Money in"],["out","Money out"],["move","Cash to bank"],["norc","Out, no receipt"]].map(([v,l])=>`<option value="${v}" ${F.k===v?"selected":""}>${l}</option>`).join("")}</select>
    <select id="tf-c"><option value="">All categories</option>${cats.map(c=>`<option ${F.c===c?"selected":""}>${esc(c)}</option>`).join("")}</select>
    <select id="tf-f"><option value="">All families</option>${T.data.fams.map(f=>`<option value="${esc(f.id)}" ${F.fam===f.id?"selected":""}>${esc(f.name)}</option>`).join("")}</select>
    <input id="tf-q" type="search" placeholder="Search" value="${esc(F.q)}" style="min-height:40px;border-radius:10px;border:1px solid var(--line);padding:0 10px"></div>
  <div class="stats" id="tf-sum"></div>
  <div class="card" style="overflow-x:auto"><table><thead><tr><th>Date</th><th>From / to</th><th>Category</th><th>Details</th><th>Paid by</th><th class="n">In</th><th class="n">Out</th><th></th></tr></thead><tbody id="tf-rows"></tbody></table></div>`;
  ledger(); }
function fRows(){ const F=T.f, q=F.q.trim().toLowerCase(), fn=T.data.fname;
  return T.data.tx.filter(t=>(!F.y||t.d.startsWith(F.y))&&(!F.m||t.d.startsWith(F.m))&&(!F.c||t.cat===F.c)&&(!F.fam||t.fam===F.fam)
    &&(!F.k||(F.k==="norc"?t.kind==="out"&&!hasRc(t)&&!/^Bank charges/.test(t.cat||""):t.kind===F.k))
    &&(!q||[t.note,t.cat,fn[t.fam],String(t.amt)].some(x=>x&&String(x).toLowerCase().includes(q)))); }
function ledger(){ const F=T.f, fn=T.data.fname, rows=fRows();
  const tin=rows.filter(t=>t.kind==="in").reduce((s,t)=>s+t.amt,0), tout=rows.filter(t=>t.kind==="out").reduce((s,t)=>s+t.amt,0);
  $("tf-sum").innerHTML=`<div class="stat"><small>Money in</small><b class="in">${eur(tin)}</b></div><div class="stat"><small>Money out</small><b class="out">${eur(tout)}</b></div><div class="stat"><small>${rows.length} entr${rows.length===1?"y":"ies"}</small><b>${eur(tin-tout)}</b></div>`+yearBal(F);
  const lim=T.all?rows.length:100;
  $("tf-rows").innerHTML=rows.slice(0,lim).map(t=>{ const mv=t.kind==="move", who=t.fam?esc(fn[t.fam]||t.fam):mv?'<span class="muted">Transfer</span>':t.kind==="out"?'<span class="muted">Expense</span>':'<span class="muted">General</span>';
    const det=mv?(t.move_from==="bank"?"Cash out of the bank":"Cash into the bank")+(t.note?" · "+esc(t.note):""):(t.note&&t.note!==t.cat?esc(t.note):"");
    const n=(t.receipts||[]).length+(t.rlink?1:0), rc=t.kind==="out"?(n?`<button class="rcb" data-rc="${esc(t.id)}">📎 ${n}</button>`:/^Bank charges/.test(t.cat||"")?"":`<button class="rcb miss" data-rc="${esc(t.id)}">No receipt</button>`):"";
    return `<tr><td style="white-space:nowrap">${dS(t.d)}</td><td><b style="font-weight:600">${who}</b></td><td>${mv?"Cash to bank":esc(t.cat||"")}</td><td>${det}${t.for_months?`<div class="dsub">for ${forList(t).map(p=>p.length===4?p:MON[+p.slice(5)-1]+" "+p.slice(2,4)).join(", ")}</div>`:""}</td>
      <td>${mv?(t.move_from==="bank"?"Bank → cash":"Cash → bank"):t.via==="bank"?"Bank":"Cash"}</td><td class="n in">${t.kind==="in"?eur(t.amt):""}</td><td class="n out">${t.kind==="out"?eur(t.amt):mv?`<span class="muted">${eur(t.amt)}</span>`:""}</td>
      <td><div class="tact">${rc}${canW()?`<button data-ed="${esc(t.id)}">Edit</button>`:""}</div></td></tr>`; }).join("")||`<tr><td colspan="8" class="muted">Nothing matches.</td></tr>`;
  if(rows.length>lim) $("tf-rows").insertAdjacentHTML("beforeend",`<tr><td colspan="8"><button class="btn line sm" id="tf-all">Show all ${rows.length} entries</button></td></tr>`); }
/* ---------- printing: whatever the filters show ---------- */
const KINDS={"":"Income and spending",in:"Income",out:"Spending",move:"Cash moved to the bank",norc:"Spending without a receipt"};
function printAsk(){ const F=T.f, n=fRows().length;
  dlg(`<h3>Print a report</h3><p class="small muted" style="margin:-4px 0 12px">${esc(KINDS[F.k])}, ${esc(SPFPrint.period(F.y,F.m,T.data.set.openDate).label)}${prFilters()?" · "+esc(prFilters()):""}. ${n} entr${n===1?"y":"ies"}. Change the filters on the Entries page to print something else.</p>
    <div class="seg" id="pr-lay" style="margin-bottom:12px">${[["both","Totals and every entry"],["cats","Totals by category"],["rows","Every entry"]].map(([v,l],i)=>`<button type="button" data-lay="${v}" aria-pressed="${i===0}">${l}</button>`).join("")}</div>
${F.y&&!F.m&&!F.k&&!prFilters()?`<label style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><input type="checkbox" id="pr-gl" checked style="width:20px;height:20px"> Start with "${esc(F.y)} at a glance" (charts, comparisons with ${+F.y-1})</label>`:""}
    <label style="display:flex;gap:10px;align-items:center;margin-bottom:16px"><input type="checkbox" id="pr-sig" style="width:20px;height:20px"> Add lines to sign (treasurer and checked by)</label>
    <button class="btn" id="pr-go">Show the report</button>`); }
function prFilters(){ const F=T.f, out=[]; if(F.c) out.push("Category: "+F.c); if(F.fam) out.push("Family: "+(T.data.fname[F.fam]||F.fam)); if(F.q.trim()) out.push(`Search: "${F.q.trim()}"`); return out.join(" · "); }
/* the dues headline for the year, same sums as the Family dues page */
function duesSum(y){ const fams=T.data.fams.filter(f=>f.active!==false||famIn(f.id).some(t=>t.d.startsWith(String(y)))); let due=0, paid=0, n=0, ok=0;
  for(const f of fams){ const b=famDues(f,y); if(!b||!(b.n>0)) continue; n++; if(b.shortNet<=0) ok++; due+=b.subDue+b.fundDue; paid+=b.subP+(b.fundVol?0:b.fundP); }
  return {n,ok,pc:due?Math.round(paid/due*100):100,paid,due}; }
async function printGo(){ const F=T.f, S=T.data.set, lay=(document.querySelector("#pr-lay [aria-pressed=true]")||{}).dataset.lay||"both";
  const rows=fRows().slice().sort((a,b)=>a.d.localeCompare(b.d)), fn=T.data.fname, P=SPFPrint.period(F.y,F.m,S.openDate);
  const R=t=>({d:t.d,who:t.fam?fn[t.fam]||t.fam:"",cat:t.cat,note:t.note,via:t.via,amt:+t.amt});
  const k=F.k==="norc"?"out":F.k, inc=(!k||k==="in")?rows.filter(t=>t.kind==="in").map(R):null, out=(!k||k==="out")?rows.filter(t=>t.kind==="out").map(R):null;
  const moves=(!k||k==="move")?rows.filter(t=>t.kind==="move").map(t=>({d:t.d,from:t.move_from,note:t.note,amt:+t.amt})):[];
  let open=null, close=null;
  if(!k&&!prFilters()){ const start=S.openDate&&S.openDate>P.from?S.openDate:P.from, end=P.to<today?P.to:today;
    const prev=new Date(start+"T12:00:00"); prev.setDate(prev.getDate()-1); open=balances(ymd(prev)); close=balances(end); }
  const title=KINDS[F.k]+(F.y||F.m?"":" report");
  let gl=""; if($("pr-gl")&&$("pr-gl").checked){ const go=$("pr-go"); go.disabled=true; go.textContent="Getting the figures…";
    const R=async y=>{ const { data } = await sb.rpc("acct_report",{p_from:y+"-01-01",p_to:y+"-12-31"}); return data&&SPFPrint.monthsIn(data)?data:null; };
    const cur=await R(F.y), prev=await R(+F.y-1), d=duesSum(+F.y);
    if(cur) gl=SPFPrint.glance(cur,prev,F.y,d.n?[["Dues collected",d.pc+"%",`${eur(d.paid)} of ${eur(d.due)}`],["Families up to date",`${d.ok} of ${d.n}`,d.n-d.ok?`${d.n-d.ok} still catching up`:"everyone"]]:[]); }
  $("t-dlg").close();
  SPFPrint.report({title, period:P.label, filters:prFilters(), open, close, inc, out:F.k==="move"?null:out, moves, layout:lay, sign:$("pr-sig")&&$("pr-sig").checked,
    glance:gl, by:ME&&(ME.name||ME.email), file:`SPF ${title} ${F.m||F.y||"all years"}`.replace(/\s+/g," ")}); }
B().addEventListener("click",e=>{ if(e.target.closest("#tf-print")) printAsk(); });
/* building fund by year, who gave to it, and what next year's rule would raise */
function buildingFund(y){ const c=cfg(), tx=T.data.tx.filter(t=>t.kind==="in"&&t.cat==="Building fund"&&+t.d.slice(0,4)<=y), S=T.data.set;
  const man=S.bfYears||{}; /* whole-year figures from the ledger, for years before the books were complete */
  const years=[...new Set([...tx.map(t=>+t.d.slice(0,4)),...Object.keys(man).map(Number).filter(v=>v<=y)])].sort().map(yr=>{
    if(man[yr]) return {y:yr,amt:+man[yr].amt||0,fams:+man[yr].fams||0,months:12,from:yr+"-01-01",ledger:true};
    const L=tx.filter(t=>+t.d.slice(0,4)===yr), first=L.reduce((m,t)=>t.d<m?t.d:m,"9");
    const start=S.openDate&&S.openDate.startsWith(String(yr))?S.openDate:first, m0=+start.slice(5,7), m1=yr<YEAR?12:+curM.slice(5,7);
    return {y:yr,amt:r2(L.reduce((a,t)=>a+ +t.amt,0)),fams:new Set(L.filter(t=>t.fam).map(t=>t.fam)).size,months:Math.max(1,m1-m0+1),from:start}; });
  const fams=T.data.fams.filter(f=>f.active!==false&&["family","single",undefined,null,""].includes(f.type)), workers=fams.reduce((a,f)=>a+workingNow(f),0);
  return {goal:S.bfGoal||null,years,total:r2(years.reduce((a,v)=>a+v.amt,0)),rate:+c.fund||50,from:c.fundFrom||"",workers,families:fams.length}; }
/* the year as a full-screen slideshow for the projector */
async function present(btn){ const y=T.f.y||String(YEAR); btn.disabled=true; const was=btn.textContent; btn.textContent="Getting the figures…";
  const R=async yr=>{ const { data } = await sb.rpc("acct_report",{p_from:yr+"-01-01",p_to:yr+"-12-31"}); return data&&SPFPrint.monthsIn(data)?data:null; };
  try{ const cur=await R(y), prev=await R(+y-1); if(!cur) return alert(`Nothing recorded for ${y} yet.`);
    const d=duesSum(+y); SPFPresent.open(cur,prev,y,{dues:d.n?d:null,bf:buildingFund(+y)}); }
  catch(err){ fail(err,"get the figures"); } finally{ btn.disabled=false; btn.textContent=was; } }
B().addEventListener("click",e=>{ const b=e.target.closest("#tf-pres"); if(b) present(b); });
/* the year presentation for members: no gifts, support anonymised, kept live while sharing is on */
const SUPP=/^support for/i;
async function shareData(y){ const R=async yr=>{ const { data, error } = await sb.rpc("acct_report",{p_from:yr+"-01-01",p_to:yr+"-12-31"}); if(error) throw error; return data&&SPFPrint.monthsIn(data)?data:null; };
  const clean=r=>r&&({from:r.from,to:r.to,start:r.start,open:r.open,close:r.close,inc:r.inc,outc:r.outc,months:r.months,families:r.families,fam_total:r.fam_total,gifts:[],
    out:(r.out||[]).map(o=>({d:o.d,cat:o.cat,via:o.via,amt:o.amt,note:SUPP.test(o.note||"")?"Support for someone in need":o.note}))});
  const cur=await R(y), prev=await R(+y-1); if(!cur) return null; const d=duesSum(+y);
  return {on:true,year:String(y),at:new Date().toISOString(),cur:clean(cur),prev:clean(prev),dues:d.n?d:null,bf:buildingFund(+y)}; }
async function saveShare(data){ const { error } = await sb.from("settings").upsert({id:"share",data}); if(error) throw error; T.data.share=data; }
let syncT=null;
function syncShare(){ const sh=T.data&&T.data.share; if(!canW()||!sh||!sh.on) return; clearTimeout(syncT);
  syncT=setTimeout(async()=>{ try{ const d=await shareData(sh.year); if(d) await saveShare(d); }catch(_){} },1500); }
B().addEventListener("change",async e=>{ const c=e.target.closest("#tf-share"); if(!c) return; const y=T.f.y||String(YEAR); c.disabled=true;
  try{ if(c.checked){ const d=await shareData(y); if(!d){ c.checked=false; alert(`Nothing recorded for ${y} yet.`); } else await saveShare(d); }
    else await saveShare({on:false}); render(); }
  catch(err){ c.checked=!c.checked; fail(err,"change that"); } finally{ c.disabled=false; } });
document.addEventListener("click",e=>{ const l=e.target.closest("#pr-lay [data-lay]"); if(l){ l.parentNode.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b===l)); }
  if(e.target.closest("#pr-go")) printGo(); });
/* year view: what came in from last year and what goes on to the next (bank + cash) */
function yearBal(F){ if(!F.y||F.m||F.k||F.c||F.fam||F.q.trim()) return ""; const y=+F.y, S=T.data.set;
  const a=balances(`${y-1}-12-31`), started=S.openDate&&S.openDate.startsWith(F.y);
  const b=y<YEAR?balances(`${y}-12-31`):balances();
  return `<div class="stat"><small>${started?"Opening balance":"Brought in from "+(y-1)}</small><b>${eur(a.bank+a.cash)}</b><span>Bank ${eur(a.bank)} · cash ${eur(a.cash)}</span></div>`+
    `<div class="stat"><small>${y<YEAR?"Carried to "+(y+1):"Balance today"}</small><b>${eur(b.bank+b.cash)}</b><span>Bank ${eur(b.bank)} · cash ${eur(b.cash)}</span></div>`; }
B().addEventListener("click",e=>{ const b=e.target.closest("#tf-y [data-y]"); if(!b) return; T.f.y=b.dataset.y; T.f.m=""; T.all=false; vEntries(); });
B().addEventListener("input",e=>{ if(e.target.id==="tf-q"){ T.f.q=e.target.value; ledger(); } });
B().addEventListener("change",e=>{ const id=e.target.id;
  if(["tf-m","tf-k","tf-c","tf-f"].includes(id)){ T.f[{"tf-m":"m","tf-k":"k","tf-c":"c","tf-f":"fam"}[id]]=e.target.value; ledger(); }
  if(id==="ta-bill") $("ta-per").innerHTML=perBoxes(e.target.value);
  if(id==="ta-cat") autoBill("ta-");
  if(id==="ta-fam"&&$("ta-note")&&!$("ta-note").value&&e.target.value) $("ta-note").value=$("ta-cat").value; });
B().addEventListener("click",e=>{ const k=e.target.closest("#t-kind [data-k]"); if(k){ T.kind=k.dataset.k; render(); return; }
  if(e.target.id==="tf-all"){ T.all=true; ledger(); return; }
  const ed=e.target.closest("[data-ed]"); if(ed) return openEdit(ed.dataset.ed);
  const rc=e.target.closest("[data-rc]"); if(rc) return openRc(rc.dataset.rc); });
B().addEventListener("submit",async e=>{ if(e.target.id!=="t-add") return; e.preventDefault();
  const o=readEntry("ta-",T.kind); if(!o) return alert("Please give an amount and a date.");
  const btn=e.target.querySelector("button"); busy(btn,true); $("t-amsg").textContent="Saving…";
  try{ const id=newId(); const files=[...(($("ta-rc")||{}).files||[])];
    const { error } = await sb.from("tx").insert({id,...o,receipts:[]}); if(error) throw error;
    if(files.length){ const rcs=await uploadRc(id,files); const { error:e2 } = await sb.from("tx").update({receipts:rcs}).eq("id",id); if(e2) throw e2; }
    const msg=`Saved: ${o.kind==="move"?"cash to bank":o.kind==="in"?"money in":"money out"}, ${eur(o.amt)} on ${dS(o.d)}.`;
    await changed(); $("t-amsg").textContent=msg; $("ta-amt").focus();
  }catch(err){ busy(btn,false); $("t-amsg").textContent=""; fail(err,"save that entry"); } });

/* edit dialog */
function dlg(html){ $("t-dlgin").innerHTML=`<button type="button" class="fdx" data-x aria-label="Close">×</button>`+html; if(!$("t-dlg").open) $("t-dlg").showModal(); }
$("t-dlg").addEventListener("click",e=>{ if(e.target.id==="t-dlg"||e.target.closest("[data-x]")) $("t-dlg").close(); });
function openEdit(id){ const t=T.data.tx.find(x=>x.id===id); if(!t) return; T.edit=id;
  dlg(`<h3>Edit entry</h3><form class="tform" id="t-edf">${entryFields("te-",t)}
    <div class="wall" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><button class="btn">Save changes</button><button type="button" class="btn line" data-x>Cancel</button><button type="button" class="btn line" id="t-del" style="margin-left:auto;color:var(--red)">Delete entry</button></div></form>`); }
$("t-dlgin").addEventListener("change",e=>{ if(e.target.id==="te-bill") $("te-per").innerHTML=perBoxes(e.target.value,[],T.edit); if(e.target.id==="te-cat") autoBill("te-"); });
$("t-dlgin").addEventListener("submit",async e=>{ if(e.target.id!=="t-edf") return; e.preventDefault(); const t=T.data.tx.find(x=>x.id===T.edit); if(!t) return;
  const o=readEntry("te-",t.kind); if(!o) return alert("Please give an amount and a date.");
  const btn=e.target.querySelector("button"); busy(btn,true);
  try{ const files=[...(($("te-rc")||{}).files||[])]; if(files.length) o.receipts=[...(t.receipts||[]),...await uploadRc(t.id,files)];
    const { error } = await sb.from("tx").update(o).eq("id",t.id); if(error) throw error; $("t-dlg").close(); await changed();
  }catch(err){ busy(btn,false); fail(err,"save those changes"); } });
$("t-dlgin").addEventListener("click",async e=>{
  if(e.target.id==="t-del"){ const t=T.data.tx.find(x=>x.id===T.edit); if(!t||!confirm(`Delete this entry for ${eur(t.amt)} on ${dS(t.d)}? This can't be undone.`)) return;
    try{ const paths=(t.receipts||[]).map(r=>r.path).filter(Boolean); if(paths.length) await sb.storage.from("receipts").remove(paths);
      const { error } = await sb.from("tx").delete().eq("id",t.id); if(error) throw error; $("t-dlg").close(); await changed(); }catch(err){ fail(err,"delete that entry"); } }
  const rm=e.target.closest("[data-rcrm]"); if(rm){ const t=T.data.tx.find(x=>x.id===T.rcOpen); const i=+rm.dataset.rcrm, r=t&&(t.receipts||[])[i]; if(!r||!confirm(`Remove ${r.n||"this receipt"}?`)) return;
    try{ if(r.path) await sb.storage.from("receipts").remove([r.path]); const rest=t.receipts.filter((_,j)=>j!==i); const { error } = await sb.from("tx").update({receipts:rest}).eq("id",t.id); if(error) throw error; await changed(); openRc(t.id); }catch(err){ fail(err,"remove that receipt"); } }
});
async function openRc(id){ const t=T.data.tx.find(x=>x.id===id); if(!t) return; T.rcOpen=id;
  const items=await Promise.all((t.receipts||[]).map(async(r,i)=>{ if(!r.path) return `<div class="small muted">${esc(r.n||"Receipt")}: still in the old accounts app. Attach it again here to keep everything in one place.${canW()?` <button class="link" data-rcrm="${i}">remove</button>`:""}</div>`;
    const { data } = await sb.storage.from("receipts").createSignedUrl(r.path,600); const u=data&&data.signedUrl;
    return `<div>${/^image\//.test(r.t||"")&&u?`<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="${esc(r.n||"Receipt")}"></a>`:""}<a href="${esc(u||"#")}" target="_blank" rel="noopener">${esc(r.n||"Receipt")}</a>${canW()?` <button class="link" data-rcrm="${i}">remove</button>`:""}</div>`; }));
  if(t.rlink) items.push(`<div><a href="${esc(t.rlink)}" target="_blank" rel="noopener">Linked receipt</a></div>`);
  dlg(`<h3>Receipts</h3><p class="small muted">${esc(t.note||t.cat||"")} · ${eur(t.amt)} on ${dS(t.d)}</p><div class="rclist">${items.join("")||'<p class="muted">No receipt yet.</p>'}</div>
    ${canW()?`<label class="field">Add a receipt<input type="file" id="rc-add" accept="image/*,application/pdf" multiple></label><p class="small muted" id="rc-msg"></p>`:""}`); }
$("t-dlgin").addEventListener("change",async e=>{ if(e.target.id!=="rc-add") return; const t=T.data.tx.find(x=>x.id===T.rcOpen), files=[...e.target.files]; if(!t||!files.length) return;
  $("rc-msg").textContent="Uploading…";
  try{ const add=await uploadRc(t.id,files); const { error } = await sb.from("tx").update({receipts:[...(t.receipts||[]),...add]}).eq("id",t.id); if(error) throw error; await changed(); openRc(t.id); }
  catch(err){ $("rc-msg").textContent=""; fail(err,"upload that receipt"); } });

/* ===== family dues ===== */
function vDues(){
  const c=cfg(), y=T.y||YEAR, yrs=[]; for(let i=+c.from.slice(0,4); i<=YEAR; i++) yrs.push(i);
  const fams=T.data.fams.filter(f=>f.active!==false||famIn(f.id).some(t=>t.d.startsWith(String(y))));
  const list=[], others=[];
  for(const f of fams){ const b=famDues(f,y); if(b&&b.n>0) list.push([f,b]); else if(!(f.joined&&f.joined>y+"-12")) others.push(f); }
  let Tt={subDue:0,fundDue:0,tithe:0,shortNet:0,given:0,paid:0};
  for(const [,b] of list){ b.due=r2(b.subDue+b.fundDue); b.given=r2(b.subP+b.fundP+b.tithe); b.paid=r2(b.subP+(b.fundVol?0:b.fundP)); b.pc=b.due?Math.min(100,Math.round(b.paid/b.due*100)):100; for(const k in Tt) Tt[k]+=b[k]||0; }
  const done=list.filter(([,b])=>b.shortNet<=0), going=list.filter(([,b])=>b.shortNet>0), due=r2(Tt.subDue+Tt.fundDue), pc=due?Math.round(Tt.paid/due*100):100;
  const row=([f,b])=>{ const wv=b.waived>0?`<div class="dsub">${eur(b.waived)} waived${b.waiveNote?": "+esc(b.waiveNote):""}${canW()?` · <button class="link" data-unwaive="${esc(f.id)}">undo</button>`:""}</div>`:"";
    const er=b.earlier?`<div class="dsub" style="color:#8a5a00">+ ${eur(b.earlier)} from earlier years</div>`:"";
    const st=b.shortNet>0?`<span class="chip-due">${eur(b.shortNet)} to go</span><div class="dsub">${esc(thruLabel(b))}${canW()?` · <button class="link" data-waive="${esc(f.id)}" data-amt="${b.shortNet}">waive</button>`:""}</div>${wv}${er}`:`<span class="chip-ok">Up to date</span>${wv}${er}`;
    return `<tr><td><b>${esc(f.name)}</b><div class="dsub">${esc(TYPES[f.type||"family"])}${f.type==="exmember"&&f.left_in?` · left ${esc(mLabel(f.left_in))}`:""} · ${workingNow(f)} working${f.joined&&f.joined.startsWith(String(y))?` · from ${esc(mLabel(f.joined))}`:""}</div>${f.special&&f.special.from?`<div class="dsub" style="color:var(--teal)">${esc(spText(f.special))}</div>`:""}</td>
      <td><div class="dbar"><div class="track"><div class="fill ${b.pc<100?"part":""}" style="width:${b.pc}%"></div></div><small>${b.pc}%</small></div><div class="dsub">Subscription ${eur(b.subP)} of ${eur(b.subDue)}<br>Building fund ${b.fundVol?`${eur(b.fundP)} (voluntary this year)`:`${eur(b.fundP)} of ${eur(b.fundDue)}`}</div></td>
      <td class="n">${b.tithe?eur(b.tithe):'<span class="muted">·</span>'}</td><td class="n"><b>${eur(b.given)}</b></td><td>${st}</td></tr>`; };
  B().innerHTML=`<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:8px"><p class="small muted" style="max-width:720px">€${c.sub} subscription${c.subSingle!=null?` (€${c.subSingle} here alone)`:""} plus €${c.fund} per working member${c.fundFrom&&c.fundFrom>c.from?` (required from ${mLabel(c.fundFrom)}, voluntary before)`:""}. Everything a family gives fills their subscription first, then the building fund, and the rest counts as tithe. Arrears for earlier years and donations are kept apart.</p>
    <div style="display:flex;gap:8px;align-items:center">${canW()?`<button type="button" class="btn sm" id="d-pres">Present ${y}</button>`:""}<select id="td-y" style="min-height:40px;border-radius:10px;border:1px solid var(--line);padding:0 10px">${yrs.map(v=>`<option ${v===y?"selected":""}>${v}</option>`).join("")}</select></div></div>
  <div class="dues"><div class="stat"><small>Families up to date</small><b>${done.length} of ${list.length}</b><span>${going.length} still catching up</span></div>
    <div class="stat"><small>Dues collected</small><b>${pc}%</b><span>${eur(Tt.paid)} of ${eur(due)}</span></div>
    <div class="stat ${Tt.shortNet>0?"bad":"good"}"><small>Still to come</small><b>${eur(Tt.shortNet)}</b><span>across ${going.length} famil${going.length===1?"y":"ies"}</span></div>
    <div class="stat"><small>Tithe above dues</small><b>${eur(Tt.tithe)}</b><span>${eur(Tt.given)} given in all</span></div></div>
  <div class="card" style="overflow-x:auto"><table><thead><tr><th>Family</th><th>Dues paid</th><th class="n">Tithe</th><th class="n">Total given</th><th>Status</th></tr></thead><tbody>
    ${done.length?`<tr class="grp"><td colspan="5">Up to date · ${done.length}</td></tr>`+done.map(row).join(""):""}
    ${going.length?`<tr class="grp"><td colspan="5">Catching up · ${going.length}</td></tr>`+going.map(row).join(""):""}
    <tr class="tot"><td>All member families</td><td>${pc}% · ${eur(Tt.paid)} of ${eur(due)}</td><td class="n">${eur(Tt.tithe)}</td><td class="n">${eur(Tt.given)}</td><td>${Tt.shortNet?eur(Tt.shortNet)+" to go":""}</td></tr></tbody></table></div>
  ${others.length?`<h2 class="sh">Well-wishers, friends and former members</h2><div class="card"><table><tbody>${others.map(f=>`<tr><td>${esc(f.name)} <span class="small muted">${esc(TYPES[f.type||"family"])}</span></td><td class="n">${eur(famIn(f.id).filter(t=>t.d.startsWith(String(y))).reduce((a,t)=>a+t.amt,0))} given in ${y}</td></tr>`).join("")}</tbody></table></div>`:""}`; }
B().addEventListener("change",e=>{ if(e.target.id==="td-y"){ T.y=+e.target.value; render(); } });
B().addEventListener("click",async e=>{ const w=e.target.closest("[data-waive]"), u=e.target.closest("[data-unwaive]"); if(!w&&!u) return;
  const y=String(T.y||YEAR), fam=(w||u).dataset.waive||(u&&u.dataset.unwaive), f=T.data.fams.find(x=>x.id===fam);
  let amt=0, why=null;
  if(w){ const a=prompt(`Waive how much of ${f.name}'s ${y} dues? (up to ${eur(+w.dataset.amt)})`,w.dataset.amt); if(a===null) return; amt=parseFloat(a); if(!(amt>0)) return;
    why=prompt("A short reason, for the record (optional)","")||""; }
  else if(!confirm(`Remove the waiver on ${f.name}'s ${y} dues?`)) return;
  const { error } = await sb.rpc("set_waiver",{fam,yr:y,amt,why}); if(error) return fail(error,"save that waiver"); await changed(); });

/* ===== bills ===== */
/* ---------- Contributions: every family, year by year, on one sheet ---------- */
/* a family's giving in a year (not money passed on for someone else); whole-year ledger figures where the books are incomplete */
function famYear(id,y){ const L=((T.data.priv.famYears||T.data.set.famYears||{})[y]||{}); if(L.fams) return {amt:+L.fams[id]||0,ledger:true};
  return {amt:r2(famIn(id).filter(t=>t.d.startsWith(String(y))&&t.cat!=="Passed on").reduce((a,t)=>a+ +t.amt,0)),ledger:false}; }
function contribData(){ const FY=T.data.priv.famYears||T.data.set.famYears||{}, ys=new Set([YEAR,...Object.keys(FY).map(Number)]);
  T.data.tx.forEach(t=>{ if(t.kind==="in"&&t.fam) ys.add(+t.d.slice(0,4)); });
  const years=[...ys].filter(y=>y<=YEAR).sort();
  const rows=T.data.fams.map(f=>({f,v:years.map(y=>famYear(f.id,y))})).filter(r=>r.f.active!==false||r.v.some(x=>x.amt>0));
  const cur=rows.filter(r=>["family","single",undefined,null,""].includes(r.f.type)&&r.f.active!==false), rest=rows.filter(r=>!cur.includes(r));
  const unk=years.map(y=>+((FY[y]||{}).unknown)||0);
  return {years,cur,rest,unk,ledgerYears:years.filter(y=>FY[y]&&FY[y].fams)}; }
/* one year: each family's total, families who gave */
function contribTable(D,forPrint,y){ const i=D.years.indexOf(y), eu=v=>v?eur(v):(forPrint?"–":`<span class="muted">–</span>`), L=D.ledgerYears.includes(y);
  const pick=list=>list.filter(r=>r.v[i].amt>0||(r.f.active!==false&&["family","single",undefined,null,""].includes(r.f.type)));
  const cur=pick(D.cur), rest=D.rest.filter(r=>r.v[i].amt>0), unk=D.unk[i]||0, all=[...cur,...rest];
  const row=r=>`<tr><td>${forPrint?esc(r.f.name):`<a href="#" data-cf="${esc(r.f.id)}" style="color:inherit">${esc(r.f.name)}</a>`}${r.f.type&&!["family","single"].includes(r.f.type)||r.f.active===false?` <span class="small muted">${esc(TYPES[r.f.type]||"")}</span>`:""}</td><td class="n">${eu(r.v[i].amt)}</td></tr>`;
  const total=all.reduce((a,r)=>a+r.v[i].amt,0)+unk;
  return `<table><thead><tr><th>Family</th><th class="n">Given in ${y}${L?"*":""}</th></tr></thead><tbody>
    ${cur.map(row).join("")}
    ${rest.length?`<tr class="grp"><td colspan="2">Former members and well-wishers</td></tr>`+rest.map(row).join(""):""}
    ${unk?`<tr><td><i>Not linked to a family</i></td><td class="n">${eu(unk)}</td></tr>`:""}
    <tr class="tot"><td><b>Total</b></td><td class="n"><b>${eur(total)}</b></td></tr>
    <tr><td class="small muted">Families who gave</td><td class="n small muted">${all.filter(r=>r.v[i].amt>0).length}</td></tr></tbody></table>`; }
function vContrib(){ const D=contribData(), y=D.years.includes(+T.cy)?+T.cy:(D.years.includes(YEAR)?YEAR:D.years[D.years.length-1]);
  const note=D.ledgerYears.includes(y)?`* Whole-year totals from the ${y} contributions ledger, because the books here start on ${dS(T.data.set.openDate||y+"-09-01")}.`:"";
  $("t-body").innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px">
    <div class="seg" id="cy" style="margin:0">${D.years.slice().reverse().map(v=>`<button type="button" data-cy="${v}" aria-pressed="${v===y}">${v}</button>`).join("")}</div>
    <div style="display:flex;gap:8px"><button type="button" class="btn line sm" id="c-print">Print ${y}</button>${canW()?`<button type="button" class="btn sm" id="c-pres">Present ${y}</button>`:""}</div></div>
  <p class="small muted" style="margin:0 0 12px">What each family gave in ${y}, not counting money passed on for someone else. Tap a family to see their entries.</p>
  <div class="card" style="overflow-x:auto">${contribTable(D,false,y)}</div>${note?`<p class="small muted">${esc(note)}</p>`:""}`; }
B().addEventListener("click",e=>{ const c=e.target.closest("#cy [data-cy]"); if(c){ T.cy=+c.dataset.cy; vContrib(); return; }
  const f=e.target.closest("[data-cf]"); if(f){ e.preventDefault(); const y=String(T.cy||YEAR); T.f=Object.assign(T.f||{y:String(YEAR),m:"",k:"",c:"",fam:"",q:""},{fam:f.dataset.cf,y:T.data.tx.some(t=>t.fam===f.dataset.cf&&t.d.startsWith(y))?y:"",m:"",k:"",c:"",q:""}); T.view="entries"; render(); return; }
  if(e.target.closest("#c-print")){ const D=contribData(), y=D.years.includes(+T.cy)?+T.cy:(D.years.includes(YEAR)?YEAR:D.years[D.years.length-1]);
    const note=D.ledgerYears.includes(y)?`* Whole-year totals from the ${y} contributions ledger, because the books start on ${dS(T.data.set.openDate||y+"-09-01")}.`:"";
    SPFPrint.sheet(`Contributions by family, ${y}`,`What each family gave in ${y}`,contribTable(D,true,y)+(note?`<p class="note">${esc(note)}</p>`:""),ME&&(ME.name||ME.email),`SPF contributions by family ${y}`); } });
/* ---------- presenting Contributions and Family dues (treasurer only) ---------- */
function presentAsk(kind){ if(!canW()) return;
  dlg(`<h3>Present on the projector</h3><p class="small muted" style="margin:-4px 0 16px">Without names shows the totals and how giving is spread, so no family can be picked out. With names adds the full family list.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-pk="${kind}" data-pn="0">Present without names</button><button class="btn line" data-pk="${kind}" data-pn="1">Present with family names</button></div>`); }
document.addEventListener("click",e=>{ const b=e.target.closest("[data-pk]"); if(!b) return; $("t-dlg").close(); const names=b.dataset.pn==="1";
  if(b.dataset.pk==="contrib") presentContrib(names); else presentDues(names); });
B().addEventListener("click",e=>{ if(e.target.closest("#c-pres")) presentAsk("contrib"); if(e.target.closest("#d-pres")) presentAsk("dues"); });
const chunk=(a,k)=>{ const o=[]; for(let i=0;i<a.length;i+=k) o.push(a.slice(i,i+k)); return o; };
function presentContrib(names){ const P=SPFPresent, D=contribData(), y=D.years.includes(+T.cy)?+T.cy:(D.years.includes(YEAR)?YEAR:D.years[D.years.length-1]), i=D.years.indexOf(y);
  const rows=[...D.cur,...D.rest].map(r=>({f:r.f,amt:r.v[i].amt})), gave=rows.filter(r=>r.amt>0), member=D.cur.filter(r=>r.f.active!==false);
  const unk=D.unk[i]||0, total=gave.reduce((a,r)=>a+r.amt,0)+unk, avg=gave.length?(total-unk)/gave.length:0, L=D.ledgerYears.includes(y);
  const p=i>0?D.years[i-1]:null, pg=p?[...D.cur,...D.rest].filter(r=>r.v[i-1].amt>0):[], pt=p?pg.reduce((a,r)=>a+r.v[i-1].amt,0)+(D.unk[i-1]||0):0;
  const B=[[0,0,"Did not give"],[0.01,500,"Up to €500"],[500.01,1000,"€500 to €1,000"],[1000.01,2000,"€1,000 to €2,000"],[2000.01,3000,"€2,000 to €3,000"],[3000.01,1e9,"Over €3,000"]];
  const bc=B.map(([a,b,l])=>({l,n:(a===0?member.filter(r=>!(r.v[i].amt>0)).length:gave.filter(r=>r.amt>=a&&r.amt<=b).length),z:a===0})), mx=Math.max(1,...bc.map(x=>x.n));
  const slides=[{dark:true,html:`<div style="margin:auto 0"><p class="kick">Treasurer's report</p><h1 style="font-size:100px">What our families<br>gave in ${y}</h1><p class="lead">Contributions to Shalom Prayer Fellowship${L?", from the "+y+" contributions ledger":""}.</p></div>`},
    {html:`<p class="kick">${y} at a glance</p><h2>Together, our families gave ${P.n0(total)}</h2>
      <div class="cmp"><div><small>Families who gave</small><b>${P.n0(member.filter(r=>r.v[i].amt>0).length,"n")} of ${member.length}</b><span>member families${(fr=>fr?`, plus ${fr} friend${fr===1?"":"s"} of the church`:"")(D.rest.filter(r=>r.v[i].amt>0).length)}</span></div><div><small>Average per family</small><b>${P.n0(avg)}</b><span>about ${P.whole(avg/12)} a month</span></div>
        <div><small>${p?`In ${p}`:"Each month"}</small><b>${p?P.n0(pt):P.n0(total/12)}</b><span>${p?`from ${pg.length} families`:"on average"}</span></div></div>
      <div class="bands">${bc.map(x=>`<div class="r"><div>${x.l}</div><div><div class="bar${x.z?" z":""}" style="width:${Math.max(10,x.n/mx*100).toFixed(1)}%">${x.n} famil${x.n===1?"y":"ies"}</div></div></div>`).join("")}</div>`}];
  if(names){ const list=rows.filter(r=>r.amt>0||r.f.active!==false&&D.cur.includes(D.cur.find(c=>c.f===r.f)));
    chunk(list,20).forEach((part,k,all)=>slides.push({html:`<p class="kick">Family by family${all.length>1?` · ${k+1} of ${all.length}`:""}</p><h2>Contributions in ${y}</h2><div class="flist">${part.map(r=>`<div class="fr"><span>${P.esc(r.f.name)}</span>${r.amt>0?`<b>${P.whole(r.amt)}</b>`:`<b class="mu">–</b>`}</div>`).join("")}</div>`})); }
  slides.push({dark:true,html:`<div style="margin:auto 0"><p class="kick">Thank you</p><p class="pv">“Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver.”</p><p class="ref">2 Corinthians 9:7 (KJV)</p></div>`});
  P.deck(String(y),slides); }
function presentDues(names){ const P=SPFPresent, y=T.y||YEAR, fams=T.data.fams.filter(f=>f.active!==false||famIn(f.id).some(t=>t.d.startsWith(String(y)))), list=[];
  for(const f of fams){ const b=famDues(f,y); if(b&&b.n>0){ b.due=r2(b.subDue+b.fundDue); b.paid=r2(b.subP+(b.fundVol?0:b.fundP)); list.push([f,b]); } }
  const due=list.reduce((a,[,b])=>a+b.due,0), paid=list.reduce((a,[,b])=>a+b.paid,0), pc=due?Math.round(paid/due*100):100, ok=list.filter(([,b])=>b.shortNet<=0), go=list.filter(([,b])=>b.shortNet>0), left=go.reduce((a,[,b])=>a+b.shortNet,0);
  const R=190, full=2*Math.PI*R, off=full*(1-Math.min(1,pc/100)), c=cfg();
  const slides=[{dark:true,html:`<div style="margin:auto 0"><p class="kick">Treasurer's report</p><h1 style="font-size:100px">Family dues<br>${y}</h1><p class="lead">€${c.sub} subscription a year per family, plus the building fund for each working member.</p></div>`},
    {html:`<p class="kick">Faithful in the little things</p><h2>Dues for ${y}</h2><div class="two"><div class="ring"><svg viewBox="0 0 420 420"><circle cx="210" cy="210" r="${R}" fill="none" stroke="#e2e7e5" stroke-width="26"/><circle class="v" cx="210" cy="210" r="${R}" fill="none" stroke="#008574" stroke-width="26" stroke-linecap="round" stroke-dasharray="${full}" stroke-dashoffset="${full}" data-full="${full}" data-to="${off}"/></svg><div class="val"><div><b>${P.n0(pc,"pct")}</b><small>of dues collected</small></div></div></div>
      <div style="display:grid;gap:22px"><div class="card" style="opacity:1;transform:none;animation:none">${P.badge("users")}<div><b>${ok.length} of ${list.length}</b><span>families up to date</span></div></div>
        <div class="card" style="opacity:1;transform:none;animation:none">${P.badge("check")}<div><b>${P.whole(paid)}</b><span>collected of ${P.whole(due)} due</span></div></div>
        ${go.length?`<p class="lead" style="font-size:24px">${P.whole(left)} still to come from ${go.length} famil${go.length===1?"y":"ies"}. Every family's giving matters.</p>`:`<p class="lead" style="font-size:24px">Every family is up to date. Thank you!</p>`}</div></div>`}];
  if(names){ const all=[...ok,...go]; chunk(all,20).forEach((part,k,ch)=>slides.push({html:`<p class="kick">Family by family${ch.length>1?` · ${k+1} of ${ch.length}`:""}</p><h2>Dues for ${y}</h2><div class="flist">${part.map(([f,b])=>`<div class="fr"><span>${P.esc(f.name)}</span>${b.shortNet>0?`<span class="st go">${P.whole(b.shortNet)} to go</span>`:`<span class="st ok">Up to date</span>`}</div>`).join("")}</div>`})); }
  slides.push({dark:true,html:`<div style="margin:auto 0"><p class="kick">Thank you</p><p class="lead" style="font-size:40px;line-height:1.4;color:#fff">Thank you to every family for your faithful giving this year.</p></div>`});
  P.deck(String(y),slides); }
function vBills(){
  B().innerHTML=`<div class="card"><p class="small muted" style="margin-bottom:6px">Each box is one period. Green is paid, amber is due within two weeks, red is overdue. Hall rent is paid at the start of the month after.</p>
  ${T.data.bills.map(b=>{ const ps=billShown(b), open=ps.filter(p=>billState(b,p)!=="paid");
    const chips=ps.map(p=>{ const s=billState(b,p), lab=+b.every===12?p:MON[+p.slice(5,7)-1]+(p.slice(0,4)!==String(YEAR)?" "+p.slice(2,4):"");
      return `<span class="per ${s==="paid"?"paid":s==="late"?"late":s==="due"?"due":"none"}" title="${s==="paid"?"Paid":"Due "+dS(billDue(b,p))}">${esc(lab)}${s==="paid"?" ✓":s==="late"?" overdue":""}</span>`; }).join("");
    const pay=!canW()||!open.length?"":T.pay===b.id?`<form class="payform" data-payb="${esc(b.id)}"><label class="field">Period<select id="pb-per">${open.map(p=>`<option value="${p}">${esc(perLabel(b,p))}</option>`).join("")}</select></label>
      <label class="field">Amount (€)<input id="pb-amt" type="number" step="0.01" min="0" inputmode="decimal" required value="${+b.amt||""}"></label><label class="field">Paid on<input id="pb-d" type="date" required value="${today}"></label>
      <label class="field">Paid by<select id="pb-via"><option value="bank" ${b.via!=="cash"?"selected":""}>Bank</option><option value="cash" ${b.via==="cash"?"selected":""}>Cash</option></select></label>
      <label class="field">Receipt<input id="pb-rc" type="file" accept="image/*,application/pdf" multiple></label>
      <div style="display:flex;gap:8px"><button class="btn">Save payment</button><button type="button" class="btn line" data-paycancel>Cancel</button></div></form>`:`<div><button class="btn sm" data-pay="${esc(b.id)}">Mark a payment</button>${canW()?` <button class="link" data-bdel="${esc(b.id)}">remove this bill</button>`:""}</div>`;
    return `<div class="bill"><div class="bhead"><h3>${esc(b.name)}</h3><span class="small muted">${+b.amt?eur(b.amt):"amount not set"} · ${+b.every===12?"yearly"+(b.month?", due "+MLONG[+b.month-1]:""):"monthly"}${b.lag?", paid the month after":""} · ${esc(b.cat||"")}</span></div>${b.note?`<div class="small muted">${esc(b.note)}</div>`:""}<div class="pers">${chips}</div>${pay}</div>`; }).join("")||'<p class="muted">No regular payments yet.</p>'}</div>
  <div class="card tw" style="margin-top:18px"><h3>Add a regular payment</h3><form class="tform" id="t-billf">
    <label class="field w2">Name<input id="bf-name" required placeholder="e.g. Insurance"></label><label class="field">Amount (€)<input id="bf-amt" type="number" step="0.01" min="0" inputmode="decimal"></label>
    <label class="field">How often<select id="bf-every"><option value="1">Monthly</option><option value="12">Yearly</option></select></label>
    <label class="field">Due month (yearly)<select id="bf-month">${MLONG.map((m,i)=>`<option value="${i+1}">${m}</option>`).join("")}</select></label><label class="field">Due day<input id="bf-day" type="number" min="1" max="28" value="1"></label>
    <label class="field">Category<select id="bf-cat">${catOpts("out")}</select></label><label class="field">Paid by<select id="bf-via"><option value="bank">Bank</option><option value="cash">Cash</option></select></label>
    <label class="field">Track from<input id="bf-start" type="month" value="${curM}"></label><label class="field w2">Note<input id="bf-note" placeholder="Anything worth remembering"></label>
    <div style="display:flex;align-items:end"><button class="btn">Add</button></div></form></div>`; }
B().addEventListener("click",async e=>{ const p=e.target.closest("[data-pay]"); if(p){ T.pay=p.dataset.pay; render(); return; }
  if(e.target.closest("[data-paycancel]")){ T.pay=null; render(); return; }
  const d=e.target.closest("[data-bdel]"); if(d){ const b=T.data.bills.find(x=>x.id===d.dataset.bdel); if(!b||!confirm(`Remove "${b.name}" from the bills list? Payments already entered stay in the accounts.`)) return;
    const { error } = await sb.from("bills").delete().eq("id",b.id); if(error) return fail(error,"remove that bill"); await changed(); } });
B().addEventListener("submit",async e=>{ const f=e.target.closest("[data-payb]");
  if(f){ e.preventDefault(); const b=T.data.bills.find(x=>x.id===f.dataset.payb), amt=parseFloat($("pb-amt").value), d=$("pb-d").value, per=$("pb-per").value; if(!(amt>0)||!d) return;
    const btn=f.querySelector("button"); busy(btn,true);
    try{ const id=newId(), files=[...$("pb-rc").files];
      const { error } = await sb.from("tx").insert({id,kind:"out",amt:r2(amt),d,cat:b.cat,via:$("pb-via").value,note:`${b.name}, ${perLabel(b,per)}`,bill:b.id,for_months:[per],receipts:[]}); if(error) throw error;
      if(files.length){ const rcs=await uploadRc(id,files); await sb.from("tx").update({receipts:rcs}).eq("id",id); }
      T.pay=null; await changed(); }catch(err){ busy(btn,false); fail(err,"save that payment"); } return; }
  if(e.target.id==="t-billf"){ e.preventDefault(); const name=$("bf-name").value.trim(); if(!name) return; const every=+$("bf-every").value;
    const data={amt:parseFloat($("bf-amt").value)||0,every,day:+$("bf-day").value||1,cat:$("bf-cat").value,via:$("bf-via").value,note:$("bf-note").value.trim()||undefined,order:T.data.bills.length+1};
    const st=$("bf-start").value; if(every===12){ data.month=+$("bf-month").value; if(st) data.start=String(+st.slice(0,4)+(data.month<+st.slice(5,7)?1:0)); } else if(st) data.start=st;
    let id=slug(name); if(T.data.bills.some(b=>b.id===id)) id+="-"+newId().slice(-4);
    const { error } = await sb.from("bills").insert({id,name,data}); if(error) return fail(error,"add that bill"); await changed(); } });

/* ===== bank check ===== */
function vBank(){ const bal=balances(), lb=T.data.cks[0], S=T.data.set;
  B().innerHTML=`<div class="stats"><div class="stat"><small>AIB account, by the books</small><b>${eur(bal.bank)}</b><span>${lb?`At the last check (${dS(lb.d)}) the AIB app showed ${eur(lb.bank)}${Math.abs(lb.bank-lb.book_bank)<.01?", matching the books.":`, ${eur(Math.abs(lb.bank-lb.book_bank))} ${lb.bank>lb.book_bank?"more":"less"} than the books.`}`:`Starts from ${eur(+S.openBank||0)} on ${S.openDate?dS(S.openDate):"the opening date"}.`}</span></div>
    <div class="stat"><small>Cash held, by the books</small><b>${eur(bal.cash)}</b><span>${lb?`Counted ${eur(lb.cash)} on ${dS(lb.d)}${lb.who?" by "+esc(lb.who):""}.`:"Not counted yet."}</span></div>
    <div class="stat"><small>Total held</small><b>${eur(bal.bank+bal.cash)}</b></div></div>
  <div class="card tw" style="margin-bottom:18px"><h3>Monthly check</h3><p class="small muted" style="margin-bottom:12px">Once a month, type what the AIB app shows and count the cash with a second person. Any difference shows straight away, so it can be sorted while it's small.</p>
    <form class="tform" id="t-ck"><label class="field">AIB app balance (€)<input id="ck-bank" type="number" step="0.01" inputmode="decimal" required></label><label class="field">Cash counted (€)<input id="ck-cash" type="number" step="0.01" inputmode="decimal" required></label>
      <label class="field">Counted by<input id="ck-who" placeholder="Two names"></label><label class="field">Date<input id="ck-d" type="date" required value="${today}"></label>
      <div class="wall result" id="ck-prev">Type the two amounts to compare them with the books.</div><div><button class="btn">Save check</button></div></form></div>
  <div class="card"><h3>Past checks</h3>${T.data.cks.map(c=>{ const db=r2(c.bank-c.book_bank), dc=r2(c.cash-c.book_cash), m=(v)=>Math.abs(v)<.01?'<span class="okc">matches</span>':`<span class="offc">${v>0?"+":"−"}${eur(Math.abs(v))}</span>`;
    return `<div class="ln" style="flex-wrap:wrap"><span>${dS(c.d)}</span><span>Bank ${eur(c.bank)} ${m(db)}</span><span>Cash ${eur(c.cash)} ${m(dc)}</span><span class="muted">${esc(c.who||"")}</span></div>`; }).join("")||'<p class="muted">No checks yet. The first one sets the baseline.</p>'}</div>`; }
function ckPreview(){ const d=$("ck-d").value||today, bk=parseFloat($("ck-bank").value), cs=parseFloat($("ck-cash").value); if(isNaN(bk)&&isNaN(cs)) return;
  const b=balances(d), line=(n,act,book)=>isNaN(act)?"":`${n}: the books say ${eur(book)}, you have ${eur(act)}. `+(Math.abs(act-book)<.01?"✓ They match.":`${eur(Math.abs(act-book))} ${act>book?"more than the books: an entry may be missing.":"less than the books: look for an expense not entered."}`);
  $("ck-prev").innerHTML=[line("Bank",bk,b.bank),line("Cash",cs,b.cash)].filter(Boolean).map(esc).join("<br>"); }
B().addEventListener("input",e=>{ if(["ck-bank","ck-cash","ck-d"].includes(e.target.id)) ckPreview(); });
B().addEventListener("submit",async e=>{ if(e.target.id!=="t-ck") return; e.preventDefault(); const d=$("ck-d").value, b=balances(d);
  const row={d,bank:parseFloat($("ck-bank").value),cash:parseFloat($("ck-cash").value),book_bank:b.bank,book_cash:b.cash,who:$("ck-who").value.trim()||null};
  const { error } = await sb.from("checks").insert(row); if(error) return fail(error,"save that check"); await changed(); });

/* ===== questions ===== */
const QL={open:"Open",asked:"Asked",resolved:"Resolved"};
function vQuestions(){ const ord={open:0,asked:1,resolved:2};
  B().innerHTML=`<div class="card"><p class="small muted" style="margin-bottom:6px">Things in the accounts that still need an answer. Open means nobody has asked yet, asked means it's with someone, resolved means it's settled.</p>
  ${T.data.qs.slice().sort((a,b)=>ord[a.status]-ord[b.status]||(a.sort??99)-(b.sort??99)).map(q=>`<div class="row" style="display:block"><span class="qst ${esc(q.status)}">${QL[q.status]}</span>
    <h3 style="font-size:18px;margin:8px 0 4px;${q.status==="resolved"?"color:var(--mute)":""}">${esc(q.title)}</h3>${q.detail?`<p class="small muted">${esc(q.detail)}</p>`:""}${q.answer?`<p class="small" style="margin-top:6px"><b>Answer:</b> ${esc(q.answer)}</p>`:""}
    ${canW()?`<div class="acts">${["open","asked","resolved"].filter(s=>s!==q.status).map(s=>`<button class="btn line sm" data-qs="${esc(q.id)}" data-st="${s}">Mark ${QL[s].toLowerCase()}</button>`).join("")}<button class="btn line sm" data-qa="${esc(q.id)}">${q.answer?"Edit answer":"Add answer"}</button></div>`:""}</div>`).join("")||'<p class="muted">No questions.</p>'}</div>
  <div class="card tw" style="margin-top:18px"><h3>Add a question</h3><form class="tform" id="t-qf"><label class="field wall">Question<input id="qf-t" required></label><label class="field wall">Details<textarea id="qf-d" rows="3"></textarea></label><div><button class="btn">Add</button></div></form></div>`; }
B().addEventListener("click",async e=>{ const s=e.target.closest("[data-qs]"); if(s){ const { error } = await sb.from("acct_questions").update({status:s.dataset.st}).eq("id",s.dataset.qs); if(error) return fail(error,"update that question"); await changed(); return; }
  const a=e.target.closest("[data-qa]"); if(a){ const q=T.data.qs.find(x=>String(x.id)===a.dataset.qa); const v=prompt("Answer",q.answer||""); if(v===null) return;
    const { error } = await sb.from("acct_questions").update({answer:v.trim()||null}).eq("id",q.id); if(error) return fail(error,"save that answer"); await changed(); } });
B().addEventListener("submit",async e=>{ if(e.target.id!=="t-qf") return; e.preventDefault();
  const { error } = await sb.from("acct_questions").insert({title:$("qf-t").value.trim(),detail:$("qf-d").value.trim()||null,sort:100+T.data.qs.length}); if(error) return fail(error,"add that question"); await changed(); });

/* ===== settings ===== */
function vSettings(){ const c=cfg(), S=T.data.set, w=canW(), dis=w?"":"disabled", rel=S.release;
  B().innerHTML=`${w?`<div class="card" style="margin-bottom:18px" id="pn-card"><h3>Phone notifications</h3><div id="pn-box"><p class="small muted">Loading…</p></div></div>`:""}<div class="card" style="margin-bottom:18px"><h3>Showing the accounts to members</h3>
    <div class="result" style="margin-bottom:12px">${rel?`Members can see every entry and every family's giving up to <b>${dS(rel)}</b>. After that they see totals by category, without names.`:"Nothing is released. Members can't see the Accounts tab or print church reports, only their own family's giving."}</div>
    <form class="tform tw" id="t-rel"><label class="field">Release everything up to<input id="rel-d" type="date" required value="${esc(rel||"")}"></label><div style="display:flex;gap:8px;align-items:end;grid-column:span 3"><button class="btn">Release to members</button>${rel?`<button type="button" class="btn line" id="rel-off">Withdraw release</button>`:""}</div></form></div>
  <div class="card" style="margin-bottom:18px"><h3>Church dues</h3><p class="small muted" style="margin-bottom:12px">These amounts drive Family dues and each family's My giving page. Change them any time and everything recalculates.</p>
    <form class="tform" id="t-dues"><label class="field w2">Subscription a month, per family (€)<input id="du-sub" type="number" min="0" step="1" required value="${c.sub}" ${dis}></label>
      <label class="field w2">Subscription a month, members here alone (€)<input id="du-single" type="number" min="0" step="1" value="${c.subSingle??""}" placeholder="Not set" ${dis}></label>
      <label class="field w2">Building fund a month, per working member (€)<input id="du-fund" type="number" min="0" step="1" required value="${c.fund}" ${dis}></label>
      <label class="field">Applies from<input id="du-from" type="month" required value="${esc(c.from)}" ${dis}></label>
      <label class="field">Building fund required from<input id="du-ffrom" type="month" value="${esc(c.fundFrom||"")}" ${dis}></label>
      <p class="wall small muted">Before the "required from" month the building fund is voluntary: whatever families give to it is recorded, but nobody is counted as behind.</p>
      <div class="tw"><button class="btn">Save amounts</button></div></form></div>
  <div class="card" style="margin-bottom:18px"><h3>Opening balances</h3><p class="small muted" style="margin-bottom:12px">${esc(S.note||"Where the books start from.")}</p>
    <form class="tform" id="t-open"><label class="field">Books start on<input id="op-d" type="date" required value="${esc(S.openDate||"")}" ${dis}></label><label class="field">Bank on that day (€)<input id="op-b" type="number" step="0.01" required value="${S.openBank??0}" ${dis}></label>
      <label class="field">Cash on that day (€)<input id="op-c" type="number" step="0.01" required value="${S.openCash??0}" ${dis}></label><div class="tw" style="display:flex;align-items:end"><button class="btn">Save</button></div></form></div>
  <div class="card" style="overflow-x:auto"><h3>Families and members</h3><p class="small muted" style="margin-bottom:12px">Member families pay the dues above. Well-wishers give freely, so they're left out of the dues. Joined: only for families who came after dues began; their dues start that month. For an ex-member, set the month they left. Working members come from each family's My family page once approved. Each change saves as soon as you make it.</p>
    <table><thead><tr><th>Family or person</th><th>Type</th><th>Joined / left</th><th class="n">Working</th><th class="n">Due a month</th><th>Active</th></tr></thead><tbody>${T.data.fams.map(f=>{ const du=duesFor(mdOf(f));
      return `<tr><td>${w?`<input class="mini" data-fn="${esc(f.id)}" value="${esc(f.name)}" style="width:100%;min-width:180px;border:1px solid var(--line);border-radius:8px">`:esc(f.name)}<div class="dsub">${f.special&&f.special.from?`<span style="color:var(--teal)">${esc(spText(f.special))}</span> `:""}${w?`<button class="link" data-sp="${esc(f.id)}">${f.special&&f.special.from?"change":"special arrangement"}</button>`:""}</div></td>
        <td><select class="role" data-ft="${esc(f.id)}" ${dis}>${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${(f.type||"family")===k?"selected":""}>${v}</option>`).join("")}</select></td>
        <td>${f.type==="exmember"?`<input type="month" class="mini" data-fl="${esc(f.id)}" value="${esc(f.left_in||"")}" ${dis} title="Month they left" style="border:1px solid var(--line);border-radius:8px">`:`<input type="month" class="mini" data-fj="${esc(f.id)}" value="${esc(f.joined||"")}" ${dis} title="Leave empty if they were here before dues began" style="border:1px solid var(--line);border-radius:8px">`}</td>
        <td class="n">${workingNow(f)}</td><td class="n">${f.type==="wellwisher"?'<span class="muted">gives freely</span>':!du?'<span class="muted">no dues</span>':eur(du.S+du.F)}</td>
        <td><input type="checkbox" data-fa="${esc(f.id)}" ${f.active!==false?"checked":""} ${dis} style="width:18px;height:18px"></td></tr>`; }).join("")}</tbody></table>
    <form class="tform tw" id="t-famadd" style="margin-top:14px"><label class="field w2">Add a family or person<input id="fa-name" required placeholder="e.g. Bro Tom & Sis Mary"></label><label class="field">Type<select id="fa-type">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}">${v}</option>`).join("")}</select></label><div style="display:flex;align-items:end"><button class="btn">Add</button></div></form></div>`; }
/* phone notifications: one-time keys, made in this browser. The private key is shown once, for Supabase only. */
const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
let PN_NEW=null;
async function pushBox(){ const el=$("pn-box"); if(!el) return;
  const [{ data:pr },{ data:st }]=await Promise.all([sb.from("settings").select("data").eq("id","push").maybeSingle(),sb.rpc("push_stats")]);
  const pubk=pr&&pr.data&&pr.data.vapid_public, P=T.data.priv||{}, url=P.push_url||`${(window.SPF_CONFIG||{}).url||""}/functions/v1/push`;
  el.innerHTML=`${PN_NEW?`<div class="result" style="margin-bottom:12px;background:#fff8ec;border:1.5px solid #E3A750"><b>Copy these three into Supabase now.</b> Go to Edge Functions, then Secrets, and add each one with exactly this name. The private key is only shown this once.
      ${[["VAPID_PUBLIC",PN_NEW.pub],["VAPID_PRIVATE",PN_NEW.priv],["PUSH_SECRET",PN_NEW.sec]].map(([k,v])=>`<div style="margin-top:10px"><div class="small" style="font-weight:800">${k}</div><div style="display:flex;gap:8px;align-items:center"><code style="flex:1;min-width:0;overflow-wrap:anywhere;background:#fff;border:1px solid var(--line);border-radius:8px;padding:8px;font-size:12.5px">${esc(v)}</code><button type="button" class="btn sm line" data-pcopy="${esc(v)}">Copy</button></div></div>`).join("")}
      <p class="small" style="margin:10px 0 0">When all three are in Supabase, press Done.</p><button type="button" class="btn sm" id="pn-done" style="margin-top:8px">Done, I've copied them</button></div>`:""}
    <p class="small" style="margin:0 0 10px">${pubk?`Set up. <b>${st?st.people:0}</b> ${st&&st.people===1?"person has":"people have"} turned notifications on, on <b>${st?st.devices:0}</b> phone${st&&st.devices===1?"":"s"}.${st&&st.waiting?` ${st.waiting} waiting to go out.`:""}${st&&st.last_sent?` Last sent ${esc(new Date(st.last_sent).toLocaleString("en-IE",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))}.`:""}`
      :"Not set up yet. Create the keys, copy them into Supabase, and members can then turn on notifications in the app."}</p>
    <form class="tform tw" id="t-pnurl"><label class="field w2" style="grid-column:span 3">Address of the push function in Supabase<input id="pn-url" value="${esc(url)}" required></label><div style="display:flex;align-items:end"><button class="btn sm">Save address</button></div></form>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn sm ${pubk?"line":"gold"}" id="pn-make">${pubk?"Make new keys":"Create notification keys"}</button></div>
    ${pubk?`<p class="small muted" style="margin:8px 0 0">Making new keys switches everyone's notifications off until they turn them on again, so only do it if the old ones were lost or shared.</p>`:""}`; }
B().addEventListener("click",async e=>{ const t=e.target.closest("button"); if(!t) return;
  if(t.dataset.pcopy){ try{ await navigator.clipboard.writeText(t.dataset.pcopy); t.textContent="Copied"; }catch(_){ prompt("Copy this:",t.dataset.pcopy); } return; }
  if(t.id==="pn-done"){ PN_NEW=null; return pushBox(); }
  if(t.id==="pn-make"){ const { data:pr } = await sb.from("settings").select("data").eq("id","push").maybeSingle();
    if(pr&&pr.data&&pr.data.vapid_public&&!confirm("Make new keys? Everyone will need to turn notifications on again.")) return;
    try{ const kp=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
      const pub=b64u(await crypto.subtle.exportKey("raw",kp.publicKey)), priv=(await crypto.subtle.exportKey("jwk",kp.privateKey)).d, sec=b64u(crypto.getRandomValues(new Uint8Array(24)));
      const url=$("pn-url").value.trim()||`${(window.SPF_CONFIG||{}).url||""}/functions/v1/push`;
      let r=await sb.from("settings").upsert({id:"push",data:{vapid_public:pub,made:new Date().toISOString()}}); if(r.error) throw r.error;
      const P={...(T.data.priv||{}),push_url:url,push_secret:sec}; r=await sb.from("settings").upsert({id:"private",data:P}); if(r.error) throw r.error; T.data.priv=P;
      PN_NEW={pub,priv,sec}; pushBox(); }catch(err){ fail(err,"make the keys"); } } });
B().addEventListener("submit",async e=>{ if(e.target.id!=="t-pnurl") return; e.preventDefault();
  const P={...(T.data.priv||{}),push_url:$("pn-url").value.trim()}; const { error } = await sb.from("settings").upsert({id:"private",data:P}); if(error) return fail(error,"save the address"); T.data.priv=P; pushBox(); });
async function saveSet(patch,what){ const data={...T.data.set,...patch}; Object.keys(patch).forEach(k=>{ if(patch[k]===undefined) delete data[k]; });
  const { error } = await sb.from("settings").update({data}).eq("id","main"); if(error) return fail(error,what); await changed(); }
async function famUpd(id,patch){ const { error } = await sb.from("families").update(patch).eq("id",id); if(error) return fail(error,"save that change"); await changed(); }
B().addEventListener("submit",async e=>{ const id=e.target.id;
  if(id==="t-rel"){ e.preventDefault(); const d=$("rel-d").value; if(d&&confirm(`Release every entry and every family's giving up to ${dS(d)} to all members?`)) saveSet({release:d},"release the accounts"); }
  if(id==="t-dues"){ e.preventDefault(); const s=$("du-single").value; saveSet({dues:{...(T.data.set.dues||{}),sub:+$("du-sub").value,subSingle:s===""?null:+s,fund:+$("du-fund").value,from:$("du-from").value,fundFrom:$("du-ffrom").value||""}},"save the dues"); }
  if(id==="t-open"){ e.preventDefault(); if(confirm("Change where the books start? Every balance will be worked out again from this.")) saveSet({openDate:$("op-d").value,openBank:+$("op-b").value,openCash:+$("op-c").value},"save the opening balances"); }
  if(id==="t-famadd"){ e.preventDefault(); const name=$("fa-name").value.trim(); if(!name) return; let fid=slug(name); if(T.data.fams.some(f=>f.id===fid)) fid+="-"+newId().slice(-4);
    const { error } = await sb.from("families").insert({id:fid,name,type:$("fa-type").value,active:true,joined:curM}); if(error) return fail(error,"add that family"); await changed(); } });
B().addEventListener("click",e=>{ if(e.target.id==="rel-off"&&confirm("Withdraw the release? Members will lose the Accounts tab and church reports, and see only their own family's giving.")) saveSet({release:undefined},"withdraw the release");
  const sp=e.target.closest("[data-sp]"); if(sp) openSpecial(sp.dataset.sp); });
B().addEventListener("change",e=>{ const t=e.target, d=t.dataset;
  if(d.fn){ const v=t.value.trim(); if(v) famUpd(d.fn,{name:v}); }
  if(d.ft) famUpd(d.ft,{type:t.value}); if(d.fj!==undefined) famUpd(d.fj,{joined:t.value||null}); if(d.fl!==undefined) famUpd(d.fl,{left_in:t.value||null}); if(d.fa) famUpd(d.fa,{active:t.checked}); });
function openSpecial(id){ const f=T.data.fams.find(x=>x.id===id), sp=f.special||{}; T.sp=id;
  dlg(`<h3>Special arrangement</h3><p class="small muted" style="margin-bottom:12px">For ${esc(f.name)}. Leave an amount empty to use the normal rate. Use 0 for none.</p>
    <form class="tform" id="t-spf"><label class="field w2">Subscription a month (€)<input id="sp-sub" type="number" min="0" step="1" value="${sp.sub??""}"></label><label class="field w2">From<input id="sp-from" type="month" required value="${esc(sp.from||curM)}"></label>
      <label class="field w2">Building fund a month (€)<input id="sp-fund" type="number" min="0" step="1" value="${sp.fund??""}"></label><label class="field w2">Building fund from<input id="sp-ffrom" type="month" value="${esc(sp.fundFrom||"")}"></label>
      <label class="field wall">Note<input id="sp-note" value="${esc(sp.note||"")}" placeholder="e.g. Agreed with the committee in March"></label>
      <div class="wall" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn">Save</button><button type="button" class="btn line" data-x>Cancel</button>${f.special&&f.special.from?`<button type="button" class="btn line" id="sp-clear" style="margin-left:auto">Remove arrangement</button>`:""}</div></form>`); }
$("t-dlgin").addEventListener("submit",async e=>{ if(e.target.id!=="t-spf") return; e.preventDefault(); const n=id=>{ const v=$(id).value; return v===""?null:+v; };
  const sp={from:$("sp-from").value,sub:n("sp-sub"),fund:n("sp-fund"),fundFrom:$("sp-ffrom").value||null,note:$("sp-note").value.trim()||null};
  if(sp.sub==null&&sp.fund==null) return alert("Set a subscription or building fund amount, or remove the arrangement.");
  $("t-dlg").close(); famUpd(T.sp,{special:sp}); });
$("t-dlgin").addEventListener("click",e=>{ if(e.target.id==="sp-clear"&&confirm("Remove this special arrangement?")){ $("t-dlg").close(); famUpd(T.sp,{special:null}); } });

/* ===== Varghese uncle ===== */
function vVarghese(){ const A=T.data.arc;
  if(!A){ B().innerHTML='<div class="card"><p class="muted">These records haven\'t been loaded yet.</p></div>'; return; }
  B().innerHTML=`<p class="small muted" style="margin-bottom:14px;max-width:760px">Varghese uncle's accounts to 31 August 2025, from his printed statements and checked against the AIB statements. Read only: nothing here changes the current accounts. Only the treasurer, secretary, pastor and committee see this page.</p>
  <div class="yrs">${A.cards.map(c=>`<div class="card yc"><h3>${esc(c.title)}</h3>${c.rows.map(([k,v,b])=>`<div class="ln ${b===2?"sub":b?"tot":"mu"}"><span>${esc(k)}</span><span>${eur(v)}</span></div>`).join("")}${c.close!=null?`<div class="ln cl"><span>Closing</span><span>${eur(c.close)}</span></div>`:""}${c.note?`<p class="small muted" style="margin-top:8px">${esc(c.note)}</p>`:""}</div>`).join("")}</div>
  <h2 class="sh">The handover on 1 September 2025</h2><div class="card"><p class="small muted" style="margin-bottom:8px">What the records say should have been held when the accounts passed to Febin, and what he actually received.</p>
    ${A.handover.map(([k,v])=>`<div class="ln"><span>${esc(k)}</span><span>${eur(v)}</span></div>`).join("")}<div class="ln cl"><span>Not accounted for</span><span style="color:var(--red)">${eur(A.gap)}</span></div></div>
  <h2 class="sh">Corrections to his statement</h2><div class="card"><ul style="margin:0;padding-left:18px;display:grid;gap:8px;font-size:14.5px">${A.notes.map(([h,t])=>`<li><b>${esc(h)}:</b> ${esc(t)}</li>`).join("")}</ul></div>`; }

loaders.treasurer=()=>loadTreasurer();
})();
