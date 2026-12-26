/* SPF members area: the monthly Bible quiz.
   Everyone: results, the year's running total, practice. Quiz team (staff + anyone ticked in Access): write quizzes and run them on the projector. */
(()=>{
const Q={ team:false, list:[], board:{}, yr:new Date().getFullYear(), grp:"", edit:null, host:null };
const AGES=[["kids","Kids","under 13"],["youth","Youth","13 to 25"],["adults","Adults","26 and over"]], AGEN=Object.fromEntries(AGES.map(a=>[a[0],a[1]]));
const L="ABCD", PLAY="https://www.shalomprayerfellowship.ie/quiz/";
const sec=document.querySelector('[data-p="quiz"]'); sec.classList.remove("soon");
sec.innerHTML=`<style>
.qz-grid{display:grid;grid-template-columns:1.2fr 1fr;gap:18px;align-items:start}
.pod{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.pod .card{padding:16px}.pod h4{margin:0 0 8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--earth-d)}
.pl{display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--ash-m);font-size:14.5px}.pl:last-child{border:0}
.pl .rk{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:800;background:var(--ash-l);color:var(--db);flex:none}
.pl .rk.m1{background:#E3A750}.pl .rk.m2{background:#cfd8dc}.pl .rk.m3{background:#e6c4a3}
.pl .sc{margin-left:auto;font-weight:700;white-space:nowrap}
.seg2{display:inline-flex;border:1px solid var(--line);border-radius:999px;overflow:hidden;background:#fff}
.seg2 button{border:0;background:none;padding:6px 12px;font-weight:600;font-size:13px;color:var(--mute);cursor:pointer}.seg2 button[aria-pressed=true]{background:var(--db);color:#fff}
.qrow{display:flex;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid var(--ash-m)}.qrow:last-child{border:0}
.qrow .grow{flex:1;min-width:0}.qrow b{display:block}
.st-d{background:var(--ash-l);color:var(--mute)}.st-l{background:#fdeeea;color:#8a2c17}.st-x{background:#e6f4ee;color:#1d6b4f}
.qq{padding:12px 0;border-bottom:1px solid var(--ash-m)}.qq:last-child{border:0}
.qq ol{margin:6px 0 0;padding-left:22px;font-size:14px}.qq li.right{font-weight:700;color:var(--teal)}
.qform{display:grid;grid-template-columns:1fr 1fr;gap:10px}.qform .wall{grid-column:1/-1}
.optrow{display:flex;gap:8px;align-items:center}.optrow input[type=radio]{width:20px;height:20px;flex:none}
.pq .opt{display:flex;gap:10px;align-items:center;width:100%;border:1px solid var(--line);background:#fff;border-radius:12px;padding:12px;margin-top:8px;font-size:16px;text-align:left;cursor:pointer}
.pq .opt b{width:28px;height:28px;border-radius:8px;background:var(--ash-l);display:grid;place-items:center;flex:none}
.pq .opt.ok{border-color:var(--teal);background:#e6f4ee}.pq .opt.no{border-color:#f0c2b6;background:#fdeeea}
@media(max-width:900px){.qz-grid{grid-template-columns:1fr}.pod{grid-template-columns:1fr}.qform{grid-template-columns:1fr}}
/* projector */
#qh{position:fixed;inset:0;z-index:100;background:radial-gradient(circle at 20% 0%,#0B4A66,#002F45 55%,#001F2E);color:#fff;display:flex;flex-direction:column;font-size:clamp(16px,1.6vw,26px)}
#qh .hb{display:flex;align-items:center;gap:14px;padding:18px 32px}#qh .hb img{width:48px;height:48px}#qh .hb .t{font-family:var(--serif);font-weight:700;font-size:1.2em}
#qh .hb .r{margin-left:auto;display:flex;gap:10px;align-items:center}
#qh .hbody{flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 5vw 2vh}
#qh .hctl{display:flex;gap:10px;justify-content:center;padding:14px;background:rgba(0,0,0,.25)}
#qh .hctl .btn{min-height:48px;font-size:16px}
#qh h1{color:#fff;font-size:2.4em}#qh h2{color:#fff}
.lobby{display:grid;grid-template-columns:auto 1fr;gap:5vw;align-items:center}
.qrbox{background:#fff;border-radius:20px;padding:18px;width:min(32vw,360px)}.qrbox svg{width:100%;height:auto;display:block}
.code{font-size:4.2em;font-weight:800;letter-spacing:.12em;color:var(--earth);line-height:1}
.names{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px;max-height:28vh;overflow:hidden}.names span{background:rgba(255,255,255,.14);border-radius:999px;padding:6px 14px;font-weight:600;font-size:.8em}
.hq{font-family:var(--serif);font-size:2.1em;font-weight:700;line-height:1.3;margin:0 0 4vh;text-align:center}
.hopts{display:grid;grid-template-columns:1fr 1fr;gap:2vh 2vw}
.hopt{display:flex;align-items:center;gap:18px;border-radius:18px;padding:2.2vh 24px;font-size:1.3em;font-weight:700;position:relative;overflow:hidden}
.hopt b{width:1.8em;height:1.8em;border-radius:12px;background:rgba(255,255,255,.22);display:grid;place-items:center;flex:none}
.hopt .bar{position:absolute;left:0;bottom:0;height:6px;background:rgba(255,255,255,.75)}.hopt .cnt{margin-left:auto;font-size:.85em}
.h0{background:#2F7A6B}.h1{background:#C2452D}.h2{background:#B9811F}.h3{background:#3F6FB5}
.hopt.dim{opacity:.3}.hopt.win{box-shadow:0 0 0 5px #fff}
.hmeta{display:flex;justify-content:space-between;align-items:center;margin-bottom:3vh;font-weight:700;opacity:.9}
.htimer{width:2.8em;height:2.8em;border-radius:50%;background:var(--earth);color:var(--db);display:grid;place-items:center;font-size:1.6em;font-weight:800}.htimer.low{background:#f28b7e;color:#fff}
.href{text-align:center;margin-top:3vh;font-size:1.1em;opacity:.9}
.hlb{display:grid;grid-template-columns:repeat(3,1fr);gap:2vw}
.hlb .col{background:rgba(255,255,255,.08);border-radius:18px;padding:2vh 1.5vw}.hlb h3{color:var(--earth);font-size:1em;letter-spacing:.12em;text-transform:uppercase;margin-bottom:1.5vh}
.hlb .pl{border-color:rgba(255,255,255,.12);font-size:1em}.hlb .pl .rk{background:rgba(255,255,255,.15);color:#fff;width:1.5em;height:1.5em;font-size:.8em}.hlb .pl .rk.m1{background:#E3A750;color:var(--db)}.hlb .pl .rk.m2,.hlb .pl .rk.m3{color:var(--db)}
</style>
<div class="hello"><div><h1>Bible quiz</h1><p id="qz-sub">Our monthly quiz. Play live on your phone at church, see the results, and practise past quizzes at home.</p></div></div>
<div id="qz-live"></div>
<div class="qz-grid">
  <div class="stack">
    <div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><h3 style="margin:0">Results</h3><select id="qz-pick" class="role"></select></div><div id="qz-res"></div></div>
    <div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px"><h3 style="margin:0">Running total</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><div class="seg2" id="qz-grp">${[["","All"],...AGES.map(a=>[a[0],a[1]])].map(([k,l])=>`<button data-g="${k}" aria-pressed="${k===""}">${l}</button>`).join("")}</div><select id="qz-yr" class="role"></select></div></div><div id="qz-year"></div></div>
  </div>
  <div class="stack"><div class="card"><h3>Practise at home</h3><div id="qz-prac"></div></div><div class="card" id="qz-team" hidden></div></div>
</div>
<dialog class="fdlg" id="qz-dlg" style="width:min(640px,94vw)"><div class="fdin" id="qz-dlgin"></div></dialog>`;
const dlg=html=>{ $("qz-dlgin").innerHTML=`<button type="button" class="fdx" data-x aria-label="Close">×</button>`+html; if(!$("qz-dlg").open) $("qz-dlg").showModal(); };
$("qz-dlg").addEventListener("click",e=>{ if(e.target.id==="qz-dlg"||e.target.closest("[data-x]")) $("qz-dlg").close(); });
const dS=d=>d?new Date(d+"T12:00").toLocaleDateString("en-IE",{day:"numeric",month:"short",year:"numeric"}):"";
const plRow=(r,i,extra)=>`<div class="pl"><span class="rk ${i<3?"m"+(i+1):""}">${i+1}</span><span>${esc(r.name)}${extra||""}</span><span class="sc">${r.score}</span></div>`;
const fail=(e,w)=>alert(`Couldn't ${w}. ${e&&e.message||"Please try again."}`);

async function loadQuiz(){
  const [{ data:t },{ data:l }]=await Promise.all([sb.rpc("am_quiz"),sb.rpc("quiz_list")]); Q.team=!!t; Q.list=l||[];
  const done=Q.list.filter(q=>q.status==="done"), live=Q.list.filter(q=>q.status==="live");
  $("qz-live").innerHTML=live.map(q=>`<div class="nudge" style="background:#e6f4ee;border-color:#b9e0d1"><p style="color:#165c45"><b style="color:#165c45">${esc(q.title)} is running now.</b> Scan the code on the screen, or open the quiz and type the 4-digit code.</p><a class="btn sm" href="/quiz/">Play now</a>${Q.team?`<button class="btn line sm" data-host="${q.id}">Projector</button>`:""}</div>`).join("");
  $("qz-pick").innerHTML=done.map(q=>`<option value="${q.id}">${esc(q.title)} · ${dS(q.quiz_date)}</option>`).join("")||`<option>No quizzes yet</option>`;
  const yrs=[...new Set(done.map(q=>+q.quiz_date.slice(0,4)))]; if(!yrs.includes(Q.yr)) yrs.unshift(Q.yr);
  $("qz-yr").innerHTML=yrs.sort((a,b)=>b-a).map(y=>`<option ${y===Q.yr?"selected":""}>${y}</option>`).join("");
  $("qz-prac").innerHTML=done.filter(q=>q.practice&&q.questions).map(q=>`<div class="qrow"><div class="grow"><b>${esc(q.title)}</b><small class="muted">${esc(q.passage||"")}${q.passage?" · ":""}${q.questions} questions</small></div><button class="btn line sm" data-prac="${q.id}">Practise</button></div>`).join("")||empty("Past quizzes appear here once they've been played.");
  results(); year(); team(); }
async function results(){ const id=+$("qz-pick").value; if(!id){ $("qz-res").innerHTML=empty("Results appear here after the first quiz."); return; }
  if(!Q.board[id]){ const { data } = await sb.rpc("quiz_board",{p_quiz:id}); Q.board[id]=data||[]; }
  const B=Q.board[id], q=Q.list.find(x=>x.id===id);
  $("qz-res").innerHTML=`<p class="small muted" style="margin-bottom:12px">${esc(q.passage||"")}${q.passage?" · ":""}${B.length} player${B.length===1?"":"s"} · ${q.questions} questions</p>
    <div class="pod">${AGES.map(([k,l])=>{ const g=B.filter(r=>r.age_group===k); return `<div class="card"><h4>${l}</h4>${g.slice(0,3).map((r,i)=>plRow(r,i)).join("")||'<p class="small muted">No players</p>'}</div>`; }).join("")}</div>
    <details style="margin-top:12px"><summary class="small" style="cursor:pointer;font-weight:700;color:var(--db)">Everyone's score</summary><div style="margin-top:8px">${B.map((r,i)=>plRow(r,i,` <small class="muted">${AGEN[r.age_group]}</small>`)).join("")}</div></details>`; }
async function year(){ const { data } = await sb.rpc("quiz_year",{p_year:+$("qz-yr").value||Q.yr}); const rows=(data||[]).filter(r=>!Q.grp||r.age_group===Q.grp);
  $("qz-year").innerHTML=rows.map((r,i)=>plRow(r,i,` <small class="muted">${Q.grp?"":AGEN[r.age_group]+" · "}${r.quizzes} quiz${r.quizzes===1?"":"zes"}</small>`)).join("")||empty("Nothing yet for this year.");
  if(rows.length) $("qz-year").insertAdjacentHTML("beforeend",`<p class="small muted" style="margin-top:10px">Right answers across every quiz this year. Ties go to whoever answered faster. Guests are matched by name.</p>`); }
$("qz-pick").addEventListener("change",results); $("qz-yr").addEventListener("change",year);
$("qz-grp").addEventListener("click",e=>{ const b=e.target.closest("[data-g]"); if(!b) return; Q.grp=b.dataset.g; $("qz-grp").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b)); year(); });

