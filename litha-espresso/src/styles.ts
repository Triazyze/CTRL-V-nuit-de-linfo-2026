export const STYLE_ID = 'litha-espresso-styles';

// Charte Litha Espresso (litha-espresso.fr) : vert forêt, orange, fond crème.
// Toutes les couleurs passent par des variables CSS : surchargeables via
// l'option `colors` ou directement en CSS sur `.litha-overlay`.
// Les titres utilisent Briston, la police du site Litha, si la page la charge.
// Veinage du bois : bruit SVG étiré à l'horizontale, comme des fibres de chêne.
// Une seule image étirée sur toute la largeur (jamais répétée) : aucune couture possible.
const WOOD_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 260' preserveAspectRatio='none'%3E" +
  "%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.0012 0.16' numOctaves='4' seed='8'/%3E" +
  "%3CfeColorMatrix values='0 0 0 0 0.3 0 0 0 0 0.16 0 0 0 0 0.06 0 0 0 1.6 -0.55'/%3E%3C/filter%3E" +
  "%3Crect width='1600' height='260' filter='url(%23g)'/%3E%3C/svg%3E\")";

// Crème vue de très près, pour la plongée dans la tasse : grandes mouchetures plus
// sombres et petites bulles plus claires. Aucun motif concentrique.
const CREMA_FLECKS =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600' preserveAspectRatio='none'%3E" +
  "%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.012' numOctaves='3' seed='4'/%3E" +
  "%3CfeColorMatrix values='0 0 0 0 0.36 0 0 0 0 0.18 0 0 0 0 0.06 0 0 0 2.2 -0.95'/%3E%3C/filter%3E" +
  "%3Crect width='600' height='600' filter='url(%23f)'/%3E%3C/svg%3E\")";
const CREMA_BUBBLES =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600' preserveAspectRatio='none'%3E" +
  "%3Cfilter id='b'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.14' numOctaves='2' seed='11'/%3E" +
  "%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 0.96 0 0 0 0 0.88 0 0 0 2.6 -1.7'/%3E%3C/filter%3E" +
  "%3Crect width='600' height='600' filter='url(%23b)'/%3E%3C/svg%3E\")";

// Hauteur (unités SVG) où la machine repose sur le plan de travail.
const MACHINE_BASE = 244;

