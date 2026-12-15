import type { Player, ReactionEvent, RoomState } from '../types';
import { ConfettiBurst } from './ConfettiBurst';
import { FloatingReactions } from './FloatingReactions';

interface RevealResultsScreenProps {
  room: RoomState;
  me: Player;
  reactions: ReactionEvent[];
  onNextRound: () => void;
  onReact: (emoji: string) => void;
}

export function RevealResultsScreen({
  room,
  me,
  reactions,
  onNextRound,
  onReact,
}: RevealResultsScreenProps) {
  const byId = (id: string) => room.players.find((p) => p.id === id);
  const revealLabel =
    room.rules.reveal === 'ascending'
      ? 'Ascending'
      : room.rules.reveal === 'seat'
      ? 'By seat'
      : 'Random';

  const showResults = room.phase === 'results';
  const winner = room.last?.win ? byId(room.last.win.pid) : null;
  const elim = room.last?.elim ? byId(room.last.elim.pid) : null;

  const activeCount = room.players.filter((p) => !p.eliminated).length;
  const isDone = room.round >= room.rules.rounds || activeCount <= 1;

  const formatGain = (pts: number) =>
    room.rules.stakeType === 'rupees' ? `+₹${pts}` : `+${pts} pts`;

  const effectiveStake = room.last?.effectiveStake ?? room.rules.stake;
  const stakeText = formatGain(effectiveStake);
  const isJackpot = Boolean(room.last?.isJackpot);
  const payouts = room.last?.payouts || [];
  const runnerUps = payouts.filter((item) => item.rank > 1);
  const payoutMap = new Map(payouts.map((item) => [item.pid, item]));

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
      <ConfettiBurst active={showResults} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
            Round {room.round} of {room.rules.rounds} · {revealLabel}
          </div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>
            {showResults ? 'Round over' : 'Revealing chits…'}
          </div>
        </div>
        {!showResults && (
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--text-secondary)',
              background: 'var(--surface)',
              padding: '5px 10px',
              borderRadius: 999,
              border: '1px solid var(--border)',
            }}
          >
            {room.revealed}/{room.order.length}
          </div>
        )}
      </div>

      {/* Felt Tabletop Reveal Grid */}
      <div className="game-table">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 10,
            alignContent: 'start',
          }}
        >
          {room.order.map((item, idx) => {
            const p = byId(item.pid);
            if (!p) return null;
            const isShown = idx < room.revealed || showResults;
            const isJustRevealed = !showResults && idx === room.revealed - 1;
            const isTop = showResults && room.last?.win.pid === item.pid;
            const isElim = showResults && room.last?.elim?.pid === item.pid;
            const payout = showResults ? payoutMap.get(item.pid) : undefined;
            const isRunnerUp = Boolean(payout && payout.rank > 1);

            return (
              <div
                key={item.pid}
                className={isJustRevealed ? 'animate-spotlight' : ''}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}
              >
                <div className="card-flip-wrap">
                  <div
                    className="card-flip-inner"
                    style={{ transform: isShown ? 'rotateY(180deg)' : 'none' }}
                  >
                    <div
                      className="card-flip-face"
                      style={{ background: 'var(--paper-back)', boxShadow: 'var(--shadow-chit)' }}
                    >
                      <span className="parchi-corner" />
                      <span className="chit-crease-v" />
                      <span className="chit-crease-h" />
                    </div>
                    <div
                      className="card-flip-face card-flip-front"
                      style={{
                        background: isTop ? 'var(--gold)' : '#FBF6EC',
                        boxShadow: isTop
                          ? 'var(--shadow-winner)'
                          : isElim
                          ? '0 0 0 2px var(--danger), var(--shadow-chit)'
                          : isRunnerUp
                          ? '0 0 0 2px var(--accent), var(--shadow-chit)'
                          : 'var(--shadow-chit)',
                      }}
                    >
                      <span className="parchi-corner" />
                      {isTop && (
                        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: -2 }}>
                          #1 WIN
                        </span>
                      )}
                      {isRunnerUp && payout && (
                        <span style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--accent-dark)', letterSpacing: '0.05em', marginBottom: -2 }}>
                          #{payout.rank}
                        </span>
                      )}
                      {isElim && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: '#9E1B14', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: -2 }}>
                          OUT
                        </span>
                      )}
                      <span>{item.n ?? ''}</span>
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: 11,
                    color: p.id === me.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: p.id === me.id ? 700 : 500,
                    maxWidth: '100%',
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      display: 'inline-block',
                      background: p.color,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {p.name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ flex: 1 }} />

      <FloatingReactions reactions={reactions} muted={me.muted} onReact={onReact} />

      {showResults && winner && room.last && (
        <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              padding: 16,
              borderRadius: 18,
              background: 'var(--hero-gradient)',
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#0B0B10',
                  background: winner.color,
                  border: '2px solid var(--gold)',
                  flexShrink: 0,
                }}
              >
                {winner.name[0]?.toUpperCase()}
              </span>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{winner.name} wins the round</div>
                <div style={{ fontSize: 12.5, color: 'oklch(0.9 0.04 300)' }}>
                  Chit {room.last.win.n} · {stakeText}
                  {isJackpot ? ' · 2x Jackpot' : ''}
                </div>
              </div>
            </div>

            {runnerUps.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  paddingTop: 8,
                  borderTop: '1px solid rgba(255, 255, 255, 0.15)',
                }}
              >
                {runnerUps.map((r) => {
                  const rp = byId(r.pid);
                  if (!rp) return null;
                  return (
                    <span
                      key={r.pid}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '3px 8px',
                        borderRadius: 999,
                        background: 'rgba(0, 0, 0, 0.25)',
                        fontSize: 11.5,
                        fontWeight: 600,
                      }}
                    >
                      <span style={{ color: 'var(--gold)' }}>#{r.rank}</span>
                      <span>{rp.name}</span>
                      <span style={{ color: 'oklch(0.9 0.04 300)' }}>{formatGain(r.points)}</span>
                    </span>
                  );
                })}
              </div>
            )}

            {elim && room.last.elim && (
              <div
                style={{
                  fontSize: 12.5,
                  color: 'oklch(0.9 0.04 300)',
                  paddingTop: 8,
                  borderTop: '1px solid rgba(255, 255, 255, 0.15)',
                }}
              >
                {elim.name} drew chit {room.last.elim.n} and is out
              </div>
            )}
          </div>

          {me.isHost ? (
            <button type="button" className="primary-btn" onClick={onNextRound}>
              {isDone ? 'Show leaderboard' : `Start round ${room.round + 1}`}
            </button>
          ) : (
            <div
              style={{
                padding: 12,
                background: 'var(--surface)',
                borderRadius: 12,
                fontSize: 13,
                color: 'var(--text-secondary)',
                textAlign: 'center',
              }}
            >
              Waiting for host…
            </div>
          )}
        </div>
      )}
    </div>
  );
}
