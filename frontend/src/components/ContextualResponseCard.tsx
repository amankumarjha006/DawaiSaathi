import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert,
  Stethoscope,
  Package,
  PlusCircle,
  CalendarCheck,
  Sparkles,
  CheckCircle2,
  X,
} from 'lucide-react';
import type { ContextualCardState, Language } from '../types';
import type { TranslationStrings } from '../data/translations';
import DosageCard from './DosageCard';
import PillIllustration from './PillIllustration';

interface ContextualResponseCardProps {
  card: ContextualCardState | null;
  language: Language;
  translations: TranslationStrings;
  onClose: () => void;
  onSpeakAgain: () => void;
  onRefill10: (medicineId: string) => void;
}

const ContextualResponseCard: React.FC<ContextualResponseCardProps> = ({
  card,
  language,
  translations,
  onClose,
  onSpeakAgain,
  onRefill10,
}) => {
  if (card?.intent === 'ask_timing' && card.medicine) {
    return (
      <div aria-live="polite">
        <DosageCard
          medicine={card.medicine}
          language={language}
          translations={translations}
          isVisible={true}
          onClose={onClose}
          onSpeakAgain={onSpeakAgain}
        />
      </div>
    );
  }

  return (
    <div aria-live="polite">
      <AnimatePresence mode="wait">
        {card && card.intent === 'add_medicine' && card.medicine && (
          <motion.section
            key={`added-${card.medicine.id}`}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl bg-[#FDFCF9] border-2 border-[#047857]/45 shadow-lg p-5 relative"
          >
            <button
              onClick={onClose}
              aria-label={translations.closeLabel}
              className="absolute top-3 right-3 w-12 h-12 rounded-full bg-[#F3EFE6] border border-[#DDD6CA] flex items-center justify-center text-[#111827]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-[#065F46] text-base font-bold mb-2 pr-14">
              <PlusCircle className="w-5 h-5" />
              <span>{translations.newMedicineAdded}</span>
            </div>

            <div className="flex items-center gap-3.5 pr-12">
              <div className="w-16 h-14 rounded-2xl bg-[#F3EFE6] border border-[#DDD6CA] flex items-center justify-center">
                <PillIllustration
                  shape={card.medicine.pillShape}
                  color={card.medicine.pillColor}
                  size={34}
                />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#111827]">
                  {card.medicine.localizedInfo[language].name}
                </h3>
                <p className="text-base text-[#374151]">
                  {card.medicine.doseTimes.map((d) => translations[d]).join(' • ')} ·{' '}
                  {card.medicine.mealTiming === 'before_food'
                    ? translations.beforeFood
                    : translations.afterFood}{' '}
                  ·{' '}
                  {card.medicine.courseDays
                    ? `${card.medicine.courseDays} ${translations.day}`
                    : translations.ongoing}
                </p>
              </div>
            </div>

            <p className="mt-3 text-lg text-[#111827] bg-[#F3EFE6] rounded-2xl p-4 leading-relaxed">
              {card.spokenText}
            </p>
          </motion.section>
        )}

        {card &&
          (card.intent === 'check_stock' || card.intent === 'log_refill') &&
          card.medicine && (
            <motion.section
              key={`stock-${card.medicine.id}-${card.medicine.stockRemaining}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className={`rounded-3xl bg-[#FDFCF9] border-2 shadow-lg p-5 relative ${
                card.medicine.stockRemaining <= 3 ? 'border-[#B45309]' : 'border-[#2B5B3E]/35'
              }`}
            >
              <button
                onClick={onClose}
                aria-label={translations.closeLabel}
                className="absolute top-3 right-3 w-12 h-12 rounded-full bg-[#F3EFE6] border border-[#DDD6CA] flex items-center justify-center text-[#111827]"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 text-base font-bold mb-2 pr-14">
                <Package
                  className={`w-5 h-5 ${
                    card.medicine.stockRemaining <= 3 ? 'text-[#92400E]' : 'text-[#2B5B3E]'
                  }`}
                />
                <span
                  className={
                    card.medicine.stockRemaining <= 3 ? 'text-[#92400E]' : 'text-[#2B5B3E]'
                  }
                >
                  {card.medicine.localizedInfo[language].name}
                </span>
              </div>

              <div className="flex items-baseline justify-between mt-1 pr-14">
                <span className="text-2xl font-bold text-[#111827] tabular-nums">
                  {card.medicine.stockRemaining} {translations.tabletsLeft}
                </span>
                {card.medicine.stockRemaining <= 3 && (
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-[#78350F] border border-amber-300 text-sm font-bold">
                    {translations.lowStock}
                  </span>
                )}
              </div>

              <div className="mt-3 h-3.5 rounded-full bg-[#F3EFE6] border border-[#DDD6CA] overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{
                    scaleX: Math.min(1, Math.max(0.08, card.medicine.stockRemaining / 12)),
                  }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className={`h-full w-full origin-left rounded-full ${
                    card.medicine.stockRemaining <= 3 ? 'bg-[#B45309]' : 'bg-[#047857]'
                  }`}
                />
              </div>

              <p className="mt-3 text-lg text-[#111827] leading-relaxed">{card.spokenText}</p>

              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => onRefill10(card.medicine!.id)}
                className="mt-3 w-full min-h-[56px] rounded-2xl bg-[#2B5B3E] hover:bg-[#1E422C] text-[#FDFCF9] font-bold text-lg flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-5 h-5" />
                <span>{translations.refill10}</span>
              </motion.button>
            </motion.section>
          )}

        {card && card.intent === 'safety_advice' && (
          <motion.section
            key="safety-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl bg-[#FFF8EB] border-2 border-[#B45309] shadow-md p-5 relative"
          >
            <button
              onClick={onClose}
              aria-label={translations.closeLabel}
              className="absolute top-3 right-3 w-12 h-12 rounded-full bg-[#FDFCF9] border border-amber-300 flex items-center justify-center text-[#111827]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-[#78350F] font-bold text-lg mb-2 pr-14">
              <ShieldAlert className="w-6 h-6 flex-shrink-0" />
              <span>{translations.safetyTitle}</span>
            </div>

            <p className="text-lg font-medium text-[#111827] leading-relaxed">{card.spokenText}</p>
            <p className="mt-3 text-base font-semibold text-[#78350F] border-t border-amber-300 pt-2.5">
              {translations.safetyDisclaimer}
            </p>
          </motion.section>
        )}

        {card && card.intent === 'log_symptom' && (
          <motion.section
            key="symptom-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl bg-[#FDFCF9] border-2 border-[#2B5B3E]/40 shadow-lg p-5 relative"
          >
            <button
              onClick={onClose}
              aria-label={translations.closeLabel}
              className="absolute top-3 right-3 w-12 h-12 rounded-full bg-[#F3EFE6] border border-[#DDD6CA] flex items-center justify-center text-[#111827]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-[#1E422C] font-bold text-lg mb-2 pr-14">
              <Stethoscope className="w-6 h-6 flex-shrink-0" />
              <span>{translations.symptomSavedTitle}</span>
            </div>

            {card.symptomEntry?.linkedMedicine && (
              <span className="inline-block mb-2 px-3 py-1 rounded-full bg-[#FFF8EB] border border-amber-300 text-[#78350F] text-sm font-bold">
                {translations.crossReferenced}: {card.symptomEntry.linkedMedicine}
              </span>
            )}

            <p className="text-lg font-medium text-[#111827] leading-relaxed">{card.spokenText}</p>
          </motion.section>
        )}

        {card &&
          card.intent !== 'add_medicine' &&
          card.intent !== 'check_stock' &&
          card.intent !== 'log_refill' &&
          card.intent !== 'safety_advice' &&
          card.intent !== 'log_symptom' && (
            <motion.section
              key={`info-${card.intent}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-3xl bg-[#FDFCF9] border border-[#DDD6CA] shadow-sm p-5 relative"
            >
              <button
                onClick={onClose}
                aria-label={translations.closeLabel}
                className="absolute top-3 right-3 w-12 h-12 rounded-full bg-[#F3EFE6] border border-[#DDD6CA] flex items-center justify-center text-[#111827]"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 text-[#1E422C] font-bold text-base mb-1.5 pr-14">
                {card.intent === 'schedule_summary' ? (
                  <CalendarCheck className="w-5 h-5" />
                ) : card.intent === 'confirm_taken' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#047857]" />
                ) : (
                  <Sparkles className="w-5 h-5" />
                )}
                <span>
                  {card.intent === 'schedule_summary'
                    ? translations.scheduleSummaryTitle
                    : translations.appName}
                </span>
              </div>
              <p className="text-lg font-medium text-[#111827] leading-relaxed">{card.spokenText}</p>
            </motion.section>
          )}
      </AnimatePresence>
    </div>
  );
};

export default ContextualResponseCard;