/* ---------- practice ---------- */
sec.addEventListener("click",async e=>{ const p=e.target.closest("[data-prac]"); if(!p) return;
  const { data, error } = await sb.rpc("quiz_practice",{p_quiz:+p.dataset.prac}); if(error) return fail(error,"open that quiz");
  Q.prac={qs:data||[],i:0,score:0,title:Q.list.find(x=>x.id===+p.dataset.prac).title}; drawPrac(); });
function drawPrac(){ const P=Q.prac, q=P.qs[P.i];
  if(!q) return dlg(`<h3>${esc(P.title)}</h3><p style="font-size:22px;font-weight:800;color:var(--db);margin:10px 0">${P.score} of ${P.qs.length} right</p><p class="muted">${P.score===P.qs.length?"Perfect score!":P.score>=P.qs.length*.7?"Well done!":"Read the passage again and have another go."}</p><div class="acts" style="margin-top:16px"><button class="btn" data-again>Try again</button><button class="btn line" data-x>Close</button></div>`);
  dlg(`<p class="small muted">${esc(P.title)} · question ${P.i+1} of ${P.qs.length} · ${P.score} right so far</p><h3 style="margin-top:6px">${esc(q.prompt)}</h3>
    <div class="pq">${q.options.map((o,i)=>`<button class="opt" data-pa="${i}"><b>${L[i]}</b>${esc(o)}</button>`).join("")}</div><div id="pq-res" style="margin-top:12px"></div>`); }
