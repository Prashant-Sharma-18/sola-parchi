import { useState } from 'react';
import type { Player, ReactionEvent, RoomState } from '../types';
import { FloatingReactions } from './FloatingReactions';
import { Icon3DCoin, Icon3DFlame } from './Icons3D';

interface DrawScreenProps {
  room: RoomState;
  me: Player;
  reactions: ReactionEvent[];
  peeked: { slotIndex: number; n: number } | null;
  onPick: (slotIndex: number) => void;
  onPeek: (slotIndex: number) => void;
  onSwap: (targetSlotIndex: number) => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onReact: (emoji: string) => void;
  onTaunt: (text: string) => void;
}

const TILT_ANGLES = [-2.2, 1.4, -1.1, 2.0, 1.6, -1.8, 0.9, -2.1, -1.3, 1.9, -0.8, 1.5, 2.1, -1.5, 1.2, -1.9];
const TAUNTS = ['Watch this!', 'Too close!', 'Nice pick!', 'Unlucky!'];

export function DrawScreen({
  room,
  me,
  reactions,
  peeked,
  onPick,
  onPeek,
  onSwap,
  onTogglePause,
  onRestart,
  onReact,
  onTaunt,
}: DrawScreenProps) {
  const [powerMode, setPowerMode] = useState<'none' | 'peek' | 'swap'>('none');

  const activePlayers = room.players.filter((p) => !p.eliminated);
  const pickedIds = new Set(Object.values(room.picks));
  const drawnCount = pickedIds.size;
  const drawPct = activePlayers.length
    ? `${Math.round((drawnCount / activePlayers.length) * 100)}%`
    : '0%';

  const hasPicked = pickedIds.has(me.id);
  const drawTitle = me.spectating
    ? 'Spectating · joining next match'
    : powerMode === 'peek'
    ? 'Tap a chit to peek'
    : powerMode === 'swap'
    ? 'Tap a taken chit to swap'
    : me.eliminated
    ? 'You are out — watching'
    : hasPicked
    ? 'Chit picked · waiting'
    : 'Pick a chit';

  const isUrgent = room.timeLeft <= 5 && !room.paused;
  const timerColor = room.timeLeft <= 5 ? 'var(--danger)' : 'var(--accent)';
  const byId = (id: string) => room.players.find((p) => p.id === id);

  const totalTime = Math.max(1, room.rules.timer);
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - Math.max(0, Math.min(1, room.timeLeft / totalTime)));

  const isJackpot = Boolean(
    room.rules.jackpotFinal && room.rules.rounds > 1 && room.round === room.rules.rounds
  );
  const roundStake = isJackpot ? room.rules.stake * 2 : room.rules.stake;
  const stakeLabel =
    room.rules.stakeType === 'rupees' ? `₹${roundStake}` : `${roundStake} pts`;

  const canUsePowerup = !room.paused && !me.eliminated && !me.powerupUsed;
  const canSwap = canUsePowerup && hasPicked && drawnCount >= 2;
  const canPeek = canUsePowerup && !hasPicked;

  const latestChat = room.chat[0];

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
      {/* Header + SVG Circular Timer Ring */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
              {room.suddenDeath ? 'Sudden Death' : `R${room.round}/${room.rules.rounds}`}
            </span>
            {room.suddenDeath && (
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: 999,
                  background: 'var(--danger-soft)',
                  color: 'var(--danger-text)',
                }}
              >
                Tie-Breaker
              </span>
            )}
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px 2px 4px',
                borderRadius: 999,
                background: 'var(--gold-soft)',
                color: 'var(--gold)',
              }}
            >
              <Icon3DCoin size={15} />
              {isJackpot ? `2x Jackpot ${stakeLabel}` : `Prize ${stakeLabel}`}
            </span>
            {room.rules.variant === 'ulta' && (
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: 999,
                  background: 'var(--accent-soft)',
                  color: '#D8C7FF',
                }}
              >
                Ulta: Lowest wins
              </span>
            )}
          </div>
          <div style={{ fontSize: 19, fontWeight: 700 }}>{drawTitle}</div>
        </div>

        <div
          className={isUrgent ? 'timer-urgent' : ''}
          style={{
            position: 'relative',
            width: 54,
            height: 54,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="54" height="54" viewBox="0 0 54 54" style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx="27"
              cy="27"
              r={ringRadius}
              fill="var(--surface)"
              stroke="var(--border-strong)"
              strokeWidth="4"
            />
            <circle
              cx="27"
              cy="27"
              r={ringRadius}
              fill="none"
              stroke={timerColor}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              style={{ transition: 'stroke-dashoffset 0.9s linear, stroke 0.2s ease' }}
            />
          </svg>
          <span
            style={{
              position: 'absolute',
              fontSize: 17,
              fontWeight: 700,
              color: room.timeLeft <= 5 ? 'var(--danger-text)' : 'var(--text-primary)',
            }}
          >
            {room.timeLeft}
          </span>
        </div>
      </div>

      {/* Live Player Status Strip */}
      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
        {room.players.map((p) => {
          const picked = pickedIds.has(p.id);
          return (
            <div
              key={p.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 8px 4px 4px',
                borderRadius: 999,
                background: picked ? 'var(--accent-soft)' : 'var(--surface)',
                border: `1px solid ${picked ? 'var(--accent)' : 'var(--border)'}`,
                opacity: p.eliminated ? 0.35 : 1,
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: p.color,
                  color: '#0B0B10',
                  fontSize: 10,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {p.name[0]?.toUpperCase()}
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                {p.name}
              </span>
              {p.streak >= 2 && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 1,
                    fontSize: 10,
                    fontWeight: 700,
                    color: 'var(--gold)',
                  }}
                >
                  <Icon3DFlame size={12} />
                  {p.streak}x
                </span>
              )}
              <span style={{ fontSize: 10.5, color: picked ? 'var(--success)' : 'var(--text-muted)' }}>
                {p.eliminated ? '✕' : picked ? '✓' : '…'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress Bar + Power-up Control */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ height: 6, background: 'var(--surface)', borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                background: 'var(--accent)',
                borderRadius: 999,
                transition: 'width 0.4s ease',
                width: drawPct,
              }}
            />
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            {drawnCount}/{activePlayers.length} drawn
            {room.paused ? ' · paused by host' : ''}
          </div>
        </div>

        {!me.eliminated && (
          <button
            type="button"
            disabled={me.powerupUsed || (!canPeek && !canSwap)}
            onClick={() => {
              if (powerMode !== 'none') setPowerMode('none');
              else if (canPeek) setPowerMode('peek');
              else if (canSwap) setPowerMode('swap');
            }}
            style={{
              padding: '6px 11px',
              borderRadius: 999,
              fontSize: 11.5,
              fontWeight: 700,
              background:
                powerMode !== 'none'
                  ? 'var(--gold)'
                  : me.powerupUsed
                  ? 'var(--surface)'
                  : 'var(--accent-soft)',
              color:
                powerMode !== 'none'
                  ? '#0B0B10'
                  : me.powerupUsed
                  ? 'var(--text-muted)'
                  : '#E2D4FF',
              border: '1px solid var(--border-strong)',
              opacity: me.powerupUsed ? 0.5 : 1,
              whiteSpace: 'nowrap',
            }}
          >
            {me.powerupUsed
              ? 'Power used'
              : powerMode !== 'none'
              ? 'Cancel'
              : hasPicked
              ? 'Swap (1x)'
              : 'Peek (1x)'}
          </button>
        )}
      </div>

      {/* Felt Tabletop Chit Grid */}
      <div className="game-table" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
          {Array.from({ length: room.chitCount }, (_, idx) => {
            const ownerId = room.picks[idx];
            const owner = ownerId ? byId(ownerId) : null;
            const isMine = owner?.id === me.id;
            const isPeekedHere = peeked?.slotIndex === idx;

            const canTapNormal = !room.paused && !me.eliminated && !hasPicked && !owner && powerMode === 'none';
            const canTapPeek = !room.paused && !me.eliminated && !hasPicked && !owner && powerMode === 'peek';
            const canTapSwap = !room.paused && !me.eliminated && hasPicked && owner && !isMine && powerMode === 'swap';
            const canTap = canTapNormal || canTapPeek || canTapSwap;
            const tilt = TILT_ANGLES[idx % TILT_ANGLES.length];

            return (
              <button
                key={idx}
                type="button"
                disabled={!canTap}
                onClick={() => {
                  if (canTapPeek) {
                    setPowerMode('none');
                    onPeek(idx);
                  } else if (canTapSwap) {
                    setPowerMode('none');
                    onSwap(idx);
                  } else if (canTapNormal) {
                    onPick(idx);
                  }
                }}
                className="chit-btn"
                aria-label={owner ? `Chit ${idx + 1} taken by ${owner.name}` : `Pick chit ${idx + 1}`}
                style={{
                  transform: isMine
                    ? 'translateY(-6px) scale(1.05) rotate(0deg)'
                    : owner
                    ? 'scale(0.92) rotate(0deg)'
                    : `rotate(${tilt}deg)`,
                  opacity: owner && !isMine ? 0.72 : 1,
                  boxShadow: isMine
                    ? 'var(--shadow-chit-selected)'
                    : canTapSwap || canTapPeek
                    ? '0 0 0 2px var(--gold), var(--shadow-chit)'
                    : 'var(--shadow-chit)',
                  cursor: canTap ? 'pointer' : 'default',
                }}
              >
                <span className="parchi-corner" />
                <span className="chit-crease-v" />
                <span className="chit-crease-h" />
                {isPeekedHere && !owner && (
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      fontWeight: 800,
                      color: '#0B0B10',
                      background: 'rgba(240, 198, 64, 0.88)',
                    }}
                  >
                    {peeked.n}
                  </span>
                )}
                {owner && (
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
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
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.35)',
                        background: owner.color,
                        border: isMine ? '2px solid #fff' : 'none',
                      }}
                    >
                      {owner.name[0]?.toUpperCase()}
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Latest Taunt Banner + Quick Taunts */}
      {latestChat && Date.now() - latestChat.ts < 8000 && (
        <div
          style={{
            padding: '5px 10px',
            borderRadius: 10,
            background: 'var(--surface)',
            border: '1px solid var(--border-strong)',
            fontSize: 12,
            color: 'var(--text-secondary)',
            display: 'flex',
            gap: 6,
          }}
        >
          <span style={{ fontWeight: 700, color: latestChat.color }}>{latestChat.name}:</span>
          <span>{latestChat.text}</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
        {TAUNTS.map((t) => (
          <button
            key={t}
            type="button"
            disabled={me.muted}
            onClick={() => onTaunt(t)}
            style={{
              padding: '5px 9px',
              borderRadius: 999,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
              fontSize: 11,
              fontWeight: 600,
              whiteSpace: 'nowrap',
              opacity: me.muted ? 0.35 : 1,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Live Reactions */}
      <FloatingReactions reactions={reactions} muted={me.muted} onReact={onReact} />

      {me.isHost && (
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="secondary-btn" style={{ flex: 1 }} onClick={onTogglePause}>
            {room.paused ? 'Resume' : 'Pause'}
          </button>
          <button type="button" className="secondary-btn" style={{ flex: 1 }} onClick={onRestart}>
            Restart
          </button>
        </div>
      )}
    </div>
  );
}
