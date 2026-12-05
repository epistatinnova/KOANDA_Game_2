import {
  ChevronDown,
  ChevronUp,
  Home,
  Lightbulb,
  Pause,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import React, { useState } from 'react';
import { getStageById } from '../engine/campaign';
import { DIFFICULTY_LABELS } from '../engine/difficulty';
import { getHintPenaltyMultiplier } from '../engine/hints';
import type { Coord, LevelData } from '../engine/types';
import { GameBoard } from './GameBoard';
import { RulesIllustrations } from './HowToPlayModal';

export function formatTimeMMSS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

interface GameViewProps {
  level: LevelData;
  levelNumber: number;
  path: Coord[];
  elapsedSeconds: number;
  hintsUsed: number;
  revealedHintCells: Coord[];
  errorCell: Coord | null;
  errorMessage: string | null;
  lastValidatedNum: number | null;
  mode: 'FREE' | 'CAMPAIGN';
  campaignStageId?: string;
  confirmReset: boolean;
  isPaused: boolean;
  onStartAt: (coord: Coord) => boolean;
  onAttemptMove: (coord: Coord) => boolean;
  onRewindToCoord: (coord: Coord) => boolean;
  onUndo: () => void;
  onHint: (tier: 1 | 2 | 3) => void;
  onReset: () => void;
  onPause: () => void;
  onReturnHome: () => void;
}

export const GameView: React.FC<GameViewProps> = ({
  level,
  levelNumber,
  path,
  elapsedSeconds,
  hintsUsed,
  revealedHintCells,
  errorCell,
  errorMessage,
  lastValidatedNum,
  mode,
  campaignStageId,
  confirmReset,
  isPaused,
  onStartAt,
  onAttemptMove,
  onRewindToCoord,
  onUndo,
  onHint,
  onReset,
  onPause,
  onReturnHome,
}) => {
  const [rulesOpen, setRulesOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const stage = campaignStageId ? getStageById(campaignStageId) : undefined;
  const scoreMultiplierPct = Math.round(getHintPenaltyMultiplier(hintsUsed) * 100);
  const nextHintTier: 1 | 2 | 3 = hintsUsed === 0 ? 1 : hintsUsed === 1 ? 2 : 3;

  const handleResetClick = () => {
    if (confirmReset && path.length > 1) {
      setShowResetConfirm(true);
    } else {
      onReset();
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#F7F8FC]">
      {/* Unified Top HUD Bar */}
      <header className="w-full border-b border-[#E6E8ED] bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
          {/* Left: Home + Pause + Timer */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onReturnHome}
              aria-label="Accueil"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#525866] transition-colors hover:bg-[#F7F8FC] hover:text-[#111111]"
            >
              <Home className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label="Mettre en pause"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#525866] transition-colors hover:bg-[#F7F8FC] hover:text-[#111111]"
            >
              <Pause className="h-5 w-5" />
            </button>
            <div
              className="font-mono-tabular pl-1 text-base font-bold tracking-tight text-[#111111] sm:text-lg"
              aria-label="Chronomètre"
              data-testid="timer-display"
            >
              {formatTimeMMSS(elapsedSeconds)}
            </div>
          </div>

          {/* Center: Difficulty + Level/Campaign */}
          <div className="flex min-w-0 flex-col items-center text-center">
            <span
              className="truncate text-xs font-extrabold tracking-wider text-[#111111] sm:text-sm"
              data-testid="difficulty-label"
            >
              {DIFFICULTY_LABELS[level.difficulty]}
            </span>
            <span className="truncate text-[11px] font-medium text-[#525866] tabular-nums">
              {mode === 'CAMPAIGN' && stage
                ? `Étape ${stage.worldId}.${stage.stageNumber} · ${stage.title}`
                : `Niveau ${levelNumber} · ${level.rows}×${level.cols}`}
            </span>
          </div>

          {/* Right: Reset */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={handleResetClick}
              aria-label="Réinitialiser le niveau"
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] px-3 py-2 text-xs font-bold text-[#111111] transition-colors hover:bg-[#F0F3F9] sm:px-3.5 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4 shrink-0 text-[#525866]" aria-hidden="true" />
              <span className="hidden whitespace-nowrap sm:inline">Réinitialiser</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Board Workspace */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-3 py-4 sm:px-6 sm:py-6">
        <GameBoard
          level={level}
          path={path}
          revealedHintCells={revealedHintCells}
          errorCell={errorCell}
          errorMessage={errorMessage}
          lastValidatedNum={lastValidatedNum}
          disabled={isPaused}
          onStartAt={onStartAt}
          onAttemptMove={onAttemptMove}
          onRewindToCoord={onRewindToCoord}
        />

        {/* Bottom Primary Action Dock */}
        <div className="mt-3 flex w-full max-w-md flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onUndo}
              disabled={path.length <= 1}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#E6E8ED] bg-white px-4 py-2.5 text-sm font-bold text-[#111111] shadow-xs transition-colors hover:bg-[#F7F8FC] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Undo2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">Annuler</span>
            </button>

            <button
              type="button"
              onClick={() => onHint(nextHintTier)}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#078FE0] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#0755CC]"
            >
              <Lightbulb className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">
                Indice {hintsUsed > 0 ? `(${nextHintTier})` : ''}
              </span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#525866] tabular-nums">
            <span>
              Indices utilisés : <strong className="text-[#111111]">{hintsUsed}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Coefficient score : <strong className="text-[#111111]">{scoreMultiplierPct}%</strong>
            </span>
          </div>
        </div>

        {/* Collapsible "Comment jouer" section */}
        <section className="mt-5 w-full max-w-xl rounded-2xl border border-[#E6E8ED] bg-white">
          <button
            type="button"
            aria-expanded={rulesOpen}
            onClick={() => setRulesOpen((prev) => !prev)}
            className="flex min-h-[48px] w-full items-center justify-between px-4 py-3 text-left text-sm font-bold text-[#111111] transition-colors hover:bg-[#FAFBFD]"
          >
            <span>Comment jouer</span>
            {rulesOpen ? (
              <ChevronUp className="h-4 w-4 text-[#525866]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#525866]" aria-hidden="true" />
            )}
          </button>
          {rulesOpen && (
            <div className="border-t border-[#E6E8ED] p-4">
              <RulesIllustrations />
            </div>
          )}
        </section>
      </main>

      {/* Inline Reset Confirmation Dialog */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <h3 id="reset-confirm-title" className="text-lg font-bold text-[#111111]">
              Réinitialiser le tracé ?
            </h3>
            <p className="mt-2 text-sm text-[#525866]">
              Votre chemin actuel sur cette grille sera effacé, mais le plateau restera identique.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="min-h-[44px] flex-1 rounded-xl border border-[#E6E8ED] bg-white px-4 py-2 text-sm font-semibold text-[#111111] hover:bg-[#F7F8FC]"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowResetConfirm(false);
                  onReset();
                }}
                className="min-h-[44px] flex-1 rounded-xl bg-[#E74C3C] px-4 py-2 text-sm font-bold text-white hover:bg-[#C0392B]"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
