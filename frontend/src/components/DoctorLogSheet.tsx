import React, { useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Stethoscope, RotateCcw, X, CheckCircle2, Clock } from 'lucide-react';
import type { DoctorLogEntry, DoseSlot } from '../types';
import type { TranslationStrings } from '../data/translations';
import { useDialogA11y } from '../hooks/useDialogA11y';

interface DoctorLogSheetProps {
  isOpen: boolean;
  onClose: () => void;
  doses: DoseSlot[];
  doctorLogs: DoctorLogEntry[];
  onResetDemo: () => void;
  translations: TranslationStrings;
}

const DoctorLogSheet: React.FC<DoctorLogSheetProps> = ({
  isOpen,
  onClose,
  doses,
  doctorLogs,
  onResetDemo,
  translations,
}) => {
  const titleId = useId();
  useDialogA11y(isOpen, onClose);
  const takenCount = doses.filter((d) => d.status === 'taken').length;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="doctor-log-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center"
        >
          <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" onClick={onClose} />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[430px] max-h-[84vh] rounded-t-3xl sm:rounded-3xl sm:mb-5 bg-[#F7F4EE] p-6 pb-8 shadow-2xl flex flex-col"
          >
            <div className="w-12 h-1.5 bg-[#DDD6CA] rounded-full mx-auto mb-3" />
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 id={titleId} className="text-2xl font-bold text-[#111827] flex items-center gap-2">
                  <Stethoscope className="w-6 h-6 text-[#2B5B3E]" />
                  <span>{translations.doctorLog}</span>
                </h2>
                <p className="text-base text-[#4B5563] mt-0.5">{translations.doctorLogSubtitle}</p>
              </div>
              <button
                onClick={onClose}
                aria-label={translations.closeLabel}
                className="w-12 h-12 rounded-full bg-[#FDFCF9] border border-[#DDD6CA] flex items-center justify-center text-[#111827] flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 pr-1 flex-1">
              <div className="rounded-2xl bg-[#FDFCF9] border border-[#DDD6CA] p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-bold text-[#111827]">
                    {translations.dailySchedule}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-[#065F46] text-sm font-bold tabular-nums">
                    <CheckCircle2 className="w-4 h-4" />
                    {takenCount}/{doses.length} {translations.taken}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {doses.map((d) => (
                    <div
                      key={d.timeOfDay}
                      className="rounded-xl bg-[#F3EFE6] border border-[#DDD6CA] py-2.5 px-1"
                    >
                      <p className="text-sm font-semibold text-[#4B5563]">
                        {translations[d.timeOfDay]}
                      </p>
                      <p className="text-base font-bold text-[#111827] mt-0.5">
                        {translations[d.status]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5">
                {doctorLogs.length === 0 ? (
                  <div className="rounded-2xl bg-[#FDFCF9] border border-[#DDD6CA] p-5 text-center text-lg text-[#4B5563]">
                    {translations.noSymptomsLogged}
                  </div>
                ) : (
                  doctorLogs.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-2xl bg-[#FDFCF9] border border-[#DDD6CA] p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-sm text-[#4B5563]">
                        <span className="inline-flex items-center gap-1 font-semibold tabular-nums">
                          <Clock className="w-4 h-4" />
                          {entry.timestamp}
                        </span>
                        {entry.linkedMedicine && (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-[#78350F] font-bold">
                            {entry.linkedMedicine}
                          </span>
                        )}
                      </div>
                      <p className="text-lg font-bold text-[#111827]">“{entry.symptomText}”</p>
                      <p className="text-base text-[#374151] leading-relaxed">{entry.guidance}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                onResetDemo();
                onClose();
              }}
              className="mt-4 w-full min-h-[56px] rounded-2xl bg-[#FDFCF9] border border-[#DDD6CA] text-[#111827] hover:text-[#B91C1C] hover:border-red-300 font-bold text-base flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>{translations.resetDemo}</span>
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DoctorLogSheet;
