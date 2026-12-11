import { useCallback, useEffect, useRef, useState } from "react";

export type VoiceLanguage = "hi-IN" | "en-IN";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

function recognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

function errorMessage(code: string): string {
  if (code === "not-allowed" || code === "service-not-allowed") {
    return "Microphone permission was denied. Allow it in your browser settings and try again.";
  }
  if (code === "audio-capture") return "No microphone was found. Check your device and try again.";
  if (code === "no-speech") return "I didn't hear anything. Tap the mic and try again.";
  if (code === "network")
    return "Speech recognition couldn't connect. Check your internet and try again.";
  return "Voice input stopped unexpectedly. Please try again.";
}

export function useSpeechRecognition(onText: (text: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const baseTextRef = useRef("");
  const onTextRef = useRef(onText);

  useEffect(() => {
    onTextRef.current = onText;
  }, [onText]);

  useEffect(() => {
    setSupported(recognitionConstructor() !== null);
    return () => recognitionRef.current?.abort();
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback((baseText: string, language: VoiceLanguage) => {
    const Constructor = recognitionConstructor();
    if (!Constructor) {
      setError("Voice input isn't supported in this browser. You can still type your message.");
      return;
    }

    recognitionRef.current?.abort();
    const recognition = new Constructor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;
    baseTextRef.current = baseText.trimEnd();

    recognition.onresult = (event) => {
      let transcript = "";
      for (let index = 0; index < event.results.length; index += 1) {
        transcript += event.results[index]?.[0]?.transcript ?? "";
      }
      const base = baseTextRef.current;
      const separator = base && transcript ? " " : "";
      onTextRef.current(`${base}${separator}${transcript}`);
    };
    recognition.onerror = (event) => {
      setError(errorMessage(event.error));
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;

    try {
      setError("");
      recognition.start();
      setListening(true);
    } catch {
      setError("Voice input couldn't start. Please try again.");
      setListening(false);
    }
  }, []);

  return { supported, listening, error, start, stop };
}
