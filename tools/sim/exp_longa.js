// v146: estabilidade do jogo completo. K temporadas seguidas (Brasil + mundo vivo), conta erros de console, mede tempo por temporada,
// tempo da virada, tempo de salvar (JSON) e tamanho do save. Uso: node tools/sim/exp_longa.js K [clube]
const {open}=require('./setup_common');
const K=+(process.argv[2]||8),CL=process.argv[3]||'Bahia';
(async()=>{const {b,p,errs}=await open();const cons=[];p.on('console',m=>{if(m.type()==='error')cons.push(m.text().slice(0,160))});
const r=await p.evaluate(({K,CL})=>{localStorage.clear();S.mg=mgNew('equil');S.obj='equ';startCareer(G.clubs.find(c=>c.name===CL).id,'T','Direto',null);ex();G.phase='play';S.modal=null;wd();
  const out=[];
  for(let s=0;s<K;s++){const t0=performance.now();let g=0,o,fired=0;
    while(g++<200){if(G.round%6===3)autoPick(userClub());startRound();while(!roundDone())stepAll();o=finishRound();if(o==='fired'){fired++;const of=fireOffers();takeJob(of[0]);if(G.round>=NR())break;continue}if(o==='seasonEnd')break}
    if(!G.summary||G.summary.season!==G.season)endSeason();
    const t1=performance.now();newSeason();G.phase='play';S.modal=null;wd();const t2=performance.now();
    const j=JSON.stringify(G);const t3=performance.now();
    const W=G.wd;const sz=Object.values(W.sq).map(x=>x.length);
    out.push({temp:G.season-1,clube:userClub().name,demitido:fired,msTemporada:Math.round(t1-t0),msVirada:Math.round(t2-t1),msJSON:Math.round(t3-t2),saveKB:Math.round(j.length/1024),
      elenco:[Math.min(...sz),Math.max(...sz)],jogadoresMundo:sz.reduce((a,x)=>a+x,0),tecnicosDesempregados:(W.cp||[]).length,transfTemporada:(W.txN||[]).filter(x=>x.s===G.season-1||x.s===G.season).map(x=>x.kind+':'+x.n).join(' '),
      trocasTecnico:(W.cxN||{})[G.season-1]||0,melhor:(W.mdm||[]).slice(-1).map(x=>x.top[0].n+' '+x.top[0].g+'g')[0],forcaTop:Object.values(W.lg).flatMap(l=>l.cl).sort((a,b)=>b.r-a.r).slice(0,3).map(c=>c.n+' '+c.r).join(', ')})}
  return out},{K,CL});
for(const x of r)console.log(JSON.stringify(x));
console.log('ERROS_CONSOLE',cons.length,JSON.stringify(cons.slice(0,8)));console.log('ERROS_PAGINA',JSON.stringify(errs.slice(0,5)));await b.close()})();
