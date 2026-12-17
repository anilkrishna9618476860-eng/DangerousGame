import React from 'react';
import { ExternalLink, ArrowRight, Sparkles } from 'lucide-react';

/**
 * Reusable responsive Google Form gate component.
 * Displays an embedded Google Form and a confirmation button to proceed.
 */
export default function GoogleFormGate({
  badge,
  title,
  description,
  formUrl,
  buttonText,
  onConfirm,
}) {
  const embeddedUrl = formUrl.includes('?')
    ? `${formUrl}&embedded=true`
    : `${formUrl}?embedded=true`;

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
            className="w-full h-[55vh] sm:h-[60vh] border-0"
            loading="lazy"
          >
            Loading…
          </iframe>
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
            type="button"
            onClick={onConfirm}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 text-white font-display font-bold tracking-wider text-sm sm:text-base shadow-[0_0_24px_rgba(255,42,133,0.45)] hover:shadow-[0_0_32px_rgba(255,42,133,0.7)] transition-all cursor-pointer"
          >
            <span>{buttonText}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
