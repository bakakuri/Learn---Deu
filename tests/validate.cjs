/* Run: node tests/validate.cjs (Node 18+, no dependencies). */
"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.join(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const json=p=>JSON.parse(read(p));
const words=json("json/vocabulary.json");
const phrases=json("json/daily_phrases.json");
const achievements=json("json/achievements.json");
const unique=require("../js/core/vocabulary.js");
const srs=require("../js/core/srs.js");

assert(Array.isArray(words)&&words.length>=700,"dictionary is missing");
assert(Array.isArray(phrases)&&phrases.length>0,"phrases missing");
assert(Array.isArray(achievements)&&achievements.length>0,"achievements missing");
assert.equal(unique.unique(words).length,words.length,"duplicate German terms found");
const supported=new Set(["A1","A2","B1","B2","C1","C2"]);
for(const [index,w] of words.entries()){
  for(const field of ["de","ka","phonetic","cat","level"]){
    assert.equal(typeof w[field],"string","entry "+index+" missing "+field);
    assert(w[field].trim(),"entry "+index+" empty "+field);
  }
  assert(supported.has(w.level),"bad CEFR level at "+index);
  if(w.alternateTranslations) assert(Array.isArray(w.alternateTranslations),"invalid alternative meanings");
}
assert.equal(unique.unique([...words,words[0]]).length,words.length);

const now=Date.UTC(2026,10,28,12);
const first=srs.schedule(null,2,now);
assert.equal(first.interval,2);
assert.equal(first.reps,1);
assert(!srs.isDue(first,now));
assert(srs.isDue(first,now+2*86400000));
const second=srs.schedule(first,2,now+2*86400000);
assert.equal(second.interval,4);
const hard=srs.schedule(second,0,now);
assert.equal(hard.reps,0);
assert(!srs.isDue(hard,now));
assert(srs.isDue(hard,now+600000));
assert.throws(()=>srs.schedule(null,4,now),RangeError);
assert(!srs.isDue({due:"bad date"},now));

const shell=read("index.html");
for(const filepath of ["css/style.css","js/core/vocabulary.js","js/core/srs.js","js/main.js"]){
  assert(shell.includes(filepath),"script or stylesheet not included: "+filepath);
}
const serviceWorker=read("sw.js");
assert(serviceWorker.includes("js/core/srs.js"));
assert(!serviceWorker.includes("fonts.googleapis.com"),"remote font must not block offline install");
for(const filepath of ["sw.js","js/main.js","js/ui-layout.js","js/ui-home.js","js/ui-motion.js","js/core/vocabulary.js","js/core/srs.js"]){
  new vm.Script(read(filepath),{filename:filepath});
}


const {inflateSync}=require("node:zlib");
for(const asset of ["assets/png/student.png","assets/png/brandenburg-gate.png","assets/png/microphone.png","assets/png/ui/illustrated-icons.png"]){
 const bytes=fs.readFileSync(path.join(root,asset));
 assert.equal(bytes.subarray(0,8).toString("hex"),"89504e470d0a1a0a",asset+" PNG signature");
 assert.equal(bytes[25],6,asset+" must have RGBA transparency");
 const width=bytes.readUInt32BE(16),height=bytes.readUInt32BE(20);
 let off=8,parts=[];
 while(off<bytes.length){
  const size=bytes.readUInt32BE(off),type=bytes.subarray(off+4,off+8).toString("ascii");
  if(type==="IDAT")parts.push(bytes.subarray(off+8,off+8+size));
  off+=size+12;
  if(type==="IEND")break;
 }
 assert.equal(inflateSync(Buffer.concat(parts)).length,height*(width*4+1),asset+" invalid deflate payload");
}
for(const resource of ["js/ui-layout.js","js/ui-home.js","js/ui-motion.js","css/v4-theme.css","css/v4-home.css","css/v4-mobile.css","css/v5-icons.css","css/v5-motion.css","css/v6-legibility.css","css/v7-responsive-icons.css"]){
 assert(shell.includes(resource),"HTML missing "+resource);
 assert(serviceWorker.includes("./"+resource),"PWA missing "+resource);
}
// The icon atlas must have 24 transparent, non-empty 96x96 cells.
const atlasBytes=fs.readFileSync(path.join(root,"assets/png/ui/illustrated-icons.png"));
assert.equal(atlasBytes.readUInt32BE(16),576,"atlas width should be 6 icons across");
assert.equal(atlasBytes.readUInt32BE(20),384,"atlas height should be 4 icon rows");
assert.equal(atlasBytes[25],6,"atlas must use RGBA PNG");
const atlasSource=read("js/ui-motion.js");
for(const name of ["home","words","cards","microphone","menu","lesson","grammar","quiz","trophy","progress","sound","search","arrow","play","flame","star","heart","calendar","target","headphones","settings","check","globe","sparkles"]){
  assert(atlasSource.includes('"'+name+'"'),"icon not mapped: "+name);
}
assert(!read("js/ui-motion.js").includes("<svg"),"no SVG icon markup allowed");

