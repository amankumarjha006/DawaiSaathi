import React, { useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X } from 'lucide-react';
import type { Language } from '../types';
import type { TranslationStrings } from '../data/translations';
import { useDialogA11y } from '../hooks/useDialogA11y';

interface LanguageSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLanguage: (lang: Language) => void;
  currentLanguage: Language;
  translations: TranslationStrings;
}

const languages: { code: Language; script: string; name: string; greeting: string }[] = [
  { code: 'hi', script: 'हिन्दी', name: 'Hindi', greeting: 'नमस्ते' },
  { code: 'mr', script: 'मराठी', name: 'Marathi', greeting: 'नमस्कार' },
  { code: 'ta', script: 'தமிழ்', name: 'Tamil', greeting: 'வணக்கம்' },
  { code: 'en', script: 'English', name: 'English', greeting: 'Hello' },
];

const modalVariants = {
  hidden: { opacity: 0, scale: 0.94, y: 24 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 28 },
  },
  exit: { opacity: 0, scale: 0.94, y: 24, transition: { duration: 0.18 } },
};

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  isOpen,
  onClose,
  onSelectLanguage,
  currentLanguage,
  translations,
}) => {
  const titleId = useId();
  useDialogA11y(isOpen, onClose);

  const handleSelect = (lang: Language) => {
    onSelectLanguage(lang);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="lang-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="fixed inset-0 z-50 flex items-center justify-center p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose} />

          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 w-full max-w-[390px] bg-[#FDFCF9] border border-[#DDD6CA] rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-5 gap-3">
              <h2 id={titleId} className="text-2xl font-bold text-[#111827]">
                {translations.chooseLanguage}
              </h2>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={onClose}
                aria-label={translations.closeLabel}
                className="w-12 h-12 rounded-full bg-[#F3EFE6] border border-[#DDD6CA] flex items-center justify-center text-[#111827] hover:bg-[#EAE3D7]"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {languages.map((lang) => {
                const isSelected = currentLanguage === lang.code;
                return (
                  <motion.button
                    key={lang.code}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleSelect(lang.code)}
                    className={`relative flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-colors min-h-[126px] ${
                      isSelected
                        ? 'border-[#2B5B3E] bg-[#EEF4EF] shadow-md shadow-[#2B5B3E]/10'
                        : 'border-[#DDD6CA] bg-[#FDFCF9] hover:bg-[#F3EFE6] hover:border-[#2B5B3E]/50'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#2B5B3E] flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 text-[#FDFCF9]" strokeWidth={3} />
                      </span>
                    )}

                    <span className="text-3xl font-bold text-[#111827] leading-tight">
                      {lang.script}
                    </span>
                    <span className="text-base text-[#374151] mt-1 font-semibold">{lang.name}</span>
                    <span className="text-sm text-[#4B5563] mt-0.5">{lang.greeting}</span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LanguageSelector;
