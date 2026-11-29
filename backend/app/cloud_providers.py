"""
Dawai Saathi — Optional Cloud AI Providers (Groq / Gemini)
===========================================================
Cleanly checks environment variables and treats missing or placeholder values
as "key not set".  Uses only Python's standard library (`urllib.request`) so
the container stays lightweight and fast to build.
"""

from __future__ import annotations

import json
import os
import struct
import base64
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any


def _load_dotenv_if_present() -> None:
    """Load key=value pairs from repo-root or cwd .env without overriding real env vars."""
    candidates = [
        Path(__file__).resolve().parents[2] / ".env",
        Path.cwd() / ".env",
        Path.cwd().parent / ".env",
    ]
    for env_path in candidates:
        if not env_path.is_file():
            continue
        try:
            for raw_line in env_path.read_text(encoding="utf-8").splitlines():
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                if line.startswith("export "):
                    line = line[len("export "):].strip()
                key, value = line.split("=", 1)
                key = key.strip()
                value = value.strip().strip('"').strip("'")
                if key and not os.environ.get(key):
                    os.environ[key] = value
        except OSError:
            pass
        break


def is_real_key(val: str | None) -> bool:
    """Return True only if an API key is non-empty and not an example placeholder."""
    v = (val or "").strip()
    return bool(v) and not v.startswith("your_")


def get_provider_status() -> dict[str, str]:
    """Return live configuration status for Groq & Gemini keys."""
    _load_dotenv_if_present()
    groq_active = is_real_key(os.environ.get("GROQ_API_KEY"))
    gemini_active = is_real_key(os.environ.get("GEMINI_API_KEY"))
    return {
        "groq": "active" if groq_active else "key not set",
        "gemini": "active" if gemini_active else "key not set",
        "engine": "cloud" if (groq_active or gemini_active) else "browser",
    }


_SYSTEM_PROMPT = """You are Dawai Saathi, a calm spoken medication companion for elderly Indian patients.
Classify the user's utterance into one of these intents and return STRICT JSON ONLY:
- ask_timing
- add_medicine
- check_stock
- log_refill
- safety_advice
- log_symptom
- schedule_summary
- app_control
- confirm_taken
- snooze
- noisy

Return JSON with keys:
{
  "intent": "...",
  "confidence": 0.9,
  "spokenResponse": "short, slow-paced, jargon-free reply in the requested language",
  "newMedicine": { "name": "", "doseTimes": ["morning"], "mealTiming": "after_food", "durationDays": null } | null,
  "refillQuantity": number | null,
  "symptomType": "dizziness" | "acidity" | "general" | null,
  "controlAction": "slower" | "repeat" | "switch_language" | "pause_medicine" | null,
  "targetLanguage": "hi" | "mr" | "ta" | "en" | null
}"""


def try_cloud_intent(
    transcript: str,
    language: str,
    active_medicine_name: str | None,
    medicines_context: list[dict],
) -> dict[str, Any] | None:
    """Attempt structured intent extraction via Groq or Gemini if keys are set.
    Returns None on missing keys or network/API errors so caller degrades gracefully."""

    groq_key = os.environ.get("GROQ_API_KEY", "").strip()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()

    med_names = ", ".join(m.get("name", "") for m in medicines_context[:8])
    user_msg = (
        f"Language: {language}\n"
        f"Active medicine: {active_medicine_name or 'None'}\n"
        f"All medicines: {med_names}\n"
        f"Utterance: {transcript}"
    )

    if is_real_key(groq_key):
        parsed = _call_groq(groq_key, user_msg)
        if parsed:
            parsed["providerStatus"] = "cloud"
            return parsed

    if is_real_key(gemini_key):
        parsed = _call_gemini(gemini_key, user_msg)
        if parsed:
            parsed["providerStatus"] = "cloud"
            return parsed

    return None


