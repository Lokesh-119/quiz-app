import api from './api';

export const getCategories = async (search) => {
  const params = search ? { search } : {};
  const { data } = await api.get('/quiz/categories', { params });
  return data;
};

export const getQuestions = async (category, difficulty, limit = 10) => {
  const { data } = await api.get(`/quiz/questions/${category}/${difficulty}`, { params: { limit } });
  return data;
};

export const getAIQuestions = async (category, difficulty, email) => {
  const params = email ? { email } : {};
  const { data } = await api.get(`/quiz/questions/ai/${category}/${difficulty}`, { params });
  return data;
};

export const submitQuiz = async (answers) => {
  const { data } = await api.post('/quiz/submit', { answers });
  return data;
};
