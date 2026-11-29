// v142: confere capacidade real dos estádios. Uso: node tools/sim/exp_cap.js
const {open}=require('./setup_common');
(async()=>{const {b,p,errs}=await open();
const r=await p.evaluate(()=>{newWorld();const out={BRA:G.clubs.slice(0,20).map(c=>c.name+' '+c.cap)};
  const W=wd();for(const [k,n] of [['ENG','Arsenal'],['ESP','Real Madrid'],['ITA','Napoli'],['JPN','Gamba Osaka']]){const x=W.lg[k].cl.find(c=>c.n===n);if(!x)continue;const nid=natify(k,x.id);const c=G.clubs[nid];out[k]=c.name+' '+c.cap+' ('+stadName86(c)+')'}
  return out});
console.log(JSON.stringify(r,null,1));console.log(errs.slice(0,3));await b.close()})();
