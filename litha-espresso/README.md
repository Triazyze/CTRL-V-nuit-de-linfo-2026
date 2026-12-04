# litha-espresso

**Démo en ligne : https://triazyze.github.io/CTRL-V-nuit-de-linfo-2026/** · [npm](https://www.npmjs.com/package/litha-espresso)

Un indicateur de chargement en JavaScript pur : une fenêtre modale où une machine à café **Litha Espresso** prépare la boisson choisie par l'utilisateur pendant que votre application charge. Quand c'est fini, la tasse est servie sur un comptoir et l'on revient sur la page.

1. La caméra est zoomée sur l'écran tactile de la machine : l'utilisateur choisit sa boisson (2 × 2).
2. Elle dézoome sur la machine entière, puis zoome sur la zone où le café coule.
3. Le verre se remplit au rythme du chargement.
4. « Déguster » : un comptoir en bois monte du bas de la page et la tasse y est posée, puis la caméra s'avance vers la tasse et la page réapparaît en fondu.

- Aucune dépendance, fonctionne avec n'importe quel framework (ou sans framework)
- Chargement indéterminé **ou** progression réelle de 0 à 100 %
- Quatre boissons au menu : espresso, café long, cappuccino et latte macchiato
- Aux couleurs de [Litha Espresso](https://www.litha-espresso.fr) par défaut : vert forêt, orange, fond crème, police Poppins. Les titres utilisent Briston si la page la charge déjà, sinon Fraunces ou Georgia
- Couleurs et messages personnalisables, son d'écoulement facultatif (désactivé par défaut)
- Accessible : `role="dialog"`, `role="progressbar"`, focus piégé puis restauré, annonce « café prêt » aux lecteurs d'écran
- Respecte `prefers-reduced-motion`
- Machine à grain animée en SVG : réservoir dont le niveau baisse, écran tactile, chromes et métal brossé, double filet de café qui frémit, gouttes à la fin, liquide qui ondule
- Caméra : zooms doux, arrière-plan en parallaxe et flou de profondeur de champ
- Service sur un comptoir en bois vu d'un peu plus haut ; pour l'espresso et le café long, une cruche Litha verse un cœur de crème
- Effet 3D : volumes, reflets et ombres ; sur mobile, la machine oscille doucement
- Mode caché « Lundi matin » (`mode: 'monday'`) : machine en surrégime, café qui déborde
- Environ 16 Ko gzippés, sans image ni fichier audio, sans dépendance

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

// Chargement de durée inconnue : l'utilisateur choisit sa boisson dans le menu
const loader = createLoader().start();
await chargerLesDonnees();
loader.complete(); // le verre se remplit, « Votre café est prêt ! »

// Sans menu : la boisson est imposée
createLoader({ drink: 'cappuccino' }).start();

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
| `start()` | Ouvre la fenêtre sur le menu des boissons (ou directement l'écoulement si `menu: false`) |
| `choose(boisson)` | Choisit la boisson par le code, comme un clic dans le menu |
| `setProgress(0-100)` | Passe en progression réelle ; à 100, appelle `complete()` |
| `complete()` | Le café est prêt : vapeur, gouttes, message final et bouton « Déguster » qui sert la tasse sur le comptoir. Appelé avant le choix de la boisson, le café coule quand même juste après le choix |
| `stop()` | Ferme immédiatement (annulation, erreur…) |
| `wrap(promise \| () => promise)` | `start()`, puis `complete()` si succès ou `stop()` si erreur |
| `isOpen` | `true` si la fenêtre est affichée |
| `progress` | Pourcentage courant, ou `null` en mode indéterminé |
| `drink` | Boisson en cours (choisie ou par défaut) |

Toutes les méthodes renvoient le loader, on peut donc les enchaîner.

### Icônes de boisson

`drinkIcon(boisson, couleurs?)` renvoie le HTML de la tasse prête à déguster, avec le même dessin que dans la machine. Il sert pour un menu, un bouton ou une carte :

```js
import { drinkIcon } from 'litha-espresso';

document.querySelector('#menu-espresso').innerHTML = drinkIcon('espresso');
```

## Options

| Option | Défaut | Description |
| --- | --- | --- |
| `drink` | `'espresso'` | `'espresso'`, `'lungo'`, `'cappuccino'` ou `'latte'`. Fournie, elle saute le menu ; sinon elle est servie si personne ne choisit |
| `menu` | `true` (sauf si `drink` est fourni) | Affiche le menu des boissons sur l'écran de la machine |
| `menuTimeout` | `0` | Par défaut, la machine attend le clic. Un délai (ms) sert `drink` si personne ne choisit |
| `onChoose` | | Appelé avec la boisson choisie : pratique pour lancer le chargement à ce moment-là |
| `chooseMessage` | `'Choisissez votre boisson'` | Message affiché pendant le choix |
| `mode` | `'normal'` | `'monday'` active le mode « Lundi matin » : machine plus grosse qui tremble, messages en majuscules, café qui déborde |
| `title` | `'Chargement…'` | Titre de la fenêtre |
| `messages` | messages humoristiques | Tableau de messages affichés à tour de rôle pendant l'écoulement, ou `false` |
| `messageInterval` | `2500` | Délai entre deux messages (ms) |
| `readyMessage` | `'Votre café est prêt !'` (ou « Votre latte macchiato est prêt ! ») | Message final |
| `closeLabel` | `'Déguster'` | Libellé du bouton de fermeture |
| `autoClose` | `false` | Par défaut, la fenêtre attend le clic sur « Déguster ». Un nombre (ms) la ferme automatiquement après `complete()` |
| `oopsChance` | `0.1` | Probabilité que la machine « oublie la tasse » : le café coule sur l'égouttoir, puis la tasse arrive. `0` pour désactiver |
| `serve` | `true` | Au clic sur « Déguster », un comptoir en bois monte du bas de la page et la tasse y est servie (serviette Litha, carré de chocolat, cœur de crème versé à la cruche pour l'espresso et le café long), puis fondu. `false` pour fermer directement |
| `transition` | `'dive'` | Fin du service : `'dive'` plonge vers la tasse (la caméra s'avance jusqu'à ce qu'elle remplisse l'écran, puis la nouvelle page apparaît en fondu pendant qu'elle continue d'avancer), `'fade'` couvre puis efface la scène en fondu. Avec `prefers-reduced-motion`, toujours le fondu |
| `servedMessage` | `'Bonne dégustation !'` | Message affiché au-dessus de la tasse servie |
| `onServed` | | Appelé quand la tasse est servie (ou si le service est sauté), une fois le fond devenu opaque derrière la tasse : changez de page ici dans une application monopage. S'il renvoie une promesse, le fondu attend qu'elle soit résolue (2 s au plus) : renvoyez-en une qui se résout quand la nouvelle page est affichée. Avec React Router, utilisez `navigate(chemin, { flushSync: true })` pour que la page s'affiche tout de suite |
| `redirectTo` | | URL ouverte après le service. Sans valeur, on revient sur la page |
| `showPercent` | `true` | Affiche le pourcentage en mode progression |
| `colors` | couleurs Litha | `{ primary, accent, coffee, foam, background, text, backdrop }` |
| `sound` | `false` | Ambiance de machine (pompe, écoulement, bulles) et « ding » final, générés en Web Audio sans fichier |
| `container` | `document.body` | Élément dans lequel insérer la fenêtre |
| `onClose` | | Appelé après la fermeture |

### Personnaliser en CSS

Les couleurs sont des variables CSS, surchargeables globalement :

```css
.litha-overlay {
  --litha-primary: #1d1d1b;           /* machine et bouton */
  --litha-accent: #e30613;            /* voyant et focus */
  --litha-title-font: Georgia, serif; /* police du titre */
}
```

## Avec React, Vue ou Angular

Le composant est en JavaScript pur : il s'utilise tel quel dans n'importe quel framework. Il s'ajoute lui-même au `<body>`, il n'y a donc rien à afficher dans vos composants.

**React** (avec React Router, changement de page sous la machine) :

```tsx
import { useNavigate } from 'react-router-dom';
import { createLoader } from 'litha-espresso';

function LienCafe({ to, children }: { to: string; children: React.ReactNode }) {
  const navigate = useNavigate();
  const ouvrir = (e: React.MouseEvent) => {
    e.preventDefault();
    const loader = createLoader({
      onServed: async () => {
        await navigate(to, { flushSync: true }); // la page s'affiche tout de suite
      },
    }).start();
    chargerLaPage(to).then(() => loader.complete());
  };
  return <a href={to} onClick={ouvrir}>{children}</a>;
}
```

**Vue 3** :

```vue
<script setup>
import { createLoader } from 'litha-espresso';
import { useRouter } from 'vue-router';

const router = useRouter();
async function ouvrir(to) {
  const loader = createLoader({ onServed: () => router.push(to) }).start();
  await chargerLaPage(to);
  loader.complete();
}
</script>
```

**Angular** :

```ts
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { createLoader } from 'litha-espresso';

@Component({ selector: 'app-lien-cafe', template: `<button (click)="ouvrir('/galerie')">Galerie</button>` })
export class LienCafeComponent {
  constructor(private router: Router) {}
  async ouvrir(to: string) {
    const loader = createLoader({ onServed: () => this.router.navigateByUrl(to) }).start();
    await chargerLaPage(to);
    loader.complete();
  }
}
```

`router.push` (Vue) et `navigateByUrl` (Angular) renvoient une promesse : le fondu attend que la nouvelle page soit affichée.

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
