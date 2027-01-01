# Elementos: guia para quem mexe no código

Escreva em português: código, comentários, commits e PRs.

## O jogo

- **Capítulos por mecânica.** Cada capítulo explora um elemento, e cada fase é um problema a resolver com ele. O jogo não tem um objetivo único.
- **Transformação escondida.** Todo capítulo esconde um material que vira outro, e esse outro vira ferramenta, sem ninguém explicar antes. No capítulo do Fogo, a areia vira vidro, e o vidro vira lupa. No da Água, a água vira gelo, que tapa furo e parte rocha trincada. No da Planta, a seiva do tronco cortado vira borracha, que tapa furo e encapa fio. No do Vento, o mar que seca deixa sal, que derrete gelo. No da Luz, o pó de concha que passa num facho guarda a luz e a leva aonde facho nenhum chega. No do Metal, o metal quente que a água esfria de repente vira aço, que parte rocha rachada. No da Lava, a lava que encontra muita água incha de bolhas e vira pedra-pomes, que boia, carrega e tapa furo na linha da água. No da Terra, a terra que o fogo coze vira tijolo, que não cai do teto nem amolece na água. No da Força, a palha coberta de lava vira carvão, e o carvão preso na pedra que esfria vira diamante, que espalha a luz. Não conte isso no README, em PR nem em texto do jogo antes da fase.
- **Causa e efeito se veem.** Se é preciso explicar por que algo aconteceu, o desenho está errado.
- **Capítulo do tamanho que precisar.** Cada capítulo tem as fases necessárias para apresentar, praticar e combinar os seus elementos. Não há número fixo, e não se enche com fase repetida.
- **Use à vontade e anote para apresentar depois.** Todo material, ferramenta, componente e efeito está em `catalogo/elementos.json`, com o capítulo a que pertence e a fase que o apresenta: uma fase simples, em que ele é o centro. Usar antes da hora é permitido. `npm run catalogo` joga as fases e escreve `ELEMENTOS.md`, com a lista "Falta apresentar"; a mesma lista sai no resumo dos testes de cada PR e não reprova nada. Elemento novo entra no catálogo no mesmo PR. O que envolve transformação escondida leva o nome "Surpresa", e o detalhe fica em `catalogo/surpresas.json`.
- A fase ensina pela cena. O objetivo cabe numa frase curta, e a dica só aparece quando pedida.
- **Tela inicial folgada.** Mostra Iniciar ou Continuar e, em `#portas`, um botão para cada outra tela: Ver capítulos, Modo livre. Porta só entra quando abre algo. Os cartões dos capítulos ficam na tela deles, e fases e recordes na tela de cada capítulo. A cena do início aparece sempre inteira: tem `CENA` linhas, e peça nova não passa disso. O movimento dos cartões (`VISTAS`) é um desenho à parte, doze vezes por segundo; capítulo novo precisa do seu.
- **Logo:** desenhado pela página, uma letra por material (`LETRAS`, `VISTAS.logo`). Tudo nele é função do tempo, então nada se acumula. Não use vidro, lupa nem gelo: são as transformações escondidas. Mudou o logo, rode `node ferramentas/logo.mjs` para refazer a imagem do README.
- **Fonte:** Comic Neue Bold embutida, cortada ao latim ocidental (`ferramentas/fonte.sh`). Tem licença própria, em `licencas/`. Caractere novo fora da faixa precisa de um corte novo.
- **Celular deitado:** abaixo de 560 pontos de altura, botões e objetivo ficam à esquerda, materiais à direita e a cena no meio com a altura toda. A cena nunca é cortada: encolhe. Abaixo de `MENOR` pontos por célula o jogo pausa e pede para virar. Girar não recomeça nada (`testes/girar.test.js`).
- **Tela estreita é a principal:** celular com a tela ampliada fica com uns 319 pontos de largura, e é comum. Nada passa da borda de 312 a 412 pontos, nem com letra a 150%; o Chrome confere isso em todo PR. O que não cabe desce de linha. A página de teste não passa por essas verificações: rode-as antes de publicar nela.
- **Botões com ícone e nome:** `rotula` põe os dois. O desenho sai de `ICONES`, doze pontos por linha, e fica escondido do leitor de tela; o nome fica sempre à vista, em `rem`, com 12 px ou mais. Na barra o ícone vai em cima do nome. Dica é um balão, porque lâmpada aqui é material.
- **Leitor de tela e teclado:** trocar de tela põe o foco no título novo; `fala()` diz o fim da fase e o material que acabou; o botão do material diz quanto resta. Mudou um aviso na tela, diga também por ali.
- **Quadros por segundo:** abra com `?quadros` no endereço. Aparecem no lugar do objetivo.
- **Bestiário:** uma ficha por elemento dos capítulos que já existem. Os dados saem de `catalogo/*.json` e `npm run catalogo` os põe na página (`BESTIARIO`); não edite lá. Elemento fica conhecido no primeiro toque da fase que o mostra; surpresa, só quando a reação acontece. `reage('id')` marca a reação no ponto da simulação em que ela acontece e tem de ser barata. Não contam as cenas de enfeite; no modo livre, só depois de Limpar. Salvo por id em `placar.livro`: id não muda nunca. Falta de cor nunca é o único sinal: há também o rótulo.
- **Voltar do aparelho** sobe um nível: cada nível é uma entrada no histórico (`registra`), e passar de fase não empilha.

