import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../utils/sound';
import {
  STARTING_FORM_URL,
  initRegistrationSession,
  verifySessionSubmission,
} from '../utils/registrationVerification';

export default function StartingRegistrationPage({
  isCheckingSavedSession = false,
  onVerified,
}) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [deniedPulse, setDeniedPulse] = useState(false);
  const deniedTimerRef = useRef(null);

  const embeddedUrl = STARTING_FORM_URL.includes('?')
    ? `${STARTING_FORM_URL}&embedded=true`
    : `${STARTING_FORM_URL}?embedded=true`;

  useEffect(() => {
    initRegistrationSession();
    return () => {
      if (deniedTimerRef.current) {
        clearTimeout(deniedTimerRef.current);
      }
    };
  }, []);

  const handleEnterGame = async () => {
    if (isVerifying || isCheckingSavedSession) return;
    soundEngine.playClick();
    setIsVerifying(true);

    const result = await verifySessionSubmission();
    setIsVerifying(false);

    if (result.verified && result.session) {
      onVerified?.(result.session);
      return;
    }

    setDeniedPulse(true);
    if (deniedTimerRef.current) {
      clearTimeout(deniedTimerRef.current);
    }
    deniedTimerRef.current = setTimeout(() => setDeniedPulse(false), 700);
  };

  return (
    <div className="relative w-full min-h-screen bg-[#050208] text-white overflow-x-hidden select-none flex items-center justify-center p-3 sm:p-6 animate-page-in">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(255,42,133,0.18)_0%,rgba(5,2,8,0.92)_75%)] pointer-events-none" />

      <div
        className={`relative w-full max-w-3xl glass-panel-strong rounded-3xl p-4 sm:p-6 flex flex-col items-center gap-5 transition-all duration-300 ${
          deniedPulse
            ? 'border-red-500/80 shadow-[0_0_75px_rgba(255,0,60,0.45)]'
            : 'border-pink-500/40 shadow-[0_0_70px_rgba(255,42,133,0.28)]'
        }`}
      >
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
          disabled={isVerifying || isCheckingSavedSession}
          className="neon-btn px-10 py-3.5 rounded-2xl font-display font-bold tracking-[0.18em] text-white text-sm sm:text-base cursor-pointer disabled:opacity-60 disabled:cursor-wait"
        >
          Enter Game
        </button>
      </div>
    </div>
  );
}
