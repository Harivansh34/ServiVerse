
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'token';

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getAssetUrl(imagePath) {
  if (!imagePath) return '';

  if (/^https?:\/\//i.test(imagePath)) {
    return imagePath;
  }

  const serverBase = API_BASE_URL.replace(/\/api\/?$/, '');

  return `${serverBase}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`;
}

export async function apiRequest(
  path,
  { method = 'GET', body, headers = {}, auth = true } = {}
) {
  if (!API_BASE_URL) {
    throw new Error(
      'API URL is missing. Set VITE_API_BASE_URL in the frontend .env file.'
    );
  }

  const token = auth ? getToken() : null;
  const isFormData =
    typeof FormData !== 'undefined' && body instanceof FormData;

  const response = await fetch(
    `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`,
    {
      method,
      headers: {
        ...(body !== undefined && !isFormData
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body !== undefined
        ? { body: isFormData ? body : JSON.stringify(body) }
        : {}),
    }
  );

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearToken();
      window.dispatchEvent(new Event('auth:unauthorized'));
    }

    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload
    );
  }

  return payload;
}

async function legacyApiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, auth = true } = options;

  let parsedBody = body;

  if (typeof body === 'string') {
    try {
      parsedBody = JSON.parse(body);
    } catch {
      parsedBody = body;
    }
  }

  return apiRequest(path, {
    method,
    ...(parsedBody !== undefined ? { body: parsedBody } : {}),
    headers,
    auth,
  });
}

export default legacyApiRequest;

export const api = {
  get: (path, options = {}) =>
    apiRequest(path, { ...options, method: 'GET' }),

  post: (path, body, options = {}) =>
    apiRequest(path, { ...options, method: 'POST', body }),

  put: (path, body, options = {}) =>
    apiRequest(path, { ...options, method: 'PUT', body }),

  patch: (path, body, options = {}) =>
    apiRequest(path, { ...options, method: 'PATCH', body }),

  delete: (path, options = {}) =>
    apiRequest(path, { ...options, method: 'DELETE' }),
};

// Authentication
export const register = (data) =>
  api.post('/auth/register', data, { auth: false });

export const login = (data) =>
  api.post('/auth/login', data, { auth: false });

export const getCurrentUser = () => api.get('/auth/me');

export const updateUserProfile = (formData) =>
  api.put('/auth/profile', formData);

export const removeProfileImage = () =>
  api.delete('/auth/profile-image');

// Public customer discovery and reviews
export const getServices = () =>
  api.get('/services', { auth: false });

export const getService = (id) =>
  api.get(`/services/${encodeURIComponent(id)}`, { auth: false });

export const getServiceProviders = (id) =>
  api.get(`/services/${encodeURIComponent(id)}/providers`, { auth: false });

export const submitReview = (data) => api.post('/reviews', data);

export const getProviderReviews = (providerId) =>
  api.get(`/reviews/provider/${encodeURIComponent(providerId)}`, {
    auth: false,
  });

// Customer bookings
export const createBooking = (data) => api.post('/bookings', data);

export const getMyBookings = () => api.get('/bookings/my');

export const cancelBooking = (id) =>
  api.patch(`/bookings/${encodeURIComponent(id)}/cancel`, {});

// Provider
export const createProviderProfile = (data) =>
  api.post('/providers/profile', data);

export const getProviderProfile = () => api.get('/providers/profile');

export const updateProviderProfile = (data) =>
  api.put('/providers/profile', data);

export const getProviderBookings = () => api.get('/bookings/provider');

export const updateBookingStatus = (id, status) =>
  api.patch(`/bookings/${encodeURIComponent(id)}/status`, { status });

// Admin
export const getAdminUsers = () => api.get('/admin/users');

export const updateUserBlock = (id, isBlocked) =>
  api.patch(`/admin/users/${encodeURIComponent(id)}/block`, { isBlocked });

export const updateUserStatus = (id, isActive) =>
  api.patch(`/admin/users/${encodeURIComponent(id)}/status`, { isActive });

export const getAdminProviders = () => api.get('/admin/providers');

export const verifyProvider = (id, verified) =>
  api.patch(`/admin/providers/${encodeURIComponent(id)}/verify`, {
    verified,
  });

export const getAdminServices = () => api.get('/admin/services');

export const createAdminService = (data) =>
  api.post('/admin/services', data);

export const updateAdminService = (id, data) =>
  api.put(`/admin/services/${encodeURIComponent(id)}`, data);

export const deleteAdminService = (id) =>
  api.delete(`/admin/services/${encodeURIComponent(id)}`);

export const getAdminBookings = () => api.get('/admin/bookings');

// Forgot password and OTP authentication
export const requestPasswordResetOtp = (email) =>
  api.post('/auth/forgot-password', { email }, { auth: false });

export const verifyPasswordResetOtp = (email, otp) =>
  api.post('/auth/verify-reset-otp', { email, otp }, { auth: false });

export const resetPassword = (email, resetToken, password) =>
  api.post(
    '/auth/reset-password',
    { email, resetToken, password },
    { auth: false }
  );
