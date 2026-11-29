"""
Dawai Saathi — Deterministic Multilingual & Code-Switching Intent Engine
=========================================================================
Supports 8 distinct voice input categories plus noise recovery across
Hindi, Marathi, Tamil, English, and mixed Hinglish / Tanglish / Marathi-English:
  1. Dosage & Meal-Timing Q&A (`ask_timing`)
  2. Add New Medicine Purely by Voice (`add_medicine`)
  3. Pill Stock Check (`check_stock`) & Spoken Refill Logging (`log_refill`)
  4. Missed-Dose & Drug-Interaction Safety Advisor (`safety_advice`)
  5. Spoken Side-Effect & Symptom Check-In (`log_symptom`)
  6. Daily Schedule & Adherence Summary Queries (`schedule_summary`)
  7. Voice-Controlled Accessibility & Navigation (`app_control`)
  8. Call Confirmation (`confirm_taken`) & Snooze (`snooze`)
"""

from __future__ import annotations

import re
from typing import Any

from .medicines import (
    SAMPLE_MEDICINES,
    find_medicine_in_text,
    get_medicine_by_id,
)

# ---------------------------------------------------------------------------
# Keyword banks (boundary-aware matching via `(?<!\w)...(?!\w)`)
# ---------------------------------------------------------------------------

_NOISY_KEYWORDS = [
    "noisy background", "simulate noisy", "noise", "shor", "unclear",
]

_SLOWER_KEYWORDS = [
    "dheere", "dhire", "slow", "slower", "aaram se",
    "धीरे", "हळू", "सावकाश", "மெதுவாக",
]

_REPEAT_KEYWORDS = [
    "phir se", "repeat", "dobara", "again", "batao",
    "फिर से", "पुन्हा", "परत", "மீண்டும்",
]

_PAUSE_KEYWORDS = [
    "band kar", "band karo", "bandh kar", "pause", "stop taking",
    "बंद कर", "बंद करा", "थांबवा", "நிறுத்து",
]

_LANGUAGE_SWITCH_MAP: dict[str, list[str]] = {
    "hi": ["hindi", "हिन्दी", "हिंदी"],
    "mr": ["marathi", "मराठी"],
    "ta": ["tamil", "தமிழ்"],
    "en": ["english", "अंग्रेजी", "इंग्रजी", "ஆங்கிலம்"],
}

_REFILL_KEYWORDS = [
    "refill", "naya patta", "patta", "bought", "khareeda", "kharida", "le aaya",
    "new strip", "strip", "पत्ता", "खरीदा", "रिफिल", "नवीन पत्ता", "पुதிய அட்டை", "புதிய அட்டை",
]

_STOCK_KEYWORDS = [
    "kitni", "kitne", "kiti", "how many", "bachi", "bacha", "remaining", "left",
    "stock", "khatam", "बची", "कितनी", "किती", "शिल्लक", "उरल्या",
    "எத்தனை", "மீதி", "இருப்பு",
]

_ADD_MEDICINE_KEYWORDS = [
    "add", "add kar", "jod do", "jodo", "shuru", "new medicine", "nayi dawai",
    "add new", "नयी दवाई", "जोड़", "जोडा", "जोडावे", "சேர்", "சேர்க்கவும்",
]

_MISSED_DOSE_KEYWORDS = [
    "bhool", "bhul", "forgot", "forget", "missed", "miss", "chhoot", "chhut",
    "double", "visarlo", "maranthutten", "भूल", "छूट", "विसरलो", "चुकली", "राहिली",
    "மறந்து", "மறந்துவிட்டேன்", "தவறியது",
]

_INTERACTION_KEYWORDS = [
    "ek saath", "ek sath", "together", "combine", "mix", "interaction",
    "bp aur sugar", "bp and sugar", "दोनों साथ", "एक साथ", "एकत्र", "सोबत",
    "ஒன்றாக", "சேர்த்து",
]

_DIZZINESS_KEYWORDS = [
    "chakkar", "dizzy", "dizziness", "giddy", "lightheaded", "faint",
    "चक्कर", "भोवळ", "गरगर", "தலைச்சுற்றல்", "தலை சுற்றல்", "சுற்றலாக", "சுற்றுகிறது",
]

_ACIDITY_KEYWORDS = [
    "pet mein", "pet me", "jalan", "acidity", "gas", "stomach", "burning",
    "nausea", "ultee", "ulti", "पोटात", "जळजळ", "पेट", "जलन",
    "வயிறு", "வயிற்று", "வயிற்றில்", "எரிச்சல்",
]

