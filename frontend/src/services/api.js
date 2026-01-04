import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Personnel API
export const personnelAPI = {
  getAll: () => api.get('/personnel'),
  getById: (id) => api.get(`/personnel/${id}`),
  create: (data) => api.post('/personnel', data),
  update: (id, data) => api.put(`/personnel/${id}`, data),
  delete: (id) => api.delete(`/personnel/${id}`),
  assignSkill: (id, skillId, proficiencyLevel) =>
    api.post(`/personnel/${id}/skills`, { skillId, proficiencyLevel }),
  removeSkill: (id, skillId) =>
    api.delete(`/personnel/${id}/skills/${skillId}`),
};

// Skills API
export const skillsAPI = {
  getAll: () => api.get('/skills'),
  getById: (id) => api.get(`/skills/${id}`),
  create: (data) => api.post('/skills', data),
  update: (id, data) => api.put(`/skills/${id}`, data),
  delete: (id) => api.delete(`/skills/${id}`),
};

// Projects API
export const projectsAPI = {
  getAll: () => api.get('/projects'),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  addRequiredSkill: (id, skillId, minProficiencyLevel) =>
    api.post(`/projects/${id}/required-skills`, { skillId, minProficiencyLevel }),
  removeRequiredSkill: (id, skillId) =>
    api.delete(`/projects/${id}/required-skills/${skillId}`),
  getSkillGapAnalysis: (id) => api.get(`/projects/${id}/skill-gap-analysis`),
};

// Matching API
export const matchingAPI = {
  matchProject: (projectId) => api.get(`/matching/project/${projectId}`),
  customMatch: (requiredSkills) => api.post('/matching/custom', { requiredSkills }),
};

// Utilization API
export const utilizationAPI = {
  getUtilization: (months = 3) => api.get(`/utilization?months=${months}`),
};

// Allocations API
export const allocationsAPI = {
  getAll: () => api.get('/allocations'),
  create: (data) => api.post('/allocations', data),
  delete: (id) => api.delete(`/allocations/${id}`),
};

export default api;

