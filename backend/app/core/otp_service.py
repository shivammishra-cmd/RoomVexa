import os
import random
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Dict, Any

# In-memory store for OTP verification
OTP_STORE: Dict[str, Dict[str, Any]] = {}


def generate_otp(length: int = 6) -> str:
    return "".join(str(random.randint(0, 9)) for _ in range(length))


def send_email_otp(recipient_email: str, otp: str, full_name: str = "User") -> bool:
    smtp_host = os.getenv("SMTP_HOST", "smtp-relay.brevo.com").strip()
    smtp_port = int(os.getenv("SMTP_PORT", "2525").strip())
    smtp_email = os.getenv("SMTP_EMAIL", "").strip()
    smtp_user = os.getenv("SMTP_USERNAME", smtp_email).strip()
    smtp_pass = os.getenv("SMTP_APP_PASSWORD", "").replace(" ", "").strip()

    if not smtp_email or not smtp_pass:
        print(f"[EMAIL OTP FALLBACK] Missing SMTP config | Use OTP: {otp}")
        return False

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"{otp} is your RoomVexa Verification Code"
        msg["From"] = f"RoomVexa <{smtp_email}>"
        msg["To"] = recipient_email

        html_body = f"""
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
            <h2 style="color: #4f46e5; margin-bottom: 8px;">RoomVexa Email Verification</h2>
            <p style="color: #374151;">Hi {full_name},</p>
            <p style="color: #374151;">Use the verification code below to complete your RoomVexa registration:</p>
            <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #111827; background: #f3f4f6; padding: 14px; text-align: center; border-radius: 8px; margin: 20px 0;">
                {otp}
            </div>
            <p style="color: #6b7280; font-size: 13px;">This code is valid for 10 minutes. If you didn't request this, ignore this email.</p>
        </div>
        """
        msg.attach(MIMEText(f"Your RoomVexa OTP is: {otp}", "plain"))
        msg.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(smtp_user, smtp_pass)
            server.sendmail(smtp_email, recipient_email, msg.as_string())

        print(f"[EMAIL OTP SENT] Sent to {recipient_email} via {smtp_host}:{smtp_port}")
        return True
    except Exception as e:
        print(f"[EMAIL OTP FALLBACK] SMTP failed ({e}) | Use OTP: {otp}")
        return False


def send_mobile_otp(mobile: str, otp: str) -> bool:
    print(f"[MOBILE OTP] Mobile: {mobile} | OTP: {otp}")
    return True