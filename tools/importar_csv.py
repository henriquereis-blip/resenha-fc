"""Converte as planilhas da pesquisa (clubes_jogo / jogadores_jogo) para o formato BaseDados do app novo.
SO PARA DESENVOLVIMENTO/TESTE: a base gerada traz nomes reais e notas que NAO podem ir no app pago.
Saida: app/public/base_dev.json (fora do git)."""
import csv, json, math, hashlib, collections, sys
D = 'tools/data/'
cl = list(csv.DictReader(open(D + 'clubes_jogo_v2.9.csv', encoding='utf-8-sig')))
pl = list(csv.DictReader(open(D + 'jogadores_jogo_v2.csv', encoding='utf-8-sig')))
PAIS = {'Brazil': ('BRA', 'Brasil'), 'England': ('ENG', 'Inglaterra'), 'Spain': ('ESP', 'Espanha'), 'Italy': ('ITA', 'Itália'), 'Germany': ('GER', 'Alemanha'), 'France': ('FRA', 'França'), 'Portugal': ('POR', 'Portugal'), 'Argentina': ('ARG', 'Argentina'), 'Mexico': ('MEX', 'México'), 'Saudi Arabia': ('KSA', 'Arábia Saudita'), 'Netherlands': ('NED', 'Holanda'), 'Belgium': ('BEL', 'Bélgica'), 'Türkiye': ('TUR', 'Turquia'), 'Scotland': ('SCO', 'Escócia'), 'Greece': ('GRE', 'Grécia'), 'Denmark': ('DEN', 'Dinamarca'), 'Switzerland': ('SUI', 'Suíça'), 'Austria': ('AUT', 'Áustria'), 'Japan': ('JPN', 'Japão'), 'Korea, South': ('KOR', 'Coreia do Sul'), 'Australia': ('AUS', 'Austrália'), 'United States': ('USA', 'Estados Unidos'), 'Croatia': ('CRO', 'Croácia'), 'Norway': ('NOR', 'Noruega'), 'Poland': ('POL', 'Polônia'), 'Romania': ('ROU', 'Romênia'), 'Russia': ('RUS', 'Rússia'), 'Sweden': ('SWE', 'Suécia'), 'Serbia': ('SRB', 'Sérvia'), 'Czech Republic': ('CZE', 'Tchéquia'), 'Ukraine': ('UKR', 'Ucrânia')}
NIVEL = {'BRA1': 1, 'BRA2': 2, 'BRA3': 3, 'BRA4': 4}
por_liga = collections.defaultdict(list)
for c in cl: por_liga[c['liga_id']].append(c)
jog_por_clube = collections.defaultdict(list)
for p in pl: jog_por_clube[p['clube_id']].append(p)

def pos(p):
    g, s = p['posicao'], p['subposicao']
    if g == 'GK': return 'GK'
    if g == 'DEF': return 'FB' if 'Back' in s else 'CB'
    if g == 'MEI':
        if 'Defensive' in s: return 'DM'
        if 'Attacking' in s or 'Second' in s: return 'AM'
        if 'Wing' in s: return 'W'
        return 'CM'
    if g == 'ATA': return 'W' if 'Wing' in s else 'ST'
    return 'CM'

import re, colorsys
PRE = {'associação','associacao','sociedade','esportiva','esporte','clube','club','de','do','da','regatas','football','futebol','sport','sporting','atlético','s.a.f.','saf','fc','cf','ac','as','afc','sc','ec','cd','ca','real'} - {'atlético','sporting','real','sport'}
SUF = {'futebol','clube','club','fc','cf','football','foot','ball','foot-ball','de','fútbol','futbol','sad','s.a.d.','s.a.f.','saf','esporte','sociedade','anónima','desportiva','esportivo'}
OVR_NOME = {'Sport Club Corinthians Paulista': 'Corinthians', 'S. A. F. Botafogo': 'Botafogo', 'Sport Club Internacional': 'Internacional', 'Grêmio Foot-Ball Porto Alegrense': 'Grêmio', 'Atlético Paranaense': 'Athletico-PR', 'Mirasol': 'Mirassol', 'Atlético Mineiro': 'Atlético-MG'}
def curto(n):
    if n in OVR_NOME: return OVR_NOME[n]
    p = n.split()
    while len(p) > 1 and p[0].lower() in PRE: p = p[1:]
    while len(p) > 1 and p[-1].lower() in SUF: p = p[:-1]
    return ' '.join(p)

def cor(h, k):
    r, g, b = colorsys.hls_to_rgb(((h >> k) % 360) / 360, 0.38, 0.65)
    return '#%02x%02x%02x' % (int(r * 255), int(g * 255), int(b * 255))

CORES_REAIS = {}
for m_ in re.finditer(r"\['([^']+)','[A-Z0-9]+',\d+,\d+,'(#[0-9a-fA-F]{6})','(#[0-9a-fA-F]{6})'", open('data.js', encoding='utf-8').read()):
    CORES_REAIS[m_.group(1)] = [m_.group(2), m_.group(3)]

