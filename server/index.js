import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { Server } from 'socket.io';
import {
  addLog,
  backToLobby,
  createRoom,
  finishDraw,
  generateRoomCode,
  getActivePlayers,
  joinRoom,
  kickPlayer,
  mutePlayer,
  nextRound,
  normalizeRoomCode,
  peekChit,
  pickChit,
  rematchGame,
  restartGame,
  sanitizeRoomForClient,
  setRule,
  startRound,
  startSetup,
  stepReveal,
  swapChit,
  togglePause,
} from './gameEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

/** @type {Map<string, any>} */
const rooms = new Map();
/** @type {Map<string, { drawTimer?: NodeJS.Timeout, revealTimer?: NodeJS.Timeout, botTimer?: NodeJS.Timeout }>} */
const roomTimers = new Map();

function broadcastRoom(room) {
  io.to(room.code).emit('room:state', sanitizeRoomForClient(room));
}

function clearTimers(code) {
  const t = roomTimers.get(code);
  if (!t) return;
  if (t.drawTimer) clearInterval(t.drawTimer);
  if (t.revealTimer) clearTimeout(t.revealTimer);
  if (t.botTimer) clearTimeout(t.botTimer);
  roomTimers.delete(code);
}

function scheduleBotPick(room) {
  const t = roomTimers.get(room.code) || {};
  if (t.botTimer) clearTimeout(t.botTimer);

  if (room.phase !== 'draw' || room.paused) return;

  const pendingBot = getActivePlayers(room).find(
    (p) => p.isBot && !Object.values(room.picks).includes(p.id)
  );
  if (!pendingBot) return;

  const delay = 450 + Math.floor(Math.random() * 1250);
  t.botTimer = setTimeout(() => {
    if (room.phase !== 'draw' || room.paused) return;
    const free = room.slots
      .map((_, i) => i)
      .filter((i) => room.picks[i] == null);
    if (free.length === 0) return;

    const slot = free[Math.floor(Math.random() * free.length)];
    const res = pickChit(room, pendingBot.id, slot);
    if (res.ok) {
      // Smarter bots: 20% chance to swap with a taken chit if draw is still ongoing
      if (!res.finishedDraw && !pendingBot.powerupUsed && Math.random() < 0.2) {
        const otherSlots = Object.entries(room.picks)
          .filter(([, pid]) => pid !== pendingBot.id)
          .map(([idx]) => Number(idx));
        if (otherSlots.length > 0) {
          const target = otherSlots[Math.floor(Math.random() * otherSlots.length)];
          swapChit(room, pendingBot.id, target);
        }
      }
      broadcastRoom(room);
      if (res.finishedDraw) {
        startRevealCadence(room);
      } else {
        scheduleBotPick(room);
      }
    }
  }, delay);

  roomTimers.set(room.code, t);
}

function startDrawTimers(room) {
  clearTimers(room.code);
  const t = {};

  t.drawTimer = setInterval(() => {
    if (room.phase !== 'draw') {
      clearTimers(room.code);
      return;
    }
    if (room.paused) return;

    if (room.timeLeft <= 1) {
      room.timeLeft = 0;
      finishDraw(room);
      broadcastRoom(room);
      startRevealCadence(room);
    } else {
      room.timeLeft -= 1;
      io.to(room.code).emit('round:tick', { timeLeft: room.timeLeft });
    }
  }, 1000);

  roomTimers.set(room.code, t);
  scheduleBotPick(room);
}

function startRevealCadence(room) {
  clearTimers(room.code);
  const scheduleNext = () => {
    if (room.phase !== 'reveal') {
      clearTimers(room.code);
      return;
    }
    const remaining = room.order.length - room.revealed;
    const delay = remaining <= 2 ? 1250 : 820;
    const t = roomTimers.get(room.code) || {};
    t.revealTimer = setTimeout(() => {
      if (room.phase !== 'reveal') {
        clearTimers(room.code);
        return;
      }
      const { done } = stepReveal(room);
      broadcastRoom(room);
      if (done) {
        clearTimers(room.code);
      } else {
        scheduleNext();
      }
    }, delay);
    roomTimers.set(room.code, t);
  };
  scheduleNext();
}

function findSession(socket) {
  const { roomCode, playerId } = socket.data || {};
  if (!roomCode || !playerId) return null;
  const room = rooms.get(roomCode);
  if (!room) return null;
  const player = room.players.find((p) => p.id === playerId && !p.kicked);
  if (!player) return null;
  return { room, player };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size });
});