def _call_groq(api_key: str, user_msg: str) -> dict[str, Any] | None:
    for model_id in ("openai/gpt-oss-20b", "qwen/qwen3.8-27b", "llama-3.3-70b-versatile"):
        payload = {
            "model": model_id,
            "temperature": 0.1,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": _SYSTEM_PROMPT},
                {"role": "user", "content": user_msg},
            ],
        }
        req = urllib.request.Request(
            "https://api.groq.com/openai/v1/chat/completions",
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "User-Agent": "DawaiSaathi/1.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                content = data["choices"][0]["message"]["content"]
                return json.loads(content)
        except Exception:
            continue
    return None


def _pcm16_to_wav(pcm_bytes: bytes, sample_rate: int = 24000, channels: int = 1) -> bytes:
    """Wrap raw signed 16-bit little-endian PCM bytes into a standard WAV file."""
    bits_per_sample = 16
    byte_rate = sample_rate * channels * (bits_per_sample // 8)
    block_align = channels * (bits_per_sample // 8)
    data_size = len(pcm_bytes)
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF",
        36 + data_size,
        b"WAVE",
        b"fmt ",
        16,
        1,  # PCM
        channels,
        sample_rate,
        byte_rate,
        block_align,
        bits_per_sample,
        b"data",
        data_size,
    )
    return header + pcm_bytes


def try_cloud_tts(text: str, language: str = "hi", speed: str = "normal") -> bytes | None:
    """Generate native spoken WAV audio via Gemini TTS when GEMINI_API_KEY is set."""
    _load_dotenv_if_present()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not is_real_key(gemini_key) or not text.strip():
        return None

    lang_names = {
        "hi": "Hindi",
        "mr": "Marathi",
        "ta": "Tamil",
        "en": "Indian English",
    }
    lang_label = lang_names.get(language, "Hindi")
    pace_hint = "very slowly and gently" if speed == "slow" else "calmly and clearly"
    prompt = f"Speak the following {lang_label} medication guidance {pace_hint} for an elderly patient:\n{text.strip()}"

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        "gemini-2.5-flash-preview-tts:generateContent"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": "Kore"}
                }
            },
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": gemini_key,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=18) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            inline = data["candidates"][0]["content"]["parts"][0]["inlineData"]
            pcm = base64.b64decode(inline["data"])
            return _pcm16_to_wav(pcm, sample_rate=24000, channels=1)
    except Exception:
        return None


