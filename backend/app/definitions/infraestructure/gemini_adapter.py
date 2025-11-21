from __future__ import annotations

from typing import Any, Optional
import os
import time
import random
import logging
import google.api_core.exceptions as gexc 
from google import genai
from google.genai import types


 






class GeminiChatAdapter:
    def __init__(
        self,
        api_key: str,
        model_name: str,
        system_instruction: Optional[str] = None,
        *,
        temperature: float = 0.35,
        max_output_tokens: int = 800,
        thinking_budget: Optional[int] = None,
        fallback_model: Optional[str] = None,
        max_attempts: int = 4,
        enable_jitter: bool = True,
    ) -> None:
        if not api_key:
            raise ValueError("api_key is required")
        if not model_name:
            raise ValueError("model_name is required")
        if max_attempts <= 0:
            raise ValueError("max_attempts must be > 0")

        self._client = genai.Client(api_key=api_key)
        self._model = model_name
        self._fallback_model = fallback_model
        self._max_attempts = max_attempts
        self._enable_jitter = enable_jitter

        effective_thinking_budget = 0 if thinking_budget is None else max(0, thinking_budget)
        thinking_cfg = types.ThinkingConfig(thinking_budget=effective_thinking_budget)
        self._base_config = types.GenerateContentConfig(
            system_instruction=system_instruction,
            temperature=temperature,
            max_output_tokens=max_output_tokens,
            thinking_config=thinking_cfg,
        )
    def _generate(self, model: str, message: str) -> types.GenerateContentResponse:
        return self._client.models.generate_content(
            model=model,
            contents=[types.Content(role="user", parts=[types.Part.from_text(text=message)])],
            config=self._base_config,
        )

    
    def send_message(self, message: str) -> str:
        if not (message and message.strip()):
            return "Please provide a question for the assistant."

        models_to_try = [self._model]
        if self._fallback_model:
            models_to_try.append(self._fallback_model)

        last_error: Optional[str] = None

        for model in models_to_try:
            for attempt in range(self._max_attempts):
                try:
                    resp = self._generate(model, message)
                except gexc.ServiceUnavailable as exc:
                    last_error = (
                        "The Gemini service is temporarily unavailable. Please try again shortly."
                    )
                    last_error = f"Failed to contact Gemini service: {exc}"
                else:
                    if hasattr(resp, "text") and resp.text:
                        return resp.text.strip()
                if attempt < self._max_attempts - 1:
                    base_sleep = 2 ** attempt * 0.5
                    if self._enable_jitter:
                        base_sleep += random.uniform(0, 0.4)
                    time.sleep(base_sleep)
            

        if last_error:
            return last_error

        return "Sorry, I couldn't produce a response right now. Please try again."
