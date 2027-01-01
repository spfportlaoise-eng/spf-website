/* SPF members Home: "This week for you" with the Sunday countdown, and a little celebration on birthdays. */
(()=>{
const $=id=>document.getElementById(id), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
const pad=n=>String(n).padStart(2,"0"), ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const first=n=>String(n||"").trim().split(/\s+/)[0];
const ls={get(k){ try{ return localStorage.getItem(k); }catch(_){ return null; } },set(k,v){ try{ localStorage.setItem(k,v); }catch(_){} }};
const css=`
.wk{display:grid;grid-template-columns:auto 1fr;gap:0;margin:-6px 0 22px;border-radius:22px;overflow:hidden;background:#fff;box-shadow:0 10px 30px rgba(0,47,69,.08);border:1px solid var(--line,#dfe6e4)}
.wk[hidden]{display:none!important}
.wk-sun{background:linear-gradient(150deg,#2b5a80,#1a3268 60%,#162a5e);color:#fff;padding:20px 24px;display:flex;flex-direction:column;justify-content:center;min-width:210px;position:relative;overflow:hidden}
.wk-sun:after{content:"";position:absolute;width:220px;height:220px;border-radius:50%;border:1px solid rgba(255,255,255,.1);right:-90px;top:-90px}
.wk-sun .k{font-size:11.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:#F2C27A}
.wk-sun b{font-family:Lora,Georgia,serif;font-size:30px;line-height:1.1;margin:4px 0 6px;display:block}
.wk-sun span{font-size:13.5px;color:rgba(255,255,255,.82);line-height:1.5}
.wk-list{padding:14px 20px;display:flex;flex-direction:column;justify-content:center}
.wk-list .k{font-size:11.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--earth-d,#9a6a1f);margin-bottom:4px}
.wk-it{display:flex;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--ash-m,#e6ecea);font-size:15px}.wk-it:last-child{border:0}
.wk-it i{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-style:normal;background:var(--ash-l,#eef4f1)}
.wk-it i svg{width:18px;height:18px;stroke:#102a5c;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.wk-it a{color:inherit}.wk-it small{display:block;color:var(--mute,#5c6b68);font-size:13px}
@media(max-width:640px){.wk{grid-template-columns:1fr}.wk-sun{min-width:0;padding:18px 20px}.wk-sun b{font-size:26px}}
.cf{position:fixed;inset:0;pointer-events:none;z-index:200}`;
if(!$("wk-css")){ const s=document.createElement("style"); s.id="wk-css"; s.textContent=css; document.head.append(s); }
const IC={music:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',cake:'<path d="M4 21h16v-8H4zM4 16c2 1 4 1 6 0s4-1 6 0 3 1 4 0"/><path d="M12 13V9M12 6v.01"/>',cal:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',heart:'<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/>'};
const icon=k=>`<i><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></i>`;
const when=s=>{ const d=new Date(s); if(isNaN(d)) return s; const h=d.getHours(), m=d.getMinutes(); return `${DAYS[d.getDay()]} ${(h%12)||12}${m?":"+pad(m):""}${h<12?"am":"pm"}`; };

function sunday(){ const t=new Date(); t.setHours(0,0,0,0); const off=(7-t.getDay())%7, d=new Date(t); d.setDate(t.getDate()+off);
  const now=new Date(), after=off===0&&now.getHours()>=13;   // after Sunday service, look to next week
  if(after){ d.setDate(d.getDate()+7); }
  const o=after?7:off;
  return {d, label:o===0?"Today":o===1?"Tomorrow":`In ${o} days`, date:`Sunday ${d.getDate()} ${MON[d.getMonth()]}`}; }

async function run(){ const el=$("wk"); if(!el) return; try{ await window.SPF_WINIT; }catch(_){} const me=(window.SPF_ME&&SPF_ME.email)||"", S=sunday(), items=[];
  const t=new Date(); t.setHours(0,0,0,0); const end=new Date(t); end.setDate(t.getDate()+7);
  // worship: your spots in the next week
  if(document.body.classList.contains("has-worship")){
    try{ const [{data:sl},{data:ro},{data:sv}]=await Promise.all([sb.from("w_slots").select("*").eq("email",me).gte("day",ymd(t)).lte("day",ymd(end)),sb.from("w_roles").select("id,name,lead"),sb.from("w_services").select("day,practice").gte("day",ymd(t)).lte("day",ymd(end))]);
      const R=Object.fromEntries((ro||[]).map(r=>[r.id,r])), by={};
      (sl||[]).filter(x=>String(x.day).slice(0,10)>=ymd(t)&&String(x.day).slice(0,10)<=ymd(end)).forEach(x=>{ const d=String(x.day).slice(0,10); (by[d]=by[d]||[]).push(R[x.role_id]); });
      Object.keys(by).sort().forEach(d=>{ const roles=by[d].filter(Boolean), lead=roles.some(r=>r.lead), P=((sv||[]).find(v=>String(v.day).slice(0,10)===d)||{}).practice||{}, dd=new Date(d+"T12:00");
        items.push({ic:"music",html:`<b>${lead?"You're leading":"You're on "+esc(roles.map(r=>r.name.toLowerCase()).join(" and "))}</b> on ${DAYS[dd.getDay()]} ${dd.getDate()} ${MON[dd.getMonth()].slice(0,3)}<small>${P.locked?`Practice ${esc(when(P.locked))} at ${esc(P.place||"Church")}`:lead?"Please set the practice time in Worship":"Practice time to follow"} · <a href="#" data-go="worship">Open Worship</a></small>`}); });
    }catch(_){}
  }
  // birthdays and anniversaries this week (already loaded for the Home page)
  (window.SPF_DAYS||[]).filter(r=>r.off<=7).slice(0,3).forEach(r=>{ const nm=r.kind==="birthday"?`${esc(first(r.name))}'s birthday`:`${esc(r.name)}'s anniversary`;
    items.push({ic:"cake",html:`<b>${r.off===0?`Today is ${nm}`:r.off===1?`${nm} is tomorrow`:`${nm} is on ${DAYS[r.x.getDay()]}`}</b>${r.off===0?"<small>Send them a message from the card below</small>":""}`}); });
  // events this week
  try{ const { data:ev } = await sb.from("events").select("title,starts,time_text").gte("starts",t.toISOString()).lte("starts",end.toISOString()).order("starts").limit(2);
    (ev||[]).forEach(e=>{ const d=new Date(e.starts), o=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-t)/864e5);
      items.push({ic:"cal",html:`<b>${esc(e.title)}</b> ${o===0?"today":o===1?"tomorrow":"on "+DAYS[d.getDay()]}<small>${esc(e.time_text||"")}</small>`}); }); }catch(_){}
  el.innerHTML=`<div class="wk-sun"><span class="k">Next Sunday</span><b>${S.label}</b><span>${S.date}<br>Sunday School 8:45am · Worship 10am</span></div>
    <div class="wk-list"><span class="k">This week for you</span>${items.length?items.slice(0,4).map(i=>`<div class="wk-it">${icon(i.ic)}<div>${i.html}</div></div>`).join("")
      :`<div class="wk-it">${icon("heart")}<div><b>Nothing special for you this week</b><small>See you on Sunday. Why not send a prayer request or check the directory?</small></div></div>`}</div>`;
  el.hidden=false;
  celebrate(); }

