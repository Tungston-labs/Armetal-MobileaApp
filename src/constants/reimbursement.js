export const EXPENSE_CATEGORIES = [
  { value: 'TRAVEL', label: 'Travel Expenses' },
  { value: 'ACCOMMODATION', label: 'Accommodation' },
  { value: 'MEALS', label: 'Meals & Daily Allowance' },
  { value: 'SUPPLIES', label: 'Office Supplies & Equipment' },
  { value: 'TRAINING', label: 'Training & Certifications' },
  { value: 'ENTERTAINMENT', label: 'Client Entertainment' },
  { value: 'BILLS', label: 'Internet & Phone Bills' },
  { value: 'HEALTHCARE', label: 'Healthcare' },
  { value: 'MISC', label: 'General / Miscellaneous' },
  { value: 'OTHERS', label: 'Others' },
];

export const getCategoryLabel = (value) =>
  EXPENSE_CATEGORIES.find((c) => c.value === value)?.label || value;