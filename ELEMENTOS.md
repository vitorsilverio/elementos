# Elementos do jogo

Todo material, ferramenta, componente e efeito, no capítulo a que pertence. "Surpresa" é o que o capítulo esconde: descubra jogando.

Esta página é escrita por `npm run catalogo`, que joga todas as fases. Para mudar algo, edite `catalogo/elementos.json`.

## Falta apresentar

Usar um elemento antes da hora é permitido. Esta lista só lembra de fazer a fase que o apresenta.

- **Fumaça**, de Fogo: só é apresentado em Pavio, mas já aparece em Planta (Capa, Estufa).
- **Terra solta**, de Terra: só é apresentado em Monte, mas já aparece em Terra (Túnel, Escora, Arco).

## Água

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Água | material | Rampa | Água (Canal, Poços, Duna, Vapor, Nuvem, Dois furos, Trinca, Ciclo); Planta (Semente, Boia, Tronco, Cipó, Vazamento, Capa, Estufa); Fogo (Atalho, Chuva); Eletricidade (Lago, Mergulho, Prego); Vento (Pluma, Sopro, Rebanho, Fagulha, Maresia, Geleira, Temporal); Luz (Lagoa); Metal (Ponte, Contrapeso, Cabo, Barco, Marreta, Gancho, Boliche, Carrilhão); Lava (Crosta, Comporta, Jangada, Bica, Ilha); Terra (Lama, Aqueduto) | no jogo |
| Nascente | material | Rampa | Água (Duna, Vapor, Nuvem, Dois furos, Ciclo); Planta (Semente, Janela, Tronco, Poda, Viagem, Vazamento, Lâmpada, Capa, Estufa); Vento (Rebanho); Metal (Ponte); Lava (Crosta, Comporta, Bica) | no jogo |
| Vapor | efeito | Vapor | Água (Nuvem, Ciclo); Fogo (Atalho, Chuva); Vento (Rebanho, Maresia, Geleira, Temporal); Metal (Cabo, Marreta, Boliche, Carrilhão) | no jogo |
| Nuvem | efeito | Vapor | Água (Nuvem, Ciclo); Fogo (Atalho, Chuva); Vento (Rebanho, Maresia, Temporal); Metal (Cabo) | no jogo |
| Pedra fria | ferramenta | Dois furos | Água (Trinca, Ciclo) | no jogo |
| Surpresa da Água | material | Dois furos | Água (Trinca, Ciclo); Vento (Geleira, Temporal); Metal (Cabo) | no jogo |
| Água do mar | material | Maresia, em Vento | Vento (Geleira, Temporal) | no jogo |

## Planta

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Flor de vaso | material | Rampa, em Água | Água (Poços, Duna, Vapor, Nuvem, Trinca, Ciclo); Planta (Tronco); Fogo (Atalho, Chuva, Ampulheta, Motor, Sol); Eletricidade (Prego); Vento (Rebanho, Maresia, Geleira, Temporal); Metal (Ponte, Contrapeso, Cabo, Gancho); Lava (Crosta, Comporta); Terra (Aqueduto) | no jogo |
| Semente | ferramenta | Semente | Planta (Boia, Tronco, Poda, Viagem, Vazamento, Capa, Estufa) | no jogo |
| Planta | material | Semente | Planta (Janela, Boia, Tronco, Poda, Viagem, Vazamento, Lâmpada, Capa, Estufa) | no jogo |
| Cipó | material | Cipó | Fogo (Pavio, Tudo junto) | no jogo |
| Cortar | ferramenta | Poda | Planta (Vazamento, Capa, Estufa) | no jogo |
| Surpresa da Planta | material | Vazamento | Planta (Capa, Estufa); Fogo (Atalho) | no jogo |

## Fogo

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Pedra em brasa | material | Vapor, em Água | Água (Nuvem, Ciclo); Vento (Rebanho); Metal (Cabo) | no jogo |
| Fogo | material | Pavio | Fogo (Atalho, Chuva, Ampulheta, Curto, Atrito, Sol, Vidraça, Tudo junto); Vento (Fagulha); Lava (Língua, Represa, Tampa, Cratera, Chaminés, Jangada, Ilha); Terra (Forno, Aqueduto) | no jogo |
| Fogueira | material | Pavio | Fogo (Curto, Atrito, Sol, Vidraça, Tudo junto); Vento (Fagulha); Lava (Língua, Represa, Tampa, Cratera, Chaminés, Jangada, Ilha) | no jogo |
| Palha | material | Pavio | Fogo (Atalho, Chuva, Curto, Atrito, Sol, Vidraça, Tudo junto); Vento (Fagulha) | no jogo |
| Brasa | efeito | Pavio | Fogo (Atalho, Chuva, Curto, Atrito, Sol, Vidraça, Tudo junto); Vento (Fagulha) | no jogo |
| Fumaça | efeito | Pavio | Planta (Capa, Estufa); Fogo (Atalho, Chuva, Ampulheta, Curto, Atrito, Sol, Vidraça, Tudo junto); Eletricidade (Mergulho); Vento (Fagulha); Lava (Língua, Represa, Tampa, Ilha); Terra (Forno, Aqueduto) | no jogo |
| Cinza | material | Pavio | Fogo (Atalho, Chuva, Curto, Atrito, Sol, Vidraça, Tudo junto); Vento (Fagulha) | no jogo |
| Surpresa do Fogo | material | Ampulheta | Fogo (Vidraça, Tudo junto); Luz (Vitral) | no jogo |
| Faísca | efeito | Atrito |  | no jogo |
| Lupa | ferramenta | Sol | Fogo (Vidraça, Tudo junto) | no jogo |

