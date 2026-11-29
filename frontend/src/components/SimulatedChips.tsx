import React from 'react';
import { motion } from 'framer-motion';
import { Mic, ListChecks } from 'lucide-react';
import type { Language } from '../types';
import type { TranslationStrings } from '../data/translations';

interface SimulatedChipsProps {
  onChipTap: (text: string) => void;
  onOpenAllCommands: () => void;
  language: Language;
  translations: TranslationStrings;
}

const quickChips: Record<Language, { label: string; phrase: string }[]> = {
  hi: [
    { label: 'खाने से पहले या बाद?', phrase: 'Khane se pehle ya baad?' },
    { label: 'BP की कितनी गोली बची?', phrase: 'Kitni BP ki goli bachi hai?' },
    { label: 'Dolo 650 जोड़ो', phrase: 'Add Dolo 650 morning and night after food for 3 days' },
    { label: 'चक्कर आ रहा है', phrase: 'Dawai khane ke baad chakkar aa raha hai' },
    { label: 'शोर टेस्ट (Noisy)', phrase: 'Simulate noisy background' },
  ],
  mr: [
    { label: 'जेवणापूर्वी की नंतर?', phrase: 'जेवणाआधी की नंतर?' },
    { label: 'BP गोळ्या किती उरल्या?', phrase: 'Kitni BP ki goli bachi hai?' },
    { label: 'Dolo 650 जोडा', phrase: 'Add Dolo 650 morning and night after food for 3 days' },
    { label: 'भोवळ येत आहे', phrase: 'Dawai khane ke baad chakkar aa raha hai' },
    { label: 'गोंगाट चाचणी (Noisy)', phrase: 'Simulate noisy background' },
  ],
  ta: [
    { label: 'சாப்பாட்டுக்கு முன் / பின்?', phrase: 'சாப்பிடும் முன் அல்லது பின்?' },
    { label: 'BP மாத்திரை எத்தனை மீதி?', phrase: 'Kitni BP ki goli bachi hai?' },
    { label: 'Dolo 650 சேர்', phrase: 'Add Dolo 650 morning and night after food for 3 days' },
    { label: 'தலைச்சுற்றல் உள்ளது', phrase: 'Dawai khane ke baad chakkar aa raha hai' },
    { label: 'இரைச்சல் சோதனை', phrase: 'Simulate noisy background' },
  ],
  en: [
    { label: 'Before or after food?', phrase: 'Should I take this white tablet before food?' },
    { label: 'How many tablets left?', phrase: 'How many tablets are left?' },
    { label: 'Add Dolo 650 (3 days)', phrase: 'Add Dolo 650 morning and night after food for 3 days' },
    { label: 'Feeling dizzy', phrase: 'Feeling dizzy after medicine' },
    { label: 'Simulate noisy background', phrase: 'Simulate noisy background' },
  ],
};

const SimulatedChips: React.FC<SimulatedChipsProps> = ({
  onChipTap,
  onOpenAllCommands,
  language,
  translations,
}) => {
  const chips = quickChips[language];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-sm font-bold text-[#374151]">
          {translations.trySaying}
        </span>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={onOpenAllCommands}
          className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-full text-sm font-bold text-[#2B5B3E] hover:bg-[#EEF4EF]"
        >
          <ListChecks className="w-4 h-4" />
          <span>{translations.allCommands}</span>
        </motion.button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {chips.map((chip, idx) => (
          <motion.button
            key={idx}
            whileTap={{ scale: 0.96 }}
            onClick={() => onChipTap(chip.phrase)}
            className="flex-shrink-0 inline-flex items-center gap-2 px-4 min-h-[48px] rounded-full bg-[#FDFCF9] border border-[#DDD6CA] text-[#111827] text-base font-medium shadow-sm hover:border-[#2B5B3E]"
          >
            <Mic className="w-4 h-4 text-[#2B5B3E] flex-shrink-0" strokeWidth={2.5} />
            <span className="whitespace-nowrap">{chip.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default SimulatedChips;
