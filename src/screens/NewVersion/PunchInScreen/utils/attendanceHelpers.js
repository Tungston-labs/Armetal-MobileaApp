const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec',
];

const WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export const padTwo = (value) => String(value ?? 0).padStart(2, '0');

export const getGreeting = (date = new Date()) => {
  const hour = date.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

export const formatTime = (isoString) => {
  if (!isoString) return '-- --';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-- --';
  let hours = date.getHours();
  const minutes = padTwo(date.getMinutes());
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${padTwo(hours)}:${minutes} ${ampm}`;
};

export const formatHours = (decimalHours) => {
  const numeric = parseFloat(decimalHours || 0);
  if (!Number.isFinite(numeric) || numeric <= 0) return '00:00 Hrs';
  const h = Math.floor(numeric);
  const m = Math.round((numeric - h) * 60);
  return `${padTwo(h)}:${padTwo(m)} Hrs`;
};

export const formatHeaderDateTime = (date = new Date()) => {
  const dayName = WEEKDAYS[date.getDay()];
  const day = padTwo(date.getDate());
  const month = SHORT_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = padTwo(date.getMinutes());
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${dayName} ${day} ${month} ${year} , ${padTwo(hours)}:${minutes} ${ampm}`;
};

export const formatMonthYear = (year, monthIndex) =>
  `${MONTHS[monthIndex]} ${year}`;

export const toIsoDate = (year, monthIndex, day) =>
  `${year}-${padTwo(monthIndex + 1)}-${padTwo(day)}`;

export const buildHolidayLookup = (holidayList = []) => {
  const lookup = {};
  if (!Array.isArray(holidayList)) return lookup;

  holidayList.forEach((item) => {
    if (!item?.date) return;
    const iso = String(item.date).slice(0, 10);
    lookup[iso] = {
      title: item.description || item.name || item.title || 'Holiday',
      type: item.holiday_type_display || item.holiday_type || '',
    };
  });

  return lookup;
};

const buildStatusLookup = (summaryData, holidayLookup = {}, todayIso = '') => {
  const map = {};

  if (summaryData) {
    (summaryData.company_off_day_dates || []).forEach((d) => {
      map[d] = 'off';
    });
    (summaryData.total_working_days_dates || []).forEach((d) => {
      if (!map[d]) map[d] = 'working';
    });
    (summaryData.present_days_dates || []).forEach((d) => {
      map[d] = 'present';
    });
    (summaryData.absent_days_dates || []).forEach((d) => {
      map[d] = 'absent';
    });
    (summaryData.half_days_dates || []).forEach((d) => {
      map[d] = 'half';
    });
    (summaryData.holidays_dates || []).forEach((d) => {
      map[d] = 'holiday';
    });
  }

  Object.keys(holidayLookup).forEach((iso) => {
    map[iso] = 'holiday';
  });

  if (todayIso && map[todayIso] === 'absent') {
    map[todayIso] = 'active';
  }

  return map;
};

const parseDobMonthDay = (dobString) => {
  if (!dobString || typeof dobString !== 'string') return null;
  const parts = dobString.split('T')[0].split('-');
  if (parts.length !== 3) return null;
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  if (!month || !day) return null;
  return { monthIndex: month - 1, day };
};

export const buildCalendarWeeks = (
  year,
  monthIndex,
  summaryData,
  holidayLookup = {},
  employeeDob = null,
) => {
  const now = new Date();
  const todayIso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
  const statusMap = buildStatusLookup(summaryData, holidayLookup, todayIso);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstWeekdayMonStart = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const birthday = parseDobMonthDay(employeeDob);

  const cells = [];
  for (let i = 0; i < firstWeekdayMonStart; i += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const iso = toIsoDate(year, monthIndex, day);
    const status = statusMap[iso] || null;
    const isToday = iso === todayIso;
    const isBirthday =
      Boolean(birthday) &&
      birthday.monthIndex === monthIndex &&
      birthday.day === day;

    const holidayInfo =
      status === 'holiday'
        ? holidayLookup[iso] || { title: 'Holiday', type: '' }
        : null;

    cells.push({
      day,
      label: padTwo(day),
      iso,
      status,
      isToday,
      isBirthday,
      holidayInfo,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
};
