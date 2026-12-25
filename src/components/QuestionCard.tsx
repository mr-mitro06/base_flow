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
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#48741F] tabular-nums">
            Question {formattedIndex}
            {formattedTotal ? ` / ${formattedTotal}` : ''}
          </span>
          <DifficultyBadge difficulty={question.difficulty} />
          {question.isMistakeRetry && (
            <span className="rounded-full bg-[#CADBA5] px-2.5 py-0.5 text-[11px] font-medium text-[#1B5B0F]">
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
              ? 'border-[#6D9F62]/40 bg-[#CADBA5] text-[#1B5B0F]'
              : 'border-[#C1D1A0] bg-white text-[#48741F] hover:border-[#6D9F62]/40 hover:text-[#1B5B0F]'
          }`}
        >
          <Bookmark className="h-4 w-4" fill={bookmarked ? 'currentColor' : 'none'} />
        </motion.button>
      </div>

      {/* Direction + Source Number */}
      <div className="my-8 text-center sm:my-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#1B5B0F]">
          <span>{fromInfo.label}</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#6D9F62]" />
          <span>{toInfo.label}</span>
        </div>

        <div
          className="mt-6 select-all break-all font-mono text-3xl font-semibold tracking-tight text-[#1A421F] sm:text-5xl"
          aria-label={`${question.source} in base ${question.from}`}
        >
          <span className="text-[#48741F]/60">(</span>
          <span>{displaySource}</span>
          <span className="text-[#48741F]/60">)</span>
          <sub className="ml-0.5 text-xl font-medium text-[#1B5B0F] sm:text-2xl">
            {question.from}
          </sub>
        </div>

        <p className="mt-4 text-sm text-[#48741F] sm:text-base">{question.prompt}</p>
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
                ? 'border-[#63955A]/30 bg-[#63955A]/10 text-[#1B5115]'
                : phase === 'wrong_retry'
                  ? 'border-[#587C25]/30 bg-[#587C25]/10 text-[#1A421F]'
                  : 'border-[#C1D1A0] bg-[#FFFFFF] text-[#1A421F]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {phase === 'correct' && (
                <motion.span
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#63955A] text-white"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.75} />
                </motion.span>
              )}
              {phase === 'wrong_retry' && (
                <XCircle className="h-5 w-5 shrink-0 text-[#587C25]" />
              )}
              <div>
                <p className="font-medium">{feedbackMessage}</p>
                {phase === 'wrong_retry' && (
                  <p className="mt-0.5 text-xs opacity-80">
                    Attempt {attempts} of {maxAttempts} — calculate again or use a hint.
                  </p>
                )}
                {(phase === 'revealed' || phase === 'skipped') && (
                  <p className="mt-1 font-mono text-sm font-semibold text-[#1B5B0F]">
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C1D1A0] bg-white px-3 py-1.5 text-xs font-semibold text-[#1B5B0F] transition hover:bg-[#CADBA5]"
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
            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#6D9F62]/25 bg-[#CADBA5]/60 px-4 py-3 text-sm text-[#1A4C19]">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5B0F]" />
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
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-medium text-[#1B5B0F] transition hover:bg-[#CADBA5] disabled:opacity-45"
            >
              <Lightbulb className="h-4 w-4" />
              {hintLevel === 0 ? 'Hint' : hintLevel === 1 ? 'Another Hint' : 'Hint Shown'}
            </button>
            <span className="text-[#C1D1A0]" aria-hidden="true">
              |
            </span>
            {phase === 'wrong_retry' && (
              <>
                <button
                  type="button"
                  onClick={onReveal}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-medium text-[#48741F] transition hover:bg-[#CADBA5] hover:text-[#1A421F]"
                >
                  <Eye className="h-4 w-4" />
                  Reveal Answer
                </button>
                <span className="text-[#C1D1A0]" aria-hidden="true">
                  |
                </span>
              </>
            )}
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-medium text-[#48741F] transition hover:bg-[#CADBA5] hover:text-[#1A421F]"
            >
              <SkipForward className="h-4 w-4" />
              Skip
            </button>
          </div>
        )}
      </div>

      {/* Subtle Keyboard Hint */}
      <p className="mt-5 text-center text-[11px] text-[#48741F]/85">
        Paper &amp; pen ready — no calculator. Press{' '}
        <kbd className="rounded border border-[#C1D1A0] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] text-[#1B5B0F]">
          Enter
        </kbd>{' '}
        to check
        {isDone ? (
          <>
            {' '}
            or{' '}
            <kbd className="rounded border border-[#C1D1A0] bg-[#FFFFFF] px-1.5 py-0.5 font-mono text-[10px] text-[#1B5B0F]">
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
