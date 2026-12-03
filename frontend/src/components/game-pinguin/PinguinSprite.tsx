import { forwardRef } from 'react';

type PinguSpriteProps = {
  className?: string;
  frame?: 0 | 1 | 2 | 3;
};

const PinguSprite = forwardRef<HTMLSpanElement, PinguSpriteProps>(function PinguSprite(
  { className = '', frame = 0 },
  ref,
) {
  return (
    <span
      ref={ref}
      className={`block bg-no-repeat ${className}`}
      style={{
        backgroundImage: "url('/penguin_sprite.png')",
        backgroundSize: '400% 100%',
        backgroundPosition: `${(frame * 100) / 3}% 0`,
      }}
      aria-hidden="true"
    />
  );
});

export default PinguSprite;
