export interface CareerStats {
  matchesPlayed: number;
  matchesWon: number;
  roundsWon: number;
  bestStreak: number;
  lucky16s: number;
}

const CAREER_KEY = 'sola_parchi_career_v1';

const DEFAULT_CAREER: CareerStats = {
  matchesPlayed: 0,
  matchesWon: 0,
  roundsWon: 0,
  bestStreak: 0,
  lucky16s: 0,
};

export function loadCareer(): CareerStats {
  try {
    const raw = localStorage.getItem(CAREER_KEY);
    if (!raw) return { ...DEFAULT_CAREER };
    return { ...DEFAULT_CAREER, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CAREER };
  }
}

export function saveCareer(stats: CareerStats): void {
  try {
    localStorage.setItem(CAREER_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function recordRoundWin(wonChitN: number, streak: number): CareerStats {
  const cur = loadCareer();
  const next: CareerStats = {
    ...cur,
    roundsWon: cur.roundsWon + 1,
    bestStreak: Math.max(cur.bestStreak, streak),
    lucky16s: wonChitN === 16 ? cur.lucky16s + 1 : cur.lucky16s,
  };
  saveCareer(next);
  return next;
}

export function recordMatchEnd(isChampion: boolean): CareerStats {
  const cur = loadCareer();
  const next: CareerStats = {
    ...cur,
    matchesPlayed: cur.matchesPlayed + 1,
    matchesWon: isChampion ? cur.matchesWon + 1 : cur.matchesWon,
  };
  saveCareer(next);
  return next;
}

export function getUnlockedBadges(stats: CareerStats): { id: string; label: string; desc: string }[] {
  const badges: { id: string; label: string; desc: string }[] = [];
  if (stats.matchesWon >= 1) badges.push({ id: 'champ', label: 'Champion', desc: 'Won a full match' });
  if (stats.bestStreak >= 2) badges.push({ id: 'streak', label: 'Hot Hand', desc: '2+ round win streak' });
  if (stats.lucky16s >= 1) badges.push({ id: 'lucky16', label: 'Lucky 16', desc: 'Won with chit 16' });
  if (stats.matchesPlayed >= 5) badges.push({ id: 'veteran', label: 'Veteran', desc: 'Played 5+ matches' });
  return badges;
}
