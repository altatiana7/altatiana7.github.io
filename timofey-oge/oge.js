"use strict";
/* ОГЭ practice: задания из открытого банка ФИПИ (материалы Татьяны). Проверка по ключам, прогресс в localStorage. */
function hasTeacherCode(){if(typeof TIMOFEY_CONFIG!=="undefined"&&TIMOFEY_CONFIG.hasTeacherCode)return TIMOFEY_CONFIG.hasTeacherCode();try{return Boolean(localStorage.getItem("arina-teacher-code"));}catch(e){return false;}}
const TEACHER=/[?&]teacher=1\b/.test(location.search)&&hasTeacherCode(); // режим учителя: ничего не отправляется, свой прогресс
const FROM_HW=/[?&]from=hw\b/.test(location.search);
const SPEAKING_ONLY=new URLSearchParams(location.search).get("section")==="speaking";
const KEY=TEACHER?"timofey-oge.teacher.v1":"timofey-oge.v2";
let S={res:{},audio:[]};
let storageOK=true;
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&s.res&&typeof s.res==="object")S=Object.assign(S,s);}catch(e){storageOK=false;}

const $=id=>document.getElementById(id), main=$("main"), nav=$("nav");
let tick=null, speakToken=0, media=null, stream=null, chunks=[], recordURL=null, view={page:null,item:null};
const RING=2*Math.PI*46;

function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function button(text,fn,cls){const b=el("button","btn"+(cls?" "+cls:""),text);b.type="button";b.onclick=fn;return b;}
function toast(s){const t=$("toast");t.textContent=s;t.classList.remove("hidden");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.add("hidden"),6000);}
function stopAll(){speakToken++;if(window.speechSynthesis)speechSynthesis.cancel();clearInterval(tick);tick=null;}

/* ---------- сборник 2026: открыта только устная часть (тексты загружены); бланки без текстов убраны ---------- */
const TF3=["True","False","Not stated"];
const BOOK_OPEN=3; // сколько вариантов сборника открыто Тимофею (всего 20)
function BK(){
  return Object.keys(BOOK).map(Number).filter(n=>n<=BOOK_OPEN&&typeof ORAL!=="undefined"&&ORAL[n]).sort((a,b)=>a-b).map(n=>({n,title:"Variant "+n}));
}
const BKG="Book 2026";

