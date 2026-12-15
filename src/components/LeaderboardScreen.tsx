import { useState } from 'react';
import type { Player, RoomState } from '../types';
import { ConfettiBurst } from './ConfettiBurst';
import { Icon3DTrophy } from './Icons3D';

interface LeaderboardScreenProps {
  room: RoomState;
  me: Player;
  onPlayAgain: () => void;
  onRematch: () => void;
}

export function LeaderboardScreen({ room, me, onPlayAgain, onRematch }: LeaderboardScreenProps) {
  const [showHistory, setShowHistory] = useState(false);
  const ranked = [...room.players].sort((a, b) => b.score - a.score || b.wins - a.wins);
  const champion = ranked[0];
  const scoreLabel = (v: number) => (room.rules.stakeType === 'rupees' ? `₹${v}` : `${v} pts`);

  const top3 = [
    ranked[1] ? { player: ranked[1], rank: 2, height: 64, ring: 'var(--silver)' } : null,
    ranked[0] ? { player: ranked[0], rank: 1, height: 86, ring: 'var(--gold)' } : null,
    ranked[2] ? { player: ranked[2], rank: 3, height: 50, ring: 'var(--bronze)' } : null,
  ].filter(Boolean) as { player: Player; rank: number; height: number; ring: string }[];

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
      <ConfettiBurst active={true} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
            Game over · {room.round} {room.round === 1 ? 'round' : 'rounds'}
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.01em' }}>
            {champion ? `${champion.name} takes it` : 'Final standings'}
          </div>
        </div>
        <Icon3DTrophy size={36} />
      </div>

      {/* Top-3 Podium */}
      {top3.length >= 2 && (
        <div
          className="game-table"
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 10,
            paddingTop: 22,
            paddingBottom: 12,
          }}
        >
          {top3.map(({ player: p, rank, height, ring }) => (
            <div
              key={p.id}
              style={{
                flex: 1,
                maxWidth: 112,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <span
                style={{
                  width: rank === 1 ? 52 : 42,
                  height: rank === 1 ? 52 : 42,
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: rank === 1 ? 20 : 16,
                  fontWeight: 700,
                  color: '#0B0B10',
                  background: p.color,
                  border: `3px solid ${ring}`,
                  boxShadow: rank === 1 ? '0 0 20px oklch(0.84 0.15 85 / 0.35)' : '0 4px 10px rgba(0,0,0,0.4)',
                }}
              >
                {p.name[0]?.toUpperCase()}
              </span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  maxWidth: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {p.name}
              </span>
              <div
                style={{
                  width: '100%',
                  height,
                  borderRadius: '12px 12px 6px 6px',
                  background:
                    rank === 1
                      ? 'var(--hero-gradient)'
                      : 'linear-gradient(180deg, var(--surface-elevated), var(--surface))',
                  border: `1px solid ${rank === 1 ? 'oklch(0.84 0.15 85 / 0.45)' : 'var(--border-strong)'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 2,
                }}
              >
                <span style={{ fontSize: 16, fontWeight: 700, color: ring }}>#{rank}</span>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {scoreLabel(p.score)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Ranked Rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {ranked.map((p, idx) => (
          <div
            key={p.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 12,
              background: idx === 0 ? 'var(--accent-soft)' : 'var(--surface)',
              border: idx === 0 ? '1px solid oklch(0.62 0.2 300 / 0.4)' : '1px solid transparent',
            }}
          >
            <span
              style={{
                width: 20,
                fontSize: 13,
                fontWeight: 700,
                color: idx === 0 ? 'var(--gold)' : 'var(--text-muted)',
              }}
            >
              {idx + 1}
            </span>
            <span
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                fontWeight: 700,
                color: '#0B0B10',
                background: p.color,
                flexShrink: 0,
              }}
            >
              {p.name[0]?.toUpperCase()}
            </span>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>
              {p.name}
              {p.id === me.id ? ' (you)' : ''}
            </span>
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
              {p.wins} {p.wins === 1 ? 'win' : 'wins'}
            </span>
            <span style={{ fontSize: 15, fontWeight: 700, minWidth: 52, textAlign: 'right' }}>
              {scoreLabel(p.score)}
            </span>
          </div>
        ))}
      </div>

      {/* Match Highlights */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        <div style={{ padding: 10, borderRadius: 12, background: 'var(--surface)', textAlign: 'center' }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--gold)' }}>
            {Math.max(1, ...ranked.map((p) => p.bestStreak || 0))}x
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Best streak</div>
        </div>
        <div style={{ padding: 10, borderRadius: 12, background: 'var(--surface)', textAlign: 'center' }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>
            {scoreLabel(ranked.reduce((sum, p) => sum + p.score, 0))}
          </div>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Total pot</div>
        </div>
        <div style={{ padding: 10, borderRadius: 12, background: 'var(--surface)', textAlign: 'center' }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{room.round}</div>
          <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>Rounds</div>
        </div>
      </div>

      {room.history && room.history.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--text-secondary)',
              padding: '4px 0',
            }}
          >
            {showHistory ? '▾ Hide round history' : `▸ Round-by-round history (${room.history.length})`}
          </button>
          {showHistory && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
              {room.history.map((h) => (
                <div
                  key={h.round}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'var(--surface)',
                    fontSize: 12,
                  }}
                >
                  <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>
                    R{h.round}
                    {h.isJackpot ? ' (2x)' : ''}
                  </span>
                  <span style={{ fontWeight: 600 }}>
                    {h.winnerName} (chit {h.winnerN})
                  </span>
                  <span style={{ color: 'var(--gold)', fontWeight: 700 }}>
                    {scoreLabel(h.stake)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ flex: 1 }} />

      {me.isHost ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" className="primary-btn" onClick={onRematch}>
            Rematch (same rules)
          </button>
          <button type="button" className="secondary-btn" onClick={onPlayAgain}>
            Back to lobby
          </button>
        </div>
      ) : (
        <div
          style={{
            padding: 14,
            background: 'var(--surface)',
            borderRadius: 14,
            fontSize: 13.5,
            color: 'var(--text-secondary)',
            textAlign: 'center',
          }}
        >
          Waiting for host to start a new game…
        </div>
      )}
    </div>
  );
}
