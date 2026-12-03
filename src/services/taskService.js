import api from './api';

const BASE = '/api/employee/tasks';

// UI field names -> backend field names
const toBody = ({ project, task, hours, description, date }) => {
  const body = { project, task, time_taken: hours };
  if (description) body.description = description;
  if (date) body.date = date; // YYYY-MM-DD
  return body;
};

const taskService = {
  // Logged-in employee's tasks (paginated), optionally for one day
  list: (date, page = 1) => api.get(`${BASE}/`, { params: { page, ...(date ? { date } : {}) } }),

  getById: (id) => api.get(`${BASE}/${id}/`),

  // { project, task, hours, description?, date? }
  create: (payload) => api.post(`${BASE}/`, toBody(payload)),

  update: (id, payload) => api.put(`${BASE}/${id}/`, toBody(payload)),

  remove: (id) => api.delete(`${BASE}/${id}/`),
};

export default taskService;