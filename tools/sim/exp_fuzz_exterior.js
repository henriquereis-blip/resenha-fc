// v146: varredura de travamentos na carreira no exterior (vários países, ida e volta, demissão), com pilha do erro.
const {open}=require('./setup_common');
const PAISES=(process.argv[2]||'ESP,ENG,ITA,POR,ARG,FRA,JPN,USA,MEX,KSA,NED,TUR').split(',');
(async()=>{const {b,p,errs}=await open();
for(const k of PAISES){await p.reload();await p.waitForTimeout(300);
const r=await p.evaluate((k)=>{const log=[];const E=(tag,e)=>log.push('ERRO '+tag+' r'+G.round+' '+e.message+' | '+(e.stack||'').split('\n').slice(1,8).map(s=>s.trim().replace(/file:.*html:/,'')).join(' < '));
  try{localStorage.clear();S.mg=mgNew('equil');S.step='club';S.cl=k;S.coachName='T';const W=wd();const L=W.lg[k].cl;const x=L[ri(0,L.length-1)];
  A.pickfclub({id:x.id});S.sp='Direto';S.asst=asstCandidates('Direto');S.sa=0;S.obj='equ';startCareer(S.sc,'T','Direto',S.asst[0]);ex();G.phase='play';S.modal=null;log.push('inicio '+userClub().name)}catch(e){E('inicio',e);return log}
  for(let s=0;s<2;s++){
    for(let g=0;g<60;g++){try{startRound();while(!roundDone())stepAll();const o=finishRound();
      if(o==='fired'){const of=fireOffers();log.push('demitido r'+G.round+' -> '+of.map(i=>G.clubs[i]&&G.clubs[i].name).join('/'));takeJob(of[0]);if(G.round>=NR())break}
      if(o==='seasonEnd')break}catch(e){E('temp'+s,e);return log}}
    try{if(!G.summary||G.summary.season!==G.season)endSeason();newSeason();G.phase='play';S.modal=null;log.push('virou T'+G.season+' '+userClub().name)}catch(e){E('virada',e);return log}
    if(s===0){try{const br=G.clubs.filter(c=>c.div===0&&c.id!==G.user);takeJob(br[ri(0,br.length-1)].id);log.push('voltou '+userClub().name+' abroad '+!!G.abroad)}catch(e){E('volta',e);return log}}
  }
  return log},k);
console.log(k,JSON.stringify(r))}
console.log('pagina',JSON.stringify(errs.slice(0,5)));await b.close()})();