app.get('/api/network-info', (req, res) => {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const entries of Object.values(interfaces)) {
    for (const info of entries || []) {
      if (info.family === 'IPv4' && !info.internal) {
        addresses.push(info.address);
      }
    }
  }
  const hostHeader = req.get('host') || '';
  const portMatch = hostHeader.match(/:(\d+)$/);
  const port = portMatch ? Number(portMatch[1]) : PORT;
  res.json({
    addresses,
    port,
    primaryIp: addresses[0] || null,
  });
});

app.get('/api/rooms/:code', (req, res) => {
  const code = normalizeRoomCode(req.params.code);
  const room = rooms.get(code);
  if (!room) return res.status(404).json({ exists: false });
  return res.json({
    exists: true,
    code: room.code,
    phase: room.phase,
    playerCount: room.players.filter((p) => !p.kicked).length,
  });
});

io.on('connection', (socket) => {
  socket.on('room:create', ({ name, mode, color }, cb) => {
    const code = generateRoomCode(new Set(rooms.keys()));
    const { room, player } = createRoom({
      code,
      mode,
      hostName: name,
      color,
      socketId: socket.id,
    });
    rooms.set(code, room);
    socket.join(code);
    socket.data = { roomCode: code, playerId: player.id };

    const snapshot = sanitizeRoomForClient(room);
    cb?.({ ok: true, room: snapshot, playerId: player.id, token: player.token });
    broadcastRoom(room);
  });

  socket.on('room:join', ({ code: rawCode, name, color }, cb) => {
    const code = normalizeRoomCode(rawCode);
    const room = rooms.get(code);
    if (!room) return cb?.({ ok: false, error: `Room ${code || rawCode} not found.` });

    const { player, error } = joinRoom(room, { name, color, socketId: socket.id });
    if (error) return cb?.({ ok: false, error });

    socket.join(code);
    socket.data = { roomCode: code, playerId: player.id };

    const snapshot = sanitizeRoomForClient(room);
    cb?.({ ok: true, room: snapshot, playerId: player.id, token: player.token });
    broadcastRoom(room);
  });

  socket.on('room:reconnect', ({ code: rawCode, playerId, token }, cb) => {
    const code = normalizeRoomCode(rawCode);
    const room = rooms.get(code);
    if (!room) return cb?.({ ok: false, error: 'Room no longer exists.' });

    const player = room.players.find((p) => p.id === playerId && p.token === token);
    if (!player) return cb?.({ ok: false, error: 'Session expired.' });
    if (player.kicked) return cb?.({ ok: false, kicked: true, error: 'Removed from room.' });

    player.connected = true;
    player.socketId = socket.id;
    socket.join(code);
    socket.data = { roomCode: code, playerId: player.id };

    cb?.({ ok: true, room: sanitizeRoomForClient(room), playerId: player.id });
    broadcastRoom(room);
  });

  socket.on('room:leave', (_payload, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: true });
    const { room, player } = sess;

    socket.leave(room.code);
    socket.data = {};

    if (player.isHost) {
      // Transfer host to next connected human player, or close room if none
      const nextHost = room.players.find(
        (p) => !p.kicked && !p.isBot && p.id !== player.id && p.connected
      );
      player.kicked = true;
      player.connected = false;
      if (nextHost) {
        nextHost.isHost = true;
        room.hostId = nextHost.id;
        addLog(room, `${player.name} left · ${nextHost.name} is now host`);
        broadcastRoom(room);
      } else {
        clearTimers(room.code);
        rooms.delete(room.code);
      }
    } else {
      player.kicked = true;
      player.connected = false;
      addLog(room, `${player.name} left the room`);
      broadcastRoom(room);
    }
    cb?.({ ok: true });
  });

  socket.on('host:addBot', (_payload, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const { room, player } = sess;
    if (player.id !== room.hostId) return cb?.({ ok: false, error: 'Host only.' });

    const { error } = joinRoom(room, { isBot: true });
    if (error) return cb?.({ ok: false, error });
    broadcastRoom(room);
    cb?.({ ok: true });
  });

  socket.on('host:setRule', ({ key, value }, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const res = setRule(sess.room, sess.player.id, key, value);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    cb?.({ ok: true });
  });

  socket.on('host:setMode', ({ mode }, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    if (sess.player.id !== sess.room.hostId) return cb?.({ ok: false, error: 'Host only.' });
    sess.room.mode = mode === 'bluetooth' ? 'bluetooth' : 'internet';
    broadcastRoom(sess.room);
    cb?.({ ok: true });
  });

  socket.on('host:startSetup', (_payload, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const res = startSetup(sess.room, sess.player.id);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    cb?.({ ok: true });
  });

  socket.on('host:backToLobby', (_payload, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const res = backToLobby(sess.room, sess.player.id);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    cb?.({ ok: true });
  });

  socket.on('host:startRound', (_payload, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const res = startRound(sess.room, sess.player.id);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    startDrawTimers(sess.room);
    cb?.({ ok: true });
  });

  socket.on('game:pick', ({ slotIndex }, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const res = pickChit(sess.room, sess.player.id, slotIndex);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    if (res.finishedDraw) {
      startRevealCadence(sess.room);
    }
    cb?.({ ok: true });
  });

  socket.on('game:peek', ({ slotIndex }, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const res = peekChit(sess.room, sess.player.id, slotIndex);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    cb?.({ ok: true, n: res.n, slotIndex: res.slotIndex });
  });

  socket.on('game:swap', ({ targetSlotIndex }, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const res = swapChit(sess.room, sess.player.id, targetSlotIndex);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    cb?.({ ok: true });
  });

  socket.on('host:rematch', (_payload, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    clearTimers(sess.room.code);
    const res = rematchGame(sess.room, sess.player.id);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    startDrawTimers(sess.room);
    cb?.({ ok: true });
  });

  socket.on('host:nextRound', (_payload, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const res = nextRound(sess.room, sess.player.id);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    if (!res.gameOver) {
      startDrawTimers(sess.room);
    }
    cb?.({ ok: true });
  });

  socket.on('host:restart', (_payload, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    clearTimers(sess.room.code);
    const res = restartGame(sess.room, sess.player.id);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    cb?.({ ok: true });
  });

  socket.on('host:togglePause', (_payload, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const res = togglePause(sess.room, sess.player.id);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    if (!res.paused) {
      scheduleBotPick(sess.room);
    }
    cb?.({ ok: true });
  });

  socket.on('host:kick', ({ targetId }, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const prevPhase = sess.room.phase;
    const res = kickPlayer(sess.room, sess.player.id, targetId);
    if (res.error) return cb?.({ ok: false, error: res.error });

    if (res.target?.socketId) {
      io.to(res.target.socketId).emit('player:kicked');
    }
    broadcastRoom(sess.room);
    if (prevPhase === 'draw' && sess.room.phase === 'reveal') {
      startRevealCadence(sess.room);
    }
    cb?.({ ok: true });
  });

  socket.on('host:mute', ({ targetId }, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const res = mutePlayer(sess.room, sess.player.id, targetId);
    if (res.error) return cb?.({ ok: false, error: res.error });
    broadcastRoom(sess.room);
    cb?.({ ok: true });
  });

  socket.on('chat:send', ({ text }, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const { room, player } = sess;
    if (player.muted) return cb?.({ ok: false, error: 'You are muted by the host.' });
    const clean = String(text || '').trim().slice(0, 120);
    if (!clean) return cb?.({ ok: false, error: 'Empty message.' });

    room.chat = [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        pid: player.id,
        name: player.name,
        color: player.color,
        text: clean,
        ts: Date.now(),
      },
      ...room.chat,
    ].slice(0, 25);

    broadcastRoom(room);
    cb?.({ ok: true });
  });

  socket.on('game:react', ({ emoji }, cb) => {
    const sess = findSession(socket);
    if (!sess) return cb?.({ ok: false, error: 'Not in room.' });
    const { room, player } = sess;
    if (player.muted) return cb?.({ ok: false, error: 'You are muted.' });
    const allowed = ['fire', 'eyes', 'pray', 'laugh', 'skull', 'party'];
    if (!allowed.includes(emoji)) return cb?.({ ok: false, error: 'Invalid reaction.' });

    io.to(room.code).emit('game:reaction', {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      pid: player.id,
      name: player.name,
      color: player.color,
      emoji,
    });
    cb?.({ ok: true });
  });

  socket.on('disconnect', () => {
    const sess = findSession(socket);
    if (!sess) return;
    sess.player.connected = false;
    broadcastRoom(sess.room);
  });
});

// Cleanup stale empty rooms every 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    const anyHumanConnected = room.players.some((p) => !p.kicked && !p.isBot && p.connected);
    if (!anyHumanConnected && now - room.createdAt > 1000 * 60 * 30) {
      clearTimers(code);
      rooms.delete(code);
    }
  }
}, 1000 * 60 * 10);

if (IS_PROD) {
  const distPath = path.join(__dirname, '..', 'dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

server.listen(PORT, () => {
  console.log(`Sola Parchi server listening on http://localhost:${PORT}`);
});
