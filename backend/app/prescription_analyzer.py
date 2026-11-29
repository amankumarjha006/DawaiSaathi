"""
Dawai Saathi — Prescription Receipt & Document Analyzer
=======================================================
Normalizes extracted medicines from Gemini Vision/PDF (when GEMINI_API_KEY
is set) OR falls back to local text/pattern extraction and zero-key demo
bundles when cloud keys are absent. Ensures every extracted medicine has
complete hi / mr / ta / en localized scripts so all voice features work
seamlessly.
"""

from __future__ import annotations

import re
from typing import Any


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
    return sep.join(names[s].get(lang, s) for s in slots if s in names)


def normalize_medicine(raw: dict[str, Any], index: int = 0) -> dict[str, Any]:
    """Normalize any extracted medicine dict into the exact frontend/backend Medicine contract."""
    name = str(raw.get("name") or f"Medicine {index + 1}").strip()
    slug = re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_") or f"rx_med_{index + 1}"

    raw_slots = raw.get("doseTimes") or raw.get("slots") or ["morning"]
    slots = [s for s in raw_slots if s in ("morning", "afternoon", "night")]
    if not slots:
        slots = ["morning"]

    meal = str(raw.get("mealTiming") or raw.get("meal_timing") or "after_food")
    if meal not in ("before_food", "after_food", "with_food"):
        meal = "after_food"

    course_days = raw.get("courseDays") or raw.get("durationDays")
    if isinstance(course_days, str) and course_days.isdigit():
        course_days = int(course_days)
    if not isinstance(course_days, int) or course_days <= 0:
        course_days = None

    course_type = "fixed_days" if course_days else (raw.get("courseType") or "ongoing")
    if course_type not in ("ongoing", "fixed_days"):
        course_type = "fixed_days" if course_days else "ongoing"

    stock = raw.get("stockRemaining")
    if not isinstance(stock, int) or stock <= 0:
        stock = (len(slots) * course_days) if course_days else 10

    shape = raw.get("pillShape")
    if shape not in ("oval", "round", "caplet"):
        shape = ["oval", "round", "caplet"][index % 3]

    pill_color = str(raw.get("pillColor") or ["#FFFFFF", "#FEF3C7", "#DCFCE7"][index % 3])
    pill_color_name = str(raw.get("pillColorName") or ["White", "Pale Yellow", "Soft Sage"][index % 3])
    condition = str(raw.get("condition") or "Prescribed Care")
    generic_name = str(raw.get("genericName") or "From Uploaded Prescription")

    # Build deterministic multilingual fallbacks for any missing language entries
    existing_loc = raw.get("localizedInfo") if isinstance(raw.get("localizedInfo"), dict) else {}
    localized_info: dict[str, dict[str, str]] = {}

    for lang in ("hi", "mr", "ta", "en"):
        lang_src = existing_loc.get(lang) if isinstance(existing_loc.get(lang), dict) else {}
        slots_str = _localized_slots(slots, lang)
        meal_str = _localized_meal(meal, lang)

        if lang == "hi":
            days_txt = f" {course_days} दिन तक" if course_days else ""
            default_dosage = f"{name} की एक गोली {slots_str} {meal_str}{days_txt} लेनी है।"
            default_reminder = f"{name} लेने का समय हो गया है। कृपया {meal_str} एक गोली लें।"
            default_confirm = f"शुक्रिया, {name} की खुराक नोट कर ली गई है।"
            default_snooze = "ठीक है, 15 मिनट बाद फिर याद दिलाएंगे।"
        elif lang == "mr":
            days_txt = f" {course_days} दिवस" if course_days else ""
            default_dosage = f"{name} ची एक गोळी {slots_str} {meal_str}{days_txt} घ्यायची आहे."
            default_reminder = f"{name} घेण्याची वेळ झाली आहे. कृपया {meal_str} एक गोळी घ्या."
            default_confirm = f"धन्यवाद, {name} ची नोंद केली आहे."
            default_snooze = "ठीक आहे, 15 मिनिटांनी पुन्हा आठवण करतो."
        elif lang == "ta":
            days_txt = f" {course_days} நாட்களுக்கு" if course_days else ""
            default_dosage = f"{name} ஒரு மாத்திரை {slots_str} {meal_str}{days_txt} எடுக்க வேண்டும்."
            default_reminder = f"{name} எடுக்கும் நேரம் ஆகிவிட்டது. {meal_str} ஒரு மாத்திரை எடுங்கள்."
            default_confirm = f"நன்றி, {name} மருந்து பதிவு செய்யப்பட்டது."
            default_snooze = "சரி, 15 நிமிடத்தில் மீண்டும் நினைவூட்டுவேன்."
        else:
            days_txt = f" for {course_days} days" if course_days else ""
            default_dosage = f"Take 1 {name} tablet {slots_str} {meal_str}{days_txt}."
            default_reminder = f"It is time for {name}. Please take one tablet {meal_str}."
            default_confirm = f"Thank you, your {name} dose has been noted."
            default_snooze = "Okay, I will remind you again in 15 minutes."

        localized_info[lang] = {
            "name": str(lang_src.get("name") or name),
            "condition": str(lang_src.get("condition") or condition),
            "dosageScript": str(lang_src.get("dosageScript") or default_dosage),
            "reminderScript": str(lang_src.get("reminderScript") or default_reminder),
            "confirmScript": str(lang_src.get("confirmScript") or default_confirm),
            "snoozeScript": str(lang_src.get("snoozeScript") or default_snooze),
        }

    first_word = name.lower().split()[0].split("-")[0]
    aliases = list(dict.fromkeys([name.lower(), first_word, condition.lower()]))

    return {
        "id": f"rx_{slug}",
        "name": name,
        "genericName": generic_name,
        "pillShape": shape,
        "pillColor": pill_color,
        "pillColorName": pill_color_name,
        "doseTimes": slots,
        "mealTiming": meal,
        "courseType": course_type,
        "courseDays": course_days,
        "stockRemaining": stock,
        "paused": False,
        "condition": condition,
        "aliases": [a for a in aliases if len(a) >= 2],
        "localizedInfo": localized_info,
    }


