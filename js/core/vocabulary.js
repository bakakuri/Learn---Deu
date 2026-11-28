/* Small shared helpers for vocabulary data. */
(function(root){
  "use strict";
  function unique(list){
    if(!Array.isArray(list))return [];
    const seen=new Set();
    return list.filter(w=>{
      if(!w||typeof w.de!=="string"||!w.de.trim())return false;
      const key=w.de.trim().normalize("NFC");
      if(seen.has(key))return false;
      seen.add(key);return true;
    });
  }
  const api=Object.freeze({unique});
  root.DeutschGeoVocabulary=api;
  if(typeof module!=="undefined" && module.exports)module.exports=api;
})(typeof globalThis!=="undefined"?globalThis:this);