def fnum(x, d=0):
    try: return float(x)
    except: return d

ligas, clubes, jogs, paises = [], [], {}, {}
validos = {}
for lid, cs in por_liga.items():
    if len(cs) < 8: continue
    cs = [c for c in cs if len(jog_por_clube[c['clube_id']]) >= 16]
    cs.sort(key=lambda c: -fnum(c['valor_elenco_eur']))
    if lid == 'BRA4': cs = cs[:20]
    if len(cs) % 2: cs = cs[:-1]
    if len(cs) < 8: continue
    validos[lid] = cs
niveis_pais = collections.defaultdict(list)
for lid in validos:
    niveis_pais[validos[lid][0]['pais']].append(lid)
vmax = max(fnum(c['valor_elenco_eur']) for cs in validos.values() for c in cs)
for lid, cs in validos.items():
    pais = cs[0]['pais']; pid, pnome = PAIS.get(pais, (pais[:3].upper(), pais))
    paises[pid] = pnome
    nv = NIVEL.get(lid, 1); ultimo = nv == max(NIVEL.get(x, 1) for x in niveis_pais[pais])
    nomes = {'BRA1': 'Série A', 'BRA2': 'Série B', 'BRA3': 'Série C', 'BRA4': 'Série D', 'ES1': 'La Liga', 'GB1': 'Premier League', 'IT1': 'Serie A', 'L1': 'Bundesliga', 'FR1': 'Ligue 1', 'PO1': 'Liga Portugal', 'ARG1': 'Liga Profesional', 'MEX1': 'Liga MX', 'SA1': 'Saudi Pro League', 'NL1': 'Eredivisie', 'BE1': 'Pro League', 'TR1': 'Süper Lig', 'SC1': 'Premiership', 'GR1': 'Super League', 'DK1': 'Superliga', 'C1': 'Super League', 'A1': 'Bundesliga', 'JAP1': 'J1 League', 'KR1': 'HNL', 'RSK1': 'K League 1', 'AUS1': 'A-League', 'MLS1': 'MLS', 'NO1': 'Eliteserien', 'PL1': 'Ekstraklasa', 'RO1': 'SuperLiga', 'RU1': 'Premier Liga', 'SE1': 'Allsvenskan', 'SER1': 'SuperLiga', 'TS1': 'Chance Liga', 'UKR1': 'Premier Liga'}
    ligas.append({'id': lid, 'nome': nomes.get(lid, 'Primera División'), 'pais': pid, 'nivel': nv, 'clubes': len(cs), 'rebaixados': 0 if ultimo else 4, 'promovidos': 0 if nv == 1 else 4, '_nome_en': cs[0]['liga']})
    # reputacao: escala por valor do elenco (log) e forca da liga
    for c in cs:
        v = max(fnum(c['valor_elenco_eur']), 1e6)
        rep = int(max(25, min(95, 22 + 13 * math.log10(v / 1e6) * 1.35)))
        h = int(hashlib.md5(c['clube'].encode()).hexdigest(), 16)
        elenco = sorted(jog_por_clube[c['clube_id']], key=lambda p: -fnum(p['overall']))[:26]
        ids = []
        for p in elenco:
            idade = fnum(p['idade'], 25); ovr = fnum(p['overall'], 55); pot = max(ovr, fnum(p['potencial'], ovr))
            jid = 'p' + p['player_id']
            jogs[jid] = {'id': jid, 'nome': p['nome'], 'nasc': 2026 - int(idade), 'pos': pos(p), 'nacao': p['nacionalidade'][:3].upper(), 'ovr': ovr, 'potencial': int(pot)}
            ids.append(jid)
        clubes.append({'id': 'c' + c['clube_id'], 'nome': curto(c['clube']), 'sigla': (re.sub(r'[^A-Za-zÀ-ÿ]', '', curto(c['clube']))[:3] or 'XXX').upper(), 'pais': pid, 'liga': lid, 'cores': CORES_REAIS.get(curto(c['clube']), [cor(h, 0), '#f2f2f2' if (h >> 9) % 2 else cor(h, 11)]), 'estadio': c['estadio'] or 'Estádio', 'capacidade': int(max(3000, fnum(c['capacidade'], 15000))), 'reputacao': rep, 'elenco': ids})
json.dump({'versao': 1, 'nome': 'Base DEV (so teste; nao comercial)', 'paises': [{'id': k, 'nome': v} for k, v in paises.items()], 'ligas': ligas, 'clubes': clubes, 'jogadores': list(jogs.values())}, open('/tmp/base_dev_raw.json', 'w'), ensure_ascii=False)
print(len(paises), 'paises', len(ligas), 'ligas', len(clubes), 'clubes', len(jogs), 'jogadores')
