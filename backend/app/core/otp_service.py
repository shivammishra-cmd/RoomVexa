import random
import smtplib
import urllib.request
import urllib.parse
from email.mime.text import MIMEText
import os

OTP_STORE = {}


def generate_otp() -> str:
    return str(random.randint(100000, 999999))


def send_email_otp(to_email: str, otp: str) -> bool:
    smtp_email = os.getenv("SMTP_EMAIL", "").strip()
    smtp_pass = os.getenv("SMTP_APP_PASSWORD", "").replace(" ", "").strip()
    if not smtp_email or not smtp_pass:
        print(f"[DEV MODE - EMAIL OTP] To: {to_email} | OTP: {otp}")
        return False

    try:
        msg = MIMEText(
            f"Welcome to RoomVexa Meerut!\n\nYour verification OTP is: {otp}\n\nValid for 10 minutes."
        )
        msg["Subject"] = f"{otp} is your RoomVexa Verification OTP"
        msg["From"] = smtp_email
        msg["To"] = to_email

        with smtplib.SMTP("smtp.gmail.com", 587, timeout=10) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(smtp_email, smtp_pass)
            server.send_message(msg)
        return True
    except Exception as e:
        print(f"[EMAIL OTP FALLBACK] SMTP failed ({e}) | Use OTP: {otp}")
        return False


def send_mobile_otp(phone: str, otp: str) -> bool:
    api_key = os.getenv("FAST2SMS_API_KEY", "").strip()
    clean_phone = "".join(filter(str.isdigit, phone))[-10:]
    if not api_key or len(clean_phone) != 10:
        print(f"[DEV MODE - MOBILE OTP] To: +91{clean_phone} | OTP: {otp}")
        return False

    try:
        url = "https://www.fast2sms.com/dev/bulkV2"
        params = urllib.parse.urlencode({
            "authorization": api_key,
            "variables_values": otp,
            "route": "otp",
            "numbers": clean_phone,
        })
        req = urllib.request.Request(f"{url}?{params}")
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status == 200
    except Exception as e:
        print(f"[SMS OTP FALLBACK] SMS failed ({e}) | Use OTP: {otp}")
        return False