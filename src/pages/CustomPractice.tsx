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
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#858C82]">
          Tailored Session
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#252B25]">
          Custom Practice
        </h1>
        <p className="mt-1.5 text-sm text-[#858C82]">
          Focus on a single conversion pair or mix all 12 directions at your chosen difficulty.
        </p>
      </div>

      <div className="card-surface space-y-7 p-6 sm:p-8">
        {/* Mixed shortcut */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6EAE2] bg-[#F7F8F4] px-4 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8EDE3] text-[#596B50]">
              <Shuffle className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-[#252B25]">Mixed Conversions</p>
              <p className="text-xs text-[#858C82]">
                Randomly draw from all 12 conversion directions.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={selectMixed}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              from === 'mixed' && to === 'mixed'
                ? 'bg-[#596B50] text-white'
                : 'border border-[#E6EAE2] bg-white text-[#596B50] hover:bg-[#E8EDE3]'
            }`}
          >
            {from === 'mixed' && to === 'mixed' ? 'Active' : 'Use Mixed'}
          </button>
        </div>

        {/* Source & Target */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#858C82]">
              Source Base
            </span>
            <select
              value={from}
              onChange={(e) =>
                handleFromChange(
                  e.target.value === 'mixed' ? 'mixed' : (Number(e.target.value) as Base),
                )
              }
              className="w-full rounded-2xl border border-[#E6EAE2] bg-white py-3 pl-4 pr-9 text-sm font-medium text-[#252B25] focus:border-[#87977A] focus:outline-none focus:ring-4 focus:ring-[#87977A]/15"
            >
              <option value="mixed">Mixed (All Bases)</option>
              {BASES.map((b) => (
                <option key={b} value={b}>
                  {BASE_INFO[b].label} (Base {b})
                </option>
              ))}
            </select>
          </label>

          <div className="hidden h-11 w-11 items-center justify-center rounded-full bg-[#E8EDE3] text-[#596B50] sm:flex">
            <ArrowRight className="h-4 w-4" />
          </div>

          <label className="block space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#858C82]">
              Convert To
            </span>
            <select
              value={to}
              onChange={(e) =>
                handleToChange(
                  e.target.value === 'mixed' ? 'mixed' : (Number(e.target.value) as Base),
                )
              }
              className="w-full rounded-2xl border border-[#E6EAE2] bg-white py-3 pl-4 pr-9 text-sm font-medium text-[#252B25] focus:border-[#87977A] focus:outline-none focus:ring-4 focus:ring-[#87977A]/15"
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
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#858C82]">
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
                      ? 'border-[#596B50] bg-[#596B50] text-white shadow-sm'
                      : 'border-[#E6EAE2] bg-white text-[#252B25] hover:border-[#87977A]/50 hover:bg-[#F7F8F4]'
                  }`}
                >
                  {level === 'mixed' ? 'Mixed' : DIFFICULTY_INFO[level].label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[#858C82]">
            {difficulty === 'mixed'
              ? 'Cycles through Easy, Medium, Hard, and Expert values.'
              : `${DIFFICULTY_INFO[difficulty].description} (${DIFFICULTY_INFO[difficulty].digitHint})`}
          </p>
        </div>

        {/* Question Count */}
        <div className="space-y-2.5">
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#858C82]">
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
                      ? 'border-[#596B50] bg-[#E8EDE3] text-[#252B25]'
                      : 'border-[#E6EAE2] bg-white text-[#666E63] hover:bg-[#F7F8F4]'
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
              className="w-24 rounded-xl border border-[#E6EAE2] bg-white px-3 py-2 font-mono text-sm text-[#252B25] placeholder:font-sans placeholder:text-[#858C82] focus:border-[#87977A] focus:outline-none focus:ring-2 focus:ring-[#87977A]/15"
            />
          </div>
        </div>

        {/* Adaptive Toggle */}
        <div className="flex items-center justify-between gap-4 border-t border-[#E6EAE2] pt-5">
          <div className="flex items-center gap-3">
            <Sparkles className="h-4.5 w-4.5 text-[#596B50]" />
            <div>
              <p className="text-sm font-medium text-[#252B25]">Adaptive weakness weighting</p>
              <p className="text-xs text-[#858C82]">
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
              adaptive ? 'bg-[#596B50]' : 'bg-[#D7DDD2]'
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
