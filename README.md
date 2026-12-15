# Handoff: Sola Parchi — multiplayer chit game

## Overview
Sola Parchi is a real-time multiplayer version of the Indian chit ("parchi") game. One player hosts a room; up to 16 players join over the internet (room code) or nearby (Bluetooth/LAN). Each round every player draws one folded chit from a shared pool; chits are revealed in a host-chosen order; the highest chit wins the round's stake. The host controls rules, pausing, restarting and player moderation. All devices see the same state at the same time.

Target: React Native (Expo) with React Native Web for the browser build, plus a small realtime backend.

## About the design files
`Sola Parchi.dc.html` and `ios-frame.jsx` are **design references written in HTML** — a clickable prototype showing intended look, flow and behavior. They are not production code. Recreate the screens and the state machine below in the target codebase using its own component and networking patterns. Open the HTML in a browser to see three simulated phones sharing one room.

## Fidelity
**High-fidelity.** Colors, type, spacing and interactions are final unless noted. Replicate closely with the target platform's primitives.

## Design tokens
Font: DM Sans (400/500/600/700), system-ui fallback.

Colors
- Page background `#0B0B10`
- Screen background `#0F0F16`
- Surface `#181822`, surface border `#23232F` / `#2A2A38`
- Text primary `#F3F2F8`, secondary `#B8B6C8`, muted `#9A98AC`
- Accent (buttons, selected states) `oklch(0.62 0.2 300)` ≈ `#7A4DE0`; accent soft `oklch(0.62 0.2 300 / 0.22)`
- Hero gradient `linear-gradient(160deg, oklch(0.42 0.18 300), oklch(0.3 0.12 300))`
- Success/online dot `oklch(0.78 0.17 150)` ≈ `#3FD08B`
- Danger `oklch(0.65 0.2 25)` ≈ `#E0453A`; danger soft `oklch(0.62 0.2 25 / 0.18)`
- Winner gold `oklch(0.84 0.15 85)` ≈ `#F0C640`
- Paper chit `linear-gradient(135deg,#F7F2E8 0%,#E9E1D2 50%,#F2ECDF 100%)`, crease lines `rgba(0,0,0,.12)` / `rgba(0,0,0,.08)`
- Player avatar colors (seat 1–8): `oklch(0.72 0.16 300)`, `oklch(0.72 0.17 40)`, `oklch(0.78 0.13 190)`, `oklch(0.84 0.15 85)`, `oklch(0.72 0.13 250)`, `oklch(0.74 0.16 350)`, `oklch(0.82 0.16 130)`, `oklch(0.74 0.15 55)`; avatar text `#0B0B10`

Type scale (px / weight)
- Screen title 20–22 / 700, letter-spacing -0.01em
- Room code 34 / 700, letter-spacing 0.08em
- Section label 12 / 600, muted; uppercase labels letter-spacing 0.12–0.14em
- Body 13.5–14 / 400–600; captions 11–12.5
- Stat number 20 / 700

Spacing: 4, 6, 8, 10, 12, 14, 16, 18, 20. Screen padding 16 horizontal.
Radius: pill 999; primary button 14; card 18–20; row/option 10–12; chit 8; avatar 50%.
Shadows: chit `0 4px 10px rgba(0,0,0,.35)`; selected chit `0 0 0 3px accent, 0 10px 20px rgba(0,0,0,.4)`; winner card `0 0 0 3px gold, 0 10px 24px rgba(0,0,0,.4)`.
Min tap target 44px. Primary button: full width, 48px, accent bg, white 15/700 text.

## Screens
Every screen shares a top bar: left pill (`#181822`, 999 radius, 12px text) with a green dot + connection mode + room code (e.g. "Online · SOLA-4821"); right: host-only "Players" pill button, then a 32px avatar button (opens Profile).

### 1. Lobby
Purpose: show room code and who has joined; host starts.
- Hero card (padding 20, radius 20, hero gradient): label "ROOM CODE", code 34/700, hint: internet → "Share this code · players join at <your domain>"; Bluetooth → "Nearby phones join automatically over Bluetooth".
- "Players" row with "N joined" count.
- 4-column grid of joined players: 44px avatar with initial, 11.5px name.
- Host: primary button "Set rules & start". Player: surface card "Waiting for host to start…".

