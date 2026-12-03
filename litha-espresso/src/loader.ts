import { DRINKS, type DrinkName } from './drinks';
import { DEFAULT_MESSAGES, DEFAULT_READY_MESSAGE, OOPS_MESSAGE } from './messages';
import { injectStyles } from './styles';
import { machineSvg } from './template';
import { createPourSound, type PourSound } from './sound';

export interface LithaColors {
  primary?: string;
  accent?: string;
  coffee?: string;
  foam?: string;
  background?: string;
  text?: string;
  backdrop?: string;
}

export interface LithaLoaderOptions {
  /** Boisson servie. Défaut : `'espresso'`. */
  drink?: DrinkName;
  /** Titre de la fenêtre. Défaut : `'Chargement…'`. */
  title?: string;
  /** Messages affichés à tour de rôle, ou `false` pour n'en afficher aucun. */
  messages?: readonly string[] | false;
  /** Délai entre deux messages, en ms. Défaut : 2500. */
  messageInterval?: number;
  /** Message affiché quand le café est prêt. */
  readyMessage?: string;
  /** Libellé du bouton de fermeture. Défaut : `'Déguster'`. */
  closeLabel?: string;
  /** Fermeture automatique après `complete()`, en ms. Défaut : `false` (attendre le clic). */
  autoClose?: number | false;
  /** Probabilité (0 à 1) que la machine oublie la tasse au démarrage. Défaut : 0.1 (1 fois sur 10). */
  oopsChance?: number;
  /** Page vers laquelle rediriger au clic sur le bouton. Sans valeur, le clic ferme la fenêtre. */
  redirectTo?: string;
  /** Affiche le pourcentage en mode progression. Défaut : `true`. */
  showPercent?: boolean;
  colors?: LithaColors;
  /** Bruit d'écoulement (Web Audio). Désactivé par défaut. */
  sound?: boolean;
  /** Élément parent. Défaut : `document.body`. */
  container?: HTMLElement;
  /** Appelé une fois la fenêtre fermée. */
  onClose?: () => void;
}

type State = 'idle' | 'pouring' | 'ready';

const COLOR_VARS: Record<keyof LithaColors, string> = {
  primary: '--litha-primary',
  accent: '--litha-accent',
  coffee: '--litha-coffee',
  foam: '--litha-foam',
  background: '--litha-bg',
  text: '--litha-text',
  backdrop: '--litha-backdrop',
};

// Plafond de la fausse progression en mode indéterminé : le verre ne se
// remplit jamais complètement tant que `complete()` n'a pas été appelé.
const INDETERMINATE_CAP = 0.9;
const TICK_MS = 200;
// Durée pendant laquelle le café coule sans tasse avant qu'elle n'arrive.
const OOPS_MS = 1800;

let uidCounter = 0;

export class LithaLoader {
  private readonly opts: Required<Omit<LithaLoaderOptions, 'colors' | 'container' | 'onClose' | 'redirectTo'>> &
    Pick<LithaLoaderOptions, 'colors' | 'container' | 'onClose' | 'redirectTo'>;
  private root: HTMLElement | null = null;
  private state: State = 'idle';
  private fill = 0;
  private determinate = false;
  private tickTimer: ReturnType<typeof setInterval> | undefined;
  private messageTimer: ReturnType<typeof setInterval> | undefined;
  private closeTimer: ReturnType<typeof setTimeout> | undefined;
  private oopsTimer: ReturnType<typeof setTimeout> | undefined;
  private oops = false;
  /** Message ponctuel affiché jusqu'à la prochaine rotation. */
  private flash: string | null = null;
  private messageIndex = 0;
  private previousFocus: Element | null = null;
  private sound: PourSound | null = null;

  constructor(options: LithaLoaderOptions = {}) {
    this.opts = {
      drink: 'espresso',
      title: 'Chargement…',
      messages: DEFAULT_MESSAGES,
      messageInterval: 2500,
      readyMessage: DEFAULT_READY_MESSAGE,
      closeLabel: 'Déguster',
      autoClose: false,
      showPercent: true,
      sound: false,
      oopsChance: 0.1,
      ...options,
    };
    const drink = DRINKS[this.opts.drink];
    if (!drink) {
      throw new Error(`[litha-espresso] Boisson inconnue : "${this.opts.drink}"`);
    }
    // Les textes propres à la boisson ne s'appliquent que si l'appelant n'a rien fourni.
    if (options.messages === undefined && drink.messages) this.opts.messages = drink.messages;
    if (options.readyMessage === undefined && drink.readyMessage) this.opts.readyMessage = drink.readyMessage;
  }

