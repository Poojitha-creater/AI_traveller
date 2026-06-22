export async function apiFetch(path, options = {}) {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  const headers = options.headers || {};
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) headers['Authorization'] = `Bearer ${token}`;
  headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  const res = await fetch(`${base}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw data;
  return data;
}
