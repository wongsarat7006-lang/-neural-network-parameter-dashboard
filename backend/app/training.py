"""ฝึก (train) Neural Network จริงและคำนวณผลลัพธ์ (ไม่มีการสุ่ม/จำลองตัวเลขใด ๆ)"""
import numpy as np
import tensorflow as tf
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support

from .data import get_dataset
from .model import build_model
from .schemas import EpochPoint, ExperimentConfig, ExperimentResult, ExperimentRun, TrainConfig, TrainResult

OVERFIT_GAP_THRESHOLD = 0.15


def _maybe_one_hot(y: np.ndarray, n_classes: int, loss_function: str) -> np.ndarray:
    if loss_function == "categorical_crossentropy":
        return tf.keras.utils.to_categorical(y, num_classes=n_classes)
    return y


def _fit_and_evaluate(dataset: dict, config: TrainConfig | ExperimentConfig, hidden_activation: str, learning_rate: float):
    X_train, y_train = dataset["X_train"], dataset["y_train"]
    X_val, y_val = dataset["X_val"], dataset["y_val"]
    X_test, y_test = dataset["X_test"], dataset["y_test"]
    class_names = dataset["class_names"]
    n_classes = len(class_names)
    input_dim = X_train.shape[1]

    model = build_model(
        input_dim=input_dim,
        n_classes=n_classes,
        hidden_layers=config.hidden_layers,
        hidden_activation=hidden_activation,
        output_activation="softmax",
        optimizer=config.optimizer,
        learning_rate=learning_rate,
        loss_function=config.loss_function,
    )

    y_train_fit = _maybe_one_hot(y_train, n_classes, config.loss_function)
    y_val_fit = _maybe_one_hot(y_val, n_classes, config.loss_function)
    y_test_fit = _maybe_one_hot(y_test, n_classes, config.loss_function)

    early_stop = tf.keras.callbacks.EarlyStopping(
        monitor="val_loss", patience=12, restore_best_weights=True
    )

    history = model.fit(
        X_train, y_train_fit,
        validation_data=(X_val, y_val_fit),
        epochs=config.epochs,
        batch_size=config.batch_size,
        callbacks=[early_stop],
        verbose=0,
    )

    train_loss, train_accuracy = model.evaluate(X_train, y_train_fit, verbose=0)
    val_loss, val_accuracy = model.evaluate(X_val, y_val_fit, verbose=0)
    test_loss, test_accuracy = model.evaluate(X_test, y_test_fit, verbose=0)

    y_pred = np.argmax(model.predict(X_test, verbose=0), axis=1)
    precision, recall, f1, _ = precision_recall_fscore_support(
        y_test, y_pred, average="macro", zero_division=0
    )
    cm = confusion_matrix(y_test, y_pred, labels=list(range(n_classes)))

    is_overfitting = (train_accuracy - val_accuracy) > OVERFIT_GAP_THRESHOLD
    overfitting_message = (
        f"ความต่างระหว่าง Training Accuracy ({train_accuracy:.2%}) กับ Validation Accuracy "
        f"({val_accuracy:.2%}) สูงเกิน {OVERFIT_GAP_THRESHOLD:.0%} แสดงว่าโมเดลอาจ Overfitting "
        "ควรลดความซับซ้อนของโมเดล เพิ่มข้อมูล หรือลด Epochs"
        if is_overfitting
        else "ไม่พบสัญญาณ Overfitting ที่ชัดเจน (ช่องว่างระหว่าง Training และ Validation Accuracy อยู่ในเกณฑ์ปกติ)"
    )

    return {
        "model": model,
        "history": history,
        "train_loss": float(train_loss), "train_accuracy": float(train_accuracy),
        "val_loss": float(val_loss), "val_accuracy": float(val_accuracy),
        "test_loss": float(test_loss), "test_accuracy": float(test_accuracy),
        "precision_macro": float(precision), "recall_macro": float(recall), "f1_macro": float(f1),
        "confusion_matrix": cm.tolist(),
        "is_overfitting": bool(is_overfitting),
        "overfitting_message": overfitting_message,
    }


def train_single(config: TrainConfig) -> TrainResult:
    dataset = get_dataset(config.dataset_id)
    result = _fit_and_evaluate(dataset, config, config.hidden_activation, config.learning_rate)

    hist = result["history"].history
    epoch_points = [
        EpochPoint(
            epoch=i + 1,
            loss=float(hist["loss"][i]),
            accuracy=float(hist["accuracy"][i]),
            val_loss=float(hist["val_loss"][i]),
            val_accuracy=float(hist["val_accuracy"][i]),
        )
        for i in range(len(hist["loss"]))
    ]

    return TrainResult(
        config=config,
        class_names=dataset["class_names"],
        train_loss=result["train_loss"], train_accuracy=result["train_accuracy"],
        val_loss=result["val_loss"], val_accuracy=result["val_accuracy"],
        test_loss=result["test_loss"], test_accuracy=result["test_accuracy"],
        precision_macro=result["precision_macro"], recall_macro=result["recall_macro"], f1_macro=result["f1_macro"],
        confusion_matrix=result["confusion_matrix"],
        history=epoch_points,
        is_overfitting=result["is_overfitting"],
        overfitting_message=result["overfitting_message"],
    )


def run_experiment(config: ExperimentConfig) -> ExperimentResult:
    dataset = get_dataset(config.dataset_id)
    runs: list[ExperimentRun] = []

    for activation in config.activations:
        for lr in config.learning_rates:
            result = _fit_and_evaluate(dataset, config, activation, lr)
            runs.append(
                ExperimentRun(
                    model_name=f"{activation} / lr={lr}",
                    hidden_activation=activation,
                    learning_rate=lr,
                    train_accuracy=result["train_accuracy"],
                    val_accuracy=result["val_accuracy"],
                    train_loss=result["train_loss"],
                    val_loss=result["val_loss"],
                    test_accuracy=result["test_accuracy"],
                    test_loss=result["test_loss"],
                    is_overfitting=result["is_overfitting"],
                )
            )

    if not runs:
        raise ValueError("ไม่มีชุดการทดลองให้รัน กรุณาเลือก Activation และ Learning Rate อย่างน้อย 1 ค่า")

    best_index = min(range(len(runs)), key=lambda i: runs[i].val_loss)
    best = runs[best_index]
    recommendation = (
        f"แนะนำ Activation = {best.hidden_activation}, Learning Rate = {best.learning_rate} "
        f"เพราะให้ Validation Loss ต่ำที่สุด ({best.val_loss:.4f}) และ Validation Accuracy = "
        f"{best.val_accuracy:.2%} โดยเลือกจากผล Validation Set ไม่ใช่ Training Set เพื่อป้องกันการเลือกโมเดลที่ Overfit"
    )
    if best.is_overfitting:
        recommendation += " (ข้อสังเกต: โมเดลนี้มีสัญญาณ Overfitting เล็กน้อย ควรพิจารณาร่วมกับผล Test Set ด้วย)"

    return ExperimentResult(runs=runs, best_index=best_index, recommendation=recommendation)
