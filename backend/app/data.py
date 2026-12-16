"""
โหลด/ตรวจสอบ/เตรียมข้อมูล (dataset) สำหรับฝึก Neural Network
เก็บ dataset ที่ประมวลผลแล้วไว้ใน in-memory cache (เหมาะกับโปรเจกต์เดี่ยว ไม่ต้องใช้ฐานข้อมูล)
"""
import io
import uuid
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd
from fastapi import HTTPException
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler

MIN_SAMPLES = 100
DEFAULT_DATASET_PATH = Path(__file__).resolve().parent.parent / "data" / "student_performance_dataset.csv"
DEFAULT_LABEL_COLUMN = "Performance_Level"
DEFAULT_ID_COLUMN = "Student_ID"

# dataset_id -> prepared dataset dict
_DATASET_CACHE: dict = {}


def _looks_like_id_column(series: pd.Series, n_rows: int) -> bool:
    return series.nunique() >= n_rows * 0.95


def _prepare_dataframe(df: pd.DataFrame, label_column: str, id_column: Optional[str]):
    if len(df) < MIN_SAMPLES:
        raise HTTPException(
            status_code=422,
            detail=(
                f"ข้อมูลมีเพียง {len(df)} ตัวอย่าง แต่ต้องมีอย่างน้อย {MIN_SAMPLES} ตัวอย่าง "
                "(100+) ระบบจะไม่อนุญาตให้ฝึกโมเดลด้วยข้อมูลที่น้อยกว่าเกณฑ์นี้"
            ),
        )
    if label_column not in df.columns:
        raise HTTPException(status_code=422, detail=f"ไม่พบคอลัมน์ label '{label_column}' ในไฟล์ข้อมูล")

    df = df.dropna(subset=[label_column]).reset_index(drop=True)
    if len(df) < MIN_SAMPLES:
        raise HTTPException(
            status_code=422,
            detail=f"หลังตัดแถวที่ label ว่าง เหลือข้อมูลเพียง {len(df)} ตัวอย่าง ต้องมีอย่างน้อย {MIN_SAMPLES} ตัวอย่าง",
        )

    exclude_cols = {label_column}
    if id_column and id_column in df.columns:
        exclude_cols.add(id_column)
    for col in df.columns:
        if col in exclude_cols:
            continue
        if df[col].dtype == object and _looks_like_id_column(df[col], len(df)):
            exclude_cols.add(col)

    feature_df = df.drop(columns=list(exclude_cols))
    feature_df = feature_df.fillna(feature_df.median(numeric_only=True))
    for col in feature_df.columns:
        if feature_df[col].dtype == object:
            feature_df[col] = feature_df[col].fillna(feature_df[col].mode().iloc[0])

    categorical_cols = [c for c in feature_df.columns if feature_df[c].dtype == object]
    numeric_cols = [c for c in feature_df.columns if c not in categorical_cols]

    feature_df = pd.get_dummies(feature_df, columns=categorical_cols, dtype=float)
    feature_names = list(feature_df.columns)

    scaler = StandardScaler()
    if numeric_cols:
        feature_df[numeric_cols] = scaler.fit_transform(feature_df[numeric_cols])

    label_encoder = LabelEncoder()
    y = label_encoder.fit_transform(df[label_column].astype(str))
    class_names = list(label_encoder.classes_)

    X = feature_df.to_numpy(dtype=np.float32)

    try:
        X_train, X_rest, y_train, y_rest = train_test_split(
            X, y, test_size=0.30, random_state=42, stratify=y
        )
        X_val, X_test, y_val, y_test = train_test_split(
            X_rest, y_rest, test_size=0.50, random_state=42, stratify=y_rest
        )
    except ValueError:
        raise HTTPException(
            status_code=422,
            detail=(
                "ไม่สามารถแบ่งข้อมูลเป็น Train/Validation/Test แบบ stratified ได้ "
                "เพราะมีบางคลาสในคอลัมน์ label ที่มีจำนวนตัวอย่างน้อยเกินไป "
                "(แต่ละคลาสควรมีอย่างน้อย 4 ตัวอย่างขึ้นไป) กรุณาตรวจสอบคอลัมน์ label หรือเพิ่มข้อมูล"
            ),
        )

    dataset_id = str(uuid.uuid4())
    distribution = df[label_column].astype(str).value_counts().to_dict()
    preview_rows = df.head(10).fillna("").to_dict(orient="records")

    record = {
        "X_train": X_train, "y_train": y_train,
        "X_val": X_val, "y_val": y_val,
        "X_test": X_test, "y_test": y_test,
        "feature_names": feature_names,
        "class_names": class_names,
        "n_samples": len(df),
        "class_distribution": distribution,
        "preview_rows": preview_rows,
    }
    _DATASET_CACHE[dataset_id] = record
    return dataset_id, record


def load_default_dataset():
    if "default" in _DATASET_CACHE:
        return "default", _DATASET_CACHE["default"]
    if not DEFAULT_DATASET_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail="ไม่พบไฟล์ข้อมูลตั้งต้น กรุณารัน backend/data/prepare_dataset.py ก่อน",
        )
    df = pd.read_csv(DEFAULT_DATASET_PATH)
    generated_id, record = _prepare_dataframe(df, DEFAULT_LABEL_COLUMN, DEFAULT_ID_COLUMN)
    # บังคับให้ default dataset ใช้ id คงที่ว่า "default"
    _DATASET_CACHE.pop(generated_id, None)
    _DATASET_CACHE["default"] = record
    return "default", record


def load_uploaded_dataset(file_bytes: bytes, label_column: Optional[str] = None):
    try:
        df = pd.read_csv(io.BytesIO(file_bytes))
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"ไม่สามารถอ่านไฟล์ CSV ได้: {exc}")

    if df.empty or len(df.columns) < 2:
        raise HTTPException(status_code=422, detail="ไฟล์ CSV ไม่ถูกต้องหรือไม่มีคอลัมน์เพียงพอ")

    target_label = label_column or df.columns[-1]
    id_col = DEFAULT_ID_COLUMN if DEFAULT_ID_COLUMN in df.columns else None
    return _prepare_dataframe(df, target_label, id_col)


def get_dataset(dataset_id: str):
    if dataset_id not in _DATASET_CACHE:
        raise HTTPException(status_code=404, detail="ไม่พบ dataset นี้ อาจถูกล้างแคชไปแล้ว กรุณาอัปโหลด/โหลดข้อมูลใหม่")
    return _DATASET_CACHE[dataset_id]


def dataset_summary(dataset_id: str, record: dict) -> dict:
    n_train, n_val, n_test = len(record["y_train"]), len(record["y_val"]), len(record["y_test"])
    return {
        "dataset_id": dataset_id,
        "n_samples": record["n_samples"],
        "n_train": n_train,
        "n_val": n_val,
        "n_test": n_test,
        "feature_names": record["feature_names"],
        "class_names": record["class_names"],
        "class_distribution": record["class_distribution"],
        "preview_rows": record["preview_rows"],
    }
