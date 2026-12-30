'use strict';
const KEY='kae_v1',$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fdate=k=>new Date(k+'T12:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
const weekStart=(d=new Date())=>{const x=new Date(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return dkey(x)}; // Monday
const addDays=(k,n)=>{const d=new Date(k+'T12:00');d.setDate(d.getDate()+n);return dkey(d)};
const safeUrl=u=>/^https?:\/\//i.test(u)?u:'';
const person=id=>PEOPLE.find(p=>p.id===id);

function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return{}}}
let S=Object.assign({sub:{},grade:{},custom:[],private:{hours:[],checkins:[],profile:{}}},load());
S.private=Object.assign({hours:[],checkins:[],profile:{}},S.private);
let me=sessionStorage.getItem('kae_me')||null,tab='week',sel=null,pins=JSON.parse(localStorage.getItem('kae_pins')||'{}');
const save=()=>{localStorage.setItem(KEY,JSON.stringify(S));if(typeof syncPush==='function')syncPush()};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
S.notes=S.notes||{};
const allAsg=()=>ASG.concat(S.custom||[]).map(a=>{const n=S.notes[a.id],o=S.dueOv&&S.dueOv[a.id];a=o?{...a,due:o}:a;return n&&n.desc?{...a,desc:n.desc}:a});
const vExplain=id=>{const x=EXPLAIN[id],n=S.notes[id];
  return vLesson(id)+(x?`<div class="card good"><h3>💡 Understand it</h3><p><b>Why it matters:</b> ${esc(x.why)}</p><p><b>How to do it:</b> ${esc(x.how)}</p><p><b>Tip:</b> ${esc(x.tip)}</p></div>`:'')
   +(n&&n.extra?`<div class="card"><h3>📝 Notes from Mrs. K</h3><p>${esc(n.extra).replace(/\n/g,'<br>')}</p></div>`:'')};
const asgFor=p=>allAsg().filter(a=>a.who.includes(p)).sort((a,b)=>a.due.localeCompare(b.due));
const subOf=(p,id)=>S.sub[p+'/'+id],gradeOf=(p,id)=>S.grade[p+'/'+id];
const quizName=a=>QUIZ[a.quiz]?.name||a.title;

function lateDays(a,s){if(!s)return 0;const end=new Date(a.due+'T23:59:59'),at=new Date(s.at);return at>end?Math.ceil((at-end)/864e5):0}
function stateOf(p,a){const s=subOf(p,a.id),g=gradeOf(p,a.id);
  if(a.quiz)return s?'done':(a.due<dkey()?'late':'todo');
  if(g)return'graded';if(s)return'submitted';return a.due<dkey()?'late':'todo'}
const CHIP={todo:['To do','c-todo'],late:['Past due','c-late'],submitted:['Submitted','c-sub'],graded:['Graded','c-ok'],done:['Done','c-ok']};
const chip=st=>`<span class="chip ${CHIP[st][1]}">${CHIP[st][0]}</span>`;

// ---------- shell ----------
const STU_TABS=[['week','📅 This Week'],['cal','🗓️ Calendar'],['courses','📚 Courses'],['act','🎯 ACT'],['career','🛠️ Career'],['sim','🧪 Simulator'],['play','🎮 Play & Learn'],['flash','🃏 Flashcards'],['links','🔗 Links']];
const PAR_TABS=[['overview','📊 Overview'],['cal','🗓️ Calendar'],['grade','✅ Grade'],['assign','➕ Assign'],['hours','⏱️ Hours'],['invoice','🧾 Invoices'],['checkin','💬 Check-in'],['exam','🎓 NCE/NCMHCE'],['settings','⚙️ Settings']];
function render(){
  if(!S.private||typeof S.private!=='object')S.private={};const P=S.private;const arr=v=>Array.isArray(v)?v:(v&&typeof v==='object'?Object.values(v):[]);P.hours=arr(P.hours).filter(h=>h&&typeof h==='object');P.checkins=arr(P.checkins).filter(h=>h&&typeof h==='object');if(!P.profile||typeof P.profile!=='object')P.profile={};if(!P.inv||typeof P.inv!=='object')P.inv={};
  const v=$('#view'),nav=$('#nav'),who=$('#who');
  applyTheme();if(!me){nav.innerHTML='';who.innerHTML='';v.innerHTML=vLogin();return}
  const p=person(me);who.innerHTML=`${p.e} ${esc(p.name)} <button class="btn s sm" onclick="pushPrompt()">🔔</button> <button class="btn s sm" onclick="themePicker()">🎨</button> <button class="btn s sm" onclick="logout()">Switch</button>`;
  const tabs=p.parent?PAR_TABS:STU_TABS.filter(t=>t[0]!=='flash'||me==='ryley');
  if(!tabs.some(t=>t[0]===tab))tab=tabs[0][0];
  nav.innerHTML=tabs.map(([k,l])=>`<button class="${k===tab?'on':''}" onclick="go('${k}')">${l}</button>`).join('');
  const M={sim:vSim,cal:vCal,week:vWeek,courses:vCourses,act:vAct,career:vCareer,links:vLinks,overview:vOverview,grade:vGrade,assign:vAssign,hours:vHours,invoice:vInvoice,checkin:vCheckin,exam:vExam,play:vPlay,flash:vFlash,settings:vSettings};
  try{v.innerHTML=(p.parent?'':vDueSoon())+M[tab]()}catch(e){console.error(e);v.innerHTML='<div class="card"><h3>Something went wrong on this page</h3><p class="sm mut">'+esc(String(e&&e.message||e))+'</p></div>'}}
