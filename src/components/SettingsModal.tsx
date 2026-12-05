import { Smartphone, Trash2, X } from 'lucide-react';
import React, { useState } from 'react';
import type { DifficultyProfileMode } from '../engine/types';
import type { GameSettings } from '../storage/persistence';

interface SettingsModalProps {
  open: boolean;
  settings: GameSettings;
  onUpdateSettings: (partial: Partial<GameSettings>) => void;
  onClearAllData: () => void;
  onClose: () => void;
}

const DIFFICULTY_MODES: { value: DifficultyProfileMode; label: string; desc: string }[] = [
  {
    value: 'ADAPTIVE',
    label: 'Adaptative (recommandée)',
    desc: 'Ajuste les probabilités (40/30/20/10 au départ) selon vos performances.',
  },
  {
    value: 'BEGINNER',
    label: 'Profil Débutant',
    desc: '50% Facile · 30% Moyen · 15% Difficile · 5% Très difficile',
  },
  {
    value: 'INTERMEDIATE',
    label: 'Profil Intermédiaire',
    desc: '20% Facile · 35% Moyen · 30% Difficile · 15% Très difficile',
  },
  {
    value: 'EXPERT',
    label: 'Profil Expérimenté',
    desc: '10% Facile · 20% Moyen · 35% Difficile · 35% Très difficile',
  },
  { value: 'FACILE', label: 'Toujours Facile', desc: 'Grilles 4×4 ou 5×5 accessibles' },
  { value: 'MOYEN', label: 'Toujours Moyen', desc: 'Grilles 5×5 ou 6×6 intermédiaires' },
  { value: 'DIFFICILE', label: 'Toujours Difficile', desc: 'Grilles 6×6 ou 7×7 complexes' },
  {
    value: 'TRES_DIFFICILE',
    label: 'Toujours Très difficile',
    desc: 'Grilles 7×7 ou 8×8 exigeantes',
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onUpdateSettings,
  onClearAllData,
  onClose,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E6E8ED] px-6 py-4">
          <h2 id="settings-title" className="text-xl font-extrabold text-[#111111]">
            Paramètres
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les paramètres"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#525866] hover:bg-[#F7F8FC] hover:text-[#111111]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Audio & Haptics */}
          <div className="space-y-3">
            <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#E6E8ED] px-4 py-3">
              <div>
                <div className="text-sm font-bold text-[#111111]">Effets sonores</div>
                <div className="text-xs text-[#525866]">Sons doux lors des tracés et victoires</div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                className="h-5 w-5 accent-[#078FE0]"
              />
            </label>

            <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#E6E8ED] px-4 py-3">
              <div>
                <div className="text-sm font-bold text-[#111111]">Vibrations tactiles</div>
                <div className="text-xs text-[#525866]">Retour haptique léger sur mobile Android</div>
              </div>
              <input
                type="checkbox"
                checked={settings.hapticsEnabled}
                onChange={(e) => onUpdateSettings({ hapticsEnabled: e.target.checked })}
                className="h-5 w-5 accent-[#078FE0]"
              />
            </label>

            <label className="flex min-h-[48px] cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#E6E8ED] px-4 py-3">
              <div>
                <div className="text-sm font-bold text-[#111111]">Confirmer avant réinitialisation</div>
                <div className="text-xs text-[#525866]">
                  Demander confirmation si un tracé est déjà commencé
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.confirmReset}
                onChange={(e) => onUpdateSettings({ confirmReset: e.target.checked })}
                className="h-5 w-5 accent-[#078FE0]"
              />
            </label>
          </div>

          {/* Difficulty Distribution */}
          <div>
            <label
              htmlFor="difficulty-mode-select"
              className="block text-sm font-bold text-[#111111]"
            >
              Distribution des difficultés (Mode libre)
            </label>
            <select
              id="difficulty-mode-select"
              value={settings.difficultyMode}
              onChange={(e) =>
                onUpdateSettings({
                  difficultyMode: e.target.value as DifficultyProfileMode,
                })
              }
              className="mt-2 min-h-[46px] w-full rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] px-3.5 py-2 text-sm font-semibold text-[#111111] focus:border-[#078FE0] focus:outline-none"
            >
              {DIFFICULTY_MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-[#525866]">
              {DIFFICULTY_MODES.find((m) => m.value === settings.difficultyMode)?.desc}
            </p>
          </div>

          {/* Offline & Android packaging info */}
          <div className="rounded-xl border border-[#E6E8ED] bg-[#F7F8FC] p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#111111]">
              <Smartphone className="h-4 w-4 text-[#078FE0]" aria-hidden="true" />
              <span>Fonctionnement hors ligne & Android</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#525866]">
              Tous les niveaux sont générés et vérifiés localement sur votre appareil sans
              connexion Internet. Le projet inclut la configuration Capacitor pour compilation APK
              Android (voir ANDROID_BUILD.md).
            </p>
          </div>

          {/* Danger Zone: Reset Progression */}
          <div className="border-t border-[#E6E8ED] pt-4">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#E74C3C]/35 bg-white px-4 py-2.5 text-sm font-bold text-[#E74C3C] transition-colors hover:bg-[#FDECEC]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Effacer toutes les données locales</span>
              </button>
            ) : (
              <div className="space-y-2 rounded-xl border border-[#E74C3C]/40 bg-[#FDECEC] p-3.5">
                <p className="text-xs font-semibold text-[#991B1B]">
                  Confirmer la suppression définitive de vos scores, statistiques et campagne ?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[42px] flex-1 rounded-lg border border-[#E6E8ED] bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmClear(false);
                      onClearAllData();
                    }}
                    className="min-h-[42px] flex-1 rounded-lg bg-[#E74C3C] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Tout effacer
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
