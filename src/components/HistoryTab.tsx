import React, { useState, useMemo } from 'react';
import { TournamentHistorySession, TournamentState } from '../types';
import {
  Search,
  RotateCcw,
  Download,
  Copy,
  Trash2,
  Check,
  ChevronDown,
  Plus,
  X,
} from 'lucide-react';

interface HistoryTabProps {
  sessions: TournamentHistorySession[];
  currentState: TournamentState;
  onRestoreSession: (session: TournamentHistorySession) => void;
  onSnapshotCurrent: () => void;
  onDeleteSession: (sessionId: string) => void;
}

export const HistoryTab: React.FC<HistoryTabProps> = ({
  sessions,
  onRestoreSession,
  onSnapshotCurrent,
  onDeleteSession,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<TournamentHistorySession | null>(null);

  const handleCopyRecap = (session: TournamentHistorySession) => {
    const lines = [
      `${session.title} · Tekken 7`,
      `${session.formattedDate} · ${session.playerCount} players`,
      `Champion: ${session.champion ? session.champion.name : 'Undecided'}`,
      session.runnerUp ? `Runner-Up: ${session.runnerUp.name}` : '',
      '',
      ...session.placements.map(
        (p) =>
          `${p.rank}. ${p.name}${p.fighter ? ` (${p.fighter.name})` : ''} — ${p.pts} pts (${p.w}-${p.l})`
      ),
    ].filter((line) => line !== '');

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedId(session.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportSession = (session: TournamentHistorySession) => {
    const data = {
      app: 'tekken-home',
      version: 1,
      exported: session.timestamp,
      title: session.title,
      names: session.stateSnapshot.names,
      chars: session.stateSnapshot.chars,
      format: session.stateSnapshot.format || session.format,
      res: session.stateSnapshot.res,
      ko: session.stateSnapshot.ko,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tekken7-session-${session.id}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((session) => {
      return (
        session.title.toLowerCase().includes(q) ||
        session.champion?.name.toLowerCase().includes(q) ||
        session.runnerUp?.name.toLowerCase().includes(q) ||
        session.placements.some((p) => p.name.toLowerCase().includes(q))
      );
    });
  }, [sessions, searchQuery]);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Minimal Header */}
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-[30px] sm:text-[34px] leading-[1.08] tracking-[-0.025em] text-[var(--ink-strong)]">
            History
          </h1>
          <p className="text-[14px] text-[var(--text-3)] tabular-nums">
            {sessions.length} saved {sessions.length === 1 ? 'session' : 'sessions'}
          </p>
        </div>

        <button
          type="button"
          onClick={onSnapshotCurrent}
          className="px-4 py-2 min-h-[38px] rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] text-[13px] font-semibold hover:opacity-90 active:scale-[0.97] transition-all inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" strokeWidth={2.2} />
          <span>Save</span>
        </button>
      </div>

      {/* Minimal Search Bar */}
      {sessions.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-3)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search history"
            className="w-full pl-10 pr-9 py-2.5 text-[14px] rounded-xl bg-[var(--surface)] text-[var(--ink-strong)] placeholder-[var(--text-3)] shadow-[var(--shadow-card)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--text-3)] hover:text-[var(--ink-strong)]"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Minimal Session List */}
      <div className="space-y-3">
        {filteredSessions.map((session) => {
          const isExpanded = expandedId === session.id;
          const winnerName = session.champion?.name || 'In progress';

          return (
            <div
              key={session.id}
              className="apple-card rounded-2xl overflow-hidden transition-all"
            >
              {/* Collapsed Summary Row */}
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? null : session.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--surface2)]/40 transition-colors"
                aria-expanded={isExpanded}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-[15px] font-semibold text-[var(--ink-strong)] truncate">
                    {session.title}
                  </div>
                  <div className="text-[12px] text-[var(--text-3)] tabular-nums truncate">
                    {session.formattedDate} · {session.playerCount} players · {session.completedMatches} matches
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-[13px] font-semibold hidden sm:inline ${session.champion ? 'text-[var(--accent-gold-ink)]' : 'text-[var(--text-3)]'}`}>
                    {winnerName}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[var(--text-3)] transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>

              {/* Expanded Minimal Placements & Actions */}
              {isExpanded && (
                <div className="px-5 pb-5 pt-1 space-y-4">
                  {/* Clean Placements List */}
                  <div className="rounded-xl bg-[var(--surface2)]/60 px-3 py-2 space-y-1 tabular-nums">
                    {session.placements.map((p) => (
                      <div
                        key={p.rank}
                        className="flex items-center justify-between py-1.5 text-[13px]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-5 text-[12px] shrink-0 ${
                              p.rank === 1
                                ? 'font-bold text-[var(--accent-gold-ink)]'
                                : 'text-[var(--text-3)]'
                            }`}
                          >
                            {p.rank}.
                          </span>
                          <span
                            className={`truncate ${
                              p.rank === 1
                                ? 'font-semibold text-[var(--ink-strong)]'
                                : 'text-[var(--text)]'
                            }`}
                          >
                            {p.name}
                          </span>
                          {p.fighter && (
                            <span className="text-[12px] text-[var(--text-3)] truncate hidden sm:inline">
                              {p.fighter.name}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-4 shrink-0 text-[12px]">
                          <span className="text-[var(--text-3)]">
                            {p.w}–{p.l}
                          </span>
                          <span className="font-semibold text-[var(--ink-strong)] w-11 text-right">
                            {p.pts} pts
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Subtle Inline Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onRestoreSession(session)}
                        className="px-3.5 py-1.5 rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] text-[12px] font-semibold hover:opacity-90 active:scale-95 transition-all inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyRecap(session)}
                        className="px-3.5 py-1.5 rounded-full bg-[var(--surface2)] text-[var(--ink-strong)] text-[12px] font-medium hover:bg-[var(--surface3)] active:scale-95 transition-all inline-flex items-center gap-1.5"
                      >
                        {copiedId === session.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleExportSession(session)}
                        className="px-3.5 py-1.5 rounded-full bg-[var(--surface2)] text-[var(--text-2)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface3)] text-[12px] font-medium active:scale-95 transition-all inline-flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Export</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPendingDelete(session)}
                      className="p-2 rounded-full text-[var(--text-3)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface2)] transition-colors"
                      aria-label="Delete session"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredSessions.length === 0 && (
          <div className="apple-card rounded-2xl py-14 px-6 text-center space-y-2">
            <p className="text-[15px] font-medium text-[var(--ink-strong)]">
              No sessions found
            </p>
            <p className="text-[13px] text-[var(--text-3)]">
              {searchQuery
                ? `Nothing matched "${searchQuery}".`
                : 'Tap Save to record your current tournament.'}
            </p>
          </div>
        )}
      </div>

      {/* Minimal Delete Confirmation */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/45 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingDelete(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[300px] rounded-[22px] apple-glass-elevated shadow-[var(--shadow-lg)] overflow-hidden text-center p-5 space-y-4">
            <div className="space-y-1.5">
              <h4 className="text-[17px] font-semibold text-[var(--ink-strong)]">
                Delete Session?
              </h4>
              <p className="text-[13px] text-[var(--text-2)] leading-snug">
                "{pendingDelete.title}" will be removed from your history.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="py-2.5 rounded-xl bg-[var(--surface2)] text-[14px] font-medium text-[var(--ink-strong)] hover:bg-[var(--surface3)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteSession(pendingDelete.id);
                  setPendingDelete(null);
                }}
                className="py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] text-[14px] font-semibold hover:opacity-90 transition-opacity"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
