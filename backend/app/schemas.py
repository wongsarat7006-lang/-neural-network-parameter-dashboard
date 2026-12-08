"""Pydantic request/response models สำหรับ API ของเว็บไซต์"""
from typing import List, Optional
from pydantic import BaseModel, Field


class DatasetSummary(BaseModel):
    dataset_id: str
    n_samples: int
    n_train: int
    n_val: int
    n_test: int
    feature_names: List[str]
    class_names: List[str]
    class_distribution: dict
    preview_rows: List[dict]


class TrainConfig(BaseModel):
    dataset_id: str = "default"
    hidden_layers: List[int] = Field(default=[128, 64], description="จำนวน neuron ต่อชั้น")
    hidden_activation: str = Field(default="relu")
    output_activation: str = Field(default="softmax")
    optimizer: str = Field(default="adam")
    learning_rate: float = Field(default=0.001)
    epochs: int = Field(default=100, ge=1, le=500)
    batch_size: int = Field(default=32, ge=1)
    loss_function: str = Field(default="sparse_categorical_crossentropy")


class EpochPoint(BaseModel):
    epoch: int
    loss: float
    accuracy: float
    val_loss: float
    val_accuracy: float


class TrainResult(BaseModel):
    config: TrainConfig
    class_names: List[str]
    train_loss: float
    train_accuracy: float
    val_loss: float
    val_accuracy: float
    test_loss: float
    test_accuracy: float
    precision_macro: float
    recall_macro: float
    f1_macro: float
    confusion_matrix: List[List[int]]
    history: List[EpochPoint]
    is_overfitting: bool
    overfitting_message: str


class ExperimentConfig(BaseModel):
    dataset_id: str = "default"
    activations: List[str] = Field(default=["relu", "tanh"])
    learning_rates: List[float] = Field(default=[0.01, 0.001])
    hidden_layers: List[int] = Field(default=[128, 64])
    optimizer: str = Field(default="adam")
    epochs: int = Field(default=60, ge=1, le=500)
    batch_size: int = Field(default=32, ge=1)
    loss_function: str = Field(default="sparse_categorical_crossentropy")


class ExperimentRun(BaseModel):
    model_name: str
    hidden_activation: str
    learning_rate: float
    train_accuracy: float
    val_accuracy: float
    train_loss: float
    val_loss: float
    test_accuracy: float
    test_loss: float
    is_overfitting: bool


class ExperimentResult(BaseModel):
    runs: List[ExperimentRun]
    best_index: int
    recommendation: str
