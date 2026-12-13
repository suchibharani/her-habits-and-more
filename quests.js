// Motivation layer: daily bonus quest, weekly challenge, mystery chest, streak shields, Pip's hearts.
// Quest and challenge XP is worked out from the stamp history; chest XP is stored when opened.
window.Quests=(()=>{
const X=window.Stamps,$=id=>document.getElementById(id);
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
const dues=k=>X.S.habits.filter(h=>X.due(h,k));
const times=k=>(X.S.t&&X.S.t[k])||{};
// One quest a day, chosen from that day's planned habits, same all day.
function quest(k){const ds=dues(k);if(!ds.length)return null;const r=hash(k),h=ds[r%ds.length],kind=["early","first","early","all"][(r>>4)%4];
  if(kind==="early")return{k,kind,h,txt:`Stamp ${h.n} before 12:00`,xp:30};
  if(kind==="first")return{k,kind,h,txt:`Make ${h.n} your first stamp today`,xp:30};
  return{k,kind,h:null,txt:"Get every planned stamp before 21:00",xp:40}}
function questDone(q){if(!q)return false;const t=times(q.k),k=q.k;
  if(q.kind==="any")return X.got(k,q.h);
  if(q.kind==="early")return X.got(k,q.h)&&t[q.h.id]&&t[q.h.id]<"12:00";
  if(q.kind==="first"){if(!X.got(k,q.h)||!t[q.h.id])return false;return Object.entries(t).every(([id,v])=>id===q.h.id||v>=t[q.h.id])}
  const ds=dues(k);return ds.length&&ds.every(h=>X.got(k,h)&&t[h.id]&&t[h.id]<"21:00")}
// If today's quest can no longer be done (too late, or another stamp came first), offer a smaller late quest.
function failed(q){const k=q.k,t=times(k),hr=k<X.tk?24:new Date().getHours();
  if(q.kind==="early")return hr>=12;
  if(q.kind==="first"){const mine=t[q.h.id];return Object.entries(t).some(([id,v])=>id!==q.h.id&&(!mine||v<mine))}
  if(q.kind==="all")return hr>=21;return false}
function eff(k){const q=quest(k);if(!q||questDone(q)||!failed(q))return q;const h=q.h||dues(k)[0];return{k,kind:"any",h,txt:`Late quest: stamp ${h.n} today`,xp:15,late:1}}
// Weekly challenge: 80% of the week's planned stamps (Mon–Sun).
const monday=k=>{const d=X.parse(k);d.setDate(d.getDate()-((d.getDay()+6)%7));return X.key(d)};
function week(mk){let plan=0,done=0;const d=X.parse(mk);for(let i=0;i<7;i++){const k=X.key(d);if(k<=X.tk){dues(k).forEach(h=>{plan++;if(X.got(k,h))done++})}else plan+=dues(k).length;d.setDate(d.getDate()+1)}
  return{plan,done,goal:Math.max(1,Math.ceil(plan*.8))}}
function xp(){let n=0;const S=X.S;
  for(let d=X.parse(X.startKey());X.key(d)<=X.tk;d.setDate(d.getDate()+1)){const k=X.key(d);if(S.t&&S.t[k]){const q=eff(k);if(questDone(q))n+=q.xp}}
  const seen=new Set();for(let d=X.parse(X.startKey());X.key(d)<=X.tk;d.setDate(d.getDate()+1)){const m=monday(X.key(d));if(seen.has(m))continue;seen.add(m);const w=week(m);if(w.done>=w.goal&&w.plan)n+=100}
  for(const k in S.chest||{})n+=S.chest[k].xp||0;return n}
// Hearts: how many of the last 5 days you kept most planned habits.
function hearts(){let n=0;const d=X.parse(X.tk);for(let i=0;i<5;i++){d.setDate(d.getDate()-1);const k=X.key(d),ds=dues(k);if(!ds.length||ds.filter(h=>X.got(k,h)).length>=X.need(ds.length)||(X.S.shieldDays||[]).includes(k))n++}return n}
const perfect=k=>{const ds=dues(k);return ds.length&&ds.every(h=>X.got(k,h))};
// Spend a shield on yesterday automatically if it would save a streak.
function autoShield(){const S=X.S;if(!(S.shields>0))return null;const d=X.parse(X.tk);d.setDate(d.getDate()-1);const y=X.key(d),ds=dues(y);
  if(!ds.length||(S.shieldDays||[]).includes(y)||ds.filter(h=>X.got(y,h)).length>=X.need(ds.length))return null;
  d.setDate(d.getDate()-1);const b=X.key(d),bd=dues(b);if(!bd.length||bd.filter(h=>X.got(b,h)).length<X.need(bd.length))return null;
  S.shields--;(S.shieldDays=S.shieldDays||[]).push(y);X.save();return y}
function openChest(){const S=X.S,k=X.tk;if(!perfect(k)||(S.chest&&S.chest[k]))return null;const r=Math.random();
  const prize=r<.25&&(S.shields||0)<3?{xp:20,shield:1}:r<.4?{xp:100}:{xp:20+10*Math.floor(Math.random()*5)};
  if(prize.shield)S.shields=(S.shields||0)+1;(S.chest=S.chest||{})[k]=prize;X.save();return prize}
function render(){const S=X.S,k=X.tk,q=eff(k),qd=questDone(q),w=week(monday(k));
  const chestReady=perfect(k)&&!(S.chest&&S.chest[k]),opened=S.chest&&S.chest[k];
  $("quests").innerHTML=
   (q?`<div class="qc${qd?" done":""}"><span class="qi">${Icon(qd?"check":"target")}</span><div><small>Bonus quest · +${q.xp} XP</small><b>${q.txt}</b></div></div>`:"")+
   `<div class="qc"><span class="qi">${Icon("calendar")}</span><div style="flex:1"><small>Weekly challenge · +100 XP${w.done>=w.goal?" · done!":""}</small><b>${Math.min(w.done,w.goal)} / ${w.goal} stamps this week</b><div class="bar" style="margin-top:6px"><span style="width:${Math.min(100,w.done/w.goal*100)}%;background:var(--ind)"></span></div></div></div>`+
   (chestReady?`<button type="button" class="qc chest" id="chestB"><span class="qi">${Icon("chest")}</span><div><small>Perfect day reward</small><b>Open your mystery chest!</b></div></button>`:
    opened?`<div class="qc done"><span class="qi">${Icon("chest")}</span><div><small>Today's chest</small><b>+${opened.xp} XP${opened.shield?" and a streak shield":""}</b></div></div>`:
    `<div class="qc dim"><span class="qi">${Icon("lock")}</span><div><small>Mystery chest</small><b>Get every planned stamp to unlock it</b></div></div>`)}
return{xp,render,hearts,openChest,autoShield,quest,questDone};
})();
