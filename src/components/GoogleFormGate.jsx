import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ExternalLink, ShieldAlert, Loader2 } from 'lucide-react';

export default function GoogleFormGate({
  badge,
  title,
  subtitle,
  formUrl,
  buttonLabel,
  onConfirm,
  isModal = false,
  requireVerification = false,
  verifyEndpoint = '',
  formOnly = false,
}) {
  const [identifier, setIdentifier] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const loadCountRef = useRef(0);
  const confirmedRef = useRef(false);
  const submitTimerRef = useRef(null);

  const embeddedUrl = formUrl.includes('?')
    ? `${formUrl}&embedded=true`
    : `${formUrl}?embedded=true`;

  useEffect(() => {
    loadCountRef.current = 0;
    confirmedRef.current = false;
    return () => {
      if (submitTimerRef.current) {
        clearTimeout(submitTimerRef.current);
      }
    };
  }, [embeddedUrl]);

  const handleIframeLoad = () => {
    if (!formOnly || confirmedRef.current) {
      return;
    }
    loadCountRef.current += 1;
    if (loadCountRef.current >= 2) {
      confirmedRef.current = true;
      submitTimerRef.current = setTimeout(() => {
        onConfirm();
      }, 600);
    }
  };

  const handleAction = async () => {
    if (!requireVerification) {
      onConfirm();
      return;
    }

    const trimmed = identifier.trim();
    if (!trimmed || !verifyEndpoint) {
      setErrorMessage(
        'Registration not completed! Please fill in and submit all required fields to enter The Glass Bridge Challenge.'
      );
      return;
    }

    setIsVerifying(true);
    setErrorMessage('');

    try {
      const url = `${verifyEndpoint}${verifyEndpoint.includes('?') ? '&' : '?'}email=${encodeURIComponent(trimmed)}`;
      const response = await fetch(url, { method: 'GET' });
      if (!response.ok) {
        throw new Error('Verification request failed');
      }
      const data = await response.json();
      if (data && data.verified === true) {
        onConfirm(trimmed);
      } else {
        setErrorMessage(
          'Registration not completed! Please fill in and submit all required fields to enter The Glass Bridge Challenge.'
        );
      }
    } catch {
      setErrorMessage(
        'Registration not completed! Please fill in and submit all required fields to enter The Glass Bridge Challenge.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const containerClass = isModal
    ? 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-page-in overflow-y-auto'
    : 'relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6 animate-page-in';

  if (formOnly) {
    return (
      <div className={containerClass}>
        <div className="relative w-full max-w-3xl glass-panel-strong rounded-3xl p-3 sm:p-4 border-pink-400/60 shadow-[0_0_70px_rgba(255,42,133,0.35)] my-auto">
          <div className="w-full rounded-2xl overflow-hidden border border-pink-400/30 bg-white/95 shadow-inner">
            <iframe
              src={embeddedUrl}
              title={title}
              onLoad={handleIframeLoad}
              className="w-full h-[82vh] min-h-[480px] max-h-[820px] border-0"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="relative w-full max-w-3xl glass-panel-strong rounded-3xl p-5 sm:p-8 border-pink-400/60 shadow-[0_0_70px_rgba(255,42,133,0.35)] my-auto">
        <div className="text-center mb-5">
          {badge && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pink-500/15 border border-pink-400/40 text-xs font-tech font-bold tracking-[0.22em] text-pink-200 mb-3">
              <CheckCircle2 className="w-3.5 h-3.5 text-pink-400" />
              {badge}
            </div>
          )}

          <h2 className="font-display font-black text-2xl sm:text-3xl tracking-wider text-white neon-text-pink mb-2">
            {title}
          </h2>

          {subtitle && (
            <p className="font-tech font-medium tracking-[0.08em] text-sm sm:text-base text-pink-200/85">
              {subtitle}
            </p>
          )}
        </div>

        <div className="w-full rounded-2xl overflow-hidden border border-pink-400/30 bg-white/95 shadow-inner mb-5">
          <iframe
            src={embeddedUrl}
            title={title}
            className="w-full h-[58vh] min-h-[380px] max-h-[640px] border-0"
            loading="lazy"
          >
            Loading…
          </iframe>
        </div>

        {requireVerification && (
          <div className="mb-4 space-y-2">
            <label
              htmlFor="registration-identifier"
              className="block text-xs font-tech font-bold tracking-[0.15em] text-pink-200 uppercase"
            >
              Registered Email (used in the form above)
            </label>
            <input
              id="registration-identifier"
              type="email"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              placeholder="Enter the email you submitted in the form"
              className="w-full px-4 py-3 rounded-xl bg-black/50 border border-pink-400/40 text-white placeholder-pink-200/40 font-tech text-sm focus:outline-none focus:border-pink-400"
            />
          </div>
        )}

        {errorMessage && (
          <div className="mb-4 flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/15 border border-red-400/50 text-red-200 text-xs sm:text-sm font-tech">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <a
            href={formUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-tech tracking-[0.12em] text-pink-300/80 hover:text-pink-200 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            OPEN FORM IN NEW TAB
          </a>

          <button
            type="button"
            disabled={isVerifying}
            onClick={handleAction}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-pink-600 via-pink-500 to-rose-500 hover:from-pink-500 hover:to-rose-400 disabled:opacity-60 text-white font-display font-bold text-sm sm:text-base tracking-wider shadow-[0_0_25px_rgba(255,42,133,0.5)] hover:shadow-[0_0_35px_rgba(255,42,133,0.75)] transition-all cursor-pointer"
          >
            {isVerifying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>VERIFYING...</span>
              </>
            ) : (
              <>
                <span>{buttonLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
