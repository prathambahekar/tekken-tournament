import React from 'react';
import { TournamentFormat } from '../types';
import { Trophy, ShieldCheck, Flame, Scale, GitBranch } from 'lucide-react';

interface RulesTabProps {
  playerCount: number;
  format?: TournamentFormat;
}

export const RulesTab: React.FC<RulesTabProps> = ({ playerCount, format = 'double' }) => {
  const isSingle = format === 'single';
  const totalMatches = isSingle
    ? (playerCount * (playerCount - 1)) / 2
    : playerCount * (playerCount - 1);
  const totalRounds = isSingle
    ? playerCount + (playerCount % 2) - 1
    : 2 * (playerCount + (playerCount % 2) - 1);

  const rules = [
    {
      title: 'Match Format',
      icon: Flame,
      content: (
        <p className="text-[14px] text-[var(--text-2)] leading-relaxed">
          First to 2 rounds (best of 3) wins the match. Standard 60-second round timer under competitive Tekken 7 tournament rules.
        </p>
      ),
    },
    {
      title: 'Points System',
      icon: Trophy,
      content: (
        <div className="space-y-1.5 text-[14px] tabular-nums">
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--surface2)]">
            <span className="text-[var(--text-2)]">Win 2–0</span>
            <span className="font-semibold text-[var(--ink-strong)]">+3 pts</span>
          </div>
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--surface2)]">
            <span className="text-[var(--text-2)]">Win 2–1</span>
            <span className="font-semibold text-[var(--ink-strong)]">+2 pts</span>
          </div>
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--surface2)]/60">
            <span className="text-[var(--text-3)]">Loss</span>
            <span className="text-[var(--text-3)]">0 pts</span>
          </div>
        </div>
      ),
    },
    {
      title: isSingle ? 'Play Everyone Once' : 'Play Everyone Twice',
      icon: Scale,
      content: (
        <p className="text-[14px] text-[var(--text-2)] leading-relaxed tabular-nums">
          {isSingle
            ? `Every player faces each rival once (${totalMatches} total matches across ${totalRounds} rounds).`
            : `Every player faces each rival twice across Leg 1 and Leg 2 (${totalMatches} total matches across ${totalRounds} rounds).`}
        </p>
      ),
    },
    {
      title: 'Tie-Breakers',
      icon: ShieldCheck,
      content: (
        <ol className="list-decimal list-inside space-y-1.5 text-[14px] text-[var(--text-2)] leading-relaxed">
          <li>Total championship points</li>
          <li>Total match wins</li>
          <li>Round differential (Diff)</li>
          <li>Head-to-head record between tied players</li>
        </ol>
      ),
    },
    {
      title: 'Double-Elimination Playoffs',
      icon: GitBranch,
      content: (
        <p className="text-[14px] text-[var(--text-2)] leading-relaxed">
          The top 4 players advance to playoffs. Opening semifinal losers move to the lower bracket for a second chance to reach the Grand Final.
        </p>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display font-bold text-[30px] sm:text-[34px] leading-[1.08] tracking-[-0.025em] text-[var(--ink-strong)]">
          How It Works
        </h1>
        <p className="text-[14px] text-[var(--text-2)]">
          Rules for matches, points, ties, and playoffs · {isSingle ? 'Play once' : 'Play twice'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rules.map((rule) => {
          const Icon = rule.icon;
          return (
            <div
              key={rule.title}
              className="apple-card rounded-[20px] p-5 space-y-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[var(--surface2)] text-[var(--ink-strong)] flex items-center justify-center shrink-0">
                  <Icon className="w-[18px] h-[18px]" strokeWidth={1.9} />
                </div>
                <h2 className="text-[16px] font-semibold text-[var(--ink-strong)]">
                  {rule.title}
                </h2>
              </div>
              <div>{rule.content}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
