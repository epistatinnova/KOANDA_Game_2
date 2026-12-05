import { Download, Smartphone } from 'lucide-react';
import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#078FE0]/30 bg-white px-4 py-2 text-sm font-semibold text-[#0755CC] transition-colors hover:bg-[#EBF6FE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#078FE0]"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">Installer l’application</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#E6E8ED] bg-white px-4 py-2 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F7F8FC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#078FE0]"
        >
          <Smartphone className="h-4 w-4 shrink-0 text-[#078FE0]" aria-hidden="true" />
          <span className="whitespace-nowrap">Installer sur iOS</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
              <h3 id="ios-install-title" className="text-lg font-bold text-[#111111]">
                Installer sur iPhone / iPad
              </h3>
              <ol className="mt-3 space-y-2 text-sm text-[#4B5563]">
                <li>1. Appuyez sur le bouton Partager de Safari.</li>
                <li>2. Faites défiler et choisissez Sur l’écran d’accueil.</li>
                <li>3. Confirmez pour jouer hors ligne à tout moment.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-xl bg-[#078FE0] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0755CC]"
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
