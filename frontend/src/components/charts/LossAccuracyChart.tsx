import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { EpochPoint } from "../../api/client";

interface Props {
  history: EpochPoint[];
  metric: "loss" | "accuracy";
  title: string;
}

export default function LossAccuracyChart({ history, metric, title }: Props) {
  const trainKey = metric;
  const valKey = metric === "loss" ? "val_loss" : "val_accuracy";

  return (
    <div className="viz-root rounded-xl bg-white border border-gray-100 shadow-sm p-4">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">{title}</h3>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={history} margin={{ top: 4, right: 12, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="var(--gridline)" vertical={false} />
          <XAxis
            dataKey="epoch"
            tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
            stroke="var(--baseline)"
            label={{ value: "Epoch", position: "insideBottom", offset: -2, fontSize: 12, fill: "var(--text-secondary)" }}
          />
          <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 12 }} stroke="var(--baseline)" />
          <Tooltip
            contentStyle={{ borderRadius: 8, borderColor: "var(--gridline)", fontSize: 13 }}
            labelFormatter={(l) => `Epoch ${l}`}
          />
          <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }} />
          <Line
            type="monotone"
            dataKey={trainKey}
            name={metric === "loss" ? "Training Loss" : "Training Accuracy"}
            stroke="var(--series-1)"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey={valKey}
            name={metric === "loss" ? "Validation Loss" : "Validation Accuracy"}
            stroke="var(--series-2)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
