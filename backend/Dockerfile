FROM python:3.14-slim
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
# Generate app migrations (for dev) and apply DB migrations before starting server

CMD ["/bin/sh", "-c", "python app/Main.py makemigrations users profiles gamification bloodsugar insulin reminders reports friends --noinput && python app/Main.py migrate --noinput && python app/Main.py runserver 0.0.0.0:8000"]

