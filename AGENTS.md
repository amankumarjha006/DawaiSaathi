# AGENTS.md — Build for Bharat (Round 2) Prototype Specification

## 1. Mission & Product Overview
Build a working, end-to-end **voice-first** prototype for the **Scaler × Wispr Flow: Build for Bharat** hackathon under the **Healthcare access** theme.
- **Product Concept:** A regional-language spoken medication companion for elderly patients (60+), semi-literate caregivers, and non-English-speaking families in Tier-2, Tier-3, and rural India.
- **Core Problem Solved:** Millions of patients leave crowded clinics and pharmacies with handwritten English prescriptions they cannot read, leading to forgotten meal-timing rules (before vs. after food), missed doses, and accidental double-dosing.
- **Scope Rule:** Build **one core flow working end-to-end** cleanly and reliably rather than a bloated multi-feature product. Keep the architecture modular so it can be extended in Round 3.

---

## 2. Hard Hackathon Rules & Non-Negotiable Constraints
Every technical decision MUST obey these evaluation rules:

1. **`docker compose up` Compatibility (CRITICAL):**
   - The entire application (frontend + backend) MUST build and start cleanly via a single `docker compose up` command from the repository root.
   - Do not require manual database migrations, custom CLI scripts, or host-machine dependencies outside Docker.
2. **Zero-Key Startup & `"key not set"` Rule (CRITICAL):**
   - **NEVER commit real API keys** or a `.env` file to Git.
   - Commit a `.env.example` file listing all environment variables with placeholder values.
   - When `docker compose up` runs **without a `.env` file or without real API keys**, the app MUST still boot straight to its main usable screen without crashing or throwing 500 errors.
   - Any feature/provider that relies on an unset API key must display a visible `"key not set"` indicator/badge and seamlessly fall back to built-in browser/local voice execution so the prototype remains 100% interactive.
3. **No Authentication / Login Wall:**
   - The app must launch directly into the active product experience. Do NOT add sign-up, login, or OTP screens.
4. **Voice-First Interaction (Not a Text Chatbot):**
   - Speaking and listening must be the primary way the user completes the workflow, not a secondary floating widget.
   - Every major user action must accept voice input AND respond with spoken audio output alongside large visual icons.
5. **Public Repository Hygiene:**
   - Include a clear `README.md` documenting how to run via `docker compose up`, how to configure optional API keys in `.env`, and a summary of third-party voice/model dependencies.

---

## 3. Target Users, Languages & Code-Switching
- **Primary Users:** Elderly patients, semi-literate caregivers, and non-English-speaking households using basic smartphones at home or in noisy local medical stores.
- **Supported Languages:**
  - **Hindi** (default on launch)
  - **Marathi**
  - **Tamil**
  - **English**
- **Code-Switching & Regional Vocabulary:**
  - Users naturally mix regional grammar with English medical terms (Hinglish, Tanglish, Marathi-English).
  - Intent parsing must recognize mixed terms such as: `"goli"`, `"dawai"`, `"tablet"`, `"syrup"`, `"BP"`, `"sugar"`, `"khane ke baad"`, `"khane se pehle"`, `"nashta"`, `"subah"`, `"dopahar"`, `"raat"`, `"haan le li"`, and `"15 minute baad"`.

---

## 4. Recommended Tech Stack & Repository Layout
Keep dependencies lightweight and fast to build inside Docker:
- **Frontend:** React + Vite + TypeScript + Tailwind CSS (served via Nginx or Vite dev/preview server in Docker).
- **Backend:** Python FastAPI (lightweight, fast startup, handles optional Groq/Gemini STT/LLM calls and medicine lookup).
- **Storage:** In-memory / browser `localStorage` pre-populated with realistic Indian prescriptions (eliminates external DB container overhead).

```text
/
├── AGENTS.md
├── README.md
├── .env.example
├── .gitignore
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── app/
│       ├── main.py
│       ├── medicines.py      # Verified Indian sample medicine database & rules
│       └── voice_engine.py   # Optional Groq/Gemini integration + "key not set" fallback
└── frontend/
    ├── Dockerfile
    ├── package.json
    └── src/
        ├── components/       # LanguageSelector, MedicineScanner, VoiceMicButton, IncomingCallModal, AdherenceStrip
        ├── hooks/            # useSpeechEngine (Web Speech API + Backend API dual-mode)
        └── data/             # Localized Hindi, Marathi, Tamil, English voice scripts & sample strips
```

---

## 5. Core End-to-End Flows to Implement

### Flow 1: Language Selection & Spoken Onboarding
- Display 4 large, high-contrast language cards (**हिन्दी / Hindi**, **मराठी / Marathi**, **தமிழ் / Tamil**, **English**) with Hindi pre-selected.
- Tapping a language immediately speaks a warm greeting in that language explaining how to scan/select a medicine and ask a question.

