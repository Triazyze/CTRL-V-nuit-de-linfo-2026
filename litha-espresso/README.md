# litha-espresso

Un indicateur de chargement en JavaScript pur : une fenêtre modale où une machine à café **Litha Espresso** remplit un verre pendant que votre application charge. Quand c'est fini, le café est prêt et la fenêtre se ferme.

- Aucune dépendance, fonctionne avec n'importe quel framework (ou sans framework)
- Chargement indéterminé **ou** progression réelle de 0 à 100 %
- Cinq boissons : espresso, café long, cappuccino, thé, chocolat chaud
- Couleurs et messages personnalisables, son d'écoulement facultatif (désactivé par défaut)
- Accessible : `role="dialog"`, `role="progressbar"`, focus piégé puis restauré, annonce « café prêt » aux lecteurs d'écran
- Respecte `prefers-reduced-motion`
- Environ 4 Ko gzippés

## Installation

```bash
npm install litha-espresso
```

Sans bundler, via CDN :

```html
<script src="https://unpkg.com/litha-espresso"></script>
<script>
  const loader = LithaEspresso.createLoader().start();
</script>
```

## Utilisation

```js
import { createLoader } from 'litha-espresso';

// Chargement de durée inconnue
const loader = createLoader({ drink: 'cappuccino' }).start();
await chargerLesDonnees();
loader.complete(); // le verre se remplit, « Votre café est prêt ! »

// Progression réelle
const upload = createLoader({ title: 'Envoi du fichier…' }).start();
xhr.upload.onprogress = (e) => upload.setProgress((e.loaded / e.total) * 100);
// à 100 %, complete() est appelé automatiquement

// Autour d'une promesse
const data = await createLoader().wrap(() => fetch('/api/data').then((r) => r.json()));
```

## API

| Méthode / propriété | Rôle |
| --- | --- |
| `start()` | Ouvre la fenêtre et lance l'écoulement (mode indéterminé) |
| `setProgress(0-100)` | Passe en progression réelle ; à 100, appelle `complete()` |
| `complete()` | Le café est prêt : vapeur, message final et bouton « Déguster » |
| `stop()` | Ferme immédiatement (annulation, erreur…) |
| `wrap(promise \| () => promise)` | `start()`, puis `complete()` si succès ou `stop()` si erreur |
| `isOpen` | `true` si la fenêtre est affichée |
| `progress` | Pourcentage courant, ou `null` en mode indéterminé |

Toutes les méthodes renvoient le loader, on peut donc les enchaîner.

## Options

| Option | Défaut | Description |
| --- | --- | --- |
| `drink` | `'espresso'` | `'espresso'`, `'lungo'`, `'cappuccino'`, `'tea'` ou `'chocolate'` |
| `title` | `'Chargement…'` | Titre de la fenêtre |
| `messages` | messages humoristiques (adaptés à la boisson) | Tableau de messages affichés à tour de rôle, ou `false` |
| `messageInterval` | `2500` | Délai entre deux messages (ms) |
| `readyMessage` | `'Votre café est prêt !'` (ou thé, chocolat…) | Message final |
| `closeLabel` | `'Déguster'` | Libellé du bouton de fermeture |
| `autoClose` | `false` | Par défaut, la fenêtre attend le clic sur « Déguster ». Un nombre (ms) la ferme automatiquement après `complete()` |
| `oopsChance` | `0.1` | Probabilité que la machine « oublie la tasse » : le café coule sur l'égouttoir, puis la tasse arrive. `0` pour désactiver |
| `redirectTo` | | URL ouverte au clic sur « Déguster ». Sans valeur, le clic ferme simplement la fenêtre |
| `showPercent` | `true` | Affiche le pourcentage en mode progression |
| `colors` | couleurs Litha | `{ primary, accent, coffee, foam, background, text, backdrop }` |
| `sound` | `false` | Ambiance de machine (pompe, écoulement, bulles) et « ding » final, générés en Web Audio sans fichier |
| `container` | `document.body` | Élément dans lequel insérer la fenêtre |
| `onClose` | | Appelé après la fermeture |

### Personnaliser en CSS

Les couleurs sont des variables CSS, surchargeables globalement :

```css
.litha-overlay {
  --litha-primary: #1d1d1b;
  --litha-accent: #e30613;
}
```

## Développement

```bash
npm install
npm test          # tests (Vitest + jsdom)
npm run build     # dist/ : ESM, CJS, IIFE (global LithaEspresso) + types
npm run demo      # build puis sert le dossier : ouvrir /demo/
```

## Publier sur npm

```bash
npm login
npm publish
```

`prepublishOnly` lance le typage, les tests et le build avant chaque publication. Pensez à incrémenter la version (`npm version patch`) avant de republier.

## Licence

MIT
