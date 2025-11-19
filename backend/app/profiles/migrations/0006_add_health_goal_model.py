# Generated migration to add HealthGoal model and remove old fields from Profile
from django.db import migrations, models
import django.db.models.deletion


def migrate_health_goals_to_new_model(apps, schema_editor):
    """Migrate existing health_goal_category and health_goals_other to HealthGoal model."""
    Profile = apps.get_model('profiles', 'Profile')
    HealthGoal = apps.get_model('profiles', 'HealthGoal')
    
    for profile in Profile.objects.filter(health_goal_category__isnull=False):
        HealthGoal.objects.create(
            profile=profile,
            category=profile.health_goal_category,
            other_text=profile.health_goals_other if profile.health_goal_category == 'other' else None
        )


def reverse_migrate_health_goals(apps, schema_editor):
    """Reverse migration: move first health goal back to Profile fields."""
    Profile = apps.get_model('profiles', 'Profile')
    HealthGoal = apps.get_model('profiles', 'HealthGoal')
    
    for profile in Profile.objects.all():
        first_goal = HealthGoal.objects.filter(profile=profile).first()
        if first_goal:
            profile.health_goal_category = first_goal.category
            profile.health_goals_other = first_goal.other_text if first_goal.category == 'other' else None
            profile.save(update_fields=['health_goal_category', 'health_goals_other'])


class Migration(migrations.Migration):

    dependencies = [
        ('profiles', '0005_remove_profile_age_profile_birth_date'),
    ]

    operations = [
        # Create HealthGoal model
        migrations.CreateModel(
            name='HealthGoal',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('category', models.CharField(choices=[('blood_sugar_control', 'Blood Sugar Control'), ('weight_management', 'Weight Management'), ('medication_adherence', 'Medication Adherence'), ('lifestyle_improvement', 'Lifestyle Improvement'), ('other', 'Other')], help_text='Category of health goal', max_length=30)),
                ('other_text', models.TextField(blank=True, help_text="Custom health goal description (only used when category is 'other')", null=True)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('profile', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='health_goals', to='profiles.profile')),
            ],
            options={
                'verbose_name': 'Health Goal',
                'verbose_name_plural': 'Health Goals',
                'ordering': ['-created_at'],
            },
        ),
        # Migrate existing data
        migrations.RunPython(migrate_health_goals_to_new_model, reverse_migrate_health_goals),
        # Remove old fields from Profile
        migrations.RemoveField(
            model_name='profile',
            name='health_goal_category',
        ),
        migrations.RemoveField(
            model_name='profile',
            name='health_goals_other',
        ),
    ]

