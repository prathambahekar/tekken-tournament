import React, { useState, useEffect } from 'react';
import { TournamentState, TournamentFormat } from '../types';
import { ROSTER_MAP } from '../data/roster';
import { FighterAvatar } from './FighterAvatar';
import {
  Minus,
  Plus,
  Shuffle,
  RotateCcw,
  Download,
  Upload,
  Trash2,
  MoreHorizontal,
  Check,
  ChevronRight,
} from 'lucide-react';

interface PlayersTabProps {
  state: TournamentState;
  format: TournamentFormat;
  onChangeFormat: (format: TournamentFormat) => void;
  onUpdateNames: (newNames: string[]) => void;
  onUpdateChars: (newChars: (string | null)[]) => void;
  onChangePlayerCount: (newCount: number) => void;
  onOpenCharacterPicker: (playerIndex: number) => void;
  onExport: () => void;
  onOpenImportModal: () => void;
  onResetResults: () => void;
}

export const PlayersTab: React.FC<PlayersTabProps> = ({
  state,
  format,
  onChangeFormat,
  onUpdateNames,
  onUpdateChars,
  onChangePlayerCount,
  onOpenCharacterPicker,
  onExport,
  onOpenImportModal,
  onResetResults,
}) => {
  const [localNames, setLocalNames] = useState<string[]>(state.names);
  const [savedIndicator, setSavedIndicator] = useState(false);
  const [showMoreActions, setShowMoreActions] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmShuffleOpen, setConfirmShuffleOpen] = useState(false);

  useEffect(() => {
    setLocalNames(state.names);
  }, [state.names]);

  const handleNameChange = (index: number, val: string) => {
    const updated = [...localNames];
    updated[index] = val;
    setLocalNames(updated);
  };

  const handleSaveNames = () => {
    const sanitized = localNames.map((n, i) => n?.trim() || `Player ${i + 1}`);
    setLocalNames(sanitized);
    onUpdateNames(sanitized);
    setSavedIndicator(true);
    setTimeout(() => setSavedIndicator(false), 2000);
  };

  const handleNameBlur = (index: number) => {
    const sanitized = [...localNames];
    sanitized[index] = sanitized[index]?.trim() || `Player ${index + 1}`;
    setLocalNames(sanitized);
    onUpdateNames(sanitized);
  };

  const executeShuffleSeeds = () => {
    const indices = state.names.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const shuffledNames = indices.map((i) => state.names[i]);
    const shuffledChars = indices.map((i) => state.chars[i]);
    setLocalNames(shuffledNames);
    onUpdateNames(shuffledNames);
    onUpdateChars(shuffledChars);
    setConfirmShuffleOpen(false);
    setShowMoreActions(false);
  };

  const handleResetToDefaultNames = () => {
    const defaultNames = state.names.map((_, i) => `Player ${i + 1}`);
    setLocalNames(defaultNames);
    onUpdateNames(defaultNames);
    setShowMoreActions(false);
  };

  const handleClearAllFighters = () => {
    const cleared = state.names.map(() => null);
    onUpdateChars(cleared);
    setShowMoreActions(false);
  };

  const playedCount = Object.keys(state.res).length;
  const n = state.names.length;

  return (
    <div className="space-y-6">
      {/* Apple Large Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-[30px] sm:text-[34px] leading-[1.08] tracking-[-0.025em] text-[var(--ink-strong)]">
            Players
          </h1>
          <p className="text-[14px] text-[var(--text-2)]">
            {n} players · {format === 'single' ? 'Everyone plays once' : 'Everyone plays twice'}
          </p>
        </div>

        {/* Apple Controls Toolbar: Segmented Format + Stepper + More Menu */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Format Toggle: UISegmentedControl */}
          <div className="inline-flex apple-segment-track text-[13px]">
            <button
              type="button"
              onClick={() => onChangeFormat('single')}
              className={`px-3.5 py-1.5 rounded-[8px] font-medium transition-all duration-150 whitespace-nowrap ${
                format === 'single'
                  ? 'apple-segment-active font-semibold'
                  : 'text-[var(--text-2)] hover:text-[var(--ink-strong)]'
              }`}
              title="Single Round-Robin"
            >
              Once
            </button>
            <button
              type="button"
              onClick={() => onChangeFormat('double')}
              className={`px-3.5 py-1.5 rounded-[8px] font-medium transition-all duration-150 whitespace-nowrap ${
                format === 'double'
                  ? 'apple-segment-active font-semibold'
                  : 'text-[var(--text-2)] hover:text-[var(--ink-strong)]'
              }`}
              title="Double Round-Robin"
            >
              Twice
            </button>
          </div>

          {/* Stepper: UIStepper */}
          <div className="inline-flex items-center h-[34px] rounded-[10px] bg-[var(--segment-track)] p-[2px]">
            <button
              type="button"
              onClick={() => onChangePlayerCount(n - 1)}
              disabled={n <= 4}
              className="w-8 h-full rounded-[8px] flex items-center justify-center text-[var(--ink-strong)] hover:bg-[var(--surface)]/70 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
              aria-label="Decrease player count"
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={2.2} />
            </button>
            <span className="w-9 text-center tabular-nums text-[13px] font-semibold text-[var(--ink-strong)] select-none">
              {n}
            </span>
            <button
              type="button"
              onClick={() => onChangePlayerCount(n + 1)}
              disabled={n >= 16}
              className="w-8 h-full rounded-[8px] flex items-center justify-center text-[var(--ink-strong)] hover:bg-[var(--surface)]/70 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
              aria-label="Increase player count"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
            </button>
          </div>

          {/* Actions Popover Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMoreActions((prev) => !prev)}
              className={`h-[34px] w-[34px] rounded-full flex items-center justify-center transition-all active:scale-95 ${
                showMoreActions
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'bg-[var(--surface)] text-[var(--text-2)] hover:text-[var(--ink-strong)] shadow-[var(--shadow-card)]'
              }`}
              title="More options"
              aria-label="More options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {showMoreActions && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMoreActions(false)}
                />
                <div className="absolute right-0 mt-2 w-56 rounded-2xl apple-glass-elevated py-1.5 z-50 text-[13px] shadow-[var(--shadow-elevated)] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setShowMoreActions(false);
                      setConfirmShuffleOpen(true);
                    }}
                    className="w-full px-4 py-2.5 text-left text-[var(--ink-strong)] hover:bg-[var(--surface2)]/70 flex items-center gap-3 transition-colors"
                  >
                    <Shuffle className="w-4 h-4 text-[var(--text-2)]" />
                    <span>Shuffle Player Order</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetToDefaultNames}
                    className="w-full px-4 py-2.5 text-left text-[var(--ink-strong)] hover:bg-[var(--surface2)]/70 flex items-center gap-3 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4 text-[var(--text-2)]" />
                    <span>Use Default Names</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAllFighters}
                    className="w-full px-4 py-2.5 text-left text-[var(--text-2)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface2)]/70 flex items-center gap-3 transition-colors mt-1"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Clear All Fighters</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Player Roster Grid — Clean Apple Surface Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {state.names.map((_, idx) => {
          const charId = state.chars[idx];
          const fighter = charId ? ROSTER_MAP[charId] || null : null;

          return (
            <div
              key={idx}
              className="apple-card rounded-2xl p-3.5 flex flex-col gap-3 transition-shadow hover:shadow-[0_6px_18px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_6px_20px_rgba(0,0,0,0.42)]"
            >
              {/* Player Label & Name Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor={`player-name-${idx}`}
                  className="text-[11px] font-medium text-[var(--text-3)] block px-0.5 tabular-nums"
                >
                  Player {idx + 1}
                </label>
                <input
                  id={`player-name-${idx}`}
                  type="text"
                  maxLength={20}
                  value={localNames[idx] ?? `Player ${idx + 1}`}
                  onChange={(e) => handleNameChange(idx, e.target.value)}
                  onBlur={() => handleNameBlur(idx)}
                  placeholder={`Player ${idx + 1}`}
                  className="w-full px-3 py-2 text-[14px] font-semibold rounded-xl bg-[var(--surface2)] text-[var(--ink-strong)] placeholder-[var(--text-3)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 transition-all"
                />
              </div>

              {/* Fighter Picker Row */}
              <button
                type="button"
                onClick={() => onOpenCharacterPicker(idx)}
                className="flex items-center justify-between gap-2 px-2.5 py-2 min-h-[48px] rounded-xl bg-[var(--surface2)]/70 hover:bg-[var(--surface2)] text-left transition-all active:scale-[0.98]"
                title="Choose Tekken 7 Fighter"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FighterAvatar
                    fighter={fighter}
                    name={localNames[idx] || `Player ${idx + 1}`}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <span
                      className={`text-[13px] font-semibold truncate block leading-tight ${
                        fighter ? 'text-[var(--ink-strong)]' : 'text-[var(--accent)]'
                      }`}
                    >
                      {fighter ? fighter.name : 'Choose Fighter'}
                    </span>
                    {fighter ? (
                      <span className="text-[11px] text-[var(--text-3)] truncate block mt-0.5">
                        {fighter.style}
                      </span>
                    ) : (
                      <span className="text-[11px] text-[var(--text-3)] block mt-0.5">
                        Tap to assign
                      </span>
                    )}
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--text-3)] shrink-0" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Grouped Actions Footer Bar */}
      <div className="apple-card rounded-2xl p-3.5 sm:px-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSaveNames}
            className="flex-1 sm:flex-none px-5 py-2.5 min-h-[42px] rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] text-[14px] font-semibold hover:opacity-90 active:scale-[0.97] transition-all inline-flex items-center justify-center gap-2"
          >
            {savedIndicator ? (
              <>
                <Check className="w-4 h-4" strokeWidth={2.5} />
                <span>Saved</span>
              </>
            ) : (
              <span>Save Changes</span>
            )}
          </button>
        </div>

        <div className="flex items-center justify-stretch sm:justify-end gap-2">
          <button
            type="button"
            onClick={onExport}
            className="flex-1 sm:flex-none px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--surface2)] text-[var(--ink-strong)] text-[13px] font-medium hover:bg-[var(--surface3)] active:scale-[0.97] transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[var(--text-2)] shrink-0" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={onOpenImportModal}
            className="flex-1 sm:flex-none px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--surface2)] text-[var(--ink-strong)] text-[13px] font-medium hover:bg-[var(--surface3)] active:scale-[0.97] transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Upload className="w-4 h-4 text-[var(--text-2)] shrink-0" />
            <span>Import</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            aria-label="Clear match results"
            title="Clear match results"
            className="flex-1 sm:flex-none px-3.5 py-2 min-h-[40px] rounded-xl bg-[var(--surface2)] text-[var(--text-2)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface3)] text-[13px] font-medium active:scale-[0.97] transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* iOS Alert Dialog: Confirm Reset Results */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmResetOpen(false);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[300px] rounded-[22px] apple-glass-elevated shadow-[var(--shadow-lg)] overflow-hidden text-center p-5 space-y-4">
            <div className="space-y-1.5">
              <h4 className="text-[17px] font-semibold text-[var(--ink-strong)]">
                Clear Match Results?
              </h4>
              <p className="text-[13px] text-[var(--text-2)] leading-snug">
                This removes all {playedCount} recorded scores and playoff brackets. Player names and fighters will stay intact.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="py-2.5 rounded-xl bg-[var(--surface2)] text-[14px] font-medium text-[var(--ink-strong)] hover:bg-[var(--surface3)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetResults();
                  setConfirmResetOpen(false);
                }}
                className="py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] text-[14px] font-semibold hover:opacity-90 transition-opacity"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* iOS Alert Dialog: Confirm Shuffle Order */}
      {confirmShuffleOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/45 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmShuffleOpen(false);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[300px] rounded-[22px] apple-glass-elevated shadow-[var(--shadow-lg)] overflow-hidden text-center p-5 space-y-4">
            <div className="space-y-1.5">
              <h4 className="text-[17px] font-semibold text-[var(--ink-strong)]">
                Shuffle Player Order?
              </h4>
              <p className="text-[13px] text-[var(--text-2)] leading-snug">
                This randomly reorders seeds and updates the match schedule order.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmShuffleOpen(false)}
                className="py-2.5 rounded-xl bg-[var(--surface2)] text-[14px] font-medium text-[var(--ink-strong)] hover:bg-[var(--surface3)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeShuffleSeeds}
                className="py-2.5 rounded-xl bg-[var(--accent)] text-[var(--accent-contrast)] text-[14px] font-semibold hover:opacity-90 transition-opacity"
              >
                Shuffle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
