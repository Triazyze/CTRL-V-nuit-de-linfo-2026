// Boissons proposées par Litha Espresso, affichées en 2 × 2 sur l'écran de la machine.
export type DrinkName = 'espresso' | 'lungo' | 'cappuccino' | 'latte';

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
  /** Couche de café sous la mousse (latte macchiato). */
  band?: { color: string; height: number };
  /** Verre avec anse. */
  handle?: boolean;
  /** Posé sur une sous-tasse. */
  saucer?: boolean;
  /** Au service sur le comptoir, une cruche verse un cœur de crème dans la tasse. */
  latteArt?: boolean;
  /** Messages par défaut propres à la boisson. */
  messages?: readonly string[];
  /** Message final propre à la boisson. */
  readyMessage?: string;
}

export const DRINKS: Record<DrinkName, Drink> = {
  espresso: {
    label: 'Espresso',
    width: 40,
    height: 34,
    foam: 4,
    maxFill: 0.75,
    handle: true,
    saucer: true,
    latteArt: true,
  },
  lungo: { label: 'Café long', width: 42, height: 52, foam: 4, maxFill: 0.85, latteArt: true },
  cappuccino: {
    label: 'Cappuccino',
    width: 52,
    height: 44,
    foam: 12,
    maxFill: 0.9,
    handle: true,
    saucer: true,
    // Mousse de lait, plus claire que la crème d'un espresso.
    topping: '#f1e6d4',
  },
  latte: {
    label: 'Latte macchiato',
    width: 38,
    height: 54,
    foam: 11,
    maxFill: 0.92,
    // Trois couches : mousse de lait, trait d'espresso, lait chaud.
    liquid: '#d8bc98',
    topping: '#f8f2e9',
    band: { color: '#6b3516', height: 8 },
    readyMessage: 'Votre latte macchiato est prêt !',
  },
};
