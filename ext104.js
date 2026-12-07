/* ext104 (v143): MUNDO VIVO, parte 1 — elencos, partidas com artilheiros e evolução dos jogadores em todas as ligas.
   Antes: os 576 clubes do mundo (fora do Brasil jogável) eram só uma nota de força e um placar abstrato.
   Agora cada clube tem um elenco compacto (G.wd.sq[idDoClube]) com jogadores [nome, função, idade, overall, potencial, nação, gols, assistências, real].
   · Elenco: gerado uma vez pelo mesmo gerador dos clubes completos (nomes reais, overall do FC26 etc.) e guardado em formato compacto (~550 KB).
   · Partidas: cada gol do placar abstrato vira um artilheiro (e assistente) do elenco, por função e overall. Artilharia por liga e do mundo.
   · Temporada nova: todos envelhecem e evoluem (jovens sobem até o potencial, veteranos caem); aposentados e vagas são repostos pela base.
   · Força do clube: r acompanha o elenco (b + 0,8 × variação da média dos 14 melhores, de -6 a +6).
   · Carreira no exterior: o clube que você assume nasce com o elenco do mundo e, ao sair, devolve o elenco (com as mudanças) ao mundo.
   Partes seguintes: ext105 (transferências entre clubes) e ext106 (técnicos). */
