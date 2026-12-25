import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { BASE_INFO, type Base } from '../engine/converter.ts';

interface AnswerInputProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  targetBase: Base;
  disabled?: boolean;
  errorMessage?: string;
  status?: 'idle' | 'correct' | 'error';
  shakeTick?: number;
  autoFocusKey?: string;
}

export function AnswerInput({
  value,
  onChange,
  onSubmit,
  targetBase,
  disabled = false,
  errorMessage,
  status = 'idle',
  shakeTick = 0,
  autoFocusKey,
}: AnswerInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const info = BASE_INFO[targetBase];

  useEffect(() => {
    if (!disabled && autoFocusKey) {
      inputRef.current?.focus();
    }
  }, [autoFocusKey, disabled]);

  const borderClass =
    status === 'correct'
      ? 'border-[#6D9B72] bg-[#6D9B72]/5 ring-2 ring-[#6D9B72]/15'
      : status === 'error' || errorMessage
        ? 'border-[#D97979] bg-[#D97979]/5 ring-2 ring-[#D97979]/15'
        : 'border-[#E6EAE2] bg-white focus-within:border-[#87977A] focus-within:ring-4 focus-within:ring-[#87977A]/15';

  return (
    <div className="w-full">
      <motion.div
        key={shakeTick}
        animate={shakeTick > 0 ? { x: [0, -7, 7, -5, 4, 0] } : undefined}
        transition={{ duration: 0.32, ease: 'easeOut' }}
        className={`relative flex items-center rounded-2xl border px-4 py-3.5 transition-all duration-200 ${borderClass}`}
      >
        <input
          ref={inputRef}
          id="answer-input"
          name="answer"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onSubmit();
            }
          }}
          disabled={disabled}
          placeholder={`Enter ${info.label} answer`}
          aria-label={`Answer in ${info.label}`}
          aria-invalid={Boolean(errorMessage || status === 'error')}
          inputMode={targetBase === 16 ? 'text' : 'numeric'}
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="w-full bg-transparent pr-14 font-mono text-xl font-medium tracking-wider text-[#252B25] placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:tracking-normal placeholder:text-[#858C82]/75 focus:outline-none disabled:cursor-not-allowed disabled:opacity-75 sm:text-2xl"
        />
        {value && !disabled && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              inputRef.current?.focus();
            }}
            aria-label="Clear answer"
            className="absolute right-12 flex h-7 w-7 items-center justify-center rounded-full text-[#858C82] transition hover:bg-[#E8EDE3] hover:text-[#252B25]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none select-none rounded-lg bg-[#E8EDE3] px-2 py-0.5 font-mono text-xs font-semibold text-[#596B50]"
        >
          {info.shortLabel}
        </span>
      </motion.div>

      <div className="mt-2 flex items-center justify-between gap-3 px-1 text-xs">
        {errorMessage ? (
          <span className="font-medium text-[#C25E5E]" role="alert">
            {errorMessage}
          </span>
        ) : (
          <span className="text-[#858C82]">
            Allowed digits: <span className="font-mono text-[#596B50]">{info.digits}</span>
            {targetBase === 16 ? ' (case-insensitive)' : ''}
            {targetBase !== 10 ? ' · spaces ignored' : ''}
          </span>
        )}
      </div>
    </div>
  );
}
