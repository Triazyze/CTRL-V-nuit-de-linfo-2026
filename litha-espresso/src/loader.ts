import { DRINKS, type Drink, type DrinkName } from './drinks';
import {
  CHOOSE_MESSAGE,
  DEFAULT_MESSAGES,
  DEFAULT_READY_MESSAGE,
  MONDAY_MESSAGES,
  OOPS_MESSAGE,
} from './messages';
import { injectStyles } from './styles';
import { MACHINE_H, MACHINE_W, SCREEN, SHOTS, machineSvg, type Shot } from './template';
import { createPourSound, type PourSound } from './sound';
import { COLOR_VARS, type LithaColors } from './colors';
import { drinkIcon } from './icon';
import { DIVE_COVERED_MS, DIVE_FADE_MS, DIVE_MS, diveIntoCup, fadeDuringDive, serveCup } from './serve';

export type { LithaColors } from './colors';

export interface LithaLoaderOptions {
  /** Boisson servie sans menu, ou si l'utilisateur ne choisit pas à temps. Défaut : `'espresso'`. */
  drink?: DrinkName;
  /** Menu des boissons sur l'écran de la machine. Défaut : `true`, sauf si `drink` est fourni. */
  menu?: boolean;
  /** Sans choix au bout de ce délai (ms), `drink` est servie. Défaut : `0` (attendre le clic). */
  menuTimeout?: number;
  /** Appelé quand l'utilisateur a choisi sa boisson (pour lancer le chargement à ce moment-là). */
  onChoose?: (drink: DrinkName) => void;
  /** `'monday'` : mode « Lundi matin » (machine plus grosse qui tremble, café qui déborde). */
  mode?: 'normal' | 'monday';
  /** Titre de la fenêtre. Défaut : `'Chargement…'`. */
  title?: string;
  /** Messages affichés à tour de rôle, ou `false` pour n'en afficher aucun. */
  messages?: readonly string[] | false;
  /** Délai entre deux messages, en ms. Défaut : 2500. */
  messageInterval?: number;
  /** Message affiché pendant le choix de la boisson. */
  chooseMessage?: string;
  /** Message affiché quand le café est prêt. */
  readyMessage?: string;
  /** Libellé du bouton de fermeture. Défaut : `'Déguster'`. */
  closeLabel?: string;
  /** Fermeture automatique après `complete()`, en ms. Défaut : `false` (attendre le clic). */
  autoClose?: number | false;
  /** Probabilité (0 à 1) que la machine oublie la tasse au démarrage. Défaut : 0.1 (1 fois sur 10). */
  oopsChance?: number;
  /** Page vers laquelle rediriger au clic sur le bouton. Sans valeur, on revient sur la page. */
  redirectTo?: string;
  /**
   * Appelé quand la tasse se pose sur le comptoir. Idéal pour changer de page dans
   * une application monopage : la nouvelle page apparaît derrière, puis le fondu la révèle.
   * S'il renvoie une promesse, le fondu attend qu'elle soit résolue (2 s au plus) : renvoyez-en
   * une qui se résout quand la nouvelle page est affichée pour une transition parfaite.
   */
  onServed?: () => void | Promise<unknown>;
  /** Au clic sur le bouton, la tasse est servie sur un comptoir avant le fondu. Défaut : `true`. */
  serve?: boolean;
  /**
   * Transition de fin, après le service : `'dive'` plonge dans la tasse (la boisson envahit
   * l'écran puis se dissout), `'fade'` couvre puis efface la scène en fondu. Défaut : `'dive'`.
   */
  transition?: 'dive' | 'fade';
  /** Message affiché au-dessus de la tasse servie. Défaut : `'Bonne dégustation !'`. */
  servedMessage?: string;
  /** Affiche le pourcentage en mode progression. Défaut : `true`. */
  showPercent?: boolean;
  colors?: LithaColors;
  /** Ambiance sonore (Web Audio). Désactivée par défaut. */
  sound?: boolean;
  /** Élément parent. Défaut : `document.body`. */
  container?: HTMLElement;
  /** Appelé une fois la fenêtre fermée. */
  onClose?: () => void;
}

type State = 'idle' | 'choosing' | 'zooming' | 'pouring' | 'ready' | 'serving';

