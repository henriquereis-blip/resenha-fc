// v146: quantos craques o mundo mantém ao longo dos anos (só viradas, sem partidas): jogadores 85+, 80+, idade média dos 85+.
const {open}=require('./setup_common');
const K=+(process.argv[2]||12);
(async()=>{const {b,p,errs}=await open();
const r=await p.evaluate((K)=>{localStorage.clear();S.mg=mgNew('equil');S.obj='equ';startCareer(G.clubs.find(c=>c.name==='Bahia').id,'T','Direto',null);ex();G.phase='play';S.modal=null;const W=wd();
  const snap=()=>{const all=[];for(const k in W.lg){if(k==='SEL'||k==='SEU')continue;for(const c of W.lg[k].cl)for(const p of W.sq[c.id]||[])all.push(p)}
    const t85=all.filter(p=>p[3]>=85),t80=all.filter(p=>p[3]>=80);return {s:G.season,n85:t85.length,n80:t80.length,idade85:+(t85.reduce((a,p)=>a+p[2],0)/Math.max(1,t85.length)).toFixed(1),jovens80:all.filter(p=>p[3]>=80&&p[2]<=23).length,total:all.length}};
  const out=[snap()];
  for(let s=0;s<K;s++){G.season++;wd();out.push(snap())}
  return out},K);
for(const x of r)console.log(JSON.stringify(x));await b.close()})();