### Flow 2: Scan Prescription / Medicine Strip & Spoken Q&A
- Provide a prominent **"Scan Medicine"** camera/image upload trigger alongside **3 preloaded sample Indian medicine cards** for instant one-tap testing during demos:
  1. **Telma 40 (White Morning BP Tablet):** Take 1 tablet every morning after breakfast, ongoing.
  2. **Glycomet-GP 1 (After-Meal Diabetes Tablet):** Take 1 tablet before/with breakfast and dinner, ongoing.
  3. **Augmentin 625 Duo (5-Day Antibiotic):** Take 1 tablet twice daily after food for 5 days.
- Once a medicine is scanned or selected, the user holds/taps the central pulsing **Microphone Button** and asks naturally:
  - *"Should I take this white tablet before or after food?"*
  - *"Yeh safed goli khane se pehle leni hai ya baad mein?"*
- **Product Response:**
  - **Spoken Output:** Speaks the exact dosage rule aloud in simple, slow-paced, jargon-free regional speech (e.g., *"Yeh safed goli roz subah nashta karne ke baad ek baar leni hai."*).
  - **Visual Output:** Displays large, self-explanatory icons (no dense paragraphs):
    - Pill color/shape badge
    - Time-of-day icon (Sun = Morning, Afternoon Sun, Moon = Night)
    - Meal-timing icon (Full Plate = After Food, Empty Plate = Before Food)
    - Course duration badge (e.g., `5 Days`)
  - Automatically adds the medicine to the user's active daily schedule.

### Flow 3: Automated Voice Call Reminder & Spoken Adherence Logging
- Include a prominent **"Simulate Dose Call"** button in the header/top bar for live evaluation and demo recording.
- Triggering it opens a **full-screen incoming phone-call UI** (with subtle ringtone audio, caller name *"Dawai Saathi Reminder"*, and the medicine icon).
- When answered (or auto-connected in demo mode), it speaks the reminder aloud in the selected language:
  - *"Subah ki BP ki goli ka samay ho gaya hai. Agar nashta ho gaya ho toh ek safed goli le lijiye."*
- **User Spoken Reply:**
  - Saying **"Yes, I took it"** / **"Haan, le li"** → Logs the morning dose with a green checkmark on the daily adherence strip and confirms aloud: *"Shukriya, aapki subah ki dawai note kar li gayi hai."*
  - Saying **"Remind me in 15 minutes after I eat"** / **"15 minute baad yaad dilana"** → Snoozes the dose, starts a live 15-minute countdown badge, and confirms aloud.

### Flow 4: Noise, Accents, Misheard Input & Demo Fallbacks
- **Noise & Low-Confidence Recovery:**
  - Show a live audio waveform ring while listening.
  - If speech is empty, cut off, or low-confidence, never guess medical dosage—ask a single simple either/or question aloud (*"Kya aapne safed goli le li hai, ya main 15 minute baad phir yaad dilaun?"*) and show two large color-coded buttons (**Green: Took It** / **Amber: Snooze 15m**) as a one-tap fallback.
- **Mic-Less / Automated Testing Fallback:**
  - Beneath the mic button, provide compact **Simulated Voice Chips** (e.g., 🎙️ *"Before or after food?"*, 🎙️ *"Haan, le li"*, 🎙️ *"15 min baad yaad dilana"*) that inject the exact phrase into the voice pipeline so evaluators without a microphone can still trigger the full spoken flow.

---

## 6. UI/UX & Accessibility Guidelines
- **Mobile-First Frame:** Render inside a clean mobile-first container (`max-w-md mx-auto`) centered on desktop viewports so it looks like a native mobile companion on laptop screens.
- **Elderly-First Ergonomics:**
  - Minimum `18px` body text, `24px+` headers, minimum `56px` touch targets, and WCAG AAA high-contrast colors.
  - Zero nested navigation menus or settings drawers.
- **API Status Transparency:**
  - Display a small, non-intrusive status pill in the top bar:
    - If `GROQ_API_KEY` / `GEMINI_API_KEY` is configured: `Voice Engine: Cloud AI Active`
    - If keys are missing: `Cloud API: key not set (Using Built-in Browser Voice)`

---

## 7. Environment Variables (`.env.example`)
Create `.env.example` at the repo root with these exact placeholders:

```env
# Optional: Used for cloud Whisper STT & multilingual medical Q&A when provided.
# If left empty or omitted, the app automatically uses built-in browser Web Speech API and displays "key not set".
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
VITE_API_BASE_URL=http://localhost:8000
```

---

## 8. Definition of Done (Verification Checklist)
Before considering the build complete, verify all of the following:
- [ ] Running `docker compose up --build` with **no `.env` file** starts both frontend and backend with zero errors.
- [ ] Opening `http://localhost:3000` (or configured frontend port) loads the main screen immediately without login, clearly showing `"key not set"` for unconfigured cloud keys while still executing spoken TTS/STT and simulated voice flows.
- [ ] Selecting Hindi, Marathi, Tamil, or English plays spoken audio feedback.
- [ ] Selecting a medicine strip and asking *"before or after food"* (via mic or simulated voice chip) speaks the answer aloud and updates the visual meal/time icons.
- [ ] Clicking **"Simulate Dose Call"** opens the incoming call screen, speaks the dose reminder, and responds to *"Yes, I took it"* or *"Remind me in 15 minutes"* by updating the daily adherence strip.