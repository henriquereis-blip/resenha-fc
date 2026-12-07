# Resenha FC → produto comercial: análise e plano

Data: 07/12/2026. Objetivo: o melhor jogo de manager de futebol mobile, publicado na App Store e na Google Play,
com teste grátis e desbloqueio pago (mais barato que o concorrente). Qualidade primeiro, renda depois.

---

## 1. Dá pra publicar e cobrar? Sim. O que é preciso

### 1.1 Contas e custos fixos
| Item | Custo | Observação |
|---|---|---|
| Apple Developer Program | US$ 99/ano | Obrigatório para publicar no iPhone. Pessoa física ou empresa (CNPJ). |
| Google Play Console | US$ 25 uma vez | Conta pessoal nova precisa de um **teste fechado com testadores por 14 dias** antes de ir para produção (regra do Google para contas novas; confirmar o número atual de testadores na hora). |
| Mac para compilar iOS | 0 (nuvem) ou um Mac | Dá para compilar na nuvem (GitHub Actions com macOS, Codemagic, Expo EAS) sem comprar um Mac. |
| Servidor (saves na nuvem) | 0 a US$ 25/mês | O Supabase grátis **pausa** por inatividade (aconteceu em 01/12). Num produto pago: Supabase Pro ou saves só no aparelho + iCloud/Google. |
| Gestão de compras | 0 no começo | RevenueCat (grátis até um faturamento mensal pequeno) cuida de compra, restauração e teste grátis nas duas lojas. |

### 1.1b Plano "Android primeiro" (decisão do Henrique, 07/12/2026)
Lançar só no Android no começo; iPhone depois, quando o jogo já estiver rodando e dando retorno.

| Fase | Custo | Quando |
|---|---|---|
| Desenvolvimento (TypeScript, Vite, Capacitor, testes, GitHub Actions) | R$ 0 (tudo gratuito/open source) | agora |
| Testar no celular Android próprio (APK de teste) | R$ 0 | a partir do M5/M6 |
| Conta Google Play Console | US$ 25 uma vez (~R$ 130) | só quando houver versão para teste fechado |
| Teste fechado exigido (conta pessoal nova: testadores por 14 dias seguidos; confirmar número atual) | R$ 0, mas precisa juntar os testadores (primos, amigos, comunidade) | antes da produção |
| Servidor de saves na nuvem | R$ 0 (saves locais no aparelho na v1; nuvem opcional depois) | v1 sem servidor |
| RevenueCat (compra e teste de 7 dias) | R$ 0 no começo | no M10 |
| Conta Apple Developer | US$ 99/ano (~R$ 520) | só depois do Android render |
| Advogado (direito de imagem, termos, privacidade) | uma consulta | antes de vender |
| Declaração do ganho | carnê-leão como pessoa física; contador/MEI só quando faturar mais | quando começar a vender |

Resumo: até o jogo ficar pronto o custo é **zero**; para publicar no Android, **~R$ 130 uma vez**. Android primeiro economiza a Apple (~R$ 520/ano) e o Mac, e os testes no Android são mais simples.
O código (Capacitor) continua o mesmo, então levar para iPhone depois é só compilar e pagar a conta.

### 1.2 Como cobrar (regra das lojas)
- Desbloquear conteúdo digital dentro do app **tem que** ser pela compra da própria loja (Apple In-App Purchase / Google Play Billing). Pix, cartão por fora ou link externo para pagar = app recusado.
- Taxa: **15%** para desenvolvedor pequeno (programa Small Business da Apple e taxa de 15% do Google até US$ 1 mi/ano). Você recebe ~85%.
- Modelo do concorrente, que funciona nas duas lojas: download grátis + **7 dias com tudo liberado** + **Premium vitalício** (compra única, "não consumível"). Na Apple, o teste grátis de um app que não é assinatura é feito com um item de compra de R$ 0 com prazo (permitido pela regra 3.1.1), ou controlado pelo próprio app; o RevenueCat facilita.
- Preço sugerido para bater de frente: **R$ 12,90 a R$ 14,90** vitalício (contra R$ 19,90). Alternativa: R$ 9,90 de lançamento por 30 dias.
- Conta rápida (para ter ideia, não promessa): 1.000 compras × R$ 12,90 × 85% ≈ **R$ 11 mil**. 10.000 compras ≈ R$ 110 mil.

