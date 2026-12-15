import { useState } from 'react';
import type { RoomMode } from '../types';
import { isWebBluetoothSupported, scanForSolaRoom } from '../utils/bluetooth';
import { getServerUrl, isNativeApp, setServerUrl } from '../utils/socket';
import { Icon3DBluetooth, Icon3DBot, Icon3DGlobe, IconBackArrow } from './Icons3D';

const AVATAR_SWATCHES = [
  'oklch(0.72 0.16 300)',
  'oklch(0.72 0.17 40)',
  'oklch(0.78 0.13 190)',
  'oklch(0.84 0.15 85)',
  'oklch(0.72 0.13 250)',
  'oklch(0.74 0.16 350)',
  'oklch(0.82 0.16 130)',
  'oklch(0.74 0.15 55)',
];

interface HomeScreenProps {
  initialRoomCode: string;
  initialName: string;
  connected: boolean;
  error: string | null;
  busy: boolean;
  onCreate: (name: string, mode: RoomMode, color: string) => void;
  onJoin: (code: string, name: string, color: string) => void;
  onQuickSolo: (name: string, color: string) => void;
  onBack: () => void;
}

export function HomeScreen({
  initialRoomCode,
  initialName,
  connected,
  error,
  busy,
  onCreate,
  onJoin,
  onQuickSolo,
  onBack,
}: HomeScreenProps) {
  const [tab, setTab] = useState<'join' | 'create'>(initialRoomCode ? 'join' : 'create');
  const [name, setName] = useState(initialName);
  const [code, setCode] = useState(initialRoomCode);
  const [mode, setMode] = useState<RoomMode>('internet');
  const [color, setColor] = useState(AVATAR_SWATCHES[0]);
  const [btStatus, setBtStatus] = useState<string | null>(null);
  const [btScanning, setBtScanning] = useState(false);
  const [serverInput, setServerInput] = useState(() => getServerUrl());
  const native = isNativeApp();

  const btSupported = isWebBluetoothSupported();

  const handleBluetoothScan = async () => {
    setBtStatus(null);
    setBtScanning(true);
    try {
      const res = await scanForSolaRoom();
      if (res.roomCode) {
        setCode(res.roomCode);
        setBtStatus(`Paired with ${res.deviceName} · found ${res.roomCode}`);
        if (name.trim() && connected && !busy) {
          onJoin(res.roomCode, name.trim(), color);
        }
      } else {
        setBtStatus(`Connected to ${res.deviceName}, but no Sola Parchi room broadcast was found. Enter the code or scan the host QR.`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Bluetooth scan cancelled.';
      setBtStatus(msg);
    } finally {
      setBtScanning(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connected || busy) return;
    const cleanName = name.trim() || 'Player';
    if (tab === 'create') {
      onCreate(cleanName, mode, color);
    } else {
      onJoin(code.trim(), cleanName, color);
    }
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
      <div>
        <button
          type="button"
          onClick={onBack}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 10px 6px 6px',
            borderRadius: 999,
            background: 'var(--surface)',
            border: '1px solid var(--border-strong)',
            color: 'var(--text-secondary)',
            fontSize: 12.5,
            fontWeight: 600,
          }}
        >
          <IconBackArrow size={15} />
          <span>Back</span>
        </button>
      </div>

      {/* Hero Game Emblem */}
      <div
        className="game-table"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          padding: '18px 16px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <span className={`pulse-dot ${connected ? '' : 'offline'}`} />
            <span
              style={{
                fontSize: 11,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                fontWeight: 700,
              }}
            >
              {connected ? 'Live server ready' : 'Connecting…'}
            </span>
          </div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em' }}>
            Sola Parchi
          </h1>
          <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.45, color: 'var(--text-secondary)' }}>
            16 folded chits. Pick one, hold your nerve, take the pot.
          </p>
        </div>

        {/* Fanned Parchi Emblem */}
        <div
          className="float-emblem"
          style={{ position: 'relative', width: 96, height: 76, flexShrink: 0 }}
          aria-hidden="true"
        >
          <div
            style={{
              position: 'absolute',
              left: 4,
              top: 10,
              width: 42,
              height: 56,
              borderRadius: 7,
              background: 'var(--paper-gradient)',
              boxShadow: 'var(--shadow-chit)',
              transform: 'rotate(-14deg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
              fontWeight: 700,
              color: '#3A352C',
            }}
          >
            <span className="parchi-corner" />
            1
          </div>
          <div
            style={{
              position: 'absolute',
              left: 24,
              top: 4,
              width: 44,
              height: 58,
              borderRadius: 7,
              background: 'var(--gold)',
              boxShadow: 'var(--shadow-winner)',
              transform: 'rotate(2deg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 19,
              fontWeight: 700,
              color: '#0B0B10',
              zIndex: 2,
            }}
          >
            <span className="parchi-corner" />
            16
          </div>
          <div
            style={{
              position: 'absolute',
              left: 46,
              top: 12,
              width: 42,
              height: 56,
              borderRadius: 7,
              background: 'var(--paper-gradient)',
              boxShadow: 'var(--shadow-chit)',
              transform: 'rotate(15deg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 15,
              fontWeight: 700,
              color: '#5B5446',
            }}
          >
            <span className="chit-crease-v" />
            <span className="chit-crease-h" />
            ?
          </div>
        </div>
      </div>

      {/* 3-step How to Play strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {[
          { step: '1. Draw', desc: 'Pick a folded parchi' },
          { step: '2. Reveal', desc: 'Flip in host order' },
          { step: '3. Win', desc: 'Highest takes pot' },
        ].map((item) => (
          <div
            key={item.step}
            style={{
              padding: '8px 10px',
              borderRadius: 12,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>
              {item.step}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{item.desc}</span>
          </div>
        ))}
      </div>

      {/* Mode Switcher */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: 4,
          gap: 4,
        }}
      >
        <button
          type="button"
          onClick={() => setTab('create')}
          style={{
            minHeight: 40,
            borderRadius: 9,
            fontSize: 13.5,
            fontWeight: 600,
            background: tab === 'create' ? 'var(--accent)' : 'transparent',
            color: tab === 'create' ? '#fff' : 'var(--text-secondary)',
          }}
        >
          Host a room
        </button>
        <button
          type="button"
          onClick={() => setTab('join')}
          style={{
            minHeight: 40,
            borderRadius: 9,
            fontSize: 13.5,
            fontWeight: 600,
            background: tab === 'join' ? 'var(--accent)' : 'transparent',
            color: tab === 'join' ? '#fff' : 'var(--text-secondary)',
          }}
        >
          Join room
        </button>
      </div>

      {/* Form Card */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          flex: 1,
          background: 'var(--surface)',
          border: '1px solid var(--border-strong)',
          borderRadius: 20,
          padding: 14,
          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.04)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Your name &amp; color</label>
          <input
            type="text"
            maxLength={18}
            placeholder="e.g. Arjun"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{
              width: '100%',
              minHeight: 46,
              padding: '10px 14px',
              borderRadius: 12,
              background: 'var(--surface)',
              border: '1px solid var(--border-strong)',
              color: 'var(--text-primary)',
              fontSize: 14.5,
              outline: 'none',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, paddingTop: 2 }}>
            {AVATAR_SWATCHES.map((swatch) => {
              const selected = color === swatch;
              return (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  aria-label="Pick avatar color"
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: swatch,
                    border: selected ? '2.5px solid #fff' : '2px solid transparent',
                    boxShadow: selected ? '0 0 0 2px var(--accent)' : 'none',
                    transform: selected ? 'scale(1.12)' : 'scale(1)',
                    transition: 'transform 0.12s ease',
                  }}
                />
              );
            })}
          </div>
        </div>

        {tab === 'join' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Room code</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                maxLength={12}
                placeholder="SOLA-4821 or 4821"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                required
                style={{
                  flex: 1,
                  minHeight: 46,
                  padding: '10px 14px',
                  borderRadius: 12,
                  background: 'var(--surface)',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--text-primary)',
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                className="secondary-btn"
                disabled={btScanning}
                onClick={handleBluetoothScan}
                title={btSupported ? 'Scan nearby Bluetooth devices' : 'Web Bluetooth unavailable on this browser'}
                style={{ whiteSpace: 'nowrap', fontSize: 12.5, padding: '0 12px' }}
              >
                {btScanning ? 'Scanning…' : 'Bluetooth'}
              </button>
            </div>
            {btStatus && (
              <div
                style={{
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                  background: 'var(--surface)',
                  padding: '8px 10px',
                  borderRadius: 9,
                  border: '1px solid var(--border)',
                }}
              >
                {btStatus}
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>Connection mode</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {(
                [
                  { id: 'internet', label: 'Online', desc: 'Share room code', icon: <Icon3DGlobe size={24} /> },
                  { id: 'bluetooth', label: 'Bluetooth', desc: 'Hotspot QR + BLE', icon: <Icon3DBluetooth size={24} /> },
                ] as const
              ).map((m) => {
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 12,
                      textAlign: 'left',
                      background: active ? 'var(--accent-soft)' : 'var(--bg-screen)',
                      border: `1px solid ${active ? 'var(--accent)' : 'var(--border-strong)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    {m.icon}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary)' }}>{m.label}</span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {native && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <label style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 600 }}>
              Game server URL (LAN IP or HTTPS)
            </label>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="url"
                placeholder="http://192.168.1.10:3001"
                value={serverInput}
                onChange={(e) => setServerInput(e.target.value)}
                style={{
                  flex: 1,
                  minHeight: 38,
                  padding: '6px 10px',
                  borderRadius: 10,
                  background: 'var(--bg-screen)',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--text-primary)',
                  fontSize: 12.5,
                  outline: 'none',
                }}
              />
              <button
                type="button"
                className="secondary-btn"
                style={{ minHeight: 38, padding: '0 12px', fontSize: 12 }}
                onClick={() => {
                  setServerUrl(serverInput);
                  window.location.reload();
                }}
              >
                Connect
              </button>
            </div>
          </div>
        )}

        {error && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--danger-soft)',
              color: 'var(--danger-text)',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {error}
          </div>
        )}

        <div style={{ flex: 1 }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="submit" className="primary-btn" disabled={!connected || busy}>
            {busy ? 'Connecting…' : tab === 'create' ? 'Create room' : 'Join room'}
          </button>
          <button
            type="button"
            className="secondary-btn"
            disabled={!connected || busy}
            onClick={() => onQuickSolo(name.trim() || 'Arjun', color)}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <Icon3DBot size={20} />
            <span>Quick solo vs 3 bots</span>
          </button>
        </div>
      </form>
    </div>
  );
}
