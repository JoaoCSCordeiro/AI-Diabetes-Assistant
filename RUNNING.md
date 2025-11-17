# Como correr a aplicação (Health Literacy Assistant)

Este guia explica como levantar o backend **Django** e o frontend **React**, localmente ou via Docker Compose.

## Requisitos

- Docker & Docker Compose (Docker Desktop no macOS)
- Node.js (recomendo LTS 20) e npm — usado para o frontend
- Python 3.11+
- Gemini API key

Nota: O chatbot requer configuração do Gemini; não há fallback local.



### Configurar o Gemini

1. Crie/edite o ficheiro `backend/.env` e preencha as variáveis obrigatórias:

```bash
GEMINI_API_KEY=coloque_aqui_a_sua_chave
GEMINI_MODEL=gemini-1.5-pro-002


Na raiz do projeto, execute:

```bash
docker compose up --build
```

