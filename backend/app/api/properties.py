import random
import cloudinary
import cloudinary.uploader
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import Optional, List
from app.core.config import settings
from app.core.database import get_db
from app.models.models import Property, PropertyImage, Locality, User, Favourite, Report
from app.schemas.schemas import PropertyCreate, ReportCreate
from app.api.deps import get_current_user, require_landlord

router = APIRouter(prefix="/properties", tags=["Properties"])

if settings.CLOUDINARY_CLOUD_NAME:
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
    )

def serialize_property(prop: Property):
    return {
        "id": prop.property_code,
        "db_id": prop.id,
        "title": prop.title,
        "description": prop.description,
        "property_type": prop.property_type,
        "rent": prop.rent,
        "deposit": prop.deposit,
        "category": prop.category,
        "furnishing": prop.furnishing,
        "locality": prop.locality.name if prop.locality else "Meerut",
        "city": prop.locality.city.name if prop.locality and prop.locality.city else "Meerut",
        "address": prop.address,
        "lat": prop.latitude,
        "lng": prop.longitude,
        "is_available": prop.is_available,
        "is_verified": prop.is_verified,
        "is_featured": prop.is_featured,
        "moderation_status": prop.moderation_status,
        "created_at": prop.created_at.strftime("%Y-%m-%d") if prop.created_at else "",
        "amenities": [a for a in prop.amenities_csv.split(",") if a] if prop.amenities_csv else [],
        "rules": [r for r in prop.rules_csv.split("|") if r] if prop.rules_csv else [],
        "landlord": {
            "name": prop.landlord.full_name if prop.landlord else "Owner",
            "phone": prop.contact_phone,
            "whatsapp": prop.whatsapp_number,
            "verified": prop.landlord.is_verified if prop.landlord else False,
            "memberSince": str(prop.landlord.created_at.year) if prop.landlord and prop.landlord.created_at else "2026",
        },
        "images": [img.image_url for img in prop.images] or [
            "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80"
        ],
    }

@router.get("/")
def search_properties(
    q: Optional[str] = None,
    locality: Optional[str] = None,
    min_rent: Optional[int] = None,
    max_rent: Optional[int] = None,
    category: Optional[str] = None,
    furnishing: Optional[str] = None,
    property_type: Optional[str] = None,
    sort_by: str = Query("newest", pattern="^(newest|rent_asc|rent_desc)$"),
    db: Session = Depends(get_db),
):
    query = db.query(Property).filter(Property.moderation_status == "approved")

    if locality:
        query = query.join(Locality).filter(Locality.name.ilike(f"%{locality}%"))
    if min_rent is not None:
        query = query.filter(Property.rent >= min_rent)
    if max_rent is not None:
        query = query.filter(Property.rent <= max_rent)
    if category:
        query = query.filter(or_(Property.category == category, Property.category == "Both"))
    if furnishing:
        query = query.filter(Property.furnishing == furnishing)
    if property_type:
        query = query.filter(Property.property_type == property_type)
    if q:
        query = query.filter(
            or_(
                Property.title.ilike(f"%{q}%"),
                Property.description.ilike(f"%{q}%"),
                Property.address.ilike(f"%{q}%"),
            )
        )

    if sort_by == "rent_asc":
        query = query.order_by(Property.rent.asc())
    elif sort_by == "rent_desc":
        query = query.order_by(Property.rent.desc())
    else:
        query = query.order_by(Property.created_at.desc())

    results = query.all()
    return {"total": len(results), "items": [serialize_property(p) for p in results]}

@router.get("/my-listings")
def get_my_listings(current_user: User = Depends(require_landlord), db: Session = Depends(get_db)):
    props = db.query(Property).filter(Property.landlord_id == current_user.id).order_by(Property.created_at.desc()).all()
    return [serialize_property(p) for p in props]

@router.get("/{property_code}")
def get_property_detail(property_code: str, db: Session = Depends(get_db)):
    prop = db.query(Property).filter(Property.property_code == property_code).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    return serialize_property(prop)

@router.post("/", status_code=201)
def create_property(
    prop_in: PropertyCreate,
    current_user: User = Depends(require_landlord),
    db: Session = Depends(get_db),
):
    code = f"RVX-MRT-{random.randint(100, 9999)}"
    clean_whatsapp = (prop_in.whatsapp_number or prop_in.contact_phone).replace("+", "").replace(" ", "")

    new_prop = Property(
        property_code=code,
        landlord_id=current_user.id,
        locality_id=prop_in.locality_id,
        title=prop_in.title,
        description=prop_in.description,
        property_type=prop_in.property_type,
        rent=prop_in.rent,
        deposit=prop_in.deposit,
        category=prop_in.category,
        furnishing=prop_in.furnishing,
        address=prop_in.address,
        latitude=prop_in.latitude,
        longitude=prop_in.longitude,
        contact_phone=prop_in.contact_phone,
        whatsapp_number=clean_whatsapp,
        amenities_csv=",".join(prop_in.amenities),
        rules_csv="|".join(prop_in.rules),
        moderation_status="pending",
    )
    db.add(new_prop)
    db.commit()
    db.refresh(new_prop)

    for url in prop_in.image_urls:
        db.add(PropertyImage(property_id=new_prop.id, image_url=url))
    db.commit()
    db.refresh(new_prop)

    return serialize_property(new_prop)

@router.patch("/{property_code}/availability")
def toggle_availability(
    property_code: str,
    current_user: User = Depends(require_landlord),
    db: Session = Depends(get_db),
):
    prop = db.query(Property).filter(Property.property_code == property_code).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    if prop.landlord_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to modify this property")

    prop.is_available = not prop.is_available
    db.commit()
    return {"id": prop.property_code, "is_available": prop.is_available}

@router.delete("/{property_code}")
def delete_property(
    property_code: str,
    current_user: User = Depends(require_landlord),
    db: Session = Depends(get_db),
):
    prop = db.query(Property).filter(Property.property_code == property_code).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    if prop.landlord_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this property")

    db.delete(prop)
    db.commit()
    return {"message": "Property deleted successfully"}

@router.post("/upload-images")
async def upload_room_images(
    files: List[UploadFile] = File(...),
    current_user: User = Depends(require_landlord),
):
    if not settings.CLOUDINARY_CLOUD_NAME:
        raise HTTPException(status_code=500, detail="Cloudinary credentials not configured in .env")

    uploaded_urls = []
    for file in files:
        if file.content_type not in ["image/jpeg", "image/png", "image/webp"]:
            raise HTTPException(status_code=400, detail=f"Invalid file type: {file.filename}")
        res = cloudinary.uploader.upload(file.file, folder="roomvexa/meerut")
        uploaded_urls.append({"url": res["secure_url"], "public_id": res["public_id"]})
    return {"images": uploaded_urls}

@router.post("/{property_code}/report")
def report_property(property_code: str, report_in: ReportCreate, db: Session = Depends(get_db)):
    prop = db.query(Property).filter(Property.property_code == property_code).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    report = Report(property_id=prop.id, reason=report_in.reason)
    db.add(report)
    db.commit()
    return {"message": "Report submitted to RoomVexa Admin"}