from typing import Any

import requests

from app.config import settings


class OpenRouterClient:
    def __init__(self) -> None:
        self.base_url = settings.openrouter_base_url.rstrip("/")
        self.api_key = self._normalize_api_key(settings.openrouter_api_key)
        self.model = settings.openrouter_model

    @staticmethod
    def _normalize_api_key(raw_key: str | None) -> str:
        """Normalize common key formatting mistakes from .env values."""
        if not raw_key:
            return ""

        key = raw_key.strip().strip('"').strip("'")
        if key.lower().startswith("bearer "):
            key = key[7:].strip()

        # Common typo: accidental leading '-' before the OpenRouter key prefix.
        if key.startswith("-or-v1-"):
            key = key[1:]
        if key.startswith("-sk-or-v1-"):
            key = key[1:]
        return key

    def _headers(self) -> dict[str, str]:
        headers = {
            "Content-Type": "application/json",
            "HTTP-Referer": settings.app_url,
            "X-Title": settings.app_name,
        }
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        return headers

    def chat(self, system_prompt: str, user_prompt: str, temperature: float = 0.3) -> dict[str, Any]:
        if not self.api_key:
            return {
                "content": "OpenRouter key missing. Running in offline guidance mode.",
                "model": "offline",
            }

        payload = {
            "model": self.model,
            "temperature": temperature,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
        response = requests.post(
            f"{self.base_url}/chat/completions",
            json=payload,
            headers=self._headers(),
            timeout=45,
        )
        if response.status_code == 401:
            raise RuntimeError(
                "OpenRouter authentication failed (401). Verify OPENROUTER_API_KEY in .env. "
                "Expected format usually starts with 'sk-or-v1-' or 'or-v1-' and should not include extra spaces or a 'Bearer ' prefix."
            )
        response.raise_for_status()
        data = response.json()
        content = data["choices"][0]["message"]["content"]
        return {"content": content, "model": data.get("model", self.model)}
