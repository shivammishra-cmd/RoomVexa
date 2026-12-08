import ssl
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings

db_url = settings.DATABASE_URL.strip()

# Convert mysql:// to mysql+pymysql:// if copied directly from Aiven
if db_url.startswith("mysql://"):
    db_url = db_url.replace("mysql://", "mysql+pymysql://", 1)

# Strip ?ssl-mode=REQUIRED query param (pymysql handles SSL via connect_args)
is_cloud_ssl = "aivencloud.com" in db_url or "ssl-mode" in db_url
if "?" in db_url:
    db_url = db_url.split("?")[0]

connect_args = {}
if is_cloud_ssl:
    ssl_ctx = ssl.create_default_context()
    ssl_ctx.check_hostname = False
    ssl_ctx.verify_mode = ssl.CERT_NONE
    connect_args["ssl"] = ssl_ctx

engine = create_engine(
    db_url,
    pool_pre_ping=True,
    pool_recycle=280,
    connect_args=connect_args,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()