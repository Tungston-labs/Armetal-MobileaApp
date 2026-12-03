const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const LEAVE_TYPE_LABELS = {
  casual: 'Casual Leave',
  sick: 'Sick Leave',
  earned: 'Earned Leave',
  maternity: 'Maternity Leave',
  others: 'Others',
};

export const LEAVE_TYPES = [
  { label: 'Casual Leave', value: 'casual' },
  { label: 'Sick Leave', value: 'sick' },
  { label: 'Earned Leave', value: 'earned' },
  { label: 'Maternity Leave', value: 'maternity' },
  { label: 'Others', value: 'others' },
];

export const HALF_DAY_OPTIONS = [
  { label: 'Full Day', short: 'Full', value: 'full' },
  { label: 'Forenoon', short: 'FN', value: 'forenoon' },
  { label: 'Afternoon', short: 'AN', value: 'afternoon' },
];

export const padTwo = (n) => String(n).padStart(2, '0');

export const formatLeaveDate = (dateString) => {
  if (!dateString) return '--/--/----';
  const raw = String(dateString).slice(0, 10);
  const parts = raw.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '--/--/----';
  return `${padTwo(date.getDate())}/${padTwo(date.getMonth() + 1)}/${date.getFullYear()}`;
};

export const formatDisplayDate = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return `${padTwo(date.getDate())}/${padTwo(date.getMonth() + 1)}/${date.getFullYear()}`;
};

export const toApiDate = (date) =>
  `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}-${padTwo(date.getDate())}`;

export const formatLeaveTime = (dateString) => {
  if (!dateString) return '--:--';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export const formatLeaveType = (type = '') => {
  const key = String(type).trim().toLowerCase();
  if (LEAVE_TYPE_LABELS[key]) return LEAVE_TYPE_LABELS[key];
  if (!key) return 'Leave';
  return key.charAt(0).toUpperCase() + key.slice(1);
};

export const formatSessionLabel = (type = '') => {
  const match = HALF_DAY_OPTIONS.find((opt) => opt.value === type);
  return match ? match.label : 'Full Day';
};

export const getSectionHeading = (activeTab) => {
  if (activeTab === 'Approved') return 'Approved Leave Requests';
  if (activeTab === 'Rejected') return 'Rejected Leave Requests';
  if (activeTab === 'Pending') return 'Pending Request';
  const now = new Date();
  return `${MONTH_NAMES[now.getMonth()]} ${now.getFullYear()}`;
};

export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
