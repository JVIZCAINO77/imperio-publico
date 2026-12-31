'use client';
// components/AudioReader.jsx — Lector de Artículos con Voz en Español (Nativo)
import { useState, useEffect, useRef, useCallback } from 'react';
import { trackAudioStart } from '@/lib/analytics';

function cleanText(rawText) {
  if (!rawText) return '';
  return rawText
    .replace(/[\s\*]*etiquetas\s*(seo)?\s*:.*$/gis, '')
    .replace(/[\s\*]*tags?\s*:.*$/gis, '')
    .replace(/[\s\*]*palabras\s*clave\s*:.*$/gis, '')
    .replace(/[\s\*]*keywords?\s*:.*$/gis, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/#+/g, '')
    .replace(/_{1,}/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/---/g, '')
    .replace(/\[|\]|\(|\)/g, '')
    .replace(/\\+n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitIntoChunks(text, maxLen = 200) {
  if (!text) return [];
  const sentences = text.match(/[^.!?]+[.!?]*/g) || [text];
  const chunks = [];
  let current = '';

  for (const s of sentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    if ((current + ' ' + trimmed).trim().length <= maxLen) {
      current = (current + ' ' + trimmed).trim();
    } else {
      if (current) chunks.push(current);
      if (trimmed.length <= maxLen) {
        current = trimmed;
      } else {
        const words = trimmed.split(/\s+/);
        let buf = '';
        for (const w of words) {
          if ((buf + ' ' + w).trim().length > maxLen) {
            if (buf) chunks.push(buf);
            buf = w;
          } else {
            buf = (buf + ' ' + w).trim();
          }
        }
        current = buf;
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function pickSpanishVoice(voices) {
  if (!voices || voices.length === 0) return null;
  const preferredLangs = ['es-DO', 'es-US', 'es-MX', 'es-419', 'es-ES'];
  for (const lang of preferredLangs) {
    const match = voices.find(v => v.lang?.toLowerCase() === lang.toLowerCase());
    if (match) return match;
  }
  return voices.find(v => v.lang?.toLowerCase().startsWith('es')) || null;
}

export default function AudioReader({ title, excerpt = '', text }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [voiceReady, setVoiceReady] = useState(true);

  const chunksRef = useRef([]);
  const chunkIndexRef = useRef(0);
  const activeSessionRef = useRef(0);
  const timerRef = useRef(null);
  const speakChunkRef = useRef(null);

  const clearFallbackTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const checkVoices = () => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setVoiceReady(false);
        setStatusMessage('Tu navegador no soporta lectura de audio.');
        return;
      }
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const esVoice = pickSpanishVoice(voices);
        if (!esVoice) {
          setVoiceReady(false);
          setStatusMessage('No hay voces en español disponibles en este navegador.');
        } else {
          setVoiceReady(true);
          setStatusMessage('');
        }
      }
    };

    const initTimer = setTimeout(checkVoices, 0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', checkVoices);
    }

    return () => {
      clearTimeout(initTimer);
      clearFallbackTimer();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.removeEventListener?.('voiceschanged', checkVoices);
        window.speechSynthesis.cancel();
      }
    };
  }, [clearFallbackTimer]);

  const speakChunk = useCallback((sessionId) => {
    if (sessionId !== activeSessionRef.current) return;
    const chunks = chunksRef.current;
    const idx = chunkIndexRef.current;

    if (idx >= chunks.length) {
      clearFallbackTimer();
      setIsPlaying(false);
      setIsPaused(false);
      setProgress(100);
      return;
    }

    const chunkText = chunks[idx];
    const utterance = new SpeechSynthesisUtterance(chunkText);
    const voices = window.speechSynthesis.getVoices();
    const esVoice = pickSpanishVoice(voices);

    if (esVoice) {
      utterance.voice = esVoice;
      utterance.lang = esVoice.lang;
    } else {
      utterance.lang = 'es-DO';
    }
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    const basePct = (idx / chunks.length) * 100;
    const chunkSpan = 100 / chunks.length;
    setProgress((prev) => Math.max(prev, basePct));

    // Timer suave para navegadores que no disparan onboundary
    clearFallbackTimer();
    const words = Math.max(1, chunkText.split(/\s+/).length);
    const estMs = Math.max(1200, (words / 2.5) * 1000);
    const startedAt = Date.now();
    timerRef.current = setInterval(() => {
      if (sessionId !== activeSessionRef.current) {
        clearFallbackTimer();
        return;
      }
      const elapsedRatio = Math.min(0.95, (Date.now() - startedAt) / estMs);
      setProgress((prev) => Math.max(prev, basePct + chunkSpan * elapsedRatio));
    }, 250);

    utterance.onboundary = (event) => {
      if (sessionId !== activeSessionRef.current) return;
      if (typeof event.charIndex === 'number' && chunkText.length > 0) {
        const localRatio = Math.min(1, event.charIndex / chunkText.length);
        setProgress((prev) => Math.max(prev, basePct + chunkSpan * localRatio));
      }
    };

    utterance.onend = () => {
      if (sessionId !== activeSessionRef.current) return;
      clearFallbackTimer();
      chunkIndexRef.current += 1;
      setProgress(Math.min(100, (chunkIndexRef.current / chunks.length) * 100));
      speakChunkRef.current?.(sessionId);
    };

    utterance.onerror = (e) => {
      if (sessionId !== activeSessionRef.current) return;
      if (e?.error === 'interrupted' || e?.error === 'canceled') return;
      clearFallbackTimer();
      setIsPlaying(false);
      setIsPaused(false);
      setStatusMessage('No se pudo reproducir la voz en este navegador.');
    };

    window.speechSynthesis.speak(utterance);
  }, [clearFallbackTimer]);

  useEffect(() => {
    speakChunkRef.current = speakChunk;
  }, [speakChunk]);

  const startReading = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStatusMessage('Tu navegador no soporta lectura de audio.');
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0 && !pickSpanishVoice(voices)) {
      setVoiceReady(false);
      setStatusMessage('No hay voces en español disponibles en este navegador.');
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel();
    clearFallbackTimer();

    const fullText = [cleanText(title), cleanText(excerpt), cleanText(text)]
      .filter(Boolean)
      .join('. ');

    const chunks = splitIntoChunks(fullText, 200);
    if (chunks.length === 0) {
      setStatusMessage('No hay texto disponible para narrar.');
      return;
    }

    activeSessionRef.current += 1;
    const sessionId = activeSessionRef.current;
    chunksRef.current = chunks;
    chunkIndexRef.current = 0;

    setStatusMessage('');
    setProgress(1);
    setIsPlaying(true);
    setIsPaused(false);
    trackAudioStart(title);

    speakChunk(sessionId);
  };

  const pauseReading = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.pause();
    clearFallbackTimer();
    setIsPlaying(false);
    setIsPaused(true);
  };

  const stopReading = () => {
    activeSessionRef.current += 1;
    clearFallbackTimer();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setIsPaused(false);
    setProgress(0);
  };

  return (
    <div className="relative group overflow-hidden rounded-xl border border-slate-200 bg-white/80 p-4 md:p-6 mb-6 transition-all hover:border-red-200">
      <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4 md:gap-6">
        <div className="relative flex-shrink-0 flex items-center gap-2">
          {!isPlaying || isPaused ? (
            <button
              type="button"
              onClick={startReading}
              disabled={!voiceReady && !!statusMessage}
              className="w-14 h-14 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-red-600 transition-all shadow-md active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label={isPaused ? 'Reanudar lectura' : 'Escuchar artículo'}
            >
              <svg className="w-7 h-7 ml-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              onClick={pauseReading}
              className="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-slate-900 transition-all shadow-md active:scale-95"
              aria-label="Pausar lectura"
            >
              <div className="flex gap-1 items-center justify-center">
                <div className="w-1 h-5 bg-white rounded-full animate-[bounce_1s_infinite_0s]" />
                <div className="w-1 h-7 bg-white rounded-full animate-[bounce_1s_infinite_0.2s]" />
                <div className="w-1 h-5 bg-white rounded-full animate-[bounce_1s_infinite_0.4s]" />
              </div>
            </button>
          )}

          {(isPlaying || isPaused) && (
            <button
              type="button"
              onClick={stopReading}
              className="w-9 h-9 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-500 hover:text-red-600 hover:border-red-300 shadow-sm transition-colors"
              title="Detener"
              aria-label="Detener lectura"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex-1 w-full space-y-2.5 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.25em] text-red-600">Experiencia Auditiva</h4>
              <p className="text-sm md:text-base font-serif italic text-slate-900">
                {statusMessage
                  ? statusMessage
                  : isPlaying
                    ? 'Narrando este artículo...'
                    : isPaused
                      ? 'Lectura en pausa'
                      : '¿Prefieres escuchar la noticia?'}
              </p>
            </div>
            <span className="text-lg font-black font-mono tabular-nums text-slate-400">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-500 to-red-700 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
