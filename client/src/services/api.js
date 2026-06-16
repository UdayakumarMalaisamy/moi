import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

export const functionAPI = {
  getAll: () => axios.get(`${API_URL}/functions`),
  getById: (id) => axios.get(`${API_URL}/functions/${id}`),
  create: (data) => axios.post(`${API_URL}/functions`, data),
  update: (id, data) => axios.put(`${API_URL}/functions/${id}`, data),
  delete: (id) => axios.delete(`${API_URL}/functions/${id}`)
};

export const entryAPI = {
  getAll: (functionId) => axios.get(`${API_URL}/entries${functionId ? `?function_id=${functionId}` : ''}`),
  getByPhone: (phone) => axios.get(`${API_URL}/entries/phone/${phone}`),
  create: (data) => axios.post(`${API_URL}/entries`, data),
  update: (id, data) => axios.put(`${API_URL}/entries/${id}`, data),
  delete: (id) => axios.delete(`${API_URL}/entries/${id}`)
};

export const reportAPI = {
  getFunction: (id) => axios.get(`${API_URL}/reports/function/${id}`),
  searchNames: (name) => axios.get(`${API_URL}/reports/search`, { params: { name } }),
  searchVillages: (village) => axios.get(`${API_URL}/reports/search-villages`, { params: { village } }),
  searchPhone: (phone) => axios.get(`${API_URL}/reports/search-phone`, { params: { phone } }),
  searchBusiness: (business) => axios.get(`${API_URL}/reports/search-business`, { params: { business } }),
  searchRelation: (relation) => axios.get(`${API_URL}/reports/search-relation`, { params: { relation } })
};

export const binAPI = {
  getAll: () => axios.get(`${API_URL}/bin`),
  getByFunction: (functionId) => axios.get(`${API_URL}/bin/function/${functionId}`),
  restore: (id) => axios.post(`${API_URL}/bin/restore/${id}`),
  permanentDelete: (id) => axios.delete(`${API_URL}/bin/${id}`)
};

export const transliterateAPI = {
  convert: (text) => axios.post(`${API_URL}/transliterate`, { text })
};