## Eletricidade

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Pilha | componente | Lâmpada, em Planta | Planta (Capa, Estufa); Fogo (Curto, Motor, Atrito, Tudo junto); Eletricidade (Volta, Giro, Lago, Brilho, Dobro, Mergulho, Pó de ferro, Prego, Cidade); Metal (Emenda) | no jogo |
| Fio | material | Lâmpada, em Planta | Planta (Capa, Estufa); Fogo (Curto, Motor, Atrito, Tudo junto); Eletricidade (Volta, Giro, Lago, Brilho, Dobro, Mergulho, Pó de ferro, Prego, Cidade); Metal (Emenda) | no jogo |
| Lâmpada | componente | Lâmpada, em Planta | Planta (Capa, Estufa); Eletricidade (Volta, Brilho, Dobro, Mergulho, Pó de ferro, Prego, Cidade); Metal (Emenda) | no jogo |
| Motor | componente | Motor, em Fogo | Fogo (Atrito); Eletricidade (Giro, Lago) | no jogo |
| Fio encapado | material | Capa, em Planta | Planta (Estufa); Eletricidade (Mergulho) | no jogo |
| Pó de ferro | material | Pó de ferro | Eletricidade (Prego, Cidade) | no jogo |
| Prego | material | Prego | Eletricidade (Cidade) | no jogo |
| Surpresa da Eletricidade | material | Prego | Eletricidade (Cidade) | no jogo |

## Vento

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Vento | efeito | Brisa | Vento (Pluma, Sopro, Duna, Rebanho, Fagulha, Partilha, Maresia, Geleira, Fôlego, Temporal); Luz (Cometa) | no jogo |
| Respiradouro | material | Brisa | Vento (Pluma, Duna, Rebanho, Fagulha, Partilha, Maresia, Geleira, Fôlego, Temporal); Luz (Cometa) | no jogo |
| Cata-vento | componente | Brisa | Vento (Duna, Partilha, Temporal) | no jogo |
| Pluma | material | Pluma | Vento (Sopro, Fôlego) | no jogo |
| Soprar | ferramenta | Sopro | Vento (Fôlego) | no jogo |
| Surpresa do Vento | material | Maresia | Vento (Geleira, Temporal) | no jogo |

## Luz

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Raio de sol | efeito | Semente, em Planta | Planta (Janela, Boia, Tronco, Cipó, Poda, Viagem, Vazamento, Lâmpada, Capa, Estufa); Fogo (Sol, Vidraça, Tudo junto) | no jogo |
| Facho de luz | efeito | Reflexo | Luz (Esquina, Metade, Lagoa, Vitral, Prisma, Buquê, Reunião, Concha, Cometa, Eclipse, Aurora) | no jogo |
| Espelho | ferramenta | Reflexo | Luz (Esquina, Metade, Vitral, Buquê, Reunião, Concha, Cometa, Aurora) | no jogo |
| Girassol | material | Reflexo | Luz (Esquina, Metade, Lagoa, Reunião, Concha, Cometa, Eclipse) | no jogo |
| Vitral | material | Vitral |  | no jogo |
| Luz colorida | efeito | Vitral | Luz (Prisma, Buquê, Reunião, Aurora) | no jogo |
| Tulipa | material | Vitral | Luz (Prisma, Buquê, Aurora) | no jogo |
| Prisma | ferramenta | Prisma | Luz (Buquê, Reunião, Aurora) | no jogo |
| Pó de concha | material | Concha | Luz (Cometa, Eclipse, Aurora) | no jogo |
| Surpresa da Luz | material | Concha | Luz (Cometa, Eclipse, Aurora) | no jogo |