_GENERAL_SYMPTOM_KEYWORDS = [
    "sar dard", "headache", "dard", "pain", "bukhar", "fever", "khansi",
    "cough", "rash", "weakness", "thakan", "सर दर्द", "बुखार",
    "डोकेदुखी", "ताप", "दुखत", "தலைவலி", "காய்ச்சல்", "வலி",
]

_SCHEDULE_KEYWORDS = [
    "kaunsi", "kya lena", "what do i take", "what have i taken", "hisaab",
    "hisab", "summary", "schedule", "aaj maine", "aaj raat", "tonight",
    "taken today", "कब क्या", "हिसोब", "हिसाब", "आज कौनसी",
    "आज रात्री", "कोणते औषध", "कोणती औषधे", "आजचे",
    "இன்று என்ன", "இன்று இரவு", "என்ன மருந்து",
]

_SNOOZE_KEYWORDS = [
    "15 minute", "15 min", "baad yaad", "yaad dilana", "thodi der",
    "abhi nahi", "remind", "snooze", "later", "not now", "in 15", "after 15",
    "nantara", "nantar", "athavan", "appuram", "15 nimisham",
    "15 मिनट", "याद दिलाना", "मिनिटांनी", "आठवण",
    "நிமிடம்", "நினைவூட்டு", "கழித்து",
]

_CONFIRM_KEYWORDS = [
    "haan", "han", "le li", "li hai", "le liya", "ho gaya", "ho gya",
    "kha li", "kha liya", "took", "taken", "yes", "done", "confirmed",
    "already took", "ghetli", "ghetla", "jhala", "zala", "eduthuthen",
    "eduthutten", "aama", "हाँ", "ले ली",
    "हो", "घेतली", "घेतले", "ஆமா", "ஆம்", "எடுத்தேன்", "எடுத்துட்டேன்", "சாப்பிட்டேன்",
]

_TIMING_KEYWORDS = [
    "pehle", "baad", "pahle", "khane", "khana", "kab", "nashta", "subah",
    "dopahar", "raat", "shaam", "before", "after", "food", "meal", "when",
    "timing", "breakfast", "lunch", "dinner", "empty stomach", "jevna",
    "jevnapurvi", "jevnananter", "eppothu", "saappidum", "sapadu", "saappadu",
    "पहले", "बाद", "खाने",
    "जेवणाआधी", "जेवणानंतर", "जेवणापूर्वी", "नंतर", "आधी", "केव्हा", "कधी",
    "சாப்பிடும்", "சாப்பாட்டுக்கு", "முன்", "பின்", "எப்போது",
]


def _has_any(text_lower: str, keywords: list[str]) -> bool:
    for kw in keywords:
        # Indic scripts (Devanagari/Tamil) use Unicode combining vowel marks that Python's `\w`
        # splits into `\W`; match on whitespace/punctuation boundaries or substring for non-ASCII.
        if any(ord(ch) > 127 for ch in kw):
            if len(kw) >= 3:
                if kw in text_lower:
                    return True
            else:
                if re.search(rf"(?:^|[\s,?.!।\"'()\-]){re.escape(kw)}(?=$|[\s,?.!।\"'()\-])", text_lower):
                    return True
        elif re.search(rf"(?<!\w){re.escape(kw)}(?!\w)", text_lower):
            return True
    return False


# ---------------------------------------------------------------------------
# Slot extractors
# ---------------------------------------------------------------------------

def _extract_slots(text_lower: str) -> list[str]:
    slots: list[str] = []
    if _has_any(text_lower, ["morning", "subah", "sakali", "kaalai", "सुबह", "सकाळ", "காலை"]):
        slots.append("morning")
    if _has_any(text_lower, ["afternoon", "dopahar", "dupar", "madhyanam", "दोपहर", "दुपार", "மதியம்"]):
        slots.append("afternoon")
    if _has_any(text_lower, ["night", "raat", "ratri", "iravu", "evening", "shaam", "रात", "रात्र", "இரவு"]):
        slots.append("night")
    return slots or ["morning"]


def _extract_meal_timing(text_lower: str) -> str:
    if _has_any(text_lower, ["before", "pehle", "pahle", "empty stomach", "khali pet", "पहले", "जेवणापूर्वी", "முன்"]):
        return "before_food"
    if _has_any(text_lower, ["with food", "with meal", "ke saath", "सोबत", "உடன்"]):
        return "with_food"
    return "after_food"


