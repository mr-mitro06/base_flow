import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Flame,
  Infinity as InfinityIcon,
  SlidersHorizontal,
  Target,
  Timer,
  XCircle,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DifficultyBadge } from '../components/DifficultyBadge.tsx';
import { ProgressBar } from '../components/ProgressBar.tsx';
import { StatCard } from '../components/StatCard.tsx';
import { BASE_INFO, formatGroupedSource } from '../engine/converter.ts';
import { DIFFICULTIES, DIFFICULTY_INFO } from '../engine/difficulty.ts';
import { useProgress } from '../hooks/useProgress.tsx';
import { calcAccuracy, formatRelativeTime, getGreeting } from '../utils/statistics.ts';

const PRACTICE_MODES = [
  {
    to: '/practice/quick',
    title: 'Quick Practice',
    description: '10 mixed random conversions with instant feedback.',
    icon: Zap,
  },
  {
    to: '/challenge',
    title: 'Challenge Mode',
    description: '20 questions against a 10-minute countdown.',
    icon: Timer,
  },
  {
    to: '/practice/endless',
    title: 'Endless Practice',
    description: 'Unlimited practice stream — stop whenever you like.',
    icon: InfinityIcon,
  },
  {
    to: '/custom',
    title: 'Custom Practice',
    description: 'Pick exact source base, target base, difficulty, and count.',
    icon: SlidersHorizontal,
  },
] as const;

