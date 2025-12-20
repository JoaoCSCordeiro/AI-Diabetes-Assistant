import axios from 'axios';

const API_URL = 'http://localhost:8000/api/friends/';

const getAuthHeaders = () => {
  const token = localStorage.getItem('accessToken');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const getFriends = async () => {
  const response = await axios.get(API_URL, getAuthHeaders());
  return response.data;
};

export const getReceivedFriendRequests = async () => {
  const response = await axios.get(`${API_URL}requests`, getAuthHeaders());
  return response.data;
};

export const sendFriendRequest = async (username: string) => {
  const response = await axios.post(`${API_URL}request/${username}`, {}, getAuthHeaders());
  return response.data;
};

export const respondToFriendRequest = async (username: string, action: 'accept' | 'decline') => {
  const response = await axios.post(`${API_URL}request/respond/${username}`, { action }, getAuthHeaders());
  return response.data;
};

export const getFriendTrophies = async (username: string) => {
  const response = await axios.get(`${API_URL}${username}/trophies`, getAuthHeaders());
  return response.data;
};
