from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from datetime import datetime
from dataclasses import asdict

from ..service.ReportService import ReportService
from ..service.IReportService import IReportService
from ..service.DataAggregationService import DataAggregationService
from ..service.EmailReportService import EmailReportService

from ..repository.Repository import ReportRepository
from ..mapper.Mapper import ReportMapper

# Import External Services and Repositories
from bloodsugar.service.Service import BloodSugarService
from bloodsugar.repository.Repository import BloodSugarRepository
from insulin.service.Service import InsulinService
from insulin.repository.Repository import InsulinRepository
from gamification.service.Service import GamificationService
from gamification.repository.Repository import GamificationRepository


def get_report_service() -> IReportService:
    repo = ReportRepository()

    bs_repo = BloodSugarRepository()
    bs_service = BloodSugarService(bs_repo)

    ins_repo = InsulinRepository()
    ins_service = InsulinService(ins_repo)

    gam_repo = GamificationRepository()
    gam_service = GamificationService(gam_repo)

    agg_service = DataAggregationService(
        bs_service,
        ins_service,
        gam_service,
    )
    return ReportService(repo, agg_service)


def get_email_service() -> EmailReportService:
    return EmailReportService(ReportRepository())


class ReportListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        service = get_report_service()
        reports = service.get_user_reports(request.user.id)
        data = [asdict(ReportMapper.to_dto(r)) for r in reports]
        return Response(data, status=status.HTTP_200_OK)

    def post(self, request):
        # Payload: { "type": "WEEKLY" | "MONTHLY", "date": "YYYY-MM-DD" (start date) }
        period_type = request.data.get("type")
        start_date_str = request.data.get("date")

        if not period_type:
            return Response(
                {"error": "Type (WEEKLY/MONTHLY) is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not start_date_str:
            return Response(
                {"error": "Date (YYYY-MM-DD) is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            start_date = datetime.strptime(start_date_str, "%Y-%m-%d").date()
        except ValueError:
            return Response(
                {"error": "Invalid date format, use YYYY-MM-DD"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        service = get_report_service()
        try:
            # End date is calculated by service
            report = service.generate_report(
                user_id=request.user.id, period_type=period_type, start_date=start_date
            )
            data = asdict(ReportMapper.to_dto(report))
            return Response(data, status=status.HTTP_201_CREATED)
        except ValueError as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ReportDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        service = get_report_service()
        try:
            report = service.get_report_detail(pk, request.user.id)
            if not report:
                return Response(
                    {"error": "Report not found"}, status=status.HTTP_404_NOT_FOUND
                )

            data = asdict(ReportMapper.to_dto(report))
            return Response(data, status=status.HTTP_200_OK)
        except PermissionError:
            return Response({"error": "Unauthorized"}, status=status.HTTP_403_FORBIDDEN)

    def delete(self, request, pk):
        service = get_report_service()
        try:
            service.delete_report(pk, request.user.id)
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ValueError:
            return Response(
                {"error": "Report not found"}, status=status.HTTP_404_NOT_FOUND
            )
        except PermissionError:
            return Response({"error": "Unauthorized"}, status=status.HTTP_403_FORBIDDEN)


class ReportEmailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        # Check ownership first
        reports_service = get_report_service()
        try:
            report = reports_service.get_report_detail(pk, request.user.id)
            if not report:
                return Response(
                    {"error": "Report not found"}, status=status.HTTP_404_NOT_FOUND
                )
        except PermissionError:
            return Response({"error": "Unauthorized"}, status=status.HTTP_403_FORBIDDEN)

        email_service = get_email_service()
        destination_email = request.data.get("email")

        success = email_service.send_report_email(
            pk, request.user.email, destination_email
        )
        if success:
            return Response({"message": "Email sent"}, status=status.HTTP_200_OK)
        else:
            return Response(
                {"error": "Failed to send email"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
