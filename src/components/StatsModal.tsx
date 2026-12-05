import { Award, X } from 'lucide-react';
import React from 'react';
import { DIFFICULTY_LABELS } from '../engine/difficulty';
import { ACHIEVEMENTS } from '../engine/scoring';
import type { Difficulty } from '../engine/types';
import type { SavedGameState } from '../storage/persistence';
import { formatTimeMMSS } from './GameView';

interface StatsModalProps {
  open: boolean;
  savedState: SavedGameState;
  onClose: () => void;
}

const DIFF_ORDER: Difficulty[] = ['FACILE', 'MOYEN', 'DIFFICILE', 'TRES_DIFFICILE'];

export const StatsModal: React.FC<StatsModalProps> = ({ open, savedState, onClose }) => {
  if (!open) return null;

  const { stats, unlockedAchievements } = savedState;
  const unlockedSet = new Set(unlockedAchievements);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E6E8ED] px-6 py-4">
          <h2 id="stats-title" className="text-xl font-extrabold text-[#111111]">
            Statistiques & Récompenses
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les statistiques"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#525866] hover:bg-[#F7F8FC] hover:text-[#111111]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Global KPI Row */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] p-3.5">
              <div className="text-xs font-medium text-[#525866]">Niveaux réussis</div>
              <div className="font-mono-tabular mt-1 text-2xl font-extrabold text-[#111111]">
                {stats.totalCompleted}
              </div>
            </div>
            <div className="rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] p-3.5">
              <div className="text-xs font-medium text-[#525866]">Score total</div>
              <div className="font-mono-tabular mt-1 text-2xl font-extrabold text-[#0755CC]">
                {stats.totalScore}
              </div>
            </div>
            <div className="rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] p-3.5">
              <div className="text-xs font-medium text-[#525866]">Meilleure série</div>
              <div className="font-mono-tabular mt-1 text-2xl font-extrabold text-[#111111]">
                {stats.bestWinStreak}
              </div>
            </div>
            <div className="rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] p-3.5">
              <div className="text-xs font-medium text-[#525866]">Indices utilisés</div>
              <div className="font-mono-tabular mt-1 text-2xl font-extrabold text-[#111111]">
                {stats.totalHintsUsed}
              </div>
            </div>
          </div>

          {/* Per Difficulty Breakdown */}
          <section>
            <h3 className="text-sm font-bold text-[#111111]">Performances par difficulté</h3>
            <div className="mt-2.5 overflow-x-auto rounded-xl border border-[#E6E8ED]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E6E8ED] bg-[#F7F8FC] text-[#525866]">
                  <tr>
                    <th className="px-3.5 py-2.5 font-semibold">Difficulté</th>
                    <th className="px-3.5 py-2.5 font-semibold">Réussis</th>
                    <th className="px-3.5 py-2.5 font-semibold">Record temps</th>
                    <th className="px-3.5 py-2.5 font-semibold">Temps moyen</th>
                    <th className="px-3.5 py-2.5 font-semibold">Meilleur score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E8ED]">
                  {DIFF_ORDER.map((diff) => {
                    const d = stats.byDifficulty[diff];
                    const avg =
                      d.completed > 0 ? Math.round(d.totalTimeSeconds / d.completed) : null;
                    return (
                      <tr key={diff} className="bg-white">
                        <td className="px-3.5 py-2.5 font-bold text-[#111111]">
                          {DIFFICULTY_LABELS[diff]}
                        </td>
                        <td className="font-mono-tabular px-3.5 py-2.5 text-[#111111]">
                          {d.completed}
                        </td>
                        <td className="font-mono-tabular px-3.5 py-2.5 text-[#111111]">
                          {d.bestTimeSeconds !== null ? formatTimeMMSS(d.bestTimeSeconds) : '—'}
                        </td>
                        <td className="font-mono-tabular px-3.5 py-2.5 text-[#525866]">
                          {avg !== null ? formatTimeMMSS(avg) : '—'}
                        </td>
                        <td className="font-mono-tabular px-3.5 py-2.5 font-semibold text-[#0755CC]">
                          {d.bestScore > 0 ? d.bestScore : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Achievements */}
          <section>
            <h3 className="text-sm font-bold text-[#111111]">
              Récompenses ({unlockedSet.size} / {ACHIEVEMENTS.length})
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = unlockedSet.has(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-start gap-3 rounded-xl border p-3 ${
                      unlocked
                        ? 'border-[#20B26B]/35 bg-[#F4FBF7]'
                        : 'border-[#E6E8ED] bg-[#FAFBFD] opacity-60'
                    }`}
                  >
                    <Award
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        unlocked ? 'text-[#20B26B]' : 'text-[#94A3B8]'
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-bold text-[#111111]">{ach.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#525866]">{ach.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Level History */}
          {stats.levelHistory.length > 0 && (
            <section>
              <h3 className="text-sm font-bold text-[#111111]">Historique récent</h3>
              <div className="mt-2 divide-y divide-[#E6E8ED] rounded-xl border border-[#E6E8ED]">
                {stats.levelHistory.slice(0, 8).map((entry) => (
                  <div
                    key={`${entry.levelNumber}-${entry.completedAt}`}
                    className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-semibold text-[#111111]">
                      Niveau {entry.levelNumber} : {DIFFICULTY_LABELS[entry.difficulty]}
                    </span>
                    <span className="font-mono-tabular text-[#525866]">
                      {formatTimeMMSS(entry.elapsedSeconds)} · +{entry.score} pts
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