$("qz-dlgin").addEventListener("click",e=>{ const a=e.target.closest("[data-pa]"), P=Q.prac;
  if(a&&P&&!P.done){ const q=P.qs[P.i], c=+a.dataset.pa; P.done=true; if(c===q.answer) P.score++;
    $("qz-dlgin").querySelectorAll("[data-pa]").forEach(b=>{ const i=+b.dataset.pa; if(i===q.answer) b.classList.add("ok"); else if(i===c) b.classList.add("no"); b.disabled=true; });
    $("pq-res").innerHTML=`<p style="font-weight:700;color:${c===q.answer?"var(--teal)":"var(--red)"}">${c===q.answer?"✓ Correct":"The answer is "+L[q.answer]+": "+esc(q.options[q.answer])}</p>${q.ref?`<p class="small muted">${esc(q.ref)}</p>`:""}<button class="btn" style="margin-top:10px" data-pn>${P.i+1<P.qs.length?"Next question":"See my score"}</button>`; }
  if(e.target.closest("[data-pn]")){ P.i++; P.done=false; drawPrac(); }
  if(e.target.closest("[data-again]")){ P.i=0; P.score=0; P.done=false; drawPrac(); } });

/* ---------- quiz team ---------- */
const stTag=s=>s==="draft"?'<span class="chip st-d">Draft</span>':s==="live"?'<span class="chip st-l">Live now</span>':'<span class="chip st-x">Played</span>';
function team(){ const box=$("qz-team"); box.hidden=!Q.team; if(!Q.team) return;
  box.innerHTML=`<h3>Quiz team</h3><p class="small muted" style="margin-bottom:8px">Write a quiz, then open it on the projector on the day. Only the quiz team sees this.</p>
    ${Q.list.map(q=>`<div class="qrow"><div class="grow"><b>${esc(q.title)}</b><small class="muted">${dS(q.quiz_date)} · ${q.questions} question${q.questions===1?"":"s"}${q.players?` · ${q.players} played`:""}</small><div>${stTag(q.status)}</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button class="btn line sm" data-qe="${q.id}">${q.status==="done"?"View":"Edit"}</button>${q.status!=="done"?`<button class="btn sm" data-host="${q.id}">${q.status==="live"?"Projector":"Run it"}</button>`:""}</div></div>`).join("")||empty("No quizzes yet.")}
    <form class="qform" id="qz-new" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line)"><label class="field wall">New quiz<input id="qn-t" required placeholder="e.g. January quiz: Acts 1 to 4"></label>
      <label class="field">Passage<input id="qn-p" placeholder="e.g. Acts 1–4"></label><label class="field">Date<input id="qn-d" type="date" required value="${new Date().toISOString().slice(0,10)}"></label>
      <div class="wall"><button class="btn">Create</button></div></form>`; }
