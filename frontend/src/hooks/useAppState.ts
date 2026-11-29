import { useState, useCallback, useEffect } from 'react';
import { sampleMedicines } from '../data/medicines';
import type {
  AppScreen,
  ContextualCardState,
  DoctorLogEntry,
  DoseSlot,
  Language,
  Medicine,
  TimeOfDay,
  TtsSpeed,
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const STORAGE_KEY = 'dawai_saathi_state_v2';

interface PersistedState {
  language: Language;
  ttsSpeed: TtsSpeed;
  medicines: Medicine[];
  doses: DoseSlot[];
  doctorLogs: DoctorLogEntry[];
}

function createDefaultDoses(meds: Medicine[]): DoseSlot[] {
  return [
    { timeOfDay: 'morning', status: 'pending', medicine: meds[0] },
    { timeOfDay: 'afternoon', status: 'pending' },
    { timeOfDay: 'night', status: 'pending', medicine: meds[1] },
  ];
}

function loadInitialState(): PersistedState {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        if (parsed.medicines?.length && parsed.doses?.length) {
          return {
            language: parsed.language || 'hi',
            ttsSpeed: parsed.ttsSpeed || 'normal',
            medicines: parsed.medicines,
            doses: parsed.doses,
            doctorLogs: parsed.doctorLogs || [],
          };
        }
      }
    } catch {
      // Ignore corrupt storage
    }
  }
  return {
    language: 'hi',
    ttsSpeed: 'normal',
    medicines: sampleMedicines,
    doses: createDefaultDoses(sampleMedicines),
    doctorLogs: [],
  };
}

