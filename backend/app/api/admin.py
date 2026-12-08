from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import User, Property, Report
from app.api.deps import require_admin
from app.api.properties import serialize_property

router = APIRouter(prefix="/admin", tags=["Admin Moderation"])

@router.get("/stats")
def get_admin_stats(db: Session = Depends(get_db), admin=Depends(require_admin)):
    return {
        "total_users": db.query(User).count(),
        "total_landlords": db.query(User).filter(User.role == "landlord").count(),
        "total_tenants": db.query(User).filter(User.role == "tenant").count(),
        "total_properties": db.query(Property).count(),
        "pending_approvals": db.query(Property).filter(Property.moderation_status == "pending").count(),
        "open_reports": db.query(Report).filter(Report.status == "open").count(),
    }

@router.get("/properties")
def get_all_properties_admin(db: Session = Depends(get_db), admin=Depends(require_admin)):
    props = db.query(Property).order_by(Property.created_at.desc()).all()
    return [serialize_property(p) for p in props]

@router.patch("/properties/{property_code}/moderate")
def moderate_property(
    property_code: str,
    status: str,  # approved, rejected, suspended
    is_verified: bool = True,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    prop = db.query(Property).filter(Property.property_code == property_code).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    prop.moderation_status = status
    prop.is_verified = is_verified
    db.commit()
    return {"message": f"Property marked as {status}", "is_verified": prop.is_verified}