import React from 'react';
import { motion } from 'framer-motion';
import { Camera, Sun, Sunset, Moon, Package, PauseCircle } from 'lucide-react';
import type { Language, Medicine, TimeOfDay } from '../types';
import type { TranslationStrings } from '../data/translations';
import PillIllustration from './PillIllustration';

interface MedicineCardsProps {
  medicines: Medicine[];
  selectedMedicine: Medicine | null;
  onSelectMedicine: (med: Medicine) => void;
  onOpenScan: () => void;
  language: Language;
  translations: TranslationStrings;
}

const timeIcons: Record<TimeOfDay, React.FC<{ className?: string }>> = {
  morning: Sun,
  afternoon: Sunset,
  night: Moon,
};

const timeColors: Record<TimeOfDay, string> = {
  morning: 'bg-amber-100 text-[#92400E]',
  afternoon: 'bg-orange-100 text-[#9A3412]',
  night: 'bg-purple-100 text-[#6B21A8]',
};

const MedicineCards: React.FC<MedicineCardsProps> = ({
  medicines,
  selectedMedicine,
  onSelectMedicine,
  onOpenScan,
  language,
  translations,
}) => {
  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-bold text-[#111827] px-1">
        {translations.selectMedicine}
      </h2>

      {/* Scan Prescription / Strip Trigger */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={onOpenScan}
        className="w-full relative overflow-hidden rounded-2xl border-2 border-dashed border-[#2B5B3E]/45 bg-gradient-to-br from-[#EEF4EF] to-[#F5F2EA] p-4 min-h-[72px] flex items-center gap-4 hover:border-[#2B5B3E] transition-colors"
      >
        <div className="w-14 h-14 rounded-2xl bg-[#2B5B3E]/15 flex items-center justify-center flex-shrink-0">
          <Camera className="w-7 h-7 text-[#2B5B3E]" strokeWidth={2} />
        </div>
        <div className="text-left">
          <p className="text-lg font-bold text-[#1E422C]">{translations.scanPrescription}</p>
          <p className="text-base text-[#2B5B3E] mt-0.5">{translations.scanSubtitle}</p>
        </div>
      </motion.button>

      {/* Medicine Cabinet Cards */}
      <div className="space-y-3">
        {medicines.map((med) => {
          const isSelected = selectedMedicine?.id === med.id;
          const info = med.localizedInfo[language];
          const isLowStock = med.stockRemaining <= 3;

          return (
            <motion.button
              key={med.id}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectMedicine(med)}
              className={`relative w-full text-left rounded-2xl border-2 p-4 min-h-[84px] transition-colors duration-200 ${
                med.paused
                  ? 'opacity-70 border-[#DDD6CA] bg-[#F3EFE6]'
                  : isSelected
                  ? 'border-[#2B5B3E] bg-[#EEF4EF] shadow-[0_10px_24px_-10px_rgba(43,91,62,0.22)]'
                  : 'border-[#DDD6CA] bg-[#FDFCF9] hover:border-[#2B5B3E]/55'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex-shrink-0 flex items-center justify-center w-16 h-14 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-[#FDFCF9] border-[#2B5B3E]/30'
                      : 'bg-[#F3EFE6] border-[#DDD6CA]'
                  }`}
                >
                  <PillIllustration shape={med.pillShape} color={med.pillColor} size={32} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-lg font-bold text-[#111827] leading-tight">
                      {info.name}
                    </p>
                    <span
                      className={`flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-bold tabular-nums ${
                        isLowStock
                          ? 'bg-amber-100 text-[#78350F] border border-amber-300'
                          : 'bg-emerald-50 text-[#065F46] border border-emerald-300'
                      }`}
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>
                        {med.stockRemaining} {translations.tabletsLeft}
                        {isLowStock ? ` · ${translations.lowStock}` : ''}
                      </span>
                    </span>
                  </div>

                  <p className={`text-base mt-0.5 ${isSelected ? 'text-[#1E422C]' : 'text-[#4B5563]'}`}>
                    {med.pillColorName} · {info.condition}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {med.doseTimes.map((time) => {
                      const Icon = timeIcons[time];
                      return (
                        <span
                          key={time}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-semibold ${timeColors[time]}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {translations[time]}
                        </span>
                      );
                    })}

                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-semibold bg-[#F3EFE6] text-[#374151]">
                      {med.mealTiming === 'before_food'
                        ? translations.beforeFood
                        : med.mealTiming === 'with_food'
                        ? translations.withFood
                        : translations.afterFood}
                    </span>

                    {med.courseType === 'fixed_days' && med.courseDays ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-semibold bg-purple-100 text-[#6B21A8]">
                        {med.courseDays} {translations.day}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-semibold bg-[#DCEAD9] text-[#1E422C]">
                        {translations.ongoing}
                      </span>
                    )}

                    {med.paused && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-sm font-bold bg-stone-200 text-[#1F2937]">
                        <PauseCircle className="w-3.5 h-3.5" />
                        {translations.pausedLabel}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};

export default MedicineCards;
