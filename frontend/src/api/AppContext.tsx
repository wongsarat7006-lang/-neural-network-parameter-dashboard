import { createContext, useContext, useState, type ReactNode } from "react";
import type { DatasetSummary, ExperimentResult, TrainConfig, TrainResult } from "./client";

interface AppState {
  dataset: DatasetSummary | null;
  setDataset: (d: DatasetSummary | null) => void;
  trainConfig: TrainConfig;
  setTrainConfig: (c: TrainConfig) => void;
  lastTrain: TrainResult | null;
  setLastTrain: (r: TrainResult | null) => void;
  lastExperiment: ExperimentResult | null;
  setLastExperiment: (r: ExperimentResult | null) => void;
}

const DEFAULT_TRAIN_CONFIG: TrainConfig = {
  dataset_id: "default",
  hidden_layers: [128, 64],
  hidden_activation: "relu",
  output_activation: "softmax",
  optimizer: "adam",
  learning_rate: 0.001,
  epochs: 100,
  batch_size: 32,
  loss_function: "sparse_categorical_crossentropy",
};

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [dataset, setDataset] = useState<DatasetSummary | null>(null);
  const [trainConfig, setTrainConfig] = useState<TrainConfig>(DEFAULT_TRAIN_CONFIG);
  const [lastTrain, setLastTrain] = useState<TrainResult | null>(null);
  const [lastExperiment, setLastExperiment] = useState<ExperimentResult | null>(null);

  return (
    <AppContext.Provider
      value={{
        dataset, setDataset,
        trainConfig, setTrainConfig,
        lastTrain, setLastTrain,
        lastExperiment, setLastExperiment,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppState(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppState ต้องถูกใช้ภายใน AppProvider");
  return ctx;
}
