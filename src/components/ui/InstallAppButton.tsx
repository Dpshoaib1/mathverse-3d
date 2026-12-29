import React, { useEffect, useState } from 'react';
import { Download, CheckCircle2, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallAppButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone) {
      setInstalled(true);
      return;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) {
    return (
      <div className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-cyan-200 bg-cyan-500/10 border border-cyan-400/20">
        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
        <span>App Installed</span>
      </div>
    );
  }

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') setInstalled(true);
      setDeferredPrompt(null);
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        id="install-app-btn"
        onClick={handleInstall}
        className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-space-950 bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 transition-all shadow-md shadow-sky-500/20"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-space-950/80 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="mv-panel max-w-sm w-full rounded-2xl p-5 space-y-4 border border-cyan-400/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 flex items-center justify-center">
                  <Smartphone className="w-4.5 h-4.5 text-cyan-300" />
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-white">Install MATHVERSE 3D</div>
                  <div className="text-[11px] text-slate-400">Full-screen app with offline support</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
              <div className="rounded-xl bg-space-950/75 border border-slate-700/40 p-3">
                <div className="font-semibold text-cyan-300 mb-1">Android (Chrome / Edge)</div>
                Tap the browser menu <strong className="text-white">⋮</strong> → <strong className="text-white">Add to Home screen</strong> or <strong className="text-white">Install app</strong>.
              </div>
              <div className="rounded-xl bg-space-950/75 border border-slate-700/40 p-3">
                <div className="font-semibold text-violet-300 mb-1">iPhone / iPad (Safari)</div>
                Tap the <strong className="text-white">Share</strong> button → <strong className="text-white">Add to Home Screen</strong> → <strong className="text-white">Add</strong>.
              </div>
              <div className="rounded-xl bg-space-950/75 border border-slate-700/40 p-3">
                <div className="font-semibold text-emerald-300 mb-1">Desktop (Chrome / Edge)</div>
                Click the <strong className="text-white">Install</strong> icon in the address bar.
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
