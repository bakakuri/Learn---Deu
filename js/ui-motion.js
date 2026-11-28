/* DeutschGeo v5 — PNG icon system + tasteful motion enhancements.
   No SVG, no dependencies, and no modification to quiz/SRS logic. */
(function(){
"use strict";
const ATLAS="assets/png/ui/illustrated-icons.png";
const NAMES=[
  "home","words","cards","microphone","menu","lesson",
  "grammar","quiz","trophy","progress","sound","search",
  "arrow","play","flame","star","heart","calendar",
  "target","headphones","settings","check","globe","sparkles"
];
const lookup=Object.fromEntries(NAMES.map((name,i)=>[name,{x:i%6,y:Math.floor(i/6)}]));
const prefersLess=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)");
const slowDevice=!!(navigator.connection&&navigator.connection.saveData);
const motionAllowed=()=>!slowDevice&&!(prefersLess&&prefersLess.matches);
function icon(name){
  const part=lookup[name]||lookup.star;
  const node=document.createElement("span");
  node.className="v5-png";
  node.style.setProperty("--v5-x",(part.x*20)+"%");
  node.style.setProperty("--v5-y",(part.y*100/3).toFixed(5)+"%");
  node.setAttribute("aria-hidden","true");
  return node;
}
function apply(target,name){
  if(!target||target.dataset.v5Png===name)return;
  target.dataset.v5Png=name;
  target.classList.add("v5-icon-slot");
  target.replaceChildren(icon(name));
}
function addBefore(button,name,options={}){
  if(!button||button.dataset.v5Button)return;
  button.dataset.v5Button=name;
  button.classList.add("v5-png-button");
  // Remove an old emoji only when it is the first literal text fragment.
  const first=[...button.childNodes].find(n=>n.nodeType===Node.TEXT_NODE);
  if(first){
    const raw=first.textContent;
    const cleaned=raw.replace(/^\s*(?:🔊|🔁|🚀|😓|😐|😊|✅|🗑|📤|📥|❤️|🔄|📝|⚡|⭐|🏆|🎯)\s*/u,"");
    if(cleaned!==raw)first.textContent=cleaned;
  }
  const wrap=document.createElement("span");
  wrap.className="v5-button-icon"+(options.reverse?" v5-previous":"");
  wrap.setAttribute("aria-hidden","true");
  wrap.appendChild(icon(name));
  button.prepend(wrap);
  if(!button.hasAttribute("aria-label")&&!button.textContent.trim())
    button.setAttribute("aria-label",options.label||"მოქმედება");
}
function mapEmojis(s){
  const str=(s||"").trim();
  for(const [mark,key] of [
    ["🔥","flame"],["🏆","trophy"],["📚","words"],["📖","words"],
    ["⭐","star"],["🌟","star"],["✨","sparkles"],["🏅","trophy"],
    ["🎯","target"],["⚡","star"],["📝","grammar"],["🎓","lesson"],
    ["✅","check"],["💎","sparkles"],["🎧","headphones"],["📅","calendar"],
    ["🎮","quiz"],["📊","progress"],["💬","grammar"],["🔊","sound"],
    ["❤️","heart"],["⚙️","settings"],["🔄","cards"],["🚀","play"]
  ])if(str.includes(mark))return key;
  return null;
}
function fixIconNodes(){
  const bottom={home:"home",vocab:"words",flash:"cards",phonetics:"microphone",settings:"menu"};
  document.querySelectorAll("#mobile-nav button[data-mobile-page]").forEach(btn=>{
    apply(btn.querySelector("span"),bottom[btn.dataset.mobilePage]||"menu");
  });
  const sidebar={home:"home",learn:"lesson",vocab:"words",grammar:"grammar",
    phonetics:"microphone",flash:"cards",quiz:"quiz",tests:"quiz",achievements:"trophy",settings:"settings"};
  document.querySelectorAll(".rs-nav-item[data-page]").forEach(item=>
    apply(item.querySelector(".rs-nav-icon"),sidebar[item.dataset.page]||"star"));
  const sections={"↗":"progress","▱":"cards","🎙":"microphone","▤":"lesson","🏆":"trophy","☑":"check"};
  document.querySelectorAll(".v4-yellow-icon").forEach(el=>{if(!el.dataset.v5Png)apply(el,sections[el.textContent.trim()]||"star")});
  apply(document.querySelector(".v4-search>span"),"search");
  apply(document.querySelector(".v4-round-action"),"trophy");
  apply(document.querySelector(".v4-cat-menu"),"menu");
  apply(document.querySelector(".v4-sound>span"),"sound");
  apply(document.querySelector(".v4-target"),"target");
  document.querySelectorAll(".v4-cta>span").forEach(el=>apply(el,"arrow"));
  document.querySelectorAll(".v4-word-picture").forEach((el,i)=>apply(el,["calendar","globe","words"][i%3]));
  document.querySelectorAll(".v4-level-icon").forEach((el,i)=>apply(el,["globe","calendar","headphones","lesson","words","trophy"][i%6]));
  document.querySelectorAll(".v4-goal-check").forEach(el=>{if(el.textContent.trim())apply(el,"check")});
  document.querySelectorAll(".v4-goal-arrow").forEach(el=>apply(el,"arrow"));
  document.querySelectorAll(".achievement-icon").forEach(el=>{if(!el.dataset.v5Png)apply(el,mapEmojis(el.textContent)||"trophy")});
  document.querySelectorAll(".stat-card-icon").forEach(el=>{if(!el.dataset.v5Png)apply(el,mapEmojis(el.textContent)||"progress")});
  document.querySelectorAll(".vocab-fav").forEach(el=>{
    apply(el,"heart");
    el.title="ფავორიტებში დამატება";
    el.setAttribute("role","button");
    el.tabIndex=0;
    if(!el.dataset.v5Keyboard){
      el.dataset.v5Keyboard="1";
      el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();el.click()}});
    }
  });
  document.querySelectorAll(".vocab-audio-btn").forEach(el=>{
    apply(el,"sound");
    el.setAttribute("aria-label","სიტყვის მოსმენა");
  });
  document.querySelectorAll(".v4-inline-link").forEach(el=>{
    if(el.dataset.v5Button)return;
    if(el.lastChild&&el.lastChild.nodeType===Node.TEXT_NODE)
      el.lastChild.textContent=el.lastChild.textContent.replace(/\s*→\s*$/,"");
    addBefore(el,"arrow");
  });
  document.querySelectorAll(".v4-goal-items button").forEach(el=>el.classList.add("v5-motion-target"));
  const phrase=document.querySelector(".v4-phrase .daily-phrase-label");
  if(phrase&&!phrase.dataset.v5Png){
    phrase.dataset.v5Png="calendar";
    phrase.classList.add("v5-label-icon");
    phrase.textContent=phrase.textContent.replace(/📅/u,"").trim();
    phrase.prepend(icon("calendar"));
  }
  document.querySelectorAll(".fc-btn.hard,.fc-btn.ok,.fc-btn.easy").forEach(btn=>{
    const kind=btn.classList.contains("hard")?"target":btn.classList.contains("ok")?"cards":"star";
    addBefore(btn,kind);
  });
  document.querySelectorAll(".learn-audio-btn").forEach(btn=>addBefore(btn,"sound"));
  document.querySelectorAll(".quiz-restart").forEach(btn=>addBefore(btn,"cards"));
  document.querySelectorAll(".quiz-next-btn").forEach(btn=>{
    if(btn.dataset.v5Button)return;
    btn.textContent=btn.textContent.replace(/\s*→\s*$/,"");
    addBefore(btn,"arrow");
  });
  document.querySelectorAll(".start-learning-btn .btn-icon").forEach(el=>apply(el,"play"));
  document.querySelectorAll(".primary-btn").forEach(btn=>{
    if(btn.dataset.v5Button)return;
    const label=btn.textContent;
    addBefore(btn,/მოსმენა/.test(label)?"sound":/ექსპორტ/.test(label)?"globe":/იმპორტ/.test(label)?"words":/შენახვა/.test(label)?"check":"play");
  });
  document.querySelectorAll(".clear-storage-btn").forEach(btn=>addBefore(btn,"settings"));
  document.querySelectorAll(".vfb-btn").forEach(btn=>{
    const t=btn.textContent;
    if(t.includes("ფავ"))addBefore(btn,"heart");
    else if(t.includes("ნასწავლი"))addBefore(btn,"check");
    else if(t.includes("გასამეო"))addBefore(btn,"cards");
  });
  document.querySelectorAll(".quiz-result-emoji,.learn-complete-emoji").forEach(el=>{if(!el.dataset.v5Png)apply(el,mapEmojis(el.textContent)||"trophy")});
}
function addDecor(){
  const targets=[
    [".v4-hero-art", "headphones", "one"],
    [".v4-hero-art", "sparkles", "two"],
    [".v4-words", "sparkles", ""],
    [".v4-progress", "star", ""],
    [".v4-quiz-preview", "sparkles", ""]
  ];
  for(const [query,name,position] of targets){
    const parent=document.querySelector(query);
    if(!parent||parent.querySelector(".v5-ornament."+name))continue;
    const el=document.createElement("span");
    el.className="v5-ornament "+name+(position?" "+position:"");
    el.appendChild(icon(name));
    el.setAttribute("aria-hidden","true");
    parent.appendChild(el);
  }
}
let observer=null;
const motionTargets=".v4-hero,.v4-home>.v4-panel,.v4-two-col>.v4-panel,.v4-secondary>*,.vocab-card,.lesson-item,.grammar-rule,.achievement-card,.test-card,.quiz-card,.learn-session-card,.flashcard-container";
function revealCandidates(){
  document.querySelectorAll(motionTargets).forEach((node,i)=>{
    if(node.dataset.v5Reveal)return;
    node.dataset.v5Reveal="1";
    if(!motionAllowed()||!observer){
      node.classList.add("v5-inview");
      return;
    }
    node.style.setProperty("--v5-delay",Math.min(180,(i%4)*50)+"ms");
    node.classList.add("v5-enter");
    observer.observe(node);
  });
}
let pending=false;
function upgrade(){
  pending=false;
  fixIconNodes();
  addDecor();
  revealCandidates();
}
function schedule(){
  if(pending)return;
  pending=true;
  if(window.requestAnimationFrame)requestAnimationFrame(upgrade);else setTimeout(upgrade,16);
}
function bindActions(){
  document.addEventListener("click",event=>{
    const button=event.target.closest("button,.rs-nav-item,.cat-item");
    if(!button||!motionAllowed())return;
    if(button.disabled)return;
    button.classList.remove("v5-active-pulse");
    // Restart small interaction pulse.
    void button.offsetWidth;
    button.classList.add("v5-active-pulse");
    const rect=button.getBoundingClientRect();
    if(rect.width<200&&rect.height<100){
      const ripple=document.createElement("span");
      ripple.className="v5-ripple";
      ripple.style.left=(event.clientX-rect.left)+"px";
      ripple.style.top=(event.clientY-rect.top)+"px";
      const oldPosition=button.style.position;
      const oldOverflow=button.style.overflow;
      if(getComputedStyle(button).position==="static")button.style.position="relative";
      button.style.overflow="hidden";
      button.appendChild(ripple);
      ripple.addEventListener("animationend",()=>{
        ripple.remove();
        button.style.overflow=oldOverflow;
        button.style.position=oldPosition;
      },{once:true});
    }
  },{passive:true});
}
function scrollLine(){
  const page=document.getElementById("page-area");
  if(!page)return;
  const line=document.createElement("div");line.id="v5-scroll-line";
  line.setAttribute("aria-hidden","true");document.body.appendChild(line);
  let busy=false;
  page.addEventListener("scroll",()=>{
    if(busy)return;busy=true;
    requestAnimationFrame(()=>{
      const max=page.scrollHeight-page.clientHeight;
      const p=max?Math.max(0,Math.min(1,page.scrollTop/max)):0;
      line.style.transform="scaleX("+p+")";
      busy=false;
    });
  },{passive:true});
}
document.addEventListener("DOMContentLoaded",()=>{
  if(!document.getElementById("app"))return;
  if(typeof IntersectionObserver!=="undefined"&&motionAllowed()){
    observer=new IntersectionObserver(items=>{
      for(const item of items){
        if(item.isIntersecting){
          item.target.classList.add("v5-inview");
          observer.unobserve(item.target);
        }
      }
    },{root:document.getElementById("page-area"),rootMargin:"0px 0px 100px 0px",threshold:.06});
  }
  const app=document.getElementById("app");
  const watch=new MutationObserver(schedule);
  watch.observe(app,{childList:true,subtree:true});
  bindActions();scrollLine();schedule();
});
})();
