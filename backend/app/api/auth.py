from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_password_hash, verify_password, create_access_token
from app.core.otp_service import OTP_STORE, generate_otp, send_email_otp, send_mobile_otp
from app.models.models import User
from app.schemas.schemas import TokenOut, UserOut
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


class SendOtpRequest(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    password: str
    role: str = "tenant"


class VerifyOtpRequest(BaseModel):
    email: EmailStr
    email_otp: str
    mobile_otp: str


class RoleLoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: Optional[str] = None


@router.post("/send-otp")
def send_registration_otp(user_in: SendOtpRequest, db: Session = Depends(get_db)):
    clean_email = user_in.email.strip().lower()
    clean_phone = user_in.phone.strip()

    if db.query(User).filter(User.email == clean_email).first():
        raise HTTPException(status_code=400, detail="Email is already registered")

    if db.query(User).filter(User.phone == clean_phone).first():
        raise HTTPException(status_code=400, detail="Mobile number is already registered")

    if user_in.role not in ("tenant", "landlord"):
        raise HTTPException(status_code=400, detail="Invalid role selected")

    email_otp = generate_otp()
    mobile_otp = generate_otp()

    OTP_STORE[clean_email] = {
        "email_otp": email_otp,
        "mobile_otp": mobile_otp,
        "expires": datetime.now(timezone.utc) + timedelta(minutes=10),
        "user_data": {
            "full_name": user_in.full_name.strip(),
            "email": clean_email,
            "phone": clean_phone,
            "password": user_in.password,
            "role": user_in.role,
        },
    }

    email_sent = send_email_otp(clean_email, email_otp)
    sms_sent = send_mobile_otp(clean_phone, mobile_otp)

    return {
        "message": "OTP sent to your Email & Mobile Number",
        "email_sent": email_sent,
        "sms_sent": sms_sent,
        "dev_email_otp": None if email_sent else email_otp,
        "dev_mobile_otp": None if sms_sent else mobile_otp,
    }


@router.post("/verify-register", response_model=TokenOut, status_code=status.HTTP_201_CREATED)
def verify_and_register(req: VerifyOtpRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    record = OTP_STORE.get(clean_email)
    if not record:
        raise HTTPException(status_code=400, detail="OTP expired or not requested")

    if datetime.now(timezone.utc) > record["expires"]:
        del OTP_STORE[clean_email]
        raise HTTPException(status_code=400, detail="OTP has expired. Please request a new one")

    if record["email_otp"] != req.email_otp.strip() or record["mobile_otp"] != req.mobile_otp.strip():
        raise HTTPException(status_code=400, detail="Invalid Email OTP or Mobile OTP")

    user_data = record["user_data"]
    new_user = User(
        full_name=user_data["full_name"],
        email=user_data["email"],
        phone=user_data["phone"],
        hashed_password=get_password_hash(user_data["password"]),
        role=user_data["role"],
        is_verified=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    del OTP_STORE[clean_email]

    token = create_access_token({"sub": str(new_user.id), "role": new_user.role})
    return {"access_token": token, "token_type": "bearer", "user": new_user}


@router.post("/login", response_model=TokenOut)
def login(creds: RoleLoginRequest, db: Session = Depends(get_db)):
    clean_email = creds.email.strip().lower()
    user = db.query(User).filter(User.email == clean_email).first()
    if not user or not verify_password(creds.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if creds.role and user.role != creds.role:
        raise HTTPException(
            status_code=403,
            detail=f"This account is registered as '{user.role.upper()}', not '{creds.role.upper()}'. Please select the correct tab.",
        )

    if not user.is_active:
        raise HTTPException(status_code=403, detail="Your account has been suspended")

    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {"access_token": token, "token_type": "bearer", "user": user}


@router.get("/me", response_model=UserOut)
def read_me(current_user: User = Depends(get_current_user)):
    return current_user