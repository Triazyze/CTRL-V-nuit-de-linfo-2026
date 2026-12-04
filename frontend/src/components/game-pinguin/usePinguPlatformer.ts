import { useEffect, type RefObject } from 'react';

type Surface = { left: number; top: number; right: number; edge: 'top' | 'bottom'; isFloor: boolean };
type Ramp = { x1: number; y1: number; x2: number; y2: number };

type PlatformerRefs = {
  arenaRef: RefObject<HTMLDivElement | null>;
  playerRef: RefObject<HTMLSpanElement | null>;
  mapRef: RefObject<HTMLElement | null>;
  jumpHeightRatio?: number;
};

const PLAYER_WIDTH = 48;
const PLAYER_HEIGHT = 64;
const SPEED = 260;
const GRAVITY = 1450;
const MIN_JUMP_SPEED = 680;

function rampHeight(ramp: Ramp, x: number) {
  return ramp.y1 + (x - ramp.x1) * (ramp.y2 - ramp.y1) / (ramp.x2 - ramp.x1);
}

function onRamp(ramp: Ramp, x: number) {
  return x >= Math.min(ramp.x1, ramp.x2) && x <= Math.max(ramp.x1, ramp.x2);
}

export default function usePinguPlatformer({
  arenaRef,
  playerRef,
  mapRef,
  jumpHeightRatio = .25,
}: PlatformerRefs) {
  useEffect(() => {
    const arena = arenaRef.current;
    const sprite = playerRef.current;
    const map = mapRef.current;
    if (!arena || !sprite || !map) return;
    const surfaceElements = [
      ...(map.matches('[data-pingu-surface]') ? [map] : []),
      ...map.querySelectorAll('[data-pingu-surface]'),
    ];

    const keys = new Set<string>();
    const player = { x: 0, y: 0, vy: 0, grounded: true, facing: 1, ramp: null as number | null };
    let width = 0;
    let height = 0;
    let surfaces: Surface[] = [];
    let ramps: Ramp[] = [];
    let floor: Surface | undefined;
    let jumpSpeed = MIN_JUMP_SPEED;
    let animationFrame = 0;
    let lastTime = performance.now();

    function measure() {
      const bounds = arena!.getBoundingClientRect();
      const changed = width !== bounds.width || height !== bounds.height;
      width = bounds.width;
      height = bounds.height;
      jumpSpeed = Math.max(MIN_JUMP_SPEED, Math.sqrt(2 * GRAVITY * Math.min(height * jumpHeightRatio, 400)));

      surfaces = surfaceElements.flatMap((element): Surface[] => {
        const rect = element.getBoundingClientRect();
        if (!rect.width || (!rect.height && !(element instanceof SVGLineElement))) return [];
        const edge = element.getAttribute('data-pingu-surface');
        const lineMatrix = element instanceof SVGLineElement ? element.getScreenCTM() : null;
        const lineStart = lineMatrix && element instanceof SVGLineElement
          ? new DOMPoint(element.x1.baseVal.value, element.y1.baseVal.value).matrixTransform(lineMatrix)
          : null;
        const lineEnd = lineMatrix && element instanceof SVGLineElement
          ? new DOMPoint(element.x2.baseVal.value, element.y2.baseVal.value).matrixTransform(lineMatrix)
          : null;
        const horizontalBounds = {
          left: (lineStart && lineEnd ? Math.min(lineStart.x, lineEnd.x) : rect.left) - bounds.left,
          right: (lineStart && lineEnd ? Math.max(lineStart.x, lineEnd.x) : rect.right) - bounds.left,
          isFloor: element.hasAttribute('data-pingu-floor'),
        };
        return (edge === 'both' ? ['top', 'bottom'] : [edge]).map((side) => ({
          ...horizontalBounds,
          edge: side as Surface['edge'],
          top: (lineStart && lineEnd ? (lineStart.y + lineEnd.y) / 2 : side === 'bottom' ? rect.bottom : rect.top) - bounds.top,
        }));
      });
      floor = surfaces.find((surface) => surface.isFloor);

      ramps = Array.from(map!.querySelectorAll<SVGLineElement>('line[data-pingu-ramp]'))
        .map((line): Ramp | null => {
          const matrix = line.getScreenCTM();
          if (!matrix) return null;
          const start = new DOMPoint(line.x1.baseVal.value, line.y1.baseVal.value).matrixTransform(matrix);
          const end = new DOMPoint(line.x2.baseVal.value, line.y2.baseVal.value).matrixTransform(matrix);
          return {
            x1: start.x - bounds.left,
            y1: start.y - bounds.top,
            x2: end.x - bounds.left,
            y2: end.y - bounds.top,
          };
        })
        .filter((ramp): ramp is Ramp => ramp !== null);

      if (changed) {
        player.x = Math.min((floor?.right ?? width) - PLAYER_WIDTH, (floor?.left ?? 0) + width * .04);
        player.y = Math.max(0, (floor?.top ?? height) - PLAYER_HEIGHT);
        player.vy = 0;
        player.grounded = true;
        player.ramp = null;
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(event.key)) return;
      if (document.querySelector('dialog[open]')) return;
      if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      keys.add(event.key);
      if (event.key === 'ArrowUp' && !event.repeat && player.grounded) {
        player.vy = -jumpSpeed;
        player.grounded = false;
        player.ramp = null;
      }
    }

    function onKeyUp(event: KeyboardEvent) {
      keys.delete(event.key);
    }

    function onBlur() {
      keys.clear();
    }

    function step(time: number) {
      const dt = Math.min((time - lastTime) / 1000, .033);
      lastTime = time;
      if (document.querySelector('dialog[open]')) keys.clear();
      const direction = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
      if (direction) player.facing = direction;

      const leftEdge = floor?.left ?? 0;
      const rightEdge = (floor?.right ?? width) - PLAYER_WIDTH;
      const previousFootX = player.x + PLAYER_WIDTH / 2;
      const previousFeet = player.y + PLAYER_HEIGHT;
      player.x = Math.max(leftEdge, Math.min(rightEdge, player.x + direction * SPEED * dt));
      const footX = player.x + PLAYER_WIDTH / 2;

      let grounded = false;
      let nextY = player.y;
      let nextRamp: number | null = null;

      const activeRamp = player.ramp !== null ? ramps[player.ramp] : undefined;
      if (activeRamp && onRamp(activeRamp, footX)) {
        const rampY = rampHeight(activeRamp, footX);
        const upperEnd = Math.min(activeRamp.y1, activeRamp.y2);
        const upperEdge = surfaces.find((surface) => surface.edge === 'top'
          && player.x + PLAYER_WIDTH > surface.left && player.x < surface.right
          && Math.abs(surface.top - upperEnd) <= 2);
        if (upperEdge && rampY - upperEnd <= 4) {
          nextY = upperEdge.top - PLAYER_HEIGHT;
        } else {
          nextRamp = player.ramp;
          nextY = rampY - PLAYER_HEIGHT;
        }
        grounded = true;
      } else {
        player.vy += GRAVITY * dt;
        nextY += player.vy * dt;

        for (const surface of surfaces) {
          if (player.x + PLAYER_WIDTH <= surface.left || player.x >= surface.right) continue;
          if (player.vy >= 0 && previousFeet <= surface.top + 2 && nextY + PLAYER_HEIGHT >= surface.top) {
            nextY = Math.min(nextY, surface.top - PLAYER_HEIGHT);
            grounded = true;
          }
        }

        ramps.forEach((ramp, index) => {
          if (!onRamp(ramp, footX)) return;
          const rampY = rampHeight(ramp, footX);
          // Une fois sur le bord supérieur d'une salle, Pingu peut le longer sans redescendre sur la diagonale.
          if (grounded && surfaces.some((surface) => surface.edge === 'top'
            && player.x + PLAYER_WIDTH > surface.left && player.x < surface.right
            && Math.abs(nextY + PLAYER_HEIGHT - surface.top) <= 2
            && surface.top <= rampY + 2)) return;
          const previousRampY = rampHeight(ramp, Math.max(Math.min(previousFootX, Math.max(ramp.x1, ramp.x2)), Math.min(ramp.x1, ramp.x2)));
          const enteringFromLedge = player.grounded
            && Math.abs(previousFeet - previousRampY) <= 12
            && Math.abs(footX - previousFootX) > 0;
          const landingFromAbove = player.vy >= 0
            && previousFeet <= previousRampY + 2
            && nextY + PLAYER_HEIGHT >= rampY;

          if ((enteringFromLedge || landingFromAbove) && rampY - PLAYER_HEIGHT <= nextY + 12) {
            nextY = rampY - PLAYER_HEIGHT;
            nextRamp = index;
            grounded = true;
          }
        });
      }

      if (!grounded) {
        nextRamp = null;
      }
      player.ramp = nextRamp;
      player.y = Math.max(0, nextY);
      player.grounded = grounded;
      if (grounded || player.y === 0) player.vy = 0;

      const frame = !grounded ? 3 : direction ? 1 + Math.floor(time / 140) % 2 : 0;
      sprite!.style.transform = `translate3d(${Math.round(player.x)}px, ${Math.round(player.y)}px, 0) scaleX(${player.facing})`;
      sprite!.style.backgroundPosition = `${frame * 100 / 3}% 0`;
      animationFrame = requestAnimationFrame(step);
    }

    measure();
    arena.focus({ preventScroll: true });
    const observer = new ResizeObserver(measure);
    observer.observe(arena);
    for (const element of surfaceElements) observer.observe(element);
    const rampObserver = new MutationObserver(measure);
    rampObserver.observe(map, { subtree: true, attributes: true, attributeFilter: ['x1', 'x2', 'y1', 'y2'] });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    animationFrame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(animationFrame);
      observer.disconnect();
      rampObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [arenaRef, playerRef, mapRef, jumpHeightRatio]);
}
