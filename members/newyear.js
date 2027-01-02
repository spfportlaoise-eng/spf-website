/* SPF members Home: "2027 begins" banner with the watch night photo. Shows until 31 January 2027, then hides itself.
   To retire it later: delete this file, ny2027.jpg, and the two lines in app.html marked "new year". */
(()=>{
const END=new Date("2027-02-01T00:00:00"), START=new Date("2026-12-31T18:00:00"), KEY="spf-ny2027", IMG="ny2027.jpg?v=1";
const ls={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(_){}}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const css=`
.ny{position:relative;display:grid;grid-template-columns:minmax(300px,40%) 1fr;margin:-6px 0 20px;border-radius:22px;overflow:hidden;background:#002F45;color:#fff;box-shadow:0 14px 36px rgba(0,47,69,.18);min-height:290px}
.ny[hidden]{display:none!important}
.ny-txt{padding:26px 28px 24px;display:flex;flex-direction:column;justify-content:center;position:relative;z-index:1;background:linear-gradient(150deg,#0B4A66,#002F45 55%,#001F2E)}
.ny-k{font-size:11.5px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:#E3A750}
.ny h2{font-family:Lora,Georgia,serif;font-size:30px;line-height:1.15;margin:6px 0 10px;color:#fff}
.ny p{margin:0 0 12px;font-size:15px;line-height:1.55;color:rgba(255,255,255,.85)}
.ny-v{font-family:Lora,Georgia,serif;font-style:italic;font-size:17px;color:#f8e2bd;margin-bottom:16px}
.ny-v small{display:block;font-family:"Nunito Sans",system-ui,sans-serif;font-style:normal;font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;color:#BCD4CC;margin-top:3px;font-weight:700}
.ny-b{display:flex;gap:8px;flex-wrap:wrap}
.ny-b button{font:inherit;font-size:14px;font-weight:700;border-radius:999px;padding:9px 16px;cursor:pointer;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;min-height:40px}
.ny-b button.p{background:#E3A750;border-color:#E3A750;color:#1d1405}
.ny-b button:hover{filter:brightness(1.08)}
.ny-ph{position:relative;display:block;border:0;padding:0;margin:0;cursor:zoom-in;background:#001F2E}
.ny-ph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 62%;display:block}
.ny-ph:before{content:"";position:absolute;inset:0 auto 0 0;width:70px;background:linear-gradient(90deg,#002F45,transparent);z-index:1}
.ny-x{position:absolute;top:10px;right:10px;z-index:2;width:34px;height:34px;border-radius:50%;border:0;background:rgba(0,31,46,.65);color:#fff;font-size:20px;line-height:1;cursor:pointer}
.ny-lb{position:fixed;inset:0;z-index:300;background:rgba(0,20,30,.92);display:grid;place-items:center;padding:20px}
.ny-lb img{max-width:100%;max-height:82vh;border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.ny-lb p{color:#dbe6e2;text-align:center;margin:12px 0 0;font-size:14px}
.ny-lb button{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:24px;cursor:pointer}
@media(max-width:760px){.ny{grid-template-columns:1fr;min-height:0}.ny-ph{order:-1;aspect-ratio:16/10}.ny-ph:before{inset:auto 0 0 0;width:auto;height:50px;background:linear-gradient(0deg,#0B4A66,transparent)}.ny-txt{padding:18px 20px 20px}.ny h2{font-size:25px}}`;
function show(){
  const el=document.getElementById("ny"); if(!el) return;
  const now=new Date(); if(now<START||now>=END||ls.get(KEY)==="hide"){ el.hidden=true; return; }
  if(!document.getElementById("ny-css")){ const s=document.createElement("style"); s.id="ny-css"; s.textContent=css; document.head.append(s); }
  const nm=String((window.SPF_ME&&SPF_ME.name)||"").trim().replace(/^(bro|brother|sis|sister|pastor|pr|rev|mr|mrs|ms|dr|uncle|aunty|auntie)\.?\s+/i,"").split(/\s+/)[0];
  el.className="ny"; el.setAttribute("aria-label","Happy New Year 2027");
  el.innerHTML=`<div class="ny-txt">
      <div class="ny-k">2027 begins</div>
      <h2>Happy New Year${nm?", "+esc(nm):""}</h2>
      <p>We crossed into 2027 together at the watch night service. Thank you for every prayer, every Sunday and every meal shared in 2026.</p>
      <div class="ny-v">\u201CSee, I am doing a new thing!\u201D<small>Isaiah 43:19 (NIV)</small></div>
      <div class="ny-b"><button type="button" class="p" data-ny="view">See the photo</button><button type="button" data-ny="share">Share or save</button></div>
    </div>
    <button type="button" class="ny-ph" data-ny="view" aria-label="Open the watch night photo"><img src="${IMG}" alt="The SPF church family together at the watch night service, 31 December 2026" loading="eager"></button>
    <button type="button" class="ny-x" data-ny="hide" aria-label="Hide this">\u00D7</button>`;
  el.hidden=false;
}
function lightbox(){
  const d=document.createElement("div"); d.className="ny-lb"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","Watch night photo");
  d.innerHTML=`<div><img src="${IMG}" alt="The SPF church family at the watch night service"><p>Watch night service, 31 December 2026</p></div><button type="button" aria-label="Close">\u00D7</button>`;
  const close=()=>{ d.remove(); document.removeEventListener("keydown",k); }, k=e=>{ if(e.key==="Escape") close(); };
  d.addEventListener("click",e=>{ if(e.target===d||e.target.closest("button")) close(); }); document.addEventListener("keydown",k);
  document.body.append(d); d.querySelector("button").focus();
}
async function share(){
  try{
    const blob=await (await fetch(IMG)).blob(), file=new File([blob],"SPF watch night 2026.jpg",{type:"image/jpeg"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],text:"Happy New Year from the SPF family!"}); return; }
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=file.name; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  }catch(e){ if(e&&e.name==="AbortError") return; window.open(IMG,"_blank"); }
}
document.addEventListener("click",e=>{ const b=e.target.closest("[data-ny]"); if(!b) return; const a=b.dataset.ny;
  if(a==="view") lightbox(); else if(a==="share") share(); else if(a==="hide"){ ls.set(KEY,"hide"); document.getElementById("ny").hidden=true; } });
window.SPFNewYear={show};
})();