sec.addEventListener("submit",async e=>{ if(e.target.id!=="qz-new") return; e.preventDefault();
  const { data, error } = await sb.from("quizzes").insert({title:$("qn-t").value.trim(),passage:$("qn-p").value.trim()||null,quiz_date:$("qn-d").value}).select("id").single();
  if(error) return fail(error,"create that quiz"); await loadQuiz(); openEditor(data.id); });
sec.addEventListener("click",e=>{ const ed=e.target.closest("[data-qe]"); if(ed) openEditor(+ed.dataset.qe); const h=e.target.closest("[data-host]"); if(h) openHost(+h.dataset.host); });

async function openEditor(id){ Q.edit=id;
  const [{ data:qz },{ data:qs }]=await Promise.all([sb.from("quizzes").select("*").eq("id",id).maybeSingle(),sb.from("quiz_questions").select("*").eq("quiz_id",id).order("n")]);
  if(!qz) return; Q.qz=qz; Q.qs=qs||[]; const ro=qz.status!=="draft";
  dlg(`<h3>${esc(qz.title)}</h3><p class="small muted">${esc(qz.passage||"")}${qz.passage?" · ":""}${dS(qz.quiz_date)} · ${stTag(qz.status)}</p>
    ${ro?`<p class="small pend" style="margin-top:10px">${qz.status==="live"?"This quiz is open to players, so the questions are locked.":"This quiz has been played, so the questions are locked."} ${qz.status!=="done"?"":"Use Reset to play it again from the start (this clears its results)."}</p>`:""}
    <div style="margin-top:12px">${Q.qs.map(q=>`<div class="qq"><div style="display:flex;gap:8px;justify-content:space-between"><b>${q.n}. ${esc(q.prompt)}</b>${ro?"":`<span style="white-space:nowrap"><button class="link" data-qqe="${q.id}">edit</button><button class="link" data-qqd="${q.id}">delete</button></span>`}</div>
      <ol type="A">${q.options.map((o,i)=>`<li class="${i===q.answer?"right":""}">${esc(o)}${i===q.answer?" ✓":""}</li>`).join("")}</ol><small class="muted">${esc(q.ref||"")}${q.ref?" · ":""}${q.seconds} seconds</small></div>`).join("")||empty("No questions yet.")}</div>
    ${ro?"":`<div id="qq-form" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line)">${qForm()}</div>
      <details style="margin-top:14px"><summary style="cursor:pointer;font-weight:700;color:var(--db)">Paste several questions at once</summary>
        <p class="small muted" style="margin:8px 0">One question per block, with a blank line between. Put * after the right answer. A Ref line is optional.</p>
        <textarea id="qq-bulk" rows="9" style="width:100%;border-radius:10px;border:1px solid var(--line);padding:10px;font-family:inherit" placeholder="Who replaced Judas as an apostle?\nA) Matthias *\nB) Barsabbas\nC) Stephen\nD) Paul\nRef: Acts 1:26"></textarea>
        <div class="acts"><button class="btn sm" id="qq-paste">Add these questions</button><span class="small muted" id="qq-pmsg"></span></div></details>`}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px;padding-top:14px;border-top:1px solid var(--line)">
      ${qz.status!=="done"&&Q.qs.length?`<button class="btn" data-host="${id}" data-x>${qz.status==="live"?"Back to the projector":"Run it on the projector"}</button>`:""}
      <label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="qz-prac" ${qz.practice?"checked":""} style="width:18px;height:18px"> Members can practise it afterwards</label>
      <span style="margin-left:auto;display:flex;gap:8px">${qz.status!=="draft"?`<button class="btn line sm" id="qz-reset">Reset</button>`:""}<button class="btn line sm" id="qz-del" style="color:var(--red)">Delete quiz</button></span></div>`); }
