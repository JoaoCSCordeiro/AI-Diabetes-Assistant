FROM python:3.11-slim
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY Requirements.txt ./
RUN pip install --no-cache-dir -r Requirements.txt

# Copy project source
COPY ./app ./app

EXPOSE 8000
# Apply built-in migrations first (one app per command), then sync apps without migrations, then start server
#
# Corrected startup CMD (single-line to avoid shell parse issues)
CMD ["/bin/sh", "-c", "python app/Main.py migrate contenttypes && python app/Main.py migrate auth && python app/Main.py migrate sessions && python app/Main.py migrate --run-syncdb && python app/Main.py migrate admin && python app/Main.py runserver 0.0.0.0:8000"]
