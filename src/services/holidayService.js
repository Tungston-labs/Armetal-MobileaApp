import api from './api';

const BASE = '/api/holidays';
const REMINDER_BASE = '/api/reminders';

const holidayService = {
  // ---------- Holidays ----------
  // HR admin: all holidays (page is optional, ignored by the server if not paginated)
  list: (page = 1) => api.get(`${BASE}/`, { params: { page } }),

  getById: (id) => api.get(`${BASE}/${id}/`),

  // Employee: holidays visible to the logged-in employee
  listEmployee: (page = 1) => api.get(`${BASE}/employee/`, { params: { page } }),

  // HR admin only
  create: ({ date, description, holiday_type = 'public' }) =>
    api.post(`${BASE}/`, { date, description, holiday_type }), // date: YYYY-MM-DD

  update: (id, { date, description, holiday_type }) => {
    const body = { date, description };
    if (holiday_type) body.holiday_type = holiday_type;
    return api.put(`${BASE}/${id}/`, body);
  },

  remove: (id) => api.delete(`${BASE}/${id}/`),

  // ---------- Reminders ----------
  // date: YYYY-MM-DD (optional). Server returns only that day's reminders.
  listReminders: (date) =>
    api.get(`${REMINDER_BASE}/`, { params: date ? { date } : {} }),

  createReminder: ({ title, body, scheduled_datetime }) =>
    api.post(`${REMINDER_BASE}/`, { title, body, scheduled_datetime }),
};

export default holidayService;