import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LithaLoader } from '../src';

const overlay = () => document.querySelector<HTMLElement>('.litha-overlay');
const bar = () => document.querySelector<HTMLElement>('[role="progressbar"]')!;

describe('LithaLoader', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('ouvre une modale accessible au start et la retire au stop', () => {
    const loader = new LithaLoader().start();
    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(document.activeElement).toBe(dialog);
    expect(loader.isOpen).toBe(true);
    loader.stop();
    expect(overlay()).toBeNull();
    expect(loader.isOpen).toBe(false);
  });

  it('remplit le verre en mode indéterminé sans dépasser le plafond', () => {
    new LithaLoader().start();
    expect(bar().hasAttribute('aria-valuenow')).toBe(false);
    vi.advanceTimersByTime(60_000);
    const fill = Number(overlay()!.style.getPropertyValue('--litha-fill'));
    expect(fill).toBeGreaterThan(0.8);
    expect(fill).toBeLessThan(1);
  });

  it('suit une progression réelle et borne les valeurs', () => {
    const loader = new LithaLoader({ autoClose: false }).start();
    loader.setProgress(42);
    expect(bar().getAttribute('aria-valuenow')).toBe('42');
    expect(loader.progress).toBe(42);
    loader.setProgress(-10);
    expect(loader.progress).toBe(0);
  });

  it('affiche le café prêt à 100 % puis se ferme via le bouton', () => {
    const onClose = vi.fn();
    const loader = new LithaLoader({ autoClose: false, readyMessage: 'Prêt', onClose }).start();
    loader.setProgress(100);
    expect(overlay()!.classList.contains('litha-ready')).toBe(true);
    const btn = document.querySelector<HTMLButtonElement>('.litha-close')!;
    expect(btn.hidden).toBe(false);
    expect(document.querySelector('[role="status"]')!.textContent).toBe('Prêt');
    btn.click();
    expect(loader.isOpen).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('attend le clic par défaut une fois le café prêt', () => {
    const loader = new LithaLoader().start().complete();
    vi.advanceTimersByTime(60_000);
    expect(loader.isOpen).toBe(true);
    expect(document.activeElement).toBe(document.querySelector('.litha-close'));
  });

  it('se ferme seul après autoClose', () => {
    new LithaLoader({ autoClose: 500 }).start().complete();
    vi.advanceTimersByTime(499);
    expect(overlay()).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(overlay()).toBeNull();
  });

  it('applique les couleurs personnalisées', () => {
    new LithaLoader({ colors: { accent: 'red' } }).start();
    expect(overlay()!.style.getPropertyValue('--litha-accent')).toBe('red');
  });

  it('wrap() termine sur succès et ferme sur erreur', async () => {
    const loader = new LithaLoader({ autoClose: false });
    await expect(loader.wrap(Promise.resolve(7))).resolves.toBe(7);
    expect(overlay()!.classList.contains('litha-ready')).toBe(true);
    loader.stop();
    await expect(loader.wrap(Promise.reject(new Error('ko')))).rejects.toThrow('ko');
    expect(loader.isOpen).toBe(false);
  });

  it('adapte couleur et messages à la boisson, sauf surcharge', () => {
    new LithaLoader({ drink: 'tea', autoClose: false }).start().complete();
    expect(overlay()!.style.getPropertyValue('--litha-coffee')).toBe('#b5651d');
    expect(document.querySelector('[role="status"]')!.textContent).toBe('Votre thé est prêt !');
    document.body.innerHTML = '';
    new LithaLoader({ drink: 'chocolate', readyMessage: 'Miam', colors: { coffee: 'black' } })
      .start()
      .complete();
    expect(overlay()!.style.getPropertyValue('--litha-coffee')).toBe('black');
    expect(document.querySelector('[role="status"]')!.textContent).toBe('Miam');
  });

  it('oublie parfois la tasse puis la ramène vide', () => {
    new LithaLoader({ oopsChance: 1 }).start().setProgress(30);
    expect(overlay()!.classList.contains('litha-oops')).toBe(true);
    expect(overlay()!.style.getPropertyValue('--litha-fill')).toBe('0');
    vi.advanceTimersByTime(1800);
    expect(overlay()!.classList.contains('litha-oops')).toBe(false);
    expect(overlay()!.classList.contains('litha-spilled')).toBe(true);
    expect(document.querySelector('.litha-message')!.textContent).toMatch(/oublié la tasse/);
    expect(overlay()!.style.getPropertyValue('--litha-fill')).toBe('0.300');
    vi.advanceTimersByTime(2499);
    expect(document.querySelector('.litha-message')!.textContent).toMatch(/oublié la tasse/);
  });

  it("n'oublie jamais la tasse avec oopsChance: 0", () => {
    new LithaLoader({ oopsChance: 0 }).start();
    expect(overlay()!.classList.contains('litha-spilled')).toBe(false);
  });

  it('refuse une boisson inconnue', () => {
    // @ts-expect-error valeur invalide volontaire
    expect(() => new LithaLoader({ drink: 'mojito' })).toThrow();
  });
});