## Limites

- Sem custo, sem servidor, sem chave e sem dependência na página. Tudo cabe em `site/index.html`, menos as gravações, em `site/sons/`, e o que deixa instalar o jogo: `site/manifest.webmanifest`, `site/sw.js` e `site/icones/`, gravados por `node ferramentas/icones.mjs` a partir do ícone da página.
- **Sem internet** (`site/sw.js`): a rede vem sempre primeiro, e o guardado só vale quando ela falta ou não anda. Cada som é guardado depois que toca uma vez: nunca ponha `site/sons/` na lista `BASE`, que baixa sozinha. Se mudar o que é guardado, mude o número de `CAIXA`. O teste é `testes/navegador/instalar.test.js`.
- **Som** (`som`, `escuta`, `trilha`): nada baixa antes do primeiro toque, e o jogo é o mesmo sem som ou se um arquivo faltar. `escuta` só lê a cena. Todo som tem um desenho que diz o mesmo. Som novo precisa de uma linha em `site/sons/CREDITOS.md` e outra em `CREDITOS`, e a pessoa ouve antes de entrar. Fase que corre contra o relógio tem música agitada: `espera` ou `pressa: true`. Entre duas músicas o silêncio é de poucos segundos, e `som.vigia()` retoma a música que o aparelho pausou ou que travou.
- **Completou tudo:** a vitória que fecha a última fase sem recorde (`J.tudo`), seja qual for, dá os parabéns e avisa que vêm fases novas; a tela de capítulos repete o aviso enquanto não faltar nenhuma. O Apoie não entra nesse cartão.
- **Telas sem cena** estão em `SEM_CENA`. Opções abre Créditos, e os volumes ficam em `elementos:som`, fora do `placar`.
- Progresso e recordes passam só pelo objeto `placar`, para trocar o armazenamento num lugar só. O nome da fase é a chave do recorde: renomear uma fase apaga o recorde dela.
- Precisa ser fluido num celular comum. Nada de filtro ou mistura de camadas por CSS sobre a tela do jogo.
- **Telas de menu** têm um canto vivo da caverna no pé (`cenario`), que roda a simulação de verdade e reage ao toque (`cutuca`). Ele fica abaixo do conteúdo, nunca embaixo de um botão, e não leva a lugar nenhum. Com pouca altura, some.

## Pintura: o Lume

- `pinta()` desenha as células, e o `LUME` as ilumina na placa de vídeo, no `<canvas id="lume">` atrás da página. Só aparência: nada volta para a simulação, e `testes/lume.test.js` cobra que o jogo seja o mesmo com e sem ele.
- Sem WebGL, com `?simples` no endereço ou num aparelho que não acompanhe (`LUME.mede`), vale a pintura simples: as mesmas células direto no `#tela`. Toda mudança de desenho precisa ficar boa nas duas.
- **Dar cor a um material novo:** a cor vem de `LUT` (`def(MATERIAL, d => [r, g, b])`, com `d` de `dat`; o tamanho de `LUT` é o número de materiais), e detalhes de forma vão no laço de `pinta()`, como hoje. Depois ponha o material em `CLASSE`, dentro do `LUME`, com o número do que ele é para a luz: pedra, água, grão, planta, fogo, brasa, fosco, fumaça, claro, nascente, peça, metal, vidro, cristal. Fora da lista ele é fosco, e já aparece.
- **Desenho que não é célula** vai numa de três camadas, escolhida em `pinta()`: 0 são as células, 1 é o que fica por cima e recebe luz (folha, nuvem, pás), 2 é o que é luz ou aviso (faísca, sol, alvo). Use `cor`, `soma` e `mescla`, que valem em todas.
- **Luz:** `emite()` antes de `espalha()` ilumina e também conta para a planta, que cresce para a luz. Luz que é só enfeite vai em `luzes()`, no `LUME`, e não mexe no jogo.
- O alvo da fase é linha cheia com setas, e fica verde; até onde o dedo alcança são só quatro cantos.
- **O outro visual:** `catalogo/surpresas.json` diz qual é e como se acha. É só pintura também: `CORDEL_` é o programa da placa de vídeo, `xilo()` é a versão sem ela, `logoCordel` desenha as mesmas `LETRAS`, e o CSS troca as cores em `[data-cordel]`. Material novo sai certo pela `CLASSE` e pela `LUT`; capítulo novo precisa da cor do papel em `PAPEL`. Título, descrição de PR e texto do jogo não contam que ele existe antes de a pessoa achar.
- **Nomes para quem joga:** Clássico e Cartoon. Lume e Cordel são nomes do código, e `testes/visual.test.js` procura os dois em tudo o que se lê ou se ouve no jogo.
- **Todo toque responde:** ferramenta nova que não age fora da moldura marca `J.fora`, que acende os cantos e pede o som `nao`. `testes/som-fora.test.js` percorre todas, com material e sem.
- **A prateleira dos créditos (`OBJETOS`):** todos os objetos têm o mesmo brilho, nome neutro e reação própria, e nenhum tem estado que outro não tenha. O laço só existe enquanto algo se mexe.
- **As imagens dos capítulos (`VIVAS`):** reagem ao clique, nunca ao começo do toque, para não prender a rolagem. Capítulo novo sem entrada cai em `GERAL`. A reação é desenhada por cima de `VISTAS`, no mesmo quadro, e não pode adiantar a transformação escondida do capítulo.
- **Conquistas:** as comuns saem do que já está guardado (um capítulo completo, todas as fases e as `ESPECIAIS`) e têm nome desde o começo. Segredo não achado é uma interrogação com um enigma (`ENIGMAS`): ele diz onde olhar e dá a ideia, sem nome nem resposta, e tem de bastar para quem nunca viu o segredo. Depois de achado, o enigma continua no cartão, com o nome e onde estava. Surpresa nova dos menus entra em `SEGREDOS` e em `ENIGMAS` com o mesmo id de `catalogo/surpresas.json` e chama `achou(id, espera)`, que avisa só depois que ela acaba. Conquista ganha não se perde: com fase nova, continua lá e diz quantas faltam. "Todas as fases" usa `completou()`, o mesmo texto dos parabéns.
- **As surpresas dos menus** são só enfeite: nada delas recebe toque, mexe na cena ou desenha com a tela parada, e com menos movimento viram imagem parada. O bloco delas fica depois de `poeVisual`, e `testes/surpresas.test.js` cobra isso.

