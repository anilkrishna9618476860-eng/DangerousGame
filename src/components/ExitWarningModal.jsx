import React from 'react';
import { AlertTriangle, ShieldAlert, Play } from 'lucide-react';

export default function ExitWarningModal({ warningLevel, onDismiss }) {
  if (!warningLevel) return null;

  const isFinalWarning = warningLevel >= 2;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-page-in">
      <div
        className={`absolute inset-0 pointer-events-none ${
          isFinalWarning
            ? 'bg-[radial-gradient(circle_at_center,rgba(255,0,60,0.28)_0%,rgba(5,2,8,0.92)_70%)]'
            : 'bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.24)_0%,rgba(5,2,8,0.9)_70%)]'
        }`}
      />

      <div
        className={`relative max-w-lg w-full glass-panel-strong rounded-3xl p-8 sm:p-10 text-center ${
          isFinalWarning
            ? 'border-red-500/70 shadow-[0_0_85px_rgba(255,0,60,0.5)]'
            : 'border-amber-400/70 shadow-[0_0_80px_rgba(245,158,11,0.4)]'
        }`}
      >
        <div
          className={`w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center ${
            isFinalWarning
              ? 'bg-red-500/20 border border-red-500/60 text-red-400 shadow-[0_0_30px_rgba(255,0,60,0.5)]'
              : 'bg-amber-500/20 border border-amber-400/60 text-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.45)]'
          }`}
        >
          {isFinalWarning ? (
            <ShieldAlert className="w-9 h-9" />
          ) : (
            <AlertTriangle className="w-9 h-9" />
          )}
        </div>

        <div
          className={`inline-block px-3.5 py-1 rounded-full text-xs font-tech font-bold tracking-[0.22em] mb-4 border ${
            isFinalWarning
              ? 'bg-red-500/15 border-red-500/50 text-red-300'
              : 'bg-amber-500/15 border-amber-400/50 text-amber-200'
          }`}
        >
          {isFinalWarning ? 'STRIKE 2 OF 2' : 'STRIKE 1 OF 2'}
        </div>

        <h2
          className={`font-display font-black text-2xl sm:text-3xl tracking-wider mb-4 ${
            isFinalWarning ? 'text-red-400 neon-text-red' : 'text-amber-300'
          }`}
        >
          {isFinalWarning
            ? 'FINAL WARNING 2/2 – One more exit and you will be eliminated!'
            : "WARNING 1/2 – Don't leave the game! Stay focused."}
        </h2>

        <p className="font-tech font-medium tracking-[0.14em] text-sm sm:text-base text-white/75 mb-8">
          {isFinalWarning
            ? 'Leaving the game screen one more time will shatter the glass and end your run immediately.'
            : 'Gameplay is paused. Return to the bridge and stay on this screen to survive.'}
        </p>

        <button
          onClick={onDismiss}
          className="neon-btn inline-flex items-center gap-3 px-9 py-4 rounded-2xl font-display font-bold tracking-[0.2em] text-white text-sm sm:text-base cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          RETURN TO GAME
        </button>
      </div>
    </div>
  );
}
