// v146: Melhor do Mundo (ext107) depois de 1 temporada.
const {open}=require('./setup_common');
(async()=>{const {b,p,errs}=await open();
const r=await p.evaluate(()=>{localStorage.clear();S.mg=mgNew('equil');S.obj='equ';startCareer(G.clubs.find(c=>c.name==='Palmeiras').id,'T','Direto',null);ex();G.phase='play';S.modal=null;wd();
  let g=0,o;while(g++<200){if(G.round%6===3)autoPick(userClub());startRound();while(!roundDone())stepAll();o=finishRound();if(o==='fired'){const of=fireOffers();takeJob(of[0]);continue}if(o==='seasonEnd')break}
  if(!G.summary||G.summary.season!==G.season)endSeason();
  const W=G.wd;const m=W.mdm&&W.mdm.slice(-1)[0];S.ctab='mundo';S.wc=null;const h=vComp();
  return {mdm:m?m.top.slice(0,5).map(x=>`${x.n} (${x.club}) ${x.g}g ${x.a}a ovr${x.o} = ${x.v}`):null,tela:h.includes('Melhor do mundo')}});
console.log(JSON.stringify(r,null,1));console.log(errs.slice(0,3));await b.close()})();
