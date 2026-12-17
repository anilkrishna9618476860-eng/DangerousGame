import React from 'react';
import { Code2, Terminal, Lock, CheckCircle2, FileCode } from 'lucide-react';

export default function CodingChallengePanel({ challenge, totalRows }) {
  if (!challenge) return null;

  const isLocked = !challenge.unlocked || !challenge.question || !challenge.programCode || !challenge.inputDisplay;

  return (
    <div className="h-full w-full flex flex-col glass-panel-strong rounded-3xl p-5 sm:p-7 overflow-y-auto border border-pink-500/45 shadow-[0_0_50px_rgba(255,0,127,0.2)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-5 border-b border-pink-500/25">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-pink-500/20 border border-pink-400/50 flex items-center justify-center text-pink-300 shadow-[0_0_18px_rgba(255,42,133,0.3)]">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <div className="font-tech font-bold tracking-[0.25em] text-xs text-pink-300/90">
              ROW {challenge.rowNumber} OF {totalRows}
            </div>
            <h2 className="font-display font-bold text-base sm:text-lg tracking-wider text-white">
              {challenge.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {challenge.difficulty && (
            <span className="px-2.5 py-1 rounded-full font-tech font-bold tracking-widest text-xs bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-200">
              {challenge.difficulty}
            </span>
          )}
          {challenge.topic && (
            <span className="px-2.5 py-1 rounded-full font-tech font-bold tracking-widest text-xs bg-white/5 border border-pink-500/30 text-pink-200">
              {challenge.topic}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-tech font-bold tracking-widest text-xs border ${
              isLocked
                ? 'bg-white/5 border-white/15 text-white/60'
                : 'bg-pink-500/20 border-pink-400/50 text-pink-300'
            }`}
          >
            {isLocked ? <Lock className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            {isLocked ? 'AWAITING CHALLENGE' : 'ACTIVE STAGE'}
          </span>
        </div>
      </div>

      {isLocked ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 rounded-2xl bg-black/40 border border-pink-500/20">
          <Lock className="w-10 h-10 text-pink-400/70 mb-4" />
          <h3 className="font-display font-bold text-lg text-white mb-2">
            STAGE {String(challenge.rowNumber).padStart(2, '0')} LOCKED
          </h3>
          <p className="text-white/65 text-sm max-w-md leading-relaxed">
            Program, input, and target values for Row {challenge.rowNumber} have not been provided yet. Complete the active stage or supply the next challenge to unlock.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* Question Card */}
          <div className="rounded-2xl bg-black/45 border border-pink-500/30 p-4 sm:p-5">
            <div className="font-tech font-bold tracking-[0.22em] text-xs text-pink-400 mb-2.5 uppercase">
              Problem Statement
            </div>
            <p className="text-white/90 text-sm sm:text-[15px] leading-relaxed whitespace-pre-line">
              {challenge.question}
            </p>
          </div>

          {/* Input & Sample Test Case */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-black/50 border border-pink-500/25 p-4">
              <div className="flex items-center gap-2 font-tech font-bold tracking-[0.2em] text-xs text-pink-300 mb-2 uppercase">
                <Terminal className="w-3.5 h-3.5" />
                Input
              </div>
              <pre className="font-mono text-xs sm:text-sm text-pink-100 whitespace-pre-wrap leading-relaxed">
                {challenge.inputDisplay}
              </pre>
            </div>

            <div className="rounded-2xl bg-black/50 border border-pink-500/25 p-4">
              <div className="flex items-center gap-2 font-tech font-bold tracking-[0.2em] text-xs text-pink-300 mb-2 uppercase">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Sample Test Case
              </div>
              <pre className="font-mono text-xs sm:text-sm text-white/80 whitespace-pre-wrap leading-relaxed">
                {challenge.sampleTestCase}
              </pre>
            </div>
          </div>

          {/* Supplied Program */}
          <div className="rounded-2xl bg-[#09040e] border border-pink-500/30 p-4">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2 font-tech font-bold tracking-[0.2em] text-xs text-pink-300 uppercase">
                <FileCode className="w-3.5 h-3.5" />
                Supplied Program
              </div>
              <span className="font-mono text-[11px] text-pink-400/80">JavaScript</span>
            </div>
            <pre className="font-mono text-xs sm:text-[13px] text-pink-100/90 overflow-x-auto leading-relaxed">
              <code>{challenge.programCode}</code>
            </pre>
          </div>

          {/* Instruction Footer */}
          <div className="rounded-xl bg-pink-500/10 border border-pink-500/30 px-4 py-3 text-center">
            <p className="font-tech font-semibold tracking-[0.16em] text-xs sm:text-sm text-pink-200">
              SELECT THE GLASS PANEL ON THE BRIDGE THAT MATCHES THE CORRECT OUTPUT
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
