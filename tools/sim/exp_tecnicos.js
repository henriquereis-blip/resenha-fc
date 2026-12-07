// v145: técnicos do mundo (ext106): demissões por temporada, estrangeiros, técnico tirado de outro clube, Brasil <-> mundo, telas.
const {open}=require('./setup_common');
const K=+(process.argv[2]||2);
(async()=>{const {b,p,errs}=await open();
const r=await p.evaluate((K)=>{localStorage.clear();S.mg=mgNew('equil');S.obj='equ';
  startCareer(G.clubs.find(c=>c.name==='Palmeiras').id,'T','Direto',null);ex();G.phase='play';S.modal=null;const W=wd();
  const nat0={};let tot=0,est=0;for(const k in W.lg){if(k==='SEL'||k==='SEU')continue;for(const c of W.lg[k].cl){tot++;if(c.co&&c.co.nat!==k)est++}}
  const out={clubes:tot,estrangeirosInicio:est};const brBefore=G.clubs.filter(c=>c.div<=1&&c.coach&&c.coach.nat).length;
  for(let s=0;s<K;s++){let g=0,o;while(g++<200){if(G.round%6===3)autoPick(userClub());startRound();while(!roundDone())stepAll();o=finishRound();if(o==='fired'||o==='seasonEnd')break}
    if(o==='fired'){const of=fireOffers();takeJob(of[0])}else if(!G.summary||G.summary.season!==G.season)endSeason();newSeason();G.phase='play';S.modal=null;wd()}
  const cx=W.cx||[];const per={};for(const x of cx)per[x.s]=(per[x.s]||0)+1;
  let est2=0;for(const k in W.lg){if(k==='SEL'||k==='SEU')continue;for(const c of W.lg[k].cl)if(c.co&&c.co.nat!==k)est2++}
  out.trocasPorTemporada=W.cxN;out.contratouEstrangeiro=W.cxE;out.trocasEstrangeiro=cx.filter(x=>x.nn&&x.nn!==x.k).length+'/'+cx.length;out.tirados=cx.filter(x=>String(x.src||'').startsWith('tirou')).length;
  out.doBrasil=cx.filter(x=>x.src==='desempregado no Brasil').length;out.estrangeirosFim=est2;
  out.brComEstrangeiro=G.clubs.filter(c=>c.coach&&c.coach.nat&&c.coach.nat!=='BRA').map(c=>c.name+': '+c.coach.name+' ('+c.coach.nat+')').slice(0,5);
  out.exemplos=cx.slice(0,6).map(x=>`${x.club} (${x.k}): ${x.old} -> ${x.nw} [${x.nn}] ${x.why}`);
  out.semTecnico=Object.values(W.lg).flatMap(l=>l.cl).filter(c=>!c.co).length;
  /* telas */
  S.ctab='mundo';S.wc=null;let h1=vComp();S.wc='ENG';let h2=vComp();out.telas={home:h1.includes('Dança das cadeiras'),melhores:h1.includes('Melhores técnicos'),liga:h2.includes('Técnicos da liga'),artilharia:h2.includes('Artilharia'),transf:h2.includes('Transferências')};
  /* propostas com vaga aberta */
  try{W.vac.unshift({s:G.season,r:G.round,id:W.lg.ENG.cl[12].id,k:'ENG'});out.propostas=fjobOffers(true).map(id=>liteById(id).x.n)}catch(e){out.propostas='erro '+e.message}
  return out},K);
console.log(JSON.stringify(r,null,1));console.log(errs.slice(0,5));await b.close()})();
