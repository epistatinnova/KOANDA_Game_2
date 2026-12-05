import { BookOpen, Home, Play, RotateCcw } from 'lucide-react';
import React from 'react';
import { DIFFICULTY_LABELS } from '../engine/difficulty';
import type { Difficulty } from '../engine/types';
import { formatTimeMMSS } from './GameView';

interface PauseModalProps {
  open: boolean;
  difficulty: Difficulty;
  elapsedSeconds: number;
  visitedCount: number;
  totalCount: number;
  onResume: () => void;
  onRestart: () => void;
  onOpenHowToPlay: () => void;
  onReturnHome: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  open,
  difficulty,
  elapsedSeconds,
  visitedCount,
  totalCount,
  onResume,
  onRestart,
  onOpenHowToPlay,
  onReturnHome,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <div className="text-center">
          <h2 id="pause-title" className="text-2xl font-extrabold text-[#111111]">
            Partie en pause
          </h2>
          <p className="mt-1 text-xs font-semibold text-[#525866] tabular-nums">
            {DIFFICULTY_LABELS[difficulty]} · {formatTimeMMSS(elapsedSeconds)} · {visitedCount}/
            {totalCount} cases
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#078FE0] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0755CC]"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>Reprendre</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#E6E8ED] bg-white px-5 py-2.5 text-sm font-bold text-[#111111] transition-colors hover:bg-[#F7F8FC]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Recommencer le niveau</span>
          </button>

          <button
            type="button"
            onClick={onOpenHowToPlay}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#E6E8ED] bg-white px-5 py-2.5 text-sm font-bold text-[#111111] transition-colors hover:bg-[#F7F8FC]"
          >
            <BookOpen className="h-4 w-4 text-[#078FE0]" aria-hidden="true" />
            <span>Comment jouer</span>
          </button>

          <button
            type="button"
            onClick={onReturnHome}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#E6E8ED] bg-white px-5 py-2.5 text-sm font-semibold text-[#525866] transition-colors hover:bg-[#F7F8FC] hover:text-[#111111]"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Menu principal</span>
          </button>
        </div>
      </div>
    </div>
  );
};
