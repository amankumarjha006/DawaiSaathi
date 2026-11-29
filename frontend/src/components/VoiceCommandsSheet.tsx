import React, { useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, X } from 'lucide-react';
import type { Language } from '../types';
import type { TranslationStrings } from '../data/translations';
import { useDialogA11y } from '../hooks/useDialogA11y';

interface VoiceCommandsSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCommand: (phrase: string) => void;
  language: Language;
  translations: TranslationStrings;
}

const CATEGORY_LABELS: Record<Language, string[]> = {
  hi: [
    '1. खुराक और खाने का समय',
    '2. आवाज़ से नई दवाई जोड़ें',
    '3. गोली का स्टॉक और रिफिल',
    '4. भूली खुराक और सुरक्षा',
    '5. लक्षण और साइड-इफेक्ट',
    '6. आज का शेड्यूल',
    '7. आवाज़ व भाषा कंट्रोल',
    '8. खुराक कन्फर्म व शोर टेस्ट',
  ],
  mr: [
    '1. डोस आणि जेवणाची वेळ',
    '2. आवाजाने नवीन औषध जोडा',
    '3. गोळ्यांचा साठा व रिफिल',
    '4. विसरलेला डोस व सुरक्षा',
    '5. लक्षणे आणि त्रास',
    '6. आजचे वेळापत्रक',
    '7. आवाज व भाषा नियंत्रण',
    '8. डोस नोंद व गोंगाट चाचणी',
  ],
  ta: [
    '1. அளவு மற்றும் உணவு நேரம்',
    '2. குரலில் புதிய மருந்து சேர்க்க',
    '3. மாத்திரை இருப்பு & ரீஃபில்',
    '4. தவறிய வேளை & பாதுகாப்பு',
    '5. அறிகுறிகள் & பக்க விளைவுகள்',
    '6. இன்றைய அட்டவணை',
    '7. குரல் & மொழி கட்டுப்பாடு',
    '8. மருந்து பதிவு & இரைச்சல் சோதனை',
  ],
  en: [
    '1. Dosage & Meal Timing',
    '2. Add Medicine by Voice',
    '3. Pill Stock & Refills',
    '4. Missed Dose & Safety',
    '5. Side Effects & Symptoms',
    '6. Daily Schedule & Summary',
    '7. Voice Controls & Navigation',
    '8. Dose Confirmation & Noise Test',
  ],
};

