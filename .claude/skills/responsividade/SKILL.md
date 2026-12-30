---
name: responsividade
description: Roteiro de responsividade do jogo Elementos, com os tamanhos a testar, celular em pé e deitado, girar no meio da partida, entalhe, barra do navegador e tamanho do desenho. Use ao mudar layout, criar tela ou capítulo, ou investigar defeito de tela.
---

# Responsividade do Elementos

A tela é uma coluna: cabeçalho, objetivo, `#palco` (o desenho, que fica com a sobra de altura) e `#paleta`. O desenho tem 176 células de largura e no mínimo 200 de altura, e a função `mede()` o encaixa no palco. Quando falta altura, é o desenho que encolhe, e é aí que o jogo quebra. O início também conta: cada capítulo é um cartão a mais, e cartão demais já deixou o palco sem altura e a página sem abrir.

## Tamanhos

Em px de CSS, já sem as barras do navegador. Estão em `TAMANHOS`, em `testes/navegador/pagina.js`.

| Página | Por que está na lista |
| --- | --- |
| 320 x 568 | Celular pequeno. Também é um celular grande com "tamanho da tela" ampliado nas configurações do Android, caso real deste jogo |
| 360 x 640 e 412 x 780 | Celulares comuns em pé, com a barra do endereço à mostra |
| 568 x 256 | Celular pequeno deitado. 256 é também a altura de referência da WCAG 1.4.10 |
| 740 x 300 | Celular comum deitado, com a barra do endereço |
| 616 x 226 | Deitado dentro de outro aplicativo, com duas barras. É o tamanho do primeiro defeito relatado |
| 768 x 954 e 1024 x 698 | Tablet nas duas posições |
| 1366 x 650 e 1920 x 950 | Computador |

## O que conferir

1. **O desenho cabe e é jogável.** Aparece inteiro (`desenho.visivel` 1), sem esticar (`esticada` perto de 1), e a moldura tracejada, onde o dedo alcança, aparece toda. A célula mede pelo menos 1 px; a referência é 1,8 no celular em pé. Um dedo cobre uns 44 px: abaixo de 1 px por célula, ele tapa um quarto da largura da fase.
2. **Nada fica fora do alcance.** Todo botão tem `alcanca` verdadeiro, inclusive "Próxima fase" e "Recomeçar" nos cartões do fim, que moram dentro do palco e somem quando ele é baixo. Rolar só na vertical, e só no início e na tela do capítulo.
3. **Girar no meio.** Comece uma fase, desenhe, gire, continue, gire de volta. O desenho, o material gasto e o tempo continuam, e `mede()` roda: o tamanho do `#tela` tem que combinar com o do `#palco`. Repita na caixa livre, onde o que está no alto da cena não pode sumir. Abra também uma fase já deitado.
4. **Pedir para girar é o último recurso.** Prender o jogo a uma posição contraria a WCAG 1.3.4 (AA). Deitado, os botões ficam ao lado do desenho, e o aviso de virar só aparece quando nem assim o dedo acerta (`MENOR`, em `mede()`). Confira que ele não aparece nos tamanhos da tabela, cobre a tela toda e some ao girar.
5. **Entalhe e barras.** Sem `viewport-fit=cover`, o navegador já desvia do entalhe. Quem ligar essa opção precisa pôr `env(safe-area-inset-*)` nos quatro lados. A altura muda quando a barra do endereço aparece e some: a fase não pode pular nem recomeçar.
6. **Texto comprido.** O maior objetivo e a maior dica, em 320 px, sem cobrir a moldura nem empurrar o desenho.
7. **Listas que crescem.** Início com mais um capítulo, tela de capítulo com mais ou menos fases que as outras, e qualquer lista de fichas: tudo se alcança rolando, e dá para perceber que há mais embaixo.
8. **Tela larga.** No computador o desenho cresce até a altura e fica no meio. Os botões ficam perto dele.

Capítulo com mais materiais na paleta: confira a fase de paleta mais cheia em 320 px e deitada.
