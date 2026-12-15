import crypto from 'node:crypto';

export const AVATAR_COLORS = [
  'oklch(0.72 0.16 300)',
  'oklch(0.72 0.17 40)',
  'oklch(0.78 0.13 190)',
  'oklch(0.84 0.15 85)',
  'oklch(0.72 0.13 250)',
  'oklch(0.74 0.16 350)',
  'oklch(0.82 0.16 130)',
  'oklch(0.74 0.15 55)',
  'oklch(0.75 0.15 215)',
  'oklch(0.76 0.16 325)',
  'oklch(0.80 0.14 105)',
  'oklch(0.73 0.16 20)',
  'oklch(0.77 0.14 165)',
  'oklch(0.74 0.15 275)',
  'oklch(0.81 0.15 70)',
  'oklch(0.75 0.16 340)',
];

const BOT_NAMES = [
  'Priya', 'Rahul', 'Meera', 'Kabir', 'Sana', 'Dev', 'Isha',
  'Vikram', 'Ananya', 'Rohan', 'Neha', 'Aarav', 'Tara', 'Zoya', 'Karan',
];

export const DEFAULT_RULES = {
  chits: 12,
  rounds: 5,
  timer: 30,
  stakeType: 'points',
  stake: 10,
  variant: 'highest',
  reveal: 'ascending',
  jackpotFinal: true,
};

const VALID_RULE_VALUES = {
  chits: [8, 12, 16],
  rounds: [3, 5, 8],
  timer: [15, 30, 60],
  stakeType: ['points', 'rupees'],
  stake: [10, 50, 100],
  variant: ['highest', 'lowest', 'ulta'],
  reveal: ['ascending', 'random', 'seat'],
  jackpotFinal: [true, false],
};

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeRoomCode(input) {
  const cleaned = String(input || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('SOLA') && cleaned.length === 8) {
    return `SOLA-${cleaned.slice(4)}`;
  }
  if (cleaned.length === 4) {
    return `SOLA-${cleaned}`;
  }
  return cleaned;
}

