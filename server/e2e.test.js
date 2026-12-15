import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { io } from 'socket.io-client';

function startTestServer(port) {
  return new Promise((resolve, reject) => {
    const proc = spawn('node', ['server/index.js'], {
      env: { ...process.env, PORT: String(port), NODE_ENV: 'test' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const timer = setTimeout(() => reject(new Error('Server start timeout')), 5000);
    proc.stdout.on('data', (chunk) => {
      if (chunk.toString().includes('listening on')) {
        clearTimeout(timer);
        resolve(proc);
      }
    });
    proc.stderr.on('data', (chunk) => {
      // keep stderr visible if needed
      if (chunk.toString().includes('EADDRINUSE')) {
        clearTimeout(timer);
        reject(new Error('Port in use'));
      }
    });
  });
}

function connectClient(port) {
  return new Promise((resolve) => {
    const client = io(`http://localhost:${port}`, {
      transports: ['websocket'],
      forceNew: true,
    });
    client.on('connect', () => resolve(client));
  });
}

function emitAck(client, event, payload = {}) {
  return new Promise((resolve) => {
    client.emit(event, payload, (res) => resolve(res));
  });
}

test('live multi-client Socket.IO full game flow', async () => {
  const port = 3199;
  const proc = await startTestServer(port);
  const host = await connectClient(port);
  const p2 = await connectClient(port);
  const p3 = await connectClient(port);

  try {
    // 1. Host creates room
    const created = await emitAck(host, 'room:create', { name: 'Arjun', mode: 'internet' });
    assert.equal(created.ok, true);
    const code = created.room.code;

    // 2. Players join
    const j2 = await emitAck(p2, 'room:join', { code, name: 'Priya' });
    const j3 = await emitAck(p3, 'room:join', { code, name: 'Rahul' });
    assert.equal(j2.ok, true);
    assert.equal(j3.ok, true);
    assert.equal(j3.room.players.length, 3);

    // 3. Host opens setup & starts round 1
    assert.equal((await emitAck(host, 'host:startSetup')).ok, true);
    assert.equal((await emitAck(host, 'host:setRule', { key: 'rounds', value: 3 })).ok, true);

    const startRes = await emitAck(host, 'host:startRound');
    assert.equal(startRes.ok, true);

    // 4. Listen for results after all 3 pick
    const resultsPromise = new Promise((resolve) => {
      host.on('room:state', (state) => {
        if (state.phase === 'results') resolve(state);
      });
    });

    assert.equal((await emitAck(host, 'game:pick', { slotIndex: 0 })).ok, true);
    assert.equal((await emitAck(p2, 'game:pick', { slotIndex: 1 })).ok, true);
    assert.equal((await emitAck(p3, 'game:pick', { slotIndex: 2 })).ok, true);

    const resultsState = await resultsPromise;
    assert.equal(resultsState.phase, 'results');
    assert.ok(resultsState.last?.win);
    assert.equal(resultsState.order.length, 3);
    assert.equal(resultsState.order.every((o) => typeof o.n === 'number'), true);

    // 5. Reaction event broadcasts
    const reactionPromise = new Promise((resolve) => {
      p2.once('game:reaction', (ev) => resolve(ev));
    });
    assert.equal((await emitAck(host, 'game:react', { emoji: 'fire' })).ok, true);
    const ev = await reactionPromise;
    assert.equal(ev.emoji, 'fire');
    assert.equal(ev.name, 'Arjun');
  } finally {
    host.disconnect();
    p2.disconnect();
    p3.disconnect();
    proc.kill('SIGTERM');
  }
});
