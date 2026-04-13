import { useEffect, useMemo, useRef, useState } from "react";

interface CapturePanelProps {
  videoFile: File | null;
  audioFile: File | null;
  onVideoChange: (file: File | null) => void;
  onAudioChange: (file: File | null) => void;
}

export default function CapturePanel({ videoFile, audioFile, onVideoChange, onAudioChange }: CapturePanelProps) {
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<HTMLVideoElement | null>(null);
  const videoRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRecorderRef = useRef<MediaRecorder | null>(null);
  const videoChunks = useRef<Blob[]>([]);
  const audioChunks = useRef<Blob[]>([]);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [videoRecording, setVideoRecording] = useState(false);
  const [audioRecording, setAudioRecording] = useState(false);

  const videoLabel = useMemo(() => (videoFile ? videoFile.name : "Upload webcam recording or short clip"), [videoFile]);
  const audioLabel = useMemo(() => (audioFile ? audioFile.name : "Upload microphone recording"), [audioFile]);

  useEffect(() => {
    return () => {
      cameraStream?.getTracks().forEach((track) => track.stop());
      micStream?.getTracks().forEach((track) => track.stop());
    };
  }, [cameraStream, micStream]);

  async function enableCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    setCameraStream(stream);
    if (previewRef.current) {
      previewRef.current.srcObject = stream;
    }
  }

  async function toggleVideoRecording() {
    if (videoRecording && videoRecorderRef.current) {
      videoRecorderRef.current.stop();
      setVideoRecording(false);
      return;
    }

    const stream = cameraStream ?? (await navigator.mediaDevices.getUserMedia({ video: true, audio: false }));
    setCameraStream(stream);
    if (previewRef.current) {
      previewRef.current.srcObject = stream;
    }

    videoChunks.current = [];
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) videoChunks.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(videoChunks.current, { type: "video/webm" });
      onVideoChange(new File([blob], `webcam-${Date.now()}.webm`, { type: "video/webm" }));
    };
    videoRecorderRef.current = recorder;
    recorder.start();
    setVideoRecording(true);
  }

  async function toggleAudioRecording() {
    if (audioRecording && audioRecorderRef.current) {
      audioRecorderRef.current.stop();
      setAudioRecording(false);
      return;
    }

    const stream = micStream ?? (await navigator.mediaDevices.getUserMedia({ audio: true }));
    setMicStream(stream);

    audioChunks.current = [];
    const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) audioChunks.current.push(event.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(audioChunks.current, { type: "audio/webm" });
      onAudioChange(new File([blob], `mic-${Date.now()}.webm`, { type: "audio/webm" }));
    };
    audioRecorderRef.current = recorder;
    recorder.start();
    setAudioRecording(true);
  }

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-[2rem] bg-white p-6 shadow-float">
        <p className="font-display text-2xl text-ink">Visual channel</p>
        <p className="mt-2 text-sm text-slate">Preview the webcam live, record a short clip, or upload an existing face video.</p>
        <video ref={previewRef} autoPlay muted playsInline className="mt-4 aspect-video w-full rounded-2xl bg-ink/10 object-cover" />
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="rounded-2xl border border-ink px-4 py-3 text-ink" onClick={enableCamera}>
            Enable webcam
          </button>
          <button className="rounded-2xl bg-coral px-4 py-3 text-white" onClick={toggleVideoRecording}>
            {videoRecording ? "Stop recording" : "Record clip"}
          </button>
          <button className="rounded-2xl bg-slate px-4 py-3 text-white" onClick={() => videoInputRef.current?.click()}>
            {videoLabel}
          </button>
        </div>
        <input
          ref={videoInputRef}
          className="hidden"
          type="file"
          accept="video/*"
          onChange={(event) => onVideoChange(event.target.files?.[0] ?? null)}
        />
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-float">
        <p className="font-display text-2xl text-ink">Voice channel</p>
        <p className="mt-2 text-sm text-slate">Record a short spoken sample from the microphone or upload an audio clip.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="rounded-2xl bg-moss px-4 py-3 text-white" onClick={toggleAudioRecording}>
            {audioRecording ? "Stop recording" : "Record audio"}
          </button>
          <button className="rounded-2xl bg-slate px-4 py-3 text-white" onClick={() => audioInputRef.current?.click()}>
            {audioLabel}
          </button>
        </div>
        <input
          ref={audioInputRef}
          className="hidden"
          type="file"
          accept="audio/*"
          onChange={(event) => onAudioChange(event.target.files?.[0] ?? null)}
        />
      </div>
    </section>
  );
}