### 1.3 Jurídico: o ponto MAIS sério
| Item | Risco num app pago | Caminho |
|---|---|---|
| **Notas do EA FC 26** (o CSV do Kaggle) | Alto. São dados da EA raspados do site; uso comercial viola os termos da EA. | **Não embarcar no app pago.** Criar nosso próprio sistema de notas (já temos o motor: força do clube, idade, potencial, evolução). Usar o FC26 só como referência interna de calibragem. |
| **Nomes e imagem de jogadores reais** | Médio/alto. Direito de imagem (Lei Pelé no Brasil; licença coletiva da FIFPRO lá fora). | Opções: (a) licença (cara); (b) nomes fictícios por padrão + **editor** e importação de arquivo feito pela comunidade (caminho clássico de Elifoot/Brasfoot); (c) nomes "parecidos". Decisão sua, com um advogado. |
| **Nomes e escudos de clubes** | Médio. São marcas registradas. | Escudo próprio/genérico (já usamos escudo desenhado pelo jogo, não o oficial). Nome do clube: mesma lógica do item acima. |
| **Nome "Resenha FC"** | Baixo, mas checar. | Busca no INPI e nas lojas antes de lançar. |
| **LGPD / privacidade** | Obrigatório. | Política de privacidade com link; se tiver login, as lojas exigem **apagar a conta dentro do app**. |

> O concorrente usa elencos reais. Se ele tem licença, não sabemos. Não copiar o risco dele: nosso diferencial pode ser um **editor/importador** forte (a comunidade mantém a base atualizada, como no Brasfoot).

### 1.4 Impostos no Brasil
A Apple e o Google pagam em dólar/real na sua conta. Precisa declarar. Desenvolvimento de software normalmente **não cabe no MEI**; o comum é ME no Simples Nacional. Falar com um contador antes de faturar.

---

## 2. O que é preciso no produto (e onde o Resenha FC está)

### 2.1 Onde estamos (honesto)
- **Forte:** motor de partida e de campeonato, mundo vivo (556 clubes, transferências, técnicos, artilheiros), finanças, torcida, base, demissão calibrada, muitas telas. Muito balanceamento medido.
- **Fraco para um produto pago:** é um protótipo de **um arquivo HTML** com 100+ extensões empilhadas por "hooks" (difícil de manter e de evoluir rápido), sem testes de unidade, design inconsistente, base de dados que não podemos vender (EA), save grande (~4–5 MB), sem app nativo, sem compra, sem tutorial de produto, sem analytics.

### 2.2 Recomendação de arquitetura
Não remendar o protótipo. **Reescrever o núcleo** num projeto organizado, aproveitando o que já foi descoberto (regras, números, balanceamento):
- **Tecnologia:** TypeScript + framework de interface mobile (React/Preact ou Svelte) + **Capacitor** para gerar os apps iOS e Android a partir do mesmo código web (o que já sabemos fazer). Motor do jogo em TypeScript puro, separado da interface, com testes automáticos.
- **Dados:** banco de jogadores próprio (formato aberto, versionado), **editor** dentro do app e importação de arquivo. Base inicial: gerada + nomes fictícios; base "real" via comunidade/licença.
- **Saves:** no aparelho (IndexedDB/SQLite) e backup em iCloud/Google; nuvem opcional.
- **Qualidade:** abrir rápido no iPhone, 60 fps nas telas, zero travamento (os testes de varredura que fizemos viram testes automáticos).

### 2.3 Roteiro sugerido
| Fase | Duração (estimativa) | Entrega |
|---|---|---|
| 0. Decisões | 1 semana | Nome, modelo de dados (fictício x real), preço, análise do concorrente (vídeo). |
| 1. Núcleo novo | 4–6 semanas | Motor de partida, campeonato, mercado, finanças, mundo vivo em TypeScript com testes. |
| 2. Interface de produto | 4–6 semanas | Design novo, partida ao vivo com troca tática, tutorial, editor de base. |
| 3. Loja | 2–3 semanas | Capacitor, compras (RevenueCat), teste grátis de 7 dias, política de privacidade, teste fechado do Google (14 dias), revisão da Apple. |
| 4. Lançamento e ritmo | contínuo | Atualizações frequentes (o concorrente atualiza sempre), base mantida, comunidade. |

---

## 3. Análise do concorrente (LigaFoot Manager)

O que já se sabe publicamente: desenvolvedor brasileiro independente (Alexandre Rangel), iOS e Android, elencos reais, partida
ao vivo com troca de tática, 7 dias com tudo liberado, depois modo grátis limitado e Premium vitalício (compra única).
Reclamações em avaliações: carreira travada quando o teste acaba e recursos importantes (como contratar) só no Premium.

**Para a análise completa preciso do vídeo de 1h30** e das respostas abaixo.

### O que eu preciso saber dele
1. Quantas ligas e divisões; se tem Série B/C/D e ligas estrangeiras jogáveis.
2. Como é a partida: texto, 2D, lances, estatísticas ao vivo, quanto dá pra mexer durante o jogo.
3. Mercado: como contrata e vende, empréstimo, multa, salário, janelas, IA dos outros clubes.
4. Base e evolução de jogadores; treino; lesões; moral.
5. Finanças: estádio, ingressos, patrocínio, dívida.
6. Diretoria, demissão, propostas de outros clubes, seleção.
7. Base de dados: atualização diária (como?), fotos/escudos reais?, nomes reais?
8. O que fica travado no grátis e o que libera no Premium; preço exato no Brasil.
9. Online/multiplayer? Ranking? Conquistas?
10. O que você achou **ruim** (os defeitos que você viu) e o que achou **muito bom**.
