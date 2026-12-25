import { motion } from 'framer-motion';
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DifficultyBadge } from '../components/DifficultyBadge.tsx';
import { FeedbackModal } from '../components/FeedbackModal.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { StatCard } from '../components/StatCard.tsx';
import { BASE_INFO, formatGroupedSource, type Base } from '../engine/converter.ts';
import { generateQuestionFromPreset, type Question } from '../engine/generator.ts';
import { useProgress } from '../hooks/useProgress.tsx';
import {
  calcAccuracy,
  formatDuration,
  getDirectionPerformances,
  getStrongestAndWeakest,
} from '../utils/statistics.ts';

export function Statistics() {
  const navigate = useNavigate();
  const { state, removeMistake, clearMistakes, toggleBookmark } = useProgress();
  const { stats, mistakes, bookmarks } = state;

  const [reviewTab, setReviewTab] = useState<'mistakes' | 'bookmarks'>('mistakes');
  const [inspectItem, setInspectItem] = useState<{
    source: string;
    from: Base;
    to: Base;
  } | null>(null);

  const accuracy = calcAccuracy(stats.totalCorrect, stats.totalAttempted);
  const performances = getDirectionPerformances(stats);
  const { strongest, weakest } = getStrongestAndWeakest(stats);

  const launchReviewQueue = (items: Question[], title: string) => {
    if (items.length === 0) return;
    navigate('/practice', {
      state: {
        sessionConfig: {
          mode: 'review',
          from: 'mixed',
          to: 'mixed',
          difficulty: 'mixed',
          totalQuestions: items.length,
          adaptive: false,
          presetQueue: items,
        },
        title,
        subtitle: `${items.length} saved question${items.length === 1 ? '' : 's'} to retry.`,
      },
    });
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#858C82]">
          Performance &amp; Review
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#252B25]">
          Statistics &amp; Progress
        </h1>
        <p className="mt-1.5 text-sm text-[#858C82]">
          Track conversion-by-conversion accuracy, streaks, saved mistakes, and bookmarks.
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Attempted"
          value={stats.totalAttempted}
          hint={`${stats.totalCorrect} answered correctly`}
          icon={CheckCircle2}
          delay={0.04}
        />
        <StatCard
          label="Accuracy"
          value={accuracy}
          suffix="%"
          hint="Overall success rate"
          icon={Target}
          tone={accuracy >= 80 && stats.totalAttempted > 0 ? 'success' : 'sage'}
          delay={0.08}
        />
        <StatCard
          label="Current Streak"
          value={stats.currentStreak}
          hint={`Best streak: ${stats.bestStreak}`}
          icon={Flame}
          delay={0.12}
        />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.16 }}
          className="card-surface flex flex-col justify-between p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#858C82]">
              Time Spent
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8EDE3] text-[#596B50]">
              <Clock className="h-4 w-4" strokeWidth={1.85} />
            </span>
          </div>
          <div className="mt-3 font-mono text-3xl font-semibold tracking-tight text-[#252B25] tabular-nums">
            {formatDuration(stats.totalTimeMs)}
          </div>
          <p className="mt-1.5 text-xs text-[#858C82]">Active practice time</p>
        </motion.div>
      </div>

      {/* Strongest & Weakest */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card-surface p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#4E7A53]">
            <TrendingUp className="h-4 w-4" />
            Strongest Area
          </div>
          {strongest ? (
            <div className="mt-3 flex items-baseline justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-[#252B25]">
                  {strongest.direction.label}
                </p>
                <p className="text-xs text-[#858C82]">
                  {strongest.correct} / {strongest.attempted} correct · avg {strongest.avgSec}s
                </p>
              </div>
              <span className="font-mono text-2xl font-semibold text-[#4E7A53] tabular-nums">
                {strongest.accuracy}%
              </span>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#858C82]">
              Complete a few questions to unlock direction highlights.
            </p>
          )}
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#A44A4A]">
            <AlertCircle className="h-4 w-4" />
            Needs More Practice
          </div>
          {weakest ? (
            <div className="mt-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-[#252B25]">
                  {weakest.direction.label}
                </p>
                <p className="text-xs text-[#858C82]">
                  {weakest.correct} / {weakest.attempted} correct · avg {weakest.avgSec}s
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-2xl font-semibold text-[#A44A4A] tabular-nums">
                  {weakest.accuracy}%
                </span>
                <button
                  type="button"
                  onClick={() =>
                    navigate('/practice', {
                      state: {
                        sessionConfig: {
                          mode: 'custom',
                          from: weakest.direction.from,
                          to: weakest.direction.to,
                          difficulty: state.settings.defaultDifficulty,
                          totalQuestions: 10,
                          adaptive: false,
                        },
                        title: weakest.direction.label,
                        subtitle: 'Focused 10-question session on your weakest area.',
                      },
                    })
                  }
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Practice
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#858C82]">
              Practice at least two directions to compare strengths.
            </p>
          )}
        </div>
      </div>

      {/* Conversion-wise Performance */}
      <section className="card-surface p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#252B25]">
              Conversion-Wise Accuracy
            </h2>
            <p className="mt-0.5 text-xs text-[#858C82]">
              Adaptive practice uses these accuracy rates to schedule weaker conversions more often.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
          {performances.map((item) => (
            <div key={item.direction.key} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#252B25]">{item.direction.label}</span>
                <div className="flex items-center gap-2 font-mono tabular-nums">
                  <span className="text-[#858C82]">
                    {item.attempted > 0 ? `${item.correct}/${item.attempted}` : '0'}
                  </span>
                  <span className="w-10 text-right font-semibold text-[#596B50]">
                    {item.attempted > 0 ? `${item.accuracy}%` : '—'}
                  </span>
                </div>
              </div>
              <ProgressBar
                value={item.attempted > 0 ? item.accuracy : 0}
                tone={
                  item.attempted === 0
                    ? 'muted'
                    : item.accuracy >= 80
                      ? 'success'
                      : item.accuracy < 60
                        ? 'error'
                        : 'sage'
                }
                height="sm"
                label={`${item.direction.label} accuracy`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Mistake Review & Bookmarks */}
      <section className="card-surface p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6EAE2] pb-4">
          <div className="inline-flex rounded-2xl border border-[#E6EAE2] bg-[#F7F8F4] p-1">
            <button
              type="button"
              onClick={() => setReviewTab('mistakes')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                reviewTab === 'mistakes'
                  ? 'bg-white text-[#252B25] shadow-xs'
                  : 'text-[#858C82] hover:text-[#252B25]'
              }`}
            >
              <AlertCircle className="h-3.5 w-3.5" />
              Mistakes ({mistakes.length})
            </button>
            <button
              type="button"
              onClick={() => setReviewTab('bookmarks')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                reviewTab === 'bookmarks'
                  ? 'bg-white text-[#252B25] shadow-xs'
                  : 'text-[#858C82] hover:text-[#252B25]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              Bookmarks ({bookmarks.length})
            </button>
          </div>

          {reviewTab === 'mistakes' && mistakes.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  launchReviewQueue(
                    mistakes.map((m) =>
                      generateQuestionFromPreset(m.from, m.to, m.difficulty, m.source, true),
                    ),
                    'Mistake Review',
                  )
                }
                className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry All
              </button>
              <button
                type="button"
                onClick={clearMistakes}
                className="btn-ghost px-3 py-2 text-xs text-[#858C82] hover:text-[#A44A4A]"
              >
                Clear
              </button>
            </div>
          )}

          {reviewTab === 'bookmarks' && bookmarks.length > 0 && (
            <button
              type="button"
              onClick={() =>
                launchReviewQueue(
                  bookmarks.map((b) =>
                    generateQuestionFromPreset(b.from, b.to, b.difficulty, b.source),
                  ),
                  'Bookmarked Questions',
                )
              }
              className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Practice All
            </button>
          )}
        </div>

        {reviewTab === 'mistakes' ? (
          mistakes.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#858C82]">
              No saved mistakes yet. Missed questions appear here automatically so you can revisit them.
            </p>
          ) : (
            <ul className="divide-y divide-[#E6EAE2]/80">
              {mistakes.map((m) => (
                <li
                  key={m.signature}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-[#252B25]">
                        ({formatGroupedSource(m.source, m.from)})
                        <sub>{m.from}</sub> → {BASE_INFO[m.to].label}
                      </span>
                      <DifficultyBadge difficulty={m.difficulty} />
                    </div>
                    <p className="text-xs text-[#858C82]">
                      Missed {m.wrongCount}× · Last entered:{' '}
                      <span className="font-mono">{m.lastUserAnswer || '—'}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setInspectItem({ source: m.source, from: m.from, to: m.to })
                      }
                      className="btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-xs"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Steps
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        launchReviewQueue(
                          [
                            generateQuestionFromPreset(
                              m.from,
                              m.to,
                              m.difficulty,
                              m.source,
                              true,
                            ),
                          ],
                          'Mistake Retry',
                        )
                      }
                      className="btn-secondary px-3 py-1.5 text-xs"
                    >
                      Retry
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMistake(m.signature)}
                      aria-label="Remove mistake"
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-[#858C82] transition hover:bg-[#D97979]/10 hover:text-[#A44A4A]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )
        ) : bookmarks.length === 0 ? (
          <p className="py-10 text-center text-sm text-[#858C82]">
            Tap the bookmark icon on any question during practice to save it here.
          </p>
        ) : (
          <ul className="divide-y divide-[#E6EAE2]/80">
            {bookmarks.map((b) => (
              <li
                key={b.signature}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-[#252B25]">
                    ({formatGroupedSource(b.source, b.from)})
                    <sub>{b.from}</sub> → {BASE_INFO[b.to].label}
                  </span>
                  <DifficultyBadge difficulty={b.difficulty} />
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setInspectItem({ source: b.source, from: b.from, to: b.to })
                    }
                    className="btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-xs"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Steps
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      launchReviewQueue(
                        [generateQuestionFromPreset(b.from, b.to, b.difficulty, b.source)],
                        'Bookmarked Question',
                      )
                    }
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    Practice
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      toggleBookmark(
                        generateQuestionFromPreset(b.from, b.to, b.difficulty, b.source),
                      )
                    }
                    aria-label="Remove bookmark"
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-[#858C82] transition hover:bg-[#D97979]/10 hover:text-[#A44A4A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <FeedbackModal
        open={Boolean(inspectItem)}
        onClose={() => setInspectItem(null)}
        source={inspectItem?.source ?? '0'}
        from={inspectItem?.from ?? 2}
        to={inspectItem?.to ?? 10}
      />
    </div>
  );
}