function qForm(q){ q=q||{options:["","","",""],answer:0,seconds:20};
  return `<form class="qform" id="qq-f" data-id="${q.id||""}"><label class="field wall">${q.id?`Edit question ${q.n}`:"Add a question"}<input id="qq-p" required value="${esc(q.prompt||"")}" placeholder="The question"></label>
    ${[0,1,2,3].map(i=>`<label class="optrow wall"><input type="radio" name="qq-a" value="${i}" ${q.answer===i?"checked":""} title="Right answer"><input class="field" style="flex:1;min-height:42px;border-radius:10px;border:1px solid var(--line);padding:0 10px" id="qq-o${i}" required value="${esc(q.options[i]||"")}" placeholder="Answer ${L[i]}"></label>`).join("")}
    <p class="small muted wall" style="margin-top:-4px">Tick the circle next to the right answer.</p>
    <label class="field">Bible reference<input id="qq-r" value="${esc(q.ref||"")}" placeholder="e.g. Acts 1:26"></label><label class="field">Seconds to answer<input id="qq-s" type="number" min="5" max="120" value="${q.seconds}"></label>
    <div class="wall acts"><button class="btn">${q.id?"Save":"Add question"}</button>${q.id?`<button type="button" class="btn line" data-qqc>Cancel</button>`:""}</div></form>`; }
