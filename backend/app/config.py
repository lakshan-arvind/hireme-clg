from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env", extra="ignore")

    PROJECT_NAME: str = "HireMe AI Platform API"
    ENVIRONMENT: str = "development"
    MONGODB_FALLBACK_LOCAL: bool = True
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = "super-secret-key-hireme-2026"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 30
    MONGODB_URL: str = "mongodb://localhost:27017"
    DATABASE_NAME: str = "hireme_db"
    OPENAI_API_KEY: str = ""
    OPENAI_BASE_URL: str = "https://api.openai.com/v1"
    GEMINI_API_KEY: str = ""
    DEFAULT_AI_MODEL: str = "gemini-1.5-flash"
    MODEL_NAME: str = "gpt-6-astra"
    FALLBACK_MODELS: str = "gpt-5.6-luna,deepseek-v4-flash,deepseek-v4.1-flash,qwen3.8-27b"
    ANTHROPIC_API_KEY: str = ""
    CLAUDE_MODEL: str = "claude-sonnet-4-20250514"
    BGE_MODEL_NAME: str = "BAAI/bge-small-en-v1.5"
    RESUME_UPLOAD_DIR: str = "./uploads/resumes"
    MAX_UPLOAD_SIZE_MB: int = 10
    ELIGIBILITY_THRESHOLD: int = 65
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:3001,http://127.0.0.1:3001,http://localhost:5173,http://127.0.0.1:5173"


settings = Settings()
