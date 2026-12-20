import { TournamentState, TournamentHistorySession, TournamentPlacement } from '../types';
import { ROSTER_MAP } from '../data/roster';
import { buildFixtures, computeStandings, computeKnockout } from './tournament';

export const HISTORY_STORAGE_KEY = 'tekken-tournament-history-v1';

export function formatSessionDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return isoString;
  }
}

/**
 * Computes exact tournament placements combining round-robin standings
 * and double-elimination knockout playoff results.
 */
export function computePlacementsFromState(state: TournamentState): TournamentPlacement[] {
  const n = state.names.length;
  const format = state.format || 'double';
  const fixtures = buildFixtures(n, format);
  const standings = computeStandings(state.names, state.chars, fixtures, state.res);
  const ko = computeKnockout(standings, state.ko);

  const standingsMap = new Map(standings.map((s) => [s.i, s]));
  const placements: TournamentPlacement[] = [];
  const assignedPlayerIndices = new Set<number>();

  // 1st Place: Grand Final Winner
  const champIdx = ko.f.winner != null ? ko.f.winner : null;
  // 2nd Place: Grand Final Loser
  const runnerIdx = ko.f.loser != null ? ko.f.loser : null;
  // 3rd Place: Losers Final Loser
  const thirdIdx = ko.r.loser != null ? ko.r.loser : null;
  // 4th Place: Losers Match Loser
  const fourthIdx = ko.l.loser != null ? ko.l.loser : null;

  if (champIdx != null) {
    const s = standingsMap.get(champIdx);
    if (s) {
      placements.push({
        rank: 1,
        playerIndex: champIdx,
        name: s.name,
        fighter: s.fighter,
        pts: s.pts,
        w: s.w,
        l: s.l,
        diff: s.diff,
        medal: 'gold',
        stage: 'Grand Champion',
      });
      assignedPlayerIndices.add(champIdx);
    }
  }

  if (runnerIdx != null && !assignedPlayerIndices.has(runnerIdx)) {
    const s = standingsMap.get(runnerIdx);
    if (s) {
      placements.push({
        rank: 2,
        playerIndex: runnerIdx,
        name: s.name,
        fighter: s.fighter,
        pts: s.pts,
        w: s.w,
        l: s.l,
        diff: s.diff,
        medal: 'silver',
        stage: 'Runner-Up',
      });
      assignedPlayerIndices.add(runnerIdx);
    }
  }

  if (thirdIdx != null && !assignedPlayerIndices.has(thirdIdx)) {
    const s = standingsMap.get(thirdIdx);
    if (s) {
      placements.push({
        rank: 3,
        playerIndex: thirdIdx,
        name: s.name,
        fighter: s.fighter,
        pts: s.pts,
        w: s.w,
        l: s.l,
        diff: s.diff,
        medal: 'bronze',
        stage: '3rd Place (Lower Final)',
      });
      assignedPlayerIndices.add(thirdIdx);
    }
  }

  if (fourthIdx != null && !assignedPlayerIndices.has(fourthIdx)) {
    const s = standingsMap.get(fourthIdx);
    if (s) {
      placements.push({
        rank: 4,
        playerIndex: fourthIdx,
        name: s.name,
        fighter: s.fighter,
        pts: s.pts,
        w: s.w,
        l: s.l,
        diff: s.diff,
        medal: 'fourth',
        stage: '4th Place (Lower Semi)',
      });
      assignedPlayerIndices.add(fourthIdx);
    }
  }

  // Remaining participants from standings order
  let nextRank = placements.length + 1;
  standings.forEach((s) => {
    if (!assignedPlayerIndices.has(s.i)) {
      placements.push({
        rank: nextRank++,
        playerIndex: s.i,
        name: s.name,
        fighter: s.fighter,
        pts: s.pts,
        w: s.w,
        l: s.l,
        diff: s.diff,
        medal: 'participant',
        stage: s.rank <= 4 ? 'Playoff Qualifier' : 'Group Stage',
      });
      assignedPlayerIndices.add(s.i);
    }
  });

  return placements;
}

/**
 * Creates a complete history session snapshot from active tournament state.
 */
export function createSessionFromState(
  state: TournamentState,
  title?: string,
  customTimestamp?: string
): TournamentHistorySession {
  const n = state.names.length;
  const format = state.format || 'double';
  const fixtures = buildFixtures(n, format);
  const completedCount = Object.keys(state.res).length;
  const totalCount = fixtures.length;
  const placements = computePlacementsFromState(state);
  const timestamp = customTimestamp || new Date().toISOString();

  const champPlacement = placements.find((p) => p.rank === 1);
  const runnerPlacement = placements.find((p) => p.rank === 2);

  const hasPlayoffFinal = state.ko.f !== null;
  const isComplete = completedCount === totalCount && (n <= 4 ? true : hasPlayoffFinal);

  const id = `ses-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  return {
    id,
    title: title || `Tekken 7 Session #${id.slice(-4).toUpperCase()}`,
    timestamp,
    formattedDate: formatSessionDate(timestamp),
    format,
    playerCount: n,
    totalMatches: totalCount,
    completedMatches: completedCount,
    isComplete,
    champion: champPlacement
      ? { name: champPlacement.name, fighter: champPlacement.fighter || null }
      : null,
    runnerUp: runnerPlacement
      ? { name: runnerPlacement.name, fighter: runnerPlacement.fighter || null }
      : null,
    placements,
    stateSnapshot: JSON.parse(JSON.stringify(state)),
  };
}

/**
 * Default historical seed sessions (including the verified Nov 03, 2026 home tournament)
 */
