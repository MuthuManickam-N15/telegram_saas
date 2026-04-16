from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    # Telegram
    TELEGRAM_BOT_TOKEN: str
    TELEGRAM_WEBHOOK_SECRET: str = "my-webhook-secret"

    # Supabase
    SUPABASE_URL: str
    SUPABASE_KEY: str

    # App
    APP_URL: str = "http://localhost:8000"
    ADMIN_SECRET_KEY: str = "changeme-in-production"

    class Config:
        env_file = ".env"

@lru_cache()
def get_settings():
    return Settings()

settings = get_settings()
