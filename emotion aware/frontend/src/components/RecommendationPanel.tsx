import type { EmotionPrediction } from "../types";

export default function RecommendationPanel({ prediction }: { prediction: EmotionPrediction | null }) {
  return (
    <section className="rounded-[2rem] bg-white p-6 shadow-float">
      <p className="font-display text-2xl text-ink">Recommendation</p>
      <p className="mt-4 text-slate">
        {prediction?.recommendation ??
          "Once a prediction runs, this panel will suggest supportive next steps based on the detected emotional state."}
      </p>
      {prediction && (
        <div className="mt-4 rounded-2xl bg-mist p-4">
          <p className="text-sm text-ink">History influence: {Math.round(prediction.history_boost * 100)}%</p>
        </div>
      )}
    </section>
  );
}
