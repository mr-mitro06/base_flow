import type { Difficulty } from '../engine/difficulty.ts';

const BADGE_STYLES: Record<Difficulty, string> = {
  easy: 'bg-[#6D9B72]/12 text-[#4E7A53] border-[#6D9B72]/20',
  medium: 'bg-[#87977A]/15 text-[#596B50] border-[#87977A]/25',
  hard: 'bg-[#B48A5A]/14 text-[#7D5B34] border-[#B48A5A]/22',
  expert: 'bg-[#D97979]/14 text-[#A44A4A] border-[#D97979]/24',
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${BADGE_STYLES[difficulty]}`}
    >
      {difficulty}
    </span>
  );
}
