// === Dawai Saathi — Expanded Round 2 Type Contract ===

export type Language = 'hi' | 'mr' | 'ta' | 'en';
export type MealTiming = 'before_food' | 'after_food' | 'with_food';
export type TimeOfDay = 'morning' | 'afternoon' | 'night';
export type CourseType = 'ongoing' | 'fixed_days';
export type DoseStatus = 'pending' | 'taken' | 'snoozed' | 'missed';
export type TtsSpeed = 'normal' | 'slow';
export type AppScreen = 'home' | 'call';

export type VoiceIntent =
  | 'ask_timing'
  | 'add_medicine'
  | 'check_stock'
  | 'log_refill'
  | 'safety_advice'
  | 'log_symptom'
  | 'schedule_summary'
  | 'app_control'
  | 'confirm_taken'
  | 'snooze'
  | 'noisy'
  | 'unknown';

export interface MedicineLocalizedInfo {
  name: string;
  condition: string;
  dosageScript: string;
  reminderScript: string;
  confirmScript: string;
  snoozeScript: string;
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  pillShape: 'oval' | 'round' | 'caplet';
  pillColor: string;
  pillColorName: string;
  doseTimes: TimeOfDay[];
  mealTiming: MealTiming;
  courseType: CourseType;
  courseDays?: number | null;
  stockRemaining: number;
  paused?: boolean;
  condition: string;
  aliases?: string[];
  localizedInfo: Record<Language, MedicineLocalizedInfo>;
}

export interface DoseSlot {
  timeOfDay: TimeOfDay;
  status: DoseStatus;
  medicine?: Medicine;
  snoozeEndTime?: number;
}

export interface DoctorLogEntry {
  id: string;
  timestamp: string;
  symptomText: string;
  symptomType: string;
  linkedMedicine?: string | null;
  guidance: string;
}

export interface IntentResult {
  intent: VoiceIntent;
  confidence: number;
  responseText: string;
  spokenResponse: string;
  providerStatus?: string;
  targetMedicineId?: string;
  newMedicine?: Medicine;
  refillQuantity?: number;
  stockRemaining?: number;
  lowStock?: boolean;
  safetyCategory?: 'missed_dose' | 'interaction';
  symptomType?: string;
  linkedMedicine?: string | null;
  highlightSlot?: TimeOfDay;
  controlAction?: 'slower' | 'repeat' | 'switch_language' | 'pause_medicine';
  targetLanguage?: Language;
}

export interface ContextualCardState {
  intent: VoiceIntent;
  spokenText: string;
  medicine?: Medicine | null;
  safetyCategory?: 'missed_dose' | 'interaction';
  symptomEntry?: DoctorLogEntry;
  highlightSlot?: TimeOfDay;
  lowStock?: boolean;
}
