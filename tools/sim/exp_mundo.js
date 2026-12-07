// v143: mundo vivo (ext104): elencos, artilharia, evolução, roundtrip da carreira no exterior. Uso: node tools/sim/exp_mundo.js [temporadas]
const {open}=require('./setup_common');
const K=+(process.argv[2]||3);
(async()=>{const {b,p,errs}=await open();
const r=await p.evaluate((K)=>{localStorage.clear();S.mg=mgNew('equil');S.obj='equ';
  const t0=performance.now();const W=wd();const tInit=Math.round(performance.now()-t0);
  startCareer(G.clubs.find(c=>c.name==='Palmeiras').id,'T','Direto',null);ex();G.phase='play';S.modal=null;
  const out={tInit,clubesComElenco:Object.keys(W.sq).length,jogadores:Object.values(W.sq).reduce((s,x)=>s+x.length,0)};
  const eng=()=>W.lg.ENG.cl;const q0=eng().map(c=>c.q0);out.engTop14=eng().slice(0,3).map(c=>c.n+' '+c.q0+' r='+c.r);
  const temps=[];
  for(let s=0;s<K;s++){let g=0,o;const t1=performance.now();
    while(g++<200){if(G.round%6===3)autoPick(userClub());startRound();while(!roundDone())stepAll();o=finishRound();if(o==='fired'||o==='seasonEnd')break}
    const sc=wsqScorers('ENG',3).map(x=>x.n+' '+x.g+'g/'+x.a+'a');const sc2=wsqScorers('FRA',1).map(x=>x.n+' '+x.g);
    if(o==='fired'){const of=fireOffers();takeJob(of[0])}else if(!G.summary||G.summary.season!==G.season)endSeason();
    temps.push({temp:G.season,ms:Math.round(performance.now()-t1),artENG:sc,artFRA:sc2});
    newSeason();G.phase='play';S.modal=null;wd()}
  out.temps=temps;
  const W2=wd();out.depois={tamanhos:[Math.min(...Object.values(W2.sq).map(x=>x.length)),Math.max(...Object.values(W2.sq).map(x=>x.length))],
    engR:W2.lg.ENG.cl.slice(0,3).map(c=>c.n+' '+c.q0+'->'+wsqTop14(W2.sq[c.id]).toFixed(1)+' r='+c.r+' (b='+c.b+')'),idades:+(Object.values(W2.sq).flat().reduce((s,x)=>s+x[2],0)/Object.values(W2.sq).flat().length).toFixed(1),
    saveKB:Math.round(JSON.stringify(G).length/1024),scr:(W2.scr&&W2.scr.ENG||[]).map(x=>x.s+':'+x.t[0].n+' '+x.t[0].g)};
  /* roundtrip: ir para a Inglaterra e voltar devolve o elenco ao mundo */
  const lc=W2.lg.ENG.cl.find(c=>c.n==='Arsenal');const antes=W2.sq[lc.id].map(x=>x[0]).join(',');
  const nid=natify('ENG',lc.id);const c=G.clubs[nid];out.rt={clube:c.name,jogadoresCompletos:c.squad.length,mesmoElenco:c.squad.map(P).map(x=>x.name).sort().join(',')===antes.split(',').sort().join(',')};
  c.squad.map(P)[0].goals=7;denat();const dep=W2.sq[lc.id];out.rt.voltou=dep.length;out.rt.gols7=dep.some(x=>x[6]===7);
  return out},K);
console.log(JSON.stringify(r,null,1));console.log(errs.slice(0,5));await b.close()})();
