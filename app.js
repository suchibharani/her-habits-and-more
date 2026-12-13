{
const $=id=>document.getElementById(id);
const COLORS=["#0f9b8e","#c2185b","#d49b0a","#1f9d55","#2f6fde","#8b4fd8","#e0621b","#0e8fb0","#b8326f","#5f8a12"];
const DEF=[{id:"move",n:"Move",c:COLORS[0],L:["10 min: walk, yoga or Pilates","20 min: walk, yoga or Pilates","30 min + strength 2×/week","8k steps or 30 min every day"]},
{id:"german",n:"German",c:COLORS[1],L:["5 Babbel Review cards","10 min Babbel","1 full Babbel lesson","Lesson + 5 min speaking aloud"]},
{id:"ai",n:"AI",c:COLORS[2],L:["Run the Academy script once","20 min Academy lesson","Build one small feature","45 min small project (e.g. RAG over one PDF)"]},
{id:"nosugar",n:"No sugar",c:COLORS[3],L:["No added sugar all day"]}];
const K="habitcard1";
const key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const parse=k=>new Date(k+"T12:00");
let now=new Date(),tk=key(now),off=0;

// ---- data ----
function migrate(v){
  v=Object.assign({days:{},rw:["An episode of my show, guilt-free","A small wish from my list","A treat I pick in advance"]},v||{});
  if(!v.habits){
    v.habits=DEF.map(h=>({...h,add:"",dow:[0,1,2,3,4,5,6]}));
    for(const k in v.days){const a=v.days[k];if(Array.isArray(a)){const o={};a.forEach((x,i)=>{if(x)o[DEF[i].id]=1});v.days[k]=o}}
  }
  v.v4=1;return v;
}
let S;try{S=migrate(JSON.parse(localStorage.getItem(K)))}catch(e){S=migrate(null)}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const got=(k,h)=>!!(S.days[k]&&S.days[k][h.id]);
const setGot=(k,h,on)=>{const o={...(S.days[k]||{})};if(on)o[h.id]=1;else delete o[h.id];if(Object.keys(o).length)S.days[k]=o;else delete S.days[k];
  if(k===tk){const t=S.t||(S.t={});if(on){const n=new Date();(t[k]=t[k]||{})[h.id]=String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0")}else if(t[k])delete t[k][h.id]}};
const H=id=>S.habits.find(h=>h.id===id);
if(!S.seeded){const h=H("nosugar");if(h)for(let d=new Date(2026,11,1);key(d)<tk;d.setDate(d.getDate()+1))setGot(key(d),h,1);S.seeded=1}
if(!S.v3){const h=H("german");if(h)setGot("2026-12-09",h,1);S.v3=1}
save();
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

const act=(h,k)=>(h.add||"")<=k&&(!h.ret||k<h.ret);
const due=(h,k)=>act(h,k)&&(!h.dow||h.dow.includes(parse(k).getDay()));
const live=()=>S.habits.filter(h=>!h.ret);
const startKey=()=>{let m=tk;for(const k in S.days)if(k<m)m=k;for(const h of S.habits)if(h.add&&h.add<m)m=h.add;return m};
// Walk one habit's planned days from the first record to today.
function walk(h,cb){let run=0;for(let d=parse(startKey());key(d)<=tk;d.setDate(d.getDate()+1)){const k=key(d);if(!due(h,k))continue;if(got(k,h)){run++;cb&&cb("hit",run,k)}else if(k<tk){cb&&cb("miss",run,k);run=0}}return run}
function lvl(h){let L=0;const max=h.L.length-1;const run=walk(h,(t,r)=>{if(t==="hit"){if(r%7===0&&L<max)L++}else if(r>0)L=Math.max(0,L-1)});return{L,run}}
const need=n=>n<=2?n:Math.ceil(n*.75);
function streak(){let n=0;const d=new Date(now);const dues=k=>S.habits.filter(h=>due(h,k));
  const ok=k=>{const ds=dues(k);return ds.length&&(ds.filter(h=>got(k,h)).length>=need(ds.length)||(S.shieldDays||[]).includes(k))};
  if(!ok(key(d)))d.setDate(d.getDate()-1);const first=startKey();
  while(key(d)>=first){const k=key(d);if(!dues(k).length){d.setDate(d.getDate()-1);continue}if(!ok(k))break;n++;d.setDate(d.getDate()-1)}return n}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const WORDS=["No","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve"];
const DN=["Su","Mo","Tu","We","Th","Fr","Sa"];
const dowTxt=h=>!h.dow||h.dow.length===7?"every day":h.dow.length===5&&!h.dow.includes(0)&&!h.dow.includes(6)?"weekdays":[1,2,3,4,5,6,0].filter(i=>h.dow.includes(i)).map(i=>DN[i]).join(" ");

// ---- render ----
const T=$("today"),G=$("grid"),R=$("rw");
function render(){
const hs=live(),n=hs.length;
$("date").textContent=now.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"});
const lv=new Map(S.habits.map(h=>[h.id,lvl(h)]));
T.innerHTML=hs.length?hs.map(h=>{const l=lv.get(h.id),on=got(tk,h),dd=due(h,tk);return`<button type="button" class="hb${on?" on":""}" data-h="${h.id}" style="--c:${h.c}${dd?"":";opacity:.7"}" aria-pressed="${on}"><span class="st">${on?"✓":""}</span>${Icon(Icon.forHabit(h)).replace('class="ic"','class="ic hi"')}<span style="flex:1"><b>${esc(h.n)}${h.L.length>1?` · Level ${l.L+1}`:""}</b><small>${dd?"":"Not planned today · "}${esc(h.L[l.L])}${h.L.length>1&&l.L<h.L.length-1?` · ${l.run%7}/7 days to Level ${l.L+2}`:""}${h.tm?` · ${h.tm}`:""}</small></span></button>`}).join(""):'<p>No habits yet. Add one below.</p>';
const ds=[];for(let i=6;i>=0;i--){const d=new Date(now);d.setDate(d.getDate()-i-off*7);ds.push(d)}
const ks=ds.map(key);
const f2=d=>d.toLocaleDateString("en-GB",{day:"numeric",month:"short"});$("wkL").textContent=f2(ds[0])+" – "+f2(ds[6]);$("next").disabled=off===0;
const wh=S.habits.filter(h=>ks.some(k=>act(h,k)));
let g="<span></span>"+ds.map(d=>`<span class="d${key(d)===tk?" now":""}">${DN[d.getDay()]}<br>${d.getDate()}</span>`).join("");
wh.forEach(h=>{g+=`<span class="n">${esc(h.n)}</span>`;ks.forEach((k,j)=>{const a=act(h,k),f=a&&got(k,h),p=j>0&&act(h,ks[j-1])&&got(ks[j-1],h);g+=`<button type="button" class="cell${f?" f":""}${f&&p?" j":""}${a&&!due(h,k)?" off":""}" data-k="${k}" data-h="${h.id}" aria-label="${esc(h.n)} ${k}" aria-pressed="${f}" style="--c:${h.c}"${a?"":" disabled"}><i></i></button>`})});
G.innerHTML=g;G.style.gridTemplateColumns="";
$("lvls").innerHTML=hs.filter(h=>h.L.length>1).map(h=>{const l=lv.get(h.id);return`<div class="lv" style="--c:${h.c}"><h3>${esc(h.n)}</h3><ol>${h.L.map((x,j)=>`<li class="${j===l.L?"cur":j<l.L?"done":""}"><b>Level ${j+1}${j===l.L?" · you are here":""}</b>${esc(x)}</li>`).join("")}</ol></div>`}).join("")||'<p class="rules" style="padding:0">Give a habit more than one goal to get levels.</p>';
$("hl").innerHTML=hs.map(h=>`<li style="--c:${h.c}">${Icon(Icon.forHabit(h))}<span>${esc(h.n)}<small>${dowTxt(h)}${h.tm?" at "+h.tm:""}</small></span><button class="btn" data-ed="${h.id}" type="button">Edit</button><button class="btn" data-ret="${h.id}" type="button">Retire</button></li>`).join("");
const rt=S.habits.filter(h=>h.ret);$("retW").hidden=!rt.length;
$("retL").innerHTML=rt.map(h=>`<li style="--c:${h.c}"><span>${esc(h.n)}<small>retired ${parse(h.ret).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}</small></span><button class="btn" data-back="${h.id}" type="button">Bring back</button></li>`).join("");
const dueT=hs.filter(h=>due(h,tk)),td=dueT.filter(h=>got(tk,h)).length;
$("sToday").textContent=td+"/"+dueT.length;
$("sStreak").textContent=streak();$("sStreakL").textContent=`day streak (${need(Math.max(dueT.length,1))}+ of ${dueT.length||n} planned)`;
$("sTotal").textContent=Object.values(S.days).reduce((a,o)=>a+Object.keys(o).length,0);
const sug=H("nosugar"),sugOn=sug&&!sug.ret,sf=sugOn?walk(sug):0;
$("sSugW").hidden=!sugOn;$("ch").hidden=!sugOn;$("sSug").textContent=sf;
{const m=Math.min(30,sf);$("chT").textContent=m>=30?"Done!":m+" / 30";$("chB").style.width=(m/30*100)+"%";$("ch").classList.toggle("ok",m>=30)}
const best=hs.map(h=>({n:h.n,v:walk(h)})).sort((a,b)=>b.v-a.v)[0]||{n:"",v:0};
const TI=[{d:7,n:"7 days",c:40},{d:14,n:"14 days",c:100},{d:21,n:"21 days",c:150},{d:30,n:"1 month",c:250},{d:90,n:"3 months",c:500},{d:180,n:"6 months",c:1000},{d:365,n:"12 months",c:1e9}];
const earn=TI.map(()=>0);
S.habits.forEach(h=>walk(h,(t,r)=>{if(t!=="hit")return;const i=TI.findIndex(x=>x.d===r);if(i>=0)earn[i]++;else if(r>30&&r%7===0)earn[0]++}));
const W=S.wish||[],open=W.map((w,i)=>({...w,i})).filter(w=>!w.got);
const left=TI.map((t,j)=>Math.max(0,earn[j]-W.filter(w=>w.got&&w.tier===j).length));
const pickFor=j=>{const lo=j?TI[j-1].c:0,hi=TI[j].c;return open.filter(w=>w.p>lo&&w.p<=hi).sort((a,b)=>a.p-b.p)[0]||open.filter(w=>w.p<=hi).sort((a,b)=>b.p-a.p)[0]};
const tot2=left.reduce((a,b)=>a+b,0);
$("wal").textContent=tot2;$("walE").textContent=tot2?"ready to claim: "+TI.map((t,j)=>left[j]?left[j]+"× "+t.n:"").filter(Boolean).join(", "):"Keep a run going to earn one.";
const ready=TI.map((t,j)=>j).reverse().find(j=>left[j]>0&&pickFor(j));
const nxt=TI.findIndex(t=>t.d>best.v);
$("pick").innerHTML=!open.length?'<h3>Add a few wishes</h3><p>Cheap ones go to 7-day runs, pricier ones to longer runs, your dream wish to 12 months.</p>':
ready!=null?(w=>`<h3>You've earned: ${esc(w.t)}</h3><p>${TI[ready].n} in a row. Picked for you from your list.</p><button class="btn x" data-buy="${w.i}" data-tier="${ready}" type="button">I got it</button>`)(pickFor(ready)):
nxt>=0&&pickFor(nxt)?`<h3>Next up: ${esc(pickFor(nxt).t)}</h3><p>At ${TI[nxt].n} in a row. Best run now: ${esc(best.n)}, ${best.v} day${best.v===1?"":"s"}.</p>`:'<h3>Add a wish for your next milestone</h3><p>Nothing on your list fits it yet.</p>';
$("rwDot").hidden=!(ready!=null);
$("wl").innerHTML=W.map((w,i)=>`<li${w.got?' style="opacity:.5;text-decoration:line-through"':""}><span>${esc(w.t)}</span><em>€${w.p}</em><button class="btn x" data-del="${i}" type="button" aria-label="Remove">✕</button></li>`).join("");
const L=[{h:"Daily · all planned stamps",v:td,m:Math.max(1,dueT.length),in:1}].concat(TI.map((t,j)=>{const w=pickFor(j);return{h:t.n+" in a row",p:w?w.t+" · €"+w.p:"Add a wish up to "+(t.c<1e9?"€"+t.c:"any price"),v:best.v,m:t.d}}));
R.innerHTML=L.map(l=>{const ok=l.v>=l.m;return`<div class="r${ok?" ok":""}"><span class="tag">${ok?"Reached":Math.min(l.v,l.m)+" / "+l.m}</span><h3>${l.h}</h3>${l.in?`<input class="tx" id="rw0" data-i="0" value="${esc(S.rw[0])}" aria-label="Daily reward">`:`<p>${esc(l.p)}</p>`}<div class="bar" style="margin-top:10px"><span style="width:${Math.min(100,l.v/l.m*100)}%"></span></div></div>`}).join("");
window.dispatchEvent(new Event("stamps:render"));
}

// ---- habit editor ----
const D=$("dlg"),F=$("hf");let editing=null;
$("fD").innerHTML=[1,2,3,4,5,6,0].map(i=>`<label><input type="checkbox" value="${i}" aria-label="${["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][i]}"><span>${DN[i]}</span></label>`).join("");
let pickIc="star";function drawIc(){$("fI").innerHTML=Icon.HABIT.map(n=>`<button type="button" role="radio" aria-checked="${n===pickIc}" aria-label="${n}" data-icn="${n}">${Icon(n)}</button>`).join("")}
$("fI").addEventListener("click",e=>{const b=e.target.closest("[data-icn]");if(b){pickIc=b.dataset.icn;drawIc()}});
function openEd(h){editing=h||null;pickIc=h?Icon.forHabit(h):"star";drawIc();$("hfT").textContent=h?"Edit "+h.n:"Add a habit";$("fN").value=h?h.n:"";$("fL").value=h?h.L.join("\n"):"";
  const dw=h&&h.dow||[0,1,2,3,4,5,6];$("fD").querySelectorAll("input").forEach(c=>c.checked=dw.includes(+c.value));$("fTm").value=h&&h.tm||"";$("fDu").value=h&&h.du||15;D.showModal();$("fN").focus()}
$("addH").addEventListener("click",()=>openEd());
D.addEventListener("close",()=>{if(D.returnValue!=="ok")return;
  const n=$("fN").value.trim(),L=$("fL").value.split("\n").map(x=>x.trim()).filter(Boolean),dow=[...$("fD").querySelectorAll("input:checked")].map(c=>+c.value);
  if(!n||!L.length||!dow.length)return;const tm=$("fTm").value,du=Math.max(5,+$("fDu").value||15);
  if(editing){const old={...editing};Object.assign(editing,{n,L,dow,tm,du,ic:pickIc});save();render();window.dispatchEvent(new CustomEvent("stamps:habit",{detail:{type:"edit",h:editing,old}}))}
  else{const used=S.habits.map(h=>h.c),c=COLORS.find(x=>!used.includes(x))||COLORS[S.habits.length%COLORS.length];
    const h={id:"h"+Date.now().toString(36),n,c,L,dow,tm,du,add:tk,ic:pickIc};S.habits.push(h);save();render();window.dispatchEvent(new CustomEvent("stamps:habit",{detail:{type:"add",h}}))}});
F.addEventListener("submit",e=>{if(e.submitter&&e.submitter.value==="ok"&&!$("fD").querySelector("input:checked")){e.preventDefault();$("fD").querySelector("input").focus()}});

// ---- events ----
G.addEventListener("click",e=>{const b=e.target.closest(".cell");if(!b||b.disabled)return;const h=H(b.dataset.h);setGot(b.dataset.k,h,!got(b.dataset.k,h));save();render()});
T.addEventListener("click",e=>{const b=e.target.closest(".hb");if(!b)return;const h=H(b.dataset.h);setGot(tk,h,!got(tk,h));save();render()});
R.addEventListener("change",e=>{if(e.target.dataset.i!=null){S.rw[+e.target.dataset.i]=e.target.value;save()}});
$("wf").addEventListener("submit",e=>{e.preventDefault();const t=$("wt").value.trim(),pr=Math.round(+$("wp").value);if(!t||!(pr>0))return;(S.wish=S.wish||[]).push({t,p:pr});$("wt").value="";$("wp").value="";save();render()});
document.body.addEventListener("click",e=>{const q=s=>e.target.closest(s);let b;
  if(b=q("[data-del]")){S.wish.splice(+b.dataset.del,1);save();render()}
  else if(b=q("[data-buy]")){const w=S.wish[+b.dataset.buy];w.got=1;w.tier=+b.dataset.tier;save();render()}
  else if(b=q("[data-ed]"))openEd(H(b.dataset.ed));
  else if(b=q("[data-ret]")){const h=H(b.dataset.ret);if(!confirm(`Retire ${h.n}? Its past stamps stay, and you can bring it back any time.`))return;h.ret=tk;setGot(tk,h,0);save();render();window.dispatchEvent(new CustomEvent("stamps:habit",{detail:{type:"retire",h}}))}
  else if(b=q("[data-back]")){const h=H(b.dataset.back);delete h.ret;save();render();window.dispatchEvent(new CustomEvent("stamps:habit",{detail:{type:"back",h}}))}});
$("prev").addEventListener("click",()=>{off++;render()});$("next").addEventListener("click",()=>{if(off>0){off--;render()}});
$("reset").addEventListener("click",()=>{delete S.days[tk];save();render()});
const M=$("msg");
$("exp").addEventListener("click",async()=>{const txt=JSON.stringify(S),name="stamps-backup-"+tk+".json",file=new File([txt],name,{type:"application/json"});
try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:"Stamps backup"});M.textContent="Backup shared.";return}}catch(e){if(e.name==="AbortError")return}
const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);M.textContent="Backup saved as "+name+"."});
const IF=$("impF");
$("imp").addEventListener("click",()=>IF.click());
IF.addEventListener("change",async()=>{const f=IF.files[0];IF.value="";if(!f)return;try{const v=JSON.parse(await f.text());if(!v||typeof v.days!=="object")throw 0;
if(!confirm("Replace everything on this device with the backup?"))return;S=migrate(v);S.seeded=S.v3=1;save();render();M.textContent="Backup loaded."}catch(e){M.textContent="That file isn't a stamps backup."}});
const tick=()=>{const n=new Date();if(key(n)!==tk){now=n;tk=key(n);off=0;render()}};
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tick()});setInterval(tick,6e4);
document.querySelectorAll("[data-ic]").forEach(e=>{e.innerHTML=Icon(e.dataset.ic)});
const VIEWS=["today","progress","rewards","settings"];
const route=()=>{let v=location.hash.slice(1);if(v==="wishes")v="rewards";if(v==="evoH")v="progress";if(!VIEWS.includes(v))v="today";
  VIEWS.forEach(x=>{$("v-"+x).hidden=x!==v});document.querySelectorAll(".tabs a").forEach(a=>{if(a.dataset.v===v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});scrollTo(0,0)};
addEventListener("hashchange",route);route();
window.Stamps={streak,get S(){return S},get tk(){return tk},save,render,H,lvl,walk,due,live,dowTxt,got,startKey,key,parse,need};
render();
if("serviceWorker" in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
}
