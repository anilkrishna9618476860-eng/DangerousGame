import React from 'react';
import { soundEngine } from '../utils/sound';

const STARTING_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScrEP3W9lz4iZNB6H2AWMre3ozWRMXtiMFoY8O4YGeIZu3A8A/viewform';

export default function StartingRegistrationPage({ onEnterGame }) {
  const embeddedUrl = STARTING_FORM_URL.includes('?')
    ? `${STARTING_FORM_URL}&embedded=true`
    : `${STARTING_FORM_URL}?embedded=true`;

  const handleEnterGame = () => {
    soundEngine.playClick();
    onEnterGame?.();
  };

  return (
    <div className="relative w-full min-h-screen bg-[#050208] text-white overflow-x-hidden select-none flex items-center justify-center p-3 sm:p-6 animate-page-in">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(255,42,133,0.18)_0%,rgba(5,2,8,0.92)_75%)] pointer-events-none" />

      <div className="relative w-full max-w-3xl glass-panel-strong rounded-3xl p-4 sm:p-6 flex flex-col items-center gap-5 border-pink-500/40 shadow-[0_0_70px_rgba(255,42,133,0.28)]">
        <div className="w-full rounded-2xl overflow-hidden border border-pink-500/30 bg-white/95 shadow-inner">
          <iframe
            src={embeddedUrl}
            title="Glass Bridge Registration Form"
            className="w-full h-[68vh] sm:h-[72vh] border-0"
            loading="lazy"
          />
        </div>

        <button
          type="button"
          onClick={handleEnterGame}
          className="neon-btn px-10 py-3.5 rounded-2xl font-display font-bold tracking-[0.18em] text-white text-sm sm:text-base cursor-pointer"
        >
          Enter the Game
        </button>
      </div>
    </div>
  );
}
