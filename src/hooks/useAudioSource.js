import { useCallback, useEffect, useRef, useState } from "react";

const MAX_BYTES = 40 * 1024 * 1024;

export default function useAudioSource() {
  const [audio, setAudio] = useState(null);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);
  const urlRef = useRef(null);

  const release = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  const setFromBlob = useCallback(
    (blob, name, kind) => {
      release();
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setAudio({ url, name, kind, size: blob.size });
    },
    [release],
  );

  const acceptFile = useCallback(
    (file) => {
      setError(null);
      if (!file) return;
      const looksAudio = /^audio\//.test(file.type) || /\.(mp3|wav|m4a|ogg|webm|aac)$/i.test(file.name);
      if (!looksAudio) {
        setError("Please choose an audio file (.mp3, .wav or .m4a).");
        return;
      }
      if (file.size > MAX_BYTES) {
        setError("That file is larger than 40 MB. Trim it first.");
        return;
      }
      setFromBlob(file, file.name, "file");
    },
    [setFromBlob],
  );

  const startRecording = useCallback(async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof window.MediaRecorder === "undefined") {
      setError("Recording is not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new window.MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        if (blob.size) setFromBlob(blob, `voice-recording-${Date.now()}.webm`, "recording");
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setRecording(false);
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch (err) {
      setError(err?.name === "NotAllowedError" ? "Microphone access was blocked." : "Could not start the microphone.");
      setRecording(false);
    }
  }, [setFromBlob]);

  const stopRecording = useCallback(() => {
    recorderRef.current?.stop();
    recorderRef.current = null;
  }, []);

  const clear = useCallback(() => {
    release();
    setAudio(null);
    setError(null);
  }, [release]);

  useEffect(
    () => () => {
      release();
      streamRef.current?.getTracks().forEach((track) => track.stop());
    },
    [release],
  );

  return { audio, recording, error, acceptFile, startRecording, stopRecording, clear };
}