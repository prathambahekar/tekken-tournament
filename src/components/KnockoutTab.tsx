import React, { useEffect, useState } from 'react';
import { StandingsRow, KnockoutMatchId } from '../types';
import { FighterAvatar } from './FighterAvatar';
import { computeKnockout } from '../utils/tournament';
import confetti from 'canvas-confetti';
import { Trophy, Copy, Check, RotateCcw, GitBranch, List, ArrowDown } from 'lucide-react';

interface KnockoutTabProps {
  standings: StandingsRow[];
  koResults: Record<KnockoutMatchId, number | null>;
  totalMatches: number;
  remainingMatches: number;
  previewMode?: boolean;
  onTogglePreviewMode?: () => void;
  onSelectWinner: (matchId: KnockoutMatchId, playerIndex: number) => void;
  onResetKnockout: () => void;
}

interface MatchPosition {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const KnockoutTab: React.FC<KnockoutTabProps> = ({
  standings,
  koResults,
  onSelectWinner,
  onResetKnockout,
}) => {
  const [viewMode, setViewMode] = useState<'flowchart' | 'cards'>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      return 'cards';
    }
    return 'flowchart';
  });
  const [copied, setCopied] = useState(false);

  const ko = computeKnockout(standings, koResults);

  const grandFinal = ko.f;
  const championIndex = grandFinal.winner;
  const runnerUpIndex = grandFinal.loser;

  const championStandingsRow = championIndex != null ? standings.find((s) => s.i === championIndex) : null;
  const runnerUpStandingsRow = runnerUpIndex != null ? standings.find((s) => s.i === runnerUpIndex) : null;

  useEffect(() => {
    if (championIndex != null) {
      try {
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#e53935', '#f5b82e', '#ffffff', '#3b82f6', '#ff6b63'],
        });
      } catch {
        // safe fallback
      }
    }
  }, [championIndex]);

  const handleCopyRecap = () => {
    if (!championStandingsRow) return;
    const text =
      `🏆 TEKKEN 7 TOURNAMENT RESULTS 🏆\n` +
      `🥇 Champion: ${championStandingsRow.name} (${championStandingsRow.fighter?.name || 'Fighter'})\n` +
      (runnerUpStandingsRow
        ? `🥈 Runner-Up: ${runnerUpStandingsRow.name} (${runnerUpStandingsRow.fighter?.name || 'Fighter'})\n`
        : '') +
      `\nFormat: Double-Elimination Top 4 Playoffs`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getPlayerDetails = (index: number | null) => {
    if (index == null) return null;
    const standing = standings.find((s) => s.i === index);
    if (!standing) return null;
    return {
      index,
      name: standing.name,
      fighter: standing.fighter,
    };
  };

  const hasAnyKnockoutResult = Object.values(koResults).some((val) => val != null);

  // Flowchart canvas geometry
  const CANVAS_W = 1040;
  const CANVAS_H = 430;

  const POSITIONS: Record<KnockoutMatchId, MatchPosition> = {
    m1: { x: 20, y: 30, w: 220, h: 145 },
    m2: { x: 20, y: 240, w: 220, h: 145 },
    w: { x: 280, y: 70, w: 220, h: 145 },
    l: { x: 280, y: 250, w: 220, h: 145 },
    r: { x: 540, y: 200, w: 220, h: 145 },
    f: { x: 800, y: 135, w: 220, h: 155 },
  };

  const getExitPoint = (matchId: KnockoutMatchId, type: 'w' | 'l') => {
    const pos = POSITIONS[matchId];
    return {
      x: pos.x + pos.w,
      y: type === 'w' ? pos.y + 62 : pos.y + 108,
    };
  };

  const getEntryPoint = (matchId: KnockoutMatchId, slotIndex: 0 | 1) => {
    const pos = POSITIONS[matchId];
    return {
      x: pos.x,
      y: slotIndex === 0 ? pos.y + 62 : pos.y + 108,
    };
  };

  const CONNECTOR_LINKS: {
    id: string;
    from: KnockoutMatchId;
    to: KnockoutMatchId;
    targetSlot: 0 | 1;
    type: 'w' | 'l';
    isActive: boolean;
  }[] = [
    { id: 'm1-w', from: 'm1', to: 'w', targetSlot: 0, type: 'w', isActive: ko.m1.winner !== null },
    { id: 'm2-w', from: 'm2', to: 'w', targetSlot: 1, type: 'w', isActive: ko.m2.winner !== null },
    { id: 'm1-l', from: 'm1', to: 'l', targetSlot: 0, type: 'l', isActive: ko.m1.winner !== null },
    { id: 'm2-l', from: 'm2', to: 'l', targetSlot: 1, type: 'l', isActive: ko.m2.winner !== null },
    { id: 'w-f', from: 'w', to: 'f', targetSlot: 0, type: 'w', isActive: ko.w.winner !== null },
    { id: 'w-r', from: 'w', to: 'r', targetSlot: 0, type: 'l', isActive: ko.w.winner !== null },
    { id: 'l-r', from: 'l', to: 'r', targetSlot: 1, type: 'w', isActive: ko.l.winner !== null },
    { id: 'r-f', from: 'r', to: 'f', targetSlot: 1, type: 'w', isActive: ko.r.winner !== null },
  ];

  const renderSlot = (
    matchId: KnockoutMatchId,
    playerIndex: number | null,
    slotIndex: number,
    winner: number | null,
    compact: boolean = false
  ) => {
    const details = getPlayerDetails(playerIndex);
    const isWinner = winner != null && winner === playerIndex;
    const isLoser = winner != null && winner !== playerIndex && playerIndex != null;
    const isClickable = playerIndex != null;

    if (!details) {
      return (
        <div
          className={`flex items-center justify-between px-3 rounded-xl bg-[var(--surface2)]/60 text-[12px] text-[var(--text-3)] select-none ${
            compact ? 'h-[38px]' : 'min-h-[48px]'
          }`}
        >
          <span>To be decided</span>
          <span className="text-[11px] opacity-70">Slot {slotIndex + 1}</span>
        </div>
      );
    }

    return (
      <button
        type="button"
        disabled={!isClickable}
        onClick={() => onSelectWinner(matchId, details.index)}
        className={`w-full flex items-center justify-between px-2.5 rounded-xl text-left transition-all active:scale-[0.98] ${
          compact ? 'h-[38px]' : 'min-h-[48px] py-1.5'
        } ${
          isWinner
            ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold shadow-sm'
            : isLoser
            ? 'opacity-40 bg-[var(--surface2)]/50 text-[var(--text-3)] line-through'
            : 'bg-[var(--surface2)] hover:bg-[var(--surface3)] text-[var(--ink-strong)]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <FighterAvatar
            fighter={details.fighter}
            name={details.name}
            size={compact ? 'xs' : 'sm'}
          />
          <div className="min-w-0">
            <span className="block text-[13px] font-semibold truncate leading-tight">
              {details.name}
            </span>
            {details.fighter && !compact && (
              <span
                className={`block text-[11px] truncate leading-tight mt-0.5 ${
                  isWinner ? 'opacity-75' : 'text-[var(--text-3)]'
                }`}
              >
                {details.fighter.name}
              </span>
            )}
          </div>
        </div>

        {isWinner ? (
          <Check className="w-3.5 h-3.5 shrink-0 ml-1" strokeWidth={2.75} />
        ) : null}
      </button>
    );
  };

  const renderFlowchartCard = (id: KnockoutMatchId) => {
    const match = ko[id];
    const pos = POSITIONS[id];
    const isFinal = id === 'f';

    return (
      <div
        key={id}
        style={{
          position: 'absolute',
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          width: `${pos.w}px`,
          height: `${pos.h}px`,
        }}
        className={`apple-card rounded-2xl p-3 flex flex-col justify-between select-none z-10 ${
          isFinal ? 'shadow-[var(--shadow-elevated)]' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-1.5 text-[11px] font-semibold pb-1.5">
          <span className="truncate text-[var(--ink-strong)] inline-flex items-center gap-1">
            {isFinal && <Trophy className="w-3.5 h-3.5 text-[var(--ink-strong)] shrink-0" />}
            {match.title}
          </span>
        </div>

        <div className="space-y-1.5 flex-1 flex flex-col justify-center">
          {renderSlot(id, match.players[0], 0, match.winner, true)}
          {renderSlot(id, match.players[1], 1, match.winner, true)}
        </div>
      </div>
    );
  };

  const renderListCard = (id: KnockoutMatchId) => {
    const match = ko[id];
    const isFinal = id === 'f';

    return (
      <div
        key={id}
        className={`apple-card rounded-2xl p-4 space-y-3 ${
          isFinal ? 'shadow-[var(--shadow-elevated)]' : ''
        }`}
      >
        <div className="flex items-center justify-between text-[13px] font-semibold">
          <span className="text-[var(--ink-strong)] flex items-center gap-1.5">
            {isFinal && <Trophy className="w-4 h-4 text-[var(--ink-strong)]" />}
            <span>{match.title}</span>
          </span>
          <span className="text-[11px] font-normal text-[var(--text-3)]">
            {isFinal ? 'Championship' : 'Tap winner'}
          </span>
        </div>

        <div className="space-y-2">
          {renderSlot(id, match.players[0], 0, match.winner, false)}
          <div className="flex items-center justify-center">
            <span className="text-[11px] font-medium text-[var(--text-3)]">vs</span>
          </div>
          {renderSlot(id, match.players[1], 1, match.winner, false)}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Apple Large Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-[30px] sm:text-[34px] leading-[1.08] tracking-[-0.025em] text-[var(--ink-strong)]">
            Playoffs
          </h1>
          <p className="text-[14px] text-[var(--text-2)]">
            Double-elimination bracket · Tap a player to advance
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex apple-segment-track text-[13px]">
            <button
              type="button"
              onClick={() => setViewMode('flowchart')}
              className={`px-3.5 py-1.5 rounded-[8px] font-medium transition-all inline-flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'flowchart'
                  ? 'apple-segment-active font-semibold'
                  : 'text-[var(--text-2)] hover:text-[var(--ink-strong)]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Bracket</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3.5 py-1.5 rounded-[8px] font-medium transition-all inline-flex items-center gap-1.5 whitespace-nowrap ${
                viewMode === 'cards'
                  ? 'apple-segment-active font-semibold'
                  : 'text-[var(--text-2)] hover:text-[var(--ink-strong)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          {hasAnyKnockoutResult && (
            <button
              type="button"
              onClick={onResetKnockout}
              className="h-[34px] px-3 rounded-[10px] bg-[var(--surface)] shadow-[var(--shadow-card)] text-[var(--text-2)] hover:text-[var(--ink-strong)] text-[13px] font-medium transition-all inline-flex items-center gap-1.5 active:scale-95 whitespace-nowrap"
              title="Reset bracket results"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Tekken 7 Champion Banner */}
      {championStandingsRow && (
        <div className="rounded-[22px] p-5 bg-gradient-to-br from-[#b91c1c] via-[#991b1b] to-[#1a1410] text-white shadow-[var(--shadow-elevated)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-gold)]/20 text-[var(--accent-gold)] flex items-center justify-center shrink-0">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[12px] font-semibold text-[#ffd059] block">
                  Tournament Champion
                </span>
                <h2 className="text-[22px] sm:text-[24px] font-display font-bold leading-tight">
                  {championStandingsRow.name}
                </h2>
                {championStandingsRow.fighter && (
                  <p className="text-[13px] text-white/80 mt-0.5">
                    {championStandingsRow.fighter.name} · {championStandingsRow.fighter.style}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4">
              {runnerUpStandingsRow && (
                <div className="text-left sm:text-right">
                  <span className="text-[11px] text-white/65 block">Runner-up</span>
                  <span className="text-[14px] font-semibold">
                    {runnerUpStandingsRow.name}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={handleCopyRecap}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-semibold bg-[#f5b82e] text-[#1a1200] hover:bg-[#ffd059] active:scale-[0.97] transition-all shrink-0"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy Summary'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Mode 1: Interactive Bracket */}
      {viewMode === 'flowchart' && (
        <div>
          <div className="lg:hidden space-y-3">
            {[
              { label: 'Opening Semifinals', matches: ['m1', 'm2'] as KnockoutMatchId[] },
              { label: 'Winners & Lower Bracket', matches: ['w', 'l'] as KnockoutMatchId[] },
              { label: 'Lower Final', matches: ['r'] as KnockoutMatchId[] },
              { label: 'Grand Final', matches: ['f'] as KnockoutMatchId[] },
            ].map((stage, stageIndex) => (
              <React.Fragment key={stage.label}>
                <div className="space-y-2.5">
                  <h3 className="text-[13px] font-semibold text-[var(--text-2)] px-1">
                    {stage.label}
                  </h3>
                  <div className="space-y-2.5">
                    {stage.matches.map((id) => renderListCard(id))}
                  </div>
                </div>
                {stageIndex < 3 && (
                  <div className="flex justify-center py-1 text-[var(--text-3)]" aria-hidden="true">
                    <ArrowDown className="w-4 h-4" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="hidden lg:block rounded-[22px] bg-[var(--surface2)]/40 p-4 overflow-x-auto no-scrollbar">
            <div
              className="relative min-w-[1040px] mx-auto select-none"
              style={{ width: `${CANVAS_W}px`, height: `${CANVAS_H}px` }}
            >
              <svg
                className="absolute inset-0 pointer-events-none"
                width={CANVAS_W}
                height={CANVAS_H}
                aria-hidden="true"
              >
                {CONNECTOR_LINKS.map((link) => {
                  const start = getExitPoint(link.from, link.type);
                  const end = getEntryPoint(link.to, link.targetSlot);
                  const midX = (start.x + end.x) / 2;

                  const pathD = `M ${start.x} ${start.y} C ${midX} ${start.y}, ${midX} ${end.y}, ${end.x} ${end.y}`;
                  const strokeColor = link.isActive ? 'var(--accent)' : 'var(--border2)';
                  const strokeWidth = link.isActive ? 2.5 : 1.5;

                  return (
                    <g key={link.id}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                      />
                      <circle cx={start.x} cy={start.y} r={3} fill={strokeColor} />
                      <circle cx={end.x} cy={end.y} r={3} fill={strokeColor} />
                    </g>
                  );
                })}
              </svg>

              {(['m1', 'm2', 'w', 'l', 'r', 'f'] as KnockoutMatchId[]).map((id) =>
                renderFlowchartCard(id)
              )}
            </div>
          </div>
        </div>
      )}

      {/* View Mode 2: Stacked Stages List */}
      {viewMode === 'cards' && (
        <div className="space-y-6">
          <div className="space-y-2.5">
            <h3 className="text-[13px] font-semibold text-[var(--text-2)] px-1">
              Opening Semifinals
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {renderListCard('m1')}
              {renderListCard('m2')}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-[13px] font-semibold text-[var(--text-2)] px-1">
              Winners & Second Chance Bracket
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {renderListCard('w')}
              {renderListCard('l')}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="space-y-2.5">
              <h3 className="text-[13px] font-semibold text-[var(--text-2)] px-1">
                Lower Final
              </h3>
              {renderListCard('r')}
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[13px] font-semibold text-[var(--ink-strong)] px-1">
                Grand Final
              </h3>
              {renderListCard('f')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
