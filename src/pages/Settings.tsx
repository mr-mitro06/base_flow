import { motion } from 'framer-motion';
import { Download, Trash2, Wifi, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DIFFICULTIES, DIFFICULTY_INFO } from '../engine/difficulty.ts';
import { useProgress } from '../hooks/useProgress.tsx';

const DAILY_PRESETS = [10, 20, 30] as const;
const ADVANCE_DELAYS = [
  { ms: 1000, label: '1.0s' },
  { ms: 1600, label: '1.6s' },
  { ms: 2500, label: '2.5s' },
  { ms: 4000, label: '4.0s' },
] as const;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function Settings() {
  const { state, updateSettings, resetAllProgress } = useProgress();
  const { settings } = state;

  const [customGoal, setCustomGoal] = useState(
    DAILY_PRESETS.includes(settings.dailyGoal as 10 | 20 | 30)
      ? ''
      : String(settings.dailyGoal),
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installedNotice, setInstalledNotice] = useState(false);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === 'accepted') {
      setInstalledNotice(true);
      setInstallEvent(null);
    }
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
          Preferences
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
          Settings
        </h1>
        <p className="mt-1.5 text-sm text-white/85">
          All settings and progress are stored locally in your browser — no account needed.
        </p>
      </div>

      {/* Daily Goal */}
      <section className="card-surface space-y-4 p-6">
        <div>
          <h2 className="text-base font-semibold text-[#1A421F]">Daily Goal</h2>
          <p className="mt-0.5 text-xs text-[#48741F]">
            Choose how many conversion questions you want to finish each day.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {DAILY_PRESETS.map((goal) => (
            <button
              key={goal}
              type="button"
              onClick={() => {
                updateSettings({ dailyGoal: goal });
                setCustomGoal('');
              }}
              className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                settings.dailyGoal === goal && !customGoal
                  ? 'border-[#1B5B0F] bg-[#CADBA5] text-[#1A421F]'
                  : 'border-[#C1D1A0] bg-white text-[#3B6A1C] hover:bg-[#FFFFFF]'
              }`}
            >
              {goal} questions
            </button>
          ))}
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={200}
              placeholder="Custom"
              value={customGoal}
              onChange={(e) => {
                setCustomGoal(e.target.value);
                const parsed = parseInt(e.target.value, 10);
                if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 200) {
                  updateSettings({ dailyGoal: parsed });
                }
              }}
              aria-label="Custom daily goal"
              className="w-24 rounded-xl border border-[#C1D1A0] bg-white px-3 py-2 font-mono text-sm text-[#1A421F] placeholder:font-sans placeholder:text-[#48741F] focus:border-[#6D9F62] focus:outline-none focus:ring-2 focus:ring-[#6D9F62]/15"
            />
          </div>
        </div>
      </section>

      {/* Practice Behavior */}
      <section className="card-surface divide-y divide-[#C1D1A0]/80 p-6">
        <div className="flex items-center justify-between gap-4 pb-5">
          <div>
            <h2 className="text-sm font-semibold text-[#1A421F]">Adaptive Weakness Mode</h2>
            <p className="mt-0.5 text-xs text-[#48741F]">
              Gradually increases questions from directions where your accuracy is lower, and
              occasionally resurfaces missed questions.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-label="Adaptive Weakness Mode"
            aria-checked={settings.adaptiveEnabled}
            onClick={() => updateSettings({ adaptiveEnabled: !settings.adaptiveEnabled })}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              settings.adaptiveEnabled ? 'bg-[#1B5B0F]' : 'bg-[#C1D1A0]'
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                settings.adaptiveEnabled ? 'left-6' : 'left-1'
              }`}
            />
          </button>
        </div>

        <div className="space-y-3 py-5">
          <div>
            <h2 className="text-sm font-semibold text-[#1A421F]">Default Difficulty</h2>
            <p className="mt-0.5 text-xs text-[#48741F]">
              Used by Practice Arena, Custom Practice, and tutorial practice launches.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {(['mixed', ...DIFFICULTIES] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => updateSettings({ defaultDifficulty: diff })}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  settings.defaultDifficulty === diff
                    ? 'border-[#1B5B0F] bg-[#1B5B0F] text-white'
                    : 'border-[#C1D1A0] bg-white text-[#3B6A1C] hover:bg-[#FFFFFF]'
                }`}
              >
                {diff === 'mixed' ? 'Mixed' : DIFFICULTY_INFO[diff].label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 pt-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-[#1A421F]">
                Auto-advance on correct answer
              </h2>
              <p className="mt-0.5 text-xs text-[#48741F]">
                Loads the next question automatically after a brief pause (paused if you open
                Explanation).
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Auto-advance on correct answer"
              aria-checked={settings.autoAdvance}
              onClick={() => updateSettings({ autoAdvance: !settings.autoAdvance })}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                settings.autoAdvance ? 'bg-[#1B5B0F]' : 'bg-[#C1D1A0]'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                  settings.autoAdvance ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>

          {settings.autoAdvance && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs text-[#48741F]">Delay:</span>
              {ADVANCE_DELAYS.map(({ ms, label }) => (
                <button
                  key={ms}
                  type="button"
                  onClick={() => updateSettings({ autoAdvanceMs: ms })}
                  className={`rounded-xl border px-3 py-1.5 font-mono text-xs transition ${
                    settings.autoAdvanceMs === ms
                      ? 'border-[#1B5B0F] bg-[#CADBA5] text-[#1A421F]'
                      : 'border-[#C1D1A0] bg-white text-[#3B6A1C] hover:bg-[#FFFFFF]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Offline / PWA */}
      <section className="card-surface flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-3.5">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
              isOnline
                ? 'bg-[#63955A]/12 text-[#1B5612]'
                : 'bg-[#CADBA5] text-[#1B5B0F]'
            }`}
          >
            {isOnline ? <Wifi className="h-4.5 w-4.5" /> : <WifiOff className="h-4.5 w-4.5" />}
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[#1A421F]">
              {isOnline ? 'Online & offline-ready' : 'Working offline'}
            </h2>
            <p className="text-xs text-[#48741F]">
              {installedNotice
                ? 'BASEFLOW is installed on your device.'
                : 'After your first load, BASEFLOW runs offline with local storage.'}
            </p>
          </div>
        </div>

        {installEvent && (
          <button
            type="button"
            onClick={handleInstall}
            className="btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Install App
          </button>
        )}
      </section>

      {/* Reset */}
      <section className="card-surface flex flex-wrap items-center justify-between gap-4 border-[#587C25]/25 p-6">
        <div>
          <h2 className="text-sm font-semibold text-[#1A421F]">Reset local progress</h2>
          <p className="mt-0.5 text-xs text-[#48741F]">
            Clears statistics, streaks, daily progress, mistakes, bookmarks, and saved session.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#587C25]/35 bg-[#587C25]/8 px-4 py-2 text-xs font-semibold text-[#2A6314] transition hover:bg-[#587C25]/15"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reset Data
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="btn-secondary px-3 py-2 text-xs"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                resetAllProgress();
                setConfirmReset(false);
              }}
              className="rounded-xl bg-[#587C25] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1A4720]"
            >
              Confirm Reset
            </button>
          </div>
        )}
      </section>
    </motion.div>
  );
}
