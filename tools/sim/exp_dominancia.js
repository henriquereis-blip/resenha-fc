// v142: dominância no mundo abstrato, rápido (sem carreira): N temporadas de cada liga, só tabela (sem Apertura/mata-mata).
// Mostra a folga do favorito (b do 1º menos b do 2º), % de títulos do maior campeão e número de campeões. Uso: node tools/sim/exp_dominancia.js [N] [ligas]
const {open}=require('./setup_common');
const N=+(process.argv[2]||60),L=(process.argv[3]||'FRA,AUT,SCO,GER,TUR,ESP,ENG,ITA,POR,NED,BEL,GRE,DEN,SUI,KSA,EGY,URU,CHI').split(',');
(async()=>{const {b,p,errs}=await open();
const r=await p.evaluate(({N,L})=>{localStorage.clear();S.mg=mgNew('equil');newWorld();const W=wd();const out={};
  for(const k of L){const cl=W.lg[k].cl,n=cl.length;const srt=cl.slice().sort((a,b)=>b.b-a.b);const tot=2*(n-1);const cnt={};
    for(let s=0;s<N;s++){wFormReset();for(const c of cl){c.P=c.J=c.V=c.E=c.D=c.GP=c.GC=0}
      for(let rd=0;rd<tot;rd++)wRound(rd);
      const ch=wTable(k)[0].n;cnt[ch]=(cnt[ch]||0)+1}
    const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);
    out[k]={b1:srt[0].b,b2:srt[1].b,b3:srt[2].b,folga:+(srt[0].b-srt[1].b).toFixed(1),maior:top[0][0],pct:Math.round(top[0][1]/N*100),campeoes:top.length}}
  return out},{N,L});
for(const k of Object.keys(r))console.log(k.padEnd(4),JSON.stringify(r[k]));
console.log(errs.slice(0,3));await b.close()})();
