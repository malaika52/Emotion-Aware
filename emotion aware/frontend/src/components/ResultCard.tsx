import type { EmotionPrediction } from "../types";

interface ResultCardProps {
  prediction: EmotionPrediction | null;
}

export default function ResultCard({ prediction }: ResultCardProps) {
  return (
    <section className="rounded-[2rem] bg-ink p-6 text-white shadow-float">
      <p className="text-sm uppercase tracking-[0.25em] text-sand">Current emotion</p>
      <p className="mt-4 font-display text-4xl">{prediction?.final_emotion ?? "Waiting for analysis"}</p>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl bg-white/10 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-sand">Face</p>
          <p className="mt-2 text-lg">{prediction?.facial_emotion ?? "-"}</p>
        </div>
        <div className="rounded-2xl bg-white/10 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-sand">Voice</p>
          <p className="mt-2 text-lg">{prediction?.vocal_emotion ?? "-"}</p>
        </div>
        <div className="rounded-2xl bg-white/10 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-sand">Confidence</p>
          <p className="mt-2 text-lg">{prediction ? `${Math.round(prediction.confidence * 100)}%` : "-"}</p>
        </div>
      </div>
    </section>
  );
}
