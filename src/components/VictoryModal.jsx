import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Sparkles } from 'lucide-react';

export default function VictoryModal() {
  useEffect(() => {
    const colors = ['#ff2a85', '#ffd700', '#ffffff', '#f472b6', '#38bdf8', '#c084fc'];
    confetti({
      particleCount: 130,
      spread: 95,
      origin: { y: 0.55 },
      colors,
    });

    const t1 = setTimeout(() => {
      confetti({
        particleCount: 85,
        angle: 60,
        spread: 65,
        origin: { x: 0.12, y: 0.65 },
        colors,
      });
      confetti({
        particleCount: 85,
        angle: 120,
        spread: 65,
        origin: { x: 0.88, y: 0.65 },
        colors,
      });
    }, 350);

    const t2 = setTimeout(() => {
      confetti({
        particleCount: 95,
        spread: 110,
        startVelocity: 42,
        origin: { x: 0.5, y: 0.35 },
        colors,
      });
    }, 800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-page-in">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,42,133,0.28)_0%,rgba(255,215,0,0.08)_35%,rgba(5,2,8,0.85)_75%)] pointer-events-none" />

      <div className="relative max-w-lg w-full glass-panel-strong rounded-3xl p-8 sm:p-10 text-center border-pink-400/70 shadow-[0_0_90px_rgba(255,42,133,0.55)]">
        <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-pink-500/25 to-amber-400/20 border border-amber-300/60 flex items-center justify-center text-amber-300 shadow-[0_0_32px_rgba(255,215,0,0.45)] animate-float-slow">
          <Trophy className="w-9 h-9" />
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-300/50 text-xs font-tech font-bold tracking-[0.22em] text-amber-200 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          CONGRATULATIONS, CHAMPION!
        </div>

        <h2 className="font-display font-black text-3xl sm:text-4xl tracking-wider text-white neon-text-pink mb-4">
          YOU SURVIVED THE GLASS BRIDGE!
        </h2>

        <p className="font-tech font-semibold tracking-[0.14em] text-base sm:text-lg text-pink-200 leading-relaxed">
          You saved your life! Every challenge conquered. Every step mattered. You made it to the end!
        </p>
      </div>
    </div>
  );
}
