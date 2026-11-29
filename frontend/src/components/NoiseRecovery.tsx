import React, { useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Check, Clock, X } from 'lucide-react';
import type { Language } from '../types';
import type { TranslationStrings } from '../data/translations';
import { useDialogA11y } from '../hooks/useDialogA11y';

interface NoiseRecoveryProps {
  isOpen: boolean;
  onTookIt: () => void;
  onSnooze: () => void;
  onDismiss?: () => void;
  language: Language;
  translations: TranslationStrings;
  question?: string;
}

const NoiseRecovery: React.FC<NoiseRecoveryProps> = ({
  isOpen,
  onTookIt,
  onSnooze,
  onDismiss,
  translations,
  question,
}) => {
  const titleId = useId();
  useDialogA11y(isOpen, () => onDismiss?.());

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-x-0 bottom-4 sm:bottom-8 z-40 flex justify-center px-3 pointer-events-none">
          <motion.div
            key="noise-recovery"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 60 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto w-full max-w-[404px] rounded-3xl bg-[#FFF8EB] border-2 border-[#B45309] shadow-2xl p-5"
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-full bg-amber-200/70 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-[#92400E]" />
              </div>
              <p id={titleId} className="flex-1 text-lg font-bold text-[#111827] leading-snug">
                {question || translations.noiseRecoveryQuestion}
              </p>
              {onDismiss && (
                <button
                  onClick={onDismiss}
                  aria-label={translations.dismissLabel}
                  className="w-12 h-12 rounded-full flex items-center justify-center text-[#111827] hover:bg-amber-200/60 flex-shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={onTookIt}
                className="min-h-[56px] rounded-2xl bg-[#047857] hover:bg-[#065F46] text-[#FDFCF9] font-bold text-lg flex items-center justify-center gap-2 shadow-sm"
              >
                <Check className="w-5 h-5" strokeWidth={3} />
                <span>{translations.tookIt}</span>
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={onSnooze}
                className="min-h-[56px] rounded-2xl bg-[#B45309] hover:bg-[#92400E] text-[#FDFCF9] font-bold text-lg flex items-center justify-center gap-2 shadow-sm"
              >
                <Clock className="w-5 h-5" />
                <span>{translations.snooze15}</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default NoiseRecovery;
