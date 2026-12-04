import { useEffect, type RefObject } from 'react';

type Surface = { left: number; top: number; right: number; edge: 'top' | 'bottom'; isFloor: boolean };
type Ramp = { x1: number; y1: number; x2: number; y2: number };
export type PinguPosition = { x: number; y: number; facing: number };
export type PinguVirtualInput = { x: number; y: number };

type PlatformerRefs = {
  arenaRef: RefObject<HTMLDivElement | null>;
  playerRef: RefObject<HTMLSpanElement | null>;
  mapRef: RefObject<HTMLElement | null>;
  positionRef: RefObject<PinguPosition | null>;
  virtualInputRef: RefObject<PinguVirtualInput>;
  interactRef: RefObject<(() => void) | null>;
  jumpHeightRatio?: number;
};

const PLAYER_WIDTH = 48;
const PLAYER_HEIGHT = 64;
const SPEED = 260;
const GRAVITY = 1450;
const MIN_JUMP_SPEED = 680;
const INTERACTION_DISTANCE = 90;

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
  positionRef,
  virtualInputRef,
  interactRef,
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
    let dropThroughUntil = 0;
    let dropTop: number | null = null;
    let animationFrame = 0;
    let lastTime = performance.now();
    let measured = false;
    let previousVirtualY = 0;

    function measure() {
      const bounds = arena!.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const previousWidth = width;
      const previousHeight = height;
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

      if (!measured) {
        const saved = positionRef.current;
        player.x = saved ? saved.x * width - PLAYER_WIDTH / 2 : (floor?.left ?? 0) + width * .04;
        player.y = (saved ? Math.min(saved.y * height, floor?.top ?? height) : floor?.top ?? height) - PLAYER_HEIGHT;
        player.facing = saved?.facing ?? 1;
        measured = true;
      } else if (changed && previousWidth && previousHeight) {
        player.x = (player.x + PLAYER_WIDTH / 2) / previousWidth * width - PLAYER_WIDTH / 2;
        player.y = (player.y + PLAYER_HEIGHT) / previousHeight * height - PLAYER_HEIGHT;
        player.vy = 0;
        player.ramp = null;
      }
      player.x = Math.max(floor?.left ?? 0, Math.min((floor?.right ?? width) - PLAYER_WIDTH, player.x));
      player.y = Math.max(0, Math.min((floor?.top ?? height) - PLAYER_HEIGHT, player.y));
      player.grounded = surfaces.some((surface) => surface.edge === 'top'
        && player.x + PLAYER_WIDTH > surface.left && player.x < surface.right
        && Math.abs(surface.top - player.y - PLAYER_HEIGHT) <= 5);
    }

    function interact() {
      const bounds = arena!.getBoundingClientRect();
      const centerX = bounds.left + player.x + PLAYER_WIDTH / 2;
      const centerY = bounds.top + player.y + PLAYER_HEIGHT / 2;
      let closest: HTMLElement | null = null;
      let closestDistance = INTERACTION_DISTANCE;

      for (const element of map!.querySelectorAll<HTMLElement>('[data-pingu-interact]')) {
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height || element.getAttribute('aria-disabled') === 'true') continue;
        const dx = Math.max(rect.left - centerX, 0, centerX - rect.right);
        const dy = Math.max(rect.top - centerY, 0, centerY - rect.bottom);
        const distance = Math.hypot(dx, dy);
        if (distance < closestDistance) {
          closest = element;
          closestDistance = distance;
        }
      }

      const target = closest?.matches('a, button') ? closest : closest?.querySelector<HTMLElement>('a, button');
      target?.click();
    }
    interactRef.current = interact;

    function jump() {
      if (!player.grounded) return;
      player.vy = -jumpSpeed;
      player.grounded = false;
      player.ramp = null;
    }

    function drop() {
      if (!player.grounded) return;
      const feet = player.y + PLAYER_HEIGHT;
      const support = surfaces.find((surface) => surface.edge === 'top'
        && player.x + PLAYER_WIDTH > surface.left && player.x < surface.right
        && Math.abs(surface.top - feet) <= 5);
      if (support?.isFloor) return;
      if (support || player.ramp !== null) {
        dropTop = support?.top ?? null;
        dropThroughUntil = performance.now() + 350;
        player.y += 6;
        player.vy = 40;
        player.grounded = false;
        player.ramp = null;
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      const isSpace = event.code === 'Space' || key === ' ';
      if (!['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'q', 'd', 'z', 's'].includes(key) && !isSpace) return;
      if (document.querySelector('dialog[open], .litha-overlay')) return;
      if (event.target instanceof HTMLElement && event.target.matches('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      if (isSpace) {
        if (!event.repeat) interact();
        return;
      }
      keys.add(key);
      if ((key === 'arrowup' || key === 'z') && !event.repeat) jump();
      if ((key === 'arrowdown' || key === 's') && !event.repeat) drop();
    }

    function onKeyUp(event: KeyboardEvent) {
      keys.delete(event.key.toLowerCase());
    }

    function onBlur() {
      keys.clear();
      virtualInputRef.current = { x: 0, y: 0 };
    }

    function step(time: number) {
      const dt = Math.min((time - lastTime) / 1000, .033);
      lastTime = time;
      const modalOpen = Boolean(document.querySelector('dialog[open], .litha-overlay'));
      if (modalOpen) keys.clear();
      const virtual = modalOpen ? { x: 0, y: 0 } : virtualInputRef.current;
      if (virtual.y < -0.5 && previousVirtualY >= -0.5) jump();
      if (virtual.y > 0.5 && previousVirtualY <= 0.5) drop();
      previousVirtualY = virtual.y;
      const keyboardDirection = Number(keys.has('arrowright') || keys.has('d')) - Number(keys.has('arrowleft') || keys.has('q'));
      const direction = keyboardDirection || virtual.x;
      if (direction) player.facing = Math.sign(direction);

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
      if (activeRamp && time >= dropThroughUntil && onRamp(activeRamp, footX)) {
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
          if (time < dropThroughUntil && dropTop !== null && Math.abs(surface.top - dropTop) <= 8) continue;
          if (player.vy >= 0 && previousFeet <= surface.top + 2 && nextY + PLAYER_HEIGHT >= surface.top) {
            nextY = Math.min(nextY, surface.top - PLAYER_HEIGHT);
            grounded = true;
          }
        }

        ramps.forEach((ramp, index) => {
          if (time < dropThroughUntil) return;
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
      if (width && height) {
        positionRef.current = {
          x: (player.x + PLAYER_WIDTH / 2) / width,
          y: (player.y + PLAYER_HEIGHT) / height,
          facing: player.facing,
        };
      }
      cancelAnimationFrame(animationFrame);
      observer.disconnect();
      rampObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      interactRef.current = null;
    };
  }, [arenaRef, playerRef, mapRef, positionRef, virtualInputRef, interactRef, jumpHeightRatio]);
}
