import { useEffect, useState } from "react";
import CapturePanel from "../components/CapturePanel";
import RecommendationPanel from "../components/RecommendationPanel";
import ResultCard from "../components/ResultCard";
import TrendChart from "../components/TrendChart";
import { getHistory, predictEmotion, uploadMedia } from "../lib/api";
import { clearSession, loadUser } from "../lib/storage";
import type { EmotionHistoryItem, EmotionPrediction } from "../types";

export default function DashboardPage({ onLogout }: { onLogout: () => void }) {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [prediction, setPrediction] = useState<EmotionPrediction | null>(null);
  const [history, setHistory] = useState<EmotionHistoryItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const user = loadUser();

  async function refreshHistory() {
    const records = await getHistory();
    setHistory(records);
  }

  useEffect(() => {
    refreshHistory().catch(() => {
      clearSession();
      onLogout();
    });
  }, []);

  return (
    <div className="min-h-screen px-4 py-8 lg:px-10">
      <header className="mb-8 flex flex-col gap-4 rounded-[2rem] bg-white/80 p-6 shadow-float lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate">Emotion-aware dashboard</p>
          <h1 className="mt-2 font-display text-4xl text-ink">Hello, {user?.name ?? "there"}</h1>
          <p className="mt-2 text-slate">Blend facial cues, voice tone, and recent history into a single emotional picture.</p>
        </div>
        <button
          className="rounded-2xl border border-ink px-4 py-3 text-ink"
          onClick={() => {
            clearSession();
            onLogout();
          }}
        >
          Logout
        </button>
      </header>

      <div className="grid gap-6">
        <CapturePanel videoFile={videoFile} audioFile={audioFile} onVideoChange={setVideoFile} onAudioChange={setAudioFile} />

        <div className="flex flex-wrap gap-4">
          <button
            className="rounded-2xl bg-coral px-5 py-3 text-white disabled:opacity-70"
            disabled={!videoFile || !audioFile || busy}
            onClick={async () => {
              if (!videoFile || !audioFile) return;
              setBusy(true);
              setMessage("Uploading video and audio...");
              try {
                await uploadMedia(videoFile, audioFile);
                setMessage("Running fusion prediction...");
                const result = await predictEmotion();
                setPrediction(result);
                await refreshHistory();
                setMessage("Analysis complete.");
              } catch (err: any) {
                setMessage(err?.response?.data?.detail ?? "Unable to process media.");
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Analyzing..." : "Analyze emotion"}
          </button>

          {message && <p className="self-center text-sm text-slate">{message}</p>}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.2fr,0.8fr]">
          <ResultCard prediction={prediction} />
          <RecommendationPanel prediction={prediction} />
        </div>

        <TrendChart history={history} />
      </div>
    </div>
  );
}
