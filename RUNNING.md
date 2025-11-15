# Como correr a aplicação (Health Literacy Assistant)

Este guia explica como levantar o backend **Django** e o frontend **React**, localmente ou via Docker Compose.

## Requisitos

- Docker & Docker Compose (Docker Desktop no macOS)
- Node.js (recomendo LTS 20) e npm — usado para o frontend
- Python 3.11+
- Gemini_API_KEY

Nota: O chatbot funciona sem chaves (respostas locais). Para usar a API Gemini (recomendado pelo desempenho e qualidade), defina a variável de ambiente `GEMINI_API_KEY`.



### Usar o Gemini 

1. Crie o ficheiro `backend/.env` e preencha:

```bash
GEMINI_API_KEY=coloque_aqui_a_sua_chave
```

Na raiz do projeto, execute:

```bash
docker compose up --build
```

