import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ROSTER } from '../data/roster';
import { Fighter } from '../types';
import { Search, X, Check } from 'lucide-react';

interface CharacterPickerModalProps {
  isOpen: boolean;
  playerName: string;
  playerIndex: number;
  currentFighterId: string | null;
  onSelect: (fighterId: string | null) => void;
  onClose: () => void;
}

export const CharacterPickerModal: React.FC<CharacterPickerModalProps> = ({
  isOpen,
  playerName,
  currentFighterId,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredFighters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ROSTER;
    return ROSTER.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q) ||
        f.style.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="flex flex-col w-full max-w-lg max-h-[86vh] sm:max-h-[80vh] rounded-t-[24px] sm:rounded-[22px] bg-[var(--surface)] shadow-[var(--shadow-lg)] overflow-hidden pb-safe sm:pb-0">
        {/* Mobile Grabber Handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-9 h-[5px] rounded-full bg-[var(--text-3)]/35" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2 shrink-0">
          <div className="min-w-0 pr-3">
            <h3 className="text-[18px] font-semibold text-[var(--ink-strong)] truncate">
              Choose Fighter
            </h3>
            <p className="text-[12px] text-[var(--text-3)] truncate">
              For {playerName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--surface2)] flex items-center justify-center text-[var(--text-2)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface3)] transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Field */}
        <div className="px-5 py-2.5 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-3)]" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filteredFighters.length > 0) {
                  onSelect(filteredFighters[0].id);
                  onClose();
                }
              }}
              placeholder="Search fighters"
              className="w-full pl-9 pr-9 py-2.5 text-[14px] rounded-xl bg-[var(--surface2)] text-[var(--ink-strong)] placeholder-[var(--text-3)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 transition-all"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--text-3)] hover:text-[var(--ink-strong)]"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Fighter Grid */}
        <div className="px-5 py-3 overflow-y-auto flex-1 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {!query && (
            <button
              type="button"
              onClick={() => {
                onSelect(null);
                onClose();
              }}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all active:scale-[0.97] min-h-[44px] ${
                currentFighterId === null
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                  : 'bg-[var(--surface2)] text-[var(--text-2)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface3)]'
              }`}
            >
              <span className="text-[13px] truncate">No fighter</span>
              {currentFighterId === null && <Check className="w-3.5 h-3.5 shrink-0" />}
            </button>
          )}

          {filteredFighters.map((f: Fighter) => {
            const isSelected = currentFighterId === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  onSelect(f.id);
                  onClose();
                }}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all active:scale-[0.97] min-h-[44px] ${
                  isSelected
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                    : 'bg-[var(--surface2)] hover:bg-[var(--surface3)] text-[var(--ink-strong)]'
                }`}
              >
                <span className="text-[13px] font-medium truncate leading-tight">
                  {f.name}
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0 ml-1" />}
              </button>
            );
          })}

          {filteredFighters.length === 0 && (
            <div className="col-span-full py-10 text-center text-[13px] text-[var(--text-3)]">
              No fighters found for "{query}".
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-[var(--surface2)]/40 flex items-center justify-between text-[12px] text-[var(--text-3)] shrink-0 tabular-nums">
          <span>{filteredFighters.length} fighters</span>
          <button
            type="button"
            onClick={onClose}
            className="text-[14px] font-semibold text-[var(--ink-strong)] hover:opacity-75 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
