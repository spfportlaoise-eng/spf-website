/* SPF printable reports: one A4 sheet shown on screen, then printed or saved as PDF.
   Used by the treasurer tools (treasurer.js) and the members area (app.html). */
(function(){
const CHURCH="Shalom Prayer Fellowship Church of God, Portlaoise";
const MONS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONL=["January","February","March","April","May","June","July","August","September","October","November","December"];
const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const eu=v=>"€"+(Math.round((+v||0)*100)/100).toLocaleString("en-IE",{minimumFractionDigits:2,maximumFractionDigits:2});
const dd=d=>`${+d.slice(8,10)} ${MONS[+d.slice(5,7)-1]} ${d.slice(0,4)}`;
const today=()=>{ const n=new Date(); return `${n.getDate()} ${MONL[n.getMonth()]} ${n.getFullYear()}`; };
const last=m=>{ const d=new Date(+m.slice(0,4),+m.slice(5,7),0); return m+"-"+String(d.getDate()).padStart(2,"0"); };
/* "2026" -> year, "2026-03" -> month, "" -> everything */
function period(y,m,start){ if(m) return {from:m+"-01",to:last(m),label:`${MONL[+m.slice(5,7)-1]} ${m.slice(0,4)}`};
  if(y) return {from:y+"-01-01",to:y+"-12-31",label:start&&start.startsWith(y)?`${dd(start)} to 31 Dec ${y}`:`Year ${y}`};
  return {from:"1900-01-01",to:"2999-12-31",label:start?`Since ${dd(start)}`:"All years"}; }

const css=`
#prt{position:fixed;inset:0;z-index:300;background:#dfe7e4;overflow:auto;display:none;-webkit-overflow-scrolling:touch}
#prt.on{display:block}
#prt .pbar{position:sticky;top:0;z-index:2;display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;padding:10px 14px;background:#002F45;color:#fff;font:600 14px/1.3 Inter,system-ui,sans-serif}
#prt .pbar button{min-height:40px;border-radius:999px;border:1px solid rgba(255,255,255,.5);background:transparent;color:#fff;font:inherit;padding:0 18px;cursor:pointer}
#prt .pbar button.go{background:#E3A750;border-color:#E3A750;color:#002F45}
#prt .pbar small{font-weight:400;opacity:.8}
#prt .sheet{background:#fff;color:#1b1b1b;width:min(210mm,100%);margin:22px auto 60px;padding:16mm 15mm;box-shadow:0 6px 30px rgba(0,0,0,.18);font:12.5px/1.45 Inter,system-ui,sans-serif;box-sizing:border-box}
.sheet .ph{display:flex;gap:14px;align-items:center;border-bottom:2px solid #002F45;padding-bottom:12px;margin-bottom:14px}
.sheet .ph img{width:52px;height:52px;flex:none}
.sheet .ph p{margin:0;color:#555;font-size:11.5px}
.sheet h1{font:700 21px/1.2 Lora,Georgia,serif;color:#002F45;margin:2px 0}
.sheet h2{font:700 15px/1.3 Lora,Georgia,serif;color:#002F45;margin:20px 0 6px}
.sheet .meta{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;color:#555;font-size:11.5px;margin-bottom:12px}
.sheet .sum{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:6px 0 4px}
.sheet .sum div{border:1px solid #cfd8d5;border-radius:8px;padding:8px 10px}
.sheet .sum small{display:block;color:#555;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em}
.sheet .sum b{display:block;font-size:15px;margin-top:2px}
.sheet .sum span{display:block;color:#666;font-size:10.5px}
.sheet table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.sheet th{text-align:left;font-size:10.5px;text-transform:uppercase;letter-spacing:.04em;color:#555;border-bottom:1.5px solid #002F45;padding:5px 6px}
.sheet td{padding:4px 6px;border-bottom:1px solid #e2e7e5;vertical-align:top}
.sheet .n{text-align:right;white-space:nowrap}
.sheet .nw{white-space:nowrap}
.sheet tr.tot td{font-weight:700;border-top:1.5px solid #333;border-bottom:0}
.sheet .note{color:#555;font-size:11px;margin:8px 0 0}
.sheet .sig{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:46px}
.sheet .sig div{border-top:1px solid #333;padding-top:4px;font-size:11px;color:#444}
.sheet .pf{margin-top:24px;padding-top:8px;border-top:1px solid #ccc;color:#777;font-size:10.5px;display:flex;justify-content:space-between;gap:10px}
@media (max-width:640px){ #prt .sheet{margin:0;padding:20px 14px;box-shadow:none} .sheet .sum{grid-template-columns:1fr 1fr} .sheet{font-size:12px} }
@media print{
  @page{size:A4;margin:13mm}
  body>*:not(#prt){display:none!important}
  html,body{background:#fff!important;padding:0!important;margin:0!important}
  #prt{position:static;display:block!important;background:#fff;overflow:visible}
  #prt .pbar{display:none}
  #prt .sheet{width:auto;margin:0;padding:0;box-shadow:none}
  .sheet thead{display:table-header-group}
  .sheet tr,.sheet .sum,.sheet .sig{break-inside:avoid}
  .sheet h2{break-after:avoid}
}`;
let box;
function ensure(){ if(box) return box;
  const st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
  box=document.createElement("div"); box.id="prt"; box.setAttribute("role","dialog"); box.setAttribute("aria-label","Print preview");
  box.innerHTML=`<div class="pbar"><button type="button" class="go" data-p="print">Print or save as PDF</button><button type="button" data-p="close">Close</button><small>Tip: choose "Save as PDF" to send it on WhatsApp or email.</small></div><div class="sheet"></div>`;
  document.body.appendChild(box);
  box.addEventListener("click",ev=>{ const b=ev.target.closest("[data-p]"); if(!b) return; if(b.dataset.p==="print") window.print(); else close(); });
  document.addEventListener("keydown",ev=>{ if(ev.key==="Escape"&&box.classList.contains("on")) close(); });
  return box; }
let prevTitle="";
function close(){ box.classList.remove("on"); document.documentElement.style.overflow=""; if(prevTitle) document.title=prevTitle; }
/* open a finished sheet; fileTitle becomes the PDF's default name */
function show(inner,fileTitle){ ensure(); box.querySelector(".sheet").innerHTML=inner; box.classList.add("on"); box.scrollTop=0;
  document.documentElement.style.overflow="hidden"; prevTitle=prevTitle||document.title; if(fileTitle) document.title=fileTitle; }
function head(title,sub){ return `<div class="ph"><img src="${location.pathname.includes("/members/")?"../":"/"}assets/emblem.png" alt=""><div><p>${CHURCH}</p><h1>${e(title)}</h1>${sub?`<p>${e(sub)}</p>`:""}</div></div>`; }
function foot(by){ return `<div class="pf"><span>Printed ${today()}${by?" by "+e(by):""}</span><span>shalomprayerfellowship.ie</span></div>`; }
const catTable=(list,word)=>{ const tot=list.reduce((a,c)=>a+(+c.total||0),0);
  return `<table><thead><tr><th>Category</th><th class="n">Entries</th><th class="n">${word}</th></tr></thead><tbody>${list.map(c=>`<tr><td>${e(c.cat)}</td><td class="n">${c.n}</td><td class="n">${eu(c.total)}</td></tr>`).join("")}<tr class="tot"><td>Total</td><td class="n">${list.reduce((a,c)=>a+c.n,0)}</td><td class="n">${eu(tot)}</td></tr></tbody></table>`; };
const group=rows=>{ const m={}; rows.forEach(r=>{ const k=r.cat||"Other"; (m[k]||(m[k]={cat:k,n:0,total:0})); m[k].n++; m[k].total+=+r.amt||0; }); return Object.values(m).sort((a,b)=>b.total-a.total); };

/* The accounts report.
   o: {title, period, by, filters, open:{bank,cash}|null, close:{bank,cash}|null,
       inc:[rows]|null, out:[rows]|null, moves:[rows], incCats, outCats (optional, else built from rows),
       layout:"both"|"cats"|"rows", names:true|false, incNote, sign:true|false, file}
   rows: {d, who, cat, note, via, amt} */
function report(o){
  const showIn=o.inc!=null, showOut=o.out!=null, lay=o.layout||"both";
  const ic=o.incCats||(showIn?group(o.inc):[]), oc=o.outCats||(showOut?group(o.out):[]);
  const ti=ic.reduce((a,c)=>a+(+c.total||0),0), to=oc.reduce((a,c)=>a+(+c.total||0),0);
  let h=head(o.title,o.period)+`<div class="meta"><span>${o.filters?e(o.filters):""}</span></div>`;
  const bal=b=>b?`<span>Bank ${eu(b.bank)} · cash ${eu(b.cash)}</span>`:"";
  if(o.open&&o.close&&showIn&&showOut) h+=`<div class="sum"><div><small>Opening balance</small><b>${eu(o.open.bank+o.open.cash)}</b>${bal(o.open)}</div><div><small>Money in</small><b>${eu(ti)}</b></div><div><small>Money out</small><b>${eu(to)}</b></div><div><small>Closing balance</small><b>${eu(o.close.bank+o.close.cash)}</b>${bal(o.close)}</div></div>`;
  else h+=`<div class="sum">${showIn?`<div><small>Money in</small><b>${eu(ti)}</b></div>`:""}${showOut?`<div><small>Money out</small><b>${eu(to)}</b></div>`:""}${showIn&&showOut?`<div><small>Difference</small><b>${eu(ti-to)}</b></div>`:""}</div>`;
  if(showIn){ h+=`<h2>Money in</h2>`;
    if(lay!=="rows"||!o.inc) h+=catTable(ic,"Received");
    if(lay!=="cats"&&o.inc&&o.inc.length&&o.names!==false){ h+=`${lay==="both"?"<h2>Money in, every entry</h2>":""}<table><thead><tr><th>Date</th><th>From</th><th>Category</th><th>Details</th><th>Paid by</th><th class="n">Amount</th></tr></thead><tbody>${o.inc.map(r=>`<tr><td class="nw">${dd(r.d)}</td><td>${e(r.who||"General")}</td><td>${e(r.cat||"")}</td><td>${e(r.note&&r.note!==r.cat?r.note:"")}</td><td>${r.via==="bank"?"Bank":"Cash"}</td><td class="n">${eu(r.amt)}</td></tr>`).join("")}<tr class="tot"><td colspan="5">Total</td><td class="n">${eu(ti)}</td></tr></tbody></table>`; }
    if(o.incNote) h+=`<p class="note">${e(o.incNote)}</p>`; }
  if(showOut){ h+=`<h2>Money out</h2>`;
    if(lay!=="rows") h+=catTable(oc,"Spent");
    if(lay!=="cats"&&o.out.length) h+=`${lay==="both"?"<h2>Money out, every entry</h2>":""}<table><thead><tr><th>Date</th><th>Category</th><th>Details</th><th>Paid by</th><th class="n">Amount</th></tr></thead><tbody>${o.out.map(r=>`<tr><td class="nw">${dd(r.d)}</td><td>${e(r.cat||"")}</td><td>${e(r.note&&r.note!==r.cat?r.note:"")}</td><td>${r.via==="bank"?"Bank":"Cash"}</td><td class="n">${eu(r.amt)}</td></tr>`).join("")}<tr class="tot"><td colspan="4">Total</td><td class="n">${eu(to)}</td></tr></tbody></table>`; }
  if(o.moves&&o.moves.length) h+=`<h2>Cash moved to and from the bank</h2><table><thead><tr><th>Date</th><th>Direction</th><th>Details</th><th class="n">Amount</th></tr></thead><tbody>${o.moves.map(r=>`<tr><td class="nw">${dd(r.d)}</td><td>${r.from==="bank"?"Bank to cash":"Cash to bank"}</td><td>${e(r.note||"")}</td><td class="n">${eu(r.amt)}</td></tr>`).join("")}</tbody></table><p class="note">Moving cash doesn't change the total held, only where it is kept.</p>`;
  if(!showIn&&!showOut&&!(o.moves&&o.moves.length)) h+=`<p>Nothing recorded for this period.</p>`;
  if(o.sign) h+=`<div class="sig"><div>Treasurer</div><div>Checked by</div></div>`;
  show(h+foot(o.by),o.file); }

/* One family's giving for a year. o: {family, year, by, dues:{subP,subDue,fundP,fundDue,fundVol,tithe,short,thru}|null, rows:[{d,via,amt,cat}]} */
function giving(o){ const tot=o.rows.reduce((a,r)=>a+(+r.amt||0),0), du=o.dues;
  let h=head(`Giving record ${o.year}`,o.family);
  h+=`<div class="sum"><div><small>Given in ${e(o.year)}</small><b>${eu(tot)}</b><span>${o.rows.length} payment${o.rows.length===1?"":"s"}</span></div>`;
  if(du) h+=`<div><small>Subscription</small><b>${eu(du.subP)}</b><span>of ${eu(du.subDue)} due</span></div><div><small>Building fund</small><b>${eu(du.fundP)}</b><span>${du.fundVol?"voluntary this year":"of "+eu(du.fundDue)+" due"}</span></div><div><small>Tithe</small><b>${eu(du.tithe)}</b><span>above dues</span></div>`;
  h+=`</div>`;
  if(du) h+=`<p class="note">Dues: ${du.short>0?eu(du.short)+" still to pay"+(du.thru?" · "+e(du.thru):""):e(du.thru||"paid")}.</p>`;
  h+=`<h2>Payments</h2><table><thead><tr><th>Date</th><th>Paid by</th><th class="n">Amount</th></tr></thead><tbody>${o.rows.map(r=>`<tr><td class="nw">${dd(r.d)}</td><td>${r.via==="bank"?"Bank":"Cash"}</td><td class="n">${eu(r.amt)}</td></tr>`).join("")||`<tr><td colspan="3">Nothing recorded for ${e(o.year)}.</td></tr>`}<tr class="tot"><td colspan="2">Total</td><td class="n">${eu(tot)}</td></tr></tbody></table>`;
  h+=`<p class="note">Payments are counted toward the subscription first, then the building fund, and anything above that counts as tithe. Questions? Please speak to the treasurer.</p>`;
  show(h+foot(o.by),`SPF giving ${o.year} - ${o.family}`); }

window.SPFPrint={report,giving,period,show,close};
})();