const COMMAND_PHRASES: { label: Record<Language, string>; phrase: string }[][] = [
  [
    {
      label: {
        hi: 'यह सफेद गोली खाने से पहले लेनी है या बाद में?',
        mr: 'ही पांढरी गोळी जेवणाआधी घ्यायची की नंतर?',
        ta: 'இந்த வெள்ளை மாத்திரை சாப்பாட்டுக்கு முன் எடுக்க வேண்டுமா பின் எடுக்க வேண்டுமா?',
        en: 'Should I take this white tablet before or after food?',
      },
      phrase: 'Yeh safed goli khane se pehle leni hai ya baad mein?',
    },
    {
      label: {
        hi: 'Glycomet कब लेनी है?',
        mr: 'Glycomet केव्हा घ्यायची आहे?',
        ta: 'Glycomet எப்போது எடுக்க வேண்டும்?',
        en: 'When should I take Glycomet?',
      },
      phrase: 'Glycomet kab leni hai?',
    },
  ],
  [
    {
      label: {
        hi: 'सुबह और रात खाने के बाद Dolo 650 जोड़ें (3 दिन)',
        mr: 'सकाळी आणि रात्री जेवणानंतर Dolo 650 जोडा (3 दिवस)',
        ta: 'காலை மற்றும் இரவு சாப்பாட்டுக்குப் பிறகு Dolo 650 சேர் (3 நாட்கள்)',
        en: 'Add Dolo 650 morning and night after food for 3 days',
      },
      phrase: 'Add Dolo 650 morning and night after food for 3 days',
    },
    {
      label: {
        hi: 'सुबह और रात खाने के बाद Crocin जोड़ें (5 दिन)',
        mr: 'सकाळी आणि रात्री जेवणानंतर Crocin जोडा (5 दिवस)',
        ta: 'காலை இரவு சாப்பாட்டுக்குப் பிறகு Crocin சேர் (5 நாட்கள்)',
        en: 'Add Crocin morning and night after food for 5 days',
      },
      phrase: 'Subah aur raat khane ke baad ek Crocin add kar do 5 din ke liye',
    },
  ],
  [
    {
      label: {
        hi: 'BP की कितनी गोली बची है?',
        mr: 'BP च्या किती गोळ्या शिल्लक आहेत?',
        ta: 'BP மாத்திரை எத்தனை மீதி உள்ளது?',
        en: 'How many BP tablets are left?',
      },
      phrase: 'Kitni BP ki goli bachi hai?',
    },
    {
      label: {
        hi: 'नया पत्ता ले आया, Telma की 10 गोली जोड़ें',
        mr: 'नवीन पत्ता आणला, Telma च्या 10 गोळ्या जोडा',
        ta: 'புதிய அட்டை வாங்கினேன், Telma 10 சேர்க்கவும்',
        en: 'Bought a refill of 10 Telma tablets',
      },
      phrase: 'Bought a refill of 10 Telma tablets',
    },
  ],
  [
    {
      label: {
        hi: 'सुबह की गोली भूल गया, अब ले लूँ?',
        mr: 'सकाळची गोळी विसरलो, आता घेऊ का?',
        ta: 'காலை மாத்திரை மறந்துவிட்டேன், இப்போது எடுக்கலாமா?',
        en: 'Forgot morning pill, can I take it now?',
      },
      phrase: 'Subah ki goli bhool gaya, ab le loon?',
    },
    {
      label: {
        hi: 'क्या BP और शुगर की गोली एक साथ ले सकते हैं?',
        mr: 'BP आणि शुगरची गोळी एकत्र घेऊ शकतो का?',
        ta: 'BP மற்றும் சர்க்கரை மாத்திரை ஒன்றாக எடுக்கலாமா?',
        en: 'Can I take BP and sugar pills together?',
      },
      phrase: 'Kya main BP aur sugar ki goli ek saath le sakta hoon?',
    },
  ],
  [
    {
      label: {
        hi: 'दवाई खाने के बाद चक्कर आ रहा है',
        mr: 'औषध घेतल्यानंतर भोवळ येत आहे',
        ta: 'மருந்து சாப்பிட்ட பிறகு தலை சுற்றலாக உள்ளது',
        en: 'Feeling dizzy after medicine',
      },
      phrase: 'Dawai khane ke baad chakkar aa raha hai',
    },
    {
      label: {
        hi: 'पेट में जलन हो रही है',
        mr: 'पोटात जळजळ होत आहे',
        ta: 'வயிற்றில் எரிச்சல் உள்ளது',
        en: 'Having stomach burning / acidity',
      },
      phrase: 'Pet mein jalan ho rahi hai',
    },
  ],
  [
    {
      label: {
        hi: 'आज रात को कौनसी दवाई लेनी है?',
        mr: 'आज रात्री कोणते औषध घ्यायचे आहे?',
        ta: 'இன்று இரவு என்ன மருந்து எடுக்க வேண்டும்?',
        en: 'What medicine do I take tonight?',
      },
      phrase: 'Aaj raat ko kaunsi dawai leni hai?',
    },
    {
      label: {
        hi: 'आज मैंने कौनसी दवाई ले ली?',
        mr: 'आज मी कोणती औषधे घेतली?',
        ta: 'இன்று என்ன மருந்துகள் எடுத்துள்ளேன்?',
        en: 'What medicines have I taken today?',
      },
      phrase: 'Aaj maine kaunsi dawai le li?',
    },
  ],
  [
    {
      label: { hi: 'धीरे बोलो', mr: 'हळू बोला', ta: 'மெதுவாக பேசு', en: 'Speak slower' },
      phrase: 'Dheere bolo',
    },
    {
      label: {
        hi: 'मराठी में बोलो',
        mr: 'English मध्ये बोला',
        ta: 'English-ல் பேசு',
        en: 'Switch to Marathi',
      },
      phrase: '__SWITCH_LANG__',
    },
    {
      label: {
        hi: 'Augmentin बंद कर दो',
        mr: 'Augmentin बंद करा',
        ta: 'Augmentin நிறுத்து',
        en: 'Pause Augmentin',
      },
      phrase: 'Augmentin band kar do',
    },
  ],
  [
    {
      label: { hi: 'हाँ, ले ली', mr: 'हो, घेतली', ta: 'ஆமா, எடுத்தேன்', en: 'Yes, I took it' },
      phrase: 'Haan, le li',
    },
    {
      label: {
        hi: '15 मिनट बाद याद दिलाना',
        mr: '15 मिनिटांनी आठवण करा',
        ta: '15 நிமிடம் கழித்து நினைவூட்டு',
        en: 'Remind me in 15 minutes',
      },
      phrase: '15 minute baad yaad dilana',
    },
    {
      label: {
        hi: 'शोर वाला माहौल टेस्ट करें (Noisy)',
        mr: 'गोंगाटाची चाचणी करा (Noisy)',
        ta: 'இரைச்சல் சோதனை (Noisy)',
        en: 'Simulate noisy background',
      },
      phrase: 'Simulate noisy background',
    },
  ],
];

