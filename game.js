// Game layer: XP and player level, badges, stamp animation, floating XP, confetti.
// Everything is worked out from the stamp history, so un-ticking takes XP back.
{
const $=id=>document.getElementById(id),X=window.Stamps;
const XP={stamp:10,perfect:25,levelUp:50,wish:30};
const TITLES=["Rookie","Starter","Regular","Committed","Steady","Strong","Unstoppable","Habit hero","Legend"];
const need=lv=>100+lv*50; // XP to go from level lv to lv+1
function stats(){const S=X.S,tk=X.tk;let stamps=0,perfect=0,ups=0,bestRun=0,perfRun=0,bestPerf=0;
  const first=X.startKey();
  for(let d=X.parse(first);X.key(d)<=tk;d.setDate(d.getDate()+1)){const k=X.key(d),due=S.habits.filter(h=>X.due(h,k)),done=S.habits.filter(h=>X.got(k,h));
    stamps+=done.length;if(due.length&&due.every(h=>X.got(k,h))){perfect++;perfRun++;bestPerf=Math.max(bestPerf,perfRun)}else if(due.length&&k<tk)perfRun=0}
  S.habits.forEach(h=>{let L=0;const max=h.L.length-1;X.walk(h,(t,r)=>{bestRun=Math.max(bestRun,r);if(t==="hit"&&r%7===0&&L<max){L++;ups++}else if(t==="miss"&&r>0)L=Math.max(0,L-1)})});
  const wishes=(S.wish||[]).filter(w=>w.got).length,sug=X.H("nosugar")?X.walk(X.H("nosugar")):0;
  const xp=stamps*XP.stamp+perfect*XP.perfect+ups*XP.levelUp+wishes*XP.wish+Quests.xp();
  let lv=1,rest=xp;while(rest>=need(lv)){rest-=need(lv);lv++}
  return{stamps,perfect,ups,bestRun,bestPerf,wishes,sug,xp,lv,rest,next:need(lv),habits:S.habits.length,retired:S.habits.filter(h=>h.ret).length}}
const BADGES=[
 [["sprout","#1f9d55"],"First stamp",s=>s.stamps>=1],[["star","#d49b0a"],"Perfect day",s=>s.perfect>=1],[["flame","#e0621b"],"3 in a row",s=>s.bestRun>=3],
 [["calendar","#2f6fde"],"7 in a row",s=>s.bestRun>=7],[["medal","#c2185b"],"Level up",s=>s.ups>=1],[["sparkles","#d49b0a"],"3 perfect days in a row",s=>s.bestPerf>=3],
 [["leaf","#1f9d55"],"10 days sugar-free",s=>s.sug>=10],[["hundred","#3b2fb8"],"100 stamps",s=>s.stamps>=100],[["gift","#c2185b"],"First wish claimed",s=>s.wishes>=1],
 [["puzzle","#0e8fb0"],"New habit",s=>s.habits>4],[["moon","#8b4fd8"],"21 in a row",s=>s.bestRun>=21],[["trophy","#d49b0a"],"30 days sugar-free",s=>s.sug>=30],
 [["crown","#d49b0a"],"Player level 10",s=>s.lv>=10],[["gem","#0e8fb0"],"90 in a row",s=>s.bestRun>=90]];
const seenK="stamps-badges";let seen=null,last=null;
const T=$("toast");let tt;
const Q=[];function toast(m){Q.push(m);if(Q.length===1)nextT()}
function nextT(){if(!Q.length)return;T.textContent=Q[0];T.classList.add("show");tt=setTimeout(()=>{T.classList.remove("show");Q.shift();setTimeout(nextT,400)},2400)}
const calm=matchMedia("(prefers-reduced-motion: reduce)");
function confetti(){if(calm.matches)return;const cs=["#0f9b8e","#c2185b","#d49b0a","#1f9d55","#3b2fb8","#ffd34d"];
  for(let i=0;i<70;i++){const e=document.createElement("i");e.className="cf";e.style.left=Math.random()*100+"vw";e.style.background=cs[i%cs.length];
    e.style.setProperty("--dx",(Math.random()*160-80)+"px");e.style.setProperty("--r",(Math.random()*900-450)+"deg");e.style.animationDuration=(1.6+Math.random()*1.4)+"s";e.style.animationDelay=Math.random()*.3+"s";
    document.body.appendChild(e);setTimeout(()=>e.remove(),3500)}}
function floatXP(x,y,n){const e=document.createElement("span");e.className="xpf";e.textContent=(n>0?"+":"")+n+" XP";e.style.left=(x-30)+"px";e.style.top=(y-20)+"px";document.body.appendChild(e);setTimeout(()=>e.remove(),1100)}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
let pend=null;
$("today").addEventListener("click",e=>{const b=e.target.closest(".hb");if(!b)return;const r=b.getBoundingClientRect();pend={id:b.dataset.h,on:b.getAttribute("aria-pressed")!=="true",x:r.left+40,y:r.top+r.height/2}},true);
function draw(){const s=stats();
  const p=Math.round(s.rest/s.next*100),title=TITLES[Math.min(TITLES.length-1,Math.floor((s.lv-1)/2))];
  const dueT=X.live().filter(h=>X.due(h,X.tk)),left=dueT.filter(h=>!X.got(X.tk,h)).length;
  const hrt=Quests.hearts();const mood=!dueT.length?"rest":left===dueT.length?(hrt<=2?"sad":"sleepy"):left?"some":"joy";
  const S0=X.S,pn=S0.pet||"Pip",moodK=mood==="rest"?"some":mood;Quests.render();$("hearts").innerHTML=Icon("heart").repeat(hrt)+'<span class="off">'+Icon("heart").repeat(5-hrt)+"</span>";$("hearts").setAttribute("aria-label",hrt+" of 5 hearts");
  if(!last||last.mood!==mood||!$("say").textContent)$("say").textContent=(left&&new Date().getHours()>=18)?`${left} to go and the day is nearly done. Quick one now?`:Pet.say(mood);
  $("pet").innerHTML=Pet.svg(s.lv,moodK)+`<b class="pl">${s.lv}</b>`;$("petN").textContent=pn;
  $("evo").innerHTML=Pet.STAGES.map(([l,n],i)=>{const nx2=Pet.STAGES[i+1],cur=s.lv>=l&&(!nx2||s.lv<nx2[0]),lock=s.lv<l;return`<li class="${lock?"lock":""}${cur?" cur":""}"><div class="pic">${Pet.svg(l,lock?"some":"joy")}</div><b>${lock?"???":n}</b>Level ${l}${cur?"<br>you are here":""}</li>`}).join("");
  const nx=Pet.next(s.lv);$("petX").textContent=nx?"Next look at "+nx:"Fully grown!";
  $("hud").innerHTML=`<div class="xp"><b>Level ${s.lv} · ${title}</b><div class="xpb"><span style="width:${p}%"></span></div><small>${s.rest} / ${s.next} XP to level ${s.lv+1}</small></div>`+
    `<div class="chips"><span class="chip">${Icon("flame")} ${$("sStreak").textContent} day streak</span><span class="chip" title="Streak shields: each one saves your streak on a missed day">${Icon("shield")} ${X.S.shields||0}<span class="vh"> streak shields</span></span><span class="chip">${left?`${Icon("target")} ${left} to a perfect day`:dueT.length?Icon("star")+" Perfect day!":Icon("moon")+" Rest day"}</span></div>`;
  const got=BADGES.map(b=>b[2](s));$("bdC").textContent=got.filter(Boolean).length+" / "+BADGES.length;
  $("bd").innerHTML=BADGES.map((b,i)=>`<li class="${got[i]?"on":""}" title="${b[1]}"><i>${Icon(b[0][0],b[0][1])}</i>${b[1]}${got[i]?"":'<span class="vh"> (locked)</span>'}</li>`).join("");
  // Toasts and effects only for changes made now, never on first load.
  if(seen===null){try{seen=new Set(JSON.parse(localStorage.getItem(seenK))||[])}catch(e){seen=new Set()}const first=!seen.size;BADGES.forEach((b,i)=>{if(got[i]&&first)seen.add(b[1])})}
  const fresh=BADGES.filter((b,i)=>got[i]&&!seen.has(b[1]));fresh.forEach(b=>seen.add(b[1]));localStorage.setItem(seenK,JSON.stringify([...seen]));
  if(last&&pend){const d=s.xp-last.xp;
    if(pend.on){const el=document.querySelector(`.hb[data-h="${pend.id}"]`);el&&el.classList.add("pop");buzz(30)}
    if(d)floatXP(pend.x,pend.y,d);
    if(pend.on&&dueT.length&&!left){confetti();buzz([40,60,40]);toast("Perfect day! +"+XP.perfect+" bonus XP")}
    if(s.lv>last.lv){confetti();toast("Level up! Level "+s.lv+": "+title+"!")}}
  if(last&&fresh.length){confetti();toast("Badge unlocked: "+fresh.map(b=>b[1]).join(", "))}
  pend=null;s.mood=mood;last=s}
$("pet").addEventListener("click",()=>{const e=$("pet");e.classList.remove("hop");void e.offsetWidth;e.classList.add("hop");$("say").textContent=Pet.say(last&&last.mood||"some");buzz(15)});
$("petN").addEventListener("click",()=>{const n=prompt("Name your character",X.S.pet||"Pip");if(n&&n.trim()){X.S.pet=n.trim().slice(0,16);X.save();draw()}});
document.body.addEventListener("click",e=>{if(!e.target.closest("#chestB"))return;const pr=Quests.openChest();if(!pr)return;X.render();confetti();buzz([30,50,30,50,80]);toast(pr.xp>=100?"Jackpot! +100 XP":"Chest: +"+pr.xp+" XP"+(pr.shield?" and a streak shield!":""))});
const sh=Quests.autoShield();if(sh)setTimeout(()=>{X.render();toast("A shield saved your streak for yesterday!")},800);
addEventListener("stamps:render",draw);draw();
}
