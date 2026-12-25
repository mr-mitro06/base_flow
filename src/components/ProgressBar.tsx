import { motion } from 'framer-motion';

interface ProgressBarProps {
  value: number; // 0 to 100
  tone?: 'sage' | 'success' | 'error' | 'muted' | 'light';
  height?: 'sm' | 'md' | 'lg';
  label?: string;
}

const TONE_CLASS: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  sage: 'bg-[#6D9F62]',
  success: 'bg-[#63955A]',
  error: 'bg-[#587C25]',
  muted: 'bg-[#B6CA97]',
  light: 'bg-[#FFFFFF]',
};

const HEIGHT_CLASS: Record<NonNullable<ProgressBarProps['height']>, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-3',
};

export function ProgressBar({
  value,
  tone = 'sage',
  height = 'md',
  label,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={`w-full overflow-hidden rounded-full ${tone === 'light' ? 'bg-white/25' : 'bg-[#CADBA5]/35'} ${HEIGHT_CLASS[height]}`}
    >
      <motion.div
        className={`h-full rounded-full ${TONE_CLASS[tone]}`}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
