import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRoom,
  finishDraw,
  getRoundPayouts,
  joinRoom,
  kickPlayer,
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

test('normalizeRoomCode handles 4-digit and SOLA-XXXX formats', () => {
  assert.equal(normalizeRoomCode('4821'), 'SOLA-4821');
  assert.equal(normalizeRoomCode('sola-4821'), 'SOLA-4821');
  assert.equal(normalizeRoomCode('SOLA4821'), 'SOLA-4821');
});

test('full highest-wins round lifecycle & hidden info security', () => {
  const { room, player: host } = createRoom({ code: 'SOLA-1234', hostName: 'Arjun' });
  const p2 = joinRoom(room, { name: 'Priya' }).player;
  const p3 = joinRoom(room, { name: 'Rahul' }).player;

  assert.equal(room.players.length, 3);
  assert.equal(startSetup(room, p2.id).error, 'Only host can start setup.');
  assert.equal(startSetup(room, host.id).ok, true);
  assert.equal(room.phase, 'setup');

  assert.equal(setRule(room, host.id, 'rounds', 3).ok, true);
  assert.equal(setRule(room, host.id, 'stake', 50).ok, true);
  assert.equal(startRound(room, host.id).ok, true);
  assert.equal(room.phase, 'draw');

  // Client snapshot must not leak chit numbers during draw
  const drawSnap = sanitizeRoomForClient(room);
  assert.equal('slots' in drawSnap, false);
  assert.equal(drawSnap.order.length, 0);

  // Pause blocks picking
  assert.equal(togglePause(room, host.id).paused, true);
  assert.equal(pickChit(room, host.id, 0).error, 'Game is paused.');
  assert.equal(togglePause(room, host.id).paused, false);

  // All 3 pick
  assert.equal(pickChit(room, host.id, 0).finishedDraw, false);
  assert.equal(pickChit(room, p2.id, 0).error, 'Chit already taken.');
  assert.equal(pickChit(room, p2.id, 1).finishedDraw, false);
  assert.equal(pickChit(room, p3.id, 2).finishedDraw, true);
  assert.equal(room.phase, 'reveal');

  // Reveal step by step hides unrevealed numbers
  const rev0 = sanitizeRoomForClient(room);
  assert.equal(rev0.order.every((o) => o.n === null), true);

  stepReveal(room);
  const rev1 = sanitizeRoomForClient(room);
  assert.notEqual(rev1.order[0].n, null);
  assert.equal(rev1.order[1].n, null);

  stepReveal(room);
  stepReveal(room);
  const res = stepReveal(room);
  assert.equal(res.done, true);
  assert.equal(room.phase, 'results');
  assert.ok(room.last?.win);

  const winner = room.players.find((p) => p.id === room.last.win.pid);
  assert.equal(winner.score, 50);
  assert.equal(winner.wins, 1);

  // Advance to round 2
  assert.equal(nextRound(room, host.id).ok, true);
  assert.equal(room.round, 2);
  assert.equal(room.phase, 'draw');
});

test('elimination variant eliminates lowest chit when > 2 active players', () => {
  const { room, player: host } = createRoom({ code: 'SOLA-5555', hostName: 'Arjun' });
  const p2 = joinRoom(room, { name: 'Priya' }).player;
  const p3 = joinRoom(room, { name: 'Rahul' }).player;

  startSetup(room, host.id);
  setRule(room, host.id, 'variant', 'lowest');
  startRound(room, host.id);

  // Timeout auto-assigns all remaining chits
  finishDraw(room);
  assert.equal(room.phase, 'reveal');

  while (!stepReveal(room).done) {
    // advance
  }
  assert.equal(room.phase, 'results');
  assert.ok(room.last.elim);
  const elimPlayer = room.players.find((p) => p.id === room.last.elim.pid);
  assert.equal(elimPlayer.eliminated, true);

  // Restart returns to lobby with scores reset
  restartGame(room, host.id);
  assert.equal(room.phase, 'lobby');
  assert.equal(room.players.every((p) => p.score === 0 && !p.eliminated), true);
  assert.equal(p2.score, 0);
  assert.equal(p3.eliminated, false);
});

test('max 16 players & chits auto-bump', () => {
  const { room, player: host } = createRoom({ code: 'SOLA-9999', hostName: 'Host' });
  for (let i = 2; i <= 16; i++) {
    const res = joinRoom(room, { name: `P${i}` });
    assert.ok(res.player);
  }
  assert.equal(room.rules.chits, 16);
  assert.equal(joinRoom(room, { name: 'P17' }).error, 'Room is full (max 16 players).');
  assert.equal(setRule(room, host.id, 'chits', 8).error, 'Need at least 16 chits for 16 players.');

  // Kick player
  const target = room.players[1];
  assert.equal(kickPlayer(room, host.id, target.id).ok, true);
  assert.equal(target.kicked, true);
});

