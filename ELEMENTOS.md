# Elementos do jogo

Todo material, ferramenta, componente e efeito, no capítulo a que pertence. "Surpresa" é o que o capítulo esconde: descubra jogando.

Esta página é escrita por `npm run catalogo`, que joga todas as fases. Para mudar algo, edite `catalogo/elementos.json`.

## Falta apresentar

Usar um elemento antes da hora é permitido. Esta lista só lembra de fazer a fase que o apresenta.

- **Fumaça**, de Fogo: só é apresentado em Pavio, mas já aparece em Planta (Capa, Estufa).

## Água

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Água | material | Rampa | Água (Canal, Poços, Duna, Vapor, Nuvem, Dois furos, Trinca, Ciclo); Planta (Semente, Boia, Tronco, Cipó, Vazamento, Capa, Estufa); Fogo (Atalho, Chuva); Eletricidade (Lago, Mergulho, Prego) | no jogo |
| Parede | material | Rampa | Água (Canal, Poços, Duna, Vapor, Nuvem, Dois furos, Trinca, Ciclo); Planta (Semente, Janela, Boia, Tronco, Cipó, Poda, Viagem, Vazamento, Lâmpada, Capa, Estufa); Fogo (Pavio, Atalho, Chuva, Ampulheta, Curto, Motor, Atrito, Sol, Vidraça, Tudo junto); Eletricidade (Volta, Giro, Lago, Brilho, Dobro, Mergulho, Pó de ferro, Prego, Cidade) | no jogo |
| Nascente | material | Rampa | Água (Duna, Vapor, Nuvem, Dois furos, Ciclo); Planta (Semente, Janela, Tronco, Poda, Viagem, Vazamento, Lâmpada, Capa, Estufa) | no jogo |
| Flor de vaso | material | Rampa | Água (Poços, Duna, Vapor, Nuvem, Trinca, Ciclo); Planta (Tronco); Fogo (Atalho, Chuva, Ampulheta, Motor, Sol); Eletricidade (Prego) | no jogo |
| Terra | material | Canal | Planta (Semente, Janela, Boia, Tronco, Poda, Viagem, Vazamento, Lâmpada, Capa, Estufa) | no jogo |
| Cavar | ferramenta | Canal |  | no jogo |
| Areia | material | Poços | Água (Duna); Fogo (Ampulheta, Motor, Vidraça, Tudo junto); Eletricidade (Giro, Lago) | no jogo |
| Pedra em brasa | material | Vapor | Água (Nuvem, Ciclo) | no jogo |
| Vapor | efeito | Vapor | Água (Nuvem, Ciclo); Fogo (Atalho, Chuva) | no jogo |
| Nuvem | efeito | Vapor | Água (Nuvem, Ciclo); Fogo (Atalho, Chuva) | no jogo |
| Pedra fria | ferramenta | Dois furos | Água (Trinca, Ciclo) | no jogo |
| Rocha rachada | material | Trinca | Água (Ciclo) | no jogo |
| Surpresa da Água | material | Dois furos | Água (Trinca, Ciclo) | no jogo |

## Planta

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Semente | ferramenta | Semente | Planta (Boia, Tronco, Poda, Viagem, Vazamento, Capa, Estufa) | no jogo |
| Planta | material | Semente | Planta (Janela, Boia, Tronco, Poda, Viagem, Vazamento, Lâmpada, Capa, Estufa) | no jogo |
| Raio de sol | efeito | Semente | Planta (Janela, Boia, Tronco, Cipó, Poda, Viagem, Vazamento, Lâmpada, Capa, Estufa); Fogo (Sol, Vidraça, Tudo junto) | no jogo |
| Cipó | material | Cipó | Fogo (Pavio, Tudo junto) | no jogo |
| Cortar | ferramenta | Poda | Planta (Vazamento, Capa, Estufa) | no jogo |
| Surpresa da Planta | material | Vazamento | Planta (Capa, Estufa); Fogo (Atalho) | no jogo |

## Fogo

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Fogo | material | Pavio | Fogo (Atalho, Chuva, Ampulheta, Curto, Atrito, Sol, Vidraça, Tudo junto) | no jogo |
| Fogueira | material | Pavio | Fogo (Curto, Atrito, Sol, Vidraça, Tudo junto) | no jogo |
| Palha | material | Pavio | Fogo (Atalho, Chuva, Curto, Atrito, Sol, Vidraça, Tudo junto) | no jogo |
| Brasa | efeito | Pavio | Fogo (Atalho, Chuva, Curto, Atrito, Sol, Vidraça, Tudo junto) | no jogo |
| Fumaça | efeito | Pavio | Planta (Capa, Estufa); Fogo (Atalho, Chuva, Ampulheta, Curto, Atrito, Sol, Vidraça, Tudo junto); Eletricidade (Mergulho) | no jogo |
| Cinza | material | Pavio | Fogo (Atalho, Chuva, Curto, Atrito, Sol, Vidraça, Tudo junto) | no jogo |
| Surpresa do Fogo | material | Ampulheta | Fogo (Vidraça, Tudo junto) | no jogo |
| Faísca | efeito | Atrito |  | no jogo |
| Lupa | ferramenta | Sol | Fogo (Vidraça, Tudo junto) | no jogo |

## Eletricidade

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Pilha | componente | Lâmpada, em Planta | Planta (Capa, Estufa); Fogo (Curto, Motor, Atrito, Tudo junto); Eletricidade (Volta, Giro, Lago, Brilho, Dobro, Mergulho, Pó de ferro, Prego, Cidade) | no jogo |
| Fio | material | Lâmpada, em Planta | Planta (Capa, Estufa); Fogo (Curto, Motor, Atrito, Tudo junto); Eletricidade (Volta, Giro, Lago, Brilho, Dobro, Mergulho, Pó de ferro, Prego, Cidade) | no jogo |
| Lâmpada | componente | Lâmpada, em Planta | Planta (Capa, Estufa); Eletricidade (Volta, Brilho, Dobro, Mergulho, Pó de ferro, Prego, Cidade) | no jogo |
| Motor | componente | Motor, em Fogo | Fogo (Atrito); Eletricidade (Giro, Lago) | no jogo |
| Fio encapado | material | Capa, em Planta | Planta (Estufa); Eletricidade (Mergulho) | no jogo |
| Pó de ferro | material | Pó de ferro | Eletricidade (Prego, Cidade) | no jogo |
| Prego | material | Prego | Eletricidade (Cidade) | no jogo |
| Surpresa da Eletricidade | material | Prego | Eletricidade (Cidade) | no jogo |

## Vento

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Vento | efeito |  |  | na fila |

## Luz

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Espelho | ferramenta |  |  | na fila |
| Luz colorida | efeito |  |  | na fila |

## Metal

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Metal | material |  |  | na fila |
| Molde | ferramenta |  |  | na fila |

## Lava

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Lava | material |  |  | na fila |