/* ---------- pages ---------- */
const PAGES=[
  {id:"bks",grp:BKG,label:"Speaking",data:BK(),kind:"bks"},
  {id:"tf",grp:"Reading",label:"True/False/NS",data:OGE.TF,kind:"tf"},
  {id:"mt",grp:"Reading",label:"Matching",data:OGE.MATCH,kind:"mt"},
  {id:"gr",grp:"Grammar",label:"Tasks 20–28",data:OGE.GR,kind:"gap"},
  {id:"wf",grp:"Word formation",label:"Tasks 29–34",data:OGE.WF,kind:"gap"},
  {id:"s1",grp:"Speaking",label:"1 · Reading aloud",data:OGE.SP1,kind:"s1"},
  {id:"s2",grp:"Speaking",label:"2 · Interview",data:OGE.SP2,kind:"s2"},
  {id:"s3",grp:"Speaking",label:"3 · Talk",data:OGE.SP3,kind:"s3"},
  {id:"wr",grp:"Writing",label:"Email (35)",data:OGE.WR,kind:"wr"}
].filter(p=>!SPEAKING_ONLY||p.grp==="Speaking");
const INSTR={
  bks:"Speaking: 1 — read aloud, 2 — interview (listen to a question, 40 seconds to answer), 3 — talk. You can record your answer.",
  tf:"Read the text. For each statement choose True, False or Not stated (the text does not say).",
  mt:"Match texts A–F with questions 1–7. There is one extra question.",
  gr:"Put the word on the right into the correct form. Type the full answer, e.g. was snowing.",
  wf:"Form a word from the word on the right so that it fits the gap.",
  s1:"Read the text silently for 1.5 minutes, then read it aloud. You can record yourself.",
  s2:"Listen to the question and answer aloud in 40 seconds. Flip the card to see the question and a sample answer.",
  wr:"Read your friend's email and write a reply: 100–120 words, answer all 3 questions. The template is on the right. Send your email to Tatyana.",
  s3:"Prepare for 1.5 minutes, then speak for up to 2 minutes using the plan. Look at the sample after your answer."
};
const ALIAS={"сборник 2026":"bks","book 2026":"bks",book:"bks",reading:"tf",grammar:"gr","word formation":"wf",vocabulary:"wf",speaking:"s2",writing:"wr"};
const byId=id=>PAGES.find(p=>p.id===id);
/* В разделах-тренажёрах ученик видит по два примера; остальные задания выданы как домашка по датам (../timofey-oge-homework/) и открываются по прямой ссылке #id/n. */
const PRACTICE_N=2;
const practice=p=>TEACHER?p.data:p.data.filter(it=>it.n<=PRACTICE_N);
const rk=(p,it)=>p.id+":"+it.n;
const rec=(p,it)=>S.res[rk(p,it)]||(S.res[rk(p,it)]={a:[]});
function size(p,it){return p.kind==="bk"?it.slots.length:p.kind==="tf"?it.stmts.length:p.kind==="mt"?it.texts.length:p.kind==="gap"?it.items.length:p.kind==="s2"?it.qa.length:1;}
const nz=s=>String(s).toLowerCase().replace(/[’`]/g,"'").replace(/\bcan't\b/g,"cannot").replace(/\bwon't\b/g,"will not")
  .replace(/n't\b/g," not").replace(/'m\b/g," am").replace(/'re\b/g," are").replace(/'ve\b/g," have").replace(/'ll\b/g," will").replace(/[^a-z]/g,"");
function okAt(p,it,i,v){
  if(v==null||v==="")return false;
  if(p.kind==="bk"){const s=it.slots[i];return s.num||s.tf?String(v).trim()===s.k[0]:s.k.some(k=>nz(k)===nz(v));}
  if(p.kind==="tf")return v===it.key[i];
  if(p.kind==="mt")return v===it.key[i];
  return it.items[i].k.some(k=>nz(k)===nz(v));
}
function isStepper(p){return p.kind==="bk"||p.kind==="tf"||p.kind==="mt"||p.kind==="gap";}
function answered(p,it){const r=S.res[rk(p,it)];return r?r.a.filter(v=>v!=null&&v!=="").length:0;}
function itemDone(p,it){
  if(isStepper(p))return answered(p,it)>=size(p,it);
  const r=S.res[rk(p,it)];if(!r)return false;
  if(p.kind==="s2")return (r.a||[]).filter(Boolean).length>=size(p,it);
  return !!r.done;
}
function itemScore(p,it){const r=S.res[rk(p,it)];if(!r)return 0;let n=0;for(let i=0;i<size(p,it);i++)if(okAt(p,it,i,r.a[i]))n++;return n;}
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(S));storageOK=true;}catch(e){storageOK=false;}
  prog();
  sendDone();
}
/* ---------- автоотправка учителю (та же база, что у сайта Арины) ---------- */
const DB_URL=(typeof TIMOFEY_CONFIG!=="undefined"&&TIMOFEY_CONFIG.supabaseUrl)||"",DB_KEY=(typeof TIMOFEY_CONFIG!=="undefined"&&TIMOFEY_CONFIG.supabaseAnonKey)||"";
function detailsOf(p,it){
  const r=S.res[rk(p,it)]||{a:[]};
  return Array.from({length:size(p,it)},(_,i)=>{
    const v=r.a[i];
    if(p.kind==="bk"){const s=it.slots[i],sh=x=>s.tf&&TF3[x-1]?x+" ("+TF3[x-1]+")":String(x);
      return {question:"Вариант "+it.n+" · "+s.lab,chosen:v==null||v==="-"?"":sh(v),correct:s.k.map(sh).join(" / "),is_correct:okAt(p,it,i,v)};}
    if(p.kind==="tf")return {question:(13+i)+". "+it.stmts[i],chosen:v?TFN[v-1]:"",correct:TFN[it.key[i]-1],is_correct:v===it.key[i]};
    if(p.kind==="mt")return {question:"Text "+"ABCDEF"[i],chosen:v==null?"":String(v),correct:String(it.key[i]),is_correct:v===it.key[i]};
    return {question:(i+1)+". ["+it.items[i].w+"]",chosen:v||"",correct:it.items[i].d,is_correct:okAt(p,it,i,v)};
  });
}
function sendOne(p,it){
  const det=detailsOf(p,it),score=det.filter(d=>d.is_correct).length;
  const sig=score+"|"+det.map(d=>d.chosen).join("~");
  return fetch(DB_URL+"/rest/v1/rpc/submit_arina_homework",{method:"POST",
    headers:{apikey:DB_KEY,Authorization:"Bearer "+DB_KEY,"Content-Type":"application/json"},
    body:JSON.stringify({p_test_id:"timofey-oge-"+p.id+"-"+it.n,p_test_title:"Тимофей · ОГЭ · "+p.grp+" · "+p.label+" · "+String(it.n).padStart(2,"0"),
      p_score:score,p_max_score:det.length,p_answers:{student:"Тимофей"},p_details:det})
  }).then(r=>{if(!r.ok)throw Error("send");S.sent=S.sent||{};S.sent[rk(p,it)]=sig;try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}return true;});
}
let sending=false;
async function sendDone(manual){
  if(TEACHER){const st=$("saveStatus");if(st)st.textContent="Teacher mode: results are not sent";if(manual)toast("Teacher mode: results are not sent.");return;}
  if(sending)return;sending=true;let ok=0,fail=0;
  try{
    for(const p of PAGES){if(!p.data||!isStepper(p))continue;
      for(const it of p.data){
        if(!itemDone(p,it))continue;
        const det=detailsOf(p,it),sig=det.filter(d=>d.is_correct).length+"|"+det.map(d=>d.chosen).join("~");
        if((S.sent||{})[rk(p,it)]===sig)continue;
        try{await sendOne(p,it);ok++;}catch(e){fail++;}
      }}
  }finally{sending=false;}
  const st=$("saveStatus");
  if(fail)st.textContent="Could not send to Tatyana — will retry later";
  else if(ok||manual)st.textContent="Results sent to Tatyana ✓";
  else st.textContent="Results go to Tatyana automatically";
  if(manual)toast(fail?"Could not send. Check the internet and try again.":"Sent to Tatyana.");
}
window.addEventListener("online",()=>sendDone());
window.addEventListener("load",()=>setTimeout(()=>sendDone(),1500));
function prog(){
  let d=0;PAGES.forEach(p=>{if(p.data)d+=p.data.filter(it=>itemDone(p,it)).length;});
  $("progress").textContent=d+" done";
  nav.querySelectorAll("button[data-page]").forEach(b=>{
    const p=byId(b.dataset.page);if(p&&p.data){const sh=practice(p);b.lastChild.textContent=sh.filter(it=>itemDone(p,it)).length+"/"+sh.length;}
  });
}

/* ---------- navigation ---------- */
let lastGrp=null;
PAGES.forEach(p=>{
  if(p.grp!==lastGrp){nav.append(el("div","grp",p.grp));lastGrp=p.grp;}
  const b=el("button",p.soon?"soon":"");b.type="button";b.dataset.page=p.id;
  b.append(el("b","",p.label),el("span","",p.data?"":""));
  b.onclick=()=>open(p.id);nav.append(b);
});
if(!SPEAKING_ONLY){nav.append(el("hr"));
const b=el("button");b.type="button";b.dataset.page="results";b.append(el("b","","Results"),el("span",""));b.onclick=()=>open("results");nav.append(b);}

function open(id,n){
  if(media&&media.state==="recording"){toast("Stop the recording first.");return;}
  stopAll();view={page:id,item:n==null?null:n};
  document.body.classList.toggle("focus",n!=null&&id!=="results");
  nav.querySelectorAll("button").forEach(b=>b.classList.toggle("active",b.dataset.page===id));
  main.replaceChildren();
  try{history.replaceState(null,"","#"+id+(n==null?"":"/"+n));}catch(e){}
  const p=byId(id), i=PAGES.indexOf(p);
  if(id==="results"){$("tab").replaceChildren(el("b","","// "),document.createTextNode("results"));resultsPage();prog();return;}
  const sub=n==null?(p.soon?"soon":"choose a task"):(p.data.find(x=>x.n===n)||{}).title||"";
  $("tab").replaceChildren(el("b","","// "),document.createTextNode(p.grp.toLowerCase()+" · "+p.label+(p.soon?"":" — "+sub)));
  if(p.soon){main.append(el("div","box",p.soon));prog();return;}
  if(n==null)listPage(p);else{
    const it=p.data.find(x=>x.n===n);
    if(p.kind==="bks")bksPage(p,it);else if(p.kind==="s1")s1Page(p,it);else if(p.kind==="s2")s2Page(p,it);else if(p.kind==="s3")s3Page(p,it);else if(p.kind==="wr")wrPage(p,it);else stepperPage(p,it);
  }
  prog();
}

/* ---------- list ---------- */
function listPage(p){
  const box=el("div","list");let cards=null,lastTopic=null;
  const shown=practice(p);
  const todo=shown.find(it=>!itemDone(p,it));
  const intro=el("div","intro");
  intro.append(el("div","",INSTR[p.id]||""));
  if(todo){const b=button("Start: "+String(todo.n).padStart(2,"0")+" · "+todo.title,()=>open(p.id,todo.n),"primary");intro.append(b);}
  else{intro.append(el("div","verdict ok","✓ All tasks in this section are done."));if(!SPEAKING_ONLY)intro.append(button("Download results for Tatyana →",()=>open("results"),"primary"));}
  box.append(intro);
  shown.forEach(it=>{
    if(it.topic!==undefined&&it.topic!==lastTopic){box.append(el("h4","",it.topic));cards=null;lastTopic=it.topic;}
    if(!cards){cards=el("div","cards");box.append(cards);}
    const a=answered(p,it),d=itemDone(p,it);
    const b=el("button","itm"+(d?" done":a?" part":""));b.type="button";b.title=it.title;
    b.append(el("i","",String(it.n).padStart(2,"0")),el("span","",it.title));
    if(isStepper(p)&&(d||a))b.append(el("em","",d?itemScore(p,it)+"/"+size(p,it):a+"…"));
    else if(d)b.append(el("em","","✓"));
    b.onclick=()=>open(p.id,it.n);cards.append(b);
  });
  if(!p.data.some(it=>it.topic!==undefined)){}
  main.append(box);
}
function head(p,it,extra){
  const h=el("div","ihead");
  const backBtn=FROM_HW?button("← OGE Homework",()=>{location.href="../timofey-oge-homework/";}):button("← List",()=>open(p.id));
  h.append(backBtn,el("span","ttl",String(it.n).padStart(2,"0")+" · "+it.title));
  if(p.id!=="wr"&&INSTR[p.id]){const hint=el("span","hint-in",INSTR[p.id]);hint.title=INSTR[p.id];h.append(hint);}
  if(extra)h.append(extra);
  main.append(h);return h;
}

/* ---------- steppers: True/False/NS, matching, gaps ---------- */
const TFN=["True","False","Not stated"];
function stepperPage(p,it){
  const r=rec(p,it),N=size(p,it);
  let i=Math.max(0,r.a.slice(0,N).findIndex(v=>v==null||v===""));
  if(answered(p,it)>=N)i=N; // summary
  const sc=el("span","sc");head(p,it,sc);
  const split=el("div","split"),left=el("div","col"),right=el("div","col");
  const src=el("div","source scroll");src.lang="en";src.style.flex="1";
  const strip=el("div","strip"),q=el("div","q"),foot=el("div","foot");
  const qbox=el("div","qlist scroll");qbox.lang="en";
  if(p.kind==="mt"){src.classList.add("mini");left.append(qbox);right.append(strip,src,q,foot);q.style.flex="0 0 auto";split.style.gridTemplateColumns="minmax(0,1fr) minmax(0,1fr)";}
  else{left.append(src);right.append(strip,q,foot);split.classList.add("wide");}
  split.append(left,right);main.append(split);
  const gapBase=p.id==="gr"?20:p.id==="wf"?29:1;
  const label=k=>p.kind==="mt"?"ABCDEF"[k]:p.kind==="tf"?String(13+k):String(gapBase+k);
  function gapText(box,fill){
    it.text.split("\n").forEach(line=>{
      const ln=el("div","ln"),tx=el("span","tx"),kws=[];
      line.split(/‹(\d+)›/).forEach((part,j)=>{
        if(j%2===0){tx.append(document.createTextNode(part));return;}
        const k=Number(part)-1;fill(k,tx);kws.push(it.items[k].w);
      });
      ln.append(tx);
      if(kws.length){const w=el("span","kw",kws.join(" / "));w.lang="en";ln.append(w);}
      box.append(ln);
    });
  }
  function check(v){r.a[i]=v;save();draw();}
  function drawSource(){
    src.replaceChildren();src.scrollTop=0;
    if(p.kind==="tf")src.textContent=it.paras.join("\n");
    else if(p.kind==="mt"){
      const k=Math.min(i,N-1);src.append(document.createTextNode(it.texts[k]));
    }else{
      gapText(src,(k,box)=>{
        const v=r.a[k],g=el("span","g");
        if(v!=null&&v!==""){
          if(okAt(p,it,k,v)){g.className="g ok";g.textContent=v.trim();}
          else{g.className="g no";g.textContent=v.trim();box.append(g," ",el("span","fix",it.items[k].d));return;}
        }else{g.textContent="("+label(k)+")";if(k===i)g.className="g cur";}
        g.id="g"+k;box.append(g);
      });
      const cur=src.querySelector(".g.cur");if(cur)cur.scrollIntoView({block:"center"});
    }
  }
  function drawQ(){
    if(p.kind!=="mt")return;
    const used=new Set();for(let k=0;k<N;k++)if(okAt(p,it,k,r.a[k]))used.add(r.a[k]);
    const v=r.a[i];
    qbox.replaceChildren(...it.qs.map((t,k)=>{
      const d=el("div","qr"+(used.has(k+1)?" used":"")+(v!=null&&v!==""&&(k+1===v)?(okAt(p,it,i,v)?" pick":" wrongpick"):""));
      d.append(el("b","",(k+1)+"."),document.createTextNode(" "+t));return d;}));
  }
  function draw(){
    stopAll();
    const done=answered(p,it)>=N;
    let s=itemScore(p,it);sc.textContent=answered(p,it)?s+" / "+N:"";
    strip.replaceChildren(...Array.from({length:N},(_,k)=>{
      const v=r.a[k],has=v!=null&&v!=="";
      const b=el("button","num"+(has?(okAt(p,it,k,v)?" done":" bad"):"")+(k===i?" cur":""),label(k));
      b.type="button";b.onclick=()=>{i=k;draw();};return b;}));
    q.replaceChildren();foot.replaceChildren();
    if(i>=N){qbox.replaceChildren();drawSummary();return;}
    drawSource();drawQ();
    const v=r.a[i],has=v!=null&&v!=="";
    if(p.kind==="tf"){
      const pr=el("div","prompt",(13+i)+". "+it.stmts[i]);pr.lang="en";q.append(pr);
      const box=el("div","opts");
      TFN.forEach((o,k)=>{
        const b=button(o,()=>check(k+1),"opt");b.lang="en";
        if(has){b.disabled=true;if(k+1===it.key[i])b.classList.add("ok");else if(k+1===v)b.classList.add("no");}
        box.append(b);});
      q.append(box);
    }else if(p.kind==="mt"){
      const box=el("div","opts nums");
      it.qs.forEach((o,k)=>{
        const b=button(String(k+1),()=>check(k+1),"opt");b.title=o;
        if(has){b.disabled=true;if(k+1===it.key[i])b.classList.add("ok");else if(k+1===v)b.classList.add("no");}
        box.append(b);});
      q.append(el("div","muted","Text "+"ABCDEF"[i]+" → question number"),box);
      if(has)q.append(el("div","verdict "+(okAt(p,it,i,v)?"ok":"no"),okAt(p,it,i,v)?"✓ Correct":"✗ Correct answer: question "+it.key[i]));
    }else{
      const row=el("div","row");row.style.alignItems="center";
      const inp=el("input","short");inp.type="text";inp.lang="en";inp.spellcheck=false;inp.autocomplete="off";inp.maxLength=60;
      inp.placeholder="type the answer";inp.value=has?v:"";inp.disabled=has;
      row.append(el("span","word",it.items[i].w),inp);q.append(row);
      const go=()=>{if(inp.value.trim())check(inp.value.trim());};
      if(!has){
        const b=button("Check",go,"primary");q.append(b);
        inp.onkeydown=e=>{if(e.key==="Enter")go();};setTimeout(()=>inp.focus(),0);
      }else{
        q.append(el("div","verdict "+(okAt(p,it,i,v)?"ok":"no"),okAt(p,it,i,v)?"✓ Correct":"✗ Correct answer: "+it.items[i].d));
      }
    }
    const back=button("← Back",()=>{i--;draw();});back.disabled=i===0;
    const last=i===N-1;
    foot.append(back,button(last?"Result →":"Next →",()=>{i=last?N:i+1;draw();},"primary"));
  }
  function drawSummary(){
    const s=itemScore(p,it);
    src.replaceChildren();
    if(p.kind==="gap"){i=N;drawSourceAll();}
    else if(p.kind==="tf")src.textContent=it.paras.join("\n\n");
    else{src.textContent=it.texts.map((t,k)=>"Text "+"ABCDEF"[k]+" → question "+it.key[k]+"\n"+t).join("\n\n");qbox.replaceChildren(...it.qs.map((t,k)=>{const d=el("div","qr");d.append(el("b","",(k+1)+"."),document.createTextNode(" "+t));return d;}));}
    const box=el("div","sum");box.append(el("div","big",s+" / "+N));
    const wrong=[];
    for(let k=0;k<N;k++)if(!okAt(p,it,k,r.a[k])){
      if(p.kind==="tf")wrong.push((13+k)+". "+TFN[it.key[k]-1]+" (yours: "+TFN[r.a[k]-1]+")");
      else if(p.kind==="mt")wrong.push("Text "+"ABCDEF"[k]+": question "+it.key[k]+" (yours: "+r.a[k]+")");
      else wrong.push(label(k)+". "+it.items[k].d+" (yours: "+r.a[k]+")");
    }
    box.append(el("div","",wrong.length?"Mistakes:":"No mistakes."));
    wrong.forEach(w=>{const d=el("div","",w);d.lang="en";box.append(d);});
    q.append(box);
    const row=el("div","row");
    row.append(button("Try again",()=>{S.res[rk(p,it)]={a:[]};save();open(p.id,it.n);}),button("To the list",()=>open(p.id),"primary"));
    foot.append(row);
  }
  function drawSourceAll(){
    gapText(src,(k,box)=>{
      const v=r.a[k],g=el("span","g "+(okAt(p,it,k,v)?"ok":"no"),(v||"").trim());box.append(g);
      if(!okAt(p,it,k,v))box.append(" ",el("span","fix",it.items[k].d));
    });
  }
  draw();
}

/* ---------- сборник: устная часть (тексты ФИПИ, открытый банк) ---------- */
function bksPage(p,it){
  const r=rec(p,it),O=(typeof ORAL!=="undefined"&&ORAL[it.n])||null;let task=1;
  head(p,it);
  const tabs=el("div","row bktabs"),body=el("div","bkbody");
  main.append(tabs,body);
  if(!O){body.append(el("div","box","No tasks for this variant yet."));return;}
  function draw(){
    stopAll();
    tabs.replaceChildren(...[["1","Reading aloud"],["2","Interview"],["3","Talk"]].map(([k,t])=>
      button(k+" · "+t,()=>{if(media&&media.state==="recording"){toast("Stop the recording first.");return;}task=Number(k);draw();},Number(k)===task?"primary":"")));
    const d=button(itemDone(p,it)?"Variant done ✓":"Mark variant as done",()=>{markDone(p,it);d.textContent="Variant done ✓";});
    tabs.append(d);
    body.replaceChildren();
    if(task===1)t1();else if(task===2)t2();else t3();
  }
  function t1(){
    const split=el("div","split wide"),left=el("div","col"),right=el("div","col");
    const src=el("div","source read scroll");src.lang="en";src.style.flex="1";
    src.append(el("b","",O.t1.title),document.createTextNode("\n"+O.t1.text));left.append(src);
    right.append(el("p","muted","Task 1. Read the text silently for 1.5 minutes, then read it aloud (up to 2 minutes)."),
      phaseTimer([{label:"Prepare",sec:90},{label:"Read aloud",sec:120}]),recorder("book"+it.n+"-T1"));
    split.append(left,right);body.append(split);
  }
  function t3(){
    const split=el("div","split wide"),left=el("div","col"),right=el("div","col");
    const card=el("div","source scroll");card.style.flex="1";card.lang="en";
    card.append(el("b","",O.t3.prompt));const ul=el("ul","bul");O.t3.bul.forEach(x=>ul.append(el("li","",x)));card.append(ul);
    card.append(el("p","muted","You will speak for not more than 2 minutes (10–12 phrases)."));
    left.append(card);
    const sample=el("div","sample hidden");sample.lang="en";sample.textContent=O.t3.sample.join("\n");
    sample.style.cssText="overflow:auto;flex:1;min-height:0";
    const show=button("Show sample",()=>{sample.classList.toggle("hidden");show.textContent=sample.classList.contains("hidden")?"Show sample":"Hide sample";});
    right.append(el("p","muted","Task 3. 1.5 minutes to prepare, then speak for up to 2 minutes covering every point of the plan. Look at the sample after your answer."),
      phaseTimer([{label:"Prepare",sec:90},{label:"Speak",sec:120}]),recorder("book"+it.n+"-T3"),show,sample);
    split.append(left,right);body.append(split);
  }
  function t2(){
    const qa=O.t2.qa;let qi=0,flipped=false,showSample=false;
    const strip=el("div","strip"),card=el("div","card"),foot=el("div","foot");
    body.append(strip,card,foot,recorder("book"+it.n+"-T2"));
    function go(n){stopAll();qi=n;flipped=false;showSample=false;paint();}
    function paint(){
      strip.replaceChildren(el("span","muted",O.t2.title+" ·"),...qa.map((_,k)=>{const b=el("button","num"+(k===qi?" cur":""),String(k+1).padStart(2,"0"));b.type="button";b.onclick=()=>go(k);return b;}));
      card.innerHTML='<svg class="ring" viewBox="0 0 112 112" aria-hidden="true"><circle class="bg" cx="56" cy="56" r="46"/><circle class="fg" cx="56" cy="56" r="46" stroke-dasharray="'+RING+'" stroke-dashoffset="0"/><text x="56" y="56">40</text></svg>';
      const fg=card.querySelector(".fg"),txt=card.querySelector("text"),side=el("div","side");card.append(side);
      const text=qa[qi].q,status=el("p","muted","Press Play, listen to the question and answer aloud.");
      function timer(){
        clearInterval(tick);let left=40;txt.textContent=left;fg.style.strokeDashoffset=0;
        tick=setInterval(()=>{left--;txt.textContent=left;fg.style.strokeDashoffset=RING*(1-left/40);
          if(left<=0){clearInterval(tick);tick=null;status.textContent="Time is up. Go to the next question.";}},1000);
      }
      function play(){
        stopAll();txt.textContent="40";fg.style.strokeDashoffset=0;
        if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){status.textContent="No sound. Flip the card and read the question.";timer();return;}
        const my=++speakToken,u=new SpeechSynthesisUtterance(text);u.lang="en-GB";u.rate=.92;
        const vs=speechSynthesis.getVoices(),v=vs.find(v=>/^en[-_]GB/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang));if(v)u.voice=v;
        u.onend=()=>{if(my===speakToken){status.textContent="Answer now. You have 40 seconds.";timer();}};
        u.onerror=()=>{if(my===speakToken)status.textContent="Could not play the question. Flip the card and read it.";};
        status.textContent="Listen to the question…";speechSynthesis.speak(u);
      }
      if(!flipped){
        side.append(el("h3","","Question "+(qi+1)+" of "+qa.length));
        const row=el("div","row");
        row.append(button("Play",play,"primary"),button("Replay",play),button("Stop",()=>{stopAll();status.textContent="Stopped.";}));
        side.append(row,status);
      }else{
        const bt=el("div","back-text",text);bt.lang="en";
        const sm=el("div","sample"+(showSample?"":" hidden"),qa[qi].a);sm.lang="en";
        side.append(bt,button(showSample?"Hide sample":"Show sample",()=>{showSample=!showSample;paint();}),sm);
      }
      const back=button("← Back",()=>go(qi-1));back.disabled=qi===0;
      const last=qi===qa.length-1;
      foot.replaceChildren(back,button(flipped?"Hide text":"Flip the card",()=>{flipped=!flipped;showSample=false;stopAll();paint();}),
        button(last?"To task 3 →":"Next →",()=>{if(last){task=3;draw();}else go(qi+1);},"primary"));
    }
    paint();
  }
  draw();
}

/* ---------- recorder ---------- */
function recorder(tag,onDone){
  const bar=el("div","rec"), status=el("span","muted","Recording is optional: download the file and send it to Tatyana.");
  const player=el("audio","hidden");player.controls=true;
  const dl=el("a","btn hidden","Download audio");
  const stop=button("Stop",()=>{if(media&&media.state==="recording")media.stop();});stop.disabled=true;
  const start=button("Start recording",async()=>{
    try{
      if(!navigator.mediaDevices||!window.MediaRecorder)throw Error("Recording does not work here. Use a voice recorder.");
      start.disabled=true;stream=await navigator.mediaDevices.getUserMedia({audio:true});
      media=new MediaRecorder(stream);chunks=[];
      media.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      media.onstop=()=>{
        stream.getTracks().forEach(t=>t.stop());if(recordURL)URL.revokeObjectURL(recordURL);
        recordURL=URL.createObjectURL(new Blob(chunks,{type:media.mimeType}));
        const ext=media.mimeType.includes("mp4")?"m4a":media.mimeType.includes("ogg")?"ogg":"webm";
        const name="Timofey-OGE-"+tag+"-"+Date.now()+"."+ext;
        S.audio=(S.audio||[]).concat(name);save();
        player.src=recordURL;player.classList.remove("hidden");dl.href=recordURL;dl.download=name;dl.classList.remove("hidden");
        status.textContent="Recording ready. Download the file.";start.disabled=false;stop.disabled=true;if(onDone)onDone();
      };
      media.start();stop.disabled=false;status.textContent="Recording…";
    }catch(e){start.disabled=false;if(stream)stream.getTracks().forEach(t=>t.stop());toast(e.message||"No access to the microphone. Use a voice recorder.");}
  });
  bar.append(start,stop,player,dl,status);return bar;
}

/* ---------- timer with phases ---------- */
function phaseTimer(phases){
  const box=el("div","tm");
  box.innerHTML='<svg class="ring" viewBox="0 0 112 112" aria-hidden="true"><circle class="bg" cx="56" cy="56" r="46"/><circle class="fg" cx="56" cy="56" r="46" stroke-dasharray="'+RING+'" stroke-dashoffset="0"/><text x="56" y="56">–</text></svg>';
  const fg=box.querySelector(".fg"),txt=box.querySelector("text"),side=el("div","side");
  side.style.cssText="display:flex;flex-direction:column;gap:8px";
  const status=el("div","muted",phases.map(p=>p.label+" "+fmt(p.sec)).join(" → "));
  function fmt(s){return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
  const go=button("Start",()=>{
    clearInterval(tick);let k=0,left=phases[0].sec;go.disabled=true;
    const paint=()=>{txt.textContent=fmt(left);fg.style.strokeDashoffset=RING*(1-left/phases[k].sec);status.textContent=phases[k].label;};
    paint();
    tick=setInterval(()=>{left--;
      if(left<0){k++;if(k>=phases.length){clearInterval(tick);tick=null;txt.textContent="0:00";status.textContent="Time is up.";go.disabled=false;return;}left=phases[k].sec;}
      paint();},1000);
  },"primary");
  side.append(go,status);box.append(side);return box;
}
function markDone(p,it){S.res[rk(p,it)]=Object.assign(rec(p,it),{done:true});save();}

/* ---------- speaking 1: read aloud ---------- */
function s1Page(p,it){
  head(p,it);
  const split=el("div","split wide"),left=el("div","col"),right=el("div","col");
  const src=el("div","source read scroll",it.paras.join("\n\n"));src.lang="en";src.style.flex="1";left.append(src);
  right.append(el("p","muted","Task 1: prepare for 1.5 minutes, then read the text aloud (up to 2 minutes)."),
    phaseTimer([{label:"Prepare",sec:90},{label:"Read aloud",sec:120}]),
    recorder("S1-"+it.n,()=>markDone(p,it)));
  const d=button(itemDone(p,it)?"Done ✓":"Mark as done",()=>{markDone(p,it);d.textContent="Done ✓";});
  right.append(d);split.append(left,right);main.append(split);
}
/* ---------- speaking 3: monologue ---------- */
/* ---------- writing: personal letter ---------- */
function wordCount(t){return (t.match(/\S+/g)||[]).filter(w=>/[A-Za-z0-9А-Яа-я]/.test(w)).length;}
function wrChecks(t){
  const lines=t.split("\n").map(x=>x.trim()).filter(Boolean),low=t.toLowerCase();
  const last=lines[lines.length-1]||"";
  return [
    ["Greeting",/^(hello|hi|dear)\b/i.test(lines[0]||"")],
    ["Thanks",/thanks?|thank you|glad to (hear|get)|nice to (hear|get)/.test(low)],
    ["Write back",/write back|looking forward|hope to hear|waiting for your|hear from you/.test(low)],
    ["Closing",/(best wishes|with love|all the best|yours|love,|take care)/i.test(t)],
    ["Signature",lines.length>=2&&last.split(" ").length<=2&&!/[.?!,]$/.test(last)||/^[A-Z][a-z]+$/.test(last)],
    ["Paragraphs",lines.length>=4]
  ];
}
function wrPage(p,it){
  const r=rec(p,it);r.text=r.text||"";r.q=r.q||[false,false,false];
  head(p,it);
  const split=el("div","split"),left=el("div","col"),right=el("div","col");
  const card=el("div","source scroll wrcard");card.style.flex="3";card.lang="en";
  card.append(el("b","","You have received a letter from your English-speaking pen friend, "+it.friend+"."),el("p","",it.letter));
  const ul=el("ol","bul");ul.style.fontSize="16px";it.qs.forEach(q=>ul.append(el("li","",q)));card.append(ul);
  card.append(el("p","muted","Write him/her a letter and answer his/her 3 questions. Write 100–120 words. Remember the rules of letter writing."));
  const tpl=el("div","sample");tpl.lang="en";
  tpl.textContent="Hello "+it.friend+",\nThanks for your email. I'm glad to hear from you again.\nIn your letter you asked me about… Well, (answers to the 3 questions, 2–3 sentences each)\nThat's all for now. Write back soon.\nBest wishes,\n(Name)";
  tpl.style.flex="1";tpl.style.minHeight="0";tpl.style.overflow="auto";tpl.style.fontSize="14px";
  const tb=el("b","","OGE template");
  left.append(card,tb,tpl);
  const ta=el("textarea","wrta");ta.lang="en";ta.spellcheck=false;ta.placeholder="Hello "+it.friend+",\n…";ta.value=r.text;
  const cnt=el("div","cnt"),chk=el("div","chk");
  const qrow=el("div","qrow");
  it.qs.forEach((q,i)=>{const l=el("label");const c=el("input");c.type="checkbox";c.checked=!!r.q[i];c.onchange=()=>{r.q[i]=c.checked;save();};l.append(c,document.createTextNode(" Question "+(i+1)+" ✓"));qrow.append(l);});
  function paint(){
    const n=wordCount(ta.value);
    cnt.textContent=n+" words (need 100–120)";
    cnt.className="cnt "+(n>=100&&n<=120?"ok":n>=90&&n<=132?"mid":"no");
    chk.replaceChildren(...wrChecks(ta.value).map(([t,ok])=>el("div","c"+(ok?" ok":""),(ok?"✓ ":"○ ")+t)));
  }
  ta.oninput=()=>{r.text=ta.value;paint();clearTimeout(wrPage.t);wrPage.t=setTimeout(save,500);};
  const send=button(r.sent?"Sent ✓":"Send to Tatyana",async()=>{
    const n=wordCount(ta.value);
    if(n<30){toast("Write the email first.");return;}
    send.disabled=true;
    try{await sendLetter(p,it);send.textContent="Sent ✓";toast("Email sent to Tatyana.");}
    catch(e){toast(TEACHER?"Teacher mode: the email is not sent.":"Could not send. Check the internet and try again.");}
    send.disabled=false;
  },"primary");
  const tm=el("span","wtm","30:00"),tb2=button("Start 30 min",()=>{clearInterval(tick);let left=1800;tb2.disabled=true;tick=setInterval(()=>{left--;tm.textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");if(left<=0){clearInterval(tick);tick=null;tb2.disabled=false;toast("Time is up.");}},1000);});
  const top=el("div","row");top.append(cnt,tm,tb2);cnt.style.flex="1";
  const bot=el("div","row");bot.append(qrow,send);qrow.style.flex="1";
  right.append(top,ta,chk,bot);
  split.append(left,right);main.append(split);paint();
}
async function sendLetter(p,it){
  if(TEACHER)throw Error("teacher");
  const r=rec(p,it),text=r.text||"",n=wordCount(text);
  const det=[{kind:"letter",question:"Личное письмо · "+it.friend+": "+it.qs.join(" "),chosen:text,correct:"",is_correct:true,words:n,answered:(r.q||[]).filter(Boolean).length,checks:wrChecks(text).filter(x=>x[1]).length+"/6"}];
  const res=await fetch(DB_URL+"/rest/v1/rpc/submit_arina_homework",{method:"POST",headers:{apikey:DB_KEY,Authorization:"Bearer "+DB_KEY,"Content-Type":"application/json"},
    body:JSON.stringify({p_test_id:"timofey-oge-wr-"+it.n,p_test_title:"Тимофей · ОГЭ · Writing · Личное письмо · "+String(it.n).padStart(2,"0"),p_score:0,p_max_score:0,p_answers:{student:"Тимофей"},p_details:det})});
  if(!res.ok)throw Error("send");
  r.done=true;r.sent=true;save();
}
function s3Page(p,it){
  head(p,it);
  const split=el("div","split wide"),left=el("div","col"),right=el("div","col");
  const card=el("div","source scroll");card.style.flex="1";card.lang="en";
  card.append(el("b","",it.prompt));const ul=el("ul","bul");it.bul.forEach(b=>ul.append(el("li","",b)));card.append(ul);
  left.append(card);
  const sample=el("div","sample hidden");sample.lang="en";sample.textContent=it.sample.join("\n\n");
  const show=button("Show sample",()=>{sample.classList.toggle("hidden");show.textContent=sample.classList.contains("hidden")?"Show sample":"Hide sample";});
  right.append(el("p","muted","Task 3: prepare for 1.5 minutes, then speak for up to 2 minutes (at least 10–12 sentences)."),
    phaseTimer([{label:"Prepare",sec:90},{label:"Speak",sec:120}]),
    recorder("S3-"+it.n,()=>markDone(p,it)));
  const row=el("div","row");
  const d=button(itemDone(p,it)?"Done ✓":"Mark as done",()=>{markDone(p,it);d.textContent="Done ✓";});
  row.append(d,show);right.append(row,sample);
  sample.style.overflow="auto";sample.style.flex="1";sample.style.minHeight="0";
  split.append(left,right);main.append(split);
}
/* ---------- speaking 2: interview cards ---------- */
function s2Page(p,it){
  const r=rec(p,it);r.a=r.a||[];
  let qi=Math.max(0,Array.from({length:6},(_,k)=>r.a[k]).findIndex(v=>!v)),flipped=false,showSample=false;
  const sc=el("span","sc");head(p,it,sc);
  const strip=el("div","strip"),q=el("div","q"),foot=el("div","foot");
  main.append(strip,q,foot,recorder("S2-"+it.n));
  function go(n){stopAll();flipped=false;showSample=false;qi=n;draw();}
  function heardMark(){if(!r.a[qi]){r.a[qi]=true;save();paint();}}
  function paint(){
    sc.textContent=r.a.filter(Boolean).length+" / 6";
    strip.replaceChildren(...it.qa.map((_,k)=>{const b=el("button","num"+(r.a[k]?" done":"")+(k===qi?" cur":""),String(k+1).padStart(2,"0"));b.type="button";b.onclick=()=>go(k);return b;}));
  }
  function draw(){
    paint();q.replaceChildren(card());
    const back=button("← Back",()=>go(qi-1));back.disabled=qi===0;
    const flip=button(flipped?"Hide text":"Flip the card",()=>{flipped=!flipped;showSample=false;draw();});
    const last=qi===it.qa.length-1;
    const fwd=button(last?(FROM_HW?"← OGE Homework":"To the list"):"Next →",()=>last?(FROM_HW?(location.href="../timofey-oge-homework/"):open(p.id)):go(qi+1),"primary");
    foot.replaceChildren(back,flip,fwd);
  }
  function card(){
    const text=it.qa[qi].q;
    const c=el("div","card");
    c.innerHTML='<svg class="ring" viewBox="0 0 112 112" aria-hidden="true"><circle class="bg" cx="56" cy="56" r="46"/><circle class="fg" cx="56" cy="56" r="46" stroke-dasharray="'+RING+'" stroke-dashoffset="0"/><text x="56" y="56">40</text></svg>';
    const fg=c.querySelector(".fg"),txt=c.querySelector("text"),side=el("div","side");c.append(side);
    const status=el("p","muted","Press Play, listen to the question and answer aloud.");
    function timer(){
      clearInterval(tick);let left=40;txt.textContent=left;fg.style.strokeDashoffset=0;
      tick=setInterval(()=>{left--;txt.textContent=left;fg.style.strokeDashoffset=RING*(1-left/40);
        if(left<=0){clearInterval(tick);tick=null;status.textContent="Time is up. Go to the next question.";}},1000);
    }
    function play(){
      stopAll();txt.textContent="40";fg.style.strokeDashoffset=0;heardMark();
      if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){status.textContent="No sound. Flip the card and read the question.";timer();return;}
      const my=++speakToken,u=new SpeechSynthesisUtterance(text);u.lang="en-GB";u.rate=.92;
      const v=speechSynthesis.getVoices().find(v=>/^en[-_]GB/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));if(v)u.voice=v;
      u.onend=()=>{if(my===speakToken){status.textContent="Answer now. You have 40 seconds.";timer();}};
      u.onerror=()=>{if(my===speakToken)status.textContent="Could not play the question. Flip the card and read it.";};
      status.textContent="Listen to the question…";speechSynthesis.speak(u);
    }
    if(!flipped){
      side.append(el("h3","","Question "+(qi+1)+" of "+it.qa.length));
      const row=el("div","row");
      row.append(button("Play",play,"primary"),button("Replay",play),button("Stop",()=>{stopAll();status.textContent="Stopped.";}));
      side.append(row,status);
    }else{
      const bt=el("div","back-text",text);bt.lang="en";
      side.append(el("p","muted",it.title),bt);
      const sm=el("div","sample"+(showSample?"":" hidden"),it.qa[qi].a);sm.lang="en";
      const b=button(showSample?"Hide sample":"Show sample",()=>{showSample=!showSample;draw();});
      side.append(b,sm);
    }
    return c;
  }
  draw();
}

/* ---------- results ---------- */
function summary(){
  return PAGES.filter(p=>p.data).map(p=>{
    const done=p.data.filter(it=>itemDone(p,it));
    const pts=isStepper(p)?done.reduce((n,it)=>n+itemScore(p,it),0):null;
    const max=isStepper(p)?done.reduce((n,it)=>n+size(p,it),0):null;
    return {page:p.id,name:p.grp+" · "+p.label,done:done.length,total:p.data.length,points:pts,max:max};
  });
}
function resultsPage(){
  const t=el("table","res");
  t.innerHTML="<tr><th>Section</th><th>Done</th><th>Points</th></tr>";
  summary().forEach(s=>{const tr=el("tr");tr.append(el("td","",s.name),el("td","",s.done+" of "+s.total),el("td","",s.max?s.points+" / "+s.max:"—"));t.append(tr);});
  const wrap=el("div","scroll");wrap.style.flex="1";wrap.append(t);
  const row=el("div","row");
  row.append(button("Send to Tatyana now",()=>sendDone(true),"primary"),button("Download file",exportResults),button("Reset progress",resetAll));
  main.append(wrap,row,el("p","muted","Every finished task goes to Tatyana automatically. Send audio recordings separately."));
}
function exportResults(){
  const snap={app:"timofey-oge",schema:2,student:"Тимофей",exportedAt:new Date().toISOString(),summary:summary(),details:S.res,audioFiles:S.audio||[]};
  const url=URL.createObjectURL(new Blob([JSON.stringify(snap,null,2)],{type:"application/json"}));
  const a=el("a");a.href=url;a.download="Timofey-OGE-results-"+Date.now()+".json";document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);toast("Results file downloaded.");
}
function resetAll(){
  const d=el("dialog"),f=el("div","foot");
  f.append(button("Cancel",()=>{d.close();d.remove();}),button("Reset",()=>{S={res:{},audio:[],sent:{}};save();d.close();d.remove();open("results");},"primary"));
  d.append(el("h2","","Reset progress?"),el("p","","All results on this device will be deleted."),f);
  document.body.append(d);d.showModal();
}

window.addEventListener("beforeunload",e=>{if(media&&media.state==="recording"){e.preventDefault();e.returnValue="";}});
{
  const h=decodeURIComponent(location.hash.slice(1)).toLowerCase();
  const [a,b]=h.split("/");
  const requested=byId(a)?a:ALIAS[a];
  const id=byId(requested)?requested:(SPEAKING_ONLY?"s1":"tf");
  const n=b&&Number(b)?Number(b):null;
  open(id,byId(id).data&&byId(id).data.some(x=>x.n===n)?n:null);
}
if(!storageOK)save();
