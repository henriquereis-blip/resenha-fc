/* ext101 (v140, refeito na v142): seletor de liga na tela inicial. "Liga e clube" tem um seletor de país: Brasil (as 4 séries) ou qualquer
   liga do mundo (ext37 WLD). Ao tocar num clube estrangeiro o país é gerado na hora (natify) e a prévia mostra o elenco, as finanças e o
   resumo de verdade, igual aos clubes brasileiros; a carreira começa nesse mesmo clube (o elenco que você viu é o que você recebe). */
(function(){
const lgOpts=()=>`<label class="fld">País / liga<select id="lgsel">
  <option value="BRA" ${(S.cl||'BRA')==='BRA'?'selected':''}>🇧🇷 Brasil (Séries A a D)</option>
  ${WLD.map(w=>`<option value="${w.k}" ${S.cl===w.k?'selected':''}>${w.f} ${esc(w.n)} · ${esc(w.lg)}</option>`).join('')}</select></label>`;
function foreignList(){
  const W=wd(),L=W.lg[S.cl];if(!L)return '<p class="hint">Liga indisponível.</p>';
  const cl=L.cl.slice().sort((a,b)=>b.r-a.r);
  return `<div class="clubs">${cl.map(c=>`<button class="club ${S.fc&&S.fc.id===c.id?'sel':''}" data-a="pickfclub" data-id="${c.id}"><span class="cn">${esc(c.n)}<small>${esc(wlOf(S.cl).lg)}</small></span><span class="rep">${Math.round(c.r)}</span></button>`).join('')}</div>`;
}
/* volta ao Brasil: desfaz o país gerado para a prévia */
function backBR(){try{if(G&&G.abroad&&(G.user===null||G.user===undefined))denat()}catch(e){console.error('backBR '+e.message)}S.fc=null}
hookAround('vClubStep','vcs101',function(next,__a){
  const cl=S.cl||'BRA';
  if(cl==='BRA'){backBR();const h=next();return h.replace('<h2>Liga e clube</h2>','<h2>Liga e clube</h2>'+lgOpts())}
  return `<div class="wrap">${stepper('club')}<button class="back" data-a="step" data-v="coach">‹ Treinador</button><h2>Liga e clube</h2>${lgOpts()}
  <p class="hint">Toque num clube de ${esc(wlOf(cl).n)} para ver elenco, finanças e expectativas antes de decidir. O número é a força do clube (58 a 93).</p>${foreignList()}</div>`;
});
Object.assign(A,{
  pickfclub(d){
    const W=wd(),L=W.lg[S.cl],x=L&&L.cl.find(c=>c.id===+d.id);if(!x)return;
    let nid=null;try{nid=natify(S.cl,x.id)}catch(e){console.error('natify prévia '+e.message)}
    if(nid==null||!G.clubs[nid])return toast('Não consegui montar esse clube. Tente outro.');
    S.fc={k:S.cl,id:x.id,n:x.n,nid};S.sc=nid;S.cpv='res';S.sp=null;S.sa=null;S.obj=null;S.step='preview';render();window.scrollTo(0,0)}
});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.id==='lgsel'&&G&&G.phase==='start'){S.cl=t.value;if(S.cl==='BRA')backBR();S.fc=null;S.sc=null;render()}});
/* começar: o país já existe (gerado na prévia); só falta sincronizar calendário e pirâmide, como em "aceitar emprego no exterior" */
hookAfter('startCareer','sc101',function(){
  try{
    const f=S.fc;if(!f||!G.abroad)return;S.fc=null;
    try{pyrSync()}catch(e){}
    genAllFx();if(G.round<NR())prepareRound();
    addNews('Você começa a carreira no '+userClub().name+' ('+wlOf(f.k).n+').');save();
  }catch(e){console.error('sc101 '+e.message)}
});
})();