def _call_gemini(api_key: str, user_msg: str) -> dict[str, Any] | None:
    for model_id in ("gemini-3-flash-preview", "gemini-3.1-flash-lite-preview", "gemini-2.5-flash"):
        url = (
            "https://generativelanguage.googleapis.com/v1beta/models/"
            f"{model_id}:generateContent"
        )
        payload = {
            "contents": [{"parts": [{"text": f"{_SYSTEM_PROMPT}\n\n{user_msg}"}]}],
            "generationConfig": {
                "temperature": 0.1,
                "responseMimeType": "application/json",
            },
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": api_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                text = data["candidates"][0]["content"]["parts"][0]["text"]
                return json.loads(text)
        except Exception:
            continue
    return None


_PRESCRIPTION_PROMPT = """You are Dawai Saathi, a clinical prescription reader for elderly Indian patients.
Carefully read the attached prescription receipt, doctor's handwritten note, or pharmacy bill (or text).
Extract EVERY medicine listed on the prescription and decode Indian prescription shorthand:
- OD / 1-0-0 = ["morning"]
- BD / BID / 1-0-1 = ["morning", "night"]
- TDS / TID / 1-1-1 = ["morning", "afternoon", "night"]
- HS / 0-0-1 = ["night"]
- 0-1-0 = ["afternoon"]
- AC / empty stomach / before breakfast = "before_food"
- PC / after food / after meal = "after_food"
- with meal = "with_food"

Return STRICT JSON ONLY with this structure:
{
  "medicines": [
    {
      "name": "Medicine name with strength e.g. Pan-D or Telma 40",
      "genericName": "Active ingredient if visible",
      "condition": "Short plain-language reason e.g. Blood Pressure or Acidity",
      "pillShape": "oval" | "round" | "caplet",
      "pillColor": "#FFFFFF",
      "pillColorName": "White",
      "doseTimes": ["morning", "night"],
      "mealTiming": "before_food" | "after_food" | "with_food",
      "courseType": "fixed_days" | "ongoing",
      "courseDays": 5 or null,
      "stockRemaining": 10,
      "localizedInfo": {
        "hi": { "name": "...", "condition": "...", "dosageScript": "simple slow Hindi instruction", "reminderScript": "...", "confirmScript": "...", "snoozeScript": "..." },
        "mr": { "name": "...", "condition": "...", "dosageScript": "simple Marathi instruction", "reminderScript": "...", "confirmScript": "...", "snoozeScript": "..." },
        "ta": { "name": "...", "condition": "...", "dosageScript": "simple Tamil instruction", "reminderScript": "...", "confirmScript": "...", "snoozeScript": "..." },
        "en": { "name": "...", "condition": "...", "dosageScript": "simple English instruction", "reminderScript": "...", "confirmScript": "...", "snoozeScript": "..." }
      }
    }
  ]
}"""


def try_cloud_prescription_extract(
    *,
    mime_type: str | None = None,
    base64_data: str | None = None,
    text_content: str | None = None,
    filename: str | None = None,
) -> list[dict[str, Any]] | None:
    """Use Gemini Vision/PDF (or Groq for plain text) to extract medicines from an uploaded receipt."""
    _load_dotenv_if_present()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    groq_key = os.environ.get("GROQ_API_KEY", "").strip()

    if is_real_key(gemini_key) and (base64_data or text_content):
        parts: list[dict[str, Any]] = []
        if base64_data and mime_type:
            parts.append({"inlineData": {"mimeType": mime_type, "data": base64_data}})
        prompt_text = _PRESCRIPTION_PROMPT
        if filename:
            prompt_text += f"\nFilename: {filename}"
        if text_content:
            prompt_text += f"\nPrescription text:\n{text_content[:6000]}"
        parts.append({"text": prompt_text})

        for model_id in ("gemini-3-flash-preview", "gemini-3.1-flash-lite-preview", "gemini-2.5-flash"):
            url = (
                "https://generativelanguage.googleapis.com/v1beta/models/"
                f"{model_id}:generateContent"
            )
            payload = {
                "contents": [{"parts": parts}],
                "generationConfig": {
                    "temperature": 0.1,
                    "responseMimeType": "application/json",
                },
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "x-goog-api-key": gemini_key,
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=25) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                    text = data["candidates"][0]["content"]["parts"][0]["text"]
                    parsed = json.loads(text)
                    meds = parsed.get("medicines") if isinstance(parsed, dict) else None
                    if isinstance(meds, list) and meds:
                        return meds
            except Exception:
                continue

    if is_real_key(groq_key) and text_content:
        for model_id in ("openai/gpt-oss-20b", "qwen/qwen3.8-27b"):
            payload = {
                "model": model_id,
                "temperature": 0.1,
                "response_format": {"type": "json_object"},
                "messages": [
                    {"role": "system", "content": _PRESCRIPTION_PROMPT},
                    {"role": "user", "content": f"Prescription text:\n{text_content[:6000]}"},
                ],
            }
            req = urllib.request.Request(
                "https://api.groq.com/openai/v1/chat/completions",
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Authorization": f"Bearer {groq_key}",
                    "Content-Type": "application/json",
                    "User-Agent": "DawaiSaathi/1.0",
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=15) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                    parsed = json.loads(data["choices"][0]["message"]["content"])
                    meds = parsed.get("medicines") if isinstance(parsed, dict) else None
                    if isinstance(meds, list) and meds:
                        return meds
            except Exception:
                continue

    return None


def _pcm16_to_wav(pcm_bytes: bytes, sample_rate: int = 24000, channels: int = 1) -> bytes:
    """Wrap raw signed 16-bit little-endian PCM bytes into a standard WAV file."""
    bits_per_sample = 16
    byte_rate = sample_rate * channels * (bits_per_sample // 8)
    block_align = channels * (bits_per_sample // 8)
    data_size = len(pcm_bytes)
    header = struct.pack(
        "<4sI4s4sIHHIIHH4sI",
        b"RIFF",
        36 + data_size,
        b"WAVE",
        b"fmt ",
        16,
        1,  # PCM
        channels,
        sample_rate,
        byte_rate,
        block_align,
        bits_per_sample,
        b"data",
        data_size,
    )
    return header + pcm_bytes


def try_cloud_tts(text: str, language: str = "hi", speed: str = "normal") -> bytes | None:
    """Generate native spoken WAV audio via Gemini TTS when GEMINI_API_KEY is set."""
    _load_dotenv_if_present()
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not is_real_key(gemini_key) or not text.strip():
        return None

    lang_names = {
        "hi": "Hindi",
        "mr": "Marathi",
        "ta": "Tamil",
        "en": "Indian English",
    }
    lang_label = lang_names.get(language, "Hindi")
    pace_hint = "very slowly and gently" if speed == "slow" else "calmly and clearly"
    prompt = f"Speak the following {lang_label} medication guidance {pace_hint} for an elderly patient:\n{text.strip()}"

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        "gemini-2.5-flash-preview-tts:generateContent"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": "Kore"}
                }
            },
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": gemini_key,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=18) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            inline = data["candidates"][0]["content"]["parts"][0]["inlineData"]
            pcm = base64.b64decode(inline["data"])
            return _pcm16_to_wav(pcm, sample_rate=24000, channels=1)
    except Exception:
        return None
