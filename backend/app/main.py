from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.session import engine, Base
from app.api.routes import guest, management, analytics, frontdesk

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="QR-based Guest Request, Concern & Feedback Intelligence for Hotels",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(guest.router, prefix="/guest", tags=["Guest"])
app.include_router(management.router, prefix="/management", tags=["Management"])
app.include_router(analytics.router, prefix="/management/analytics", tags=["Analytics"])
app.include_router(frontdesk.router, prefix="/frontdesk", tags=["Front Desk"])


@app.get("/")
def root():
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
