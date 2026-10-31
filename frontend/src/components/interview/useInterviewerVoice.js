import { useCallback, useEffect, useRef, useState } from 'react';

// Prefer a natural female English voice for Aria; fall back to any English voice.
const PREFERRED_VOICES = [
  'Microsoft Aria', 'Microsoft Jenny', 'Google UK English Female', 'Samantha', 'Karen', 'Moira',
  'Microsoft Zira', 'Female',
];

function pickVoice() {
  const voices = window.speechSynthesis?.getVoices?.() || [];
  for (const name of PREFERRED_VOICES) {
    const v = voices.find((voice) => voice.name.includes(name));
    if (v) return v;
  }
  return voices.find((v) => v.lang?.startsWith('en')) || null;
}

/**
 * Text-to-speech for the interviewer plus speech-to-text for the candidate.
 * `onTranscript` receives the live transcript while the candidate speaks.
 */
export default function useInterviewerVoice({ onTranscript } = {}) {
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const recognitionRef = useRef(null);
  const transcriptRef = useRef(onTranscript);
  transcriptRef.current = onTranscript;

  const canSpeak = typeof window !== 'undefined' && !!window.speechSynthesis;
  const canListen = typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  useEffect(() => {
    if (!canSpeak) return undefined;
    // Voices load asynchronously in Chrome.
    window.speechSynthesis.getVoices();
    return () => {
      window.speechSynthesis.cancel();
      recognitionRef.current?.abort?.();
    };
  }, [canSpeak]);

  const speak = useCallback((text) => {
    if (!text || !canSpeak) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickVoice();
    if (voice) u.voice = voice;
    u.rate = 0.98;
    u.pitch = 1.05;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  }, [canSpeak]);

  const stopSpeaking = useCallback(() => {
    if (canSpeak) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [canSpeak]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop?.();
    setListening(false);
  }, []);

  const toggleListening = useCallback(() => {
    if (!canListen) {
      setVoiceError('Voice answers are not supported in this browser — type your answer instead.');
      return;
    }
    if (listening) {
      stopListening();
      return;
    }
    setVoiceError('');
    stopSpeaking();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      const text = Array.from(e.results).map((r) => r[0].transcript).join(' ').trim();
      transcriptRef.current?.(text);
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed') setVoiceError('Microphone access was blocked — allow it or type your answer.');
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  }, [canListen, listening, stopListening, stopSpeaking]);

  return {
    speak, stopSpeaking, speaking, listening, toggleListening, stopListening, canListen, voiceError,
  };
}
