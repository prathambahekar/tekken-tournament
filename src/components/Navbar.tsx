import React from 'react';
import { ActiveTab } from '../types';
import { BookOpen, History, Moon, Sun } from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  isDark,
  onToggleTheme,
}) => {
  const tabs: { id: ActiveTab; label: string }[] = [
    { id: 'players', label: 'Roster' },
    { id: 'table', label: 'Standings' },
    { id: 'matches', label: 'Matches' },
    { id: 'knockout', label: 'Playoffs' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full apple-glass select-none pt-safe">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('players')}
          className="font-display font-bold text-[19px] sm:text-[20px] tracking-[-0.02em] text-[var(--ink-strong)] whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
        >
          Tekken <span className="text-[var(--accent)]">7</span>
        </button>

        {/* Zone 2: Centered Segmented Tab Control (Desktop) */}
        <nav
          aria-label="Tournament Navigation"
          className="hidden md:inline-flex items-center apple-segment-track shrink-0"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-4 py-1.5 text-[13px] font-medium rounded-[8px] transition-all duration-150 whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'apple-segment-active font-semibold'
                    : 'text-[var(--text-2)] hover:text-[var(--ink-strong)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Minimal Toolbar Actions */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onTabChange('rules')}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 ${
              activeTab === 'rules'
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--text-2)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface2)]'
            }`}
            title="How it works"
            aria-label="How it works"
            aria-current={activeTab === 'rules' ? 'page' : undefined}
          >
            <BookOpen className="w-[18px] h-[18px]" strokeWidth={activeTab === 'rules' ? 2.25 : 1.8} />
          </button>
          <button
            type="button"
            onClick={() => onTabChange('history')}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-95 ${
              activeTab === 'history'
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'text-[var(--text-2)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface2)]'
            }`}
            title="History"
            aria-label="Tournament history"
            aria-current={activeTab === 'history' ? 'page' : undefined}
          >
            <History className="w-[18px] h-[18px]" strokeWidth={activeTab === 'history' ? 2.25 : 1.8} />
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--text-2)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface2)] transition-all active:scale-95"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle appearance"
          >
            {isDark ? (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.8} />
            ) : (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.8} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
