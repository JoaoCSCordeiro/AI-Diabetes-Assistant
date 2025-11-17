from __future__ import annotations

from typing import Any, Optional
import os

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
    ) -> None:
        if not api_key:
            raise ValueError("api_key is required")
        if not model_name:
            raise ValueError("model_name is required")

        self._client = genai.Client(api_key=api_key)
        self._model = model_name

        # Explicitly disable thinking unless user requests a budget
        effective_thinking_budget = 0 if thinking_budget is None else thinking_budget
        thinking_cfg = types.ThinkingConfig(thinking_budget=effective_thinking_budget)

        self._base_config = types.GenerateContentConfig(
            system_instruction=system_instruction or "",
            temperature=temperature,
            max_output_tokens=max_output_tokens,
            thinking_config=thinking_cfg,
        )

    def send_message(
        self,
        message: str,
        *,
        history: Optional[list[dict[str, Any]]] = None,
    ) -> str:
        if not (message and message.strip()):
            return "Please provide a question for the assistant."

        # Create a fresh chat and send the message
        chat = self._client.chats.create(model=self._model, config=self._base_config)

        # Optionally seed history (role: 'user'/'model', parts: [text]) if provided
        if history:
            for turn in history:
                role = turn.get("role", "user")
                content = turn.get("content") or turn.get("message") or ""
                if content:
                    chat.send_message(types.Content(role=role, parts=[types.Part.from_text(content)]))

        resp = chat.send_message(message)

        if os.getenv("GEMINI_DEBUG"):
            try:
                print("[GeminiChatAdapter] Raw response:", resp)
                print("[GeminiChatAdapter] Attributes:", dir(resp))
            except Exception:
                pass

        # Primary: use the helper text aggregation if available
        text: Optional[str] = getattr(resp, "text", None)
        if text and text.strip():
            return text

        # Secondary: attempt to aggregate from candidates/parts
        candidates = getattr(resp, "candidates", None)
        if candidates:
            for cand in candidates:
                content = getattr(cand, "content", None)
                if not content:
                    continue
                parts = getattr(content, "parts", None) or []
                collected: list[str] = []
                for p in parts:
                    # parts can be typed; try common attributes
                    pt = getattr(p, "text", None)
                    if isinstance(pt, str) and pt.strip():
                        collected.append(pt)
                        continue
                    # Some SDK versions expose .as_str() or conversion
                    try:
                        s = str(p)
                        if s and s.strip() and s != "None":
                            collected.append(s)
                    except Exception:
                        pass
                if collected:
                    return "\n".join(collected).strip()

        # Last resort
        return "Sorry, I couldn't produce a response right now. Please try again."
