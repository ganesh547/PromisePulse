from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    APP_NAME: str = "PromisePulse AI"
    APP_VERSION: str = "0.1.0"
    DATABASE_URL: str = "sqlite:///./promisepulse.db"
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "llama3"
    AI_MOCK_MODE: bool = True
    CORS_ORIGINS: list[str] = [
        "http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://localhost:3003",
        "http://localhost:4000", "http://localhost:4001",
        "http://192.168.0.7:3000", "http://192.168.0.7:3001", "http://192.168.0.7:3002",
        "http://192.168.0.7:4000", "http://192.168.0.7:4001",
    ]

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
