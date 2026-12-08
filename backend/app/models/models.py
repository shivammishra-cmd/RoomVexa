from sqlalchemy import (
    Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey, Enum
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    phone = Column(String(20), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum("tenant", "landlord", "admin", name="user_roles"), default="tenant", nullable=False)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    properties = relationship("Property", back_populates="landlord", cascade="all, delete-orphan")
    favourites = relationship("Favourite", back_populates="user", cascade="all, delete-orphan")


class City(Base):
    __tablename__ = "cities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    state = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)

    localities = relationship("Locality", back_populates="city", cascade="all, delete-orphan")


class Locality(Base):
    __tablename__ = "localities"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), index=True, nullable=False)
    city_id = Column(Integer, ForeignKey("cities.id", ondelete="CASCADE"), nullable=False)
    image_url = Column(String(500), nullable=True)
    is_active = Column(Boolean, default=True)

    city = relationship("City", back_populates="localities")
    properties = relationship("Property", back_populates="locality")


class Property(Base):
    __tablename__ = "properties"

    id = Column(Integer, primary_key=True, index=True)
    property_code = Column(String(30), unique=True, index=True, nullable=False)  # e.g., RVX-MRT-101
    landlord_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    locality_id = Column(Integer, ForeignKey("localities.id", ondelete="RESTRICT"), nullable=False)

    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)
    property_type = Column(String(50), nullable=False)  # Room, Flat, PG
    rent = Column(Integer, index=True, nullable=False)
    deposit = Column(Integer, default=0, nullable=False)
    category = Column(String(50), default="Both", nullable=False)  # Bachelor, Family, Both
    furnishing = Column(String(50), default="Semi-Furnished", nullable=False)

    address = Column(String(350), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)

    contact_phone = Column(String(20), nullable=False)
    whatsapp_number = Column(String(20), nullable=False)

    amenities_csv = Column(Text, default="")  # Comma-separated amenities
    rules_csv = Column(Text, default="")      # Pipe-separated rules

    is_available = Column(Boolean, default=True, index=True)
    is_verified = Column(Boolean, default=False, index=True)
    is_featured = Column(Boolean, default=False)
    moderation_status = Column(
        Enum("pending", "approved", "rejected", "suspended", name="mod_status"),
        default="pending",
        nullable=False
    )
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    landlord = relationship("User", back_populates="properties")
    locality = relationship("Locality", back_populates="properties")
    images = relationship("PropertyImage", back_populates="property", cascade="all, delete-orphan")


class PropertyImage(Base):
    __tablename__ = "property_images"

    id = Column(Integer, primary_key=True, index=True)
    property_id = Column(Integer, ForeignKey("properties.id", ondelete="CASCADE"), nullable=False)
    image_url = Column(String(500), nullable=False)
    public_id = Column(String(200), nullable=True)  # Cloudinary public_id for deletion
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    property = relationship("Property", back_populates="images")


class Favourite(Base):
    __tablename__ = "favourites"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    property_id = Column(Integer, ForeignKey("properties.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="favourites")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    property_id = Column(Integer, ForeignKey("properties.id", ondelete="CASCADE"), nullable=False)
    reporter_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    reason = Column(Text, nullable=False)
    status = Column(String(30), default="open")  # open, resolved, dismissed
    created_at = Column(DateTime(timezone=True), server_default=func.now())