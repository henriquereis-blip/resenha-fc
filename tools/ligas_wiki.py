# Descobre clubes (nome, link da Wikipedia, estádio, capacidade) de cada liga-alvo pela página da temporada na Wikipedia.
# Uso (raiz do repo): python3 -I tools/ligas_wiki.py [CODIGO ...]  -> grava tools/data/ligas_wiki.json
# Educado com a Wikipedia (1 pedido a cada 2,5 s). Precisa de en.wikipedia.org liberado.
import json,re,subprocess,sys,urllib.parse,os,time,html
D='tools/data/'
OUT=D+'ligas_wiki.json'
# codigo: (pais, nome da liga para busca, temporada preferida)
ALVO={
 'SWE':('Sweden','Allsvenskan','2025'),'NOR':('Norway','Eliteserien','2025'),'FIN':('Finland','Veikkausliiga','2025'),'ISL':('Iceland','Besta deild karla','2025'),
 'POL':('Poland','Ekstraklasa','2025–26'),'CZE':('Czech Republic','Czech First League','2025–26'),'CRO':('Croatia','Croatian Football League','2025–26'),'SRB':('Serbia','Serbian SuperLiga','2025–26'),
 'ROU':('Romania','Liga I','2025–26'),'HUN':('Hungary','Nemzeti Bajnokság I','2025–26'),'BUL':('Bulgaria','First Professional Football League (Bulgaria)','2025–26'),'UKR':('Ukraine','Ukrainian Premier League','2025–26'),
 'RUS':('Russia','Russian Premier League','2025–26'),'ISR':('Israel','Israeli Premier League','2025–26'),'CYP':('Cyprus','Cypriot First Division','2025–26'),'SVK':('Slovakia','Slovak First Football League','2025–26'),
 'SVN':('Slovenia','Slovenian PrvaLiga','2025–26'),'IRL':('Ireland','League of Ireland Premier Division','2025'),'NIR':('Northern Ireland','NIFL Premiership','2025–26'),'WAL':('Wales','Cymru Premier','2025–26'),
 'CAN':('Canada','Canadian Premier League','2025'),'CRC':('Costa Rica','Liga FPD','2025–26'),'HON':('Honduras','Liga Nacional de Fútbol Profesional de Honduras','2025–26'),'GUA':('Guatemala','Liga Nacional de Guatemala','2025–26'),
 'IRN':('Iran','Persian Gulf Pro League','2025–26'),'QAT':('Qatar','Qatar Stars League','2025–26'),'UAE':('United Arab Emirates','UAE Pro League','2025–26'),'IND':('India','Indian Super League','2025–26'),
 'THA':('Thailand','Thai League 1','2025–26'),'IDN':('Indonesia','Liga 1 (Indonesia)','2025–26'),'MAS':('Malaysia','Malaysia Super League','2025–26'),'VIE':('Vietnam','V.League 1','2025–26'),
 'UZB':('Uzbekistan','Uzbekistan Super League','2025'),'IRQ':('Iraq','Iraq Stars League','2025–26'),'JOR':('Jordan','Jordanian Pro League','2025–26'),
 'ALG':('Algeria','Algerian Ligue Professionnelle 1','2025–26'),'TUN':('Tunisia','Tunisian Ligue Professionnelle 1','2025–26'),'NGA':('Nigeria','Nigeria Premier Football League','2025–26'),'GHA':('Ghana','Ghana Premier League','2025–26'),
 'CMR':('Cameroon','Elite One','2025–26'),'SEN':('Senegal','Senegal Premier League','2025–26'),'CIV':("Ivory Coast",'Ligue 1 (Ivory Coast)','2025–26'),'COD':('DR Congo','Linafoot','2025–26'),
 'ANG':('Angola','Girabola','2025–26'),'TAN':('Tanzania','Tanzanian Premier League','2025–26'),
}
LAST=[0.0]
def get(url,t=40):
    for tent in range(6):
        w=2.5-(time.time()-LAST[0])
        if w>0:time.sleep(w)
        LAST[0]=time.time()
        r=subprocess.run(['curl','-s','-L','-m',str(t),'-A','ResenhaFC-data/1.0 (jogo de futebol, uso educativo)',url],capture_output=True)
        txt=r.stdout.decode('utf-8','ignore')
        if 'too many requests' in txt.lower() or not txt.strip():time.sleep(20*(tent+1));continue
        return txt
    return ''
