import { CHOCOLATE_MESSAGES, TEA_MESSAGES } from './messages';

export type DrinkName = 'espresso' | 'lungo' | 'cappuccino' | 'tea' | 'chocolate';

export interface Drink {
  label: string;
  /** Largeur intérieure du verre (unités SVG). */
  width: number;
  /** Hauteur intérieure du verre (unités SVG). */
  height: number;
  /** Hauteur de mousse / crème au-dessus du liquide (unités SVG). */
  foam: number;
  /** Proportion du verre remplie à 100 %. */
  maxFill: number;
  /** Couleur du liquide, si différente du café. */
  liquid?: string;
  /** Couleur de la mousse, si différente de la crème du café. */
  topping?: string;
  /** Messages par défaut propres à la boisson. */
  messages?: readonly string[];
  /** Message final propre à la boisson. */
  readyMessage?: string;
}

export const DRINKS: Record<DrinkName, Drink> = {
  espresso: { label: 'Espresso', width: 44, height: 36, foam: 4, maxFill: 0.7 },
  lungo: { label: 'Café long', width: 44, height: 52, foam: 4, maxFill: 0.85 },
  cappuccino: { label: 'Cappuccino', width: 56, height: 46, foam: 12, maxFill: 0.9 },
  tea: {
    label: 'Thé',
    width: 50,
    height: 46,
    foam: 0,
    maxFill: 0.85,
    liquid: '#b5651d',
    messages: TEA_MESSAGES,
    readyMessage: 'Votre thé est prêt !',
  },
  chocolate: {
    label: 'Chocolat chaud',
    width: 54,
    height: 46,
    foam: 9,
    maxFill: 0.9,
    liquid: '#5a2d0c',
    topping: '#f6eee4',
    messages: CHOCOLATE_MESSAGES,
    readyMessage: 'Votre chocolat chaud est prêt !',
  },
};
