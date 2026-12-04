import { useRef, useState, type PointerEvent } from 'react';

export type JoystickDirection = { x: number; y: number };

type Props = {
  label: string;
  onChange: (direction: JoystickDirection) => void;
  compact?: boolean;
};

export default function VirtualJoystick({ label, onChange, compact = false }: Props) {
  const activePointer = useRef<number | null>(null);
  const [direction, setDirection] = useState<JoystickDirection>({ x: 0, y: 0 });

  function update(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const radius = rect.width / 2;
    const x = (event.clientX - rect.left - radius) / radius;
    const y = (event.clientY - rect.top - radius) / radius;
    const length = Math.max(1, Math.hypot(x, y));
    const next = { x: x / length, y: y / length };
    setDirection(next);
    onChange(next);
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    setDirection({ x: 0, y: 0 });
    onChange({ x: 0, y: 0 });
  }

  return (
    <div className="flex flex-col items-center gap-1" role="group" aria-label={label}>
      <div
        className={`relative touch-none rounded-full border-2 border-nuit-cyan bg-nuit-night/80 shadow-lg select-none ${compact ? 'h-18 w-18' : 'h-22 w-22 sm:h-24 sm:w-24'}`}
        onPointerDown={(event) => {
          if (activePointer.current !== null) return;
          activePointer.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          update(event);
        }}
        onPointerMove={(event) => {
          if (activePointer.current === event.pointerId) update(event);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        <div className="pointer-events-none absolute inset-3 rounded-full border border-nuit-yellow/50" />
        <div
          className={`pointer-events-none absolute top-1/2 left-1/2 rounded-full border-2 border-nuit-cream bg-nuit-blue shadow-md ${compact ? 'h-7 w-7' : 'h-9 w-9'}`}
          style={{ transform: `translate(calc(-50% + ${direction.x * (compact ? 20 : 26)}px), calc(-50% + ${direction.y * (compact ? 20 : 26)}px))` }}
        />
      </div>
      <span className="rounded bg-nuit-night/80 px-2 py-0.5 text-xs font-bold text-nuit-white">{label}</span>
    </div>
  );
}
