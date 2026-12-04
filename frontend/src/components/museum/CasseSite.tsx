import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';

type Props = {
  mapRef: RefObject<HTMLElement | null>;
  backgroundRef: RefObject<HTMLDivElement | null>;
  onBreak: (id: string) => void;
  onQuit: () => void;
  onRestart: (cleared: boolean) => void;
  ballSpeed: number;
  score: number;
  hyperMode: boolean;
};

type Phase = 'countdown' | 'ready' | 'playing' | 'won' | 'lost';

const BALL_RADIUS = 14;
const PADDLE_WIDTH = 128;
const PADDLE_MARGIN = 55;
const PADDLE_SPEED = 540;
const LAUNCH_X = 0.52;
const LAUNCH_Y = Math.sqrt(1 - LAUNCH_X ** 2);

function hitsRoundedCard(element: HTMLElement, rect: DOMRect, x: number, y: number) {
  const styles = getComputedStyle(element);
  const radius = (value: string, size: number) => {
    const number = Number.parseFloat(value);
    return value.endsWith('%') ? number * size / 100 : number;
  };
  const rawCorners = [styles.borderTopLeftRadius, styles.borderTopRightRadius, styles.borderBottomRightRadius, styles.borderBottomLeftRadius]
    .map((value) => {
      const [horizontal, vertical = horizontal] = value.split(' ');
      return [radius(horizontal, rect.width), radius(vertical, rect.height)] as const;
    });
  // CSS réduit les rayons trop grands (rounded-full) pour qu'ils tiennent dans la boîte.
  const scale = Math.min(1,
    rect.width / (rawCorners[0][0] + rawCorners[1][0]),
    rect.width / (rawCorners[3][0] + rawCorners[2][0]),
    rect.height / (rawCorners[0][1] + rawCorners[3][1]),
    rect.height / (rawCorners[1][1] + rawCorners[2][1]),
  );
  const corners = rawCorners.map(([rx, ry]) => [rx * scale, ry * scale] as const);
  const pointInside = (px: number, py: number) => {
    if (px < rect.left || px > rect.right || py < rect.top || py > rect.bottom) return false;
    const localX = px - rect.left;
    const localY = py - rect.top;
    for (const [index, [rx, ry]] of corners.entries()) {
      if (!rx || !ry) continue;
      const right = index === 1 || index === 2;
      const bottom = index >= 2;
      const cx = right ? rect.width - rx : rx;
      const cy = bottom ? rect.height - ry : ry;
      if ((right ? localX > cx : localX < cx) && (bottom ? localY > cy : localY < cy)) {
        return ((localX - cx) / rx) ** 2 + ((localY - cy) / ry) ** 2 <= 1;
      }
    }
    return true;
  };
  if (pointInside(x, y)) return true;
  for (let index = 0; index < 16; index += 1) {
    const angle = index * Math.PI / 8;
    if (pointInside(x + Math.cos(angle) * BALL_RADIUS, y + Math.sin(angle) * BALL_RADIUS)) return true;
  }
  return false;
}

function hitsSvgShape(element: SVGGeometryElement, x: number, y: number) {
  const inverse = element.getScreenCTM()?.inverse();
  if (!inverse) return false;
  for (let index = -1; index < 16; index += 1) {
    const angle = index * Math.PI / 8;
    const point = new DOMPoint(
      x + (index < 0 ? 0 : Math.cos(angle) * BALL_RADIUS),
      y + (index < 0 ? 0 : Math.sin(angle) * BALL_RADIUS),
    ).matrixTransform(inverse);
    if (element.isPointInFill(point) || element.isPointInStroke(point)) return true;
  }
  return false;
}

