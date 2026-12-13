// The character: an original little ink-drop creature that grows with the player level
// and shows today's mood. Pure SVG, no images.
window.Pet=(()=>{
const SAY={sleepy:["Wake me with a stamp?","Yawn… first stamp of the day?","Ready when you are."],
  some:["Nice! Keep going.","That felt good. Another one?","We're on our way!"],
  joy:["Perfect day! We did it!","All stamps! I'm so proud.","Look at us go!"],
  rest:["Rest day. Recharge!","Day off. Stretch a little?"],
  sad:["I missed you… one stamp to cheer me up?","My hearts are low. Can we do a tiny one?","Let's start small today. Just one?"]};
function svg(lv,mood){
  const s=Math.min(1,.78+lv*.025); // grows a little each level
  const rx=30*s,ry=27*s,cy=62,top=cy-ry;
  const eyes=mood==="sad"?`<path d="M38 ${cy-6}l9 -3M62 ${cy-6}l-9 -3" stroke="#2a1f9e" stroke-width="2.2" stroke-linecap="round"/><circle cx="43" cy="${cy-2}" r="3.2" fill="#2a1f9e"/><circle cx="57" cy="${cy-2}" r="3.2" fill="#2a1f9e"/><path d="M60 ${cy+1}q2 5 0 7q-2 -2 0 -7z" fill="#7fc8ff"/>`:mood==="sleepy"?`<path d="M38 ${cy-4}q5 4 10 0M52 ${cy-4}q5 4 10 0" stroke="#2a1f9e" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    :mood==="joy"?`<path d="M38 ${cy-2}q5 -7 10 0M52 ${cy-2}q5 -7 10 0" stroke="#2a1f9e" stroke-width="2.8" fill="none" stroke-linecap="round"/>`
    :`<circle cx="43" cy="${cy-4}" r="3.6" fill="#2a1f9e"/><circle cx="57" cy="${cy-4}" r="3.6" fill="#2a1f9e"/><circle cx="44.2" cy="${cy-5.3}" r="1.2" fill="#fff"/><circle cx="58.2" cy="${cy-5.3}" r="1.2" fill="#fff"/>`;
  const mouth=mood==="sad"?`<path d="M45 ${cy+8}q5 -5 10 0" stroke="#2a1f9e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`:mood==="joy"?`<path d="M44 ${cy+5}q6 8 12 0z" fill="#c2185b"/>`:mood==="sleepy"?`<ellipse cx="50" cy="${cy+6}" rx="2.4" ry="1.6" fill="#2a1f9e"/>`:`<path d="M45 ${cy+5}q5 5 10 0" stroke="#2a1f9e" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  let acc="";
  if(lv>=2)acc+=`<path d="M50 ${top+2}q-2 -12 6 -16q4 8 -6 16z" fill="#1f9d55"/><path d="M50 ${top+2}q2 -8 -6 -11q-3 6 6 11z" fill="#2bb56a"/>`; // sprout
  if(lv>=4)acc+=`<path d="M${50-rx+4} ${cy+10}q${rx-4} 9 ${2*rx-8} 0l-2 6q${-(rx-6)} 8 ${-(2*rx-12)} 0z" fill="#c2185b"/><path d="M${50+rx-12} ${cy+14}l6 12l5 -3l-4 -11z" fill="#a3144d"/>`; // scarf
  if(lv>=6)acc+=`<path d="M${50-rx*.8} ${top+ry*.45}q${rx*.8} -9 ${rx*1.6} 0" stroke="#0f9b8e" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="${50+rx*.55}" cy="${top+ry*.3}" r="3.4" fill="#ffd34d"/>`; // headband
  if(lv>=10)acc+=`<path d="M38 ${top-1}l3 -12l6 7l3 -10l3 10l6 -7l3 12z" fill="#ffd34d" stroke="#d49b0a" stroke-width="1.5" stroke-linejoin="round"/>`; // crown
  const spark=mood==="joy"?`<path d="M14 30l2 5l5 2l-5 2l-2 5l-2 -5l-5 -2l5 -2z M84 22l1.6 4l4 1.6l-4 1.6l-1.6 4l-1.6 -4l-4 -1.6l4 -1.6z" fill="#ffd34d"/>`:mood==="sleepy"?`<text x="76" y="30" font-family="Sora,sans-serif" font-weight="800" font-size="13" fill="#ffffffb0">z</text><text x="84" y="20" font-family="Sora,sans-serif" font-weight="800" font-size="9" fill="#ffffff80">z</text>`:"";
  return `<svg viewBox="0 0 100 100" role="img" aria-label="Your character, ${mood==="joy"?"overjoyed":mood==="sleepy"?"sleepy":mood==="sad"?"sad":"happy"}">
  <ellipse cx="50" cy="${cy+ry+3}" rx="${rx*.8}" ry="4" fill="#00000030"/>
  <ellipse cx="${50-rx*.45}" cy="${cy+ry-2}" rx="7" ry="5" fill="#f2a86f"/><ellipse cx="${50+rx*.45}" cy="${cy+ry-2}" rx="7" ry="5" fill="#f2a86f"/>
  <path d="M50 ${top-4}C${50+rx*.5} ${top-4} ${50+rx} ${cy-ry*.4} ${50+rx} ${cy+2}C${50+rx} ${cy+ry} ${50-rx} ${cy+ry} ${50-rx} ${cy+2}C${50-rx} ${cy-ry*.4} ${50-rx*.5} ${top-4} 50 ${top-4}z" fill="#ffc98f"/>
  <ellipse cx="50" cy="${cy+9}" rx="${rx*.55}" ry="${ry*.45}" fill="#ffe3c2"/>
  <ellipse cx="${50-rx*.6}" cy="${cy+3}" rx="5" ry="3" fill="#ff8fa3" opacity=".7"/><ellipse cx="${50+rx*.6}" cy="${cy+3}" rx="5" ry="3" fill="#ff8fa3" opacity=".7"/>
  ${acc}${eyes}${mouth}${spark}</svg>`}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const STAGES=[[1,"Baby"],[2,"Sprout"],[4,"Scarf"],[6,"Hero"],[10,"Crowned"]];
return{STAGES,svg,say:m=>pick(SAY[m]),next:lv=>lv<2?"Level 2: a sprout":lv<4?"Level 4: a scarf":lv<6?"Level 6: a headband":lv<10?"Level 10: a crown":null};
})();
