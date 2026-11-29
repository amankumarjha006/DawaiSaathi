import { useState, useRef, useCallback, useEffect } from 'react';
import type { Language, TtsSpeed } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const LOCALE_MAP: Record<Language, string> = {
  hi: 'hi-IN',
  mr: 'mr-IN',
  ta: 'ta-IN',
  en: 'en-IN',
};

function getSpeechRecognitionCtor(): typeof SpeechRecognition | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  return (
    (w.SpeechRecognition as typeof SpeechRecognition) ??
    (w.webkitSpeechRecognition as typeof SpeechRecognition) ??
    null
  );
}

function findBestBrowserVoice(
  voices: SpeechSynthesisVoice[],
  lang: Language
): SpeechSynthesisVoice | null {
  const targetLocale = LOCALE_MAP[lang];
  const exact =
    voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(lang));
  if (exact) return exact;

  // Marathi shares Devanagari script with Hindi; use hi-IN if mr-IN isn't installed
  if (lang === 'mr') {
    return voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ?? null;
  }
  return null;
}

export interface UseSpeechEngineReturn {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  partialTranscript: string;
  startListening: (lang: Language) => void;
  stopListening: () => void;
  speak: (text: string, lang: Language, speed?: TtsSpeed) => Promise<void>;
  stopSpeaking: () => void;
  isSupported: boolean;
  error: string | null;
}

export function useSpeechEngine(): UseSpeechEngineReturn {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [partialTranscript, setPartialTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(
    typeof window !== 'undefined' ? window.speechSynthesis : null
  );
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ttsAbortRef = useRef<AbortController | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const speakResolveRef = useRef<(() => void) | null>(null);

  const RecognitionCtor = getSpeechRecognitionCtor();
  const isSupported =
    RecognitionCtor !== null &&
    typeof window !== 'undefined' &&
    'speechSynthesis' in window;

  // Keep browser voice list synced asynchronously
  useEffect(() => {
    const synth = synthRef.current;
    if (!synth) return;

    const refreshVoices = () => {
      voicesRef.current = synth.getVoices();
    };
    refreshVoices();
    synth.addEventListener?.('voiceschanged', refreshVoices);

    return () => {
      synth.removeEventListener?.('voiceschanged', refreshVoices);
    };
  }, []);

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (ttsAbortRef.current) {
        ttsAbortRef.current.abort();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  const stopSpeaking = useCallback(() => {
    if (ttsAbortRef.current) {
      ttsAbortRef.current.abort();
      ttsAbortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
    if (speakResolveRef.current) {
      speakResolveRef.current();
      speakResolveRef.current = null;
    }
  }, []);

  const startListening = useCallback(
    (lang: Language) => {
      if (!RecognitionCtor) {
        setError('Speech recognition not available in this browser — use Simulated Voice Chips.');
        return;
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }

      setError(null);
      setTranscript('');
      setPartialTranscript('');

      const recognition = new RecognitionCtor();
      recognition.lang = LOCALE_MAP[lang];
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let interim = '';
        let final = '';
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            final += result[0].transcript;
          } else {
            interim += result[0].transcript;
          }
        }
        if (final) {
          setTranscript(final);
          setPartialTranscript('');
        } else {
          setPartialTranscript(interim);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setError(`Speech recognition error: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch (e) {
        setError(`Failed to start speech recognition: ${e}`);
        setIsListening(false);
      }
    },
    [RecognitionCtor]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  }, []);

  const speakWithBrowser = useCallback(
    (
      text: string,
      lang: Language,
      speed: TtsSpeed,
      voices: SpeechSynthesisVoice[],
      resolve: () => void
    ) => {
      const synth = synthRef.current;
      if (!synth) {
        setIsSpeaking(false);
        speakResolveRef.current = null;
        resolve();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LOCALE_MAP[lang];
      utterance.rate = speed === 'slow' ? 0.75 : 0.92;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const matchingVoice = findBestBrowserVoice(voices, lang);
      if (matchingVoice) {
        utterance.voice = matchingVoice;
        utterance.lang = matchingVoice.lang;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        speakResolveRef.current = null;
        resolve();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        speakResolveRef.current = null;
        resolve();
      };

      synth.speak(utterance);
    },
    []
  );

  const speak = useCallback(
    (text: string, lang: Language, speed: TtsSpeed = 'normal'): Promise<void> => {
      stopSpeaking();
      setError(null);

      return new Promise<void>((resolve) => {
        speakResolveRef.current = resolve;

        const synth = synthRef.current;
        const voices = synth ? synth.getVoices() : [];
        if (voices.length) {
          voicesRef.current = voices;
        }
        const activeVoices = voicesRef.current;
        const hasNativeExact = Boolean(
          activeVoices.find(
            (v) =>
              v.lang.toLowerCase() === LOCALE_MAP[lang].toLowerCase() ||
              v.lang.toLowerCase().startsWith(lang)
          )
        );

        // If browser already has a native voice for this exact language (e.g., en / Chrome hi-IN),
        // use zero-latency local speechSynthesis. Otherwise (e.g. Marathi & Tamil on Windows),
        // try Cloud TTS first so native Marathi/Tamil audio plays reliably.
        if (hasNativeExact && synth) {
          speakWithBrowser(text, lang, speed, activeVoices, resolve);
          return;
        }

        const cacheKey = `${lang}:${speed}:${text}`;
        const playBlobUrl = (blobUrl: string) => {
          const audio = new Audio(blobUrl);
          audio.playbackRate = speed === 'slow' ? 0.88 : 1.0;
          audioRef.current = audio;
          audio.onplay = () => setIsSpeaking(true);
          audio.onended = () => {
            setIsSpeaking(false);
            audioRef.current = null;
            speakResolveRef.current = null;
            resolve();
          };
          audio.onerror = () => {
            setIsSpeaking(false);
            audioRef.current = null;
            speakWithBrowser(text, lang, speed, activeVoices, resolve);
          };
          setIsSpeaking(true);
          audio.play().catch(() => {
            speakWithBrowser(text, lang, speed, activeVoices, resolve);
          });
        };

        const cached = audioCacheRef.current.get(cacheKey);
        if (cached) {
          playBlobUrl(cached);
          return;
        }

        const controller = new AbortController();
        ttsAbortRef.current = controller;
        setIsSpeaking(true);

        fetch(`${API_BASE}/api/voice/tts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, language: lang, speed }),
          signal: controller.signal,
        })
          .then(async (res) => {
            if (!res.ok) throw new Error('Cloud TTS unavailable');
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            audioCacheRef.current.set(cacheKey, url);
            if (controller.signal.aborted) return;
            playBlobUrl(url);
          })
          .catch((err) => {
            if (err?.name === 'AbortError') {
              setIsSpeaking(false);
              speakResolveRef.current = null;
              resolve();
              return;
            }
            // Fallback to browser TTS (e.g. hi-IN for Marathi when key is not set)
            speakWithBrowser(text, lang, speed, activeVoices, resolve);
          });
      });
    },
    [speakWithBrowser, stopSpeaking]
  );

  return {
    isListening,
    isSpeaking,
    transcript,
    partialTranscript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    isSupported,
    error,
  };
}
