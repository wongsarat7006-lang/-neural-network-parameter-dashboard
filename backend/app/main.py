"""FastAPI backend: Neural Network Parameter Optimization (Multiclass Classification)"""
from typing import Optional

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from . import data as data_module
from .schemas import DatasetSummary, ExperimentConfig, ExperimentResult, TrainConfig, TrainResult
from .training import run_experiment, train_single

app = FastAPI(title="Neural Network Parameter Optimization API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/dataset/default", response_model=DatasetSummary)
def get_default_dataset():
    dataset_id, record = data_module.load_default_dataset()
    return data_module.dataset_summary(dataset_id, record)


@app.post("/api/dataset/upload", response_model=DatasetSummary)
async def upload_dataset(file: UploadFile = File(...), label_column: Optional[str] = Form(None)):
    file_bytes = await file.read()
    dataset_id, record = data_module.load_uploaded_dataset(file_bytes, label_column)
    return data_module.dataset_summary(dataset_id, record)


@app.post("/api/train", response_model=TrainResult)
def train(config: TrainConfig):
    return train_single(config)


@app.post("/api/experiment", response_model=ExperimentResult)
def experiment(config: ExperimentConfig):
    return run_experiment(config)
