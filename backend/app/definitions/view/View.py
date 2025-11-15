import os
import json
from django.http import JsonResponse, HttpResponseServerError
from django.views.decorators.csrf import csrf_exempt
from pydantic import BaseModel
import google.generativeai as genai

from ..service.Service import DefinitionService, DefinitionChatService
from ..repository.Repository import DjangoDefinitionRepository


def health(request):
    gemini_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    ai_mode = "gemini" if gemini_key else "local"
    return JsonResponse({
        "status": "ok",
        "ai": {
            "geminiConfigured": bool(gemini_key),
            "mode": ai_mode
        }
    })


def get_definitions(request):
    repo = DjangoDefinitionRepository()
    service = DefinitionService(repo)
    defs = service.get_all_definitions()
    # Serialize Django model instances
    data = [{"term": d.term, "explanation": d.explanation} for d in defs]
    return JsonResponse(data, safe=False)


class ChatRequest(BaseModel):
    message: str


@csrf_exempt
def chat(request):
    if request.method != 'POST':
        return HttpResponseServerError('Method not allowed')
    try:
        body = json.loads(request.body.decode('utf-8')) if request.body else {}
        req = ChatRequest(**body)
        # Prefer Gemini if configured, as requested by user
        api_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        if api_key:
            genai.configure(api_key=api_key)

            def _select_model():
                # 1) If GEMINI_MODEL is set, try it first (supports both short and full names)
                prefer = os.getenv("GEMINI_MODEL")
                if prefer:
                    try:
                        return genai.GenerativeModel(prefer)
                    except Exception:
                        # Try again with potential full prefix
                        try:
                            return genai.GenerativeModel(f"models/{prefer}")
                        except Exception:
                            pass

                # 2) Discover available models that support generateContent
                try:
                    discovered = list(genai.list_models())
                except Exception as e:
                    discovered = []

                candidates = []
                for m in discovered:
                    try:
                        methods = getattr(m, "supported_generation_methods", []) or []
                        name = getattr(m, "name", "")
                        if "generateContent" in methods and name:
                            candidates.append(name)
                    except Exception:
                        continue

                # Order by preference keywords
                pref_keywords = [
                    "1.5-flash", "1.5-pro", "1.0-pro", "gemini-pro"
                ]
                ordered = []
                for kw in pref_keywords:
                    ordered += [n for n in candidates if kw in n and n not in ordered]
                # append remaining
                ordered += [n for n in candidates if n not in ordered]

                # Try discovered names as-is, then without the "models/" prefix if present
                for name in ordered:
                    try:
                        return genai.GenerativeModel(name)
                    except Exception:
                        if name.startswith("models/"):
                            try:
                                return genai.GenerativeModel(name.split("/", 1)[1])
                            except Exception:
                                pass

                # 3) Final static fallbacks
                static_fallbacks = [
                    "gemini-1.5-flash-001",
                    "gemini-1.5-pro-001",
                    "gemini-pro",
                ]
                for name in static_fallbacks:
                    try:
                        return genai.GenerativeModel(name)
                    except Exception:
                        continue

                raise RuntimeError("No supported Gemini model available for generateContent.")

            model = _select_model()
            prompt = (
                "You are a Diabetes Literacy Assistant. Provide a concise, plain-language answer.\n"
                "Include: Definition; Why it matters; Safety considerations; Related (2–4 items).\n"
                "Then append this verbatim: 'Disclaimer: This information is for education only and not a substitute for professional medical advice. Always follow your clinician’s guidance for your personal care. Sources: ADA Standards of Care 2025, NHS, WHO.'\n"
                "Finally add: 'Would you like me to clarify or share related information?'\n"
                "Reply in the same language as the user's question. Keep it under 180 words.\n\n"
                f"User question: {req.message}"
            )
            try:
                resp = model.generate_content(
                    prompt,
                    generation_config={
                        "max_output_tokens": 300,
                        "temperature": 0.35,
                    },
                )
                # Safely extract text; avoid direct resp.text which may raise if blocked
                content = None
                try:
                    content = getattr(resp, "text", None)
                except Exception:
                    content = None

                if not content and getattr(resp, "candidates", None):
                    for c in resp.candidates:
                        parts = getattr(getattr(c, "content", None), "parts", []) or []
                        assembled = ""
                        for p in parts:
                            t = getattr(p, "text", None)
                            if t:
                                assembled += t
                        if assembled.strip():
                            content = assembled
                            break

                if content and content.strip():
                    return JsonResponse({"reply": content})
            except Exception:
                # Fall back to local responder below
                pass
    # Fallback to deterministic local responder if no key is configured or Gemini failed/blocked
        responder = DefinitionChatService()
        reply = responder.respond(req.message)
        return JsonResponse({"reply": reply})
    except Exception as e:
        return HttpResponseServerError(str(e))
