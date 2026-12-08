"""Acrescenta à base de teste as ligas coletadas da Wikipedia (clube, estádio, capacidade REAIS).
Jogadores: nomes INVENTADOS do país (regra do projeto) com força pela reputação do clube.
Entrada: /tmp/base_dev_raw.json (de importar_csv.py) + tools/data/ligas_wiki.json. Saída: /tmp/base_dev_raw.json."""
import json, random, math, hashlib, colorsys, re
PT = {'Sweden': 'Suécia', 'Norway': 'Noruega', 'Finland': 'Finlândia', 'Iceland': 'Islândia', 'Poland': 'Polônia', 'Czech Republic': 'Tchéquia', 'Croatia': 'Croácia', 'Serbia': 'Sérvia', 'Romania': 'Romênia', 'Hungary': 'Hungria', 'Bulgaria': 'Bulgária', 'Ukraine': 'Ucrânia', 'Russia': 'Rússia', 'Israel': 'Israel', 'Cyprus': 'Chipre', 'Slovakia': 'Eslováquia', 'Slovenia': 'Eslovênia', 'Ireland': 'Irlanda', 'Northern Ireland': 'Irlanda do Norte', 'Wales': 'País de Gales', 'Canada': 'Canadá', 'Costa Rica': 'Costa Rica', 'Honduras': 'Honduras', 'Guatemala': 'Guatemala', 'Iran': 'Irã', 'Qatar': 'Catar', 'United Arab Emirates': 'Emirados Árabes', 'India': 'Índia', 'Thailand': 'Tailândia', 'Indonesia': 'Indonésia', 'Malaysia': 'Malásia', 'Vietnam': 'Vietnã', 'Uzbekistan': 'Uzbequistão', 'Iraq': 'Iraque', 'Jordan': 'Jordânia', 'Algeria': 'Argélia', 'Tunisia': 'Tunísia', 'Nigeria': 'Nigéria', 'Ghana': 'Gana', 'Cameroon': 'Camarões', 'Senegal': 'Senegal', 'Ivory Coast': 'Costa do Marfim', 'DR Congo': 'RD Congo', 'Angola': 'Angola', 'Tanzania': 'Tanzânia'}
# força média da liga (reputação do clube mediano) por país; padrão 46
FORCA = {'Poland': 52, 'Czech Republic': 52, 'Croatia': 52, 'Serbia': 50, 'Romania': 49, 'Hungary': 49, 'Bulgaria': 47, 'Ukraine': 52, 'Russia': 54, 'Israel': 50, 'Cyprus': 46, 'Sweden': 50, 'Norway': 50, 'Finland': 44, 'Iceland': 40, 'Ireland': 42, 'Canada': 40, 'Iran': 47, 'Qatar': 50, 'United Arab Emirates': 50, 'India': 40, 'Nigeria': 43, 'Algeria': 44, 'Tunisia': 44}
# bancos de nomes por região (inventados)
P = {
 'lat': (['Carlos', 'Luis', 'José', 'Miguel', 'Diego', 'Andrés', 'Mario', 'Pablo', 'Jorge', 'Sergio', 'Hugo', 'Óscar'], ['Ramírez', 'Torres', 'Mendoza', 'Castillo', 'Herrera', 'Vargas', 'Rojas', 'Morales', 'Ortega', 'Cruz', 'Salazar', 'Pineda']),
 'ing': (['James', 'Liam', 'Ryan', 'Jack', 'Connor', 'Aidan', 'Ben', 'Callum', 'Owen', 'Declan', 'Sean', 'Luke'], ['Murphy', 'Walsh', 'Kelly', 'Doyle', 'Hughes', 'Evans', 'Morgan', 'Bennett', 'Reid', 'Clarke', 'Foster', 'Hayes']),
 'nor': (['Erik', 'Lars', 'Anders', 'Magnus', 'Jonas', 'Henrik', 'Oskar', 'Mikael', 'Tobias', 'Sven', 'Axel', 'Emil'], ['Lindqvist', 'Haugen', 'Nilsen', 'Bergström', 'Dahl', 'Jensen', 'Korhonen', 'Eriksen', 'Sundberg', 'Halvorsen', 'Virtanen', 'Ólafsson']),
 'esl': (['Marek', 'Jan', 'Tomáš', 'Marko', 'Luka', 'Nikola', 'Dmitri', 'Andrei', 'Ivan', 'Petar', 'Milan', 'Piotr'], ['Novák', 'Kowalski', 'Horvat', 'Petrović', 'Ivanov', 'Marković', 'Kovač', 'Sokolov', 'Nowak', 'Jovanović', 'Popov', 'Wójcik']),
 'hun': (['László', 'Gábor', 'Péter', 'Zoltán', 'Attila', 'Balázs', 'Dániel', 'Márk', 'Bence', 'Tamás', 'Ádám', 'Norbert'], ['Nagy', 'Kovács', 'Tóth', 'Szabó', 'Horváth', 'Varga', 'Kiss', 'Molnár', 'Németh', 'Farkas', 'Balogh', 'Papp']),
 'rom': (['Andrei', 'Mihai', 'Florin', 'Cosmin', 'Adrian', 'Ionuț', 'Vlad', 'Radu', 'Cristian', 'Bogdan', 'Alin', 'Dorin'], ['Popescu', 'Ionescu', 'Dumitru', 'Stan', 'Gheorghe', 'Munteanu', 'Radu', 'Constantin', 'Marin', 'Toma', 'Barbu', 'Lungu']),
 'heb': (['Eden', 'Omer', 'Noam', 'Yossi', 'Itay', 'Gal', 'Tal', 'Eyal', 'Dan', 'Amir', 'Oren', 'Idan'], ['Cohen', 'Levi', 'Mizrahi', 'Peretz', 'Biton', 'Avraham', 'Friedman', 'Katz', 'Dahan', 'Azoulay', 'Shapira', 'Golan']),
 'gre': (['Giorgos', 'Nikos', 'Kostas', 'Dimitris', 'Andreas', 'Panos', 'Christos', 'Stavros', 'Yiannis', 'Marios', 'Petros', 'Thanos'], ['Papadopoulos', 'Georgiou', 'Ioannou', 'Christou', 'Antoniou', 'Savvas', 'Charalambous', 'Kyriakou', 'Demetriou', 'Pavlou', 'Michael', 'Loizou']),
 'ara': (['Ahmed', 'Mohammed', 'Ali', 'Hassan', 'Omar', 'Khalid', 'Youssef', 'Karim', 'Saeed', 'Rashid', 'Majid', 'Faisal'], ['Al-Mansouri', 'Al-Hashimi', 'Rahmani', 'Karimi', 'Al-Naimi', 'Hosseini', 'Al-Ketbi', 'Mohammadi', 'Al-Suwaidi', 'Rezaei', 'Al-Khalifa', 'Ahmadi']),
 'ind': (['Rahul', 'Amit', 'Vikram', 'Sandesh', 'Arjun', 'Rohan', 'Sunil', 'Anwar', 'Deepak', 'Manish', 'Ravi', 'Nikhil'], ['Singh', 'Kumar', 'Patel', 'Sharma', 'Das', 'Reddy', 'Nair', 'Gupta', 'Yadav', 'Thapa', 'Jhingan', 'Chhetri']),
 'asi': (['Somchai', 'Nguyen', 'Budi', 'Ahmad', 'Anan', 'Hoang', 'Rizky', 'Faiz', 'Thanh', 'Pham', 'Arif', 'Kritsada'], ['Srisai', 'Tran', 'Santoso', 'Hassan', 'Wongsa', 'Le', 'Pratama', 'Ismail', 'Suksai', 'Vu', 'Hidayat', 'Rahman']),
 'afr': (['Emeka', 'Ibrahim', 'Kwame', 'Samuel', 'Moussa', 'Chinedu', 'Yaw', 'Cheikh', 'Didier', 'Jean', 'Paul', 'Mamadou'], ['Okafor', 'Mensah', 'Diallo', 'Traoré', 'Mbeki', 'Adeyemi', 'Kouassi', 'Ndiaye', 'Tshimanga', 'Boateng', 'Balogun', 'Kamara']),
 'mag': (['Mohamed', 'Amine', 'Yacine', 'Sofiane', 'Walid', 'Riad', 'Hichem', 'Ayoub', 'Bilel', 'Nabil', 'Anis', 'Slim'], ['Benali', 'Bouzid', 'Mansouri', 'Trabelsi', 'Haddad', 'Belkacem', 'Cherif', 'Gharbi', 'Meziane', 'Saidi', 'Zerrouki', 'Brahimi']),
 'ang': (['Joaquim', 'Manuel', 'António', 'Fábio', 'Mateus', 'Zito', 'Gelson', 'Bastos', 'Djalma', 'Nélson', 'Wilson', 'Mário'], ['Neto', 'Dala', 'Mabululu', 'Lourenço', 'Gomes', 'Cabral', 'Silva', 'Pedro', 'Fernandes', 'Bonga', 'Manuel', 'Kikas']),
}
REG = {'Costa Rica': 'lat', 'Honduras': 'lat', 'Guatemala': 'lat', 'Ireland': 'ing', 'Northern Ireland': 'ing', 'Wales': 'ing', 'Canada': 'ing', 'Sweden': 'nor', 'Norway': 'nor', 'Finland': 'nor', 'Iceland': 'nor', 'Poland': 'esl', 'Czech Republic': 'esl', 'Croatia': 'esl', 'Serbia': 'esl', 'Bulgaria': 'esl', 'Ukraine': 'esl', 'Russia': 'esl', 'Slovakia': 'esl', 'Slovenia': 'esl', 'Hungary': 'hun', 'Romania': 'rom', 'Israel': 'heb', 'Cyprus': 'gre', 'Iran': 'ara', 'Qatar': 'ara', 'United Arab Emirates': 'ara', 'Iraq': 'ara', 'Jordan': 'ara', 'India': 'ind', 'Thailand': 'asi', 'Indonesia': 'asi', 'Malaysia': 'asi', 'Vietnam': 'asi', 'Uzbekistan': 'esl', 'Algeria': 'mag', 'Tunisia': 'mag', 'Angola': 'ang'}
POS = ['GK', 'GK', 'CB', 'CB', 'CB', 'FB', 'FB', 'FB', 'DM', 'CM', 'CM', 'CM', 'AM', 'AM', 'W', 'W', 'W', 'ST', 'ST', 'ST', 'CB', 'CM', 'FB', 'GK']
base = json.load(open('/tmp/base_dev_raw.json'))
ja = {p['id'] for p in base['paises']}; ligas_ja = {l['pais'] for l in base['ligas']}
wiki = json.load(open('tools/data/ligas_wiki.json'))
nome_en_cod = {'ENG', 'ESP'}
novos = 0
for cod, d in wiki.items():
    pais = d['pais']
    if cod in ja or cod in ligas_ja or len(d['clubes']) < 8: continue
    cs = d['clubes'][:]
    if len(cs) % 2: cs = sorted(cs, key=lambda c: -(c.get('cap') or 0))[:-1]
    rnd = random.Random(int(hashlib.md5(cod.encode()).hexdigest(), 16))
    base['paises'].append({'id': cod, 'nome': PT.get(pais, pais)})
    lid = cod + '1'
    base['ligas'].append({'id': lid, 'nome': d['liga'], 'pais': cod, 'nivel': 1, 'clubes': len(cs), 'rebaixados': 0, 'promovidos': 0})
    forca = FORCA.get(pais, 46)
    ordem = sorted(cs, key=lambda c: -(c.get('cap') or 5000))
    pool = P[REG.get(pais, 'ing')]
    for rank, c in enumerate(ordem):
        rep = int(max(20, min(90, forca + 14 - rank * 26 / max(1, len(ordem) - 1) + rnd.gauss(0, 2))))
        cid = f'w{cod}{rank}'; elenco = []
        for k, pos in enumerate(POS):
            jid = f'{cid}p{k}'
            ovr = max(30, min(88, rep * 0.9 + 8 + rnd.gauss(0, 4) - (3 if k >= 18 else 0)))
            idade = rnd.randint(18, 35)
            base['jogadores'].append({'id': jid, 'nome': f'{rnd.choice(pool[0])} {rnd.choice(pool[1])}', 'nasc': 2026 - idade, 'pos': pos, 'nacao': cod, 'ovr': ovr, 'potencial': int(min(95, ovr + max(0, 27 - idade) * 1.1 + rnd.randint(0, 5)))})
            elenco.append(jid)
        h = int(hashlib.md5(c['club'].encode()).hexdigest(), 16)
        r_, g_, b_ = colorsys.hls_to_rgb((h % 360) / 360, 0.38, 0.65)
        cor1 = '#%02x%02x%02x' % (int(r_ * 255), int(g_ * 255), int(b_ * 255))
        nome = c['club']
        base['clubes'].append({'id': cid, 'nome': nome, 'sigla': (re.sub(r'[^A-Za-zÀ-ÿ]', '', nome)[:3] or 'XXX').upper(), 'pais': cod, 'liga': lid, 'cores': [cor1, '#f2f2f2'], 'estadio': c.get('estadio') or 'Estádio Municipal', 'capacidade': int(max(1500, c.get('cap') or 6000)), 'reputacao': rep, 'elenco': elenco})
        novos += 1
json.dump(base, open('/tmp/base_dev_raw.json', 'w'), ensure_ascii=False)
print('clubes acrescentados:', novos, '| total', len(base['clubes']), 'clubes,', len(base['ligas']), 'ligas,', len(base['paises']), 'países')
