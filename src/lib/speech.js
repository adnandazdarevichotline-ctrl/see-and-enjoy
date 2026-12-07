import { useCallback, useEffect, useRef, useState } from "react";

export const VOICE_LANGS = [
  { value: "bs-BA", label: "BS", name: "Bosnian" },
  { value: "sr-RS", label: "SR", name: "Serbian" },
  { value: "de-DE", label: "DE", name: "German" },
  { value: "en-US", label: "EN", name: "English" },
];

function getRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function speechSynthesisSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function useSpeechRecognition({ lang = "bs-BA", onText } = {}) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);
  const callbackRef = useRef(onText);

  useEffect(() => {
    callbackRef.current = onText;
  }, [onText]);

  useEffect(() => {
    setSupported(Boolean(getRecognitionCtor()));
    return () => {
      recognitionRef.current?.abort?.();
      recognitionRef.current = null;
    };
  }, []);

  const stop = useCallback(() => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    try {
      recognition?.stop();
    } catch {
      /* already stopped */
    }
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setError("Voice dictation needs Chrome or Edge.");
      return;
    }
    if (recognitionRef.current) return;
    setError(null);
    const recognition = new Ctor();
    recognition.lang = lang;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let finalText = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) finalText += event.results[i][0].transcript;
      }
      if (finalText.trim()) callbackRef.current?.(finalText.trim());
    };
    recognition.onerror = (event) => {
      setError(
        event.error === "not-allowed"
          ? "Microphone access was blocked."
          : `Dictation stopped: ${event.error}`,
      );
      setListening(false);
      recognitionRef.current = null;
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognition.start();
    recognitionRef.current = recognition;
    setListening(true);
  }, [lang]);

  return { supported, listening, error, start, stop };
}

let activeSpeechId = null;
const speechListeners = new Set();

function notifySpeech() {
  speechListeners.forEach((listener) => listener(activeSpeechId));
}

export function stripForSpeech(text) {
  return String(text ?? "")
    .replace(/```[\s\S]*?```/g, " Code block. ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_#>|~]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function speakText(text, { id = "default", lang = "en-US" } = {}) {
  if (!speechSynthesisSupported()) return false;
  const clean = stripForSpeech(text);
  if (!clean) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(clean.slice(0, 6000));
  utterance.lang = lang;
  utterance.rate = 1;
  utterance.pitch = 1;
  activeSpeechId = id;
  const finish = () => {
    if (activeSpeechId === id) {
      activeSpeechId = null;
      notifySpeech();
    }
  };
  utterance.onend = finish;
  utterance.onerror = finish;
  window.speechSynthesis.speak(utterance);
  notifySpeech();
  return true;
}

export function stopSpeaking() {
  if (!speechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
  activeSpeechId = null;
  notifySpeech();
}

export function useActiveSpeechId() {
  const [active, setActive] = useState(null);
  useEffect(() => {
    speechListeners.add(setActive);
    return () => {
      speechListeners.delete(setActive);
    };
  }, []);
  return active;
}