(function(){
const RLET={GOL:'G',ZAG:'Z',LAT:'L',VOL:'V',MEI:'M',PNT:'P',ATA:'A'},LETR={G:'GOL',Z:'ZAG',L:'LAT',V:'VOL',M:'MEI',P:'PNT',A:'ATA'};
const SCW={A:5,P:3.4,M:2,V:.9,L:.7,Z:.45,G:0},ASW={P:3.2,M:3.2,A:2,L:1.8,V:1.2,Z:.4,G:0};
const MINSQ=24,MAXSQ=30,K_R=0.8,CAP_R=6;
/* índices do jogador compacto */
const N=0,R=1,AGE=2,OVR=3,POT=4,NAT=5,GOL=6,AST=7,REAL=8;
const top14=sq=>{const o=sq.map(p=>p[OVR]).sort((a,b)=>b-a).slice(0,14);return o.length?o.reduce((s,x)=>s+x,0)/o.length:60};
globalThis.wsqTop14=top14;

/* ---------- geração inicial ---------- */
function wsqInit(){
  const W=G&&G.wd;if(!W||W.sq||G._wsqGen)return;
  W.sq={};G._wsqGen=true;
  try{
    const tmpl=G.clubs.find(c=>c.div===0&&c.id!==G.user)||G.clubs[1];
    for(const k in W.lg){const LF=LFAC[k]||.8;
      for(const lc of W.lg[k].cl){
        const id=G.clubs.length,c=mkNat42(lc,id,k,4,tmpl,LF,false);
        const sq=c.squad.map(i=>G.players[i]).filter(Boolean).map(p=>[p.name,RLET[p.role]||'M',p.age,p.ovr,Math.max(p.ovr,p.pot||p.ovr),p.nat||k,0,0,p.real?1:0]);
        W.sq[lc.id]=sq;lc.q0=+top14(sq).toFixed(2);lc.cr=lc.cr||null;
        for(const i of c.squad)delete G.players[i];
        G.clubs.length=id}}
  }finally{G._wsqGen=false}
}
globalThis.wsqInit=wsqInit;
hookAfter('wMissing','wsqm104',function(){try{if(G&&G.wd&&!G.wd.sq)wsqInit()}catch(e){console.error('wsqInit '+e.message)}});

/* ---------- partidas: gols viram artilheiros ---------- */
/* pesos de gol/assistência: função × overall^3 × bônus do melhor da função (o centroavante titular concentra gols, como na vida real) */
const RANKB={A:[2.2,1.5,1,.8],P:[1.6,1.25,1,.9],M:[1.4,1.15,1,.9],V:[1.2,1,.9],L:[1.2,1,.9],Z:[1.3,1,.9]};
function weights(sq,wt){
  const idx={};sq.forEach((p,i)=>{(idx[p[R]]=idx[p[R]]||[]).push(i)});
  const w=new Array(sq.length).fill(0);
  for(const r in idx){const l=idx[r].sort((a,b)=>sq[b][OVR]-sq[a][OVR]),rb=RANKB[r]||[1];
    l.forEach((i,k)=>{w[i]=(wt[r]||0)*Math.pow(Math.max(40,sq[i][OVR])/70,globalThis.WSQ_EXP||3)*(rb[Math.min(k,rb.length-1)])})}
  return w;
}
function pickWW(w,skip){let tot=0;for(let i=0;i<w.length;i++)if(i!==skip)tot+=w[i];if(tot<=0)return -1;let t=Math.random()*tot;for(let i=0;i<w.length;i++){if(i===skip)continue;t-=w[i];if(t<=0)return i}return w.length-1}
function scoreW(club,goals){
  const sq=G.wd&&G.wd.sq&&G.wd.sq[club.id];if(!sq||!goals)return;
  const ws=weights(sq,SCW),wa=weights(sq,ASW);
  for(let g=0;g<goals;g++){const i=pickWW(ws);if(i<0)continue;sq[i][GOL]++;
    if(Math.random()<0.72){const j=pickWW(wa,i);if(j>=0)sq[j][AST]++}}
}
hookAround('wMatch','wm104',function(next,__a){
  const r=next();try{scoreW(__a[0],r[0]);scoreW(__a[1],r[1])}catch(e){}return r});

/* ---------- artilharia ---------- */
function scorers(k,n){return scorersW(wd(),k,n)}
function scorersW(W,k,n){
  const out=[];if(!W.sq)return out;
  for(const c of W.lg[k].cl){const sq=W.sq[c.id];if(!sq)continue;for(const p of sq)if(p[GOL]>0)out.push({n:p[N],club:c.n,sg:c.sig,g:p[GOL],a:p[AST],o:p[OVR]})}
  return out.sort((a,b)=>b.g-a.g||b.a-a.a||b.o-a.o).slice(0,n||10);
}
globalThis.wsqScorers=scorers;

/* ---------- temporada nova: evolução, aposentadoria, reposição ---------- */
function evolve(p,rating){
  const a=p[AGE];let d;
  if(a<=21)d=Math.min(p[POT]-p[OVR],ri(1,4));
  else if(a<=25)d=Math.min(p[POT]-p[OVR],Math.round(gauss()*1.3+1));
  else if(a<=29)d=Math.round(gauss()*1.2+0.3);
  else if(a<=31)d=Math.round(gauss()*1.3-0.5);
  else if(a<=33)d=Math.round(gauss()*1.4-1.3);
  else d=Math.round(gauss()*1.5-2.4);   /* v146: veterano cai mais devagar (a faixa 80+ do mundo encolhia 33% em 12 anos) */
  p[OVR]=clamp(p[OVR]+d,38,95);if(p[POT]<p[OVR])p[POT]=p[OVR];
}
function youth(c,k,role){
  const nat=k,ovr=clamp(Math.round(c.r-15+gauss()*4),38,78);
  const pot=clamp(ovr+ri(7,20)+(Math.random()<0.03?6:0),ovr,94);   /* v146: base com mais potencial; 3% de joia */
  return [wName(nat),role,ri(17,19),ovr,pot,nat,0,0,0];
}
const NEED={G:3,Z:5,L:4,V:3,M:4,P:3,A:3};
function fillSquad(c,k,sq){
  const cnt={};for(const p of sq)cnt[p[R]]=(cnt[p[R]]||0)+1;
  for(const r in NEED)while((cnt[r]||0)<NEED[r]){sq.push(youth(c,k,r));cnt[r]=(cnt[r]||0)+1}
  while(sq.length<MINSQ)sq.push(youth(c,k,pick(['Z','M','A','V','L','P'])));
  while(sq.length>MAXSQ){let w=0;for(let i=1;i<sq.length;i++)if(sq[i][OVR]<sq[w][OVR]&&(cnt[sq[i][R]]||0)>NEED[sq[i][R]])w=i;
    if(sq[w]&&(cnt[sq[w][R]]||0)>NEED[sq[w][R]]){cnt[sq[w][R]]--;sq.splice(w,1)}else sq.pop()}
}
globalThis.wsqFill=fillSquad;
function recouple(W){
  for(const k in W.lg)for(const c of W.lg[k].cl){const sq=W.sq[c.id];if(!sq||c.q0==null)continue;
    const q=top14(sq);c.r=+(c.b+clamp((q-c.q0)*K_R,-CAP_R,CAP_R)).toFixed(2)}
}
globalThis.wsqRecouple=function(){try{recouple(G.wd)}catch(e){console.error('recouple '+e.message)}};
hookAround('wNew','wn104',function(next,__a){
  const W=G.wd;
  /* artilharia da temporada que acabou, antes de zerar */
  try{if(W&&W.sq){W.scr=W.scr||{};for(const k in W.lg){const t=scorersW(W,k,3);if(t.length){(W.scr[k]=W.scr[k]||[]).push({s:W.s,t});if(W.scr[k].length>8)W.scr[k].shift()}}}}catch(e){}
  const r=next();
  try{if(W&&W.sq){
    for(const k in W.lg)for(const c of W.lg[k].cl){const sq=W.sq[c.id];if(!sq)continue;
      for(const p of sq){p[AGE]++;p[GOL]=0;p[AST]=0;evolve(p)}
      for(let i=sq.length-1;i>=0;i--){const p=sq[i];if(p[AGE]>=37||(p[AGE]>=34&&Math.random()<(p[AGE]-33)*0.14))sq.splice(i,1)}   /* aposentadoria */
      fillSquad(c,k,sq)}
    recouple(W)}}catch(e){console.error('wn104 '+e.message)}
  return r});

/* ---------- carreira no exterior: o clube completo nasce do elenco do mundo e devolve no fim ---------- */
function toFull(c,sq){
  for(const id of c.squad)delete G.players[id];
  c.squad=[];
  for(const x of sq){
    const p=mkPlayer(LETR[x[R]]||'MEI',x[OVR],x[AGE],c.id,x[N],!!x[REAL]);p.nat=x[NAT];p.pot=Math.max(p.ovr,x[POT]);p.goals=x[GOL]||0;p.ast=x[AST]||0;
    try{p.fit[c.phil]=clamp(p.fit[c.phil]+8,5,99)}catch(e){}
    try{NATF[x[N]]=x[NAT]}catch(e){}NMS.add(x[N]);c.squad.push(p.id)}
  autoPick(c);
}
function toLite(c){
  return c.squad.map(P).filter(Boolean).map(p=>[p.name,RLET[p.role]||'M',p.age,p.ovr,Math.max(p.ovr,p.pot||p.ovr),p.nat||c.ctry||'XXX',p.goals||0,p.ast||0,p.real?1:0]);
}
hookAround('mkNat42','mk104',function(next,__a){
  const c=next();
  try{if(G._wsqGen)return c;
    const lc=__a[0],W=G.wd,sq=W&&W.sq&&lc&&lc.id!=null&&W.sq[lc.id];
    if(sq&&sq.length>=18&&__a[3]===4){toFull(c,sq);c.lid=lc.id}
  }catch(e){console.error('mk104 '+e.message)}
  return c});
hookBefore('denat','dn104',function(){
  try{const W=G.wd;if(!W||!W.sq||!G.abroad)return;
    for(let i=brn();i<G.clubs.length;i++){const c=G.clubs[i];if(c&&c.div===4&&c.lid!=null&&W.sq[c.lid]&&c.squad.length>=18){W.sq[c.lid]=toLite(c);const lc=W.lg[G.abroad.k]&&W.lg[G.abroad.k].cl.find(x=>x.id===c.lid);if(lc)lc.q0=lc.q0}}
    recouple(W)}catch(e){console.error('dn104 '+e.message)}
});

/* ---------- telas: artilharia, elenco do clube, técnico ---------- */
function squadCard(c){
  const W=wd(),sq=(W.sq&&W.sq[c.id])||[];if(!sq.length)return '';
  const o=sq.slice().sort((a,b)=>b[OVR]-a[OVR]);
  return `<div class="card"><div class="k">Elenco · ${esc(c.n)} · força ${top14(sq).toFixed(1)}</div><div class="tbl">${o.map(p=>`<div class="res"><span>${esc(p[N])} <small>${p[R]} · ${p[AGE]} anos${p[GOL]?' · '+p[GOL]+'g':''}${p[AST]?' '+p[AST]+'a':''}</small></span><b>${p[OVR]}</b></div>`).join('')}</div></div>`;
}
hookAround('vComp','vc104',function(next,__a){
  const h=next();if(S.ctab!=='mundo'||typeof h!=='string')return h;
  try{
    const W=wd();let add='';const k=S.wc;
    if(k&&W.lg[k]){
      const sc=scorers(k,10);
      if(sc.length)add+=`<div class="card"><div class="k">⚽ Artilharia · ${esc(WLD.find(x=>x.k===k).lg)}</div>${sc.map((x,i)=>`<div class="res"><span>${i+1}. ${esc(x.n)} <small>${esc(x.club)}${x.a?' · '+x.a+' assist.':''}</small></span><b>${x.g}</b></div>`).join('')}</div>`;
      const cl=W.lg[k].cl.slice().sort((a,b)=>b.r-a.r);
      const sel=S.wq!=null&&cl.find(c=>c.id===S.wq);
      add+=`<div class="card"><div class="k">Elencos</div><div class="chips" style="margin:0">${cl.map(c=>`<button class="pill ${sel&&sel.id===c.id?'on':''}" data-a="wsq" data-id="${c.id}">${esc(c.sig||c.n)}</button>`).join('')}</div></div>`;
      if(sel)add+=squadCard(sel);
      const hist=(W.scr&&W.scr[k]||[]).slice().reverse().slice(0,5);
      if(hist.length)add+=`<div class="card"><div class="k">Artilheiros de temporadas anteriores</div>${hist.map(x=>`<div class="res"><span>T${x.s}</span><b>${esc(x.t[0].n)} (${x.t[0].g})</b></div>`).join('')}</div>`;
    }else{
      const all=[];for(const L of WLD)if(L.k!=='SEL'&&L.k!=='SEU')for(const x of scorers(L.k,3))all.push(Object.assign({f:L.f},x));all.sort((a,b)=>b.g-a.g||b.o-a.o);
      if(all.length)add+=`<div class="card"><div class="k">⚽ Artilheiros do mundo · T${G.season}</div>${all.slice(0,10).map((x,i)=>`<div class="res"><span>${i+1}. ${esc(x.n)} ${x.f}<br><small>${esc(x.club)}</small></span><b>${x.g}</b></div>`).join('')}</div>`;
    }
    if(!add)return h;const i=h.lastIndexOf('</div>');return i<0?h:h.slice(0,i)+add+h.slice(i);
  }catch(e){console.error('vc104 '+e.message);return h}
});
Object.assign(A,{wsq(d){S.wq=S.wq===+d.id?null:+d.id;S.ctab='mundo';render()}});
})();
