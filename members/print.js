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
#prt .sheet,#prt .sheet *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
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
.sheet tr.grp td{font-weight:700;color:#555;background:#f3f6f5;font-size:11px;text-transform:uppercase;letter-spacing:.04em}
.sheet .note{color:#555;font-size:11px;margin:8px 0 0}
.sheet .sig{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:46px}
.sheet .sig div{border-top:1px solid #333;padding-top:4px;font-size:11px;color:#444}
.sheet .chart{display:block;width:100%;height:auto;margin:4px 0 6px}
.sheet .lgd{display:flex;gap:14px;flex-wrap:wrap;font-size:11px;color:#444;margin:0 0 4px}.sheet .lgd span{display:inline-flex;align-items:center;gap:5px}.sheet .lgd i{width:10px;height:10px;border-radius:3px;display:inline-block}
.sheet p.note .lgd{display:inline-flex;margin-right:10px}
.sheet .fair{background:#f3f6f5;border-left:3px solid #00679A;border-radius:6px;padding:10px 12px;margin:12px 0 4px;font-size:12px;line-height:1.5}
.sheet .dots{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;margin:10px 0 2px;text-align:center;font-size:10px;color:#555}
.sheet .dots i{display:block;width:18px;height:18px;margin:0 auto 3px;border-radius:50%;border:2px solid #008574;box-sizing:border-box}
.sheet .dots .on i{background:#008574}.sheet .dots .off i{border:1.5px dashed #c5cdca}.sheet .dots .off{color:#aaa}
.sheet .pverse{margin:22px auto 4px;max-width:520px;text-align:center;font:italic 14px/1.5 Lora,Georgia,serif;color:#002F45}.sheet .pverse small{display:block;font:11px Inter,system-ui,sans-serif;color:#666;margin-top:4px}
.sheet .pgb{height:0}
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
  .sheet .chart,.sheet .fair,.sheet .dots{break-inside:avoid}
  .sheet .pgb,.sheet .detail{break-before:page}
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
function foot(by){ return `<div class="pf"><span>Printed ${today()}${by?" by "+e(by):""}</span><span>Shalom Prayer Fellowship CLG · CRO no. 764941 · shalomprayerfellowship.ie</span></div>`; }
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
  if(o.glance) h+=o.glance+`<div class="detail"></div><h2 style="margin-top:0">The detail</h2>`;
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
const PASS=r=>r.cat==="Passed on";
function giving(o){ const tot=o.rows.filter(r=>!PASS(r)).reduce((a,r)=>a+(+r.amt||0),0), du=o.dues, np=o.rows.filter(r=>!PASS(r)).length;
  let h=head(`Giving record ${o.year}`,o.family);
  h+=`<div class="sum"><div><small>Given in ${e(o.year)}</small><b>${eu(tot)}</b><span>${np} payment${np===1?"":"s"}</span></div>`;
  if(du) h+=`<div><small>Subscription</small><b>${eu(du.subP)}</b><span>of ${eu(du.subDue)} due</span></div><div><small>Building fund</small><b>${eu(du.fundP)}</b><span>${du.fundVol?"voluntary this year":"of "+eu(du.fundDue)+" due"}</span></div><div><small>Tithe</small><b>${eu(du.tithe)}</b><span>above dues</span></div>`;
  h+=`</div>`;
  if(du) h+=`<p class="note">Dues: ${du.short>0?eu(du.short)+" still to pay"+(du.thru?" · "+e(du.thru):""):e(du.thru||"paid")}.</p>`;
  if(o.glance) h+=o.glance+`<div class="detail"></div>`;
  h+=`<h2>Payments</h2><table><thead><tr><th>Date</th><th>Paid by</th><th class="n">Amount</th></tr></thead><tbody>${o.rows.map(r=>`<tr><td class="nw">${dd(r.d)}</td><td>${r.via==="bank"?"Bank":"Cash"}${PASS(r)?`<br><small style="color:#666">${e(r.note||"Passed on")}. Not counted as your giving.</small>`:""}</td><td class="n"${PASS(r)?' style="color:#888"':""}>${eu(r.amt)}</td></tr>`).join("")||`<tr><td colspan="3">Nothing recorded for ${e(o.year)}.</td></tr>`}<tr class="tot"><td colspan="2">Total</td><td class="n">${eu(tot)}</td></tr></tbody></table>`;
  h+=`<p class="note">Payments are counted toward the subscription first, then the building fund, and anything above that counts as tithe. Questions? Please speak to the treasurer.</p>`;
  show(h+foot(o.by),`SPF giving ${o.year} - ${o.family}`); }


/* ---------- year at a glance: tiles, honest comparisons and charts ---------- */
const COL={in:"#008574",out:"#C67000",cur:"#00679A",prev:"#A9B4B1",ink:"#555",grid:"#e2e7e5"};
const pad2=n=>String(n).padStart(2,"0");
const nowM=()=>{ const n=new Date(); return n.getFullYear()+"-"+pad2(n.getMonth()+1); };
/* how many months a report really covers: clipped to when the books start and to this month */
function monthsIn(r){ if(!r||!r.from||!r.to) return 0; const a=r.from.slice(0,7), b=r.to.slice(0,7)<nowM()?r.to.slice(0,7):nowM(); if(b<a) return 0;
  return (+b.slice(0,4)-+a.slice(0,4))*12+(+b.slice(5,7)-+a.slice(5,7))+1; }
const tot=l=>(l||[]).reduce((a,c)=>a+(+c.total||0),0);
/* the usual monthly rent: the most common rent payment (a double month shouldn't skew it) */
function rentMonthly(r){ const L=((r&&r.out)||[]).filter(x=>/^rent$/i.test(x.cat)).map(x=>+x.amt); if(!L.length){ const c=((r&&r.outc)||[]).find(c=>/^rent$/i.test(c.cat)); return c&&c.n?(+c.total)/c.n:0; }
  const f={}; L.forEach(v=>f[v]=(f[v]||0)+1); return +Object.entries(f).sort((a,b)=>b[1]-a[1]||a[0]-b[0])[0][0]; }
const kEu=v=>{ v=+v||0; return Math.abs(v)>=1000?"€"+(v/1000).toFixed(v>=10000?0:1).replace(/\.0$/,"")+"k":"€"+Math.round(v); };
function change(a,b){ if(!b) return null; return (a-b)/b*100; }
const chWord=(c,noun)=>c==null?"":Math.abs(c)<1?`about the same as ${noun}`:`${c>0?"up":"down"} ${Math.abs(c).toFixed(Math.abs(c)<10?1:0)}% on ${noun}`;
const tile=(l,v,sub)=>`<div><small>${e(l)}</small><b>${v}</b>${sub?`<span>${sub}</span>`:""}</div>`;
const legend=items=>`<div class="lgd">${items.map(([c,l])=>`<span><i style="background:${c}"></i>${e(l)}</span>`).join("")}</div>`;
function barTop(x,y,w,h,r){ if(h<=0) return ""; r=Math.min(r,w/2,h); return `M${x},${y+h}V${y+r}Q${x},${y} ${x+r},${y}H${x+w-r}Q${x+w},${y} ${x+w},${y+r}V${y+h}Z`; }
function yScale(max,H){ const step=[100,200,250,500,1000,2000,2500,5000,10000,20000,25000,50000].find(s=>max/s<=4)||Math.ceil(max/4); const top=Math.max(step,Math.ceil(max/step)*step); return {top,step,y:v=>H-(v/top)*H}; }
/* month by month: columns for each month of the year, one or two series */
function monthBars(months,series,o={}){ const W=680,H=170,ml=44,mr=6,mt=10,mb=22, ih=H, iw=W-ml-mr, n=months.length, sw=iw/n;
  const max=Math.max(1,...months.flatMap(m=>series.map(s=>+m[s.k]||0))), S=yScale(max,ih);
  let g=""; for(let v=0; v<=S.top+0.01; v+=S.step){ const y=mt+S.y(v); g+=`<line x1="${ml}" x2="${W-mr}" y1="${y}" y2="${y}" stroke="${v?COL.grid:"#999"}" stroke-width="1"/><text x="${ml-6}" y="${y+3.5}" text-anchor="end" font-size="10" fill="${COL.ink}">${kEu(v)}</text>`; }
  const bw=Math.min(16,(sw-10)/series.length-2);
  months.forEach((m,i)=>{ const cx=ml+sw*i+sw/2, x0=cx-(series.length*bw+(series.length-1)*2)/2;
    g+=`<g class="dr" data-m="${m.m}"><rect class="hit" x="${ml+sw*i}" y="${mt}" width="${sw}" height="${ih+20}" fill="transparent"/>`;
    series.forEach((s,j)=>{ const v=+m[s.k]||0, h=ih-S.y(v); g+=`<path d="${barTop(x0+j*(bw+2),mt+ih-h,bw,h,3)}" fill="${s.c}"/>`; });
    g+=`<text x="${cx}" y="${H+mt+15}" text-anchor="middle" font-size="10" fill="${m.dim?"#aaa":COL.ink}">${MONS[+m.m.slice(5,7)-1]}</text></g>`; });
  return `<svg viewBox="0 0 ${W} ${H+mt+mb}" class="chart" role="img" aria-label="${e(o.label||"")}">${g}</svg>`; }
/* a single line: total held at the end of each month */
function heldLine(points){ const W=680,H=130,ml=44,mr=60,mt=12,mb=22, iw=W-ml-mr, n=points.length; if(!n) return "";
  const max=Math.max(1,...points.map(p=>p.v)), S=yScale(max,H), sx=i=>ml+(n===1?iw/2:iw*i/(n-1));
  let g=""; for(let v=0; v<=S.top+0.01; v+=S.step){ const y=mt+S.y(v); g+=`<line x1="${ml}" x2="${W-mr}" y1="${y}" y2="${y}" stroke="${v?COL.grid:"#999"}"/><text x="${ml-6}" y="${y+3.5}" text-anchor="end" font-size="10" fill="${COL.ink}">${kEu(v)}</text>`; }
  g+=`<polyline points="${points.map((p,i)=>`${sx(i)},${mt+S.y(p.v)}`).join(" ")}" fill="none" stroke="${COL.cur}" stroke-width="2" stroke-linejoin="round"/>`;
  points.forEach((p,i)=>{ g+=`<circle cx="${sx(i)}" cy="${mt+S.y(p.v)}" r="4" fill="${COL.cur}" stroke="#fff" stroke-width="2"/><text x="${sx(i)}" y="${H+mt+15}" text-anchor="middle" font-size="10" fill="${COL.ink}">${MONS[+p.m.slice(5,7)-1]}</text>`; });
  const L=points[n-1]; g+=`<text x="${sx(n-1)+8}" y="${mt+S.y(L.v)+4}" font-size="11" font-weight="700" fill="#1b1b1b">${eu(L.v).replace(/\.\d\d$/,"")}</text>`;
  return `<svg viewBox="0 0 ${W} ${H+mt+mb}" class="chart" role="img" aria-label="Total held at the end of each month">${g}</svg>`; }
/* categories, this year against last year (grey) */
function catBars(cur,prev,scaleCur,scalePrev){ const m={}; (cur||[]).forEach(c=>{ (m[c.cat]||(m[c.cat]={cat:c.cat,a:0,b:0})).a=(+c.total||0)*scaleCur; });
  (prev||[]).forEach(c=>{ (m[c.cat]||(m[c.cat]={cat:c.cat,a:0,b:0})).b=(+c.total||0)*scalePrev; });
  let rows=Object.values(m).sort((x,y)=>y.a-x.a||y.b-x.b); if(rows.length>8){ const rest=rows.slice(7); rows=rows.slice(0,7); rows.push({cat:"Everything else",cats:rest.map(r=>r.cat),a:rest.reduce((s,r)=>s+r.a,0),b:rest.reduce((s,r)=>s+r.b,0)}); }
  const W=680,lw=190,vw=80,rh=prev?30:22, iw=W-lw-vw, max=Math.max(1,...rows.map(r=>Math.max(r.a,r.b))); let g="";
  rows.forEach((r,i)=>{ const y=i*rh+4, wa=r.a/max*iw, wb=r.b/max*iw;
    g+=`<g class="dr" data-cat="${e((r.cats||[r.cat]).join("|"))}"><rect class="hit" x="0" y="${y-2}" width="${W}" height="${rh}" fill="transparent"/>`;
    g+=`<text x="${lw-10}" y="${y+10}" text-anchor="end" font-size="11" fill="#1b1b1b">${e(r.cat.length>30?r.cat.slice(0,29)+"…":r.cat)}</text>`;
    g+=`<rect x="${lw}" y="${y+1}" width="${Math.max(wa,r.a?2:0)}" height="11" rx="2" fill="${COL.cur}"/><text x="${lw+wa+6}" y="${y+10}" font-size="10.5" fill="#1b1b1b">${r.a?eu(r.a).replace(/\.\d\d$/,""):"–"}</text>`;
    if(prev) g+=`<rect x="${lw}" y="${y+15}" width="${Math.max(wb,r.b?2:0)}" height="6" rx="2" fill="${COL.prev}"/><text x="${lw+wb+6}" y="${y+21.5}" font-size="9.5" fill="#777">${r.b?eu(r.b).replace(/\.\d\d$/,""):"–"}</text>`; g+=`</g>`; });
  return `<svg viewBox="0 0 ${W} ${rows.length*rh+8}" class="chart" role="img" aria-label="By category">${g}</svg>`; }
function yearMonths(r,year){ const start=r&&r.from?r.from.slice(0,7):year+"-01", now=nowM(), by={}; (r.months||[]).forEach(m=>by[m.m]=m);
  return Array.from({length:12},(_,i)=>{ const m=year+"-"+pad2(i+1); return {m,in:by[m]?+by[m].in:0,out:by[m]?+by[m].out:0,dim:m<start||m>now}; }); }

/* The church's year: cur and prev are acct_report results; extra adds the treasurer's own tiles */
function glance(cur,prev,year,extra){
  if(prev&&!(tot(prev.inc)+tot(prev.outc))) prev=null;
  const nc=monthsIn(cur), np=prev?monthsIn(prev):0, P=np>0, py=String(+year-1);
  const ti=tot(cur.inc), to=tot(cur.outc), pi=P?tot(prev.inc):0, po=P?tot(prev.outc):0;
  const same=P&&nc===np, per=v=>v/(nc||1), pper=v=>v/(np||1);
  const fc=+cur.families||0, fp=P?+prev.families||0:0, pfc=fc?(+cur.fam_total||0)/fc/(nc||1):0, pfp=fp?(+prev.fam_total||0)/fp/(np||1):0;
  const sun=(cur.inc||[]).find(c=>/^sunday offering/i.test(c.cat)), rent=(cur.outc||[]).find(c=>/^rent$/i.test(c.cat));
  const held=(+cur.close.bank||0)+(+cur.close.cash||0), rentMo=rentMonthly(cur);
  const ms=yearMonths(cur,year), live=ms.filter(m=>!m.dim), big=live.slice().sort((a,b)=>b.out-a.out)[0];
  let h=`<h2>${e(year)} at a glance</h2><div class="sum">`+
    tile("Money in",eu(ti),nc<12?`over ${nc} month${nc===1?"":"s"} · ${eu(per(ti))} a month`:`${eu(per(ti))} a month on average`)+
    tile("Money out",eu(to),`${eu(per(to))} a month on average`)+
    tile("Families who gave",String(fc),P?`${fp} in ${py}${np<12?` (${np} months)`:""}`:"")+
    tile("Given per family",eu(pfc),`a month on average${P&&pfp?` · ${eu(pfp)} in ${py}`:""}`)+
    (sun&&sun.n?tile("Sunday offerings",eu(+sun.total),`about ${eu(+sun.total/(nc||1))} a month`):"")+
    (big&&big.out?tile("Biggest spending month",`${MONL[+big.m.slice(5,7)-1]}`,eu(big.out)):"")+
    (rentMo?tile("Rent the balance would cover",`${Math.floor(held/rentMo)} months`,`${eu(held)} held · rent about ${eu(rentMo)} a month`):"")+
    (extra||[]).map(x=>tile(x[0],x[1],x[2])).join("")+`</div>`;
  if(P){ const ci=change(per(ti),pper(pi)), co=change(per(to),pper(po)), cf=change(pfc,pfp), more=fc-fp;
    h+=`<div class="fair"><b>Comparing fairly with ${py}.</b> ${np<nc?`The books for ${py} only cover ${np} month${np===1?"":"s"}, so these compare monthly averages. `:""}`+
      `Money in was ${eu(per(ti))} a month, ${chWord(ci,py)}. Money out was ${eu(per(to))} a month, ${chWord(co,py)}. `+
      (!more?`The same number of families gave both years (${fc}). `
        :more>0&&ci>0?`But ${more} more famil${more===1?"y":"ies"} gave this year (${fc} against ${fp}), so part of the rise comes from having more families, not from each family giving more. `
        :more<0&&ci<0?`But ${-more} fewer famil${more===-1?"y":"ies"} gave this year (${fc} against ${fp}), so part of the fall comes from having fewer families. `
        :`${Math.abs(more)} ${more>0?"more":"fewer"} famil${Math.abs(more)===1?"y":"ies"} gave this year (${fc} against ${fp}). `)+
      (cf!=null?`Per family, giving was ${eu(pfc)} a month, ${chWord(cf,py)}.`:"")+`</div>`; }
  h+=`<h2>Month by month</h2>`+legend([[COL.in,"Money in"],[COL.out,"Money out"]])+monthBars(ms,[{k:"in",c:COL.in},{k:"out",c:COL.out}],{label:"Money in and out each month"});
  let run=(+cur.open.bank||0)+(+cur.open.cash||0); const pts=live.map(m=>{ run+=m.in-m.out; return {m:m.m,v:run}; });
  if(pts.length>1) h+=`<h2>Total held at the end of each month</h2><p class="note" style="margin:0 0 4px">Bank and cash together. Moving cash into the bank doesn't change this.</p>`+heldLine(pts);
  const avg=P&&!same, sc=avg?1/(nc||1):1, sp=avg?1/(np||1):1, lg=P?legend([[COL.cur,year],[COL.prev,py+(np<12?` (${np} months)`:"")]]):"";
  h+=`<div class="pgb"></div><h2>Where the money came from</h2>${avg?`<p class="note" style="margin:0 0 4px">A month on average, so the two years compare fairly.</p>`:""}${lg}${catBars(cur.inc,P?prev.inc:null,sc,sp)}`;
  h+=`<h2>Where the money went</h2>${lg}${catBars(cur.outc,P?prev.outc:null,sc,sp)}`;
  return h; }

/* One family's year. o: {year, rows, prevRows, cur, prev} */
function famGlance(o){ const y=o.year, cur=o.cur||{inc:[],outc:[]}, prev=o.prev, nc=monthsIn(cur), np=prev?monthsIn(prev):0, py=String(+y-1);
  const own=o.rows.filter(r=>!PASS(r)), mine=own.reduce((a,r)=>a+(+r.amt||0),0), last=!o.cur?0:(o.prevRows||[]).filter(r=>!PASS(r)).reduce((a,r)=>a+(+r.amt||0),0), ci=tot(cur.inc), co=tot(cur.outc);
  const rentMo=rentMonthly(cur);
  const ms=yearMonths(cur,y), byM={}; own.forEach(r=>{ const m=r.d.slice(0,7); byM[m]=(byM[m]||0)+(+r.amt||0); });
  const live=ms.filter(m=>!m.dim), gave=live.filter(m=>byM[m.m]).length, du=o.due;
  /* with dues: a month is filled once its dues are covered, empty while still to pay; without: filled when they gave */
  const st=m=>du?(du.months.includes(m.m)?(du.thru&&m.m<=du.thru?"on":""):"off"):(m.dim?"off":byM[m.m]?"on":"");
  const covered=du?du.months.filter(m=>du.thru&&m<=du.thru).length:0;
  let h=`<h2>Your ${e(y)} at a glance</h2><div class="sum">`+
    tile("You gave",eu(mine),`${own.length} payment${own.length===1?"":"s"}`)+
    (ci?tile("Your share",(mine/ci*100).toFixed(1)+"%",`of the ${eu(ci)} the church received`):"")+
    (rentMo?tile("That covers",`${(mine/rentMo).toFixed(1)} months`,`of hall rent (about ${eu(rentMo)} a month)`):co?tile("That covers",(mine/co*100).toFixed(0)+"%","of the year's spending"):"")+
    (du?tile("Dues paid for",`${covered} of ${du.months.length} months`,covered===du.months.length?"all up to date":`${du.months.length-covered} still to pay`)
       :tile("Months you gave",`${gave} of ${live.length}`,live.length<12?`months so far`:""))+`</div>`;
  h+=`<div class="dots">${ms.map(m=>`<span class="${st(m)}"><i></i>${MONS[+m.m.slice(5,7)-1]}</span>`).join("")}</div>`+
    `<p class="note" style="margin-top:2px;text-align:center">${du?"Filled: dues paid for that month · Empty: still to pay":"Filled: months you gave"}${ms.some(m=>st(m)==="off")?" · Dashed: not due":""}</p>`;
  h+=`<h2>Your giving month by month</h2>`+monthBars(ms.map(m=>({...m,v:byM[m.m]||0})),[{k:"v",c:COL.cur}],{label:"Your giving each month"});
  if(last&&np){ const avg=np!==nc, a=avg?mine/(nc||1):mine, b=avg?last/(np||1):last, c=change(a,b);
    h+=`<h2>Compared with ${py}</h2>${avg?`<p class="note" style="margin:0 0 4px">The church's books for ${py} only cover ${np} month${np===1?"":"s"}, so this compares a month on average.</p>`:""}`+legend([[COL.cur,y],[COL.prev,py]])+
      catBars([{cat:String(y),total:a}],[{cat:String(y),total:b}],1,1).replace(`>${y}<`,`>${avg?"A month on average":"For the year"}<`)+
      `<p class="note">${avg?"Per month, y":"Y"}our giving was ${chWord(c,py)}.</p>`; }
  h+=`<div class="pverse">“Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver.”<small>2 Corinthians 9:7 (KJV)</small></div><p class="note" style="text-align:center">Thank you for your faithful giving to the work of the Lord at Shalom Prayer Fellowship.</p>`;
  return h; }

/* any table as a printable sheet */
function sheet(title,sub,html,by,file){ show(head(title,sub)+html+foot(by),file); }
window.SPFPrint={sheet,report,giving,period,show,close,glance,famGlance,monthsIn,charts:{rentMonthly,monthBars,heldLine,catBars,yearMonths,legend,tot,change,chWord,COL,eu,MONL}};
})();