def parse_prescription_text_locally(text: str) -> list[dict[str, Any]]:
    """Extract medicines and dosage schedules from plain receipt/prescription text."""
    lines = [ln.strip() for ln in re.split(r"[\r\n;]+", text) if ln.strip()]
    known_catalog = [
        ("telma", "Telma 40", "Blood Pressure", ["morning"], "after_food", None),
        ("glycomet", "Glycomet-GP 1", "Diabetes (Sugar)", ["morning", "night"], "before_food", None),
        ("augmentin", "Augmentin 625 Duo", "Infection", ["morning", "night"], "after_food", 5),
        ("dolo", "Dolo 650", "Fever & Pain", ["morning", "night"], "after_food", 3),
        ("crocin", "Crocin 500", "Fever & Pain", ["morning", "night"], "after_food", 3),
        ("pan-d", "Pan-D", "Acidity & Stomach", ["morning"], "before_food", 5),
        ("pan 40", "Pan 40", "Acidity & Stomach", ["morning"], "before_food", 7),
        ("pantop", "Pantop 40", "Acidity & Stomach", ["morning"], "before_food", 7),
        ("azithr", "Azithral 500", "Infection", ["morning"], "after_food", 3),
        ("ecosprin", "Ecosprin 75", "Heart Care", ["afternoon"], "after_food", None),
        ("atorva", "Atorva 10", "Cholesterol", ["night"], "after_food", None),
        ("shelcal", "Shelcal 500", "Calcium & Bone", ["afternoon"], "after_food", 15),
        ("montair", "Montair LC", "Allergy & Breathing", ["night"], "after_food", 5),
        ("metformin", "Metformin 500", "Diabetes (Sugar)", ["morning", "night"], "with_food", None),
    ]

    extracted: list[dict[str, Any]] = []
    seen_names: set[str] = set()

    for idx, line in enumerate(lines):
        low = line.lower()
        # Skip obvious receipt headers/totals
        if any(skip in low for skip in ("total", "gst", "invoice", "clinic", "dr.", "date", "patient", "address", "phone")):
            if not any(k[0] in low for k in known_catalog):
                continue

        # Parse frequency / slots from the line
        slots: list[str] = []
        if re.search(r"\b1-1-1\b|\btds\b|\btid\b|thrice", low):
            slots = ["morning", "afternoon", "night"]
        elif re.search(r"\b1-0-1\b|\bbd\b|\bbid\b|twice", low):
            slots = ["morning", "night"]
        elif re.search(r"\b0-0-1\b|\bhs\b|bedtime|night|raat", low):
            slots = ["night"]
        elif re.search(r"\b0-1-0\b|afternoon|dopahar", low):
            slots = ["afternoon"]
        elif re.search(r"\b1-0-0\b|\bod\b|once|morning|subah", low):
            slots = ["morning"]

        if any(w in low for w in ("morning", "subah", "breakfast")) and "morning" not in slots:
            slots.append("morning")
        if any(w in low for w in ("afternoon", "dopahar", "lunch")) and "afternoon" not in slots:
            slots.append("afternoon")
        if any(w in low for w in ("night", "raat", "dinner", "bedtime")) and "night" not in slots:
            slots.append("night")

        # Meal timing
        meal = "after_food"
        if re.search(r"before\s*(?:food|meal|breakfast)|empty\s*stomach|\bac\b|pehle", low):
            meal = "before_food"
        elif re.search(r"with\s*(?:food|meal)", low):
            meal = "with_food"

        # Duration in days
        days_match = re.search(r"(\d+)\s*(?:days?|din|d\b)", low)
        days = int(days_match.group(1)) if days_match else None

        # Match known catalog or generic Tab/Cap prefix
        matched_item = None
        for key, disp_name, cond, def_slots, def_meal, def_days in known_catalog:
            if key in low:
                matched_item = {
                    "name": disp_name,
                    "condition": cond,
                    "doseTimes": slots or def_slots,
                    "mealTiming": meal if ("before" in low or "after" in low or "empty" in low or "ac" in low) else def_meal,
                    "courseDays": days if days is not None else def_days,
                }
                break

        if not matched_item:
            m = re.match(r"^(?:tab\.?|cap\.?|syp\.?|rx)?\s*([A-Za-z][A-Za-z0-9\-\s]{2,26}?)(?:\s+(?:1-0-1|1-1-1|1-0-0|0-0-1|od|bd|tds|before|after|morning|night|\d+\s*days)|\s*$)", line, re.I)
            if m and (slots or days or re.match(r"^(?:tab|cap|syp)", low)):
                cand_name = m.group(1).strip(" -:,.")
                if len(cand_name) >= 3:
                    matched_item = {
                        "name": cand_name.title(),
                        "condition": "Prescribed Medicine",
                        "doseTimes": slots or ["morning"],
                        "mealTiming": meal,
                        "courseDays": days,
                    }

        if matched_item and matched_item["name"].lower() not in seen_names:
            seen_names.add(matched_item["name"].lower())
            extracted.append(normalize_medicine(matched_item, len(extracted)))

    return extracted


