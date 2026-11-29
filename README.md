# Dawai Saathi — Voice-First Medication Companion

A regional-language, voice-first medication companion designed for elderly patients (60+), semi-literate caregivers, and non-English-speaking families in Tier-2, Tier-3, and rural India.

Built for the **Scaler × Wispr Flow: Build for Bharat** hackathon (**Healthcare Access** theme).

---

## Why Dawai Saathi?

Patients often leave busy clinics with handwritten English prescriptions or pharmacy bills they cannot easily read, leading to confusion around before-vs-after-meal rules, missed doses, and accidental double-dosing.

**Dawai Saathi** launches straight into a calm, high-contrast mobile companion (no login or OTP wall) that reads prescriptions, speaks dosage rules slowly in **Hindi, Marathi, Tamil, or English** (including Hinglish, Marathi-English, and Tanglish), tracks pill stock, logs symptoms for doctor visits, and simulates phone-call reminders.

---

## Quick Start

### Option 1: Docker Compose (Single-Command Launch)
Boots both backend and frontend immediately—**even with no `.env` file or API keys**:

```bash
docker compose up --build
```

Open **http://localhost:3000** in your browser.

### Option 2: Local Development (`backend/.venv` + Vite Simultaneously)
Runs the FastAPI backend (`http://localhost:8000`) inside [`backend/.venv`](backend/.venv) and the Vite frontend (`http://localhost:3000`) together from one script:

```bash
python run_local.py
```

*(Platform wrappers [`run-local.ps1`](run-local.ps1) for Windows PowerShell and [`run-local.sh`](run-local.sh) for macOS/Linux are also included.)*

---

## Optional Cloud AI API Keys (`.env.example`)

Dawai Saathi works **100% interactively with zero API keys**. When no keys are configured, the top status pill displays:
`Cloud API: key not set · Browser Voice Active`
and API responses include `"provider_status": "key not set"`.

To enable **Cloud Prescription Vision (Photo & PDF OCR)**, **Cloud LLM NLU**, and **Native Gemini Regional TTS** (especially helpful on systems without local Marathi/Tamil voices):

1. Copy [`.env.example`](.env.example) to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Obtain free API keys from the official portals:
   - **Google Gemini API Key (`GEMINI_API_KEY`)** — Get key: **https://aistudio.google.com/apikey**
     - Powers prescription photo/PDF extraction (`gemini-3-flash-preview`), multilingual intent extraction, and native Marathi/Tamil/Hindi/English speech audio (`gemini-2.5-flash-preview-tts`).
   - **Groq API Key (`GROQ_API_KEY`)** — Get key: **https://console.groq.com/keys**
     - Powers fast multilingual LLM intent extraction and text receipt parsing (`openai/gpt-oss-20b` / `qwen/qwen3.8-27b`).
3. Paste your keys into `.env` (never commit `.env`—it is ignored by [`.gitignore`](.gitignore)) and restart `python run_local.py` or `docker compose up --build`.

---

## How to Operate Dawai Saathi (User & Evaluator Guide)

### 1. Switch Languages (Hindi · Marathi · Tamil · English)
- Tap the language pill (**हिं / मरा / த / EN**) in the top-right header.
- Choose **हिन्दी (Hindi)**, **मराठी (Marathi)**, **தமிழ் (Tamil)**, or **English**.
- The entire UI, voice recognition locale (`hi-IN`, `mr-IN`, `ta-IN`, `en-IN`), spoken audio, and `<html lang>` update immediately and speak a warm greeting.

### 2. Upload & Auto-Analyze a Prescription Receipt or Photo
- Tap the **Scan Prescription / Strip** dashed card inside **Medicine Cabinet** (or drag-and-drop a file into the sheet).
- Upload any **clinic prescription photo** (`JPG`/`PNG`/`WEBP`), **PDF receipt** (`.pdf`), or **text receipt** (`.txt`)—or tap one of the **Instant Demo Strip Scan** pills.
- Dawai Saathi automatically reads the document, extracts every medicine with its **dose times** (Morning / Afternoon / Night, decoding `OD`, `BD`, `TDS`, `1-0-1`, etc.), **meal timing** (`Before Food` / `After Food` / `With Food`), **course duration**, and **pill count**, adds them to your Medicine Cabinet & Today's Schedule, opens the first medicine's Dosage Card, and reads the summary aloud.

