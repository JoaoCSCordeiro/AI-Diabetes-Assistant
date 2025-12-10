from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from pydantic import BaseModel, ValidationError, validator
from typing import Literal, Optional
from datetime import datetime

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

    @validator("dosage")
    def dosage_must_be_in_range(cls, v):
        if not 0.1 <= v <= 200.0:
            raise ValueError("Dosage must be between 0.1 and 200.0 units")
        return v

    @validator("timestamp")
    def validate_timestamp(cls, v):
        if v is None:
            return None
        try:
            # Try parsing ISO format
            datetime.fromisoformat(v.replace('Z', '+00:00'))
            return v
        except (ValueError, AttributeError):
            try:
                # Try parsing other common formats
                datetime.strptime(v, '%Y-%m-%d %H:%M:%S')
                return v
            except ValueError:
                raise ValueError(f"Timestamp must be in ISO format (YYYY-MM-DDTHH:MM:SS) or 'YYYY-MM-DD HH:MM:SS', got '{v}'")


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

    @validator("dosage")
    def dosage_must_be_in_range(cls, v):
        if v is not None and not 0.1 <= v <= 200.0:
            raise ValueError("Dosage must be between 0.1 and 200.0 units")
        return v

    @validator("timestamp")
    def validate_timestamp(cls, v):
        if v is None:
            return None
        try:
            datetime.fromisoformat(v.replace('Z', '+00:00'))
            return v
        except (ValueError, AttributeError):
            try:
                datetime.strptime(v, '%Y-%m-%d %H:%M:%S')
                return v
            except ValueError:
                raise ValueError(f"Timestamp must be in ISO format (YYYY-MM-DDTHH:MM:SS) or 'YYYY-MM-DD HH:MM:SS', got '{v}'")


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

            # Parse timestamp if provided
            timestamp = None
            if log_data.timestamp:
                try:
                    timestamp = datetime.fromisoformat(log_data.timestamp.replace('Z', '+00:00'))
                except (ValueError, AttributeError):
                    try:
                        timestamp = datetime.strptime(log_data.timestamp, '%Y-%m-%d %H:%M:%S')
                    except ValueError:
                        return Response(
                            {"error": "Invalid timestamp format. Use ISO format (YYYY-MM-DDTHH:MM:SS) or 'YYYY-MM-DD HH:MM:SS'"},
                            status=status.HTTP_400_BAD_REQUEST
                        )

            insulin_type_other = None
            if log_data.insulin_type == 'other':
                if not log_data.insulin_type_other or not log_data.insulin_type_other.strip():
                    return Response(
                        {"error": "insulin_type_other is required when insulin_type is 'other'"},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                insulin_type_other = log_data.insulin_type_other.strip()
                if len(insulin_type_other) > 200:
                    return Response(
                        {"error": "insulin_type_other must be at most 200 characters"},
                        status=status.HTTP_400_BAD_REQUEST
                    )

            create_kwargs = {
                'user': request.user,
                'insulin_type': log_data.insulin_type,
                'dosage': log_data.dosage,
            }
            if timestamp:
                create_kwargs['timestamp'] = timestamp
            if insulin_type_other is not None:
                create_kwargs['insulin_type_other'] = insulin_type_other
            
            log_dict = self.service.create_log(**create_kwargs)

            awarded = []
            try:
                from gamification.service.Service import GamificationService
                from gamification.repository.Repository import GamificationRepository
                service = GamificationService(GamificationRepository())
                service.ensure_bootstrap()
                result = service.record_event(request.user, "insulin_logged")
                awarded = result.get("awarded", [])
            except Exception:
                pass

            return Response(
                {
                    "message": "Insulin injection logged successfully.",
                    "log": log_dict,
                    "awarded": awarded
                },
                status=status.HTTP_201_CREATED,
            )
        except ValidationError as e:
            error_messages = []
            for error in e.errors():
                field = error.get('loc', ['unknown'])[0]
                msg = error.get('msg', 'Invalid value')
                error_messages.append(f"{field}: {msg}")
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

            # Parse timestamp if provided
            timestamp = None
            if update_data.timestamp is not None:
                try:
                    timestamp = datetime.fromisoformat(update_data.timestamp.replace('Z', '+00:00'))
                except (ValueError, AttributeError):
                    try:
                        timestamp = datetime.strptime(update_data.timestamp, '%Y-%m-%d %H:%M:%S')
                    except ValueError:
                        return Response(
                            {"error": "Invalid timestamp format. Use ISO format (YYYY-MM-DDTHH:MM:SS) or 'YYYY-MM-DD HH:MM:SS'"},
                            status=status.HTTP_400_BAD_REQUEST
                        )

            insulin_type_other = update_data.insulin_type_other
            if update_data.insulin_type == 'other':
                if insulin_type_other is not None:
                    insulin_type_other = insulin_type_other.strip()
                    if not insulin_type_other:
                        return Response(
                            {"error": "insulin_type_other cannot be empty when insulin_type is 'other'"},
                            status=status.HTTP_400_BAD_REQUEST
                        )
                    if len(insulin_type_other) > 200:
                        return Response(
                            {"error": "insulin_type_other must be at most 200 characters"},
                            status=status.HTTP_400_BAD_REQUEST
                        )

            log_dict = self.service.update_log(
                log_id=log_id,
                user=request.user,
                insulin_type=update_data.insulin_type,
                dosage=update_data.dosage,
                timestamp=timestamp,
                insulin_type_other=insulin_type_other,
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
        except ValidationError as e:
            error_messages = []
            for error in e.errors():
                field = error.get('loc', ['unknown'])[0]
                msg = error.get('msg', 'Invalid value')
                error_messages.append(f"{field}: {msg}")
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

