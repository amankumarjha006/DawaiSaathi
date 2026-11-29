import React, { useCallback, useEffect, useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import Header from './components/Header';
import EngineStatus from './components/EngineStatus';
import VoiceOrb from './components/VoiceOrb';
import ContextualResponseCard from './components/ContextualResponseCard';
import SimulatedChips from './components/SimulatedChips';
import MedicineCards from './components/MedicineCards';
import AdherenceStrip from './components/AdherenceStrip';
import LanguageSelector from './components/LanguageSelector';
import ScanSheet from './components/ScanSheet';
import VoiceCommandsSheet from './components/VoiceCommandsSheet';
import DoctorLogSheet from './components/DoctorLogSheet';
import NoiseRecovery from './components/NoiseRecovery';
import IncomingCallOverlay from './components/IncomingCallOverlay';
import { translations } from './data/translations';
import { useAppState } from './hooks/useAppState';
import { useSpeechEngine } from './hooks/useSpeechEngine';
import type { IntentResult, Language, Medicine, TimeOfDay } from './types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export function App() {
  const {
    language,
    ttsSpeed,
    medicines,
    selectedMedicine,
    doses,
    doctorLogs,
    screen,
    showLanguageModal,
    showScanSheet,
    showCommandsSheet,
    showDoctorLogSheet,
    showNoiseRecovery,
    contextualCard,
    highlightedSlot,
    engineStatus,
    lastResponse,
    setLanguage,
    setTtsSpeed,
    selectMedicine,
    addMedicine,
    applyExtractedMedicines,
    refillStock,
    togglePauseMedicine,
    markDoseTaken,
    toggleDoseSlot,
    snoozeDose,
    markDoseMissed,
    addDoctorLog,
    resetDemoData,
    setScreen,
    setShowLanguageModal,
    setShowScanSheet,
    setShowCommandsSheet,
    setShowDoctorLogSheet,
    setShowNoiseRecovery,
    setContextualCard,
    setHighlightedSlot,
    setLastResponse,
  } = useAppState();

  const {
    isListening,
    isSpeaking,
    transcript,
    partialTranscript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    isSupported,
    error: speechError,
  } = useSpeechEngine();

  const t = translations[language];
  const activeMedicine = selectedMedicine || medicines[0];
  const lastHandledTranscriptRef = useRef<string>('');
  const wasListeningRef = useRef<boolean>(false);

  // Keep <html lang="..."> synced with selected regional language for screen readers
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const getTargetSlot = useCallback(
    (med?: Medicine | null): TimeOfDay => {
      const m = med || activeMedicine;
      return m?.doseTimes[0] || 'morning';
    },
    [activeMedicine]
  );

  const speakSafe = useCallback(
    async (text: string, lang: Language, speedOverride = ttsSpeed) => {
      setLastResponse(text);
      try {
        await speak(text, lang, speedOverride);
      } catch {
        // Ignore browser TTS interruption
      }
    },
    [setLastResponse, speak, ttsSpeed]
  );

  const handleConfirmTaken = useCallback(
    async (closeCallAfter = false, medOverride?: Medicine | null) => {
      const med = medOverride || activeMedicine;
      const slot = getTargetSlot(med);
      markDoseTaken(slot, med?.id);
      setShowNoiseRecovery(false);
      const confirmMsg =
        med?.localizedInfo[language]?.confirmScript || t.confirmTaken;
      setContextualCard({
        intent: 'confirm_taken',
        spokenText: confirmMsg,
        medicine: med,
      });
      await speakSafe(confirmMsg, language);
      if (closeCallAfter) {
        window.setTimeout(() => setScreen('home'), 900);
      }
    },
    [
      activeMedicine,
      getTargetSlot,
      language,
      markDoseTaken,
      setContextualCard,
      setScreen,
      setShowNoiseRecovery,
      speakSafe,
      t.confirmTaken,
    ]
  );

  const handleSnooze = useCallback(
    async (closeCallAfter = false, slotOverride?: TimeOfDay) => {
      const slot = slotOverride || getTargetSlot();
      snoozeDose(slot);
      setShowNoiseRecovery(false);
      const snoozeMsg =
        activeMedicine?.localizedInfo[language]?.snoozeScript || t.confirmSnooze;
      setContextualCard({
        intent: 'snooze',
        spokenText: snoozeMsg,
        medicine: activeMedicine,
      });
      await speakSafe(snoozeMsg, language);
      if (closeCallAfter) {
        window.setTimeout(() => setScreen('home'), 900);
      }
    },
    [
      activeMedicine,
      getTargetSlot,
      language,
      setContextualCard,
      setScreen,
      setShowNoiseRecovery,
      snoozeDose,
      speakSafe,
      t.confirmSnooze,
    ]
  );

  const processVoiceText = useCallback(
    async (text: string, fromCallScreen = false) => {
      const medToUse = selectedMedicine || medicines[0];
      let data: IntentResult;

      try {
        const res = await fetch(`${API_BASE}/api/voice/intent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: text,
            language,
            medicineId: medToUse?.id,
            medicinesContext: medicines,
            dosesContext: doses,
          }),
        });
        if (!res.ok) throw new Error('Intent API error');
        data = (await res.json()) as IntentResult;
      } catch {
        const lower = text.trim().toLowerCase();
        if (lower.length < 3 || lower.includes('noisy')) {
          data = {
            intent: 'noisy',
            confidence: 0,
            responseText: t.noiseRecoveryQuestion,
            spokenResponse: t.noiseRecoveryQuestion,
          };
        } else if (lower.includes('15') || lower.includes('remind')) {
          data = {
            intent: 'snooze',
            confidence: 0.9,
            responseText: t.confirmSnooze,
            spokenResponse: t.confirmSnooze,
          };
        } else if (lower.includes('haan') || lower.includes('took') || lower.includes('le li')) {
          data = {
            intent: 'confirm_taken',
            confidence: 0.9,
            responseText: t.confirmTaken,
            spokenResponse: t.confirmTaken,
          };
        } else {
          const msg = medToUse.localizedInfo[language].dosageScript;
          data = {
            intent: 'ask_timing',
            confidence: 0.9,
            targetMedicineId: medToUse.id,
            responseText: msg,
            spokenResponse: msg,
          };
        }
      }

      const spoken = data.spokenResponse || data.responseText || '';
      const resolvedMed =
        medicines.find((m) => m.id === data.targetMedicineId) || medToUse;

      switch (data.intent) {
        case 'ask_timing': {
          setShowNoiseRecovery(false);
          if (resolvedMed) selectMedicine(resolvedMed);
          setContextualCard({
            intent: 'ask_timing',
            spokenText: spoken,
            medicine: resolvedMed,
          });
          await speakSafe(spoken, language);
          break;
        }
        case 'add_medicine': {
          setShowNoiseRecovery(false);
          if (data.newMedicine) {
            addMedicine(data.newMedicine);
            setContextualCard({
              intent: 'add_medicine',
              spokenText: spoken,
              medicine: data.newMedicine,
            });
          }
          await speakSafe(spoken, language);
          break;
        }
        case 'check_stock': {
          setShowNoiseRecovery(false);
          if (resolvedMed) selectMedicine(resolvedMed);
          setContextualCard({
            intent: 'check_stock',
            spokenText: spoken,
            medicine: resolvedMed,
            lowStock: resolvedMed.stockRemaining <= 3,
          });
          await speakSafe(spoken, language);
          break;
        }
        case 'log_refill': {
          setShowNoiseRecovery(false);
          const qty = data.refillQuantity || 10;
          if (resolvedMed) {
            refillStock(resolvedMed.id, qty);
            const updated = {
              ...resolvedMed,
              stockRemaining: resolvedMed.stockRemaining + qty,
            };
            selectMedicine(updated);
            setContextualCard({
              intent: 'log_refill',
              spokenText: spoken,
              medicine: updated,
              lowStock: updated.stockRemaining <= 3,
            });
          }
          await speakSafe(spoken, language);
          break;
        }
        case 'safety_advice': {
          setShowNoiseRecovery(false);
          setContextualCard({
            intent: 'safety_advice',
            spokenText: spoken,
            safetyCategory: data.safetyCategory,
          });
          await speakSafe(spoken, language);
          break;
        }
        case 'log_symptom': {
          setShowNoiseRecovery(false);
          const entry = {
            id: `${Date.now()}`,
            timestamp: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            symptomText: text,
            symptomType: data.symptomType || 'general',
            linkedMedicine: data.linkedMedicine || null,
            guidance: spoken,
          };
          addDoctorLog(entry);
          setContextualCard({
            intent: 'log_symptom',
            spokenText: spoken,
            symptomEntry: entry,
          });
          await speakSafe(spoken, language);
          break;
        }
        case 'schedule_summary': {
          setShowNoiseRecovery(false);
          if (data.highlightSlot) {
            setHighlightedSlot(data.highlightSlot);
            window.setTimeout(() => setHighlightedSlot(null), 4000);
          }
          setContextualCard({
            intent: 'schedule_summary',
            spokenText: spoken,
            highlightSlot: data.highlightSlot,
          });
          await speakSafe(spoken, language);
          break;
        }
        case 'app_control': {
          setShowNoiseRecovery(false);
          if (data.controlAction === 'slower') {
            setTtsSpeed('slow');
            const toSpeak = lastResponse || spoken;
            setContextualCard({ intent: 'app_control', spokenText: spoken });
            await speakSafe(toSpeak, language, 'slow');
          } else if (data.controlAction === 'repeat') {
            const toSpeak = lastResponse || spoken;
            await speakSafe(toSpeak, language);
          } else if (data.controlAction === 'switch_language' && data.targetLanguage) {
            setLanguage(data.targetLanguage);
            setContextualCard({ intent: 'app_control', spokenText: spoken });
            await speakSafe(spoken, data.targetLanguage);
          } else if (data.controlAction === 'pause_medicine' && data.targetMedicineId) {
            togglePauseMedicine(data.targetMedicineId, true);
            setContextualCard({ intent: 'app_control', spokenText: spoken });
            await speakSafe(spoken, language);
          } else {
            await speakSafe(spoken, language);
          }
          break;
        }
        case 'confirm_taken': {
          await handleConfirmTaken(fromCallScreen, resolvedMed);
          break;
        }
        case 'snooze': {
          await handleSnooze(fromCallScreen);
          break;
        }
        default: {
          setShowNoiseRecovery(true);
          await speakSafe(t.noiseRecoveryQuestion, language);
          break;
        }
      }
    },
    [
      addDoctorLog,
      addMedicine,
      doses,
      handleConfirmTaken,
      handleSnooze,
      language,
      lastResponse,
      medicines,
      refillStock,
      selectMedicine,
      selectedMedicine,
      setContextualCard,
      setHighlightedSlot,
      setLanguage,
      setShowNoiseRecovery,
      setTtsSpeed,
      speakSafe,
      t.confirmSnooze,
      t.confirmTaken,
      t.noiseRecoveryQuestion,
      togglePauseMedicine,
    ]
  );

  useEffect(() => {
    if (transcript && transcript !== lastHandledTranscriptRef.current && !isListening) {
      lastHandledTranscriptRef.current = transcript;
      void processVoiceText(transcript, screen === 'call');
    }
  }, [isListening, processVoiceText, screen, transcript]);

  useEffect(() => {
    if (wasListeningRef.current && !isListening && !transcript && !speechError) {
      setShowNoiseRecovery(true);
      void speakSafe(t.noiseRecoveryQuestion, language);
    }
    wasListeningRef.current = isListening;
  }, [isListening, language, setShowNoiseRecovery, speakSafe, speechError, t.noiseRecoveryQuestion, transcript]);

  const handleSelectLanguage = (newLang: Language) => {
    setLanguage(newLang);
    void speakSafe(translations[newLang].greeting, newLang);
  };

  const handleSelectMedicine = (med: Medicine) => {
    selectMedicine(med);
    setShowNoiseRecovery(false);
    const script = med.localizedInfo[language].dosageScript;
    setContextualCard({
      intent: 'ask_timing',
      spokenText: script,
      medicine: med,
    });
    void speakSafe(script, language);
  };

  const handlePrescriptionExtracted = (extracted: Medicine[], spokenSummary: string) => {
    applyExtractedMedicines(extracted);
    setShowNoiseRecovery(false);
    const firstMed = extracted[0];
    if (firstMed) {
      setContextualCard({
        intent: 'ask_timing',
        spokenText: spokenSummary || firstMed.localizedInfo[language].dosageScript,
        medicine: firstMed,
      });
    }
    if (spokenSummary) {
      void speakSafe(spokenSummary, language);
    } else if (firstMed) {
      void speakSafe(firstMed.localizedInfo[language].dosageScript, language);
    }
  };

  const handleToggleSpeed = () => {
    const next = ttsSpeed === 'normal' ? 'slow' : 'normal';
    setTtsSpeed(next);
    if (lastResponse) {
      void speakSafe(lastResponse, language, next);
    }
  };

  const handleSpeakSlowerFromOrb = () => {
    setTtsSpeed('slow');
    const text = lastResponse || t.greeting;
    void speakSafe(text, language, 'slow');
  };

  const handleSlotTap = (slot: TimeOfDay) => {
    const { nowTaken, medicine } = toggleDoseSlot(slot, activeMedicine?.id);
    if (nowTaken) {
      const msg = medicine?.localizedInfo[language]?.confirmScript || t.confirmTaken;
      setContextualCard({
        intent: 'confirm_taken',
        spokenText: msg,
        medicine,
      });
      void speakSafe(msg, language);
    }
  };

  const handleAnswerCall = async () => {
    await speakSafe(activeMedicine.localizedInfo[language].reminderScript, language);
    startListening(language);
  };

  const handleDeclineCall = () => {
    stopSpeaking();
    stopListening();
    markDoseMissed(getTargetSlot());
    setScreen('home');
  };

  return (
    <MotionConfig reducedMotion="user" transition={{ ease: [0.16, 1, 0.3, 1] }}>
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#F3EFE6_0%,_#EAE5DC_60%,_#E3DDD2_100%)] sm:py-5">
        <div className="max-w-[430px] mx-auto min-h-screen sm:min-h-[calc(100vh-2.5rem)] bg-[#F7F4EE] sm:rounded-[32px] sm:border sm:border-[#DDD6CA] sm:shadow-[0_24px_60px_-15px_rgba(43,91,62,0.16)] relative overflow-x-clip flex flex-col">
          <Header
            language={language}
            onSimulateCall={() => {
              stopSpeaking();
              setScreen('call');
            }}
            onToggleLanguage={() => setShowLanguageModal(true)}
            onOpenDoctorLog={() => setShowDoctorLogSheet(true)}
            symptomCount={doctorLogs.length}
            translations={t}
          />

          <div className="bg-[radial-gradient(ellipse_at_top,_rgba(43,91,62,0.08)_0%,_rgba(247,244,238,0)_72%)]">
            <EngineStatus
              engineStatus={engineStatus}
              ttsSpeed={ttsSpeed}
              onToggleSpeed={handleToggleSpeed}
              translations={t}
            />

            <div className="px-4 pb-2">
              <VoiceOrb
                isListening={isListening}
                isSpeaking={isSpeaking}
                onStartListening={() => startListening(language)}
                onStopListening={stopListening}
                onStopSpeaking={stopSpeaking}
                onRepeat={lastResponse ? () => void speakSafe(lastResponse, language) : undefined}
                onSpeakSlower={handleSpeakSlowerFromOrb}
                ttsSpeed={ttsSpeed}
                transcript={transcript}
                partialTranscript={partialTranscript}
                language={language}
                translations={t}
                isSupported={isSupported}
              />
            </div>
          </div>

          <main className="flex-1 px-4 pb-10 space-y-5">
            <SimulatedChips
              language={language}
              translations={t}
              onChipTap={(text) => void processVoiceText(text, false)}
              onOpenAllCommands={() => setShowCommandsSheet(true)}
            />

            <ContextualResponseCard
              card={contextualCard}
              language={language}
              translations={t}
              onClose={() => setContextualCard(null)}
              onSpeakAgain={() => {
                if (contextualCard?.spokenText) {
                  void speakSafe(contextualCard.spokenText, language);
                }
              }}
              onRefill10={(medId) => {
                const medName = medicines.find((m) => m.id === medId)?.name || 'Telma';
                void processVoiceText(`Bought a refill of 10 ${medName} tablets`, false);
              }}
            />

            <AdherenceStrip
              doses={doses}
              language={language}
              translations={t}
              highlightedSlot={highlightedSlot}
              onSlotTap={handleSlotTap}
              onRescheduleMissed={(slot) => void handleSnooze(false, slot)}
            />

            <MedicineCards
              medicines={medicines}
              selectedMedicine={selectedMedicine}
              onSelectMedicine={handleSelectMedicine}
              onOpenScan={() => setShowScanSheet(true)}
              language={language}
              translations={t}
            />
          </main>

          <LanguageSelector
            isOpen={showLanguageModal}
            onClose={() => setShowLanguageModal(false)}
            onSelectLanguage={handleSelectLanguage}
            currentLanguage={language}
            translations={t}
          />

          <ScanSheet
            isOpen={showScanSheet}
            onClose={() => setShowScanSheet(false)}
            language={language}
            translations={t}
            medicines={medicines}
            onScannedMedicine={handleSelectMedicine}
            onPrescriptionExtracted={handlePrescriptionExtracted}
          />

          <VoiceCommandsSheet
            isOpen={showCommandsSheet}
            onClose={() => setShowCommandsSheet(false)}
            onSelectCommand={(phrase) => void processVoiceText(phrase, false)}
            language={language}
            translations={t}
          />

          <DoctorLogSheet
            isOpen={showDoctorLogSheet}
            onClose={() => setShowDoctorLogSheet(false)}
            doses={doses}
            doctorLogs={doctorLogs}
            onResetDemo={resetDemoData}
            translations={t}
          />

          <NoiseRecovery
            isOpen={showNoiseRecovery && screen === 'home'}
            onTookIt={() => void handleConfirmTaken(false)}
            onSnooze={() => void handleSnooze(false)}
            onDismiss={() => setShowNoiseRecovery(false)}
            language={language}
            translations={t}
          />

          <IncomingCallOverlay
            isOpen={screen === 'call'}
            medicine={activeMedicine}
            language={language}
            translations={t}
            onAnswer={() => void handleAnswerCall()}
            onDecline={handleDeclineCall}
            onConfirmTaken={() => void handleConfirmTaken(true)}
            onSnooze={() => void handleSnooze(true)}
            isSpeaking={isSpeaking}
            isListening={isListening}
            transcript={transcript || partialTranscript}
            onStartListening={() => startListening(language)}
            onChipTap={(text) => void processVoiceText(text, true)}
          />
        </div>
      </div>
    </MotionConfig>
  );
}

export default App;
