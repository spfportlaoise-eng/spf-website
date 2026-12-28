/* SPF treasurer's year in slides: a full-screen 16:9 show for the projector.
   Arrow keys, Space, Page Up/Down or a clicker move between slides; F for full screen; Esc to close.
   Uses the same figures as the printed "year at a glance" (acct_report for this year and last). */
(function(){
const C=()=>SPFPrint.charts;
const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const whole=v=>"€"+Math.round(+v||0).toLocaleString("en-IE");
const css=`
#pres{position:fixed;inset:0;z-index:400;background:#00141f;display:none;color:#1b1b1b;font-family:Inter,system-ui,sans-serif;user-select:none}
#pres.on{display:block}
#pres .stage{position:absolute;left:50%;top:50%;width:1600px;height:900px;transform-origin:0 0;overflow:hidden;border-radius:6px}
#pres .slide{position:absolute;inset:0;padding:70px 96px;display:none;flex-direction:column;background:#F6F8F7;box-sizing:border-box}
#pres .slide.on{display:flex}
#pres .slide.dk{background:radial-gradient(1200px 700px at 20% 10%,#0b4a66 0%,#002F45 55%,#001f2e 100%);color:#fff}
#pres .kick{font:700 22px/1 Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#C67000;margin:0 0 14px}
#pres .dk .kick{color:#E3A750}
#pres h1{font:700 72px/1.08 Lora,Georgia,serif;color:#002F45;margin:0 0 18px}
#pres .dk h1{color:#fff}
#pres h2{font:700 54px/1.1 Lora,Georgia,serif;color:#002F45;margin:0 0 26px}
#pres .lead{font-size:30px;line-height:1.45;color:#3c4a47;max-width:1250px;margin:0}
#pres .dk .lead{color:#cfe0dc}
#pres .big{font:700 170px/1 Lora,Georgia,serif;color:#fff;margin:10px 0 20px;font-variant-numeric:tabular-nums}
#pres .chart{width:100%;height:auto;max-height:600px}
#pres .chart text{font-size:12px}
#pres .lgd{display:flex;gap:28px;font-size:22px;color:#3c4a47;margin:0 0 10px}.lgd span{display:inline-flex;align-items:center;gap:10px}.lgd i{width:18px;height:18px;border-radius:5px;display:inline-block}
#pres .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:26px;margin-top:10px}
#pres .card{background:#fff;border-radius:22px;padding:30px 34px;box-shadow:0 8px 26px rgba(0,47,69,.08);display:flex;gap:26px;align-items:center;opacity:0;transform:translateY(24px)}
#pres .on .card{animation:pin .6s ease forwards}
#pres .on .card:nth-child(2){animation-delay:.25s}#pres .on .card:nth-child(3){animation-delay:.5s}#pres .on .card:nth-child(4){animation-delay:.75s}
#pres .badge{width:92px;height:92px;flex:none;border-radius:50%;display:grid;place-items:center;background:#e6f3f0}
#pres .badge svg{width:46px;height:46px;stroke:#008574;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#pres .card b{display:block;font:700 54px/1.05 Lora,Georgia,serif;color:#002F45;font-variant-numeric:tabular-nums}
#pres .card span{display:block;font-size:24px;color:#3c4a47;margin-top:6px;line-height:1.3}
#pres .two{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center;flex:1}
#pres .ring{position:relative;width:420px;height:420px;margin:auto}
#pres .ring svg{width:100%;height:100%;transform:rotate(-90deg)}
#pres .ring .val{position:absolute;inset:0;display:grid;place-items:center;text-align:center}
#pres .ring .val b{font:700 110px/1 Lora,Georgia,serif;color:#002F45;display:block}
#pres .ring .val small{font-size:24px;color:#3c4a47}
#pres .cmp{display:grid;grid-template-columns:repeat(3,1fr);gap:26px}
#pres .cmp div{background:#fff;border-radius:22px;padding:28px 30px;box-shadow:0 8px 26px rgba(0,47,69,.08)}
#pres .cmp small{display:block;font-size:20px;letter-spacing:.06em;text-transform:uppercase;color:#5c6b68}
#pres .cmp b{display:block;font:700 56px/1.1 Lora,Georgia,serif;color:#002F45;margin:8px 0 4px;font-variant-numeric:tabular-nums}
#pres .cmp span{font-size:22px;color:#3c4a47}
#pres .note{font-size:26px;line-height:1.5;color:#3c4a47;margin:30px 0 0;padding:22px 28px;border-left:6px solid #00679A;background:#fff;border-radius:12px}
#pres .pv{font:italic 44px/1.45 Lora,Georgia,serif;color:#fff;max-width:1200px;margin:24px 0 14px}
#pres [data-n]{display:inline!important;font:inherit!important;color:inherit!important;margin:0!important;letter-spacing:inherit}
#pres .ref{font-size:24px;color:#E3A750}
#pres .foot{position:absolute;left:96px;right:96px;bottom:32px;display:flex;justify-content:space-between;align-items:center;font-size:18px;color:#7b8a87}
#pres .dk .foot{color:#8fb0aa}
#pres .foot img{width:40px;height:40px}
#pres .dots{display:flex;gap:8px}#pres .dots i{width:10px;height:10px;border-radius:50%;background:currentColor;opacity:.3}#pres .dots i.on{opacity:1}
#pres .on .chart path,#pres .on .chart rect{transform-box:fill-box;animation:grow .9s cubic-bezier(.2,.8,.2,1) both}
#pres .on .chart path{transform-origin:50% 100%}#pres .on .chart rect{transform-origin:0 50%}
#pres .on .chart polyline{stroke-dasharray:3000;stroke-dashoffset:3000;animation:draw 1.6s ease forwards}
#pres .ctl{position:fixed;right:16px;top:14px;display:flex;gap:8px;z-index:2;opacity:.15;transition:opacity .2s}
#pres .ctl:hover{opacity:1}
#pres .ctl button{min-height:40px;border-radius:999px;border:1px solid rgba(255,255,255,.5);background:rgba(0,0,0,.35);color:#fff;font:600 14px Inter,sans-serif;padding:0 16px;cursor:pointer}
#pres .on .chart rect.hit{animation:none}
#pres .dr,#pres [data-k]{cursor:pointer}
#pres .dr:hover .hit{fill:rgba(0,103,154,.07)}
#pres [data-k]:hover{box-shadow:0 10px 32px rgba(0,47,69,.18)}
#pres .tap{font-size:18px;color:#7b8a87;margin:6px 0 0}
#pres .panel{position:absolute;inset:0;z-index:5;background:rgba(0,20,31,.55);display:none;align-items:flex-end}
#pres .panel.on{display:flex}
#pres .sheet{background:#fff;width:100%;height:84%;border-radius:28px 28px 0 0;padding:40px 70px 30px;box-sizing:border-box;display:flex;flex-direction:column;animation:up .35s cubic-bezier(.2,.8,.2,1)}
@keyframes up{from{transform:translateY(60px);opacity:0}}
#pres .sheet header{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;margin-bottom:18px}
#pres .mnote{font-size:22px;color:#5c6b68;margin:18px 0 0;line-height:1.5}
#pres .sheet h3{font:700 46px/1.1 Lora,Georgia,serif;color:#002F45;margin:0}
#pres .sheet header p{font-size:24px;color:#3c4a47;margin:8px 0 0}
#pres .sheet header .acts{display:flex;gap:10px;flex:none}
#pres .sheet header button{min-height:52px;border-radius:999px;border:2px solid #002F45;background:#fff;color:#002F45;font:700 20px Inter,sans-serif;padding:0 22px;cursor:pointer}
#pres .sheet header button.x{background:#002F45;color:#fff}
#pres .rows{overflow:auto;flex:1;border-top:2px solid #002F45}
#pres .rows table{width:100%;border-collapse:collapse;font-size:24px;font-variant-numeric:tabular-nums}
#pres .rows td{padding:12px 10px;border-bottom:1px solid #e2e7e5;vertical-align:top}
#pres .rows td.n{text-align:right;white-space:nowrap;font-weight:700}
#pres .rows td.d{white-space:nowrap;color:#5c6b68;width:170px}
#pres .rows td.c{color:#5c6b68;font-size:20px;width:300px}
#pres .rows tr.ri td.n{color:#008574}
#pres .rows tr.tot td{font-weight:700;border-top:2px solid #002F45;border-bottom:0}
#pres .bf{display:grid;grid-template-columns:1fr 1.15fr;gap:44px;flex:1;align-items:start}
#pres .bfy{display:grid;gap:12px;margin-top:18px}
#pres .bfy .r{display:grid;grid-template-columns:230px 1fr;align-items:center;gap:16px;font-size:22px;color:#3c4a47}
#pres .bfy .bar{height:34px;border-radius:8px;background:#00679A;transform-origin:0 50%;display:flex;align-items:center;justify-content:flex-end;padding-right:12px;color:#fff;font-weight:700;font-size:20px;min-width:90px;box-sizing:border-box}
#pres .bfy .bar.pot{background:repeating-linear-gradient(135deg,#C67000 0 14px,#d98a1f 14px 28px)}
#pres .bfy .bar.was{background:#A9B4B1;color:#1b1b1b}
#pres .on .bfy .bar{animation:growx 1s cubic-bezier(.2,.8,.2,1) both}
#pres .on .bfy .r:nth-child(2) .bar{animation-delay:.2s}#pres .on .bfy .r:nth-child(3) .bar{animation-delay:.4s}#pres .on .bfy .r:nth-child(4) .bar{animation-delay:.6s}
#pres .bfy small{display:block;font-size:18px;color:#5c6b68}
#pres .fams{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0 8px}
#pres .fams i{width:34px;height:34px;border-radius:50%;border:3px solid #008574;box-sizing:border-box;opacity:0}
#pres .fams i.y{background:#008574}
#pres .on .fams i{animation:pin .3s ease forwards}
#pres .ask{background:#002F45;color:#fff;border-radius:22px;padding:20px 30px}
#pres .ask b{display:block;font:700 56px/1.05 Lora,Georgia,serif;color:#E3A750;margin:6px 0 8px;font-variant-numeric:tabular-nums}
#pres .ask p{font-size:23px;line-height:1.45;margin:0;color:#dbe8e5}
#pres .ask small{font-size:18px;letter-spacing:.12em;text-transform:uppercase;color:#9cc0b8}
#pres .goal{position:relative;height:64px;border-radius:32px;background:#e2e7e5;margin:70px 0 64px}
#pres .goal .fill{position:absolute;left:0;top:0;bottom:0;border-radius:32px;background:linear-gradient(90deg,#008574,#00a08c);transform-origin:0 50%;min-width:64px}
#pres .on .goal .fill{animation:growx 1.6s cubic-bezier(.2,.8,.2,1) both}
#pres .goal .mk{position:absolute;top:-12px;bottom:-12px;width:4px;background:#C67000;border-radius:2px}
#pres .goal .mk span{position:absolute;bottom:calc(100% + 8px);left:50%;transform:translateX(-50%);white-space:nowrap;font:700 22px Inter,sans-serif;color:#C67000}
#pres .goal .end{position:absolute;right:0;top:calc(100% + 12px);font:700 22px Inter,sans-serif;color:#002F45}
#pres .goal .now{position:absolute;left:0;top:calc(100% + 12px);font:700 22px Inter,sans-serif;color:#008574;white-space:nowrap}
#pres .race{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
#pres .race div{background:#fff;border-radius:22px;padding:24px 28px;box-shadow:0 8px 26px rgba(0,47,69,.08);opacity:0;transform:translateY(24px)}
#pres .on .race div{animation:pin .6s ease forwards}#pres .on .race div:nth-child(2){animation-delay:.3s}#pres .on .race div:nth-child(3){animation-delay:.6s}
#pres .race small{display:block;font-size:19px;letter-spacing:.05em;text-transform:uppercase;color:#5c6b68;line-height:1.35}
#pres .race b{display:block;font:700 60px/1.1 Lora,Georgia,serif;color:#002F45;margin:10px 0 6px}
#pres .race span{font-size:21px;color:#3c4a47;line-height:1.4}
#pres .race .hi{background:#002F45}#pres .race .hi small{color:#9cc0b8}#pres .race .hi b{color:#E3A750}#pres .race .hi span{color:#dbe8e5}
#pres .lev{display:grid;grid-template-columns:1fr 1fr;gap:48px;flex:1;align-items:start;margin-top:6px}
#pres .lev label{display:block;font-size:24px;color:#3c4a47;margin:0 0 6px}
#pres .lev .val{font:700 64px/1 Lora,Georgia,serif;color:#002F45;margin:0 0 14px;font-variant-numeric:tabular-nums}
#pres .lev input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:18px;border-radius:9px;background:#e2e7e5;outline:none;margin:6px 0 34px;cursor:pointer}
#pres .lev input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:46px;height:46px;border-radius:50%;background:#008574;border:6px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.25)}
#pres .lev input[type=range]::-moz-range-thumb{width:34px;height:34px;border-radius:50%;background:#008574;border:6px solid #fff;box-shadow:0 2px 10px rgba(0,0,0,.25)}
#pres .lev input[type=range]:focus-visible{box-shadow:0 0 0 4px rgba(0,133,116,.35)}
#pres .presets{display:flex;flex-wrap:wrap;gap:10px}
#pres .presets button{min-height:48px;border-radius:999px;border:2px solid #002F45;background:#fff;color:#002F45;font:700 18px Inter,sans-serif;padding:0 18px;cursor:pointer}
#pres .presets button.on{background:#002F45;color:#fff}
#pres .res{background:#002F45;color:#fff;border-radius:26px;padding:30px 36px}
#pres .res small{font-size:19px;letter-spacing:.12em;text-transform:uppercase;color:#9cc0b8}
#pres .res .when{font:700 96px/1.05 Lora,Georgia,serif;color:#E3A750;margin:8px 0 6px;transition:color .3s}
#pres .res p{font-size:24px;line-height:1.45;color:#dbe8e5;margin:0}
#pres .tline{position:relative;height:14px;border-radius:7px;background:rgba(255,255,255,.18);margin:40px 0 52px}
#pres .tline .tdot{position:absolute;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#E3A750;border:5px solid #002F45;box-shadow:0 0 0 3px #E3A750;transition:left .45s cubic-bezier(.2,.8,.2,1)}
#pres .tline span{position:absolute;top:calc(100% + 10px);font-size:18px;color:#9cc0b8}
#pres .flist{columns:2;column-gap:64px;margin-top:6px}
#pres .fr{display:flex;justify-content:space-between;gap:18px;align-items:baseline;border-bottom:1px solid #dfe6e4;padding:11px 0;break-inside:avoid;font-size:25px;color:#1b1b1b}
#pres .fr b{font-variant-numeric:tabular-nums;white-space:nowrap}
#pres .fr .mu{color:#9aa6a3}
#pres .fr .st{font-size:19px;font-weight:700;border-radius:999px;padding:4px 14px;white-space:nowrap}
#pres .fr .ok{background:#e6f3f0;color:#007a69}#pres .fr .go{background:#fbeee0;color:#9a5a00}
#pres .bands{display:grid;gap:14px;margin-top:26px}
#pres .bands .r{display:grid;grid-template-columns:260px 1fr;align-items:center;gap:18px;font-size:24px;color:#3c4a47}
#pres .bands .bar{height:40px;border-radius:10px;background:#00679A;color:#fff;font-weight:700;font-size:21px;display:flex;align-items:center;padding:0 14px;min-width:120px;box-sizing:border-box;transform-origin:0 50%}
#pres .bands .bar.z{background:#A9B4B1;color:#1b1b1b}
#pres .on .bands .bar{animation:growx 1s cubic-bezier(.2,.8,.2,1) both}
@keyframes grow{from{transform:scale(1,0)}to{transform:none}}
#pres .on .chart rect{animation-name:growx}@keyframes growx{from{transform:scale(0,1)}to{transform:none}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes pin{to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#pres *{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}}`;
const ICON={home:'<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  book:'<path d="M4 19.5V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14"/>',heart:'<path d="M12 20s-7.5-4.6-9.3-9.2A5 5 0 0 1 12 6.4a5 5 0 0 1 9.3 4.9C19.5 15.4 12 20 12 20z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',check:'<path d="M5 12.5 10 17 19 7"/>'};
const badge=k=>`<div class="badge"><svg viewBox="0 0 24 24">${ICON[k]}</svg></div>`;
let root, stage, idx=0, n=0, fit;
function ensure(){ if(root) return;
  const st=document.createElement("style"); st.textContent=css; document.head.appendChild(st);
  root=document.createElement("div"); root.id="pres"; root.setAttribute("role","dialog"); root.setAttribute("aria-label","Treasurer's presentation");
  root.innerHTML=`<div class="ctl"><button type="button" data-a="fs">Full screen (F)</button><button type="button" data-a="x">Close (Esc)</button></div><div class="stage"></div>`;
  document.body.appendChild(root); stage=root.querySelector(".stage");
  fit=()=>{ const s=Math.min(innerWidth/1600,innerHeight/900); stage.style.transform=`scale(${s}) translate(-50%,-50%)`; stage.style.transformOrigin="0 0"; stage.style.left="50%"; stage.style.top="50%";
    stage.style.transform=`translate(-50%,-50%) scale(${s})`; stage.style.transformOrigin="50% 50%"; };
  addEventListener("resize",fit);
  root.addEventListener("click",ev=>{ const b=ev.target.closest(".lev")?null:ev.target.closest("[data-a]");
    if(b){ const a=b.dataset.a; if(a==="x") close(); else if(a==="fs") fs(); else if(a==="back") undrill(); else if(a==="names"){ NAMES=!NAMES; drill(LAST); } return; }
    if(drillOpen()){ if(!ev.target.closest(".sheet")) undrill(); return; }
    if(ev.target.closest(".lev")){ const pb=ev.target.closest(".presets button"); if(pb){ root.querySelector("#lv-p").value=pb.dataset.pp; root.querySelector("#lv-a").value=pb.dataset.pa; levers(); } return; }
    const k=ev.target.closest("[data-k]"), dr=ev.target.closest(".dr");
    if(k){ drill(JSON.parse(k.dataset.k)); return; }
    if(dr){ const sl=dr.closest(".slide"), kind=sl.dataset.kind||"out";
      if(dr.dataset.m) drill({m:dr.dataset.m,title:`${MONL2[+dr.dataset.m.slice(5,7)-1]} ${dr.dataset.m.slice(0,4)}`});
      else { const cats=dr.dataset.cat.split("|"); drill({kind,cats,title:cats.length>1?"Everything else":cats[0]}); } return; }
    go(ev.clientX<innerWidth/3?-1:1); });
  document.addEventListener("keydown",ev=>{ if(!root.classList.contains("on")) return;
    if(ev.target&&ev.target.type==="range"&&["ArrowRight","ArrowLeft","ArrowUp","ArrowDown","PageUp","PageDown","Home","End"].includes(ev.key)) return;
    if(drillOpen()){ if(ev.key==="Escape"){ ev.preventDefault(); ev.stopPropagation(); undrill(); return; }
      if(["ArrowRight","ArrowLeft","PageDown","PageUp"," ","Enter"].includes(ev.key)) undrill(); else return; }
    if(["ArrowRight","ArrowDown","PageDown"," ","Enter"].includes(ev.key)){ ev.preventDefault(); go(1); }
    else if(["ArrowLeft","ArrowUp","PageUp","Backspace"].includes(ev.key)){ ev.preventDefault(); go(-1); }
    else if(ev.key==="Home"){ show(0); } else if(ev.key==="End"){ show(n-1); }
    else if(ev.key==="f"||ev.key==="F") fs(); else if(ev.key==="Escape"&&!document.fullscreenElement) close(); }); }
function fs(){ if(document.fullscreenElement) document.exitFullscreen(); else if(root.requestFullscreen) root.requestFullscreen().catch(()=>{}); }
function close(){ if(document.fullscreenElement) document.exitFullscreen().catch(()=>{}); root.classList.remove("on"); document.documentElement.style.overflow=""; }
function go(d){ show(Math.max(0,Math.min(n-1,idx+d))); }
/* numbers count up when their slide appears */
function countUp(sl){ sl.querySelectorAll("[data-n]").forEach(el=>{ const to=+el.dataset.n, fmt=el.dataset.f||"eur", t0=performance.now(), dur=1400;
  const out=v=>fmt==="eur"?whole(v):fmt==="pct"?Math.round(v)+"%":Math.round(v).toLocaleString("en-IE");
  if(matchMedia("(prefers-reduced-motion:reduce)").matches){ el.textContent=out(to); return; }
  const step=t=>{ const p=Math.min(1,(t-t0)/dur), k=1-Math.pow(1-p,3); el.textContent=out(to*k); if(p<1&&sl.classList.contains("on")) requestAnimationFrame(step); else el.textContent=out(to); }; requestAnimationFrame(step); });
  const r=sl.querySelector(".ring circle.v"); if(r){ r.style.transition="none"; r.style.strokeDashoffset=r.dataset.full; r.getBoundingClientRect(); r.style.transition="stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)"; r.style.strokeDashoffset=r.dataset.to; } }
function show(i){ const S=stage.querySelectorAll(".slide"); S.forEach(s=>s.classList.remove("on")); idx=i;
  const s=S[i]; void s.offsetWidth; s.classList.add("on"); s.querySelectorAll(".dots i").forEach((d,k)=>d.classList.toggle("on",k===i)); countUp(s); }
const n0=(v,f)=>`<span data-n="${+v||0}" data-f="${f||"eur"}">0</span>`;

/* cur, prev: acct_report results; year: "2026"; extra: {dues:{pc,ok,n}} */
function open(cur,prev,year,extra){ ensure(); extra=extra||{}; MEMBER=!!extra.member;
  const {monthBars,heldLine,catBars,yearMonths,legend,tot,change,COL,MONL}=C();
  if(prev&&!(tot(prev.inc)+tot(prev.outc))) prev=null;
  const nc=SPFPrint.monthsIn(cur), np=prev?SPFPrint.monthsIn(prev):0, P=np>0, py=String(+year-1);
  const ti=tot(cur.inc), to=tot(cur.outc), held=(+cur.close.bank||0)+(+cur.close.cash||0), opened=(+cur.open.bank||0)+(+cur.open.cash||0);
  const cat=(l,re)=>(l||[]).filter(c=>re.test(c.cat)).reduce((a,c)=>({n:a.n+c.n,t:a.t+(+c.total||0)}),{n:0,t:0});
  const rent=cat(cur.outc,/^rent$/i), guests=cat(cur.outc,/guest/i), ss=cat(cur.outc,/sunday school/i), gave=cat(cur.outc,/contribution/i);
  const rentMo=C().rentMonthly(cur), rentMonths=rentMo?Math.round(rent.t/rentMo):0;
  const fc=+cur.families||0, fp=P?+prev.families||0:0, pfc=fc?(+cur.fam_total||0)/fc/(nc||1):0, pfp=fp?(+prev.fam_total||0)/fp/(np||1):0;
  const ms=yearMonths(cur,year), live=ms.filter(m=>!m.dim);
  let run=opened; const pts=live.map(m=>{ run+=m.in-m.out; return {m:m.m,v:run}; });
  const slides=[];
  const foot=dark=>`<div class="foot"><span style="display:flex;gap:14px;align-items:center"><img src="${location.pathname.includes("/members/")?"../":"/"}assets/emblem.png" alt="">Shalom Prayer Fellowship · ${e(year)}</span><span class="dots">${"<i></i>".repeat(99)}</span></div>`;
  let addK=""; const add=(html,dark)=>{ slides.push(`<section class="slide${dark?" dk":""}"${addK?` data-kind="${addK}"`:""}>${html}${foot(dark)}</section>`); addK=""; };
  add(`<div style="margin:auto 0"><p class="kick">Treasurer's report</p><h1 style="font-size:110px">Our ${e(year)}<br>in giving</h1><p class="lead">Shalom Prayer Fellowship Church of God, Portlaoise</p></div>`,1);
  add(`<div style="margin:auto 0"><p class="kick">Together, we gave</p><div class="big">${n0(ti)}</div><p class="lead">${fc} families, our Sunday offerings and friends of the church${nc<12?`, over ${nc} months`:""}. That's about ${whole(ti/(nc||1))} every month.</p></div>`,1);
  addK="in"; add(`<p class="kick">Money in</p><h2>Where it came from</h2>${P?legend([[COL.cur,year],[COL.prev,py+(np<12?` (${np} months)`:"")]]):""}${catBars(cur.inc,P?prev.inc:null,P&&nc!==np?1/(nc||1):1,P&&nc!==np?1/(np||1):1)}<p class="tap">${P&&nc!==np?"A month on average, so the two years compare fairly. ":""}Tap a category to see every entry.</p>`);
  addK="out"; add(`<p class="kick">Money out</p><h2>Where it went</h2>${P?legend([[COL.cur,year],[COL.prev,py+(np<12?` (${np} months)`:"")]]):""}${catBars(cur.outc,P?prev.outc:null,P&&nc!==np?1/(nc||1):1,P&&nc!==np?1/(np||1):1)}<p class="tap">Tap a category to see every entry.</p>`);
  add(`<p class="kick">Through the year</p><h2>Month by month</h2>${legend([[COL.in,"Money in"],[COL.out,"Money out"]])}${monthBars(ms,[{k:"in",c:COL.in},{k:"out",c:COL.out}],{label:"Money in and out each month"})}<p class="tap">Tap a month to see every entry.</p>`);
  const wins=[];
  const catsOf=re=>(cur.outc||[]).filter(c=>re.test(c.cat)).map(c=>c.cat);
  if(rentMonths) wins.push(["home",n0(rentMonths,"n")+` months`,`of hall rent paid, ${whole(rent.t)} in all`,{kind:"out",cats:catsOf(/^rent$/i),title:"Hall rent"}]);
  if(guests.t) wins.push(["mic",n0(guests.t),`to thank the guest ministers and pastors who preached and served`,{kind:"out",cats:catsOf(/guest/i),title:"Guest ministers and pastors"}]);
  if(ss.t) wins.push(["book",n0(ss.t),`for Sunday School: books, gifts, food and the Christmas programme`,{kind:"out",cats:catsOf(/sunday school/i),title:"Sunday School"}]);
  if(gave.t) wins.push(["heart",n0(gave.t),`given to people in need and to the wider church`,{kind:"out",cats:catsOf(/contribution/i),title:"Given to people in need and the wider church"}]);
  if(wins.length) add(`<p class="kick">What our giving made possible</p><h2>Look what God did through us</h2><div class="grid">${wins.slice(0,4).map(w=>`<div class="card" data-k="${e(JSON.stringify(w[3]))}">${badge(w[0])}<div><b>${w[1]}</b><span>${e(w[2])}</span></div></div>`).join("")}</div><p class="tap">Tap a card to see every entry.</p>`);
  const d=extra.dues; if(d&&d.n){ const R=190, full=2*Math.PI*R, off=full*(1-Math.min(1,d.pc/100));
    add(`<p class="kick">Faithful in the little things</p><h2>Subscriptions and building fund</h2><div class="two"><div class="ring"><svg viewBox="0 0 420 420"><circle cx="210" cy="210" r="${R}" fill="none" stroke="#e2e7e5" stroke-width="26"/><circle class="v" cx="210" cy="210" r="${R}" fill="none" stroke="#008574" stroke-width="26" stroke-linecap="round" stroke-dasharray="${full}" stroke-dashoffset="${full}" data-full="${full}" data-to="${off}"/></svg><div class="val"><div><b>${n0(d.pc,"pct")}</b><small>of dues collected</small></div></div></div>
      <div><div class="card" style="opacity:1;transform:none;animation:none">${badge("users")}<div><b>${d.ok} of ${d.n}</b><span>families up to date</span></div></div><p class="lead" style="margin-top:26px">${d.n-d.ok?`${d.n-d.ok} ${d.n-d.ok===1?"family is":"families are"} still catching up, and that's all right. Every family's giving matters.`:"Every family is up to date. Thank you!"}</p></div></div>`); }
  if(P){ const ci=change(ti/(nc||1),tot(prev.inc)/(np||1)), cf=change(pfc,pfp), more=fc-fp, w=c=>c==null?"":`<span>${c>0?"▲":"▼"} ${Math.abs(c).toFixed(0)}% on ${py}</span>`;
    add(`<p class="kick">Comparing fairly with ${py}</p><h2>How we compare</h2><div class="cmp"><div><small>Money in, a month</small><b>${n0(ti/(nc||1))}</b>${w(ci)}</div><div><small>Families who gave</small><b>${n0(fc,"n")}</b><span>${fp} in ${py}</span></div><div><small>Per family, a month</small><b>${n0(pfc)}</b>${w(cf)}</div></div>
      <p class="note">${np<nc?`The books for ${py} only cover ${np} months, so we compare monthly averages. `:""}${more>0&&ci>0?`${more} more families gave this year, so part of the rise comes from having more families, not from each family giving more.`:more?`${Math.abs(more)} ${more>0?"more":"fewer"} families gave this year than in ${py}.`:`The same number of families gave both years.`} Per family, giving was ${whole(pfc)} a month.</p>`); }
  add(`<p class="kick">Where we stand</p><h2>Held at the end of the year: <span style="color:#008574">${n0(held)}</span></h2>${pts.length>1?heldLine(pts):""}<p class="lead" style="font-size:24px">Bank ${whole(cur.close.bank)} and cash ${whole(cur.close.cash)}.${rentMo?` Enough to pay the hall rent for about ${Math.floor(held/rentMo)} months.`:""}</p>`);
  const bf=extra.bf; if(bf&&bf.total>0){ const Y=bf.years, last=Y[Y.length-1], yr=bf.rate*bf.workers*12, mx=Math.max(yr,...Y.map(v=>v.amt),1);
    const lbl=v=>v.months<12?`${v.y} <small>(${MONL[+v.from.slice(5,7)-1].slice(0,3)} to ${v.y<+year?"Dec":MONL[new Date().getMonth()].slice(0,3)}, ${v.months} months)</small>`:`${v.y}`;
    const mo=v=>whole(v.amt/v.months), fy=bf.from?bf.from.slice(0,4):String(+year+1);
    const per=Y.length>1?`A month on average: ${Y.map(v=>`${mo(v)} in ${v.y}`).join(", ")}.`:"";
    const famDots=Array.from({length:bf.families},(_,i)=>`<i class="${i<last.fams?"y":""}" style="animation-delay:${(.6+i*.05).toFixed(2)}s"></i>`).join("");
    addK="in"; add(`<p class="kick">Building our future</p><h2>The church building fund</h2><div class="bf">
      <div><div class="card" style="opacity:1;transform:none;animation:none;cursor:pointer" data-k="${e(JSON.stringify({kind:"in",cats:["Building fund"],title:"Building fund, "+year}))}">${badge("home")}<div><b>${n0(bf.total)}</b><span>raised since the fund began in ${Y[0].y}<br><small style="font-size:17px;color:#7b8a87">Tap to see every entry</small></span></div></div>
        <div class="bfy">${Y.map(v=>`<div class="r"><div>${lbl(v)}</div><div><div class="bar" style="width:${Math.max(12,v.amt/Math.max(...Y.map(x=>x.amt))*100).toFixed(1)}%">${whole(v.amt)}</div><small>${v.fams} famil${v.fams===1?"y":"ies"} gave</small></div></div>`).join("")}</div>
        ${per?`<p class="lead" style="font-size:21px;margin-top:14px">${e(per)}${Y.some(v=>v.ledger)?` <span style="color:#7b8a87">${Y.filter(v=>v.ledger).map(v=>v.y).join(", ")} from the contributions ledger.</span>`:""}</p>`:""}
        <p class="lead" style="font-size:22px;margin-top:22px"><b style="color:#002F45">${last.fams} of ${bf.families} families</b> gave to it in ${last.y}.</p><div class="fams">${famDots}</div></div>
      <div><div class="ask"><small>From January ${e(fy)}</small><b>${whole(bf.rate)} a month</b><p>for each working member. With ${bf.workers} working members today, that's</p><b style="font-size:70px">${n0(yr)}</b><p>a year for the building fund, ${yr&&last.amt?`about ${(yr/(last.amt/last.months*12)).toFixed(1)} times what we're giving now`:""}.</p></div>
        <div class="bfy" style="margin-top:22px">${Y.map(v=>`<div class="r"><div>${v.y}</div><div><div class="bar was" style="width:${Math.max(8,v.amt/mx*100).toFixed(1)}%">${whole(v.amt)}</div></div></div>`).join("")}
          <div class="r"><div>${e(fy)}, if every working member gives</div><div><div class="bar pot" style="width:${(yr/mx*100).toFixed(1)}%">${whole(yr)}</div></div></div></div>
        <p class="lead" style="font-size:22px;margin-top:18px">Let's build it together, every family, every month.</p></div></div>`); }
  const G=bf&&bf.goal; if(G&&+G.total>0&&bf.total>0){ const tot=+G.total, dep=+G.deposit||0, raised=bf.total, left=Math.max(0,dep-raised), last=bf.years[bf.years.length-1];
    const pace=last.amt/last.months*12, rule=bf.rate*bf.workers*12, by=+year+3, months=(by-+year)*12, need=left/months;
    const when=r=>r>0?String(+year+Math.ceil(left/r)):"–", pct=v=>(v/tot*100);
    add(`<p class="kick">The goal</p><h2>${whole(tot)} for our own church building</h2>
      <p class="lead" style="font-size:26px">First milestone: a <b style="color:#C67000">${whole(dep)} deposit</b>. We've raised <b style="color:#008574">${n0(raised)}</b> so far, ${(raised/dep*100).toFixed(0)}% of the deposit.</p>
      <div class="goal"><div class="fill" style="width:${Math.max(4,pct(raised)).toFixed(2)}%"></div>${dep?`<div class="mk" style="left:${pct(dep).toFixed(2)}%"><span>Deposit ${whole(dep)}</span></div>`:""}<div class="now">${whole(raised)}</div><div class="end">${whole(tot)}</div></div>
      <div class="race"><div><small>At today's pace<br>(${whole(pace)} a year)</small><b>${when(pace)}</b><span>is when we'd reach the deposit</span></div>
        <div class="hi"><small>With ${whole(bf.rate)} a month from every working member (${whole(rule)} a year)</small><b>${when(rule)}</b><span>is when we'd reach the deposit</span></div>
        <div><small>To reach the deposit<br>by December ${by}</small><b>${whole(need)}</b><span>a month together${bf.workers?`, about ${whole(need/bf.workers)} for each working member`:""}</span></div></div>
      <p class="lead" style="font-size:26px;margin-top:34px">Every family, every month, brings our own doors a little closer.</p>`);
    /* the two levers, live: how many give, and how much a month */
    const maxP=Math.max(bf.families,bf.workers,10)+10; const todayA=Math.max(5,Math.round(last.amt/last.months/Math.max(1,last.fams)/5)*5);
    add(`<p class="kick">Build the deposit together</p><h2>Two levers: how many give, and how much</h2><div class="lev" data-left="${left}" data-y0="${+year+1}">
      <div><label for="lv-p">People giving every month</label><div class="val" id="lv-pv"></div><input type="range" id="lv-p" min="0" max="${maxP}" step="1" value="${last.fams}">
        <label for="lv-a">Amount each, a month</label><div class="val" id="lv-av"></div><input type="range" id="lv-a" min="5" max="300" step="5" value="${todayA}">
        <div class="presets">
          <button type="button" data-pp="${last.fams}" data-pa="${todayA}">Today: ${last.fams} families at about €${todayA}</button>
          <button type="button" data-pp="${bf.families}" data-pa="50">All ${bf.families} families at €50</button>
          ${bf.workers?`<button type="button" data-pp="${bf.workers}" data-pa="50">${bf.workers} working members at €50</button>`:""}
          <button type="button" data-pp="${bf.families}" data-pa="100">All ${bf.families} families at €100</button></div></div>
      <div class="res"><small>We'd reach the ${whole(dep)} deposit in</small><div class="when" id="lv-when"></div><p id="lv-txt"></p>
        <div class="tline"><div class="tdot" id="lv-dot"></div><span style="left:0">${+year+1}</span><span style="right:0" id="lv-end"></span></div>
        <p style="font-size:20px;color:#9cc0b8">Counting from January ${+year+1}, on top of the ${whole(raised)} raised so far.</p></div></div>`); }
  add(`<div style="margin:auto 0"><p class="kick">Thank you</p><p class="pv">“Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver.”</p><p class="ref">2 Corinthians 9:7 (KJV)</p><p class="lead" style="margin-top:40px">Thank you for your faithful giving to the work of the Lord at Shalom Prayer Fellowship.</p></div>`,1);
  D=cur; NAMES=false;
  n=slides.length; stage.innerHTML=slides.join("").replace(/<span class="dots">(<i><\/i>)+<\/span>/g,`<span class="dots">${"<i></i>".repeat(n)}</span>`);
  stage.insertAdjacentHTML("beforeend",`<div class="panel"></div>`);
  stage.querySelectorAll(".lev input").forEach(i=>i.addEventListener("input",levers)); levers();
  root.classList.add("on"); document.documentElement.style.overflow="hidden"; fit(); show(0); }
/* ---------- any set of slides (used by the treasurer's Contributions and Family dues pages) ---------- */
function deck(year,list){ ensure(); D=null; NAMES=false; MEMBER=false;
  const foot=`<div class="foot"><span style="display:flex;gap:14px;align-items:center"><img src="${location.pathname.includes("/members/")?"../":"/"}assets/emblem.png" alt="">Shalom Prayer Fellowship · ${e(year)}</span><span class="dots">${"<i></i>".repeat(list.length)}</span></div>`;
  n=list.length; stage.innerHTML=list.map(sl=>`<section class="slide${sl.dark?" dk":""}">${sl.html}${foot}</section>`).join("")+`<div class="panel"></div>`;
  root.classList.add("on"); document.documentElement.style.overflow="hidden"; fit(); show(0); }
/* ---------- the two levers ---------- */
const MONF=["January","February","March","April","May","June","July","August","September","October","November","December"];
function levers(){ const L=root&&root.querySelector(".lev"); if(!L) return; const p=+L.querySelector("#lv-p").value, a=+L.querySelector("#lv-a").value, left=+L.dataset.left, y0=+L.dataset.y0, span=35;
  const mo=p*a, months=mo>0?Math.ceil(left/mo):Infinity, Y=months===Infinity?null:y0+Math.floor((months-1)/12), M=months===Infinity?null:(months-1)%12;
  L.querySelector("#lv-pv").textContent=p+(p===1?" person":" people"); L.querySelector("#lv-av").textContent="€"+a;
  L.querySelector("#lv-when").textContent=Y?`${MONF[M]} ${Y}`:"Never";
  L.querySelector("#lv-when").style.color=Y&&Y<=y0+3?"#7fe0c8":"#E3A750";
  L.querySelector("#lv-txt").textContent=mo>0?`That's €${(mo).toLocaleString("en-IE")} a month, €${(mo*12).toLocaleString("en-IE")} a year${Y?`, about ${months<24?months+" months":Math.round(months/12)+" years"} from now`:""}.`:"Nobody giving means no deposit.";
  const pos=Y?Math.min(100,((months/12)/span)*100):100; L.querySelector("#lv-dot").style.left=pos+"%"; L.querySelector("#lv-end").textContent=(y0+span)+"+";
  L.querySelectorAll(".presets button").forEach(b=>b.classList.toggle("on",+b.dataset.pp===p&&+b.dataset.pa===a)); }
/* ---------- tap a card, bar or month to see every entry behind it ---------- */
let D=null, NAMES=false, LAST=null, MEMBER=false;
const MONL2=["January","February","March","April","May","June","July","August","September","October","November","December"];
const dd=d=>`${+d.slice(8,10)} ${MONL2[+d.slice(5,7)-1].slice(0,3)}`;
const SUPPORT=/^support for/i;
function rowsFor(q){ const out=(D.out||[]).map(r=>({...r,k:"out"})), gin=(D.gifts||[]).map(r=>({...r,k:"in"}));
  if(q.m) return [...gin,...out].filter(r=>String(r.d).startsWith(q.m));
  const cats=q.cats; return (q.kind==="in"?gin:out).filter(r=>cats.includes(r.cat||"Other")); }
function label(r){ if(r.k==="out"){ if(!NAMES&&SUPPORT.test(r.note||"")) return "Support for someone in need"; return r.note||r.cat||""; }
  if(!r.who) return r.cat==="Sunday offering"?"Sunday offering":(r.note&&NAMES?r.note:r.cat||"Gift");
  return NAMES?r.who:"A family"; }
const PRIV=`<p class="mnote">Money in is shown as totals. What each family gives stays between them and the treasurer.</p>`;
function drill(q){ LAST=q;
  if(MEMBER&&q.kind==="in"){ const C2=(D.inc||[]).filter(c=>q.cats.includes(c.cat||"Other")), s=C2.reduce((a,c)=>a+(+c.total||0),0), n=C2.reduce((a,c)=>a+(+c.n||0),0);
    const P=root.querySelector(".panel");
    P.innerHTML=`<div class="sheet" role="dialog" aria-label="${e(q.title)}"><header><div><h3>${e(q.title)}</h3><p>${n} entr${n===1?"y":"ies"} · ${whole2(s)}</p></div><div class="acts"><button type="button" class="x" data-a="back">Back (Esc)</button></div></header>
      <div class="rows">${C2.length>1?`<table>${C2.map(c=>`<tr class="ri"><td>${e(c.cat)}</td><td class="c">${c.n} entr${+c.n===1?"y":"ies"}</td><td class="n">${whole2(c.total)}</td></tr>`).join("")}</table>`:""}${PRIV}</div></div>`;
    P.classList.add("on"); return; }
  const R=rowsFor(q).sort((a,b)=>String(a.d).localeCompare(String(b.d))), tin=R.filter(r=>r.k==="in").reduce((a,r)=>a+(+r.amt||0),0), tout=R.filter(r=>r.k==="out").reduce((a,r)=>a+(+r.amt||0),0);
  const anyNames=R.some(r=>(r.k==="in"&&r.who)||(r.k==="out"&&SUPPORT.test(r.note||"")));
  const min=MEMBER&&q.m?+(((D.months||[]).find(x=>x.m===q.m)||{}).in||0):tin;
  const tot=q.m?`Money in ${whole2(min)} · money out ${whole2(tout)}`:`${R.length} entr${R.length===1?"y":"ies"} · ${whole2(q.kind==="in"?tin:tout)}`;
  const P=root.querySelector(".panel");
  P.innerHTML=`<div class="sheet" role="dialog" aria-label="${e(q.title)}"><header><div><h3>${e(q.title)}</h3><p>${tot}</p></div><div class="acts">${anyNames?`<button type="button" data-a="names">${NAMES?"Hide names":"Show names"}</button>`:""}<button type="button" class="x" data-a="back">Back (Esc)</button></div></header>
    <div class="rows"><table>${R.map(r=>`<tr class="r${r.k==="in"?"i":"o"}"><td class="d">${dd(String(r.d))}</td><td>${e(label(r))}</td><td class="c">${e(r.k==="in"&&q.m?"In · "+(r.cat||""):r.k==="out"&&q.m?"Out · "+(r.cat||""):r.cat&&q.cats&&q.cats.length>1?r.cat:"")}${r.via?` · ${r.via==="bank"?"Bank":"Cash"}`:""}</td><td class="n">${r.k==="out"&&q.m?"−":""}${whole2(r.amt)}</td></tr>`).join("")||`<tr><td>Nothing recorded.</td></tr>`}</table>${MEMBER&&q.m?PRIV:""}</div></div>`;
  P.classList.add("on"); }
const whole2=v=>"€"+(Math.round((+v||0)*100)/100).toLocaleString("en-IE",{minimumFractionDigits:2,maximumFractionDigits:2});
function undrill(){ const P=root&&root.querySelector(".panel"); if(P) P.classList.remove("on"); }
const drillOpen=()=>root&&root.querySelector(".panel.on");
window.SPFPresent={open,deck,fs,close,n0:(v,f)=>`<span data-n="${+v||0}" data-f="${f||"eur"}">0</span>`,whole,badge,esc:e};
})();
