# เว็บไซต์ Neural Network Parameter Optimization (Multiclass Classification)

[![CI](https://github.com/wongsarat7006-lang/Activation-Function/actions/workflows/ci.yml/badge.svg)](https://github.com/wongsarat7006-lang/Activation-Function/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

เว็บไซต์สำหรับฝึก (train) Neural Network จริง เพื่อเปรียบเทียบ **Activation Function**
และ **Learning Rate** สำหรับงาน **Multiclass Classification** พร้อม Dashboard แสดงผล
Accuracy, Loss, กราฟการเรียนรู้, Confusion Matrix และคำแนะนำค่าพารามิเตอร์ที่เหมาะสม

สถาปัตยกรรม: **Backend** = Python (FastAPI + TensorFlow/Keras, ฝึกโมเดลจริง) /
**Frontend** = React + TypeScript (Vite, Tailwind CSS, Recharts)

## โครงสร้างโปรเจกต์

```
backend/
  data/
    prepare_dataset.py              # สคริปต์เตรียมข้อมูล (merge + clean + สร้าง label)
    student_performance_dataset.csv # ข้อมูลตั้งต้น (446 ตัวอย่าง, 4 คลาส)
  app/
    main.py        # FastAPI app + API endpoints
    data.py        # โหลด/ตรวจสอบ/แบ่ง train-val-test
    model.py       # สร้างโมเดล Keras
    training.py     # ฝึกโมเดลจริง + คำนวณผลลัพธ์
    schemas.py      # Pydantic request/response models
  requirements.txt
frontend/
  src/
    pages/          # Dataset, ModelConfig, Experiments, Dashboard
    components/      # Sidebar, KPI card, กราฟต่าง ๆ
    api/             # client เรียก backend + AppContext (state)
```

## วิธีรัน

### 1. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

ถ้าต้องการสร้างไฟล์ข้อมูลตั้งต้นใหม่ (เช่นเปลี่ยนไฟล์ต้นฉบับ):

```bash
cd backend/data
python prepare_dataset.py <path_to_student_full_raw.csv> <path_to_assessment.csv>
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

เปิดเบราว์เซอร์ที่ `http://localhost:5173` (ต้องรัน backend ที่ `http://localhost:8000` ค้างไว้ด้วย)

## ที่มาของข้อมูล (Data Dictionary)

ข้อมูลตั้งต้นมาจากชุดข้อมูลนักเรียน (`student_full_raw.csv` + `assessment.csv`, 500 คน)
รวม (merge) ด้วย `Student_ID` แล้วทำความสะอาด:

- **Attendance** บางค่าเกิน 100% (ข้อมูลผิดพลาดจากการบันทึก) → ปรับให้อยู่ในช่วง [0, 100]
- **Internet** เขียนไม่สม่ำเสมอ (`yes`, `Y`, `Yes`, `No`, `N`) → รวมเป็น `Yes` / `No`
- แถวที่ `Assignment`, `Midterm`, `Quiz1-3`, `Study_Hours`, หรือ `Attendance` มีค่าว่าง → ตัดออก
  เพื่อความโปร่งใส (ไม่ impute ค่าแทน)

ข้อมูลเดิมมี label เป็น Pass/Fail (Binary) เท่านั้น จึงสร้าง label ใหม่แบบ **Multiclass**
ชื่อ `Performance_Level` จากคะแนนเฉลี่ย (Assignment, Midterm, Quiz1, Quiz2, Quiz3):

| ระดับ | เกณฑ์คะแนนเฉลี่ย | จำนวนตัวอย่าง |
|---|---|---|
| Excellent | >= 80 | 46 |
| Good | 65 - 79.9 | 100 |
| Average | 50 - 64.9 | 174 |
| Needs_Improvement | < 50 | 126 |

รวม **446 ตัวอย่าง** (เกินเกณฑ์ขั้นต่ำ 100 ตัวอย่างตามข้อกำหนด)

Feature ที่ใช้ฝึกโมเดล: `Study_Hours, Attendance, Assignment, Midterm, Quiz1, Quiz2, Quiz3,
Age, Previous_GPA, Sleep_Hours, LMS_Login, Internet, Section`
(คอลัมน์ข้อความ `Internet`, `Section` ถูกแปลงเป็น One-hot Encoding, คอลัมน์ตัวเลขถูก Standardize)

## หลักการที่ใช้ในระบบ (สำหรับอ้างอิงในรายงาน)

- **แบ่งข้อมูล**: Training 70% / Validation 15% / Testing 15% แบบ Stratified
  (รักษาสัดส่วนของแต่ละคลาสให้เท่ากันในทุกส่วน)
- **Output Layer**: ใช้ Softmax เสมอสำหรับ Multiclass Classification (คำนวณความน่าจะเป็นของแต่ละคลาส)
- **Loss Function**: Sparse Categorical Crossentropy (label เป็นเลขคลาส) หรือ Categorical
  Crossentropy (label แบบ One-hot) เลือกได้ในหน้า Model Config
- **การเลือกโมเดลที่ดีที่สุด**: ใช้ **Validation Loss** เป็นตัวตัดสิน (ไม่ใช่ Training Loss)
  เพื่อป้องกันการเลือกโมเดลที่ Overfit แล้วค่อยประเมินผลสุดท้ายด้วย **Test Set** ที่ไม่ได้ใช้ในการเลือกโมเดล
- **ป้องกัน Overfitting**: ใช้ Early Stopping (เฝ้า Validation Loss) และระบบจะเตือนเมื่อ
  Training Accuracy สูงกว่า Validation Accuracy เกิน 15 percentage points
- **ทุกตัวเลขในระบบมาจากการฝึกโมเดลจริงด้วย TensorFlow/Keras** ไม่มีการสุ่มหรือจำลองผลลัพธ์

## หน้าเว็บไซต์

1. **ข้อมูล (Dataset)** — โหลดข้อมูลตัวอย่าง หรืออัปโหลด CSV ของตัวเอง (ต้อง >= 100 แถว)
2. **ตั้งค่าโมเดล (Model Config)** — กำหนดโครงสร้างโมเดล, Activation Function, Learning Rate,
   Optimizer, Loss Function แล้วฝึกโมเดล 1 ตัว
3. **ทดลองเปรียบเทียบ (Experiments)** — เลือกหลาย Activation Function x Learning Rate เพื่อฝึกโมเดล
   จริงหลายตัวพร้อมกันและเปรียบเทียบผล พร้อมคำแนะนำโมเดลที่ดีที่สุด
4. **หน้าหลัก (Dashboard)** — สรุปผลการฝึกโมเดลล่าสุด: Accuracy/Loss ทั้ง 3 ส่วน, Precision/Recall/F1,
   กราฟ Loss/Accuracy ระหว่างการฝึก, Confusion Matrix
