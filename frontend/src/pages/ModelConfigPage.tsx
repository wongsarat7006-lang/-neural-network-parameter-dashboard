import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { trainModel } from "../api/client";
import { useAppState } from "../api/AppContext";
import { ACTIVATIONS, LEARNING_RATES, LOSS_FUNCTIONS, OPTIMIZERS } from "../constants";

export default function ModelConfigPage() {
  const { dataset, trainConfig, setTrainConfig, setLastTrain } = useAppState();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const selectedActivation = ACTIVATIONS.find((a) => a.value === trainConfig.hidden_activation);

  async function handleTrain() {
    if (!dataset) {
      setError("กรุณาโหลดหรืออัปโหลดข้อมูลในหน้า 'ข้อมูล' ก่อนฝึกโมเดล");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await trainModel({ ...trainConfig, dataset_id: dataset.dataset_id });
      setLastTrain(result);
      navigate("/");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  function updateHiddenLayers(value: string) {
    const layers = value
      .split(",")
      .map((v) => parseInt(v.trim(), 10))
      .filter((n) => !Number.isNaN(n) && n > 0);
    setTrainConfig({ ...trainConfig, hidden_layers: layers.length ? layers : [128, 64] });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">ตั้งค่าโมเดล (Model Config)</h2>
        <p className="text-sm text-gray-500">
          กำหนดโครงสร้างและพารามิเตอร์ของ Neural Network แล้วฝึกโมเดลจริงด้วยข้อมูลที่เลือกไว้
        </p>
      </div>

      {!dataset && (
        <div className="rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm p-3">
          ยังไม่ได้โหลดข้อมูล กรุณาไปที่หน้า "ข้อมูล" ก่อน
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-5 space-y-4">
          <h3 className="font-semibold text-gray-800">โครงสร้างโมเดล (Architecture)</h3>

          <Field label="Hidden Layers (จำนวน Neuron ต่อชั้น คั่นด้วย ,)">
            <input
              type="text"
              defaultValue={trainConfig.hidden_layers.join(",")}
              onBlur={(e) => updateHiddenLayers(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              placeholder="128,64"
            />
          </Field>

          <Field label="Hidden Activation Function">
            <select
              value={trainConfig.hidden_activation}
              onChange={(e) => setTrainConfig({ ...trainConfig, hidden_activation: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              {ACTIVATIONS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>
            {selectedActivation && (
              <p className="text-xs text-gray-500 mt-1">{selectedActivation.usage}</p>
            )}
          </Field>

          <Field label="Output Activation Function">
            <input
              value="Softmax (กำหนดอัตโนมัติ)"
              disabled
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              งานนี้เป็น Multiclass Classification จึงใช้ Softmax ที่ Output Layer เพื่อคำนวณความน่าจะเป็นของแต่ละคลาส
            </p>
          </Field>
        </div>

        <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-5 space-y-4">
          <h3 className="font-semibold text-gray-800">การฝึกโมเดล (Training)</h3>

          <Field label="Learning Rate">
            <select
              value={trainConfig.learning_rate}
              onChange={(e) => setTrainConfig({ ...trainConfig, learning_rate: parseFloat(e.target.value) })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              {LEARNING_RATES.map((lr) => (
                <option key={lr} value={lr}>
                  {lr}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Optimizer">
            <select
              value={trainConfig.optimizer}
              onChange={(e) => setTrainConfig({ ...trainConfig, optimizer: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              {OPTIMIZERS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Loss Function">
            <select
              value={trainConfig.loss_function}
              onChange={(e) => setTrainConfig({ ...trainConfig, loss_function: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              {LOSS_FUNCTIONS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Epochs">
              <input
                type="number"
                min={1}
                value={trainConfig.epochs}
                onChange={(e) => setTrainConfig({ ...trainConfig, epochs: parseInt(e.target.value, 10) || 1 })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </Field>
            <Field label="Batch Size">
              <input
                type="number"
                min={1}
                value={trainConfig.batch_size}
                onChange={(e) => setTrainConfig({ ...trainConfig, batch_size: parseInt(e.target.value, 10) || 1 })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </Field>
          </div>
        </div>
      </div>

      {error && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</div>}

      <button
        onClick={handleTrain}
        disabled={loading || !dataset}
        className="rounded-lg bg-gradient-to-r from-brand-blue to-brand-violet text-white px-6 py-3 text-sm font-semibold shadow-sm disabled:opacity-50"
      >
        {loading ? "กำลังฝึกโมเดล..." : "ฝึกโมเดลนี้ (Train Model)"}
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span>
      {children}
    </label>
  );
}