### 2. Rule setup (host) / Rule summary (players)
Host sees title "Game rules" and 7 segmented groups (label 12/600 muted, options as 40px buttons, radius 10, selected = accent bg + white text + accent border; unselected = `#181822` bg, `#B8B6C8` text, `#2A2A38` border):
- Chits: 8 / 12 / 16 (default 12; must be ≥ active players)
- Rounds: 3 / 5 / 8 (default 5)
- Draw timer: 15s / 30s / 60s (default 30s)
- Stake type: Points / ₹ Money (default Points)
- Stake per round: 10 / 50 / 100 (rendered as "10 pts" or "₹10")
- Variant: Highest wins / Elimination (default Highest wins)
- Reveal order: Ascending / Random / By seat (default Ascending)
Primary button "Start round 1".
Players see a live list of key/value rows (`#181822`, radius 12) mirroring the host's choices as they change, plus "Host is setting the rules — updates live".

### 3. Draw
- Header: "Round X of Y" (12 muted) + title: "Pick a chit" → after picking "Chit picked · waiting"; eliminated players see "You are out — watching". Right: 52px circular timer, 3px border in accent (turns danger at ≤5s), remaining seconds 18/700.
- 6px progress bar (drawn/active players), then "3/8 drawn" (+ " · paused by host" when paused).
- 4-column grid of chits: 3:4 aspect, paper gradient, vertical and horizontal crease lines. Untaken: tappable. Taken: 30px owner avatar centered, scaled to 0.94, opacity 0.75. Mine: translateY(-6px) scale(1.04) + accent ring. Transition 300ms ease.
- Host only: two 44px secondary buttons "Pause"/"Resume" and "Restart".

### 4. Reveal → Results
- Header: "Round X of Y · <Reveal order>", title "Revealing chits…" then "Round over".
- 4-column grid: one card per active player (paper back → number face). Card flips with `rotateY(180deg)`, 600ms cubic-bezier(.2,.8,.2,1), one card every ~900ms in the chosen order. Face shows chit number 26/700 on paper; winner face turns gold with gold ring. Below each card: 8px color dot + player name.
- Results card (hero gradient, radius 18): winner avatar 44px, "<Name> wins the round", "Chit N · +10 pts". Elimination variant adds "<Name> drew chit N and is out".
- Host: primary "Start round N+1" or "Show leaderboard" on last round. Player: "Waiting for host…".

### 5. Leaderboard
- "Game over · Y rounds", title "<Champion> takes it".
- Rows (radius 12; first row accent soft bg): rank, 30px avatar, name, "N wins", score right-aligned 15/700.
- Host: primary "Play again" (resets scores, keeps room).

### 6. Profile (sheet over current screen)
Card `#181822` radius 18: 56px avatar, name 18/700, "Host · seat 1"; 3 stat tiles (Score, Round wins, Rank) on `#0F0F16` radius 12; "Back to game" secondary button.

### 7. Manage players (host sheet)
"Manage players" + "Done". Rows: 28px avatar, name, tag (seat / muted / out), "Mute"/"Unmute" outline button, "Kick" danger-soft button. Kicked device shows "Removed from room — ask for the room code to rejoin".

### Page-level chrome (web build only)
Header with room status pill ("Room SOLA-4821 · 8 devices · synced", pulsing green dot) and a sync log (last 8 events). Optional on mobile.

## Game rules (implemented in prototype)
- Pool of N chits numbered 1..N, shuffled each round. Each active player draws exactly one; taken chits are visible to all (owner avatar) but numbers stay hidden until reveal.
- Timer expiry auto-assigns random remaining chits to players who have not drawn.
- Reveal order: ascending by number, random, or by seat.
- Highest wins: highest number gets `stake` added to score and +1 win.
- Elimination: additionally the lowest chit's player is eliminated (skipped when ≤2 players remain).
- Game ends after `rounds` rounds or when ≤1 active player remains → leaderboard sorted by score, then wins.
- Ties on the highest chit cannot occur (unique numbers).
The user's rule text was truncated; confirm win/score conditions with the product owner before final implementation.

