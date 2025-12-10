#!/bin/sh
set -e

echo "Running migrations..."
# Try to run migrations with --fake-initial first (for existing tables)
# This will mark initial migrations as applied if tables already exist
# If that fails, run normal migrate
python app/Main.py migrate --fake-initial --noinput || python app/Main.py migrate --noinput

echo "Starting server..."
exec python app/Main.py runserver 0.0.0.0:8000

