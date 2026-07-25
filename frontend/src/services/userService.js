import api from './api';

export const getDashboard = async () => {
  const { data } = await api.get('/user/dashboard');
  return data;
};

export const recordQuizResult = async (payload) => {
  const { data } = await api.post('/user/quiz-result', payload);
  return data;
};

export const purchaseItem = async (item, quantity = 1) => {
  const { data } = await api.post('/user/shop/purchase', { item, quantity });
  return data;
};

export const useShopItem = async (item) => {
  const { data } = await api.post('/user/shop/use', { item });
  return data;
};

export const spinWheel = async () => {
  const { data } = await api.post('/user/shop/spin');
  return data;
};

export const updateFeaturedBadges = async (featuredBadges) => {
  const { data } = await api.post('/user/featured-badges', { featuredBadges });
  return data;
};

export const updateProfile = async (payload) => {
  const { data } = await api.post('/user/profile', payload);
  return data;
};
