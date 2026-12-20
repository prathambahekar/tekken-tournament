import React from 'react';
import { ActiveTab } from '../types';
import { Users, Trophy, Swords, GitBranch } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  completedMatches: number;
  totalMatches: number;
  hasChampion: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onTabChange,
  completedMatches,
  totalMatches,
  hasChampion,
}) => {
  const tabs: {
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badge?: string;
    badgeTone?: 'win' | 'default';
  }[] = [
    { id: 'players', label: 'Roster', icon: Users },
    { id: 'table', label: 'Standings', icon: Trophy },
    {
      id: 'matches',
      label: 'Matches',
      icon: Swords,
      badge: totalMatches > 0 ? `${completedMatches}/${totalMatches}` : undefined,
      badgeTone: 'default',
    },
    {
      id: 'knockout',
      label: 'Playoffs',
      icon: GitBranch,
      badge: hasChampion ? 'Final' : undefined,
      badgeTone: 'win',
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 apple-glass pb-safe select-none"
    >
      <div className="grid grid-cols-4 h-[54px] items-center px-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center h-full min-h-[44px] transition-all active:scale-95 ${
                isActive
                  ? 'text-[var(--ink-strong)]'
                  : 'text-[var(--text-3)] hover:text-[var(--text)]'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className="w-[21px] h-[21px]" strokeWidth={isActive ? 2.25 : 1.7} />
                {tab.badge && (
                  <span
                    className={`absolute -top-1.5 -right-5 text-[9px] font-semibold tabular-nums px-1.5 py-[1px] rounded-full leading-tight ${
                      tab.badgeTone === 'win'
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : isActive
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'bg-[var(--surface3)] text-[var(--text-2)]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] mt-[3px] leading-none tracking-[-0.01em] whitespace-nowrap ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
