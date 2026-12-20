import React, { useState } from 'react';
import { MatchFixture, MatchResultValue, TournamentFormat } from '../types';
import { ROSTER_MAP } from '../data/roster';
import { FighterAvatar } from './FighterAvatar';
import { ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface MatchesTabProps {
  names: string[];
  chars: (string | null)[];
  fixtures: MatchFixture[];
  results: Record<string, MatchResultValue>;
  totalRounds: number;
  format?: TournamentFormat;
  onSetResult: (matchId: string, result: MatchResultValue | null) => void;
}

export const MatchesTab: React.FC<MatchesTabProps> = ({
  names,
  chars,
  fixtures,
  results,
  totalRounds,
  format = 'double',
  onSetResult,
}) => {
  const [activeRound, setActiveRound] = useState<number>(1);

  const totalMatches = fixtures.length;
  const playedCount = Object.keys(results).length;

  const roundFixtures = fixtures.filter((f) => f.rd === activeRound);
  const roundScoredCount = roundFixtures.filter((f) => !!results[f.id]).length;
  const isRoundComplete = roundFixtures.length > 0 && roundScoredCount === roundFixtures.length;

  const activeRoundPlayers = new Set<number>();
  roundFixtures.forEach((f) => {
    activeRoundPlayers.add(f.a);
    activeRoundPlayers.add(f.b);
  });
  const restingPlayerIndex = names.findIndex((_, idx) => !activeRoundPlayers.has(idx));
  const restingPlayerName = restingPlayerIndex !== -1 ? names[restingPlayerIndex] : null;

  const handleScoreClick = (matchId: string, value: MatchResultValue) => {
    if (results[matchId] === value) {
      onSetResult(matchId, null);
    } else {
      onSetResult(matchId, value);
    }
  };

  return (
    <div className="space-y-6">
      {/* Apple Large Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-[30px] sm:text-[34px] leading-[1.08] tracking-[-0.025em] text-[var(--ink-strong)]">
            Matches
          </h1>
          <p className="text-[14px] text-[var(--text-2)] tabular-nums">
            {playedCount} of {totalMatches} matches scored · {format === 'single' ? 'Play once' : 'Play twice'}
          </p>
        </div>

        {restingPlayerName && (
          <p className="text-[13px] text-[var(--text-2)]">
            Sitting out Round {activeRound}: <span className="font-semibold text-[var(--ink-strong)]">{restingPlayerName}</span>
          </p>
        )}
      </div>

      {/* Round Picker Strip */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveRound((prev) => Math.max(1, prev - 1))}
          disabled={activeRound <= 1}
          className="w-10 h-10 rounded-full apple-card text-[var(--ink-strong)] hover:bg-[var(--surface2)] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center shrink-0 transition-all active:scale-95"
          title="Previous round"
          aria-label="Previous round"
        >
          <ChevronLeft className="w-[18px] h-[18px]" />
        </button>

        <div className="flex-1 flex items-center gap-2 overflow-x-auto py-1 no-scrollbar scroll-smooth">
          {Array.from({ length: totalRounds }, (_, i) => i + 1).map((r) => {
            const rFixtures = fixtures.filter((f) => f.rd === r);
            const rDone = rFixtures.length > 0 && rFixtures.every((f) => !!results[f.id]);
            const isActive = activeRound === r;

            return (
              <button
                key={r}
                type="button"
                onClick={() => setActiveRound(r)}
                className={`min-h-[38px] px-3.5 rounded-full text-[13px] font-medium shrink-0 transition-all flex items-center justify-center gap-1.5 tabular-nums whitespace-nowrap ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                    : rDone
                    ? 'bg-[var(--accent-soft)] text-[var(--ink-strong)]'
                    : 'apple-card text-[var(--text-2)] hover:text-[var(--ink-strong)]'
                }`}
                title={`Round ${r}${rDone ? ' (Complete)' : ''}`}
              >
                <span>Round {r}</span>
                {rDone && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setActiveRound((prev) => Math.min(totalRounds, prev + 1))}
          disabled={activeRound >= totalRounds}
          className="w-10 h-10 rounded-full apple-card text-[var(--ink-strong)] hover:bg-[var(--surface2)] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center shrink-0 transition-all active:scale-95"
          title="Next round"
          aria-label="Next round"
        >
          <ChevronRight className="w-[18px] h-[18px]" />
        </button>
      </div>

      {/* Round Section Summary */}
      <div className="flex items-center justify-between text-[13px] px-1">
        <span className="font-semibold text-[var(--ink-strong)]">
          Round {activeRound} of {totalRounds}
        </span>
        {isRoundComplete ? (
          <span className="text-[var(--ink-strong)] font-medium inline-flex items-center gap-1">
            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
            All matches scored
          </span>
        ) : (
          <span className="text-[var(--text-3)] tabular-nums">
            {roundScoredCount} of {roundFixtures.length} scored
          </span>
        )}
      </div>

      {/* Match Cards Grid — Borderless Monochrome */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {roundFixtures.map((fixture) => {
          const res = results[fixture.id];
          const winnerSide = res ? res[0] : null;

          const pA = {
            index: fixture.a,
            name: names[fixture.a] || `Player ${fixture.a + 1}`,
            fighter: chars[fixture.a] ? ROSTER_MAP[chars[fixture.a]!] : null,
          };

          const pB = {
            index: fixture.b,
            name: names[fixture.b] || `Player ${fixture.b + 1}`,
            fighter: chars[fixture.b] ? ROSTER_MAP[chars[fixture.b]!] : null,
          };

          return (
            <div
              key={fixture.id}
              className="apple-card rounded-[20px] p-4 space-y-3.5"
            >
              <div className="flex items-center justify-between text-[12px] text-[var(--text-3)]">
                <span>{fixture.leg ? `Leg ${fixture.leg}` : 'Single match'}</span>
                {res && (
                  <span className="text-[var(--ink-strong)] font-medium">
                    Recorded · Tap active score to undo
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-stretch gap-3">
                {/* Player A */}
                <div
                  className={`p-3 rounded-2xl transition-all flex flex-col justify-between gap-3 ${
                    winnerSide === 'a'
                      ? 'bg-[var(--accent-soft)]'
                      : winnerSide === 'b'
                      ? 'bg-[var(--surface2)]/45 opacity-55'
                      : 'bg-[var(--surface2)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FighterAvatar fighter={pA.fighter} name={pA.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <span className="block font-semibold text-[14px] truncate text-[var(--ink-strong)]">
                        {pA.name}
                      </span>
                      {pA.fighter && (
                        <span className="block text-[11px] text-[var(--text-3)] truncate">
                          {pA.fighter.name}
                        </span>
                      )}
                    </div>
                    {winnerSide === 'a' && (
                      <span className="text-[11px] font-semibold text-[var(--ink-strong)] shrink-0">
                        Win
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 tabular-nums">
                    <button
                      type="button"
                      onClick={() => handleScoreClick(fixture.id, 'a20')}
                      className={`min-h-[38px] px-2 rounded-xl text-[13px] font-semibold transition-all active:scale-[0.96] flex items-center justify-center gap-1 ${
                        res === 'a20'
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-sm'
                          : 'bg-[var(--surface)] text-[var(--ink-strong)] hover:bg-[var(--surface3)] shadow-[var(--shadow-card)]'
                      }`}
                      title="Won 2–0 (+3 pts)"
                    >
                      <span>2–0</span>
                      <span className={`text-[10px] font-normal ${res === 'a20' ? 'opacity-75' : 'text-[var(--text-3)]'}`}>
                        +3
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleScoreClick(fixture.id, 'a21')}
                      className={`min-h-[38px] px-2 rounded-xl text-[13px] font-semibold transition-all active:scale-[0.96] flex items-center justify-center gap-1 ${
                        res === 'a21'
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-sm'
                          : 'bg-[var(--surface)] text-[var(--ink-strong)] hover:bg-[var(--surface3)] shadow-[var(--shadow-card)]'
                      }`}
                      title="Won 2–1 (+2 pts)"
                    >
                      <span>2–1</span>
                      <span className={`text-[10px] font-normal ${res === 'a21' ? 'opacity-75' : 'text-[var(--text-3)]'}`}>
                        +2
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-center">
                  <span className="text-[11px] font-semibold text-[var(--text-3)] select-none">
                    vs
                  </span>
                </div>

                {/* Player B */}
                <div
                  className={`p-3 rounded-2xl transition-all flex flex-col justify-between gap-3 ${
                    winnerSide === 'b'
                      ? 'bg-[var(--accent-soft)]'
                      : winnerSide === 'a'
                      ? 'bg-[var(--surface2)]/45 opacity-55'
                      : 'bg-[var(--surface2)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FighterAvatar fighter={pB.fighter} name={pB.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <span className="block font-semibold text-[14px] truncate text-[var(--ink-strong)]">
                        {pB.name}
                      </span>
                      {pB.fighter && (
                        <span className="block text-[11px] text-[var(--text-3)] truncate">
                          {pB.fighter.name}
                        </span>
                      )}
                    </div>
                    {winnerSide === 'b' && (
                      <span className="text-[11px] font-semibold text-[var(--ink-strong)] shrink-0">
                        Win
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 tabular-nums">
                    <button
                      type="button"
                      onClick={() => handleScoreClick(fixture.id, 'b20')}
                      className={`min-h-[38px] px-2 rounded-xl text-[13px] font-semibold transition-all active:scale-[0.96] flex items-center justify-center gap-1 ${
                        res === 'b20'
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-sm'
                          : 'bg-[var(--surface)] text-[var(--ink-strong)] hover:bg-[var(--surface3)] shadow-[var(--shadow-card)]'
                      }`}
                      title="Won 2–0 (+3 pts)"
                    >
                      <span>2–0</span>
                      <span className={`text-[10px] font-normal ${res === 'b20' ? 'opacity-75' : 'text-[var(--text-3)]'}`}>
                        +3
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleScoreClick(fixture.id, 'b21')}
                      className={`min-h-[38px] px-2 rounded-xl text-[13px] font-semibold transition-all active:scale-[0.96] flex items-center justify-center gap-1 ${
                        res === 'b21'
                          ? 'bg-[var(--accent)] text-[var(--accent-contrast)] shadow-sm'
                          : 'bg-[var(--surface)] text-[var(--ink-strong)] hover:bg-[var(--surface3)] shadow-[var(--shadow-card)]'
                      }`}
                      title="Won 2–1 (+2 pts)"
                    >
                      <span>2–1</span>
                      <span className={`text-[10px] font-normal ${res === 'b21' ? 'opacity-75' : 'text-[var(--text-3)]'}`}>
                        +2
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
