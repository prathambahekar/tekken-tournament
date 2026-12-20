import React, { useState, useRef } from 'react';
import { TournamentState, MatchResultValue, KnockoutMatchId } from '../types';
import { ROSTER_MAP } from '../data/roster';
import { X, Upload, CheckCircle2, AlertCircle, FileJson } from 'lucide-react';

interface ImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSuccess: (importedState: TournamentState) => void;
}

export const ImportModal: React.FC<ImportModalProps> = ({
  isOpen,
  onClose,
  onImportSuccess,
}) => {
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    names: string[];
    matchesCount: number;
    hasKnockout: boolean;
    state: TournamentState;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const parseAndValidate = (text: string) => {
    setError(null);
    setPreview(null);

    try {
      const start = text.indexOf('{');
      const end = text.lastIndexOf('}');
      if (start === -1 || end === -1 || end <= start) {
        throw new Error('No valid JSON object found in text.');
      }

      const parsed = JSON.parse(text.slice(start, end + 1));

      if (!parsed || !Array.isArray(parsed.names) || parsed.names.length < 4 || parsed.names.length > 16) {
        throw new Error('Tournament must contain between 4 and 16 player names.');
      }

      if (!parsed.res || typeof parsed.res !== 'object') {
        throw new Error('Missing or invalid match results ("res") object.');
      }

      const importedNames: string[] = parsed.names.map((n: unknown, i: number) =>
        String(n || '').trim().slice(0, 20) || `Player ${i + 1}`
      );

      const importedChars: (string | null)[] = importedNames.map((_: string, i: number) => {
        const c = Array.isArray(parsed.chars) ? parsed.chars[i] : null;
        return typeof c === 'string' && ROSTER_MAP[c] ? c : null;
      });

      const maxIndex = importedNames.length - 1;
      const importedRes: Record<string, MatchResultValue> = {};

      Object.keys(parsed.res).forEach((key) => {
        const parts = key.split('-').map(Number);
        if (
          parts.length === 3 &&
          !isNaN(parts[0]) &&
          !isNaN(parts[1]) &&
          parts[0] <= maxIndex &&
          parts[1] <= maxIndex &&
          /^[ab](20|21)$/.test(parsed.res[key])
        ) {
          importedRes[key] = parsed.res[key];
        }
      });

      const importedKo: Record<KnockoutMatchId, number | null> = {
        m1: null,
        m2: null,
        w: null,
        l: null,
        r: null,
        f: null,
      };

      if (parsed.ko && typeof parsed.ko === 'object') {
        (['m1', 'm2', 'w', 'l', 'r', 'f'] as KnockoutMatchId[]).forEach((key) => {
          const v = parsed.ko[key];
          if (typeof v === 'number' && v >= 0 && v < importedNames.length) {
            importedKo[key] = v;
          }
        });
      }

      const readyState: TournamentState = {
        names: importedNames,
        chars: importedChars,
        res: importedRes,
        ko: importedKo,
      };

      const hasKo = Object.values(importedKo).some((v) => v !== null);

      setPreview({
        names: importedNames,
        matchesCount: Object.keys(importedRes).length,
        hasKnockout: hasKo,
        state: readyState,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid tournament file format.';
      setError(msg);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onerror = () => setError('Failed to read the selected file.');
    reader.onload = () => {
      const text = String(reader.result || '');
      setJsonText(text);
      parseAndValidate(text);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onerror = () => setError('Failed to read dropped file.');
    reader.onload = () => {
      const text = String(reader.result || '');
      setJsonText(text);
      parseAndValidate(text);
    };
    reader.readAsText(file);
  };

  const handleLoadAttachmentPreset = async () => {
    try {
      const res = await fetch('/assets/aistudio/tekken-tournament-2026-11-03-fixed_46028ca2.json');
      if (!res.ok) {
        throw new Error('Could not fetch preset file');
      }
      const text = await res.text();
      setJsonText(text);
      parseAndValidate(text);
    } catch {
      const fallback = JSON.stringify({
        app: 'tekken-home',
        version: 1,
        exported: '2026-11-03T17:06:50.221Z',
        names: ['Pius', 'Hrishi', 'Ritu', 'Krish', 'Pratham', 'Parth', 'Sanskar'],
        res: {
          '1-6-1': 'a20', '2-5-1': 'b21', '3-4-1': 'b20', '0-6-1': 'b21', '1-4-1': 'a20',
          '2-3-1': 'b20', '0-5-1': 'a20', '4-6-1': 'a20', '1-2-1': 'a20', '0-4-1': 'a20',
          '3-5-1': 'a20', '2-6-1': 'b20', '0-3-1': 'a21', '2-4-1': 'b20', '1-5-1': 'a21',
          '0-2-1': 'a20', '1-3-1': 'b20', '5-6-1': 'b20', '0-1-1': 'a20', '3-6-1': 'b20',
          '4-5-1': 'a20', '1-6-2': 'a20', '2-5-2': 'b21', '3-4-2': 'b21', '0-6-2': 'a20',
          '1-4-2': 'b20', '2-3-2': 'b21', '0-5-2': 'a20', '4-6-2': 'b21', '1-2-2': 'a21',
          '0-4-2': 'b21', '3-5-2': 'a21', '2-6-2': 'a20', '0-3-2': 'a21', '2-4-2': 'b20',
          '1-5-2': 'a21', '0-2-2': 'a20', '1-3-2': 'a20', '5-6-2': 'a20', '0-1-2': 'b20',
          '3-6-2': 'b20', '4-5-2': 'a21'
        },
        ko: { m1: 0, m2: 6, w: 0, l: 4, r: 6, f: 0 }
      }, null, 2);
      setJsonText(fallback);
      parseAndValidate(fallback);
    }
  };

  const handleConfirmImport = () => {
    if (!preview) return;
    onImportSuccess(preview.state);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="flex flex-col w-full max-w-lg max-h-[88vh] sm:max-h-[84vh] rounded-t-[24px] sm:rounded-[22px] bg-[var(--surface)] shadow-[var(--shadow-lg)] overflow-hidden pb-safe sm:pb-0">
        {/* Mobile Grabber Handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <span className="w-9 h-[5px] rounded-full bg-[var(--text-3)]/35" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2 shrink-0">
          <h3 className="text-[18px] font-semibold text-[var(--ink-strong)]">
            Import Tournament
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--surface2)] flex items-center justify-center text-[var(--text-2)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface3)] transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Example Preset Row */}
          <div className="p-3.5 rounded-2xl bg-[var(--surface2)] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[14px] font-semibold text-[var(--ink-strong)] block">
                Load Example
              </span>
              <span className="text-[12px] text-[var(--text-3)] block truncate">
                Pius, Hrishi, Ritu & more · 42 matches
              </span>
            </div>
            <button
              type="button"
              onClick={handleLoadAttachmentPreset}
              className="px-3.5 py-1.5 rounded-xl bg-[var(--surface)] text-[var(--ink-strong)] text-[13px] font-semibold shadow-[var(--shadow-card)] hover:bg-[var(--surface3)] active:scale-[0.97] transition-all inline-flex items-center gap-1.5 shrink-0"
            >
              <FileJson className="w-3.5 h-3.5" />
              <span>Use Example</span>
            </button>
          </div>

          {/* Drag & Drop File Picker */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="p-6 rounded-2xl bg-[var(--surface2)]/70 hover:bg-[var(--surface2)] cursor-pointer text-center transition-colors space-y-1.5"
          >
            <Upload className="w-5 h-5 mx-auto text-[var(--ink-strong)]" />
            <div className="text-[13px] text-[var(--text-2)]">
              <span className="font-semibold text-[var(--ink-strong)]">Choose a JSON file</span> or drag it here
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Paste JSON Area */}
          <div className="space-y-1.5">
            <label className="block text-[12px] font-medium text-[var(--text-2)] px-0.5">
              Or paste tournament JSON
            </label>
            <textarea
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                if (e.target.value.trim()) {
                  parseAndValidate(e.target.value);
                } else {
                  setPreview(null);
                  setError(null);
                }
              }}
              rows={4}
              placeholder="Paste JSON data here..."
              className="w-full p-3 text-[12px] font-mono rounded-xl bg-[var(--surface2)] text-[var(--ink-strong)] placeholder-[var(--text-3)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/40 transition-all resize-none"
            />
          </div>

          {/* Error Alert */}
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[var(--surface2)] text-[13px] text-[var(--ink-strong)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Valid Preview Card */}
          {preview && (
            <div className="p-4 rounded-2xl bg-[var(--accent-soft)] space-y-2 text-[13px]">
              <div className="flex items-center gap-2 font-semibold text-[var(--ink-strong)]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Ready to import</span>
              </div>
              <div className="space-y-1 text-[var(--text-2)] text-[12px]">
                <div>
                  <span className="font-semibold text-[var(--ink-strong)]">{preview.names.length} players:</span>{' '}
                  {preview.names.join(', ')}
                </div>
                <div>
                  <span className="font-semibold text-[var(--ink-strong)]">Matches:</span>{' '}
                  {preview.matchesCount} recorded results
                </div>
                <div>
                  <span className="font-semibold text-[var(--ink-strong)]">Playoffs:</span>{' '}
                  {preview.hasKnockout ? 'Bracket results included' : 'Not started yet'}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-[var(--surface2)]/40 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-[13px] font-medium bg-[var(--surface2)] hover:bg-[var(--surface3)] text-[var(--ink-strong)] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmImport}
            disabled={!preview}
            className="px-4 py-2 rounded-xl text-[13px] font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-90 disabled:opacity-35 disabled:cursor-not-allowed active:scale-[0.97] transition-all"
          >
            Replace Tournament
          </button>
        </div>
      </div>
    </div>
  );
};
