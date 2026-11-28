import api from './axios';

export const leadsAPI = {
  getAll:  (params) => api.get('/leads', { params }),
  getById: (id)     => api.get(`/leads/${id}`),
  create:  (data)   => api.post('/leads', data),
  update:  (id, d)  => api.put(`/leads/${id}`, d),
  delete:  (id)     => api.delete(`/leads/${id}`),
  getStats: ()      => api.get('/leads/stats'),
  score:   (id)     => api.post(`/ai/score-lead/${id}`),
};

export const customersAPI = {
  getAll:  (params) => api.get('/customers', { params }),
  getById: (id)     => api.get(`/customers/${id}`),
  create:  (data)   => api.post('/customers', data),
  update:  (id, d)  => api.put(`/customers/${id}`, d),
  delete:  (id)     => api.delete(`/customers/${id}`),
};

export const dealsAPI = {
  getPipeline: ()      => api.get('/deals/pipeline'),
  getStats:    ()      => api.get('/deals/stats'),
  create:      (data)  => api.post('/deals', data),
  update:      (id, d) => api.put(`/deals/${id}`, d),
  delete:      (id)    => api.delete(`/deals/${id}`),
};

export const activitiesAPI = {
  getAll:  (params) => api.get('/activities', { params }),
  create:  (data)   => api.post('/activities', data),
  update:  (id, d)  => api.put(`/activities/${id}`, d),
  delete:  (id)     => api.delete(`/activities/${id}`),
};

export const analyticsAPI = {
  getDashboard:    ()       => api.get('/analytics/dashboard'),
  getRevenue:      (period) => api.get('/analytics/revenue', { params: { period } }),
  getLeadSources:  ()       => api.get('/analytics/lead-sources'),
  getPipelineFunnel: ()     => api.get('/analytics/pipeline-funnel'),
  getFinancials:   (months) => api.get('/analytics/financials', { params: { months } }),
};

export const aiAPI = {
  generateEmail:    (data) => api.post('/ai/generate-email', data),
  summarizeMeeting: (data) => api.post('/ai/summarize-meeting', data),
  getSalesForecast: ()     => api.get('/ai/sales-forecast'),
  askAssistant:     (data) => api.post('/ai/assistant', data),
  scoreLead:        (id)   => api.post(`/ai/score-lead/${id}`),
};

export const settingsAPI = {
  updateProfile:      (data) => api.put('/settings/profile', data),
  updatePassword:     (data) => api.put('/settings/password', data),
  updateOrganization: (data) => api.put('/settings/organization', data),
  updatePreferences:  (data) => api.put('/settings/preferences', data),
};
