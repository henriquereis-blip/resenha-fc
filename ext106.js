/* ext106 (v145): MUNDO VIVO, parte 3 — técnicos em todos os clubes do mundo: demissão, contratação, dança das cadeiras.
   · Cada clube do mundo tem técnico (c.co = {n: nome, nat, q: qualidade 45-92, a: idade, s: temporada em que chegou, t: títulos}).
     Começa com 80% do próprio país e 20% de escolas que exportam técnico (ARG, POR, ESP, ITA, GER, NED, BRA, URU, FRA).
   · Pressão nas rodadas 10, 20 e 30 e no fim da temporada: posição contra a esperada pela força, zona de rebaixamento, clube grande
     longe do topo. Demitido vai para o banco de desempregados (W.cp); a vaga vira proposta para o seu técnico também.
   · Contratação: desempregados do mundo e do Brasil (G.cpool do ext32) e, para clube grande, técnico de clube menor que está indo
     bem (o clube menor fica sem técnico e contrata também). Preferência pelo próprio país, mas estrangeiro é comum.
   · Clubes brasileiros da IA também contratam técnico estrangeiro desempregado às vezes (12%).
   · Efeito em campo: qualidade do técnico mexe na forma do time (±1,7%) e técnico novo dá um pequeno gás até o fim da temporada.
   · Títulos: o técnico campeão ganha título e qualidade; técnicos envelhecem e se aposentam. */