export default function CasseSite({ mapRef, backgroundRef, onBreak, onQuit, onRestart, ballSpeed, score, hyperMode }: Props) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const paddleRef = useRef<HTMLDivElement>(null);
  const touchPointerRef = useRef<number | null>(null);
  const controlsRef = useRef<{ move: (clientX: number) => void; launch: () => void } | null>(null);
  const [phase, setPhase] = useState<Phase>('countdown');
  const [countdown, setCountdown] = useState(3);
  const [lives, setLives] = useState(3);
  const speed = ballSpeed * (hyperMode ? 6 : 1.5);

  useEffect(() => {
    const arena = arenaRef.current;
    const map = mapRef.current;
    const ballElement = ballRef.current;
    const paddleElement = paddleRef.current;
    if (!arena || !map || !ballElement || !paddleElement) return;

    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-casse-brique]'))
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        const clip = map.contains(element) ? map.getBoundingClientRect() : arena.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0
          && rect.right > clip.left && rect.left < clip.right
          && rect.bottom > clip.top && rect.top < clip.bottom;
      });
    const orb = map.querySelector<HTMLElement>('[data-casse-orb]')?.getBoundingClientRect();
    const bounds = arena.getBoundingClientRect();
    const broken = new Set<string>();
    const keys = new Set<string>();
    const size = { width: arena.clientWidth, height: arena.clientHeight };
    const paddle = { x: (size.width - PADDLE_WIDTH) / 2 };
    const ball = { x: orb ? orb.left + orb.width / 2 - bounds.left : size.width / 2, y: orb ? orb.top + orb.height / 2 - bounds.top : size.height / 2, vx: speed * LAUNCH_X, vy: -speed * LAUNCH_Y };
    let currentPhase: Phase = 'countdown';
    let remainingLives = 3;
    let frame = 0;
    let shakeAnimation: Animation | null = null;
    let previousTime = performance.now();
    let seconds = 3;
    const countdownTimer = window.setInterval(() => {
      seconds -= 1;
      if (seconds > 0) setCountdown(seconds);
      else {
        window.clearInterval(countdownTimer);
        currentPhase = 'playing';
        setPhase('playing');
      }
    }, 1000);

    function explode(x: number, y: number) {
      const burst = document.createElement('div');
      burst.className = `pointer-events-none absolute rounded-full bg-nuit-yellow ${hyperMode ? 'h-3 w-3 shadow-[0_0_28px_#ffda47]' : 'h-2 w-2 shadow-[0_0_16px_#ffda47]'}`;
      burst.style.left = `${x - (hyperMode ? 6 : 4)}px`;
      burst.style.top = `${y - (hyperMode ? 6 : 4)}px`;
      arena!.appendChild(burst);
      const sparkCount = hyperMode ? 24 : 8;
      const reach = hyperMode ? 170 : 55;
      for (let index = 0; index < sparkCount; index += 1) {
        const spark = burst.cloneNode(false) as HTMLDivElement;
        const angle = index * Math.PI * 2 / sparkCount;
        if (hyperMode) spark.style.backgroundColor = `hsl(${index * 360 / sparkCount} 100% 65%)`;
        arena!.appendChild(spark);
        spark.animate([
          { transform: 'translate(0, 0) scale(1)', opacity: 1 },
          { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach}px) scale(0)`, opacity: 0 },
        ], { duration: hyperMode ? 760 : 480, easing: 'ease-out' }).onfinish = () => spark.remove();
      }
      burst.animate([
        { transform: 'scale(1)', opacity: 0.8 },
        { transform: `scale(${hyperMode ? 18 : 6})`, opacity: 0 },
      ], { duration: hyperMode ? 600 : 340, easing: 'ease-out' }).onfinish = () => burst.remove();
      if (hyperMode && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        shakeAnimation?.cancel();
        shakeAnimation = backgroundRef.current?.animate([
          { transform: 'translate(0, 0) scale(1.025)' },
          { transform: 'translate(7px, -5px) scale(1.025)' },
          { transform: 'translate(-6px, 4px) scale(1.025)' },
          { transform: 'translate(4px, -2px) scale(1.025)' },
          { transform: 'translate(0, 0) scale(1)' },
        ], { duration: 240, easing: 'ease-out' }) ?? null;
      }
    }

    function paddleY() {
      return size.height - PADDLE_MARGIN;
    }

    function draw() {
      paddleElement!.style.transform = `translate3d(${Math.round(paddle.x)}px, ${Math.round(paddleY())}px, 0)`;
      ballElement!.style.transform = `translate3d(${Math.round(ball.x - BALL_RADIUS)}px, ${Math.round(ball.y - BALL_RADIUS)}px, 0)`;
    }

    function resetBall() {
      paddle.x = Math.max(0, Math.min(size.width - PADDLE_WIDTH, paddle.x));
      ball.x = paddle.x + PADDLE_WIDTH / 2;
      ball.y = paddleY() - BALL_RADIUS - 2;
      ball.vx = speed * LAUNCH_X * (Math.random() < 0.5 ? -1 : 1);
      ball.vy = -speed * LAUNCH_Y;
      currentPhase = 'ready';
      setPhase('ready');
      draw();
    }

    function launch() {
      if (currentPhase !== 'ready') return;
      currentPhase = 'playing';
      setPhase('playing');
    }

    function movePaddle(clientX: number) {
      const bounds = arena!.getBoundingClientRect();
      paddle.x = Math.max(0, Math.min(size.width - PADDLE_WIDTH, clientX - bounds.left - PADDLE_WIDTH / 2));
      if (currentPhase === 'ready') ball.x = paddle.x + PADDLE_WIDTH / 2;
      draw();
    }

    function keyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();
      if (key === 'escape') {
        event.preventDefault();
        onQuit();
        return;
      }
      if (key === 'arrowleft' || key === 'arrowright' || key === 'q' || key === 'd') {
        event.preventDefault();
        keys.add(key);
      }
      if ((event.code === 'Space' || key === ' ') && !(event.target instanceof HTMLElement && event.target.closest('button'))) {
        event.preventDefault();
        launch();
      }
    }

    function keyUp(event: KeyboardEvent) {
      keys.delete(event.key.toLowerCase());
    }

    function blur() {
      keys.clear();
    }

    function step(time: number) {
      const dt = Math.min((time - previousTime) / 1000, 0.025);
      previousTime = time;
      const direction = Number(keys.has('arrowright') || keys.has('d')) - Number(keys.has('arrowleft') || keys.has('q'));
      if (direction) {
        paddle.x = Math.max(0, Math.min(size.width - PADDLE_WIDTH, paddle.x + direction * PADDLE_SPEED * dt));
      }

      if (currentPhase === 'ready') {
        ball.x = paddle.x + PADDLE_WIDTH / 2;
        ball.y = paddleY() - BALL_RADIUS - 2;
      } else if (currentPhase === 'playing') {
        // Plusieurs petits pas empêchent la balle rapide de traverser les éléments fins.
        const steps = Math.ceil(dt / 0.008);
        for (let index = 0; index < steps && currentPhase === 'playing'; index += 1) {
          const slice = dt / steps;
          const oldX = ball.x;
          const oldY = ball.y;
          ball.x += ball.vx * slice;
          ball.y += ball.vy * slice;

          if (ball.x < BALL_RADIUS || ball.x > size.width - BALL_RADIUS) {
            ball.x = Math.max(BALL_RADIUS, Math.min(size.width - BALL_RADIUS, ball.x));
            ball.vx *= -1;
          }
          if (ball.y < BALL_RADIUS) {
            ball.y = BALL_RADIUS;
            ball.vy = Math.abs(ball.vy);
          }

          if (ball.vy > 0 && oldY + BALL_RADIUS <= paddleY() && ball.y + BALL_RADIUS >= paddleY()
            && ball.x >= paddle.x - BALL_RADIUS && ball.x <= paddle.x + PADDLE_WIDTH + BALL_RADIUS) {
            const angle = ((ball.x - paddle.x) / PADDLE_WIDTH - 0.5) * 1.8;
            ball.vx = Math.sin(angle) * speed;
            ball.vy = -Math.cos(angle) * speed;
            ball.y = paddleY() - BALL_RADIUS;
          }

          const arenaBounds = arena!.getBoundingClientRect();
          for (const element of targets) {
            const id = element.dataset.casseBrique;
            if (!id || broken.has(id)) continue;
            const rect = element.getBoundingClientRect();
            const left = rect.left - arenaBounds.left;
            const top = rect.top - arenaBounds.top;
            const nearestX = Math.max(left, Math.min(ball.x, left + rect.width));
            const nearestY = Math.max(top, Math.min(ball.y, top + rect.height));
            if ((ball.x - nearestX) ** 2 + (ball.y - nearestY) ** 2 > BALL_RADIUS ** 2) continue;
            const screenX = ball.x + arenaBounds.left;
            const screenY = ball.y + arenaBounds.top;
            if (element instanceof SVGGeometryElement && !hitsSvgShape(element, screenX, screenY)) continue;
            if (element.dataset.casseShape === 'circle') {
              const centerX = rect.left + rect.width / 2;
              const centerY = rect.top + rect.height / 2;
              const radius = Math.min(rect.width, rect.height) / 2;
              if (Math.hypot(screenX - centerX, screenY - centerY) > radius + BALL_RADIUS) continue;
            }
            if (element.dataset.casseShape === 'rounded' && !hitsRoundedCard(element, rect, screenX, screenY)) continue;

            broken.add(id);
            onBreak(id);
            explode(nearestX, nearestY);
            // La bordure de la navbar se brise sans renvoyer la balle : l'accueil reste atteignable.
            if (id !== 'nav-bar') {
              if (oldY + BALL_RADIUS <= top || oldY - BALL_RADIUS >= top + rect.height) ball.vy *= -1;
              else if (oldX + BALL_RADIUS <= left || oldX - BALL_RADIUS >= left + rect.width) ball.vx *= -1;
              else ball.vy *= -1;
            }
            if (broken.size === targets.length) {
              currentPhase = 'won';
              setPhase('won');
            }
            break;
          }

          if (ball.y - BALL_RADIUS > size.height) {
            remainingLives -= 1;
            setLives(remainingLives);
            if (remainingLives === 0) {
              currentPhase = 'lost';
              setPhase('lost');
            } else resetBall();
          }
        }
      }

      draw();
      frame = requestAnimationFrame(step);
    }

    const observer = new ResizeObserver(() => {
      size.width = arena.clientWidth;
      size.height = arena.clientHeight;
      paddle.x = Math.max(0, Math.min(size.width - PADDLE_WIDTH, paddle.x));
      if (currentPhase === 'ready') resetBall();
    });
    observer.observe(arena);
    controlsRef.current = { move: movePaddle, launch };
    arena.focus({ preventScroll: true });
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', blur);
    draw();
    frame = requestAnimationFrame(step);

    return () => {
      window.clearInterval(countdownTimer);
      cancelAnimationFrame(frame);
      shakeAnimation?.cancel();
      observer.disconnect();
      controlsRef.current = null;
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', blur);
    };
  }, [mapRef, backgroundRef, onBreak, onQuit, speed, hyperMode]);

  return createPortal((
    <div
      ref={arenaRef}
      tabIndex={-1}
      aria-label="Jeu casse-site"
      className="fixed inset-0 z-50 cursor-crosshair touch-none outline-none"
      onPointerMove={(event) => {
        if (event.pointerType !== 'touch' || touchPointerRef.current === event.pointerId) {
          controlsRef.current?.move(event.clientX);
        }
      }}
      onPointerDown={(event) => {
        if (!(event.target instanceof HTMLElement && event.target.closest('button'))) {
          if (event.pointerType === 'touch') {
            if (touchPointerRef.current !== null) return;
            touchPointerRef.current = event.pointerId;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          controlsRef.current?.move(event.clientX);
          controlsRef.current?.launch();
        }
      }}
      onPointerUp={(event) => {
        if (touchPointerRef.current === event.pointerId) touchPointerRef.current = null;
      }}
      onPointerCancel={(event) => {
        if (touchPointerRef.current === event.pointerId) touchPointerRef.current = null;
      }}
      onLostPointerCapture={(event) => {
        if (touchPointerRef.current === event.pointerId) touchPointerRef.current = null;
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-nuit-night/25" />
      <div className="pointer-events-none absolute bottom-1 left-1/2 z-10 -translate-x-1/2 rounded-t-lg border border-nuit-yellow/70 bg-nuit-night/90 px-3 py-1 font-display text-xs font-bold whitespace-nowrap text-nuit-white shadow-[0_0_12px_#ffda47] sm:text-sm" aria-live="polite">
        Score {score} · Vies {lives}
      </div>
      <button type="button" onClick={onQuit} className="absolute right-4 bottom-16 cursor-pointer rounded-lg border border-nuit-yellow bg-nuit-night px-4 py-2 font-display font-bold text-nuit-white hover:bg-nuit-blue">
        Quitter ✕
      </button>
      <div ref={paddleRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-4 w-32 rounded-full border-2 border-nuit-yellow bg-nuit-cyan shadow-[0_0_20px_#55cbd6] will-change-transform" />
      <div ref={ballRef} aria-hidden="true" className={`pointer-events-none absolute top-0 left-0 h-7 w-7 rounded-full border-2 border-cyan-100 shadow-[0_0_28px_#5ceaff,inset_0_0_20px_#edffff] will-change-transform ${hyperMode ? 'hyper-ball' : 'bg-[radial-gradient(circle_at_35%_30%,#d1ffff,#55c9ff_25%,#2444e8_62%,#122778)]'}`} />
      {phase === 'countdown' && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-nuit-night/25 text-center">
          <span className="font-display text-8xl font-black text-nuit-yellow drop-shadow-[0_0_25px_#ffda47]" aria-live="assertive">{countdown}</span>
          <p className="mt-3 rounded-lg bg-nuit-night/90 px-4 py-2 text-sm text-nuit-white">← → ou Q / D : déplacer la raquette · Échap : quitter</p>
        </div>
      )}
      {phase !== 'playing' && phase !== 'countdown' && (
        <div className="absolute top-1/2 left-1/2 w-72 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-nuit-yellow bg-nuit-night/95 p-5 text-center text-nuit-white shadow-xl sm:w-88">
          <h2 className="m-0 font-display text-xl font-black text-nuit-yellow">
            {phase === 'won' ? 'Musée démoli !' : phase === 'lost' ? 'La balle est perdue' : 'Casse-site'}
          </h2>
          {phase === 'won' && <p className="mb-0 text-sm">La balle ira plus vite au prochain essai.</p>}
          {phase === 'ready' ? (
            <p className="mb-0 text-sm leading-6">Souris ou doigt pour déplacer la raquette. Clique ou appuie sur Espace pour lancer la balle. Q/D ou ←/→ fonctionnent aussi.</p>
          ) : (
            <button type="button" onClick={() => onRestart(phase === 'won')} className="mt-4 cursor-pointer rounded-full bg-nuit-yellow px-5 py-2 font-display font-bold text-nuit-night hover:bg-nuit-cream">
              Reconstruire et rejouer
            </button>
          )}
        </div>
      )}
    </div>
  ), document.body);
}
