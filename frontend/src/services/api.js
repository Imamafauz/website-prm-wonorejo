const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

export const API_URL = configuredApiUrl?.replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const TOKEN_KEYS = {
  access: 'prm_wonorejo_access',
  refresh: 'prm_wonorejo_refresh',
};

let refreshInFlight;

export const tokenStore = {
  getAccess: () => sessionStorage.getItem(TOKEN_KEYS.access),
  getRefresh: () => sessionStorage.getItem(TOKEN_KEYS.refresh),
  set: ({ access, refresh }) => {
    if (access) sessionStorage.setItem(TOKEN_KEYS.access, access);
    if (refresh) sessionStorage.setItem(TOKEN_KEYS.refresh, refresh);
  },
  clear: () => {
    sessionStorage.removeItem(TOKEN_KEYS.access);
    sessionStorage.removeItem(TOKEN_KEYS.refresh);
  },
};

function requireApiUrl() {
  if (!API_URL) {
    throw new Error('VITE_API_URL belum diatur. Salin frontend/.env.example menjadi frontend/.env.');
  }
  return API_URL;
}

function errorMessage(data, status) {
  if (status === 401) return 'Nama pengguna atau kata sandi tidak sesuai.';
  if (status === 404) return 'Informasi yang dicari tidak tersedia.';
  if (status === 429) return 'Pengiriman dibatasi. Silakan coba lagi nanti.';
  if (typeof data?.detail === 'string') return data.detail;
  if (typeof data?.message === 'string') return data.message;
  if (status === 403) return 'Akun ini tidak memiliki izin untuk melakukan tindakan tersebut.';
  return `Permintaan belum berhasil (${status}).`;
}

async function parseResponse(response) {
  if (response.status === 204) return null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return response.json();
  return response.text();
}

async function refreshAccessToken() {
  if (refreshInFlight) return refreshInFlight;
  const refresh = tokenStore.getRefresh();
  if (!refresh) return null;

  refreshInFlight = (async () => {
    try {
      const response = await fetch(`${requireApiUrl()}/api/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });
      const data = await parseResponse(response);
      if (!response.ok || !data?.access) throw new Error('Sesi berakhir. Silakan masuk kembali.');
      tokenStore.set(data);
      return data.access;
    } catch {
      tokenStore.clear();
      window.dispatchEvent(new Event('prm-auth-expired'));
      return null;
    } finally {
      refreshInFlight = undefined;
    }
  })();
  return refreshInFlight;
}

async function performRequest(path, options, accessToken) {
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);
  const baseUrl = requireApiUrl();
  let response;
  try {
    response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  } catch {
    throw new ApiError('Server API belum dapat dijangkau. Periksa koneksi dan pengaturan VITE_API_URL.', 0, null);
  }
  const data = await parseResponse(response);
  return { response, data };
}

export async function apiRequest(path, options = {}) {
  const { auth = true, retryAuth = true, ...fetchOptions } = options;
  let accessToken = auth ? tokenStore.getAccess() : null;
  let result = await performRequest(path, fetchOptions, accessToken);

  if (result.response.status === 401 && auth && retryAuth && tokenStore.getRefresh()) {
    accessToken = await refreshAccessToken();
    if (accessToken) result = await performRequest(path, fetchOptions, accessToken);
  }

  if (!result.response.ok) {
    throw new ApiError(
      errorMessage(result.data, result.response.status),
      result.response.status,
      result.data,
    );
  }
  return result.data;
}

export function apiGet(path, options = {}) {
  return apiRequest(path, { ...options, method: 'GET' });
}

export function getResults(payload) {
  if (Array.isArray(payload)) return payload;
  return Array.isArray(payload?.results) ? payload.results : [];
}

export function fieldError(data, field) {
  const value = data?.[field];
  return Array.isArray(value) ? value[0] : typeof value === 'string' ? value : '';
}
