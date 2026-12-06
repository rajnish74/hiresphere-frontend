import { useCallback, useEffect, useRef, useState } from "react";

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult:
    | ((e: {
        results: ArrayLike<{ 0: { transcript: string }; isFinal: boolean }>;
      }) => void)
    | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useInterviewMedia() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const speechRef = useRef<SpeechRecognitionLike | null>(null);
  const activeTurnRef = useRef<number>(1);

  const [cameraOn, setCameraOn] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recordedClips, setRecordedClips] = useState<Record<number, string>>(
    {},
  );

  const startCamera = useCallback(async () => {
    if (streamRef.current) return true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraOn(true);
      return true;
    } catch {
      return false;
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
    setIsRecording(false);
  }, []);

  const stopListening = useCallback(() => {
    try {
      speechRef.current?.stop();
    } catch {
      // ignore
    }
    speechRef.current = null;
    setIsListening(false);
  }, []);

  const startListening = useCallback((onTranscript: (text: string) => void) => {
    const W = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SR = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!SR) return false;

    try {
      speechRef.current?.stop();
    } catch {
      // ignore
    }

    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = "en-IN";
    rec.onresult = (event) => {
      let chunk = "";
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          chunk += event.results[i][0].transcript + " ";
        }
      }
      if (chunk.trim()) onTranscript(chunk.trim());
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    speechRef.current = rec;
    rec.start();
    setIsListening(true);
    return true;
  }, []);

  const startQuestionRecording = useCallback(
    async (
      turnNumber: number,
      onTranscript?: (text: string) => void,
      onClipSaved?: (turnNumber: number, url: string) => void,
    ) => {
      const ok = await startCamera();
      if (!ok || !streamRef.current) return false;

      activeTurnRef.current = turnNumber;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported(
        "video/webm;codecs=vp8,opus",
      )
        ? "video/webm;codecs=vp8,opus"
        : "video/webm";
      const recorder = new MediaRecorder(streamRef.current, { mimeType });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const turn = activeTurnRef.current;

        setRecordedClips((prev) => {
          if (prev[turn]) URL.revokeObjectURL(prev[turn]);
          return { ...prev, [turn]: url };
        });
        onClipSaved?.(turn, url);
        setIsRecording(false);
      };

      recorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);

      // Auto-transcribe spoken answer while recording video
      if (onTranscript) {
        startListening(onTranscript);
      }
      return true;
    },
    [startCamera, startListening],
  );

  const stopQuestionRecording = useCallback(() => {
    stopListening();
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  }, [stopListening]);

  const clearQuestionRecording = useCallback((turnNumber: number) => {
    setRecordedClips((prev) => {
      const next = { ...prev };
      if (next[turnNumber]) {
        URL.revokeObjectURL(next[turnNumber]);
        delete next[turnNumber];
      }
      return next;
    });
  }, []);

  const speak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-IN";
    utter.rate = 1.0;
    window.speechSynthesis.speak(utter);
  }, []);

  useEffect(() => {
    return () => {
      stopListening();
      stopCamera();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, [stopCamera, stopListening]);

  return {
    videoRef,
    cameraOn,
    isRecording,
    isListening,
    recordedClips,
    startCamera,
    stopCamera,
    startListening,
    stopListening,
    startQuestionRecording,
    stopQuestionRecording,
    clearQuestionRecording,
    speak,
  };
}
export type InterviewMediaController = ReturnType<typeof useInterviewMedia>;
