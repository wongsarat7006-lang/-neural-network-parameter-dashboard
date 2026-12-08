import { useState } from "react";
import { runExperiment } from "../api/client";
import { useAppState } from "../api/AppContext";
import { ACTIVATIONS, LEARNING_RATES } from "../constants";
import ExperimentComparisonChart from "../components/charts/ExperimentComparisonChart";

const HIDDEN_ACTIVATIONS = ACTIVATIONS.filter((a) => a.value !== "softmax");

export default function ExperimentsPage() {
  const { dataset, lastExperiment, setLastExperiment } = useAppState();
  const [selectedActivations, setSelectedActivations] = useState<string[]>(["relu", "tanh"]);
  const [selectedRates, setSelectedRates] = useState<number[]>([0.01, 0.001]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleActivation(value: string) {
    setSelectedActivations((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  }

  function toggleRate(value: number) {
    setSelectedRates((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  }

  async function handleRun() {
    if (!dataset) {
      setError("กรุณาโหลดหรืออัปโหลดข้อมูลในหน้า 'ข้อมูล' ก่อน");
      return;
    }
    if (!selectedActivations.length || !selectedRates.length) {
      setError("กรุณาเลือก Activation Function และ Learning Rate อย่างน้อย 1 ค่า");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await runExperiment({
        dataset_id: dataset.dataset_id,
        activations: selectedActivations,
        learning_rates: selectedRates,
        hidden_layers: [128, 64],
        optimizer: "adam",
        epochs: 60,
        batch_size: 32,
        loss_function: "sparse_categorical_crossentropy",
      });
      setLastExperiment(result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const totalRuns = selectedActivations.length * selectedRates.length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">ทดลองเปรียบเทียบ (Experiments)</h2>
        <p className="text-sm text-gray-500">
          เลือก Activation Function และ Learning Rate หลายค่าเพื่อฝึกโมเดลจริงหลายตัวพร้อมกัน แล้วเปรียบเทียบผลจาก Validation Set
        </p>
      </div>

      {!dataset && (
        <div className="rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm p-3">
          ยังไม่ได้โหลดข้อมูล กรุณาไปที่หน้า "ข้อมูล" ก่อน
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Activation Function (Hidden Layer)</h3>
          <div className="space-y-2">
            {HIDDEN_ACTIVATIONS.map((a) => (
              <label key={a.value} className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selectedActivations.includes(a.value)}
                  onChange={() => toggleActivation(a.value)}
                  className="mt-0.5"
                />
                <span>
                  <span className="font-medium">{a.label}</span>{" "}
                  <span className="text-gray-500">— {a.usage}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-3">Learning Rate</h3>
          <div className="space-y-2">
            {LEARNING_RATES.map((lr) => (
              <label key={lr} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={selectedRates.includes(lr)} onChange={() => toggleRate(lr)} />
                <span className="font-medium">{lr}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {error && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</div>}

      <button
        onClick={handleRun}
        disabled={loading || !dataset}
        className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-violet text-white px-6 py-3 text-sm font-semibold shadow-sm disabled:opacity-50"
      >
        {loading
          ? `กำลังฝึกโมเดล ${totalRuns} ชุด...`
          : `รันการทดลองเปรียบเทียบ (${totalRuns || 0} โมเดล)`}
      </button>

      {lastExperiment && (
        <div className="space-y-4">
          <div className="rounded-lg bg-brand-surface border border-brand-violet/30 text-gray-800 text-sm p-4">
            <span className="font-semibold text-brand-violet-dark">คำแนะนำ: </span>
            {lastExperiment.recommendation}
          </div>

          <ExperimentComparisonChart runs={lastExperiment.runs} bestIndex={lastExperiment.best_index} />

          <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-4 overflow-x-auto">
            <table className="text-sm min-w-full">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="p-2">โมเดล</th>
                  <th className="p-2">Train Acc</th>
                  <th className="p-2">Val Acc</th>
                  <th className="p-2">Train Loss</th>
                  <th className="p-2">Val Loss</th>
                  <th className="p-2">Test Acc</th>
                  <th className="p-2">Overfitting</th>
                </tr>
              </thead>
              <tbody>
                {lastExperiment.runs.map((r, i) => (
                  <tr
                    key={i}
                    className={`border-t border-gray-100 ${i === lastExperiment.best_index ? "bg-violet-50 font-semibold" : ""}`}
                  >
                    <td className="p-2">
                      {r.model_name}
                      {i === lastExperiment.best_index && (
                        <span className="ml-2 rounded-full bg-brand-violet text-white text-xs px-2 py-0.5">แนะนำ</span>
                      )}
                    </td>
                    <td className="p-2 tabular-nums">{(r.train_accuracy * 100).toFixed(1)}%</td>
                    <td className="p-2 tabular-nums">{(r.val_accuracy * 100).toFixed(1)}%</td>
                    <td className="p-2 tabular-nums">{r.train_loss.toFixed(3)}</td>
                    <td className="p-2 tabular-nums">{r.val_loss.toFixed(3)}</td>
                    <td className="p-2 tabular-nums">{(r.test_accuracy * 100).toFixed(1)}%</td>
                    <td className="p-2">{r.is_overfitting ? "⚠️ มีสัญญาณ" : "ปกติ"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