function parseBulk(t){ const out=[]; for(const blk of t.replace(/\r/g,"").split(/\n\s*\n/)){ const ls=blk.split("\n").map(s=>s.trim()).filter(Boolean); if(!ls.length) continue;
    let prompt="", opts=[], ans=-1, ref="";
    for(const l of ls){ const m=l.match(/^([A-Da-d])[\).:\-]\s*(.+)$/), r=l.match(/^ref(erence)?\s*[:\-]\s*(.+)$/i);
      if(r) ref=r[2]; else if(m){ let v=m[2]; if(/\*\s*$/.test(v)){ ans=opts.length; v=v.replace(/\s*\*\s*$/,""); } opts.push(v); } else if(!opts.length) prompt+=(prompt?" ":"")+l.replace(/^\d+[\).]\s*/,""); }
    if(!prompt||opts.length!==4||ans<0) throw new Error(`Check this question: "${(prompt||ls[0]).slice(0,60)}". It needs 4 answers (A to D) with a * after the right one.`);
    out.push({prompt,options:opts,answer:ans,ref:ref||null}); } return out; }
$("qz-dlgin").addEventListener("submit",async e=>{ if(e.target.id!=="qq-f") return; e.preventDefault();
  const a=$("qz-dlgin").querySelector('[name="qq-a"]:checked'); if(!a) return alert("Tick the right answer.");
  const row={prompt:$("qq-p").value.trim(),options:[0,1,2,3].map(i=>$("qq-o"+i).value.trim()),answer:+a.value,ref:$("qq-r").value.trim()||null,seconds:Math.min(120,Math.max(5,+$("qq-s").value||20))};
  const id=e.target.dataset.id; const { error } = id?await sb.from("quiz_questions").update(row).eq("id",id):await sb.from("quiz_questions").insert({...row,quiz_id:Q.edit,n:(Q.qs.reduce((m,q)=>Math.max(m,q.n),0))+1});
  if(error) return fail(error,"save that question"); await openEditor(Q.edit); loadQuiz(); });
$("qz-dlgin").addEventListener("click",async e=>{ const t=e.target;
  const qe=t.closest("[data-qqe]"); if(qe){ $("qq-form").innerHTML=qForm(Q.qs.find(q=>q.id===+qe.dataset.qqe)); $("qq-form").scrollIntoView({block:"nearest"}); return; }
  if(t.closest("[data-qqc]")){ $("qq-form").innerHTML=qForm(); return; }
  const qd=t.closest("[data-qqd]"); if(qd&&confirm("Delete this question?")){ const { error } = await sb.from("quiz_questions").delete().eq("id",+qd.dataset.qqd); if(error) return fail(error,"delete that question");
    const rest=Q.qs.filter(q=>q.id!==+qd.dataset.qqd); for(let i=0;i<rest.length;i++) if(rest[i].n!==i+1) await sb.from("quiz_questions").update({n:-(i+1)}).eq("id",rest[i].id);
    for(let i=0;i<rest.length;i++) if(rest[i].n!==i+1) await sb.from("quiz_questions").update({n:i+1}).eq("id",rest[i].id);
    await openEditor(Q.edit); loadQuiz(); return; }
  if(t.id==="qq-paste"){ let rows; try{ rows=parseBulk($("qq-bulk").value); }catch(err){ $("qq-pmsg").textContent=err.message; return; } if(!rows.length) return;
    let n=Q.qs.reduce((m,q)=>Math.max(m,q.n),0); const { error } = await sb.from("quiz_questions").insert(rows.map(r=>({...r,quiz_id:Q.edit,n:++n,seconds:20})));
    if(error) return fail(error,"add those questions"); await openEditor(Q.edit); loadQuiz(); return; }
  if(t.id==="qz-prac"){ await sb.from("quizzes").update({practice:t.checked}).eq("id",Q.edit); loadQuiz(); return; }
  if(t.id==="qz-reset"&&confirm("Reset this quiz? Everyone who played it and all their answers are cleared, and it goes back to a draft.")){ const { error } = await sb.rpc("quiz_go",{p_quiz:Q.edit,p_action:"reset"}); if(error) return fail(error,"reset the quiz"); Q.board={}; await openEditor(Q.edit); loadQuiz(); return; }
  if(t.id==="qz-del"&&confirm(`Delete "${Q.qz.title}" and all its questions and results? This can't be undone.`)){ const { error } = await sb.from("quizzes").delete().eq("id",Q.edit); if(error) return fail(error,"delete the quiz"); $("qz-dlg").close(); Q.board={}; loadQuiz(); } });

