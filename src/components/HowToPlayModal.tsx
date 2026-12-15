import { Icon3DBluetooth, Icon3DCoin, Icon3DParchi, Icon3DTrophy } from './Icons3D';

export function HowToPlayModal({ onClose }: { onClose: () => void }) {
  const steps = [
    {
      icon: <Icon3DParchi size={30} />,
      title: '1. Draw a Folded Chit',
      desc: 'Each round, 8 to 16 numbered chits are shuffled face-down. Pick one before the timer hits zero.',
    },
    {
      icon: <Icon3DCoin size={30} />,
      title: '2. Suspenseful Reveal',
      desc: 'Chits flip open one by one in the host-chosen order (Ascending, Random, or By Seat).',
    },
    {
      icon: <Icon3DTrophy size={30} />,
      title: '3. Tiered Payouts & Streaks',
      desc: '1st place wins the full stake and builds a streak. With 5–7 players, Top 2 score points; with 8+ players, Top 4 score points!',
    },
    {
      icon: <Icon3DBluetooth size={30} />,
      title: '4. Play Anywhere',
      desc: 'Play Online with a room code, scan Bluetooth / Nearby QR on the same Wi-Fi/Hotspot, or practice solo vs bots.',
    },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 50,
        background: 'rgba(11, 11, 16, 0.85)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        className="animate-in"
        style={{
          width: '100%',
          background: 'var(--surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: 22,
          padding: 18,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 19, fontWeight: 700 }}>How to Play</div>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--border)',
              color: 'var(--text-primary)',
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {steps.map((s) => (
            <div
              key={s.title}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                padding: 10,
                borderRadius: 14,
                background: 'var(--bg-screen)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ flexShrink: 0, paddingTop: 2 }}>{s.icon}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{s.title}</div>
                <div style={{ fontSize: 12, lineHeight: 1.45, color: 'var(--text-secondary)' }}>
                  {s.desc}
                </div>
              </div>
            </div>
          ))}
        </div>

        <button type="button" className="primary-btn" onClick={onClose}>
          Got it!
        </button>
      </div>
    </div>
  );
}
