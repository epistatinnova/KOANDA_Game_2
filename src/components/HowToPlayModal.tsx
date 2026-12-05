import { X } from 'lucide-react';
import React from 'react';

export const RulesIllustrations: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {/* Rule 1: Connect in ascending order */}
      <div className="flex items-start gap-3 rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] p-3">
        <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="10" fill="#FFFFFF" stroke="#E6E8ED" />
          <path d="M13 24 H35" stroke="#078FE0" strokeWidth="5" strokeLinecap="round" />
          <circle cx="13" cy="24" r="6" fill="#111111" />
          <text x="13" y="26.5" textAnchor="middle" fill="#FFF" fontSize="7" fontWeight="700">1</text>
          <circle cx="24" cy="24" r="6" fill="#111111" />
          <text x="24" y="26.5" textAnchor="middle" fill="#FFF" fontSize="7" fontWeight="700">2</text>
          <circle cx="35" cy="24" r="6" fill="#111111" />
          <text x="35" y="26.5" textAnchor="middle" fill="#FFF" fontSize="7" fontWeight="700">3</text>
        </svg>
        <div>
          <p className="text-sm font-bold text-[#111111]">Ordre croissant</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#525866]">
            Commencez au point 1 et traversez chaque numéro dans l’ordre jusqu’au dernier.
          </p>
        </div>
      </div>

      {/* Rule 2: Orthogonal moves only */}
      <div className="flex items-start gap-3 rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] p-3">
        <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="10" fill="#FFFFFF" stroke="#E6E8ED" />
          <path d="M13 33 V15 H31" fill="none" stroke="#20B26B" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 31 L33 13" stroke="#E74C3C" strokeWidth="2.5" strokeDasharray="3 3" />
          <circle cx="13" cy="33" r="4" fill="#111111" />
        </svg>
        <div>
          <p className="text-sm font-bold text-[#111111]">Déplacement orthogonal</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#525866]">
            Avancez horizontalement ou verticalement. Les diagonales et sauts sont interdits.
          </p>
        </div>
      </div>

      {/* Rule 3: Fill every accessible cell */}
      <div className="flex items-start gap-3 rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] p-3">
        <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="10" fill="#FFFFFF" stroke="#E6E8ED" />
          <rect x="8" y="8" width="14" height="14" rx="3" fill="#EBF6FE" />
          <rect x="26" y="8" width="14" height="14" rx="3" fill="#EBF6FE" />
          <rect x="8" y="26" width="14" height="14" rx="3" fill="#EBF6FE" />
          <rect x="26" y="26" width="14" height="14" rx="3" fill="#EBF6FE" />
          <path d="M15 15 H33 V33 H15" fill="none" stroke="#078FE0" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div>
          <p className="text-sm font-bold text-[#111111]">Remplir toute la grille</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#525866]">
            Le chemin continu doit passer par toutes les cases accessibles sans exception.
          </p>
        </div>
      </div>

      {/* Rule 4: Never revisit or cross blocked cells */}
      <div className="flex items-start gap-3 rounded-xl border border-[#E6E8ED] bg-[#FAFBFD] p-3">
        <svg width="48" height="48" viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="44" height="44" rx="10" fill="#FFFFFF" stroke="#E6E8ED" />
          <rect x="26" y="10" width="14" height="14" rx="3" fill="#CBD2E0" />
          <path d="M30 14 L36 20 M36 14 L30 20" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <path d="M13 35 V17 H21" fill="none" stroke="#078FE0" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div>
          <p className="text-sm font-bold text-[#111111]">Passage unique</p>
          <p className="mt-0.5 text-xs leading-relaxed text-[#525866]">
            Impossible de repasser sur une case déjà tracée ou de traverser un bloc fermé.
          </p>
        </div>
      </div>
    </div>
  );
};

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="howto-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#E6E8ED] pb-4">
          <h2 id="howto-title" className="text-xl font-extrabold tracking-tight text-[#111111]">
            Comment jouer
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer les règles"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#525866] transition-colors hover:bg-[#F7F8FC] hover:text-[#111111]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#525866]">
          Tracez d’un seul geste un chemin continu qui relie tous les cercles numérotés dans
          l’ordre croissant tout en occupant chaque case disponible du plateau.
        </p>

        <div className="mt-4">
          <RulesIllustrations />
        </div>

        <div className="mt-5 rounded-xl border border-[#E6E8ED] bg-[#F7F8FC] p-3.5 text-xs leading-relaxed text-[#525866]">
          <strong className="font-semibold text-[#111111]">Astuce :</strong> appuyez directement
          sur une case déjà tracée de la ligne pour y ramener le curseur instantanément, ou
          utilisez <span className="font-semibold text-[#111111]">Annuler</span> et{' '}
          <span className="font-semibold text-[#111111]">Indice</span>.
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 min-h-[46px] w-full rounded-xl bg-[#078FE0] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0755CC]"
        >
          C’est compris
        </button>
      </div>
    </div>
  );
};
