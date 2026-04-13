import {
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip
} from "chart.js";
import { Line } from "react-chartjs-2";
import type { EmotionHistoryItem } from "../types";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

const emotionScore: Record<string, number> = {
  Depressed: 1,
  Sad: 2,
  Stressed: 3,
  Surprised: 4,
  Recovering: 5,
  Happy: 6
};

export default function TrendChart({ history }: { history: EmotionHistoryItem[] }) {
  const ordered = [...history].reverse();
  const data = {
    labels: ordered.map((item) => new Date(item.created_at).toLocaleDateString()),
    datasets: [
      {
        label: "Emotion trend",
        data: ordered.map((item) => emotionScore[item.final_emotion] ?? 0),
        borderColor: "#ff7b54",
        backgroundColor: "rgba(255, 123, 84, 0.2)",
        tension: 0.35
      }
    ]
  };

  return (
    <section className="rounded-[2rem] bg-white p-6 shadow-float">
      <div className="mb-4">
        <p className="font-display text-2xl text-ink">Last 2-3 days</p>
        <p className="text-sm text-slate">A simple recovery-oriented score to show emotional direction over time.</p>
      </div>
      <Line
        data={data}
        options={{
          responsive: true,
          scales: {
            y: {
              min: 1,
              max: 6
            }
          }
        }}
      />
    </section>
  );
}
