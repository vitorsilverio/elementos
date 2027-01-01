![Elementos](docs/logo.png)

# Elementos

Um jogo de quebra-cabeça em que areia, água, fogo, planta, eletricidade, vento, luz, metal, lava e terra reagem entre si. Você desenha com o dedo, e cada material se comporta do seu jeito.

**Jogar:** https://elementos.vitorsilverio.dev

## Capítulos

Cada capítulo explora um elemento, e cada fase é um problema para resolver com ele, usando pouco material.

1. **Água:** fases para conduzir, juntar e transformar a água. Também ensinam a jogar.
2. **Planta:** fases para plantar, guiar o caule pela luz, podar e fazer florescer.
3. **Fogo:** fases sobre o que o fogo faz com os outros materiais e sobre como criá-lo sem ter fogo.
4. **Eletricidade:** fases para levar a corrente aonde ela precisa chegar, e descobrir o que ela faz pelo caminho.
5. **Vento:** fases para desviar, dividir e aproveitar o vento, e ver o que ele carrega.
6. **Luz:** fases para desviar, dividir e colorir fachos com espelho, vitral e prisma.
7. **Metal:** fases para entalhar um molde, enchê-lo de metal derretido e fazer a peça que o problema pede.
8. **Lava:** fases para esfriar a lava com o dedo e fazer dela chão, barragem, pedregulho e o que mais o problema pedir.
9. **Terra:** fases para cavar túneis, escorar o teto, empilhar e escolher o que desaba.

Depois vêm os desafios, que misturam os elementos:

10. **Força:** uma força vira outra, e cada máquina passa a vez para a seguinte.
11. **Duplas:** dois elementos que ainda não tinham se encontrado, e o que sai do encontro.
12. **Reação em cadeia:** montar tudo antes, soltar uma vez e ver uma coisa empurrar a outra até o fim.
13. **Quase nada:** cavernas grandes e um punhado de material. Vale o lugar certo, e o que se apaga volta para a mão.
14. **Grande final:** três elementos na primeira fase, mais um a cada fase, até que todos reajam juntos.

O que cada capítulo apresenta está em [`ELEMENTOS.md`](ELEMENTOS.md), sem estragar as surpresas.

O jogo está em português e em inglês. Ele abre no idioma do aparelho, e dá para trocar em Opções.

O **modo livre** deixa todos os materiais à mão, sem objetivo. O que você cria vai inteiro num link, e quase sempre também num QR code, para mandar a quem quiser.

## Como funciona

Tudo está em [`site/index.html`](site/index.html): uma página só, sem dependências, sem servidor e sem etapa de build. Só as gravações ficam ao lado, em [`site/sons/`](site/sons), e nada delas baixa antes do primeiro toque.

O jogo pode ser instalado no celular ou no computador pelo menu do navegador, e depois abre em tela cheia, também sem internet. Cada som fica guardado depois que toca uma vez.

- Os materiais vivem numa grade de 176 colunas, atualizada 60 vezes por segundo.
- O circuito é calculado de verdade, por análise nodal, com série, paralelo e a resistência interna da pilha.
- O progresso e os recordes ficam no aparelho de quem joga.

## Desenvolvimento

Abra `site/index.html` no navegador. Para os testes, é preciso o Node 22 ou mais novo:

```sh
npm ci
npm test
npm run test:tela   # precisa do Google Chrome instalado
```

Os testes jogam as fases num DOM simulado: conferem que cada uma tem solução, que nenhuma se resolve sozinha e que os atalhos óbvios não funcionam. `testes/solucoes.js` contém as respostas. Os de tela abrem o jogo no Chrome em onze tamanhos e conferem se tudo aparece, dá para tocar e sobrevive ao giro do celular.

Cada merge no `main` publica o site no GitHub Pages.

## Licença

[PolyForm Noncommercial 1.0.0](LICENSE): você pode ver, jogar, modificar e compartilhar o código sem fins comerciais. Uso comercial só com autorização do autor.

A fonte [Comic Neue](https://github.com/crozynski/comicneue), embutida na página, é de Craig Rozynski e Hrant Papazian e tem licença própria: [SIL Open Font License 1.1](licencas/ComicNeue-OFL.txt).

A licença do código não vale para as músicas e os sons gravados. Cada um tem a sua, livre, em [`site/sons/CREDITOS.md`](site/sons/CREDITOS.md) e na tela de créditos do jogo.
