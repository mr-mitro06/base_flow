import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Eye,
  Lightbulb,
  SkipForward,
  XCircle,
} from 'lucide-react';
import {
  BASE_INFO,
  formatGroupedSource,
} from '../engine/converter.ts';
import type { Question } from '../engine/generator.ts';
import type { QuestionPhase } from '../hooks/usePractice.ts';
import { AnswerInput } from './AnswerInput.tsx';
import { DifficultyBadge } from './DifficultyBadge.tsx';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number | null;
  inputValue: string;
  onInputChange: (next: string) => void;
  phase: QuestionPhase;
  attempts: number;
  maxAttempts: number;
  feedbackMessage: string;
  inlineError: string;
  shakeTick: number;
  hintLevel: number;
  hintText: string | null;
  bookmarked: boolean;
  onToggleBookmark: () => void;
  onSubmit: () => void;
  onSkip: () => void;
  onHint: () => void;
  onReveal: () => void;
  onNext: () => void;
  onOpenExplanation: () => void;
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  inputValue,
  onInputChange,
  phase,
  attempts,
  maxAttempts,
  feedbackMessage,
  inlineError,
  shakeTick,
  hintLevel,
  hintText,
  bookmarked,
  onToggleBookmark,
  onSubmit,
  onSkip,
  onHint,
  onReveal,
  onNext,
  onOpenExplanation,
}: QuestionCardProps) {
  const fromInfo = BASE_INFO[question.from];
  const toInfo = BASE_INFO[question.to];
  const isDone = phase === 'correct' || phase === 'revealed' || phase === 'skipped';
  const displaySource = formatGroupedSource(question.source, question.from);
  const formattedIndex = String(questionNumber).padStart(2, '0');
  const formattedTotal = totalQuestions ? String(totalQuestions).padStart(2, '0') : null;

  const inputStatus =
    phase === 'correct' ? 'correct' : phase === 'wrong_retry' ? 'error' : 'idle';

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="card-surface mx-auto w-full max-w-2xl p-6 sm:p-9"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#858C82] tabular-nums">
            Question {formattedIndex}
            {formattedTotal ? ` / ${formattedTotal}` : ''}
          </span>
          <DifficultyBadge difficulty={question.difficulty} />
          {question.isMistakeRetry && (
            <span className="rounded-full bg-[#E8EDE3] px-2.5 py-0.5 text-[11px] font-medium text-[#596B50]">
              Review Retry
            </span>
          )}
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={onToggleBookmark}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
          className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
            bookmarked
              ? 'border-[#87977A]/40 bg-[#E8EDE3] text-[#596B50]'
              : 'border-[#E6EAE2] bg-white text-[#858C82] hover:border-[#87977A]/40 hover:text-[#596B50]'
          }`}
        >
          <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
        </motion.button>
      </div>

      {/* Direction + Source Number */}
      <div className="my-8 text-center sm:my-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#F7F8F4] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#596B50]">
          <span>{fromInfo.label}</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#87977A]" />
          <span>{toInfo.label}</span>
        </div>

        <div
          className="mt-6 select-all break-all font-mono text-3xl font-semibold tracking-tight text-[#252B25] sm:text-5xl"
          aria-label={`${question.source} in base ${question.from}`}
        >
          <span className="text-[#858C82]/60">(</span>
          <span>{displaySource}</span>
          <span className="text-[#858C82]/60">)</span>
          <sub className="ml-0.5 text-xl font-medium text-[#596B50] sm:text-2xl">
            {question.from}
          </sub>
        </div>

        <p className="mt-4 text-sm text-[#858C82] sm:text-base">{question.prompt}</p>
      </div>

      {/* Answer Input */}
      <AnswerInput
        value={inputValue}
        onChange={onInputChange}
        onSubmit={isDone ? onNext : onSubmit}
        targetBase={question.to}
        disabled={isDone}
        errorMessage={inlineError}
        status={inputStatus}
        shakeTick={shakeTick}
        autoFocusKey={question.id}
      />

      {/* Feedback Banner */}
      <AnimatePresence mode="wait">
        {feedbackMessage && (
          <motion.div
            key={`${phase}-${attempts}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            role="status"
            className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${
              phase === 'correct'
                ? 'border-[#6D9B72]/30 bg-[#6D9B72]/10 text-[#3F6B44]'
                : phase === 'wrong_retry'
                  ? 'border-[#D97979]/30 bg-[#D97979]/10 text-[#9B4747]'
                  : 'border-[#E6EAE2] bg-[#F7F8F4] text-[#252B25]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {phase === 'correct' && (
                <motion.span
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#6D9B72] text-white"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                </motion.span>
              )}
              {phase === 'wrong_retry' && (
                <XCircle className="h-5 w-5 shrink-0 text-[#D97979]" />
              )}
              <div>
                <p className="font-medium">{feedbackMessage}</p>
                {phase === 'wrong_retry' && (
                  <p className="mt-0.5 text-xs opacity-80">
                    Attempt {attempts} of {maxAttempts} — calculate again or use a hint.
                  </p>
                )}
                {(phase === 'revealed' || phase === 'skipped') && (
                  <p className="mt-1 font-mono text-sm font-semibold text-[#596B50]">
                    Correct answer: ({formatGroupedSource(question.answer, question.to)})
                    <sub>{question.to}</sub>
                  </p>
                )}
              </div>
            </div>

            {isDone && (
              <button
                type="button"
                onClick={onOpenExplanation}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6EAE2] bg-white px-3 py-1.5 text-xs font-semibold text-[#596B50] transition hover:bg-[#E8EDE3]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Explanation
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint Drawer */}
      <AnimatePresence>
        {hintText && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#87977A]/25 bg-[#E8EDE3]/60 px-4 py-3 text-sm text-[#3E4B37]">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#596B50]" />
              <div>
                <span className="font-semibold">Hint {hintLevel}: </span>
                <span>{hintText}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary Action */}
      <div className="mt-6 flex flex-col gap-3">
        {!isDone ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={onSubmit}
            className="btn-primary w-full py-3.5 text-base"
          >
            Check Answer
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={onNext}
            className="btn-primary inline-flex w-full items-center justify-center gap-2 py-3.5 text-base"
          >
            {totalQuestions && questionNumber >= totalQuestions
              ? 'View Results'
              : 'Next Question'}
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        )}

        {/* Secondary Actions */}
        {!isDone && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-sm">
            <button
              type="button"
              onClick={onHint}
              disabled={hintLevel >= 2}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-medium text-[#596B50] transition hover:bg-[#E8EDE3] disabled:opacity-45"
            >
              <Lightbulb className="h-4 w-4" />
              {hintLevel === 0 ? 'Hint' : hintLevel === 1 ? 'Another Hint' : 'Hint Shown'}
            </button>
            <span className="text-[#E6EAE2]" aria-hidden="true">
              |
            </span>
            {phase === 'wrong_retry' && (
              <>
                <button
                  type="button"
                  onClick={onReveal}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-medium text-[#858C82] transition hover:bg-[#E8EDE3] hover:text-[#252B25]"
                >
                  <Eye className="h-4 w-4" />
                  Reveal Answer
                </button>
                <span className="text-[#E6EAE2]" aria-hidden="true">
                  |
                </span>
              </>
            )}
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-medium text-[#858C82] transition hover:bg-[#E8EDE3] hover:text-[#252B25]"
            >
              <SkipForward className="h-4 w-4" />
              Skip
            </button>
          </div>
        )}
      </div>

      {/* Subtle Keyboard Hint */}
      <p className="mt-5 text-center text-[11px] text-[#858C82]/85">
        Paper &amp; pen ready — no calculator. Press{' '}
        <kbd className="rounded border border-[#E6EAE2] bg-[#F7F8F4] px-1.5 py-0.5 font-mono text-[10px] text-[#596B50]">
          Enter
        </kbd>{' '}
        to check
        {isDone ? (
          <>
            {' '}
            or{' '}
            <kbd className="rounded border border-[#E6EAE2] bg-[#F7F8F4] px-1.5 py-0.5 font-mono text-[10px] text-[#596B50]">
              Space
            </kbd>{' '}
            for next.
          </>
        ) : (
          '.'
        )}
      </p>
    </motion.div>
  );
}
