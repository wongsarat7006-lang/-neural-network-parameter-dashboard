import { Link } from "react-router-dom";
import { useAppState } from "../api/AppContext";
import KpiCard from "../components/KpiCard";
import LossAccuracyChart from "../components/charts/LossAccuracyChart";
import ConfusionMatrixHeatmap from "../components/charts/ConfusionMatrixHeatmap";

export default function DashboardPage() {
  const { dataset, lastTrain } = useAppState();

  if (!lastTrain) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900">หน้าหลัก (Dashboard)</h2>
        <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-8 text-center text-gray-500">
          <p className="mb-3">ยังไม่มีผลการฝึกโมเดล</p>
          <Link
            to="/model"
            className="inline-block rounded-lg bg-gradient-to-r from-brand-blue to-brand-violet text-white px-5 py-2.5 text-sm font-semibold"
          >
            ไปตั้งค่าและฝึกโมเดล
          </Link>
        </div>
      </div>
    );
  }

  const { config } = lastTrain;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">หน้าหลัก (Dashboard)</h2>
        <p className="text-sm text-gray-500">ผลลัพธ์ล่าสุดจากการฝึกโมเดลจริง</p>
      </div>

      {lastTrain.is_overfitting && (
        <div className="rounded-lg bg-orange-50 border border-orange-200 text-orange-800 text-sm p-3">
          ⚠️ {lastTrain.overfitting_message}
        </div>
      )}
      {!lastTrain.is_overfitting && (
        <div className="rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm p-3">
          ✅ {lastTrain.overfitting_message}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="จำนวนข้อมูล" subLabel="Samples" value={String(dataset?.n_samples ?? "-")} accent="blue" />
        <KpiCard label="Activation" subLabel="Hidden" value={config.hidden_activation} accent="violet" />
        <KpiCard label="Learning Rate" value={String(config.learning_rate)} accent="blue" />
        <KpiCard label="Optimizer" value={config.optimizer.toUpperCase()} accent="violet" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Training Accuracy"
          value={`${(lastTrain.train_accuracy * 100).toFixed(1)}%`}
          accent="blue"
        />
        <KpiCard
          label="Validation Accuracy"
          value={`${(lastTrain.val_accuracy * 100).toFixed(1)}%`}
          accent="violet"
        />
        <KpiCard label="Testing Accuracy" value={`${(lastTrain.test_accuracy * 100).toFixed(1)}%`} accent="blue" />
        <KpiCard label="Training Loss" value={lastTrain.train_loss.toFixed(4)} accent="neutral" />
        <KpiCard label="Validation Loss" value={lastTrain.val_loss.toFixed(4)} accent="neutral" />
        <KpiCard label="Precision (macro)" value={lastTrain.precision_macro.toFixed(3)} accent="neutral" />
        <KpiCard label="Recall (macro)" value={lastTrain.recall_macro.toFixed(3)} accent="neutral" />
        <KpiCard label="F1-score (macro)" value={lastTrain.f1_macro.toFixed(3)} accent="neutral" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <LossAccuracyChart history={lastTrain.history} metric="loss" title="Loss ระหว่างการฝึก (Training vs Validation)" />
        <LossAccuracyChart history={lastTrain.history} metric="accuracy" title="Accuracy ระหว่างการฝึก (Training vs Validation)" />
      </div>

      <ConfusionMatrixHeatmap matrix={lastTrain.confusion_matrix} classNames={lastTrain.class_names} />
    </div>
  );
}
