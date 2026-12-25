import { useCallback, useEffect, useRef, useState } from 'react';
import { buildHint } from '../engine/converter.ts';
import { generateQuestion, type GeneratorOptions } from '../engine/generator.ts';
import { validateAnswer } from '../engine/validator.ts';
import type { SessionConfig, SessionSnapshot } from '../utils/storage.ts';
import { useProgress } from './useProgress.tsx';

export type QuestionPhase =
  | 'answering'
  | 'wrong_retry'
  | 'correct'
  | 'revealed'
  | 'skipped';

const MAX_ATTEMPTS = 3;

export function createSessionSnapshot(
  config: SessionConfig,
  directionStats: GeneratorOptions['directionStats'],
  mistakes: GeneratorOptions['mistakes'],
): SessionSnapshot {
  const firstQuestion =
    config.presetQueue && config.presetQueue.length > 0
      ? config.presetQueue[0]
      : generateQuestion({
          from: config.from,
          to: config.to,
          difficulty: config.difficulty,
          directionStats,
          adaptive: config.adaptive,
          mistakes,
        });

  const now = Date.now();
  return {
    id: `sess-${now.toString(36)}`,
    config,
    startedAt: now,
    endsAt: config.durationSec ? now + config.durationSec * 1000 : undefined,
    currentIndex: 0,
    correctCount: 0,
    incorrectCount: 0,
    skippedCount: 0,
    usedSignatures: [firstQuestion.signature],
    currentQuestion: firstQuestion,
    completed: false,
  };
}