## Materiais

- **Vapor e nuvem:** o vapor é célula na simulação e névoa no desenho. Ao encontrar um teto, entra numa nuvem, que cresce, escurece e chove. Chove quando enche ou quando fica quieta por dois segundos e meio (`PARADA`). O movimento lateral é uma velocidade só, com inércia: dois empurrões independentes a fazem tremer nos cantos. Nas fases nenhuma água se perde; no modo livre metade evapora, para um curto poder secar.
- **Areia e entulho na água:** o grão toma o lugar da água, e a água deslocada vai para o ponto mais baixo da superfície em volta (`desloca`). Trocar os dois de lugar ergue uma coluna embaixo do jorro.
- **Ondas:** só no desenho. Cada trecho de superfície é uma mola ligada às vizinhas, e quem cai na água chama `empurra`. Não sorteiam nem mexem em `mat`: com ou sem elas, o jogo é o mesmo. Com movimento reduzido, não aparecem.
- **Gelo:** a pedra fria congela a água que encosta nela, e o frio (`dat`) passa de célula em célula até acabar (`ALCANCE`, `FRIO`). O gelo continua sem a pedra. Se congela encostado em rocha trincada, espreme; com `FORCA` células espremidas, a rocha inteira se parte. Fogo, vapor e pedra em brasa derretem.
- **Cipó e planta:** o material `PLANTA` no código é o cipó: a pessoa desenha como uma corda, ele bebe onde encosta na água, cresce e queima. É apresentado no capítulo da Planta e usado no Fogo e no modo livre. As folhinhas (`folhinhas`) são só desenho. A planta de verdade só existe no capítulo dela: é uma árvore de ramos (`plantas`), e só o caule (`CAULE`) ocupa célula. Folha, galho, flor e borboleta são desenho.
- **Crescimento:** uma célula por gota bebida, no máximo quinze por segundo. A ponta vira para a luz mais perto que enxerga em linha reta (`luzes`: janelas de sol em `sois` e lâmpada acesa) e floresce depois de um tempo nela. Quem sustenta mais ramo engrossa mais (`grossura`); acima de `LENHO` vira tronco. Ponta verde cortada vira duas; tronco cortado só solta `SEIVA`, que gruda, endurece e vira `BORRACHA`.
- **Tronco não é terra:** material parecido se distingue pelo desenho, não só pela cor. Tronco tem veios ao longo do caule, luz em cima e sombra embaixo; terra é granulada e mais escura. O verde vira casca aos poucos, de baixo para cima: a idade e o lado do eixo vão em `vel`, que o caule não usa para mais nada.
- **Semente:** cai, rola em rampa, boia em água funda e brota na terra. Flor bem regada solta uma. A fonte embaixo da jardineira é `NASCENTE` com `dat` 5: não pinga, só a raiz alcança.
- **Nos capítulos da Água e da Planta** (`limo`): rocha molhada cria musgo, e parede de água se espalha mais depressa. Os outros capítulos ficam como estavam.
- **Vento:** cada respiradouro solta raias, uma por célula da boca (`raia`). Elas andam reto, e cada uma sabe quantas vizinhas tem de cada lado: chega à rampa e vira a essa distância dela, e por isso o feixe dobra inteiro. Parede de frente divide ao meio; quina conta as vizinhas a partir dela. `longe` e `quem` guardam o sólido mais próximo de cada célula e só são refeitos quando algo sólido muda. O vento de cada célula fica em `ax` e `ay`; quem é leve lê dali (`leva`, `passoP`, `plana`, nuvens), e `roca` é o que ele faz na superfície em que raspa. Bocas diferentes se somam. Sem respiradouro nem sopro, nada disso roda.
- **Pluma:** cai devagar, vai com qualquer vento e só brota na terra e no ar parado. O dente-de-leão solta outra sempre: pluma perdida não é derrota.
- **Soprar:** o vento sai de trás do dedo, para levar também a pluma por cima da qual ele passa.
- **Água do mar:** é `AGUA` com o bit 2 de `dat`. Quem cria ou move água preserva esse bit. A flor não a bebe, e só o vento a seca.
- **No capítulo do Vento** a ferramenta Apagar tira também a parede da pessoa (`ordem`) e devolve o material. Com ela na mão, a fase não acaba por falta de material.
- **Facho de luz:** cada fresta (`facho`) solta raios paralelos, refeitos a cada dois passos por `raioDeLuz`. A cor é uma soma: 1 vermelho, 2 verde, 4 azul, 7 branco. O desenho (`pintaLuz`) sai de `luzM`, uma vez por célula. Cada cor tem 1, 2 ou 3 riscos, no facho, no vitral e no vaso: ninguém precisa distinguir a cor.
- **Espelho:** é um segmento em `espelhos`; as células de `ESPELHO` só seguram o que cai. O dedo estica, a luz responde na hora, a ponta gira e o meio muda de lugar. `mira` ajeita o espelho que quase aponta para uma flor, até cinco graus. Material volta inteiro, então a fase não acaba, a não ser onde se despeja algo.
- **Quem muda o facho:** `VIDRO` com cor em `vel` é vitral, a peça `PRISMA` separa o branco, e água parada devolve o que chega inclinado (`tona` tira a média das ondas).
- **Flor de luz (`corolas`):** o girassol quer as três cores, em um facho ou em vários; a tulipa quer só a dela. Não são células: nada bate nelas.
- **Pó de concha (`CONCHA`):** em `dat`, os 3 bits de baixo são a cor guardada e os 5 de cima, quanta. Apaga em uns 45 segundos. É leve: o vento o leva e nem desvia nele. Luz de outra cor gasta a guardada e toma o lugar dela, a luz atravessa um monte pequeno, e só o pó à vista ilumina a flor. O escoamento segue uma rampa de 45 graus até um poço, com menos de um grão por passo: mais que isso, ou um patamar no caminho, entope a fase.
- **Fase calma não tem pressa:** `testes/luz-demora.test.js` espera até um minuto, erra antes e só então joga a solução.
- **Molde (`MOLDE`):** areia socada. Cada bloco fica em `formas`: a peça que esfriou dentro dele o racha e desfaz, e ele se refaz quando o lugar fica vazio. A moldura do dedo entra três células no molde (`zona`), para o entalhe nunca vazar por baixo nem pelos lados, e metal só se despeja em molde inteiro.
- **Metal derretido (`FUNDIDO`):** em `dat`, o calor. Corre como água; `funde` junta cada poça, iguala o calor dela, nivela os vasos que se comunicam (`nivela`) e, no ponto, chama `endurece`. Pingo com menos de `MIUDO` células some e volta para o material. Encostado em metal frio, os dois viram uma peça só; se um deles é do cenário (`viga`), a peça fica presa.
- **Peça de metal (`pecas`):** corpo rígido, com posição, ângulo e velocidades. As células são só o carimbo dela, refeito por `imprime`; `corpo` diz de que peça é cada célula. Nunca mude `mat` de uma célula com `corpo`: use `tiraPeca` ou `forja`. O que ela tira do lugar passa para trás dela ou sobe ao lado, sem se perder. Parada, dorme, e `assinatura` a acorda quando algo muda em volta.
- **O que a peça faz sai da física**, e não da fase: rola, tomba, faz ponte, pendura e boia (`boia` conta por coluna a água que ela e o ar dentro dela tiraram do lugar). O calor (`q`) anda por dentro, na forma dela, e conduz corrente como fio.
- **Metal e água:** molhado enquanto brilha, o metal vira `ACO` (`tempera`); depois de frio, não. Nas fases com água na mão ele esfria mais devagar (`demora`), para dar tempo de trocar de ferramenta.
- **Prato (`pratos`):** desce com o peso e ergue a porta na mesma medida. Peso que falta também o faz descer um pouco, e a porta tem 8 células enterradas para não vazar antes da hora.
- **No capítulo do Metal**, Apagar em cima da peça a devolve de onde estiver, também fora da moldura; no entalhe, tapa. Nada acaba por falta de material.
- **Lava (`LAVA`):** nunca para de sair nem esfria sozinha, e por isso a cena espera a pessoa. `goteira` é a fenda que pinga; `veio`, a que enche de baixo para cima (`brota`), por vasos que se comunicam. Uma ocupa no máximo `CHEIA_L` da cena. Quase toda fase tem um `ralo` no fundo.
- **Como a lava escorre (`correL`):** igual para os dois lados. `passo` varre cada linha num sentido, que se alterna por `(tk+y)&1`; quem anda "dia sim, dia não" não pode usar essa mesma conta, ou só anda para um lado (`testes/lava-liquida.test.js`). O peso do monte sai pela beirada (`empurra_`) e a de cima procura o degrau (`desce_`): `DECLIVE` diz quanto ela aguenta empilhada. Mudou a lava, rode `testes/lava-parado.test.js`: mais fluida, ela pode vencer fase sozinha.
- **Esfriar (`congela`):** o dedo deixa um risco de frio (`geada`), que espera a lava por `DURA` passos: não é preciso acompanhar o ritmo dela. Parado, o frio cresce em volta do dedo e não deixa risco. A lava entra primeiro no vão ao lado da pedra já feita, para a pedra sair maciça. Só gasta material o que endurece.
- **Pedra de lava (`BASALTO`):** encostada em algo firme, é chão. No ar, cai inteira quando o dedo solta (`desprende`, `forja` com `pedra`). Em cima de lava funda, boia como crosta. Tampa sem outra saída acumula pressão, fica em brasa e voa (`estoura`): sempre a de cima, e não a pedra solta que caiu dentro do cano.
- **Lava e água (`encontro`):** quem está em maior número vence. Pouca água ferve; muita transforma a lava (`POMES`). `ferve` na fase desliga a transformação, para ela não aparecer antes da hora; `mar` é um nível só, dos dois lados do que sair da água: repõe o que ferveu e escoa o que a lava empurrou; `balsa` é a espessura do que boia.
- **No capítulo da Lava**, Apagar tira a pedra e devolve o material, e nada acaba por falta dele.
- **Terra com peso (`terreno`, só no capítulo da Terra ou na fase com `solo:1`):** cada célula de `TERRA` guarda em `apoio` a que distância está do que a segura. Para o lado, cada passo custa um, e mais quando pesa coisa em cima (`PESO`); para cima, alivia um, e por isso um arco de 45 graus se aguenta. Rocha ao lado também segura. Passou de `ALCE`, racha à vista por `AVISO` avaliações (8 segundos) e só então vira `SOLTA`, que cai e se amontoa. Túnel de até umas 30 células fica de pé sozinho. A espera só encurta debaixo de uma pedra (`sobPedra`), no torrão que ficou sem ligação nenhuma e em volta do que já está caindo (`ruina`). Terra pendurada em terra firme fica com ela: sem isso, a camada fina do teto caía logo atrás do dedo. Terra nenhuma some ao cair. Nos outros capítulos a terra segue parada, como sempre foi.
- **Tatu e teto rachado (`andaT`):** racha na frente é susto e meia-volta. Racha entre ele e a boca do túnel por onde entrou (`rachaAtras`) o faz correr para fora: sem isso, quem cava um palmo por vez passa com ele antes de o teto cair, e a escora não faz falta (`testes/terra-aos-poucos.test.js`). Na Arco, o próprio desabamento abre um arco, e por isso derrubar o teto inteiro perde.
- **Cavar na Terra:** o dedo é mais largo (`PA`), e o torrão que sobra sozinho perto dele sai de graça (`varre`), para ninguém precisar raspar o chão.
- **Escora (`escoras`):** a pessoa toca no vão, e ela se ajusta a chão e teto (`cabeE`), mesmo com o toque impreciso. Tocar nela de novo a devolve. O que ela segurava cai depois.
- **Lama (`LAMA`):** a água encharca a terra (`encharca` passa pela lama e segue molhando a de trás), e lama escorre e não segura. **Fogo na terra (`coze`, `assa`):** só teto e chão, nunca a parede da frente, para o dedo seguir cavando.
- **Matacão (`rocha`):** peça redonda de `ROCHA`, e o choque dela parte rocha rachada acima de `FORTE`. Encosta num ponto só e enxerga o chão de mais longe (`normal`), para rolar em ladeira suave sem se prender nos degraus de uma célula.
- **Tatu-bola (`tatus`, `andaT`):** dorme até o primeiro toque, anda, sobe ladeira e degrau, passa na frente da escora, vira na parede e na beira de buraco fundo (`FUNDO_T`). Não entra debaixo de teto rachado (`teme`): espera a escora, ou o teto cair. Soterrado, abre caminho até o vão mais perto: a fase nunca fecha por isso. Fase dele ganha com `emCasa`.
- **Desafios:** os últimos capítulos formam uma série (Força, Duplas, Reação em cadeia, Quase nada e Grande final), com `desafio: true` em `CAPITULOS`. Os de elemento apresentam; estes é que são difíceis, de pensar, nunca de pressa nem de pontaria. Neles valem as regras de todos os capítulos: `nos('agua', 'vento')` diz se o capítulo é um desses ou um desafio. Regra de capítulo nova usa `nos`, para chegar aqui também.
- **Máquinas que passam a força adiante** (peças de 6 a 9, sempre presas): a roda (`GERADOR`) vira água, vapor ou vento em corrente, e o lado do giro decide os polos; o painel (`PAINEL`) vira luz em corrente; o holofote e o ventilador viram corrente em facho e em vento. `converte` faz a conta e `pintaMaquina` desenha. Fonte parada quase não conduz, e a água não vaza corrente nos terminais delas. `ventila(...).vira = -1` troca os polos no cenário.
- **Encontros das Duplas** (só onde `nos()` vale): a planta segue o facho (`noFacho`, `rumoDaLuz`) e floresce acima de `sobe`; chuva e gota no facho abrem o arco-íris (`arcoIris`, com os ângulos em `ARCO`); o facho derrete gelo e só atravessa gelo fino; o sino parte vidro perto dele (`parteVidro`); o vento endurece a lava rasa (`ventoNaLava`); a lava derrete pó de ferro, e o metal se espalha no fundo dela; `salmoura` na fase faz o sal correr na água, que conduz mais (`salgada`); o ímã puxa peça e o vento empurra a que boia (`forasteiras`: conta o lado mais forte, senão o vento que gira dentro do casco se anula). Peças soltas do cenário: `barra` e `casco` (com mastro).
- **Espelho nos desafios:** quando não há alvo por perto, `mira` endireita o que está quase reto.
- **Reação em cadeia (`parte`):** fase com `parte()` ganha o botão Soltar. Antes dele a cena está viva, mas o primeiro empurrão espera (`ensaio()`): nada vence, o holofote mostra fraquinho por onde a luz vai passar, a pedra (`presa`) fica no calço e o tatu dorme. Soltar chama `parte` e tranca o dedo. De novo remonta a cena e devolve o que a pessoa montou (parede, fio, cipó, espelho, túnel e escora): ferramenta nova nesse capítulo precisa entrar em `soltaTudo`. A areia amontoada também pesa no prato. Nas soluções, `cadeiaDe` tenta de novo como a pessoa faria.
- **Quase nada (id `quase`):** o material dá para um serviço só, e a fase é achar qual. Duas ideias se revezam: o lugar certo e usar o mesmo material duas vezes. `risco` desenha uma parede do cenário que Apagar tira e devolve à mão (Mãos vazias começa com `J.cota` em zero). A cota é a trava dos atalhos: mexeu nela, rode `quase-atalhos`. Pavio que segura água leva uma fileira de pó de ferro em cima, porque palha molhada não queima. `doAlto` deixa o tatu escorregar do caule para a toca.
- **Grande final (id `grande`):** cada fase tem um elemento a mais, do Trio (três) ao Tudo reage (os nove), e o nome diz quantos. A última tem `fecho`, com as faixas que florescem, e o `espetaculo` antes do cartão. O nome do capítulo também escolhe a música dele em `TRILHA`. Água que gira roda até o fim da fase vem de uma `mina` tampada: quem demora não perde nada. A tampa que o fogo abre é cipó com uma fileira de pó de ferro em cima. Gelo não serve, porque congela de novo a água que passa, nem palha perto de lava, que vira carvão e não abre. Barragem de lava precisa de rocha até o teto, senão a lava se amontoa e passa por cima.
- **Moldura de uma ferramenta só (`zonaDe`):** vale também para esticar o espelho (`zonas(F_ESPELHO)`).
- **Quem pensa no meio (`comPausa`):** a solução para 15 segundos entre um passo e outro. Fase com bicho ou peça que anda precisa de um lugar em que ela espere sem voltar.
- **O fio do cenário** no fundo da caverna tapa o `ralo`. Fosso em que cai água precisa de `bueiro: [x0, h0, x1, h1]`, um ralo que não fica no chão; senão ele enche, e a fase pode vencer sozinha. `fosso` desfaz a peça que parou lá dentro, e `lago` repõe a água de um lago.
- **Ninho (`ninho`):** palha que a lava cobre vira `CARVAO`, sem chama (`carvoa`). Carvão com pedra de lava em volta é apertado (`aperta_`) e vira a surpresa (`lapida`): peça redonda, de metal na física, que espalha por todos os lados as cores da luz que recebe (`espalhaLuz`). Parada fora do `berco`, some, e o ninho recomeça sozinho.
- **Mira:** `mira` ajeita o espelho também para o painel e para os pontos de `mira: [[x, h]]` da fase.
- **Listas por material** têm `MATS` posições (`QUIETO`, `FECHA`, `DURO`, `LUT` e as duas de `escuta`). Material novo só precisa de um código menor que isso.
- **Só no capítulo da Eletricidade:** a ponta solta do fio pisca (`pontas`), o motor arremessa para o lado em que gira, e a ferramenta Apagar tira só o fio da pessoa e devolve o material (`desfaz`, fora do gasto e da barra). O fio desenhado tem verniz: o pó de ferro não encosta nele.
- **Pó de ferro (`LIMALHA`) e prego (`PREGO`):** o pó cai como areia e conduz como fio. O fio passa por cima do prego. Com `VOLTAS` voltas e corrente no fio, o prego puxa o pó (`imas`, `magnetiza`, `puxao`); com menos, o pó só se arrepia.
- **Enrolar o fio:** quase todo mundo desenha uma serrinha torta por cima do prego. Cada vez que o dedo troca de lado (`volteia`), o fio se arruma numa volta justa (`enrola`), e o que sobrou do traço some e volta para o material. O caminho contado é o do dedo, não o da linha, que vem atrás e corta a ponta dos dentes. Por dentro as voltas são uma peça só: não há curto nem fio partido. Falta de corrente e falta de voltas têm sinais diferentes: piscam as pontas soltas, ou pisca o lugar das voltas. O gesto desenhado (`gesto`) só aparece para quem já tentou várias vezes. `testes/ima.test.js` cobra a serrinha larga, média, apertada e baixa.
- **Fio:** linha de duas células que segue o dedo com uma folga, para tremor não engrossar. Encostou, conduz; com vão visível, não conduz. O dedo cobre a ponta: ao começar e ao soltar, a linha gruda no terminal ou na ponta solta a até 12 células, e em outro fio a até 7 (`ima`). Se o dedo passa da moldura, o fio corre pela borda em vez de se partir (`naBorda`). `testes/dedo.js` imita um dedo de verdade.

