import { DRINKS, type DrinkName } from './drinks';
import { COLOR_VARS, type LithaColors } from './colors';
import { injectStyles } from './styles';
import { cupSvg, type CupOptions } from './template';

let iconCounter = 0;

/** HTML d'une tasse prête, avec ses couleurs. Utilisé par drinkIcon et par le service. */
export function cupIconHtml(name: DrinkName, colors: LithaColors = {}, options: CupOptions = {}): string {
  const drink = DRINKS[name];
  if (!drink) throw new Error(`[litha-espresso] Boisson inconnue : "${name}"`);
  if (typeof document !== 'undefined') injectStyles(document);

  const vars: Record<string, string> = { '--litha-fill': '1' };
  if (drink.liquid) vars['--litha-coffee'] = drink.liquid;
  if (drink.topping) vars['--litha-foam'] = drink.topping;
  for (const [key, value] of Object.entries(colors)) {
    const cssVar = COLOR_VARS[key as keyof LithaColors];
    // Les valeurs finissent dans un attribut style : on écarte ce qui pourrait en sortir.
    if (cssVar && value) vars[cssVar] = String(value).replace(/[";<>]/g, '');
  }
  const style = Object.entries(vars)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
  return `<span class="litha-icon litha-ready" style="${style}">${cupSvg(drink, `icon${++iconCounter}`, options)}</span>`;
}

/**
 * Icône d'une boisson prête à déguster, dessinée comme dans la machine.
 * Renvoie du HTML à insérer dans la page (menu, bouton, carte…).
 */
export function drinkIcon(name: DrinkName, colors: LithaColors = {}): string {
  return cupIconHtml(name, colors);
}
