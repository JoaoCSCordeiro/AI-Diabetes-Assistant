# Generated migration to add health_goals field
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('profiles', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='profile',
            name='health_goals',
            field=models.TextField(blank=True, help_text='Personal health goals and objectives', null=True),
        ),
    ]