export const CSS = `
.litha-overlay,.litha-icon{
  --litha-primary:#165c2e;--litha-accent:#ec971f;--litha-coffee:#3e1d0b;
  --litha-foam:#d9a86c;--litha-bg:#fef6ec;--litha-text:#000a0a;
  --litha-backdrop:rgba(0,10,10,.55);--litha-fill:0;
  --litha-font:Poppins,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  --litha-title-font:"Fenotype - Briston - Regular",Fraunces,Georgia,serif;
}
.litha-overlay{
  position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;
  padding:16px;background:var(--litha-backdrop);opacity:0;transition:opacity .25s ease;
  font-family:var(--litha-font);
}
.litha-overlay.litha-visible{opacity:1}
.litha-dialog{
  background:var(--litha-bg);color:var(--litha-text);border-radius:24px;
  width:min(360px,100%);padding:22px 18px 20px;text-align:center;
  box-shadow:0 20px 60px rgba(0,0,0,.35);outline:none;
}
.litha-dialog:focus-visible{box-shadow:0 0 0 3px var(--litha-accent),0 20px 60px rgba(0,0,0,.35)}
.litha-title{margin:0 0 8px;font:400 1.6rem/1.1 var(--litha-title-font);letter-spacing:.5px}
.litha-svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 12px 14px rgba(0,10,10,.16))}
/* Caméra : la machine est cadrée tour à tour sur le menu, en entier, puis sur l'écoulement. */
.litha-stage{position:relative;width:100%;aspect-ratio:1/1;overflow:hidden;border-radius:16px;background:#e9dccb}
/* Mur du café en arrière-plan : il bouge moins que la machine (parallaxe) et reste flou (profondeur de champ). */
.litha-backdrop{
  position:absolute;inset:-12%;transform-origin:50% 50%;filter:blur(2px);
  background:
    radial-gradient(ellipse 60% 45% at 50% 35%,rgba(255,236,200,.55),transparent 70%),
    repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0 1px,transparent 1px 26px),
    repeating-linear-gradient(90deg,rgba(0,0,0,.04) 0 1px,transparent 1px 52px),
    linear-gradient(180deg,#efe4d4,#d9c7af);
  transition:transform 1.1s cubic-bezier(.45,.05,.2,1),filter .5s ease;
}
.litha-camera{position:absolute;left:0;top:0;width:100%;transform-origin:0 0;transition:transform 1.1s cubic-bezier(.45,.05,.2,1),filter .4s ease}
/* Plan de travail sous la machine, solidaire d'elle. */
.litha-bench{
  position:absolute;left:-150%;width:400%;top:${((MACHINE_BASE / 256) * 100).toFixed(2)}%;height:60%;
  background:${WOOD_GRAIN},linear-gradient(180deg,#d8a96f,#a8713c 30%,#8a5a2e);
  background-size:100% 100%;background-repeat:no-repeat;box-shadow:inset 0 3px 0 rgba(255,255,255,.25);
}
/* Pendant les mouvements de caméra : léger flou de mouvement, arrière-plan encore plus flou. */
.litha-moving .litha-camera{filter:blur(.5px)}
.litha-moving .litha-backdrop{filter:blur(5px)}
/* Menu des boissons affiché sur l'écran tactile, en 2 × 2. */
.litha-menu{
  position:absolute;display:flex;flex-direction:column;padding:3.5% 4%;box-sizing:border-box;
  container-type:inline-size;transition:opacity .35s ease,visibility .35s;
}
.litha-menu-title{margin:0 0 3cqi;color:var(--litha-bg);font:400 7cqi/1.1 var(--litha-title-font);letter-spacing:.3px;white-space:nowrap}
.litha-menu-grid{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:3cqi}
.litha-menu-item{
  position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-height:0;
  padding:1cqi 1cqi 2cqi;border:.6cqi solid rgba(255,255,255,.08);border-radius:4cqi;
  background:rgba(255,255,255,.06);color:var(--litha-bg);font:600 5.2cqi/1.1 var(--litha-font);cursor:pointer;
  transition:background .2s,border-color .2s,transform .2s;
}
/* L'icône occupe le haut de la case, le nom de la boisson reste en bas. */
.litha-menu-item .litha-icon{position:absolute;left:0;right:0;top:1cqi;bottom:8.5cqi}
.litha-menu-item .litha-icon-svg{width:auto;height:100%;margin:0 auto}
.litha-menu-item:hover{background:rgba(255,255,255,.12);border-color:var(--litha-accent);transform:translateY(-.5cqi)}
.litha-menu-item:focus-visible{outline:.9cqi solid var(--litha-accent);outline-offset:.5cqi}
.litha-chosen .litha-menu{opacity:0;visibility:hidden}
.litha-screen-brew{transition:opacity .4s ease .2s}
.litha-choosing .litha-screen-brew{opacity:0;transition:none}
.litha-screen-drink{fill:var(--litha-bg);font:600 7px var(--litha-font)}
.litha-catchup .litha-liquid{transition-duration:1.3s}
/* Mode lundi : machine plus grosse. */
.litha-monday .litha-dialog{width:min(480px,100%)}
.litha-shadow{fill:rgba(0,10,10,.16)}
.litha-body{fill:var(--litha-primary)}
.litha-highlight{fill:rgba(255,255,255,.18)}
.litha-hopper{fill:rgba(255,255,255,.55);stroke:rgba(0,10,10,.25);stroke-width:1}
.litha-hopper-shine{fill:rgba(255,255,255,.55)}
.litha-beans ellipse{fill:#6b3a1e}
.litha-beans path{fill:none;stroke:#3a1d0c;stroke-width:.7}
.litha-beans-level{transform:translateY(calc(var(--litha-fill) * 13px));transition:transform .6s ease-out}
.litha-screen-glare{fill:rgba(255,255,255,.05)}
.litha-brand{fill:var(--litha-bg);font:italic 700 17px Georgia,serif}
.litha-brand-sub{fill:var(--litha-bg);opacity:.8;font:600 5.5px var(--litha-font);letter-spacing:2px}
.litha-screen-track{fill:rgba(255,255,255,.14)}
.litha-screen-bar{fill:var(--litha-accent);transform-box:fill-box;transform-origin:left;transform:scaleX(var(--litha-fill));transition:transform .4s ease-out}
.litha-button{fill:#163d24;stroke:rgba(0,0,0,.35);stroke-width:.6}
.litha-led{fill:var(--litha-accent);filter:drop-shadow(0 0 2px var(--litha-accent))}
.litha-screen-glow{fill:var(--litha-accent);opacity:.14}
.litha-choosing .litha-screen-glow{opacity:.3}
.litha-alcove{fill:#141a18}
.litha-saucer{fill:#f7f3ec;stroke:rgba(0,10,10,.18);stroke-width:.8}
.litha-saucer-well{fill:none;stroke:rgba(0,10,10,.1);stroke-width:.8}
.litha-glass{fill:rgba(255,255,255,.28)}
.litha-glass-line,.litha-handle{fill:none;stroke:rgba(120,135,140,.85);stroke-width:1.6;stroke-linecap:round}
.litha-handle{stroke-width:3}
.litha-rim{fill:rgba(255,255,255,.2);stroke:rgba(120,135,140,.85);stroke-width:1.4}
.litha-shine{fill:rgba(255,255,255,.55)}
.litha-glass-base{fill:rgba(255,255,255,.3)}
.litha-flecks ellipse{fill:#6e3a16;opacity:.35}
.litha-refraction{fill:rgba(255,255,255,.16)}
.litha-icon{display:inline-block;line-height:0}
.litha-icon-svg{display:block;width:100%;height:auto;overflow:visible}
.litha-coffee{fill:var(--litha-coffee)}
.litha-foam{fill:var(--litha-foam)}
.litha-surface,.litha-sheen{transform-box:fill-box;transform-origin:center}
.litha-surface{fill:var(--litha-coffee);filter:brightness(1.35)}
.litha-surface-foam{fill:var(--litha-foam);filter:brightness(1.06)}
.litha-ripple{fill:none;stroke:rgba(255,255,255,.6);stroke-width:.6;opacity:0;transform-box:fill-box;transform-origin:center}
.litha-bubbles circle{fill:rgba(255,255,255,.65);opacity:0}
/* Latte art : apparaît à la surface une fois la boisson prête. */
/* Cœur de crème versé à la cruche : il s'étale depuis le point de chute, puis le trait final le traverse. */
.litha-art-heart{opacity:0;transform-box:fill-box;transform-origin:50% 35%;transform:scale(0)}
.litha-art-line{fill:none;stroke:#fbf4e8;stroke-width:1;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
.litha-poured .litha-art-heart{animation:litha-art-grow 1.1s cubic-bezier(.2,.7,.3,1) forwards}
.litha-poured .litha-art-line{animation:litha-art-line .35s ease-in 1.05s forwards}
.litha-liquid{transform:translateY(calc((1 - var(--litha-fill)) * var(--litha-cup-h)));transition:transform .4s ease-out}
/* Filet de café : il descend du bec au début, frémit en coulant, puis tombe dans la tasse à la fin. */
.litha-stream-g{transform-box:fill-box;transform-origin:50% 0;transform:scaleY(0);opacity:0;transition:transform .35s ease-in,opacity .2s}
.litha-pouring .litha-stream-g{transform:scaleY(1);opacity:1}
.litha-ready .litha-stream-g{transform-origin:50% 100%;transform:scaleY(0);opacity:1;transition:transform .3s ease-in}
.litha-stream-body{fill:var(--litha-coffee);transform-box:fill-box;transform-origin:50% 0}
.litha-pouring .litha-stream-body{animation:litha-stream-wobble .16s ease-in-out infinite alternate}
.litha-stream{stroke:#fff;stroke-opacity:.28;stroke-width:.7;stroke-linecap:round;stroke-dasharray:2 6}
.litha-pouring .litha-stream{animation:litha-flow .3s linear infinite}
.litha-drip{fill:var(--litha-coffee);opacity:0}
.litha-ready .litha-drip{animation:litha-drip .9s ease-in .4s 2}
.litha-ready .litha-drip+.litha-stream-g+.litha-drip{animation-delay:.7s}
.litha-pouring .litha-led{animation:litha-blink 1s steps(2) infinite}
.litha-pouring .litha-beans{animation:litha-jiggle .3s linear infinite}
.litha-pouring .litha-surface,.litha-pouring .litha-sheen{animation:litha-wobble .7s ease-in-out infinite alternate}
.litha-pouring .litha-ripple{animation:litha-ripple 1.2s ease-out infinite}
.litha-pouring .litha-ripple+.litha-ripple{animation-delay:.6s}
.litha-pouring .litha-bubbles circle{animation:litha-twinkle 1.4s ease-in-out infinite}
.litha-pouring .litha-bubbles circle:nth-child(2){animation-delay:.5s}
.litha-pouring .litha-bubbles circle:nth-child(3){animation-delay:.9s}
/* La tasse s'avance vers l'utilisateur quand elle est prête. */
.litha-cup{transform-box:fill-box;transform-origin:50% 100%;transition:transform .6s cubic-bezier(.2,.8,.3,1.2),opacity .3s}
.litha-ready .litha-cup{transform:scale(1.1)}
.litha-steam path{fill:none;stroke:#b9b9b9;stroke-width:2;stroke-linecap:round;opacity:0}
.litha-ready .litha-steam path{animation:litha-steam 2s ease-in-out infinite}
.litha-ready .litha-steam path:nth-child(2){animation-delay:.6s}
.litha-ready .litha-steam path:nth-child(3){animation-delay:1.2s}
/* Sans souris (mobile), la machine oscille doucement pour garder l'effet 3D. */
@media (hover:none){.litha-pouring .litha-svg{animation:litha-sway 6s ease-in-out infinite}}
/* Événement rare : la tasse a été oubliée, le café coule sur l'égouttoir. */
.litha-oops .litha-cup{transform:translateX(130px);opacity:0}
.litha-puddle{fill:var(--litha-coffee);transform-box:fill-box;transform-origin:center;transform:scaleX(0);transition:transform 1.2s ease-out}
.litha-spilled .litha-puddle{transform:scaleX(1)}
/* Mode « Lundi matin » : machine en surrégime, café qui déborde. */
.litha-overflow{fill:var(--litha-coffee);transform-box:fill-box;transform-origin:top;transform:scaleY(0)}
.litha-monday .litha-led{fill:#e0322b}
.litha-monday.litha-pouring .litha-machine{animation:litha-shake .12s linear infinite}
.litha-monday.litha-ready .litha-overflow{transform:scaleY(1);transition:transform .8s ease-in}
.litha-monday.litha-ready .litha-puddle{transform:scaleX(1.3)}
.litha-message{min-height:2.6em;margin:10px 0 4px;font-size:.95rem;color:#333}
.litha-percent{font-variant-numeric:tabular-nums;font-size:.85rem;opacity:.75;margin:0;min-height:1.5em}
.litha-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.litha-close{
  margin-top:12px;border:0;border-radius:15px;padding:12px 26px;font:700 .9rem var(--litha-font);
  text-transform:uppercase;letter-spacing:.3px;background:var(--litha-primary);color:#fff;cursor:pointer;
  transition:filter .2s;
}
.litha-close:hover{filter:brightness(1.15)}
.litha-close:focus-visible{outline:3px solid var(--litha-accent);outline-offset:2px}
/* Garde la place du bouton pour que la fenêtre ne change pas de taille. */
.litha-close[hidden]{display:inline-block;visibility:hidden}
/* Service : comptoir en bois qui monte du bas de la page, tasse posée dessus. */
.litha-overlay{transition:opacity .25s ease,background-color .5s ease}
.litha-serving{background:rgba(0,10,10,.5)}
/* Plongée dans la tasse : la boisson (crème au centre, café au bord) envahit l'écran. */
.litha-dive{
  position:absolute;pointer-events:none;border-radius:50%;
  /* Crème vue de très près : reflet de lumière décentré, mouchetures et petites bulles. */
  background:
    radial-gradient(ellipse 34% 26% at 36% 30%,rgba(255,255,255,.32),transparent 70%),
    ${CREMA_BUBBLES},
    ${CREMA_FLECKS},
    var(--litha-foam);
  background-size:100% 100%;
  -webkit-mask-image:radial-gradient(closest-side,#000 80%,transparent);mask-image:radial-gradient(closest-side,#000 80%,transparent);
}
/* Voile plein écran sous la scène : même crème, sans bord doux ni zoom. */
.litha-dive.litha-veil{
  inset:0;border-radius:0;-webkit-mask-image:none;mask-image:none;
  background:
    radial-gradient(ellipse 70% 55% at 42% 38%,rgba(255,255,255,.28),transparent 70%),
    radial-gradient(ellipse 120% 90% at 50% 50%,transparent 55%,rgba(60,30,10,.18)),
    var(--litha-foam);
}
.litha-overlay.litha-diving .litha-served-message{opacity:0;transition:opacity .12s ease}
/* Changement de page (onServed) : le fond devient opaque pour le cacher. */
.litha-covering{background:var(--litha-bg);transition:background-color .45s ease}
.litha-covering .litha-served-message{color:var(--litha-text);text-shadow:none}
.litha-serve{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.litha-counter{
  position:absolute;left:0;right:0;bottom:0;height:clamp(170px,34vh,340px);display:flex;flex-direction:column;
  transform:translateY(105%);transition:transform .7s cubic-bezier(.2,.8,.2,1);
  box-shadow:0 -18px 40px rgba(0,0,0,.28);
}
.litha-serve-in .litha-counter{transform:none}
.litha-counter-top{
  height:34%;
  background:${WOOD_GRAIN},linear-gradient(180deg,#e2b47a 0%,#cf9a5c 60%,#c18a4c 100%);
  background-size:100% 100%;background-repeat:no-repeat;
  box-shadow:inset 0 10px 18px -10px rgba(0,0,0,.35);
}
.litha-counter-edge{
  /* Chant arrondi en bois, éclairé par-dessus, avec un filet vert Litha incrusté. */
  flex:none;height:15px;
  background:
    linear-gradient(180deg,transparent 0 11px,var(--litha-primary) 11px 14px,rgba(0,0,0,.35) 14px),
    ${WOOD_GRAIN},
    linear-gradient(180deg,#f2c990 0%,#dba467 30%,#b37540 65%,#8a5527 100%);
  background-size:100% 100%;background-repeat:no-repeat;
}
.litha-counter-front{
  position:relative;flex:1;
  background:${WOOD_GRAIN},linear-gradient(180deg,#a8703a 0%,#93602f 60%,#7e5027 100%);
  background-size:100% 100%;background-repeat:no-repeat;
  box-shadow:inset 0 10px 12px -8px rgba(0,0,0,.5);
}
/* Plinthe en bas du comptoir. */
.litha-counter-front::after{
  content:"";position:absolute;left:0;right:0;bottom:0;height:14%;
  background:linear-gradient(180deg,rgba(0,0,0,.28),rgba(0,0,0,.45));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12);
}
.litha-counter-top{position:relative}
/* Lumière douce venant d'en haut, au centre du comptoir. */
.litha-counter-top::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 45% 120% at 50% 0,rgba(255,240,210,.35),transparent 70%)}
.litha-cup-shadow{
  position:absolute;opacity:0;border-radius:50%;
  background:radial-gradient(closest-side,rgba(40,20,5,.45),rgba(40,20,5,0));
  transition:opacity .4s ease 1s;
}
.litha-serve-in .litha-cup-shadow{opacity:1}
.litha-jug{position:absolute;opacity:0;filter:drop-shadow(0 10px 10px rgba(0,0,0,.3))}
.litha-jug svg{display:block;width:100%;height:100%}
.litha-jug-logo{fill:var(--litha-primary);font:italic 700 9px Georgia,serif;opacity:.75}
.litha-pour{
  position:absolute;transform:scaleY(0);transform-origin:50% 0;border-radius:2px;
  background:linear-gradient(90deg,#e9dcc8,#fffaf2 45%,#e4d5bf);
}
.litha-napkin{
  position:absolute;opacity:0;background:#fffdf8;border-radius:4px;
  transform:perspective(500px) rotateX(64deg) translateY(30px);
  box-shadow:0 2px 0 #e7dfd2,0 10px 16px rgba(0,0,0,.18);
  transition:opacity .4s ease .55s,transform .5s ease .55s;
}
.litha-napkin::before{content:"";position:absolute;inset:7%;border:1.5px solid var(--litha-primary);border-radius:2px;opacity:.5}
.litha-napkin span{
  position:absolute;left:0;right:0;bottom:9%;text-align:center;color:var(--litha-primary);
  font:italic 700 clamp(12px,3.4vw,20px) Georgia,serif;
}
.litha-chocolate{
  position:absolute;opacity:0;border-radius:3px;
  background:
    linear-gradient(90deg,transparent 47%,rgba(0,0,0,.4) 47% 53%,transparent 53%),
    linear-gradient(0deg,transparent 47%,rgba(0,0,0,.4) 47% 53%,transparent 53%),
    linear-gradient(135deg,rgba(255,255,255,.25),transparent 55%),#4a2412;
  transform:perspective(400px) rotateX(55deg) rotate(-16deg) translateY(20px);
  box-shadow:0 4px 0 #2a1306,0 10px 12px rgba(0,0,0,.3);
  transition:opacity .4s ease .75s,transform .5s cubic-bezier(.2,.8,.3,1.3) .75s;
}
.litha-serve-in .litha-napkin{opacity:1;transform:perspective(500px) rotateX(64deg)}
.litha-serve-in .litha-chocolate{opacity:1;transform:perspective(400px) rotateX(55deg) rotate(-16deg)}
.litha-served-cup{position:absolute;transform-origin:0 0;filter:drop-shadow(0 10px 10px rgba(0,0,0,.25))}
.litha-served-message{
  position:absolute;left:0;right:0;margin:0;transform:translateY(-100%);text-align:center;opacity:0;
  color:#fff;font:400 clamp(1.6rem,5vw,2.4rem)/1.1 var(--litha-title-font);text-shadow:0 2px 12px rgba(0,0,0,.45);
  transition:opacity .5s ease 1.1s;
}
.litha-serve-in .litha-served-message{opacity:1}
.litha-overlay.litha-leaving{opacity:0;transition:opacity .7s ease}
.litha-leaving-to::after{content:"";position:absolute;inset:0;background:var(--litha-bg);animation:litha-fade .7s ease forwards}
@keyframes litha-fade{from{opacity:0}to{opacity:1}}
@keyframes litha-flow{to{stroke-dashoffset:-16}}
@keyframes litha-stream-wobble{from{transform:scaleX(.85)}to{transform:scaleX(1.12)}}
@keyframes litha-drip{0%{opacity:1;transform:translateY(0) scale(.5)}25%{opacity:1;transform:translateY(0) scale(1)}90%{opacity:1}100%{opacity:0;transform:translateY(42px) scale(.9)}}
@keyframes litha-art-grow{0%{opacity:.9;transform:scale(.05)}60%{opacity:1;transform:scale(.85,.95)}100%{opacity:1;transform:scale(1)}}
@keyframes litha-art-line{to{stroke-dashoffset:0}}
@keyframes litha-shake{25%{transform:translate(.6px,-.4px)}50%{transform:translate(-.6px,.4px)}75%{transform:translate(.4px,.6px)}}
@keyframes litha-blink{50%{opacity:.3}}
@keyframes litha-jiggle{25%{transform:translate(.3px,-.4px)}75%{transform:translate(-.3px,.3px)}}
@keyframes litha-wobble{from{transform:scaleY(.65)}to{transform:scaleY(1.2)}}
@keyframes litha-ripple{from{opacity:.8;transform:scale(.2)}to{opacity:0;transform:scale(1)}}
@keyframes litha-twinkle{50%{opacity:1}}
@keyframes litha-sway{0%,100%{transform:perspective(800px) rotateY(-7deg)}50%{transform:perspective(800px) rotateY(7deg)}}
@keyframes litha-steam{0%{opacity:0;transform:translateY(4px)}50%{opacity:.8}100%{opacity:0;transform:translateY(-8px)}}
@media (prefers-reduced-motion:reduce){
  .litha-overlay,.litha-liquid,.litha-stream-g,.litha-cup,.litha-puddle,.litha-backdrop,
  .litha-beans-level,.litha-screen-bar{transition:none}
  .litha-poured .litha-art-heart,.litha-poured .litha-art-line,.litha-ready .litha-drip,
  .litha-pouring .litha-stream-body{animation:none}
  .litha-poured .litha-art-heart{opacity:1;transform:none}
  .litha-poured .litha-art-line{stroke-dashoffset:0}
  .litha-moving .litha-camera{filter:none}
  .litha-pouring .litha-stream,.litha-pouring .litha-led,.litha-monday.litha-pouring .litha-machine,
  .litha-pouring .litha-beans,.litha-pouring .litha-surface,.litha-pouring .litha-sheen,.litha-pouring .litha-ripple,
  .litha-pouring .litha-bubbles circle,.litha-pouring .litha-svg{animation:none}
  .litha-monday.litha-ready .litha-overflow{transition:none}
  .litha-counter,.litha-napkin,.litha-chocolate,.litha-served-message,.litha-camera,.litha-menu,.litha-menu-item{transition:none}
  .litha-leaving-to::after{animation:none}
  .litha-ready .litha-steam path{animation:none;opacity:.6}
}
`;

export function injectStyles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  doc.head.appendChild(style);
}