// Plafond de la fausse progression en mode indéterminé : le verre ne se
// remplit jamais complètement tant que `complete()` n'a pas été appelé.
const INDETERMINATE_CAP = 0.9;
const TICK_MS = 200;
// Durée pendant laquelle le café coule sans tasse avant qu'elle n'arrive.
const OOPS_MS = 1800;
// Durée de chaque mouvement de caméra (dézoom, puis zoom sur l'écoulement).
const ZOOM_MS = 1100;
// L'arrière-plan suit la caméra avec ce coefficient : il paraît plus loin (parallaxe).
const PARALLAX = 0.3;
// Écoulement minimal quand le chargement s'est terminé pendant le choix.
const CATCH_UP_MS = 1400;
// Durée du fondu final, vers la page actuelle ou la page suivante.
const LEAVE_MS = 700;
// Avec `onServed`, le fond devient opaque avant le changement de page : il se fait caché.
const COVER_MS = 450;
// Attente maximale de la promesse renvoyée par `onServed` avant de révéler la page.
const SERVED_WAIT_MS = 2000;
// Le menu ignore les clics juste après l'ouverture : la touche ou le clic qui a
// lancé la machine ne doit pas choisir une boisson à la place de l'utilisateur.
const MENU_GUARD_MS = 400;

let uidCounter = 0;

type Options = Required<
  Omit<LithaLoaderOptions, 'colors' | 'container' | 'onClose' | 'onChoose' | 'onServed' | 'redirectTo' | 'readyMessage'>
> &
  Pick<
    LithaLoaderOptions,
    'colors' | 'container' | 'onClose' | 'onChoose' | 'onServed' | 'redirectTo' | 'readyMessage'
  >;

export class LithaLoader {
  private readonly opts: Options;
  private root: HTMLElement | null = null;
  private state: State = 'idle';
  private uid = '';
  private shotName: Shot = 'full';
  private fill = 0;
  private determinate = false;
  /** Le chargement s'est terminé avant que le café ne coule. */
  private loaded = false;
  private tickTimer: ReturnType<typeof setInterval> | undefined;
  private messageTimer: ReturnType<typeof setInterval> | undefined;
  private closeTimer: ReturnType<typeof setTimeout> | undefined;
  private oopsTimer: ReturnType<typeof setTimeout> | undefined;
  private serveTimer: ReturnType<typeof setTimeout> | undefined;
  private menuTimer: ReturnType<typeof setTimeout> | undefined;
  private zoomTimer: ReturnType<typeof setTimeout> | undefined;
  private movingTimer: ReturnType<typeof setTimeout> | undefined;
  private pourTimer: ReturnType<typeof setTimeout> | undefined;
  private oops = false;
  /** Message ponctuel affiché jusqu'à la prochaine rotation. */
  private flash: string | null = null;
  private messageIndex = 0;
  private previousFocus: Element | null = null;
  private sound: PourSound | null = null;
  private openedAt = 0;
  private served = false;

  constructor(options: LithaLoaderOptions = {}) {
    this.opts = {
      drink: 'espresso',
      menu: options.drink === undefined,
      menuTimeout: 0,
      title: 'Chargement…',
      messages: DEFAULT_MESSAGES,
      messageInterval: 2500,
      chooseMessage: CHOOSE_MESSAGE,
      closeLabel: 'Déguster',
      autoClose: false,
      showPercent: true,
      sound: false,
      oopsChance: 0.1,
      mode: 'normal',
      serve: true,
      transition: 'dive',
      servedMessage: 'Bonne dégustation !',
      ...options,
    };
    if (!DRINKS[this.opts.drink]) {
      throw new Error(`[litha-espresso] Boisson inconnue : "${this.opts.drink}"`);
    }
    if (options.messages === undefined && this.opts.mode === 'monday') this.opts.messages = MONDAY_MESSAGES;
  }

  get isOpen(): boolean {
    return this.root !== null;
  }

  get progress(): number | null {
    return this.determinate ? Math.round(this.fill * 100) : null;
  }

  /** Boisson en cours (celle choisie dans le menu, ou celle par défaut). */
  get drink(): DrinkName {
    return this.opts.drink;
  }

