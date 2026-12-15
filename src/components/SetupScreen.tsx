import type { Player, RoomState, Rules } from '../types';

interface SetupScreenProps {
  room: RoomState;
  me: Player;
  onSetRule: <K extends keyof Rules>(key: K, value: Rules[K]) => void;
  onStartRound: () => void;
}

export function SetupScreen({ room, me, onSetRule, onStartRound }: SetupScreenProps) {
  const r = room.rules;
  const activeCount = room.players.length;
  const stakeLabel = (v: number) => (r.stakeType === 'rupees' ? `₹${v}` : `${v} pts`);

  const ruleGroups: {
    key: keyof Rules;
    label: string;
    options: { value: Rules[keyof Rules]; label: string; disabled?: boolean }[];
  }[] = [
    {
      key: 'chits',
      label: 'Chits',
      options: ([8, 12, 16] as const).map((v) => ({
        value: v,
        label: String(v),
        disabled: v < activeCount,
      })),
    },
    {
      key: 'rounds',
      label: 'Rounds',
      options: ([3, 5, 8] as const).map((v) => ({ value: v, label: String(v) })),
    },
    {
      key: 'timer',
      label: 'Draw timer',
      options: ([15, 30, 60] as const).map((v) => ({ value: v, label: `${v}s` })),
    },
    {
      key: 'stakeType',
      label: 'Stake type',
      options: [
        { value: 'points', label: 'Points' },
        { value: 'rupees', label: '₹ Money' },
      ],
    },
    {
      key: 'stake',
      label: 'Stake per round',
      options: ([10, 50, 100] as const).map((v) => ({ value: v, label: stakeLabel(v) })),
    },
    {
      key: 'variant',
      label: 'Variant',
      options: [
        { value: 'highest', label: 'Highest wins' },
        { value: 'lowest', label: 'Elimination' },
        { value: 'ulta', label: 'Ulta (Lowest)' },
      ],
    },
    {
      key: 'reveal',
      label: 'Reveal order',
      options: [
        { value: 'ascending', label: 'Ascending' },
        { value: 'random', label: 'Random' },
        { value: 'seat', label: 'By seat' },
      ],
    },
    {
      key: 'jackpotFinal',
      label: 'Final round jackpot',
      options: [
        { value: true, label: '2x Final' },
        { value: false, label: 'Standard' },
      ],
    },
  ];

  const ruleSummary = [
    { k: 'Chits', v: String(r.chits) },
    { k: 'Rounds', v: String(r.rounds) },
    { k: 'Draw timer', v: `${r.timer}s` },
    { k: 'Stake', v: stakeLabel(r.stake) },
    {
      k: 'Variant',
      v:
        r.variant === 'highest'
          ? 'Highest chit wins'
          : r.variant === 'ulta'
          ? 'Ulta (Lowest wins)'
          : 'Lowest chit is out',
    },
    {
      k: 'Reveal',
      v: r.reveal === 'ascending' ? 'Ascending' : r.reveal === 'seat' ? 'By seat' : 'Random',
    },
    { k: 'Final round', v: r.jackpotFinal ? '2x Jackpot' : 'Standard' },
  ];

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
      <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '-0.01em' }}>Game rules</div>

      {me.isHost ? (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {ruleGroups.map((g) => (
              <div key={g.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>{g.label}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {g.options.map((o) => {
                    const selected = r[g.key] === o.value;
                    return (
                      <button
                        key={String(o.value)}
                        type="button"
                        disabled={o.disabled}
                        onClick={() => onSetRule(g.key, o.value as never)}
                        style={{
                          flex: 1,
                          minWidth: 70,
                          minHeight: 40,
                          borderRadius: 10,
                          fontSize: 13,
                          fontWeight: 600,
                          border: `1px solid ${selected ? 'var(--accent)' : 'var(--border-strong)'}`,
                          background: selected ? 'var(--accent)' : 'var(--surface)',
                          color: selected ? '#fff' : 'var(--text-secondary)',
                          opacity: o.disabled ? 0.35 : 1,
                        }}
                      >
                        {o.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div style={{ flex: 1 }} />
          <button type="button" className="primary-btn" onClick={onStartRound}>
            Start round 1
          </button>
        </>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {ruleSummary.map((row) => (
              <div
                key={row.k}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  background: 'var(--surface)',
                  borderRadius: 12,
                  fontSize: 13.5,
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>{row.k}</span>
                <span style={{ fontWeight: 600 }}>{row.v}</span>
              </div>
            ))}
          </div>
          <div style={{ flex: 1 }} />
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
            Host is setting the rules — updates live
          </div>
        </>
      )}
    </div>
  );
}
