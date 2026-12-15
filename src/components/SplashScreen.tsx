import { Icon3DBluetooth, Icon3DBook, Icon3DBot, Icon3DUsers } from './Icons3D';

interface SplashScreenProps {
  connected: boolean;
  onLetsPlay: () => void;
  onHowToPlay: () => void;
}

export function SplashScreen({ connected, onLetsPlay, onHowToPlay }: SplashScreenProps) {
  return (
    <div
      className="animate-in"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        flex: 1,
        padding: '18px 4px 8px',
        gap: 18,
      }}
    >
      {/* Top Status Pill */}
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 12px',
          borderRadius: 999,
          background: 'var(--surface)',
          border: '1px solid var(--border-strong)',
          fontSize: 11.5,
          fontWeight: 600,
          color: 'var(--text-secondary)',
        }}
      >
        <span className={`pulse-dot ${connected ? '' : 'offline'}`} />
        <span>{connected ? 'Multiplayer server online' : 'Connecting to server…'}</span>
      </div>

      {/* Center Stage: Floating 3D Parchi Trio + Title */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 14,
        }}
      >
        <div
          className="game-table float-emblem"
          style={{
            width: 176,
            height: 132,
            borderRadius: 28,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {/* Left chit */}
          <div
            style={{
              position: 'absolute',
              left: 22,
              top: 28,
              width: 56,
              height: 76,
              borderRadius: 10,
              background: 'var(--paper-gradient)',
              boxShadow: 'var(--shadow-chit)',
              transform: 'rotate(-16deg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 22,
              fontWeight: 700,
              color: '#3A352C',
            }}
          >
            <span className="parchi-corner" />
            1
          </div>

          {/* Right chit */}
          <div
            style={{
              position: 'absolute',
              right: 22,
              top: 28,
              width: 56,
              height: 76,
              borderRadius: 10,
              background: 'var(--paper-gradient)',
              boxShadow: 'var(--shadow-chit)',
              transform: 'rotate(16deg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 22,
              fontWeight: 700,
              color: '#5B5446',
            }}
          >
            <span className="parchi-corner" />
            ?
          </div>

          {/* Center Gold 16 chit */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              width: 64,
              height: 86,
              borderRadius: 12,
              background: 'linear-gradient(145deg, #FFE885, #F0C640)',
              boxShadow: 'var(--shadow-winner)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0B0B10',
            }}
          >
            <span className="parchi-corner" />
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', opacity: 0.7 }}>
              MAX
            </span>
            <span style={{ fontSize: 30, fontWeight: 800, lineHeight: 1 }}>16</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h1 style={{ margin: 0, fontSize: 36, fontWeight: 700, letterSpacing: '-0.03em' }}>
            Sola Parchi
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: 14,
              lineHeight: 1.5,
              color: 'var(--text-secondary)',
              maxWidth: 300,
            }}
          >
            16 folded chits on the table. Pick your luck, reveal in order, and take the pot.
          </p>
        </div>

        {/* 3D Feature Highlights */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
            width: '100%',
            marginTop: 4,
          }}
        >
          {[
            { icon: <Icon3DUsers size={28} />, label: 'Up to 16' },
            { icon: <Icon3DBluetooth size={28} />, label: 'BT & Online' },
            { icon: <Icon3DBot size={28} />, label: 'Smart Bots' },
          ].map((f) => (
            <div
              key={f.label}
              style={{
                padding: '10px 8px',
                borderRadius: 16,
                background: 'var(--surface)',
                border: '1px solid var(--border-strong)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {f.icon}
              <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                {f.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTAs */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button type="button" className="primary-btn" onClick={onLetsPlay}>
          Let&apos;s Play
        </button>
        <button
          type="button"
          className="secondary-btn"
          onClick={onHowToPlay}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
        >
          <Icon3DBook size={20} />
          <span>How to Play</span>
        </button>
      </div>
    </div>
  );
}
