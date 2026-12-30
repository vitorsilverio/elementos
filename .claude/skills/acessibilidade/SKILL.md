---
name: acessibilidade
description: Roteiro de acessibilidade do jogo Elementos pela WCAG 2.2 (toque, contraste, cor, daltonismo, movimento, ampliação, teclado e leitor de tela). Use ao mudar cores, botões, avisos, animações ou criar tela ou capítulo.
---

# Acessibilidade do Elementos

Critérios conferidos no texto oficial da [WCAG 2.2](https://www.w3.org/TR/WCAG22/). Na dúvida, leia lá, não de cabeça. A meta é o nível AA no que não é o desenho; no desenho, vale o que dá para exigir de um jogo.

## Toque

- **Mínimo de 24 x 24 px, ou espaço equivalente em volta** (2.5.8, AA). A meta do jogo é 44 x 44, que é o nível AAA (2.5.5): joga-se com o polegar.
- **Arrastar** (2.5.7, AA) só quando o caminho do dedo é o próprio jogo, como areia, fio e parede. Peça (pilha, lâmpada, motor e parecidas) e semente têm que poder ser postas com um toque.
- Botões vizinhos com efeitos opostos, como Dica e Recomeçar, precisam de distância ou de um jeito de desfazer.

## Cor e contraste

- Texto: 4,5:1, ou 3:1 se for grande (24 px, ou 18,7 px em negrito) (1.4.3, AA).
- O que identifica um botão, o seu estado ou um objeto do jogo: 3:1 com o que está ao lado (1.4.11, AA). Meça o material escolhido na paleta, a barra que diz quanto resta, a moldura tracejada, a linha do tanque e as da janela.
- Cor nunca é o único sinal (1.4.1, A). Olhe cada fase com `Emulation.setEmulatedVisionDeficiency` em `protanopia`, `deuteranopia`, `tritanopia` e `achromatopsia`. Pares a comparar: terra e tronco, pedra comum e pedra em brasa, linha do tanque antes e depois de cheio, planta e fundo, moldura normal e moldura de aviso.
- Preto e branco como sinal de "ainda não descoberto" também é cor: precisa de outro sinal junto, como um texto ou um desenho de cadeado, e o nome certo para o leitor de tela.
- Contraste forçado do sistema: `forcedColors: 'active'`. Estado mostrado só por cor de fundo some.

## Movimento e clarões

- O que se mexe sozinho por mais de cinco segundos ao lado de outro conteúdo precisa de um jeito de parar (2.2.2, A). Vale para os cartões e o logo do início; a simulação é essencial ao jogo.
- Nada pisca mais de três vezes por segundo em área grande (2.3.1, A). Confira curto dentro d'água, raios, fogo grande e a festa da vitória.
- Com movimento reduzido no aparelho (`CLAROS`): cartões parados, sem ondas, sem tremor e com clarões fracos.

## Texto

- Ampliar até 200% sem perder conteúdo (1.4.4, AA). A página não pode proibir o zoom (`user-scalable=no`, `maximum-scale=1`, `touch-action:none` no corpo); quem precisa do gesto só para si é o desenho.
- Conteúdo em 320 px de largura sem rolar para os dois lados (1.4.10, AA). O desenho é exceção, por ser jogo; os botões e os textos, não.
- Espaçamento de texto aumentado (1.4.12, AA) sem cortar palavras.

## Teclado e leitor de tela

O desenho à mão livre depende do caminho do dedo e fica fora da exigência de teclado (2.1.1, A). Todo o resto entra.

- Tab passa por todos os botões na ordem da tela, e o foco aparece em todos (2.4.7, AA). O contorno é escuro: em botão escuro ele some, então confira cada cor de botão.
- Ao trocar de tela, o foco vai para a tela nova, não some (2.4.3, A).
- Botão diz o que é e em que estado está (4.1.2, A): material escolhido, quanto resta, material esgotado, fase resolvida.
- Aviso chega sem precisar de foco (4.1.3, AA): dica, vitória, derrota e recorde.
- O `#tela` tem nome que combina com a tela, e a fase tem título.

## Som

O jogo não tem som. Se um dia tiver: nada toca sozinho sem botão de parar (1.4.2, A), e nenhuma pista vem só pelo som.

## Ferramenta

O `axe-core` roda em todo PR (`testes/navegador/`), mas não vê o que está dentro do desenho, nem cor sem texto, nem ordem de foco. Ele não apontar nada não quer dizer que está bom.
