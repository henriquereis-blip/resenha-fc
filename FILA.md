# Fila de trabalho do Resenha FC (coordenador)

Regras (pedido do Henrique, 29/11/2026):
- NÃO pedir autorização. NÃO chamar o Henrique no meio. Trabalhar até a versão final.
- Se acabar o token/limite, ao voltar ler esta fila e continuar do primeiro item não marcado.
- Cada item: regressão antes/depois (`bash test-all.sh` em segundo plano), commit com números, push na branch `v95-potencia-sem-vies-formacao`.
- Dúvidas simples: decidir pelo padrão mais óbvio e anotar em `PARA_CHECAR.md` (o que foi decidido e o que o Henrique precisa olhar).
- Só chamar o Henrique quando a fila inteira estiver marcada, com o relatório `PARA_CHECAR.md`.

## Fila
- [x] 1. Mundo vivo v143–v145 (elencos, artilheiros, transferências, técnicos): regressão completa e commit final.
- [x] 2. v146 Melhor do Mundo (`ext107.js`): ligar no build, testar, regressão.
- [x] 3. Estabilidade: 10 temporadas seguidas com tudo ligado (world_sim), sem erro no console; medir tempo da virada de temporada e do salvamento; otimizar se passar de 2 s.
- [x] 4. Save/carregar: salvar e carregar no meio da temporada com o mundo vivo (elencos, técnicos, dinheiro) e conferir que volta igual.
- [x] 5. Telas no celular (390 px): Mundo (início, liga, elencos, técnicos, transferências, melhor do mundo), mercado mundial, prévia de clube estrangeiro. Sem estouro de layout.
- [x] 6. Carreira no exterior com o mundo vivo: assumir clube de fora, jogar meia temporada, voltar ao Brasil; elenco e técnico coerentes.
- [x] 7. Revisão de bugs: varrer console de erros em carreiras longas (Brasil e exterior), corrigir o que aparecer.
- [ ] 8. Documentos: CLAUDE.md (estado), relatório final, `PARA_CHECAR.md`.
- [ ] 9. Publicar a versão final: merge da branch na `main` (o app lê a main) depois de tudo verde. BLOQUEADO: o push direto na main foi negado pela segurança do Claude Code; precisa do Henrique (liberar a permissão ou fazer o merge no GitHub).
