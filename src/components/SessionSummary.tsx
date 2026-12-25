import { motion } from 'framer-motion';
import { Award, BarChart3, Home, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { calcAccuracy, formatDuration } from '../utils/statistics.ts';
import type { SessionSnapshot } from '../utils/storage.ts';
import { ProgressBar } from './ProgressBar.tsx';

interface SessionSummaryProps {
  session: SessionSnapshot;
  title?: string;
  onRestart: () => void;
}

export function SessionSummary({ session, title, onRestart }: SessionSummaryProps) {
  const answered = session.correctCount + session.incorrectCount;
  const accuracy = calcAccuracy(session.correctCount, answered);
  const elapsedMs = Date.now() - session.startedAt;
  const goalTotal = session.config.totalQuestions;
  const completionPct = goalTotal ? Math.round((answered / goalTotal) * 100) : 100;
  // Challenge score blends accuracy and completion so finishing fast without guessing matters.
  const challengeScore =
    session.config.mode === 'challenge' && goalTotal
      ? Math.round((session.correctCount / goalTotal) * 100)
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="card-surface mx-auto max-w-xl p-7 text-center sm:p-10"
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8EDE3] text-[#596B50]">
        <Award className="h-7 w-7" strokeWidth={1.8} />
      </div>

      <h2 className="mt-5 text-2xl font-semibold tracking-tight text-[#252B25]">
        {title ?? 'Session Complete'}
      </h2>
      <p className="mt-1.5 text-sm text-[#858C82]">
        {accuracy >= 85
          ? 'Strong fluency — keep the momentum steady.'
          : accuracy >= 60
            ? 'Good session. Review missed conversions to sharpen recall.'
            : 'Solid repetition. Open the tutorials or review mistakes for your next pass.'}
      </p>

      <div className="mt-7 grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[#E6EAE2] bg-[#F7F8F4] p-4">
          <div className="font-mono text-2xl font-semibold text-[#252B25] tabular-nums">
            {session.correctCount}
          </div>
          <div className="mt-1 text-xs text-[#858C82]">Correct</div>
        </div>
        <div className="rounded-2xl border border-[#E6EAE2] bg-[#F7F8F4] p-4">
          <div className="font-mono text-2xl font-semibold text-[#252B25] tabular-nums">
            {accuracy}%
          </div>
          <div className="mt-1 text-xs text-[#858C82]">Accuracy</div>
        </div>
        <div className="rounded-2xl border border-[#E6EAE2] bg-[#F7F8F4] p-4">
          <div className="font-mono text-2xl font-semibold text-[#252B25] tabular-nums">
            {formatDuration(elapsedMs)}
          </div>
          <div className="mt-1 text-xs text-[#858C82]">Time</div>
        </div>
      </div>

      <div className="mt-6 space-y-2 text-left">
        <div className="flex items-center justify-between text-xs text-[#858C82]">
          <span>{challengeScore !== null ? 'Challenge Score' : 'Session Accuracy'}</span>
          <span className="font-mono font-semibold text-[#596B50]">
            {challengeScore !== null ? `${challengeScore} / 100` : `${accuracy}%`}
          </span>
        </div>
        <ProgressBar
          value={challengeScore !== null ? challengeScore : accuracy}
          tone={accuracy >= 70 ? 'success' : 'sage'}
          height="md"
        />
        <p className="pt-1 text-xs text-[#858C82]">
          {answered} attempted
          {goalTotal ? ` (${Math.min(100, completionPct)}% of ${goalTotal})` : ''} ·{' '}
          {session.incorrectCount} missed · {session.skippedCount} skipped
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={onRestart}
          className="btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 text-sm"
        >
          <RotateCcw className="h-4 w-4" />
          Practice Again
        </button>
        <Link
          to="/statistics"
          className="btn-secondary inline-flex items-center justify-center gap-2 px-5 py-3 text-sm"
        >
          <BarChart3 className="h-4 w-4" />
          View Statistics
        </Link>
        <Link
          to="/"
          className="btn-ghost inline-flex items-center justify-center gap-2 px-4 py-3 text-sm"
        >
          <Home className="h-4 w-4" />
          Dashboard
        </Link>
      </div>
    </motion.div>
  );
}
