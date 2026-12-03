export const STYLE_ID = 'litha-espresso-styles';

// Toutes les couleurs passent par des variables CSS : surchargeables via
// l'option `colors` ou directement en CSS sur `.litha-overlay`.
export const CSS = `
.litha-overlay{
  --litha-primary:#2b1a12;--litha-accent:#c8963e;--litha-coffee:#4a2511;
  --litha-foam:#e9d3b0;--litha-bg:#fffaf3;--litha-text:#2b1a12;
  --litha-backdrop:rgba(20,12,8,.55);--litha-fill:0;
  position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;
  padding:16px;background:var(--litha-backdrop);opacity:0;transition:opacity .25s ease;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
}
.litha-overlay.litha-visible{opacity:1}
.litha-dialog{
  background:var(--litha-bg);color:var(--litha-text);border-radius:20px;
  width:min(340px,100%);padding:24px 20px 20px;text-align:center;
  box-shadow:0 20px 60px rgba(0,0,0,.35);outline:none;
}
.litha-dialog:focus-visible{box-shadow:0 0 0 3px var(--litha-accent),0 20px 60px rgba(0,0,0,.35)}
.litha-title{margin:0 0 8px;font-size:1.15rem;font-weight:700}
.litha-svg{display:block;width:100%;max-width:220px;height:auto;margin:0 auto}
.litha-body{fill:var(--litha-primary)}
.litha-panel{fill:rgba(255,255,255,.08)}
.litha-brand{fill:var(--litha-accent);font:700 16px system-ui,sans-serif;letter-spacing:4px}
.litha-led{fill:var(--litha-accent)}
.litha-head,.litha-tray{fill:#5c5c5c}
.litha-glass{fill:rgba(255,255,255,.15);stroke:#9aa5ad;stroke-width:2}
.litha-coffee{fill:var(--litha-coffee)}
.litha-foam{fill:var(--litha-foam)}
.litha-liquid{transform:translateY(calc((1 - var(--litha-fill)) * var(--litha-cup-h)));transition:transform .4s ease-out}
.litha-stream{stroke:var(--litha-coffee);stroke-width:4;stroke-dasharray:6 4;opacity:0;transition:opacity .2s}
.litha-pouring .litha-stream{opacity:1;animation:litha-flow .4s linear infinite}
.litha-pouring .litha-led{animation:litha-blink 1s steps(2) infinite}
.litha-steam path{fill:none;stroke:#b9b9b9;stroke-width:2;stroke-linecap:round;opacity:0}
.litha-ready .litha-steam path{animation:litha-steam 2s ease-in-out infinite}
.litha-ready .litha-steam path:nth-child(2){animation-delay:.6s}
.litha-ready .litha-steam path:nth-child(3){animation-delay:1.2s}
/* Événement rare : la tasse a été oubliée, le café coule sur l'égouttoir. */
.litha-cup{transition:transform .6s cubic-bezier(.2,.8,.3,1.2),opacity .3s}
.litha-oops .litha-cup{transform:translateX(130px);opacity:0}
.litha-puddle{fill:var(--litha-coffee);transform-box:fill-box;transform-origin:center;transform:scaleX(0);transition:transform 1.2s ease-out}
.litha-spilled .litha-puddle{transform:scaleX(1)}
.litha-message{min-height:2.6em;margin:10px 0 4px;font-size:.95rem}
.litha-percent{font-variant-numeric:tabular-nums;font-size:.85rem;opacity:.75;margin:0;min-height:1.5em}
.litha-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.litha-close{
  margin-top:12px;border:0;border-radius:999px;padding:10px 20px;font:inherit;font-weight:600;
  background:var(--litha-accent);color:var(--litha-primary);cursor:pointer;
}
.litha-close:focus-visible{outline:3px solid var(--litha-primary);outline-offset:2px}
/* Garde la place du bouton pour que la fenêtre ne change pas de taille. */
.litha-close[hidden]{display:inline-block;visibility:hidden}
@keyframes litha-flow{to{stroke-dashoffset:-10}}
@keyframes litha-blink{50%{opacity:.3}}
@keyframes litha-steam{0%{opacity:0;transform:translateY(4px)}50%{opacity:.8}100%{opacity:0;transform:translateY(-8px)}}
@media (prefers-reduced-motion:reduce){
  .litha-overlay,.litha-liquid,.litha-stream,.litha-cup,.litha-puddle{transition:none}
  .litha-pouring .litha-stream,.litha-pouring .litha-led{animation:none}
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
