import os
import json
from typing import Any
from django.http import JsonResponse, HttpResponseServerError, HttpRequest, HttpResponse
from django.views.decorators.csrf import csrf_exempt
from pydantic import BaseModel

from ..service.Service import DefinitionService
from ..repository.Repository import DjangoDefinitionRepository
from ..infraestructure.gemini_adapter import GeminiChatAdapter



def get_definitions(request: HttpRequest) -> JsonResponse:
    repo = DjangoDefinitionRepository()
    service = DefinitionService(repo)
    defs = service.get_all_definitions()
    data = [{"term": d.term, "explanation": d.explanation} for d in defs]
    return JsonResponse(data, safe=False)


class ChatRequest(BaseModel):
    message: str


@csrf_exempt
def chat(request: HttpRequest) -> HttpResponse:
    if request.method != "POST":
        return HttpResponseServerError("Method not allowed")
    try:
        body: dict[str, Any] = json.loads(request.body.decode("utf-8")) if request.body else {}
        req = ChatRequest(**body)

        api_key = os.getenv("GEMINI_API_KEY")
        model_name = os.getenv("GEMINI_MODEL")
        if not api_key:
            return HttpResponseServerError("Missing GEMINI_API_KEY environment variable.")
        if not model_name:
            return HttpResponseServerError("Missing GEMINI_MODEL environment variable.")

        system_instruction =os.getenv("GEMINI_SYSTEM_PROMPT")
 
        thinking_budget_env = os.getenv("GEMINI_THINKING_BUDGET")
        thinking_budget = None
        if thinking_budget_env is not None and str(thinking_budget_env).strip() != "":
            try:
                thinking_budget = int(thinking_budget_env)
            except ValueError:
                thinking_budget = None

        fallback_model = os.getenv("GEMINI_FALLBACK_MODEL")
        adapter = GeminiChatAdapter(
            api_key=api_key,
            model_name=model_name,
            system_instruction=system_instruction,
            thinking_budget=thinking_budget,
            fallback_model=fallback_model,
        )
        reply_text = adapter.send_message(req.message)
        return JsonResponse({"reply": reply_text})
    except Exception as e:
        return HttpResponseServerError(str(e))
