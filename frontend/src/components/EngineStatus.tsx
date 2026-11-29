import React from 'react';
import { motion } from 'framer-motion';
import { Gauge } from 'lucide-react';
import type { TtsSpeed } from '../types';
import type { TranslationStrings } from '../data/translations';

interface EngineStatusProps {
  engineStatus: 'cloud' | 'browser';
  ttsSpeed: TtsSpeed;
  onToggleSpeed: () => void;
  translations: TranslationStrings;
}

const EngineStatus: React.FC<EngineStatusProps> = ({
  engineStatus,
  ttsSpeed,
  onToggleSpeed,
  translations,
}) => {
  const isCloud = engineStatus === 'cloud';
  const isSlow = ttsSpeed === 'slow';

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="px-4 pt-2.5 pb-1 flex items-center justify-between gap-2"
    >
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold min-w-0 ${
          isCloud
            ? 'bg-[#EEF4EF] text-[#1E422C] border border-[#2B5B3E]/30'
            : 'bg-[#FFF8EB] text-[#78350F] border border-amber-300'
        }`}
      >
        <span className="relative flex h-2.5 w-2.5 flex-shrink-0">
          <span
            className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
              isCloud ? 'bg-[#2B5B3E]' : 'bg-[#B45309]'
            }`}
          />
        </span>
        <span className="truncate">
          {isCloud ? translations.cloudActive : translations.keyNotSet}
        </span>
      </div>

      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={onToggleSpeed}
        className={`inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-full text-sm font-bold border flex-shrink-0 transition-colors ${
          isSlow
            ? 'bg-[#2B5B3E] text-[#FDFCF9] border-[#2B5B3E]'
            : 'bg-[#FDFCF9] text-[#111827] border-[#DDD6CA] hover:bg-[#F3EFE6]'
        }`}
      >
        <Gauge className="w-4 h-4" />
        <span>{isSlow ? translations.speedSlow : translations.speedNormal}</span>
      </motion.button>
    </motion.div>
  );
};

export default EngineStatus;
