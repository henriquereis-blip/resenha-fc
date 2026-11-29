/* ext107 (v146): MELHOR DO MUNDO. Com o mundo vivo (ext104), o prêmio de melhor jogador do planeta passa a existir:
   no fim de cada temporada compara os jogadores dos elencos do mundo com os do Brasil.
   Pontos = overall + 0,25 por gol + 0,12 por assistência (mundo: gols da liga; Brasil: gols na temporada)
          + 2,5 se o clube foi campeão nacional + 3,5 se ganhou a Champions (mundo) ou 3,0 se ganhou a Libertadores (Brasil).
   A Bola de Ouro do Brasil (ext82) continua igual: é o prêmio do futebol brasileiro. */
(function(){
function mdmRun(){
  const W=G.wd;if(!W||!W.sq||W.mdmS===G.season)return;W.mdmS=G.season;
  const rec=W.hist&&W.hist.slice(-1)[0]||{},champ={};
  for(const k in W.lg){if(k==='SEL'||k==='SEU')continue;const ti=W.lg[k].ti.slice(-1)[0];if(ti&&ti.s===G.season)champ[ti.n]=1}
  const ucl=rec.s===G.season?rec.ucl:null;
  const c=[];
  for(const k in W.lg){if(k==='SEL'||k==='SEU')continue;for(const cl of W.lg[k].cl){const sq=W.sq[cl.id];if(!sq)continue;
    for(const p of sq){if(p[3]<80)continue;let v=p[3]+p[6]*0.25+p[7]*0.12+(champ[cl.n]?2.5:0)+(ucl&&ucl===cl.n?3.5:0);c.push({n:p[0],club:cl.n,k,o:p[3],g:p[6],a:p[7],v})}}}
  /* Brasil e quem joga completo (inclui o seu time) */
  const brCh=(G.champs||[]).find(x=>x.s===G.season),lib=(G.libHist||[]).find(x=>x.s===G.season);
  for(const p of Object.values(G.players)){if(!p||p.club<0||p.ovr<78)continue;const cl=G.clubs[p.club];if(!cl)continue;
    let v=p.ovr+(p.goals||0)*0.25+(p.ast||0)*0.12+(brCh&&brCh.cid===cl.id?2.5:0)+(lib&&lib.cid===cl.id?3:0);c.push({n:p.name,club:cl.name,k:cl.ctry||'BRA',o:p.ovr,g:p.goals||0,a:p.ast||0,v,full:1})}
  c.sort((a,b)=>b.v-a.v);
  const top=c.slice(0,10).map(x=>({n:x.n,club:x.club,k:x.k,o:x.o,g:x.g,a:x.a,v:+x.v.toFixed(1)}));
  if(!top.length)return;
  W.mdm=W.mdm||[];W.mdm.push({s:G.season,top});if(W.mdm.length>30)W.mdm.shift();
  try{paperLine(`${top[0].n} é eleito o melhor jogador do mundo`,`Pelo ${top[0].club}: ${top[0].g} gols e ${top[0].a} assistências na temporada. Depois vêm ${top[1]?top[1].n:'—'} e ${top[2]?top[2].n:'—'}.`)}catch(e){}
}
globalThis.mdmRun107=mdmRun;
/* roda logo depois do fechamento do mundo (wEnd: campeões e Champions) e antes de zerar a temporada */
hookAround('wEnd','we107',function(next,__a){const r=next();try{mdmRun()}catch(e){console.error('mdm '+e.message)}return r});
hookAround('vComp','vc107',function(next,__a){
  const h=next();if(S.ctab!=='mundo'||S.wc||typeof h!=='string')return h;
  try{const W=wd(),L=(W.mdm||[]).slice().reverse().slice(0,6);if(!L.length)return h;
    const last=L[0];
    const card=`<div class="card"><div class="k">🌟 Melhor do mundo · T${last.s}</div>${last.top.slice(0,5).map((x,i)=>`<div class="res"><span>${i+1}. ${esc(x.n)}<br><small>${esc(x.club)} · ${x.g} gols · ${x.a} assist. · OVR ${x.o}</small></span><b>${x.v}</b></div>`).join('')}
      ${L.length>1?`<div class="k" style="margin-top:8px">Anteriores</div>${L.slice(1).map(x=>`<div class="res"><span>T${x.s}</span><b>${esc(x.top[0].n)}</b></div>`).join('')}`:''}</div>`;
    const i=h.lastIndexOf('</div>');return i<0?h:h.slice(0,i)+card+h.slice(i);
  }catch(e){return h}
});
})();
