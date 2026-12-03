import api from './api';

const BASE = '/api/employees';

// "/media/a.jpg" -> "http://192.168.0.97:8000/media/a.jpg"
const absoluteUrl = (u) => {
  if (!u) return null;
  if (/^https?:\/\//i.test(u)) return u;
  const origin = (api.defaults?.baseURL || '').replace(/\/api\/?$/, '').replace(/\/+$/, '');
  return `${origin}${u.startsWith('/') ? '' : '/'}${u}`;
};

const fullName = (p = {}) =>
  p.full_name ||
  p.name ||
  [p.first_name, p.last_name].filter(Boolean).join(' ') ||
  p.username ||
  '';

const toPerson = (p) => {
  if (!p) return null;
  // some APIs return just a name string for the lead
  if (typeof p === 'string') return { id: null, name: p, designation: '', profile_image: null };
  return {
    id: p.id ?? p.employee_id ?? p.user ?? null,
    name: fullName(p),
    designation: p.designation?.name || p.designation || p.role || '',
    profile_image: absoluteUrl(
      p.profile_image ||
        p.profile_picture ||
        p.profile_pic ||
        p.photo ||
        p.image ||
        p.avatar ||
        p.user?.profile_image ||
        p.user?.profile_picture
    ),
  };
};

// Backend response -> the shape TeamScreen expects:
// { department_name, team_lead, member_count, members }
export const normalizeTeam = (raw = {}) => {
  const dept = raw.department && typeof raw.department === 'object' ? raw.department : {};
  const list = raw.members || raw.employees || raw.team_members || dept.members || [];
  const members = list.map(toPerson).filter(Boolean);
  const lead = toPerson(raw.team_lead || raw.lead || raw.head || dept.team_lead || dept.head);

  return {
    department_name:
      raw.department_name ||
      dept.name ||
      (typeof raw.department === 'string' ? raw.department : '') ||
      raw.name ||
      '',
    team_lead: lead,
    member_count: raw.member_count ?? raw.members_count ?? raw.total_members ?? members.length,
    members,
  };
};

const teamService = {
  // Logged-in employee's department, team lead and members
  myDepartment: () => api.get(`${BASE}/my-department/`),
};

export default teamService;