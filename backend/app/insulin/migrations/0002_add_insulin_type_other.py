from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('insulin', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='insulinlog',
            name='insulin_type_other',
            field=models.CharField(
                blank=True,
                help_text="Custom insulin type description (only used when insulin_type is 'other')",
                max_length=200,
                null=True,
            ),
        ),
    ]

