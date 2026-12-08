import { useEffect, useRef, useState } from "react";
import { getDefaultDataset, uploadDataset } from "../api/client";
import { useAppState } from "../api/AppContext";
import ClassDistributionChart from "../components/charts/ClassDistributionChart";

export default function DatasetPage() {
  const { dataset, setDataset, trainConfig, setTrainConfig } = useAppState();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!dataset) {
      void loadDefault();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadDefault() {
    setLoading(true);
    setError(null);
    try {
      const d = await getDefaultDataset();
      setDataset(d);
      setTrainConfig({ ...trainConfig, dataset_id: d.dataset_id });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload() {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      setError("กรุณาเลือกไฟล์ CSV ก่อน");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const d = await uploadDataset(file);
      setDataset(d);
      setTrainConfig({ ...trainConfig, dataset_id: d.dataset_id });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">ข้อมูล (Dataset)</h2>
        <p className="text-sm text-gray-500">
          ใช้ข้อมูลตัวอย่างที่เตรียมไว้ หรืออัปโหลดไฟล์ CSV ของคุณเอง — ระบบจะไม่อนุญาตให้ฝึกโมเดลถ้ามีข้อมูลน้อยกว่า 100 ตัวอย่าง
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-2">ใช้ข้อมูลตัวอย่าง (Sample Dataset)</h3>
          <p className="text-sm text-gray-500 mb-3">
            ข้อมูลผลการเรียนของนักเรียน (Student Performance) ที่ทำความสะอาดแล้ว พร้อม label 4 ระดับ
          </p>
          <button
            onClick={loadDefault}
            disabled={loading}
            className="rounded-lg bg-brand-blue text-white px-4 py-2 text-sm font-medium hover:bg-brand-blue-dark disabled:opacity-50"
          >
            โหลดข้อมูลตัวอย่าง
          </button>
        </div>

        <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-2">อัปโหลด CSV ของคุณเอง</h3>
          <p className="text-sm text-gray-500 mb-3">
            คอลัมน์สุดท้ายของไฟล์จะถูกใช้เป็น Label (คลาส) โดยอัตโนมัติ
          </p>
          <div className="flex items-center gap-2">
            <input ref={fileInputRef} type="file" accept=".csv" className="text-sm" />
            <button
              onClick={handleUpload}
              disabled={loading}
              className="rounded-lg bg-brand-violet text-white px-4 py-2 text-sm font-medium hover:bg-brand-violet-dark disabled:opacity-50"
            >
              อัปโหลด
            </button>
          </div>
        </div>
      </div>

      {loading && <p className="text-sm text-gray-500">กำลังประมวลผลข้อมูล...</p>}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm p-3">{error}</div>
      )}

      {dataset && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <SummaryStat label="จำนวนข้อมูลทั้งหมด" value={dataset.n_samples} />
            <SummaryStat label="Training (70%)" value={dataset.n_train} />
            <SummaryStat label="Validation (15%)" value={dataset.n_val} />
          </div>

          <ClassDistributionChart distribution={dataset.class_distribution} />

          <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-4 overflow-x-auto">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">ตัวอย่างข้อมูล (Preview)</h3>
            <table className="text-xs min-w-full">
              <thead>
                <tr>
                  {Object.keys(dataset.preview_rows[0] ?? {}).map((col) => (
                    <th key={col} className="p-2 text-left font-medium text-gray-500 whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dataset.preview_rows.map((row, i) => (
                  <tr key={i} className="border-t border-gray-100">
                    {Object.values(row).map((v, j) => (
                      <td key={j} className="p-2 whitespace-nowrap text-gray-700">
                        {String(v)}
                      </td>
                    ))}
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

function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-4 text-center">
      <div className="text-2xl font-bold text-brand-blue tabular-nums">{value}</div>
      <div className="text-xs text-gray-500 mt-1">{label}</div>
    </div>
  );
}