function go(t){tab=t;sel=null;render();scrollTo(0,0)}
function vLogin(){return`<div class="card"><h1>🏫 K\u2019s Academy of Excellence</h1><p class="mut">Who is here?</p><div class="grid">${PEOPLE.map(p=>`<button class="tile" onclick="pickPerson('${p.id}')"><span class="big">${p.e}</span>${esc(p.name)}</button>`).join('')}</div></div>`}
function pickPerson(id){
  const has=pins[id];
  modal(`<h3>${has?'Enter your PIN':'Create a PIN (4+ digits)'}</h3><input id="pin" type="password" inputmode="numeric" maxlength="8" autofocus onkeydown="if(event.key==='Enter')checkPin('${id}')"><button class="btn g" onclick="checkPin('${id}')">Go</button>`)}
async function hash(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('kae'+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
async function checkPin(id){const v=$('#pin').value;if(v.length<4)return toast('At least 4 digits');const h=await hash(v);
  if(!pins[id]){pins[id]=h;localStorage.setItem('kae_pins',JSON.stringify(pins))}else if(pins[id]!==h)return toast('Wrong PIN');
  me=id;sessionStorage.setItem('kae_me',id);tab=person(id).parent?'overview':'week';closeModal();render()}
function logout(){me=null;sessionStorage.removeItem('kae_me');render()}
function modal(h){$('#modal').innerHTML=`<div>${h}</div>`;$('#modal').classList.remove('hidden')}
function closeModal(){$('#modal').classList.add('hidden')}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});

// ---------- student: week ----------
function vDueSoon(){const t=dkey(),soon=addDays(t,2);
  const l=asgFor(me).filter(a=>['todo','late'].includes(stateOf(me,a))&&a.due<=soon);
  return l.length?`<div class="alert">⏰ <b>Due soon / past due:</b> ${l.map(a=>`${esc(a.title)} (${a.due<t?'past due':fdate(a.due)})`).join(' · ')}</div>`:''}
function vWeek(){
  if(sel)return vAsg(sel);
  const l=asgFor(me),open=l.filter(a=>['todo','late'].includes(stateOf(me,a))),rest=l.filter(a=>!['todo','late'].includes(stateOf(me,a)));
  const row=a=>`<div class="row click" onclick="openAsg('${a.id}')"><span class="e">${COURSES[a.course].e}</span><div class="grow"><b>${esc(a.title)}</b><div class="sm mut">${esc(COURSES[a.course].name)} · due ${fdate(a.due)}, 11:59 PM</div></div>${chip(stateOf(me,a))}</div>`;
  const t=dkey(),wkEnd=sundayOnOrAfter(t),now=open.filter(a=>a.due<=wkEnd),later=open.filter(a=>a.due>wkEnd);
  return`<h1>This week</h1><p class="mut sm">Work is issued Wednesday and due the following Sunday at 11:59 PM. Late work loses 10% per day unless you talk to Mrs. K first. Meetings: Mon 5\u20137 PM, Thu 3:30\u20135:30 PM.</p>
  <div class="card"><h3>Due by Sunday (${now.length})</h3>${now.map(row).join('')||'<p class="mut">All caught up 🎉</p>'}</div>
  ${later.length?`<div class="card"><h3>Coming up (${later.length})</h3>${later.slice(0,6).map(row).join('')}${later.length>6?`<p class="sm mut">+ ${later.length-6} more later</p>`:''}</div>`:''}
  <div class="card"><h3>Turned in</h3>${rest.map(row).join('')||'<p class="mut">Nothing yet.</p>'}</div>`}
function openAsg(id){sel=id;render();scrollTo(0,0)}
function vAsg(id){
  const a=allAsg().find(x=>x.id===id);if(!a)return'';
  const p=me,s=subOf(p,id),g=gradeOf(p,id),back=`<button class="btn s sm" onclick="go('${person(p).parent?tab:'week'}')">← Back</button>`;
  if(a.quiz)return back+vQuiz(a);
  const stepsKey=p+'/steps:'+id,pl=S.sub[stepsKey]||{list:a.steps.map(t=>({t,day:'',done:false})),custom:false};
  const rub=RUB[a.rub]||RUB.gen,tot=rub.reduce((x,r)=>x+r[1],0);
  return`${back}<h1>${COURSES[a.course].e} ${esc(a.title)}</h1><p class="mut sm">${esc(COURSES[a.course].name)} · due ${fdate(a.due)} · ${esc(a.std||'')}</p>
  <div class="card"><p>${esc(a.desc)}</p></div>${vExplain(a.id)}
  <div class="card"><h3>🧩 My plan (break it down your way)</h3>
   ${pl.list.map((st,i)=>`<div class="row"><input type="checkbox" ${st.done?'checked':''} onchange="stepDone('${id}',${i},this.checked)"><span class="grow ${st.done?'dn':''}">${esc(st.t)}</span><input type="date" class="dsm" value="${st.day||''}" onchange="stepDay('${id}',${i},this.value)"></div>`).join('')}
   <div class="row"><input id="newstep" placeholder="Add your own step"><button class="btn s sm" onclick="addStep('${id}')">Add</button></div>
   <p class="sm mut">Pick a day for each step. They show up under \u201CDue soon\u201D when the day arrives.</p></div>
  <div class="card"><h3>📏 Rubric (${tot} pts)</h3>${rub.map(r=>`<div class="row"><span class="grow">${esc(r[0])}</span><b>${r[1]}</b></div>`).join('')}</div>
  <div class="card"><h3>✍️ Your work</h3>
   <textarea id="work" rows="9" placeholder="Type your work here (or paste it) \u2026" oninput="liveCheck('${id}')">${esc(s?.text||'')}</textarea>
   <input id="wlink" placeholder="Optional: link to a Google Doc / photo / file" value="${esc(s?.link||'')}">
   <div id="check" class="check"></div>
   <button class="btn g" onclick="submitWork('${id}')">${s?'Resubmit':'Submit'}</button>
   ${s?`<span class="sm mut">Submitted ${new Date(s.at).toLocaleString()}${lateDays(a,s)?` · ${lateDays(a,s)} day(s) late`:''}</span>`:''}</div>
  ${g?vGradeCard(a,g,s):''}`}
