import {
  BarChart3,
  BookOpen,
  Compass,
  Play,
  RotateCcw,
  Settings,
} from 'lucide-react';
import React, { useEffect } from 'react';
import { DIFFICULTY_LABELS } from '../engine/difficulty';
import type { SavedGameState } from '../storage/persistence';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  savedState: SavedGameState;
  onStartNewGame: () => void;
  onResumeGame: () => void;
  onOpenCampaign: () => void;
  onOpenHowToPlay: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  savedState,
  onStartNewGame,
  onResumeGame,
  onOpenCampaign,
  onOpenHowToPlay,
  onOpenStats,
  onOpenSettings,
}) => {
  const { activeRun, stats, campaign } = savedState;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT') return;
        e.preventDefault();
        if (activeRun) onResumeGame();
        else onStartNewGame();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeRun, onResumeGame, onStartNewGame]);

  const resumeVisited = activeRun ? activeRun.path.length : 0;
  const resumeTotal = activeRun ? activeRun.level.metrics.accessibleCount : 0;

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-[#F7F8FC] px-4 py-8 sm:px-6">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left / Top Hero Presentation & Interactive Preview Grid */}
        <section className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
          <div className="flex items-center gap-4">
            <BrandLogo size={64} />
            <div className="text-left">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
                KOANDA
              </h1>
              <p className="text-sm font-bold tracking-wide text-[#0755CC]">
                Ultimate Puzzle
              </p>
            </div>
          </div>

          <p className="mt-5 max-w-md text-base leading-relaxed text-[#4B5563]">
            Reliez tous les points numérotés dans l’ordre en traçant un chemin continu qui remplit
            l’intégralité du plateau. Chaque grille est générée et vérifiée mathématiquement hors
            ligne.
          </p>

          {/* Clean unboxed typographic stats summary */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-medium text-[#525866] lg:justify-start">
            <span className="tabular-nums">
              <strong className="font-bold text-[#111111]">{stats.totalCompleted}</strong>{' '}
              {stats.totalCompleted <= 1 ? 'niveau réussi' : 'niveaux réussis'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              <strong className="font-bold text-[#111111]">{stats.totalScore}</strong> pts
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              <strong className="font-bold text-[#111111]">
                {campaign.completedStageIds.length}
              </strong>{' '}
              {campaign.completedStageIds.length <= 1 ? 'étape validée' : 'étapes validées'}
            </span>
          </div>

          {/* Interactive-style decorative example puzzle board matching the reference look */}
          <div
            className="mt-7 hidden w-full max-w-[320px] rounded-2xl border border-[#E6E8ED] bg-white p-4 shadow-sm lg:block"
            aria-hidden="true"
          >
            <svg viewBox="0 0 240 240" className="h-auto w-full">
              {/* 4x4 grid */}
              {[0, 1, 2, 3].map((r) =>
                [0, 1, 2, 3].map((c) => {
                  const isBlocked = r === 1 && c === 3;
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={12 + c * 56}
                      y={12 + r * 56}
                      width={48}
                      height={48}
                      rx={10}
                      fill={isBlocked ? '#CBD2E0' : '#EBF6FE'}
                      stroke={isBlocked ? '#B8C1D1' : '#D5E9FA'}
                      strokeWidth="1.5"
                    />
                  );
                })
              )}
              <path
                d="M204 36 H36 V92 H148 V148 H204 V204 H92 V148 H36 V204"
                fill="none"
                stroke="#078FE0"
                strokeWidth="18"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {[
                { x: 204, y: 36, n: '1' },
                { x: 92, y: 92, n: '2' },
                { x: 204, y: 148, n: '3' },
                { x: 36, y: 204, n: '4' },
              ].map((pt) => (
                <g key={pt.n}>
                  <circle cx={pt.x} cy={pt.y} r="15" fill="#111111" stroke="#FFFFFF" strokeWidth="2.5" />
                  <text
                    x={pt.x}
                    y={pt.y + 5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="13"
                    fontWeight="800"
                  >
                    {pt.n}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </section>

        {/* Right / Bottom Primary Actions Card */}
        <section className="mx-auto w-full max-w-md rounded-2xl border border-[#E6E8ED] bg-white p-6 shadow-sm lg:col-span-6">
          <div className="flex flex-col gap-3">
            {activeRun && (
              <button
                type="button"
                onClick={onResumeGame}
                className="flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl bg-[#0755CC] px-5 py-3 text-left text-white shadow-sm transition-colors hover:bg-[#0645A8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0755CC]"
              >
                <span className="flex items-center gap-3">
                  <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex flex-col">
                    <span className="text-base font-bold leading-tight">Reprendre la partie</span>
                    <span className="text-xs font-medium text-white/85 tabular-nums">
                      {DIFFICULTY_LABELS[activeRun.level.difficulty]} · {resumeVisited}/
                      {resumeTotal} cases
                    </span>
                  </span>
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-white/90">
                  Continuer
                </span>
              </button>
            )}

            <button
              type="button"
              data-start="true"
              onClick={onStartNewGame}
              className={`flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#078FE0] ${
                activeRun
                  ? 'bg-[#078FE0] text-white hover:bg-[#0755CC]'
                  : 'bg-[#078FE0] text-white shadow-sm hover:bg-[#0755CC]'
              }`}
            >
              <Play className="h-5 w-5 fill-current" aria-hidden="true" />
              <span className="whitespace-nowrap">
                {activeRun ? 'Nouvelle partie' : 'Jouer'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCampaign}
              className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] px-5 py-3 text-sm font-bold text-[#111111] transition-colors hover:bg-[#F0F3F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#078FE0]"
            >
              <span className="flex items-center gap-2.5">
                <Compass className="h-5 w-5 text-[#078FE0]" aria-hidden="true" />
                <span className="whitespace-nowrap">Mode Campagne</span>
              </span>
              <span className="text-xs font-semibold text-[#525866] tabular-nums">
                5 mondes · {campaign.unlockedStageIds.length}{' '}
                {campaign.unlockedStageIds.length <= 1 ? 'débloquée' : 'débloquées'}
              </span>
            </button>

            <div className="mt-1 grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={onOpenHowToPlay}
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border border-[#E6E8ED] bg-white px-2 py-2.5 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#F7F8FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#078FE0]"
              >
                <BookOpen className="h-4 w-4 text-[#078FE0]" aria-hidden="true" />
                <span className="whitespace-nowrap">Règles</span>
              </button>

              <button
                type="button"
                onClick={onOpenStats}
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border border-[#E6E8ED] bg-white px-2 py-2.5 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#F7F8FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#078FE0]"
              >
                <BarChart3 className="h-4 w-4 text-[#078FE0]" aria-hidden="true" />
                <span className="whitespace-nowrap">Statistiques</span>
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border border-[#E6E8ED] bg-white px-2 py-2.5 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#F7F8FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#078FE0]"
              >
                <Settings className="h-4 w-4 text-[#078FE0]" aria-hidden="true" />
                <span className="whitespace-nowrap">Paramètres</span>
              </button>
            </div>

            <div className="mt-1 flex justify-center">
              <PWAInstallButton />
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-[#64748B]">
            Entrée ou Espace pour démarrer · Fonctionne 100% hors ligne
          </p>
        </section>
      </div>
    </main>
  );
};