  get isOpen(): boolean {
    return this.root !== null;
  }

  get progress(): number | null {
    return this.determinate ? Math.round(this.fill * 100) : null;
  }

  /** Ouvre la fenêtre et lance l'écoulement (mode indéterminé par défaut). */
  start(): this {
    if (this.root) return this;
    this.state = 'pouring';
    this.fill = 0;
    this.determinate = false;
    this.flash = null;
    const root = this.mount();
    if (Math.random() < this.opts.oopsChance) {
      this.oops = true;
      root.classList.add('litha-spilled');
      this.oopsTimer = setTimeout(() => this.endOops(), OOPS_MS);
    }
    this.render();

    this.tickTimer = setInterval(() => {
      if (this.determinate || this.state !== 'pouring') return;
      this.fill += (INDETERMINATE_CAP - this.fill) * 0.04;
      this.render();
    }, TICK_MS);

    this.startMessageRotation();

    if (this.opts.sound) {
      this.sound = createPourSound();
      this.sound?.start();
    }
    return this;
  }

  /** Passe en mode progression réelle. `value` entre 0 et 100. */
  setProgress(value: number): this {
    if (!this.root) this.start();
    if (this.state !== 'pouring') return this;
    this.determinate = true;
    const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
    this.fill = clamped / 100;
    this.render();
    if (clamped >= 100) this.complete();
    return this;
  }

  /** Termine le chargement : le café est prêt. */
  complete(): this {
    if (!this.root || this.state === 'ready') return this;
    this.state = 'ready';
    this.fill = 1;
    this.clearTimers();
    this.oops = false;
    this.sound?.stop(true);
    this.render();

    const closeBtn = this.query<HTMLButtonElement>('.litha-close');
    if (this.opts.autoClose === false) {
      closeBtn.focus();
    } else {
      this.closeTimer = setTimeout(() => this.stop(), this.opts.autoClose);
    }
    return this;
  }

  /** Ferme la fenêtre immédiatement, que le café soit prêt ou non. */
  stop(): this {
    if (!this.root) return this;
    this.clearTimers();
    this.sound?.stop();
    this.sound = null;
    const root = this.root;
    this.root = null;
    this.state = 'idle';
    this.oops = false;
    root.ownerDocument.removeEventListener('keydown', this.onKeydown, true);
    root.remove();
    if (this.previousFocus instanceof HTMLElement) this.previousFocus.focus();
    this.previousFocus = null;
    this.opts.onClose?.();
    return this;
  }

  /** Affiche le loader le temps qu'une promesse se résolve. */
  async wrap<T>(task: Promise<T> | (() => Promise<T>)): Promise<T> {
    this.start();
    try {
      const result = await (typeof task === 'function' ? task() : task);
      this.complete();
      return result;
    } catch (error) {
      this.stop();
      throw error;
    }
  }