function liveCheck(id){const a=allAsg().find(x=>x.id===id),t=$('#work').value,w=(t.match(/\b\w+\b/g)||[]).length,
  paras=t.split(/\n\s*\n/).filter(x=>x.trim()).length,quotes=(t.match(/[\u201C"][^\u201D"]{8,}[\u201D"]/g)||[]).length,
  sent=t.split(/[.!?]+/).filter(x=>x.trim()).length||1,avg=Math.round(w/sent);
  const min=a.min||0,out=[];
  out.push(`${w>=min?'✅':'⬜'} Words: ${w}/${min}`);
  if(['essay','compare','journal'].includes(a.rub)){out.push(`${quotes?'✅':'⬜'} Quotes: ${quotes}${a.rub==='essay'?' (aim for 4)':''}`);out.push(`${paras>=(a.rub==='essay'?4:1)?'✅':'⬜'} Paragraphs: ${paras}`)}
  out.push(`${avg>=10&&avg<=24?'✅':'⚠️'} Avg sentence length: ${avg} words${avg>24?' (try shorter sentences)':avg<10?' (add detail)':''}`);
  if(/\b(very|really|stuff|things|a lot)\b/i.test(t))out.push('⚠️ Swap vague words (very, really, stuff, things, a lot) for specific ones');
  if(/\bi think\b/i.test(t))out.push('⚠️ Cut \u201CI think\u201D; state your idea with confidence');
  $('#check').innerHTML='<b>Instant self-check</b><br>'+out.join('<br>')}
function stepPlan(id){const a=allAsg().find(x=>x.id===id),k=me+'/steps:'+id;return S.sub[k]=S.sub[k]||{list:a.steps.map(t=>({t,day:'',done:false}))}}
function stepDone(id,i,v){stepPlan(id).list[i].done=v;save();render()}
function stepDay(id,i,v){stepPlan(id).list[i].day=v;save()}
function addStep(id){const t=$('#newstep').value.trim();if(!t)return;stepPlan(id).list.push({t,day:'',done:false});save();render()}
function submitWork(id){const a=allAsg().find(x=>x.id===id),t=$('#work').value.trim(),l=safeUrl($('#wlink').value.trim());
  if(!t&&!l)return toast('Add your work or a link first');
  S.sub[me+'/'+id]={text:t,link:l,at:new Date().toISOString()};save();toast('Submitted ✅');render()}
function vGradeCard(a,g,s){const rub=RUB[a.rub]||RUB.gen,raw=g.scores.reduce((x,y)=>x+y,0),tot=rub.reduce((x,r)=>x+r[1],0),ld=lateDays(a,s),pen=Math.min(100,ld*10),final=Math.round(raw*(1-pen/100));
  return`<div class="card good"><h3>🌟 Feedback: ${final}/${tot} (${Math.round(final/tot*100)}%)</h3>${rub.map((r,i)=>`<div class="row"><span class="grow">${esc(r[0])}</span><b>${g.scores[i]}/${r[1]}</b></div>`).join('')}
  ${pen?`<p class="sm">Late penalty: −${pen}%</p>`:''}<p>${esc(g.comment||'')}</p></div>`}

// ---------- quizzes (instant) ----------
function vQuiz(a){const q=QUIZ[a.quiz],s=subOf(me,a.id);
  return`<h1>${COURSES[a.course].e} ${esc(q.name)}</h1><p class="mut sm">Instant results and explanations. You may retake it.</p>
  ${vExplain(a.id)}${s?`<div class="card good"><h3>Last score: ${s.score}/${q.qs.length}</h3></div>`:''}
  <div class="card">${q.qs.map((x,i)=>`<div class="qq"><b>${i+1}. ${esc(x[0])}</b>${x[1].map((o,j)=>`<label class="opt"><input type="radio" name="q${i}" value="${j}" ${s&&s.ans?.[i]===j?'checked':''}> ${esc(o)}</label>`).join('')}<div id="fb${i}" class="fb"></div></div>`).join('')}
  <button class="btn g" onclick="gradeQuiz('${a.id}')">Check my answers</button></div>`}
function gradeQuiz(id){const a=allAsg().find(x=>x.id===id),q=QUIZ[a.quiz];let sc=0;const ans=[];
  q.qs.forEach((x,i)=>{const c=document.querySelector(`input[name=q${i}]:checked`),v=c?+c.value:-1;ans.push(v);const ok=v===x[2];if(ok)sc++;
    $('#fb'+i).innerHTML=ok?`<span class="okk">✅ Correct. ${esc(x[3])}</span>`:`<span class="bad">❌ Answer: ${esc(x[1][x[2]])}. ${esc(x[3])}</span>`});
  S.sub[me+'/'+id]={score:sc,ans,at:new Date().toISOString()};save();toast(`Score: ${sc}/${q.qs.length}`)}

// ---------- student: courses / act / career / links ----------
function vCourses(){const mine=Object.keys(COURSES).filter(c=>COURSE_WHO[c].includes(me));
  return`<h1>My courses</h1>`+mine.map(c=>{const o=COURSES[c],l=asgFor(me).filter(a=>a.course===c),dn=l.filter(a=>!['todo','late'].includes(stateOf(me,a))).length;
    return`<div class="card"><h3>${o.e} ${esc(o.name)}</h3><p class="sm mut">${esc(o.std)}</p><div class="bar"><i style="width:${l.length?dn/l.length*100:0}%"></i></div><p class="sm">${dn}/${l.length} assignments done</p>
    <ul class="sm">${(OUTLINES[c]||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`}).join('')}
function vAct(){return`<h1>🎯 ACT: schedule it now</h1>
  <div class="card"><a class="btn g" href="${LINKS.actReg}" target="_blank" rel="noopener">Register on act.org</a> <a class="btn s" href="${LINKS.actDates}" target="_blank" rel="noopener">Dates & fees</a> <a class="btn s" href="${LINKS.actPrep}" target="_blank" rel="noopener">Free prep</a>
  <table><tr><th>Test date</th><th>Register by</th><th>Late fee by</th></tr>${ACT_DATES.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table>
  <p class="sm mut">Deadlines from act.org; double-check there before paying.</p></div>
  <div class="card"><h3>Steps</h3><ol><li>Create an ACT account at act.org (use your legal name as on your ID).</li><li>Pick a date and search \u201CSlidell, LA\u201D for centers. Choose the one closest and quietest.</li><li>Upload a clear photo for your ticket.</li><li>Pay and save the confirmation.</li><li>Tell Mrs. K the date. She will add it to your calendar.</li></ol></div>
  ${me==='ryley'?`<div class="card good"><h3>💛 A calmer test day (Ryley)</h3><p class="sm">ACT tests are held on Saturdays. Sunday or other non-Saturday testing is only offered for a religious conflict, so Sunday isn\u2019t an option for anxiety. These can help instead:</p><ul class="sm"><li>Ask Mrs. K to request <b>accommodations</b> (separate or small-room testing, extended time). A counselor or doctor can support the request. <a href="${LINKS.actAccom}" target="_blank" rel="noopener">ACT accommodations</a></li><li>Choose a smaller school test center, and visit the building beforehand.</li><li>Take a full practice test at home first, timed, so test day feels familiar.</li></ul></div>`:''}
  <div class="card"><h3>Daily practice</h3><p class="sm">Do one mini-quiz each week: ACT English and Math are in <b>This Week</b>.</p></div>`}
function vCareer(){const w=me==='jackson';return`<h1>${w?'🔥 Welding path':'🩺 Ultrasound path'}</h1>
  <div class="card"><ul class="sm">${(w?OUTLINES.weld:OUTLINES.ultra).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
  <div class="card good"><p>${SIM_TEASER[w?'weld':'ultrasound']}</p></div>
  <div class="card"><h3>Checklist</h3>${(w?['Choose a votech school and list its start date','Ask about financial aid & Pell grant','Get OSHA 10 / first aid','Underwater welding: commercial diver school + welding certs (research with Mrs. K)']:['Pick your online institution and application date','List prerequisites (A&P, med term, math)','Ask about clinical placement near Slidell','Shadow a sonographer if possible']).map(x=>`<label class="opt"><input type="checkbox" ${S.sub[me+'/ck:'+x]?'checked':''} onchange="ck('${esc(x).replace(/'/g,'\\\'')}',this.checked)"> ${esc(x)}</label>`).join('')}</div>`}
function ck(x,v){S.sub[me+'/ck:'+x]=v;save()}
function vLinks(){return`<h1>🔗 Links</h1><div class="card"><a class="btn g" href="${LINKS.study}" target="_blank" rel="noopener">Open study.com</a><p class="sm mut">Do your self-paced study.com lessons first, then come back for the extension activities.</p></div>`}

// ---------- parent ----------
const nextSunday=()=>{const d=new Date();d.setDate(d.getDate()+((7-d.getDay())%7));return dkey(d)};
const unfinishedPast=()=>allAsg().filter(a=>a.due<dkey()&&a.who.some(p=>['todo','late'].includes(stateOf(p,a))));
function rollOver(){const l=unfinishedPast(),t=nextSunday();if(!l.length)return toast('Nothing unfinished');
  if(!confirm('Move '+l.length+' unfinished past-due assignment(s) to Sunday '+fdate(t)+' at 11:59 PM?'))return;
  const o=Object.assign({},S.dueOv);l.forEach(a=>o[a.id]=t);S.dueOv=o;save();toast('Moved '+l.length+' to '+fdate(t));render()}
function vOverview(){const un=unfinishedPast().length;return`<h1>Progress</h1>${un?`<div class="card"><h3>Unfinished past-due work</h3><p class="sm">${un} assignment(s) are past due and not turned in.</p><button class="btn g" onclick="rollOver()">Move them all to Sunday ${fdate(nextSunday())}</button></div>`:''}`+STUDENTS.map(p=>{const l=asgFor(p),done=l.filter(a=>!['todo','late'].includes(stateOf(p,a))).length,late=l.filter(a=>stateOf(p,a)==='late').length,sub=l.filter(a=>stateOf(p,a)==='submitted').length;
  const gr=l.map(a=>{const g=gradeOf(p,a.id);if(!g)return null;const t=(RUB[a.rub]||RUB.gen).reduce((x,r)=>x+r[1],0);return g.scores.reduce((x,y)=>x+y,0)/t}).filter(x=>x!==null);
  const qs=l.filter(a=>a.quiz&&subOf(p,a.id)).map(a=>subOf(p,a.id).score/QUIZ[a.quiz].qs.length),all=gr.concat(qs);
  return`<div class="card"><h3>${person(p).e} ${person(p).name}</h3>${simLine(p)}<div class="bar"><i style="width:${l.length?done/l.length*100:0}%"></i></div><p class="sm">${done}/${l.length} done · ${sub} awaiting grading · ${late} past due · average ${all.length?Math.round(all.reduce((x,y)=>x+y,0)/all.length*100)+'%':'n/a'}</p>
  ${l.map(a=>`<div class="row click" onclick="reviewOpen('${p}','${a.id}')"><span class="grow">${COURSES[a.course].e} ${esc(a.title)} <span class="sm mut">due ${fdate(a.due)}</span></span>${chip(stateOf(p,a))}</div>`).join('')}</div>`}).join('')}
function reviewOpen(p,id){const a=allAsg().find(x=>x.id===id);if(a.quiz){const s=subOf(p,id);return toast(s?`Quiz ${s.score}/${QUIZ[a.quiz].qs.length}`:'Not taken yet')}tab='grade';sel=p+'|'+id;render()}
function vGrade(){
  if(sel&&sel.includes('|')){const[p,id]=sel.split('|'),a=allAsg().find(x=>x.id===id),s=subOf(p,id),g=gradeOf(p,id)||{scores:[],comment:''},rub=RUB[a.rub]||RUB.gen;
    return`<button class="btn s sm" onclick="sel=null;render()">← Back</button><h1>${esc(person(p).name)}: ${esc(a.title)}</h1>
    <div class="card"><p class="sm mut">${s?'Submitted '+new Date(s.at).toLocaleString()+(lateDays(a,s)?` · ${lateDays(a,s)} day(s) late (−${lateDays(a,s)*10}%)`:''):'Nothing submitted yet'}</p><div class="work">${esc(s?.text||'')}</div>${s?.link?`<a href="${esc(s.link)}" target="_blank" rel="noopener">Open linked file</a>`:''}</div>
    <div class="card"><h3>Rubric</h3>${rub.map((r,i)=>`<div class="row"><span class="grow">${esc(r[0])}</span><input type="number" id="sc${i}" min="0" max="${r[1]}" value="${g.scores[i]??''}" style="width:70px"> / ${r[1]}</div>`).join('')}
    <h4>Quick feedback</h4><div>${BANK.strong.concat(BANK.grow).map(t=>`<button class="btn s sm" onclick="addC(this)" data-t="${esc(t)}">${esc(t)}</button>`).join(' ')}</div>
    <textarea id="gc" rows="4" placeholder="Comment (student sees this instantly)">${esc(g.comment)}</textarea>
    <button class="btn g" onclick="saveGrade('${p}','${id}')">Save & send feedback</button></div>`}
  const q=[];STUDENTS.forEach(p=>asgFor(p).forEach(a=>{if(!a.quiz&&stateOf(p,a)==='submitted')q.push([p,a])}));
  return`<h1>To grade (${q.length})</h1><div class="card">${q.map(([p,a])=>`<div class="row click" onclick="sel='${p}|${a.id}';render()"><span class="grow">${person(p).e} ${esc(a.title)}</span><span class="sm mut">${person(p).name}</span></div>`).join('')||'<p class="mut">Nothing waiting.</p>'}</div>`}
function addC(b){const t=$('#gc');t.value=(t.value?t.value+' ':'')+b.dataset.t}
function saveGrade(p,id){const a=allAsg().find(x=>x.id===id),rub=RUB[a.rub]||RUB.gen;
  const scores=rub.map((r,i)=>Math.max(0,Math.min(r[1],+($('#sc'+i).value||0))));
  S.grade[p+'/'+id]={scores,comment:$('#gc').value,at:new Date().toISOString()};save();toast('Feedback saved');sel=null;render()}
function vReview(id){const a=allAsg().find(x=>x.id===id),x=EXPLAIN[id]||{},n=S.notes[id]||{},rub=RUB[a.rub]||RUB.gen;
  return`<button class="btn s sm" onclick="sel=null;render()">← All assignments</button><h1>${COURSES[a.course].e} ${esc(a.title)}</h1>
  <p class="mut sm">${a.who.map(w=>person(w).name).join(' & ')} · due ${fdate(a.due)} · ${esc(a.std||'')}</p>
  <div class="card"><h3>Instructions students see (edit to fit)</h3><textarea id="rdesc" rows="5">${esc(a.desc)}</textarea></div>
  <div class="card good"><h3>💡 My suggested explanation</h3><p><b>Why it matters:</b> ${esc(x.why||'')}</p><p><b>How to do it:</b> ${esc(x.how||'')}</p><p><b>Tip:</b> ${esc(x.tip||'')}</p><p class="sm mut">Students see this automatically.</p></div>
  <div class="card"><h3>📝 Your notes to students</h3><textarea id="rextra" rows="5" placeholder="Add your own explanation, examples, or expectations\u2026">${esc(n.extra||'')}</textarea></div>
  ${a.quiz?'':`<div class="card"><h3>Rubric (${rub.reduce((s,r)=>s+r[1],0)} pts)</h3>${rub.map(r=>`<div class="row"><span class="grow">${esc(r[0])}</span><b>${r[1]}</b></div>`).join('')}</div>`}
  <button class="btn g" onclick="saveNote('${id}')">Save</button> <button class="btn s" onclick="resetNote('${id}')">Restore original</button>`}
function saveNote(id){const a=ASG.concat(S.custom).find(x=>x.id===id),d=$('#rdesc').value.trim();
  S.notes[id]={desc:d&&d!==a.desc?d:'',extra:$('#rextra').value.trim()};save();toast('Saved. Students see it now');sel=null;render()}
function resetNote(id){delete S.notes[id];save();sel=null;render()}
function vAssign(){if(sel&&sel.startsWith('r:'))return vReview(sel.slice(2));
  return`<h1>Review & edit assignments</h1><div class="card">${allAsg().sort((a,b)=>a.due.localeCompare(b.due)).map(a=>`<div class="row click" onclick="sel='r:${a.id}';render()"><span class="e">${COURSES[a.course].e}</span><span class="grow"><b>${esc(a.title)}</b><div class="sm mut">${a.who.map(w=>person(w).name).join(' & ')} · due ${fdate(a.due)}${S.notes[a.id]?' · ✏️ edited':''}</div></span>›</div>`).join('')}</div>
  <h1>Post an assignment</h1><div class="card">
  <input id="at" placeholder="Title"><select id="ac">${Object.entries(COURSES).map(([k,c])=>`<option value="${k}">${c.name}</option>`).join('')}</select>
  <input id="ad" type="date" value="${addDays(dkey(),(7-new Date().getDay())%7||7)}">
  <label class="opt"><input type="checkbox" id="aj" checked> Jaxson</label><label class="opt"><input type="checkbox" id="ar" checked> Ryley</label>
  <select id="arub"><option value="journal">Journal rubric</option><option value="essay">Essay rubric</option><option value="creative">Creative rubric</option><option value="econ">Economics rubric</option><option value="gen">General rubric</option></select>
  <textarea id="adesc" rows="4" placeholder="Instructions / extension activity"></textarea><textarea id="asteps" rows="4" placeholder="Suggested steps, one per line"></textarea>
  <input id="alink" placeholder="Optional study.com lesson link">
  <button class="btn g" onclick="postAsg()">Post</button></div>
  <div class="card"><h3>Posted by you</h3>${S.custom.map(a=>`<div class="row"><span class="grow">${esc(a.title)} · ${fdate(a.due)}</span><button class="btn r sm" onclick="delAsg('${a.id}')">Delete</button></div>`).join('')||'<p class="mut">None yet</p>'}</div>`}
function postAsg(){const t=$('#at').value.trim();if(!t)return toast('Title?');const who=[];if($('#aj').checked)who.push('jackson');if($('#ar').checked)who.push('ryley');if(!who.length)return toast('Pick a student');
  const l=safeUrl($('#alink').value.trim());
  S.custom.push({id:'c'+Date.now(),course:$('#ac').value,title:t,due:sundayOnOrAfter($('#ad').value||dkey()),who,rub:$('#arub').value,min:50,desc:$('#adesc').value+(l?`\nLesson: ${l}`:''),steps:$('#asteps').value.split('\n').map(x=>x.trim()).filter(Boolean),std:''});save();toast('Posted');render()}
function delAsg(id){S.custom=S.custom.filter(a=>a.id!==id);save();render()}

// ---------- hours & invoices ----------
const RATE={direct:30,admin:40},JFLAT=200;
function vHours(){const wk=weekStart(),hs=S.private.hours;
  return`<h1>Log hours</h1><div class="card"><div class="row"><input type="date" id="hd" value="${dkey()}"><select id="hs"><option value="ryley">Ryley</option><option value="jackson">Jaxson</option></select></div>
  <div class="row"><select id="ht"><option value="direct">Direct teaching ($30/hr)</option><option value="admin">Curriculum / admin / records ($40/hr)</option></select><input type="number" id="hh" step="0.25" min="0" placeholder="Hours" style="width:90px"></div>
  <input id="hn" placeholder="Note (what you did)"><button class="btn g" onclick="addHrs()">Add</button></div>
  <div class="card"><h3>Recent</h3>${hs.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,25).map(h=>`<div class="row"><span class="grow">${fdate(h.date)} · ${person(h.who).name} · ${h.type==='direct'?'Direct':'Admin'} · ${h.hrs}h <span class="sm mut">${esc(h.note||'')}</span></span><button class="btn r sm" onclick="delHrs('${h.id}')">✕</button></div>`).join('')||'<p class="mut">No entries</p>'}</div>`}
function addHrs(){const h=+$('#hh').value;if(!h)return toast('Enter hours');S.private.hours.push({id:'h'+Date.now(),date:$('#hd').value,who:$('#hs').value,type:$('#ht').value,hrs:h,note:$('#hn').value});save();toast('Logged');render()}
function delHrs(id){S.private.hours=S.private.hours.filter(h=>h.id!==id);save();render()}
let invFrom=weekStart(),invTo=addDays(weekStart(),6),invWho='ryley';
const invKey=()=>`${invWho}|${invFrom}|${invTo}`,invEntry=()=>(S.private.inv=S.private.inv||{})[invKey()]||{};
function invAuto(){const l=asgFor(invWho).filter(a=>(a.due>=invFrom&&a.due<=invTo)||(a.issued&&a.issued>=invFrom&&a.issued<=invTo));
  const by={};l.forEach(a=>{(by[a.course]=by[a.course]||[]).push(a)});
  return Object.keys(by).map(c=>`${COURSES[c].name}: `+by[c].map(a=>{const n=(typeof LESSON!=='undefined'&&LESSON[a.id]&&LESSON[a.id].t)||'';return a.title+(n&&n!==a.title?` (${n})`:'')}).join('; ')).join('\n')}
function invData(){const hs=S.private.hours.filter(h=>h.who===invWho&&h.date>=invFrom&&h.date<=invTo),e=invEntry(),
  ld=hs.filter(h=>h.type==='direct').reduce((a,h)=>a+h.hrs,0),lad=hs.filter(h=>h.type==='admin').reduce((a,h)=>a+h.hrs,0);
  const items=e.items||[],ih=items.reduce((s,i)=>s+(+i.h||0),0),d=e.d!=null?+e.d:ld,ad=items.length?ih:(e.ad!=null?+e.ad:lad),flat=invWho==='jackson',sum=e.sum!=null?e.sum:invAuto();
  return{d,ad,items,flat,sum,total:flat?JFLAT:d*RATE.direct+ad*RATE.admin}}
function invSet(f,v){const k=invKey(),all=(S.private.inv=S.private.inv||{});all[k]=Object.assign({},all[k]);
  if(f==='sum')all[k].sum=v;else all[k][f]=v===''?null:+v;S.private.inv=Object.assign({},all);save();render()}
const INV_SUGG={curr:['Planned and wrote weekly lesson plans','Selected and prepared course materials','Created quizzes, rubrics and answer keys','Adapted curriculum to student pace and interests','Aligned coursework with LA graduation and college-prep standards','Researched and prepared supplemental resources','Built the lesson schedule and assignment calendar'],admin:['Graded assignments and entered scores','Wrote feedback on student work','Recorded attendance and progress','Updated the transcript and grade records','Maintained portfolio and work samples','Parent communication and progress update','ACT / college application planning support','Organized records for the homeschool file']};
function invAddItem(){const t=$('#ait').value,s=$('#ais').value,h=+$('#aih').value;if(!s||!h)return toast('Pick a duty and enter hours');
  const k=invKey(),all=(S.private.inv=S.private.inv||{});all[k]=Object.assign({},all[k]);all[k].items=(all[k].items||[]).concat([{t,s,h}]);S.private.inv=Object.assign({},all);save();render()}
function invDelItem(i){const k=invKey(),all=(S.private.inv=S.private.inv||{});all[k]=Object.assign({},all[k]);all[k].items=(all[k].items||[]).filter((_,j)=>j!==i);S.private.inv=Object.assign({},all);save();render()}
function invPick(){const t=$('#ait').value;$('#ais').innerHTML='<option value="">Choose a suggested duty…</option>'+INV_SUGG[t].map(x=>`<option>${esc(x)}</option>`).join('')}
function invTouch(){const k=invKey(),all=(S.private.inv=S.private.inv||{});if(!all[k]){all[k]={};S.private.inv=Object.assign({},all);save()}}
function invList(){const all=S.private.inv||{},keep=[invWho,invFrom,invTo];
  const rows=Object.keys(all).map(k=>{const [w,f,t]=k.split('|');invWho=w;invFrom=f;invTo=t;let tot=0;try{tot=invData().total}catch(e){}return{k,w,f,t,tot}});
  [invWho,invFrom,invTo]=keep;return rows.sort((a,b)=>b.t.localeCompare(a.t))}
function invOpen(k){const [w,f,t]=k.split('|');invWho=w;invFrom=f;invTo=t;render();scrollTo(0,0)}
function invDel(k){if(!confirm('Delete this saved invoice?'))return;const all=Object.assign({},S.private.inv);delete all[k];S.private.inv=all;save();render()}
function invNew(){const other=invWho==='ryley'?'jackson':'ryley';invWho=other;invTouch();render();toast('New invoice for '+person(other).name)}
function invDates(f,t){if(f&&t&&f<=t){invFrom=f;invTo=t}else toast('Check the dates');render()}
function invShift(n){invFrom=addDays(invFrom,n);invTo=addDays(invTo,n);render()}
function invReset(){const k=invKey(),all=S.private.inv=S.private.inv||{};delete all[k];S.private.inv=Object.assign({},all);save();render()}
function vInvoice(){const pr=S.private.profile,x=invData(),bill=Object.assign({},invWho==='ryley'?{billTo:'Ryan Audibert'}:{},pr[invWho]),num='KA-'+invTo.replace(/-/g,'')+'-'+(invWho==='ryley'?'R':'J'),rng=`${fdate(invFrom)} – ${fdate(invTo)}`;
  return`<div class="noprint"><h1>Invoice</h1><div class="row"><select onchange="invWho=this.value;render()"><option value="ryley" ${invWho==='ryley'?'selected':''}>Ryley (billed to ${esc(pr.ryley?.billTo||'Ryan Audibert')})</option><option value="jackson" ${invWho==='jackson'?'selected':''}>Jaxson (flat $${JFLAT})</option></select></div>
  <div class="card"><h3>Saved invoices</h3>${invList().map(r=>`<div class="row"><span class="grow sm"><b>${esc(person(r.w).name)}</b> · ${fdate(r.f)} – ${fdate(r.t)} · $${r.tot.toFixed(2)}${r.k===invKey()?' ✓ open':''}</span><button class="btn s sm" onclick="invOpen('${r.k}')">Open</button><button class="btn r sm" onclick="invDel('${r.k}')">✕</button></div>`).join('')||'<p class="sm mut">Nothing saved yet.</p>'}<button class="btn g sm" onclick="invNew()">➕ New invoice for ${invWho==='ryley'?'Jaxson':'Ryley'}</button><p class="sm mut">Everything you enter saves automatically.</p></div>
  <div class="card"><h3>Date range</h3><div class="row"><button class="btn s sm" onclick="invShift(-7)">◀ 1 wk</button><label class="sm">From <input type="date" id="if" value="${invFrom}" onchange="invDates(this.value,$('#it').value)"></label><label class="sm">To <input type="date" id="it" value="${invTo}" onchange="invDates($('#if').value,this.value)"></label><button class="btn s sm" onclick="invShift(7)">1 wk ▶</button></div></div>
  <div class="card"><h3>Hours</h3><div class="row"><label class="sm">Teaching hours <input type="number" step="0.25" min="0" value="${x.d}" onchange="invSet('d',this.value)"></label><label class="sm">Admin / curriculum hours <input type="number" step="0.25" min="0" value="${x.ad}" ${x.items.length?'disabled':''} onchange="invSet('ad',this.value)"></label></div>
  <p class="sm mut">Pre-filled from the hours you logged; type over them to change. ${x.flat?'Jaxson is billed a flat weekly rate.':''}</p></div>
  <div class="card"><h3>Curriculum &amp; administrative duties</h3><div class="row"><select id="ait" onchange="invPick()"><option value="curr">Curriculum</option><option value="admin">Administrative</option></select><select id="ais"><option value="">Choose a suggested duty…</option>${INV_SUGG.curr.map(s=>`<option>${esc(s)}</option>`).join('')}</select></div><div class="row"><input id="aic" placeholder="or type your own" oninput="$('#ais').innerHTML='<option>'+this.value.replace(/</g,'')+'</option>'" style="flex:1"><input type="number" id="aih" step="0.25" min="0" placeholder="hrs" style="width:5em"><button class="btn s sm" onclick="invAddItem()">+ Add</button></div>
  ${x.items.map((i,n)=>`<p class="sm">${i.t==='curr'?'Curriculum':'Admin'}: ${esc(i.s)} — ${i.h} h <button class="btn s sm" onclick="invDelItem(${n})">✕</button></p>`).join('')}<p class="sm mut">${x.items.length?'Admin hours now equal the total of these duties.':'Add duties and their hours; they are itemized on the invoice and set the admin hours.'}</p></div>
  <div class="card"><h3>Summary of material taught</h3><textarea rows="7" onchange="invSet('sum',this.value)">${esc(x.sum)}</textarea><p class="sm mut">Filled in automatically from the assignments for this date range. Edit it freely.</p><button class="btn s sm" onclick="invReset()">Reset hours and summary</button></div>
  <button class="btn g" onclick="invTouch();window.print()">⬇️ Download PDF / print</button>
  ${bill.phone?`<a class="btn s" href="sms:${esc(bill.phone)}&body=${encodeURIComponent(`Invoice ${num} for ${person(invWho).name}, ${rng}: $${x.total.toFixed(2)}. K\u2019s Academy of Excellence.`)}">💬 Text it</a>`:'<p class="sm mut">Add a phone number in Settings to enable Text.</p>'}
  <p class="sm mut">In the print window choose “Save as PDF”, then share the file.</p></div>
  <div class="invoice"><div class="inv-head"><div><div class="inv-brand">K\u2019s Academy of Excellence</div><div class="inv-tag">Personalized Education &middot; Louisiana</div><div class="inv-sub">Jeanne Koniditsiotis, LA Certified Educator<br>Slidell, Louisiana</div></div><div class="inv-title">INVOICE<span>${num}</span></div></div>
  <div class="inv-meta"><div><label>Bill to</label><b>${esc(bill.billTo||'')}</b><br>${esc(bill.addr||'')}</div><div><label>Student</label><b>${esc(person(invWho).name)}</b></div><div><label>Service period</label><b>${rng}</b></div><div><label>Invoice date</label><b>${fdate(dkey())}</b></div></div>
  <h3>Summary of material taught</h3><p style="white-space:pre-wrap">${esc(x.sum)||'Instruction in core coursework.'}</p>
  ${x.items.length?`<h3>Curriculum & administrative duties</h3><table><tr><th>Duty</th><th>Hours</th></tr>${x.items.map(i=>`<tr><td>${i.t==='curr'?'Curriculum':'Admin'}: ${esc(i.s)}</td><td>${i.h}</td></tr>`).join('')}</table>`:''}<table><tr><th>Service</th><th>Hours</th>${x.flat?'':'<th>Rate</th>'}</tr><tr><td>Direct teaching</td><td>${x.d}</td>${x.flat?'':'<td>$'+RATE.direct+'/hr</td>'}</tr><tr><td>Curriculum / administrative</td><td>${x.ad}</td>${x.flat?'':'<td>$'+RATE.admin+'/hr</td>'}</tr></table>
  ${x.flat?'':`<p>Direct teaching: ${x.d} h × $${RATE.direct} = $${(x.d*RATE.direct).toFixed(2)}<br>Curriculum/admin: ${x.ad} h × $${RATE.admin} = $${(x.ad*RATE.admin).toFixed(2)}</p>`}
  <div class="inv-total"><span>Total due</span><b>$${x.total.toFixed(2)}</b></div><div class="inv-foot">Thank you for trusting K\u2019s Academy of Excellence with your student\u2019s education.</div></div>`}
// ---------- parent-only check-in ----------
const PROMPTS=['What was the best part of your week?','What felt hardest, and what helped?','How are you sleeping and eating?','What are you looking forward to?','Is anything making school feel heavy right now?'];
function vCheckin(){const c=S.private.checkins;
  return`<h1>💬 Weekly check-in <span class="chip c-sub">private to you</span></h1><div class="card"><select id="cp"><option value="ryley">Ryley</option><option value="jackson">Jaxson</option></select><input type="date" id="cd" value="${dkey()}">
  ${[['mood','Mood'],['stress','Stress'],['sleep','Sleep quality']].map(([k,l])=>`<div class="row"><span class="grow">${l} (1 low \u2013 5 high)</span><select id="c_${k}">${[1,2,3,4,5].map(n=>`<option ${n===3?'selected':''}>${n}</option>`).join('')}</select></div>`).join('')}
  <p class="sm mut">Try asking: ${PROMPTS.map(esc).join(' · ')}</p><textarea id="cn" rows="4" placeholder="What they shared, what you noticed, next step\u2026"></textarea><button class="btn g" onclick="addCheck()">Save</button>
  <p class="sm mut">This is a wellness log for you, not a clinical record. If Ryley\u2019s anxiety is affecting daily life, a licensed counselor can help; the ACT accommodations request also needs one.</p></div>
  <div class="card"><h3>History</h3>${c.slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).map(x=>`<div class="row"><span class="grow"><b>${person(x.who).name}</b> ${fdate(x.date)} · mood ${x.mood} · stress ${x.stress} · sleep ${x.sleep}<div class="sm">${esc(x.note)}</div></span><button class="btn r sm" onclick="delCheck('${x.id}')">✕</button></div>`).join('')||'<p class="mut">No entries</p>'}</div>`}
function addCheck(){S.private.checkins.push({id:'k'+Date.now(),who:$('#cp').value,date:$('#cd').value,mood:+$('#c_mood').value,stress:+$('#c_stress').value,sleep:+$('#c_sleep').value,note:$('#cn').value});save();toast('Saved');render()}
function delCheck(id){S.private.checkins=S.private.checkins.filter(x=>x.id!==id);save();render()}
function vSettings(){const p=S.private.profile;
  return`<h1>Settings</h1>${['ryley','jackson'].map(k=>{const b=p[k]||{};return`<div class="card"><h3>${person(k).name} invoice details</h3><input id="bt_${k}" placeholder="Bill to name" value="${esc(b.billTo||(k==='ryley'?'Ryan Audibert':''))}"><textarea id="ba_${k}" rows="2" placeholder="Address">${esc(b.addr||'')}</textarea><input id="bp_${k}" placeholder="Phone (for Text)" value="${esc(b.phone||'')}"></div>`}).join('')}
  <button class="btn g" onclick="saveProfile()">Save</button><p class="sm mut">Addresses and phone numbers stay in the private database and are never in the app code.</p>
  ${vApprove()}<div class="card"><h3>Reset a PIN</h3>${PEOPLE.map(x=>`<button class="btn s sm" onclick="resetPin('${x.id}')">${x.name}</button>`).join(' ')}</div>`}
function saveProfile(){['ryley','jackson'].forEach(k=>S.private.profile[k]={billTo:$('#bt_'+k).value,addr:$('#ba_'+k).value,phone:$('#bp_'+k).value});save();toast('Saved')}
function resetPin(id){delete pins[id];localStorage.setItem('kae_pins',JSON.stringify(pins));toast('PIN reset')}

if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
render();







