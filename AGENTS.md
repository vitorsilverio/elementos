# Elementos: guia para quem mexe no código

Escreva em português: código, comentários, commits e PRs.

## O jogo

- **Capítulos por mecânica.** Cada capítulo explora um elemento, e cada fase é um problema a resolver com ele. O jogo não tem um objetivo único.
- **Transformação escondida.** Todo capítulo esconde um material que vira outro, e esse outro vira ferramenta, sem ninguém explicar antes. No capítulo do fogo, a areia vira vidro, e o vidro vira lupa.
- **Causa e efeito se veem.** Se é preciso explicar por que algo aconteceu, o desenho está errado.
- A fase ensina pela cena. O objetivo cabe numa frase curta, e a dica só aparece quando pedida.
- Capítulo que não existe aparece só como "em breve".

## Limites

- Sem custo, sem servidor, sem chave e sem dependência na página. Tudo cabe em `site/index.html`.
- Progresso e recordes passam só pelo objeto `placar`, para trocar o armazenamento num lugar só. O nome da fase é a chave do recorde: renomear uma fase apaga o recorde dela.
- Precisa ser fluido num celular comum. Nada de filtro ou mistura de camadas por CSS sobre a tela do jogo.

## Materiais

- **Vapor e nuvem:** o vapor é célula na simulação e névoa no desenho. Ao encontrar um teto, entra numa nuvem, que cresce, escurece e chove. Chove quando enche ou quando fica quieta por dois segundos e meio (`PARADA`). O movimento lateral é uma velocidade só, com inércia: dois empurrões independentes a fazem tremer nos cantos. Nas fases nenhuma água se perde; na caixa livre metade evapora, para um curto poder secar.
- **Fio:** linha de duas células que segue o dedo com uma folga, para tremor não engrossar. Encostou, conduz; com vão visível, não conduz.

## Fases

- Ficam em `FASES`. As medidas contam a partir do chão, numa área de 200 células de altura; acima disso é rocha.
- `zona` é a moldura onde o dedo alcança, e `cota` é o material disponível.
- Fase nova ou alterada precisa de uma solução em `testes/solucoes.js` e dos atalhos em `testes/atalhos.test.js`.
- A simulação sorteia: confira com várias sementes.

## Mudanças

- PRs sempre com base em `main`, sem empilhar. O merge é do dono do repositório.
- Merge no `main` publica o site.
- Antes de mudar `.github/dependabot.yml`, valide contra o esquema do GitHub.
