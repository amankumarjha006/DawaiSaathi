import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, PhoneOff, Check, Clock, Mic } from 'lucide-react';
import type { Language, Medicine } from '../types';
import type { TranslationStrings } from '../data/translations';
import PillIllustration from './PillIllustration';
import { useDialogA11y } from '../hooks/useDialogA11y';

interface IncomingCallOverlayProps {
  isOpen: boolean;
  medicine: Medicine;
  language: Language;
  translations: TranslationStrings;
  onAnswer: () => void;
  onDecline: () => void;
  onConfirmTaken: () => void;
  onSnooze: () => void;
  isSpeaking: boolean;
  isListening: boolean;
  transcript?: string;
  onStartListening?: () => void;
  onChipTap: (text: string) => void;
}

const springTransition = { type: 'spring' as const, stiffness: 300, damping: 28 };

const callChips: { take: Record<Language, string>; snooze: Record<Language, string> } = {
  take: {
    hi: 'हाँ, ले ली',
    mr: 'हो, घेतली',
    ta: 'ஆமா, எடுத்தேன்',
    en: 'Yes, I took it',
  },
  snooze: {
    hi: '15 मिनट बाद याद दिलाना',
    mr: '15 मिनिटांनी आठवण करा',
    ta: '15 நிமிடம் கழித்து நினைவூட்டு',
    en: 'Remind me in 15 minutes',
  },
};