  private mount(): HTMLElement {
    const doc = (this.opts.container ?? document.body).ownerDocument;
    injectStyles(doc);
    const uid = String(++uidCounter);
    const drink = DRINKS[this.opts.drink];

    const root = doc.createElement('div');
    root.className = 'litha-overlay';
    if (drink.liquid) root.style.setProperty('--litha-coffee', drink.liquid);
    if (drink.topping) root.style.setProperty('--litha-foam', drink.topping);
    for (const [key, value] of Object.entries(this.opts.colors ?? {})) {
      const cssVar = COLOR_VARS[key as keyof LithaColors];
      if (cssVar && value) root.style.setProperty(cssVar, value);
    }
    root.innerHTML = `
<div class="litha-dialog" role="dialog" aria-modal="true" aria-labelledby="litha-title-${uid}" tabindex="-1">
  <h2 class="litha-title" id="litha-title-${uid}"></h2>
  <div class="litha-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100"
    aria-label="${drink.label} en préparation">${machineSvg(drink, uid)}</div>
  <p class="litha-message" aria-hidden="true"></p>
  <p class="litha-percent" aria-hidden="true"></p>
  <p class="litha-sr" role="status"></p>
  <button type="button" class="litha-close" hidden></button>
</div>`;
    this.query<HTMLElement>('.litha-title', root).textContent = this.opts.title;
    const closeBtn = this.query<HTMLButtonElement>('.litha-close', root);
    closeBtn.textContent = this.opts.closeLabel;
    closeBtn.addEventListener('click', () => this.onCloseClick());

    this.previousFocus = doc.activeElement;
    (this.opts.container ?? doc.body).appendChild(root);
    this.root = root;
    doc.addEventListener('keydown', this.onKeydown, true);
    this.query<HTMLElement>('.litha-dialog').focus();
    // Laisse le navigateur peindre l'état initial avant le fondu.
    requestAnimationFrame(() => root.classList.add('litha-visible'));
    return root;
  }

  private render(): void {
    const root = this.root;
    if (!root) return;
    const ready = this.state === 'ready';
    // Sans tasse, rien ne remplit le verre : il arrivera vide.
    root.style.setProperty('--litha-fill', this.oops ? '0' : this.fill.toFixed(3));
    root.classList.toggle('litha-oops', this.oops);
    root.classList.toggle('litha-pouring', this.state === 'pouring');
    root.classList.toggle('litha-ready', ready);

    const bar = this.query<HTMLElement>('.litha-progress');
    if (this.determinate || ready) {
      bar.setAttribute('aria-valuenow', String(Math.round(this.fill * 100)));
    } else {
      bar.removeAttribute('aria-valuenow');
    }

    const messages = this.opts.messages;
    this.query<HTMLElement>('.litha-message').textContent = ready
      ? this.opts.readyMessage
      : this.flash
        ? this.flash
        : messages && messages.length
        ? messages[this.messageIndex % messages.length]
        : '';
    this.query<HTMLElement>('.litha-percent').textContent =
      this.opts.showPercent && this.determinate ? `${Math.round(this.fill * 100)} %` : '';
    this.query<HTMLElement>('.litha-sr').textContent = ready ? this.opts.readyMessage : '';
    this.query<HTMLButtonElement>('.litha-close').hidden = !ready;
  }

  private startMessageRotation(): void {
    clearInterval(this.messageTimer);
    const messages = this.opts.messages;
    if (!messages || messages.length < 2) return;
    this.messageTimer = setInterval(() => {
      this.messageIndex = (this.messageIndex + 1) % messages.length;
      this.flash = null;
      this.render();
    }, this.opts.messageInterval);
  }

  private endOops(): void {
    this.oops = false;
    this.flash = OOPS_MESSAGE;
    // Repart de zéro pour laisser le message d'excuse affiché un intervalle complet.
    this.startMessageRotation();
    this.render();
  }

  private onCloseClick(): void {
    const target = this.opts.redirectTo;
    this.stop();
    if (target) window.location.assign(target);
  }

  // Piège le focus dans la modale ; Échap ferme une fois le café prêt.
  private onKeydown = (event: KeyboardEvent): void => {
    if (!this.root) return;
    if (event.key === 'Escape' && this.state === 'ready') {
      event.preventDefault();
      this.stop();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const btn = this.query<HTMLButtonElement>('.litha-close');
      (btn.hidden ? this.query<HTMLElement>('.litha-dialog') : btn).focus();
    }
  };

  private clearTimers(): void {
    clearInterval(this.tickTimer);
    clearInterval(this.messageTimer);
    clearTimeout(this.closeTimer);
    clearTimeout(this.oopsTimer);
    this.tickTimer = this.messageTimer = this.closeTimer = this.oopsTimer = undefined;
  }

  private query<T extends Element>(selector: string, root: ParentNode | null = this.root): T {
    const el = root?.querySelector<T>(selector);
    if (!el) throw new Error(`[litha-espresso] Élément introuvable : ${selector}`);
    return el;
  }
}

/** Raccourci : `createLoader(options).start()`. */
export function createLoader(options?: LithaLoaderOptions): LithaLoader {
  return new LithaLoader(options);
}
