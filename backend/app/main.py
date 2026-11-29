"""
Dawai Saathi — FastAPI Backend
===============================
Provides pre-seeded Indian medicine data, cloud/local status reporting,
and the 8-category voice intent engine. Boots cleanly with zero API keys.
"""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response

from .cloud_providers import (
    get_provider_status,
    is_real_key,
    try_cloud_intent,
    try_cloud_prescription_extract,
    try_cloud_tts,
)
from .intent_engine import parse_intent
from .medicines import get_all_medicines, get_medicine_by_id
from .prescription_analyzer import (
    build_offline_receipt_bundle,
    build_prescription_summary_speech,
    normalize_medicine,
    parse_prescription_text_locally,
)

import os

app = FastAPI(
    title="Dawai Saathi API",
    description="Voice-first medication companion backend",
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/status")
def status():
    return get_provider_status()


@app.get("/api/medicines")
def medicines():
    return get_all_medicines()


@app.get("/api/medicines/{medicine_id}")
def medicine_detail(medicine_id: str):
    med = get_medicine_by_id(medicine_id)
    if med is None:
        return {"error": "not_found", "message": f"Medicine '{medicine_id}' not found."}
    return med


@app.post("/api/voice/intent")
async def voice_intent(body: dict):
    transcript = body.get("transcript", "")
    language = body.get("language", "hi")
    medicine_id = body.get("medicineId")
    medicines_context = body.get("medicinesContext") or []
    doses_context = body.get("dosesContext") or []

    status_info = get_provider_status()

    # Optional Cloud LLM structured intent extraction when real API keys exist
    if status_info["engine"] == "cloud" and len(transcript.strip()) >= 3:
        active_med = get_medicine_by_id(medicine_id)
        cloud_res = try_cloud_intent(
            transcript=transcript,
            language=language,
            active_medicine_name=active_med["name"] if active_med else None,
            medicines_context=medicines_context or get_all_medicines(),
        )
        if cloud_res and cloud_res.get("intent"):
            cloud_res.setdefault("responseText", cloud_res.get("spokenResponse", ""))
            cloud_res["provider_status"] = "cloud"
            cloud_res["providerStatus"] = "cloud"
            return cloud_res

    result = parse_intent(
        transcript=transcript,
        language=language,
        medicine_id=medicine_id,
        medicines_context=medicines_context,
        doses_context=doses_context,
    )
    provider_label = "cloud" if status_info["engine"] == "cloud" else "key not set"
    result["providerStatus"] = provider_label
    result["provider_status"] = provider_label
    return result


@app.post("/api/voice/transcribe")
async def voice_transcribe():
    status_info = get_provider_status()
    if status_info["groq"] != "active":
        return {
            "error": "key not set",
            "provider_status": "key not set",
            "message": "GROQ_API_KEY not configured. Using browser Web Speech API.",
        }
    return {
        "status": "ready",
        "provider_status": "cloud",
        "message": "Cloud Whisper ready (send multipart audio when needed).",
    }


@app.post("/api/voice/tts")
async def voice_tts(body: dict):
    """Synthesize native regional audio (hi/mr/ta/en) via Gemini TTS when
    GEMINI_API_KEY is configured; returns 503 with 'key not set' otherwise."""
    text = str(body.get("text") or "").strip()
    language = str(body.get("language") or "hi")
    speed = str(body.get("speed") or "normal")

    status_info = get_provider_status()
    if status_info["gemini"] != "active":
        return JSONResponse(
            status_code=503,
            content={"error": "key not set", "provider_status": "key not set"},
        )

    wav_bytes = try_cloud_tts(text=text, language=language, speed=speed)
    if not wav_bytes:
        return JSONResponse(
            status_code=503,
            content={"error": "tts_unavailable", "provider_status": "cloud"},
        )
    return Response(content=wav_bytes, media_type="audio/wav")


@app.post("/api/prescription/analyze")
async def analyze_prescription(body: dict):
    """Analyze an uploaded prescription photo, PDF, or text document and
    extract structured medicines with dosage, meal timing, and duration."""
    filename = str(body.get("filename") or "prescription")
    mime_type = str(body.get("mimeType") or "")
    base64_data = body.get("base64Data") or None
    text_content = body.get("textContent") or None
    language = str(body.get("language") or "hi")
    lang = language if language in ("hi", "mr", "ta", "en") else "hi"

    # Strip data URL prefix if client sent data:<mime>;base64,<payload>
    if isinstance(base64_data, str) and "," in base64_data:
        header, b64 = base64_data.split(",", 1)
        if not mime_type and ":" in header and ";" in header:
            mime_type = header.split(":", 1)[1].split(";", 1)[0]
        base64_data = b64

    status_info = get_provider_status()
    provider_label = "cloud" if status_info["engine"] == "cloud" else "key not set"

    # 1. Try Cloud Multimodal Vision / Document extraction when keys exist
    if status_info["engine"] == "cloud":
        cloud_meds = try_cloud_prescription_extract(
            mime_type=mime_type or "image/jpeg",
            base64_data=base64_data,
            text_content=text_content,
            filename=filename,
        )
        if cloud_meds:
            normalized = [normalize_medicine(m, i) for i, m in enumerate(cloud_meds)]
            return {
                "medicines": normalized,
                "analysisMode": "cloud_vision",
                "providerStatus": "cloud",
                "provider_status": "cloud",
                "spokenSummary": build_prescription_summary_speech(normalized, lang),
            }

    # 2. Local plain-text / filename parsing fallback
    combined_text = "\n".join(filter(None, [text_content, filename]))
    local_meds = parse_prescription_text_locally(combined_text)
    if local_meds:
        return {
            "medicines": local_meds,
            "analysisMode": "text_parser",
            "providerStatus": provider_label,
            "provider_status": provider_label,
            "spokenSummary": build_prescription_summary_speech(local_meds, lang),
        }

    # 3. Deterministic offline demo receipt bundle (when zero keys & image/PDF)
    fallback_meds = build_offline_receipt_bundle()
    return {
        "medicines": fallback_meds,
        "analysisMode": "local_fallback",
        "providerStatus": provider_label,
        "provider_status": provider_label,
        "spokenSummary": build_prescription_summary_speech(fallback_meds, lang),
    }
