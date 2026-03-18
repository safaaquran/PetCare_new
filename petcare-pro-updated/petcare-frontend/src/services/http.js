import { API_ORIGIN } from '../config/api';
import { getAuthHeaders } from '../lib/auth';

async function parseResponse(res) {
  const ct = res.headers.get('content-type') || '';
  if (!res.ok) {
    let message = 'Request failed';
    try {
      if (ct.includes('application/json')) {
        const data = await res.json();
        message = data?.message || data?.title || message;
      } else {
        message = (await res.text()) || message;
      }
    } catch {}
    throw new Error(message);
  }

  if (ct.includes('application/json')) return res.json();
  return res.text();
}

export async function http(path, options = {}) {
  const headers = {
    ...getAuthHeaders(),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_ORIGIN}${path}`, {
    ...options,
    headers,
  });

  return parseResponse(res);
}
