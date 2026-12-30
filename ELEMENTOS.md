# Elementos do jogo

Todo material, ferramenta, componente e efeito, no capítulo a que pertence. "Surpresa" é o que o capítulo esconde: descubra jogando.

Esta página é escrita por `npm run catalogo`, que joga todas as fases. Para mudar algo, edite `catalogo/elementos.json`.

## Falta apresentar

Usar um elemento antes da hora é permitido. Esta lista só lembra de fazer a fase que o apresenta.

- **Fumaça**, de Fogo: só é apresentado em Pavio, mas já aparece em Planta (Estufa).
- **Pilha**, de Eletricidade: aparece em Planta (Estufa); Fogo (Curto, Atrito, Tudo junto).
- **Fio**, de Eletricidade: aparece em Planta (Estufa); Fogo (Curto, Atrito, Tudo junto).
- **Lâmpada**, de Eletricidade: aparece em Planta (Estufa).
- **Motor**, de Eletricidade: aparece em Fogo (Atrito).
- **Fio encapado**, de Eletricidade: aparece em Planta (Estufa).

## Água

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Água | material | Rampa | Água (Canal, Poços, Vapor, Nuvem, Dois furos, Trinca, Ciclo); Planta (Semente, Boia, Tronco, Cipó, Vazamento, Estufa); Fogo (Atalho, Chuva) | no jogo |
| Parede | material | Rampa | Água (Canal, Poços, Vapor, Nuvem, Dois furos, Trinca, Ciclo); Planta (Semente, Janela, Boia, Tronco, Cipó, Poda, Viagem, Vazamento, Estufa); Fogo (Pavio, Atalho, Chuva, Ampulheta, Curto, Atrito, Sol, Tudo junto) | no jogo |
| Nascente | material | Rampa | Água (Vapor, Nuvem, Dois furos, Ciclo); Planta (Semente, Janela, Tronco, Poda, Viagem, Vazamento, Estufa) | no jogo |
| Flor de vaso | material | Rampa | Água (Poços, Vapor, Nuvem, Trinca, Ciclo); Planta (Tronco); Fogo (Atalho, Chuva, Ampulheta, Sol) | no jogo |
| Terra | material | Canal | Planta (Semente, Janela, Boia, Tronco, Poda, Viagem, Vazamento, Estufa) | no jogo |
| Cavar | ferramenta | Canal |  | no jogo |
| Areia | material | Poços | Fogo (Ampulheta, Tudo junto) | no jogo |
| Pedra em brasa | material | Vapor | Água (Nuvem, Ciclo) | no jogo |
| Vapor | efeito | Vapor | Água (Nuvem, Ciclo); Fogo (Atalho, Chuva) | no jogo |
| Nuvem | efeito | Vapor | Água (Nuvem, Ciclo); Fogo (Atalho, Chuva) | no jogo |
| Pedra fria | ferramenta | Dois furos | Água (Trinca, Ciclo) | no jogo |
| Rocha rachada | material | Trinca | Água (Ciclo) | no jogo |
| Surpresa da Água | material | Dois furos | Água (Trinca, Ciclo) | no jogo |

## Planta

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Semente | ferramenta | Semente | Planta (Boia, Tronco, Poda, Viagem, Vazamento, Estufa) | no jogo |
| Planta | material | Semente | Planta (Janela, Boia, Tronco, Poda, Viagem, Vazamento, Estufa) | no jogo |
| Raio de sol | efeito | Semente | Planta (Janela, Boia, Tronco, Cipó, Poda, Viagem, Vazamento, Estufa); Fogo (Sol, Tudo junto) | no jogo |
| Cipó | material | Cipó | Fogo (Pavio, Tudo junto) | no jogo |
| Cortar | ferramenta | Poda | Planta (Vazamento, Estufa) | no jogo |
| Surpresa da Planta | material | Vazamento | Planta (Estufa); Fogo (Atalho) | no jogo |

## Fogo

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Fogo | material | Pavio | Fogo (Atalho, Chuva, Ampulheta, Curto, Atrito, Sol, Tudo junto) | no jogo |
| Fogueira | material | Pavio | Fogo (Curto, Atrito, Sol, Tudo junto) | no jogo |
| Palha | material | Pavio | Fogo (Atalho, Chuva, Curto, Atrito, Sol, Tudo junto) | no jogo |
| Brasa | efeito | Pavio | Fogo (Atalho, Chuva, Curto, Atrito, Sol, Tudo junto) | no jogo |
| Fumaça | efeito | Pavio | Planta (Estufa); Fogo (Atalho, Chuva, Ampulheta, Curto, Atrito, Sol, Tudo junto) | no jogo |
| Cinza | material | Pavio | Fogo (Atalho, Chuva, Curto, Atrito, Sol, Tudo junto) | no jogo |
| Surpresa do Fogo | material | Ampulheta | Fogo (Tudo junto) | no jogo |
| Faísca | efeito | Atrito |  | no jogo |
| Lupa | ferramenta | Sol | Fogo (Tudo junto) | no jogo |

## Eletricidade

| Elemento | Categoria | Apresentado em | Também aparece em | Situação |
| --- | --- | --- | --- | --- |
| Pilha | componente | **falta** | Planta (Estufa); Fogo (Curto, Atrito, Tudo junto) | no jogo |
| Fio | material | **falta** | Planta (Estufa); Fogo (Curto, Atrito, Tudo junto) | no jogo |
| Lâmpada | componente | **falta** | Planta (Estufa) | no jogo |
| Motor | componente | **falta** | Fogo (Atrito) | no jogo |
| Fio encapado | material | **falta** | Planta (Estufa) | no jogo |
| Surpresa da Eletricidade | material |  |  | em obra |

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
