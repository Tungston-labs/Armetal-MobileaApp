import api from './api';

const BASE = '/api/profile';
const PAYSLIP_BASE = '/api/employee/payslips';
const CHANGE_PASSWORD_URL = '/api/change-password/';

const profileService = {
  // ---------- Profile ----------
  get: () => api.get(`${BASE}/`),

  // ---------- Payslips ----------
  // year: 2025 (optional)
  listPayslips: (year) =>
    api.get(`${PAYSLIP_BASE}/`, { params: year ? { year } : {} }),

  // ---------- Password ----------
  // payload: { old_password, new_password, confirm_password }
  changePassword: (payload) => api.post(CHANGE_PASSWORD_URL, payload),
};

export default profileService;