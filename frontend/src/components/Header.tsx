import React from 'react';
import { motion } from 'framer-motion';
import { Pill, Phone, Languages, ClipboardList } from 'lucide-react';
import type { Language } from '../types';
import type { TranslationStrings } from '../data/translations';

interface HeaderProps {
  language: Language;
  onSimulateCall: () => void;
  onToggleLanguage: () => void;
  onOpenDoctorLog: () => void;
  symptomCount: number;
  translations: TranslationStrings;
}

const langLabels: Record<Language, string> = {
  hi: 'हिं',
  mr: 'मरा',
  ta: 'த',
  en: 'EN',
};

const Header: React.FC<HeaderProps> = ({
  language,
  onSimulateCall,
  onToggleLanguage,
  onOpenDoctorLog,
  symptomCount,
  translations,
}) => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-30 bg-[#FDFCF9]/95 backdrop-blur-md border-b border-[#DDD6CA] px-3.5 py-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#2B5B3E] flex items-center justify-center shadow-sm flex-shrink-0">
            <Pill className="w-5 h-5 text-[#FDFCF9]" strokeWidth={2.5} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#111827] leading-tight tracking-tight">
            {translations.appName}
          </h1>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onSimulateCall}
            className="relative flex items-center gap-1.5 px-3.5 min-h-[48px] rounded-full bg-[#EEF4EF] border border-[#2B5B3E]/35 text-[#1E422C] text-sm font-bold shadow-sm hover:bg-[#E2ECE4] transition-colors"
          >
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-[#2B5B3E]/25 pointer-events-none"
              animate={{ scale: [1, 1.06, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            />
            <Phone className="w-4 h-4 shrink-0 text-[#2B5B3E]" strokeWidth={2.5} />
            <span className="whitespace-nowrap">{translations.simulateCall}</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onToggleLanguage}
            aria-label={translations.chooseLanguage}
            className="flex items-center gap-1.5 px-3 min-h-[48px] min-w-[48px] rounded-full bg-[#F3EFE6] border border-[#DDD6CA] text-[#111827] text-sm font-bold hover:bg-[#EAE3D7]"
          >
            <Languages className="w-4 h-4 text-[#2B5B3E]" />
            <span>{langLabels[language]}</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={onOpenDoctorLog}
            aria-label={translations.doctorLog}
            className="relative w-12 h-12 rounded-full bg-[#F3EFE6] border border-[#DDD6CA] flex items-center justify-center text-[#111827] hover:bg-[#EAE3D7]"
          >
            <ClipboardList className="w-5 h-5" />
            {symptomCount > 0 && (
              <span
                aria-label={`${symptomCount}`}
                className="absolute top-1.5 right-1.5 w-3 h-3 rounded-full bg-[#B45309] ring-2 ring-[#FDFCF9]"
              />
            )}
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
