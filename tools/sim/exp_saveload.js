// v146: salvar e carregar no meio da temporada com o mundo vivo (elencos, técnicos, dinheiro, transferências) e conferir que volta igual.
const {open}=require('./setup_common');
(async()=>{const {b,p,errs}=await open();
const a=await p.evaluate(async()=>{localStorage.clear();S.mg=mgNew('equil');S.obj='equ';startCareer(G.clubs.find(c=>c.name==='Grêmio').id,'T','Direto',null);ex();G.phase='play';S.modal=null;wd();
  for(let g=0;g<22;g++){startRound();while(!roundDone())stepAll();finishRound()}
  save();if(SKV.flush)SKV.flush();await new Promise(r=>setTimeout(r,1500));
  const W=G.wd;const eng=W.lg.ENG.cl[0];
  return {round:G.round,user:userClub().name,sqEng:W.sq[eng.id].map(x=>x[0]+':'+x[3]+':'+x[6]).join(','),co:eng.co&&eng.co.n,cash:W.cash&&W.cash[eng.id],tx:(W.tx||[]).length,cx:(W.cx||[]).length,players:Object.keys(G.players).length,sqN:Object.keys(W.sq).length}});
await p.reload();await p.waitForTimeout(1500);
const c=await p.evaluate(()=>{const ok=loadSave();const W=G.wd;const eng=W.lg.ENG.cl[0];
  return {ok,round:G.round,user:userClub().name,sqEng:W.sq[eng.id].map(x=>x[0]+':'+x[3]+':'+x[6]).join(','),co:eng.co&&eng.co.n,cash:W.cash&&W.cash[eng.id],tx:(W.tx||[]).length,cx:(W.cx||[]).length,players:Object.keys(G.players).length,sqN:Object.keys(W.sq).length}});
/* e continua jogando depois de carregar */
const d=await p.evaluate(()=>{for(let g=0;g<3;g++){startRound();while(!roundDone())stepAll();finishRound()}return {round:G.round}});
const iguais={};for(const k in a)iguais[k]=JSON.stringify(a[k])===JSON.stringify(c[k]);
console.log(JSON.stringify({carregou:c.ok,iguais,depois:d,round:[a.round,c.round],tx:[a.tx,c.tx],cx:[a.cx,c.cx]}));console.log(errs.slice(0,3));await b.close()})();
