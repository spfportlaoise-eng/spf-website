/* SPF promise card teaser: a card like the one on promisecard.co, with a slide-to-reveal control.
   Sliding (or tapping) opens the church's promise card page, where the promise is revealed.
   Put <div data-promise></div> anywhere; add data-size="small" for a compact version. */
(()=>{
const URL_="https://www.promisecard.co/shalom-prayer-fellowship", Y=new Date().getFullYear();
const css=`
.pc{--pn:#102a5c;max-width:560px;margin:0 auto;font-family:'Nunito Sans',system-ui,sans-serif;text-align:center}
.pc-card{position:relative;overflow:hidden;border-radius:28px;padding:40px 30px 26px;color:#fff;text-decoration:none;display:flex;flex-direction:column;justify-content:center;align-items:center;box-sizing:border-box;
  background:radial-gradient(120% 90% at 10% 0%,#3e6f93 0%,rgba(62,111,147,0) 55%),radial-gradient(90% 80% at 100% 100%,#1b2f73 0%,rgba(27,47,115,0) 60%),linear-gradient(150deg,#2b5a80,#1a3268 60%,#162a5e);
  box-shadow:0 24px 50px rgba(16,42,92,.35),inset 0 1px 0 rgba(255,255,255,.12);transition:transform .25s}
.pc-card:before,.pc-card:after{content:"";position:absolute;border-radius:50%;border:1px solid rgba(255,255,255,.09);pointer-events:none}
.pc-card:before{width:160%;height:140%;left:-70%;top:-10%}.pc-card:after{width:140%;height:120%;left:20%;top:45%}
.pc-card .sh{position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.10) 50%,transparent 65%);transform:translateX(-100%);animation:pcsh 4.5s ease-in-out infinite 1.5s;pointer-events:none}
@keyframes pcsh{0%,60%{transform:translateX(-100%)}85%,100%{transform:translateX(100%)}}
.pc-card img{display:block;margin:0 auto;width:104px;height:104px;border-radius:50%;background:#fff;padding:3px;box-shadow:0 8px 24px rgba(0,0,0,.25);position:relative}
.pc-card h3{font-family:'Nunito Sans',system-ui,sans-serif;font-weight:600;font-size:clamp(26px,4.4vw,36px);letter-spacing:-.02em;color:#fff;margin:22px 0 8px;line-height:1.1;position:relative}
.pc-card h3 i{font-family:Lora,Georgia,serif;font-weight:500}
.pc-card p{margin:0 auto;max-width:360px;color:rgba(255,255,255,.78);font-size:15px;line-height:1.5;position:relative}
.pc-card small{display:block;margin-top:26px;font:600 12px ui-monospace,Menlo,monospace;letter-spacing:.12em;color:rgba(255,255,255,.75);position:relative}
.pc-sl{position:relative;margin:16px 0 0;height:64px;border-radius:999px;background:#f1f1f4;box-shadow:0 6px 18px rgba(16,42,92,.15);user-select:none;-webkit-user-select:none;touch-action:pan-y;overflow:hidden}
.pc-fill{position:absolute;left:0;top:0;bottom:0;width:64px;border-radius:999px;background:linear-gradient(90deg,#f8e2bd,#E3A750)}
.pc-txt{position:absolute;inset:0;display:grid;place-items:center;padding-left:56px;font-weight:700;font-size:16.5px;color:#102a5c;pointer-events:none}
.pc-txt span{background:linear-gradient(90deg,#102a5c 40%,#8aa0c8 50%,#102a5c 60%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:pctx 3s linear infinite}
@keyframes pctx{from{background-position:100% 0}to{background-position:-100% 0}}
.pc-knob{position:absolute;left:5px;top:5px;width:54px;height:54px;border-radius:50%;background:#15203a;color:#fff;display:grid;place-items:center;cursor:grab;box-shadow:0 0 0 5px rgba(227,167,80,.35);border:0;touch-action:none}
.pc-knob svg{width:22px;height:22px}.pc-knob:active{cursor:grabbing}.pc-knob:focus-visible{outline:3px solid #E3A750;outline-offset:3px}
.pc-or{display:inline-block;margin-top:12px;font-size:14px;font-weight:600;color:var(--mute,#5c6b68);text-underline-offset:3px}
.pc.small .pc-card{padding:28px 18px 22px;border-radius:22px}.pc.small .pc-card img{width:72px;height:72px}.pc.small .pc-card h3{font-size:24px;margin-top:14px}
.pc.small .pc-card small{margin-top:16px}.pc.small .pc-sl{height:56px}.pc.small .pc-knob{width:46px;height:46px}.pc.small .pc-fill{width:56px}.pc.small .pc-txt{font-size:15px;padding-left:48px}
@media (prefers-reduced-motion:reduce){.pc-card .sh,.pc-txt span{animation:none}.pc-txt span{color:#102a5c}}`;
if(!document.getElementById("pc-css")){ const s=document.createElement("style"); s.id="pc-css"; s.textContent=css; document.head.append(s); }
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const go=()=>{ const w=window.open(URL_,"_blank","noopener"); if(!w) location.href=URL_; };

document.querySelectorAll("[data-promise]").forEach(el=>{
  const small=el.dataset.size==="small";
  el.innerHTML=`<div class="pc${small?" small":""}">
    <a class="pc-card" href="${URL_}" target="_blank" rel="noopener" aria-label="Open your promise card for ${Y}"><span class="sh"></span>
      <img src="/assets/icon-512.png" alt=""><h3>Your promise for <i>(${Y})</i></h3>
      <p>${small?"A promise from the Bible, just for you.":"Shalom! A promise from God's word, picked just for you. Carry it with you all through "+Y+"."}</p><small>SHALOM PRAYER FELLOWSHIP</small></a>
    <div class="pc-sl"><div class="pc-fill"></div><div class="pc-txt"><span>Slide to reveal your promise</span></div>
      <button type="button" class="pc-knob" aria-label="Reveal your promise">${arrow}</button></div>
    <a class="pc-or" href="${URL_}" target="_blank" rel="noopener">Or tap here</a></div>`;
  const sl=el.querySelector(".pc-sl"), k=el.querySelector(".pc-knob"), f=el.querySelector(".pc-fill");
  let x0=null, dx=0, max=0;
  const set=v=>{ dx=Math.max(0,Math.min(max,v)); k.style.transform=`translateX(${dx}px)`; f.style.width=`${dx+k.offsetWidth+10}px`; };
  const back=()=>{ k.style.transition=f.style.transition="transform .3s, width .3s"; set(0); setTimeout(()=>{ k.style.transition=f.style.transition=""; },320); };
  k.addEventListener("pointerdown",e=>{ max=sl.clientWidth-k.offsetWidth-10; x0=e.clientX-dx; k.setPointerCapture(e.pointerId); });
  k.addEventListener("pointermove",e=>{ if(x0!==null) set(e.clientX-x0); });
  const end=()=>{ if(x0===null) return; x0=null;
    if(dx>max*0.82){ set(max); if(navigator.vibrate) navigator.vibrate(20); setTimeout(()=>{ go(); back(); },150); }
    else if(dx<6) go();                              // a plain tap on the knob also opens it
    else back(); };
  k.addEventListener("pointerup",end); k.addEventListener("pointercancel",back);
  k.addEventListener("keydown",e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); go(); } });
});
})();