// Visual regression safeguards for the mobile-reading fixes.
const readable=read("css/v6-legibility.css");
assert(readable.includes("@media(max-width:430px)"),"narrow-phone layout is missing");
assert(readable.includes(".v4-two-col {grid-template-columns:minmax(0,1fr)"),"phone layout must not squeeze two cards");
assert(readable.includes(".v4-word strong {font-size:"),"daily word labels need an explicit legible size");
assert(readable.includes(".vocab-fav.v5-icon-slot"),"favorite icon contrast fix missing");
assert(readable.includes("[data-theme=\"dark\"]"),"dark theme contrast overrides missing");
const motionCode=read("js/ui-motion.js");
assert(motionCode.includes("button.style.overflow=oldOverflow"),"ripple animation must restore clipped text");


// Responsive PNG size safeguards: icon dimensions must track the parent box.
const relativeIcons=read("css/v7-responsive-icons.css");
const previousCss=read("css/v6-legibility.css");
assert(!previousCss.includes("--v5-size: 42px !important"),"blanket fixed-size override must be absent");
assert(relativeIcons.includes("background-size:600% 400%"),"sprite atlas must remain correctly positioned");
assert(relativeIcons.includes("--v5-size:min(92%,59px)"),"mobile navigation must use relative icon dimensions");
assert(relativeIcons.includes(".v4-word-picture.v5-icon-slot .v5-png"),"word card pictogram scaling missing");
assert(relativeIcons.includes(".v4-level-icon.v5-icon-slot .v5-png"),"CEFR level icons scaling missing");
assert(relativeIcons.includes(".vocab-fav.v5-icon-slot .v5-png"),"vocabulary icon scaling missing");
assert(relativeIcons.includes(".v5-button-icon .v5-png"),"inline button icon scaling missing");
assert(relativeIcons.includes("aspect-ratio:1/1"),"atlas icons should remain square when scaled");
assert(relativeIcons.includes("@media(max-width:375px)"),"small phone safeguards missing");
assert(read("index.html").includes('href="css/v7-responsive-icons.css"'),"responsive icon stylesheet is not loaded");
assert(read("sw.js").includes('"./css/v7-responsive-icons.css"'),"new CSS must be cached for PWA");

const layoutSource=read("js/ui-layout.js");
for(const id of ["home-title","daily-phrase","weekly-chart","quick-lessons","modern-levels","modern-daily-words","modern-goal-items"]){
 assert(layoutSource.includes('id="'+id+'"'),"home missing "+id);
}
// Browser-free integration tests: load main.js into lightweight DOM stubs.
const element=()=>({
  classList:{add(){},remove(){},toggle(){}},style:{},
  children:[],innerHTML:"",textContent:"",value:"",dataset:{}
});
const ui=new Map();
const ctx={
  console,Date,Math,JSON,Set,Map,
  window:{addEventListener(){},speechSynthesis:null},
  document:{
    documentElement:{setAttribute(){}},
    querySelectorAll(){return [];},querySelector(){return null;},
    getElementById(id){if(!ui.has(id))ui.set(id,element());return ui.get(id);}
  },
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},
  DeutschGeoSRS:srs,DeutschGeoVocabulary:unique,
  setTimeout(){return 1;},clearTimeout(){}
};
vm.createContext(ctx);
vm.runInContext(read("js/main.js"),ctx,{timeout:5000,filename:"js/main.js"});
const fixture=[...Array.from({length:6},(_,i)=>({
  de:"A1-"+i,ka:"ქართული "+i,phonetic:"a",cat:"კატეგორია",level:"A1",article:"der"
})),...Array.from({length:6},(_,i)=>({
  de:"A2-"+i,ka:"ქართული "+(i+6),phonetic:"a",cat:"კატეგორია",level:"A2",article:""
}))];
ctx.fixture=fixture;
vm.runInContext(
  "VOCABULARY=fixture;state.learnedWords=fixture.map(x=>x.de);state.reviewWords={};state.priorityWords=[];state.difficultWords=[];startTest('A1 ტესტი','A1');",
  ctx
);
assert.equal(vm.runInContext("quizSet.length",ctx),6);
assert(vm.runInContext("quizSet.every(x=>x.level==='A1')",ctx));
assert.equal(vm.runInContext("activeTest.level",ctx),"A1");
vm.runInContext("startTest('არტიკლები','article');",ctx);
assert(vm.runInContext("quizSet.every(x=>x.article==='der')",ctx));
vm.runInContext(
  "state.learnedWords=['A1-0'];state.reviewWords={'A1-0':{due:new Date(Date.now()-1000).toISOString(),interval:1,ease:2.5,reps:1}};",
  ctx
);
assert(vm.runInContext("getReviewWords().some(x=>x.de==='A1-0')",ctx));
assert(!vm.runInContext("getReviewWords().some(x=>x.de==='A1-1')",ctx));
assert(vm.runInContext("buildStudyPool().some(x=>x.de==='A1-1')",ctx));
vm.runInContext(
  "flashWords=fixture.slice(0,4);flashIdx=0;flashPoolSignature='all';renderFlashcard=()=>{};nextFlash('easy');",
  ctx
);
assert.equal(vm.runInContext("flashIdx",ctx),1);
assert.equal(vm.runInContext("flashWords.length",ctx),4);
console.log("PASS: JSON, deduplication, scheduling, quiz isolation, due queue, flash order, scripts and PWA.");
console.log("Vocabulary:",words.length,"entries");
