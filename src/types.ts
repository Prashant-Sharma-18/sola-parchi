export type Phase =
  | 'lobby'
  | 'setup'
  | 'draw'
  | 'reveal'
  | 'results'
  | 'leaderboard';

export type RoomMode = 'internet' | 'bluetooth';

export interface Rules {
  chits: 8 | 12 | 16;
  rounds: 3 | 5 | 8;
  timer: 15 | 30 | 60;
  stakeType: 'points' | 'rupees';
  stake: 10 | 50 | 100;
  variant: 'highest' | 'lowest' | 'ulta';
  reveal: 'ascending' | 'random' | 'seat';
  jackpotFinal: boolean;
}

export interface Player {
  id: string;
  name: string;
  seat: number;
  color: string;
  score: number;
  wins: number;
  streak: number;
  bestStreak: number;
  powerupUsed: boolean;
  spectating: boolean;
  muted: boolean;
  kicked: boolean;
  eliminated: boolean;
  connected: boolean;
  isHost: boolean;
  isBot: boolean;
}

export interface RevealItem {
  pid: string;
  seat: number;
  n: number | null;
}

export interface LogEntry {
  t: string;
  m: string;
}

export interface ChatMessage {
  id: string;
  pid: string;
  name: string;
  color: string;
  text: string;
  ts: number;
}

export interface PayoutItem {
  pid: string;
  n: number;
  rank: number;
  points: number;
}

export interface HistoryEntry {
  round: number;
  winnerId: string;
  winnerName: string;
  winnerN: number;
  stake: number;
  isJackpot: boolean;
  elimName: string | null;
  elimN: number | null;
}

export interface RoomState {
  code: string;
  mode: RoomMode;
  hostId: string;
  phase: Phase;
  paused: boolean;
  suddenDeath: boolean;
  rules: Rules;
  players: Player[];
  round: number;
  chitCount: number;
  picks: Record<number, string>;
  order: RevealItem[];
  revealed: number;
  timeLeft: number;
  last: {
    win: { pid: string; n: number };
    elim: { pid: string; n: number } | null;
    payouts?: PayoutItem[];
    effectiveStake?: number;
    isJackpot?: boolean;
  } | null;
  history: HistoryEntry[];
  log: LogEntry[];
  chat: ChatMessage[];
}

export interface SavedSession {
  roomCode: string;
  playerId: string;
  token: string;
  name: string;
}

export interface ReactionEvent {
  id: string;
  pid: string;
  name: string;
  color: string;
  emoji: string;
}

