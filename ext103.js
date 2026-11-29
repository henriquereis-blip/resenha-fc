/* ext103 (v142): capacidade real dos estádios (CAP72, de clubes_jogo_v2.9.csv via gen_ext72.py) nos clubes com dado real:
   Série A do Brasil (mundo inicial) e clubes estrangeiros completos (mkNat42). Série B-D e clubes gerados mantêm a capacidade calculada.
   Efeito: bilheteria e manutenção (cap/1000*0,25 por ano) passam a seguir o tamanho real do estádio. */
(function(){
const capOf=n=>(typeof CAP72!=='undefined'&&CAP72[n])||0;
hookAfter('newWorld','cap103_nw',function(){
  try{if(!G||!G.clubs)return;for(const c of G.clubs.slice(0,20)){const v=capOf(c.name);if(v)c.cap=v}}catch(e){console.error('cap103 '+e.message)}
});
hookAround('mkNat42','cap103_mk',function(next,__a){
  const c=next();try{const v=capOf(c.name);if(v)c.cap=v}catch(e){console.error('cap103 '+e.message)}return c});
})();
