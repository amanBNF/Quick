import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

export const authAPI = {
  register: d => api.post('/auth/register', d),
  login: d => api.post('/auth/login', d),
  me: () => api.get('/auth/me'),
};

export const servicesAPI = {
  getAll: params => api.get('/services', { params }),
  getCategories: () => api.get('/services/categories'),
  getOne: id => api.get(`/services/${id}`),
  create: d => api.post('/services', d),
  update: (id, d) => api.put(`/services/${id}`, d),
  delete: id => api.delete(`/services/${id}`),
};

export const workersAPI = {
  getNearby: params => api.get('/workers/nearby', { params }),
  getProfile: id => api.get(`/workers/${id}`),
  getMyProfile: () => api.get('/workers/me/profile'),
  updateProfile: d => api.put('/workers/me/profile', d),
  setStatus: d => api.put('/workers/me/status', d),
  getEarnings: () => api.get('/workers/me/earnings'),
};

export const bookingsAPI = {
  create: d => api.post('/bookings', d),
  getMy: params => api.get('/bookings/my', { params }),
  getAvailable: () => api.get('/bookings/available'),
  getOne: id => api.get(`/bookings/${id}`),
  accept: id => api.put(`/bookings/${id}/accept`),
  updateStatus: (id, d) => api.put(`/bookings/${id}/status`, d),
  cancel: (id, d) => api.put(`/bookings/${id}/cancel`, d),
};

export const reviewsAPI = {
  submit: d => api.post('/reviews', d),
  getForWorker: id => api.get(`/reviews/worker/${id}`),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: params => api.get('/admin/users', { params }),
  toggleUser: id => api.put(`/admin/users/${id}/toggle`),
  getPendingWorkers: () => api.get('/admin/workers/pending'),
  getWorkers: () => api.get('/admin/workers'),
  approveWorker: (id, approved) => api.put(`/admin/workers/${id}/approve`, { approved }),
  getBookings: params => api.get('/admin/bookings', { params }),
  getRevenue: () => api.get('/admin/revenue'),
  usersAPI: {
    getAll: params => api.get('/admin/users', { params }),
  },
};

export const getError = err =>
  err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || err.message || 'Something went wrong';
