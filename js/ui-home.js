/* DeutschGeo v4 — warm responsive home dashboard. Uses app state/data, no fake metrics. */
function modernEl(id){ return document.getElementById(id); }
function modernEscape(s){ return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function modernDay(){ return localDateKey(new Date()); }
function modernDaily(){
  const day=modernDay();
  if(!state.dailyActivity||state.dailyActivity.day!==day){
    state.dailyActivity={day,words:[],grammar:0,quiz:0};
  }
  return state.dailyActivity;
}
function noteModernActivity(kind,word){
  const d=modernDaily();
  if(kind==="word"&&word&&!d.words.includes(word))d.words.push(word);
  if(kind==="grammar")d.grammar++;
  if(kind==="quiz")d.quiz++;
}
function modernSearch(e){
  if(e&&e.preventDefault)e.preventDefault();
  const input=modernEl("modern-search-input");
  const q=input?input.value.trim():"";
  state.vocabFilter="all";state.vocabCategory=null;state.currentVocabPage=1;
  const target=modernEl("vocab-search");
  if(target)target.value=q;
  navigate("vocab");renderVocab();
  return false;
}
function modernLevel(level){
  state.vocabFilter=level;
  state.vocabCategory=null;state.currentVocabPage=1;
  const target=modernEl("vocab-search");
  if(target)target.value="";
  navigate("vocab");
}
function modernSpeakWord(i){
  const word=(window.modernWordSet||[])[i];
  if(word)speak(normalizeWordDisplay(word));
}
function modernWordCards(){
  const el=modernEl("modern-daily-words");
  if(!el||!VOCABULARY.length)return;
  const source=getUnstartedWords().length?getUnstartedWords():VOCABULARY;
  const first=source.slice(0,3);
  window.modernWordSet=first;
  const pictures=["📅","🏙️","📘"];
  el.innerHTML=first.map((word,i)=>'<button class="v4-word v4-word-'+i+'" onclick="modernSpeakWord('+i+')" aria-label="'+modernEscape(word.de)+' მოსმენა">'
    +'<span class="v4-word-picture" aria-hidden="true">'+pictures[i]+'</span>'
    +'<strong>'+modernEscape(normalizeWordDisplay(word))+'</strong>'
    +'<small>'+modernEscape(word.ka)+'</small></button>').join("");
}
function modernLevelCards(){
  const el=modernEl("modern-levels");
  if(!el)return;
  const levels=["A1","A2","B1","B2","C1","C2"];
  const icons=["🏙️","☕","🎧","💻","📚","🏆"];
  el.innerHTML=levels.map((level,i)=>{
    const list=VOCABULARY.filter(w=>w.level===level);
    const mastered=list.filter(w=>state.learnedWords.includes(w.de)).length;
    const percent=list.length?Math.round(mastered/list.length*100):0;
    return '<button class="v4-level v4-level-'+i+'" onclick="modernLevel(\''+level+'\')" aria-label="'+level+' ლექსიკონი">'
      +'<span class="v4-level-badge">'+level+'</span><span class="v4-level-icon" aria-hidden="true">'+icons[i]+'</span>'
      +'<strong>'+level+' დონე</strong><small>'+mastered+' / '+list.length+' სიტყვა</small>'
      +'<span class="v4-level-track"><span style="width:'+percent+'%"></span></span>'
      +'</button>';
  }).join("");
}
function modernGoalCards(){
  const d=modernDaily();
  const goals=[
    {done:d.words.length>=10,detail:Math.min(10,d.words.length)+' / 10 სიტყვა',title:"10 სიტყვის ვარჯიში",page:"learn"},
    {done:d.grammar>0,detail:d.grammar+" თემა",title:"გრამატიკის გაცნობა",page:"grammar"},
    {done:d.quiz>0,detail:d.quiz+" ქვიზი",title:"ერთი კვიზის გავლა",page:"quiz"}
  ];
  const count=modernEl("modern-goal-count");
  if(count)count.textContent=goals.filter(g=>g.done).length+" / 3";
  const el=modernEl("modern-goal-items");
  if(!el)return;
  el.innerHTML=goals.map(g=>'<button onclick="'+(g.page==="learn"?"startLearningSession()":"navigate('"+g.page+"')")+'" class="v4-goal'+(g.done?' done':'')+'">'
    +'<span class="v4-goal-check">'+(g.done?'✓':'')+'</span>'
    +'<span><strong>'+g.title+'</strong><small>'+g.detail+'</small></span><span class="v4-goal-arrow">›</span></button>').join("");
}
function syncModernNavigation(page){
  document.querySelectorAll("#mobile-nav [data-mobile-page]").forEach(b=>b.classList.toggle("active",b.dataset.mobilePage===page));
}
function syncModernHome(){
  const total=VOCABULARY.length;
  const mastered=getLearnedVocab().length;
  const percent=total?Math.round(mastered/total*100):0;
  const ring=modernEl("modern-progress-ring");
  if(ring)ring.style.setProperty("--done",percent+"%");
  const value=modernEl("modern-percent");if(value)value.textContent=percent+"%";
  const count=modernEl("modern-word-fraction");if(count)count.textContent=mastered+" / "+total;
  const user=modernEl("header-profile-name");if(user)user.textContent=state.name||"სტუდენტი";
  if(modernEl("modern-goal-items"))modernGoalCards();
}
function renderModernHome(){
  modernWordCards();
  modernLevelCards();
  syncModernHome();
}
