---
name: revisao-de-tela
description: Como fotografar, medir e relatar as telas do jogo Elementos. Base comum das revisões de responsividade, acessibilidade e experiência de jogo.
---

# Revisão de tela do Elementos

Revisar é olhar e relatar. Não altere `site/index.html` nem abra PR com correções: a lista vai para quem cuida do jogo.

## Fotografar e medir

```sh
npm ci
node ferramentas/revisao.mjs /tmp/revisao                       # todas as telas em todos os tamanhos, uns dois minutos
node ferramentas/revisao.mjs /tmp/revisao deitado "fase agua"   # só um tamanho, só algumas telas
SITE=/caminho/index.html node ferramentas/revisao.mjs /tmp/outra
npm run test:tela                                               # as verificações que rodam em todo PR
```

O roteiro usa o Chrome já instalado. Sem navegador na máquina, rode o fluxo **Revisão de tela** na aba Actions do GitHub, no ramo a revisar, e baixe as imagens. Para testar algo que o roteiro não cobre (girar no meio, teclado, daltonismo), escreva um script à parte com as funções de `testes/navegador/pagina.js`.

Os capítulos e as fases vêm da própria página, com o número de fases que cada um tiver, então capítulo novo entra sozinho. Tela nova (menu, painel, aviso) precisa de uma linha em `telas()`, no mesmo arquivo.

Abra as imagens. `medidas.json` acha o que está cortado, coberto ou pequeno; se está confuso, feio ou ilegível, só olhando. O que você não viu num navegador de verdade, diga que não viu.

## Todas as telas

Início, tela de cada capítulo, cada fase, caixa livre, dica aberta, vitória e derrota. Vitória e derrota são cartões por cima da fase: confira se os botões deles aparecem e respondem.

## Relatar

Cada defeito tem: tela, tamanho da página, como reproduzir, o que acontece, imagem, e sugestão curta. Agrupe o que tem a mesma causa num defeito só, e procure a causa em `site/index.html`.

1. **Impede de jogar:** alguém não consegue começar, terminar ou sair de uma fase.
2. **Atrapalha:** dá para jogar, mas com erro, informação perdida ou esforço grande.
3. **Melhoria:** funciona, e ficaria melhor.

Cite o critério da WCAG só quando ele se aplica de verdade, com o nível. Diga também o que foi conferido e está bom, para ninguém refazer.

**Transformação escondida:** todo capítulo tem um material que vira outro, e o dono do jogo quer descobri-lo jogando (AGENTS.md). Se um defeito encostar nisso, relate só que ele existe e deixe o detalhe num arquivo separado, para quem mexe no código. Vale para o texto, o nome dos arquivos e as imagens.