export function generateRoomCode(existingCodes = new Set()) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const code = `SOLA-${num}`;
    if (!existingCodes.has(code)) return code;
  }
  return `SOLA-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

export function addLog(room, message) {
  const tag = room.phase === 'lobby' || room.phase === 'setup' ? 'Lobby' : `R${room.round}`;
  room.log = [{ t: tag, m: message }, ...room.log].slice(0, 12);
}

export function getActivePlayers(room) {
  return room.players.filter((p) => !p.kicked && !p.eliminated);
}

export function getRoomPlayers(room) {
  return room.players.filter((p) => !p.kicked);
}

export function minChitsForCount(count) {
  if (count <= 8) return 8;
  if (count <= 12) return 12;
  return 16;
}

export function createRoom({ code, mode = 'internet', hostName, color = null, socketId = null }) {
  const cleanName = String(hostName || 'Host').trim().slice(0, 18) || 'Host';
  const hostId = `p_${crypto.randomUUID().slice(0, 8)}`;
  const token = crypto.randomUUID();
  const chosenColor = AVATAR_COLORS.includes(color) ? color : AVATAR_COLORS[0];
  const host = {
    id: hostId,
    token,
    socketId,
    name: cleanName,
    seat: 1,
    color: chosenColor,
    score: 0,
    wins: 0,
    streak: 0,
    bestStreak: 0,
    powerupUsed: false,
    spectating: false,
    muted: false,
    kicked: false,
    eliminated: false,
    connected: true,
    isHost: true,
    isBot: false,
  };

  const room = {
    code,
    mode: mode === 'bluetooth' ? 'bluetooth' : 'internet',
    hostId,
    phase: 'lobby',
    paused: false,
    suddenDeath: false,
    rules: { ...DEFAULT_RULES },
    players: [host],
    round: 1,
    slots: [],
    picks: {},
    order: [],
    revealed: 0,
    timeLeft: DEFAULT_RULES.timer,
    last: null,
    history: [],
    log: [],
    chat: [],
    createdAt: Date.now(),
  };

  addLog(room, `Room ${code} created by ${cleanName}`);
  return { room, player: host };
}

export function joinRoom(room, { name, color = null, socketId = null, isBot = false }) {
  const currentPlayers = getRoomPlayers(room);
  if (currentPlayers.length >= 16) {
    return { error: 'Room is full (max 16 players).' };
  }
  const midGame = room.phase !== 'lobby' && room.phase !== 'setup';
  if (midGame && isBot) {
    return { error: 'Cannot add bots mid-game.' };
  }

  const usedSeats = new Set(currentPlayers.map((p) => p.seat));
  let seat = 1;
  while (usedSeats.has(seat) && seat <= 16) seat++;

  let cleanName = String(name || '').trim().slice(0, 18);
  if (isBot && !cleanName) {
    const existingNames = new Set(currentPlayers.map((p) => p.name.toLowerCase()));
    cleanName = BOT_NAMES.find((n) => !existingNames.has(n.toLowerCase())) || `Bot ${seat}`;
  }
  if (!cleanName) cleanName = `Player ${seat}`;

  const chosenColor = AVATAR_COLORS.includes(color)
    ? color
    : AVATAR_COLORS[(seat - 1) % AVATAR_COLORS.length];

  const player = {
    id: `${isBot ? 'bot' : 'p'}_${crypto.randomUUID().slice(0, 8)}`,
    token: crypto.randomUUID(),
    socketId,
    name: cleanName,
    seat,
    color: chosenColor,
    score: 0,
    wins: 0,
    streak: 0,
    bestStreak: 0,
    powerupUsed: false,
    spectating: midGame,
    muted: false,
    kicked: false,
    eliminated: midGame,
    connected: true,
    isHost: false,
    isBot,
  };

  room.players.push(player);
  if (!midGame) {
    const minChits = minChitsForCount(currentPlayers.length + 1);
    if (room.rules.chits < minChits) {
      room.rules.chits = minChits;
    }
  }

  addLog(room, `${cleanName} joined${isBot ? ' (bot)' : midGame ? ' (spectating)' : ''}`);
  return { player };
}

export function setRule(room, playerId, key, value) {
  if (playerId !== room.hostId) return { error: 'Only host can change rules.' };
  if (room.phase !== 'setup' && room.phase !== 'lobby') {
    return { error: 'Rules can only be changed before the game starts.' };
  }
  const allowed = VALID_RULE_VALUES[key];
  if (!allowed || !allowed.includes(value)) {
    return { error: 'Invalid rule value.' };
  }
  if (key === 'chits') {
    const activeCount = getRoomPlayers(room).length;
    if (value < activeCount) {
      return { error: `Need at least ${activeCount} chits for ${activeCount} players.` };
    }
  }
  room.rules[key] = value;
  addLog(room, `Host set ${key} → ${value}`);
  return { ok: true };
}

export function startSetup(room, playerId) {
  if (playerId !== room.hostId) return { error: 'Only host can start setup.' };
  if (room.phase !== 'lobby') return { error: 'Can only open setup from lobby.' };
  if (getRoomPlayers(room).length < 2) {
    return { error: 'Need at least 2 players to start.' };
  }
  const minChits = minChitsForCount(getRoomPlayers(room).length);
  if (room.rules.chits < minChits) room.rules.chits = minChits;
  room.phase = 'setup';
  addLog(room, 'Host opened rule setup');
  return { ok: true };
}

export function backToLobby(room, playerId) {
  if (playerId !== room.hostId) return { error: 'Only host can return to lobby.' };
  if (room.phase !== 'setup') return { error: 'Can only go back from setup.' };
  room.phase = 'lobby';
  addLog(room, 'Host returned to lobby');
  return { ok: true };
}

export function startRound(room, playerId) {
  if (playerId !== room.hostId) return { error: 'Only host can start the round.' };
  const active = getActivePlayers(room);
  if (active.length < 2) return { error: 'Need at least 2 active players.' };
  const minChits = minChitsForCount(active.length);
  if (room.rules.chits < minChits) room.rules.chits = minChits;

  room.phase = 'draw';
  room.paused = false;
  room.slots = shuffle(Array.from({ length: room.rules.chits }, (_, i) => i + 1));
  room.picks = {};
  room.order = [];
  room.revealed = 0;
  room.timeLeft = room.rules.timer;
  room.last = null;

  addLog(room, `Round ${room.round} started · ${room.rules.chits} chits on the table`);
  return { ok: true };
}

export function pickChit(room, playerId, slotIndex) {
  if (room.phase !== 'draw') return { error: 'Not in draw phase.' };
  if (room.paused) return { error: 'Game is paused.' };

  const player = room.players.find((p) => p.id === playerId && !p.kicked);
  if (!player) return { error: 'Player not found.' };
  if (player.eliminated) return { error: 'Eliminated players cannot draw.' };
  if (slotIndex < 0 || slotIndex >= room.slots.length) return { error: 'Invalid chit.' };
  if (room.picks[slotIndex] != null) return { error: 'Chit already taken.' };
  if (Object.values(room.picks).includes(playerId)) return { error: 'You already picked a chit.' };

  room.picks[slotIndex] = playerId;
  addLog(room, `${player.name} drew a chit`);

  const active = getActivePlayers(room);
  if (Object.keys(room.picks).length >= active.length) {
    finishDraw(room);
    return { ok: true, finishedDraw: true };
  }
  return { ok: true, finishedDraw: false };
}

export function peekChit(room, playerId, slotIndex) {
  if (room.phase !== 'draw') return { error: 'Can only peek during draw.' };
  if (room.paused) return { error: 'Game is paused.' };
  const player = room.players.find((p) => p.id === playerId && !p.kicked);
  if (!player) return { error: 'Player not found.' };
  if (player.eliminated) return { error: 'Eliminated players cannot peek.' };
  if (player.powerupUsed) return { error: 'Power-up already used this match.' };
  if (slotIndex < 0 || slotIndex >= room.slots.length) return { error: 'Invalid chit.' };
  if (room.picks[slotIndex] != null) return { error: 'Chit already taken.' };

  player.powerupUsed = true;
  addLog(room, `${player.name} used Peek`);
  return { ok: true, n: room.slots[slotIndex], slotIndex };
}

export function swapChit(room, playerId, targetSlotIndex) {
  if (room.phase !== 'draw') return { error: 'Can only swap during draw.' };
  if (room.paused) return { error: 'Game is paused.' };
  const player = room.players.find((p) => p.id === playerId && !p.kicked);
  if (!player) return { error: 'Player not found.' };
  if (player.eliminated) return { error: 'Eliminated players cannot swap.' };
  if (player.powerupUsed) return { error: 'Power-up already used this match.' };

  const myEntry = Object.entries(room.picks).find(([, pid]) => pid === playerId);
  if (!myEntry) return { error: 'Pick a chit first before swapping.' };
  const mySlotIndex = Number(myEntry[0]);
  const targetPid = room.picks[targetSlotIndex];
  if (!targetPid || targetPid === playerId) return { error: 'Pick another player’s chit to swap.' };

  const targetPlayer = room.players.find((p) => p.id === targetPid);
  room.picks[mySlotIndex] = targetPid;
  room.picks[targetSlotIndex] = playerId;
  player.powerupUsed = true;
  addLog(room, `${player.name} swapped chits with ${targetPlayer ? targetPlayer.name : 'a player'}`);
  return { ok: true };
}

export function finishDraw(room) {
  if (room.phase !== 'draw') return;
  const active = getActivePlayers(room);
  const freeIndices = shuffle(
    room.slots.map((_, idx) => idx).filter((idx) => room.picks[idx] == null)
  );

  for (const p of active) {
    if (!Object.values(room.picks).includes(p.id) && freeIndices.length > 0) {
      room.picks[freeIndices.pop()] = p.id;
    }
  }

  let order = Object.entries(room.picks).map(([slotIdx, pid]) => {
    const p = room.players.find((x) => x.id === pid);
    return { pid, n: room.slots[Number(slotIdx)], seat: p ? p.seat : 99 };
  });

  if (room.rules.reveal === 'ascending') {
    order.sort((a, b) => a.n - b.n);
  } else if (room.rules.reveal === 'seat') {
    order.sort((a, b) => a.seat - b.seat);
  } else {
    order = shuffle(order);
  }

  room.order = order;
  room.revealed = 0;
  room.phase = 'reveal';
  addLog(room, `All chits drawn · revealing ${room.rules.reveal}`);
}

export function stepReveal(room) {
  if (room.phase !== 'reveal') return { done: false };
  if (room.revealed < room.order.length) {
    room.revealed += 1;
    return { done: false, revealed: room.revealed };
  }
  computeResults(room);
  return { done: true };
}

export function getRoundPayouts(sortedOrder, activeCount, stake) {
  if (sortedOrder.length === 0) return [];
  let multipliers = [1];
  if (activeCount >= 8) {
    multipliers = [1, 0.6, 0.4, 0.2];
  } else if (activeCount > 4) {
    multipliers = [1, 0.5];
  }
  return multipliers
    .slice(0, sortedOrder.length)
    .map((mult, idx) => ({
      pid: sortedOrder[idx].pid,
      n: sortedOrder[idx].n,
      rank: idx + 1,
      points: Math.round(stake * mult),
    }));
}

export function computeResults(room) {
  if (room.order.length === 0) {
    room.phase = 'results';
    return;
  }
  const isUlta = room.rules.variant === 'ulta';
  const sorted = [...room.order].sort((a, b) => (isUlta ? a.n - b.n : b.n - a.n));
  const win = sorted[0];
  const low = sorted[sorted.length - 1];
  const activeCount = getActivePlayers(room).length;
  const elim = room.rules.variant === 'lowest' && activeCount > 2 ? low : null;
  const isJackpot = Boolean(room.rules.jackpotFinal && room.rules.rounds > 1 && room.round === room.rules.rounds);
  const effectiveStake = isJackpot ? room.rules.stake * 2 : room.rules.stake;
  const payouts = getRoundPayouts(sorted, activeCount, effectiveStake);
  const payoutByPid = new Map(payouts.map((p) => [p.pid, p.points]));

  for (const p of room.players) {
    const earned = payoutByPid.get(p.id) || 0;
    if (earned > 0) {
      p.score += earned;
    }
    if (p.id === win.pid) {
      p.wins += 1;
      p.streak += 1;
      if (p.streak > p.bestStreak) p.bestStreak = p.streak;
    } else {
      p.streak = 0;
    }
    if (elim && p.id === elim.pid) {
      p.eliminated = true;
    }
  }

  room.last = { win, elim, payouts, effectiveStake, isJackpot };
  room.phase = 'results';
  const winner = room.players.find((p) => p.id === win.pid);
  const elimPlayer = elim ? room.players.find((p) => p.id === elim.pid) : null;
  room.history = [
    ...(room.history || []),
    {
      round: room.round,
      winnerId: win.pid,
      winnerName: winner ? winner.name : 'Winner',
      winnerN: win.n,
      stake: effectiveStake,
      isJackpot,
      elimName: elimPlayer ? elimPlayer.name : null,
      elimN: elim ? elim.n : null,
    },
  ];
  addLog(room, `${winner ? winner.name : 'Winner'} wins round ${room.round} with chit ${win.n}${isJackpot ? ' (2x Jackpot!)' : ''}`);
  if (payouts.length > 1) {
    addLog(room, `Top ${payouts.length} places awarded points`);
  }
  if (elim) {
    addLog(room, `${elimPlayer ? elimPlayer.name : 'Player'} drew chit ${elim.n} and is out`);
  }
}

export function nextRound(room, playerId) {
  if (playerId !== room.hostId) return { error: 'Only host can advance.' };
  if (room.phase !== 'results') return { error: 'Not in results phase.' };

  const active = getActivePlayers(room);
  const isGameOver = room.round >= room.rules.rounds || active.length <= 1;
  if (isGameOver) {
    // Check for Sudden Death tie-breaker at the top
    const contenders = room.players.filter((p) => !p.kicked && !p.spectating);
    const topScore = Math.max(0, ...contenders.map((p) => p.score));
    const tiedTop = contenders.filter((p) => p.score === topScore);

    if (topScore > 0 && tiedTop.length >= 2) {
      room.suddenDeath = true;
      const tiedIds = new Set(tiedTop.map((p) => p.id));
      for (const p of room.players) {
        if (!p.kicked) p.eliminated = !tiedIds.has(p.id);
      }
      room.round += 1;
      addLog(room, `Tie at ${topScore}! Sudden Death between ${tiedTop.map((p) => p.name).join(' & ')}`);
      return startRound(room, playerId);
    }

    room.suddenDeath = false;
    room.phase = 'leaderboard';
    addLog(room, 'Game over · final leaderboard');
    return { ok: true, gameOver: true };
  }

  room.round += 1;
  return startRound(room, playerId);
}

export function restartGame(room, playerId) {
  if (playerId !== room.hostId) return { error: 'Only host can restart.' };
  for (const p of room.players) {
    p.score = 0;
    p.wins = 0;
    p.streak = 0;
    p.bestStreak = 0;
    p.powerupUsed = false;
    p.spectating = false;
    p.eliminated = false;
  }
  room.phase = 'lobby';
  room.paused = false;
  room.suddenDeath = false;
  room.round = 1;
  room.slots = [];
  room.picks = {};
  room.order = [];
  room.revealed = 0;
  room.timeLeft = room.rules.timer;
  room.last = null;
  room.history = [];
  addLog(room, 'Host returned room to lobby');
  return { ok: true };
}

export function rematchGame(room, playerId) {
  if (playerId !== room.hostId) return { error: 'Only host can start a rematch.' };
  for (const p of room.players) {
    p.score = 0;
    p.wins = 0;
    p.streak = 0;
    p.bestStreak = 0;
    p.powerupUsed = false;
    p.spectating = false;
    p.eliminated = false;
  }
  room.suddenDeath = false;
  room.round = 1;
  room.history = [];
  return startRound(room, playerId);
}

export function togglePause(room, playerId) {
  if (playerId !== room.hostId) return { error: 'Only host can pause/resume.' };
  if (room.phase !== 'draw') return { error: 'Can only pause during draw.' };
  room.paused = !room.paused;
  addLog(room, room.paused ? 'Host paused the game' : 'Host resumed the game');
  return { ok: true, paused: room.paused };
}

export function kickPlayer(room, hostId, targetId) {
  if (hostId !== room.hostId) return { error: 'Only host can kick players.' };
  if (targetId === room.hostId) return { error: 'Host cannot kick themselves.' };
  const target = room.players.find((p) => p.id === targetId && !p.kicked);
  if (!target) return { error: 'Player not found.' };

  target.kicked = true;
  target.connected = false;
  const newPicks = {};
  for (const [slotIdx, pid] of Object.entries(room.picks)) {
    if (pid !== targetId) newPicks[slotIdx] = pid;
  }
  room.picks = newPicks;
  addLog(room, `Host removed ${target.name} from the room`);

  if (room.phase === 'draw') {
    const active = getActivePlayers(room);
    if (active.length <= 1) {
      finishDraw(room);
      computeResults(room);
    } else if (Object.keys(room.picks).length >= active.length) {
      finishDraw(room);
    }
  }
  return { ok: true, target };
}

export function mutePlayer(room, hostId, targetId) {
  if (hostId !== room.hostId) return { error: 'Only host can mute players.' };
  const target = room.players.find((p) => p.id === targetId && !p.kicked);
  if (!target) return { error: 'Player not found.' };
  target.muted = !target.muted;
  addLog(room, `${target.muted ? 'Muted' : 'Unmuted'} ${target.name}`);
  return { ok: true, muted: target.muted };
}

export function sanitizeRoomForClient(room) {
  // Never leak chit numbers (`slots`) during draw!
  // During reveal, only expose `n` for cards up to `revealed`.
  const safeOrder =
    room.phase === 'reveal'
      ? room.order.map((o, idx) => ({
          pid: o.pid,
          seat: o.seat,
          n: idx < room.revealed ? o.n : null,
        }))
      : room.phase === 'results' || room.phase === 'leaderboard'
      ? room.order
      : [];

  return {
    code: room.code,
    mode: room.mode,
    hostId: room.hostId,
    phase: room.phase,
    paused: room.paused,
    suddenDeath: Boolean(room.suddenDeath),
    rules: room.rules,
    players: room.players
      .filter((p) => !p.kicked)
      .map(({ token, socketId, ...rest }) => rest),
    round: room.round,
    chitCount: room.slots.length || room.rules.chits,
    picks: room.picks,
    order: safeOrder,
    revealed: room.revealed,
    timeLeft: room.timeLeft,
    last: room.last,
    history: room.history || [],
    log: room.log,
    chat: room.chat.slice(0, 20),
  };
}