def _extract_duration_days(text_lower: str) -> int | None:
    m = re.search(r"(\d+)\s*(?:days?|din|dino|divas|naatkal|दिन|दिवस|நாட்கள்)", text_lower)
    if m:
        return max(1, min(90, int(m.group(1))))
    return None


def _extract_quantity(text_lower: str, default: int = 10) -> int:
    m = re.search(r"(\d+)\s*(?:goli|goliya|tablets?|tabs?|pills?|capsules?|गोली|गोळ्या|மாத்திரை)?", text_lower)
    if m:
        val = int(m.group(1))
        if 1 <= val <= 200:
            return val
    return default


def _extract_new_medicine_name(raw_text: str) -> str:
    # Remove known command/schedule filler words to isolate the medicine name
    cleaned = raw_text.strip()
    known_brands = [
        (r"\bdolo\s*650\b", "Dolo 650"),
        (r"\bcrocin\b", "Crocin"),
        (r"\bpan\s*40\b", "Pan 40"),
        (r"\becosprin\b", "Ecosprin 75"),
        (r"\bparacetamol\b", "Paracetamol"),
        (r"\bmetformin\b", "Metformin"),
        (r"\batorvastatin\b", "Atorvastatin"),
    ]
    lower = cleaned.lower()
    for pattern, label in known_brands:
        if re.search(pattern, lower):
            return label

    # Try phrase after "add " or before "add kar"
    m = re.search(r"(?:add|new medicine|nayi dawai)\s+([a-zA-Z0-9\- ]{2,24})", cleaned, re.I)
    if m:
        candidate = m.group(1)
        candidate = re.split(
            r"\b(?:morning|afternoon|night|subah|dopahar|raat|before|after|pehle|baad|for|aur|ke)\b",
            candidate,
            maxsplit=1,
            flags=re.I,
        )[0].strip()
        if len(candidate) >= 2:
            return candidate.title()

    m2 = re.search(r"\bek\s+([a-zA-Z0-9\-]{3,20})\s+add\b", cleaned, re.I)
    if m2:
        return m2.group(1).title()

    return "Dolo 650"


# ---------------------------------------------------------------------------
# Localized Builders per Intent
# ---------------------------------------------------------------------------

def _localized_meal(meal: str, lang: str) -> str:
    table = {
        "before_food": {"hi": "खाने से पहले", "mr": "जेवणापूर्वी", "ta": "சாப்பாட்டுக்கு முன்", "en": "before food"},
        "with_food": {"hi": "खाने के साथ", "mr": "जेवणासोबत", "ta": "சாப்பாட்டுடன்", "en": "with food"},
        "after_food": {"hi": "खाने के बाद", "mr": "जेवणानंतर", "ta": "சாப்பாட்டுக்குப் பிறகு", "en": "after food"},
    }
    return table.get(meal, table["after_food"]).get(lang, "after food")


def _localized_slots(slots: list[str], lang: str) -> str:
    names = {
        "morning": {"hi": "सुबह", "mr": "सकाळी", "ta": "காலை", "en": "morning"},
        "afternoon": {"hi": "दोपहर", "mr": "दुपारी", "ta": "மதியம்", "en": "afternoon"},
        "night": {"hi": "रात", "mr": "रात्री", "ta": "இரவு", "en": "night"},
    }
    sep = " और " if lang == "hi" else " आणि " if lang == "mr" else " மற்றும் " if lang == "ta" else " and "
    return sep.join(names[s].get(lang, s) for s in slots)


