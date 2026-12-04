import { useEffect, useRef, useState, type RefObject } from 'react';

type Props = {
  mapRef: RefObject<HTMLElement | null>;
  onBreak: (id: string) => void;
  onQuit: () => void;
  onRestart: () => void;
};

type Phase = 'ready' | 'playing' | 'won' | 'lost';

const BALL_RADIUS = 10;
const PADDLE_WIDTH = 128;
const PADDLE_MARGIN = 55;
const BALL_SPEED = 390;
const PADDLE_SPEED = 540;

export default function CasseSite({ mapRef, onBreak, onQuit, onRestart }: Props) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const paddleRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<{ move: (clientX: number) => void; launch: () => void } | null>(null);
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);

  useEffect(() => {
    const arena = arenaRef.current;
    const map = mapRef.current;
    const ballElement = ballRef.current;
    const paddleElement = paddleRef.current;
    if (!arena || !map || !ballElement || !paddleElement) return;

    const targets = Array.from(map.querySelectorAll<HTMLElement>('[data-casse-brique]'))
      .filter((element) => element.getBoundingClientRect().width > 0);
    const broken = new Set<string>();
    const keys = new Set<string>();
    const size = { width: arena.clientWidth, height: arena.clientHeight };
    const paddle = { x: (size.width - PADDLE_WIDTH) / 2 };
    const ball = { x: size.width / 2, y: size.height - PADDLE_MARGIN - BALL_RADIUS - 2, vx: BALL_SPEED * 0.62, vy: -BALL_SPEED };
    let currentPhase: Phase = 'ready';
    let remainingLives = 3;
    let frame = 0;
    let previousTime = performance.now();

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
      ball.vx = BALL_SPEED * (Math.random() < 0.5 ? -0.62 : 0.62);
      ball.vy = -BALL_SPEED;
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
        const oldX = ball.x;
        const oldY = ball.y;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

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
          ball.vx = Math.sin(angle) * BALL_SPEED;
          ball.vy = -Math.cos(angle) * BALL_SPEED;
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

          broken.add(id);
          onBreak(id);
          setScore(broken.size * 100);
          if (oldY + BALL_RADIUS <= top || oldY - BALL_RADIUS >= top + rect.height) ball.vy *= -1;
          else if (oldX + BALL_RADIUS <= left || oldX - BALL_RADIUS >= left + rect.width) ball.vx *= -1;
          else ball.vy *= -1;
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
      cancelAnimationFrame(frame);
      observer.disconnect();
      controlsRef.current = null;
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', blur);
    };
  }, [mapRef, onBreak, onQuit]);

  return (
    <div
      ref={arenaRef}
      tabIndex={-1}
      aria-label="Jeu casse-site"
      className="absolute inset-0 z-40 cursor-crosshair touch-none outline-none"
      onPointerMove={(event) => controlsRef.current?.move(event.clientX)}
      onPointerDown={(event) => {
        if (!(event.target instanceof HTMLElement && event.target.closest('button'))) {
          controlsRef.current?.move(event.clientX);
          controlsRef.current?.launch();
        }
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-nuit-night/25" />
      <div className="pointer-events-none absolute top-4 left-4 rounded-lg border border-nuit-yellow bg-nuit-night/90 px-4 py-2 font-display text-sm font-bold text-nuit-white sm:text-base">
        Score {score} · Vies {lives}
      </div>
      <button type="button" onClick={onQuit} className="absolute top-4 right-4 cursor-pointer rounded-lg border border-nuit-yellow bg-nuit-night px-4 py-2 font-display font-bold text-nuit-white hover:bg-nuit-blue">
        Quitter ✕
      </button>
      <div ref={paddleRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-4 w-32 rounded-full border-2 border-nuit-yellow bg-nuit-cyan shadow-[0_0_20px_#55cbd6] will-change-transform" />
      <div ref={ballRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 h-5 w-5 rounded-full border-2 border-nuit-cream bg-nuit-yellow shadow-[0_0_20px_#ffda47] will-change-transform" />
      {phase !== 'playing' && (
        <div className="absolute top-1/2 left-1/2 w-72 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-nuit-yellow bg-nuit-night/95 p-5 text-center text-nuit-white shadow-xl sm:w-88">
          <h2 className="m-0 font-display text-xl font-black text-nuit-yellow">
            {phase === 'won' ? 'Musée démoli !' : phase === 'lost' ? 'La balle est perdue' : 'Casse-site'}
          </h2>
          {phase === 'ready' ? (
            <p className="mb-0 text-sm leading-6">Souris ou doigt pour déplacer la raquette. Clique ou appuie sur Espace pour lancer la balle. Q/D ou ←/→ fonctionnent aussi.</p>
          ) : (
            <button type="button" onClick={onRestart} className="mt-4 cursor-pointer rounded-full bg-nuit-yellow px-5 py-2 font-display font-bold text-nuit-night hover:bg-nuit-cream">
              Reconstruire et rejouer
            </button>
          )}
        </div>
      )}
    </div>
  );
}
