import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Sunset, Moon, Clock, AlertTriangle } from 'lucide-react';
import type { DoseSlot, Language, TimeOfDay } from '../types';
import type { TranslationStrings } from '../data/translations';

interface AdherenceStripProps {
  doses: DoseSlot[];
  language: Language;
  translations: TranslationStrings;
  highlightedSlot?: TimeOfDay | null;
  onSlotTap?: (timeOfDay: TimeOfDay) => void;
  onRescheduleMissed?: (timeOfDay: TimeOfDay) => void;
}

const slotMeta: Record<
  TimeOfDay,
  {
    Icon: React.FC<{ className?: string }>;
    accent: string;
    iconBg: string;
    idleSurface: string;
  }
> = {
  morning: {
    Icon: Sun,
    accent: 'text-[#92400E]',
    iconBg: 'bg-amber-100',
    idleSurface: 'border-amber-200/90 bg-gradient-to-b from-[#FFF8EB] to-[#FDFCF9]',
  },
  afternoon: {
    Icon: Sunset,
    accent: 'text-[#9A3412]',
    iconBg: 'bg-orange-100',
    idleSurface: 'border-orange-200/90 bg-gradient-to-b from-[#FFF3E6] to-[#FDFCF9]',
  },
  night: {
    Icon: Moon,
    accent: 'text-[#6B21A8]',
    iconBg: 'bg-purple-100',
    idleSurface: 'border-purple-200/90 bg-gradient-to-b from-[#F5EFFA] to-[#FDFCF9]',
  },
};

function formatRemaining(snoozeEndTime?: number, nowMs?: number): string {
  if (!snoozeEndTime || !nowMs) return '15:00';
  const diffSec = Math.max(0, Math.ceil((snoozeEndTime - nowMs) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** Animated SVG stroke checkmark for tactile dose confirmation. */
const AnimatedCheckMark: React.FC = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <motion.path
      d="M3 8.5L6.5 12L13 4.5"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="20"
      initial={{ strokeDashoffset: 20 }}
      animate={{ strokeDashoffset: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    />
  </svg>
);

const AdherenceStrip: React.FC<AdherenceStripProps> = ({
  doses,
  language,
  translations,
  highlightedSlot,
  onSlotTap,
  onRescheduleMissed,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const hasSnoozed = doses.some((d) => d.status === 'snoozed');
  const missedSlot = doses.find((d) => d.status === 'missed');

  useEffect(() => {
    if (!hasSnoozed) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hasSnoozed]);

  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between px-1">
        <h2 className="text-2xl font-bold text-[#111827]">{translations.dailySchedule}</h2>
        <span className="text-sm font-medium text-[#4B5563]">{translations.tapToMark}</span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {doses.map((slot) => {
          const { Icon, accent, iconBg, idleSurface } = slotMeta[slot.timeOfDay];
          const isTaken = slot.status === 'taken';
          const isSnoozed = slot.status === 'snoozed';
          const isMissed = slot.status === 'missed';
          const isHighlighted = highlightedSlot === slot.timeOfDay;
          const actionHint = isTaken ? translations.tapToUndo : translations.tapToMark;

          return (
            <motion.button
              key={slot.timeOfDay}
              layout
              type="button"
              whileTap={{ scale: 0.96 }}
              aria-label={`${translations[slot.timeOfDay]} — ${translations[slot.status]}. ${actionHint}`}
              onClick={() => onSlotTap?.(slot.timeOfDay)}
              className={`min-h-[126px] rounded-2xl border-2 p-3 flex flex-col items-center justify-between text-center transition-colors duration-200 ${
                isHighlighted ? 'ring-4 ring-[#2B5B3E]/30 ' : ''
              }${
                isTaken
                  ? 'border-[#047857] bg-[#ECFDF5]'
                  : isSnoozed
                  ? 'border-[#B45309] bg-[#FFF8EB]'
                  : isMissed
                  ? 'border-[#B91C1C] bg-[#FEF2F2]'
                  : `${idleSurface} hover:border-[#2B5B3E]/60`
              }`}
            >
              <div className="flex flex-col items-center gap-1">
                <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${accent}`} />
                </div>
                <span className="text-base font-bold text-[#111827]">
                  {translations[slot.timeOfDay]}
                </span>
              </div>

              {slot.medicine && (
                <span className="text-sm font-medium text-[#374151] truncate max-w-full px-1">
                  {slot.medicine.localizedInfo[language].name.split('(')[0].trim()}
                </span>
              )}

              {isTaken ? (
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#047857] text-white text-sm font-bold"
                >
                  <AnimatedCheckMark />
                  <span>{translations.taken}</span>
                </motion.div>
              ) : isSnoozed ? (
                <motion.div
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B45309] text-white text-sm font-bold tabular-nums"
                >
                  <Clock className="w-4 h-4" />
                  <span>{formatRemaining(slot.snoozeEndTime, nowMs)}</span>
                </motion.div>
              ) : isMissed ? (
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#B91C1C] text-white text-sm font-bold">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{translations.missed}</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FDFCF9] border border-[#DDD6CA] text-[#374151] text-sm font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full border-2 border-[#4B5563]" />
                  <span>{translations.pending}</span>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {missedSlot && onRescheduleMissed && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl bg-[#FEF2F2] border border-[#B91C1C]/45 p-4 flex items-center justify-between gap-3"
        >
          <p className="text-base font-semibold text-[#111827]">{translations.missedPrompt}</p>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => onRescheduleMissed(missedSlot.timeOfDay)}
            className="flex-shrink-0 px-4 min-h-[48px] rounded-xl bg-[#B45309] text-white text-sm font-bold shadow-sm"
          >
            {translations.reschedule15}
          </motion.button>
        </motion.div>
      )}
    </section>
  );
};

export default AdherenceStrip;
