import { motion } from 'framer-motion';

interface ProgressBarProps {
  value: number; // 0 to 100
  tone?: 'sage' | 'success' | 'error' | 'muted';
  height?: 'sm' | 'md' | 'lg';
  label?: string;
}

const TONE_CLASS: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  sage: 'bg-[#87977A]',
  success: 'bg-[#6D9B72]',
  error: 'bg-[#D97979]',
  muted: 'bg-[#C4CBBF]',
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
      className={`w-full overflow-hidden rounded-full bg-[#E8EDE3] ${HEIGHT_CLASS[height]}`}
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
