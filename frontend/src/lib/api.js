import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const api = axios.create({
  baseURL: `${API_URL}/api`,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Public API
export const getPlayers = () => api.get('/players');
export const getPlayer = (id) => api.get(`/players/${id}`);
export const getMatches = () => api.get('/matches');
export const getMatch = (id) => api.get(`/matches/${id}`);
export const getMatchday = () => api.get('/matchday');
export const getLeague = () => api.get('/league');
export const getNews = () => api.get('/news');
export const getNewsItem = (id) => api.get(`/news/${id}`);
export const getGallery = () => api.get('/gallery');
export const getStatistics = () => api.get('/statistics');
export const submitApplication = (data) => api.post('/applications', data);

// Admin Auth
export const adminLogin = (data) => api.post('/admin/login', data);

// Admin Players
export const createPlayer = (data) => api.post('/admin/players', data);
export const updatePlayer = (id, data) => api.put(`/admin/players/${id}`, data);
export const deletePlayer = (id) => api.delete(`/admin/players/${id}`);

// Admin Matches
export const createMatch = (data) => api.post('/admin/matches', data);
export const updateMatch = (id, data) => api.put(`/admin/matches/${id}`, data);
export const deleteMatch = (id) => api.delete(`/admin/matches/${id}`);
export const setMatchday = (matchId) => api.put('/admin/matchday', { match_id: matchId });

// Admin League
export const createLeagueTeam = (data) => api.post('/admin/league', data);
export const updateLeagueTeam = (id, data) => api.put(`/admin/league/${id}`, data);
export const deleteLeagueTeam = (id) => api.delete(`/admin/league/${id}`);

// Admin News
export const createNews = (data) => api.post('/admin/news', data);
export const updateNews = (id, data) => api.put(`/admin/news/${id}`, data);
export const deleteNews = (id) => api.delete(`/admin/news/${id}`);

// Admin Gallery
export const createGalleryItem = (data) => api.post('/admin/gallery', data);
export const deleteGalleryItem = (id) => api.delete(`/admin/gallery/${id}`);
export const uploadFile = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/admin/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

// Admin Applications
export const getApplications = () => api.get('/admin/applications');
export const updateApplicationStatus = (id, status) => 
  api.put(`/admin/applications/${id}?status=${status}`);
export const deleteApplication = (id) => api.delete(`/admin/applications/${id}`);

export default api;
