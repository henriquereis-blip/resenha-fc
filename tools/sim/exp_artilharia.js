// v143: calibra a concentração de gols (expoente do overall no sorteio do artilheiro). Mede a média do artilheiro e dos 5 primeiros por liga em N temporadas só de tabela.
const {open}=require('./setup_common');
const N=+(process.argv[2]||12),EXPS=(process.argv[3]||'3,4.5,6').split(',').map(Number);
(async()=>{const {b,p,errs}=await open();
for(const E of EXPS){
 const r=await p.evaluate(({N,E})=>{localStorage.clear();S.mg=mgNew('equil');newWorld();const W=wd();globalThis.WSQ_EXP=E;const out={};
  for(const k of ['ENG','ESP','ITA','GER','FRA','POR','NED','TUR']){const cl=W.lg[k].cl,n=cl.length,tot=2*(n-1);let t1=0,t5=0,tg=0;
    for(let s=0;s<N;s++){for(const c of cl){c.P=c.J=c.V=c.E=c.D=c.GP=c.GC=0;for(const p of W.sq[c.id]){p[6]=0;p[7]=0}}
      for(let rd=0;rd<tot;rd++)wRound(rd);const sc=wsqScorers(k,20);t1+=sc[0].g;t5+=sc.slice(0,5).reduce((a,x)=>a+x.g,0)/5;tg+=cl.reduce((a,c)=>a+c.GP,0)/n}
    out[k]={artilheiro:+(t1/N).toFixed(1),media5:+(t5/N).toFixed(1),golsPorTime:+(tg/N).toFixed(0)}}
  return out},{N,E});
 console.log('expoente',E,JSON.stringify(r))}
console.log(errs.slice(0,3));await b.close()})();