## Modo livre e compartilhar

- **No modo livre `J` é null.** Tudo o que não é célula solta nem peça elétrica é um objeto de `OBJ` (flor de vaso, fogueira, janela de sol, prego, sino, fenda…): diz o lugar que ocupa (`cels`, `toma`), se pousa no chão, se aponta, e como entra na lista que o motor já lê (`liga`, `desliga`). `vivaLivre` roda no fim de cada passo, no lugar de `regras`. Cada tipo tem um máximo (`teto`, `TETO`), para a cena nunca pesar.
- **O menu sai do catálogo.** O campo `livre` de `catalogo/elementos.json` diz com que se põe o elemento: `f:Ferramenta` de `FERR`, `m:MATERIAL`, `c:número` de `CODIGO` (um estado do material, como a água do mar), `p:PECA` de `PECAS` ou `o:objeto:cor` de `OBJ`; depois de `|` vem o nome, se for outro; pode ser uma lista. O grupo é o `capitulo` dele, o mesmo do Bestiário. Sem o campo, `testes/livre-menu.test.js` pede para pôr ou dizer que ele nasce de outra coisa. Material novo que se desenha não precisa de mais nada.
- **Surpresa** só aparece no menu para quem já a descobriu. Na criação de outra pessoa ela abre normalmente, e as reações dela não contam como descoberta.
- **A criação** fica em `elementos:livre`, no aparelho. Link que chega nunca a troca sem perguntar, nem interrompe uma fase.

