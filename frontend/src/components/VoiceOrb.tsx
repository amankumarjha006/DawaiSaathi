import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, RotateCcw, Gauge } from 'lucide-react';
import type { Language, TtsSpeed } from '../types';
import type { TranslationStrings } from '../data/translations';

interface VoiceOrbProps {
  isListening: boolean;
  isSpeaking: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  onStopSpeaking: () => void;
  onRepeat?: () => void;
  onSpeakSlower?: () => void;
  ttsSpeed: TtsSpeed;
  transcript: string;
  partialTranscript: string;
  language: Language;
  translations: TranslationStrings;
  isSupported?: boolean;
  disabled?: boolean;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const rippleVariants = {
  initial: { scale: 1, opacity: 0.55 },
  animate: (i: number) => ({
    scale: [1, 1.48 + i * 0.22],
    opacity: [0.5 - i * 0.12, 0],
    transition: {
      duration: 1.7,
      repeat: Infinity,
      delay: i * 0.35,
      ease: EASE_OUT,
    },
  }),
};

const equalizerBar = {
  animate: (i: number) => ({
    scaleY: [0.28, 1, 0.42, 0.88, 0.28],
    transition: {
      duration: 0.72 + i * 0.09,
      repeat: Infinity,
      ease: 'easeInOut' as const,
      delay: i * 0.08,
    },
  }),
};

const VoiceOrb: React.FC<VoiceOrbProps> = ({
  isListening,
  isSpeaking,
  onStartListening,
  onStopListening,
  onStopSpeaking,
  onRepeat,
  onSpeakSlower,
  ttsSpeed,
  transcript,
  partialTranscript,
  translations,
  isSupported = true,
  disabled = false,
}) => {
  const handleOrbPress = () => {
    if (disabled) return;
    if (isSpeaking) {
      onStopSpeaking();
    } else if (isListening) {
      onStopListening();
    } else {
      onStartListening();
    }
  };

  const displayTranscript = partialTranscript || transcript;
  const orbAriaLabel = isSpeaking
    ? translations.stopSpeaking
    : isListening
    ? translations.stopListening
    : translations.tapToSpeak;

  return (
    <div className="flex flex-col items-center pt-3 pb-1">
      {/* 92px Acoustic Orb Centerpiece */}
      <div className="relative flex items-center justify-center w-36 h-36">
        <motion.div
          aria-hidden="true"
          animate={
            isListening
              ? { scale: 1.24, opacity: 0.9 }
              : isSpeaking
              ? { scale: [1.14, 1.22, 1.14], opacity: 0.85 }
              : { scale: [1.08, 1.15, 1.08], opacity: [0.45, 0.7, 0.45] }
          }
          transition={
            isListening
              ? { duration: 0.25, ease: EASE_OUT }
              : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
          }
          className={`absolute w-[104px] h-[104px] rounded-full pointer-events-none ${
            isListening
              ? 'bg-[#35704C]/18'
              : isSpeaking
              ? 'bg-[#2B5B3E]/18'
              : 'bg-[#2B5B3E]/10'
          }`}
        />

        <AnimatePresence>
          {isListening &&
            [0, 1, 2].map((i) => (
              <motion.div
                key={`ripple-${i}`}
                custom={i}
                variants={rippleVariants}
                initial="initial"
                animate="animate"
                exit={{ opacity: 0, scale: 1, transition: { duration: 0.16 } }}
                className="absolute w-[92px] h-[92px] rounded-full border-2 border-[#2B5B3E]/45 pointer-events-none"
              />
            ))}
        </AnimatePresence>

        <motion.button
          whileTap={{ scale: 0.94 }}
          onClick={handleOrbPress}
          disabled={disabled}
          aria-label={orbAriaLabel}
          animate={
            isListening
              ? { scale: 1.06, backgroundColor: '#35704C' }
              : isSpeaking
              ? { scale: 1.02, backgroundColor: '#2B5B3E' }
              : { scale: 1, backgroundColor: '#2B5B3E' }
          }
          transition={{ duration: 0.22, ease: EASE_OUT }}
          className={`relative z-10 w-[92px] h-[92px] rounded-full flex items-center justify-center shadow-[0_14px_30px_-6px_rgba(43,91,62,0.42)] ring-4 ring-[#FDFCF9] ${
            disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
          }`}
        >
          {isSpeaking ? (
            <div className="flex items-end gap-[4px] h-8">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.div
                  key={`bar-${i}`}
                  custom={i}
                  animate="animate"
                  variants={equalizerBar}
                  className="w-[4.5px] h-7 rounded-full bg-[#FDFCF9] origin-bottom"
                />
              ))}
            </div>
          ) : (
            <Mic
              className={`w-9 h-9 text-[#FDFCF9] transition-transform duration-150 ${
                isListening ? 'scale-110' : ''
              }`}
              strokeWidth={2}
            />
          )}
        </motion.button>
      </div>

      {/* Live Status & Transcript Region */}
      <div aria-live="polite" className="w-full flex flex-col items-center">
        <AnimatePresence>
          {isListening && displayTranscript && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="mt-1 mx-2 max-w-[360px]"
            >
              <div className="bg-[#FDFCF9] border border-[#2B5B3E]/30 rounded-2xl px-4 py-3 shadow-sm">
                <p className="text-lg text-[#111827] text-center font-medium">
                  {displayTranscript}
                  <motion.span
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="ml-0.5 text-[#2B5B3E]"
                  >
                    |
                  </motion.span>
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!isListening && !isSpeaking && (
          <p className="mt-1 text-lg text-[#111827] text-center font-bold">
            {translations.tapToSpeak}
          </p>
        )}
        {isListening && !displayTranscript && (
          <motion.p
            animate={{ opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="mt-1 text-lg text-[#1E422C] text-center font-bold"
          >
            {translations.listening}
          </motion.p>
        )}
        {isSpeaking && (
          <p className="mt-1 text-lg text-[#1E422C] text-center font-bold">
            {translations.speaking}
          </p>
        )}

        {!isSupported && !isListening && (
          <p className="mt-1 text-sm text-[#4B5563] text-center px-3">
            {translations.speechUnsupportedHint}
          </p>
        )}
      </div>

      {(isSpeaking || onRepeat || onSpeakSlower) && (
        <div className="flex flex-wrap items-center justify-center gap-2 mt-2.5">
          {onRepeat && (
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={onRepeat}
              className="flex items-center gap-1.5 px-4 min-h-[48px] rounded-full bg-[#EEF4EF] border border-[#2B5B3E]/35 text-[#1E422C] text-base font-bold transition-colors hover:bg-[#E2ECE4]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{translations.repeat}</span>
            </motion.button>
          )}
          {onSpeakSlower && (
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={onSpeakSlower}
              className={`flex items-center gap-1.5 px-4 min-h-[48px] rounded-full border text-base font-bold transition-colors ${
                ttsSpeed === 'slow'
                  ? 'bg-[#2B5B3E] border-[#2B5B3E] text-[#FDFCF9]'
                  : 'bg-[#FDFCF9] border-[#DDD6CA] text-[#111827] hover:bg-[#EEF4EF]'
              }`}
            >
              <Gauge className="w-4 h-4" />
              <span>{translations.slower}</span>
            </motion.button>
          )}
          {isSpeaking && (
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={onStopSpeaking}
              className="flex items-center gap-1.5 px-4 min-h-[48px] rounded-full bg-[#FEF2F2] border border-red-300 text-[#B91C1C] text-base font-bold hover:bg-red-100/80"
            >
              <Square className="w-4 h-4" fill="currentColor" />
              <span>{translations.stop}</span>
            </motion.button>
          )}
        </div>
      )}
    </div>
  );
};

export default VoiceOrb;
