import authAxios from '../utils/authAxios'; // adjust the path to where your authAxios lives

// authAxios already adds the Authorization header and the "/api" base URL,
// so only the route is needed here.

// The backend returns some media links as http://localhost:8000/..., which a
// phone cannot reach. Swap localhost / 127.0.0.1 for the host the app already
// uses for the API (taken from authAxios' baseURL).
const apiOrigin = () => {
  const base = authAxios?.defaults?.baseURL || '';
  const m = base.match(/^https?:\/\/[^/]+/);
  return m ? m[0] : null;
};

const fixUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  const origin = apiOrigin();
  if (!origin) return url;
  return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, origin);
};

const fixUrlList = (list) => (Array.isArray(list) ? list.map(fixUrl) : []);

const fixSummaryUrls = (data) => ({
  ...data,
  id_card_image_url: fixUrl(data?.id_card_image_url),
  insurance_image_url: fixUrl(data?.insurance_image_url),
  contract_urls: fixUrlList(data?.contract_urls),
  work_permit_urls: fixUrlList(data?.work_permit_urls),
});

// GET /api/employee/document-summary/
export const getDocumentSummary = async () => {
  const response = await authAxios.get('/employee/document-summary/');
  return fixSummaryUrls(response.data);
};

// GET /api/employees/:id/documents/
export const getEmployeeDocuments = async (employeeId) => {
  const response = await authAxios.get(`/employees/${employeeId}/documents/`);
  return response.data;
};