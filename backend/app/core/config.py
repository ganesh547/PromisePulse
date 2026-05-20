from pydantic_settings import BaseSettings
from typing import Optional, Literal


class Settings(BaseSettings):
    APP_NAME: str = "PromisePulse AI"
    APP_VERSION: str = "0.1.0"
    DATABASE_URL: str = "sqlite:///./promisepulse.db"

    # AI Provider: "mock" | "lmstudio" | "openai" | "bedrock"
    AI_PROVIDER: str = "mock"

    # LM Studio (OpenAI-compatible, local)
    LMSTUDIO_BASE_URL: str = "http://localhost:1234/v1"
    LMSTUDIO_MODEL: str = "local-model"

    # OpenAI
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_BASE_URL: str = "https://api.openai.com/v1"
    OPENAI_MODEL: str = "gpt-4o-mini"

    # AWS Bedrock
    AWS_REGION: str = "us-east-1"
    AWS_ACCESS_KEY_ID: Optional[str] = None
    AWS_SECRET_ACCESS_KEY: Optional[str] = None
    BEDROCK_MODEL_ID: str = "anthropic.claude-3-haiku-20240307-v1:0"

    # Legacy (kept for backward compat)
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