/* birthdays today: confetti once a day, and a WhatsApp message ready to send */
function celebrate(){ const today=(window.SPF_DAYS||[]).filter(r=>r.off===0); if(!today.length) return;
  const key="spf-cf-"+new Date().toDateString(); if(ls.get(key)||matchMedia("(prefers-reduced-motion:reduce)").matches) return; ls.set(key,"1");
  const c=document.createElement("canvas"); c.className="cf"; document.body.append(c); const g=c.getContext("2d"), W=c.width=innerWidth, H=c.height=innerHeight;
  const C=["#E3A750","#F2C27A","#2b5a80","#5FA8D3","#ffffff","#25D366"], P=Array.from({length:140},()=>({x:W/2+(Math.random()-.5)*W*.5,y:-20-Math.random()*H*.3,vx:(Math.random()-.5)*6,vy:2+Math.random()*4,r:4+Math.random()*5,a:Math.random()*6,va:(Math.random()-.5)*.3,c:C[Math.random()*C.length|0]}));
  let f=0; (function tick(){ g.clearRect(0,0,W,H); P.forEach(p=>{ p.x+=p.vx; p.y+=p.vy; p.vy+=.05; p.vx*=.99; p.a+=p.va; g.save(); g.translate(p.x,p.y); g.rotate(p.a); g.fillStyle=p.c; g.fillRect(-p.r,-p.r/2,p.r*2,p.r); g.restore(); });
    if(++f<240) requestAnimationFrame(tick); else c.remove(); })(); }

document.addEventListener("click",e=>{ const w=e.target.closest("[data-wish]"); if(w){ const [name,kind]=w.dataset.wish.split("|"), me=String((window.SPF_ME&&SPF_ME.name)||"").trim();
    const msg=kind==="birthday"?`Happy birthday, ${first(name)}! Praying God blesses you richly this year.${me?`\n${me}`:""}`:`Happy anniversary, ${name}! Praying God's blessing over your marriage for many more years.${me?`\n${me}`:""}`;
    const u="https://wa.me/?text="+encodeURIComponent(msg); if(!window.open(u,"_blank")) location.href=u; return; }
  const g=e.target.closest("[data-go]"); if(g){ e.preventDefault(); if(window.show) show(g.dataset.go); } });

window.SPFHome={ run, celebrate };
})();
