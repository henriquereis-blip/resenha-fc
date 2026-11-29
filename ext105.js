/* ext105 (v144): MUNDO VIVO, parte 2 — transferências entre os clubes de todas as ligas (e com o Brasil).
   · Janelas: verão (virada de temporada, depois da evolução dos jogadores) e inverno (rodada 19). Os clubes do mundo compram
     onde o time é mais fraco (titular de uma função muito abaixo da média do elenco), com dinheiro próprio (W.cash: receita da liga
     por força + vendas). Vender titular só para clube maior; reserva sai mais fácil. Preferência por jogador do mesmo país.
   · Brasil: quem sai do Brasil (xMarket37) entra no elenco do clube comprador no mundo; os estrangeiros que chegam ao Brasil
     saem de um elenco real do mundo (quando existe um que sirva).
   · Usuário: o mercado mundial (Mercado > Mundo) passa a listar jogadores dos elencos do mundo; ao contratar, o jogador sai do clube de lá.
     Venda do usuário para fora (proposta por e-mail) põe o jogador no elenco do comprador.
   · Força do clube (r) se ajusta ao elenco depois de cada janela. Registro: G.wd.tx (últimas 300), manchetes nas grandes. */
(function(){
const N=0,R=1,AGE=2,OVR=3,POT=4,NAT=5,GOL=6,AST=7,REAL=8;
const START={G:1,Z:2,L:2,V:1,M:2,P:2,A:1},NEED={G:3,Z:5,L:4,V:3,M:4,P:3,A:3},MAXSQ=30;
const RLET={GOL:'G',ZAG:'Z',LAT:'L',VOL:'V',MEI:'M',PNT:'P',ATA:'A'},LETR={G:'GOL',Z:'ZAG',L:'LAT',V:'VOL',M:'MEI',P:'PNT',A:'ATA'};
const val=p=>{try{return Math.max(.1,valueOf({ovr:p[OVR],age:p[AGE],pot:p[POT]}))}catch(e){return Math.max(.1,Math.pow(Math.max(0,p[OVR]-55),2)/20)}};
const inc=(c,k)=>Math.max(4,(15+(c.r-62)*5.5)*(LFAC[k]||.8));   /* receita anual de referência (mesma conta da TV do clube completo) */
const NT={SEL:1,SEU:1};   /* seleções não entram no mercado */
function allClubs(W){const a=[];for(const k in W.lg){if(NT[k]||(W.nat&&W.nat.k===k&&G.abroad))continue;for(const c of W.lg[k].cl)if(W.sq[c.id])a.push({c,k})}return a}
function weakest(sq,r){const l=sq.filter(p=>p[R]===r).map(p=>p[OVR]).sort((a,b)=>b-a);return l.length>=START[r]?l[START[r]-1]:0}
function need(sq){
  const L=wsqTop14(sq);let best=null,bv=-99;
  for(const r in START){const cnt=sq.filter(p=>p[R]===r).length;const v=(L-weakest(sq,r))+(cnt<NEED[r]?6:0)+Math.random()*3;if(v>bv){bv=v;best=r}}
  return {r:best,cur:weakest(sq,best),L};
}
function isStarter(sq,i){const p=sq[i],r=p[R];const l=sq.map((x,j)=>[x,j]).filter(x=>x[0][R]===r).sort((a,b)=>b[0][OVR]-a[0][OVR]).slice(0,START[r]);return l.some(x=>x[1]===i)}
function logTx(W,t){W.tx=W.tx||[];W.tx.unshift(t);if(W.tx.length>300)W.tx.length=300}
function window105(kind){
  const W=wd();if(!W.sq)return 0;W.cash=W.cash||{};
  const AC=allClubs(W);
  /* dinheiro da janela */
  for(const {c,k} of AC){const base=inc(c,k);W.cash[c.id]=+((W.cash[c.id]||base*0.3)*(kind==='verao'?0.6:1)+base*(kind==='verao'?0.45:0.12)).toFixed(1)}
  /* oferta: índice por função */
  const byR={},byKR={};for(const x of AC){const sq=W.sq[x.c.id];sq.forEach((p,i)=>{const e={x,p};(byR[p[R]]=byR[p[R]]||[]).push(e);const kk=x.k+p[R];(byKR[kk]=byKR[kk]||[]).push(e)})}
  const pBuy=kind==='verao'?0.85:0.3,rounds=kind==='verao'?2:1;let made=0,heads=0;
  for(let rr=0;rr<rounds;rr++)for(const b of shuffle(AC.slice())){
    if(Math.random()>pBuy)continue;
    const bsq=W.sq[b.c.id];if(bsq.length>=MAXSQ+2)continue;
    const nd=need(bsq),lo=Math.max(nd.cur+2,nd.L-4),hi=Math.max(lo+3,nd.cur+9);
    const pool=byR[nd.r]||[],home=byKR[b.k+nd.r]||[];if(!pool.length)continue;
    let best=null,bs=-1e9;
    for(let t=0;t<220;t++){const src=(home.length&&Math.random()<0.55)?home:pool;const e=src[ri(0,src.length-1)];   /* 55% das buscas no próprio país */if(!e||e.x.c.id===b.c.id)continue;const p=e.p;
      if(p[OVR]<lo||p[OVR]>hi||p[AGE]>32)continue;
      const ssq=W.sq[e.x.c.id],si=ssq.indexOf(p);if(si<0)continue;
      const fee=+(val(p)*rnd(1.0,1.35)).toFixed(1);if(fee>W.cash[b.c.id])continue;
      if(ssq.filter(q=>q[R]===p[R]).length<=NEED[p[R]]-1)continue;
      const st=isStarter(ssq,si);if(st&&b.c.r<e.x.c.r+2)continue;            /* titular só sai para clube maior */
      let s=(p[OVR]-nd.cur)*2-fee/Math.max(1,W.cash[b.c.id])*6+(p[NAT]===b.k?3:0)+(e.x.k===b.k?1.5:0)+(p[AGE]<=25?1:0)+Math.random()*2;
      if(st&&Math.random()<0.35)continue;                                       /* às vezes o clube segura o titular */
      if(s>bs){bs=s;best={e,p,fee,si}}}
    if(!best)continue;
    const s=best.e.x,ssq=W.sq[s.c.id],p=best.p,fee=best.fee;
    const i=ssq.indexOf(p);if(i<0)continue;ssq.splice(i,1);p[GOL]=p[GOL]||0;bsq.push(p);
    W.cash[b.c.id]=+(W.cash[b.c.id]-fee).toFixed(1);W.cash[s.c.id]=+((W.cash[s.c.id]||0)+fee*0.9).toFixed(1);
    try{wsqFill(s.c,s.k,ssq)}catch(e){}
    if(bsq.length>MAXSQ){const cnt={};for(const q of bsq)cnt[q[R]]=(cnt[q[R]]||0)+1;let w=-1;for(let j=0;j<bsq.length;j++){const q=bsq[j];if(q!==p&&cnt[q[R]]>NEED[q[R]]&&(w<0||q[OVR]<bsq[w][OVR]))w=j}if(w>=0)bsq.splice(w,1)}
    made++;
    logTx(W,{s:G.season,r:G.round,n:p[N],o:p[OVR],a:p[AGE],f:s.c.n,fk:s.k,t:b.c.n,tk:b.k,fee});
    if(s.k!==b.k&&(p[OVR]>=80||fee>=25))try{wLog(`${p[N]} (${s.c.sig||s.c.n}) → ${b.c.n} (${b.k})`,fee)}catch(e){}
    if((p[OVR]>=85||fee>=70)&&heads<3){heads++;try{paperLine(`${p[N]} troca o ${s.c.n} pelo ${b.c.n}`,`Negócio de R$ ${fee.toFixed(1)} mi no mercado ${kind==='verao'?'de verão':'de inverno'}.`)}catch(e){}}
  }
  try{wsqRecouple()}catch(e){}
  W.txN=W.txN||[];W.txN.push({s:G.season,kind,n:made});if(W.txN.length>20)W.txN.shift();
  return made;
}
globalThis.window105=window105;
/* verão: depois da evolução da nova temporada (ext104 roda dentro de wNew); inverno: rodada 19 */
hookAround('wNew','wn105',function(next,__a){const r=next();try{if(G.wd&&G.wd.sq&&G.user!=null)window105('verao')}catch(e){console.error('mercado verão '+e.message)}return r});
hookAfter('finishRound','fr105',function(){try{if(G.round===19&&G.wd&&G.wd.sq)window105('inverno')}catch(e){console.error('mercado inverno '+e.message)}});

/* ---------- ponte com o Brasil e com o usuário ---------- */
function liteByName(k,name){const W=G.wd;if(!W||!W.sq)return null;const ks=k&&W.lg[k]?[k]:Object.keys(W.lg);for(const kk of ks){const c=W.lg[kk].cl.find(x=>x.n===name);if(c&&W.sq[c.id])return {c,k:kk}}return null}
/* jogador completo do Brasil vai para um clube do mundo */
function wsqAdd(lc,k,p){
  const W=G.wd;if(!W||!W.sq||!lc||!W.sq[lc.id]||!p)return;
  const sq=W.sq[lc.id];sq.push([p.name,RLET[p.role]||'M',p.age,p.ovr,Math.max(p.ovr,p.pot||p.ovr),p.nat||'BRA',0,0,p.real?1:0]);
  if(sq.length>MAXSQ+2){let w=0;for(let j=1;j<sq.length-1;j++)if(sq[j][OVR]<sq[w][OVR])w=j;sq.splice(w,1)}
  logTx(W,{s:G.season,r:G.round,n:p.name,o:p.ovr,a:p.age,f:(C(p.club)||{}).name||'Brasil',fk:'BRA',t:lc.n,tk:k,fee:0});W.brx=(W.brx||0)+1;
}
globalThis.wsqAdd=wsqAdd;
globalThis.wsqAddByName=function(k,name,p){const x=liteByName(k,name);if(x)wsqAdd(x.c,x.k,p)};
/* um jogador real do mundo para um clube brasileiro (posição e nível); devolve {p,c,k} e tira do elenco de lá */
function wsqTake(role,ovr,nat){
  const W=G.wd;if(!W||!W.sq)return null;const r=RLET[role]||'M';
  const AC=allClubs(W);let best=null,bd=99;
  for(let t=0;t<400;t++){const x=AC[ri(0,AC.length-1)],sq=W.sq[x.c.id];const i=ri(0,sq.length-1),p=sq[i];
    if(!p||p[R]!==r||p[AGE]>31||sq.filter(q=>q[R]===r).length<=NEED[r]-1)continue;
    if(isStarter(sq,i)&&x.c.r>70)continue;
    const d=Math.abs(p[OVR]-ovr)+(nat&&p[NAT]===nat?-1:0);if(d<bd){bd=d;best={x,p}}if(bd<=1)break}
  if(!best||bd>4)return null;
  W.bri=(W.bri||0)+1;
  const sq=W.sq[best.x.c.id];sq.splice(sq.indexOf(best.p),1);try{wsqFill(best.x.c,best.x.k,sq)}catch(e){}
  return {p:best.p,c:best.x.c,k:best.x.k};
}
globalThis.wsqTake=wsqTake;
globalThis.wsqRemove=function(clubName,name){const x=liteByName(null,clubName);if(!x)return;const sq=G.wd.sq[x.c.id],i=sq.findIndex(p=>p[N]===name);if(i>=0){sq.splice(i,1);try{wsqFill(x.c,x.k,sq)}catch(e){}}};
/* mercado mundial do usuário: lista sai dos elencos do mundo */
hookAround('wmRefresh','wm105',function(next,__a){
  next();
  try{const W=G.wd;if(!W||!W.sq)return;const rep=userClub().rep,AC=allClubs(W),out=[],seen=new Set();
    for(let t=0;t<3000&&out.length<36;t++){const x=AC[ri(0,AC.length-1)],sq=W.sq[x.c.id],p=sq[ri(0,sq.length-1)];
      if(!p||seen.has(p[N])||p[OVR]<rep-14||p[OVR]>rep+6||p[AGE]>33)continue;
      seen.add(p[N]);out.push({n:p[N],role:LETR[p[R]]||'MEI',ovr:p[OVR],age:p[AGE],nat:p[NAT],club:x.c.n,ck:x.k,fee:+(val(p)*rnd(1.0,1.3)).toFixed(1),pot:p[POT]})}
    if(out.length>=10)W.mk={s:G.season,r:G.round,l:out.sort((a,b)=>b.ovr-a.ovr)};
  }catch(e){console.error('wm105 '+e.message)}
});
/* tela Mundo: transferências do mundo */
hookAround('vComp','vc105',function(next,__a){
  const h=next();if(S.ctab!=='mundo'||typeof h!=='string')return h;
  try{const W=wd();const k=S.wc;let tx=(W.tx||[]);
    if(k&&W.lg[k])tx=tx.filter(x=>x.fk===k||x.tk===k);
    if(!tx.length)return h;
    const card=`<div class="card"><div class="k">💸 Transferências ${k&&W.lg[k]?'da liga':'do mundo'} (últimas)</div>${tx.slice(0,15).map(x=>`<div class="res"><span>${esc(x.n)} <small>${x.o} · ${x.a}a</small><br><small>${esc(x.f)} → ${esc(x.t)} · T${x.s} · ${x.r?'rodada '+x.r:'janela de verão'}</small></span><b>${x.fee?mi(x.fee):'—'}</b></div>`).join('')}</div>`;
    const i=h.lastIndexOf('</div>');return i<0?h:h.slice(0,i)+card+h.slice(i);
  }catch(e){return h}
});
})();
