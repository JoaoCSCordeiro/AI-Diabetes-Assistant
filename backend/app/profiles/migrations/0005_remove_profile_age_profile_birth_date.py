# Generated migration to remove age field if it exists (no-op migration)
# The age field was never actually added to the database, and birth_date was added in 0003
from django.db import migrations


def remove_age_if_exists(apps, schema_editor):
    """Remove age field only if it exists in the database."""
    # SQLite used in tests doesn't support DROP COLUMN IF EXISTS / CASCADE.
    if schema_editor.connection.vendor == "sqlite":
        return

    db_table = 'profiles_profile'
    with schema_editor.connection.cursor() as cursor:
        # Use IF EXISTS to safely remove the column (PostgreSQL supports this)
        cursor.execute(f'ALTER TABLE "{db_table}" DROP COLUMN IF EXISTS "age" CASCADE')


def reverse_operations(apps, schema_editor):
    """Reverse: we don't need to reverse this."""
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('profiles', '0004_change_health_goals_to_category'),
    ]

    operations = [
        # Remove age field if it exists (using RunPython with IF EXISTS)
        # This is a no-op if age doesn't exist, which is fine
        migrations.RunPython(remove_age_if_exists, reverse_operations),
    ]