const IncomingCallOverlay: React.FC<IncomingCallOverlayProps> = ({
  isOpen,
  medicine,
  language,
  translations,
  onAnswer,
  onDecline,
  onConfirmTaken,
  onSnooze,
  isSpeaking,
  isListening,
  transcript,
  onStartListening,
  onChipTap,
}) => {
  const titleId = useId();
  const [connected, setConnected] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useDialogA11y(isOpen, onDecline);

  useEffect(() => {
    if (!isOpen) {
      setConnected(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || connected) return;
    let stopped = false;

    const playChime = () => {
      if (stopped) return;
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new Ctx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const start = ctx.currentTime + idx * 0.14;
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.exponentialRampToValueAtTime(0.08, start + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.38);
        });
      } catch {
        // Ignore browser autoplay block
      }
    };

    playChime();
    const timer = window.setInterval(playChime, 2400);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [isOpen, connected]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const info = medicine.localizedInfo[language];

  const handleAnswer = () => {
    setConnected(true);
    onAnswer();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="incoming-call-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={springTransition}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14231B]/95 backdrop-blur-md"
        >
          <div className="w-full max-w-[430px] h-full sm:max-h-[92vh] sm:rounded-3xl bg-gradient-to-b from-[#234330] via-[#1A3325] to-[#112219] text-[#FDFCF9] flex flex-col justify-between px-6 py-8 overflow-y-auto shadow-2xl">
            <div className="flex flex-col items-center text-center pt-2">
              <span className="px-4 py-1.5 rounded-full bg-white/15 text-[#DCEAD9] text-sm font-bold tracking-wide">
                {connected ? translations.callConnected : translations.callSubtitle}
              </span>
              <h2 id={titleId} className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight">
                {translations.callTitle}
              </h2>
              <p className="mt-1 text-lg text-[#DCEAD9] font-medium">{info.name}</p>
            </div>

            <div className="flex flex-col items-center justify-center my-4">
              <div className="relative flex items-center justify-center w-36 h-36">
                {!connected &&
                  [0, 1, 2].map((i) => (
                    <motion.div
                      key={`call-ring-${i}`}
                      className="absolute w-28 h-28 rounded-full border-2 border-[#A7F3D0]/40 pointer-events-none"
                      animate={{ scale: [1, 1.75], opacity: [0.6, 0] }}
                      transition={{
                        duration: 2.2,
                        repeat: Infinity,
                        delay: i * 0.65,
                        ease: 'easeOut',
                      }}
                    />
                  ))}

                <div className="relative z-10 w-28 h-28 rounded-full bg-[#FDFCF9] shadow-2xl flex items-center justify-center">
                  <PillIllustration
                    shape={medicine.pillShape}
                    color={medicine.pillColor}
                    size={50}
                  />
                </div>
              </div>

              {connected && (
                <div className="mt-5 w-full space-y-4 text-center">
                  <div className="flex items-center justify-center gap-1.5 h-8">
                    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                      <motion.div
                        key={`wave-${i}`}
                        animate={
                          isSpeaking || isListening
                            ? { scaleY: [0.3, 1, 0.45, 0.9, 0.3] }
                            : { scaleY: 0.35 }
                        }
                        transition={{
                          duration: 0.75 + i * 0.07,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className={`w-1.5 h-7 rounded-full origin-center ${
                          isListening ? 'bg-amber-300' : 'bg-emerald-300'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="rounded-2xl bg-white/10 border border-white/20 p-4">
                    <p className="text-lg font-medium leading-relaxed text-[#FDFCF9]">
                      {info.reminderScript}
                    </p>
                    {transcript && (
                      <p className="mt-2 text-base text-[#DCEAD9] italic">“{transcript}”</p>
                    )}
                  </div>

                  <div className="flex flex-wrap justify-center gap-2">
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onChipTap('Haan, le li')}
                      className="inline-flex items-center gap-1.5 px-4 min-h-[48px] rounded-full bg-white/15 hover:bg-white/25 text-base font-medium text-white border border-white/25"
                    >
                      <Mic className="w-4 h-4 text-emerald-300" />
                      <span>{callChips.take[language]}</span>
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={() => onChipTap('15 minute baad yaad dilana')}
                      className="inline-flex items-center gap-1.5 px-4 min-h-[48px] rounded-full bg-white/15 hover:bg-white/25 text-base font-medium text-white border border-white/25"
                    >
                      <Mic className="w-4 h-4 text-amber-300" />
                      <span>{callChips.snooze[language]}</span>
                    </motion.button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Action Buttons */}
            {!connected ? (
              <div className="flex items-center justify-around pb-4">
                <div className="flex flex-col items-center gap-2">
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    onClick={onDecline}
                    className="w-[72px] h-[72px] rounded-full bg-[#B91C1C] flex items-center justify-center shadow-lg shadow-red-950/50"
                    aria-label={translations.declineCall}
                  >
                    <PhoneOff className="w-8 h-8 text-white" />
                  </motion.button>
                  <span className="text-lg font-semibold text-white">
                    {translations.declineCall}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <motion.button
                    whileTap={{ scale: 0.94 }}
                    animate={{ scale: [1, 1.07, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                    onClick={handleAnswer}
                    className="w-[72px] h-[72px] rounded-full bg-[#047857] flex items-center justify-center shadow-lg shadow-emerald-950/50"
                    aria-label={translations.answerCall}
                  >
                    <Phone className="w-8 h-8 text-white" />
                  </motion.button>
                  <span className="text-lg font-semibold text-white">
                    {translations.answerCall}
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 pb-2">
                <div className="grid grid-cols-2 gap-3">
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={onConfirmTaken}
                    className="min-h-[58px] rounded-2xl bg-[#047857] hover:bg-[#065F46] text-white font-bold text-lg flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Check className="w-5 h-5" strokeWidth={3} />
                    <span>{translations.tookIt}</span>
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={onSnooze}
                    className="min-h-[58px] rounded-2xl bg-[#B45309] hover:bg-[#92400E] text-white font-bold text-lg flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Clock className="w-5 h-5" />
                    <span>{translations.snooze15}</span>
                  </motion.button>
                </div>

                {onStartListening && (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={onStartListening}
                    className="w-full min-h-[52px] rounded-2xl bg-white/15 hover:bg-white/20 text-white font-semibold text-base flex items-center justify-center gap-2 border border-white/25"
                  >
                    <Mic className="w-5 h-5" />
                    <span>{isListening ? translations.listening : translations.tapToSpeak}</span>
                  </motion.button>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default IncomingCallOverlay;
