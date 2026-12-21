import React, { useState } from 'react';
import { StandingsRow, MatchFixture, MatchResultValue, TournamentFormat } from '../types';
import { FighterAvatar } from './FighterAvatar';
import { LayoutGrid, ListOrdered } from 'lucide-react';

interface PointsTableTabProps {
  standings: StandingsRow[];
  fixtures: MatchFixture[];
  results: Record<string, MatchResultValue>;
  playerNames: string[];
  format?: TournamentFormat;
}

export const PointsTableTab: React.FC<PointsTableTabProps> = ({
  standings,
  fixtures,
  results,
  format = 'double',
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [mobileLeaderboardMode, setMobileLeaderboardMode] = useState<'cards' | 'table'>('cards');
  const [mobileGridMode, setMobileGridMode] = useState<'cards' | 'compact' | 'full'>('cards');
  const [selectedPlayerIdx, setSelectedPlayerIdx] = useState<number>(() => {
    return standings[0]?.i ?? 0;
  });

  const totalMatches = fixtures.length;
  const playedMatches = Object.keys(results).length;
  const isSingle = format === 'single';

  const getHeadToHeadResults = (playerA: number, playerB: number) => {
    const relevantFixtures = fixtures
      .filter((f) => (f.a === playerA && f.b === playerB) || (f.a === playerB && f.b === playerA))
      .sort((a, b) => a.rd - b.rd);

    return relevantFixtures.map((f) => {
      const res = results[f.id];
      if (!res) return { played: false, round: f.rd, win: false, score: '—', pts: 0 };

      const isAFirst = f.a === playerA;
      let win = false;
      let score = '—';
      let pts = 0;

      if (isAFirst) {
        if (res === 'a20') { win = true; score = '2–0'; pts = 3; }
        else if (res === 'a21') { win = true; score = '2–1'; pts = 2; }
        else if (res === 'b20') { win = false; score = '0–2'; pts = 0; }
        else if (res === 'b21') { win = false; score = '1–2'; pts = 0; }
      } else {
        if (res === 'b20') { win = true; score = '2–0'; pts = 3; }
        else if (res === 'b21') { win = true; score = '2–1'; pts = 2; }
        else if (res === 'a20') { win = false; score = '0–2'; pts = 0; }
        else if (res === 'a21') { win = false; score = '1–2'; pts = 0; }
      }

      return { played: true, round: f.rd, win, score, pts };
    });
  };

  const selectedPlayerRow = standings.find((s) => s.i === selectedPlayerIdx) || standings[0];

  return (
    <div className="space-y-6">
      {/* Apple Large Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-[30px] sm:text-[34px] leading-[1.08] tracking-[-0.025em] text-[var(--ink-strong)]">
            Standings
          </h1>
          <p className="text-[14px] text-[var(--text-2)] tabular-nums">
            {playedMatches} of {totalMatches} matches played · {isSingle ? 'Everyone plays once' : 'Everyone plays twice'}
          </p>
        </div>

        {/* View Mode Segmented Control */}
        <div className="inline-flex apple-segment-track text-[13px] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`px-3.5 py-1.5 rounded-[8px] font-medium transition-all inline-flex items-center gap-1.5 whitespace-nowrap ${
              viewMode === 'table'
                ? 'apple-segment-active font-semibold'
                : 'text-[var(--text-2)] hover:text-[var(--ink-strong)]'
            }`}
          >
            <ListOrdered className="w-3.5 h-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-3.5 py-1.5 rounded-[8px] font-medium transition-all inline-flex items-center gap-1.5 whitespace-nowrap ${
              viewMode === 'grid'
                ? 'apple-segment-active font-semibold'
                : 'text-[var(--text-2)] hover:text-[var(--ink-strong)]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Match Grid</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: Leaderboard Table & Mobile Cards */}
      {viewMode === 'table' && (
        <div className="space-y-4">
          {/* Mobile Format Switcher */}
          <div className="sm:hidden flex items-center justify-between">
            <span className="text-[13px] font-medium text-[var(--text-2)]">Layout</span>
            <div className="inline-flex apple-segment-track text-[12px]">
              <button
                type="button"
                onClick={() => setMobileLeaderboardMode('cards')}
                className={`px-3 py-1 rounded-[7px] font-medium transition-all ${
                  mobileLeaderboardMode === 'cards'
                    ? 'apple-segment-active font-semibold'
                    : 'text-[var(--text-2)]'
                }`}
              >
                Cards
              </button>
              <button
                type="button"
                onClick={() => setMobileLeaderboardMode('table')}
                className={`px-3 py-1 rounded-[7px] font-medium transition-all ${
                  mobileLeaderboardMode === 'table'
                    ? 'apple-segment-active font-semibold'
                    : 'text-[var(--text-2)]'
                }`}
              >
                Table
              </button>
            </div>
          </div>

          {/* Mobile Mode: Borderless Leaderboard Cards */}
          {mobileLeaderboardMode === 'cards' && (
            <div className="sm:hidden space-y-2.5">
              {standings.map((row, index) => {
                const isTop4 = index < 4;
                const isLeader = index === 0 && row.p > 0;
                const isCutoff = index === 3;

                return (
                  <React.Fragment key={row.i}>
                    <div
                      className={`apple-card rounded-2xl p-3.5 space-y-3 ${
                        !isTop4 ? 'opacity-75' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center font-semibold text-[12px] shrink-0 tabular-nums ${
                              isLeader
                                ? 'bg-[var(--accent-gold)] text-[var(--accent-gold-contrast)]'
                                : isTop4
                                ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                                : 'bg-[var(--surface2)] text-[var(--text-3)]'
                            }`}
                          >
                            {row.status === 'Q' ? 'Q' : index + 1}
                          </div>

                          <FighterAvatar fighter={row.fighter} name={row.name} size="sm" />

                          <div className="min-w-0 flex-1">
                            <span className="font-semibold text-[15px] text-[var(--ink-strong)] truncate block">
                              {row.name}
                            </span>
                            <span className="text-[12px] text-[var(--text-3)] truncate block">
                              {row.fighter ? row.fighter.name : isTop4 ? 'Playoff zone' : 'Outside top 4'}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-bold text-[20px] text-[var(--ink-strong)] block leading-none tabular-nums">
                            {row.pts}
                          </span>
                          <span className="text-[10px] text-[var(--text-3)] font-medium">pts</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-2 py-2 px-2 rounded-xl bg-[var(--surface2)] text-center tabular-nums">
                        <div>
                          <span className="text-[10px] text-[var(--text-3)] block">Played</span>
                          <span className="text-[13px] font-semibold text-[var(--text)]">{row.p}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[var(--text-3)] block">Won</span>
                          <span className="text-[13px] font-semibold text-[var(--ink-strong)]">{row.w}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[var(--text-3)] block">Lost</span>
                          <span className="text-[13px] font-semibold text-[var(--text-3)]">{row.l}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[var(--text-3)] block">Diff</span>
                          <span className="text-[13px] font-semibold text-[var(--ink-strong)]">
                            {row.diff > 0 ? `+${row.diff}` : row.diff}
                          </span>
                        </div>
                      </div>
                    </div>

                    {isCutoff && standings.length > 4 && (
                      <div className="py-1.5 text-center text-[11px] font-medium text-[var(--text-3)]">
                        Top 4 advance to playoffs
                      </div>
                    )}
                  </React.Fragment>
                );
              })}

              <div className="pt-1 flex items-center justify-center gap-3 text-[12px] text-[var(--text-3)]">
                <span>2–0 win = 3 pts</span>
                <span>·</span>
                <span>2–1 win = 2 pts</span>
                <span>·</span>
                <span>Loss = 0 pts</span>
              </div>
            </div>
          )}

          {/* Desktop Table View & Mobile Full Table View (no split lines) */}
          <div className={`${mobileLeaderboardMode === 'table' ? 'block' : 'hidden sm:block'} apple-card rounded-[20px] overflow-hidden`}>
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse min-w-[360px]">
                <thead>
                  <tr className="text-[12px] font-medium text-[var(--text-3)] select-none bg-[var(--surface2)]/60">
                    <th className="py-3 pl-5 pr-3 text-center w-14">Rank</th>
                    <th className="py-3 px-3">Player</th>
                    <th className="py-3 px-3 text-center" title="Played">P</th>
                    <th className="py-3 px-3 text-center" title="Wins">W</th>
                    <th className="py-3 px-3 text-center" title="Losses">L</th>
                    <th className="py-3 px-3 text-center" title="Round Differential">Diff</th>
                    <th className="py-3 pl-3 pr-5 text-right text-[var(--ink-strong)]">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((row, index) => {
                    const isCutoff = index === 3;
                    const isTop4 = index < 4;
                    const isLeader = index === 0 && row.p > 0;

                    return (
                      <React.Fragment key={row.i}>
                        <tr className={`transition-colors hover:bg-[var(--surface2)]/60 ${index % 2 === 1 ? 'bg-[var(--surface2)]/25' : ''}`}>
                          <td className="py-3.5 pl-5 pr-3 text-center tabular-nums">
                            {row.status === 'Q' ? (
                              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold-ink)] font-semibold text-[12px]" title="Qualified">
                                Q
                              </span>
                            ) : row.status === 'DQ' ? (
                              <span className="text-[12px] font-medium text-[var(--loss-ink)]" title="Eliminated">
                                DQ
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-[13px] font-semibold ${
                                  isLeader
                                    ? 'bg-[var(--accent-gold)] text-[var(--accent-gold-contrast)]'
                                    : isTop4
                                    ? 'text-[var(--ink-strong)]'
                                    : 'text-[var(--text-3)]'
                                }`}
                              >
                                {index + 1}
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-3">
                            <div className="flex items-center gap-3">
                              <FighterAvatar fighter={row.fighter} name={row.name} size="sm" />
                              <div className="min-w-0">
                                <span className="font-semibold text-[15px] text-[var(--ink-strong)] truncate block">
                                  {row.name}
                                </span>
                                {row.fighter && (
                                  <span className="text-[12px] text-[var(--text-3)] truncate block">
                                    {row.fighter.name}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-3 text-center tabular-nums text-[14px] text-[var(--text-2)]">
                            {row.p}
                          </td>
                          <td className="py-3.5 px-3 text-center tabular-nums text-[14px] font-semibold text-[var(--ink-strong)]">
                            {row.w}
                          </td>
                          <td className="py-3.5 px-3 text-center tabular-nums text-[14px] text-[var(--text-3)]">
                            {row.l}
                          </td>
                          <td className="py-3.5 px-3 text-center tabular-nums text-[14px]">
                            <span
                              className={
                                row.diff > 0
                                  ? 'text-[var(--ink-strong)] font-semibold'
                                  : 'text-[var(--text-3)]'
                              }
                            >
                              {row.diff > 0 ? `+${row.diff}` : row.diff}
                            </span>
                          </td>
                          <td className="py-3.5 pl-3 pr-5 text-right font-bold text-[17px] tabular-nums text-[var(--ink-strong)]">
                            {row.pts}
                          </td>
                        </tr>

                        {isCutoff && standings.length > 4 && (
                          <tr className="bg-[var(--surface2)]/70">
                            <td colSpan={7} className="px-5 py-2 text-center text-[11px] font-medium text-[var(--text-2)]">
                              Top 4 advance to double-elimination playoffs
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3 bg-[var(--surface2)]/40 text-[12px] text-[var(--text-3)] flex flex-wrap items-center justify-between gap-2">
              <span>Top 4 qualify for playoffs</span>
              <span>Win 2–0 = 3 pts · Win 2–1 = 2 pts · Loss = 0 pts</span>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: Match Grid / Head-to-Head */}
      {viewMode === 'grid' && (
        <div className="space-y-4">
          {/* Mobile Format Switcher */}
          <div className="sm:hidden flex items-center justify-between">
            <span className="text-[13px] font-medium text-[var(--text-2)]">View</span>
            <div className="inline-flex apple-segment-track text-[12px]">
              <button
                type="button"
                onClick={() => setMobileGridMode('cards')}
                className={`px-3 py-1 rounded-[7px] font-medium transition-all ${
                  mobileGridMode === 'cards' ? 'apple-segment-active font-semibold' : 'text-[var(--text-2)]'
                }`}
              >
                H2H
              </button>
              <button
                type="button"
                onClick={() => setMobileGridMode('compact')}
                className={`px-3 py-1 rounded-[7px] font-medium transition-all ${
                  mobileGridMode === 'compact' ? 'apple-segment-active font-semibold' : 'text-[var(--text-2)]'
                }`}
              >
                Fit
              </button>
              <button
                type="button"
                onClick={() => setMobileGridMode('full')}
                className={`px-3 py-1 rounded-[7px] font-medium transition-all ${
                  mobileGridMode === 'full' ? 'apple-segment-active font-semibold' : 'text-[var(--text-2)]'
                }`}
              >
                Full
              </button>
            </div>
          </div>

          {/* Mobile Mode A: Head-to-Head Cards */}
          {mobileGridMode === 'cards' && (
            <div className="sm:hidden space-y-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                {standings.map((p, idx) => {
                  const isSelected = p.i === selectedPlayerIdx;
                  return (
                    <button
                      key={p.i}
                      type="button"
                      onClick={() => setSelectedPlayerIdx(p.i)}
                      className={`px-3.5 py-2 rounded-full text-[13px] font-medium shrink-0 transition-all flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                          : 'bg-[var(--surface)] text-[var(--text-2)] shadow-[var(--shadow-card)]'
                      }`}
                    >
                      <span className="opacity-70 tabular-nums">{idx + 1}.</span>
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>

              {selectedPlayerRow && (
                <div className="apple-card rounded-2xl p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FighterAvatar fighter={selectedPlayerRow.fighter} name={selectedPlayerRow.name} size="md" />
                    <div>
                      <span className="text-[15px] font-semibold text-[var(--ink-strong)] block">
                        {selectedPlayerRow.name}
                      </span>
                      {selectedPlayerRow.fighter && (
                        <span className="text-[12px] text-[var(--text-3)] block">
                          {selectedPlayerRow.fighter.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="text-[17px] font-bold text-[var(--ink-strong)] block">
                      {selectedPlayerRow.pts} pts
                    </span>
                    <span className="text-[12px] text-[var(--text-3)] block">
                      {selectedPlayerRow.w}W – {selectedPlayerRow.l}L
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {standings
                  .filter((rival) => rival.i !== selectedPlayerIdx)
                  .map((rival) => {
                    const h2h = getHeadToHeadResults(selectedPlayerIdx, rival.i);
                    const leg1 = h2h[0];
                    const leg2 = h2h[1];
                    const totalPtsAgainstRival = (leg1?.pts || 0) + (isSingle ? 0 : (leg2?.pts || 0));

                    return (
                      <div key={rival.i} className="apple-card rounded-2xl p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FighterAvatar fighter={rival.fighter} name={rival.name} size="sm" />
                            <div className="min-w-0">
                              <span className="text-[14px] font-semibold text-[var(--ink-strong)] truncate block">
                                vs {rival.name}
                              </span>
                              {rival.fighter && (
                                <span className="text-[12px] text-[var(--text-3)] truncate block">
                                  {rival.fighter.name}
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-[13px] font-semibold text-[var(--ink-strong)] tabular-nums">
                            +{totalPtsAgainstRival} pts
                          </span>
                        </div>

                        <div className={`grid ${isSingle ? 'grid-cols-1' : 'grid-cols-2'} gap-2`}>
                          <div className="px-3 py-2 rounded-xl bg-[var(--surface2)] flex items-center justify-between text-[12px]">
                            <span className="text-[var(--text-3)]">{isSingle ? 'Match' : 'Leg 1'}</span>
                            {leg1 && leg1.played ? (
                              <span
                                className={`tabular-nums ${
                                  leg1.win ? 'font-bold text-[var(--ink-strong)]' : 'font-medium text-[var(--text-3)]'
                                }`}
                              >
                                {leg1.win ? 'Won' : 'Lost'} {leg1.score}
                              </span>
                            ) : (
                              <span className="text-[var(--text-3)]">Pending</span>
                            )}
                          </div>

                          {!isSingle && (
                            <div className="px-3 py-2 rounded-xl bg-[var(--surface2)] flex items-center justify-between text-[12px]">
                              <span className="text-[var(--text-3)]">Leg 2</span>
                              {leg2 && leg2.played ? (
                                <span
                                  className={`tabular-nums ${
                                    leg2.win ? 'font-bold text-[var(--ink-strong)]' : 'font-medium text-[var(--text-3)]'
                                  }`}
                                >
                                  {leg2.win ? 'Won' : 'Lost'} {leg2.score}
                                </span>
                              ) : (
                                <span className="text-[var(--text-3)]">Pending</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Mobile Mode B: Compact Matrix (no split lines) */}
          {mobileGridMode === 'compact' && (
            <div className="sm:hidden apple-card rounded-2xl overflow-hidden">
              <table className="w-full text-center text-[11px] table-fixed border-collapse tabular-nums">
                <thead>
                  <tr className="bg-[var(--surface2)]/70 text-[10px] text-[var(--text-3)] font-medium">
                    <th className="py-2 px-1.5 text-left w-14">Player</th>
                    {standings.map((col, idx) => (
                      <th key={col.i} className="py-2 px-0.5 text-center">
                        {idx + 1}
                      </th>
                    ))}
                    <th className="py-2 px-1.5 w-9 text-right text-[var(--ink-strong)]">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((row, rowIdx) => (
                    <tr key={row.i} className={rowIdx % 2 === 1 ? 'bg-[var(--surface2)]/25' : ''}>
                      <td className="py-2 px-1.5 text-left truncate font-semibold text-[var(--ink-strong)]">
                        <span className="text-[9px] text-[var(--text-3)] mr-0.5">{rowIdx + 1}.</span>
                        {row.name.slice(0, 4)}
                      </td>

                      {standings.map((col) => {
                        if (row.i === col.i) {
                          return (
                            <td key={col.i} className="p-0.5 text-[var(--text-3)] opacity-40">
                              —
                            </td>
                          );
                        }

                        const h2h = getHeadToHeadResults(row.i, col.i);
                        const m1 = h2h[0];
                        const m2 = h2h[1];

                        return (
                          <td key={col.i} className="p-0.5 text-[9px] leading-tight">
                            <div className="flex flex-col items-center justify-center gap-0.5">
                              {m1?.played ? (
                                <span
                                  className={`w-full py-0.5 rounded-[4px] font-semibold ${
                                    m1.win
                                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                                      : 'bg-[var(--surface2)] text-[var(--text-3)]'
                                  }`}
                                >
                                  {m1.score.replace('–', '')}
                                </span>
                              ) : (
                                <span className="text-[var(--text-3)] opacity-40">·</span>
                              )}
                              {!isSingle && (
                                m2?.played ? (
                                  <span
                                    className={`w-full py-0.5 rounded-[4px] font-semibold ${
                                      m2.win
                                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                                        : 'bg-[var(--surface2)] text-[var(--text-3)]'
                                    }`}
                                  >
                                    {m2.score.replace('–', '')}
                                  </span>
                                ) : (
                                  <span className="text-[var(--text-3)] opacity-40">·</span>
                                )
                              )}
                            </div>
                          </td>
                        );
                      })}

                      <td className="py-2 px-1.5 font-bold text-right text-[var(--ink-strong)]">
                        {row.pts}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Desktop Full Cross-Grid Table (borderless monochrome) */}
          <div className={`${mobileGridMode === 'full' ? 'block' : 'hidden sm:block'} apple-card rounded-[20px] overflow-hidden`}>
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-center text-[12px] border-collapse tabular-nums">
                <thead>
                  <tr className="bg-[var(--surface2)]/60 text-[var(--text-3)] select-none text-[12px]">
                    <th className="py-3 px-4 text-left font-medium sticky left-0 bg-[var(--surface2)] z-20 min-w-[155px]">
                      Player
                    </th>
                    {standings.map((colPlayer, idx) => (
                      <th
                        key={colPlayer.i}
                        className="py-3 px-2 font-medium min-w-[74px]"
                        title={colPlayer.name}
                      >
                        <div className="truncate max-w-[70px] mx-auto text-[var(--ink-strong)]">
                          {idx + 1}. {colPlayer.name.split(' ')[0]}
                        </div>
                      </th>
                    ))}
                    <th className="py-3 px-3 font-medium min-w-[56px]">W–L</th>
                    <th className="py-3 px-4 font-semibold text-[var(--ink-strong)] min-w-[56px]">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((rowPlayer, rowIdx) => (
                    <tr
                      key={rowPlayer.i}
                      className={`hover:bg-[var(--surface2)]/50 transition-colors ${rowIdx % 2 === 1 ? 'bg-[var(--surface2)]/25' : ''}`}
                    >
                      <td className="py-2.5 px-4 text-left sticky left-0 bg-[var(--surface)] z-10">
                        <div className="flex items-center gap-2.5">
                          <span className="text-[11px] font-medium text-[var(--text-3)] w-4 text-center shrink-0">
                            {rowIdx + 1}
                          </span>
                          <FighterAvatar fighter={rowPlayer.fighter} name={rowPlayer.name} size="xs" />
                          <span className="font-semibold text-[13px] truncate max-w-[96px] text-[var(--ink-strong)]">
                            {rowPlayer.name}
                          </span>
                        </div>
                      </td>

                      {standings.map((colPlayer) => {
                        if (rowPlayer.i === colPlayer.i) {
                          return (
                            <td
                              key={colPlayer.i}
                              className="p-1.5 text-[var(--text-3)] opacity-40 select-none"
                            >
                              —
                            </td>
                          );
                        }

                        const h2h = getHeadToHeadResults(rowPlayer.i, colPlayer.i);
                        const m1 = h2h[0];
                        const m2 = h2h[1];

                        return (
                          <td key={colPlayer.i} className="p-1.5">
                            <div className="flex flex-col gap-1 justify-center items-center min-h-[38px]">
                              {m1?.played ? (
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                    m1.win
                                      ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                                      : 'bg-[var(--surface2)] text-[var(--text-3)]'
                                  }`}
                                >
                                  {m1.score}
                                </span>
                              ) : (
                                <span className="text-[var(--text-3)] opacity-40 text-[11px]">—</span>
                              )}

                              {!isSingle && (
                                m2?.played ? (
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                      m2.win
                                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                                        : 'bg-[var(--surface2)] text-[var(--text-3)]'
                                    }`}
                                  >
                                    {m2.score}
                                  </span>
                                ) : (
                                  <span className="text-[var(--text-3)] opacity-40 text-[11px]">—</span>
                                )
                              )}
                            </div>
                          </td>
                        );
                      })}

                      <td className="py-2.5 px-3 text-[12px] text-[var(--text-2)]">
                        {rowPlayer.w}–{rowPlayer.l}
                      </td>

                      <td className="py-2.5 px-4 font-bold text-[14px] text-[var(--ink-strong)]">
                        {rowPlayer.pts}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-3 bg-[var(--surface2)]/40 text-[12px] text-[var(--text-3)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-[var(--accent)] text-[var(--accent-contrast)] text-[10px] font-semibold">Win</span>
                  <span>Victory</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-[var(--surface2)] text-[var(--text-3)] text-[10px] font-semibold">Loss</span>
                  <span>Defeat</span>
                </span>
              </div>
              <span>{isSingle ? '1 match per matchup' : 'Top row: Leg 1 · Bottom row: Leg 2'}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
