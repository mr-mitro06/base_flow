import { AnimatePresence } from 'framer-motion';
import { Flag, RotateCcw, Sparkles, Timer } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { FeedbackModal } from '../components/FeedbackModal.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { QuestionCard } from '../components/QuestionCard.tsx';
import { SessionSummary } from '../components/SessionSummary.tsx';
import { usePractice } from '../hooks/usePractice.ts';
import { useProgress } from '../hooks/useProgress.tsx';
import { formatClock } from '../utils/statistics.ts';
import type { PracticeMode, SessionConfig } from '../utils/storage.ts';

interface PracticeProps {
  mode?: PracticeMode;
  title?: string;
  subtitle?: string;
  overrideConfig?: SessionConfig;
}

interface PracticeLocationState {
  sessionConfig?: SessionConfig;
  title?: string;
  subtitle?: string;
}

export function Practice({
  mode = 'endless',
  title,
  subtitle,
  overrideConfig,
}: PracticeProps) {
  const location = useLocation();
  const routeState = (location.state ?? null) as PracticeLocationState | null;
  const { state, toggleBookmark, isBookmarked } = useProgress();

  const effectiveConfig = useMemo<SessionConfig>(() => {
    if (overrideConfig) return overrideConfig;
    if (routeState?.sessionConfig) return routeState.sessionConfig;
    if (mode === 'quick') {
      return {
        mode: 'quick',
        from: 'mixed',
        to: 'mixed',
        difficulty: 'mixed',
        totalQuestions: 10,
        adaptive: state.settings.adaptiveEnabled,
      };
    }
    if (mode === 'challenge') {
      return {
        mode: 'challenge',
        from: 'mixed',
        to: 'mixed',
        difficulty: 'mixed',
        totalQuestions: 20,
        durationSec: 600,
        adaptive: state.settings.adaptiveEnabled,
      };
    }
    return {
      mode: 'endless',
      from: 'mixed',
      to: 'mixed',
      difficulty: state.settings.defaultDifficulty,
      totalQuestions: null,
      adaptive: state.settings.adaptiveEnabled,
    };
  }, [
    mode,
    overrideConfig,
    routeState?.sessionConfig,
    state.settings.adaptiveEnabled,
    state.settings.defaultDifficulty,
  ]);

  // Allow resuming only when no explicit preset/custom launch config was passed.
  const canResume = !overrideConfig && !routeState?.sessionConfig;
  const practice = usePractice(effectiveConfig, canResume);

  const {
    session,
    inputValue,
    setInputValue,
    phase,
    attempts,
    maxAttempts,
    feedbackMessage,
    inlineError,
    shakeTick,
    hintLevel,
    hintText,
    explanationOpen,
    remainingSec,
    isQuestionDone,
    submitAnswer,
    nextQuestion,
    revealAnswer,
    skipQuestion,
    requestHint,
    openExplanation,
    closeExplanation,
    finishSession,
    restartSession,
    toggleAdaptive,
  } = practice;

  // Global Space shortcut advances when the question is completed and focus isn't inside an input.
  useEffect(() => {
    if (session.completed || !isQuestionDone || explanationOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (e.code === 'Space' && !isTyping) {
        e.preventDefault();
        nextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session.completed, isQuestionDone, explanationOpen, nextQuestion]);

  const headerTitle =
    title ??
    routeState?.title ??
    (session.config.mode === 'quick'
      ? 'Quick Practice'
      : session.config.mode === 'challenge'
        ? 'Challenge Mode'
        : session.config.mode === 'custom'
          ? 'Custom Practice'
          : session.config.mode === 'review'
            ? 'Mistake Review'
            : 'Practice Arena');

  const headerSubtitle =
    subtitle ??
    routeState?.subtitle ??
    (session.config.mode === 'quick'
      ? '10 randomized conversions across mixed difficulties.'
      : session.config.mode === 'challenge'
        ? '20 questions, 10 minutes on the clock.'
        : session.config.mode === 'custom'
          ? 'Tailored conversion session.'
          : session.config.mode === 'review'
            ? 'Revisit questions you previously missed or bookmarked.'
            : 'Unlimited randomized conversions. Solve on paper, then check.');

  const totalQ = session.config.totalQuestions;
  const sessionProgressPct = totalQ
    ? Math.min(
        100,
        Math.round(((session.currentIndex + (isQuestionDone ? 1 : 0)) / totalQ) * 100),
      )
    : 0;

  if (session.completed) {
    return (
      <div className="mx-auto w-full max-w-4xl py-4">
        <SessionSummary
          session={session}
          title={
            session.config.mode === 'challenge' && remainingSec === 0
              ? 'Time’s Up'
              : `${headerTitle} Complete`
          }
          onRestart={() => restartSession(effectiveConfig)}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#CADBA5]">
            {headerTitle}
          </p>
          <p className="mt-1 text-sm text-white/90">{headerSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {remainingSec !== null && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold tabular-nums ${
                remainingSec <= 60
                  ? 'border-[#587C25]/40 bg-[#587C25]/10 text-[#2A6314]'
                  : 'border-[#C1D1A0] bg-white text-[#1A421F]'
              }`}
              aria-live="polite"
            >
              <Timer className="h-3.5 w-3.5" />
              {formatClock(remainingSec)}
            </div>
          )}

          {session.config.mode !== 'review' && (
            <button
              type="button"
              onClick={toggleAdaptive}
              aria-pressed={session.config.adaptive}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                session.config.adaptive
                  ? 'border-[#6D9F62]/35 bg-[#CADBA5] text-[#1B5B0F]'
                  : 'border-[#C1D1A0] bg-white text-[#48741F] hover:text-[#1A421F]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Adaptive {session.config.adaptive ? 'On' : 'Off'}
            </button>
          )}

          <button
            type="button"
            onClick={() => restartSession(effectiveConfig)}
            title="Start a fresh session"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C1D1A0] bg-white text-[#48741F] transition hover:bg-[#CADBA5] hover:text-[#1B5B0F]"
            aria-label="Restart session"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          {session.config.totalQuestions === null &&
            session.correctCount + session.incorrectCount > 0 && (
              <button
                type="button"
                onClick={finishSession}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#C1D1A0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1B5B0F] transition hover:bg-[#CADBA5]"
              >
                <Flag className="h-3.5 w-3.5" />
                Finish
              </button>
            )}
        </div>
      </div>

      {/* Session Progress & Live Counters */}
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-2">
        <div className="flex items-center justify-between text-xs text-white/90">
          <div className="flex items-center gap-4 font-mono font-semibold tabular-nums">
            <span className="text-[#CADBA5]">✓ {session.correctCount}</span>
            <span className="text-white/90">× {session.incorrectCount}</span>
            {session.skippedCount > 0 && <span>↷ {session.skippedCount}</span>}
          </div>
          {totalQ ? (
            <span className="font-mono tabular-nums">
              {session.currentIndex + 1} / {totalQ}
            </span>
          ) : (
            <span>Endless session</span>
          )}
        </div>
        {totalQ && (
          <ProgressBar
            value={sessionProgressPct}
            tone="light"
            height="sm"
            label="Session progress"
          />
        )}
      </div>

      {/* Active Question */}
      <AnimatePresence mode="wait">
        <QuestionCard
          key={session.currentQuestion.id}
          question={session.currentQuestion}
          questionNumber={session.currentIndex + 1}
          totalQuestions={totalQ}
          inputValue={inputValue}
          onInputChange={setInputValue}
          phase={phase}
          attempts={attempts}
          maxAttempts={maxAttempts}
          feedbackMessage={feedbackMessage}
          inlineError={inlineError}
          shakeTick={shakeTick}
          hintLevel={hintLevel}
          hintText={hintText}
          bookmarked={isBookmarked(session.currentQuestion.signature)}
          onToggleBookmark={() => toggleBookmark(session.currentQuestion)}
          onSubmit={submitAnswer}
          onSkip={skipQuestion}
          onHint={requestHint}
          onReveal={revealAnswer}
          onNext={nextQuestion}
          onOpenExplanation={openExplanation}
        />
      </AnimatePresence>

      {/* Step-by-step Explanation Modal */}
      <FeedbackModal
        open={explanationOpen}
        onClose={closeExplanation}
        source={session.currentQuestion.source}
        from={session.currentQuestion.from}
        to={session.currentQuestion.to}
      />
    </div>
  );
}
