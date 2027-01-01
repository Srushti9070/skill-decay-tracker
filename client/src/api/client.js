const BASE_URL = '/api';

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      data?.error || `Request failed with status ${response.status}`,
      response.status,
      data?.details || null
    );
  }

  return data;
}

export const api = {
  // Auth
  register: (body) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
  updateSkills: (selectedSkills) =>
    request('/auth/skills', {
      method: 'PATCH',
      body: JSON.stringify({ selectedSkills }),
    }),
  updatePreferences: (body) =>
    request('/auth/preferences', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  // Skills
  getCatalog: () => request('/skills/catalog'),
  getOverview: () => request('/skills/overview'),
  getSkillDetail: (skill) => request(`/skills/${skill}/detail`),

  // Challenges
  startChallenge: (body) =>
    request('/challenges/start', { method: 'POST', body: JSON.stringify(body) }),
  getChallenge: (sessionId) => request(`/challenges/${sessionId}`),
  submitChallenge: (sessionId, answers) =>
    request(`/challenges/${sessionId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }),

  // Reminders
  getReminders: () => request('/reminders'),
  dismissReminder: (skill) =>
    request(`/reminders/${skill}/dismiss`, { method: 'POST' }),
  snoozeReminder: (skill, days = 2) =>
    request(`/reminders/${skill}/snooze`, {
      method: 'POST',
      body: JSON.stringify({ days }),
    }),

  // Analytics
  getConfidenceVsReality: () => request('/analytics/confidence-vs-reality'),
  getForecast: () => request('/analytics/forecast'),
};
