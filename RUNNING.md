# Como correr a aplicação (Health Literacy Assistant)

Este ficheiro descreve, em passos simples, como levantar e verificar a aplicação localmente.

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
2. Teste o endpoint de saúde (backend):

```bash
curl -v http://localhost:8000/health
# deve devolver: {"status":"ok"}
```

3. Teste o endpoint `/chat` (se tiver `OPENAI_API_KEY` configurado):

```bash
curl -s -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"Olá, o que é literacia em saúde?"}' | jq
```


## Opção B — Desenvolver localmente sem Docker

### Backend (localmente)

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cd backend
uvicorn app.main:app --reload --port 8000
```

Teste os mesmos endpoints com `curl` como acima.

### Frontend (dev server)

```bash
cd frontend
npm install
npm run dev
```

O dev server fica tipicamente em `http://localhost:5173`.


