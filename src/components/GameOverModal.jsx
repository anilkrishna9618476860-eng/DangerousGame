import React from 'react';
import { RotateCcw, Skull, Clock } from 'lucide-react';

export default function GameOverModal({ rowReached, totalRows, reason = 'lives', onTryAgain }) {
  const isTimeout = reason === 'timeout';
  const isExitElimination = reason === 'exit';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-page-in">
      {/* Dramatic red/pink lighting overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,0,55,0.28)_0%,rgba(5,2,8,0.92)_70%)] pointer-events-none" />

      <div className="relative max-w-lg w-full glass-panel-strong rounded-3xl p-8 sm:p-10 text-center border-red-500/60 shadow-[0_0_80px_rgba(255,0,60,0.45)]">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-red-500/20 border border-red-500/50 flex items-center justify-center text-red-400 shadow-[0_0_30px_rgba(255,0,60,0.5)]">
          {isTimeout ? <Clock className="w-9 h-9" /> : <Skull className="w-9 h-9" />}
        </div>

        <h2 className="font-display font-black text-4xl sm:text-5xl tracking-wider text-red-500 neon-text-red mb-3">
          {isTimeout ? "TIME'S UP!" : 'GAME OVER'}
        </h2>

        <p className="font-tech font-semibold tracking-[0.22em] text-base sm:text-lg text-white/80 mb-6">
          {isExitElimination
            ? 'ELIMINATED! You left the game 3 times.'
            : isTimeout
              ? 'GAME OVER — TIME EXPIRED.'
              : 'OUT OF LIVES. BETTER LUCK NEXT TIME.'}
        </p>

        <div className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-tech tracking-widest text-white/60 mb-8">
          {isTimeout || isExitElimination
            ? `REACHED ROW ${rowReached + 1} OF ${totalRows}`
            : `FALLEN AT ROW ${rowReached + 1} OF ${totalRows}`}
        </div>

        <div>
          <button
            onClick={onTryAgain}
            className="neon-btn inline-flex items-center gap-3 px-9 py-4 rounded-2xl font-display font-bold tracking-[0.2em] text-white text-sm sm:text-base cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            TRY AGAIN
          </button>
        </div>
      </div>
    </div>
  );
}
