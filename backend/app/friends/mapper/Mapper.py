from typing import List, Dict, Any
from django.contrib.auth import get_user_model

User = get_user_model()


class FriendMapper:
    @staticmethod
    def to_friend_list_dto(users: List[User], trophy_counts: Dict[int, int]) -> List[Dict[str, Any]]:
        return [
            {
                "username": user.username,
                "trophy_count": trophy_counts.get(user.id, 0),
            }
            for user in users
        ]

    @staticmethod
    def to_trophy_list_dto(trophies: List[Dict[str, Any]]) -> Dict[str, List[Dict[str, Any]]]:
        return {"trophies": trophies}
