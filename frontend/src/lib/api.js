async function request(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  };
  if (body !== undefined) {
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(data.error || `HTTP ${res.status}`), { status: res.status, data });
  }
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  delete: (path) => request('DELETE', path),

  // Auth
  login: (email, password) => request('POST', '/api/auth/login', { email, password }),
  logout: () => request('POST', '/api/auth/logout'),
  me: () => request('GET', '/api/auth/me'),

  // Names
  getNames: () => request('GET', '/api/names'),
  addName: (name, note) => request('POST', '/api/names', { name, note }),
  deleteName: (id) => request('DELETE', `/api/names/${id}`),
  getPartnerCount: () => request('GET', '/api/names/partner-count'),

  // Generator
  suggest: () => request('POST', '/api/generator/suggest'),
  dismiss: (name) => request('POST', '/api/generator/dismiss', { name }),

  // Gallery
  getGallery: () => request('GET', '/api/gallery'),

  // Admin
  getSettings: () => request('GET', '/api/admin/settings'),
  updateSettings: (settings) => request('POST', '/api/admin/settings', settings),

  // Ranking
  getRankingNames: () => request('GET', '/api/ranking/names'),
  getBallot: () => request('GET', '/api/ranking/ballot'),
  submitBallot: (names) => request('POST', '/api/ranking/ballot', { names }),
  getRankingStatus: () => request('GET', '/api/ranking/status'),

  // Results
  getResults: () => request('GET', '/api/results'),
};
