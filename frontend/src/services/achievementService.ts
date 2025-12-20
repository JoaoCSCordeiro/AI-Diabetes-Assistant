import axios from 'axios';

const API_URL = 'http://localhost:8000/api/gamification/my-trophies';

const getAuthHeaders = () => {
  const token = localStorage.getItem('accessToken');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const getAchievements = async () => {
  const response = await axios.get(API_URL, getAuthHeaders());
  return response.data;
};
