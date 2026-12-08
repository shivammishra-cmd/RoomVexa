from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

# --- AUTH SCHEMAS ---
class UserCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(..., min_length=10, max_length=20)
    password: str = Field(..., min_length=6)
    role: str = Field(default="tenant", pattern="^(tenant|landlord)$")

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    phone: str
    role: str
    is_active: bool
    is_verified: bool

    class Config:
        from_attributes = True

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut

# --- LOCALITY SCHEMAS ---
class LocalityCreate(BaseModel):
    name: str
    city_id: int = 1
    image_url: Optional[str] = None

class LocalityOut(BaseModel):
    id: int
    name: str
    city_id: int
    image_url: Optional[str]
    is_active: bool

    class Config:
        from_attributes = True

# --- PROPERTY SCHEMAS ---
class PropertyCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=200)
    description: str = Field(..., min_length=10)
    property_type: str
    rent: int = Field(..., gt=0)
    deposit: int = Field(default=0, ge=0)
    category: str = "Both"
    furnishing: str = "Semi-Furnished"
    locality_id: int
    address: str = Field(..., min_length=5)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    contact_phone: str
    whatsapp_number: Optional[str] = None
    amenities: List[str] = []
    rules: List[str] = []
    image_urls: List[str] = []

class ReportCreate(BaseModel):
    reason: str = Field(..., min_length=5)