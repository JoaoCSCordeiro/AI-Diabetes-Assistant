from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from pydantic import BaseModel, ValidationError as PydanticValidationError
from django.core.exceptions import ValidationError as DjangoValidationError
from typing import Literal, Optional

from ..repository.Repository import InsulinRepository
from ..service.Service import InsulinService


class InsulinLogRequest(BaseModel):
    insulin_type: Literal[
        "rapid_acting",
        "short_acting",
        "intermediate_acting",
        "long_acting",
        "ultra_long_acting",
        "premixed",
        "other"
    ]
    dosage: float
    timestamp: Optional[str] = None
    insulin_type_other: Optional[str] = None


class InsulinLogUpdateRequest(BaseModel):
    insulin_type: Optional[Literal[
        "rapid_acting",
        "short_acting",
        "intermediate_acting",
        "long_acting",
        "ultra_long_acting",
        "premixed",
        "other"
    ]] = None
    dosage: Optional[float] = None
    timestamp: Optional[str] = None
    insulin_type_other: Optional[str] = None


class InsulinLogListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.repository = InsulinRepository()
        self.service = InsulinService(self.repository)

    def get(self, request):
        try:
            data = self.service.get_user_logs(request.user)
            return Response(data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": "An error occurred while retrieving insulin logs. Please try again later."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def post(self, request):
        try:
            # Validate request data
            log_data = InsulinLogRequest(**request.data)

            result = self.service.create_log(
                user=request.user,
                insulin_type=log_data.insulin_type,
                dosage=log_data.dosage,
                timestamp=log_data.timestamp,
                insulin_type_other=log_data.insulin_type_other,
            )

            return Response(
                {
                    "message": "Insulin injection logged successfully.",
                    "log": result["log"],
                    "awarded": result["awarded"]
                },
                status=status.HTTP_201_CREATED,
            )
        except PydanticValidationError as e:
            error_messages = []
            for error in e.errors():
                field = error.get('loc', ['unknown'])[0]
                msg = error.get('msg', 'Invalid value')
                error_messages.append(f"{field}: {msg}")
            return Response(
                {"error": "Validation failed. " + "; ".join(error_messages)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except DjangoValidationError as e:
            error_messages = e.messages if hasattr(e, 'messages') else [str(e)]
            return Response(
                {"error": "Validation failed. " + "; ".join(error_messages)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {"error": f"An error occurred while saving the insulin log: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class InsulinLogDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.repository = InsulinRepository()
        self.service = InsulinService(self.repository)

    def get(self, request, log_id):
        log_dict = self.service.get_log_by_id(log_id, request.user)
        if not log_dict:
            return Response(
                {"error": "Insulin log not found."},
                status=status.HTTP_404_NOT_FOUND
            )
        return Response(log_dict, status=status.HTTP_200_OK)

    def put(self, request, log_id):
        try:
            update_data = InsulinLogUpdateRequest(**request.data)

            log_dict = self.service.update_log(
                log_id=log_id,
                user=request.user,
                insulin_type=update_data.insulin_type,
                dosage=update_data.dosage,
                timestamp=update_data.timestamp,
                insulin_type_other=update_data.insulin_type_other,
            )

            if not log_dict:
                return Response(
                    {"error": "Insulin log not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            return Response(
                {
                    "message": "Insulin log updated successfully.",
                    "log": log_dict
                },
                status=status.HTTP_200_OK
            )
        except PydanticValidationError as e:
            error_messages = []
            for error in e.errors():
                field = error.get('loc', ['unknown'])[0]
                msg = error.get('msg', 'Invalid value')
                error_messages.append(f"{field}: {msg}")
            return Response(
                {"error": "Validation failed. " + "; ".join(error_messages)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except DjangoValidationError as e:
            error_messages = e.messages if hasattr(e, 'messages') else [str(e)]
            return Response(
                {"error": "Validation failed. " + "; ".join(error_messages)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {"error": f"An error occurred while updating the insulin log: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def delete(self, request, log_id):
        try:
            success = self.service.delete_log(log_id, request.user)
            if not success:
                return Response(
                    {"error": "Insulin log not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            return Response(
                {"message": "Insulin log deleted successfully."},
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response(
                {"error": f"An error occurred while deleting the insulin log: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )