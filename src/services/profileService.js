import api from './api';

const BASE = '/api/profile';
const PAYSLIP_BASE = '/api/employee/payslips';

const profileService = {
  // ---------- Profile ----------
  get: () => api.get(`${BASE}/`),

  // ---------- Payslips ----------
  // year: 2025 (optional)
  listPayslips: (year) =>
    api.get(`${PAYSLIP_BASE}/`, { params: year ? { year } : {} }),
};

export default profileService;