def _build_new_medicine(raw_text: str, lang: str) -> dict[str, Any]:
    lower = raw_text.lower()
    name = _extract_new_medicine_name(raw_text)
    slots = _extract_slots(lower)
    meal = _extract_meal_timing(lower)
    days = _extract_duration_days(lower)
    slug = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_") or "custom_med"

    slots_hi = _localized_slots(slots, "hi")
    slots_mr = _localized_slots(slots, "mr")
    slots_ta = _localized_slots(slots, "ta")
    slots_en = _localized_slots(slots, "en")

    days_hi = f" {days} दिन तक" if days else ""
    days_mr = f" {days} दिवस" if days else ""
    days_ta = f" {days} நாட்களுக்கு" if days else ""
    days_en = f" for {days} days" if days else ""

    localized_info = {
        "hi": {
            "name": name,
            "condition": "दैनिक दवाई",
            "dosageScript": f"{name} की एक गोली {slots_hi} {_localized_meal(meal, 'hi')}{days_hi} लेनी है।",
            "reminderScript": f"{name} लेने का समय हो गया है। कृपया {_localized_meal(meal, 'hi')} एक गोली लें।",
            "confirmScript": f"शुक्रिया, {name} की खुराक नोट कर ली गई है।",
            "snoozeScript": "ठीक है, 15 मिनट बाद फिर याद दिलाएंगे।",
        },
        "mr": {
            "name": name,
            "condition": "दैनिक औषध",
            "dosageScript": f"{name} ची एक गोळी {slots_mr} {_localized_meal(meal, 'mr')}{days_mr} घ्यायची आहे.",
            "reminderScript": f"{name} घेण्याची वेळ झाली आहे. कृपया {_localized_meal(meal, 'mr')} एक गोळी घ्या.",
            "confirmScript": f"धन्यवाद, {name} ची नोंद केली आहे.",
            "snoozeScript": "ठीक आहे, 15 मिनिटांनी पुन्हा आठवण करतो.",
        },
        "ta": {
            "name": name,
            "condition": "தினசரி மருந்து",
            "dosageScript": f"{name} ஒரு மாத்திரை {slots_ta} {_localized_meal(meal, 'ta')}{days_ta} எடுக்க வேண்டும்.",
            "reminderScript": f"{name} எடுக்கும் நேரம் ஆகிவிட்டது. {_localized_meal(meal, 'ta')} ஒரு மாத்திரை எடுங்கள்.",
            "confirmScript": f"நன்றி, {name} மருந்து பதிவு செய்யப்பட்டது.",
            "snoozeScript": "சரி, 15 நிமிடத்தில் மீண்டும் நினைவூட்டுவேன்.",
        },
        "en": {
            "name": name,
            "condition": "Daily Medicine",
            "dosageScript": f"Take 1 {name} tablet {slots_en} {_localized_meal(meal, 'en')}{days_en}.",
            "reminderScript": f"It is time for {name}. Please take one tablet {_localized_meal(meal, 'en')}.",
            "confirmScript": f"Thank you, your {name} dose has been noted.",
            "snoozeScript": "Okay, I will remind you again in 15 minutes.",
        },
    }

    med_obj = {
        "id": f"voice_{slug}",
        "name": name,
        "genericName": "Added by Voice",
        "pillShape": "round",
        "pillColor": "#DCFCE7",
        "pillColorName": "Soft Sage",
        "doseTimes": slots,
        "mealTiming": meal,
        "courseType": "fixed_days" if days else "ongoing",
        "courseDays": days,
        "stockRemaining": 10,
        "paused": False,
        "condition": "Voice Added",
        "localizedInfo": localized_info,
    }

    confirm_q = {
        "hi": f"मैंने {name} जोड़ दी है — {slots_hi}, {_localized_meal(meal, 'hi')}{days_hi}, 10 गोलियों के साथ। क्या यह सही है?",
        "mr": f"मी {name} जोडली आहे — {slots_mr}, {_localized_meal(meal, 'mr')}{days_mr}, 10 गोळ्यांसह. हे बरोबर आहे का?",
        "ta": f"{name} சேர்க்கப்பட்டது — {slots_ta}, {_localized_meal(meal, 'ta')}{days_ta}, 10 மாத்திரைகள். இது சரியா?",
        "en": f"I added {name} — {slots_en}, {_localized_meal(meal, 'en')}{days_en}, with 10 tablets in stock. Does that sound right?",
    }

    return {
        "intent": "add_medicine",
        "confidence": 0.91,
        "responseText": confirm_q[lang],
        "spokenResponse": confirm_q[lang],
        "newMedicine": med_obj,
    }


def _resolve_target_med(text_lower: str, medicine_id: str | None, custom_meds: list[dict] | None) -> dict:
    found = find_medicine_in_text(text_lower, custom_meds)
    if found:
        return found
    if medicine_id:
        for pool in (SAMPLE_MEDICINES, custom_meds or []):
            for m in pool:
                if m.get("id") == medicine_id:
                    return m
    return SAMPLE_MEDICINES[0]


