#!/bin/bash
set -e

# Ensure we're in the right directory
cd /app

# Set Python path to include the app directory so imports work correctly
# This ensures Django can find all modules
export PYTHONPATH=/app/app:${PYTHONPATH:-}

echo "Checking for missing migrations..."

# Generate migrations for all apps
# Running without specifying apps checks all installed apps automatically
# Django will only create migrations if there are actual model changes
echo "Generating migrations for all apps (if needed)..."
python app/Main.py makemigrations --noinput || echo "Note: Migrations check completed"

echo "Running migrations..."

# Run migrations for all apps
# Django will automatically handle dependencies between apps
# The --fake-initial flag marks initial migrations as applied if tables already exist
# This is useful when the database already has some tables but migrations haven't been recorded
echo "Applying migrations (with --fake-initial fallback)..."
if ! python app/Main.py migrate --fake-initial --noinput 2>/dev/null; then
    echo "Fake-initial failed or not applicable, running normal migrate..."
    python app/Main.py migrate --noinput
fi


echo "Starting server..."
# Execute the command passed as arguments, or default to runserver
# CMD arguments are passed to ENTRYPOINT, so $@ will contain them
if [ $# -eq 0 ]; then
    # No arguments, use default runserver
    exec python app/Main.py runserver 0.0.0.0:8000
else
    # Pass all arguments to Main.py
    exec python app/Main.py "$@"
fi