def build_offline_receipt_bundle() -> list[dict[str, Any]]:
    """Realistic multi-medicine Indian clinic prescription used only when no
    cloud key is configured AND an image/binary receipt cannot be OCR'd locally."""
    items = [
        {
            "name": "Pan-D",
            "genericName": "Pantoprazole 40mg + Domperidone 30mg",
            "pillShape": "caplet",
            "pillColor": "#FEF3C7",
            "pillColorName": "Yellow-White",
            "doseTimes": ["morning"],
            "mealTiming": "before_food",
            "courseType": "fixed_days",
            "courseDays": 5,
            "stockRemaining": 5,
            "condition": "Acidity & Gastric Protection",
        },
        {
            "name": "Dolo 650",
            "genericName": "Paracetamol 650mg",
            "pillShape": "oval",
            "pillColor": "#FFFFFF",
            "pillColorName": "White",
            "doseTimes": ["morning", "night"],
            "mealTiming": "after_food",
            "courseType": "fixed_days",
            "courseDays": 3,
            "stockRemaining": 6,
            "condition": "Fever & Body Ache",
        },
        {
            "name": "Azithral 500",
            "genericName": "Azithromycin 500mg",
            "pillShape": "round",
            "pillColor": "#FCE7F3",
            "pillColorName": "Light Pink",
            "doseTimes": ["afternoon"],
            "mealTiming": "after_food",
            "courseType": "fixed_days",
            "courseDays": 3,
            "stockRemaining": 3,
            "condition": "Throat / Infection",
        },
    ]
    return [normalize_medicine(item, i) for i, item in enumerate(items)]


def build_prescription_summary_speech(medicines: list[dict[str, Any]], lang: str) -> str:
    names = ", ".join(m["localizedInfo"].get(lang, {}).get("name", m["name"]) for m in medicines)
    count = len(medicines)
    if lang == "hi":
        return f"मैंने आपकी पर्ची पढ़ ली है। इसमें {count} दवाइयाँ मिली हैं: {names}। सभी को आपकी सूची और आज के शेड्यूल में जोड़ दिया गया है।"
    if lang == "mr":
        return f"मी तुमचे प्रिस्क्रिप्शन वाचले आहे. यात {count} औषधे सापडली आहेत: {names}. ती तुमच्या यादीत आणि आजच्या वेळापत्रकात जोडली आहेत."
    if lang == "ta":
        return f"உங்கள் மருந்துச் சீட்டைப் படித்துவிட்டேன். {count} மருந்துகள் கிடைத்துள்ளன: {names}. அனைத்தும் உங்கள் பட்டியலில் சேர்க்கப்பட்டுள்ளன."
    return f"I analyzed your prescription and found {count} medicines: {names}. They have been added to your medicine cabinet and daily schedule."
