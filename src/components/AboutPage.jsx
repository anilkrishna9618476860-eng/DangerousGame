import React from 'react';

export default function AboutPage({ onStartGame }) {
  return (
    <section className="min-h-screen w-full pt-28 pb-16 px-4 sm:px-8 flex flex-col items-center justify-center relative z-10 animate-page-in">
      <div className="max-w-4xl w-full mx-auto glass-panel-strong rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden">
        {/* Ambient corner glow */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-pink-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-fuchsia-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Animated ACM PRESENTS Logo Section */}
        <div className="flex flex-col items-center justify-center mb-8 animate-float-slow">
          <div className="flex items-center gap-4 px-6 py-3 rounded-2xl bg-pink-500/15 border border-pink-400/50 shadow-[0_0_35px_rgba(255,42,133,0.35)] mb-4 animate-pulse-glow">
            <span className="w-5 h-5 rounded-full border-[3px] border-pink-400 inline-block" />
            <span className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[18px] border-b-pink-400 inline-block" />
            <span className="w-5 h-5 border-[3px] border-pink-400 inline-block" />
          </div>
          <span className="font-display font-extrabold tracking-[0.35em] text-sm sm:text-base text-pink-300 neon-text-pink">
            ACM-W PRESENTS
          </span>
        </div>

        {/* Heading */}
        <h1 className="font-display font-black text-3xl sm:text-5xl md:text-6xl tracking-wider text-white neon-text-pink mb-6">
          ABOUT ACM-W
        </h1>

        {/* Description */}
        <p className="text-white/85 text-base sm:text-xl leading-relaxed max-w-2xl mx-auto mb-10 font-light">
          ACM-W PRESENTS an immersive Glass Bridge Challenge inspired by the thrilling survival game experience. Test your courage, challenge your instincts and prove that you can make it across.
        </p>

        {/* Stats / Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <div className="glass-panel rounded-2xl p-4">
            <div className="font-display font-black text-2xl text-pink-400">8 ROWS</div>
            <div className="font-tech tracking-widest text-xs text-white/65 uppercase mt-1">
              Tempered vs Fragile
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <div className="font-display font-black text-2xl text-pink-400">50 / 50</div>
            <div className="font-tech tracking-widest text-xs text-white/65 uppercase mt-1">
              Pure Instinct
            </div>
          </div>
          <div className="glass-panel rounded-2xl p-4">
            <div className="font-display font-black text-2xl text-pink-400">3D REALTIME</div>
            <div className="font-tech tracking-widest text-xs text-white/65 uppercase mt-1">
              WebGL Experience
            </div>
          </div>
        </div>

        <button
          onClick={onStartGame}
          className="neon-btn px-10 py-4 rounded-2xl font-display font-bold tracking-[0.2em] text-white text-sm sm:text-base cursor-pointer"
        >
          START GAME
        </button>
      </div>
    </section>
  );
}
