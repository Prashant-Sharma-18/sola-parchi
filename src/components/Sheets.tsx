import type { Player, RoomState } from '../types';
import { getUnlockedBadges, loadCareer } from '../utils/career';

interface ProfileSheetProps {
  room: RoomState;
  me: Player;
  onClose: () => void;
  onLeave: () => void;
}

export function ProfileSheet({ room, me, onClose, onLeave }: ProfileSheetProps) {
  const ranked = [...room.players].sort((a, b) => b.score - a.score || b.wins - a.wins);
  const rank = ranked.findIndex((p) => p.id === me.id) + 1;
  const career = loadCareer();
  const badges = getUnlockedBadges(career);

  return (
    <div
      className="animate-in"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        padding: 18,
        background: 'var(--surface)',
        borderRadius: 18,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
            fontWeight: 700,
            color: '#0B0B10',
            background: me.color,
            flexShrink: 0,
          }}
        >
          {me.name[0]?.toUpperCase()}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{me.name}</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            {me.isHost ? 'Host' : 'Player'} · seat {me.seat}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        <div style={{ padding: 12, background: 'var(--bg-screen)', borderRadius: 12, textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{me.score}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Score</div>
        </div>
        <div style={{ padding: 12, background: 'var(--bg-screen)', borderRadius: 12, textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{me.wins}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Round wins</div>
        </div>
        <div style={{ padding: 12, background: 'var(--bg-screen)', borderRadius: 12, textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>#{rank || 1}</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Rank</div>
        </div>
      </div>

      {/* Career Stats & Badges */}
      <div
        style={{
          padding: 12,
          borderRadius: 12,
          background: 'var(--bg-screen)',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Career ({career.matchesPlayed} matches · {career.matchesWon} won)
        </div>
        {badges.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Win rounds & matches to unlock career badges.
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {badges.map((b) => (
              <span
                key={b.id}
                title={b.desc}
                style={{
                  padding: '4px 9px',
                  borderRadius: 999,
                  background: 'var(--gold-soft)',
                  color: 'var(--gold)',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {b.label}
              </span>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onClose}
        style={{
          border: 0,
          background: 'var(--border)',
          color: 'var(--text-primary)',
          borderRadius: 12,
          padding: 12,
          fontSize: 14,
          fontWeight: 600,
          minHeight: 44,
        }}
      >
        Back to game
      </button>

      <button
        type="button"
        onClick={onLeave}
        style={{
          border: 0,
          background: 'var(--danger-soft)',
          color: 'var(--danger-text)',
          borderRadius: 12,
          padding: 12,
          fontSize: 14,
          fontWeight: 600,
          minHeight: 44,
        }}
      >
        Leave room
      </button>
    </div>
  );
}

interface ManagePlayersSheetProps {
  room: RoomState;
  onClose: () => void;
  onMute: (targetId: string) => void;
  onKick: (targetId: string) => void;
}

export function ManagePlayersSheet({
  room,
  onClose,
  onMute,
  onKick,
}: ManagePlayersSheetProps) {
  const others = room.players.filter((p) => !p.isHost);

  return (
    <div
      className="animate-in"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: 16,
        background: 'var(--surface)',
        borderRadius: 18,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 15, fontWeight: 700 }}>Manage players</div>
        <button
          type="button"
          onClick={onClose}
          style={{ color: 'var(--text-muted)', fontSize: 13, padding: 6, fontWeight: 600 }}
        >
          Done
        </button>
      </div>

      {others.length === 0 ? (
        <div style={{ padding: '18px 0', textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
          No other players in the room yet.
        </div>
      ) : (
        others.map((p) => {
          const tag = p.eliminated
            ? 'out'
            : p.muted
            ? 'muted'
            : !p.connected && !p.isBot
            ? 'offline'
            : p.isBot
            ? `bot · seat ${p.seat}`
            : `seat ${p.seat}`;

          return (
            <div
              key={p.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 0',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#0B0B10',
                  background: p.color,
                  flexShrink: 0,
                }}
              >
                {p.name[0]?.toUpperCase()}
              </span>
              <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{p.name}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{tag}</span>
              <button
                type="button"
                onClick={() => onMute(p.id)}
                style={{
                  border: '1px solid var(--border-strong)',
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  borderRadius: 8,
                  padding: '6px 9px',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                {p.muted ? 'Unmute' : 'Mute'}
              </button>
              <button
                type="button"
                onClick={() => onKick(p.id)}
                style={{
                  border: 0,
                  background: 'var(--danger-soft)',
                  color: 'var(--danger-text)',
                  borderRadius: 8,
                  padding: '6px 9px',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                Kick
              </button>
            </div>
          );
        })
      )}
    </div>
  );
}
