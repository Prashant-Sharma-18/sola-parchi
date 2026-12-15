import { useEffect, useMemo, useRef, useState } from 'react';
import { DrawScreen } from './components/DrawScreen';
import { HomeScreen } from './components/HomeScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { IconBackArrow } from './components/Icons3D';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { RevealResultsScreen } from './components/RevealResultsScreen';
import { SetupScreen } from './components/SetupScreen';
import { ManagePlayersSheet, ProfileSheet } from './components/Sheets';
import { SplashScreen } from './components/SplashScreen';
import type { ReactionEvent, RoomMode, RoomState, Rules } from './types';
import { recordMatchEnd, recordRoundWin } from './utils/career';
import { clearSession, getSocket, loadSession, saveSession } from './utils/socket';
import { sound } from './utils/sound';

type SheetView = 'none' | 'profile' | 'players';

export function App() {
  const socket = useMemo(() => getSocket(), []);

  const urlRoom = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') || '').toUpperCase();
  }, []);

  const saved = useMemo(() => loadSession(), []);

  const [connected, setConnected] = useState(socket.connected);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(saved?.playerId ?? null);
  const [kicked, setKicked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState<SheetView>('none');
  const [soundOn, setSoundOn] = useState(true);
  const [showLog, setShowLog] = useState(false);
  const [reactions, setReactions] = useState<ReactionEvent[]>([]);
  const [showSplash, setShowSplash] = useState(!urlRoom && !saved);
  const [showHowTo, setShowHowTo] = useState(false);
  const [peeked, setPeeked] = useState<{ slotIndex: number; n: number } | null>(null);

  const prevRoomRef = useRef<RoomState | null>(null);
  const playerIdRef = useRef<string | null>(playerId);
  useEffect(() => {
    playerIdRef.current = playerId;
  }, [playerId]);

  useEffect(() => {
    sound.enabled = soundOn;
  }, [soundOn]);

  useEffect(() => {
    const onConnect = () => {
      setConnected(true);
      const sess = loadSession();
      if (sess) {
        socket.emit(
          'room:reconnect',
          { code: sess.roomCode, playerId: sess.playerId, token: sess.token },
          (res: { ok: boolean; room?: RoomState; playerId?: string; kicked?: boolean }) => {
            if (res?.ok && res.room && res.playerId) {
              setRoom(res.room);
              setPlayerId(res.playerId);
              setKicked(false);
            } else {
              if (res?.kicked) setKicked(true);
              clearSession();
            }
          }
        );
      }
    };

    const onDisconnect = () => setConnected(false);

    const onRoomState = (next: RoomState) => {
      const prev = prevRoomRef.current;
      if (prev) {
        if (next.phase === 'reveal' && next.revealed > prev.revealed) {
          const isClimax = next.order.length - next.revealed <= 1;
          sound.playFlip(isClimax);
        } else if (next.phase === 'results' && prev.phase !== 'results') {
          setPeeked(null);
          if (next.last?.elim) sound.playElim();
          else sound.playWin();
          const myPid = playerIdRef.current;
          if (myPid && next.last?.win.pid === myPid) {
            const meObj = next.players.find((p) => p.id === myPid);
            recordRoundWin(next.last.win.n, meObj?.streak || 1);
          }
        } else if (next.phase === 'leaderboard' && prev.phase !== 'leaderboard') {
          sound.playGameOver();
          const myPid = playerIdRef.current;
          if (myPid) {
            const ranked = [...next.players].sort((a, b) => b.score - a.score || b.wins - a.wins);
            recordMatchEnd(ranked[0]?.id === myPid);
          }
        } else if (next.phase !== 'draw') {
          setPeeked(null);
        }
      }
      prevRoomRef.current = next;
      setRoom(next);
    };

    const onTick = ({ timeLeft }: { timeLeft: number }) => {
      if (timeLeft <= 5 && timeLeft > 0) {
        sound.playTickUrgent();
      }
      setRoom((r) => (r ? { ...r, timeLeft } : r));
    };

    const onKicked = () => {
      setKicked(true);
      setRoom(null);
      clearSession();
    };

    const onReaction = (ev: ReactionEvent) => {
      sound.playReact();
      setReactions((prev) => [...prev.slice(-12), ev]);
      setTimeout(() => {
        setReactions((prev) => prev.filter((item) => item.id !== ev.id));
      }, 1900);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('room:state', onRoomState);
    socket.on('round:tick', onTick);
    socket.on('player:kicked', onKicked);
    socket.on('game:reaction', onReaction);

    if (socket.connected) onConnect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('room:state', onRoomState);
      socket.off('round:tick', onTick);
      socket.off('player:kicked', onKicked);
      socket.off('game:reaction', onReaction);
    };
  }, [socket]);

  const handleCreate = (name: string, mode: RoomMode, color: string) => {
    setError(null);
    setBusy(true);
    socket.emit(
      'room:create',
      { name, mode, color },
      (res: { ok: boolean; room?: RoomState; playerId?: string; token?: string; error?: string }) => {
        setBusy(false);
        if (!res?.ok || !res.room || !res.playerId || !res.token) {
          setError(res?.error || 'Could not create room.');
          return;
        }
        saveSession({ roomCode: res.room.code, playerId: res.playerId, token: res.token, name });
        setPlayerId(res.playerId);
        setRoom(res.room);
        prevRoomRef.current = res.room;
        setKicked(false);
        setSheet('none');
      }
    );
  };

  const handleJoin = (code: string, name: string, color: string) => {
    setError(null);
    setBusy(true);
    socket.emit(
      'room:join',
      { code, name, color },
      (res: { ok: boolean; room?: RoomState; playerId?: string; token?: string; error?: string }) => {
        setBusy(false);
        if (!res?.ok || !res.room || !res.playerId || !res.token) {
          setError(res?.error || 'Could not join room.');
          return;
        }
        saveSession({ roomCode: res.room.code, playerId: res.playerId, token: res.token, name });
        setPlayerId(res.playerId);
        setRoom(res.room);
        prevRoomRef.current = res.room;
        setKicked(false);
        setSheet('none');
      }
    );
  };

  const handleQuickSolo = (name: string, color: string) => {
    setError(null);
    setBusy(true);
    socket.emit(
      'room:create',
      { name, mode: 'internet', color },
      (res: { ok: boolean; room?: RoomState; playerId?: string; token?: string; error?: string }) => {
        setBusy(false);
        if (!res?.ok || !res.room || !res.playerId || !res.token) {
          setError(res?.error || 'Could not start solo game.');
          return;
        }
        saveSession({ roomCode: res.room.code, playerId: res.playerId, token: res.token, name });
        setPlayerId(res.playerId);
        setRoom(res.room);
        prevRoomRef.current = res.room;
        setKicked(false);
        setSheet('none');

        socket.emit('host:addBot');
        socket.emit('host:addBot');
        socket.emit('host:addBot');
        socket.emit('host:startSetup');
      }
    );
  };

  const handleLeave = () => {
    socket.emit('room:leave', {}, () => {
      clearSession();
      setRoom(null);
      setPlayerId(null);
      prevRoomRef.current = null;
      setSheet('none');
    });
  };

  const me = room && playerId ? room.players.find((p) => p.id === playerId) || null : null;

  return (
    <div className="app-viewport">
      <div className="app-shell">
        {/* Top Bar when in a room */}
        {room && me && !kicked && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {(room.phase === 'lobby' || room.phase === 'setup') && (
                <button
                  type="button"
                  onClick={() => {
                    if (room.phase === 'setup' && me.isHost) {
                      socket.emit('host:backToLobby');
                    } else {
                      handleLeave();
                    }
                  }}
                  title={room.phase === 'setup' && me.isHost ? 'Back to lobby' : 'Leave room'}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    padding: '6px 10px 6px 6px',
                    background: 'var(--surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <IconBackArrow size={14} />
                  <span>Back</span>
                </button>
              )}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 10px',
                  background: 'var(--surface)',
                  borderRadius: 999,
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                }}
              >
                <span className={`pulse-dot ${connected ? '' : 'offline'}`} />
                <span>
                  {room.mode === 'bluetooth' ? 'Bluetooth' : 'Online'} · {room.code}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                onClick={() => setShowHowTo(true)}
                title="How to Play"
                style={{
                  border: '1px solid var(--border-strong)',
                  background: 'var(--surface)',
                  color: 'var(--text-secondary)',
                  borderRadius: 999,
                  width: 30,
                  height: 30,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                ?
              </button>
              <button
                type="button"
                onClick={() => setSoundOn((v) => !v)}
                title={soundOn ? 'Mute sound' : 'Unmute sound'}
                style={{
                  border: '1px solid var(--border-strong)',
                  background: 'var(--surface)',
                  color: 'var(--text-secondary)',
                  borderRadius: 999,
                  padding: '6px 9px',
                  fontSize: 11.5,
                  fontWeight: 600,
                }}
              >
                {soundOn ? 'SFX' : 'Muted'}
              </button>

              {me.isHost && (
                <button
                  type="button"
                  onClick={() => setSheet((s) => (s === 'players' ? 'none' : 'players'))}
                  style={{
                    border: '1px solid var(--border-strong)',
                    background: sheet === 'players' ? 'var(--accent)' : 'var(--surface)',
                    color: 'var(--text-primary)',
                    borderRadius: 999,
                    padding: '6px 10px',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  Players
                </button>
              )}

              <button
                type="button"
                onClick={() => setSheet((s) => (s === 'profile' ? 'none' : 'profile'))}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  fontSize: 13,
                  fontWeight: 700,
                  color: '#0B0B10',
                  background: me.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {me.name[0]?.toUpperCase()}
              </button>
            </div>
          </div>
        )}

        {/* Kicked Screen */}
        {kicked && (
          <div
            className="animate-in"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 12,
              textAlign: 'center',
              color: 'var(--text-muted)',
            }}
          >
            <div style={{ fontSize: 40, color: 'var(--danger-text)' }}>✕</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
              Removed from room
            </div>
            <div style={{ fontSize: 13.5, maxWidth: 260 }}>
              The host removed you. Ask for the room code to rejoin.
            </div>
            <button
              type="button"
              className="secondary-btn"
              style={{ marginTop: 8 }}
              onClick={() => setKicked(false)}
            >
              Back to home
            </button>
          </div>
        )}

        {/* Splash Screen */}
        {!kicked && (!room || !me) && showSplash && (
          <SplashScreen
            connected={connected}
            onLetsPlay={() => {
              sound.playPick();
              setShowSplash(false);
            }}
            onHowToPlay={() => setShowHowTo(true)}
          />
        )}

        {/* Landing / Home */}
        {!kicked && (!room || !me) && !showSplash && (
          <HomeScreen
            initialRoomCode={urlRoom}
            initialName={saved?.name || ''}
            connected={connected}
            error={error}
            busy={busy}
            onCreate={handleCreate}
            onJoin={handleJoin}
            onQuickSolo={handleQuickSolo}
            onBack={() => setShowSplash(true)}
          />
        )}

        {/* Active Room Views */}
        {!kicked && room && me && (
          <>
            {sheet === 'profile' && (
              <ProfileSheet
                room={room}
                me={me}
                onClose={() => setSheet('none')}
                onLeave={handleLeave}
              />
            )}

            {sheet === 'players' && me.isHost && (
              <ManagePlayersSheet
                room={room}
                onClose={() => setSheet('none')}
                onMute={(targetId) => socket.emit('host:mute', { targetId })}
                onKick={(targetId) => socket.emit('host:kick', { targetId })}
              />
            )}

            {sheet === 'none' && room.phase === 'lobby' && (
              <LobbyScreen
                room={room}
                me={me}
                onStartSetup={() => socket.emit('host:startSetup')}
                onAddBot={() => socket.emit('host:addBot')}
                onSendChat={(text) => socket.emit('chat:send', { text })}
                onSetMode={(mode) => socket.emit('host:setMode', { mode })}
              />
            )}

            {sheet === 'none' && room.phase === 'setup' && (
              <SetupScreen
                room={room}
                me={me}
                onSetRule={<K extends keyof Rules>(key: K, value: Rules[K]) =>
                  socket.emit('host:setRule', { key, value })
                }
                onStartRound={() => socket.emit('host:startRound')}
              />
            )}

            {sheet === 'none' && room.phase === 'draw' && (
              <DrawScreen
                room={room}
                me={me}
                reactions={reactions}
                peeked={peeked}
                onPick={(slotIndex) => {
                  sound.playPick();
                  socket.emit('game:pick', { slotIndex });
                }}
                onPeek={(slotIndex) => {
                  socket.emit('game:peek', { slotIndex }, (res: { ok: boolean; n?: number; slotIndex?: number }) => {
                    if (res?.ok && res.n != null && res.slotIndex != null) {
                      sound.playFlip();
                      setPeeked({ slotIndex: res.slotIndex, n: res.n });
                      setTimeout(() => setPeeked(null), 3500);
                    }
                  });
                }}
                onSwap={(targetSlotIndex) => {
                  sound.playPick();
                  socket.emit('game:swap', { targetSlotIndex });
                }}
                onTogglePause={() => socket.emit('host:togglePause')}
                onRestart={() => socket.emit('host:restart')}
                onReact={(emoji) => socket.emit('game:react', { emoji })}
                onTaunt={(text) => socket.emit('chat:send', { text })}
              />
            )}

            {sheet === 'none' && (room.phase === 'reveal' || room.phase === 'results') && (
              <RevealResultsScreen
                room={room}
                me={me}
                reactions={reactions}
                onNextRound={() => socket.emit('host:nextRound')}
                onReact={(emoji) => socket.emit('game:react', { emoji })}
              />
            )}

            {sheet === 'none' && room.phase === 'leaderboard' && (
              <LeaderboardScreen
                room={room}
                me={me}
                onPlayAgain={() => socket.emit('host:restart')}
                onRematch={() => socket.emit('host:rematch')}
              />
            )}

            {/* Collapsible Sync Log */}
            <div style={{ paddingTop: 4 }}>
              <button
                type="button"
                onClick={() => setShowLog((v) => !v)}
                style={{
                  fontSize: 11.5,
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  padding: '4px 0',
                }}
              >
                {showLog ? '▾ Hide activity log' : '▸ Activity log'} ({room.log.length})
              </button>
              {showLog && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
                  {room.log.slice(0, 8).map((entry, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        gap: 10,
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                        padding: '4px 0',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <span style={{ color: 'var(--text-muted)', minWidth: 34, fontWeight: 600 }}>
                        {entry.t}
                      </span>
                      <span>{entry.m}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
        {showHowTo && <HowToPlayModal onClose={() => setShowHowTo(false)} />}
      </div>
    </div>
  );
}