### O link

`SITE#c=` e os bytes em letras; no QR code, `#q=` e os mesmos bytes em algarismos, que ocupam menos. O endereço é sempre `SITE`, de onde quer que se compartilhe. Nada é enviado a servidor nenhum: o que vem depois do `#` não sai do aparelho.

Bytes: versão, 3 de conferência e blocos `[tipo, tamanho, conteúdo]`. Bloco 1 é a grade de células, bloco 2 a lista de `FICHAS`. **Tipo abaixo de 128 é essencial:** quem não conhece avisa que a criação é de uma versão mais nova e não abre. **De 128 em diante é dispensável:** quem não conhece pula. Estado novo que a cena vive sem ele vai num bloco dispensável.

O link vem de qualquer um. `leElo` confere o tamanho antes de ler, só lê números com limite, confere tudo antes de tocar na cena, e nada dele vira texto, código ou nome de campo. Mantenha assim: campo novo tem valor máximo, e lista nova tem teto.

Não vão no link, porque somem ou renascem sozinhos: fumaça, faísca, respingo, onda, musgo, risco de frio, folha caindo e a velocidade das peças.

**Número usado não muda de sentido nem é reaproveitado, nem se a coisa sair do jogo.** Os números são do link e não têm relação com os do motor. Os maiores valores dos `campos` também são do formato. `testes/criacoes/numeros.json` guarda os números, e `testes/criacoes/v1.json`, links do dia em que o formato nasceu, que têm de abrir iguais para sempre. Se a leitura precisar mudar, faça uma entrada nova em `LEITORES`, suba `VERSAO`, e deixe a antiga como está.

