import api from './api';

const BASE = '/api/reimbursements';

const reimbursementService = {
  // All reimbursements (paginated) — page is optional
  list: (page = 1) => api.get(`${BASE}/`, { params: { page } }),

  // Logged-in employee's own reimbursements
  listMine: (page = 1) => api.get(`${BASE}/my-reimbursements/`, { params: { page } }),

  getById: (id) => api.get(`${BASE}/${id}/`),

  getMineById: (id) => api.get(`${BASE}/my-reimbursements/${id}/`),

  listByDepartment: (departmentId) => api.get(`${BASE}/department/${departmentId}/`),

  grouped: () => api.get(`${BASE}/grouped/`),

create: ({ expense_category, to_mail, note, date, amount, images = [] }) => {
  const form = new FormData();
  form.append('expense_category', expense_category);
  if (to_mail) form.append('to_mail', to_mail);   // was always sent, even when undefined
  form.append('note', note || '');
  form.append('date', date);                      // YYYY-MM-DD
  form.append('amount', String(amount));

  images.forEach((img, i) => {
    form.append('uploaded_images', {
      uri: img.uri,
      name: img.fileName || `bill_${Date.now()}_${i}.jpg`,
      type: img.mimeType || 'image/jpeg',
    });
  });

  return api.post(`${BASE}/`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
},

  // Admin only
  updateStatus: (id, status) => api.patch(`${BASE}/${id}/`, { status }),

  deleteMine: (id) => api.delete(`${BASE}/my-reimbursements/${id}/`),
};

export default reimbursementService;