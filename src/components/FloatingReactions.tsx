import type { ReactionEvent } from '../types';
import { ReactionIcon3D, type ReactionId } from './Icons3D';

const REACTIONS: { id: ReactionId; label: string }[] = [
  { id: 'fire', label: 'Fire' },
  { id: 'eyes', label: 'Eyes' },
  { id: 'pray', label: 'Pray' },
  { id: 'laugh', label: 'Laugh' },
  { id: 'skull', label: 'Skull' },
  { id: 'party', label: 'Party' },
];

interface FloatingReactionsProps {
  reactions: ReactionEvent[];
  muted: boolean;
  onReact: (reactionId: string) => void;
}

export function FloatingReactions({ reactions, muted, onReact }: FloatingReactionsProps) {
  return (
    <>
      {/* Floating overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          zIndex: 25,
        }}
      >
        {reactions.map((r, idx) => (
          <div
            key={r.id}
            style={{
              position: 'absolute',
              bottom: 78,
              right: `${16 + ((idx * 19) % 58)}%`,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 9px',
              borderRadius: 999,
              background: 'rgba(24, 24, 34, 0.92)',
              border: `1px solid ${r.color}`,
              boxShadow: '0 6px 16px rgba(0,0,0,0.45)',
              animation: 'floatUpFade 1.8s ease-out forwards',
            }}
          >
            <ReactionIcon3D id={r.emoji} size={18} />
            <span style={{ fontSize: 11, fontWeight: 700, color: r.color }}>{r.name}</span>
          </div>
        ))}
      </div>

      {/* Reaction Tray */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 6,
          padding: '6px 8px',
          background: 'var(--surface)',
          borderRadius: 12,
          border: '1px solid var(--border)',
        }}
      >
        {REACTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={muted}
            onClick={() => onReact(item.id)}
            title={muted ? 'You are muted' : item.label}
            aria-label={item.label}
            style={{
              flex: 1,
              height: 34,
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--bg-screen)',
              opacity: muted ? 0.35 : 1,
              transition: 'transform 0.1s ease',
            }}
          >
            <ReactionIcon3D id={item.id} size={20} />
          </button>
        ))}
      </div>
    </>
  );
}
