import { type LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

interface StatCardProps {
  label: string;
  value: number;
  suffix?: string;
  hint?: string;
  icon?: LucideIcon;
  tone?: 'default' | 'sage' | 'success';
  delay?: number;
}

function useAnimatedNumber(target: number, durationMs = 550): number {
  const [display, setDisplay] = useState(target);
  const previousRef = useRef(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      previousRef.current = target;
      setDisplay(target);
      return;
    }

    const from = previousRef.current;
    const delta = target - from;
    if (delta === 0) return;

    const start = performance.now();
    let frameId = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + delta * eased));
      if (t < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        previousRef.current = target;
      }
    };
    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs]);

  return display;
}

export function StatCard({
  label,
  value,
  suffix = '',
  hint,
  icon: Icon,
  tone = 'default',
  delay = 0,
}: StatCardProps) {
  const animated = useAnimatedNumber(value);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: [0.22, 1, 0.36, 1] }}
      className="card-surface flex flex-col justify-between p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#48741F]">
          {label}
        </span>
        {Icon && (
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl ${
              tone === 'success'
                ? 'bg-[#63955A]/12 text-[#63955A]'
                : 'bg-[#CADBA5] text-[#1B5B0F]'
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={1.85} />
          </span>
        )}
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="font-mono text-3xl font-semibold tracking-tight text-[#1A421F] tabular-nums">
          {animated}
          {suffix}
        </span>
      </div>
      {hint && <p className="mt-1.5 text-xs text-[#48741F]">{hint}</p>}
    </motion.div>
  );
}
