from django.conf import settings
from django.core.mail import send_mail
from ..model.Model import Report
from ..service.IReportRepository import IReportRepository


class EmailReportService:
    def __init__(self, repository: IReportRepository):
        self.repository = repository

    def send_report_email(self, report_id: int, user_email: str) -> bool:
        report = self.repository.get_by_id(report_id)
        if not report:
            return False

        frontend_url = getattr(settings, "FRONTEND_URL", "http://localhost:5173")
        report_link = f"{frontend_url}/profile/reports/{report.id}"

        subject = f"Your {report.period_type.capitalize()} Health Report"
        message = f"""
        Hello,

        Your health report for {report.start_date} to {report.end_date} is ready.
        
        You can view it here: {report_link}

        Best regards,
        Health App Team
        """

        try:
            send_mail(
                subject,
                message,
                settings.EMAIL_HOST_USER,
                [user_email],
                fail_silently=False,
            )
            return True
        except Exception as e:
            print(f"Error sending email: {e}")
            return False
