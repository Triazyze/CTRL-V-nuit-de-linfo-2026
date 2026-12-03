import { useEffect, type RefObject } from 'react';

type Surface = { left: number; top: number; right: number; isFloor: boolean };

type PlatformerRefs = {
  arenaRef: RefObject<HTMLDivElement | null>;
  playerRef: RefObject<HTMLSpanElement | null>;
  mapRef: RefObject<HTMLElement | null>;
};

const PLAYER_WIDTH = 48;
const PLAYER_HEIGHT = 64;
const SPEED = 260;
const GRAVITY = 1450;
const MIN_JUMP_SPEED = 680;

export default function usePinguPlatformer({
  arenaRef,
  playerRef,
  mapRef,
}: PlatformerRefs) {
  useEffect(() => {
    const arena = arenaRef.current;
    const sprite = playerRef.current;
    const map = mapRef.current;
    if (!arena || !sprite || !map) return;

    const keys = new Set<string>();
    const player = { x: 0, y: 0, vy: 0, grounded: true, facing: 1 };
    let width = 0;
    let height = 0;
    let surfaces: Surface[] = [];
    let floor: Surface | undefined;
    let jumpSpeed = MIN_JUMP_SPEED;
    let animationFrame = 0;
    let lastTime = performance.now();

    function measure() {
      const bounds = arena!.getBoundingClientRect();
      const changed = width !== bounds.width || height !== bounds.height;
      width = bounds.width;
      height = bounds.height;
      jumpSpeed = Math.max(MIN_JUMP_SPEED, Math.sqrt(2 * GRAVITY * height * .25));

      surfaces = Array.from(map!.querySelectorAll('[data-pingu-surface]'), (element): Surface => {
        const rect = element.getBoundingClientRect();
        const edge = element.getAttribute('data-pingu-surface');
        return {
          left: rect.left - bounds.left,
          top: (edge === 'bottom' ? rect.bottom : rect.top) - bounds.top,
          right: rect.right - bounds.left,
          isFloor: element.hasAttribute('data-pingu-floor'),
        };
      });
      floor = surfaces.find((surface) => surface.isFloor);

      if (changed) {
        player.x = Math.min((floor?.right ?? width) - PLAYER_WIDTH, (floor?.left ?? 0) + width * .04);
        player.y = Math.max(0, (floor?.top ?? height) - PLAYER_HEIGHT);
        player.vy = 0;
        player.grounded = true;
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      keys.add(event.key);
      if (event.key === 'ArrowUp' && !event.repeat && player.grounded) {
        player.vy = -jumpSpeed;
        player.grounded = false;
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
      const direction = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
      if (direction) player.facing = direction;

      const leftEdge = floor?.left ?? 0;
      const rightEdge = (floor?.right ?? width) - PLAYER_WIDTH;
      player.x = Math.max(leftEdge, Math.min(rightEdge, player.x + direction * SPEED * dt));

      player.vy += GRAVITY * dt;
      let nextY = player.y + player.vy * dt;
      let grounded = false;
      for (const surface of surfaces) {
        if (player.x + PLAYER_WIDTH <= surface.left || player.x >= surface.right) continue;
        if (player.vy >= 0 && player.y + PLAYER_HEIGHT <= surface.top + 2 && nextY + PLAYER_HEIGHT >= surface.top) {
          nextY = Math.min(nextY, surface.top - PLAYER_HEIGHT);
          grounded = true;
        }
      }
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
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    animationFrame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(animationFrame);
      observer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [arenaRef, playerRef, mapRef]);
}
