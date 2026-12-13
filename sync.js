// Shares the habit plan with Claude's morning scheduled task by writing plan/habits.json to the GitHub repo.
{
const REPO="suchibharani/her-habits-and-more",PATH="plan/habits.json",TK="stamps-gh",LK="stamps-gh-last";
const $=id=>document.getElementById(id),M=$("ghM");
const DN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const tok=()=>localStorage.getItem(TK)||"";
function plan(){const X=window.Stamps,S=X.S;
  return {updated:X.tk,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone,
    habits:X.live().map(h=>{const l=X.lvl(h);return{name:h.n,days:(h.dow||[0,1,2,3,4,5,6]).slice().sort((a,b)=>((a+6)%7)-((b+6)%7)).map(i=>DN[i]),time:h.tm||null,minutes:h.du||null,
      level:l.L+1,levels:h.L.length,goal:h.L[l.L],nextGoal:h.L[l.L+1]||null,currentRunDays:l.run,daysToNextLevel:l.L<h.L.length-1?7-l.run%7:null}}),
    retired:S.habits.filter(h=>h.ret).map(h=>({name:h.n,since:h.ret}))}}
const b64=s=>btoa(unescape(encodeURIComponent(s)));
const api=(u,o={})=>fetch("https://api.github.com/repos/"+REPO+"/contents/"+PATH+u,{...o,headers:{Authorization:"Bearer "+tok(),Accept:"application/vnd.github+json",...(o.headers||{})}});
let busy=false;
async function sync(force){if(!tok()||busy||!navigator.onLine)return;const body=JSON.stringify(plan(),null,2)+"\n";
  if(!force&&localStorage.getItem(LK)===body)return;busy=true;
  try{let sha;const g=await api("?ref=main",{cache:"no-store"});if(g.status===401||g.status===403){throw new Error("GitHub refused the token. Check it can write to "+REPO+".")}if(g.ok)sha=(await g.json()).sha;
    const r=await api("",{method:"PUT",body:JSON.stringify({message:"Update habit plan from the app",content:b64(body),sha,branch:"main"})});
    if(r.status===403||r.status===404)throw new Error("GitHub won't let this token save. Edit the token on GitHub: Repository access must include her-habits-and-more, and Permissions › Contents must be Read and write. Then press Sync now.");if(!r.ok)throw new Error("Couldn't save the plan ("+r.status+"). Try Sync now again later.");
    localStorage.setItem(LK,body);M.textContent="Plan shared with Claude "+new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})+".";}
  catch(e){M.textContent=e.message||"Couldn't reach GitHub; will try again later."}finally{busy=false}}
function ui(){const on=!!tok();$("ghOff").hidden=on;$("ghOn").hidden=!on;if(on&&!M.textContent)M.textContent="Connected ✓ Your habit list is shared with Claude."}
$("ghC").addEventListener("click",async()=>{const t=$("ghT").value.trim();if(!t){M.textContent="Paste the token first.";$("ghT").focus();return}
  M.textContent="Checking the token…";
  try{const r=await fetch("https://api.github.com/repos/"+REPO,{headers:{Authorization:"Bearer "+t,Accept:"application/vnd.github+json"},cache:"no-store"});
    if(r.status===401){M.textContent="GitHub says this token isn't valid. Copy the whole token (it starts with github_pat_) and try again.";return}
    if(!r.ok){M.textContent="This token can't see her-habits-and-more. Under Repository access, pick Only select repositories › her-habits-and-more.";return}
    }
  catch(e){M.textContent="Couldn't reach GitHub. Check your internet and try again.";return}
  localStorage.setItem(TK,t);$("ghT").value="";localStorage.removeItem(LK);ui();await sync(true);if(/Plan shared/.test(M.textContent))M.textContent="Connected ✓ "+M.textContent});
$("ghS").addEventListener("click",()=>sync(true));
$("ghX").addEventListener("click",()=>{localStorage.removeItem(TK);localStorage.removeItem(LK);M.textContent="Disconnected.";ui()});
addEventListener("stamps:habit",()=>sync());
let t;addEventListener("stamps:render",()=>{clearTimeout(t);t=setTimeout(()=>sync(),4000)});
addEventListener("online",()=>sync());
ui();sync();
}
