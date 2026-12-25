import { motion } from 'framer-motion';
import { ArrowRight, Compass } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CONVERSION_TUTORIALS, NUMBER_SYSTEM_BASICS } from '../data/tutorials.ts';
import { BASE_INFO, BASES, type Base } from '../engine/converter.ts';
import { useProgress } from '../hooks/useProgress.tsx';

type Tab = 'basics' | 'tutorials';

export function Learning() {
  const navigate = useNavigate();
  const { state } = useProgress();
  const [tab, setTab] = useState<Tab>('tutorials');
  const [sourceFilter, setSourceFilter] = useState<Base | 'all'>('all');

  const filteredTutorials = CONVERSION_TUTORIALS.filter(
    (t) => sourceFilter === 'all' || t.from === sourceFilter,
  );

  const practiceDirection = (from: Base, to: Base, title: string) => {
    navigate('/practice', {
      state: {
        sessionConfig: {
          mode: 'custom',
          from,
          to,
          difficulty: state.settings.defaultDifficulty,
          totalQuestions: 10,
          adaptive: false,
        },
        title,
        subtitle: `Focused 10-question practice · ${BASE_INFO[from].label} → ${BASE_INFO[to].label}`,
      },
    });
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#CADBA5]">
            Reference Guide
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
            Learning &amp; Tutorials
          </h1>
          <p className="mt-1.5 text-sm text-white/85">
            Clear manual methods for all four number systems and every conversion pair.
          </p>
        </div>

        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="Learning sections"
          className="inline-flex rounded-2xl border border-[#C1D1A0] bg-white p-1"
        >
          {(
            [
              { id: 'tutorials', label: '12 Tutorials' },
              { id: 'basics', label: 'System Basics' },
            ] as const
          ).map(({ id, label }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                tab === id
                  ? 'bg-[#CADBA5] text-[#1A421F]'
                  : 'text-[#48741F] hover:text-[#1A421F]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'basics' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {NUMBER_SYSTEM_BASICS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.04 }}
              className={`card-surface p-6 ${item.id === 'overview' ? 'md:col-span-2' : ''}`}
            >
              <span className="inline-flex rounded-full bg-[#CADBA5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1B5B0F]">
                {item.baseLabel}
              </span>
              <h2 className="mt-3 text-lg font-semibold text-[#1A421F]">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#3B6A1C]">{item.summary}</p>
              <div className="mt-4 space-y-2 rounded-2xl border border-[#C1D1A0] bg-[#FFFFFF] p-4 text-xs">
                <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                  <span className="shrink-0 text-[#48741F]">Digits</span>
                  <span className="font-mono font-medium text-[#1A421F] sm:text-right">{item.digits}</span>
                </div>
                <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                  <span className="shrink-0 text-[#48741F]">Place values</span>
                  <span className="font-mono font-medium text-[#1B5B0F] sm:text-right">
                    {item.placeValues}
                  </span>
                </div>
                <div className="border-t border-[#C1D1A0] pt-2 text-[#48741F]">
                  {item.usedFor}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Source filter pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                sourceFilter === 'all'
                  ? 'bg-[#1B5B0F] text-white'
                  : 'border border-[#C1D1A0] bg-white text-[#3B6A1C] hover:bg-[#CADBA5]'
              }`}
            >
              All 12
            </button>
            {BASES.map((base) => (
              <button
                key={base}
                type="button"
                onClick={() => setSourceFilter(base)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  sourceFilter === base
                    ? 'bg-[#1B5B0F] text-white'
                    : 'border border-[#C1D1A0] bg-white text-[#3B6A1C] hover:bg-[#CADBA5]'
                }`}
              >
                From {BASE_INFO[base].label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredTutorials.map((tut, idx) => (
              <motion.article
                key={tut.key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.24) }}
                className="card-surface flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B5B0F]">
                        <span>{BASE_INFO[tut.from].shortLabel}</span>
                        <ArrowRight className="h-3 w-3 text-[#6D9F62]" />
                        <span>{BASE_INFO[tut.to].shortLabel}</span>
                      </div>
                      <h2 className="mt-1 text-lg font-semibold text-[#1A421F]">
                        {tut.title}
                      </h2>
                    </div>
                    <span className="rounded-xl bg-[#FFFFFF] px-2.5 py-1 font-mono text-xs text-[#48741F]">
                      {tut.example.sourceDisplay}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-[#3B6A1C]">{tut.summary}</p>

                  {/* Method */}
                  <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-[#3B6A1C]">
                    {tut.methodSteps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>

                  {/* Worked Example */}
                  <div className="mt-5 rounded-2xl border border-[#C1D1A0] bg-[#FFFFFF] p-4">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em] text-[#48741F]">
                      <span>Worked Example</span>
                      <span className="font-mono text-[#1B5B0F]">
                        {tut.example.sourceDisplay} → {tut.example.answerDisplay}
                      </span>
                    </div>
                    <div className="mt-3 space-y-3 font-mono text-xs leading-6 text-[#1A421F]">
                      {tut.example.steps.map((s, sIdx) => (
                        <div key={sIdx}>
                          <div className="mb-1 font-sans text-[11px] font-semibold text-[#1B5B0F]">
                            Step {sIdx + 1}: {s.title}
                          </div>
                          {s.lines.map((line, lIdx) => (
                            <div key={lIdx}>{line}</div>
                          ))}
                          {s.summary && (
                            <div className="mt-1 font-semibold text-[#1B5B0F]">{s.summary}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#C1D1A0] pt-4">
                  <span className="text-xs text-[#48741F]">{tut.example.method}</span>
                  <button
                    type="button"
                    onClick={() => practiceDirection(tut.from, tut.to, tut.title)}
                    className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Practice This
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