### 3. Ask Questions by Voice (or Mic-Less Simulated Chips)
- Tap the large central **Microphone Orb** and speak naturally in Hindi, Marathi, Tamil, English, or code-switched Hinglish/Tanglish.
- **No microphone?** Use the horizontal **Try Saying** chips directly below the orb, or tap **All Voice Commands** to open a categorized menu covering all 8 intents in one tap.
- Use the **Repeat**, **Slower** (`0.75×` speech rate), or **Stop** pills under the orb (or the **Normal / Slow** pill in the status bar) anytime.

### 4. All 8 Supported Voice Flows

| # | Voice Category | Example Phrases | What the App Does |
|---|---|---|---|
| 1 | **Dosage & Meal Timing** | *"Yeh safed goli khane se pehle leni hai ya baad mein?"*, *"Should I take this white tablet before or after food?"* | Speaks the slow-paced regional instruction and displays a visual **Dosage Card** (pill SVG, sun/moon time, empty/full plate meal icon, course badge). |
| 2 | **Add Medicine by Voice** | *"Add Dolo 650 morning and night after food for 3 days"*, *"Subah aur raat khane ke baad ek Crocin add kar do 5 din ke liye"* | Extracts medicine name, slots, meal timing, duration, and default `10` tablets; adds it to the cabinet and schedule; speaks confirmation. |
| 3 | **Pill Stock & Refills** | *"Kitni BP ki goli bachi hai?"*, *"Bought a refill of 10 Telma tablets"*, *"Naya patta le aaya, 10 goli add kar do"* | **Telma 40** starts pre-seeded at **2 pills left (Low Stock)**; shows the stock meter card, allows `+10 Refill`, and auto-deducts 1 pill when doses are confirmed. |
| 4 | **Missed Dose & Drug Safety** | *"Subah ki goli bhool gaya, ab le loon?"*, *"Kya main BP aur sugar ki goli ek saath le sakta hoon?"* | Shows a high-contrast amber **Safety Guidance Card** advising never to double-dose, explaining meal separation, and displaying a doctor/pharmacist disclaimer. |
| 5 | **Side-Effect & Symptom Check-In** | *"Dawai khane ke baad chakkar aa raha hai"*, *"Pet mein jalan ho rahi hai"*, *"Sar dard ho raha hai"* | Cross-references active medicines (e.g., BP drop with Telma 40 or empty-stomach acidity with Augmentin 625) and saves a timestamped entry to the **Doctor Visit Log**. |
| 6 | **Schedule & Adherence Summary** | *"Aaj raat ko kaunsi dawai leni hai?"*, *"Aaj maine kaunsi dawai le li?"* | Reads out remaining or completed doses and highlights the matching Morning/Afternoon/Night slot on Today's Schedule. |
| 7 | **Voice Controls & Navigation** | *"Dheere bolo"*, *"Marathi mein bolo"*, *"Switch to English"*, *"Augmentin band kar do"* | Lowers speech speed (`0.92` → `0.75`), switches app language, repeats the last response, or pauses a finished course. |
| 8 | **Incoming Dose Call & Snooze** | *"Haan, le li"*, *"15 minute baad yaad dilana"* | Trigger via **Simulate Dose Call** in the header (see below). |

### 5. Simulate an Incoming Dose Reminder Call
- Tap **Simulate Dose Call** in the top header.
- A full-screen incoming call overlay appears with synthesized Web Audio ringtone chimes:
  - **Answer:** Connects the call, speaks the medicine reminder aloud, and listens for your reply (or lets you tap **Yes, took it** / **Remind in 15 min** / simulated voice chips).
  - **Yes, took it:** Marks the slot **Taken** (animated emerald checkmark), deducts 1 tablet from stock, and speaks confirmation.
  - **Remind in 15 min:** Marks the slot **Snoozed** with a live ticking `15:00` countdown badge.
  - **Decline:** Marks the slot **Missed** and displays a one-tap **Reschedule 15 min** prompt below Today's Schedule.