/* ---------- projector ---------- */
let qrLib=null; const loadQr=()=>qrLib||(qrLib=new Promise((res,rej)=>{ const s=document.createElement("script"); s.src="qrcode.js"; s.onload=()=>res(window.qrcode); s.onerror=rej; document.head.appendChild(s); }));
async function openHost(id){
  let { data, error } = await sb.rpc("quiz_host",{p_quiz:id}); if(error) return fail(error,"open the quiz");
  if(data.status==="draft"){ if(!confirm(`Open "${data.title}" to players now? A join code will appear on the projector.`)) return; ({ data, error } = await sb.rpc("quiz_go",{p_quiz:id,p_action:"open"})); if(error) return fail(error,"open the quiz"); }
  if($("qz-dlg").open) $("qz-dlg").close();
  const H=Q.host={id,s:data,off:0,view:"q",board:null}; const el=document.createElement("div"); el.id="qh"; document.body.appendChild(el); document.body.style.overflow="hidden";
  el.innerHTML=`<div class="hb"><img src="/assets/emblem.png" alt=""><span class="t" id="qh-t"></span><span class="r" id="qh-r"></span></div><div class="hbody" id="qh-b"></div><div class="hctl" id="qh-c"></div>`;
  try{ document.documentElement.requestFullscreen&&await document.documentElement.requestFullscreen(); }catch(_){}
  H.poll=setInterval(hostTick,1000); H.tim=setInterval(hostDraw,250); hostSet(data); }