(function(){
const NT={SEL:1,SEU:1};
const SCHOOL=['ARG','ARG','POR','POR','ESP','ESP','ITA','ITA','GER','NED','BRA','BRA','URU','FRA'];
const BRWELCOME={POR:1,KSA:1,JPN:1,URU:1,PAR:1,BOL:1,ECU:1,PER:1,VEN:1,CHI:1,COL:1,ARG:1,MEX:1,USA:1,CHN:1,EGY:1,MAR:1,RSA:1};   /* onde técnico brasileiro costuma trabalhar */
function cname(nat){try{if(nat==='BRA'||!NMP[nat])return pick(FN)+' '+pick(LN);return wName(nat)}catch(e){return pick(FN)+' '+pick(LN)}}
function newCoach(nat,q){return {n:cname(nat),nat,q:clamp(Math.round(q),45,92),a:ri(38,62),s:G.season,t:0}}
function coInit(){
  const W=G&&G.wd;if(!W||W.coInit)return;
  for(const k in W.lg){if(NT[k])continue;for(const c of W.lg[k].cl)if(!c.co){const nat=Math.random()<0.8?k:pick(SCHOOL);c.co=newCoach(nat,c.r-8+gauss()*6);c.co.s=G.season-ri(0,3)}}
  W.cp=W.cp||[];for(let i=0;i<40;i++){const nat=Math.random()<0.5?pick(Object.keys(W.lg).filter(k=>!NT[k])):pick(SCHOOL);W.cp.push(newCoach(nat,58+gauss()*9))}
  W.cx=W.cx||[];W.vac=W.vac||[];W.coInit=1;
}
globalThis.coInit106=coInit;
hookAfter('wMissing','co106',function(){try{if(G&&G.wd&&!G.wd.coInit)coInit()}catch(e){console.error('coInit '+e.message)}});

/* ---------- contratação ---------- */
function brPool(){return (G.cpool||[]).filter(x=>x&&x.co).map(x=>({br:x,n:x.co.name,nat:'BRA',q:clamp(Math.round(55+(x.co.titles||0)*4+(x.co.pts||0)/40),50,86),a:ri(40,60),t:x.co.titles||0}))}
function hire(W,c,k,why){
  const big=c.r>=Math.max(...W.lg[k].cl.map(x=>x.r))-4;
  /* mercado do país: sempre há técnicos locais disponíveis (assistentes, base, divisões de baixo) */
  const loc=[0,1,2].map(()=>({x:newCoach(k,c.r-9+gauss()*5),src:'local'}));
  const cands=W.cp.map(x=>({x,src:'pool'})).concat(brPool().map(x=>({x,src:'br'})),loc);
  let best=null,bs=-1e9;
  for(const e of cands){const x=e.x;const s=x.q*(big?1.4:1)+(x.nat===k?14:0)+(x.t||0)*2+Math.random()*8-(x.a>64?6:0)+(e.src==='br'?(BRWELCOME[k]?5:-12):0);if(s>bs){bs=s;best=e}}
  /* clube grande pode tirar técnico de clube menor que está indo bem */
  let poach=null;
  if(big&&Math.random()<0.35){const T=wTable(k);for(const o of W.lg[k].cl.concat(...Object.keys(W.lg).filter(kk=>kk!==k&&!NT[kk]).map(kk=>W.lg[kk].cl).slice(0,6))){
      if(o===c||!o.co||o.r>c.r-4)continue;const q=o.co.q+(T.indexOf(o)>=0&&T.indexOf(o)<4?6:0);if(q>(best?best.x.q+4:0)&&(!poach||q>poach.co.q))poach=o}}
  let co,src;
  if(poach){co=poach.co;poach.co=null;src='tirou do '+poach.n;W.cx.unshift({s:G.season,r:G.round,club:poach.n,k:(Object.keys(W.lg).find(kk=>W.lg[kk].cl.includes(poach))||k),old:co.n,nw:'—',why:'Técnico saiu para o '+c.n});hireFor(W,poach,Object.keys(W.lg).find(kk=>W.lg[kk].cl.includes(poach))||k,'Técnico levado pelo '+c.n,true)}
  else if(best){co=best.src==='br'?{n:best.x.n,nat:'BRA',q:best.x.q,a:best.x.a,s:G.season,t:best.x.t}:best.x;
    if(best.src==='br')G.cpool=G.cpool.filter(y=>y!==best.x.br);else if(best.src==='pool')W.cp.splice(W.cp.indexOf(best.x),1);src=best.src==='br'?'desempregado no Brasil':best.src==='local'?'do país':'desempregado'}
  else{co=newCoach(Math.random()<0.75?k:pick(SCHOOL),c.r-10+gauss()*5);src='novo'}
  co.s=G.season;co.r0=G.round;c.co=co;c.f=+((c.f||1)*1.02).toFixed(3);   /* gás do técnico novo */
  return {co,src};
}
function hireFor(W,c,k,why,silent){const h=hire(W,c,k,why);if(!silent){}return h}
function fire(W,c,k,why){
  const old=c.co;if(!old)return;
  old.q=clamp(old.q-1,45,92);
  c.co=null;const h=hire(W,c,k,why);
  W.cp.push(old);if(W.cp.length>90)W.cp.splice(0,W.cp.length-90);   /* entra no banco DEPOIS da contratação: o clube não recontrata quem acabou de demitir */
  const ent={s:G.season,r:G.round,club:c.n,k,old:old.n,on:old.nat,nw:h.co.n,nn:h.co.nat,src:h.src,why};
  W.cx.unshift(ent);if(W.cx.length>200)W.cx.length=200;
  W.cxN=W.cxN||{};W.cxN[G.season]=(W.cxN[G.season]||0)+1;if(h.co.nat!==k){W.cxE=W.cxE||{};W.cxE[G.season]=(W.cxE[G.season]||0)+1}
  W.vac.unshift({s:G.season,r:G.round,id:c.id,k});if(W.vac.length>12)W.vac.length=12;
  if(c.r>=82||(h.co.nat!==k&&c.r>=78)){try{paperLine(`${c.n} demite ${old.n} e anuncia ${h.co.n}`,`${why}. ${h.co.nat!==k?'Técnico estrangeiro ('+(NTN&&NTN[h.co.nat]||h.co.nat)+')':'Técnico do país'}${h.src.startsWith('tirou')?', '+h.src:''}.`)}catch(e){}}
}
/* ---------- pressão ---------- */
function pressure(final){
  const W=G.wd;if(!W||!W.coInit)return;
  for(const k in W.lg){if(NT[k]||(G.abroad&&W.nat&&W.nat.k===k))continue;
    const T=wTable(k),N=T.length,byR=W.lg[k].cl.slice().sort((a,b)=>b.r-a.r),rel=(WRULES[k]||{}).rel||3;
    if(!T[0]||!T[0].J)continue;
    for(const c of T){if(!c.co){hire(W,c,k,'vaga');continue}
      const pos=T.indexOf(c)+1,exp=byR.indexOf(c)+1,d=pos-exp;
      if(c.co.s===G.season&&(c.co.r0||0)>=G.round-8)continue;           /* acabou de chegar */
      let p=0;
      if(pos>N-rel&&d>=2)p+=0.25;if(d>=6)p+=0.2;else if(d>=4)p+=0.08;
      if(exp<=3&&pos>=exp+4)p+=0.3;
      if(final){p=d>=4?0.28+(d-4)*0.04:d>=2&&exp<=4?0.2:0;if(pos===1)p=0}else p*=0.8;
      if(d<=0)p*=0.2;
      if(Math.random()<p){const why=final?`Temporada terminou em ${pos}º, abaixo do esperado (${exp}º)`:pos>N-rel?`Time na zona de rebaixamento (${pos}º)`:`Time em ${pos}º, longe do esperado (${exp}º)`;fire(W,c,k,why)}
    }}
}
hookAfter('finishRound','pr106',function(){try{if([10,20,30].includes(G.round))pressure(false)}catch(e){console.error('pressão '+e.message)}});
/* fim de temporada: títulos, avaliação final, idade e aposentadoria */
hookAround('wEnd','we106',function(next,__a){
  const r=next();
  try{const W=G.wd;if(!W||!W.coInit)return r;
    for(const k in W.lg){if(NT[k])continue;const ti=W.lg[k].ti.slice(-1)[0];if(ti&&ti.s===G.season){const c=W.lg[k].cl.find(x=>x.n===ti.n||(ti.n||'').indexOf(x.n)>=0);if(c&&c.co){c.co.t=(c.co.t||0)+1;c.co.q=clamp(c.co.q+2,45,92)}}}
    pressure(true);
    for(const k in W.lg){if(NT[k])continue;for(const c of W.lg[k].cl)if(c.co){c.co.a++;if(c.co.a>=70){const old=c.co;c.co=null;hire(W,c,k,'aposentadoria');W.cx.unshift({s:G.season,r:G.round,club:c.n,k,old:old.n,on:old.nat,nw:c.co.n,nn:c.co.nat,src:'aposentadoria',why:old.n+' se aposentou'})}}}
    for(const x of W.cp)x.a++;W.cp=W.cp.filter(x=>x.a<70);
  }catch(e){console.error('we106 '+e.message)}
  return r});
/* efeito em campo: qualidade do técnico na forma do time */
hookAfter('wFormReset','fr106',function(){try{const W=G.wd;if(!W)return;for(const k in W.lg)for(const c of W.lg[k].cl)if(c.co)c.f=+clamp(c.f*(1+(c.co.q-65)/1500),.9,1.1).toFixed(3)}catch(e){}});
/* clubes brasileiros da IA às vezes contratam técnico estrangeiro desempregado */
hookAround('coachHire32','ch106',function(next,__a){
  try{const W=G.wd;const c=__a[0];
    if(W&&W.cp&&W.cp.length&&Math.random()<0.12){const l=W.cp.filter(x=>x.nat!=='BRA').sort((a,b)=>b.q-a.q).slice(0,6);if(l.length){const x=pick(l);W.cp.splice(W.cp.indexOf(x),1);
      const co={name:x.n,pts:0,V:0,E:0,D:0,titles:x.t||0,imp:rnd(0,12),cri:rnd(-4,6),tat:rnd(0,12)+(x.q-60)/4,hired:G.season,nat:x.nat};
      if(c&&(c.div<=1))try{paperLine(`${c.name} aposta em técnico estrangeiro: ${x.n}`,`Treinador ${NTN&&NTN[x.nat]||x.nat} estava sem clube.`)}catch(e){}
      return {co,from:'estrangeiro'}}}
  }catch(e){}
  return next()});
/* clube completo (carreira no exterior) herda o técnico do mundo */
hookAround('mkNat42','mk106',function(next,__a){const c=next();try{const lc=__a[0];if(lc&&lc.co&&c.coach)c.coach.name=lc.co.n}catch(e){}return c});
/* propostas para o técnico do usuário: vagas abertas recentes no mundo entram na lista */
hookAround('fjobOffers','fj106',function(next,__a){
  const out=next()||[];
  try{const W=G.wd;if(!W||!W.vac||!W.vac.length)return out;const cap=coachCap34(__a[0])-2,ref=userClub().rep;
    for(const v of W.vac){if(out.length>=3)break;if(v.s!==G.season||G.round-v.r>6||(G.abroad&&G.abroad.k===v.k))continue;
      const c=W.lg[v.k]&&W.lg[v.k].cl.find(x=>x.id===v.id);if(!c||c.r>cap||c.r<ref-10||out.includes(c.id))continue;out.unshift(c.id)}
  }catch(e){}
  return out});
/* ---------- telas ---------- */
hookAround('vComp','vc106',function(next,__a){
  const h=next();if(S.ctab!=='mundo'||typeof h!=='string')return h;
  try{const W=wd();if(!W.coInit)return h;const k=S.wc;let add='';
    const nn=x=>(typeof NTN!=='undefined'&&NTN[x])||x;
    if(k&&W.lg[k]&&!NT[k]){
      const cl=W.lg[k].cl.slice().sort((a,b)=>b.r-a.r);
      add+=`<div class="card"><div class="k">🧢 Técnicos da liga</div>${cl.map(c=>c.co?`<div class="res"><span>${esc(c.n)}<br><small>${esc(c.co.n)} · ${esc(nn(c.co.nat))} · ${c.co.a} anos · desde T${c.co.s}${c.co.t?' · '+c.co.t+' título(s)':''}</small></span><b>${c.co.q}</b></div>`:'').join('')}</div>`;
      const cx=(W.cx||[]).filter(x=>x.k===k).slice(0,8);
      if(cx.length)add+=`<div class="card"><div class="k">🔄 Trocas de técnico na liga</div>${cx.map(x=>`<div class="res"><span>${esc(x.club)}: ${esc(x.old)} → ${esc(x.nw)}<br><small>${esc(x.why)} · T${x.s} · ${x.r>=30?'fim da temporada':'rodada '+x.r}</small></span></div>`).join('')}</div>`;
    }else if(!k){
      const cx=(W.cx||[]).slice(0,12);
      if(cx.length)add+=`<div class="card"><div class="k">🔄 Dança das cadeiras no mundo</div>${cx.map(x=>`<div class="res"><span>${esc(x.club)}: ${esc(x.old)} → ${esc(x.nw)}${x.nn&&x.nn!==x.k?' <small>('+esc(nn(x.nn))+')</small>':''}<br><small>${esc(x.why)} · T${x.s} · ${x.r>=30?'fim da temporada':'rodada '+x.r}</small></span></div>`).join('')}</div>`;
      const all=[];for(const kk in W.lg){if(NT[kk])continue;for(const c of W.lg[kk].cl)if(c.co)all.push([c,kk])}all.sort((a,b)=>(b[0].co.q+(b[0].co.t||0)*2)-(a[0].co.q+(a[0].co.t||0)*2));
      add+=`<div class="card"><div class="k">🏅 Melhores técnicos do mundo</div>${all.slice(0,10).map(([c],i)=>`<div class="res"><span>${i+1}. ${esc(c.co.n)} <small>${esc(nn(c.co.nat))} · ${esc(c.n)}${c.co.t?' · '+c.co.t+' título(s)':''}</small></span><b>${c.co.q}</b></div>`).join('')}</div>`;
    }
    if(!add)return h;const i=h.lastIndexOf('</div>');return i<0?h:h.slice(0,i)+add+h.slice(i);
  }catch(e){console.error('vc106 '+e.message);return h}
});
})();
