interface Props {
  matrix: number[][];
  classNames: string[];
}

// Sequential blue ramp (dataviz skill: references/palette.md)
const SEQUENTIAL_STEPS = ["#cce3fd", "#9dc8f7", "#6aabf1", "#338ced", "#1b64be", "#0e3d7e"];

function colorFor(value: number, max: number): string {
  if (max <= 0) return SEQUENTIAL_STEPS[0];
  const ratio = value / max;
  const idx = Math.min(SEQUENTIAL_STEPS.length - 1, Math.round(ratio * (SEQUENTIAL_STEPS.length - 1)));
  return SEQUENTIAL_STEPS[idx];
}

export default function ConfusionMatrixHeatmap({ matrix, classNames }: Props) {
  const max = Math.max(1, ...matrix.flat());

  return (
    <div className="viz-root rounded-xl bg-white border border-gray-100 shadow-sm p-4 overflow-x-auto">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
        Confusion Matrix (Test Set)
      </h3>
      <p className="text-xs text-[var(--text-secondary)] mb-3">
        แถว = คลาสจริง (Actual), คอลัมน์ = คลาสที่โมเดลทำนาย (Predicted)
      </p>
      <table className="border-collapse text-sm mx-auto">
        <thead>
          <tr>
            <th className="p-2"></th>
            {classNames.map((c) => (
              <th key={c} className="p-2 font-medium text-[var(--text-secondary)] text-xs whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i}>
              <th className="p-2 font-medium text-[var(--text-secondary)] text-xs text-right whitespace-nowrap">
                {classNames[i]}
              </th>
              {row.map((value, j) => {
                const bg = colorFor(value, max);
                const isDiagonal = i === j;
                return (
                  <td
                    key={j}
                    className={`p-3 text-center font-semibold rounded-md ${isDiagonal ? "ring-2 ring-brand-violet" : ""}`}
                    style={{ background: bg, color: value / max > 0.55 ? "#ffffff" : "#191919" }}
                  >
                    {value}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
