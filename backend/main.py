from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from fastapi import HTTPException
from models import User
from schemas import LoginRequest, LoginResponse
from database import engine, SessionLocal
from models import Base, Patient
from schemas import PatientCreate, PatientResponse
import json
from models import Prescription
from schemas import PrescriptionCreate, PrescriptionResponse
import os
from fastapi import UploadFile, File
from models import Report
from schemas import ReportResponse

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create tables
Base.metadata.create_all(bind=engine)

# DB dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def root():
    return {"message": "Backend running"}

@app.get("/patients", response_model=list[PatientResponse])
def get_patients(db: Session = Depends(get_db)):
    return db.query(Patient).all()

@app.post("/patients", response_model=PatientResponse)
def create_patient(
    patient: PatientCreate,
    db: Session = Depends(get_db)
):
    new_patient = Patient(
        name=patient.name,
        age=patient.age,
        gender=patient.gender
    )
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)
    return new_patient


@app.put("/patients/{patient_id}", response_model=PatientResponse)
def update_patient(
    patient_id: int,
    patient: PatientCreate,
    db: Session = Depends(get_db)
):
    db_patient = db.query(Patient).filter(Patient.id == patient_id).first()

    if not db_patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    db_patient.name = patient.name
    db_patient.age = patient.age
    db_patient.gender = patient.gender

    db.commit()
    db.refresh(db_patient)
    return db_patient

@app.post("/login", response_model=LoginResponse)
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        User.username == data.username,
        User.password == data.password
    ).first()

    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return {
    "role": user.role,
    "username": user.username
}


@app.get("/debug/users")
def debug_users(db: Session = Depends(get_db)):
    return db.query(User).all()


@app.post("/prescriptions", response_model=PrescriptionResponse)
def add_prescription(
    data: PrescriptionCreate,
    db: Session = Depends(get_db)
):
    prescription = Prescription(
        patient_id=data.patient_id,
        doctor_name=data.doctor_name,
        diagnosis=data.diagnosis,
        medicines=json.dumps([m.dict() for m in data.medicines]),
        notes=data.notes
    )
    db.add(prescription)
    db.commit()
    db.refresh(prescription)
    return prescription


import json

@app.get(
    "/patients/{patient_id}/prescriptions",
    response_model=list[PrescriptionResponse]
)
def get_prescriptions(patient_id: int, db: Session = Depends(get_db)):
    records = (
        db.query(Prescription)
        .filter(Prescription.patient_id == patient_id)
        .order_by(Prescription.created_at.desc())
        .all()
    )

    result = []
    for r in records:
        result.append({
            "id": r.id,
            "patient_id": r.patient_id,
            "doctor_name": r.doctor_name,
            "diagnosis": r.diagnosis,
            "medicines": json.loads(r.medicines),  # ✅ FIX
            "notes": r.notes,
            "created_at": r.created_at
        })

    return result

from fastapi import Form

@app.post("/reports", response_model=ReportResponse)
def upload_report(
    patient_id: int = Form(...),
    doctor_name: str = Form(...),
    title: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    file_location = f"{UPLOAD_DIR}/{patient_id}_{file.filename}"

    with open(file_location, "wb") as f:
        f.write(file.file.read())

    report = Report(
        patient_id=patient_id,
        doctor_name=doctor_name,
        title=title,
        file_path=file_location
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    return report

@app.get("/patients/{patient_id}/reports", response_model=list[ReportResponse])
def get_reports(patient_id: int, db: Session = Depends(get_db)):
    return db.query(Report).filter(
        Report.patient_id == patient_id
    ).order_by(Report.created_at.desc()).all()

from fastapi.staticfiles import StaticFiles

app.mount("/files", StaticFiles(directory="uploads"), name="files")
