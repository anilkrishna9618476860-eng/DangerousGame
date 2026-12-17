import React, { useState } from 'react';
import {
  ExternalLink,
  ArrowRight,
  Sparkles,
  Lock,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  LOCKED_REGISTRATION_MESSAGE,
  verifyParticipantSubmission,
} from '../utils/registrationVerification';

/**
 * Reusable responsive Google Form gate component.
 * Displays an embedded Google Form and either confirms immediately (winner flow)
 * or strictly verifies an actual backend form submission (participant entry flow).
 */
export default function GoogleFormGate({
  badge,
  title,
  description,
  formUrl,
  buttonText,
  onConfirm,
  requireVerification = false,
  onVerified,
  initialError = '',
}) {
  const [email, setEmail] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    initialError ? LOCKED_REGISTRATION_MESSAGE : ''
  );
  const [statusDetail, setStatusDetail] = useState(initialError || '');

  const embeddedUrl = formUrl.includes('?')
    ? `${formUrl}&embedded=true`
    : `${formUrl}?embedded=true`;

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (isVerifying) return;

    if (onConfirm) {
      onConfirm();
    }

    setIsVerifying(true);
    setStatusMessage('');
    setStatusDetail('');

    const result = await verifyParticipantSubmission({ email, rollNumber });

    setIsVerifying(false);

    if (result.verified && result.session) {
      onVerified?.(result.session);
      return;
    }

    setStatusMessage(result.message || LOCKED_REGISTRATION_MESSAGE);
    setStatusDetail(result.detail || '');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#050208]/95 backdrop-blur-md overflow-y-auto animate-page-in">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,42,133,0.18)_0%,rgba(5,2,8,0.92)_75%)] pointer-events-none" />

      <div className="relative w-full max-w-3xl glass-panel-strong rounded-3xl p-5 sm:p-8 border border-pink-500/40 shadow-[0_0_70px_rgba(255,42,133,0.28)] my-auto flex flex-col gap-4">
        <div className="text-center">
          {badge && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-500/15 border border-pink-400/40 text-xs font-tech font-bold tracking-[0.2em] text-pink-200 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-pink-300" />
              {badge}
            </div>
          )}

          <h1 className="font-display font-black text-2xl sm:text-3xl tracking-wider text-white neon-text-pink">
            {title}
          </h1>

          {description && (
            <p className="mt-2 font-tech text-sm sm:text-base text-pink-100/85 tracking-wide max-w-xl mx-auto">
              {description}
            </p>
          )}
        </div>

        <div className="w-full rounded-2xl overflow-hidden border border-pink-500/30 bg-white/95 shadow-inner">
          <iframe
            src={embeddedUrl}
            title={title}
            className={`w-full border-0 ${
              requireVerification ? 'h-[45vh] sm:h-[50vh]' : 'h-[55vh] sm:h-[60vh]'
            }`}
            loading="lazy"
          >
            Loading…
          </iframe>
        </div>

        {requireVerification ? (
          <form onSubmit={handleVerifySubmit} noValidate className="flex flex-col gap-3">
            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl px-4 py-2.5 border text-xs sm:text-sm font-tech tracking-wide flex items-start gap-2.5 ${
                statusMessage
                  ? 'bg-rose-500/15 border-rose-400/50 text-rose-100'
                  : 'bg-pink-500/10 border-pink-400/35 text-pink-100/90'
              }`}
            >
              {statusMessage ? (
                <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              ) : (
                <Lock className="w-4 h-4 text-pink-300 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-bold">
                  {statusMessage || LOCKED_REGISTRATION_MESSAGE}
                </p>
                {statusDetail && (
                  <p className="text-xs text-rose-200/85 mt-0.5">{statusDetail}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="participant-verify-email"
                  className="block font-tech font-bold tracking-[0.14em] text-xs text-pink-200/90 mb-1"
                >
                  SUBMITTED EMAIL
                </label>
                <input
                  id="participant-verify-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (statusMessage) {
                      setStatusMessage('');
                      setStatusDetail('');
                    }
                  }}
                  placeholder="Enter email used in the form"
                  className="w-full rounded-xl bg-black/55 border border-pink-500/40 focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500/30 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="participant-verify-roll"
                  className="block font-tech font-bold tracking-[0.14em] text-xs text-pink-200/90 mb-1"
                >
                  SUBMITTED ROLL NUMBER
                </label>
                <input
                  id="participant-verify-roll"
                  type="text"
                  required
                  value={rollNumber}
                  onChange={(e) => {
                    setRollNumber(e.target.value);
                    if (statusMessage) {
                      setStatusMessage('');
                      setStatusDetail('');
                    }
                  }}
                  placeholder="Enter roll number used in the form"
                  className="w-full rounded-xl bg-black/55 border border-pink-500/40 focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500/30 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 transition-all"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
              <a
                href={formUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-tech text-pink-300/80 hover:text-pink-200 underline underline-offset-4 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open form in a new tab
              </a>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 disabled:opacity-60 disabled:cursor-not-allowed text-white font-display font-bold tracking-wider text-sm sm:text-base shadow-[0_0_24px_rgba(255,42,133,0.45)] hover:shadow-[0_0_32px_rgba(255,42,133,0.7)] transition-all cursor-pointer"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>VERIFYING SUBMISSION...</span>
                  </>
                ) : (
                  <>
                    <span>{buttonText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <a
              href={formUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-tech text-pink-300/80 hover:text-pink-200 underline underline-offset-4 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open form in a new tab
            </a>

            <button
              type="button"
              onClick={onConfirm}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 text-white font-display font-bold tracking-wider text-sm sm:text-base shadow-[0_0_24px_rgba(255,42,133,0.45)] hover:shadow-[0_0_32px_rgba(255,42,133,0.7)] transition-all cursor-pointer"
            >
              <span>{buttonText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
