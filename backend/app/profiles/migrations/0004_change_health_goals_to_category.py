# Generated migration to change health_goals from text field to category-based system
from django.db import migrations, models


def migrate_health_goals_data(apps, schema_editor):
    """Migrate existing health_goals text to health_goals_other with category 'other'."""
    Profile = apps.get_model('profiles', 'Profile')
    # Use values() to only fetch the fields we need, avoiding issues with missing fields
    profiles = Profile.objects.filter(health_goals__isnull=False).exclude(health_goals='').values('id', 'health_goals')
    for profile_data in profiles:
        # Update using update() to avoid loading the full model instance
        Profile.objects.filter(id=profile_data['id']).update(
            health_goal_category='other',
            health_goals_other=profile_data['health_goals']
        )


def reverse_migrate_health_goals_data(apps, schema_editor):
    """Reverse migration: move health_goals_other back to health_goals."""
    Profile = apps.get_model('profiles', 'Profile')
    # Use values() to only fetch the fields we need
    profiles = Profile.objects.filter(health_goal_category='other', health_goals_other__isnull=False).values('id', 'health_goals_other')
    for profile_data in profiles:
        # Update using update() to avoid loading the full model instance
        Profile.objects.filter(id=profile_data['id']).update(
            health_goals=profile_data['health_goals_other']
        )


class Migration(migrations.Migration):

    dependencies = [
        ('profiles', '0003_add_profile_fields'),
    ]

    operations = [
        # Add new fields first
        migrations.AddField(
            model_name='profile',
            name='health_goal_category',
            field=models.CharField(
                blank=True,
                choices=[
                    ('blood_sugar_control', 'Blood Sugar Control'),
                    ('weight_management', 'Weight Management'),
                    ('medication_adherence', 'Medication Adherence'),
                    ('lifestyle_improvement', 'Lifestyle Improvement'),
                    ('other', 'Other'),
                ],
                help_text="Category of health goal",
                max_length=30,
                null=True
            ),
        ),
        migrations.AddField(
            model_name='profile',
            name='health_goals_other',
            field=models.TextField(
                blank=True,
                help_text="Custom health goal description (only used when category is 'other')",
                null=True
            ),
        ),
        # Migrate existing data
        migrations.RunPython(migrate_health_goals_data, reverse_migrate_health_goals_data),
        # Remove old health_goals field
        migrations.RemoveField(
            model_name='profile',
            name='health_goals',
        ),
    ]

