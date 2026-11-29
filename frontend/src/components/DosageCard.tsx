import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Sunset, Moon, Calendar, Volume2, X, Utensils } from 'lucide-react';
import type { Language, Medicine, TimeOfDay, MealTiming } from '../types';
import type { TranslationStrings } from '../data/translations';
import PillIllustration from './PillIllustration';

interface DosageCardProps {
  medicine: Medicine | null;
  language: Language;
  translations: TranslationStrings;
  isVisible: boolean;
  onClose: () => void;
  onSpeakAgain?: () => void;
}

const timeBadgeMeta: Record<
  TimeOfDay,
  { Icon: React.FC<{ className?: string }>; bg: string; text: string }
> = {
  morning: { Icon: Sun, bg: 'bg-[#FFF8EB] border-amber-300', text: 'text-[#92400E]' },
  afternoon: { Icon: Sunset, bg: 'bg-[#FFF3E6] border-orange-300', text: 'text-[#9A3412]' },
  night: { Icon: Moon, bg: 'bg-[#F5EFFA] border-purple-300', text: 'text-[#6B21A8]' },
};

const PlateMealIcon: React.FC<{ timing: MealTiming }> = ({ timing }) => {
  const isBefore = timing === 'before_food';
  return (
    <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="2" fill="#FDFCF9" />
      <circle
        cx="14"
        cy="14"
        r="7"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray={isBefore ? '2 2' : undefined}
        fill={isBefore ? 'none' : 'currentColor'}
        fillOpacity={isBefore ? 0 : 0.25}
      />
      {!isBefore && (
        <>
          <circle cx="12" cy="13" r="1.5" fill="currentColor" />
          <circle cx="16.5" cy="14.5" r="1.5" fill="currentColor" />
          <circle cx="14" cy="16.5" r="1.2" fill="currentColor" />
        </>
      )}
    </svg>
  );
};

const DosageCard: React.FC<DosageCardProps> = ({
  medicine,
  language,
  translations,
  isVisible,
  onClose,
  onSpeakAgain,
}) => {
  const info = medicine?.localizedInfo[language];
  const mealLabel = medicine
    ? medicine.mealTiming === 'before_food'
      ? translations.beforeFood
      : medicine.mealTiming === 'with_food'
      ? translations.withFood
      : translations.afterFood
    : '';

  const mealStyle =
    medicine?.mealTiming === 'before_food'
      ? 'bg-[#FFF8EB] border-amber-300 text-[#92400E]'
      : 'bg-[#ECFDF5] border-emerald-300 text-[#065F46]';

  const courseLabel =
    medicine?.courseType === 'fixed_days' && medicine?.courseDays
      ? `${language === 'en' ? 'Day 1 of ' : ''}${medicine.courseDays} ${translations.day}`
      : translations.ongoing;

  return (
    <AnimatePresence>
      {isVisible && medicine && info && (
        <motion.section
          key={`dosage-${medicine.id}`}
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.97 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-[#FDFCF9] border-2 border-[#2B5B3E]/35 shadow-lg shadow-[#2B5B3E]/5 p-5 relative"
        >
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={onClose}
            aria-label={translations.closeLabel}
            className="absolute top-3 right-3 w-12 h-12 rounded-full bg-[#F3EFE6] border border-[#DDD6CA] flex items-center justify-center text-[#111827] hover:bg-[#EAE3D7]"
          >
            <X className="w-5 h-5" />
          </motion.button>

          <div className="flex items-center gap-4 pr-14">
            <div className="w-20 h-16 rounded-2xl bg-[#F3EFE6] border border-[#DDD6CA] flex items-center justify-center flex-shrink-0">
              <PillIllustration shape={medicine.pillShape} color={medicine.pillColor} size={40} />
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-sm font-bold bg-[#EEF4EF] text-[#1E422C] mb-1">
                {info.condition}
              </span>
              <h3 className="text-2xl font-bold text-[#111827] leading-snug">{info.name}</h3>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-[#F3EFE6] border border-[#DDD6CA] p-4">
            <p className="text-lg font-medium text-[#111827] leading-relaxed">
              {info.dosageScript}
            </p>
            {onSpeakAgain && (
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={onSpeakAgain}
                className="mt-3 inline-flex items-center gap-2 px-5 min-h-[48px] rounded-full bg-[#2B5B3E] hover:bg-[#1E422C] text-[#FDFCF9] text-base font-bold shadow-sm transition-colors"
              >
                <Volume2 className="w-5 h-5" />
                <span>{translations.repeat}</span>
              </motion.button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {medicine.doseTimes.map((time) => {
              const { Icon, bg, text } = timeBadgeMeta[time];
              return (
                <div
                  key={time}
                  className={`flex items-center gap-2.5 px-3.5 py-3 rounded-2xl border ${bg} ${text}`}
                >
                  <Icon className="w-6 h-6 flex-shrink-0" />
                  <span className="text-base font-bold">{translations[time]}</span>
                </div>
              );
            })}

            <div className={`flex items-center gap-2.5 px-3.5 py-3 rounded-2xl border ${mealStyle}`}>
              <PlateMealIcon timing={medicine.mealTiming} />
              <span className="text-base font-bold leading-tight">{mealLabel}</span>
            </div>

            <div className="flex items-center gap-2.5 px-3.5 py-3 rounded-2xl border bg-[#F3EFE6] border-[#DDD6CA] text-[#111827]">
              {medicine.courseType === 'fixed_days' ? (
                <Calendar className="w-6 h-6 text-[#2B5B3E] flex-shrink-0" />
              ) : (
                <Utensils className="w-6 h-6 text-[#2B5B3E] flex-shrink-0" />
              )}
              <span className="text-base font-bold leading-tight">{courseLabel}</span>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
};

export default DosageCard;
