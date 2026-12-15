
from fastapi import FastAPI
from app.config import settings

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Intelligent Shopping Assistant API"
)


@app.get("/")
def home():
    return {
        "message": f"Welcome to {settings.APP_NAME}"
    }


@app.get("/health")
def health_check():
    return {
        "status": "success",
        "application": settings.APP_NAME,
        "version": settings.APP_VERSION
    }
