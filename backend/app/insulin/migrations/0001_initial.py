from django.db import migrations, models
from django.conf import settings
import django.utils.timezone
import django.core.validators


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="InsulinLog",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
                    ),
                ),
                (
                    "insulin_type",
                    models.CharField(
                        choices=[
                            ("rapid_acting", "Rapid Acting (e.g., Humalog, Novolog)"),
                            ("short_acting", "Short Acting (e.g., Regular)"),
                            ("intermediate_acting", "Intermediate Acting (e.g., NPH)"),
                            ("long_acting", "Long Acting (e.g., Lantus, Levemir)"),
                            ("ultra_long_acting", "Ultra Long Acting (e.g., Tresiba)"),
                            ("premixed", "Premixed"),
                            ("other", "Other"),
                        ],
                        help_text="Type of insulin administered",
                        max_length=30,
                    ),
                ),
                (
                    "dosage",
                    models.DecimalField(
                        decimal_places=2,
                        help_text="Dosage in units",
                        max_digits=6,
                        validators=[
                            django.core.validators.MinValueValidator(0.1),
                            django.core.validators.MaxValueValidator(200.0),
                        ],
                    ),
                ),
                (
                    "timestamp",
                    models.DateTimeField(
                        default=django.utils.timezone.now,
                        help_text="Exact time of insulin administration",
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "user",
                    models.ForeignKey(
                        on_delete=models.deletion.CASCADE,
                        related_name="insulin_logs",
                        to=settings.AUTH_USER_MODEL,
                    ),
                ),
            ],
            options={
                "ordering": ["-timestamp"],
                "verbose_name": "Insulin Log",
                "verbose_name_plural": "Insulin Logs",
            },
        ),
    ]

