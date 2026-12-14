from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env", extra="ignore")

    PROJECT_NAME: str = "HireMe API"
    ENVIRONMENT: str = "development"
    API_V1_STR: str = "/api/v1"

    # --- Supabase (PostgreSQL + Auth + Storage) -------------------------------
    # SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY switch the backend onto Supabase.
    # Leave them empty only for offline development and the test suite, which
    # then use the local JSON store in backend/data_store.
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    # Server-side only. Never expose this key to the browser.
    SUPABASE_SERVICE_ROLE_KEY: str = ""
    # Optional: legacy HS256 JWT secret (Project Settings -> API -> JWT secret).
    # When set, access tokens are verified locally; otherwise they are verified
    # against Supabase Auth (/auth/v1/user) and cached briefly.
    SUPABASE_JWT_SECRET: str = ""
    SUPABASE_RESUME_BUCKET: str = "resumes"
    SUPABASE_TIMEOUT_S: float = 15.0

    # --- Local (offline) mode auth -------------------------------------------
    SECRET_KEY: str = "local-dev-only-secret-change-me"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    # --- AI providers ---------------------------------------------------------
    OPENAI_API_KEY: str = ""
    OPENAI_BASE_URL: str = "https://api.openai.com/v1"
    GEMINI_API_KEY: str = ""
    DEFAULT_AI_MODEL: str = "gemini-1.5-flash"
    MODEL_NAME: str = "gpt-6-astra"
    FALLBACK_MODELS: str = "gpt-5.6-luna,deepseek-v4-flash,deepseek-v4.1-flash,qwen3.8-27b"
    ANTHROPIC_API_KEY: str = ""
    CLAUDE_MODEL: str = "claude-sonnet-4-20250514"
    BGE_MODEL_NAME: str = "BAAI/bge-small-en-v1.5"

    # --- Uploads / business rules --------------------------------------------
    RESUME_UPLOAD_DIR: str = "./uploads/resumes"
    MAX_UPLOAD_SIZE_MB: int = 10
    ELIGIBILITY_THRESHOLD: int = 65
    # Proctoring evidence (violation snapshots) is deleted this many days after the test (M9).
    PROCTORING_RETENTION_DAYS: int = 30
    # P2: spoken practice-interview answers are transcribed on this server (faster-whisper), then deleted.
    # base.en uses about 300 MB of RAM; small.en is more accurate and uses about 1 GB.
    WHISPER_MODEL: str = "base.en"
    WHISPER_COMPUTE_TYPE: str = "int8"
    MAX_ANSWER_AUDIO_MB: int = 15
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    # --- Account emails: one-time codes for sign-up and password reset ---------
    # With SMTP_HOST set, this API makes the 6-digit code and emails it (the email only ever holds
    # the code). Supabase Auth's own mailer is used only when SUPABASE_EMAIL_TEMPLATES_HAVE_CODE is on
    # (see below) or when there is no SMTP at all. Local mode needs SMTP.
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587  # 465 = implicit TLS; anything else uses STARTTLS when SMTP_STARTTLS is on
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM: str = ""
    SMTP_STARTTLS: bool = True
    EMAIL_CODE_EXPIRE_MINUTES: int = 10
    # Supabase's default "Confirm signup", "Magic Link" and "Reset Password" emails contain a LINK, not
    # a code. Turn this on only after those templates were edited to show {{ .Token }}: Supabase then
    # sends first and SMTP is the backup when it fails or hits its hourly email limit. Off (default):
    # SMTP sends every code, so people always get a code and never a link.
    SUPABASE_EMAIL_TEMPLATES_HAVE_CODE: bool = False
    # Automated test servers only (tests/e2e_server.py): return the code to the page. Ignored in production.
    EXPOSE_SIGNIN_CODES: bool = False

    @property
    def supabase_enabled(self) -> bool:
        return bool(self.SUPABASE_URL.strip() and self.SUPABASE_SERVICE_ROLE_KEY.strip())


settings = Settings()