  /** Ouvre la fenêtre : menu des boissons, ou directement l'écoulement si `menu: false`. */
  start(): this {
    if (this.root) return this;
    this.fill = 0;
    this.determinate = false;
    this.loaded = false;
    this.flash = null;
    this.messageIndex = 0;
    this.served = false;
    const root = this.mount();
    this.openedAt = Date.now();

    // La progression avance dès l'ouverture, même pendant le choix de la boisson.
    this.tickTimer = setInterval(() => {
      if (this.determinate || this.state === 'ready' || this.state === 'serving') return;
      this.fill += (INDETERMINATE_CAP - this.fill) * 0.04;
      this.render();
    }, TICK_MS);

    if (this.opts.menu) {
      this.state = 'choosing';
      this.shot('menu', true);
      this.render();
      root.querySelector<HTMLButtonElement>('.litha-menu-item')?.focus();
      if (this.opts.menuTimeout > 0) {
        this.menuTimer = setTimeout(() => this.choose(this.opts.drink), this.opts.menuTimeout);
      }
    } else {
      this.shot('pour', true);
      this.startPouring();
    }
    return this;
  }

  /** Choisit la boisson : la caméra dézoome, puis zoome sur l'écoulement. */
  choose(name: DrinkName): this {
    const root = this.root;
    if (!root || this.state !== 'choosing' || !DRINKS[name]) return this;
    clearTimeout(this.menuTimer);
    this.setDrink(name);
    root.classList.add('litha-chosen');
    this.state = 'zooming';
    this.render();
    this.opts.onChoose?.(name);
    if (this.reducedMotion()) {
      this.shot('pour', true);
      this.startPouring();
      return this;
    }
    this.shot('full');
    this.zoomTimer = setTimeout(() => {
      this.shot('pour');
      this.zoomTimer = setTimeout(() => this.startPouring(), ZOOM_MS);
    }, ZOOM_MS);
    return this;
  }

  /** Passe en mode progression réelle. `value` entre 0 et 100. */
  setProgress(value: number): this {
    if (!this.root) this.start();
    if (this.state !== 'choosing' && this.state !== 'zooming' && this.state !== 'pouring') return this;
    this.determinate = true;
    const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
    this.fill = clamped / 100;
    this.render();
    if (clamped >= 100) this.complete();
    return this;
  }

