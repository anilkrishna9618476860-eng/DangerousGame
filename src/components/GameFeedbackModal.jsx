import React, { useState } from 'react';
import { MessageSquareHeart, Send, Sparkles, X, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../utils/sound';

const EXPERIENCE_OPTIONS = ['Excellent', 'Good', 'Average', 'Poor'];
const DIFFICULTY_OPTIONS = ['Easy', 'Moderate', 'Hard', 'Very Hard'];

export default function GameFeedbackModal({
  reason = 'lives',
  rowReached,
  totalRows,
  onClose,
}) {
  const [overallExperience, setOverallExperience] = useState('');
  const [difficultyLevel, setDifficultyLevel] = useState('');
  const [suggestions, setSuggestions] = useState('');
  const [additionalComments, setAdditionalComments] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedSuggestions = suggestions.trim();

    if (!overallExperience || !difficultyLevel || !trimmedSuggestions) {
      setErrorMsg(
        'Please select your overall experience, difficulty level, and enter suggestions or improvements.'
      );
      return;
    }

    soundEngine.playClick();
    setErrorMsg('');

    try {
      const existing = JSON.parse(localStorage.getItem('glass-bridge-feedback') || '[]');
      existing.push({
        overallExperience,
        difficultyLevel,
        suggestions: trimmedSuggestions,
        additionalComments: additionalComments.trim(),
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
    <div className="fixed inset-0 z-[55] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md overflow-y-auto animate-page-in">
      {/* Colorful warm neon celebration-style backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,42,133,0.26)_0%,rgba(168,85,247,0.16)_38%,rgba(5,2,8,0.9)_75%)] pointer-events-none" />

      <div className="relative max-w-lg w-full my-auto glass-panel-strong rounded-3xl p-6 sm:p-8 text-center border border-pink-400/65 shadow-[0_0_85px_rgba(255,42,133,0.42)]">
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
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-500/15 border border-pink-400/45 text-xs font-tech font-bold tracking-[0.18em] text-pink-200 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          {reason === 'timeout'
            ? `TIME'S UP! • ROW ${rowReached + 1} OF ${totalRows}`
            : `ELIMINATED • ROW ${rowReached + 1} OF ${totalRows}`}
        </div>

        {/* Friendly icon */}
        <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-pink-500/25 via-fuchsia-500/20 to-amber-400/20 border border-pink-400/60 flex items-center justify-center text-pink-300 shadow-[0_0_28px_rgba(255,42,133,0.45)]">
          <MessageSquareHeart className="w-6 h-6" />
        </div>

        <h2 className="font-display font-black text-2xl sm:text-3xl tracking-wide text-white neon-text-pink mb-2">
          Share Your Feedback
        </h2>

        {submitted ? (
          <div className="rounded-2xl bg-pink-500/15 border border-pink-400/50 p-6 mt-4 animate-page-in">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
            <p className="font-display font-bold text-lg text-white mb-1.5">
              Thank you for your feedback!
            </p>
            <p className="text-sm text-pink-100/85 mb-5">
              We appreciate you sharing your game experience with us.
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="neon-btn inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl font-display font-bold tracking-[0.16em] text-white text-xs sm:text-sm cursor-pointer"
            >
              CLOSE
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="text-left space-y-3.5 mt-3">
            <p className="text-white/80 text-xs sm:text-sm text-center mb-2">
              Please tell us about your Glass Bridge Game experience.
            </p>

            {/* Overall game experience */}
            <div>
              <span className="block font-tech font-bold tracking-[0.12em] text-xs text-pink-200 mb-1.5">
                OVERALL GAME EXPERIENCE
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {EXPERIENCE_OPTIONS.map((option) => {
                  const selected = overallExperience === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setOverallExperience(option);
                        if (errorMsg) setErrorMsg('');
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-tech font-bold tracking-wider border transition-all cursor-pointer ${
                        selected
                          ? 'bg-pink-500/35 border-pink-400 text-white shadow-[0_0_14px_rgba(255,42,133,0.45)]'
                          : 'bg-black/45 border-pink-500/30 text-white/75 hover:border-pink-400/60 hover:text-white'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty level */}
            <div>
              <span className="block font-tech font-bold tracking-[0.12em] text-xs text-pink-200 mb-1.5">
                DIFFICULTY LEVEL
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {DIFFICULTY_OPTIONS.map((option) => {
                  const selected = difficultyLevel === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setDifficultyLevel(option);
                        if (errorMsg) setErrorMsg('');
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-tech font-bold tracking-wider border transition-all cursor-pointer ${
                        selected
                          ? 'bg-pink-500/35 border-pink-400 text-white shadow-[0_0_14px_rgba(255,42,133,0.45)]'
                          : 'bg-black/45 border-pink-500/30 text-white/75 hover:border-pink-400/60 hover:text-white'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Suggestions or improvements */}
            <div>
              <label
                htmlFor="feedback-suggestions"
                className="block font-tech font-bold tracking-[0.12em] text-xs text-pink-200 mb-1.5"
              >
                SUGGESTIONS OR IMPROVEMENTS
              </label>
              <textarea
                id="feedback-suggestions"
                rows={2}
                value={suggestions}
                onChange={(e) => {
                  setSuggestions(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Share suggestions or improvements..."
                className="w-full rounded-xl bg-black/50 border border-pink-500/40 focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500/30 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 resize-none transition-all"
              />
            </div>

            {/* Additional comments (optional) */}
            <div>
              <label
                htmlFor="feedback-additional-comments"
                className="block font-tech font-bold tracking-[0.12em] text-xs text-pink-200/80 mb-1.5"
              >
                ADDITIONAL COMMENTS (OPTIONAL)
              </label>
              <textarea
                id="feedback-additional-comments"
                rows={2}
                value={additionalComments}
                onChange={(e) => setAdditionalComments(e.target.value)}
                placeholder="Any additional comments (optional)..."
                className="w-full rounded-xl bg-black/50 border border-pink-500/30 focus:border-pink-400 focus:outline-none focus:ring-2 focus:ring-pink-500/30 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 resize-none transition-all"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-amber-300 text-center">{errorMsg}</p>
            )}

            <div className="flex justify-center pt-1">
              <button
                type="submit"
                className="neon-btn inline-flex items-center justify-center gap-2.5 px-8 py-3 rounded-2xl font-display font-bold tracking-[0.14em] text-white text-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Submit Feedback
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
