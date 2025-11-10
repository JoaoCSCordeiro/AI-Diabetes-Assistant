import os
import json
from django.http import JsonResponse, HttpResponseServerError
from django.views.decorators.csrf import csrf_exempt
from pydantic import BaseModel
import openai

from ..service.Service import DefinitionService
from ..repository.Repository import DjangoDefinitionRepository

# Load OpenAI key from env if present
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if OPENAI_API_KEY:
    try:
        # For openai>=1.x, the modern usage is via client = OpenAI(). Here we keep backward compatibility.
        openai.api_key = OPENAI_API_KEY
    except Exception:
        pass


def health(request):
    return JsonResponse({"status": "ok"})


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
    if not openai.api_key:
        return HttpResponseServerError('OpenAI API key not configured')
    try:
        body = json.loads(request.body.decode('utf-8')) if request.body else {}
        req = ChatRequest(**body)
    # Basic Chat completion call
        resp = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": req.message}],
            max_tokens=300,
        )
        content = resp["choices"][0]["message"]["content"]
        return JsonResponse({"reply": content})
    except Exception as e:
        return HttpResponseServerError(str(e))