  /** Termine le chargement : le café est prêt (après le choix de la boisson s'il est en cours). */
  complete(): this {
    if (!this.root) return this;
    if (this.state === 'choosing' || this.state === 'zooming') {
      // Le café coulera quand même, juste après le choix.
      this.loaded = true;
      this.determinate = true;
      this.fill = 1;
      this.render();
      return this;
    }
    if (this.state === 'pouring') this.makeReady();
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
    root.ownerDocument.defaultView?.removeEventListener('resize', this.onResize);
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

  private startPouring(): void {
    const root = this.root;
    if (!root) return;
    this.state = 'pouring';
    // Le liquide rattrape la progression déjà accumulée, en douceur.
    root.classList.add('litha-catchup');
    this.pourTimer = setTimeout(() => root.classList.remove('litha-catchup'), CATCH_UP_MS);
    if (Math.random() < this.opts.oopsChance) {
      this.oops = true;
      root.classList.add('litha-spilled');
      this.oopsTimer = setTimeout(() => this.endOops(), OOPS_MS);
    }
    this.startMessageRotation();
    if (this.opts.sound) {
      this.sound = createPourSound();
      this.sound?.start();
    }
    this.render();
    if (this.loaded) {
      this.closeTimer = setTimeout(() => this.makeReady(), (this.oops ? OOPS_MS : 0) + CATCH_UP_MS);
    }
  }

  private makeReady(): void {
    if (!this.root) return;
    this.state = 'ready';
    this.fill = 1;
    this.clearTimers();
    this.oops = false;
    this.sound?.stop(true);
    this.render();
    if (this.opts.autoClose === false) {
      this.query<HTMLButtonElement>('.litha-close').focus();
    } else {
      this.closeTimer = setTimeout(() => this.stop(), this.opts.autoClose);
    }
  }

  private mount(): HTMLElement {
    const doc = (this.opts.container ?? document.body).ownerDocument;
    injectStyles(doc);
    this.uid = String(++uidCounter);
    const uid = this.uid;
    const drink = this.machineDrink();
    const screen = (v: number, total: number) => `${((v / total) * 100).toFixed(3)}%`;

    const root = doc.createElement('div');
    root.className = 'litha-overlay';
    if (this.opts.mode === 'monday') root.classList.add('litha-monday');
    this.applyColors(root, drink);
    const items = (Object.keys(DRINKS) as DrinkName[])
      .map(
        (name) =>
          `<button type="button" class="litha-menu-item" data-drink="${name}">${drinkIcon(name, this.opts.colors)}<span class="litha-menu-label"></span></button>`,
      )
      .join('');
    root.innerHTML = `
<div class="litha-dialog" role="dialog" aria-modal="true" aria-labelledby="litha-title-${uid}" tabindex="-1">
  <h2 class="litha-title" id="litha-title-${uid}"></h2>
  <div class="litha-stage">
    <div class="litha-backdrop"></div>
    <div class="litha-camera">
      <div class="litha-bench"></div>
      ${machineSvg(drink, uid)}
      <div class="litha-menu" role="group" style="left:${screen(SCREEN.x, MACHINE_W)};top:${screen(SCREEN.y, MACHINE_H)};width:${screen(SCREEN.w, MACHINE_W)};height:${screen(SCREEN.h, MACHINE_H)}">
        <p class="litha-menu-title"></p>
        <div class="litha-menu-grid">${items}</div>
      </div>
    </div>
  </div>
  <div class="litha-sr" role="progressbar" aria-valuemin="0" aria-valuemax="100"></div>
  <p class="litha-message" aria-hidden="true"></p>
  <p class="litha-percent" aria-hidden="true"></p>
  <p class="litha-sr litha-status" role="status"></p>
  <button type="button" class="litha-close" hidden></button>
</div>`;
    // Textes insérés via textContent : aucun risque d'injection HTML.
    this.query<HTMLElement>('.litha-title', root).textContent = this.opts.title;
    const menu = this.query<HTMLElement>('.litha-menu', root);
    menu.setAttribute('aria-label', this.opts.chooseMessage);
    this.query<HTMLElement>('.litha-menu-title', menu).textContent = 'Que désirez-vous boire ?';
    menu.querySelectorAll<HTMLButtonElement>('.litha-menu-item').forEach((btn) => {
      const name = btn.dataset.drink as DrinkName;
      this.query<HTMLElement>('.litha-menu-label', btn).textContent = DRINKS[name].label;
      btn.addEventListener('click', () => {
        if (Date.now() - this.openedAt >= MENU_GUARD_MS) this.choose(name);
      });
    });
    const closeBtn = this.query<HTMLButtonElement>('.litha-close', root);
    closeBtn.textContent = this.opts.closeLabel;
    closeBtn.addEventListener('click', () => this.onCloseClick());

    this.previousFocus = doc.activeElement;
    (this.opts.container ?? doc.body).appendChild(root);
    this.root = root;
    this.updateLabel();
    doc.addEventListener('keydown', this.onKeydown, true);
    doc.defaultView?.addEventListener('resize', this.onResize);
    this.query<HTMLElement>('.litha-dialog').focus();
    // Laisse le navigateur peindre l'état initial avant le fondu.
    requestAnimationFrame(() => root.classList.add('litha-visible'));
    return root;
  }

  /** En mode lundi, le verre se remplit à ras bord avant de déborder. */
  private machineDrink(): Drink {
    const drink = DRINKS[this.opts.drink];
    return this.opts.mode === 'monday' ? { ...drink, maxFill: 1 } : drink;
  }

  private applyColors(root: HTMLElement, drink: Drink): void {
    root.style.removeProperty('--litha-coffee');
    root.style.removeProperty('--litha-foam');
    if (drink.liquid) root.style.setProperty('--litha-coffee', drink.liquid);
    if (drink.topping) root.style.setProperty('--litha-foam', drink.topping);
    for (const [key, value] of Object.entries(this.opts.colors ?? {})) {
      const cssVar = COLOR_VARS[key as keyof LithaColors];
      if (cssVar && value) root.style.setProperty(cssVar, value);
    }
  }

  // Redessine la machine avec le verre de la boisson choisie.
  private setDrink(name: DrinkName): void {
    const root = this.root;
    if (!root) return;
    this.opts.drink = name;
    const drink = this.machineDrink();
    this.applyColors(root, drink);
    const svg = this.query<SVGSVGElement>('.litha-svg');
    svg.insertAdjacentHTML('beforebegin', machineSvg(drink, this.uid));
    svg.remove();
    this.updateLabel();
  }

  private updateLabel(): void {
    this.query<HTMLElement>('[role="progressbar"]').setAttribute(
      'aria-label',
      `${DRINKS[this.opts.drink].label} en préparation`,
    );
  }

  private readyMessage(): string {
    return this.opts.readyMessage ?? DRINKS[this.opts.drink].readyMessage ?? DEFAULT_READY_MESSAGE;
  }

  private reducedMotion(): boolean {
    const win = this.root?.ownerDocument.defaultView;
    return win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  // Caméra : cadre une zone de la machine (menu, machine entière, écoulement).
  private shot(name: Shot, instant = false): void {
    this.shotName = name;
    const stage = this.root?.querySelector<HTMLElement>('.litha-stage');
    const camera = this.root?.querySelector<HTMLElement>('.litha-camera');
    const backdrop = this.root?.querySelector<HTMLElement>('.litha-backdrop');
    if (!stage || !camera || !backdrop) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    const unit = width / MACHINE_W;
    const [x, y, w, h] = SHOTS[name];
    const scale = Math.min(width / (w * unit), height / (h * unit));
    const tx = width / 2 - (x + w / 2) * unit * scale;
    const ty = height / 2 - (y + h / 2) * unit * scale;
    // L'arrière-plan bouge moins que la machine : effet de profondeur.
    const depth = 1 + (scale - 1) * PARALLAX;
    const bx = (tx + (width * (scale - 1)) / 2) * PARALLAX;
    const by = (ty + (height * (scale - 1)) / 2) * PARALLAX;
    if (instant) {
      camera.style.transition = backdrop.style.transition = 'none';
    } else {
      // Flou de mouvement le temps du déplacement.
      stage.classList.add('litha-moving');
      clearTimeout(this.movingTimer);
      this.movingTimer = setTimeout(() => stage.classList.remove('litha-moving'), ZOOM_MS * 0.8);
    }
    camera.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${scale.toFixed(4)})`;
    backdrop.style.transform = `translate(${bx.toFixed(2)}px, ${by.toFixed(2)}px) scale(${depth.toFixed(4)})`;
    if (instant) {
      void camera.offsetWidth;
      camera.style.transition = backdrop.style.transition = '';
    }
  }

  private onResize = (): void => this.shot(this.shotName, true);

  private render(): void {
    const root = this.root;
    if (!root) return;
    const state = this.state;
    const ready = state === 'ready';
    const showLiquid = state === 'pouring' || ready;
    // Sans tasse (ou avant le choix), rien ne remplit le verre.
    root.style.setProperty('--litha-fill', this.oops || !showLiquid ? '0' : this.fill.toFixed(3));
    root.classList.toggle('litha-oops', this.oops);
    root.classList.toggle('litha-choosing', state === 'choosing');
    root.classList.toggle('litha-pouring', state === 'pouring');
    root.classList.toggle('litha-ready', ready);

    const bar = this.query<HTMLElement>('[role="progressbar"]');
    if (this.determinate || ready) {
      bar.setAttribute('aria-valuenow', String(Math.round(this.fill * 100)));
    } else {
      bar.removeAttribute('aria-valuenow');
    }

    const messages = this.opts.messages;
    let message = '';
    if (ready) message = this.readyMessage();
    else if (state === 'choosing') message = this.opts.chooseMessage;
    else if (state === 'zooming') message = DRINKS[this.opts.drink].label;
    else if (this.flash) message = this.flash;
    else if (messages && messages.length) message = messages[this.messageIndex % messages.length];
    this.query<HTMLElement>('.litha-message').textContent = message;
    this.query<HTMLElement>('.litha-percent').textContent =
      this.opts.showPercent && this.determinate && showLiquid ? `${Math.round(this.fill * 100)} %` : '';
    this.query<HTMLElement>('.litha-status').textContent = ready ? this.readyMessage() : '';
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

  // Clic sur « Déguster » : la tasse est servie sur le comptoir, puis fondu.
  private onCloseClick(): void {
    const root = this.root;
    if (!root || this.state !== 'ready') return;
    if (!this.opts.serve) {
      this.finish();
      return;
    }
    this.state = 'serving';
    clearTimeout(this.closeTimer);
    root.classList.add('litha-serving');
    this.query<HTMLElement>('.litha-status').textContent = this.opts.servedMessage;
    const { duration, landed, dive } = serveCup(root, {
      drink: this.opts.drink,
      colors: this.opts.colors,
      message: this.opts.servedMessage,
      reduced: this.reducedMotion(),
    });
    if (dive && this.opts.transition === 'dive') {
      this.serveTimer = setTimeout(() => {
        diveIntoCup(root, dive);
        if (this.opts.redirectTo) {
          // Vers une autre page : on plonge jusqu'au bout, puis le navigateur change de page.
          this.serveTimer = setTimeout(() => this.finish(), DIVE_MS);
          return;
        }
        // La page change quand la crème remplit l'écran (aucun flash de fond). Le fondu ne
        // commence qu'une fois la nouvelle page affichée, sinon on reverrait l'ancienne.
        this.serveTimer = setTimeout(() => {
          void this.notifyServed().then(() => {
            if (this.root !== root) return;
            fadeDuringDive(root);
            this.serveTimer = setTimeout(() => this.finish(), DIVE_FADE_MS);
          });
        }, DIVE_COVERED_MS);
      }, dive.at);
      return;
    }
    if (this.opts.onServed) {
      // Le fond se couvre quand la tasse touche le comptoir, puis l'application change de page derrière.
      this.closeTimer = setTimeout(() => {
        root.classList.add('litha-covering');
        this.closeTimer = setTimeout(() => this.notifyServed(), COVER_MS);
      }, landed);
    }
    this.serveTimer = setTimeout(() => this.leave(), duration);
  }

  private leave(): void {
    const root = this.root;
    if (!root) return;
    // Vers une autre page : fondu vers la couleur de fond. Sinon : la page actuelle réapparaît.
    root.classList.add(this.opts.redirectTo ? 'litha-leaving-to' : 'litha-leaving');
    this.serveTimer = setTimeout(() => this.finish(), LEAVE_MS);
  }

  /** Prévient l'application une seule fois que la tasse est servie. */
  private notifyServed(): Promise<void> {
    if (this.served) return Promise.resolve();
    this.served = true;
    const result = this.opts.onServed?.();
    if (!(result instanceof Promise)) return Promise.resolve();
    // On n'attend pas indéfiniment une application qui ne répondrait pas.
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, SERVED_WAIT_MS));
    return Promise.race([result.then(() => undefined, () => undefined), timeout]);
  }

  private finish(): void {
    const target = this.opts.redirectTo;
    // Service sauté (Échap, `serve: false`) : l'application doit quand même changer de page.
    this.notifyServed();
    this.stop();
    if (target) window.location.assign(target);
  }

  /** Éléments atteignables au clavier selon l'étape. */
  private focusables(): HTMLElement[] {
    if (this.state === 'choosing') {
      return Array.from(this.root?.querySelectorAll<HTMLElement>('.litha-menu-item') ?? []);
    }
    if (this.state === 'ready') return [this.query<HTMLElement>('.litha-close')];
    return [];
  }

  // Piège le focus dans la modale ; Échap ferme une fois le café prêt.
  private onKeydown = (event: KeyboardEvent): void => {
    if (!this.root) return;
    if (event.key === 'Escape' && this.state === 'ready') {
      event.preventDefault();
      this.stop();
    } else if (event.key === 'Escape' && this.state === 'serving') {
      // Échap pendant le service : on saute l'animation.
      event.preventDefault();
      this.finish();
    } else if (event.key === 'Tab') {
      event.preventDefault();
      const items = this.focusables();
      if (!items.length) {
        this.query<HTMLElement>('.litha-dialog').focus();
        return;
      }
      const index = items.indexOf(this.root.ownerDocument.activeElement as HTMLElement);
      const next = (index + (event.shiftKey ? -1 : 1) + items.length) % items.length;
      items[index === -1 ? 0 : next].focus();
    }
  };

  private clearTimers(): void {
    clearInterval(this.tickTimer);
    clearInterval(this.messageTimer);
    for (const timer of [
      this.closeTimer,
      this.oopsTimer,
      this.serveTimer,
      this.menuTimer,
      this.zoomTimer,
      this.pourTimer,
      this.movingTimer,
    ]) {
      clearTimeout(timer);
    }
    this.tickTimer = this.messageTimer = undefined;
    this.closeTimer = this.oopsTimer = this.serveTimer = undefined;
    this.menuTimer = this.zoomTimer = this.pourTimer = this.movingTimer = undefined;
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