function getDefaultHistorySessions(): TournamentHistorySession[] {
  // Session 1: Nov 03, 2026 - Pius vs Sanskar Grand Final (from verified JSON attachment)
  const session1State: TournamentState = {
    names: ['Pius', 'Hrishi', 'Ritu', 'Krish', 'Pratham', 'Parth', 'Sanskar'],
    chars: ['kazuya', 'paul', 'alisa', 'king', 'jin', 'steve', 'bryan'],
    format: 'double',
    res: {
      '1-6-1': 'a20', '2-5-1': 'b21', '3-4-1': 'b20', '0-6-1': 'b21', '1-4-1': 'a20',
      '2-3-1': 'b20', '0-5-1': 'a20', '4-6-1': 'a20', '1-2-1': 'a20', '0-4-1': 'a20',
      '3-5-1': 'a20', '2-6-1': 'b20', '0-3-1': 'a21', '2-4-1': 'b20', '1-5-1': 'a21',
      '0-2-1': 'a20', '1-3-1': 'b20', '5-6-1': 'b20', '0-1-1': 'a20', '3-6-1': 'b20',
      '4-5-1': 'a20', '1-6-2': 'a20', '2-5-2': 'b21', '3-4-2': 'b21', '0-6-2': 'a20',
      '1-4-2': 'b20', '2-3-2': 'b21', '0-5-2': 'a20', '4-6-2': 'b21', '1-2-2': 'a21',
      '0-4-2': 'b21', '3-5-2': 'a21', '2-6-2': 'a20', '0-3-2': 'a21', '2-4-2': 'b20',
      '1-5-2': 'a21', '0-2-2': 'a20', '1-3-2': 'a20', '5-6-2': 'a20', '0-1-2': 'b20',
      '3-6-2': 'b20', '4-5-2': 'a21',
    },
    ko: { m1: 0, m2: 6, w: 0, l: 4, r: 6, f: 0 },
  };

  const session1 = createSessionFromState(
    session1State,
    'Tekken 7 Autumn Championship',
    '2026-11-03T17:06:50.221Z'
  );
  session1.notes = 'Official double round-robin tournament with 7 contenders. Pius secured the Grand Championship 2-0.';

  // Session 2: Oct 26, 2026 - 5 Players Invitational
  const session2State: TournamentState = {
    names: ['Pratham', 'Hrishi', 'Parth', 'Pius', 'Sanskar'],
    chars: ['jin', 'paul', 'steve', 'kazuya', 'bryan'],
    format: 'double',
    res: {
      '0-4-1': 'a20', '1-3-1': 'b21', '0-3-1': 'a21', '1-2-1': 'b20', '2-4-1': 'b21',
      '0-2-1': 'a20', '3-4-1': 'a20', '0-1-1': 'a20', '2-3-1': 'b20', '1-4-1': 'b20',
      '0-4-2': 'a20', '1-3-2': 'a21', '0-3-2': 'a20', '1-2-2': 'b20', '2-4-2': 'b20',
      '0-2-2': 'a20', '3-4-2': 'b21', '0-1-2': 'a21', '2-3-2': 'b20', '1-4-2': 'b20',
    },
    ko: { m1: 0, m2: 3, w: 0, l: 4, r: 3, f: 0 },
  };

  const session2 = createSessionFromState(
    session2State,
    'Tekken 7 Iron Fist Invitational',
    '2026-10-26T20:15:00.000Z'
  );
  session2.notes = 'High intensity 5-player double round-robin. Pratham dominated with Jin Kazama.';

  // Session 3: Oct 12, 2026 - Fast Single Round Robin Showcase
  const session3State: TournamentState = {
    names: ['Sanskar', 'Pius', 'Pratham', 'Krish'],
    chars: ['bryan', 'kazuya', 'jin', 'king'],
    format: 'single',
    res: {
      '0-3-1': 'a20', '1-2-1': 'a21',
      '0-2-1': 'a20', '1-3-1': 'a20',
      '0-1-1': 'a21', '2-3-1': 'b20',
    },
    ko: { m1: 0, m2: 2, w: 0, l: 1, r: 1, f: 0 },
  };

  const session3 = createSessionFromState(
    session3State,
    'Tekken 7 Quad-Clash Single RR',
    '2026-10-12T18:40:00.000Z'
  );
  session3.notes = 'Rapid single round-robin bracket. Sanskar finished undefeated with Bryan Fury.';

  return [session1, session2, session3];
}

export function loadTournamentHistory(): TournamentHistorySession[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) {
      const defaults = getDefaultHistorySessions();
      saveTournamentHistory(defaults);
      return defaults;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const defaults = getDefaultHistorySessions();
      saveTournamentHistory(defaults);
      return defaults;
    }
    return parsed;
  } catch {
    const defaults = getDefaultHistorySessions();
    saveTournamentHistory(defaults);
    return defaults;
  }
}

export function saveTournamentHistory(sessions: TournamentHistorySession[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(sessions));
  } catch (err) {
    console.error('Failed to save tournament history', err);
  }
}

export function addSessionToHistory(session: TournamentHistorySession): TournamentHistorySession[] {
  const current = loadTournamentHistory();
  // Filter out any duplicate ID
  const filtered = current.filter((s) => s.id !== session.id);
  const updated = [session, ...filtered];
  saveTournamentHistory(updated);
  return updated;
}

export function deleteSessionFromHistory(sessionId: string): TournamentHistorySession[] {
  const current = loadTournamentHistory();
  const updated = current.filter((s) => s.id !== sessionId);
  saveTournamentHistory(updated);
  return updated;
}

export function clearTournamentHistory(): TournamentHistorySession[] {
  saveTournamentHistory([]);
  return [];
}
