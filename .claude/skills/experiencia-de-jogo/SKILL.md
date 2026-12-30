---
name: experiencia-de-jogo
description: Roteiro para conferir se uma fase do Elementos se explica sozinha - objetivo claro, causa e efeito à vista, dica útil, derrota justa. Use ao criar ou mudar fase, material, dica ou aviso.
---

# Experiência de jogo no Elementos

A regra da casa está em AGENTS.md: a fase ensina pela cena, e se é preciso explicar por que algo aconteceu, o desenho está errado.

Leia primeiro só o que o jogador vê: a imagem da fase em pé, o objetivo e os materiais. Anote o que você faria. Só depois abra a dica e `testes/solucoes.js`. A distância entre as duas coisas é o que você está medindo.

## Em cada fase

1. **Objetivo.** Dá para apontar na imagem o que precisa mudar? O alvo (flor, tanque, fogueira, janela) se destaca do cenário?
2. **Onde mexer.** A moldura tracejada aparece sobre o fundo daquela fase? Tocar fora dela avisa de um jeito que se percebe?
3. **Causa e efeito.** Cada mudança tem um passo no meio que se vê. Material parecido com outro (cor, granulado) confunde: foi assim com tronco e terra, e com vapor e chuva.
4. **Ritmo.** Quanto tempo se espera sem poder fazer nada? Depois de um erro, em quantos segundos a fase avisa que acabou?
5. **Derrota.** A mensagem diz o que houve. Quem ficou sem saída percebe ou fica esperando?
6. **Dica.** Ajuda sem entregar, cabe na tela e fica o tempo de ler. Quem perdeu a dica consegue vê-la de novo.
7. **Dedo.** O gesto da solução cabe no dedo: o alvo tem folga de pelo menos 3 células para cada lado, e a mão não tapa o que é preciso ver.
8. **Dificuldade.** Uma ideia nova por fase, e a fase seguinte usa a anterior. O número de fases varia de capítulo para capítulo: não cobre um total. Aponte degrau grande ou fase que não acrescenta nada, mas a ordem quem decide é o dono do jogo.

## Entre as telas

- De qualquer tela dá para voltar, e o Voltar do aparelho faz o mesmo que o botão.
- "Recomeçar" e "Limpar" apagam o trabalho: veja se um toque errado custa caro.
- O recorde explica o que mede.
- Onde o jogo mostra algo ainda não descoberto (ficha em preto e branco, capítulo fechado), dá para ver que falta descobrir, e nada ali entrega o que é.

Opinião de gosto vai como melhoria, com o motivo. Defeito é o que faz o jogador errar sem entender.
