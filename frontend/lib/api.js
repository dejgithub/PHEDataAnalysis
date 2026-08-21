/**
 * api.js - thin fetch wrapper for the Express API with JWT injection.
 */

export function getToken() {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('phe_token');
}

export function setToken(token) {
  window.localStorage.setItem('phe_token', token);
}

export function clearToken() {
  window.localStorage.removeItem('phe_token');
}

async function request(path, { method = 'GET', body, isForm = false, ...rest } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json';

  // Runtime config (public/env.js written at container start) wins over build-time value.
  const runtimeUrl = typeof window !== 'undefined' && window.__ENV ? window.__ENV.NEXT_PUBLIC_API_URL : null;
  const baseURL = runtimeUrl || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

  const res = await fetch(`${baseURL}${path}`, {
    method,
    headers,
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  });

  if (res.status === 401 && typeof window !== 'undefined' && !path.includes('/auth/login')) {
    clearToken();
    window.location.href = '/login';
    throw new Error('Session expired');
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('json') ? await res.json() : await res.blob();
  if (!res.ok) throw new Error((data && data.error) || `Request failed (${res.status})`);
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  del: (path) => request(path, { method: 'DELETE' }),
  upload: (path, formData) => request(path, { method: 'POST', body: formData, isForm: true }),
};

/**
 * Build a query string from a filters object, skipping empties.
 */
export function qs(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.set(k, v);
  });
  const s = params.toString();
  return s ? `?${s}` : '';
}
