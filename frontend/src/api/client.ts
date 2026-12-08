export const API_BASE = "http://localhost:8000";

export interface DatasetSummary {
  dataset_id: string;
  n_samples: number;
  n_train: number;
  n_val: number;
  n_test: number;
  feature_names: string[];
  class_names: string[];
  class_distribution: Record<string, number>;
  preview_rows: Record<string, unknown>[];
}

export interface TrainConfig {
  dataset_id: string;
  hidden_layers: number[];
  hidden_activation: string;
  output_activation: string;
  optimizer: string;
  learning_rate: number;
  epochs: number;
  batch_size: number;
  loss_function: string;
}

export interface EpochPoint {
  epoch: number;
  loss: number;
  accuracy: number;
  val_loss: number;
  val_accuracy: number;
}

export interface TrainResult {
  config: TrainConfig;
  class_names: string[];
  train_loss: number;
  train_accuracy: number;
  val_loss: number;
  val_accuracy: number;
  test_loss: number;
  test_accuracy: number;
  precision_macro: number;
  recall_macro: number;
  f1_macro: number;
  confusion_matrix: number[][];
  history: EpochPoint[];
  is_overfitting: boolean;
  overfitting_message: string;
}

export interface ExperimentConfig {
  dataset_id: string;
  activations: string[];
  learning_rates: number[];
  hidden_layers: number[];
  optimizer: string;
  epochs: number;
  batch_size: number;
  loss_function: string;
}

export interface ExperimentRun {
  model_name: string;
  hidden_activation: string;
  learning_rate: number;
  train_accuracy: number;
  val_accuracy: number;
  train_loss: number;
  val_loss: number;
  test_accuracy: number;
  test_loss: number;
  is_overfitting: boolean;
}

export interface ExperimentResult {
  runs: ExperimentRun[];
  best_index: number;
  recommendation: string;
}

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `เกิดข้อผิดพลาด (HTTP ${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) detail = String(body.detail);
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export async function getDefaultDataset(): Promise<DatasetSummary> {
  const res = await fetch(`${API_BASE}/api/dataset/default`);
  return handle<DatasetSummary>(res);
}

export async function uploadDataset(file: File, labelColumn?: string): Promise<DatasetSummary> {
  const form = new FormData();
  form.append("file", file);
  if (labelColumn) form.append("label_column", labelColumn);
  const res = await fetch(`${API_BASE}/api/dataset/upload`, { method: "POST", body: form });
  return handle<DatasetSummary>(res);
}

export async function trainModel(config: TrainConfig): Promise<TrainResult> {
  const res = await fetch(`${API_BASE}/api/train`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  return handle<TrainResult>(res);
}

export async function runExperiment(config: ExperimentConfig): Promise<ExperimentResult> {
  const res = await fetch(`${API_BASE}/api/experiment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  return handle<ExperimentResult>(res);
}
