/* DeutschGeo pure SRS engine. No UI or storage dependencies. */
(function(root){
  "use strict";
  const DAY=86400000;
  function schedule(previous,rating,now=Date.now()){
    if(![0,1,2].includes(rating)) throw new RangeError("Invalid rating");
    const p=previous && typeof previous==="object"?previous:{};
    const reps0=Number.isFinite(p.reps)?Math.max(0,p.reps):0;
    const interval0=Number.isFinite(p.interval)?Math.max(0,p.interval):0;
    let ease=Number.isFinite(p.ease)?Math.min(3,Math.max(1.3,p.ease)):2.5;
    let reps,interval,due;
    if(rating===0){
      reps=0;interval=0;ease=Math.max(1.3,ease-0.2);
      due=new Date(now+10*60000).toISOString();
    } else {
      reps=reps0+1;
      if(rating===1){
        interval=reps===1?1:reps===2?3:Math.max(1,Math.round(interval0*ease));
        ease=Math.max(1.3,ease-0.05);
      } else {
        interval=reps===1?2:reps===2?4:Math.max(1,Math.round(interval0*ease*1.1));
        ease=Math.min(3,ease+0.1);
      }
      due=new Date(now+interval*DAY).toISOString();
    }
    return {interval,ease,reps,due};
  }
  function isDue(record,now=Date.now()){
    if(!record || !record.due) return false;
    const time=Date.parse(record.due);
    return Number.isFinite(time) && time<=now;
  }
  const api=Object.freeze({schedule,isDue});
  root.DeutschGeoSRS=api;
  if(typeof module!=="undefined" && module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
