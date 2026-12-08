import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface Props {
  distribution: Record<string, number>;
}

// Categorical palette in fixed order (dataviz skill: references/palette.md)
const SERIES = ["var(--series-1)", "var(--series-2)", "var(--series-3)", "var(--series-4)", "var(--series-5)", "var(--series-6)"];

export default function ClassDistributionChart({ distribution }: Props) {
  const data = Object.entries(distribution).map(([name, count]) => ({ name, count }));

  return (
    <div className="viz-root rounded-xl bg-white border border-gray-100 shadow-sm p-4">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">
        การกระจายของคลาส (Class Distribution)
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 4, right: 12, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="var(--gridline)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: "var(--text-secondary)", fontSize: 12 }} stroke="var(--baseline)" />
          <YAxis tick={{ fill: "var(--text-secondary)", fontSize: 12 }} stroke="var(--baseline)" />
          <Tooltip contentStyle={{ borderRadius: 8, borderColor: "var(--gridline)", fontSize: 13 }} />
          <Bar dataKey="count" name="จำนวนตัวอย่าง" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={SERIES[i % SERIES.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
