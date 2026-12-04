import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LithaLoader, drinkIcon } from '../src';

const overlay = () => document.querySelector<HTMLElement>('.litha-overlay');
const bar = () => document.querySelector<HTMLElement>('[role="progressbar"]')!;
const status = () => document.querySelector('[role="status"]')!.textContent;
const closeBtn = () => document.querySelector<HTMLButtonElement>('.litha-close')!;
// Dézoom puis zoom sur l'écoulement.
const ZOOMS = 2200;
// Protection du menu juste après l'ouverture.
const GUARD = 400;

describe('LithaLoader', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  describe('menu des boissons', () => {
    it('ouvre une modale accessible sur le menu 2 × 2', () => {
      const loader = new LithaLoader().start();
      const dialog = document.querySelector('[role="dialog"]')!;
      expect(dialog.getAttribute('aria-modal')).toBe('true');
      expect(overlay()!.classList.contains('litha-choosing')).toBe(true);
      const items = document.querySelectorAll<HTMLButtonElement>('.litha-menu-item');
      expect([...items].map((b) => b.dataset.drink)).toEqual(['espresso', 'lungo', 'cappuccino', 'latte']);
      expect(document.activeElement).toBe(items[0]);
      expect(items[3].querySelector('.litha-icon svg')).not.toBeNull();
      expect(items[3].querySelector('.litha-menu-label')!.textContent).toBe('Latte macchiato');
      loader.stop();
      expect(overlay()).toBeNull();
    });

    it('après le choix, zoome sur l’écoulement puis verse la boisson choisie', () => {
      const onChoose = vi.fn();
      const loader = new LithaLoader({ oopsChance: 0, onChoose }).start();
      vi.advanceTimersByTime(GUARD);
      document.querySelector<HTMLButtonElement>('[data-drink="latte"]')!.click();
      expect(loader.drink).toBe('latte');
      expect(onChoose).toHaveBeenCalledWith('latte');
      expect(overlay()!.classList.contains('litha-chosen')).toBe(true);
      expect(overlay()!.classList.contains('litha-pouring')).toBe(false);
      vi.advanceTimersByTime(ZOOMS);
      expect(overlay()!.classList.contains('litha-pouring')).toBe(true);
      expect(bar().getAttribute('aria-label')).toBe('Latte macchiato en préparation');
    });

    it('attend le choix : rien ne se passe sans clic', () => {
      const loader = new LithaLoader().start();
      loader.setProgress(40);
      vi.advanceTimersByTime(60_000);
      expect(overlay()!.classList.contains('litha-choosing')).toBe(true);
      expect(document.querySelector('.litha-percent')!.textContent).toBe('');
      expect(loader.drink).toBe('espresso');
    });

    it("ignore un clic juste après l'ouverture", () => {
      new LithaLoader().start();
      document.querySelector<HTMLButtonElement>('[data-drink="lungo"]')!.click();
      expect(overlay()!.classList.contains('litha-choosing')).toBe(true);
    });

    it('sert la boisson par défaut après menuTimeout, si demandé', () => {
      const loader = new LithaLoader({ drink: 'lungo', menu: true, menuTimeout: 3000 }).start();
      vi.advanceTimersByTime(3000 + ZOOMS);
      expect(loader.drink).toBe('lungo');
      expect(overlay()!.classList.contains('litha-pouring')).toBe(true);
    });

    it('un chargement fini pendant le choix fait quand même couler le café', () => {
      const loader = new LithaLoader({ oopsChance: 0 }).start();
      loader.complete();
      expect(overlay()!.classList.contains('litha-ready')).toBe(false);
      loader.choose('espresso');
      vi.advanceTimersByTime(ZOOMS);
      expect(overlay()!.classList.contains('litha-pouring')).toBe(true);
      vi.advanceTimersByTime(1400);
      expect(overlay()!.classList.contains('litha-ready')).toBe(true);
    });

    it('fournir `drink` saute le menu', () => {
      new LithaLoader({ drink: 'cappuccino' }).start();
      expect(overlay()!.classList.contains('litha-pouring')).toBe(true);
    });
  });

  describe('écoulement', () => {
    it('remplit le verre en mode indéterminé sans dépasser le plafond', () => {
      new LithaLoader({ drink: 'espresso', oopsChance: 0 }).start();
      expect(bar().hasAttribute('aria-valuenow')).toBe(false);
      vi.advanceTimersByTime(60_000);
      const fill = Number(overlay()!.style.getPropertyValue('--litha-fill'));
      expect(fill).toBeGreaterThan(0.8);
      expect(fill).toBeLessThan(1);
    });

    it('suit une progression réelle et borne les valeurs', () => {
      const loader = new LithaLoader({ drink: 'espresso' }).start();
      loader.setProgress(42);
      expect(bar().getAttribute('aria-valuenow')).toBe('42');
      expect(loader.progress).toBe(42);
      loader.setProgress(-10);
      expect(loader.progress).toBe(0);
    });

    it('oublie parfois la tasse puis la ramène vide', () => {
      new LithaLoader({ drink: 'espresso', oopsChance: 1 }).start().setProgress(30);
      expect(overlay()!.classList.contains('litha-oops')).toBe(true);
      expect(overlay()!.style.getPropertyValue('--litha-fill')).toBe('0');
      vi.advanceTimersByTime(1800);
      expect(overlay()!.classList.contains('litha-oops')).toBe(false);
      expect(overlay()!.classList.contains('litha-spilled')).toBe(true);
      expect(document.querySelector('.litha-message')!.textContent).toMatch(/oublié la tasse/);
      expect(overlay()!.style.getPropertyValue('--litha-fill')).toBe('0.300');
    });

    it("n'oublie jamais la tasse avec oopsChance: 0", () => {
      new LithaLoader({ drink: 'espresso', oopsChance: 0 }).start();
      expect(overlay()!.classList.contains('litha-spilled')).toBe(false);
    });
  });

  describe('fin et service', () => {
    it('attend le clic sur « Déguster », sert la tasse sur le comptoir puis se ferme', () => {
      const onClose = vi.fn();
      const loader = new LithaLoader({ drink: 'espresso', readyMessage: 'Prêt', onClose }).start();
      loader.setProgress(100);
      expect(overlay()!.classList.contains('litha-ready')).toBe(true);
      expect(closeBtn().hidden).toBe(false);
      expect(status()).toBe('Prêt');
      vi.advanceTimersByTime(60_000);
      expect(loader.isOpen).toBe(true);
      expect(document.activeElement).toBe(closeBtn());

      closeBtn().click();
      expect(document.querySelector('.litha-counter')).not.toBeNull();
      expect(document.querySelector('.litha-chocolate')).not.toBeNull();
      expect(document.querySelector('.litha-served-cup .litha-icon')).not.toBeNull();
      vi.advanceTimersByTime(5000);
      expect(loader.isOpen).toBe(false);
      expect(onClose).toHaveBeenCalledOnce();
    });

    it('onServed est appelé une seule fois, une fois le fond couvert après la pose de la tasse', () => {
      const onServed = vi.fn();
      new LithaLoader({ drink: 'espresso', onServed }).start().complete();
      closeBtn().click();
      expect(onServed).not.toHaveBeenCalled();
      // jsdom n'anime pas : la tasse est posée tout de suite, puis le fond se couvre.
      vi.advanceTimersByTime(0);
      expect(overlay()!.classList.contains('litha-covering')).toBe(true);
      expect(onServed).not.toHaveBeenCalled();
      vi.advanceTimersByTime(450);
      expect(onServed).toHaveBeenCalledOnce();
      vi.advanceTimersByTime(10_000);
      expect(onServed).toHaveBeenCalledOnce();
    });

    it("attend la promesse d'onServed avant de révéler la page (plongée)", async () => {
      // jsdom n'anime rien : un animate minimal fait emprunter le chemin de la plongée,
      // et permet de repérer le fondu final de la fenêtre (opacité 1 → 0).
      const fades: Element[] = [];
      Element.prototype.animate = function (this: Element, frames: unknown) {
        const json = JSON.stringify(frames);
        if (this.classList.contains('litha-overlay') && json === '[{"opacity":1},{"opacity":0}]') fades.push(this);
        return {} as Animation;
      } as Element['animate'];
      try {
        let pageAffichee!: () => void;
        const onServed = vi.fn(() => new Promise<void>((resolve) => (pageAffichee = resolve)));
        const loader = new LithaLoader({ drink: 'cappuccino', onServed, oopsChance: 0 }).start().complete();
        closeBtn().click();
        // Service, plongée, puis changement de page (avant le délai de sécurité de 2 s).
        await vi.advanceTimersByTimeAsync(3500);
        expect(onServed).toHaveBeenCalledOnce();
        // Nouvelle page pas encore affichée : la scène reste, le fondu n'a pas commencé.
        await vi.advanceTimersByTimeAsync(1000);
        expect(fades).toHaveLength(0);
        expect(loader.isOpen).toBe(true);
        pageAffichee();
        await vi.advanceTimersByTimeAsync(1000);
        expect(fades).toHaveLength(1);
        expect(loader.isOpen).toBe(false);
      } finally {
        delete (Element.prototype as { animate?: unknown }).animate;
      }
    });

    it("n'attend pas indéfiniment une promesse d'onServed qui ne se résout jamais", async () => {
      const fades: Element[] = [];
      Element.prototype.animate = function (this: Element, frames: unknown) {
        if (this.classList.contains('litha-overlay') && JSON.stringify(frames) === '[{"opacity":1},{"opacity":0}]') fades.push(this);
        return {} as Animation;
      } as Element['animate'];
      try {
        const loader = new LithaLoader({ drink: 'cappuccino', onServed: () => new Promise(() => {}), oopsChance: 0 })
          .start()
          .complete();
        closeBtn().click();
        await vi.advanceTimersByTimeAsync(10_000);
        expect(fades).toHaveLength(1);
        expect(loader.isOpen).toBe(false);
      } finally {
        delete (Element.prototype as { animate?: unknown }).animate;
      }
    });

    it('onServed est appelé même si le service est sauté', () => {
      const onServed = vi.fn();
      new LithaLoader({ drink: 'espresso', onServed }).start().complete();
      closeBtn().click();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(onServed).toHaveBeenCalledOnce();
      const direct = vi.fn();
      new LithaLoader({ drink: 'espresso', serve: false, onServed: direct }).start().complete();
      closeBtn().click();
      expect(direct).toHaveBeenCalledOnce();
    });

    it('serve: false ferme directement au clic', () => {
      const loader = new LithaLoader({ drink: 'espresso', serve: false }).start().complete();
      closeBtn().click();
      expect(loader.isOpen).toBe(false);
      expect(document.querySelector('.litha-counter')).toBeNull();
    });

    it("Échap pendant le service saute l'animation", () => {
      const loader = new LithaLoader({ drink: 'espresso' }).start().complete();
      closeBtn().click();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(loader.isOpen).toBe(false);
    });

    it('se ferme seul après autoClose', () => {
      new LithaLoader({ drink: 'espresso', autoClose: 500 }).start().complete();
      vi.advanceTimersByTime(499);
      expect(overlay()).not.toBeNull();
      vi.advanceTimersByTime(1);
      expect(overlay()).toBeNull();
    });

    it('wrap() termine sur succès et ferme sur erreur', async () => {
      const loader = new LithaLoader({ drink: 'espresso' });
      await expect(loader.wrap(Promise.resolve(7))).resolves.toBe(7);
      expect(overlay()!.classList.contains('litha-ready')).toBe(true);
      loader.stop();
      await expect(loader.wrap(Promise.reject(new Error('ko')))).rejects.toThrow('ko');
      expect(loader.isOpen).toBe(false);
    });
  });

  describe('personnalisation', () => {
    it('applique les couleurs personnalisées, prioritaires sur celles de la boisson', () => {
      new LithaLoader({ drink: 'latte', colors: { accent: 'red', coffee: 'black' } }).start();
      expect(overlay()!.style.getPropertyValue('--litha-accent')).toBe('red');
      expect(overlay()!.style.getPropertyValue('--litha-coffee')).toBe('black');
    });

    it('message final propre à la boisson, sauf surcharge', () => {
      new LithaLoader({ drink: 'latte' }).start().complete();
      expect(status()).toBe('Votre latte macchiato est prêt !');
      document.body.innerHTML = '';
      new LithaLoader({ drink: 'latte', readyMessage: 'Miam' }).start().complete();
      expect(status()).toBe('Miam');
    });

    it('mode lundi : messages en majuscules et débordement, sans titre ni message spéciaux', () => {
      new LithaLoader({ mode: 'monday', drink: 'espresso', oopsChance: 0 }).start();
      expect(overlay()!.classList.contains('litha-monday')).toBe(true);
      expect(document.querySelector('.litha-title')!.textContent).toBe('Chargement…');
      expect(document.querySelector('.litha-message')!.textContent).toBe('CAFÉ. MAINTENANT.');
      expect(document.querySelector('.litha-overflow')).not.toBeNull();
    });

    it("aucun cœur dans la machine ; la cruche le verse au service, pour l'espresso et le café long", () => {
      for (const drink of ['espresso', 'lungo', 'cappuccino', 'latte'] as const) {
        document.body.innerHTML = '';
        new LithaLoader({ drink }).start().complete();
        expect(document.querySelector('.litha-svg .litha-art')).toBeNull();
        closeBtn().click();
        const served = document.querySelector('.litha-served-cup')!;
        const withArt = drink === 'espresso' || drink === 'lungo';
        expect(served.querySelector('.litha-art') !== null).toBe(withArt);
        expect(document.querySelector('.litha-jug') !== null).toBe(withArt);
        // jsdom n'anime pas : le cœur est révélé directement.
        expect(served.querySelector('.litha-poured') !== null).toBe(withArt);
        vi.advanceTimersByTime(10_000);
      }
    });

    it('drinkIcon dessine la tasse prête, sans machine, et filtre les couleurs', () => {
      document.body.innerHTML = drinkIcon('cappuccino');
      expect(document.querySelector('.litha-icon.litha-ready')).not.toBeNull();
      expect(document.querySelector('.litha-art')).toBeNull();
      expect(document.querySelector('.litha-machine')).toBeNull();
      document.body.innerHTML = drinkIcon('latte', { coffee: 'red"><script>' });
      const icon = document.querySelector<HTMLElement>('.litha-icon')!;
      expect(icon.style.getPropertyValue('--litha-coffee')).toBe('redscript');
    });

    it('refuse une boisson inconnue', () => {
      // @ts-expect-error valeur invalide volontaire
      expect(() => new LithaLoader({ drink: 'mojito' })).toThrow();
    });
  });
});