## State machine (authoritative on the server / host)
```
lobby ─start setup→ setup ─start round→ draw ─all drawn | timer 0→ reveal ─all revealed→ results
results ─next→ draw (round+1) | ─last round / ≤1 active→ leaderboard ─play again→ lobby(same room, scores reset)
any ─host restart→ lobby
```
Room state:
```ts
type Room = {
  code: string; mode: 'internet'|'bluetooth'; hostId: string;
  phase: 'lobby'|'setup'|'draw'|'reveal'|'results'|'leaderboard'; paused: boolean;
  rules: { chits: 8|12|16; rounds: 3|5|8; timer: 15|30|60; stakeType: 'points'|'rupees'; stake: 10|50|100; variant: 'highest'|'lowest'; reveal: 'ascending'|'random'|'seat' };
  players: { id: string; name: string; seat: number; color: string; score: number; wins: number; muted: boolean; kicked: boolean; eliminated: boolean; connected: boolean }[];
  round: number; slots: number[];            // shuffled chit numbers, server-only until reveal
  picks: Record<slotIndex, playerId>;         // broadcast (owner visible, number hidden)
  order: { pid: string; n: number }[];        // sent at reveal start
  revealed: number; timeLeft: number;
  last: { win: {pid,n}; elim?: {pid,n} } | null;
  log: { t: string; m: string }[];
}
```
Client actions (validated server-side): `join(code,name)`, `leave`, `setRule(k,v)`*, `startSetup`*, `startRound`*, `pick(slotIndex)`, `nextRound`*, `restart`*, `togglePause`*, `kick(pid)`*, `mute(pid)`*. (* host only.)
Server events: `room:state` (full snapshot on join/reconnect), `room:patch` (diffs), `round:tick` (timeLeft), `reveal:step` (index), `player:kicked`.

## Networking plan
Internet
- Backend: Node + Socket.IO (or Supabase Realtime / Firebase RTDB). Rooms keyed by 4-digit or `SOLA-XXXX` code; server is the single source of truth and runs the timers and bot-free reveal cadence (900ms per card).
- Clients send intents only; never mutate local state except optimistic "my pick" highlight, reverted if server rejects (slot already taken).
- Reconnect: client stores `{roomCode, playerId, token}` in AsyncStorage/localStorage; on reconnect request `room:state`.
- Hidden information: chit numbers stay server-side until `reveal` phase; `picks` broadcast only owner ids.

Nearby ("Bluetooth")
- Phones cannot connect browser-to-browser over Bluetooth; Web Bluetooth is unavailable on iOS Safari. Do not promise BLE in the web build.
- React Native: host phone acts as server over local Wi-Fi/hotspot (mDNS discovery + WebSocket, e.g. `react-native-tcp-socket` + `react-native-zeroconf`), or use Nearby Connections (Android) / MultipeerConnectivity (iOS) via a native module. Same message protocol as the internet path so the game logic is shared.
- Web fallback for "nearby": show a QR code of the join URL.

Performance
- Max 16 players; state snapshots are < 5 KB. Use patches during draw (one pick per event). Animations (chit flip, pick lift) are purely client-side, triggered by state changes, so slower devices stay in sync even if frames drop.

## Interactions & animation summary
- Chit pick: 300ms ease transform/opacity; taken chits become non-interactive.
- Progress bar width: 400ms ease.
- Card flip: 600ms cubic-bezier(.2,.8,.2,1), 900ms stagger, `perspective:400px`, `backface-visibility:hidden`.
- Online dot pulse: 1.6s ease-in-out, scale 1→0.7, opacity 1→0.4.
- Timer ring turns danger color at ≤5s.
- Pause freezes timer and disables picking on all devices; banner text "· paused by host".

## Assets
No images. Avatars are initials on colored circles. Phone bezel in the prototype (`ios-frame.jsx`) is presentation only.

## Files
- `Sola Parchi.dc.html` — full prototype: template (screens) + `class Component` logic (state machine, rules, simulated players). Open directly in a browser.
- `ios-frame.jsx` — device frame used by the prototype; not part of the product.
