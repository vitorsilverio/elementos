// O que não pode vencer: ficar parado e os atalhos que matariam a ideia da fase.
import { atalhos } from './capitulos.js';

atalhos('planta', [
  ['Cipó', 'cipó em um poço só', (p) => { p.usa('Cipó'); p.t([[44, 52], [46, 78], [70, 98]]); }],
  ['Cipó', 'corda que não encosta na água', (p) => { p.usa('Cipó'); p.t([[40, 72], [70, 98], [106, 98], [136, 72]]); }],
  ['Viagem', 'laje que segura a semente no caminho', (p) => { p.usa('Parede'); p.t([[50, 56], [90, 56]]); }],
  ['Vazamento', 'corte longe do furo', (p) => { p.usa('Cortar'); p.t([[62, 78], [62, 120]], 3); }, 3000],
  ['Lâmpada', 'fio que para no meio', (p) => { p.usa('Fio'); p.t([[30, 48], [52, 56], [52, 70]]); }],
  ['Capa', 'corte longe do poço', (p) => { p.usa('Cortar'); p.t([[66, 86], [66, 126]], 3); }],
  ['Estufa', 'só a planta da lâmpada', (p) => { p.usa('Semente'); p.segura(135, 60, 2); }, 3000],
  ['Estufa', 'as duas plantas, sem corte', (p) => { p.usa('Semente'); p.segura(20, 110, 2); p.segura(135, 60, 2); }, 3600],
], [2, 2]);
