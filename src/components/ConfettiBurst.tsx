import { useMemo } from 'react';

const COLORS = [
  'oklch(0.84 0.15 85)',
  'oklch(0.68 0.2 300)',
  'oklch(0.78 0.17 150)',
  'oklch(0.74 0.16 350)',
  'oklch(0.78 0.13 190)',
];

export function ConfettiBurst({ active }: { active: boolean }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        left: `${4 + ((i * 37) % 92)}%`,
        delay: `${(i % 7) * 0.08}s`,
        duration: `${1.4 + (i % 5) * 0.22}s`,
        color: COLORS[i % COLORS.length],
        size: 6 + (i % 4) * 2,
      })),
    []
  );

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            position: 'absolute',
            top: -10,
            left: p.left,
            width: p.size,
            height: p.size * 0.6,
            borderRadius: 2,
            background: p.color,
            animation: `confettiDrop ${p.duration} ease-in ${p.delay} forwards`,
          }}
        />
      ))}
    </div>
  );
}
