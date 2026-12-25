import { motion } from 'framer-motion';
import { ArrowRight, Play, Shuffle, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BASE_INFO, BASES, type Base } from '../engine/converter.ts';
import { DIFFICULTIES, DIFFICULTY_INFO, type Difficulty } from '../engine/difficulty.ts';
import { useProgress } from '../hooks/useProgress.tsx';
import type { SessionConfig } from '../utils/storage.ts';

const QUESTION_COUNTS = [5, 10, 15, 20, 30, 50] as const;

export function CustomPractice() {
  const navigate = useNavigate();
  const { state } = useProgress();

  const [from, setFrom] = useState<Base | 'mixed'>(10);
  const [to, setTo] = useState<Base | 'mixed'>(2);
  const [difficulty, setDifficulty] = useState<Difficulty | 'mixed'>(
    state.settings.defaultDifficulty,
  );
  const [count, setCount] = useState<number>(20);
  const [customCount, setCustomCount] = useState<string>('');
  const [adaptive, setAdaptive] = useState<boolean>(state.settings.adaptiveEnabled);

  const handleFromChange = (next: Base | 'mixed') => {
    setFrom(next);
    if (next !== 'mixed' && to === next) {
      setTo(BASES.find((b) => b !== next) ?? 'mixed');
    }
  };

  const handleToChange = (next: Base | 'mixed') => {
    setTo(next);
    if (next !== 'mixed' && from === next) {
      setFrom(BASES.find((b) => b !== next) ?? 'mixed');
    }
  };

  const selectMixed = () => {
    setFrom('mixed');
    setTo('mixed');
  };

  const resolvedCount = customCount.trim()
    ? Math.min(100, Math.max(1, parseInt(customCount, 10) || count))
    : count;

  const startSession = () => {
    const config: SessionConfig = {
      mode: 'custom',
      from,
      to,
      difficulty,
      totalQuestions: resolvedCount,
      adaptive,
    };
    const fromLabel = from === 'mixed' ? 'Mixed' : BASE_INFO[from].label;
    const toLabel = to === 'mixed' ? 'Mixed' : BASE_INFO[to].label;
    const diffLabel = difficulty === 'mixed' ? 'Mixed' : DIFFICULTY_INFO[difficulty].label;
    navigate('/practice', {
      state: {
        sessionConfig: config,
        title: 'Custom Practice',
        subtitle: `${fromLabel} → ${toLabel} · ${diffLabel} · ${resolvedCount} questions`,
      },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-3xl space-y-6"
    >
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#CADBA5]">
          Tailored Session
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
          Custom Practice
        </h1>
        <p className="mt-1.5 text-sm text-white/85">
          Focus on a single conversion pair or mix all 12 directions at your chosen difficulty.
        </p>
      </div>

      <div className="card-surface space-y-7 p-6 sm:p-8">
        {/* Mixed shortcut */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C1D1A0] bg-[#FFFFFF] px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#CADBA5] text-[#1B5B0F]">
              <Shuffle className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-[#1A421F]">Mixed Conversions</p>
              <p className="text-xs text-[#48741F]">
                Randomly draw from all 12 conversion directions.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={selectMixed}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              from === 'mixed' && to === 'mixed'
                ? 'bg-[#1B5B0F] text-white'
                : 'border border-[#C1D1A0] bg-white text-[#1B5B0F] hover:bg-[#CADBA5]'
            }`}
          >
            {from === 'mixed' && to === 'mixed' ? 'Active' : 'Use Mixed'}
          </button>
        </div>

        {/* Source & Target */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#48741F]">
              Source Base
            </span>
            <select
              value={from}
              onChange={(e) =>
                handleFromChange(
                  e.target.value === 'mixed' ? 'mixed' : (Number(e.target.value) as Base),
                )
              }
              className="w-full rounded-2xl border border-[#C1D1A0] bg-white py-3 pl-4 pr-9 text-sm font-medium text-[#1A421F] focus:border-[#6D9F62] focus:outline-none focus:ring-4 focus:ring-[#6D9F62]/15"
            >
              <option value="mixed">Mixed (All Bases)</option>
              {BASES.map((b) => (
                <option key={b} value={b}>
                  {BASE_INFO[b].label} (Base {b})
                </option>
              ))}
            </select>
          </label>

          <div className="hidden h-11 w-11 items-center justify-center rounded-full bg-[#CADBA5] text-[#1B5B0F] sm:flex">
            <ArrowRight className="h-4 w-4" />
          </div>

          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#48741F]">
              Convert To
            </span>
            <select
              value={to}
              onChange={(e) =>
                handleToChange(
                  e.target.value === 'mixed' ? 'mixed' : (Number(e.target.value) as Base),
                )
              }
              className="w-full rounded-2xl border border-[#C1D1A0] bg-white py-3 pl-4 pr-9 text-sm font-medium text-[#1A421F] focus:border-[#6D9F62] focus:outline-none focus:ring-4 focus:ring-[#6D9F62]/15"
            >
              <option value="mixed">Mixed (All Bases)</option>
              {BASES.map((b) => (
                <option key={b} value={b} disabled={from !== 'mixed' && from === b}>
                  {BASE_INFO[b].label} (Base {b})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Difficulty */}
        <div className="space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#48741F]">
            Difficulty
          </span>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {(['mixed', ...DIFFICULTIES] as const).map((level) => {
              const selected = difficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={`rounded-2xl border px-3 py-2.5 text-center text-sm font-medium transition ${
                    selected
                      ? 'border-[#1B5B0F] bg-[#1B5B0F] text-white shadow-sm'
                      : 'border-[#C1D1A0] bg-white text-[#1A421F] hover:border-[#6D9F62]/50 hover:bg-[#FFFFFF]'
                  }`}
                >
                  {level === 'mixed' ? 'Mixed' : DIFFICULTY_INFO[level].label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#48741F]">
            {difficulty === 'mixed'
              ? 'Cycles through Easy, Medium, Hard, and Expert values.'
              : `${DIFFICULTY_INFO[difficulty].description} (${DIFFICULTY_INFO[difficulty].digitHint})`}
          </p>
        </div>

        {/* Question Count */}
        <div className="space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#48741F]">
            Number of Questions
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {QUESTION_COUNTS.map((n) => {
              const active = !customCount.trim() && count === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => {
                    setCount(n);
                    setCustomCount('');
                  }}
                  className={`rounded-xl border px-4 py-2 font-mono text-sm font-medium transition tabular-nums ${
                    active
                      ? 'border-[#1B5B0F] bg-[#CADBA5] text-[#1A421F]'
                      : 'border-[#C1D1A0] bg-white text-[#3B6A1C] hover:bg-[#FFFFFF]'
                  }`}
                >
                  {n}
                </button>
              );
            })}
            <input
              type="number"
              min={1}
              max={100}
              placeholder="Custom"
              value={customCount}
              onChange={(e) => setCustomCount(e.target.value)}
              aria-label="Custom question count"
              className="w-24 rounded-xl border border-[#C1D1A0] bg-white px-3 py-2 font-mono text-sm text-[#1A421F] placeholder:font-sans placeholder:text-[#48741F] focus:border-[#6D9F62] focus:outline-none focus:ring-2 focus:ring-[#6D9F62]/15"
            />
          </div>
        </div>

        {/* Adaptive Toggle */}
        <div className="flex items-center justify-between gap-4 border-t border-[#C1D1A0] pt-5">
          <div className="flex items-center gap-3">
            <Sparkles className="h-4.5 w-4.5 text-[#1B5B0F]" />
            <div>
              <p className="text-sm font-medium text-[#1A421F]">Adaptive weakness weighting</p>
              <p className="text-xs text-[#48741F]">
                Increases frequency of conversions where your accuracy is lower.
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-label="Adaptive weakness weighting"
            aria-checked={adaptive}
            onClick={() => setAdaptive((v) => !v)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              adaptive ? 'bg-[#1B5B0F]' : 'bg-[#C1D1A0]'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                adaptive ? 'left-6' : 'left-1'
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={startSession}
          className="btn-primary inline-flex w-full items-center justify-center gap-2 py-3.5 text-base"
        >
          <Play className="h-4 w-4 fill-current" />
          Start Practice ({resolvedCount} question{resolvedCount === 1 ? '' : 's'})
        </button>
      </div>
    </motion.div>
  );
}
