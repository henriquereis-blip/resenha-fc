# Coleta o elenco (nome, posição, nação, idade) de cada clube achado por tools/ligas_wiki.py. Retoma de onde parou.
# Uso (raiz do repo): python3 -I tools/elencos_novos.py [CODIGO ...]  -> tools/data/wiki_squads_novas.json
import json,os,sys
sys.path.insert(0,'tools')
import wiki_squads as ws
D='tools/data/'
OUT=D+'wiki_squads_novas.json'
L=json.load(open(D+'ligas_wiki.json'))
res=json.load(open(OUT)) if os.path.exists(OUT) else {}
for k in (sys.argv[1:] or list(L)):
    for c in L[k]['clubes']:
        key=f"{k}/{c['club']}"
        if len(res.get(key,{}).get('sq') or [])>=14:continue
        s=ws.squad(c['title'])
        A=ws.ages([p['pg'] for p in s])
        for p in s:p['age']=A.get(p['pg']);p.pop('pg',None)
        res[key]={'title':c['title'],'estadio':c.get('estadio'),'cap':c.get('cap'),'sq':s}
        print(key,len(s),'idade ok:',sum(1 for p in s if p['age']),flush=True)
        json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=0)
