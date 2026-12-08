interface KpiCardProps {
  label: string;
  subLabel?: string;
  value: string;
  accent?: "blue" | "violet" | "neutral";
}

const ACCENT_CLASSES: Record<string, string> = {
  blue: "border-l-brand-blue",
  violet: "border-l-brand-violet",
  neutral: "border-l-gray-300",
};

export default function KpiCard({ label, subLabel, value, accent = "blue" }: KpiCardProps) {
  return (
    <div className={`rounded-xl bg-white border border-gray-100 shadow-sm border-l-4 ${ACCENT_CLASSES[accent]} p-4`}>
      <div className="text-sm text-gray-500">
        {label}
        {subLabel && <span className="ml-1 text-gray-400">({subLabel})</span>}
      </div>
      <div className="mt-1 text-2xl font-bold text-gray-900 tabular-nums">{value}</div>
    </div>
  );
}