## Metal

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Molde | material | Sino | Metal (Ponte, Roda, Contrapeso, Emenda, Cabo, Barco, Marreta, Gancho, Boliche, Carrilhão) | no jogo |
| Entalhar | ferramenta | Sino | Metal (Ponte, Roda, Contrapeso, Emenda, Cabo, Barco, Marreta, Gancho, Boliche, Carrilhão) | no jogo |
| Metal derretido | material | Sino | Metal (Ponte, Roda, Contrapeso, Emenda, Cabo, Barco, Marreta, Gancho, Boliche, Carrilhão) | no jogo |
| Metal | material | Sino | Metal (Ponte, Roda, Contrapeso, Emenda, Cabo, Barco, Gancho, Carrilhão) | no jogo |
| Sino | componente | Sino | Metal (Roda, Marreta, Boliche, Carrilhão); Lava (Pedregulho, Canhão); Terra (Matacão, Desvio, Queda, Lama) | no jogo |
| Prato de peso | componente | Contrapeso | Metal (Gancho); Lava (Comporta) | no jogo |
| Surpresa do Metal | material | Marreta | Metal (Boliche, Carrilhão) | no jogo |

## Lava

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Lava | material | Língua | Lava (Represa, Crosta, Pedregulho, Tampa, Cratera, Comporta, Chaminés, Canhão, Jangada, Bica, Ilha) | no jogo |
| Esfriar | ferramenta | Língua | Lava (Represa, Crosta, Pedregulho, Tampa, Cratera, Comporta, Chaminés, Canhão, Jangada, Bica, Ilha) | no jogo |
| Pedra de lava | material | Língua | Lava (Represa, Crosta, Pedregulho, Tampa, Cratera, Comporta, Chaminés, Canhão, Jangada, Bica, Ilha) | no jogo |
| Fenda | material | Língua | Lava (Represa, Pedregulho, Tampa, Cratera, Comporta, Chaminés, Canhão, Jangada, Bica, Ilha) | no jogo |
| Pedregulho | material | Pedregulho | Lava (Tampa, Comporta, Canhão) | no jogo |
| Pressão | efeito | Canhão |  | no jogo |
| Surpresa da Lava | material | Jangada | Lava (Bica, Ilha) | no jogo |

## Terra

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Parede | material | Rampa, em Água | Água (Canal, Poços, Duna, Vapor, Nuvem, Dois furos, Trinca, Ciclo); Planta (Semente, Janela, Boia, Tronco, Cipó, Poda, Viagem, Vazamento, Lâmpada, Capa, Estufa); Fogo (Pavio, Atalho, Chuva, Ampulheta, Curto, Motor, Atrito, Sol, Vidraça, Tudo junto); Eletricidade (Volta, Giro, Lago, Brilho, Dobro, Mergulho, Pó de ferro, Prego, Cidade); Vento (Brisa, Pluma, Sopro, Duna, Rebanho, Fagulha, Partilha, Maresia, Geleira, Fôlego, Temporal); Luz (Reflexo, Esquina, Metade, Lagoa, Vitral, Prisma, Buquê, Reunião, Concha, Cometa, Eclipse, Aurora); Metal (Sino, Ponte, Roda, Contrapeso, Emenda, Cabo, Barco, Marreta, Gancho, Boliche, Carrilhão); Lava (Língua, Represa, Crosta, Pedregulho, Tampa, Cratera, Comporta, Chaminés, Canhão, Jangada, Bica, Ilha); Terra (Túnel, Escora, Arco, Monte, Matacão, Desvio, Elevador, Queda, Lama, Forno, Aqueduto, Mina, Aterro) | no jogo |
| Terra | material | Canal, em Água | Planta (Semente, Janela, Boia, Tronco, Poda, Viagem, Vazamento, Lâmpada, Capa, Estufa); Vento (Pluma, Sopro, Fôlego); Terra (Túnel, Escora, Arco, Matacão, Desvio, Elevador, Queda, Lama, Forno, Aqueduto, Mina, Aterro) | no jogo |
| Cavar | ferramenta | Canal, em Água | Terra (Túnel, Escora, Arco, Matacão, Desvio, Elevador, Queda, Forno, Mina, Aterro) | no jogo |
| Areia | material | Poços, em Água | Água (Duna); Fogo (Ampulheta, Motor, Vidraça, Tudo junto); Eletricidade (Giro, Lago); Vento (Duna); Terra (Escora, Elevador, Forno, Mina) | no jogo |
| Rocha rachada | material | Trinca, em Água | Água (Ciclo); Metal (Marreta, Boliche, Carrilhão); Terra (Queda) | no jogo |
| Tatu-bola | componente | Túnel | Terra (Escora, Arco, Monte, Elevador, Forno, Mina, Aterro) | no jogo |
| Toca | componente | Túnel | Terra (Escora, Arco, Monte, Elevador, Forno, Mina, Aterro) | no jogo |
| Escora | ferramenta | Escora | Terra (Mina) | no jogo |
| Terra solta | material | Monte | Terra (Túnel, Escora, Arco, Lama, Forno, Aqueduto, Mina, Aterro) | no jogo |
| Matacão | material | Matacão | Terra (Desvio, Queda, Lama, Aterro) | no jogo |
| Lama | material | Lama | Terra (Aqueduto) | no jogo |
| Surpresa da Terra | material | Forno | Terra (Aqueduto) | no jogo |