const VoiceCommandsSheet: React.FC<VoiceCommandsSheetProps> = ({
  isOpen,
  onClose,
  onSelectCommand,
  language,
  translations,
}) => {
  const titleId = useId();
  useDialogA11y(isOpen, onClose);
  const categories = CATEGORY_LABELS[language];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="commands-sheet"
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
            className="relative z-10 w-full max-w-[430px] max-h-[84vh] rounded-t-3xl sm:rounded-3xl sm:mb-5 bg-[#F7F4EE] p-5 pb-8 shadow-2xl flex flex-col"
          >
            <div className="w-12 h-1.5 bg-[#DDD6CA] rounded-full mx-auto mb-3" />
            <div className="flex items-center justify-between mb-3 gap-3">
              <h2 id={titleId} className="text-2xl font-bold text-[#111827]">
                {translations.allCommands}
              </h2>
              <button
                onClick={onClose}
                aria-label={translations.closeLabel}
                className="w-12 h-12 rounded-full bg-[#FDFCF9] border border-[#DDD6CA] flex items-center justify-center text-[#111827] flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-4 pr-1">
              {categories.map((catLabel, idx) => (
                <div key={catLabel} className="space-y-2">
                  <p className="text-sm font-bold text-[#2B5B3E]">{catLabel}</p>
                  <div className="flex flex-col gap-2">
                    {COMMAND_PHRASES[idx].map((item) => (
                      <motion.button
                        key={item.phrase}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          const resolved =
                            item.phrase === '__SWITCH_LANG__'
                              ? language === 'mr'
                                ? 'Switch to English'
                                : 'Marathi mein bolo'
                              : item.phrase;
                          onSelectCommand(resolved);
                          onClose();
                        }}
                        className="w-full text-left px-4 py-3.5 min-h-[56px] rounded-2xl bg-[#FDFCF9] border border-[#DDD6CA] hover:border-[#2B5B3E] flex items-center gap-3 text-base font-medium text-[#111827] shadow-sm"
                      >
                        <Mic className="w-5 h-5 text-[#2B5B3E] flex-shrink-0" />
                        <span>{item.label[language]}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VoiceCommandsSheet;