function hostSet(d){ const H=Q.host; H.off=Date.parse(d.now)-Date.now(); const changed=!H.s||H.s.n!==d.n||H.s.status!==d.status||H.s.reveal!==d.reveal; H.s=d; if(changed){ H.view="q"; H.html=""; } hostDraw(); }
async function hostTick(){ const H=Q.host; if(!H) return; const { data } = await sb.rpc("quiz_host",{p_quiz:H.id}); if(data&&Q.host) hostSet(data); }
async function act(a){ const H=Q.host; if(H.busy) return; H.busy=true; const { data, error } = await sb.rpc("quiz_go",{p_quiz:H.id,p_action:a}); H.busy=false; if(error) return fail(error,"do that"); if(a==="finish"){ H.board=null; await board(); } hostSet(data); }
async function board(){ const { data } = await sb.rpc("quiz_board",{p_quiz:Q.host.id}); Q.host.board=data||[]; }
const hLeft=()=>{ const s=Q.host.s; if(!s.q||!s.started) return 0; return Math.max(0,Math.ceil(s.q.seconds-(Date.now()+Q.host.off-Date.parse(s.started))/1000)); };
function hostDraw(){ const H=Q.host; if(!H) return; const s=H.s, last=s.n>=s.total;
  $("qh-t").textContent=s.title; $("qh-r").innerHTML=s.status==="live"?`<span style="opacity:.8">Join at shalomprayerfellowship.ie/quiz · code</span> <b style="color:var(--earth);font-size:1.3em;letter-spacing:.08em">${esc(s.code)}</b>`:"";
  let body="", ctl="";
  if(s.status==="done"){ const B=H.board;
    body=B?`<h1 style="text-align:center;margin-bottom:4vh">Well done, everyone!</h1><div class="hlb">${AGES.map(([k,l])=>`<div class="col"><h3>${l}</h3>${B.filter(r=>r.age_group===k).slice(0,5).map((r,i)=>plRow(r,i)).join("")||'<p style="opacity:.6">No players</p>'}</div>`).join("")}</div>`:`<h1 style="text-align:center">Working out the results…</h1>`;
    if(!B) board().then(hostDraw); ctl=`<button class="btn line" data-h="close">Close</button>`; }
  else if(!s.n){ body=`<div class="lobby"><div class="qrbox" id="qh-qr"></div><div><p style="font-size:1.2em;opacity:.85">Scan the code, or go to<br><b>shalomprayerfellowship.ie/quiz</b> and type</p><div class="code">${esc(s.code)}</div>
      <p style="margin-top:3vh;font-size:1.2em"><b>${s.players}</b> player${s.players===1?"":"s"} joined${s.passage?` · ${esc(s.passage)}`:""}</p><div class="names">${(s.names||[]).slice(-40).map(n=>`<span>${esc(n)}</span>`).join("")}</div></div></div>`;
    ctl=`<button class="btn gold" data-h="next">Start question 1</button>`; }
  else if(H.view==="board"&&H.board){ const B=H.board;
    body=`<h2 style="text-align:center;font-size:1.8em;margin-bottom:4vh">After question ${s.n} of ${s.total}</h2><div class="hlb">${AGES.map(([k,l])=>`<div class="col"><h3>${l}</h3>${B.filter(r=>r.age_group===k).slice(0,5).map((r,i)=>plRow(r,i)).join("")||'<p style="opacity:.6">No players</p>'}</div>`).join("")}</div>`;
    ctl=last?`<button class="btn gold" data-h="finish">Finish and show winners</button>`:`<button class="btn gold" data-h="next">Question ${s.n+1}</button>`; ctl+=`<button class="btn line" data-h="back">Back to the answer</button>`; }
  else { const q=s.q, t=hLeft(), rev=s.reveal, tot=Math.max(1,s.answered), cnt=s.counts||[0,0,0,0];
    if(!rev&&s.status==="live"&&(t<=0||(s.players&&s.answered>=s.players))&&!H.auto){ H.auto=true; setTimeout(()=>{ H.auto=false; if(Q.host&&!Q.host.s.reveal) act("reveal"); },t<=0?1200:600); }
    body=`<div class="hmeta"><span>Question ${s.n} of ${s.total}</span><span>${s.answered} of ${s.players} answered</span>${rev?"":`<span class="htimer ${t<=5?"low":""}" id="qh-tm">${t}</span>`}</div>
      <div class="hq">${esc(q.prompt)}</div><div class="hopts">${q.options.map((o,i)=>`<div class="hopt h${i} ${rev?(i===q.answer?"win":"dim"):""}"><b>${L[i]}</b><span>${esc(o)}</span>${rev?`<span class="cnt">${cnt[i]}</span><span class="bar" style="width:${(cnt[i]/tot*100).toFixed(0)}%"></span>`:""}</div>`).join("")}</div>
      ${rev&&q.ref?`<div class="href">${esc(q.ref)}</div>`:""}`;
    ctl=rev?`<button class="btn gold" data-h="board">Leaderboard</button>${last?`<button class="btn line" data-h="finish">Finish and show winners</button>`:`<button class="btn line" data-h="next">Question ${s.n+1}</button>`}`:`<button class="btn gold" data-h="reveal">Show the answer</button>`; }
  ctl+=s.status==="done"?"":`<button class="btn line" data-h="close" style="margin-left:auto">Hide</button>`;
  const key=body.replace(/id="qh-tm">\d+</,"")+ctl;
  if(H.html!==key){ $("qh-b").innerHTML=body; $("qh-c").innerHTML=ctl; H.html=key;
    if(!s.n&&s.status==="live") loadQr().then(qr=>{ const g=qr(0,"M"); g.addData(PLAY+"?c="+s.code); g.make(); const b=$("qh-qr"); if(b) b.innerHTML=g.createSvgTag({cellSize:8,margin:0,scalable:true}); }).catch(()=>{ const b=$("qh-qr"); if(b) b.innerHTML='<p style="color:var(--db);text-align:center">shalomprayerfellowship.ie/quiz</p>'; }); }
  const tm=$("qh-tm"); if(tm){ const t=hLeft(); tm.textContent=t; tm.classList.toggle("low",t<=5); } }
document.addEventListener("click",async e=>{ const b=e.target.closest("#qh [data-h]"); if(!b) return; const a=b.dataset.h, H=Q.host;
  if(a==="close"){ clearInterval(H.poll); clearInterval(H.tim); $("qh").remove(); document.body.style.overflow=""; Q.host=null; try{ document.fullscreenElement&&document.exitFullscreen(); }catch(_){} Q.board={}; loadQuiz(); return; }
  if(a==="board"){ await board(); H.view="board"; H.html=""; hostDraw(); return; }
  if(a==="back"){ H.view="q"; H.html=""; hostDraw(); return; }
  act(a); });
document.addEventListener("keydown",e=>{ if(!Q.host||e.target.matches("input,textarea")) return; if(e.key===" "||e.key==="ArrowRight"||e.key==="Enter"){ e.preventDefault(); const b=$("qh-c").querySelector(".btn.gold"); if(b) b.click(); } if(e.key==="Escape"&&!document.fullscreenElement){ /* keep the projector open; use Hide */ } });

loaders.quiz=loadQuiz;
})();
