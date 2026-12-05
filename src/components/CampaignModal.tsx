import { CheckCircle2, Lock, Play, X } from 'lucide-react';
import React from 'react';
import { CAMPAIGN_WORLDS } from '../engine/campaign';
import {
  createEmptyStageProgress,
  getObjectiveProgressValue,
  isObjectiveComplete,
  type CampaignSaveState,
} from '../storage/persistence';

interface CampaignModalProps {
  open: boolean;
  campaign: CampaignSaveState;
  onSelectStage: (stageId: string) => void;
  onClose: () => void;
}

export const CampaignModal: React.FC<CampaignModalProps> = ({
  open,
  campaign,
  onSelectStage,
  onClose,
}) => {
  if (!open) return null;

  const unlockedSet = new Set(campaign.unlockedStageIds);
  const completedSet = new Set(campaign.completedStageIds);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="campaign-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E6E8ED] px-6 py-4">
          <div>
            <h2 id="campaign-title" className="text-xl font-extrabold text-[#111111]">
              Campagne — KOANDA Ultimate Puzzle
            </h2>
            <p className="text-xs font-medium text-[#525866] tabular-nums">
              {completedSet.size} / 13 étapes terminées · Difficulté dynamique à chaque partie
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la campagne"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#525866] hover:bg-[#F7F8FC] hover:text-[#111111]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {CAMPAIGN_WORLDS.map((world) => {
            const worldUnlocked = world.stages.some((s) => unlockedSet.has(s.id));
            return (
              <section key={world.id} className="space-y-3">
                <div className="flex items-baseline justify-between gap-2 border-b border-[#E6E8ED] pb-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#111111]">{world.name}</h3>
                    <p className="text-xs text-[#525866]">
                      {world.subtitle} — {world.description}
                    </p>
                  </div>
                  {!worldUnlocked && (
                    <span className="shrink-0 text-xs font-semibold text-[#64748B]">
                      Verrouillé
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {world.stages.map((stage) => {
                    const isUnlocked = unlockedSet.has(stage.id);
                    const isCompleted = completedSet.has(stage.id);
                    const prog =
                      campaign.stageProgress[stage.id] ?? createEmptyStageProgress();

                    return (
                      <div
                        key={stage.id}
                        className={`rounded-xl border p-4 transition-colors ${
                          isCompleted
                            ? 'border-[#20B26B]/35 bg-[#F4FBF7]'
                            : isUnlocked
                              ? 'border-[#E6E8ED] bg-[#FAFBFD]'
                              : 'border-[#E6E8ED] bg-[#F7F8FC] opacity-70'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                              {isCompleted ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#20B26B]" aria-hidden="true" />
                              ) : !isUnlocked ? (
                                <Lock className="h-4 w-4 shrink-0 text-[#64748B]" aria-hidden="true" />
                              ) : null}
                              <span>
                                Étape {stage.worldId}.{stage.stageNumber} — {stage.title}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[#525866]">{stage.description}</p>
                            <p className="mt-1 text-[11px] font-semibold text-[#0755CC]">
                              Récompense : {stage.rewardTitle}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={!isUnlocked}
                            onClick={() => onSelectStage(stage.id)}
                            className={`flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                              isUnlocked
                                ? 'bg-[#078FE0] text-white hover:bg-[#0755CC]'
                                : 'cursor-not-allowed bg-[#E6E8ED] text-[#64748B]'
                            }`}
                          >
                            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            <span className="whitespace-nowrap">
                              {isCompleted ? 'Rejouer l’étape' : isUnlocked ? 'Jouer' : 'Verrouillée'}
                            </span>
                          </button>
                        </div>

                        {/* Objectives list */}
                        <div className="mt-3 space-y-2 border-t border-[#E6E8ED]/80 pt-3">
                          {stage.objectives.map((obj) => {
                            const done = isObjectiveComplete(obj, prog);
                            const { current, target } = getObjectiveProgressValue(obj, prog);
                            const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
                            return (
                              <div key={obj.id} className="space-y-1">
                                <div className="flex items-center justify-between text-xs">
                                  <span
                                    className={
                                      done ? 'font-semibold text-[#20B26B]' : 'text-[#374151]'
                                    }
                                  >
                                    {obj.label}
                                  </span>
                                  <span className="font-mono-tabular font-semibold text-[#525866]">
                                    {current}/{target}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6E8ED]">
                                  <div
                                    className={`h-full transition-all duration-200 ${
                                      done ? 'bg-[#20B26B]' : 'bg-[#078FE0]'
                                    }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
