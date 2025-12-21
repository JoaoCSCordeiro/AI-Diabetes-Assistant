from django.conf import settings
from django.core.mail import send_mail
from ..model.Model import Report
from ..service.IReportRepository import IReportRepository


class EmailReportService:
    def __init__(self, repository: IReportRepository):
        self.repository = repository

    def send_report_email(
        self, report_id: int, user_email: str, destination_email: str = None
    ) -> bool:
        report = self.repository.get_by_id(report_id)
        if not report:
            return False

        target_email = destination_email if destination_email else user_email

        subject = f"Relatório de saúde: {report.period_type.capitalize()} - {report.start_date} até {report.end_date}"

        # Build the message body
        summary = report.summary_data

        message = f"""
        Relatório de saúde partilhado por {user_email}
        
        Período: {report.start_date} até {report.end_date} ({report.period_type})
        
        Resumo:
        - Média de Glucose: {summary.avg_glucose} mg/dL
        - Total de Injeções de Insulina: {summary.total_injections}
        - Módulos de Gamificação Completados: {summary.definitions_learned}
        
        Histórico de Glucose:
        """

        for entry in summary.glucose_history:
            # Entry is a dictionary, so we access keys using brackets
            timestamp = entry.get("timestamp", "N/A")
            value = entry.get("value", "N/A")
            message += f"- {timestamp}: {value} mg/dL\n"

        message += "\nAtenciosamente,\nEquipa de Saúde"

        try:
            send_mail(
                subject,
                message,
                settings.EMAIL_HOST_USER,
                [target_email],
                fail_silently=False,
            )
            return True
        except Exception as e:
            print(f"Error sending email: {e}")
            return False
