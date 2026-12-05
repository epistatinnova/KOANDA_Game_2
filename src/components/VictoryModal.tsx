import { ArrowRight, Award, CheckCircle2, Home, RotateCcw } from 'lucide-react';
import React from 'react';
import { getStageById } from '../engine/campaign';
import { DIFFICULTY_LABELS } from '../engine/difficulty';
import { ACHIEVEMENTS } from '../engine/scoring';
import type { Difficulty, ScoreBreakdown } from '../engine/types';
import { formatTimeMMSS } from './GameView';

interface VictoryModalProps {
  open: boolean;
  levelNumber: number;
  difficulty: Difficulty;
  elapsedSeconds: number;
  movesCount: number;
  hintsUsed: number;
  bestTimeSeconds: number | null;
  isPersonalBest: boolean;
  scoreBreakdown: ScoreBreakdown;
  newlyUnlockedAchievements: string[];
  newlyCompletedStageId: string | null;
  newlyUnlockedStageId: string | null;
  onNextLevel: () => void;
  onReplay: () => void;
  onReturnHome: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  open,
  levelNumber,
  difficulty,
  elapsedSeconds,
  movesCount,
  hintsUsed,
  bestTimeSeconds,
  isPersonalBest,
  scoreBreakdown,
  newlyUnlockedAchievements,
  newlyCompletedStageId,
  newlyUnlockedStageId,
  onNextLevel,
  onReplay,
  onReturnHome,
}) => {
  if (!open) return null;

  const completedStage = newlyCompletedStageId ? getStageById(newlyCompletedStageId) : null;
  const unlockedStage = newlyUnlockedStageId ? getStageById(newlyUnlockedStageId) : null;
  const achObjects = ACHIEVEMENTS.filter((a) => newlyUnlockedAchievements.includes(a.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
    >
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#20B26B]/12 text-[#20B26B]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 id="victory-title" className="mt-3 text-2xl font-extrabold text-[#111111]">
            Niveau terminé
          </h2>
          <p className="mt-1 text-xs font-semibold tracking-wide text-[#525866]">
            Niveau {levelNumber} · {DIFFICULTY_LABELS[difficulty]}
            {isPersonalBest ? ' · Nouveau record' : ''}
          </p>
        </div>

        {/* Score Hero */}
        <div className="mt-5 rounded-2xl border border-[#E6E8ED] bg-[#F7F8FC] p-4 text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#525866]">
            Score obtenu
          </div>
          <div className="font-mono-tabular mt-1 text-3xl font-extrabold text-[#0755CC]">
            +{scoreBreakdown.finalScore}
          </div>
          <div className="mt-1 text-xs text-[#525866] tabular-nums">
            {hintsUsed > 0 ? '(' : ''}Base {scoreBreakdown.baseScore} + Temps{' '}
            {scoreBreakdown.timeBonus} + Précision {scoreBreakdown.efficiencyBonus}
            {hintsUsed > 0 && `) × ${Math.round(scoreBreakdown.hintMultiplier * 100)}%`}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
          <div className="rounded-xl border border-[#E6E8ED] p-3">
            <div className="text-xs font-medium text-[#525866]">Temps de résolution</div>
            <div className="font-mono-tabular mt-0.5 text-lg font-bold text-[#111111]">
              {formatTimeMMSS(elapsedSeconds)}
            </div>
          </div>
          <div className="rounded-xl border border-[#E6E8ED] p-3">
            <div className="text-xs font-medium text-[#525866]">Meilleur temps</div>
            <div className="font-mono-tabular mt-0.5 text-lg font-bold text-[#111111]">
              {bestTimeSeconds !== null ? formatTimeMMSS(bestTimeSeconds) : formatTimeMMSS(elapsedSeconds)}
            </div>
          </div>
          <div className="rounded-xl border border-[#E6E8ED] p-3">
            <div className="text-xs font-medium text-[#525866]">Déplacements</div>
            <div className="font-mono-tabular mt-0.5 text-lg font-bold text-[#111111]">
              {movesCount}
            </div>
          </div>
          <div className="rounded-xl border border-[#E6E8ED] p-3">
            <div className="text-xs font-medium text-[#525866]">Indices utilisés</div>
            <div className="font-mono-tabular mt-0.5 text-lg font-bold text-[#111111]">
              {hintsUsed}
            </div>
          </div>
        </div>

        {/* Campaign / Achievements Unlocked */}
        {(completedStage || achObjects.length > 0) && (
          <div className="mt-4 space-y-2 rounded-xl border border-[#20B26B]/30 bg-[#EBF9F2] p-3.5 text-left">
            {completedStage && (
              <div className="flex items-start gap-2.5">
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#20B26B]" aria-hidden="true" />
                <div className="text-xs text-[#111111]">
                  <p className="font-bold">
                    Étape terminée : {completedStage.title} ({completedStage.rewardTitle})
                  </p>
                  {unlockedStage && (
                    <p className="mt-0.5 text-[#374151]">
                      Nouvelle étape débloquée : {unlockedStage.title}
                    </p>
                  )}
                </div>
              </div>
            )}
            {achObjects.map((a) => (
              <div key={a.id} className="flex items-start gap-2.5">
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#0755CC]" aria-hidden="true" />
                <div className="text-xs text-[#111111]">
                  <span className="font-bold">Récompense : {a.title}</span> — {a.description}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Primary Actions */}
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onNextLevel}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#078FE0] px-5 py-3 text-base font-bold text-white shadow-sm transition-colors hover:bg-[#0755CC]"
          >
            <span className="whitespace-nowrap">Niveau suivant</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#E6E8ED] bg-white px-4 py-2.5 text-sm font-bold text-[#111111] transition-colors hover:bg-[#F7F8FC]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Rejouer</span>
            </button>
            <button
              type="button"
              onClick={onReturnHome}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#E6E8ED] bg-white px-4 py-2.5 text-sm font-bold text-[#111111] transition-colors hover:bg-[#F7F8FC]"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span className="whitespace-nowrap">Accueil</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
