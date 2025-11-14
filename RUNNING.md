# Como correr a aplicação (Health Literacy Assistant)

Este guia explica como levantar o backend **Django** (substituindo o antigo FastAPI) e o frontend React, localmente ou via Docker Compose.

## Requisitos

- Docker & Docker Compose (Docker Desktop no macOS)
- Node.js (recomendo LTS 20) e npm — usado para o frontend
- Python 3.11+ 
- Uma chave OpenAI 



### Levantar tudo com Docker Compose

1. Na raiz do projeto, execute:

```bash
docker compose up --build
```
