import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ExperimentRun } from "../../api/client";

interface Props {
  runs: ExperimentRun[];
  bestIndex: number;
}

export default function ExperimentComparisonChart({ runs, bestIndex }: Props) {
  const data = runs.map((r) => ({
    name: r.model_name,
    val_accuracy: Math.round(r.val_accuracy * 1000) / 10,
  }));

  return (
    <div className="viz-root rounded-xl bg-white border border-gray-100 shadow-sm p-4">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
        เปรียบเทียบ Validation Accuracy ของแต่ละโมเดล (%)
      </h3>
      <p className="text-xs text-[var(--text-secondary)] mb-3">
        แท่งสีม่วงคือโมเดลที่แนะนำ (เลือกจาก Validation Loss ต่ำที่สุด)
      </p>
      <ResponsiveContainer width="100%" height={Math.max(220, data.length * 36)}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 0, left: 8 }}>
          <CartesianGrid stroke="var(--gridline)" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tick={{ fill: "var(--text-secondary)", fontSize: 12 }} stroke="var(--baseline)" />
          <YAxis type="category" dataKey="name" width={140} tick={{ fill: "var(--text-secondary)", fontSize: 12 }} stroke="var(--baseline)" />
          <Tooltip
            contentStyle={{ borderRadius: 8, borderColor: "var(--gridline)", fontSize: 13 }}
            formatter={(v) => [`${v}%`, "Validation Accuracy"]}
          />
          <Bar dataKey="val_accuracy" radius={[0, 4, 4, 0]} label={{ position: "right", fontSize: 12, fill: "var(--text-secondary)" }}>
            {data.map((_, i) => (
              <Cell key={i} fill={i === bestIndex ? "var(--series-7)" : "var(--series-1)"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