def api(**kw):
    try:return json.loads(get('https://en.wikipedia.org/w/api.php?format=json&'+urllib.parse.urlencode(kw)) or '{}')
    except Exception:return {}
def achar_pagina(nome,temp):
    """Procura a página da temporada. Tenta a preferida e depois a anterior."""
    anos=[temp]
    m=re.match(r'(\d{4})[–-](\d{2})$',temp)
    if m:anos.append('%d–%02d'%(int(m.group(1))-1,(int(m.group(2))-1)%100))
    elif temp.isdigit():anos.append(str(int(temp)-1))
    for a in anos:
        tit=a+' '+nome
        j=api(action='query',titles=tit,redirects=1)
        pg=list(j.get('query',{}).get('pages',{}).values())
        if pg and 'missing' not in pg[0]:return pg[0]['title']
    for a in anos:
        j=api(action='query',list='search',srsearch=a+' '+nome+' season',srlimit=3)
        for h in j.get('query',{}).get('search',[]):
            if re.match(r'\d{4}',h['title']) and nome.split(' (')[0].split()[0].lower() in h['title'].lower():return h['title']
    return None
def clubes_da_pagina(titulo):
    """Lê a tabela de equipes (primeira coluna com links) da página da temporada."""
    h=get('https://en.wikipedia.org/wiki/'+urllib.parse.quote(titulo.replace(' ','_')),60)
    if not h:return []
    i=-1
    for m in re.finditer(r'<h2[^>]*id="(Teams|Clubs|Stadiums_and_locations|Stadia_and_locations|Participating_teams|Venues|Locations|Team_changes|Teams_and_locations)[^"]*"',h):
        i=m.start();break
    seg=h[i:] if i>=0 else h
    out=[];vistos=set()
    for tb in re.findall(r'<table[^>]*class="[^"]*wikitable[^"]*"[^>]*>(.*?)</table>',seg,re.S):
        cand=[]
        for tr in re.findall(r'<tr[^>]*>(.*?)</tr>',tb,re.S):
            tds=re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>',tr,re.S)
            if len(tds)<2:continue
            LK=r'<a [^>]*href="(?:https://en\.wikipedia\.org)?/wiki/([^"#]+)"[^>]*title="([^"]+)"'
            a=re.search(LK,tds[0])
            if not a:
                a=re.search(LK,tds[1])
            if not a:continue
            tit=html.unescape(a.group(2))
            if re.search(r'^(File|Category|Wikipedia):|stadium|arena|\d{4}',tit,re.I) and not re.search(r'F\.?C\.?|club|Sport',tit,re.I):continue
            nome=html.unescape(re.sub('<.*?>','',tds[0])).strip() or tit
            cap=None;est=None
            for t in tds[1:]:
                tx=html.unescape(re.sub(r'<.*?>','',t)).strip()
                mm=re.fullmatch(r'([\d,. ]{4,9})',tx)
                if mm and cap is None:
                    v=int(re.sub(r'\D','',mm.group(1)) or 0)
                    if 500<=v<=150000:cap=v
                elif est is None and re.search(r'[A-Za-z]',tx) and len(tx)<45 and tx!=nome:est=tx
            if tit in vistos:continue
            vistos.add(tit);cand.append({'club':nome,'title':tit,'estadio':est,'cap':cap})
        if 8<=len(cand)<=26:out=cand;break
    return out
if __name__=='__main__':
    res=json.load(open(OUT)) if os.path.exists(OUT) else {}
    alvo=sys.argv[1:] or list(ALVO)
    for k in alvo:
        if k in res and res[k].get('clubes'):continue
        pais,nome,temp=ALVO[k]
        pg=achar_pagina(nome,temp)
        cl=clubes_da_pagina(pg) if pg else []
        res[k]={'pais':pais,'liga':nome,'pagina':pg,'clubes':cl}
        json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=1)
        print(k,pais,pg,len(cl),flush=True)
