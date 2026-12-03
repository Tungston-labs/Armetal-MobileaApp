import api from './api';

const attendanceHistoryService = {
  // returns { sessions: [{ time_in, time_out }], total_hours } for any date
  // date: 'YYYY-MM-DD'
  getByDate: (date) => api.get('/api/attendance/today/', { params: { date } }),
};

export default attendanceHistoryService;