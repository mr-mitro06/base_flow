import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Timer, Zap } from 'lucide-react';
import { useState } from 'react';
import { useProgress } from '../hooks/useProgress.tsx';
import { Practice } from './Practice.tsx';

export function Challenge() {
  const { state } = useProgress();
  const hasActiveChallenge =
    state.activeSession &&
    !state.activeSession.completed &&
    state.activeSession.config.mode === 'challenge' &&
    (state.activeSession.endsAt ?? 0) > Date.now();

  const [started, setStarted] = useState(Boolean(hasActiveChallenge));

  if (started) {
    return (
      <Practice
        mode="challenge"
        title="Challenge Mode"
        subtitle="20 randomized conversions · 10-minute countdown."
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-2xl py-4"
    >
      <div className="card-surface p-7 text-center sm:p-11">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8EDE3] text-[#596B50]">
          <Timer className="h-7 w-7" strokeWidth={1.85} />
        </div>

        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#858C82]">
          Timed Session
        </p>
        <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-[#252B25]">
          Challenge Mode
        </h1>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#858C82]">
          Solve 20 randomized number-system conversions before the 10-minute timer reaches zero.
          Keep paper and pen ready — accuracy and completion both shape your final score.
        </p>

        <div className="mt-8 grid grid-cols-3 gap-3 text-left">
          <div className="rounded-2xl border border-[#E6EAE2] bg-[#F7F8F4] p-4">
            <Zap className="h-4 w-4 text-[#596B50]" />
            <div className="mt-2 font-mono text-lg font-semibold text-[#252B25]">20</div>
            <div className="text-xs text-[#858C82]">Questions</div>
          </div>
          <div className="rounded-2xl border border-[#E6EAE2] bg-[#F7F8F4] p-4">
            <Timer className="h-4 w-4 text-[#596B50]" />
            <div className="mt-2 font-mono text-lg font-semibold text-[#252B25]">10:00</div>
            <div className="text-xs text-[#858C82]">Time limit</div>
          </div>
          <div className="rounded-2xl border border-[#E6EAE2] bg-[#F7F8F4] p-4">
            <ShieldCheck className="h-4 w-4 text-[#596B50]" />
            <div className="mt-2 font-mono text-lg font-semibold text-[#252B25]">12</div>
            <div className="text-xs text-[#858C82]">Directions</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setStarted(true)}
          className="btn-primary mt-8 inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm sm:text-base"
        >
          Start Challenge
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}
