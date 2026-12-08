from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.core.security import get_password_hash
from app.models.models import City, Locality, User
from app.api import auth, localities, properties, admin

# Create all MySQL database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Zero-Brokerage Rental Marketplace API for Meerut, Uttar Pradesh",
)

# Configure CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def seed_initial_data():
    db = SessionLocal()
    try:
        # 1. Seed Meerut City
        meerut = db.query(City).filter(City.name == "Meerut").first()
        if not meerut:
            meerut = City(name="Meerut", state="Uttar Pradesh", is_active=True)
            db.add(meerut)
            db.commit()
            db.refresh(meerut)

        # 2. Seed Meerut Localities
        meerut_localities = [
            "Shastri Nagar",
            "Modipuram",
            "Pallavpuram",
            "Ganga Nagar",
            "Saket",
            "Kanker Khera",
            "Begum Bridge",
            "Meerut Cantt",
            "Jagriti Vihar",
            "Partapur",
            "Garh Road",
            "Roorkee Road",
        ]
        for loc_name in meerut_localities:
            exists = (
                db.query(Locality)
                .filter(Locality.name == loc_name, Locality.city_id == meerut.id)
                .first()
            )
            if not exists:
                db.add(Locality(name=loc_name, city_id=meerut.id))
        db.commit()

        # 3. Seed Custom Admin Account from .env
        admin_exists = db.query(User).filter(User.email == settings.ADMIN_EMAIL).first()
        if not admin_exists:
            admin_user = User(
                full_name="RoomVexa Meerut Admin",
                email=settings.ADMIN_EMAIL,
                phone="+919837000112",
                hashed_password=get_password_hash(settings.ADMIN_PASSWORD),
                role="admin",
                is_verified=True,
            )
            db.add(admin_user)
            db.commit()
    finally:
        db.close()


seed_initial_data()

# Include API Routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(localities.router, prefix=settings.API_V1_STR)
app.include_router(properties.router, prefix=settings.API_V1_STR)
app.include_router(admin.router, prefix=settings.API_V1_STR)


@app.get("/")
def root():
    return {"message": "RoomVexa API is live!", "city": "Meerut, UP", "docs": "/docs"}