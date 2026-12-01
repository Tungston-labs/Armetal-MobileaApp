export const STATUS_COLORS = {
  approved:     { card: '#F0F9F4', badge: '#EAF8F1', border: '#72CBA6', text: '#42A982' },
  hold:         { card: '#FFF7F1', badge: '#FFF0E8', border: '#F3A27B', text: '#ED8757' },
  verification: { card: '#F2F5FD', badge: '#E8EEFB', border: '#8FA6E6', text: '#3453B5' },
  rejected:     { card: '#FEF3F3', badge: '#FDEAEA', border: '#F09A9A', text: '#D64545' },
};

export const getStatusColors = (status = '') => {
  const s = status.trim().toLowerCase();
  if (s.startsWith('approv')) return STATUS_COLORS.approved;
  if (s.startsWith('reject')) return STATUS_COLORS.rejected;
  if (s.includes('verification')) return STATUS_COLORS.verification;
  return STATUS_COLORS.hold; // On Hold
};