| Material (`CODIGO`) | Para quê |
| --- | --- |
| 0 a 63 | em uso |
| 64 a 159 | estados novos dos materiais de hoje |
| 160 e 161 | materiais 42 e 43 do motor, da série de desafios |
| 162 a 167 | materiais 44 a 49, da Terra |
| 168 a 181 | materiais 50 a 63, das fases novas |
| 182 a 223 | outros materiais que vierem |
| 224 a 254 | mecânicas que ainda não existem |
| 255 | extensão, se um byte não bastar |

| Peça ou mecânica (`FICHAS`) | Para quê |
| --- | --- |
| 1 a 6, 20 a 24, 30 a 45 | em uso |
| 7 a 10 | peças 6 a 9 do motor, da série de desafios |
| 11 a 19 | outras peças |
| 25 a 29, 46 a 63 | o que faltar dos capítulos de hoje |
| 64 a 95 | Terra (64 escora, 65 tatu, 66 toca, 67 matacão) |
| 96 a 127 | série de desafios |
| 128 a 159 | fases novas |
| 160 a 254 | mecânicas que ainda não existem |
| 255 | extensão |

**Material novo no jogo:** (1) uma linha em `CODIGO`, `[número, MATERIAL, dat ao abrir]`, com o número da faixa dele; (2) uma linha em `numeros.json`; (3) o campo `livre` no catálogo. Se ele não é célula solta, mas parte de um objeto, entra em `SEM_CODIGO` e ganha uma ficha. **Peça nova em `PECAS`:** o número dela, mais um, na lista do começo de `FICHAS`. **Mecânica nova:** um objeto em `OBJ` e uma linha com `deObjeto` em `FICHAS`. Os testes dizem o que faltou.

