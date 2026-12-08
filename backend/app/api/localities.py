from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.models.models import Locality
from app.schemas.schemas import LocalityCreate, LocalityOut
from app.api.deps import require_admin

router = APIRouter(prefix="/localities", tags=["Meerut Localities"])

@router.get("/", response_model=List[LocalityOut])
def get_localities(city_id: int = 1, db: Session = Depends(get_db)):
    return db.query(Locality).filter(Locality.city_id == city_id, Locality.is_active == True).all()

@router.post("/", response_model=LocalityOut)
def add_locality(loc_in: LocalityCreate, db: Session = Depends(get_db), admin=Depends(require_admin)):
    loc = Locality(name=loc_in.name, city_id=loc_in.city_id, image_url=loc_in.image_url)
    db.add(loc)
    db.commit()
    db.refresh(loc)
    return loc

@router.delete("/{locality_id}")
def delete_locality(locality_id: int, db: Session = Depends(get_db), admin=Depends(require_admin)):
    loc = db.query(Locality).filter(Locality.id == locality_id).first()
    if not loc:
        raise HTTPException(status_code=404, detail="Locality not found")
    db.delete(loc)
    db.commit()
    return {"message": "Locality deleted"}