import { Capacitor } from '@capacitor/core';
import { io, Socket } from 'socket.io-client';
import type { SavedSession } from '../types';

const SESSION_KEY = 'sola_parchi_session_v1';
const SERVER_URL_KEY = 'sola_parchi_server_url_v1';

let socketInstance: Socket | null = null;

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

export function getServerUrl(): string {
  if (!isNativeApp()) return '';
  try {
    const saved = localStorage.getItem(SERVER_URL_KEY);
    if (saved) return saved;
  } catch {
    // ignore
  }
  return import.meta.env.VITE_SERVER_URL || 'http://10.0.2.2:3001';
}

export function setServerUrl(url: string): void {
  const cleaned = url.trim().replace(/\/+$/, '');
  try {
    if (cleaned) localStorage.setItem(SERVER_URL_KEY, cleaned);
    else localStorage.removeItem(SERVER_URL_KEY);
  } catch {
    // ignore
  }
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}

export function getSocket(): Socket {
  if (!socketInstance) {
    const targetUrl = getServerUrl();
    socketInstance = targetUrl
      ? io(targetUrl, {
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: Infinity,
          reconnectionDelay: 600,
        })
      : io({
          autoConnect: true,
          reconnection: true,
          reconnectionAttempts: Infinity,
          reconnectionDelay: 600,
        });
  }
  return socketInstance;
}

export function loadSession(): SavedSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.roomCode && parsed.playerId && parsed.token) {
      return parsed as SavedSession;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveSession(session: SavedSession): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota errors
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}
