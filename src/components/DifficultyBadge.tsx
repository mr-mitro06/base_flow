import type { Difficulty } from '../engine/difficulty.ts';

const BADGE_STYLES: Record<Difficulty, string> = {
  easy: 'bg-[#CADBA5]/55 text-[#2A6314] border-[#ABC190]',
  medium: 'bg-[#98C584]/35 text-[#1B5612] border-[#78A86C]',
  hard: 'bg-[#67842A]/20 text-[#1B5115] border-[#587C25]/45',
  expert: 'bg-[#1A421F] text-[#CADBA5] border-[#1A421F]',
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
