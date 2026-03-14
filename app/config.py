from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Hyperlocal Finance Wealth Studio"
    app_env: str = "dev"
    app_host: str = "127.0.0.1"
    app_port: int = 8000

    openrouter_api_key: str = ""
    openrouter_model: str = "nvidia/nemotron-nano-12b-v2-vl:free"
    openrouter_base_url: str = "https://openrouter.ai/api/v1"
    app_url: str = "http://localhost:8000"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")


settings = Settings()
