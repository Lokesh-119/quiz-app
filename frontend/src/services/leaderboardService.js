import api from './api';

export const getLeaderboard = async (filters = {}) => {
  const { data } = await api.get('/leaderboard', { params: filters });
  return data;
};
