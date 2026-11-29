// v146: carreira no exterior com o mundo vivo: começa num clube de fora pelo seletor, joga meia temporada, volta ao Brasil.
const {open}=require('./setup_common');
(async()=>{const {b,p,errs}=await open();const cons=[];p.on('console',m=>{if(m.type()==='error')cons.push(m.text().slice(0,160))});
const r=await p.evaluate(()=>{localStorage.clear();S.mg=mgNew('equil');S.step='club';S.cl='ESP';S.coachName='T';
  const W=wd();const x=W.lg.ESP.cl.find(c=>c.n==='Sevilla')||W.lg.ESP.cl[8];
  const antes=W.sq[x.id].map(p=>p[0]).sort().join(',');const coW=x.co&&x.co.n;
  A.pickfclub({id:x.id});S.sp='Direto';S.asst=asstCandidates('Direto');S.sa=0;S.obj='equ';
  startCareer(S.sc,'T','Direto',S.asst[0]);ex();G.phase='play';S.modal=null;
  const c=userClub();const out={clube:c.name,mesmoElenco:c.squad.map(P).map(p=>p.name).sort().join(',')===antes,tecnicoClubeMundo:coW};
  out.inicio=userClub().name;
  for(let g=0;g<18;g++){try{startRound();while(!roundDone())stepAll();const o=finishRound();if(o==='fired'){out.demitido=G.round;break}}catch(e){out.erroExterior='r'+G.round+' '+e.message+' | '+(e.stack||'').split('\n').slice(1,8).map(s=>s.trim().replace(/file:.*html:/,'')).join(' < ');break}}
  out.rodada=G.round;out.pos=posOf(userClub());
  /* outras ligas seguem com elenco e artilharia */
  out.artENG=wsqScorers('ENG',1).map(x=>x.n+' '+x.g)[0];
  /* a liga do usuário (natificada) não roda no abstrato */
  out.espAbstrato=W.lg.ESP?W.lg.ESP.cl.reduce((s,c)=>s+c.J,0):'fora';
  /* volta ao Brasil: assume um clube da Série A */
  const vendido=userClub().squad.map(P)[5];vendido.goals=4;
  takeJob(G.clubs.find(c=>c.name==='Fortaleza'||c.div===1).id);
  out.voltou=userClub().name;out.abroad=!!G.abroad;
  const back=G.wd.sq[x.id];out.elencoDevolvido=back?back.length:0;out.golsPreservados=back?back.some(p=>p[0]===vendido.name&&p[6]===4):false;
  for(let g=0;g<3;g++){try{startRound();while(!roundDone())stepAll();finishRound()}catch(e){out.erroBrasil='r'+G.round+' '+e.message+' | '+(e.stack||'').split('\n').slice(1,8).map(s=>s.trim().replace(/file:.*html:/,'')).join(' < ');break}}out.rodadaBrasil=G.round;
  return out});
console.log(JSON.stringify(r,null,1));console.log('console',cons.length,JSON.stringify(cons.slice(0,5)),errs.slice(0,3));await b.close()})();
