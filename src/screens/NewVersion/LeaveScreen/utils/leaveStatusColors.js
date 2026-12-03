export const LEAVE_STATUS_COLORS = {
  approved: {
    card: '#F1FAF5',
    badge: '#E6F7EE',
    border: '#6FCF97',
    text: '#27AE60',
    label: 'Approved',
  },
  rejected: {
    card: '#FDF3F3',
    badge: '#FDEAEA',
    border: '#EF8B8B',
    text: '#D64545',
    label: 'Rejected',
  },
  pending: {
    card: '#FFF8F0',
    badge: '#FFF1E0',
    border: '#F3AE62',
    text: '#E68A2E',
    label: 'Pending',
  },
};

export const getLeaveStatusTheme = (status = '') => {
  const key = String(status).trim().toLowerCase();
  if (key.startsWith('approv')) return LEAVE_STATUS_COLORS.approved;
  if (key.startsWith('reject')) return LEAVE_STATUS_COLORS.rejected;
  return LEAVE_STATUS_COLORS.pending;
};