def parse_intent(
    transcript: str,
    language: str = "hi",
    medicine_id: str | None = None,
    medicines_context: list[dict] | None = None,
    doses_context: list[dict] | None = None,
) -> dict[str, Any]:
    """Deterministic multilingual + code-switching intent parser across all 8 flows."""

    lang = language if language in ("hi", "mr", "ta", "en") else "hi"
    text = (transcript or "").strip()
    text_lower = text.lower()

    # 0. Noise / empty input -> never guess dosage
    if len(text) < 3 or _has_any(text_lower, _NOISY_KEYWORDS):
        noisy_msg = {
            "hi": "मुझे ठीक से सुनाई नहीं दिया। क्या आपने गोली ले ली है, या मैं 15 मिनट बाद याद दिलाऊं?",
            "mr": "मला नीट ऐकू आलं नाही. तुम्ही गोळी घेतली का, की 15 मिनिटांनी आठवण करू?",
            "ta": "எனக்கு சரியாகக் கேட்கவில்லை. மாத்திரை எடுத்தீர்களா, இல்லை 15 நிமிடம் கழித்து நினைவூட்டவா?",
            "en": "I didn't catch that clearly. Did you take the tablet, or should I remind you in 15 minutes?",
        }[lang]
        return {
            "intent": "noisy",
            "confidence": 0.0,
            "responseText": noisy_msg,
            "spokenResponse": noisy_msg,
        }

    # 7. Voice-Controlled App Accessibility & Navigation
    if _has_any(text_lower, _SLOWER_KEYWORDS):
        msg = {
            "hi": "ठीक है, अब मैं धीरे बोलूँगी।",
            "mr": "ठीक आहे, आता मी हळू बोलेन.",
            "ta": "சரி, இப்போது மெதுவாகப் பேசுகிறேன்.",
            "en": "Okay, I will speak slower now.",
        }[lang]
        return {
            "intent": "app_control",
            "confidence": 0.94,
            "controlAction": "slower",
            "responseText": msg,
            "spokenResponse": msg,
        }

    if _has_any(text_lower, _REPEAT_KEYWORDS):
        msg = {
            "hi": "जी, फिर से बताती हूँ।",
            "mr": "हो, पुन्हा सांगते.",
            "ta": "சரி, மீண்டும் சொல்கிறேன்.",
            "en": "Sure, repeating that for you.",
        }[lang]
        return {
            "intent": "app_control",
            "confidence": 0.92,
            "controlAction": "repeat",
            "responseText": msg,
            "spokenResponse": msg,
        }

    for target_lang, kws in _LANGUAGE_SWITCH_MAP.items():
        if _has_any(text_lower, kws) and any(
            w in text_lower for w in ("bolo", "mein", "me", "switch", "change", "language", "भाषा", "बोला", "பேசு")
        ):
            msg = {
                "hi": "अब मैं हिन्दी में बात करूँगी।",
                "mr": "आता मी मराठीत बोलेन.",
                "ta": "இப்போது தமிழில் பேசுகிறேன்.",
                "en": "Switched to English.",
            }[target_lang]
            return {
                "intent": "app_control",
                "confidence": 0.95,
                "controlAction": "switch_language",
                "targetLanguage": target_lang,
                "responseText": msg,
                "spokenResponse": msg,
            }

    if _has_any(text_lower, _PAUSE_KEYWORDS):
        target = _resolve_target_med(text_lower, medicine_id, medicines_context)
        med_name = target.get("localizedInfo", {}).get(lang, {}).get("name", target["name"])
        msg = {
            "hi": f"ठीक है, {med_name} का कोर्स रोक दिया गया है।",
            "mr": f"ठीक आहे, {med_name} चा कोर्स थांबवला आहे.",
            "ta": f"சரி, {med_name} நிறுத்தப்பட்டது.",
            "en": f"Okay, {med_name} has been paused.",
        }[lang]
        return {
            "intent": "app_control",
            "confidence": 0.9,
            "controlAction": "pause_medicine",
            "targetMedicineId": target["id"],
            "responseText": msg,
            "spokenResponse": msg,
        }

    # 3a. Spoken Refill Logging
    if _has_any(text_lower, _REFILL_KEYWORDS):
        target = _resolve_target_med(text_lower, medicine_id, medicines_context)
        qty = _extract_quantity(text_lower, default=10)
        med_name = target.get("localizedInfo", {}).get(lang, {}).get("name", target["name"])
        msg = {
            "hi": f"बहुत बढ़िया! {med_name} में {qty} गोलियाँ जोड़ दी गई हैं।",
            "mr": f"छान! {med_name} मध्ये {qty} गोळ्या जोडल्या आहेत.",
            "ta": f"நல்லது! {med_name} இருப்பில் {qty} மாத்திரைகள் சேர்க்கப்பட்டன.",
            "en": f"Great! Added {qty} tablets to your {med_name} stock.",
        }[lang]
        return {
            "intent": "log_refill",
            "confidence": 0.92,
            "targetMedicineId": target["id"],
            "refillQuantity": qty,
            "responseText": msg,
            "spokenResponse": msg,
        }

    # 3b. Pill Stock Check
    if _has_any(text_lower, _STOCK_KEYWORDS):
        target = _resolve_target_med(text_lower, medicine_id, medicines_context)
        stock = target.get("stockRemaining", 5)
        med_name = target.get("localizedInfo", {}).get(lang, {}).get("name", target["name"])
        low_note = {
            "hi": " स्टॉक कम है, नया पत्ता ले आइए।",
            "mr": " साठा कमी आहे, नवीन पत्ता आणा.",
            "ta": " இருப்பு குறைவாக உள்ளது, புதிய அட்டை வாங்கவும்.",
            "en": " Stock is low — please get a refill soon.",
        }[lang] if stock <= 3 else ""
        msg = {
            "hi": f"{med_name} की {stock} गोलियाँ बची हैं।{low_note}",
            "mr": f"{med_name} च्या {stock} गोळ्या शिल्लक आहेत.{low_note}",
            "ta": f"{med_name} {stock} மாத்திரைகள் மீதி உள்ளன.{low_note}",
            "en": f"You have {stock} tablets of {med_name} remaining.{low_note}",
        }[lang]
        return {
            "intent": "check_stock",
            "confidence": 0.91,
            "targetMedicineId": target["id"],
            "stockRemaining": stock,
            "lowStock": stock <= 3,
            "responseText": msg,
            "spokenResponse": msg,
        }

    # 2. Add New Medicine Purely by Voice
    if _has_any(text_lower, _ADD_MEDICINE_KEYWORDS):
        return _build_new_medicine(text, lang)

    # 4. Missed-Dose & Drug-Interaction Safety Advisor
    if _has_any(text_lower, _MISSED_DOSE_KEYWORDS):
        msg = {
            "hi": "अगर पिछली गोली छूट गई हो तो एक साथ दो गोलियाँ कभी न लें। अगर अगली खुराक का समय करीब है तो छूटी गोली छोड़ दें। सही सलाह के लिए अपने डॉक्टर या फार्मासिस्ट से पूछें।",
            "mr": "गोळी घ्यायची राहिली असेल तर कधीही दोन गोळ्या एकत्र घेऊ नका. पुढची वेळ जवळ असेल तर ती गोळी सोडून द्या. खात्रीसाठी डॉक्टरांचा सल्ला घ्या.",
            "ta": "மாத்திரை மறந்துவிட்டால் ஒருபோதும் இரண்டு மாத்திரைகளை ஒன்றாக எடுக்காதீர்கள். அடுத்த நேரம் நெருங்கிவிட்டால் அதைத் தவிர்க்கவும். மருத்துவரிடம் ஆலோசனை பெறவும்.",
            "en": "If you missed a dose, never take two tablets together to catch up. Skip it if your next dose is near, and confirm with your doctor or pharmacist.",
        }[lang]
        return {
            "intent": "safety_advice",
            "confidence": 0.91,
            "safetyCategory": "missed_dose",
            "responseText": msg,
            "spokenResponse": msg,
        }

    if _has_any(text_lower, _INTERACTION_KEYWORDS):
        msg = {
            "hi": "शुगर की गोली (Glycomet) खाने से पहले और BP की गोली (Telma) नाश्ते के बाद लेनी होती है। दोनों को एक साथ लेने से पहले अपने डॉक्टर से समय तय करें और खुराक खुद न बदलें।",
            "mr": "शुगरची गोळी जेवणापूर्वी आणि BP ची गोळी नाश्त्यानंतर घ्यायची असते. दोन्ही एकत्र घेण्यापूर्वी डॉक्टरांशी वेळ निश्चित करा.",
            "ta": "சர்க்கரை மாத்திரை சாப்பாட்டுக்கு முன் மற்றும் BP மாத்திரை காலை உணவுக்குப் பிறகு எடுக்க வேண்டும். இரண்டையும் சேர்த்து எடுக்கும் முன் மருத்துவரிடம் கேளுங்கள்.",
            "en": "Your sugar tablet is taken before meals while your BP tablet is taken after breakfast. Keep their meal schedule separate and check with your doctor or pharmacist before combining medicines.",
        }[lang]
        return {
            "intent": "safety_advice",
            "confidence": 0.9,
            "safetyCategory": "interaction",
            "responseText": msg,
            "spokenResponse": msg,
        }

    # 5. Spoken Side-Effect & Symptom Check-In
    if _has_any(text_lower, _DIZZINESS_KEYWORDS):
        msg = {
            "hi": "चक्कर आ रहा है तो तुरंत आराम से बैठ या लेट जाएं और पानी पिएं। कभी-कभी BP की दवाई (Telma 40) से ब्लड प्रेशर कम होने पर ऐसा हो सकता है। मैंने यह डॉक्टर विज़िट लॉग में लिख दिया है — तेज़ चक्कर हों तो डॉक्टर को दिखाएं।",
            "mr": "भोवळ येत असेल तर लगेच शांत बसा आणि पाणी प्या. कधीकधी BP च्या गोळीमुळे (Telma 40) असे होऊ शकते. मी हे डॉक्टर लॉगमध्ये नोंदवले आहे — त्रास वाढल्यास डॉक्टरांना भेटा.",
            "ta": "தலைச்சுற்றல் இருந்தால் உடனே உட்கார்ந்து தண்ணீர் குடியுங்கள். BP மாத்திரை (Telma 40) காரணமாக இரத்த அழுத்தம் குறையலாம். இதை மருத்துவர் பதிவில் சேர்த்துள்ளேன் — தொடர்ந்தால் மருத்துவரைப் பார்க்கவும்.",
            "en": "Please sit or lie down safely and drink some water. Dizziness can sometimes happen from low blood pressure with BP tablets like Telma 40. I have saved this to your Doctor Visit Log — contact a doctor if it continues.",
        }[lang]
        return {
            "intent": "log_symptom",
            "confidence": 0.92,
            "symptomType": "dizziness",
            "linkedMedicine": "Telma 40",
            "responseText": msg,
            "spokenResponse": msg,
        }

    if _has_any(text_lower, _ACIDITY_KEYWORDS):
        msg = {
            "hi": "पेट में जलन हो रही है तो ध्यान रखें कि एंटीबायोटिक (Augmentin 625) हमेशा खाना खाने के बाद और पूरे गिलास पानी के साथ लें। मैंने यह लक्षण डॉक्टर लॉग में लिख दिया है।",
            "mr": "पोटात जळजळ होत असेल तर अँटिबायोटिक (Augmentin 625) नेहमी जेवणानंतर आणि भरपूर पाण्यासोबत घ्या. मी हे डॉक्टर लॉगमध्ये नोंदवले आहे.",
            "ta": "வயிற்று எரிச்சல் இருந்தால் ஆண்டிபயாட்டிக் (Augmentin 625) எப்போதும் சாப்பாட்டுக்குப் பிறகு தண்ணீருடன் எடுக்கவும். இதை மருத்துவர் பதிவில் சேர்த்துள்ளேன்.",
            "en": "To reduce stomach burning, always take antibiotics like Augmentin 625 after a full meal with plenty of water. I have logged this note for your next doctor visit.",
        }[lang]
        return {
            "intent": "log_symptom",
            "confidence": 0.91,
            "symptomType": "acidity",
            "linkedMedicine": "Augmentin 625 Duo",
            "responseText": msg,
            "spokenResponse": msg,
        }

    if _has_any(text_lower, _GENERAL_SYMPTOM_KEYWORDS):
        msg = {
            "hi": "मैंने आपका यह लक्षण डॉक्टर विज़िट लॉग में नोट कर लिया है। आराम करें, पानी पिएं और अगली बार डॉक्टर को यह लॉग ज़रूर दिखाएं।",
            "mr": "तुमची ही तक्रार मी डॉक्टर विझिट लॉगमध्ये नोंदवली आहे. विश्रांती घ्या आणि डॉक्टरांना हा लॉग दाखवा.",
            "ta": "உங்கள் அறிகுறியை மருத்துவர் பதிவில் சேர்த்துள்ளேன். ஓய்வெடுத்து, அடுத்த சந்திப்பில் மருத்துவரிடம் காட்டுங்கள்.",
            "en": "I have recorded this symptom in your Doctor Visit Log. Please rest, stay hydrated, and share this log with your doctor if it persists.",
        }[lang]
        return {
            "intent": "log_symptom",
            "confidence": 0.87,
            "symptomType": "general",
            "linkedMedicine": None,
            "responseText": msg,
            "spokenResponse": msg,
        }

    # 6. Daily Schedule & Adherence Summary Queries
    if _has_any(text_lower, _SCHEDULE_KEYWORDS):
        pool = medicines_context or SAMPLE_MEDICINES
        active_meds = [m for m in pool if not m.get("paused")]
        asking_night = _has_any(text_lower, ["raat", "tonight", "night", "ratri", "iravu", "रात"])
        asking_taken = _has_any(text_lower, ["le li", "taken", "li hai", "hisaab", "hisab", "summary", "हिसाब"])

        target_slot = "night" if asking_night else None
        if asking_taken and doses_context:
            taken_slots = [d.get("timeOfDay") for d in doses_context if d.get("status") == "taken"]
            if taken_slots:
                joined = _localized_slots([s for s in taken_slots if s], lang)
                msg = {
                    "hi": f"आज आपने {joined} की दवाई ले ली है।",
                    "mr": f"आज तुम्ही {joined} ची औषधे घेतली आहेत.",
                    "ta": f"இன்று {joined} மருந்தை எடுத்துள்ளீர்கள்.",
                    "en": f"Today you have already taken your {joined} dose.",
                }[lang]
            else:
                msg = {
                    "hi": "आज अभी तक कोई दवाई नोट नहीं हुई है। सुबह की Telma 40 बाकी है।",
                    "mr": "आज अजून कोणतेही औषध नोंदवलेले नाही. सकाळची Telma 40 बाकी आहे.",
                    "ta": "இன்று இன்னும் எந்த மருந்தும் பதிவு செய்யப்படவில்லை.",
                    "en": "No doses have been logged as taken yet today.",
                }[lang]
            return {
                "intent": "schedule_summary",
                "confidence": 0.9,
                "highlightSlot": taken_slots[0] if taken_slots else "morning",
                "responseText": msg,
                "spokenResponse": msg,
            }

        slot_filter = "night" if asking_night else "morning"
        due = [m for m in active_meds if slot_filter in m.get("doseTimes", [])]
        names = ", ".join(m.get("name", "") for m in due) or "Telma 40"
        slot_word = _localized_slots([slot_filter], lang)
        msg = {
            "hi": f"आज {slot_word} को आपको {names} लेनी है।",
            "mr": f"आज {slot_word} तुम्हाला {names} घ्यायची आहे.",
            "ta": f"இன்று {slot_word} நீங்கள் {names} எடுக்க வேண்டும்.",
            "en": f"For {slot_word} today, you need to take {names}.",
        }[lang]
        return {
            "intent": "schedule_summary",
            "confidence": 0.9,
            "highlightSlot": target_slot or slot_filter,
            "responseText": msg,
            "spokenResponse": msg,
        }

    # 8. Snooze & Confirm Taken
    if _has_any(text_lower, _SNOOZE_KEYWORDS):
        target = _resolve_target_med(text_lower, medicine_id, medicines_context)
        msg = target.get("localizedInfo", {}).get(lang, {}).get(
            "snoozeScript", "Okay, I will remind you again in 15 minutes."
        )
        return {
            "intent": "snooze",
            "confidence": 0.91,
            "targetMedicineId": target["id"],
            "responseText": msg,
            "spokenResponse": msg,
        }

    if _has_any(text_lower, _CONFIRM_KEYWORDS):
        target = _resolve_target_med(text_lower, medicine_id, medicines_context)
        msg = target.get("localizedInfo", {}).get(lang, {}).get(
            "confirmScript", "Thank you, your dose has been noted."
        )
        return {
            "intent": "confirm_taken",
            "confidence": 0.91,
            "targetMedicineId": target["id"],
            "responseText": msg,
            "spokenResponse": msg,
        }

    # 1. Dosage & Meal-Timing Q&A (Core Flow)
    named_med = find_medicine_in_text(text_lower, medicines_context)
    if _has_any(text_lower, _TIMING_KEYWORDS) or named_med is not None:
        target = named_med or get_medicine_by_id(medicine_id) or SAMPLE_MEDICINES[0]
        msg = target.get("localizedInfo", {}).get(lang, {}).get(
            "dosageScript", "Please take this tablet as prescribed."
        )
        return {
            "intent": "ask_timing",
            "confidence": 0.92,
            "targetMedicineId": target["id"],
            "responseText": msg,
            "spokenResponse": msg,
        }

    # Unknown -> safe clarification
    unknown_msg = {
        "hi": "मुझे ठीक से समझ नहीं आया। क्या आपने गोली ले ली है, या मैं 15 मिनट बाद याद दिलाऊं?",
        "mr": "मला नीट समजलं नाही. तुम्ही गोळी घेतली का, की 15 मिनिटांनी आठवण करू?",
        "ta": "சரியாகப் புரியவில்லை. மாத்திரை எடுத்தீர்களா, இல்லை 15 நிமிடம் கழித்து நினைவூட்டவா?",
        "en": "I didn't quite catch that. Did you take the tablet, or should I remind you in 15 minutes?",
    }[lang]
    return {
        "intent": "unknown",
        "confidence": 0.3,
        "responseText": unknown_msg,
        "spokenResponse": unknown_msg,
    }
