// v146: artilharia e Melhor do Mundo ao longo de K temporadas com partidas (diagnóstico).
const {open}=require('./setup_common');
const K=+(process.argv[2]||4);
(async()=>{const {b,p,errs}=await open();
const r=await p.evaluate((K)=>{localStorage.clear();S.mg=mgNew('equil');S.obj='equ';startCareer(G.clubs.find(c=>c.name==='Bahia').id,'T','Direto',null);ex();G.phase='play';S.modal=null;const W=wd();const out=[];
  for(let s=0;s<K;s++){let g=0,o;while(g++<200){startRound();while(!roundDone())stepAll();o=finishRound();if(o==='fired'){const of=fireOffers();takeJob(of[0]);if(G.round>=NR())break;continue}if(o==='seasonEnd')break}
    const pre={eng:wsqScorers('ENG',3).map(x=>x.n+' '+x.g+' ('+x.o+')'),esp:wsqScorers('ESP',2).map(x=>x.n+' '+x.g+' ('+x.o+')'),jogosENG:W.lg.ENG.cl[0].J};
    if(!G.summary||G.summary.season!==G.season)endSeason();
    const m=(W.mdm||[]).slice(-1)[0];pre.mdm=m?m.s+': '+m.top.slice(0,3).map(x=>x.n+' '+x.g+'g ('+x.o+')').join(' | '):null;pre.es=W.es;pre.season=G.season;
    out.push(pre);newSeason();G.phase='play';S.modal=null;wd()}
  return out},K);
for(const x of r)console.log(JSON.stringify(x));await b.close()})();
