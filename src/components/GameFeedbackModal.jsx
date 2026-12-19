import React, { useState } from 'react';
import { Heart, MessageSquareHeart, Send, Sparkles, X, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../utils/sound';

export default function GameFeedbackModal({
  reason = 'lives',
  rowReached,
  totalRows,
  onClose,
}) {
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = feedback.trim();
    if (!trimmed) {
      setErrorMsg('Please write a quick note before submitting.');
      return;
    }

    soundEngine.playClick();
    setErrorMsg('');

    try {
      const existing = JSON.parse(localStorage.getItem('glass-bridge-feedback') || '[]');
      existing.push({
        feedback: trimmed,
        reason,
        rowReached: rowReached + 1,
        totalRows,
        submittedAt: new Date().toISOString(),
      });
      localStorage.setItem('glass-bridge-feedback', JSON.stringify(existing));
    } catch {
      // Ignore storage errors if localStorage is unavailable
    }

    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-page-in">
      {/* Colorful warm neon celebration-style backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,42,133,0.26)_0%,rgba(168,85,247,0.16)_38%,rgba(5,2,8,0.9)_75%)] pointer-events-none" />

      <div className="relative max-w-lg w-full glass-panel-strong rounded-3xl p-7 sm:p-9 text-center border border-pink-400/65 shadow-[0_0_85px_rgba(255,42,133,0.42)]">
        {/* Close button (returns to Game Over screen without restarting) */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onClose();
          }}
          aria-label="Close feedback popup"
          title="Close"
          className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-pink-500/20 border border-white/15 hover:border-pink-400/50 text-white/70 hover:text-white transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Reason status pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-500/15 border border-pink-400/45 text-xs font-tech font-bold tracking-[0.18em] text-pink-200 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          {reason === 'timeout'
            ? `TIME'S UP! • ROW ${rowReached + 1} OF ${totalRows}`
            : `ROW ${rowReached + 1} OF ${totalRows}`}
        </div>

        {/* Friendly icon */}
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-pink-500/25 via-fuchsia-500/20 to-amber-400/20 border border-pink-400/60 flex items-center justify-center text-pink-300 shadow-[0_0_28px_rgba(255,42,133,0.45)]">
          <MessageSquareHeart className="w-7 h-7" />
        </div>

        {/* Title */}
        <h2 className="font-display font-black text-3xl sm:text-4xl tracking-wide text-white neon-text-pink mb-3">
          Game Over! 🎮
        </h2>

        {/* Friendly Message */}
        <p className="text-white/90 text-sm sm:text-base leading-relaxed mb-3">
          Thanks for playing! 😊 We hope you enjoyed the Glass Bridge challenge.
        </p>

        {/* Feedback Invitation */}
        <p className="font-tech font-bold tracking-[0.12em] text-base sm:text-lg text-pink-300 mb-4">
          We&apos;d love to hear your feedback! 💬
        </p>

        {submitted ? (
          <div className="rounded-2xl bg-pink-500/15 border border-pink-400/50 p-5 mb-5 animate-page-in">
            <CheckCircle2 className="w-9 h-9 text-emerald-400 mx-auto mb-2.5" />
            <p className="font-display font-bold text-lg text-white mb-1">
              Thank you for sharing! 💖
            </p>
            <p className="text-sm text-pink-100/85 mb-4">
              Your feedback helps us make our next event even better!
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="neon-btn inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl font-display font-bold tracking-[0.16em] text-white text-xs sm:text-sm cursor-pointer"
            >
              CONTINUE
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="text-left">
            <label
              htmlFor="glass-bridge-feedback-input"
              className="block font-tech font-semibold tracking-[0.14em] text-sm text-amber-200 mb-2 text-center"
            >
              How was your gaming experience?
            </label>

            <textarea
              id="glass-bridge-feedback-input"
              rows={3}
              value={feedback}
              onChange={(e) => {
                setFeedback(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Tell us what you liked or what we can improve..."
              className="w-full rounded-2xl bg-black/50 border border-pink-500/40 focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500/30 px-4 py-3 text-sm text-white placeholder:text-white/40 resize-none transition-all mb-2"
            />

            {errorMsg && (
              <p className="text-xs text-amber-300 text-center mb-2">{errorMsg}</p>
            )}

            <div className="flex justify-center mt-2 mb-4">
              <button
                type="submit"
                className="neon-btn inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl font-display font-bold tracking-[0.14em] text-white text-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Submit Feedback ❤️
              </button>
            </div>
          </form>
        )}

        {!submitted && (
          <p className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm text-pink-200/80">
            <Heart className="w-3.5 h-3.5 fill-pink-400 text-pink-400 shrink-0" />
            Your feedback helps us make our next event even better!
          </p>
        )}
      </div>
    </div>
  );
}