### 6. Today's Schedule, Noise Recovery & Doctor Visit Log
- **Today's Schedule (Morning · Afternoon · Night):** Tap any slot to toggle **Taken** (deducts 1 pill) or tap again to **Undo** (restores 1 pill) cleanly without double-deduction.
- **Noise & Misheard Recovery:** Tap the **Simulate noisy background** chip (or end mic input with no speech) to trigger the calm amber recovery card that never guesses dosage—asking a single either/or question aloud with large **Yes, took it** / **Remind in 15 min** buttons.
- **Doctor Visit Log:** Tap the clipboard icon in the top-right header (shows an amber dot when symptoms are logged) to review today's adherence summary, timestamped symptoms linked to medicines, or tap **Reset Demo Data** to restore the preloaded demo state.

---

## Backend API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Liveness check (`{"status": "ok"}`) |
| `GET` | `/api/status` | Reports `"active"` or `"key not set"` for Groq & Gemini + active engine |
| `GET` | `/api/medicines` | Returns preloaded Indian sample medicines (`Telma 40`, `Glycomet-GP 1`, `Augmentin 625 Duo`) |
| `POST` | `/api/voice/intent` | Parses multilingual/code-switched utterances across all 8 intent categories |
| `POST` | `/api/voice/tts` | Synthesizes native Hindi/Marathi/Tamil/English WAV audio via Gemini TTS (returns `503` `"key not set"` if unset) |
| `POST` | `/api/prescription/analyze` | Extracts medicines, dosages, meal timing & durations from uploaded photos, PDFs, or text receipts |
| `POST` | `/api/voice/transcribe` | Cloud STT readiness check (`"key not set"` when `GROQ_API_KEY` is absent) |

---

## Repository Structure & Third-Party Dependencies

```text
/
├── AGENTS.md                       # Hackathon prototype specification
├── README.md                       # This operating & setup guide
├── .env.example                    # Optional API key template with setup links
├── .gitignore
├── docker-compose.yml              # One-command containerized launch (ports 3000 & 8000)
├── run_local.py                    # Cross-platform launcher (backend/.venv + Vite)
├── run-local.ps1 / run-local.sh    # Shell launcher wrappers
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt            # fastapi, uvicorn[standard], pydantic
│   └── app/
│       ├── main.py                 # FastAPI endpoints & CORS
│       ├── medicines.py            # Preloaded Indian medicine catalog & localized scripts
│       ├── intent_engine.py        # Deterministic 8-category multilingual NLP & slot parser
│       ├── prescription_analyzer.py# Receipt normalization & local text/fallback parser
│       └── cloud_providers.py      # Optional Groq & Gemini Vision/TTS/NLU integration
└── frontend/
    ├── Dockerfile                  # Multi-stage Node build → Nginx serve
    ├── nginx.conf                  # /api reverse proxy (15M upload limit) + SPA routing
    ├── package.json                # React 18, Vite 5, TypeScript, Tailwind CSS, Framer Motion, Lucide
    └── src/
        ├── App.tsx                 # Main mobile-first companion orchestration
        ├── data/                   # Localized translations (hi/mr/ta/en) & sample medicines
        ├── hooks/                  # useAppState (localStorage), useSpeechEngine, useDialogA11y
        └── components/             # Header, EngineStatus, VoiceOrb, ContextualResponseCard,
                                    # SimulatedChips, VoiceCommandsSheet, AdherenceStrip,
                                    # MedicineCards, DosageCard, ScanSheet, DoctorLogSheet,
                                    # IncomingCallOverlay, NoiseRecovery, LanguageSelector, PillIllustration
```

**Third-Party Dependencies:**
- **Frontend:** `react`, `react-dom`, `framer-motion`, `lucide-react`, `tailwindcss`, `vite`, `typescript`, Google Fonts (`Plus Jakarta Sans`, `Noto Sans Devanagari`, `Noto Sans Tamil`), browser Web Speech API (`SpeechRecognition` & `speechSynthesis`).
- **Backend:** `fastapi`, `uvicorn[standard]`, `pydantic`, Python standard library (`urllib.request`, `struct`, `re`, `json`); optional cloud APIs: Google Gemini (`gemini-3-flash-preview`, `gemini-2.5-flash-preview-tts`) and Groq (`openai/gpt-oss-20b`, `qwen/qwen3.8-27b`).
