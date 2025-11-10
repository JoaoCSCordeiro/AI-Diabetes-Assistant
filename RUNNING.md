# Como correr a aplicação (Health Literacy Assistant)

Este guia explica como levantar o backend **Django** (substituindo o antigo FastAPI) e o frontend React, localmente ou via Docker Compose.

## Requisitos

- Docker & Docker Compose (Docker Desktop no macOS)
- Node.js (recomendo LTS 20) e npm — usado para o frontend
- Python 3.11+ 
- Uma chave OpenAI 



## Opção A — Levantar tudo com Docker Compose

1. Na raiz do projeto, execute:

```bash
docker compose up --build
```
2. Teste o endpoint de saúde (backend Django):

```bash
curl -v http://localhost:8000/api/health
# deve devolver: {"status":"ok"}
```

3. Teste o endpoint `/chat` (se tiver `OPENAI_API_KEY` configurado):

```bash
curl -s -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Olá, o que é literacia em saúde?"}' | jq
```


## Opção B — Desenvolver localmente sem Docker

### Backend (localmente) — Django

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/Requirements.txt
cd backend/app
python manage.py migrate  # aplica migrações (nenhuma adicional neste MVP)
python manage.py runserver 0.0.0.0:8000
```

Teste os mesmos endpoints com `curl` como acima.

### Frontend (dev server) — React + Vite

```bash
cd frontend
npm install
npm run dev
```

O dev server fica tipicamente em `http://localhost:5173`.

### Notas

- O backend é agora 100% Django; qualquer referência anterior a FastAPI foi removida.
- Não existe rota para `/` (GET `http://localhost:8000/` devolve 404); use `/api/health`.
- As rotas expostas: `/api/health`, `/api/definitions`, `/api/chat`.
- Para produção, substituir `runserver` por `gunicorn core.wsgi:application` atrás de um reverse proxy.
- Defina `OPENAI_API_KEY` num `.env` ou variável de ambiente para ativar o endpoint `/api/chat`.


