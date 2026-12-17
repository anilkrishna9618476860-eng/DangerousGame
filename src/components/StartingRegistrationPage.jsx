import React, { useEffect, useRef } from 'react';

const STARTING_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLScrEP3W9lz4iZNB6H2AWMre3ozWRMXtiMFoY8O4YGeIZu3A8A/viewform';

export default function StartingRegistrationPage({ onEnterGame }) {
  const loadCountRef = useRef(0);
  const hasEnteredRef = useRef(false);
  const entryTimerRef = useRef(null);

  const embeddedUrl = STARTING_FORM_URL.includes('?')
    ? `${STARTING_FORM_URL}&embedded=true`
    : `${STARTING_FORM_URL}?embedded=true`;

  useEffect(() => {
    return () => {
      if (entryTimerRef.current) {
        clearTimeout(entryTimerRef.current);
      }
    };
  }, []);

  const handleIframeLoad = () => {
    loadCountRef.current += 1;
    // Load #1 is the initial Google Form; Load #2+ is the post-submit confirmation page.
    if (loadCountRef.current >= 2 && !hasEnteredRef.current) {
      hasEnteredRef.current = true;
      entryTimerRef.current = setTimeout(() => {
        onEnterGame?.();
      }, 300);
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-[#050208] text-white overflow-x-hidden select-none flex items-center justify-center p-3 sm:p-6 animate-page-in">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(255,42,133,0.18)_0%,rgba(5,2,8,0.92)_75%)] pointer-events-none" />

      <div className="relative w-full max-w-3xl glass-panel-strong rounded-3xl p-4 sm:p-6 border-pink-500/40 shadow-[0_0_70px_rgba(255,42,133,0.28)]">
        <div className="w-full rounded-2xl overflow-hidden border border-pink-500/30 bg-white/95 shadow-inner">
          <iframe
            src={embeddedUrl}
            title="Glass Bridge Registration Form"
            onLoad={handleIframeLoad}
            className="w-full h-[82vh] sm:h-[85vh] border-0"
          />
        </div>
      </div>
    </div>
  );
}
