// v144: transferências do mundo (ext105). Joga K temporadas e mede janelas, valores, fluxos entre ligas e Brasil, e força dos clubes.
const {open}=require('./setup_common');
const K=+(process.argv[2]||2);
(async()=>{const {b,p,errs}=await open();
const r=await p.evaluate((K)=>{localStorage.clear();S.mg=mgNew('equil');S.obj='equ';
  startCareer(G.clubs.find(c=>c.name==='Palmeiras').id,'T','Direto',null);ex();G.phase='play';S.modal=null;wd();
  const W=G.wd;const r0={};for(const k of ['ENG','ESP','FRA']){r0[k]=W.lg[k].cl.slice().sort((a,b)=>b.r-a.r).slice(0,3).map(c=>c.n+' '+c.r)}
  const t0=performance.now();let tw=0;
  for(let s=0;s<K;s++){let g=0,o;while(g++<200){if(G.round%6===3)autoPick(userClub());const a=performance.now();startRound();while(!roundDone())stepAll();o=finishRound();if(G.round===20)tw+=performance.now()-a;if(o==='fired'||o==='seasonEnd')break}
    if(o==='fired'){const of=fireOffers();takeJob(of[0])}else if(!G.summary||G.summary.season!==G.season)endSeason();
    const a=performance.now();newSeason();G.phase='play';S.modal=null;wd();tw+=performance.now()-a}
  const tx=W.tx||[];
  const cross=tx.filter(x=>x.fk!==x.tk).length,br=tx.filter(x=>x.fk==='BRA').length;
  const big=tx.filter(x=>x.fee).slice().sort((a,b)=>b.fee-a.fee).slice(0,8).map(x=>`${x.n} (${x.o}) ${x.f}→${x.t} ${x.fee}`);
  const r1={};for(const k of ['ENG','ESP','FRA'])r1[k]=W.lg[k].cl.slice().sort((a,b)=>b.r-a.r).slice(0,3).map(c=>c.n+' '+c.r);
  /* mercado mundial do usuário vem dos elencos */
  wmRefresh();const mk=W.mk.l.slice(0,3).map(x=>x.n+' ('+x.club+') '+x.ovr);
  const inSq=W.mk.l.filter(x=>{for(const k in W.lg){const c=W.lg[k].cl.find(y=>y.n===x.club);if(c&&W.sq[c.id]&&W.sq[c.id].some(p=>p[0]===x.n))return true}return false}).length;
  const sizes=Object.values(W.sq).map(x=>x.length);
  return {exportBR:W.brx||0,importBR:W.bri||0,janelas:W.txN,total:tx.length,entreLigas:cross,doBrasil:br,maiores:big,forcaAntes:r0,forcaDepois:r1,mercadoUsuario:mk,mercadoNoElenco:inSq+'/'+W.mk.l.length,tamanhos:[Math.min(...sizes),Math.max(...sizes)],msJanelas:Math.round(tw)}},K);
console.log(JSON.stringify(r,null,1));console.log(errs.slice(0,5));await b.close()})();