**QR code** (`qrcode`): escrito na página. Ocupa a largura toda da tela, e o limite é meio milímetro por quadradinho num celular de 68 mm. `qrDaCena` tenta, nesta ordem: a criação exata em correção M, até a versão `QR_VERSAO`; a criação exata em correção L, até `QR_MAIOR`; e a criação com menos grãos soltos (`simplifica`, de 1 a `NIVEIS_G`, parando no primeiro nível que couber). Só quando nada disso cabe a folha fica sem QR code, e diz por quê. O link leva sempre a criação exata.
`simplifica` só troca grão de pó, líquido ou vapor e o ar entre eles (`GRAOS`). Não toca em parede, fio, peça, metal, planta nem no que fica perto do que conduz, e recusa a troca que ligaria ou desligaria dois fios. Material novo que seja grão solto entra em `GRAOS`; o que conduz, em `CONDUZ`.
O ícone do meio cobre um quinto do lado em M e um oitavo em L, e `testes/qr.js`, um leitor à parte, cobra que sobre correção.

## Fases

- Cada capítulo tem a sua lista (`AGUA_FASES`, `PLANTA_FASES`, `FOGO_FASES`, `ELETRICA_FASES`, `VENTO_FASES`, `LUZ_FASES`, `METAL_FASES`, `LAVA_FASES`, `TERRA_FASES`, `FORCA_FASES`, `DUPLAS_FASES`, `CADEIA_FASES`), reunidas em `CAPITULOS`. A ordem do jogo é a ordem dessas listas: para reordenar, mude a posição e mais nada.
- O recorde fica em `elementos:<id do capítulo>`, pelo nome da fase. Reordenar ou inserir fases não mexe nele; mudar id ou nome apaga. Pelo mesmo motivo, os testes chamam a fase pelo nome, nunca pelo número.
- Fase que entrou depois fica em `NOVAS`, com `depois` (o nome da fase que vem antes dela), e o `testes/<capítulo>-novas.test.js` lista os erros que não podem vencer. Nela, `calma` é para quando a peça volta para a mão: a fase não acaba por falta de material. `tunel` é onde não cabe nuvem, e o vapor segue até sair. `fumo` é quanta fumaça no caminho do sol basta para fazer sombra (`enfumaca`), e `J.fuma` é a brasa que não para de fumegar.
- As medidas contam a partir do chão, numa área de 200 células de altura; acima disso é rocha.
- `zona` é a moldura onde o dedo alcança (`zona2`, se houver duas; `zonaDe`, a de uma ferramenta só, que aparece quando ela é escolhida), e `cota` é o material disponível.
- Fase nova ou alterada precisa de uma solução em `testes/solucoes.js` e dos atalhos em `testes/<capítulo>-atalhos.test.js`.
- Onde a pessoa ganha água e a flor tem sede, a `sede` é maior que a cota de água: senão basta derramar tudo do lado certo. `testes/derramar.js` tenta isso em toda fase que dá um material de despejar.
- Se uma mudança deixa o tempo antigo impossível, ponha `refeita: 1` na fase: ela continua resolvida, e o tempo antigo só sai quando a pessoa vence de novo.
- A simulação sorteia: confira com várias sementes. Fase que falhou só em alguns sorteios entra em `testes/sorteios-<capítulo>.test.js`, que repete a solução com mão tremida em muitos deles.
- A solução de teste joga na hora, e a pessoa não: `semPressa` cobra a mesma solução depois de 5, 20 e 60 segundos sem ninguém tocar. Isso não prova a demora no meio: fase que pede para trocar de ferramenta entra também em `semPressaNoMeio`, com pausas iguais a cada troca e o dedo devagar.

