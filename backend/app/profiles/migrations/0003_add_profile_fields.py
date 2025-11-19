# Generated migration to add new profile fields
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('profiles', '0002_add_health_goals'),
    ]

    operations = [
        migrations.AddField(
            model_name='profile',
            name='birth_date',
            field=models.DateField(blank=True, help_text='Date of birth', null=True),
        ),
        migrations.AddField(
            model_name='profile',
            name='gender',
            field=models.CharField(blank=True, choices=[('male', 'Male'), ('female', 'Female'), ('other', 'Other'), ('prefer_not_to_say', 'Prefer not to say')], help_text='Gender', max_length=20, null=True),
        ),
        migrations.AddField(
            model_name='profile',
            name='weight_kg',
            field=models.DecimalField(blank=True, decimal_places=2, help_text='Weight in kilograms', max_digits=5, null=True),
        ),
        migrations.AddField(
            model_name='profile',
            name='height_cm',
            field=models.DecimalField(blank=True, decimal_places=2, help_text='Height in centimeters', max_digits=5, null=True),
        ),
        migrations.AddField(
            model_name='profile',
            name='date_of_diagnosis',
            field=models.DateField(blank=True, help_text='Date when diabetes was diagnosed', null=True),
        ),
        migrations.AddField(
            model_name='profile',
            name='activity_level',
            field=models.CharField(blank=True, choices=[('sedentary', 'Sedentary (little or no exercise)'), ('light', 'Light (exercise 1-3 days/week)'), ('moderate', 'Moderate (exercise 3-5 days/week)'), ('active', 'Active (exercise 6-7 days/week)'), ('very_active', 'Very Active (hard exercise daily)')], help_text='Physical activity level', max_length=20, null=True),
        ),
        migrations.AddField(
            model_name='profile',
            name='other_medications',
            field=models.TextField(blank=True, help_text='Other medications besides insulin', null=True),
        ),
        migrations.AddField(
            model_name='profile',
            name='other_health_conditions',
            field=models.TextField(blank=True, help_text='Other health conditions or comorbidities', null=True),
        ),
    ]