test('tiered payouts: <=4 pays 1st, 5-7 pays 1st & 2nd, 8+ pays 1st-4th', () => {
  const mkOrder = (count) =>
    Array.from({ length: count }, (_, i) => ({ pid: `p${i + 1}`, n: 16 - i }));

  // 4 players: only 1st gets points
  const p4 = getRoundPayouts(mkOrder(4), 4, 100);
  assert.deepEqual(
    p4.map((x) => [x.rank, x.points]),
    [[1, 100]]
  );

  // 6 players (>4 and <8): 1st & 2nd get points
  const p6 = getRoundPayouts(mkOrder(6), 6, 100);
  assert.deepEqual(
    p6.map((x) => [x.rank, x.points]),
    [
      [1, 100],
      [2, 50],
    ]
  );

  // 9 players (>8): 1st, 2nd, 3rd, 4th get points
  const p9 = getRoundPayouts(mkOrder(9), 9, 100);
  assert.deepEqual(
    p9.map((x) => [x.rank, x.points]),
    [
      [1, 100],
      [2, 60],
      [3, 40],
      [4, 20],
    ]
  );
});

test('ulta variant, 2x jackpot final round, peek/swap powerups, and rematch', () => {
  const { room, player: host } = createRoom({ code: 'SOLA-7777', hostName: 'Arjun' });
  const p2 = joinRoom(room, { name: 'Priya' }).player;

  startSetup(room, host.id);
  setRule(room, host.id, 'variant', 'ulta');
  setRule(room, host.id, 'rounds', 3);
  setRule(room, host.id, 'stake', 50);
  setRule(room, host.id, 'jackpotFinal', true);
  startRound(room, host.id);

  // Peek before picking
  const peekRes = peekChit(room, host.id, 0);
  assert.equal(peekRes.ok, true);
  assert.equal(peekRes.n, room.slots[0]);
  assert.equal(host.powerupUsed, true);
  assert.equal(peekChit(room, host.id, 1).error, 'Power-up already used this match.');

  // Both pick
  pickChit(room, host.id, 0);
  // p2 swaps after picking
  pickChit(room, p2.id, 1); // Wait: picking last chit finishes draw immediately!
  assert.equal(room.phase, 'reveal');

  while (!stepReveal(room).done) {}
  assert.equal(room.phase, 'results');
  // In ulta mode, lowest chit wins
  const sortedAsc = [...room.order].sort((a, b) => a.n - b.n);
  assert.equal(room.last.win.pid, sortedAsc[0].pid);
  assert.equal(room.history.length, 1);

  // Late-joiner joins mid-game as a spectator
  const p3 = joinRoom(room, { name: 'Rahul' });
  assert.ok(p3.player);
  assert.equal(p3.player.spectating, true);
  assert.equal(p3.player.eliminated, true);

  // Advance to round 3 (final round -> 2x Jackpot!)
  nextRound(room, host.id);
  finishDraw(room);
  while (!stepReveal(room).done) {}
  nextRound(room, host.id);
  assert.equal(room.round, 3);
  finishDraw(room);
  while (!stepReveal(room).done) {}
  assert.equal(room.last.isJackpot, true);
  assert.equal(room.last.effectiveStake, 100);

  // Rematch resets scores and starts round 1 immediately
  rematchGame(room, host.id);
  assert.equal(room.phase, 'draw');
  assert.equal(room.round, 1);
  assert.equal(host.score, 0);
  assert.equal(host.powerupUsed, false);
  assert.equal(room.history.length, 0);

  // Test swapChit with a fresh 3-player game
  const r2 = createRoom({ code: 'SOLA-8888', hostName: 'H' });
  const a = r2.player;
  const b = joinRoom(r2.room, { name: 'B' }).player;
  joinRoom(r2.room, { name: 'C' });
  startSetup(r2.room, a.id);
  startRound(r2.room, a.id);
  pickChit(r2.room, a.id, 0);
  pickChit(r2.room, b.id, 1);
  assert.equal(swapChit(r2.room, a.id, 1).ok, true);
  assert.equal(r2.room.picks[1], a.id);
  assert.equal(r2.room.picks[0], b.id);
});

test('sudden death tie-breaker & custom avatar color', () => {
  const customColor = 'oklch(0.84 0.15 85)';
  const { room, player: host } = createRoom({ code: 'SOLA-4321', hostName: 'Arjun', color: customColor });
  assert.equal(host.color, customColor);
  const p2 = joinRoom(room, { name: 'Priya' }).player;

  startSetup(room, host.id);
  setRule(room, host.id, 'rounds', 3);
  setRule(room, host.id, 'jackpotFinal', false);
  startRound(room, host.id);

  // Force a 2-way tie at 10 points after round 3
  host.score = 10;
  p2.score = 10;
  room.round = 3;
  room.phase = 'results';

  const res = nextRound(room, host.id);
  assert.equal(res.ok, true);
  assert.equal(room.suddenDeath, true);
  assert.equal(room.phase, 'draw');
  assert.equal(room.round, 4);
});