export function Dashboard() {
  const { state } = useProgress();
  const { stats, daily, settings, recentActivity } = state;

  const accuracy = calcAccuracy(stats.totalCorrect, stats.totalAttempted);
  const dailyPct = Math.min(100, Math.round((daily.completed / Math.max(1, settings.dailyGoal)) * 100));
  const recent = recentActivity.slice(0, 6);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7">
      {/* Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {getGreeting()}
          </h1>
          <p className="mt-1.5 text-sm text-[#CADBA5] sm:text-base">
            Ready to master number systems? Understand the numbers. Master the conversions.
          </p>
        </div>

        <Link
          to="/practice"
          className="btn-primary inline-flex shrink-0 items-center justify-center gap-2 px-5 py-3 text-sm"
        >
          <Compass className="h-4 w-4" />
          Start Practicing
        </Link>
      </motion.section>

      {/* Daily Progress */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
        className="card-surface p-6 sm:p-7"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#48741F]">
              Daily Progress
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-[#1A421F] tabular-nums sm:text-3xl">
                {daily.completed} / {settings.dailyGoal}
              </span>
              <span className="text-sm text-[#48741F]">Questions completed</span>
            </div>
          </div>

          <Link
            to="/practice"
            className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#CADBA5] px-4 py-2 text-sm font-medium text-[#1B5B0F] transition hover:bg-[#B6CA97] sm:self-auto"
          >
            Continue Practice
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-5">
          <ProgressBar
            value={dailyPct}
            tone={dailyPct >= 100 ? 'success' : 'sage'}
            height="lg"
            label="Daily practice progress"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-[#48741F]">
            <span>{dailyPct >= 100 ? 'Daily goal reached.' : `${dailyPct}% of today’s target`}</span>
            <span>
              {settings.adaptiveEnabled
                ? 'Adaptive weakness weighting active'
                : 'Uniform random selection'}
            </span>
          </div>
        </div>
      </motion.section>

      {/* Core Progress Metrics */}
      <section aria-label="Your progress">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#CADBA5]">
          Your Progress
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="Questions Solved"
            value={stats.totalCorrect}
            hint={`${stats.totalAttempted} total attempted`}
            icon={CheckCircle2}
            tone="sage"
            delay={0.08}
          />
          <StatCard
            label="Accuracy"
            value={accuracy}
            suffix="%"
            hint={stats.totalAttempted > 0 ? 'Across all 12 directions' : 'Solve your first question'}
            icon={Target}
            tone={accuracy >= 80 && stats.totalAttempted > 0 ? 'success' : 'sage'}
            delay={0.12}
          />
          <StatCard
            label="Current Streak"
            value={stats.currentStreak}
            hint={`Best streak: ${stats.bestStreak}`}
            icon={Flame}
            tone="sage"
            delay={0.16}
          />
        </div>
      </section>

      {/* Practice Modes */}
      <section aria-label="Practice modes">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#CADBA5]">
            Practice Modes
          </p>
          <Link to="/custom" className="text-xs font-medium text-white/90 hover:text-white hover:underline">
            Configure custom session
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {PRACTICE_MODES.map(({ to, title, description, icon: Icon }, idx) => (
            <motion.div
              key={to}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.1 + idx * 0.04 }}
            >
              <Link
                to={to}
                className="card-surface group flex items-start gap-4 p-5 transition hover:-translate-y-0.5 hover:border-[#6D9F62]/40"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#CADBA5] text-[#1B5B0F] transition group-hover:bg-[#1B5B0F] group-hover:text-white">
                  <Icon className="h-4.5 w-4.5" strokeWidth={1.85} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[15px] font-semibold text-[#1A421F]">{title}</h2>
                    <ArrowRight className="h-4 w-4 text-[#48741F] transition group-hover:translate-x-0.5 group-hover:text-[#1B5B0F]" />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#48741F]">{description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Difficulty Overview + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <section className="card-surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#1A421F]">Difficulty Overview</h2>
            <Link to="/custom" className="text-xs font-medium text-[#1B5B0F] hover:underline">
              Pick level
            </Link>
          </div>
          <div className="mt-5 space-y-4">
            {DIFFICULTIES.map((diff) => {
              const info = DIFFICULTY_INFO[diff];
              const record = stats.byDifficulty[diff];
              const attempted = record?.attempted ?? 0;
              const acc = calcAccuracy(record?.correct ?? 0, attempted);
              return (
                <div key={diff} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <DifficultyBadge difficulty={diff} />
                      <span className="text-[#48741F]">{info.digitHint}</span>
                    </div>
                    <span className="font-mono font-medium text-[#1A421F] tabular-nums">
                      {attempted > 0 ? `${acc}%` : '—'}
                    </span>
                  </div>
                  <ProgressBar
                    value={attempted > 0 ? acc : 0}
                    tone={attempted === 0 ? 'muted' : acc >= 75 ? 'success' : 'sage'}
                    height="sm"
                    label={`${info.label} accuracy`}
                  />
                </div>
              );
            })}
          </div>
        </section>

        <section className="card-surface p-6 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#1A421F]">Recent Activity</h2>
            <Link to="/statistics" className="text-xs font-medium text-[#1B5B0F] hover:underline">
              Full statistics
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#C1D1A0] bg-[#FFFFFF] px-5 py-8 text-center">
              <p className="text-sm font-medium text-[#1A421F]">No practice history yet</p>
              <p className="mt-1 text-xs text-[#48741F]">
                Start a Quick Practice session to see your conversions and accuracy here.
              </p>
              <Link
                to="/practice/quick"
                className="btn-secondary mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                Quick Practice
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[#C1D1A0]/80">
              {recent.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.isCorrect ? (
                      <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-[#63955A]" />
                    ) : (
                      <XCircle
                        className={`h-4.5 w-4.5 shrink-0 ${
                          item.skipped ? 'text-[#48741F]' : 'text-[#587C25]'
                        }`}
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-medium text-[#1A421F] sm:text-[13px]">
                        ({formatGroupedSource(item.source, item.from)})
                        <sub>{item.from}</sub> → {BASE_INFO[item.to].label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#48741F]">
                        {item.skipped ? 'Skipped' : item.isCorrect ? 'Correct' : 'Missed'} ·{' '}
                        {item.mode} · {formatRelativeTime(item.timestamp)}
                      </p>
                    </div>
                  </div>
                  <DifficultyBadge difficulty={item.difficulty} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