## Tela

- **Verificações no navegador:** `npm run test:tela` abre o jogo no Chrome da máquina, em onze tamanhos, e roda em todo PR. Defeito conhecido fica em `CONHECIDOS`, em `testes/navegador/tela.test.js`; quem corrige apaga a linha.
- **Revisão completa:** os agentes `responsividade`, `acessibilidade` e `experiencia-de-jogo` (`.claude/agents`) olham, medem e relatam, sem mexer no jogo. Chame-os a cada capítulo ou tela nova. Sem Chrome na máquina, use o fluxo Revisão de tela, na aba Actions.
- **Recomeçar (`certeza`):** depois de dez segundos de jogo pede um segundo toque. **Dica (`lendo`):** com ela aberta, a cena espera até o próximo toque.
- **Cartão do fim:** vai para a metade em que a fase não foi vencida (`ondeFoi`). Fase com meta nova em outro lugar: ponha `J.festa=[x,h]` em `monta`.
- **Meta (`alvo`, `certo`):** o que já foi alcançado engrossa e ganha um visto; nunca só a cor.
- **Menos movimento (`elementos:calma`):** em Opções, vale como o ajuste do aparelho, por `CLAROS`.

## Mudanças

- PRs sempre com base em `main`, sem empilhar. O merge é do dono do repositório.
- Merge no `main` publica o site.
- Antes de mudar `.github/dependabot.yml`, valide contra o esquema do GitHub.
