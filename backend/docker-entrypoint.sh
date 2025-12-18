#!/bin/bash
set -e

# Ensure we're in the right directory
cd /app

# Set Python path to include the app directory so imports work correctly
# This ensures Django can find all modules (core, users, profiles, etc.)
export PYTHONPATH=/app/app:${PYTHONPATH:-}

echo "Checking for missing migrations..."

# Create migrations directory for users app if it doesn't exist
# The users app has a custom User model (AUTH_USER_MODEL) but may not have migrations
# This is critical because admin and other apps depend on the users_user table
if [ ! -d "app/users/migrations" ]; then
    echo "Creating migrations directory for users app..."
    mkdir -p app/users/migrations
    touch app/users/migrations/init.py
fi

# Generate migrations for users app if needed
# This must happen before running migrate, otherwise admin migrations will fail
# because they try to create foreign keys to users_user table that doesn't exist
echo "Generating migrations for users app (if needed)..."
python app/Main.py makemigrations users --noinput || echo "Note: Users migrations check completed"

# Create migrations directory for insulin app if it doesn't exist
if [ ! -d "app/insulin/migrations" ]; then
    echo "Creating migrations directory for insulin app..."
    mkdir -p app/insulin/migrations
    touch app/insulin/migrations/_init_.py
fi

# Generate migrations for insulin app - always run to catch any model changes
# Django will only create migrations if there are actual changes
echo "Generating migrations for insulin app (if needed)..."
python app/Main.py makemigrations insulin --noinput || echo "Note: Insulin migrations check completed"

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
    # Pass all arguments to Main.py (e.g., from CMD or docker run)
    exec python app/Main.py "$@"
fi