export function usePractice(initialConfig: SessionConfig, resumeExisting = false) {
  const { state, recordOutcome, saveActiveSession } = useProgress();
  const [session, setSession] = useState<SessionSnapshot>(() => {
    if (
      resumeExisting &&
      state.activeSession &&
      !state.activeSession.completed &&
      state.activeSession.config.mode === initialConfig.mode
    ) {
      return state.activeSession;
    }
    return createSessionSnapshot(
      initialConfig,
      state.stats.byDirection,
      state.mistakes,
    );
  });

  const [inputValue, setInputValue] = useState('');
  const [phase, setPhase] = useState<QuestionPhase>('answering');
  const [attempts, setAttempts] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [inlineError, setInlineError] = useState('');
  const [shakeTick, setShakeTick] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [explanationOpen, setExplanationOpen] = useState(false);
  const [remainingSec, setRemainingSec] = useState<number | null>(() => {
    if (!session.endsAt) return null;
    return Math.max(0, Math.ceil((session.endsAt - Date.now()) / 1000));
  });

  const questionStartedAtRef = useRef<number>(Date.now());
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const recordedCurrentRef = useRef(false);

  const clearAutoAdvance = useCallback(() => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  // Keep active session persisted so page refresh preserves progress.
  useEffect(() => {
    saveActiveSession(session.completed ? null : session);
  }, [session, saveActiveSession]);

  // Challenge countdown clock.
  useEffect(() => {
    if (!session.endsAt || session.completed) {
      setRemainingSec(null);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.ceil((session.endsAt! - Date.now()) / 1000));
      setRemainingSec(left);
      if (left <= 0) {
        clearAutoAdvance();
        setSession((prev) => (prev.completed ? prev : { ...prev, completed: true }));
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
  }, [session.endsAt, session.completed, clearAutoAdvance]);

  useEffect(() => {
    return () => clearAutoAdvance();
  }, [clearAutoAdvance]);

  const isQuestionDone =
    phase === 'correct' || phase === 'revealed' || phase === 'skipped';

  const nextQuestion = useCallback(() => {
    clearAutoAdvance();
    setExplanationOpen(false);
    setSession((prev) => {
      const nextIndex = prev.currentIndex + 1;
      const presetQueue = prev.config.presetQueue;
      const total = prev.config.totalQuestions;

      if (total !== null && nextIndex >= total) {
        return { ...prev, completed: true };
      }

      const usedSet = new Set(prev.usedSignatures);
      const nextQ =
        presetQueue && nextIndex < presetQueue.length
          ? presetQueue[nextIndex]
          : generateQuestion({
              from: prev.config.from,
              to: prev.config.to,
              difficulty: prev.config.difficulty,
              usedSignatures: usedSet,
              directionStats: state.stats.byDirection,
              adaptive: prev.config.adaptive,
              mistakes: state.mistakes,
            });

      return {
        ...prev,
        currentIndex: nextIndex,
        usedSignatures: [...prev.usedSignatures, nextQ.signature],
        currentQuestion: nextQ,
      };
    });

    setInputValue('');
    setPhase('answering');
    setAttempts(0);
    setFeedbackMessage('');
    setInlineError('');
    setHintLevel(0);
    recordedCurrentRef.current = false;
    questionStartedAtRef.current = Date.now();
  }, [clearAutoAdvance, state.mistakes, state.stats.byDirection]);

  const submitAnswer = useCallback(() => {
    if (session.completed || isQuestionDone) return;
    const q = session.currentQuestion;
    const result = validateAnswer(inputValue, q.answer, q.to);

    if (result.status === 'empty' || result.status === 'invalid') {
      setInlineError(result.message);
      setShakeTick((t) => t + 1);
      return;
    }

    setInlineError('');
    const elapsed = Date.now() - questionStartedAtRef.current;

    if (result.status === 'correct') {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setPhase('correct');
      setFeedbackMessage(result.message);

      if (!recordedCurrentRef.current) {
        recordedCurrentRef.current = true;
        // Count the question as correct only if solved on first or retry before revealing.
        recordOutcome({
          question: q,
          userAnswer: result.normalized,
          isCorrect: true,
          skipped: false,
          attempts: nextAttempts,
          mode: session.config.mode,
          timeMs: elapsed,
        });
        setSession((prev) => ({
          ...prev,
          correctCount: prev.correctCount + 1,
        }));
      }

      if (state.settings.autoAdvance && !explanationOpen) {
        clearAutoAdvance();
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          nextQuestion();
        }, state.settings.autoAdvanceMs);
      }
      return;
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setShakeTick((t) => t + 1);

    if (nextAttempts >= MAX_ATTEMPTS) {
      setPhase('revealed');
      setFeedbackMessage('Attempts exhausted — review the correct answer below.');
      if (!recordedCurrentRef.current) {
        recordedCurrentRef.current = true;
        recordOutcome({
          question: q,
          userAnswer: result.normalized,
          isCorrect: false,
          skipped: false,
          attempts: nextAttempts,
          mode: session.config.mode,
          timeMs: elapsed,
        });
        setSession((prev) => ({
          ...prev,
          incorrectCount: prev.incorrectCount + 1,
        }));
      }
    } else {
      setPhase('wrong_retry');
      setFeedbackMessage(result.message);
    }
  }, [
    session,
    isQuestionDone,
    inputValue,
    attempts,
    recordOutcome,
    state.settings.autoAdvance,
    state.settings.autoAdvanceMs,
    explanationOpen,
    clearAutoAdvance,
    nextQuestion,
  ]);

  const revealAnswer = useCallback(() => {
    if (session.completed || isQuestionDone) return;
    clearAutoAdvance();
    const q = session.currentQuestion;
    const elapsed = Date.now() - questionStartedAtRef.current;
    setInlineError('');
    setPhase('revealed');
    setFeedbackMessage('Answer revealed. Walk through the steps to lock it in.');
    if (!recordedCurrentRef.current) {
      recordedCurrentRef.current = true;
      recordOutcome({
        question: q,
        userAnswer: inputValue.trim().toUpperCase(),
        isCorrect: false,
        skipped: false,
        attempts: Math.max(1, attempts),
        mode: session.config.mode,
        timeMs: elapsed,
      });
      setSession((prev) => ({
        ...prev,
        incorrectCount: prev.incorrectCount + 1,
      }));
    }
  }, [session, isQuestionDone, clearAutoAdvance, recordOutcome, inputValue, attempts]);

  const skipQuestion = useCallback(() => {
    if (session.completed || isQuestionDone) return;
    clearAutoAdvance();
    const q = session.currentQuestion;
    const elapsed = Date.now() - questionStartedAtRef.current;
    setInlineError('');
    setPhase('skipped');
    setFeedbackMessage('Question skipped.');
    if (!recordedCurrentRef.current) {
      recordedCurrentRef.current = true;
      recordOutcome({
        question: q,
        userAnswer: '',
        isCorrect: false,
        skipped: true,
        attempts,
        mode: session.config.mode,
        timeMs: elapsed,
      });
      setSession((prev) => ({
        ...prev,
        skippedCount: prev.skippedCount + 1,
      }));
    }
  }, [session, isQuestionDone, clearAutoAdvance, recordOutcome, attempts]);

  const requestHint = useCallback(() => {
    setHintLevel((l) => Math.min(2, l + 1));
  }, []);

  const openExplanation = useCallback(() => {
    clearAutoAdvance();
    setExplanationOpen(true);
  }, [clearAutoAdvance]);

  const closeExplanation = useCallback(() => {
    setExplanationOpen(false);
  }, []);

  const finishSession = useCallback(() => {
    clearAutoAdvance();
    setSession((prev) => ({ ...prev, completed: true }));
  }, [clearAutoAdvance]);

  const restartSession = useCallback(
    (overrideConfig?: SessionConfig) => {
      clearAutoAdvance();
      const nextCfg = overrideConfig ?? session.config;
      const fresh = createSessionSnapshot(
        nextCfg,
        state.stats.byDirection,
        state.mistakes,
      );
      setSession(fresh);
      setInputValue('');
      setPhase('answering');
      setAttempts(0);
      setFeedbackMessage('');
      setInlineError('');
      setHintLevel(0);
      setExplanationOpen(false);
      recordedCurrentRef.current = false;
      questionStartedAtRef.current = Date.now();
    },
    [clearAutoAdvance, session.config, state.mistakes, state.stats.byDirection],
  );

  const toggleAdaptive = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      config: { ...prev.config, adaptive: !prev.config.adaptive },
    }));
  }, []);

  const hintText =
    hintLevel > 0
      ? buildHint(
          session.currentQuestion.source,
          session.currentQuestion.from,
          session.currentQuestion.to,
          hintLevel,
        )
      : null;

  return {
    session,
    inputValue,
    setInputValue: (val: string) => {
      setInputValue(val);
      if (inlineError) setInlineError('');
    },
    phase,
    attempts,
    maxAttempts: MAX_ATTEMPTS,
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
    pauseAutoAdvance: clearAutoAdvance,
  };
}
