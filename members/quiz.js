/* SPF members area: the monthly Bible quiz.
   Everyone: results, the year's running total, practice. Quiz team (staff + anyone ticked in Access): write quizzes and run them on the projector. */
(()=>{
const Q={ write:false, run:false, list:[], board:{}, yr:new Date().getFullYear(), grp:"", edit:null, host:null };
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
.arow{display:flex;gap:8px;align-items:center;border:1.5px solid var(--line);border-radius:12px;padding:6px 6px 6px 12px;background:#fff}
.arow b{width:28px;flex:none;color:var(--db)}.arow input{flex:1;min-width:0;border:0;font-size:17px;min-height:44px;outline:none;background:transparent}
.rbtn{flex:none;border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:8px 14px;font-weight:700;font-size:14px;color:var(--mute);cursor:pointer;white-space:nowrap}
.arow.on{border-color:var(--teal);background:#f2fbf7}.arow.on .rbtn{background:var(--teal);border-color:var(--teal);color:#fff}
@media(max-width:600px){.rbtn{padding:8px 10px;font-size:13px}}
</style>
<div class="hello"><div><h1>Bible quiz</h1><p id="qz-sub">Our monthly quiz. Play live on your phone at church, see the results, and practise past quizzes at home.</p></div></div>
<div class="card" id="qz-team" hidden style="margin-bottom:18px;border-color:#E3A750"></div><div id="qz-live"></div>
<div class="qz-grid">
  <div class="stack">
    <div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:6px"><h3 style="margin:0">Results</h3><select id="qz-pick" class="role"></select></div><div id="qz-res"></div></div>
    <div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px"><h3 style="margin:0">Running total</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><div class="seg2" id="qz-grp">${[["","All"],...AGES.map(a=>[a[0],a[1]])].map(([k,l])=>`<button data-g="${k}" aria-pressed="${k===""}">${l}</button>`).join("")}</div><select id="qz-yr" class="role"></select></div></div><div id="qz-year"></div></div>
  </div>
  <div class="stack"><div class="card"><h3>Practise at home</h3><div id="qz-prac"></div></div></div>
</div>
<dialog class="fdlg" id="qz-dlg" style="width:min(640px,94vw)"><div class="fdin" id="qz-dlgin"></div></dialog>`;
const dlg=html=>{ $("qz-dlgin").innerHTML=`<button type="button" class="fdx" data-x aria-label="Close">×</button>`+html; if(!$("qz-dlg").open) $("qz-dlg").showModal(); };
$("qz-dlg").addEventListener("click",e=>{ if(e.target.id==="qz-dlg"||e.target.closest("[data-x]")) $("qz-dlg").close(); });
const dS=d=>d?new Date(d+"T12:00").toLocaleDateString("en-IE",{day:"numeric",month:"short",year:"numeric"}):"";
const plRow=(r,i,extra)=>`<div class="pl"><span class="rk ${i<3?"m"+(i+1):""}">${i+1}</span><span>${esc(r.name)}${extra||""}</span><span class="sc">${r.score}</span></div>`;
const fail=(e,w)=>alert(`Couldn't ${w}. ${e&&e.message||"Please try again."}`);

async function loadQuiz(){
  const [{ data:t },{ data:l }]=await Promise.all([sb.rpc("quiz_me"),sb.rpc("quiz_list")]); Q.write=!!(t&&t.write); Q.run=!!(t&&t.run); Q.list=l||[];
  const done=Q.list.filter(q=>q.status==="done"), live=Q.list.filter(q=>q.status==="live");
  $("qz-live").innerHTML=live.map(q=>`<div class="nudge" style="background:#e6f4ee;border-color:#b9e0d1"><p style="color:#165c45"><b style="color:#165c45">${esc(q.title)} is running now.</b> Scan the code on the screen, or open the quiz and type the 4-digit code.</p><a class="btn sm" href="/quiz/">Play now</a>${Q.run?`<a class="btn line sm" href="/quiz/host.html">Projector screen</a>`:""}</div>`).join("");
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

/* ---------- quiz master (Pastor uncle): writing quizzes ---------- */
const stTag=s=>s==="draft"?'<span class="chip st-d">Being written</span>':s==="live"?'<span class="chip st-l">On the projector now</span>':'<span class="chip st-x">Played</span>';
function team(){ const box=$("qz-team"); box.hidden=!Q.write; if(!Q.write) return;
  const mine=Q.list.filter(q=>q.status!=="done"), past=Q.list.filter(q=>q.status==="done");
  box.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap"><div><h3 style="margin:0">Quiz master</h3><p class="small muted">Write the questions here. On quiz day the media team puts the quiz on the projector.</p></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">${Q.run?`<a class="btn line" href="/quiz/host.html" target="_blank" rel="noopener" style="min-height:52px;font-size:17px;display:inline-flex;align-items:center">Put a quiz on the projector</a>`:""}<button class="btn gold" id="qm-new" style="min-height:52px;font-size:17px">Write a new quiz</button></div></div>
    <div style="margin-top:10px">${mine.map(q=>`<div class="qrow"><div class="grow"><b style="font-size:17px">${esc(q.title)}</b><small class="muted">${dS(q.quiz_date)} · ${q.questions} question${q.questions===1?"":"s"} written</small><div>${stTag(q.status)}</div></div>
      <button class="btn sm" data-qe="${q.id}" style="min-height:44px;font-size:15px">${q.status==="draft"?"Carry on writing":"Look at it"}</button></div>`).join("")}
    ${past.length?`<details style="margin-top:8px"><summary class="small" style="cursor:pointer;font-weight:700;color:var(--db)">Quizzes already played (${past.length})</summary>${past.map(q=>`<div class="qrow"><div class="grow"><b>${esc(q.title)}</b><small class="muted">${dS(q.quiz_date)} · ${q.players} played</small></div><button class="btn line sm" data-qe="${q.id}">Look at it</button></div>`).join("")}</details>`:""}</div>`; }

/* new quiz: just a name, the passage and the day */
sec.addEventListener("click",e=>{ if(e.target.closest("#qm-new")) dlg(`<h3>A new quiz</h3>
  <form id="qn" style="display:grid;gap:14px;margin-top:8px"><label class="field">What shall we call it?<input id="qn-t" required placeholder="e.g. January quiz" style="font-size:18px;min-height:52px"></label>
    <label class="field">Which passage is it on?<input id="qn-p" placeholder="e.g. Acts 1 to 4" style="font-size:18px;min-height:52px"></label>
    <label class="field">Quiz day<input id="qn-d" type="date" required value="${new Date().toISOString().slice(0,10)}" style="font-size:18px;min-height:52px"></label>
    <button class="btn gold" style="min-height:54px;font-size:18px">Start writing the questions</button></form>`);
  const ed=e.target.closest("[data-qe]"); if(ed) openEditor(+ed.dataset.qe); });
$("qz-dlgin").addEventListener("submit",async e=>{ if(e.target.id!=="qn") return; e.preventDefault();
  const { data, error } = await sb.from("quizzes").insert({title:$("qn-t").value.trim(),passage:$("qn-p").value.trim()||null,quiz_date:$("qn-d").value}).select("id").single();
  if(error) return fail(error,"start the quiz"); await loadQuiz(); openEditor(data.id); });

/* the writing screen: one question at a time */
const draftKey=id=>"spfqd:"+id;
async function openEditor(id,editId){ Q.edit=id;
  const [{ data:qz },{ data:qs }]=await Promise.all([sb.from("quizzes").select("*").eq("id",id).maybeSingle(),sb.from("quiz_questions").select("*").eq("quiz_id",id).order("n")]);
  if(!qz) return; Q.qz=qz; Q.qs=qs||[]; const ro=qz.status!=="draft", n=Q.qs.length;
  const editing=editId?Q.qs.find(q=>q.id===editId):null;
  let cur=editing||null; if(!cur&&!ro){ try{ cur=JSON.parse(localStorage.getItem(draftKey(id))||"null"); }catch(_){} }
  dlg(`<h3 style="margin-bottom:2px">${esc(qz.title)}</h3><p class="small muted">${esc(qz.passage||"")}${qz.passage?" · ":""}${dS(qz.quiz_date)} · ${n} question${n===1?"":"s"} written ${stTag(qz.status)}</p>
    ${ro?`<p class="pend small" style="margin-top:12px">${qz.status==="live"?"This quiz is on the projector right now, so it can't be changed.":"This quiz has been played, so it can't be changed."}</p>`:
    `<div id="qm-form" style="margin-top:16px">${qForm(cur,editing?editing.n:n+1)}</div>`}
    ${n?`<h4 style="margin:22px 0 4px;font-size:15px;color:var(--db)">Questions written so far</h4>${Q.qs.map(q=>`<div class="qq"><div style="display:flex;gap:8px;justify-content:space-between;align-items:flex-start"><b>${q.n}. ${esc(q.prompt)}</b>${ro?"":`<span style="white-space:nowrap"><button class="link" data-qqe="${q.id}">change</button><button class="link" data-qqd="${q.id}">remove</button></span>`}</div>
      <ol type="A">${q.options.map((o,i)=>`<li class="${i===q.answer?"right":""}">${esc(o)}${i===q.answer?" ✓":""}</li>`).join("")}</ol>${q.ref?`<small class="muted">${esc(q.ref)}</small>`:""}</div>`).join("")}`:""}
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:20px;padding-top:14px;border-top:1px solid var(--line)">
      <button class="btn line" data-x style="min-height:48px">${ro?"Close":"I've finished for now"}</button>
      ${!ro&&n?`<span class="small" style="color:var(--teal);font-weight:700">Saved. It's ready for quiz day with ${n} question${n===1?"":"s"}.</span>`:""}</div>
    <details style="margin-top:16px"><summary class="small muted" style="cursor:pointer">More options</summary><div style="display:grid;gap:12px;margin-top:10px">
      ${ro?"":`<label class="small" style="display:flex;gap:8px;align-items:center">Seconds to answer each question <input id="qm-sec" type="number" min="5" max="120" value="${Q.qs[0]?Q.qs[0].seconds:20}" style="width:80px;min-height:36px;border:1px solid var(--line);border-radius:8px;padding:0 8px"> <button class="btn line sm" id="qm-secsave">Set for all</button></label>
      <div><p class="small muted">Paste several questions at once: one question per block with a blank line between, A) to C) or D) answers, a * after the right one, and an optional Ref: line.</p>
        <textarea id="qq-bulk" rows="6" style="width:100%;border-radius:10px;border:1px solid var(--line);padding:10px;font-family:inherit;margin-top:6px"></textarea><button class="btn line sm" id="qq-paste" style="margin-top:6px">Add these questions</button> <span class="small muted" id="qq-pmsg"></span></div>`}
      <label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="qz-prac" ${qz.practice?"checked":""} style="width:18px;height:18px"> Members can practise this quiz at home after it's played</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${qz.status==="done"?`<button class="btn line sm" id="qz-reset">Clear the results and use it again</button>`:""}<button class="btn line sm" id="qz-del" style="color:var(--red)">Delete this quiz</button></div></div></details>`);
  const f=$("qq-p"); if(f&&!editing) f.focus(); }
function qForm(q,num){ q=q||{options:["","","",""]}; const ans=q.answer;
  return `<form id="qq-f" data-id="${q.id||""}" style="display:grid;gap:12px">
    <label class="field" style="font-size:16px">${q.id?`Changing question ${num}`:`Question ${num}`}<textarea id="qq-p" rows="2" required placeholder="Type the question" style="font-size:18px;min-height:64px">${esc(q.prompt||"")}</textarea></label>
    <div style="display:grid;gap:8px"><span class="small muted">Type the answers, then tap <b>Right answer</b> next to the correct one. The fourth answer is optional.</span>
    ${[0,1,2,3].map(i=>`<div class="arow ${ans===i?"on":""}" data-row="${i}"><b>${L[i]}</b><input id="qq-o${i}" ${i<3?"required":""} value="${esc((q.options||[])[i]||"")}" placeholder="Answer ${L[i]}${i===3?" (optional)":""}"><button type="button" class="rbtn" data-right="${i}">${ans===i?"✓ Right answer":"Right answer"}</button></div>`).join("")}</div>
    <label class="field">Bible verse, if you'd like it shown with the answer<input id="qq-r" value="${esc(q.ref||"")}" placeholder="e.g. Acts 1:26" style="font-size:17px"></label>
    <p class="err" id="qq-err" hidden></p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn gold" style="min-height:54px;font-size:17px">${q.id?"Save this change":"Save, and write the next question"}</button>${q.id?`<button type="button" class="btn line" data-qqc style="min-height:54px">Cancel</button>`:""}</div></form>`; }
const readForm=()=>{ const on=$("qz-dlgin").querySelector(".arow.on"), o=[0,1,2,3].map(i=>$("qq-o"+i).value.trim()); if(!o[3]) o.pop();
  return {prompt:$("qq-p").value.trim(),options:o,answer:on?+on.dataset.row:undefined,ref:$("qq-r").value.trim()||null}; };
function keepDraft(){ const f=$("qq-f"); if(!f||f.dataset.id) return; try{ localStorage.setItem(draftKey(Q.edit),JSON.stringify(readForm())); }catch(_){} }
$("qz-dlgin").addEventListener("input",keepDraft);
$("qz-dlgin").addEventListener("submit",async e=>{ if(e.target.id!=="qq-f") return; e.preventDefault();
  const row=readForm(), err=t=>{ const el=$("qq-err"); el.textContent=t; el.hidden=false; };
  if(row.answer===undefined) return err("Please tap Right answer next to the correct answer.");
  if(row.answer>=row.options.length) return err("Answer D is marked as right, but it's empty. Type answer D, or tap Right answer next to another one.");
  if(new Set(row.options.map(o=>o.toLowerCase())).size<row.options.length) return err("Two of the answers are the same. Please make them all different.");
  const btn=e.target.querySelector(".btn.gold"); btn.disabled=true; btn.textContent="Saving…";
  const id=e.target.dataset.id, secs=Q.qs[0]?Q.qs[0].seconds:20;
  const { error } = id?await sb.from("quiz_questions").update(row).eq("id",id):await sb.from("quiz_questions").insert({...row,quiz_id:Q.edit,n:Q.qs.reduce((m,q)=>Math.max(m,q.n),0)+1,seconds:secs});
  if(error){ btn.disabled=false; btn.textContent="Try saving again"; return err("That didn't save. Check the internet connection and press save again."); }
  if(!id) try{ localStorage.removeItem(draftKey(Q.edit)); }catch(_){}
  await openEditor(Q.edit); loadQuiz(); });
$("qz-dlgin").addEventListener("click",async e=>{ const t=e.target;
  const r=t.closest("[data-right]"); if(r){ $("qz-dlgin").querySelectorAll(".arow").forEach(a=>{ const on=a.dataset.row===r.dataset.right; a.classList.toggle("on",on); a.querySelector(".rbtn").textContent=on?"✓ Right answer":"Right answer"; }); const er=$("qq-err"); if(er) er.hidden=true; keepDraft(); return; }
  const qe=t.closest("[data-qqe]"); if(qe){ await openEditor(Q.edit,+qe.dataset.qqe); $("qq-f").scrollIntoView({block:"start"}); return; }
  if(t.closest("[data-qqc]")){ openEditor(Q.edit); return; }
  const qd=t.closest("[data-qqd]"); if(qd){ const q=Q.qs.find(x=>x.id===+qd.dataset.qqd); if(!confirm(`Remove question ${q.n}?\n\n${q.prompt}`)) return;
    const { error } = await sb.from("quiz_questions").delete().eq("id",q.id); if(error) return fail(error,"remove that question");
    const rest=Q.qs.filter(x=>x.id!==q.id); for(let i=0;i<rest.length;i++) if(rest[i].n!==i+1) await sb.from("quiz_questions").update({n:-(i+1)}).eq("id",rest[i].id);
    for(let i=0;i<rest.length;i++) if(rest[i].n!==i+1) await sb.from("quiz_questions").update({n:i+1}).eq("id",rest[i].id);
    await openEditor(Q.edit); loadQuiz(); return; }
  if(t.id==="qm-secsave"){ const v=Math.min(120,Math.max(5,+$("qm-sec").value||20)); const { error } = await sb.from("quiz_questions").update({seconds:v}).eq("quiz_id",Q.edit); if(error) return fail(error,"change the time"); await openEditor(Q.edit); return; }
  if(t.id==="qq-paste"){ let rows; try{ rows=parseBulk($("qq-bulk").value); }catch(err){ $("qq-pmsg").textContent=err.message; return; } if(!rows.length) return;
    let n=Q.qs.reduce((m,q)=>Math.max(m,q.n),0); const secs=Q.qs[0]?Q.qs[0].seconds:20;
    const { error } = await sb.from("quiz_questions").insert(rows.map(r=>({...r,quiz_id:Q.edit,n:++n,seconds:secs}))); if(error) return fail(error,"add those questions"); await openEditor(Q.edit); loadQuiz(); return; }
  if(t.id==="qz-prac"){ await sb.from("quizzes").update({practice:t.checked}).eq("id",Q.edit); loadQuiz(); return; }
  if(t.id==="qz-reset"&&confirm("Clear the results of this quiz so it can be played again? Everyone's scores for it will be removed.")){ const { error } = await sb.rpc("quiz_go",{p_quiz:Q.edit,p_action:"reset"}); if(error) return fail(error,"clear the results"); Q.board={}; await openEditor(Q.edit); loadQuiz(); return; }
  if(t.id==="qz-del"&&confirm(`Delete "${Q.qz.title}" and all its questions${Q.qz.status==="done"?" and results":""}? This can't be undone.`)){ const { error } = await sb.from("quizzes").delete().eq("id",Q.edit); if(error) return fail(error,"delete the quiz"); try{ localStorage.removeItem(draftKey(Q.edit)); }catch(_){} $("qz-dlg").close(); Q.board={}; loadQuiz(); } });
function parseBulk(t){ const out=[]; for(const blk of t.replace(/\r/g,"").split(/\n\s*\n/)){ const ls=blk.split("\n").map(s=>s.trim()).filter(Boolean); if(!ls.length) continue;
    let prompt="", opts=[], ans=-1, ref="";
    for(const l of ls){ const m=l.match(/^([A-Da-d])[\).:\-]\s*(.+)$/), r=l.match(/^ref(erence)?\s*[:\-]\s*(.+)$/i);
      if(r) ref=r[2]; else if(m){ let v=m[2]; if(/\*\s*$/.test(v)){ ans=opts.length; v=v.replace(/\s*\*\s*$/,""); } opts.push(v); } else if(!opts.length) prompt+=(prompt?" ":"")+l.replace(/^\d+[\).]\s*/,""); }
    if(!prompt||opts.length<3||opts.length>4||ans<0) throw new Error(`Check this question: "${(prompt||ls[0]).slice(0,60)}". It needs 3 or 4 answers (A to D) with a * after the right one.`);
    out.push({prompt,options:opts,answer:ans,ref:ref||null}); } return out; }

loaders.quiz=loadQuiz;
})();
