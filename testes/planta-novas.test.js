import { novas } from './novas.js';

novas('planta', [
  ['Jardim', 'água direto na flor de vaso', (p) => { p.usa('Parede'); p.t([[150, 126], [116, 98]]); }, 2400],
  ['Maré baixa', 'cipó que não encosta na água', (p) => { p.usa('Cipó'); p.t([[52, 60], [52, 78], [66, 80]]); }, 2400],
]);
