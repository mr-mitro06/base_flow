import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { BASE_INFO, buildExplanation, type Base } from '../engine/converter.ts';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
  source: string;
  from: Base;
  to: Base;
}

export function FeedbackModal({ open, onClose, source, from, to }: FeedbackModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const explanation = open ? buildExplanation(source, from, to) : null;

  return (
    <AnimatePresence>
      {open && explanation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="explanation-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#252B25]/25 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative z-10 flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[#E6EAE2] bg-white shadow-2xl shadow-[#252B25]/10"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E6EAE2] px-6 py-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#858C82]">
                  {explanation.method}
                </p>
                <h2
                  id="explanation-title"
                  className="mt-1 flex flex-wrap items-center gap-2 font-mono text-lg font-semibold text-[#252B25]"
                >
                  <span>{explanation.sourceDisplay}</span>
                  <ArrowRight className="h-4 w-4 text-[#87977A]" />
                  <span>{BASE_INFO[to].label}</span>
                </h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close explanation"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#858C82] transition hover:bg-[#E8EDE3] hover:text-[#252B25]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-5">
              <div className="space-y-5">
                {explanation.steps.map((step, idx) => (
                  <div key={idx} className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8EDE3] text-xs font-semibold text-[#596B50]">
                        {idx + 1}
                      </span>
                      <h3 className="text-sm font-semibold text-[#252B25]">{step.title}</h3>
                    </div>
                    <p className="text-xs leading-relaxed text-[#858C82]">{step.detail}</p>
                    <div className="rounded-2xl border border-[#E6EAE2] bg-[#F7F8F4] p-4 font-mono text-xs leading-7 text-[#252B25] sm:text-[13px]">
                      {step.lines.map((line, lineIdx) => (
                        <div key={lineIdx} className="break-all">
                          {line}
                        </div>
                      ))}
                      {step.summary && (
                        <div className="mt-2 border-t border-[#E6EAE2] pt-2 font-semibold text-[#596B50]">
                          {step.summary}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between rounded-2xl bg-[#E8EDE3]/80 px-5 py-3.5">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[#596B50]">
                  Final Answer
                </span>
                <span className="font-mono text-lg font-semibold text-[#252B25]">
                  {explanation.answerDisplay}
                </span>
              </div>
            </div>

            <div className="border-t border-[#E6EAE2] px-6 py-4 text-right">
              <button type="button" onClick={onClose} className="btn-primary px-5 py-2 text-sm">
                Done
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