export function useAppState() {
  const initial = loadInitialState();

  const [language, setLanguage] = useState<Language>(initial.language);
  const [ttsSpeed, setTtsSpeed] = useState<TtsSpeed>(initial.ttsSpeed);
  const [medicines, setMedicines] = useState<Medicine[]>(initial.medicines);
  const [selectedMedicineId, setSelectedMedicineId] = useState<string | null>(
    initial.medicines[0]?.id || null
  );
  const [doses, setDoses] = useState<DoseSlot[]>(initial.doses);
  const [doctorLogs, setDoctorLogs] = useState<DoctorLogEntry[]>(initial.doctorLogs);

  const [screen, setScreen] = useState<AppScreen>('home');
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showScanSheet, setShowScanSheet] = useState(false);
  const [showCommandsSheet, setShowCommandsSheet] = useState(false);
  const [showDoctorLogSheet, setShowDoctorLogSheet] = useState(false);
  const [showNoiseRecovery, setShowNoiseRecovery] = useState(false);
  const [contextualCard, setContextualCard] = useState<ContextualCardState | null>(null);
  const [highlightedSlot, setHighlightedSlot] = useState<TimeOfDay | null>(null);
  const [engineStatus, setEngineStatus] = useState<'cloud' | 'browser'>('browser');
  const [lastResponse, setLastResponse] = useState('');

  const selectedMedicine =
    medicines.find((m) => m.id === selectedMedicineId) || medicines[0] || null;

  // Persist user data in localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        language,
        ttsSpeed,
        medicines,
        doses,
        doctorLogs,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [language, ttsSpeed, medicines, doses, doctorLogs]);

  // Fetch backend API key status on mount
  useEffect(() => {
    let cancelled = false;
    async function fetchStatus() {
      try {
        const res = await fetch(`${API_BASE}/api/status`);
        if (!res.ok) throw new Error('status failed');
        const data = await res.json();
        if (!cancelled) {
          const hasCloud =
            data.engine === 'cloud' ||
            data.groq === 'active' ||
            data.gemini === 'active';
          setEngineStatus(hasCloud ? 'cloud' : 'browser');
        }
      } catch {
        if (!cancelled) setEngineStatus('browser');
      }
    }
    fetchStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectMedicine = useCallback((medicine: Medicine | null) => {
    setSelectedMedicineId(medicine?.id || null);
    if (medicine) {
      setDoses((prev) =>
        prev.map((slot) =>
          medicine.doseTimes.includes(slot.timeOfDay)
            ? { ...slot, medicine }
            : slot
        )
      );
    }
  }, []);

  const addMedicine = useCallback((newMed: Medicine) => {
    setMedicines((prev) => {
      const exists = prev.some((m) => m.id === newMed.id);
      if (exists) {
        return prev.map((m) => (m.id === newMed.id ? { ...newMed, paused: false } : m));
      }
      return [newMed, ...prev];
    });
    setSelectedMedicineId(newMed.id);
    setDoses((prev) =>
      prev.map((slot) =>
        newMed.doseTimes.includes(slot.timeOfDay)
          ? { ...slot, medicine: newMed }
          : slot
      )
    );
  }, []);

  const applyExtractedMedicines = useCallback((extracted: Medicine[]) => {
    if (!extracted.length) return;
    setMedicines((prev) => {
      const extractedNames = new Set(extracted.map((m) => m.name.toLowerCase()));
      const remaining = prev.filter((m) => !extractedNames.has(m.name.toLowerCase()));
      return [...extracted, ...remaining];
    });
    setSelectedMedicineId(extracted[0].id);
    setDoses((prev) =>
      prev.map((slot) => {
        const match = extracted.find((m) => m.doseTimes.includes(slot.timeOfDay));
        if (match) {
          return { ...slot, status: 'pending', snoozeEndTime: undefined, medicine: match };
        }
        return slot;
      })
    );
  }, []);

  const deductStock = useCallback((medicineId: string, amount = 1) => {
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === medicineId
          ? { ...m, stockRemaining: Math.max(0, m.stockRemaining - amount) }
          : m
      )
    );
  }, []);

  const refillStock = useCallback((medicineId: string, amount = 10) => {
    setMedicines((prev) =>
      prev.map((m) =>
        m.id === medicineId
          ? { ...m, stockRemaining: m.stockRemaining + amount }
          : m
      )
    );
  }, []);

  const togglePauseMedicine = useCallback((medicineId: string, paused = true) => {
    setMedicines((prev) =>
      prev.map((m) => (m.id === medicineId ? { ...m, paused } : m))
    );
  }, []);

  const markDoseTaken = useCallback(
    (timeOfDay: TimeOfDay, medicineId?: string) => {
      let shouldDeduct = false;
      let targetMedId = medicineId;

      setDoses((prev) =>
        prev.map((slot) => {
          if (slot.timeOfDay !== timeOfDay) return slot;
          if (slot.status === 'taken') return slot;
          shouldDeduct = true;
          targetMedId = slot.medicine?.id || medicineId;
          return { ...slot, status: 'taken', snoozeEndTime: undefined };
        })
      );

      if (shouldDeduct && targetMedId) {
        deductStock(targetMedId, 1);
      }
    },
    [deductStock]
  );

  const toggleDoseSlot = useCallback(
    (timeOfDay: TimeOfDay, fallbackMedicineId?: string): { nowTaken: boolean; medicine?: Medicine } => {
      const slot = doses.find((d) => d.timeOfDay === timeOfDay);
      const medId = slot?.medicine?.id || fallbackMedicineId;
      const wasTaken = slot?.status === 'taken';

      setDoses((prev) =>
        prev.map((s) =>
          s.timeOfDay === timeOfDay
            ? {
                ...s,
                status: wasTaken ? 'pending' : 'taken',
                snoozeEndTime: undefined,
              }
            : s
        )
      );

      if (medId) {
        if (wasTaken) {
          refillStock(medId, 1);
        } else {
          deductStock(medId, 1);
        }
      }

      const medObj = medicines.find((m) => m.id === medId) || slot?.medicine;
      return { nowTaken: !wasTaken, medicine: medObj };
    },
    [deductStock, doses, medicines, refillStock]
  );

  const snoozeDose = useCallback((timeOfDay: TimeOfDay) => {
    const snoozeEnd = Date.now() + 15 * 60 * 1000;
    setDoses((prev) =>
      prev.map((slot) =>
        slot.timeOfDay === timeOfDay
          ? { ...slot, status: 'snoozed', snoozeEndTime: snoozeEnd }
          : slot
      )
    );
  }, []);

  const markDoseMissed = useCallback((timeOfDay: TimeOfDay) => {
    setDoses((prev) =>
      prev.map((slot) =>
        slot.timeOfDay === timeOfDay
          ? { ...slot, status: 'missed', snoozeEndTime: undefined }
          : slot
      )
    );
  }, []);

  const addDoctorLog = useCallback((entry: DoctorLogEntry) => {
    setDoctorLogs((prev) => [entry, ...prev]);
  }, []);

  const resetDemoData = useCallback(() => {
    setMedicines(sampleMedicines);
    setSelectedMedicineId(sampleMedicines[0].id);
    setDoses(createDefaultDoses(sampleMedicines));
    setDoctorLogs([]);
    setContextualCard(null);
    setShowNoiseRecovery(false);
    setHighlightedSlot(null);
    setTtsSpeed('normal');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  return {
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
    deductStock,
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
  };
}
