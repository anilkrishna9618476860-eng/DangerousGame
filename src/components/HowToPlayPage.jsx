import React from 'react';
import { ShieldCheck, Sparkles, Skull, Trophy, MousePointerClick, ArrowRight } from 'lucide-react';

const RULES = [
  {
    step: '01',
    title: 'CROSS THE GLASS BRIDGE',
    description: 'Players must cross the suspended 3D glass bridge from the starting platform to the far side.',
    icon: Sparkles,
  },
  {
    step: '02',
    title: 'TWO PANELS PER ROW',
    description: 'Each row ahead of you contains two glowing glass panels — Left and Right.',
    icon: MousePointerClick,
  },
  {
    step: '03',
    title: 'ONE SAFE, ONE FRAGILE',
    description: 'One panel is tempered and safe to stand on. The other is fragile and will shatter on impact.',
    icon: ShieldCheck,
  },
  {
    step: '04',
    title: 'CHOOSE WISELY',
    description: 'Select the correct glass panel by clicking it directly in 3D or using the on-screen controls.',
    icon: ArrowRight,
  },
  {
    step: '05',
    title: 'WRONG STEP = ELIMINATION',
    description: 'Choosing the fragile panel shatters the glass beneath you, resulting in immediate elimination.',
    icon: Skull,
  },
  {
    step: '06',
    title: 'REACH THE OTHER SIDE',
    description: 'Survive all 8 rows to reach the finish platform and claim victory in the Glass Bridge Challenge.',
    icon: Trophy,
  },
];

export default function HowToPlayPage({ onStartGame }) {
  return (
    <section className="min-h-screen w-full pt-28 pb-16 px-4 sm:px-8 flex flex-col items-center justify-center relative z-10 animate-page-in">
      <div className="max-w-6xl w-full mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel text-pink-300 font-tech tracking-[0.25em] text-xs sm:text-sm mb-4">
            SURVIVAL PROTOCOL
          </div>
          <h1 className="font-display font-black text-3xl sm:text-5xl md:text-6xl tracking-wider text-white neon-text-pink mb-4">
            HOW TO PLAY
          </h1>
          <p className="text-white/70 max-w-2xl mx-auto text-sm sm:text-base">
            Every step is a 50/50 gamble. Trust your instincts, read the bridge, and make it across alive.
          </p>
        </div>

        {/* Rules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {RULES.map((rule) => {
            const Icon = rule.icon;
            return (
              <div
                key={rule.step}
                className="glass-panel rounded-2xl p-6 relative overflow-hidden group hover:border-pink-400/70 transition-all duration-300 hover:-translate-y-1.5"
              >
                <div className="absolute -right-4 -top-4 font-display font-black text-7xl text-pink-500/10 group-hover:text-pink-500/20 transition-colors select-none">
                  {rule.step}
                </div>

                <div className="w-12 h-12 rounded-xl bg-pink-500/20 border border-pink-400/40 flex items-center justify-center text-pink-300 mb-5 group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,42,133,0.25)]">
                  <Icon className="w-6 h-6" />
                </div>

                <h3 className="font-display font-bold text-lg tracking-wide text-white mb-2">
                  {rule.title}
                </h3>
                <p className="text-white/70 text-sm leading-relaxed">
                  {rule.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="flex justify-center">
          <button
            onClick={onStartGame}
            className="neon-btn px-10 py-4 rounded-2xl font-display font-bold tracking-[0.2em] text-white text-sm sm:text-base cursor-pointer"
          >
            ENTER THE BRIDGE
          </button>
        </div>
      </div>
    </section>
  );
}
