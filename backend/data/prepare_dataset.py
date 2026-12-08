"""
สคริปต์เตรียมข้อมูล (Data Preparation Script)
=================================================
รวม (merge) และทำความสะอาดข้อมูลนักเรียนจาก 2 ไฟล์ต้นฉบับ แล้วสร้าง label แบบ
multiclass classification (Performance_Level) เพื่อใช้เป็น dataset เริ่มต้นของเว็บไซต์

ต้นฉบับข้อมูล:
  - student_full_raw.csv : ข้อมูลพฤติกรรม/ผลเรียนของนักเรียน 500 คน
  - assessment.csv       : คะแนน Quiz1-3 ของนักเรียนกลุ่มเดียวกัน

วิธีรัน:
  python prepare_dataset.py <path_to_student_full_raw.csv> <path_to_assessment.csv>

ผลลัพธ์: backend/data/student_performance_dataset.csv
"""
import sys
import pandas as pd
import numpy as np

DEFAULT_FULL_RAW = r"C:\Users\Lenovo\Downloads\Ch04-Student_Data_Science\Ch04-Student_Data_Science\datasets\student_full_raw.csv"
DEFAULT_ASSESSMENT = r"C:\Users\Lenovo\Downloads\Ch04-Student_Data_Science\Ch04-Student_Data_Science\datasets\assessment.csv"

OUTPUT_PATH = "student_performance_dataset.csv"

FEATURE_COLUMNS = [
    "Study_Hours", "Attendance", "Assignment", "Midterm",
    "Quiz1", "Quiz2", "Quiz3", "Age", "Previous_GPA",
    "Sleep_Hours", "LMS_Login", "Internet", "Section",
]
LABEL_COLUMN = "Performance_Level"


def classify_performance(score: float) -> str:
    if score >= 80:
        return "Excellent"
    if score >= 65:
        return "Good"
    if score >= 50:
        return "Average"
    return "Needs_Improvement"


def main(full_raw_path: str, assessment_path: str) -> None:
    full_raw = pd.read_csv(full_raw_path)
    assessment = pd.read_csv(assessment_path)

    merged = full_raw.merge(
        assessment[["Student_ID", "Quiz1", "Quiz2", "Quiz3"]],
        on="Student_ID",
        how="inner",
    )

    # --- ทำความสะอาดข้อมูล (data cleaning) ---
    merged["Attendance"] = merged["Attendance"].clip(lower=0, upper=100)

    internet_map = {"yes": "Yes", "y": "Yes", "no": "No", "n": "No"}
    merged["Internet"] = (
        merged["Internet"].astype(str).str.strip().str.lower().map(internet_map)
    )

    score_components = ["Assignment", "Midterm", "Quiz1", "Quiz2", "Quiz3"]
    before = len(merged)
    merged = merged.dropna(subset=score_components + ["Study_Hours", "Attendance"])
    dropped = before - len(merged)

    # --- สร้าง label multiclass จากคะแนนรวม (composite score) ---
    merged["composite_score"] = merged[score_components].mean(axis=1)
    merged[LABEL_COLUMN] = merged["composite_score"].apply(classify_performance)

    final = merged[["Student_ID"] + FEATURE_COLUMNS + [LABEL_COLUMN]].reset_index(drop=True)

    final.to_csv(OUTPUT_PATH, index=False)

    print(f"แถวต้นฉบับ (merged): {before}")
    print(f"ตัดทิ้งเพราะข้อมูลขาด (missing): {dropped}")
    print(f"จำนวนตัวอย่างสุดท้าย: {len(final)}  (ต้องการ >= 100)")
    print("การกระจายของคลาส (Performance_Level):")
    print(final[LABEL_COLUMN].value_counts())
    print(f"\nบันทึกไฟล์แล้ว: {OUTPUT_PATH}")


if __name__ == "__main__":
    full_raw_arg = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_FULL_RAW
    assessment_arg = sys.argv[2] if len(sys.argv) > 2 else DEFAULT_ASSESSMENT
    main(full_raw_arg, assessment_arg)
