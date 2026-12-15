import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import type { Player, RoomMode, RoomState } from '../types';
import { isWebBluetoothSupported } from '../utils/bluetooth';

interface LobbyScreenProps {
  room: RoomState;
  me: Player;
  onStartSetup: () => void;
  onAddBot: () => void;
  onSendChat: (text: string) => void;
  onSetMode: (mode: RoomMode) => void;
}

export function LobbyScreen({
  room,
  me,
  onStartSetup,
  onAddBot,
  onSendChat,
  onSetMode,
}: LobbyScreenProps) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(room.mode === 'bluetooth');
  const [chatText, setChatText] = useState('');
  const [lanOrigin, setLanOrigin] = useState<string | null>(null);

  useEffect(() => {
    if (room.mode === 'bluetooth') {
      setShowQR(true);
      fetch('/api/network-info')
        .then((r) => r.json())
        .then((data: { primaryIp?: string | null; port?: number }) => {
          if (data.primaryIp) {
            const port = window.location.port || String(data.port || 3001);
            setLanOrigin(`${window.location.protocol}//${data.primaryIp}:${port}`);
          }
        })
        .catch(() => {});
    }
  }, [room.mode]);

  const baseOrigin =
    room.mode === 'bluetooth' && lanOrigin && window.location.hostname === 'localhost'
      ? lanOrigin
      : window.location.origin;

  const joinUrl = `${baseOrigin}/?room=${encodeURIComponent(room.code)}`;
  const btSupported = isWebBluetoothSupported();

  const handleCopy = () => {
    navigator.clipboard?.writeText(joinUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const handleChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || me.muted) return;
    onSendChat(chatText.trim());
    setChatText('');
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
      {/* Hero Room Code Ticket Card */}
      <div
        className="ticket-card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div
            style={{
              fontSize: 12,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'oklch(0.88 0.06 300)',
              fontWeight: 600,
            }}
          >
            Room code
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              onClick={() => setShowQR((v) => !v)}
              style={{
                padding: '5px 10px',
                borderRadius: 999,
                background: 'rgba(0,0,0,0.28)',
                color: '#fff',
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              {showQR ? 'Hide QR' : 'QR'}
            </button>
            <button
              type="button"
              onClick={handleCopy}
              style={{
                padding: '5px 10px',
                borderRadius: 999,
                background: 'rgba(0,0,0,0.28)',
                color: '#fff',
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              {copied ? 'Copied!' : 'Copy link'}
            </button>
          </div>
        </div>

        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: '0.08em', lineHeight: 1.15 }}>
          {room.code}
        </div>
        <div style={{ fontSize: 13, color: 'oklch(0.9 0.04 300)' }}>
          {room.mode === 'bluetooth'
            ? `Nearby Wi-Fi / Hotspot · ${baseOrigin.replace(/^https?:\/\//, '')}`
            : `Share this code · ${window.location.host}`}
        </div>

        {me.isHost && (
          <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
            {(['internet', 'bluetooth'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onSetMode(m)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 700,
                  background: room.mode === m ? '#fff' : 'rgba(0,0,0,0.25)',
                  color: room.mode === m ? '#0B0B10' : '#fff',
                }}
              >
                {m === 'internet' ? 'Online' : 'Bluetooth / Nearby'}
              </button>
            ))}
          </div>
        )}

        {showQR && (
          <div
            style={{
              marginTop: 10,
              padding: 12,
              background: '#fff',
              borderRadius: 14,
              alignSelf: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <QRCodeSVG value={joinUrl} size={136} level="M" />
            <span style={{ fontSize: 11, fontWeight: 700, color: '#0B0B10' }}>{room.code}</span>
            {room.mode === 'bluetooth' && (
              <span style={{ fontSize: 10, color: '#4B485A', textAlign: 'center', maxWidth: 180 }}>
                {btSupported
                  ? 'Scan QR on nearby phones or pair via Bluetooth'
                  : 'Scan QR on same Wi-Fi / Hotspot (BLE unavailable in this browser)'}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Players Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 14, fontWeight: 700 }}>Players</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {room.players.length}/16 joined
          </span>
          {me.isHost && room.players.length < 16 && (
            <button
              type="button"
              onClick={onAddBot}
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                border: '1px solid var(--border-strong)',
                background: 'var(--surface)',
                color: 'var(--text-primary)',
                fontSize: 11.5,
                fontWeight: 600,
              }}
            >
              + Add bot
            </button>
          )}
        </div>
      </div>

      {/* 4-column Roster Grid with Empty Seat Slots */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
        {room.players.map((p) => (
          <div
            key={p.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              opacity: p.connected || p.isBot ? 1 : 0.45,
            }}
          >
            <span
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
                fontWeight: 700,
                color: '#0B0B10',
                background: p.color,
                border: p.id === me.id ? '2.5px solid #fff' : '2px solid rgba(255,255,255,0.18)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.35)',
                position: 'relative',
              }}
            >
              {p.name[0]?.toUpperCase()}
              {p.isHost && (
                <span
                  title="Host"
                  style={{
                    position: 'absolute',
                    bottom: -2,
                    right: -2,
                    width: 17,
                    height: 17,
                    borderRadius: '50%',
                    background: 'var(--gold)',
                    color: '#0B0B10',
                    fontSize: 9.5,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid var(--bg-screen)',
                  }}
                >
                  H
                </span>
              )}
              {p.isBot && (
                <span
                  title="Bot"
                  style={{
                    position: 'absolute',
                    bottom: -2,
                    right: -2,
                    padding: '1px 4px',
                    borderRadius: 6,
                    background: '#23232F',
                    color: '#B8B6C8',
                    fontSize: 8,
                    fontWeight: 700,
                    border: '1.5px solid var(--bg-screen)',
                  }}
                >
                  BOT
                </span>
              )}
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: p.id === me.id ? 700 : 500,
                color: p.id === me.id ? 'var(--text-primary)' : 'var(--text-secondary)',
                maxWidth: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {p.name}
            </span>
          </div>
        ))}
        {Array.from(
          {
            length: Math.max(
              0,
              Math.min(8, Math.ceil(Math.max(4, room.players.length) / 4) * 4) - room.players.length
            ),
          },
          (_, idx) => (
            <div
              key={`empty-${idx}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                opacity: 0.45,
              }}
            >
              <span
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: '50%',
                  border: '1.5px dashed var(--border-strong)',
                  background: 'rgba(255,255,255,0.02)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 15,
                  color: 'var(--text-muted)',
                }}
              >
                +
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Open</span>
            </div>
          )
        )}
      </div>

      {/* Quick Lobby Chat */}
      <div
        style={{
          marginTop: 4,
          background: 'var(--surface)',
          borderRadius: 14,
          padding: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        {room.chat.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 4, maxHeight: 74, overflowY: 'auto' }}>
            {room.chat.slice(0, 6).map((c) => (
              <div key={c.id} style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'flex', gap: 6 }}>
                <span style={{ fontWeight: 700, color: c.color }}>{c.name}:</span>
                <span style={{ wordBreak: 'break-word' }}>{c.text}</span>
              </div>
            ))}
          </div>
        )}
        <form onSubmit={handleChat} style={{ display: 'flex', gap: 6 }}>
          <input
            type="text"
            maxLength={120}
            disabled={me.muted}
            placeholder={me.muted ? 'You are muted by the host' : 'Say something in lobby…'}
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            style={{
              flex: 1,
              minHeight: 36,
              padding: '6px 10px',
              borderRadius: 9,
              background: 'var(--bg-screen)',
              border: '1px solid var(--border-strong)',
              color: 'var(--text-primary)',
              fontSize: 12.5,
              outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={me.muted || !chatText.trim()}
            style={{
              padding: '0 12px',
              borderRadius: 9,
              background: 'var(--accent)',
              color: '#fff',
              fontSize: 12,
              fontWeight: 600,
              opacity: me.muted || !chatText.trim() ? 0.4 : 1,
            }}
          >
            Send
          </button>
        </form>
      </div>

      <div style={{ flex: 1 }} />

      {me.isHost ? (
        <button
          type="button"
          className="primary-btn"
          disabled={room.players.length < 2}
          onClick={onStartSetup}
        >
          {room.players.length < 2 ? 'Need at least 2 players' : 'Set rules & start'}
        </button>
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
          Waiting for host to start…
        </div>
      )}
    </div>
  );
}
